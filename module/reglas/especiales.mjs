/**
 * Habilidades especiales del bestiario (grupo B de la revisión del 19/11/2026) y ángeles.
 * Se reconocen por el nombre del objeto en la criatura (o por el texto, en los ángeles), así que valen también
 * para las criaturas ya importadas al mundo sin regenerar compendios.
 * Decisiones del usuario: veneno = la misma tirada resta a Salud y Cuerpo, el Cuerpo vuelve al quitar la aflicción;
 * Protección bloquea cualquier ataque del combate (decide el Maestresala); Curación quita las Heridas que se elijan;
 * Peregrinaje saca del combate y oculta el token; Ruina deja como texto lo que el libro no cuantifica.
 */
import { SISTEMA } from "../config.mjs";
import { tirarClave } from "../dice/tirada.mjs";
import { aplicarDano, tarjetaResumen, aplicarDanoDesdeMensaje } from "../dice/dano.mjs";
import { crearInfeccion, viciosDe } from "./heridas.mjs";

const norm = (t) => String(t ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
export const tiene = (actor, nombre) => !!actor?.items?.some(i => norm(i.name) === norm(nombre));
const esGMActivo = () => game.user.isGM && (game.users.activeGM ? game.users.activeGM.isSelf : true);
const objetivos = () => [...game.user.targets].filter(t => t.actor);

/** Ángel según el texto de su «Especial». */
export function angel(actor) {
  const t = norm((actor?.items ?? []).filter(i => i.type === "poder").map(i => i.system.descripcion ?? "").join(" "));
  if (/curar heridas horribles/.test(t)) return "curacion";
  if (/bloquea dos ataques/.test(t)) return "proteccion";
  if (/convierte la sangre en agua/.test(t)) return "ruina";
  if (/transportado a fuera de alcance/.test(t)) return "peregrinaje";
  return null;
}

/** Felinos: «Siempre sorprende y ataca primero» → iniciativa 30. */
export const atacaPrimero = (a) => tiene(a, "Sigilo") || tiene(a, "Sigilo y encaramarse");

/** Ataques que se tiran con (V) o (D) por una habilidad de la criatura (Rayo ocular del Agorero, Misoginia del Mugiente). */
export function modoForzado(actor, item) {
  if (norm(item?.name) === norm("Rayo ocular") && tiene(actor, "Rayo ocular")) return "ventaja";
  // Mugiente, «Misoginia instintiva»: (V) contra quien se presenta como mujer (casilla de la pestaña Historia)
  if (tiene(actor, "Misoginia instintiva") && objetivos().some(t => t.actor.getFlag(SISTEMA, "mujer"))) return "ventaja";
  return "";
}

/* ------------------------------------------------------------------ */
/*  Ángeles: poderes adicionales por nivel del invocador (acumulativos)  */
/* ------------------------------------------------------------------ */

/** Bonos de un ángel según el nivel de quien lo invoca (respuesta del usuario: acumulativos). */
export function bonosAngel(nivel) {
  const n = Math.max(1, Number(nivel) || 1);
  return { nivel: n, heridas: Math.floor(n / 2), dados: Math.floor(n / 2), asaltos: n - 1, acciones: Math.floor(n / 3) };
}
/** Aplica a la ficha del ángel los bonos del invocador (Heridas extra) y los anota para el daño. */
export async function aplicarNivelInvocador(angelActor, invocador) {
  if (!angelActor || angelActor.system.grupo !== "Ángeles" || !invocador) return [];
  const b = bonosAngel(invocador.system.nivel);
  const base = angelActor.getFlag(SISTEMA, "heridasBase") ?? angelActor.system.heridas.max;
  await angelActor.update({ "system.heridas.max": base + b.heridas, [`flags.${SISTEMA}.heridasBase`]: base, [`flags.${SISTEMA}.invocador`]: { nombre: invocador.name, nivel: b.nivel } });
  return [`Nivel del invocador (${invocador.name}): ${b.nivel}.`, `Heridas máximas ${base} → ${base + b.heridas} (+1 por cada nivel par).`,
    `Daño: +${b.dados}d10 en cada ataque (+1d10 por cada nivel par).`, `La duración de la aparición aumenta ${b.asaltos} asalto${b.asaltos === 1 ? "" : "s"} cuando aplique.`,
    `Acciones extra: ${b.acciones} (una por cada nivel múltiplo de tres).`];
}
/** Dados de daño extra del ángel invocado. */
export function danoExtraAngel(actor) {
  const inv = actor?.getFlag?.(SISTEMA, "invocador");
  if (!inv || actor.system?.grupo !== "Ángeles") return 0;
  return bonosAngel(inv.nivel).dados;
}

/* ------------------------------------------------------------------ */
/*  Vhuche implantado: la boca se tira una vez y queda fija              */
/* ------------------------------------------------------------------ */

const S0 = { clave: "", dano: "siempre", perdidaClave: "", perdida: "", pesar: "", herida: "", heridaColumna: "", texto: "" };
export const BOCAS_VHUCHE = [
  ["Labios con zarcillos urticantes", "Vientre", { tirada: "combate", dano: "1d10", herida: "cortante", danoExtra: "2d5", danoExtraTexto: "Daño urticante (si falla el Cuerpo)", salvacion: { ...S0, clave: "cuerpo", texto: "recibe 2d5 de daño urticante (botón «Daño urticante»)" } }],
  ["Mandíbulas de dientes afilados", "Vientre", { tirada: "combate", dano: "2d10", herida: "perforante" }],
  ["Lengua con dientes de agarre", "Vientre", { tirada: "combate", dano: "1d10", herida: "cortante", salvacion: { ...S0, clave: "fuerza", texto: "queda atrapado y arrastrado hasta estar adyacente; recibe el daño cada asalto hasta liberarse con Fuerza" } }],
  ["Boca de veneno cegador", "Cara", { tirada: "combate", dano: "1d10", herida: "cortante", salvacion: { ...S0, clave: "cuerpo", texto: "queda cegado: (D) en las tiradas de Combate durante 2d5 asaltos" } }],
  ["Fauces siempre hambrientas", "Vientre", { tirada: "combate", dano: "1d10", herida: "cortante", salvacion: { ...S0, clave: "agilidad", texto: "lo captura y lo devora el asalto siguiente" } }],
  ["Miríada de bocas dentadas", "Brazos y piernas", { tirada: "combate", dano: "5d5", herida: "cortante" }],
  ["Boca de la locura", "Cara o cabeza", { tirada: "combate", dano: "1d10", herida: "", salvacion: { ...S0, clave: "cordura", texto: "queda estupefacto el asalto siguiente (con un crítico del vhuche, pierde 1d5 de Intelecto)" } }],
  ["Boca de sangre oculta", "Cabeza", { tirada: "", dano: "1d5", herida: "", salvacion: { ...S0, clave: "resolucion", dano: "fallo", perdida: "1", perdidaClave: "resolucion", texto: "vil cacofonía: recibe 1d5 de daño y pierde 1 de Resolución" } }],
  ["Grito de ampliación eterna", "Cara o cabeza", { tirada: "combate", dano: "1d10", herida: "", salvacion: { ...S0, clave: "miedo", texto: "queda paralizado el asalto siguiente" } }],
  ["Boca de terribles mentiras", "Vientre", { tirada: "", dano: "", herida: "", salvacion: { ...S0, clave: "intelecto", texto: "cree sus mentiras y ataca a un compañero el asalto siguiente" } }]
];
/** Si es el «Ataque de boca» de un vhuche aún sin boca, la tira (1d10) y la deja fija en el objeto. Devuelve el objeto listo. */
export async function prepararBocaVhuche(actor, item) {
  if (!/^ataque de boca$/i.test(item?.name ?? "") || !/vhuche/i.test(actor?.name ?? "") || item.getFlag(SISTEMA, "boca")) return item;
  const r = await new Roll("1d10").evaluate();
  const [nombre, donde, mec] = BOCAS_VHUCHE[r.total - 1];
  const sys = { tirada: "", modo: "", dano: "", herida: "", danoExtra: "", danoExtraTexto: "", salvacion: { ...S0 }, ...mec,
    descripcion: `<p><strong>${nombre}</strong> (${donde}), tirada 1d10 = ${r.total}. La boca queda fija para este vhuche.</p>${item.system.descripcion ?? ""}` };
  await item.update({ name: `Ataque de boca: ${nombre}`, system: sys, [`flags.${SISTEMA}.boca`]: r.total });
  await r.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `Poder del vhuche (1d10): <strong>${nombre}</strong> · ${donde}. Queda fijo para este vhuche.` });
  return item;
}

/** (D) del Complejo de Edipo: lujuria o gula contra la Madre de Leche. */
export const edipo = (pj, contra) => tiene(contra, "Complejo de Edipo") && viciosDe(pj).some(v => /lujuria|gula/.test(v));

/* ------------------------------------------------------------------ */
/*  Botones en la tarjeta de daño del atacante                         */
/* ------------------------------------------------------------------ */

export function botonesDano(actor, datos) {
  const b = [], btn = (k, icono, texto) => `<button type="button" data-pdr-esp="${k}"><i class="fa-solid ${icono}"></i> ${texto}</button>`;
  if (!actor) return b;
  if (tiene(actor, "Sepsis")) b.push(btn("sepsis", "fa-biohazard", "Sepsis: infección a los objetivos"));
  if (tiene(actor, "Saliva paralizante")) b.push(btn("saliva", "fa-hand", "Saliva paralizante: salvación de Cuerpo"));
  if (tiene(actor, "Mordisco venenoso")) b.push(btn("veneno", "fa-skull", "Veneno: tirada de Agilidad"));
  if (tiene(actor, "Pesadilla reptante") && /enjambre/i.test(datos.nombre ?? "")) b.push(btn("pesadilla", "fa-bugs", "Pesadilla reptante: salvación de Miedo"));
  if (tiene(actor, "Sigiloso")) b.push(btn("escondido", "fa-user-ninja", "Atacando escondido: daño ×2"));
  if (angel(actor) === "peregrinaje") b.push(btn("transportar", "fa-person-through-window", "Transportar fuera de alcance"));
  return b;
}

/* ------------------------------------------------------------------ */
/*  Salvaciones contra criaturas                                       */
/* ------------------------------------------------------------------ */

/** Tras fallar una salvación contra un ataque: daño recurrente del ácido y del arma llameante. */
export async function trasFalloSalvacion(victima, mensaje) {
  const f = mensaje.flags?.[SISTEMA] ?? {}, nombre = f.nombre ?? f.contexto?.nombre ?? "";
  const fuente = f.actorUuid ? fromUuidSync(f.actorUuid) : null;
  let rec = null;
  if (/ácido/i.test(nombre) && tiene(fuente, "Ataque ácido")) rec = { nombre: "Ácido", formula: "1d5", herida: "" };
  if (/arma llameante/i.test(nombre) && tiene(fuente, "Arma llameante")) rec = { nombre: "Arma llameante", formula: "1d5", herida: "fuego" };
  if (/lengua con dientes de agarre/i.test(nombre) && /vhuche/i.test(fuente?.name ?? "")) rec = { nombre: "Lengua con dientes de agarre", formula: "1d10", herida: "cortante", clave: "fuerza", conArmadura: true, fuente: fuente.name };
  // Engullir (demonio de «El Asno Apaleado» y cualquier criatura con un ataque así): sigue engullido hasta superar la Fuerza
  if (/^engullir/i.test(nombre) && fuente?.items?.some(i => /^engullir/i.test(i.name))) rec = { nombre: "Engullir", formula: "1d5", herida: "", clave: "fuerza", conArmadura: true, fuente: fuente.name };
  if (!rec) return [];
  const lista = [...(victima.getFlag(SISTEMA, "recurrente") ?? []).filter(r => r.nombre !== rec.nombre), rec];
  await victima.setFlag(SISTEMA, "recurrente", lista);
  if (rec.clave === "fuerza") return [`${victima.name} queda atrapado (${rec.nombre.toLowerCase()}): al empezar cada uno de sus turnos recibe ${rec.formula} de daño (primero contra la PA) y tira Fuerza para liberarse.`];
  return [`${victima.name}: ${rec.nombre}, el daño (${rec.formula}) se repetirá cada asalto hasta que supere una salvación de Cuerpo.`];
}

/** ¿La salvación de esta víctima contra esta tarjeta va con (D)? */
export function desventajaContra(victima, mensaje) {
  const f = mensaje.flags?.[SISTEMA] ?? {};
  const fuente = f.actorUuid ? fromUuidSync(f.actorUuid) : null;
  return victima.type === "personaje" && edipo(victima, fuente);
}

/* ------------------------------------------------------------------ */
/*  Acciones de los botones                                            */
/* ------------------------------------------------------------------ */

async function conObjetivos(titulo, fn) {
  const ts = objetivos();
  if (!ts.length) return ui.notifications.warn("Marca como objetivo los tokens afectados.");
  const lineas = [];
  for (const t of ts) lineas.push(...[].concat(await fn(t.actor, t.document) ?? []));
  return tarjetaResumen(titulo, lineas);
}

async function aflEntomofobia(a) {
  if (a.items.some(i => i.type === "afliccion" && i.system.activa && /entomofobia/i.test(i.name))) return `${a.name} ya tiene entomofobia.`;
  await a.createEmbeddedDocuments("Item", [{ name: "Entomofobia", type: "afliccion", img: "icons/svg/terror.svg",
    system: { tipo: "estado", activa: true, efecto: "Al encontrarse con insectos, salvación de Miedo o ganas 1d5 de Pesar.", descripcion: "<p>Al encontrarse con insectos, haz una salvación de Miedo o ganas 1d5 de Pesar.</p>",
      acciones: [{ tipo: "salvacionPropia", clave: "miedo", etiqueta: "Ante insectos: salvación de Miedo", falloPesar: "1d5" }] } }]);
  return `${a.name} adquiere <strong>entomofobia</strong> (botón «Ante insectos» en la aflicción).`;
}

const ACCIONES = {
  sepsis: () => conObjetivos("Sepsis", async (a) => crearInfeccion(a, "Sepsis")),
  saliva: () => conObjetivos("Saliva paralizante", async (a) => {
    const r = await tirarClave(a, "cuerpo", { conDialogo: false, etiqueta: "Salvación de Cuerpo: saliva paralizante" });
    if (!r || r.exito) return `${a.name} resiste las toxinas.`;
    const n = (await new Roll("1d10").evaluate()).total;
    await a.createEmbeddedDocuments("ActiveEffect", [{ name: "Paralizado (saliva)", img: "icons/svg/paralysis.svg", statuses: ["paralysis"],
      duration: { rounds: n, ...(game.combat ? { combat: game.combat.id, startRound: game.combat.round } : {}) },
      flags: { [SISTEMA]: { mods: [], duracionTexto: `${n} asaltos` } } }]);
    return `${a.name} queda <strong>inerte</strong> durante ${n} asaltos.`;
  }),
  veneno: () => conObjetivos("Mordisco venenoso", async (a) => {
    const r = await tirarClave(a, "agilidad", { conDialogo: false, etiqueta: "Tirada de Agilidad: mordisco venenoso" });
    if (!r || r.exito) return `${a.name} evita el veneno.`;
    if (a.items.some(i => i.type === "afliccion" && i.system.activa && i.getFlag(SISTEMA, "veneno"))) return `${a.name} ya está envenenado.`;
    await a.createEmbeddedDocuments("Item", [{ name: "Envenenado", type: "afliccion", img: "icons/svg/poison.svg",
      flags: { [SISTEMA]: { veneno: { ultimo: game.time.worldTime, perdida: 0 } } },
      system: { tipo: "estado", activa: true, efecto: "1d10 de daño a la Salud y al Cuerpo cada hora hasta que se cure.", descripcion: "<p>Veneno: 1d10 de daño a la Salud y al Cuerpo cada hora hasta que se cure. Al quitar la aflicción, el Cuerpo perdido se recupera.</p>" } }]);
    return `${a.name} está <strong>envenenado</strong>: 1d10 a la Salud y al Cuerpo cada hora de tiempo del mundo.`;
  }),
  pesadilla: () => conObjetivos("Pesadilla reptante", async (a) => {
    if (a.type !== "personaje") return `${a.name} no es un PJ.`;
    const r = await tirarClave(a, "miedo", { conDialogo: false, etiqueta: "Salvación de Miedo: pesadilla reptante" });
    return !r || r.exito ? `${a.name} supera el miedo.` : aflEntomofobia(a);
  }),
  transportar: () => conObjetivos("Ángel del Peregrinaje", async (a, tok) => {
    for (const c of game.combat?.combatants.filter(x => x.tokenId === tok.id) ?? []) await c.delete();
    await tok.update({ hidden: true });
    return `${a.name} es transportado <strong>fuera de alcance</strong>: sale del combate y su token queda oculto.`;
  })
};

/* ------------------------------------------------------------------ */
/*  Botones de la ficha de criatura                                    */
/* ------------------------------------------------------------------ */

export function accionesCriatura(actor) {
  const l = [];
  if (tiene(actor, "Invocar familiar")) l.push({ id: "familiar", etiqueta: "Invocar familiar", tip: "Una vez al día: su animal poseído (tabla del animal poseído)" });
  if (tiene(actor, "Esclavos muertos vivientes")) l.push({ id: "esclavos", etiqueta: "Convocar 1d5 muertos", tip: "Una vez al día: 1d5 zombis o esqueletos" });
  if (tiene(actor, "Manada")) l.push({ id: "manada", etiqueta: "Colocar la manada (4d5)", tip: "Viajan en grupos de 4d5" });
  if (tiene(actor, "Enjambre protector")) {
    const e = actor.getFlag(SISTEMA, "enjambre") ?? { salud: 30, max: 30, heridas: 0, destruido: false };
    l.push({ id: "enjambre", etiqueta: e.destruido ? "Enjambre destruido" : `Enjambre: ${e.salud}/${e.max}${e.heridas ? " (herido)" : ""}`, tip: "Reserva del enjambre protector. Pulsa para restaurarla." });
  }
  if (tiene(actor, "Palabra maldita")) {
    const pal = actor.getFlag(SISTEMA, "palabraMaldita");
    l.push({ id: "palabraGuardar", etiqueta: pal ? `Palabra maldita: «${pal}»` : "Elegir la palabra maldita", tip: "La elige en secreto el Maestresala" });
    l.push({ id: "palabraDicha", etiqueta: "¡Han dicho la palabra!", tip: "Juega un turno inmediato y ataca a ese PJ" });
  }
  if (tiene(actor, "Palabra segura")) l.push({ id: "palabraSegura", etiqueta: "Palabra segura", tip: "Un jugador ha jurado o blasfemado: no atacará a su PJ en este turno" });
  if (tiene(actor, "Luchar otro día")) l.push({ id: "lucharOtroDia", etiqueta: "Luchar otro día", tip: "Desaparece del combate (en cualquier momento después de recibir daño)" });
  if (tiene(actor, "Toque dorado")) l.push({ id: "toqueDorado", etiqueta: "Toque dorado", tip: "Un objeto mundano parece valioso durante 1d10 días" });
  if (tiene(actor, "Vestido para triunfar")) l.push({ id: "cintas", etiqueta: `Cintas: ${cintas(actor).length}`, tip: "PJ que han añadido algo a sus cintas: no los ataca" });
  if (tiene(actor, "Presciencia")) l.push({ id: "presciencia", etiqueta: "Presciencia", tip: "Tira y anota 3 resultados de 1d100 para las próximas 24 horas" });
  const an = angel(actor);
  if (an === "curacion") l.push({ id: "curar", etiqueta: "Curar a un devoto", tip: "Cura heridas horribles de un devoto" });
  if (an === "ruina") l.push({ id: "ruina", etiqueta: "Desatar la ruina", tip: "Destrucción a 2d10×4 km² y enfermedades" });
  if (an === "proteccion") l.push({ id: "bloqueos", etiqueta: `Bloqueos: ${bloqueosLibres(actor)}/2 este asalto`, tip: "Bloquea dos ataques por asalto en lugar de atacar (botón en las tarjetas de daño)" });
  return l;
}

/** PJ que han añadido algo a las cintas del Templario de las Borlas. */
export const cintas = (actor) => (actor?.getFlag(SISTEMA, "cintas") ?? []).filter(id => game.actors.get(id));
/** Aviso si una criatura con «Vestido para triunfar» va a atacar a quien ya escribió en sus cintas. */
export function avisoCintas(atacante) {
  const avisos = [], objs = [...game.user.targets].map(t => t.actor).filter(Boolean);
  if (tiene(atacante, "Vestido para triunfar")) {
    const ids = new Set(cintas(atacante)), n = objs.filter(a => ids.has(a.id)).map(a => a.name);
    if (n.length) avisos.push(`${atacante.name} no ataca a quien ha escrito en sus cintas: ${n.join(", ")}.`);
  }
  const ps = atacante?.getFlag?.(SISTEMA, "palabraSegura");
  if (ps?.ids?.length && (ps.combate ?? null) === (game.combat?.id ?? null) && ps.asalto === (game.combat?.round ?? 0) && ps.turno === (game.combat?.turn ?? 0)) {
    const n = objs.filter(a => ps.ids.includes(a.id)).map(a => a.name);
    if (n.length) avisos.push(`Palabra segura: ${atacante.name} no ataca este turno a ${n.join(", ")}.`);
  }
  return avisos.join(" ");
}

const diaActual = () => Math.floor(game.time.worldTime / 86400);
async function unaVezAlDia(actor, clave) {
  const usado = actor.getFlag(SISTEMA, `diario.${clave}`);
  if (usado === diaActual()) { ui.notifications.warn(`${actor.name} ya lo ha usado hoy.`); return false; }
  await actor.setFlag(SISTEMA, `diario.${clave}`, diaActual());
  return true;
}

/** Crea tokens de un actor del mundo junto al token de referencia. */
async function colocar(actorBase, n, ref) {
  const sc = canvas.scene;
  if (!sc || n <= 0) return 0;
  const g = sc.grid.size, x0 = ref?.x ?? canvas.dimensions.sceneX + g, y0 = ref?.y ?? canvas.dimensions.sceneY + g;
  const datos = [];
  for (let i = 0; i < n; i++) {
    const t = (await actorBase.getTokenDocument({ x: x0 + g * (1 + (i % 4)), y: y0 + g * Math.floor(i / 4) })).toObject();
    t.name = `${actorBase.name} ${i + 1}`;
    datos.push(t);
  }
  await sc.createEmbeddedDocuments("Token", datos);
  return n;
}
async function actorDelBestiario(nombre) {
  const ya = game.actors.getName(nombre); if (ya) return ya;
  const p = game.packs.get(`${SISTEMA}.bestiario`);
  const e = p ? (await p.getIndex()).find(x => x.name === nombre) : null;
  if (!e) return null;
  const o = (await p.getDocument(e._id)).toObject(); delete o._id;
  return Actor.implementation.create(o);
}

export async function ejecutarEspecial(actor, id) {
  if (!game.user.isGM) return ui.notifications.warn("Solo el Maestresala.");
  const ref = actor.getActiveTokens()[0]?.document;
  const DV = foundry.applications.api.DialogV2;
  switch (id) {
    case "familiar": {
      const G = await import("../apps/generadores.mjs");
      const ctx = await new G.Generadores()._prepareContext();
      const uuid = await DV.prompt({ window: { title: "Invocar familiar" }, content: `<div class="form-group"><label>Animal</label><select name="a">${ctx.animales.map(a => `<option value="${a.uuid}">${a.nombre}</option>`).join("")}</select></div>`,
        ok: { label: "Invocar", callback: (ev, b) => b.form.elements.a.value } });
      if (!uuid || !await unaVezAlDia(actor, "familiar")) return;
      const fam = await G.animalPoseido(uuid, 1);
      if (fam) await colocar(fam, 1, ref);
      return;
    }
    case "esclavos": {
      const tipo = await DV.prompt({ window: { title: "Esclavos muertos vivientes" }, content: `<div class="form-group"><label>Convoca</label><select name="t"><option>Zombi</option><option>Esqueleto</option></select></div>`,
        ok: { label: "Convocar", callback: (ev, b) => b.form.elements.t.value } });
      if (!tipo || !await unaVezAlDia(actor, "esclavos")) return;
      const n = (await new Roll("1d5").evaluate()).total, base = await actorDelBestiario(tipo);
      if (!base) return ui.notifications.warn(`No se encuentra «${tipo}» en el bestiario.`);
      await colocar(base, n, ref);
      return tarjetaResumen(`${actor.name}: esclavos muertos vivientes`, [`Convoca 1d5 = ${n} ${tipo.toLowerCase()}${n === 1 ? "" : "s"}.`]);
    }
    case "manada": {
      const n = (await new Roll("4d5").evaluate()).total;
      await colocar(actor, n - (ref ? 1 : 0), ref);
      return tarjetaResumen(`Manada: ${actor.name}`, [`Viajan en grupos de 4d5 = ${n}.`]);
    }
    case "presciencia": {
      const r = []; for (let i = 0; i < 3; i++) r.push((await new Roll("1d100").evaluate()).total);
      await actor.setFlag(SISTEMA, "presciencia", { resultados: r, hasta: game.time.worldTime + 86400 });
      return ChatMessage.implementation.create({ whisper: ChatMessage.getWhisperRecipients("GM"), content: `<div class="pdr-tarjeta"><h3>Presciencia: ${actor.name}</h3><p>Resultados anotados: <strong>${r.join(", ")}</strong>.</p><p>Durante las siguientes 24 horas puede sustituir cualquier tirada suya o de un PJ que esté a la vista por uno de estos resultados.</p></div>` });
    }
    case "curar": {
      const pjs = game.actors.filter(a => a.type === "personaje" && a.system.heridas?.value > 0);
      if (!pjs.length) return ui.notifications.info("Ningún personaje tiene Heridas.");
      const res = await DV.prompt({ window: { title: "Ángel de la Curación" },
        content: `<div class="form-group"><label>Devoto</label><select name="p">${pjs.map(a => `<option value="${a.id}">${a.name} (${a.system.heridas.value} Heridas)</option>`).join("")}</select></div><div class="form-group"><label>Heridas que cura (vacío = todas)</label><input type="number" name="n" min="1"></div><p class="pdr-pista">A menudo pedirá un acto o gesta para mayor gloria de Arevadah y la Iglesia.</p>`,
        ok: { label: "Curar", callback: (ev, b) => ({ id: b.form.elements.p.value, n: Number(b.form.elements.n.value) || 0 }) } });
      if (!res) return;
      const a = game.actors.get(res.id), antes = a.system.heridas.value, cura = res.n ? Math.min(res.n, antes) : antes;
      await a.update({ "system.heridas.value": antes - cura });
      return tarjetaResumen(`Ángel de la Curación: ${a.name}`, [`Cura ${cura} Herida${cura === 1 ? "" : "s"} (${antes} → ${antes - cura}). Quita a mano las notas de las Heridas curadas.`]);
    }
    case "ruina": {
      const r = await new Roll("2d10").evaluate();
      const pjs = game.actors.filter(a => a.type === "personaje" && a.hasPlayerOwner);
      const elegidos = await DV.prompt({ window: { title: "Ángel de la Ruina" },
        content: `<p>Destrucción a 2d10×4 = <strong>${r.total * 4} km²</strong>. Convierte la sangre en agua, hace llover piedras candentes y libera enfermedades.</p><p>¿A quién alcanzan las enfermedades?</p>${pjs.map(a => `<label class="check"><input type="checkbox" name="p" value="${a.id}"> ${a.name}</label>`).join("<br>")}`,
        ok: { label: "Desatar", callback: (ev, b) => [...b.form.querySelectorAll('input[name="p"]:checked')].map(i => i.value) } });
      if (elegidos === null || elegidos === undefined) return;
      const { enfermedad } = await import("./objetos.mjs");
      for (const id of elegidos) await enfermedad(game.actors.get(id));
      return tarjetaResumen(`${actor.name}: ruina`, [`Destrucción a ${r.total * 4} km² (2d10 = ${r.total}, ×4).`, "Convierte la sangre en agua y hace llover piedras candentes (efectos narrativos; el libro no da cifras).", elegidos.length ? `Enfermedades: ${elegidos.map(id => game.actors.get(id).name).join(", ")}.` : "Nadie contrae enfermedades."]);
    }
    case "palabraGuardar": {
      const pal = await DV.prompt({ window: { title: "Palabra maldita" }, content: `<div class="pdr-dialogo"><p>Elige en secreto una palabra cualquiera. Cada vez que un jugador la pronuncie en voz alta (dentro o fuera del personaje), ${actor.name} juega un turno inmediato y ataca a ese PJ.</p><div class="form-group"><label>Palabra</label><input type="text" name="p" value="${foundry.utils.escapeHTML(actor.getFlag(SISTEMA, "palabraMaldita") ?? "")}"></div></div>`,
        ok: { label: "Guardar", callback: (ev, b) => b.form.elements.p.value.trim() }, rejectClose: false });
      if (pal === null || pal === undefined) return;
      await actor.setFlag(SISTEMA, "palabraMaldita", pal);
      return actor.sheet?.render();
    }
    case "palabraDicha": {
      const pjs = game.actors.filter(a => a.type === "personaje" && a.getActiveTokens().length);
      if (!pjs.length) return ui.notifications.warn("No hay personajes con token en la escena.");
      const id = await DV.prompt({ window: { title: "Palabra maldita" }, content: `<div class="pdr-dialogo"><div class="form-group"><label>¿Quién la ha dicho?</label><select name="p">${pjs.map(a => `<option value="${a.id}">${a.name}</option>`).join("")}</select></div></div>`,
        ok: { label: "Turno inmediato", callback: (ev, b) => b.form.elements.p.value }, rejectClose: false });
      const pj = game.actors.get(id); if (!pj) return;
      const tok = pj.getActiveTokens()[0];
      game.user.updateTokenTargets(tok ? [tok.id] : []);
      await tarjetaResumen(`${actor.name}: palabra maldita`, [`${pj.name} ha pronunciado la palabra maldita. ${actor.name} juega un turno inmediato y le ataca.`]);
      const arma = actor.items.find(i => i.type === "ataque");
      if (arma) { const { usarAccion } = await import("../dice/accion.mjs"); return usarAccion(actor, arma); }
      return;
    }
    case "palabraSegura": {
      const pjs = game.actors.filter(a => a.type === "personaje" && a.hasPlayerOwner);
      const ids = await DV.prompt({ window: { title: "Palabra segura" }, content: `<div class="pdr-dialogo"><p>Durante el turno o el ataque de ${actor.name}, quien jura o dice algo blasfemo (dentro o fuera del personaje) no es atacado.</p>${pjs.map(a => `<label class="check"><input type="checkbox" name="p" value="${a.id}"> ${a.name}</label>`).join("<br>")}</div>`,
        ok: { label: "Proteger este turno", callback: (ev, b) => [...b.form.querySelectorAll('input[name="p"]:checked')].map(i => i.value) }, rejectClose: false });
      if (!ids) return;
      await actor.setFlag(SISTEMA, "palabraSegura", { ids, combate: game.combat?.id ?? null, asalto: game.combat?.round ?? 0, turno: game.combat?.turn ?? 0 });
      return tarjetaResumen(`${actor.name}: palabra segura`, [ids.length ? `No atacará en este turno a: ${ids.map(i => game.actors.get(i)?.name).join(", ")}.` : "Nadie queda a salvo."]);
    }
    case "enjambre": {
      if (!await DV.confirm({ window: { title: "Enjambre protector" }, content: `<p>¿Restaurar el enjambre protector de ${actor.name} (30 de Salud, sin Herida)?</p>`, rejectClose: false })) return;
      await actor.setFlag(SISTEMA, "enjambre", { salud: 30, max: 30, heridas: 0, destruido: false });
      return actor.sheet?.render();
    }
    case "lucharOtroDia": {
      const toks = actor.getActiveTokens().map(t => t.document);
      if (!toks.length) return ui.notifications.warn(`${actor.name} no tiene token en la escena.`);
      const herido = actor.system.salud?.value < (actor.system.salud?.max ?? 0) || actor.system.heridas?.value > 0;
      if (!herido && !await DV.confirm({ window: { title: "Luchar otro día" }, content: `<p>${actor.name} aún no ha recibido daño. ¿Desaparece igualmente?</p>`, rejectClose: false })) return;
      for (const tok of toks) {
        for (const c of game.combat?.combatants.filter(x => x.tokenId === tok.id) ?? []) await c.delete();
        await tok.update({ hidden: true });
      }
      return tarjetaResumen(`${actor.name}: luchar otro día`, [`${actor.name} desaparece del combate. Su token queda oculto.`]);
    }
    case "toqueDorado": {
      const pjs = game.actors.filter(a => a.type === "personaje" || a.type === "empleado");
      const res = await DV.prompt({ window: { title: "Toque dorado" },
        content: `<div class="pdr-dialogo"><div class="form-group"><label>Objeto</label><input type="text" name="o" placeholder="Qué objeto parece valioso"></div><div class="form-group"><label>Lo tiene</label><select name="p"><option value="">— Nadie (solo anotar) —</option>${pjs.map(a => `<option value="${a.id}">${a.name}</option>`).join("")}</select></div></div>`,
        ok: { label: "Hechizar", callback: (ev, b) => ({ o: b.form.elements.o.value.trim() || "Objeto", p: b.form.elements.p.value }) }, rejectClose: false });
      if (!res) return;
      const dias = (await new Roll("1d10").evaluate()).total, quien = game.actors.get(res.p);
      if (quien) await quien.createEmbeddedDocuments("Item", [{ name: `Toque dorado: ${res.o}`, type: "afliccion", img: "icons/commodities/currency/coins-plain-stack-gold.webp",
        system: { tipo: "estado", activa: true, duracion: `${dias} días`, efecto: `«${res.o}» parece tener un gran valor. El hechizo se disipa al cabo de ${dias} días.`, descripcion: `<p>Hechizo del ${actor.name}: «${res.o}» parece tener un gran valor hasta que se disipa.</p>` } }]);
      return ChatMessage.implementation.create({ whisper: ChatMessage.getWhisperRecipients("GM"), content: `<div class="pdr-tarjeta"><h3>Toque dorado: ${actor.name}</h3><p>«${res.o}» parece tener un gran valor durante <strong>1d10 = ${dias} días</strong>.${quien ? ` Anotado en ${quien.name}; aparece en los vencimientos de la Mesa.` : ""}</p></div>` });
    }
    case "cintas": {
      const pjs = game.actors.filter(a => a.type === "personaje");
      const ya = new Set(cintas(actor));
      const ids = await DV.prompt({ window: { title: "Vestido para triunfar" },
        content: `<div class="pdr-dialogo"><p>Marca los PJ que han añadido algo a las cintas del ${actor.name}. No los atacará.</p>${pjs.map(a => `<label class="check"><input type="checkbox" name="p" value="${a.id}" ${ya.has(a.id) ? "checked" : ""}> ${a.name}</label>`).join("<br>")}</div>`,
        ok: { label: "Guardar", callback: (ev, b) => [...b.form.querySelectorAll('input[name="p"]:checked')].map(i => i.value) }, rejectClose: false });
      if (!ids) return;
      await actor.setFlag(SISTEMA, "cintas", ids);
      return actor.sheet?.render();
    }
    case "bloqueos": return ui.notifications.info("Los bloqueos se usan desde el botón «Bloqueado por el ángel» de las tarjetas de daño.");
  }
}

/* ------------------------------------------------------------------ */
/*  Ángel de la Protección: 2 bloqueos por asalto                      */
/* ------------------------------------------------------------------ */

function bloqueosLibres(actor) {
  const b = actor.getFlag(SISTEMA, "bloqueos"), r = game.combat?.round ?? 0;
  return b && b.combate === game.combat?.id && b.asalto === r ? Math.max(0, 2 - b.usados) : 2;
}
function angelProtector() {
  return game.combat?.combatants.map(c => c.actor).find(a => a && angel(a) === "proteccion" && bloqueosLibres(a) > 0) ?? null;
}

/* ------------------------------------------------------------------ */
/*  Registro de hooks                                                  */
/* ------------------------------------------------------------------ */

const recurrenteHecho = new Set();
export function registrarEspeciales() {
  Hooks.on("renderChatMessageHTML", (m, html) => {
    const f = m.flags?.[SISTEMA] ?? {};
    html.querySelectorAll?.("[data-pdr-esp]").forEach(b => {
      if (!game.user.isGM && !fromUuidSync(f.actorUuid ?? "")?.isOwner) { b.remove(); return; }
      b.addEventListener("click", () => b.dataset.pdrEsp === "escondido" ? aplicarDanoDesdeMensaje(m, { doble: true }) : ACCIONES[b.dataset.pdrEsp]?.());
    });
    html.querySelectorAll?.("[data-pdr-embestida]").forEach(b => {
      if (!game.user.isGM) { b.remove(); return; }
      b.addEventListener("click", async () => {
        const c = game.combats.get(b.dataset.combate)?.combatants.get(b.dataset.pdrEmbestida);
        const atq = c?.actor?.items.find(i => i.type === "ataque" && norm(i.name) === "embestida");
        if (!atq) return ui.notifications.warn("No se encuentra la criatura o su embestida.");
        const { usarAccion } = await import("../dice/accion.mjs");
        return usarAccion(c.actor, atq);
      });
    });
    // Ángel de la Protección
    if (f.tipo === "dano") {
      const caja = html.querySelector(".pdr-botones");
      const menu = html.querySelector(".pdr-menu") ?? caja;
      if (f.bloqueado) {
        html.querySelectorAll('[data-pdr-accion="aplicar-dano"], [data-pdr-accion="salvacion"], [data-pdr-esp], .pdr-desplegable').forEach(x => x.remove());
        caja?.insertAdjacentHTML("beforebegin", `<p class="pdr-aviso">Bloqueado por ${f.bloqueado}.</p>`);
      } else if (game.user.isGM) {
        const an = angelProtector();
        if (an && menu) {
          menu.insertAdjacentHTML("beforeend", `<span class="pdr-menu-grupo">Solo Maestresala</span><button type="button" data-pdr-bloqueo><i class="fa-solid fa-shield"></i> Bloqueado por el ángel (${bloqueosLibres(an)}/2)</button>`);
          menu.querySelector("[data-pdr-bloqueo]").addEventListener("click", async () => {
            const a = angelProtector(); if (!a) return ui.notifications.warn("El ángel no tiene bloqueos este asalto.");
            const r = game.combat.round, b = a.getFlag(SISTEMA, "bloqueos");
            const usados = b && b.combate === game.combat.id && b.asalto === r ? b.usados + 1 : 1;
            await a.setFlag(SISTEMA, "bloqueos", { combate: game.combat.id, asalto: r, usados });
            await m.setFlag(SISTEMA, "bloqueado", a.name);
          });
        }
      }
    }
  });

  // Embestida: «siempre carga al entrar en combate» → tarjeta para el Maestresala con un botón por criatura
  Hooks.on("combatStart", async (combate) => {
    if (!esGMActivo()) return;
    const cs = combate.combatants.filter(c => c.actor?.items?.some(i => i.type === "ataque" && norm(i.name) === "embestida"));
    if (!cs.length) return;
    const botones = cs.map(c => `<button type="button" data-pdr-embestida="${c.id}" data-combate="${combate.id}"><i class="fa-solid fa-horse-head"></i> ${foundry.utils.escapeHTML(c.name)}</button>`).join("");
    ChatMessage.implementation.create({ whisper: ChatMessage.getWhisperRecipients("GM"),
      content: `<div class="pdr-tarjeta"><h3>Embestida</h3><p>Estas criaturas siempre cargan al entrar en combate (2d10 de daño perforante). Marca el objetivo y pulsa su botón.</p><div class="pdr-botones">${botones}</div></div>` });
  });

  // Daño recurrente (ácido, arma llameante) al empezar el turno de la víctima
  Hooks.on("updateCombat", async (combate, cambios, opciones) => {
    if (!esGMActivo() || !("turn" in cambios || "round" in cambios) || opciones?.direction === -1) return;
    const c = combate.combatant, a = c?.actor, lista = a?.getFlag(SISTEMA, "recurrente");
    if (!lista?.length) return;
    const marca = `${combate.id}.${combate.round}.${c.id}`;
    if (recurrenteHecho.has(marca)) return;
    recurrenteHecho.add(marca);
    const quedan = [], lineas = [];
    for (const rec of lista) {
      const clave = rec.clave ?? "cuerpo";
      if (clave === "fuerza") {
        // Engullir: primero el daño del asalto y después la tirada para escapar
        const d = await new Roll(rec.formula).evaluate();
        lineas.push(`${rec.nombre}: ${d.total} de daño.`, ...await aplicarDano(a, { total: d.total, herida: rec.herida, sinArmadura: !rec.conArmadura }));
        const r = await tirarClave(a, "fuerza", { conDialogo: false, etiqueta: `Tirada de Fuerza para escapar (${rec.nombre.toLowerCase()})` });
        if (r?.exito) { lineas.push(`${a.name} se libera.`); continue; }
        lineas.push(`${a.name} no consigue escapar.`);
        quedan.push(rec);
        continue;
      }
      const r = await tirarClave(a, clave, { conDialogo: false, etiqueta: `Salvación de Cuerpo: ${rec.nombre}` });
      if (r?.exito) { lineas.push(`${a.name} supera la salvación: se acaba el daño de ${rec.nombre.toLowerCase()}.`); continue; }
      const d = await new Roll(rec.formula).evaluate();
      lineas.push(`${rec.nombre}: ${d.total} de daño.`, ...await aplicarDano(a, { total: d.total, herida: rec.herida, sinArmadura: !rec.conArmadura }));
      quedan.push(rec);
    }
    await a.setFlag(SISTEMA, "recurrente", quedan);
    await tarjetaResumen(`Daño que se repite: ${a.name}`, lineas);
  });

  // Veneno: 1d10 a la Salud y al Cuerpo por cada hora
  Hooks.on("updateWorldTime", async (ahora) => {
    if (!esGMActivo()) return;
    for (const a of game.actors.filter(x => x.type === "personaje")) {
      for (const i of a.items.filter(x => x.type === "afliccion" && x.system.activa && x.getFlag(SISTEMA, "veneno"))) {
        const v = i.getFlag(SISTEMA, "veneno"), horas = Math.floor((ahora - v.ultimo) / 3600);
        if (horas < 1) continue;
        const lineas = []; let perdida = v.perdida;
        for (let h = 0; h < horas; h++) {
          const d = (await new Roll("1d10").evaluate()).total;
          const cu = a.system.salvaciones.cuerpo.value, nuevo = Math.max(0, cu - d);
          perdida += cu - nuevo;
          await a.update({ "system.salvaciones.cuerpo.value": nuevo });
          lineas.push(`Hora ${h + 1}: ${d} de daño a la Salud y al Cuerpo (Cuerpo ${cu} → ${nuevo}).`, ...await aplicarDano(a, { total: d, sinArmadura: true }));
        }
        await i.setFlag(SISTEMA, "veneno", { ultimo: v.ultimo + horas * 3600, perdida });
        await tarjetaResumen(`Veneno: ${a.name}`, lineas);
      }
    }
  });
  // Al curar el veneno (desactivar o borrar la aflicción), vuelve el Cuerpo perdido
  const devolver = async (item) => {
    const v = item.getFlag?.(SISTEMA, "veneno"); const a = item.parent;
    if (!v?.perdida || !a || !esGMActivo()) return;
    await a.update({ "system.salvaciones.cuerpo.value": a.system.salvaciones.cuerpo.value + v.perdida });
    ui.notifications.info(`${a.name} se cura del veneno y recupera ${v.perdida} de Cuerpo.`);
  };
  Hooks.on("updateItem", (item, cambios) => { if (cambios.system?.activa === false) devolver(item); });
  Hooks.on("deleteItem", (item) => { if (item.system?.activa) devolver(item); });
}
