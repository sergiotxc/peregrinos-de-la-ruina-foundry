import { crearEfecto } from "../reglas/efectos.mjs";
import { trasFalloSalvacion, desventajaContra, modoForzado, avisoCintas, prepararBocaVhuche } from "../reglas/especiales.mjs";
import { bonoHabilidad } from "../reglas/heridas.mjs";
/**
 * Ataques y poderes de criaturas (y de cualquier actor que los tenga).
 * - tirada «combate» o «instinto»: el atacante tira; con éxito aparecen los botones de daño y efectos.
 * - sin tirada: el efecto ocurre y la víctima hace la salvación que indique el poder.
 * Decisión del usuario: los poderes físicos (Azote, Envolver, Herir, Llamas, Ráfaga, Tragar) tiran Combate;
 * los mentales o de área solo piden la salvación de la víctima; la Bruja y el Nigromante tiran Instinto (p. 63).
 */
import { SISTEMA, PDR, etiquetaClave } from "../config.mjs";
import { dialogoTirada, tiradaPorcentual, tirarClave, tiradaDesesperacion, textoOpciones } from "./tirada.mjs";
import { aplicarDano, recibirHerida, objetivosDelUsuario, opcionesAplicar, tarjetaResumen, formulaConNivel, textoExtraImpar, textoSalvacion, esSalvacion, aplicarCustodia } from "./dano.mjs";

const attr = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** ¿El objeto tiene alguna mecánica que tirar o aplicar? */
export function tieneMecanica(item) {
  const s = item?.system;
  if (!s) return false;
  return !!(s.tirada || s.dano || s.salvacion?.clave || s.heridaGolpe || s.danoExtra || s.tiradaLibre);
}

/** Nivel de poder del demonio (0 si no aplica). */
export function nivelDe(actor) { return actor?.type === "criatura" ? (actor.system.nivelDemonio || 0) : 0; }

/** Valor con el que tira el actor (null si no tiene). */
export function valorTirada(actor, clave) {
  const s = actor.system;
  if (actor.type === "criatura") return clave === "combate" ? s.combate : clave === "instinto" ? s.instinto : null;
  if (actor.type === "empleado") return s[clave]?.value ?? null;
  return s.atributos?.[clave]?.value ?? s.salvaciones?.[clave]?.value ?? null;
}

/** Líneas que resumen la mecánica de un ataque o poder. */
export function resumenAccion(item, nivel = 0) {
  const s = item.system;
  const l = [];
  if (s.dano) l.push(`Daño ${formulaConNivel(s.dano, s.porNivel, nivel).replace("@arma", "como su arma")}${s.herida ? " " + (PDR.tiposHerida[s.herida] ?? s.herida).toLowerCase() : ""}${s.porNivel && !(nivel > 0) ? ` (+${s.porNivel} por nivel del demonio)` : ""}.`);
  const extra = textoExtraImpar(s.extraImpar, nivel);
  if (extra) l.push(extra);
  if (s.objetivos) l.push(`Objetivos: ${s.objetivos}.`);
  if (s.ignoraPA) l.push(`Ignora ${s.ignoraPA} de PA.`);
  if (s.paExtra) l.push(`-${s.paExtra} de PA extra a la armadura.`);
  if (s.sangrado) l.push(`Sangrado (${s.sangrado}) si el daño supera la PA.`);
  if (s.heridaGolpe) l.push(`Al acertar causa una Herida (${s.heridaGolpe} en la tabla${s.heridaGolpeColumna ? ", columna " + PDR.tiposHerida[s.heridaGolpeColumna].toLowerCase() : ""}).`);
  if (s.salvacion?.clave) l.push(textoSalvacion(s.salvacion));
  if (s.danoExtra) l.push(`${s.danoExtraTexto || "Daño adicional"}: ${s.danoExtra}.`);
  if (s.tiradaLibre) l.push(`${s.tiradaLibreTexto || "Tirada"}: ${s.tiradaLibre}.`);
  if (s.especial) l.push(s.especial);
  return l;
}

/** Botones de la tarjeta (los de daño y crítico de las tiradas los añade tiradaPorcentual). */
export function botonesAccion(item, { incluirDano = false } = {}) {
  const s = item.system;
  const b = [];
  if (incluirDano && s.dano) b.push(`<button type="button" data-pdr-accion="dano"><i class="fa-solid fa-burst"></i> Tirar daño</button>`);
  if (s.salvacion?.clave && !s.dano) b.push(`<button type="button" data-pdr-accion="salvacion"><i class="fa-solid fa-shield-heart"></i> Salvación de los objetivos</button>`);
  if (s.heridaGolpe) b.push(`<button type="button" data-pdr-accion="herida-golpe"><i class="fa-solid fa-droplet"></i> Causar Herida a los objetivos</button>`);
  if (s.danoExtra) b.push(`<button type="button" data-pdr-accion="dano-extra"><i class="fa-solid fa-burst"></i> ${attr(s.danoExtraTexto || "Daño adicional")} (${attr(s.danoExtra)})</button>`);
  if (s.tiradaLibre) b.push(`<button type="button" data-pdr-accion="dano-libre" data-formula="${attr(s.tiradaLibre)}" data-nombre="${attr(item.name + (s.tiradaLibreTexto ? ": " + s.tiradaLibreTexto : ""))}"><i class="fa-solid fa-dice"></i> Tirar ${attr(s.tiradaLibre)}${s.tiradaLibreTexto ? " (" + attr(s.tiradaLibreTexto) + ")" : ""}</button>`);
  return b;
}

const clonarSalv = (s) => s?.clave ? foundry.utils.deepClone(s) : null;

/** Usa un ataque o poder: tirada del atacante (si la tiene) o tarjeta directa. */
export async function usarAccion(actor, item) {
  item = await prepararBocaVhuche(actor, item);
  const s = item.system;
  const nivel = nivelDe(actor);
  const tipoTxt = item.type === "poder" ? "Poder" : "Ataque";
  const resumen = resumenAccion(item, nivel);
  if (actor.type === "personaje" && item.type === "poder") return invocar(actor, item);
  if (s.tirada) {
    const valor = valorTirada(actor, s.tirada);
    if (valor === null || valor === undefined) return ui.notifications.warn(`${actor.name} no tiene valor de ${etiquetaClave(s.tirada)} para usar ${item.name}.`);
    const esPJ = actor.type === "personaje";
    const opciones = await dialogoTirada({
      actor, titulo: `${tipoTxt}: ${item.name} (${etiquetaClave(s.tirada)})`, clave: s.tirada, modoInicial: s.modo || modoForzado(actor, item),
      permitirHabilidad: esPJ && s.tirada === "combate",
      extraHTML: (avisoCintas(actor) ? `<p class="pdr-aviso">${avisoCintas(actor)}</p>` : "") + (resumen.length ? `<ul class="pdr-notas">${resumen.map(t => `<li>${t}</li>`).join("")}</ul>` : "")
    });
    if (!opciones) return;
    const hab = opciones.habilidadId ? actor.items.get(opciones.habilidadId) : null;
    const bono = bonoHabilidad(actor, hab);
    return tiradaPorcentual({
      actor, clave: s.tirada, objetivo: valor + bono + (opciones.modificador || 0), etiqueta: `${tipoTxt}: ${item.name}`,
      modo: opciones.modo, habilidad: hab ? { nombre: hab.name, bono } : null, tipo: s.tirada === "combate" ? "combate" : "atributo",
      contexto: { ataque: true, accion: true, itemId: item.id, nombre: item.name, conDano: !!s.dano, critico: s.tirada === "combate",
        botonesExito: botonesAccion(item), salvacion: clonarSalv(s.salvacion) },
      falloAutomatico: !!opciones.falloAutomatico,
      flavor: resumen.join(" ") + (textoOpciones(opciones) ? " · " + textoOpciones(opciones) : "")
    });
  }
  return tarjetaAccion(actor, item, nivel);
}

/**
 * Invocación de un poder por un Iniciado de los Secretos (Chain Censer, p. 5): salvación de Cordura.
 * Crítico: el poder se duplica. Fallo: no se invoca (+Pesar, como siempre). Pifia: tabla de fallos críticos.
 * El nivel del poder es el del Iniciado por defecto y se puede cambiar en el diálogo.
 */
async function invocar(actor, item) {
  const s = item.system;
  if (/^(invulnerab|posesi|vil cacofon)/i.test(item.name)) return ui.notifications.warn("Los Iniciados no pueden acceder a Invulnerabilidad, Posesión ni Vil cacofonía.");
  // Palabras de poder (tatuaje): invoca como si fuera un nivel superior
  const nivelPJ = (actor.system.nivel || 1) + (actor.items.some(i => i.type === "tatuaje" && /palabras de poder/i.test(i.name)) ? 1 : 0);
  const resumen = resumenAccion(item, nivelPJ);
  const opciones = await dialogoTirada({
    actor, titulo: `Invocación: ${item.name} (salvación de Cordura)`, clave: "cordura",
    extraHTML: `<div class="form-group"><label>Nivel del poder</label><input type="number" name="nivelPoder" value="${nivelPJ}" min="0" step="1"></div>
      ${resumen.length ? `<ul class="pdr-notas">${resumen.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}`
  });
  if (!opciones) return;
  const nivel = Math.max(0, Number(opciones.extra?.nivelPoder?.value) || 0);
  const res = resumenAccion(item, nivel);
  return tiradaPorcentual({
    actor, clave: "cordura", objetivo: actor.system.salvaciones.cordura.value + (opciones.modificador || 0), etiqueta: `Invocación: ${item.name}`,
    modo: opciones.modo, tipo: "salvacion",
    contexto: { ataque: true, accion: true, itemId: item.id, nombre: item.name, nivel, conDano: !!s.dano, critico: false,
      botonesExito: botonesAccion(item), salvacion: clonarSalv(s.salvacion),
      botonesPifia: [`<button type="button" data-pdr-accion="tabla" data-nombre="Iniciado: salvaciones de Cordura con fallo crítico"><i class="fa-solid fa-table-list"></i> Tabla de fallos críticos del Iniciado</button>`],
      notaCritico: "Éxito crítico: el poder desatado se duplica." },
    flavor: res.join(" ") + ` Nivel del poder: ${nivel}.`
  });
}

/** Tarjeta de un ataque o poder sin tirada del atacante. */
export async function tarjetaAccion(actor, item, nivel = nivelDe(actor)) {
  const tipoTxt = item.type === "poder" ? "Poder" : "Ataque";
  const resumen = resumenAccion(item, nivel);
  const desc = item.type === "poder" ? await foundry.applications.ux.TextEditor.implementation.enrichHTML(item.system.descripcion ?? "", { relativeTo: item }) : "";
  const botones = botonesAccion(item, { incluirDano: true });
  const content = `<div class="pdr-tarjeta pdr-accion">
    <header><img src="${item.img}"><div><h3>${tipoTxt}: ${item.name}</h3><span class="pdr-sub">${actor.name}${nivel ? ` · nivel de poder ${nivel}` : ""} · sin tirada para acertar</span></div></header>
    ${desc ? `<div class="pdr-desc">${desc}</div>` : ""}
    ${resumen.length ? `<ul class="pdr-notas">${resumen.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}
    ${botones.length ? `<div class="pdr-botones">${botones.join("")}</div>` : ""}</div>`;
  return ChatMessage.implementation.create({
    speaker: ChatMessage.getSpeaker({ actor }), content,
    flags: { [SISTEMA]: { tipo: "accion", actorUuid: actor.uuid, nombre: item.name, contexto: { accion: true, itemId: item.id, nombre: item.name, salvacion: clonarSalv(item.system.salvacion) } } }
  });
}

/** Salvación de los objetivos contra un ataque o poder; aplica el daño de la tarjeta (si lo hay) y los efectos del fallo. */
export async function resolverSalvacion(mensaje) {
  const f = mensaje.flags?.[SISTEMA] ?? {};
  const salv = f.salvacion ?? f.contexto?.salvacion;
  if (!salv?.clave) return ui.notifications.warn("Esta tarjeta no indica ninguna salvación.");
  const objetivos = objetivosDelUsuario();
  if (!objetivos) return;
  const nombre = f.nombre ?? f.contexto?.nombre ?? "el ataque";
  const total = f.tipo === "dano" ? (f.total || 0) : 0;
  let op = null;
  if (total > 0) {
    op = await opcionesAplicar(objetivos, { total, herida: f.herida, titulo: `Salvación y daño: ${nombre}`, intro: `<p>${textoSalvacion(salv)}</p>`, hiereDemonios: !!f.hiereDemonios });
    if (!op) return;
  }
  const resumen = [];
  for (const a of objetivos) {
    let clave = salv.clave;
    if (clave.startsWith("azar:")) {
      const ops = clave.slice(5).split(",").map(c => c.trim()).filter(Boolean);
      const r = await new Roll(`1d${ops.length}`).evaluate();
      clave = ops[r.total - 1];
      resumen.push(`${a.name}: le toca al azar ${etiquetaClave(clave)} (1d${ops.length} = ${r.total}).`);
    }
    if (clave === "desesperacion") {
      if (a.type === "personaje") { await tiradaDesesperacion(a); resumen.push(`${a.name} hace una tirada de desesperación.`); }
      else resumen.push(`${a.name} no hace tiradas de desesperación.`);
      continue;
    }
    const nomTirada = `${esSalvacion(clave) ? "salvación" : "tirada"} de ${etiquetaClave(clave)}`;
    // Pushermun, «Crear ansia» (Chain Censer): con el vicio de la adicción, la salvación va con (D)
    const ansia = /crear ansia/i.test(nombre) && a.type === "personaje";
    const adicto = ansia && /adicci/i.test(a.system.vicio?.nombre ?? "");
    const edipo = desventajaContra(a, mensaje);
    const r = await tirarClave(a, clave, { etiqueta: `${nomTirada[0].toUpperCase()}${nomTirada.slice(1)} contra ${nombre}`, ...(adicto || edipo ? { modoInicial: "desventaja" } : {}) });
    if (adicto) resumen.push(`${a.name} tiene el vicio de la adicción: salvación con (D).`);
    if (edipo) resumen.push(`${a.name} (lujuria o gula) tira con (D) contra la Madre de Leche.`);
    if (!r) { resumen.push(`${a.name}: tirada cancelada.`); continue; }
    const falla = !r.exito;
    resumen.push(`${a.name} ${falla ? "<strong>falla</strong>" : "<strong>supera</strong>"} la ${nomTirada}.`);
    if (total > 0) {
      const d = salv.dano === "mitad" ? (falla ? total : Math.floor(total / 2)) : salv.dano === "fallo" ? (falla ? total : 0) : total;
      const cu = d > 0 ? await aplicarCustodia(a, d, op) : { total: d };
      if (cu.linea) resumen.push(cu.linea);
      if (cu.total > 0) resumen.push(...await aplicarDano(a, { total: cu.total, herida: op.herida, ignoraPA: f.ignoraPA || 0, paExtra: f.paExtra || 0, sangrado: f.sangrado || 0, escudoAbsorbe: op.escudoAbsorbe, sinArmadura: op.sinArmadura, hiereDemonios: op.hiereDemonios }));
      else resumen.push(`${a.name} evita el daño.`);
    }
    if (falla) resumen.push(...await efectosFallo(a, salv, nombre));
    if (falla && ansia) resumen.push(await crearAnsia(a));
    if (falla) resumen.push(...await trasFalloSalvacion(a, mensaje));
  }
  return tarjetaResumen(`Salvación: ${nombre}`, resumen);
}

/**
 * Ansia sobrenatural del Pushermun: desencadenante y efecto al azar durante 1d10 días.
 * Solo se puede tener un ansia sobrenatural a la vez.
 */
async function crearAnsia(actor) {
  if (actor.items.some(i => i.type === "afliccion" && i.system.activa && i.getFlag(SISTEMA, "ansia"))) return `${actor.name} ya tiene un ansia sobrenatural: no puede tener otra a la vez.`;
  const tirar = async (n) => {
    const pack = game.packs.get(`${SISTEMA}.tablas`);
    const e = pack ? (await pack.getIndex()).find(x => x.name === n) : null;
    const t = e ? await pack.getDocument(e._id) : game.tables.getName(n);
    const r = t ? await t.roll() : null;
    return r ? r.results.map(x => x.description || x.text || x.name).join(" ").replace(/<[^>]+>/g, "").trim() : "";
  };
  const des = await tirar("Pushermun: desencadenante"), efe = await tirar("Pushermun: efecto");
  const dias = (await new Roll("1d10").evaluate()).total;
  await actor.createEmbeddedDocuments("Item", [{ name: `Ansia sobrenatural: ${des.toLowerCase()}`, type: "afliccion", img: "icons/svg/pill.svg",
    flags: { [SISTEMA]: { ansia: true } },
    system: { activa: true, duracion: `${dias} días`, efecto: `Cada vez que: ${des}. Efecto: ${efe}`, descripcion: `<p><strong>Desencadenante:</strong> ${des}</p><p><strong>Efecto:</strong> ${efe}</p><p>Dura ${dias} días (1d10).</p>` } }]);
  return `${actor.name} contrae un ansia sobrenatural durante ${dias} días: cada vez que ${des.toLowerCase()} → ${efe}`;
}

/** Ruta del valor de una clave en el actor (para pérdidas de atributo o salvación). */
function rutaClave(actor, clave) {
  const s = actor.system;
  if (actor.type === "personaje") {
    if (s.atributos[clave]) return `system.atributos.${clave}.value`;
    if (s.salvaciones[clave]) return `system.salvaciones.${clave}.value`;
    if (clave === "resolucion" || clave === "fe") return `system.${clave}.value`;
  }
  if (actor.type === "empleado" && s[clave]?.value !== undefined) return `system.${clave}.value`;
  return null;
}

/** Efectos automáticos de una salvación fallida. */
async function efectosFallo(actor, salv, nombre) {
  const l = [];
  if (salv.perdida && salv.perdidaClave) {
    const ruta = rutaClave(actor, salv.perdidaClave);
    const r = await new Roll(salv.perdida).evaluate();
    if (ruta) {
      const antes = foundry.utils.getProperty(actor, ruta) ?? 0;
      await actor.update({ [ruta]: Math.max(0, antes - r.total) });
      l.push(`${actor.name} pierde ${r.total} de ${etiquetaClave(salv.perdidaClave)} (${antes} → ${Math.max(0, antes - r.total)}).`);
    } else l.push(`${actor.name} perdería ${r.total} de ${etiquetaClave(salv.perdidaClave)} (no tiene ese valor en su ficha).`);
  }
  if (salv.pesar && actor.type === "personaje") {
    const r = await new Roll(salv.pesar).evaluate();
    await actor.update({ "system.pesar.value": actor.system.pesar.value + r.total });
    l.push(`${actor.name} recibe ${r.total} de Pesar extra (ahora ${actor.system.pesar.value}).`);
  }
  if (salv.herida) l.push(...await recibirHerida(actor, { formula: salv.herida, columna: salv.heridaColumna, titulo: nombre }));
  if (salv.efectoClave) {
    const modo = salv.efectoModo || "desventaja";
    const usos = Number(salv.efectoUsos) || null;
    const r = await crearEfecto(actor, {
      nombre, img: "icons/svg/daze.svg", usos,
      mods: [{ clave: salv.efectoClave, valor: Number(salv.efectoValor) || 0, modo }],
      descripcion: salv.texto || ""
    });
    l.push(r.texto);
  }
  if (salv.texto) l.push(`${actor.name}: ${salv.texto}`);
  return l;
}

/** Herida directa a los objetivos (Aplastar del gusano infernal, etc.). */
export async function heridaAObjetivos(item) {
  const objetivos = objetivosDelUsuario();
  if (!objetivos) return;
  const l = [];
  for (const a of objetivos) l.push(...await recibirHerida(a, { formula: item.system.heridaGolpe, columna: item.system.heridaGolpeColumna, titulo: item.name }));
  return tarjetaResumen(`${item.name}: Herida`, l);
}

/** Golpe crítico (p. 30): 1d5 en la tabla de Heridas aplicado al adversario; también ocupa una Herida (confirmado). */
export async function golpeCritico(columna) {
  const objetivos = [...game.user.targets].map(t => t.actor).filter(Boolean);
  if (!objetivos.length) return null;
  const sinPermiso = objetivos.filter(a => !a.isOwner);
  if (sinPermiso.length) { ui.notifications.warn(`No tienes permiso para modificar a: ${sinPermiso.map(a => a.name).join(", ")}. Pide al Maestresala que aplique el crítico.`); return false; }
  const l = [];
  for (const a of objetivos) l.push(...await recibirHerida(a, { formula: "1d5", columna, titulo: "Golpe crítico" }));
  await tarjetaResumen("Golpe crítico", l);
  return true;
}
