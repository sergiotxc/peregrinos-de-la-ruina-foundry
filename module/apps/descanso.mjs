/**
 * Descanso (pp. 44-46), siguiendo el manual al pie de la letra y automatizado al máximo.
 *
 * - El Maestresala empieza un periodo de descanso para el grupo (visor o ficha) y lo termina con un resumen.
 * - Cada personaje anota sus acciones del periodo: reducir Pesar (una por persona), cuidar, reparar,
 *   lazos y amistad, mejorar Resolución o Fe. Dormir no cuenta como acción.
 * - Mejorar Resolución o Fe solo si no se ha hecho ninguna otra acción en el periodo, y después ya no se hace nada más.
 * - Reducir Pesar: la tirada de quien elige la actividad decide si todos los implicados pierden 1 (2 con crítico).
 *   Las pifias pueden sumar Pesar a decisión del Maestresala (botón en la tarjeta).
 * - Toda tirada fallida suma 1 de Pesar (regla general de tiradas) y todo Pesar reducido da PX (1 por punto).
 */
import { SISTEMA } from "../config.mjs";
import { tirarClave, tiradaPorcentual, dialogoTirada, reducirPesar } from "../dice/tirada.mjs";
import { alDormir, sumaEspecial, sumarPesar } from "../reglas/efectos.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Habilidades con las que se puede cuidar a alguien (té, compresas, primeros auxilios…). */
const HAB_CUIDAR = /^(primeros auxilios|herbolog|medicina|botica|sabidur[ií]a antigua|cirug)/i;
/** Habilidades de artesanía con las que se puede reparar equipo (herrería, curtiduría, carpintería, alfarería…). */
const HAB_REPARAR = /^(herrer|metalurg|artesan|manitas|construcci)/i;

export const ACTIVIDADES_PESAR = [
  "Actuar (cantar, tocar, narrar)",
  "Rezar o proclamar un sermón o discurso inspirador",
  "Cocinar o comer una gran comida",
  "Compartir una bebida fuerte o relajarse fumando",
  "Sexo consensuado",
  "Otra actividad aprobada por el Maestresala"
];

const NOMBRE_ACCION = {
  pesar: "Reducir Pesar", cuidar: "Cuidar", reparar: "Reparar equipo", lazos: "Lazos y amistad",
  resolucion: "Mejorar la Resolución", fe: "Mejorar la Fe"
};

/* ------------------------------------------------------------------ */
/*  Estado del periodo de descanso                                     */
/* ------------------------------------------------------------------ */

export function descansoActual() {
  try { return game.settings.get(SISTEMA, "descansoActual") || null; } catch (e) { return null; }
}
const habilidadesConProgreso = (a) => a.items.filter(i => i.type === "habilidad" && !i.getFlag(SISTEMA, "progreso")?.nueva);
export const habilidadesCuidar = (a) => habilidadesConProgreso(a).filter(i => HAB_CUIDAR.test(i.name));
export const habilidadesReparar = (a) => habilidadesConProgreso(a).filter(i => HAB_REPARAR.test(i.name));

/** Acciones que el actor ha hecho en el periodo de descanso en curso. */
export function accionesDe(actor) {
  const d = descansoActual();
  const f = actor?.getFlag(SISTEMA, "descanso");
  return d && f?.id === d.id ? (f.acciones ?? []) : [];
}

/** ¿Puede hacer esta acción ahora? Devuelve null si puede, o el motivo si no. */
export function motivoNoPuede(actor, tipo) {
  const d = descansoActual();
  if (!d) return "No hay ningún descanso en curso: lo empieza el Maestresala.";
  if (!d.actores.includes(actor.id)) return `${actor.name} no está en este descanso.`;
  const hechas = accionesDe(actor).map(x => x.tipo);
  const entregado = hechas.find(t => t === "resolucion" || t === "fe");
  if (entregado) return `Se ha entregado por completo a ${NOMBRE_ACCION[entregado].toLowerCase()}: no puede hacer nada más en este descanso.`;
  if ((tipo === "resolucion" || tipo === "fe") && hechas.length) return `Para ${NOMBRE_ACCION[tipo].toLowerCase()} hay que ignorar todas las demás acciones de descanso, y ya ha hecho: ${hechas.map(t => NOMBRE_ACCION[t]).join(", ")}.`;
  if (tipo === "pesar" && hechas.includes("pesar")) return "Cada persona puede escoger una sola actividad para reducir el Pesar en cada descanso.";
  return null;
}

/** Anota una acción en el actor (debe poder modificarlo quien la hace). */
export async function anotarAccion(actor, tipo, texto = "") {
  const d = descansoActual();
  if (!d) return;
  const acciones = [...accionesDe(actor), { tipo, texto }];
  await actor.setFlag(SISTEMA, "descanso", { id: d.id, acciones });
}

/** Empieza un periodo de descanso (solo Maestresala) con una foto inicial de cada personaje. */
export async function empezarDescanso(actores) {
  if (!game.user.isGM) return ui.notifications.warn("El descanso lo empieza el Maestresala.");
  const lista = actores.filter(a => a?.type === "personaje");
  if (!lista.length) return ui.notifications.warn("No hay personajes para el descanso.");
  const inicio = {};
  for (const a of lista) inicio[a.id] = foto(a);
  const d = { id: foundry.utils.randomID(), actores: lista.map(a => a.id), inicio, empezado: game.time.worldTime };
  await game.settings.set(SISTEMA, "descansoActual", d);
  ChatMessage.implementation.create({ speaker: { alias: "Maestresala" },
    content: `<div class="pdr-tarjeta pdr-descanso-chat"><header><div><h3>Empieza el descanso</h3><span class="pdr-sub">${lista.map(a => a.name).join(", ")}</span></div></header>
      <p class="pdr-pista">Cada personaje puede escoger una actividad para reducir el Pesar; quien quiera mejorar la Resolución o la Fe debe ignorar todas las demás acciones.</p></div>` });
  refrescarVentanas();
  return d;
}

/** Termina el descanso con una tarjeta resumen de cada personaje. */
export async function terminarDescanso() {
  if (!game.user.isGM) return;
  const d = descansoActual();
  if (!d) return;
  const filas = d.actores.map(id => game.actors.get(id)).filter(Boolean).map(a => {
    const i = d.inicio[a.id] ?? foto(a), f = foto(a);
    const acc = accionesDe(a).map(x => NOMBRE_ACCION[x.tipo] + (x.texto ? ` (${x.texto})` : ""));
    const cambio = (n, de, a2) => de === a2 ? `${n} ${a2}` : `${n} ${de} → ${a2}`;
    return `<li><strong>${a.name}</strong>: ${[cambio("Salud", i.salud, f.salud), cambio("Pesar", i.pesar, f.pesar), cambio("PX", i.px, f.px), cambio("nivel", i.nivel, f.nivel)].join(" · ")}
      <br><em>${acc.length ? acc.join("; ") : "Sin acciones de descanso"}</em></li>`;
  });
  await game.settings.set(SISTEMA, "descansoActual", null);
  await ChatMessage.implementation.create({ speaker: { alias: "Maestresala" },
    content: `<div class="pdr-tarjeta pdr-descanso-chat"><header><div><h3>Fin del descanso</h3><span class="pdr-sub">Resumen</span></div></header><ul class="pdr-notas">${filas.join("")}</ul></div>` });
  refrescarVentanas();
}

function foto(a) {
  const s = a.system;
  return { salud: s.salud.value, pesar: s.pesar.value, px: s.px, nivel: s.nivel };
}

function refrescarVentanas() {
  for (const app of foundry.applications.instances.values()) if (app instanceof DialogoDescanso || app instanceof DescansoGrupo) app.render();
}

async function mensaje(actor, titulo, lineas, extra = {}) {
  return ChatMessage.implementation.create({
    speaker: actor ? ChatMessage.getSpeaker({ actor }) : { alias: "Maestresala" },
    content: `<div class="pdr-tarjeta pdr-descanso-chat"><header>${actor ? `<img src="${actor.img}">` : ""}<div><h3>${titulo}</h3><span class="pdr-sub">Descanso</span></div></header><ul class="pdr-notas">${lineas.map(l => `<li>${l}</li>`).join("")}</ul></div>`,
    ...extra
  });
}

/* ------------------------------------------------------------------ */
/*  Acciones                                                           */
/* ------------------------------------------------------------------ */

/**
 * Recuperar salud: 1d5 por cada 6 horas de sueño; +1d5 si alguien con la habilidad apropiada le cuida.
 * Sin condiciones ideales, salvación de Cuerpo para que cualquier curación tenga éxito.
 */
export async function dormirActor(actor, { bloques = 1, ideal = true, cuidador = null } = {}) {
  const lineas = [];
  const terminar = async () => { await limpiezaNoche(actor, lineas); return mensaje(actor, "Dormir", lineas); };
  if (cuidador) await anotarAccion(cuidador, "cuidar", actor.name);
  if (!ideal) {
    const r = await tirarClave(actor, "cuerpo", { conDialogo: false, etiqueta: "Salvación de Cuerpo (curación sin condiciones ideales)" });
    if (!r) return;
    if (!r.exito) { lineas.push("La salvación de Cuerpo falla: la curación no tiene éxito."); return terminar(); }
  }
  // Infección: recuperar Salud exige una salvación de Cuerpo con (D)
  if (actor.items.some(i => i.type === "afliccion" && i.system.activa && /infecci/i.test(i.name))) {
    const r = await tirarClave(actor, "cuerpo", { conDialogo: false, etiqueta: "Infección: salvación de Cuerpo para recuperar Salud", modoInicial: "desventaja" });
    if (!r?.exito) { lineas.push("La infección impide recuperar Salud."); return terminar(); }
  }
  const extraNoche = sumaEspecial(actor, "saludNoche").total;
  const formula = `${Math.max(1, bloques) + (cuidador ? 1 : 0) + extraNoche}d5`;
  const roll = await new Roll(formula).evaluate();
  const s = actor.system;
  const max = s.salud.maxTotal ?? s.salud.max;
  const nueva = Math.min(max, s.salud.value + roll.total);
  await actor.update({ "system.salud.value": nueva });
  lineas.push(`Recupera ${roll.total} de Salud (${formula}${cuidador ? `, cuidado por ${cuidador.name}` : ""}${extraNoche ? ", santuario" : ""}). Salud: ${nueva}/${max}.`);
  await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: "Recuperar salud" });
  return terminar();
}

/** Al dormir se reinician los usos diarios y terminan los efectos de minutos u horas. */
async function limpiezaNoche(actor, lineas) {
  const r = await alDormir(actor);
  if (r.usos) lineas.push(`Se reinician ${r.usos} uso${r.usos === 1 ? "" : "s"} diario${r.usos === 1 ? "" : "s"}.`);
  if (r.efectos.length) lineas.push(`Terminan: ${r.efectos.join(", ")}.`);
}

/** Tirada de atributo (con habilidad opcional) a elección del jugador. */
async function tiradaElegida(actor, { titulo, clave = "presencia", etiqueta, extraHTML = "", permitirHabilidad = true, habilidades = null }) {
  const o = await dialogoTirada({ actor, titulo, clave, elegirAtributo: true, permitirHabilidad, extraHTML });
  if (!o) return null;
  const hab = o.habilidadId ? actor.items.get(o.habilidadId) : null;
  if (habilidades && hab && !habilidades.some(h => h.id === hab.id)) ui.notifications.info(`${hab.name} no parece una habilidad apropiada para esto; decide el Maestresala.`);
  const bono = hab?.system.bono ?? 0;
  return tiradaPorcentual({ actor, clave: o.clave, objetivo: actor.system.atributos[o.clave].value + bono + (o.modificador || 0),
    etiqueta, modo: o.modo, habilidad: hab ? { nombre: hab.name, bono } : null, tipo: hab ? "habilidad" : "atributo" });
}

/**
 * Reducir Pesar: quien escoge la actividad tira; si pasa, todos los implicados pierden 1 (2 con crítico).
 * El Maestresala aplica el resultado a todos (aunque no sean del jugador que tira).
 */
export async function reducirPesarGrupo(actor, { actividad, participantes, sinTirada = false }) {
  const motivo = motivoNoPuede(actor, "pesar");
  if (motivo) return ui.notifications.warn(motivo);
  const ids = [...new Set([actor.id, ...participantes])];
  let resultado = "exito";
  if (!sinTirada) {
    const r = await tiradaElegida(actor, { titulo: `Reducir Pesar: ${actividad}`, etiqueta: `Reducir Pesar (${actividad})` });
    if (!r) return;
    resultado = r.resultado;
  }
  await anotarAccion(actor, "pesar", actividad);
  const cantidad = resultado === "critico" ? 2 : (resultado === "exito" ? 1 : 0);
  const nombres = ids.map(id => game.actors.get(id)?.name).filter(Boolean);
  return ChatMessage.implementation.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: tarjetaPesar({ actor, actividad, nombres, resultado, cantidad, lineas: cantidad ? ["Aplicando…"] : [] }),
    flags: { [SISTEMA]: { tipo: "reducir-pesar", actorId: actor.id, actividad, participantes: ids, resultado, cantidad, aplicado: false } }
  });
}

function tarjetaPesar({ actor, actividad, nombres, resultado, cantidad, lineas = [], pifiaResuelta = false }) {
  const res = { critico: "¡Crítico!", exito: "Éxito", fallo: "Fallo", pifia: "Pifia" }[resultado] ?? resultado;
  const cab = cantidad ? `Todos los implicados pierden ${cantidad} de Pesar.` : "El Pesar no se reduce.";
  const pifia = resultado === "pifia" && !pifiaResuelta
    ? `<p class="pdr-aviso">Las pifias pueden añadir Pesar a decisión del Maestresala.</p><div class="pdr-botones"><button type="button" data-pdr-pesar-pifia><i class="fa-solid fa-heart-crack"></i> +1 Pesar a los implicados</button></div>` : "";
  return `<div class="pdr-tarjeta pdr-descanso-chat"><header><img src="${actor.img}"><div><h3>Reducir Pesar: ${res}</h3><span class="pdr-sub">${actividad}</span></div></header>
    <p>Implicados: ${nombres.join(", ")}. ${cab}</p>${lineas.length ? `<ul class="pdr-notas">${lineas.map(l => `<li>${l}</li>`).join("")}</ul>` : ""}${pifia}</div>`;
}

/** Mejorar la Resolución o la Fe: tirada de atributo a elección; +1 (+2 con crítico, −1 con pifia). */
export async function mejorarActor(actor, clave, { lugarSagrado = false } = {}) {
  const motivo = motivoNoPuede(actor, clave);
  if (motivo) return ui.notifications.warn(motivo);
  const nombre = clave === "fe" ? "Fe" : "Resolución";
  if (clave === "fe" && !lugarSagrado) return ui.notifications.warn("La Fe solo puede mejorarse en una abadía, santuario, capilla u otro lugar sagrado similar.");
  const r = await tiradaElegida(actor, { titulo: `Mejorar la ${nombre}`, clave: "intelecto", etiqueta: `Mejorar la ${nombre}`, permitirHabilidad: false,
    extraHTML: `<p class="pdr-pista">Te entregas por completo al estudio, la meditación, la oración o la práctica: ya no podrás hacer otras acciones en este descanso.</p>` });
  if (!r) return;
  await anotarAccion(actor, clave);
  const delta = { critico: 2, exito: 1, fallo: 0, pifia: -1 }[r.resultado];
  if (delta) {
    const actual = actor.system[clave].value;
    await actor.update({ [`system.${clave}.value`]: Math.max(actor.system[clave].min ?? 0, actual + delta) });
  }
  return mensaje(actor, `Mejorar la ${nombre}`, [delta > 0 ? `${nombre} +${delta} → ${actor.system[clave].value}.` : delta < 0 ? `Pifia: ${nombre} −1 → ${actor.system[clave].value}.` : "Sin cambios."]);
}

/** Reparar equipo: con la habilidad de artesanía apropiada; en condiciones ideales es un éxito automático. Armadura: 1d5 PA. */
export async function repararActor(actor, { armaduraId, ideal = true }) {
  const motivo = motivoNoPuede(actor, "reparar");
  if (motivo) return ui.notifications.warn(motivo);
  const habs = habilidadesReparar(actor);
  if (!habs.length) return ui.notifications.warn(`${actor.name} no tiene ninguna habilidad de artesanía apropiada (herrería, metalurgia, artesanía, manitas, construcción).`);
  const arm = actor.items.get(armaduraId);
  if (!arm) return ui.notifications.warn("Elige la armadura dañada.");
  if (!ideal) {
    const r = await tiradaElegida(actor, { titulo: `Reparar ${arm.name}`, clave: "agilidad", etiqueta: `Reparar ${arm.name}`, habilidades: habs });
    if (!r) return;
    await anotarAccion(actor, "reparar", arm.name);
    if (!r.exito) return mensaje(actor, "Reparar equipo", [`No consigue reparar ${arm.name}.`]);
  } else await anotarAccion(actor, "reparar", arm.name);
  const roll = await new Roll("1d5").evaluate();
  const nuevo = Math.min(arm.system.pa.max, arm.system.pa.value + roll.total);
  await arm.update({ "system.pa.value": nuevo });
  return mensaje(actor, "Reparar equipo", [`${arm.name} recupera ${roll.total} de PA (1d5) → ${nuevo}/${arm.system.pa.max}.${ideal ? " Condiciones ideales: sin tirada." : ""}`]);
}

/** Lazos y amistad: tirada de Presencia; un éxito abre la puerta a futuros bonificadores y ayuda. */
export async function lazosActor(actor, { con = "" }) {
  const motivo = motivoNoPuede(actor, "lazos");
  if (motivo) return ui.notifications.warn(motivo);
  const r = await tirarClave(actor, "presencia", { etiqueta: `Lazos y amistad${con ? ` con ${con}` : ""}` });
  if (!r) return;
  await anotarAccion(actor, "lazos", con);
  return mensaje(actor, "Lazos y amistad", [r.exito ? `Establece lazos${con ? ` con ${con}` : ""}: se abre la puerta a futuros bonificadores y ayuda.` : `No consigue establecer lazos${con ? ` con ${con}` : ""}.`]);
}

/** Un día de descanso completo retira un nivel de fatiga. */
export async function diaCompleto(actores) {
  const lineas = [];
  for (const a of actores) {
    const f = a.system.fatiga ?? 0;
    if (!f) { lineas.push(`${a.name}: sin fatiga.`); continue; }
    await a.update({ "system.fatiga": f - 1 });
    lineas.push(`${a.name}: fatiga ${f} → ${f - 1}.`);
  }
  return mensaje(null, "Día de descanso completo", lineas);
}

/* ------------------------------------------------------------------ */
/*  Ventana personal                                                   */
/* ------------------------------------------------------------------ */

export class DialogoDescanso extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor({ actor, ...opciones } = {}) {
    super({ id: `pdr-descanso-${actor.id}`, ...opciones });
    this.actor = actor;
  }
  static DEFAULT_OPTIONS = {
    classes: ["peregrinos", "pdr-ficha", "pdr-descanso"],
    window: { title: "Descanso", icon: "fa-solid fa-campground", resizable: true },
    position: { width: 560, height: "auto" },
    actions: {
      empezar: DialogoDescanso.#empezar, dormir: DialogoDescanso.#dormir, pesar: DialogoDescanso.#pesar,
      resolucion: DialogoDescanso.#mejorar, fe: DialogoDescanso.#mejorar, reparar: DialogoDescanso.#reparar,
      lazos: DialogoDescanso.#lazos, fatiga: DialogoDescanso.#fatiga
    }
  };
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/apps/descanso.hbs" } };

  get title() { return `Descanso: ${this.actor.name}`; }

  async _prepareContext() {
    const d = descansoActual();
    const a = this.actor;
    const dentro = !!d && d.actores.includes(a.id);
    const companeros = dentro ? d.actores.filter(id => id !== a.id).map(id => game.actors.get(id)).filter(Boolean) : [];
    const no = (t) => motivoNoPuede(a, t);
    return {
      actor: a, system: a.system, esGM: game.user.isGM, hayDescanso: !!d, dentro,
      acciones: accionesDe(a).map(x => NOMBRE_ACCION[x.tipo] + (x.texto ? ` (${x.texto})` : "")),
      actividades: ACTIVIDADES_PESAR,
      companeros: companeros.map(c => ({ id: c.id, nombre: c.name })),
      cuidadores: companeros.filter(c => c.isOwner && habilidadesCuidar(c).length).map(c => ({ id: c.id, nombre: c.name, habs: habilidadesCuidar(c).map(h => h.name).join(", ") })),
      armaduras: a.items.filter(i => i.type === "armadura" && i.system.pa.value < i.system.pa.max),
      habReparar: habilidadesReparar(a).map(h => h.name).join(", "),
      bloqueo: { pesar: no("pesar"), resolucion: no("resolucion"), fe: no("fe"), reparar: no("reparar"), lazos: no("lazos") }
    };
  }

  _campo(n) { return this.element.querySelector(`[name="${n}"]`); }

  static async #empezar() { await empezarDescanso([this.actor]); }

  static async #dormir() {
    const cuidador = game.actors.get(this._campo("cuidador")?.value);
    await dormirActor(this.actor, { bloques: Number(this._campo("bloques").value) || 1, ideal: this._campo("ideal").checked, cuidador });
    this.render();
  }

  static async #pesar() {
    const participantes = [...this.element.querySelectorAll('input[name="participante"]:checked')].map(i => i.value);
    await reducirPesarGrupo(this.actor, { actividad: this._campo("actividad").value, participantes, sinTirada: this._campo("sinTirada").checked });
    this.render();
  }

  static async #mejorar(ev, el) {
    await mejorarActor(this.actor, el.dataset.action, { lugarSagrado: this._campo("lugarSagrado")?.checked });
    this.render();
  }

  static async #reparar() {
    await repararActor(this.actor, { armaduraId: this._campo("armadura")?.value, ideal: this._campo("idealReparar")?.checked });
    this.render();
  }

  static async #lazos() {
    await lazosActor(this.actor, { con: this._campo("lazosCon")?.value?.trim() ?? "" });
    this.render();
  }

  static async #fatiga() { await diaCompleto([this.actor]); this.render(); }
}

/* ------------------------------------------------------------------ */
/*  Ventana de grupo (Maestresala)                                     */
/* ------------------------------------------------------------------ */

export class DescansoGrupo extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor({ actores = [], ...opciones } = {}) {
    super(opciones);
    this.candidatos = actores;
  }
  static DEFAULT_OPTIONS = {
    id: "pdr-descanso-grupo",
    classes: ["peregrinos", "pdr-ficha", "pdr-descanso"],
    window: { title: "Descanso del grupo", icon: "fa-solid fa-campground", resizable: true },
    position: { width: 720, height: "auto" },
    actions: {
      empezar: DescansoGrupo.#empezar, terminar: DescansoGrupo.#terminar, dormirTodos: DescansoGrupo.#dormirTodos,
      fatigaTodos: DescansoGrupo.#fatigaTodos, abrir: DescansoGrupo.#abrir
    }
  };
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/apps/descanso-grupo.hbs" } };

  static abrir(actores = []) {
    if (!game.user.isGM) return ui.notifications.warn("La ventana de descanso del grupo es para el Maestresala.");
    const v = foundry.applications.instances.get("pdr-descanso-grupo") ?? new DescansoGrupo({ actores });
    v.candidatos = actores.length ? actores : v.candidatos;
    return v.render(true);
  }

  async _prepareContext() {
    const d = descansoActual();
    const actores = d ? d.actores.map(id => game.actors.get(id)).filter(Boolean) : this.candidatos;
    return {
      hayDescanso: !!d,
      candidatos: this.candidatos.map(a => a.name).join(", "),
      filas: actores.map(a => {
        const s = a.system;
        const cuidadores = actores.filter(c => c.id !== a.id && habilidadesCuidar(c).length).map(c => ({ id: c.id, nombre: c.name }));
        return { id: a.id, nombre: a.name, img: a.img, salud: `${s.salud.value}/${s.salud.maxTotal ?? s.salud.max}`, pesar: s.pesar.value, px: s.px, nivel: s.nivel,
          fatiga: s.fatiga ?? 0, acciones: accionesDe(a).map(x => NOMBRE_ACCION[x.tipo] + (x.texto ? ` (${x.texto})` : "")).join("; "), cuidadores };
      })
    };
  }

  static async #empezar() { await empezarDescanso(this.candidatos); }
  static async #terminar() { await terminarDescanso(); }
  static #abrir(ev, el) { const a = game.actors.get(el.closest("[data-actor-id]").dataset.actorId); if (a) new DialogoDescanso({ actor: a }).render(true); }

  static async #dormirTodos() {
    const d = descansoActual();
    if (!d) return;
    const bloques = Number(this.element.querySelector('[name="bloques"]').value) || 1;
    const ideal = this.element.querySelector('[name="ideal"]').checked;
    for (const id of d.actores) {
      const a = game.actors.get(id);
      if (!a) continue;
      const cuidador = game.actors.get(this.element.querySelector(`[name="cuidador-${id}"]`)?.value);
      await dormirActor(a, { bloques, ideal, cuidador });
    }
    this.render();
  }

  static async #fatigaTodos() {
    const d = descansoActual();
    if (!d) return;
    await diaCompleto(d.actores.map(id => game.actors.get(id)).filter(Boolean));
    this.render();
  }
}

/* ------------------------------------------------------------------ */
/*  Registro                                                           */
/* ------------------------------------------------------------------ */

export function registrarDescanso() {
  game.settings.register(SISTEMA, "descansoActual", { scope: "world", config: false, type: Object, default: null, onChange: () => refrescarVentanas() });
  // Reducir Pesar: el Maestresala aplica la reducción a todos los implicados
  Hooks.on("createChatMessage", async (m) => {
    const f = m.flags?.[SISTEMA];
    if (!game.user.isActiveGM || f?.tipo !== "reducir-pesar" || f.aplicado) return;
    const actor = game.actors.get(f.actorId);
    const nombres = f.participantes.map(id => game.actors.get(id)?.name).filter(Boolean);
    const lineas = [];
    if (f.cantidad) for (const id of f.participantes) {
      const a = game.actors.get(id);
      if (!a) continue;
      const real = await reducirPesar(a, f.cantidad, { motivo: f.actividad });
      lineas.push(real ? `${a.name}: Pesar −${real} → ${a.system.pesar.value}; +${real} PX (total ${a.system.px}).` : `${a.name}: el Pesar ya está en su mínimo.`);
    }
    await m.update({ content: tarjetaPesar({ actor, actividad: f.actividad, nombres, resultado: f.resultado, cantidad: f.cantidad, lineas }), [`flags.${SISTEMA}.aplicado`]: true });
  });
  // Pifia al reducir Pesar: el Maestresala decide si suma Pesar a los implicados
  Hooks.on("renderChatMessageHTML", (m, html) => {
    const b = html.querySelector?.("[data-pdr-pesar-pifia]");
    if (!b) return;
    if (!game.user.isGM) { b.remove(); return; }
    b.addEventListener("click", async () => {
      const f = m.flags[SISTEMA];
      const lineas = [];
      for (const id of f.participantes) {
        const a = game.actors.get(id);
        if (!a) continue;
        const n = await sumarPesar(a, 1, { motivo: "Pifia al reducir Pesar" });
        lineas.push(`${a.name}: ${n ? `+1 Pesar (ahora ${a.system.pesar.value})` : "evita el Pesar"}.`);
      }
      const actor = game.actors.get(f.actorId);
      await m.update({ content: tarjetaPesar({ actor, actividad: f.actividad, nombres: f.participantes.map(id => game.actors.get(id)?.name).filter(Boolean), resultado: f.resultado, cantidad: f.cantidad, lineas, pifiaResuelta: true }) });
    });
  });
  for (const h of ["updateActor", "updateItem", "createItem", "deleteItem"]) Hooks.on(h, foundry.utils.debounce(refrescarVentanas, 200));
}
