/**
 * Uso de objetos: tarjetas con botones para cada acción (curar, dañar, Pesar, fatiga, efectos temporales, tablas…),
 * consumibles con usos, usos diarios, plegarias habladas y escritas, instrumentos, enfermedades, invocación de ángeles y animales.
 * Decisiones aprobadas por el usuario: VERIFICACION.md, A1-A26.
 */
import { SISTEMA, PDR, etiquetaClave } from "../config.mjs";
import { tirarClave, tirarHabilidad, reducirPesar } from "../dice/tirada.mjs";
import { tirarDano, aplicarDano, recibirHerida, tarjetaResumen, opcionesAplicar } from "../dice/dano.mjs";
import { crearEfecto, sumarPesar, desgastePlegaria, valorClave, modsTirada, gastarMods } from "./efectos.mjs";

const attr = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const norm = (t) => String(t ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

/** Objetivos marcados que el usuario puede modificar; si no hay, el propio actor (A4). */
export function objetivosOPropio(actor) {
  const marcados = [...game.user.targets].map(t => t.actor).filter(Boolean);
  if (!marcados.length) return actor ? [actor] : [];
  const sin = marcados.filter(a => !a.isOwner);
  if (sin.length) { ui.notifications.warn(`No tienes permiso para modificar a: ${sin.map(a => a.name).join(", ")}. Pide al Maestresala que lo aplique.`); return []; }
  return marcados;
}

/** Texto de una acción para su botón. */
export function etiquetaAccion(a) {
  if (a.etiqueta) return a.etiqueta;
  const f = a.formula ? ` ${a.formula}` : "";
  switch (a.tipo) {
    case "curar": return `Curar${f} de Salud`;
    case "dano": return `Tirar daño${f}`;
    case "danoPropio": return `Recibir daño${f}`;
    case "pesar": return a.signo === "-" ? `Reducir Pesar${f}` : `Recibir Pesar${f}`;
    case "fatiga": return `Fatiga +${a.formula}`;
    case "valor": return `${a.signo === "-" ? "−" : "+"}${a.formula} ${a.clave.split(",").map(etiquetaClave).join(" y ")}`;
    case "efecto": return `Aplicar: ${a.nombre || "efecto"}${a.duracion ? ` (${a.duracion})` : ""}`;
    case "sangrado": return a.formula === "detener" || !a.formula ? "Detener el sangrado" : `Reducir sangrado ${a.formula}`;
    case "quitarAfliccion": return `Curar ${a.nombre}`;
    case "salvacion": return `Salvación de ${etiquetaClave(a.clave)}`;
    case "salvacionPropia": return `Salvación de ${etiquetaClave(a.clave)}`;
    case "tirada": return `Tirar ${a.formula}${a.texto ? ` (${a.texto})` : ""}`;
    case "tabla": return `Tabla: ${a.nombre}`;
    case "criatura": return `Crear ficha: ${a.nombre}`;
    case "herida": return "Recibir una Herida";
    case "caida": return "Daño por caída (1d5 cada 3 m)";
    case "enfermedad": return "Tirar enfermedad";
    case "desgaste": return "Tirar desgaste (1d100)";
    default: return a.tipo;
  }
}

/** Acción principal de un objeto (ficha o barra rápida). */
export async function usarObjeto(item) {
  const actor = item.actor;
  const s = item.system;
  if (item.type === "plegaria" && s.tipo === "hablada") return recitar(item);
  if (item.type === "equipo" && s.categoria === "instrumento") return tocar(item);
  if (!actor) return item.mostrar();
  const acciones = s.acciones ?? [];
  // Usos diarios (A9)
  if (s.diario && acciones.length) {
    if (s.usadoHoy) {
      const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: item.name }, content: `<div class="pdr-dialogo"><p>${item.name} ya se ha usado hoy. ¿Usarlo de todas formas?</p></div>`, rejectClose: false });
      if (!ok) return;
    }
    await item.update({ "system.usadoHoy": true });
  }
  // Consumibles (A17)
  if (s.usos?.max > 0 && acciones.length) {
    if (s.usos.value <= 0) return ui.notifications.warn(`No quedan usos de ${item.name}.`);
    await item.update({ "system.usos.value": s.usos.value - 1 });
  }
  // Requiere una tirada previa (vendas con Primeros auxilios…)
  if (s.requiere?.clave) {
    const hab = s.requiere.habilidad ? actor.items.find(i => i.type === "habilidad" && norm(i.name) === norm(s.requiere.habilidad)) : null;
    const r = hab ? await tirarHabilidad(actor, hab) : await tirarClave(actor, s.requiere.clave, { etiqueta: `${item.name}: ${s.requiere.etiqueta || "tirada"}`, permitirHabilidad: true });
    if (!r?.exito) return r;
    if (hab && /primeros auxilios|cirug/i.test(hab.name)) return r; // la tirada ya trae sus botones (detener sangrado, curar)
  }
  return tarjetaObjeto(item);
}

/** Tarjeta del objeto con un botón por acción. */
export async function tarjetaObjeto(item, { titulo = null, nota = "" } = {}) {
  const s = item.system;
  const actor = item.actor;
  const acciones = s.acciones ?? [];
  const resumen = [];
  if (s.efecto) resumen.push(`<strong>Efecto:</strong> ${s.efecto}`);
  if (s.poder) resumen.push(`<strong>Poder:</strong> ${s.poder}`);
  if (s.usos?.max > 0) resumen.push(`Usos: ${s.usos.value}/${s.usos.max}`);
  if (s.diario) resumen.push(s.usadoHoy ? "Usado hoy (se reinicia al dormir)." : "Una vez al día.");
  if (item.type === "plegaria" && s.tipo === "escrita") resumen.push("Plegaria escrita: el desgaste (1d100, se destruye con 99) se tira solo cada vez que actúa su poder.");
  const botones = acciones.map((a, i) => `<button type="button" data-pdr-accion="objeto" data-i="${i}"><i class="fa-solid fa-hand-sparkles"></i> ${attr(etiquetaAccion(a))}</button>`);
  if (item.type === "plegaria" && s.tipo === "escrita") botones.push(`<button type="button" data-pdr-accion="desgaste"><i class="fa-solid fa-fire"></i> Tirar desgaste (1d100)</button>`);
  const content = `<div class="pdr-tarjeta pdr-objeto">
    <header><img src="${item.img}"><div><h3>${titulo ?? item.name}</h3>${actor ? `<span class="pdr-sub">${actor.name}</span>` : ""}</div></header>
    ${resumen.length ? `<ul class="pdr-notas">${resumen.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}
    ${nota ? `<p class="pdr-aviso">${nota}</p>` : ""}
    ${botones.length ? `<div class="pdr-botones">${botones.join("")}</div>` : ""}</div>`;
  return ChatMessage.implementation.create({
    speaker: ChatMessage.getSpeaker({ actor }), content,
    flags: { [SISTEMA]: { tipo: "objeto", actorUuid: actor?.uuid, itemUuid: item.uuid, contexto: { itemId: item.id } } }
  });
}

/** Ejecuta la acción i de un objeto (botón de la tarjeta). */
export async function ejecutarAccion(item, i) {
  const a = item.system.acciones?.[i];
  if (!a) return;
  const actor = item.actor;
  const lineas = [];
  const tirar = async (f) => (await new Roll(f || "0").evaluate()).total;
  const destino = () => a.objetivo === "objetivos" ? objetivosOPropio(actor) : (actor ? [actor] : []);
  switch (a.tipo) {
    case "curar": {
      for (const t of destino()) lineas.push(await curar(t, a.formula, { fuente: item.name }));
      break;
    }
    case "dano": return tirarDano(actor, { nombre: `${item.name}${a.texto ? ": " + a.texto : ""}`, dano: a.formula, herida: a.clave });
    case "danoPropio": {
      for (const t of destino()) {
        const n = await tirar(a.formula);
        lineas.push(`${item.name}: ${n} de daño (${a.formula}).`, ...await aplicarDano(t, { total: n, herida: a.clave, sinArmadura: true }));
      }
      break;
    }
    case "caida": {
      const m = await foundry.applications.api.DialogV2.prompt({ window: { title: "Caída" }, content: `<div class="pdr-dialogo"><div class="form-group"><label>Metros de caída</label><input type="number" name="m" value="3" min="0"></div></div>`, ok: { callback: (e, b) => Number(b.form.elements.m.value) || 0 }, rejectClose: false });
      if (!m) return;
      const dados = Math.max(1, Math.floor(m / 3));
      for (const t of destino()) { const n = await tirar(`${dados}d5`); lineas.push(`Caída de ${m} m: ${n} de daño (${dados}d5).`, ...await aplicarDano(t, { total: n, herida: "contundente", sinArmadura: true })); }
      break;
    }
    case "pesar": {
      for (const t of destino()) {
        if (t.type !== "personaje") continue;
        const n = await tirar(a.formula);
        if (a.signo === "-") { const real = await reducirPesar(t, n, { motivo: item.name }); lineas.push(`${t.name}: Pesar −${real} (${a.formula}).`); }
        else { const real = await sumarPesar(t, n, { motivo: item.name }); lineas.push(`${t.name}: Pesar +${real} (${a.formula}).`); }
      }
      break;
    }
    case "fatiga": {
      for (const t of destino()) {
        if (t.type !== "personaje") continue;
        const n = await tirar(a.formula);
        const nuevo = Math.min(7, (t.system.fatiga || 0) + n);
        await t.update({ "system.fatiga": nuevo });
        lineas.push(`${t.name}: fatiga +${n} (${a.formula}), ahora ${nuevo}.`);
      }
      break;
    }
    case "valor": {
      const n = await tirar(a.formula);
      for (const t of destino()) for (const k of a.clave.split(",").map(x => x.trim())) lineas.push(await cambiarValor(t, k, a.signo === "-" ? -n : n));
      break;
    }
    case "efecto": {
      let objetivos = destino();
      let arma = "";
      if (a.turibulo) {
        // Incienso en combate (A18): con turíbulo, tirada de Agilidad para llevar el humo a los objetivos marcados
        const usar = game.combat?.started && [...game.user.targets].length && actor?.items.some(x => /turibulo/i.test(norm(x.name)));
        if (usar) {
          const r = await tirarClave(actor, "agilidad", { etiqueta: `${item.name}: llevar el humo con el turíbulo (Agilidad)` });
          if (!r?.exito) { lineas.push("El humo no llega a los objetivos: solo afecta a quien lo usa."); objetivos = [actor]; }
          else objetivos = objetivosOPropio(actor);
        } else objetivos = [actor];
      }
      if (a.objetivo === "arma") {
        // Óleo matademonios (A19): se aplica a un arma elegida
        const armas = actor.items.filter(x => x.type === "arma");
        if (!armas.length) return ui.notifications.warn("No hay armas a las que aplicarlo.");
        arma = await foundry.applications.api.DialogV2.prompt({ window: { title: item.name }, content: `<div class="pdr-dialogo"><div class="form-group"><label>Arma</label><select name="a">${armas.map(x => `<option value="${x.id}">${x.name}</option>`).join("")}</select></div></div>`, ok: { callback: (e, b) => b.form.elements.a.value }, rejectClose: false });
        if (!arma) return;
        objetivos = [actor];
      }
      let mods = foundry.utils.deepClone(a.mods ?? []);
      // Elección de habilidad o atributo al aplicar (A7, A13)
      if (mods.some(m => m.clave === "@elegir" || m.habilidad === "@elegir")) {
        const el = await elegir(actor, mods.find(m => m.clave === "@elegir") ? "clave" : "habilidad", a.texto);
        if (!el) return;
        mods = mods.map(m => ({ ...m, clave: m.clave === "@elegir" ? el : m.clave, habilidad: m.habilidad === "@elegir" ? el : m.habilidad }));
      }
      const usos = a.usosEfecto ? await tirar(a.usosEfecto) : null;
      for (const t of objetivos) {
        const r = await crearEfecto(t, { nombre: a.nombre || item.name, img: item.img, mods, duracion: a.duracion, usos, origen: item.type === "plegaria" ? "hablada" : item.type, arma, fuenteUuid: item.uuid, descripcion: a.texto });
        lineas.push(r.texto);
      }
      break;
    }
    case "sangrado": {
      for (const t of destino()) {
        if (t.system.sangrado === undefined) continue;
        const n = a.formula && a.formula !== "detener" ? await tirar(a.formula) : t.system.sangrado;
        await t.update({ "system.sangrado": Math.max(0, t.system.sangrado - n) });
        lineas.push(`${t.name}: sangrado ${t.system.sangrado === 0 ? "detenido" : `−${n} (queda ${t.system.sangrado})`}.`);
      }
      break;
    }
    case "quitarAfliccion": {
      for (const t of destino()) {
        const af = t.items.filter(x => x.type === "afliccion" && norm(x.name).includes(norm(a.nombre)));
        if (af.length) { await t.deleteEmbeddedDocuments("Item", af.map(x => x.id)); lineas.push(`${t.name}: ${a.nombre} curada.`); }
      }
      break;
    }
    case "nota": lineas.push(a.texto || etiquetaAccion(a)); break;
    case "salvacion": case "salvacionPropia": {
      const objetivos = a.tipo === "salvacion" ? objetivosOPropio(actor) : [actor];
      let clave = a.clave;
      if (clave === "@elegir") {
        clave = await foundry.applications.api.DialogV2.prompt({ window: { title: item.name }, content: `<div class="pdr-dialogo"><div class="form-group"><label>Salvación</label><select name="c">${Object.entries({ ...PDR.salvaciones, ...PDR.alterables }).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div></div>`, ok: { callback: (e, b) => b.form.elements.c.value }, rejectClose: false });
        if (!clave) return;
      }
      for (const t of objetivos) {
        const r = await tirarClave(t, clave, { etiqueta: `${item.name}: salvación de ${etiquetaClave(clave)}` });
        if (!r) continue;
        if (!r.exito) lineas.push(...await efectosFalloAccion(t, a, item.name));
        else lineas.push(`${t.name} supera la salvación.`);
      }
      break;
    }
    case "herida": for (const t of destino()) lineas.push(...await recibirHerida(t, { titulo: item.name })); break;
    case "tirada": {
      const r = await new Roll(a.formula).evaluate();
      return r.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `${item.name}${a.texto ? ": " + a.texto : ""}` });
    }
    case "tabla": return sacarTabla(a.nombre);
    case "criatura": return crearCriatura(a.nombre, actor);
    case "enfermedad": return enfermedad(actor);
    default: return ui.notifications.warn(`Acción desconocida: ${a.tipo}`);
  }
  if (lineas.length) return tarjetaResumen(item.name, lineas);
}

/** Efectos de una salvación fallida de una acción de objeto o aflicción. */
async function efectosFalloAccion(t, a, nombre) {
  const l = [`${t.name} falla la salvación.`];
  if (a.falloPesar) { const n = (await new Roll(a.falloPesar).evaluate()).total; const x = await sumarPesar(t, n); l.push(`+${x} Pesar (${a.falloPesar}).`); }
  if (a.falloValor && a.falloClave) { const n = (await new Roll(a.falloValor).evaluate()).total; for (const k of a.falloClave.split(",")) l.push(await cambiarValor(t, k.trim(), -n)); }
  if (a.falloSalud) { const n = (await new Roll(a.falloSalud).evaluate()).total; l.push(...await aplicarDano(t, { total: n, sinArmadura: true })); }
  if (a.falloHerida) l.push(...await recibirHerida(t, { titulo: nombre }));
  if (a.falloTexto) l.push(a.falloTexto);
  return l;
}

/** Cambia un atributo, salvación, Fe, Resolución, Pesar o Salud. */
async function cambiarValor(t, k, n) {
  const s = t.system;
  let ruta = null;
  if (k === "pesar") { if (n > 0) { const x = await sumarPesar(t, n); return `${t.name}: Pesar +${x}.`; } ruta = "system.pesar.value"; }
  else if (k === "salud") ruta = "system.salud.value";
  else if (s.atributos?.[k]) ruta = `system.atributos.${k}.value`;
  else if (s.salvaciones?.[k]) ruta = `system.salvaciones.${k}.value`;
  else if (s[k]?.value !== undefined) ruta = `system.${k}.value`;
  if (!ruta) return `${t.name} no tiene ${etiquetaClave(k)}.`;
  const antes = foundry.utils.getProperty(t, ruta) ?? 0;
  const despues = Math.max(0, antes + n);
  await t.update({ [ruta]: despues });
  return `${t.name}: ${etiquetaClave(k)} ${antes} → ${despues}.`;
}

/** Elegir una habilidad conocida o un atributo/salvación. */
async function elegir(actor, que, texto = "") {
  const opciones = que === "habilidad"
    ? actor.items.filter(i => i.type === "habilidad").map(i => [i.name, i.name])
    : [...Object.entries(PDR.atributos), ...Object.entries(PDR.salvaciones), ...Object.entries(PDR.alterables)];
  if (!opciones.length) { ui.notifications.warn("No hay nada que elegir."); return null; }
  return foundry.applications.api.DialogV2.prompt({
    window: { title: que === "habilidad" ? "Elegir habilidad" : "Elegir atributo o salvación" },
    content: `<div class="pdr-dialogo">${texto ? `<p>${texto}</p>` : ""}<div class="form-group"><select name="e">${opciones.map(([k, l]) => `<option value="${attr(k)}">${l}</option>`).join("")}</select></div></div>`,
    ok: { callback: (e, b) => b.form.elements.e.value }, rejectClose: false
  });
}

/** Curación con la regla de infección (p. 34): con «Infección» activa hace falta una salvación de Cuerpo con (D). */
export async function curar(t, formula, { fuente = "" } = {}) {
  if (t.system.salud === undefined) return `${t.name} no tiene Salud.`;
  if (t.items.some(i => i.type === "afliccion" && i.system.activa && /infecci/i.test(i.name))) {
    const r = await tirarClave(t, "cuerpo", { etiqueta: `Infección: salvación de Cuerpo para recuperar Salud (${fuente})`, modoInicial: "desventaja" });
    if (!r?.exito) return `${t.name}: la infección impide recuperar Salud.`;
  }
  const n = Number.isFinite(Number(formula)) ? Number(formula) : (await new Roll(formula).evaluate()).total;
  const max = t.system.salud.maxTotal ?? t.system.salud.max;
  const antes = t.system.salud.value;
  const despues = Math.min(max, antes + n);
  await t.update({ "system.salud.value": despues });
  return `${t.name} recupera ${despues - antes} de Salud (${formula}${fuente ? ", " + fuente : ""}): ${despues}/${max}.`;
}

/* ------------------------------------------------------------------ */
/*  Plegarias habladas (p. 50) y escritas (p. 49)                     */
/* ------------------------------------------------------------------ */

/** Plegaria hablada: tirada de Fe; con éxito, botones para aplicar sus efectos a los objetivos (A4). */
export async function recitar(item) {
  const actor = item.actor;
  if (!actor) return item.mostrar();
  const r = await tirarClave(actor, "fe", { etiqueta: `Plegaria: ${item.name}`, permitirHabilidad: false });
  if (!r?.exito) return r;
  return tarjetaObjeto(item, { titulo: `Plegaria elevada: ${item.name}`, nota: `Marca a los destinatarios antes de pulsar los botones (si no marcas a nadie, se aplica a ${actor.name}). Longitud: ${item.system.longitud || "—"} · Duración: ${item.system.duracion || "—"}.` });
}

/* ------------------------------------------------------------------ */
/*  Instrumentos (Chain Censer, A22)                                   */
/* ------------------------------------------------------------------ */

const MUSICA = {
  calmar: { nombre: "Calmar", req: "relajante", umbral: 41, texto: "Algunas criaturas se apaciguan y dejan de ser un peligro." },
  cautivar: { nombre: "Cautivar", req: "melodico", umbral: 31, texto: "El oponente se detiene y se centra en la música." },
  inspirar: { nombre: "Inspirar", req: "", texto: "(V) en 1d5 tiradas durante la hora siguiente." },
  marcha: { nombre: "Marcha", req: "ritmico", texto: "(V) en las salvaciones de Cuerpo durante el viaje." },
  marcial: { nombre: "Marcial", req: "fuerte", texto: "Permite comunicar instrucciones básicas durante una escaramuza." },
  sobresaltar: { nombre: "Sobresaltar", req: "fuerte", texto: "El oponente pierde su primer turno." }
};

export async function tocar(item) {
  const actor = item.actor;
  if (!actor) return item.mostrar();
  const car = norm(item.system.caracteristica);
  const accion = await foundry.applications.api.DialogV2.prompt({
    window: { title: `Tocar: ${item.name}` },
    content: `<div class="pdr-dialogo"><p>Característica: <strong>${item.system.caracteristica || "—"}</strong></p><div class="form-group"><label>Uso</label><select name="u">${Object.entries(MUSICA).map(([k, m]) => `<option value="${k}">${m.nombre}${m.req && !car.includes(m.req) ? " — el instrumento no encaja: (D)" : ""}</option>`).join("")}</select></div></div>`,
    ok: { callback: (e, b) => b.form.elements.u.value }, rejectClose: false
  });
  if (!accion) return;
  const m = MUSICA[accion];
  const encaja = !m.req || car.includes(m.req);
  const hab = actor.items.find(i => i.type === "habilidad" && /musica|instrumento|tocar/i.test(norm(i.name)));
  const r = await tirarClave(actor, "presencia", { habilidadId: hab?.id ?? null, etiqueta: `${m.nombre} con ${item.name}`, permitirHabilidad: true, modoInicial: encaja ? "" : "desventaja" });
  if (!r) return;
  const pasa = r.exito && (!m.umbral || r.valor < m.umbral);
  const lineas = [r.exito && m.umbral && !pasa ? `Éxito, pero hace falta sacar menos de ${m.umbral}: no lo consigue.` : pasa ? `¡${m.nombre}! ${m.texto}` : "No lo consigue."];
  if (pasa && accion === "inspirar") {
    const n = (await new Roll("1d5").evaluate()).total;
    for (const t of objetivosOPropio(actor)) lineas.push((await crearEfecto(t, { nombre: "Inspirado", img: item.img, mods: [{ clave: "*", valor: 0, modo: "ventaja", habilidad: "", condicion: "", soloCuerpo: false, danoDemonios: "", hiereDemonios: false }], duracion: "1 hora", usos: n, origen: "musica" })).texto);
  }
  if (pasa && accion === "marcha") {
    for (const t of objetivosOPropio(actor)) lineas.push((await crearEfecto(t, { nombre: "Marcha", img: item.img, mods: [{ clave: "cuerpo", valor: 0, modo: "ventaja", habilidad: "", condicion: "durante el viaje", soloCuerpo: false, danoDemonios: "", hiereDemonios: false }], duracion: "1 día", origen: "musica" })).texto);
  }
  return tarjetaResumen(`${m.nombre}: ${item.name}`, lineas);
}

/* ------------------------------------------------------------------ */
/*  Enfermedades (p. 35, A23)                                          */
/* ------------------------------------------------------------------ */

async function tabla(nombre) {
  const pack = game.packs.get(`${SISTEMA}.tablas`);
  const e = pack ? (await pack.getIndex()).find(x => x.name === nombre) : null;
  return e ? pack.getDocument(e._id) : game.tables.getName(nombre);
}

export async function sacarTabla(nombre) {
  const t = await tabla(nombre);
  if (!t) return ui.notifications.warn(`No se encuentra la tabla «${nombre}».`);
  return t.draw();
}

async function textoTabla(nombre, { ventaja = false } = {}) {
  const t = await tabla(nombre);
  if (!t) return { texto: "", total: 0 };
  let r = await t.roll();
  if (ventaja) { const r2 = await t.roll(); if (r2.roll.total < r.roll.total) r = r2; }
  return { texto: r.results.map(x => x.description || x.text || x.name).join(" "), total: r.roll.total };
}

/** Tira una enfermedad, la anota como aflicción y aplica la fatiga de su gravedad. */
export async function enfermedad(actor) {
  if (!actor) return;
  // Plegaria escrita «Salud»: (V) en la tirada de enfermedad (gravedad), con desgaste (A1)
  const salud = actor.items.find(i => i.type === "plegaria" && i.system.tipo === "escrita" && i.system.mods?.some(m => m.clave === "enfermedad"));
  const n1 = await textoTabla("Enfermedad: nombre (1.ª parte)");
  const n2 = await textoTabla("Enfermedad: nombre (2.ª parte)");
  const sint = await textoTabla("Enfermedad: síntomas");
  const grav = await textoTabla("Enfermedad: gravedad", { ventaja: !!salud });
  if (salud) await desgastePlegaria(salud);
  const nombre = `${n1.texto} ${n2.texto}`.trim();
  const g = grav.texto;
  const dias = g.match(/(\d+d\d+\+\d+|\d+d\d+)\s*d[ií]as/i);
  const nDias = dias ? (await new Roll(dias[1]).evaluate()).total : null;
  const fat = g.match(/(\d) de fatiga/); const exhausto = /exhausto/i.test(g);
  const nivelFat = exhausto ? 7 : fat ? Number(fat[1]) : 0;
  if (nivelFat && actor.type === "personaje" && actor.system.fatiga < nivelFat) await actor.update({ "system.fatiga": nivelFat });
  await actor.createEmbeddedDocuments("Item", [{
    name: `Enfermedad: ${nombre}`, type: "afliccion", img: "icons/svg/poison.svg",
    system: { tipo: "plaga", activa: true, gravedad: g.split(":")[0], duracion: nDias ? `${nDias} días` : "", efecto: `Síntoma: ${sint.texto}. ${g}`,
      descripcion: `<p><strong>${nombre}</strong></p><p>Síntoma: ${sint.texto}</p><p>${g}</p>`,
      acciones: [{ tipo: "salvacionPropia", clave: "cuerpo", etiqueta: "Salvación de Cuerpo contra la enfermedad", falloTexto: "La enfermedad sigue su curso." },
        { tipo: "enfermedad", etiqueta: "Volver a tirar la enfermedad" }] }
  }]);
  return tarjetaResumen(`Enfermedad: ${nombre}`, [`Síntoma: ${sint.texto}.`, `Gravedad: ${g}`, nDias ? `Duración: ${nDias} días (${dias[1]}).` : "", nivelFat ? `Fatiga al nivel ${nivelFat}.` : "", salud ? `${salud.name}: gravedad tirada con (V).` : ""].filter(Boolean));
}

/* ------------------------------------------------------------------ */
/*  Criaturas desde el equipo (A25) e invocación de ángeles (p. 52)   */
/* ------------------------------------------------------------------ */

export async function crearCriatura(nombre, dueno = null) {
  const pack = game.packs.get(`${SISTEMA}.bestiario`);
  const e = (await pack.getIndex()).find(x => norm(x.name) === norm(nombre));
  if (!e) return ui.notifications.warn(`No se encuentra «${nombre}» en el bestiario.`);
  const origen = `Compendium.${SISTEMA}.bestiario.Actor.${e._id}`;
  // Sin duplicados: primero la copia de una invocación anterior, después la importada del compendio
  let a = (dueno ? game.actors.getName(`${e.name} (${dueno.name})`) : null)
    ?? game.actors.find(x => x._stats?.compendiumSource === origen || norm(x.name) === norm(e.name));
  const permisos = dueno ? Object.fromEntries(Object.entries(dueno.ownership).filter(([k, v]) => k !== "default" && v >= CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER)) : {};
  let creada = false;
  if (!a) {
    const datos = (await pack.getDocument(e._id)).toObject();
    if (dueno) { datos.ownership = { default: 0, ...permisos }; datos.prototypeToken.disposition = CONST.TOKEN_DISPOSITIONS.FRIENDLY; datos.prototypeToken.actorLink = true; }
    a = await Actor.implementation.create(datos);
    creada = true;
  } else if (dueno && game.user.isGM) {
    // La controla el jugador que la ha invocado (se añaden sus permisos sin quitar los de nadie)
    await a.update({ ownership: { ...permisos }, "prototypeToken.disposition": CONST.TOKEN_DISPOSITIONS.FRIENDLY, "prototypeToken.actorLink": true });
  }
  if (!a) return;
  // Token junto al del invocador, si hay escena y aún no está en ella
  const ref = dueno?.getActiveTokens()[0]?.document;
  if (ref && canvas.scene && !canvas.scene.tokens.some(t => t.actorId === a.id)) {
    const g = canvas.scene.grid.size;
    await canvas.scene.createEmbeddedDocuments("Token", [(await a.getTokenDocument({ x: ref.x + g, y: ref.y })).toObject()]);
  }
  a.sheet.render(true);
  const nivelInv = dueno && game.user.isGM ? await (await import("./especiales.mjs")).aplicarNivelInvocador(a, dueno) : [];
  ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor: dueno }), content: `<div class="pdr-tarjeta"><p>${creada ? "Ficha creada" : "Ficha existente"}: <strong>${a.name}</strong>${dueno ? `, controlada por quien juega a ${dueno.name}` : ""}.</p>${nivelInv.length ? `<ul class="pdr-notas">${nivelInv.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}</div>` });
  return a;
}

/** Invocar un ángel: salvación de Fe ((D) si no es del clero), +1 fatiga y Miedo de los espectadores con Fe menor que el requisito. */
export async function invocarAngel(actor) {
  const pack = game.packs.get(`${SISTEMA}.bestiario`);
  const docs = (await pack.getDocuments()).filter(d => d.system.grupo === "Ángeles");
  if (!docs.length) return;
  const id = await foundry.applications.api.DialogV2.prompt({
    window: { title: "Invocar un ángel" },
    content: `<div class="pdr-dialogo"><div class="form-group"><label>Ángel</label><select name="a">${docs.map(d => `<option value="${d.id}">${d.name} (Fe ${d.system.feEspectadores})</option>`).join("")}</select></div></div>`,
    ok: { label: "Invocar", icon: "fa-solid fa-feather", callback: (e, b) => b.form.elements.a.value }, rejectClose: false
  });
  if (!id) return;
  const angel = docs.find(d => d.id === id);
  const clero = /cl[eé]rigo/i.test(actor.system.clase || "");
  const r = await tirarClave(actor, "fe", { etiqueta: `Invocar: ${angel.name}`, modoInicial: clero ? "" : "desventaja", contextoMods: { tipo: "salvacion" } });
  if (!r?.exito) return r;
  await actor.update({ "system.fatiga": Math.min(7, (actor.system.fatiga || 0) + 1) });
  const conD = /desventaja/i.test(angel.system.descripcion || "") && /devastaci/i.test(angel.name);
  const content = `<div class="pdr-tarjeta pdr-invocacion"><header><img src="${angel.img}"><div><h3>¡Acude ${angel.name}!</h3><span class="pdr-sub">${actor.name} recibe 1 nivel de fatiga</span></div></header>
    <p>Los espectadores a tiro de arco con Fe menor que <strong>${angel.system.feEspectadores}</strong> hacen una salvación de Miedo${conD ? " con (D)" : ""}.</p>
    <div class="pdr-botones"><button type="button" data-pdr-accion="miedo-angel" data-tooltip="Salvación de Miedo de los objetivos marcados" data-fe="${angel.system.feEspectadores}" data-d="${conD}"><i class="fa-solid fa-person-praying"></i> Miedo de los espectadores</button>
    <button type="button" data-pdr-accion="crear-criatura" data-nombre="${attr(angel.name)}"><i class="fa-solid fa-feather"></i> Crear la ficha del ángel</button></div></div>`;
  return ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor }), content, flags: { [SISTEMA]: { tipo: "invocacion", actorUuid: actor.uuid } } });
}

/** Salvación de Miedo de los espectadores marcados con Fe menor que el requisito. */
export async function miedoEspectadores(fe, conD) {
  const objetivos = [...game.user.targets].map(t => t.actor).filter(Boolean);
  if (!objetivos.length) return ui.notifications.warn("Marca a los espectadores.");
  const l = [];
  for (const a of objetivos) {
    const suFe = a.type === "personaje" ? a.system.fe.value : a.system.fe?.value ?? 0;
    if (suFe >= fe) { l.push(`${a.name} (Fe ${suFe}) no necesita tirar.`); continue; }
    if (!a.isOwner) { l.push(`${a.name}: su propietario debe tirar Miedo.`); continue; }
    const r = await tirarClave(a, "miedo", { etiqueta: "Aparición angélica: salvación de Miedo", modoInicial: conD ? "desventaja" : "" });
    if (r) l.push(`${a.name} ${r.exito ? "supera" : "falla"} la salvación de Miedo.`);
  }
  return tarjetaResumen("Aparición angélica", l);
}
