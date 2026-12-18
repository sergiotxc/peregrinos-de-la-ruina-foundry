/**
 * Motor de tiradas de Peregrinos de la Ruina.
 * - d100 bajo el valor objetivo, leído de 00 a 99 (el «100» del dado cuenta como 00).
 * - Dobles: crítico si es éxito, pifia si es fallo.
 * - Fallo: +1 Pesar (personajes). Pifia: tirada de desesperación (1d20 ≥ Pesar actual).
 * - Ventaja/desventaja: se tira dos veces y se queda el mejor/peor resultado.
 */
import { SISTEMA, PDR, etiquetaClave } from "../config.mjs";
import { DESESPERACION, HERIDAS, VICIOS } from "../data/tablas.mjs";
import { modsTirada, gastarMods, sumarPesar, sumaEspecial, desgastePlegaria, esDemonio, tieneEspecial, valorClave } from "../reglas/efectos.mjs";
import { analizarHerida, aplicarHerida, vicioAdicional, perdidaConfianza, bonoHabilidad, viciosDe } from "../reglas/heridas.mjs";
import { edipo } from "../reglas/especiales.mjs";

const RANGO = { pifia: 0, fallo: 1, exito: 2, critico: 3 };
export const ETIQUETA_RESULTADO = { critico: "Crítico", exito: "Éxito", fallo: "Fallo", pifia: "Pifia" };

/** Lee una tirada de d100 como 00-99 y la evalúa contra el objetivo. */
export function evaluarD100(total, objetivo, { criticosAPifias = false } = {}) {
  const v = total % 100;
  const doble = Math.floor(v / 10) === v % 10;
  const exito = v <= objetivo;
  let resultado = exito ? (doble ? "critico" : "exito") : (doble ? "pifia" : "fallo");
  let convertido = false;
  if (criticosAPifias && resultado === "critico") { resultado = "pifia"; convertido = true; }
  return { valor: v, texto: String(v).padStart(2, "0"), doble, resultado, exito: resultado === "exito" || resultado === "critico", convertido };
}

/** Escoge el resultado según ventaja/desventaja. */
function escoger(evals, modo) {
  if (evals.length < 2 || modo === "normal") return 0;
  const [a, b] = evals;
  if (RANGO[a.resultado] !== RANGO[b.resultado]) {
    const mejorA = RANGO[a.resultado] > RANGO[b.resultado];
    return (modo === "ventaja") === mejorA ? 0 : 1;
  }
  // Mismo tipo de resultado: en tiradas bajo un valor, el número menor se considera el mejor.
  const menorA = a.valor <= b.valor;
  return (modo === "ventaja") === menorA ? 0 : 1;
}

/** Aflicciones activas del actor. */
export function aflicciones(actor) {
  return actor?.items?.filter(i => i.type === "afliccion" && i.system.activa) ?? [];
}

/** ¿Tiene la tirada desventaja por fatiga o aflicciones? Devuelve los motivos. */
export function motivosDesventaja(actor, clave) {
  const motivos = [];
  if (!actor || !clave) return motivos;
  if (actor.type === "personaje") {
    const f = actor.system.fatiga;
    for (let n = 1; n <= f; n++) if (PDR.fatiga[n].claves.includes(clave)) motivos.push(`Fatiga ${n}: ${PDR.fatiga[n].texto}`);
  }
  for (const a of aflicciones(actor)) if (a.system.desventajas.includes(clave) || a.system.desventajas.includes("todas")) motivos.push(a.name);
  return motivos;
}

export function criticosAPifias(actor) {
  return aflicciones(actor).some(a => a.system.criticosAPifias);
}

/**
 * Diálogo previo a una tirada. Devuelve {modo, modificador, habilidadId, clave, textoMods, extra} o null.
 * Incluye los modificadores de objetos y efectos (casillas), la ayuda de un compañero (A26) y la (D) de fatiga/aflicciones.
 */
export async function dialogoTirada({ actor, titulo, clave, objetivoBase, permitirHabilidad = false, elegirAtributo = false, habilidadId = null, extraHTML = "", modoInicial = "", contextoMods = {} }) {
  const motivos = motivosDesventaja(actor, clave);
  // Aproximación diferida: los demonios atacan con (D) a quien lleve el tatuaje
  if (esDemonio(actor) && [...game.user.targets].some(t => t.actor && tieneEspecial(t.actor, "atacadoPorDemoniosD"))) motivos.push("Aproximación diferida del objetivo");
  if (actor?.type === "personaje" && [...game.user.targets].some(t => edipo(actor, t.actor))) motivos.push("Complejo de Edipo (lujuria o gula contra la Madre de Leche)");
  const habilidades = permitirHabilidad ? actor.items.filter(i => i.type === "habilidad" && !i.getFlag(SISTEMA, "progreso")?.nueva).sort((a, b) => a.name.localeCompare(b.name)) : [];
  const habPre = habilidadId ? actor.items.get(habilidadId)?.name : "";
  const tipo = contextoMods.tipo ?? (PDR.atributos[clave] ? "atributo" : "salvacion");
  const mods = modsTirada(actor, { clave, habilidad: contextoMods.habilidad ?? habPre, cuerpoACuerpo: contextoMods.cuerpoACuerpo, tipo });
  const opcionesAtr = elegirAtributo && actor.system.atributos
    ? Object.entries(PDR.atributos).map(([k, l]) => `<option value="${k}" ${k === clave ? "selected" : ""}>${l} (${actor.system.atributos[k].value})</option>`).join("") : "";
  const forzado = modoInicial === "ventaja" || modoInicial === "desventaja";
  const content = `<div class="pdr-dialogo">
    ${elegirAtributo ? `<div class="form-group"><label>Atributo</label><select name="clave">${opcionesAtr}</select></div>` : ""}
    ${permitirHabilidad ? `<div class="form-group"><label>Habilidad</label><select name="habilidad"><option value="">— Ninguna —</option>${habilidades.map(h => `<option value="${h.id}" ${h.id === habilidadId ? "selected" : ""}>${h.name} (+${bonoHabilidad(actor, h)})</option>`).join("")}</select></div>` : ""}
    <div class="form-group"><label>Modo</label><select name="modo">
      <option value="auto" ${!forzado ? "selected" : ""}>Automático (según efectos)</option>
      <option value="normal">Normal</option>
      <option value="ventaja" ${modoInicial === "ventaja" ? "selected" : ""}>Ventaja (V)</option>
      <option value="desventaja" ${modoInicial === "desventaja" ? "selected" : ""}>Desventaja (D)</option></select></div>
    <div class="form-group"><label>Modificador</label><input type="number" name="modificador" value="0" step="1"></div>
    ${permitirHabilidad ? `<div class="form-group"><label>Ayuda de un compañero con la habilidad (V)</label><input type="checkbox" name="ayuda"></div>` : ""}
    ${mods.length ? `<fieldset class="pdr-mods"><legend>Efectos que se aplican</legend>${mods.map(m => `<label class="pdr-mod"><input type="checkbox" name="mod-${m.id}" ${m.opcional ? "" : "checked"}> ${m.texto}</label>`).join("")}</fieldset>` : ""}
    ${forzado ? `<p class="pdr-aviso">Esta tirada se hace siempre con ${modoInicial === "ventaja" ? "(V)" : "(D)"}.</p>` : ""}
    ${motivos.length ? `<p class="pdr-aviso">(D) por: ${motivos.join("; ")}</p>` : ""}
    <p class="pdr-pista">En modo automático, (V) y (D) a la vez se anulan.</p>
    ${extraHTML}</div>`;
  const r = await foundry.applications.api.DialogV2.wait({
    window: { title: titulo },
    content,
    rejectClose: false,
    buttons: [{
      action: "tirar", label: "Tirar", default: true, icon: "fa-solid fa-dice-d20",
      callback: (event, button) => {
        const f = button.form.elements;
        const usados = mods.filter(m => f[`mod-${m.id}`]?.checked);
        const bono = usados.reduce((t, m) => t + (m.valor || 0), 0);
        let modo = f.modo.value;
        if (modo === "auto") {
          const v = usados.some(m => m.modo === "ventaja") || f.ayuda?.checked;
          const d = motivos.length > 0 || usados.some(m => m.modo === "desventaja");
          modo = v && d ? "normal" : v ? "ventaja" : d ? "desventaja" : "normal";
        }
        const textos = usados.map(m => m.texto);
        if (f.ayuda?.checked) textos.push("Ayuda de un compañero: (V)");
        return {
          modo, modificador: (Number(f.modificador.value) || 0) + bono, manual: Number(f.modificador.value) || 0,
          habilidadId: f.habilidad?.value || null, clave: f.clave?.value || clave, extra: f, usados,
          falloAutomatico: usados.some(m => m.modo === "fallo"), textoMods: textos.join("; ")
        };
      }
    }, { action: "cancelar", label: "Cancelar" }]
  });
  if (!r || r === "cancelar") return null;
  if (r.usados?.length) await gastarMods(actor, r.usados);
  return r;
}

/** Texto de modificadores para el chat. */
export function textoOpciones(o) {
  const p = [];
  if (o?.textoMods) p.push(o.textoMods);
  if (o?.manual) p.push(`Modificador ${o.manual > 0 ? "+" : ""}${o.manual}`);
  return p.join(" · ");
}

/**
 * Tirada porcentual completa con mensaje de chat.
 * @returns {Promise<{resultado, valor, exito, mensaje}>}
 */
export async function tiradaPorcentual({ actor, clave, objetivo, etiqueta, modo = "normal", habilidad = null, tipo = "atributo",
  contexto = {}, flavor = "", aplicarPesar = true, conDesesperacion = true, rollMode = null, sinMensaje = false, falloAutomatico = false }) {
  const nTiradas = modo === "normal" ? 1 : 2;
  const rolls = [];
  for (let i = 0; i < nTiradas; i++) rolls.push(await new Roll("1d100").evaluate());
  const cap = criticosAPifias(actor);
  let evals = rolls.map(r => evaluarD100(r.total, objetivo, { criticosAPifias: cap }));
  // Fallo automático (p. ej. incienso de susurros de tumba en Miedo y Cordura): fallo sin pifia
  if (falloAutomatico) evals = evals.map(e => ({ ...e, resultado: "fallo", exito: false, doble: false, convertido: false }));
  const idx = escoger(evals, modo);
  const ev = evals[idx];

  // Consecuencias para personajes
  let cambiosPesar = 0;
  const notas = [];
  const esPJ = actor?.type === "personaje";
  if (falloAutomatico) notas.push("Fallo automático por un efecto.");
  if (esPJ && !ev.exito && aplicarPesar && game.settings.get(SISTEMA, "automatizarPesar")) {
    cambiosPesar = await sumarPesar(actor, 1, { motivo: "fallo" });
    notas.push(cambiosPesar ? `+1 Pesar (ahora ${actor.system.pesar.value}).` : "El Pesar se evita.");
  }
  if (ev.convertido) notas.push("«Desesperado»: el crítico se convierte en pifia.");
  if (esPJ && conDesesperacion && ev.resultado === "pifia") notas.push("¡Pifia! Toca hacer una tirada de desesperación.");
  // Recordatorios de vicio (p. 11)
  if (esPJ && tipo === "habilidad") {
    const vicio = viciosDe(actor).join(" ");
    if (ev.resultado === "pifia" && vicio.includes("soberbia")) notas.push(`Vicio (Soberbia): ${VICIOS.soberbia}`);
    if (ev.resultado === "critico") {
      const envidiosos = game.actors.filter(a => a.type === "personaje" && a.id !== actor.id && a.hasPlayerOwner && viciosDe(a).some(v => v.includes("envidia")));
      if (envidiosos.length) notas.push(`Vicio (Envidia) de ${envidiosos.map(a => a.name).join(", ")}: ${VICIOS.envidia}`);
    }
  }

  const resultadoFinal = { resultado: ev.resultado, valor: ev.valor, exito: ev.exito, evals, idx, objetivo, rolls };
  if (sinMensaje) return resultadoFinal;

  const botones = [];
  if (contexto.ataque && ev.exito && contexto.conDano !== false) {
    botones.push(`<button type="button" data-pdr-accion="dano" data-critico="${ev.resultado === "critico"}"><i class="fa-solid fa-burst"></i> Tirar daño</button>`);
  }
  if (contexto.ataque && ev.exito && contexto.botonesExito) botones.push(...contexto.botonesExito);
  if (contexto.ataque && ev.resultado === "critico" && contexto.critico !== false) {
    botones.push(`<button type="button" data-pdr-accion="critica"><i class="fa-solid fa-skull"></i> Golpe crítico (1d5 en Heridas)</button>`);
  }
  if (esPJ && conDesesperacion && ev.resultado === "pifia") {
    botones.push(`<button type="button" data-pdr-accion="desesperacion"><i class="fa-solid fa-heart-crack"></i> Tirada de desesperación</button>`);
  }
  if (contexto.botonesPifia && ev.resultado === "pifia") botones.push(...contexto.botonesPifia);
  if (contexto.notaCritico && ev.resultado === "critico") notas.push(contexto.notaCritico);
  if (contexto.botones) botones.push(...contexto.botones);

  const dados = evals.map((e, i) => `<span class="pdr-dado ${i === idx ? "elegido" : "descartado"} ${e.resultado}">${e.texto}</span>`).join("");
  const modoTxt = modo === "ventaja" ? " (V)" : modo === "desventaja" ? " (D)" : "";
  const content = `<div class="pdr-tarjeta pdr-tirada">
    <header><img src="${actor?.img ?? "icons/svg/d20.svg"}"><div><h3>${etiqueta}${modoTxt}</h3>
      ${habilidad ? `<span class="pdr-sub">${habilidad.nombre} (+${habilidad.bono})</span>` : ""}</div></header>
    ${flavor ? `<div class="pdr-flavor">${flavor}</div>` : ""}
    <div class="pdr-linea-tirada"><span class="pdr-objetivo">Objetivo <strong>${String(objetivo).padStart(2, "0")}</strong></span>${dados}</div>
    <div class="pdr-resultado ${ev.resultado}">${ETIQUETA_RESULTADO[ev.resultado]}</div>
    ${notas.length ? `<ul class="pdr-notas">${notas.map(n => `<li>${n}</li>`).join("")}</ul>` : ""}
    ${botones.length ? `<div class="pdr-botones">${botones.join("")}</div>` : ""}
  </div>`;

  const chatData = {
    speaker: ChatMessage.getSpeaker({ actor }),
    content,
    rolls,
    sound: CONFIG.sounds.dice,
    flags: { [SISTEMA]: { tipo: "tirada", actorUuid: actor?.uuid, resultado: ev.resultado, clave, contexto: limpiarContexto(contexto) } }
  };
  ChatMessage.implementation.applyRollMode(chatData, rollMode ?? game.settings.get("core", "rollMode"));
  const mensaje = await ChatMessage.implementation.create(chatData);
  resultadoFinal.mensaje = mensaje;

  if (esPJ && conDesesperacion && ev.resultado === "pifia" && game.settings.get(SISTEMA, "desesperacionAutomatica")) {
    await tiradaDesesperacion(actor);
  }
  return resultadoFinal;
}

function limpiarContexto(c) {
  const { botones, botonesExito, botonesPifia, ...resto } = c ?? {};
  return resto;
}

/** Tirada de una clave del actor (atributo, salvación, Resolución, Fe, Instinto, Lealtad) con diálogo. */
export async function tirarClave(actor, clave, { habilidadId = null, conDialogo = true, etiqueta = null, contexto = {}, permitirHabilidad = null, contextoMods = null, modoInicial = "" } = {}) {
  const valorDe = (k) => {
    const s = actor.system;
    if (actor.type === "personaje") {
      if (s.atributos[k]) return s.atributos[k].value;
      if (s.salvaciones[k]) return s.salvaciones[k].value;
      if (k === "resolucion" || k === "fe") return s[k].value;
    } else if (actor.type === "empleado") {
      // p. 56: el Instinto se usa en lugar de los atributos y salvaciones que no tienen (salvo Fe y Resolución)
      if (s[k]?.value !== undefined) return s[k].value;
      return s.instinto.value;
    } else if (actor.type === "criatura") {
      // Las criaturas solo tienen Combate e Instinto: el resto de tiradas y salvaciones usan el Instinto
      if (k === "combate") return s.combate ?? 0;
      return s.instinto ?? 0;
    }
    return 0;
  };
  const sustituye = (k) => (actor.type === "empleado" && actor.system[k]?.value === undefined) || (actor.type === "criatura" && k !== "combate" && k !== "instinto");
  const esAtributo = actor.type === "personaje" && !!PDR.atributos[clave];
  const puedeHab = permitirHabilidad ?? esAtributo;
  let opciones = { modo: modoInicial || "normal", modificador: 0, habilidadId, clave };
  if (conDialogo) {
    opciones = await dialogoTirada({ actor, titulo: etiqueta ?? `Tirada de ${etiquetaClave(clave)}`, clave, permitirHabilidad: puedeHab, habilidadId, contextoMods: contextoMods ?? {}, modoInicial });
    if (!opciones) return null;
  }
  const k = opciones.clave ?? clave;
  const hab = opciones.habilidadId ? actor.items.get(opciones.habilidadId) : null;
  const bono = bonoHabilidad(actor, hab);
  const objetivo = valorDe(k) + bono + (opciones.modificador || 0);
  const esSalv = !!PDR.salvaciones[k] || !!PDR.alterables[k] || k === "lealtad";
  const flavorMods = textoOpciones(opciones);
  const etiq = (etiqueta ?? (esSalv ? `Salvación de ${etiquetaClave(k)}` : `Tirada de ${etiquetaClave(k)}`)) + (sustituye(k) ? " (con Instinto)" : "");
  return tiradaPorcentual({
    actor, clave: k, objetivo, etiqueta: etiq, modo: opciones.modo,
    habilidad: hab ? { nombre: hab.name, bono } : null,
    tipo: hab ? "habilidad" : (esSalv ? "salvacion" : "atributo"), contexto, falloAutomatico: !!opciones.falloAutomatico,
    flavor: flavorMods
  });
}

/** Tirada de habilidad: elige atributo en el diálogo. */
export async function tirarHabilidad(actor, habilidad) {
  const opciones = await dialogoTirada({ actor, titulo: `Habilidad: ${habilidad.name}`, clave: actor.getFlag(SISTEMA, `atrHab.${habilidad.id}`) ?? "intelecto", elegirAtributo: true, permitirHabilidad: true, habilidadId: habilidad.id, contextoMods: { habilidad: habilidad.name, tipo: "habilidad" } });
  if (!opciones) return null;
  await actor.setFlag(SISTEMA, `atrHab.${habilidad.id}`, opciones.clave);
  const hab = opciones.habilidadId ? actor.items.get(opciones.habilidadId) : null;
  const bono = bonoHabilidad(actor, hab);
  const objetivo = actor.system.atributos[opciones.clave].value + bono + (opciones.modificador || 0);
  // Primeros auxilios y Cirugía: con éxito, botones para detener el sangrado y curar (A21)
  const botonesExito = [];
  if (hab && /primeros auxilios|cirug/i.test(hab.name)) {
    botonesExito.push(`<button type="button" data-pdr-accion="detener-sangrado"><i class="fa-solid fa-hand-holding-medical"></i> Detener el sangrado del objetivo</button>`);
    botonesExito.push(`<button type="button" data-pdr-accion="curar" data-formula="1d5"><i class="fa-solid fa-heart"></i> Cuidados en el descanso: +1d5 de Salud</button>`);
  }
  return tiradaPorcentual({
    actor, clave: opciones.clave, objetivo, etiqueta: `${etiquetaClave(opciones.clave)}${hab ? " + " + hab.name : ""}`,
    modo: opciones.modo, habilidad: hab ? { nombre: hab.name, bono } : null, tipo: hab ? "habilidad" : "atributo", falloAutomatico: !!opciones.falloAutomatico,
    contexto: botonesExito.length ? { ataque: true, conDano: false, critico: false, botonesExito } : {},
    flavor: textoOpciones(opciones)
  });
}

/* ------------------------------------------------------------------ */
/*  Desesperación                                                      */
/* ------------------------------------------------------------------ */

export async function tiradaDesesperacion(actor, { modo = null } = {}) {
  if (!actor) return;
  const pesar = actor.system.pesar?.value ?? 0;
  const atribulado = aflicciones(actor).some(a => a.system.desesperacionConD);
  const m = modo ?? (atribulado ? "desventaja" : "normal");
  const n = m === "normal" ? 1 : 2;
  const rolls = [];
  for (let i = 0; i < n; i++) rolls.push(await new Roll("1d20").evaluate());
  const valores = rolls.map(r => r.total);
  const elegido = m === "ventaja" ? Math.max(...valores) : m === "desventaja" ? Math.min(...valores) : valores[0];
  // Exorcismo (p. 48): sin incienso purificador, la desesperación de cualquier implicado es el 20 (posesión)
  const exo = game.settings.get(SISTEMA, "exorcismoActivo");
  const forzado = !!(exo && !exo.incienso && exo.participantes?.includes(actor.uuid));
  const supera = !forzado && elegido >= pesar;
  let cuerpo = "";
  const notas = [];
  if (forzado) notas.push("Durante el exorcismo y sin incienso purificador, el resultado es el 20: posesión.");
  if (supera) {
    cuerpo = `<div class="pdr-resultado exito">Resiste la desesperación</div>`;
  } else {
    // Firme y santuario (A3): el −1 se aplica al número buscado en la tabla, no a la comprobación
    const ajuste = forzado ? { total: 0, usados: [] } : sumaEspecial(actor, "desesperacionTabla");
    for (const u of ajuste.usados) if (u.tipo === "item" && u.item.type === "plegaria") await desgastePlegaria(u.item);
    const n = forzado ? 20 : Math.max(1, Math.min(20, elegido + ajuste.total));
    if (ajuste.total) notas.push(`Resultado ajustado ${elegido} → ${n} (${ajuste.usados.map(u => u.nombre).join(", ")}).`);
    const fila = DESESPERACION.find(f => f[0] === n);
    cuerpo = `<div class="pdr-resultado pifia">Desesperación ${n}: ${fila[1]}</div><p class="pdr-efecto">${fila[2]}</p>`;
    if (game.settings.get(SISTEMA, "efectosDesesperacion")) notas.push(...await aplicarDesesperacion(actor, n, fila));
    // Blasfemia (p. 11)
    if ((actor.system.vicio?.nombre ?? "").toLowerCase().includes("blasfemia")) notas.push(`Vicio (Blasfemia): ${VICIOS.blasfemia}`);
  }
  const dados = valores.map(v => `<span class="pdr-dado ${v === elegido ? "elegido" : "descartado"}">${v}</span>`).join("");
  const content = `<div class="pdr-tarjeta pdr-desesperacion">
    <header><img src="${actor.img}"><div><h3>Tirada de desesperación${m === "desventaja" ? " (D)" : m === "ventaja" ? " (V)" : ""}</h3>
    <span class="pdr-sub">1d20 ≥ Pesar (${pesar})${atribulado ? " · Atribulado" : ""}</span></div></header>
    <div class="pdr-linea-tirada">${dados}</div>${cuerpo}
    ${notas.length ? `<ul class="pdr-notas">${notas.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}</div>`;
  const chatData = { speaker: ChatMessage.getSpeaker({ actor }), content, rolls, sound: CONFIG.sounds.dice, flags: { [SISTEMA]: { tipo: "desesperacion", actorUuid: actor.uuid } } };
  ChatMessage.implementation.applyRollMode(chatData, game.settings.get("core", "rollMode"));
  return ChatMessage.implementation.create(chatData);
}

/** Aplica los efectos inequívocos de la tabla de desesperación (p. 28). */
async function aplicarDesesperacion(actor, n, fila) {
  const s = actor.system;
  const notas = [];
  const crearAfl = (datos = {}) => actor.createEmbeddedDocuments("Item", [{
    name: `${fila[1]}`, type: "afliccion", img: "icons/svg/terror.svg",
    system: { tipo: "desesperacion", efecto: fila[2], activa: true, descripcion: `<p>${fila[2]}</p>`, ...datos }
  }]);
  switch (n) {
    case 1: {
      const r = await new Roll("1d5").evaluate();
      const nuevo = Math.max(s.pesar.min, s.pesar.value - r.total);
      await reducirPesar(actor, s.pesar.value - nuevo, { motivo: "Fuerzas recobradas" });
      const m = await new Roll("2d10").evaluate();
      notas.push(`(V) a todas las tiradas durante ${m.total} minutos (2d10). Pesar reducido en ${r.total} (1d5), sin bajar del mínimo.`);
      await crearAfl({ duracion: `${m.total} minutos (2d10)`, efecto: "(V) a todas las tiradas." });
      break;
    }
    case 2: { const x = await sumarPesar(actor, 1); notas.push(x ? "+1 Pesar." : "El Pesar se evita."); break; }
    case 3: { const x = await sumarPesar(actor, 2); notas.push(`${x ? "+2 Pesar." : "El Pesar se evita."} Los aliados próximos reciben 1 de Pesar.`); notas.push(`<button type="button" data-pdr-histerico="${actor.uuid}"><i class="fa-solid fa-people-group"></i> +1 Pesar a los aliados próximos</button>`); break; }
    case 4: {
      const r = await new Roll("1d10").evaluate();
      await actor.update({ "system.pesar.min": s.pesar.min + 1, "system.pesar.value": Math.max(s.pesar.value, s.pesar.min + 1) });
      await crearAfl({ duracion: `${r.total} minutos (1d10)`, desventajas: ["todas"] });
      notas.push(`Pesar mínimo +1. (D) a todas las acciones durante ${r.total} minutos.`);
      break;
    }
    case 6: case 15: case 18: await crearAfl(); notas.push("Añadido como aflicción en la ficha."); break;
    case 8: {
      const pc = await perdidaConfianza(actor);
      await actor.createEmbeddedDocuments("Item", [{ name: `${fila[1]}`, type: "afliccion", img: "icons/svg/terror.svg", flags: pc.id ? { [SISTEMA]: { sinBono: pc.id } } : {},
        system: { tipo: "desesperacion", efecto: `${fila[2]} ${pc.texto.replace(/<[^>]+>/g, "")}`, activa: true, descripcion: `<p>${fila[2]}</p><p>${pc.texto}</p>` } }]);
      notas.push(pc.texto); break;
    }
    case 17: notas.push(await vicioAdicional(actor)); break;
    case 9: { const r = await new Roll("1d5").evaluate(); await crearAfl({ duracion: `${r.total} días (1d5)` }); notas.push(`Marcado durante ${r.total} días.`); break; }
    case 10: await crearAfl({ criticosAPifias: true }); notas.push("Aflicción «Desesperado» añadida: los críticos cuentan como pifias."); break;
    case 11: await actor.update({ "system.fatiga": 7 }); notas.push("Fatiga al nivel 7 (exhausto)."); break;
    case 12: await crearAfl({ desventajas: ["resolucion"] }); notas.push("(D) en salvaciones de Resolución hasta curarse."); break;
    case 13: await crearAfl({ desventajas: ["fe"] }); notas.push("(D) en salvaciones de Fe hasta curarse."); break;
    case 14: {
      const r = await new Roll("1d10").evaluate(); const r2 = await new Roll("2d10").evaluate();
      const nuevo = Math.max(s.pesar.min, s.pesar.value - r.total);
      await reducirPesar(actor, s.pesar.value - nuevo, { motivo: "Melancolía" });
      notas.push(`Se derrumba durante ${r2.total} minutos. Pesar reducido en ${r.total} (1d10), sin bajar del mínimo.`);
      break;
    }
    case 16: await crearAfl({ desesperacionConD: true }); notas.push("Las tiradas de desesperación se harán con (D) hasta curarse."); break;
    case 19: {
      await actor.update({ "system.heridas.max": Math.max(0, s.heridas.max - 1), "system.fatiga": 7, "system.pesar.min": s.pesar.min + 1, "system.pesar.value": Math.max(s.pesar.value, s.pesar.min + 1) });
      notas.push("Heridas máximas -1, exhausto (fatiga 7) y Pesar mínimo +1 permanentemente.");
      break;
    }
    case 20: { const r = await new Roll("1d5").evaluate(); await crearAfl({ duracion: `Exorcismo necesario en ${r.total} días (1d5)` }); notas.push(`Exorcismo necesario en ${r.total} días.`); break; }
    case 5: { // Profecía: una sola tirada para Pesar y Fe (A24)
      const r = await new Roll("1d5").evaluate();
      const x = await sumarPesar(actor, r.total);
      await actor.update({ "system.fe.value": actor.system.fe.value + r.total });
      notas.push(`Profecía (1d5 = ${r.total}): +${x} Pesar y +${r.total} Fe.`);
      break;
    }
    case 7: { const { enfermedad } = await import("../reglas/objetos.mjs"); await enfermedad(actor); notas.push("Enfermedad tirada y anotada en la ficha."); break; }
  }
  return notas;
}

/** Reduce el Pesar (sin bajar del mínimo) y, si corresponde, lo convierte en PX. */
export async function reducirPesar(actor, cantidad, { motivo = "" } = {}) {
  // Regla literal: cada punto de Pesar reducido, por el motivo que sea, se convierte en 1 PX (no baja del mínimo).
  const s = actor.system;
  const real = Math.max(0, Math.min(cantidad, s.pesar.value - s.pesar.min));
  if (!real) return 0;
  await actor.update({ "system.pesar.value": s.pesar.value - real, "system.px": s.px + real });
  return real;
}

/* ------------------------------------------------------------------ */
/*  Tablas de heridas y muerte                                         */
/* ------------------------------------------------------------------ */

/** Tira en la tabla de heridas. formula 1d10 (herida) o 1d5 (crítico). */
export async function tirarTablaHeridas({ actor = null, herida = "contundente", formula = "1d10", titulo = "Tabla de Heridas", crearAfliccion = false, aplicarSangrado = false }) {
  const col = PDR.tiposHerida[herida] ? herida : "contundente";
  const roll = await new Roll(formula).evaluate();
  const ajuste = actor ? sumaEspecial(actor, "heridasTabla").total : 0;
  const n = Math.max(1, Math.min(10, roll.total + ajuste));
  const fila = HERIDAS.find(f => f.n === n);
  const texto = fila[col];
  const notas = [];
  const datosH = actor ? await analizarHerida(texto) : null;
  let itemH = null, botonesH = [];
  if (actor && crearAfliccion) {
    const m = texto.match(/sangrado \((\d+)\)/i);
    const sang = m ? Number(m[1]) : 0;
    [itemH] = await actor.createEmbeddedDocuments("Item", [{
      name: `Herida: ${texto.split(":")[0].replace(/\.$/, "")}`, type: "afliccion", img: "icons/svg/blood.svg",
      system: { tipo: "herida", gravedad: fila.gravedad, efecto: texto, activa: true, desventajas: datosH.desventajas, duracion: datosH.duracion, descripcion: `<p><strong>${PDR.tiposHerida[col]} (${n}):</strong> ${texto}</p><p>Gravedad: ${fila.gravedad}</p>` }
    }]);
    notas.push("Herida anotada en la ficha.");
    if (aplicarSangrado && sang && actor.system.sangrado !== undefined) {
      await actor.update({ "system.sangrado": (actor.system.sangrado ?? 0) + sang });
      notas.push(`Sangrado +${sang} (total ${actor.system.sangrado}).`);
    }
    if (n >= 8 && actor.type === "personaje") notas.push(n === 10 ? "Herida mortal: tirada de muerte." : "Herida letal: tirada de muerte en 1d10 minutos.");
  }
  if (actor && (crearAfliccion || actor.type !== "personaje")) {
    const r = await aplicarHerida(actor, datosH, { n, item: itemH, conAfliccion: crearAfliccion });
    notas.push(...r.notas); botonesH = r.botones;
  }
  const content = `<div class="pdr-tarjeta pdr-heridas">
    <header>${actor ? `<img src="${actor.img}">` : ""}<div><h3>${titulo}</h3><span class="pdr-sub">${formula} · ${PDR.tiposHerida[col]}</span></div></header>
    <div class="pdr-linea-tirada"><span class="pdr-dado elegido">${n}</span><span class="pdr-gravedad">${fila.gravedad}</span></div>
    <p class="pdr-efecto">${texto}</p>
    ${notas.length ? `<ul class="pdr-notas">${notas.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}
    ${botonesH.length ? `<div class="pdr-botones">${botonesH.join("")}</div>` : ""}
    ${actor?.type === "personaje" && n >= 8 ? `<div class="pdr-botones"><button type="button" data-pdr-accion="muerte"><i class="fa-solid fa-skull-crossbones"></i> Tirada de muerte</button></div>` : ""}</div>`;
  const chatData = { speaker: actor ? ChatMessage.getSpeaker({ actor }) : ChatMessage.getSpeaker(), content, rolls: [roll], sound: CONFIG.sounds.dice, flags: { [SISTEMA]: { tipo: "heridas", actorUuid: actor?.uuid, titulo } } };
  ChatMessage.implementation.applyRollMode(chatData, game.settings.get("core", "rollMode"));
  return ChatMessage.implementation.create(chatData);
}

/** Tirada de muerte (p. 30): 1d10 en secreto para el Maestresala. */
export async function tiradaMuerte(actor) {
  const roll = await new Roll("1d10").evaluate();
  const n = roll.total;
  const texto = n === 1 ? "Recuperas la consciencia en 2d10 minutos."
    : n <= 6 ? "Haz una salvación de Cuerpo. Crítico: recuperas la consciencia en 1d10 minutos y tu Salud máxima se reduce en 1 permanentemente. Éxito: recuperas la consciencia en 2d10 minutos y tu Salud máxima se reduce en 1d5 permanentemente. Fallo: morirás en 1d5 asaltos si no te ayudan. Pifia: sangrientos estertores de muerte."
    : "Sangrientos estertores de muerte.";
  const content = `<div class="pdr-tarjeta pdr-muerte">
    <header><img src="${actor.img}"><div><h3>Tirada de muerte (secreta)</h3><span class="pdr-sub">${actor.name}</span></div></header>
    <div class="pdr-linea-tirada"><span class="pdr-dado elegido">${n}</span></div><p class="pdr-efecto">${texto}</p>
    <p class="pdr-aviso">Cuando un aliado pase un asalto atendiendo al herido, el resultado puede ser revelado y aplicado.</p>
    <div class="pdr-botones"><button type="button" data-pdr-accion="revelar-muerte" data-n="${n}"><i class="fa-solid fa-eye"></i> Revelar</button></div></div>`;
  const chatData = { speaker: ChatMessage.getSpeaker({ actor }), content, rolls: [roll], whisper: ChatMessage.getWhisperRecipients("GM").map(u => u.id), blind: true,
    flags: { [SISTEMA]: { tipo: "muerte", actorUuid: actor.uuid, n } } };
  return ChatMessage.implementation.create(chatData);
}

export async function revelarMuerte(actor, n) {
  const min = n === 1 ? (await new Roll("2d10").evaluate()).total : 0;
  const texto = n === 1 ? `Recupera la consciencia en ${min} minutos (2d10).`
    : n <= 6 ? "Debe hacer una salvación de Cuerpo."
    : "Sangrientos estertores de muerte.";
  const botones = n >= 2 && n <= 6 ? `<div class="pdr-botones"><button type="button" data-pdr-accion="salvacion-muerte"><i class="fa-solid fa-shield-heart"></i> Salvación de Cuerpo</button></div>` : "";
  return ChatMessage.implementation.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class="pdr-tarjeta pdr-muerte"><header><img src="${actor.img}"><div><h3>Tirada de muerte: ${n}</h3></div></header><p class="pdr-efecto">${texto}</p>${botones}</div>`,
    flags: { [SISTEMA]: { tipo: "muerte-revelada", actorUuid: actor.uuid, n, muere: n >= 7 } }
  });
}

/** Resultado de la salvación de Cuerpo de la tabla de muerte. */
export async function salvacionMuerte(actor) {
  const r = await tirarClave(actor, "cuerpo", { conDialogo: true, etiqueta: "Salvación de Cuerpo (tabla de muerte)" });
  if (!r) return;
  const t = { "1d10": (await new Roll("1d10").evaluate()).total, "2d10": (await new Roll("2d10").evaluate()).total, "1d5": (await new Roll("1d5").evaluate()).total };
  const textos = {
    critico: `Recupera la consciencia en ${t["1d10"]} minutos (1d10). Su Salud máxima se reduce en 1 permanentemente.`,
    exito: `Recupera la consciencia en ${t["2d10"]} minutos (2d10). Su Salud máxima se reduce en 1d5 permanentemente.`,
    fallo: `Morirá en ${t["1d5"]} asaltos (1d5) si no le ayudan.`,
    pifia: "Sangrientos estertores de muerte."
  };
  let extra = "";
  if (r.resultado === "critico") { await actor.update({ "system.salud.max": Math.max(0, actor.system.salud.max - 1) }); extra = "Salud máxima -1 aplicada."; }
  if (r.resultado === "exito") { const d = await new Roll("1d5").evaluate(); await actor.update({ "system.salud.max": Math.max(0, actor.system.salud.max - d.total) }); extra = `Salud máxima -${d.total} aplicada.`; }
  return ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="pdr-tarjeta"><p class="pdr-efecto">${textos[r.resultado]}</p>${extra ? `<p class="pdr-aviso">${extra}</p>` : ""}</div>`,
    flags: { [SISTEMA]: { tipo: "muerte-salvacion", actorUuid: actor.uuid, muere: r.resultado === "pifia" } } });
}
