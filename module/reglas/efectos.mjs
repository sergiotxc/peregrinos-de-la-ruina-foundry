/**
 * Motor de efectos: modificadores pasivos de objetos (reliquias, tatuajes, plegarias escritas, armas, armaduras…)
 * y efectos temporales (ActiveEffect con flags del sistema: plegarias habladas, inciensos, untos, música…).
 *
 * Forma de un modificador: {clave, valor, modo: bono|ventaja|desventaja|fallo, habilidad, condicion, soloCuerpo, danoDemonios, hiereDemonios}
 * Decisiones aprobadas por el usuario: ver VERIFICACION.md (A1-A26).
 */
import { SISTEMA, PDR, etiquetaClave } from "../config.mjs";

export const GRUPOS = {
  fisico: ["fuerza", "agilidad", "combate", "cuerpo"],
  mental: ["intelecto", "presencia", "miedo", "cordura", "fe", "resolucion"]
};
const norm = (t) => String(t ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

/** ¿El objeto aporta sus modificadores ahora mismo? */
export function objetoActivo(i) {
  const s = i.system;
  switch (i.type) {
    case "arma": case "armadura": return !!s.equipada;
    case "plegaria": return s.tipo === "escrita";
    case "equipo": return !!s.activo;
    case "afliccion": return !!s.activa;
    default: return s.activo !== false;
  }
}

/** Todas las fuentes de modificadores del actor. */
export function fuentes(actor) {
  if (!actor) return [];
  const out = [];
  for (const i of actor.items) {
    const mods = i.system.mods;
    if (mods?.length && objetoActivo(i)) out.push({ tipo: "item", item: i, nombre: i.name, mods: mods.map(m => resolverEleccion(m, i)) });
  }
  const crisisFe = actor.items.some(i => i.type === "afliccion" && i.system.activa && norm(i.name).includes("crisis de fe"));
  for (const e of actor.effects) {
    if (e.disabled || e.duration?.expired) continue;
    const f = e.flags?.[SISTEMA];
    if (!f?.mods?.length) continue;
    if (crisisFe && f.origen === "hablada") continue; // Crisis de fe: no se beneficia de plegarias pronunciadas
    out.push({ tipo: "efecto", efecto: e, nombre: e.name, mods: f.mods });
  }
  return out;
}

/** «@eleccion» en la clave o la habilidad se sustituye por lo elegido en el objeto (runas, plegaria Habilidad…). */
function resolverEleccion(m, item) {
  const e = item.system.eleccion || "";
  const r = { ...m };
  if (m.clave === "@eleccion") {
    const esClave = !!(PDR.atributos[e] || PDR.salvaciones[e] || PDR.alterables[e]);
    if (esClave) r.clave = e; else { r.clave = ""; r.habilidad = e; }
  }
  if (m.habilidad === "@eleccion") r.habilidad = e;
  if (m.condicion?.includes("@eleccion")) r.condicion = m.condicion.replace("@eleccion", e || "lo elegido");
  return r;
}

/** Suma de un modificador «bono» incondicional para una clave especial (desesperacionTabla, heridasTabla…). */
export function sumaEspecial(actor, clave) {
  let t = 0; const usados = [];
  for (const f of fuentes(actor)) for (const m of f.mods) if (m.clave === clave && !m.condicion) { t += m.valor; usados.push(f); }
  return { total: t, usados };
}

/** ¿Tiene el actor algún modificador con esa clave especial? */
export function tieneEspecial(actor, clave) {
  return fuentes(actor).some(f => f.mods.some(m => m.clave === clave));
}

/**
 * Modificadores aplicables a una tirada.
 * contexto: {clave, habilidad (nombre), cuerpoACuerpo (bool|undefined), tipo}
 * Devuelve [{id, fuente, texto, valor, modo, opcional, gasto}]
 */
export function modsTirada(actor, { clave, habilidad = "", cuerpoACuerpo, tipo } = {}) {
  const lista = [];
  if (!actor) return lista;
  const habs = actor.items.filter(i => i.type === "habilidad").map(i => norm(i.name));
  let n = 0;
  for (const f of fuentes(actor)) {
    f.mods.forEach((m, idx) => {
      if (!["bono", "ventaja", "desventaja", "fallo"].includes(m.modo)) return;
      if (["saludMax", "pa", "desesperacionTabla", "heridasTabla", "evitaPesar", "atacadoPorDemoniosD", "custodiaAcerada"].includes(m.clave)) return;
      if (m.danoDemonios || m.hiereDemonios) return;
      let aplica = false, opcional = !!m.condicion;
      if (m.habilidad) {
        const coincide = (h) => { const a = norm(h), b = norm(m.habilidad); return a === b || a.includes(b) || b.includes(a.replace(/\s*\(.*\)$/, "")) && a.replace(/\s*\(.*\)$/, "").length > 3; };
        const tiene = habs.some(coincide);
        if (habilidad && coincide(habilidad)) aplica = true;
        else if (!tiene && tipo === "atributo") { aplica = true; opcional = true; } // A10: sin la habilidad, casilla opcional
        else if (tiene && !habilidad && tipo === "atributo") { aplica = true; opcional = true; }
      } else if (m.clave === "*" || m.clave === clave || GRUPOS[m.clave]?.includes(clave)) aplica = true;
      if (!aplica) return;
      if (m.soloCuerpo) {
        if (cuerpoACuerpo === undefined) { if (clave !== "combate") return; opcional = true; }
        else if (!cuerpoACuerpo) return;
      }
      const signo = m.valor > 0 ? "+" : "";
      const efectoTxt = m.modo === "bono" ? `${signo}${m.valor}` : m.modo === "ventaja" ? "(V)" : m.modo === "desventaja" ? "(D)" : "fallo automático";
      lista.push({
        id: `m${n++}`, fuente: f.nombre, valor: m.modo === "bono" ? m.valor : 0, modo: m.modo, opcional,
        texto: `${f.nombre}: ${efectoTxt}${m.habilidad ? " a " + m.habilidad : ""}${m.condicion ? " (" + m.condicion + ")" : ""}`,
        gasto: f.tipo === "item" ? { itemId: f.item.id, plegaria: f.item.type === "plegaria" } : { efectoId: f.efecto.id }
      });
    });
  }
  return lista;
}

/** Gasta los modificadores usados: desgaste de plegarias escritas (A1) y usos de efectos temporales. */
export async function gastarMods(actor, usados) {
  const vistos = new Set();
  for (const u of usados ?? []) {
    const g = u.gasto ?? {};
    const k = g.itemId ?? g.efectoId;
    if (!k || vistos.has(k)) continue;
    vistos.add(k);
    if (g.itemId && g.plegaria) await desgastePlegaria(actor.items.get(g.itemId));
    if (g.efectoId) await gastarUsoEfecto(actor.effects.get(g.efectoId));
  }
}

/** Plegaria escrita (p. 49): cada vez que se usa su poder, 1d100; con 99 se consume en fuego. */
export async function desgastePlegaria(item) {
  if (!item || item.type !== "plegaria" || item.system.tipo !== "escrita") return false;
  const r = await new Roll("1d100").evaluate();
  const v = r.total % 100;
  const consumida = v === 99;
  await ChatMessage.implementation.create({
    speaker: ChatMessage.getSpeaker({ actor: item.actor }), rolls: [r], sound: CONFIG.sounds.dice,
    content: `<div class="pdr-tarjeta pdr-desgaste"><header><img src="${item.img}"><div><h3>Desgaste: ${item.name}</h3><span class="pdr-sub">1d100 · se consume con 99</span></div></header>
      <div class="pdr-linea-tirada"><span class="pdr-dado elegido">${String(v).padStart(2, "0")}</span></div>
      <div class="pdr-resultado ${consumida ? "pifia" : "exito"}">${consumida ? "¡La plegaria se consume en fuego y queda destruida!" : "La plegaria resiste."}</div></div>`
  });
  if (consumida && item.actor) await item.delete();
  return consumida;
}

async function gastarUsoEfecto(e) {
  if (!e) return;
  const u = e.flags?.[SISTEMA]?.usos;
  if (u === undefined || u === null || u === "") return;
  const n = Number(u) - 1;
  if (n <= 0) await e.delete();
  else await e.setFlag(SISTEMA, "usos", n);
}

/* ------------------------------------------------------------------ */
/*  Efectos temporales                                                 */
/* ------------------------------------------------------------------ */

/** Convierte «2d5 asaltos», «½ hora», «1d10+5 horas»… en duración de ActiveEffect (v14: {value, units}). */
export async function duracionDe(texto) {
  const t = norm(texto).replace("½", "0.5").replace("media", "0.5");
  if (!t || /mientras|hasta|permanente/.test(t)) return { duracion: {}, texto: texto || "Hasta que se retire" };
  const m = t.match(/^([\d.]+d\d+(?:\s*[+-]\s*\d+)?|[\d.]+)?\s*(asaltos?|rondas?|minutos?|horas?|hora|dias?|semanas?|combate)/);
  if (!m) return { duracion: {}, texto };
  let n = 1;
  if (m[1]) n = /d/.test(m[1]) ? (await new Roll(m[1].replace(/\s/g, "")).evaluate()).total : Number(m[1]);
  const u = m[2];
  if (u.startsWith("combate")) return { duracion: {}, texto: "Hasta el final del combate", finCombate: true };
  if (u.startsWith("asalto") || u.startsWith("ronda")) return { duracion: { value: n, units: "rounds" }, texto: `${n} asalto${n === 1 ? "" : "s"}` };
  const seg = u.startsWith("minuto") ? 60 : u.startsWith("hora") ? 3600 : u.startsWith("dia") ? 86400 : 604800;
  const etq = u.startsWith("minuto") ? "minuto" : u.startsWith("hora") ? "hora" : u.startsWith("dia") ? "día" : "semana";
  return { duracion: { value: Math.round(n * seg), units: "seconds" }, texto: `${n} ${etq}${n === 1 ? "" : "s"}` };
}

/**
 * Crea un efecto temporal en un actor.
 * datos: {nombre, img, mods, duracion (texto), usos, origen ("hablada", "incienso"…), arma (id), descripcion}
 */
export async function crearEfecto(actor, { nombre, img = "icons/svg/aura.svg", mods = [], duracion = "", usos = null, origen = "", arma = "", descripcion = "", fuenteUuid = "" }) {
  if (origen === "hablada" && actor.items.some(i => i.type === "afliccion" && i.system.activa && norm(i.name).includes("crisis de fe"))) {
    return { creado: null, texto: `${actor.name} sufre una crisis de fe y no se beneficia de plegarias pronunciadas.` };
  }
  const d = await duracionDe(duracion);
  const modsFinal = mods.map(m => ({ ...m, ...(arma ? { arma } : {}) }));
  const [e] = await actor.createEmbeddedDocuments("ActiveEffect", [{
    name: nombre, img, origin: fuenteUuid || null, description: descripcion, duration: d.duracion,
    ...(d.duracion.units ? { start: ActiveEffect.implementation.getEffectStart() } : {}),
    flags: { [SISTEMA]: { mods: modsFinal, usos, origen, finCombate: !!d.finCombate, duracionTexto: d.texto } }
  }]);
  return { creado: e, texto: `${actor.name}: ${nombre} (${d.texto}${usos ? `, ${usos} uso${usos === 1 ? "" : "s"}` : ""}).` };
}

/**
 * Caducidad de los efectos temporales. V14 lleva la cuenta de la duración (asaltos o tiempo del mundo) y marca el efecto
 * como caducado (duration.expired); aquí solo se retira y se avisa al Maestresala. Además, al terminar el combate se
 * retiran los de «hasta el final del combate». Solo lo hace el Maestresala activo.
 */
export function registrarCaducidad() {
  const avisos = new Map();
  const retirar = async (efecto) => {
    const actor = efecto.parent;
    if (!(actor instanceof Actor) || !actor.effects.has(efecto.id)) return;
    const nombre = efecto.name;
    await efecto.delete();
    const lista = avisos.get(actor.uuid) ?? { actor, nombres: [] };
    lista.nombres.push(nombre);
    avisos.set(actor.uuid, lista);
    clearTimeout(lista.t);
    lista.t = setTimeout(() => {
      avisos.delete(actor.uuid);
      ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor }), whisper: ChatMessage.getWhisperRecipients("GM").map(u => u.id), content: `<div class="pdr-tarjeta"><p>Termina: ${lista.nombres.join(", ")} (${actor.name}).</p></div>` });
    }, 100);
  };
  Hooks.on("updateActiveEffect", (efecto, cambios) => {
    if (game.user.isActiveGM && cambios.duration?.expired && efecto.flags?.[SISTEMA]) retirar(efecto);
  });
  Hooks.once("ready", () => {
    if (!game.user.isActiveGM) return;
    for (const a of game.actors) for (const e of a.effects) if (e.flags?.[SISTEMA] && e.duration?.expired) retirar(e);
  });
  Hooks.on("deleteCombat", async (c) => {
    if (!game.user.isActiveGM) return;
    for (const a of c.combatants.map(x => x.actor)) {
      const fin = a?.effects.filter(e => e.flags?.[SISTEMA]?.finCombate) ?? [];
      if (fin.length) await a.deleteEmbeddedDocuments("ActiveEffect", fin.map(e => e.id));
    }
  });
}

/** Al dormir: se reinician los usos diarios (A9) y terminan los efectos medidos en minutos u horas (A5). */
export async function alDormir(actor) {
  const items = actor.items.filter(i => i.system.diario && i.system.usadoHoy).map(i => ({ _id: i.id, "system.usadoHoy": false }));
  if (items.length) await actor.updateEmbeddedDocuments("Item", items);
  const fuera = actor.effects.filter(e => e.flags?.[SISTEMA] && !["rounds", "turns"].includes(e.duration?.units) && Number.isFinite(e.duration?.seconds) && e.duration.seconds < 86400 * 7);
  if (fuera.length) await actor.deleteEmbeddedDocuments("ActiveEffect", fuera.map(e => e.id));
  return { usos: items.length, efectos: fuera.map(e => e.name) };
}

/* ------------------------------------------------------------------ */
/*  Pesar con protección («No caigáis en el pesar», A8)                */
/* ------------------------------------------------------------------ */

/** Suma Pesar a un personaje. Si tiene «evitaPesar», tira Fe antes y, si la supera, no lo recibe. Devuelve lo sumado. */
export async function sumarPesar(actor, n, { motivo = "" } = {}) {
  if (!actor || actor.type !== "personaje" || !(n > 0)) return 0;
  const prot = fuentes(actor).find(f => f.mods.some(m => m.clave === "evitaPesar"));
  if (prot) {
    const { tiradaPorcentual } = await import("../dice/tirada.mjs");
    const r = await tiradaPorcentual({ actor, clave: "fe", objetivo: valorClave(actor, "fe"), etiqueta: `${prot.nombre}: salvación de Fe para evitar el Pesar`, tipo: "salvacion", aplicarPesar: false, conDesesperacion: false });
    if (r.exito) return 0;
  }
  await actor.update({ "system.pesar.value": actor.system.pesar.value + n });
  return n;
}

/** Valor base de una clave del actor (sin modificadores). */
export function valorClave(actor, k) {
  const s = actor.system;
  if (actor.type === "personaje") {
    if (s.atributos[k]) return s.atributos[k].value;
    if (s.salvaciones[k]) return s.salvaciones[k].value;
    if (k === "resolucion" || k === "fe") return s[k].value;
    return 0;
  }
  if (actor.type === "empleado") return s[k]?.value ?? s.instinto.value;
  if (k === "combate") return s.combate ?? 0;
  return s.instinto ?? 0;
}

/** Bonos pasivos incondicionales que se muestran en la ficha (p. ej. «Fe 35 (+5)»). */
export function bonosFicha(actor) {
  const out = {};
  for (const f of fuentes(actor)) for (const m of f.mods) {
    if (m.modo !== "bono" || m.condicion || m.habilidad || m.soloCuerpo) continue;
    const ks = GRUPOS[m.clave] ?? [m.clave];
    if (m.clave === "*" || GRUPOS[m.clave]) continue;
    for (const k of ks) if (PDR.atributos[k] || PDR.salvaciones[k] || PDR.alterables[k]) out[k] = (out[k] ?? 0) + m.valor;
  }
  return out;
}

/** Fuentes de daño extra contra demonios para un ataque con un arma (A2, A19). */
export function extrasDemonios(actor, armaId) {
  const out = [];
  for (const f of fuentes(actor)) for (const m of f.mods) {
    if (!m.danoDemonios && !m.hiereDemonios) continue;
    const atada = f.tipo === "item" ? f.item.system.vinculo : m.arma;
    if (atada && atada !== armaId) continue;
    if (f.tipo === "item" && f.item.type === "arma" && f.item.id !== armaId) continue;
    out.push({ formula: m.danoDemonios || "", hiere: !!m.hiereDemonios, nombre: f.nombre, plegariaId: f.tipo === "item" && f.item.type === "plegaria" ? f.item.id : null });
  }
  return out;
}

export function esDemonio(actor) {
  if (actor?.type !== "criatura") return false;
  return !!actor.system.demonio || actor.items.some(i => i.type === "poder" && /^invulnerab/i.test(i.name));
}

export { etiquetaClave };
