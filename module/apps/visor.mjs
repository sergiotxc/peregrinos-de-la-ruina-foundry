/**
 * Visor del Maestresala: resumen en directo de personajes, empleados y combate,
 * con acciones rápidas para dirigir la partida desde una sola ventana.
 */
import { SISTEMA, PDR, etiquetaClave } from "../config.mjs";
import { tirarClave, tiradaDesesperacion } from "../dice/tirada.mjs";
import { sumarPesar } from "../reglas/efectos.mjs";
import { aplicarSangrado, aplicarDano, aplicarCustodia, opcionesAplicar, tarjetaResumen } from "../dice/dano.mjs";
import { ViajeEncuentros } from "./viajes.mjs";
import { Generadores } from "./generadores.mjs";
import { DescansoGrupo } from "./descanso.mjs";
import { PanelSonidos } from "./sonidos.mjs";
import { fechaTexto, componentes, dialogoFecha } from "./calendario.mjs";

/** Pestañas de la Mesa del Maestresala. */
const PESTANAS = [["grupo", "Grupo", "fa-users"], ["combate", "Combate", "fa-shield-halved"], ["camino", "Camino", "fa-route"], ["crear", "Crear", "fa-dice"], ["descanso", "Descanso", "fa-campground"], ["sonidos", "Sonidos", "fa-music"]];
const OPCIONES_CREAR = [
  ["gente", "Gente armada", "Plantilla y arma", /gente armada/i], ["demonio", "Demonio", "De Vasallo a Rey", /demonio por nivel/i],
  ["huesped", "Huésped poseído", "Animal o Gharra", /hu[eé]sped/i], ["banda", "Banda", "Juramentados", /juramentados/i],
  ["empleado", "Empleado", "Lealtad 2d10+10", /^empleado/i], ["lugar", "Lugar", "Boca del Infierno", /lugares/i],
  ["botin", "Botín", "¿Qué llevaban?", /bot[ií]n/i], ["otros", "Otros", "Soberano, bestia, coro", /demonios y bestias/i]
];
/** Ventanas que la Mesa lleva dentro (mismo id que la ventana suelta, para que sus avisos de repintado sigan valiendo). */
const EMBEBIDAS = {
  viajes: { id: "pdr-viajes", crear: () => new ViajeEncuentros({ window: { frame: false, positioned: false } }), preparar: (app, mesa) => { app.actores = mesa._seleccionados(); } },
  generadores: { id: "pdr-generadores", crear: () => new Generadores({ window: { frame: false, positioned: false } }), preparar: (app, mesa) => { app.seccion = mesa.seccion; } },
  descanso: { id: "pdr-descanso-grupo", crear: (mesa) => new DescansoGrupo({ actores: mesa._seleccionados(), window: { frame: false, positioned: false } }), preparar: (app, mesa) => { const s = mesa._seleccionados(); if (s.length) app.candidatos = s; } },
  sonidos: { id: "pdr-sonidos", crear: () => new PanelSonidos({ window: { frame: false, positioned: false } }) }
};
/**
 * Aventuras registradas por los módulos: la Mesa les dedica la pestaña «Aventura».
 * def = { id, titulo, img?, contenido(): { escenas: [{id, nombre, nota?}], acciones: [{etiqueta, icono?, nota?, accion()}], notas?: [texto] } }
 */
export const AVENTURAS = new Map();
export function registrarAventura(def) {
  if (!def?.id || typeof def.contenido !== "function") return console.warn("Peregrinos | registrarAventura: falta id o contenido()");
  AVENTURAS.set(def.id, def);
  foundry.applications.instances.get("pdr-visor")?.render();
}
const pestanas = () => AVENTURAS.size ? [...PESTANAS, ["aventura", "Aventura", "fa-book-skull"]] : PESTANAS;

export const seccionGeneradores = (id) => OPCIONES_CREAR.find(o => o[0] === id)?.[3] ?? null;

/** Coloca el token de un actor junto al token seleccionado o en el centro de la vista. */
async function colocarEnEscena(actor) {
  const sc = canvas.scene; if (!sc || !actor) return;
  const ref = canvas.tokens.controlled[0]?.document, g = sc.grid.size;
  const x = ref ? ref.x + g : Math.round(canvas.stage.pivot.x - g / 2), y = ref ? ref.y : Math.round(canvas.stage.pivot.y - g / 2);
  await sc.createEmbeddedDocuments("Token", [(await actor.getTokenDocument({ x, y })).toObject()]);
}

const fechaMundo = () => fechaTexto();

/** Plazos que aún no han vencido, del más cercano al más lejano. */
function vencimientos() {
  const ahora = game.time.worldTime, l = [];
  for (const a of game.actors.filter(x => x.type === "personaje" || x.type === "empleado")) {
    for (const i of a.items.filter(x => x.type === "afliccion" && x.system.activa)) {
      const p = i.getFlag(SISTEMA, "plazo");
      if (!p?.fin || p.avisado || p.fin <= ahora) continue;
      const s = p.fin - ahora, dias = Math.ceil(s / 86400);
      const cuando = s < 3600 ? `en ${Math.ceil(s / 60)} min` : s < 86400 ? `en ${Math.ceil(s / 3600)} h` : `en ${dias} día${dias === 1 ? "" : "s"}`;
      const m = i.getFlag(SISTEMA, "plaga")?.mortalidad;
      l.push({ fin: p.fin, actor: a.name, nombre: `${i.name}${m ? ` (mortalidad ${m} %)` : ""}`, cuando, urgente: s <= 2 * 86400 });
    }
  }
  // Paga de los empleados: se abona al comienzo de cada mes.
  const emp = game.actors.filter(x => x.type === "empleado" && (x.hasPlayerOwner || x.system.contratante));
  if (emp.length) {
    const c = componentes(ahora);
    const fin = ahora + (30 - c.dia) * 86400 + (24 - c.hora) * 3600 - c.minuto * 60 - (ahora % 60);
    const s = fin - ahora, dias = Math.ceil(s / 86400);
    const cuando = s < 86400 ? `en ${Math.max(1, Math.ceil(s / 3600))} h` : `en ${dias} día${dias === 1 ? "" : "s"}`;
    l.push({ fin, actor: "Empleados", nombre: `Paga del mes: ${emp.map(e => `${e.name} (${e.system.paga || "sin anotar"})`).join(", ")}`, cuando, urgente: s <= 2 * 86400 });
  }
  return l.sort((a, b) => a.fin - b.fin).slice(0, 12);
}

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const CLAVES = () => [
  ...Object.entries(PDR.salvaciones), ...Object.entries(PDR.alterables), ...Object.entries(PDR.atributos)
].map(([k, l]) => ({ k, l }));

function porcentaje(v, m) { return m > 0 ? Math.max(0, Math.min(100, Math.round((v / m) * 100))) : 0; }

function datosPersonaje(a, seleccion) {
  const s = a.system;
  const saludMax = s.salud.maxTotal ?? s.salud.max;
  const efectos = a.effects.filter(e => !e.disabled && !e.getFlag(SISTEMA, "espejo")).map(e => ({
    id: e.id, nombre: e.name, img: e.img,
    resto: e.duration?.remaining ? `${e.duration.remaining} ${e.duration.rounds ? "asaltos" : "s"}` : (e.flags?.[SISTEMA]?.duracionTexto ?? "")
  }));
  const aflicciones = a.items.filter(i => i.type === "afliccion" && i.system.activa).map(i => ({ id: i.id, nombre: i.name, img: i.img }));
  return {
    id: a.id, nombre: a.name, img: a.img, clase: s.clase, nivel: s.nivel, px: s.px,
    salud: s.salud.value, saludMax, saludPct: porcentaje(s.salud.value, saludMax), saludBaja: s.salud.value <= Math.ceil(saludMax / 3),
    heridas: s.heridas.value, heridasMax: s.heridas.max, heridasLlenas: s.heridas.value >= s.heridas.max && s.heridas.max > 0,
    pesar: s.pesar.value, pesarMin: s.pesar.min, pesarAlto: s.pesar.value >= 10,
    pa: s.pa ?? 0, resolucion: s.resolucion.value, fe: s.fe.value,
    fatiga: s.fatiga, fatigaTexto: PDR.fatiga[s.fatiga]?.texto ?? "", sangrado: s.sangrado,
    efectos, aflicciones, hayChips: efectos.length + aflicciones.length > 0, seleccionado: seleccion.has(a.id),
    fatigaOpciones: Array.from({ length: 8 }, (_, n) => ({ n, sel: n === s.fatiga })),
    jugador: game.users.find(u => !u.isGM && u.character?.id === a.id)?.name ?? ""
  };
}

function datosEmpleado(a) {
  const s = a.system;
  return { id: a.id, nombre: a.name, img: a.img, oficio: s.oficio, combate: s.combate.value, instinto: s.instinto.value,
    lealtad: s.lealtad.value, resolucion: s.resolucion.value, fe: s.fe.value, heridas: s.heridas.value, heridasMax: s.heridas.max,
    contratante: s.contratante };
}

const RESULTADOS = { critico: "Crítico", exito: "Éxito", fallo: "Fallo", pifia: "Pifia" };

/** HTML de la tarjeta de petición con el estado de cada personaje. */
function htmlPeticion({ clave, actores, respuestas = {} }) {
  const nombre = etiquetaClave(clave);
  const esSalv = !!(PDR.salvaciones[clave] || PDR.alterables[clave]);
  const filas = actores.map(id => {
    const a = game.actors.get(id);
    const r = respuestas[id];
    const estado = r ? `<span class="pdr-peticion-res ${r}">${RESULTADOS[r] ?? r}</span>` : `<span class="pdr-peticion-res pendiente">pendiente</span>`;
    return `<li><strong>${foundry.utils.escapeHTML(a?.name ?? "¿?")}</strong> ${estado}</li>`;
  }).join("");
  const faltan = actores.filter(id => !respuestas[id]).length;
  return `<div class="pdr-tarjeta pdr-peticion"><header><div><h3>${esSalv ? "Salvación" : "Tirada"} de ${nombre}</h3><span class="pdr-sub">La pide el Maestresala${faltan ? ` · faltan ${faltan}` : " · han tirado todos"}</span></div></header>
    <ul class="pdr-peticion-lista">${filas}</ul>
    ${faltan ? `<button type="button" data-pdr-peticion="${clave}"><i class="fa-solid fa-dice-d20"></i> Tirar ${nombre}</button>` : ""}</div>`;
}

/** La petición más reciente del chat (o null). */
function ultimaPeticion() {
  const m = game.messages.contents.findLast(x => x.flags?.[SISTEMA]?.peticion);
  return m ? m.flags[SISTEMA].peticion : null;
}

/** Diálogo para pedir una cantidad o fórmula. */
async function pedirFormula(titulo, texto) {
  const r = await foundry.applications.api.DialogV2.prompt({
    window: { title: titulo }, rejectClose: false,
    content: `<div class="pdr-dialogo"><p>${texto}</p><div class="form-group"><label>Cantidad</label><input type="text" name="formula" value="1d5" autofocus></div></div>`,
    ok: { label: "Tirar", callback: (ev, b) => b.form.elements.formula.value.trim() }
  });
  return r || null;
}

/** Tira la fórmula y la muestra en el chat (una sola vez para todo el grupo). */
async function tirarFormula(formula, flavor) {
  if (!Roll.validate(formula)) { ui.notifications.warn(`«${formula}» no es una fórmula válida.`); return null; }
  const roll = await new Roll(formula).evaluate();
  await roll.toMessage({ speaker: { alias: "Maestresala" }, flavor });
  return roll;
}

export class VisorMaestresala extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pdr-visor",
    classes: ["peregrinos", "pdr-ficha", "pdr-visor"],
    window: { title: "Mesa del Maestresala", icon: "fa-solid fa-chess-rook", resizable: true },
    position: { width: 1040, height: 780 },
    actions: {
      ficha: VisorMaestresala.#ficha, seleccionar: VisorMaestresala.#seleccionar, todos: VisorMaestresala.#todos,
      tirarGrupo: VisorMaestresala.#tirarGrupo, pedirGrupo: VisorMaestresala.#pedirGrupo, pesarGrupo: VisorMaestresala.#pesarGrupo,
      desesperacionGrupo: VisorMaestresala.#desesperacionGrupo, descanso: VisorMaestresala.#descanso, sangrado: VisorMaestresala.#sangrado,
      quitarEfecto: VisorMaestresala.#quitarEfecto, mas: VisorMaestresala.#ajustar, menos: VisorMaestresala.#ajustar,
      verToken: VisorMaestresala.#verToken, alternarTodos: VisorMaestresala.#alternarTodos, sonidos: () => game.peregrinos?.sonidos?.(), tirarEmpleado: VisorMaestresala.#tirarEmpleado,
      danoGrupo: VisorMaestresala.#danoGrupo, generadores: () => game.peregrinos?.generadores?.(), viajes: VisorMaestresala.#viajes, curarGrupo: VisorMaestresala.#curarGrupo,
      pestana: VisorMaestresala.#pestana, reloj: VisorMaestresala.#reloj, fecha: () => dialogoFecha(), terminarCombate: () => game.combat?.endCombat(),
      crearOpcion: VisorMaestresala.#crearOpcion, aventuraEscena: VisorMaestresala.#aventuraEscena, aventuraAccion: VisorMaestresala.#aventuraAccion, importar: () => game.peregrinos?.importarCompendios?.(),
      plaga: VisorMaestresala.#plaga, atenderHeridas: VisorMaestresala.#atenderHeridas, retirada: VisorMaestresala.#retirada, restaurarRetirados: VisorMaestresala.#restaurarRetirados
    }
  };
  static PARTS = { cuerpo: { template: `systems/${SISTEMA}/templates/apps/visor.hbs`, scrollable: [".pdr-visor-scroll"] } };

  seleccion = new Set();
  verTodos = false;
  tab = "grupo";
  seccion = "demonio";
  colocar = false;

  static abrir(tab = null) {
    if (!game.user.isGM) return ui.notifications.warn("La Mesa es solo para el Maestresala.");
    const v = foundry.applications.instances.get("pdr-visor") ?? new VisorMaestresala();
    if (tab && pestanas().some(p => p[0] === tab)) v.tab = tab;
    return v.render(true);
  }

  static #pestana(ev, el) { this.tab = el.dataset.tab; this.render(); }
  static async #reloj(ev, el) { await game.time.advance(Number(el.dataset.segundos) || 0); this.render(); }
  static #crearOpcion(ev, el) { this.seccion = el.dataset.seccion; this.render(); }

  /** Monta dentro de la pestaña la ventana correspondiente (sin marco). */
  async _embeber(clave) {
    const cont = this.element.querySelector(`.pdr-embebido[data-app="${clave}"]`);
    const def = EMBEBIDAS[clave];
    if (!cont || !def) return;
    let app = foundry.applications.instances.get(def.id);
    if (app && !app._enMesa) { await app.close({ animate: false }); app = null; }
    if (!app) { app = def.crear(this); app._enMesa = true; }
    def.preparar?.(app, this);
    await app.render({ force: true });
    app.element.classList.add("pdr-embebida");
    cont.replaceChildren(app.element);
    if (clave === "generadores" && !app._capturaColocar) {
      app._capturaColocar = true;
      app.element.addEventListener("click", (ev) => {
        if (!ev.target.closest("[data-action]") || !this.colocar) return;
        const h = Hooks.on("createActor", (a, o, uid) => { if (uid === game.user.id && a.folder?.name === "Generados") colocarEnEscena(a); });
        setTimeout(() => Hooks.off("createActor", h), 20000);
      }, true);
    }
  }

  async _onClose(opts) {
    for (const def of Object.values(EMBEBIDAS)) { const app = foundry.applications.instances.get(def.id); if (app?._enMesa) await app.close({ animate: false }); }
    return super._onClose?.(opts);
  }

  personajes() {
    return game.actors.filter(a => a.type === "personaje" && (this.verTodos || a.hasPlayerOwner)).sort((a, b) => a.name.localeCompare(b.name));
  }

  async _prepareContext() {
    const pjs = this.personajes();
    if (!this._inicializado && pjs.length) { pjs.forEach(a => this.seleccion.add(a.id)); this._inicializado = true; }
    const empleados = game.actors.filter(a => a.type === "empleado" && (this.verTodos || a.hasPlayerOwner || a.system.contratante)).sort((a, b) => a.name.localeCompare(b.name));
    // Última petición de tirada: quién falta por tirar
    const ultima = ultimaPeticion();
    const pendientes = new Set(ultima ? ultima.actores.filter(id => !ultima.respuestas?.[id]) : []);
    const c = game.combat;
    const combate = c ? c.turns.map((t, i) => {
      const a = t.actor;
      const s = a?.system ?? {};
      const salud = s.salud ? `${s.salud.value}/${s.salud.maxTotal ?? s.salud.max}` : "";
      const heridas = s.heridas ? `${s.heridas.value}/${s.heridas.max}` : "";
      return { id: t.id, tokenId: t.tokenId, nombre: t.name, img: t.img ?? a?.img, ini: t.initiative ?? "—", activo: i === c.turn, derrotado: t.isDefeated,
        tipo: a?.type ?? "", salud, heridas, pa: s.pa?.value ?? s.pa ?? "", oculto: t.hidden };
    }) : [];
    return {
      personajes: pjs.map(a => ({ ...datosPersonaje(a, this.seleccion), pendiente: pendientes.has(a.id) })), empleados: empleados.map(datosEmpleado),
      peticion: ultima ? { nombre: etiquetaClave(ultima.clave), faltan: pendientes.size } : null,
      combate, asalto: c?.round ?? 0, hayCombate: !!c, claves: CLAVES(), verTodos: this.verTodos,
      nSeleccion: pjs.filter(a => this.seleccion.has(a.id)).length, invisibles: invisiblesEscena(pjs), retirados: retirados().length,
      tab: { [this.tab]: true },
      pestanas: pestanas().map(([id, nombre, icono]) => ({ id, nombre, icono, activa: this.tab === id, aviso: id === "combate" && c ? "activo" : id === "descanso" && game.settings.get(SISTEMA, "descansoActual") ? "en curso" : "" })),
      fecha: fechaMundo(), iconoHora: componentes().deDia ? "fa-sun" : "fa-moon", vencimientos: vencimientos(), colocar: this.colocar,
      aventuras: this.tab === "aventura" ? this._aventuras() : [],
      opcionesCrear: OPCIONES_CREAR.map(([id, nombre, desc]) => ({ id, nombre, desc, activa: this.seccion === id }))
    };
  }

  /** Contenido de las aventuras registradas, con las escenas que existen en el mundo. */
  _aventuras() {
    const activa = game.scenes.active?.id, vista = canvas.scene?.id;
    return [...AVENTURAS.values()].map(def => {
      let c = {};
      try { c = def.contenido() ?? {}; } catch (e) { console.error(e); }
      return { id: def.id, titulo: def.titulo, img: def.img, notas: c.notas ?? [],
        escenas: (c.escenas ?? []).map(e => { const sc = game.scenes.get(e.id); return { ...e, existe: !!sc, nombre: e.nombre ?? sc?.name, activa: e.id === activa, vista: e.id === vista }; }),
        acciones: (c.acciones ?? []).map((a, i) => ({ etiqueta: a.etiqueta, icono: a.icono ?? "fa-bolt", nota: a.nota ?? "", i })) };
    });
  }

  static async #aventuraEscena(ev, el) {
    const sc = game.scenes.get(el.dataset.escena);
    if (!sc) return ui.notifications.warn("Esa escena no está en el mundo. Importa la aventura desde su compendio.");
    if (el.dataset.modo === "activar") await sc.activate(); else await sc.view();
    this.render();
  }
  static async #aventuraAccion(ev, el) {
    const def = AVENTURAS.get(el.dataset.aventura);
    const a = def?.contenido?.()?.acciones?.[Number(el.dataset.i)];
    if (a?.accion) await a.accion();
    this.render();
  }

  _onRender(ctx, opts) {
    super._onRender?.(ctx, opts);
    const emb = { camino: "viajes", crear: "generadores", descanso: "descanso", sonidos: "sonidos" }[this.tab];
    if (emb) this._embeber(emb);
    this.element.querySelector('input[name="colocar"]')?.addEventListener("change", (ev) => { this.colocar = ev.currentTarget.checked; });
    // Edición directa de valores numéricos
    this.element.querySelectorAll("input[data-campo]").forEach(inp => inp.addEventListener("change", async (ev) => {
      const a = game.actors.get(ev.currentTarget.closest("[data-actor-id]").dataset.actorId);
      if (a) await a.update({ [ev.currentTarget.dataset.campo]: Number(ev.currentTarget.value) || 0 });
    }));
    this.element.querySelectorAll("select[data-campo]").forEach(sel => sel.addEventListener("change", async (ev) => {
      const a = game.actors.get(ev.currentTarget.closest("[data-actor-id]").dataset.actorId);
      if (a) await a.update({ [ev.currentTarget.dataset.campo]: Number(ev.currentTarget.value) || 0 });
    }));
  }

  _seleccionados() { return this.personajes().filter(a => this.seleccion.has(a.id)); }
  _clave() { return this.element.querySelector('select[name="clave-grupo"]')?.value || "miedo"; }

  static #ficha(ev, el) { game.actors.get(el.closest("[data-actor-id]").dataset.actorId)?.sheet.render(true); }
  static #seleccionar(ev, el) {
    const id = el.closest("[data-actor-id]").dataset.actorId;
    this.seleccion.has(id) ? this.seleccion.delete(id) : this.seleccion.add(id);
    this.render();
  }
  static #todos() {
    const pjs = this.personajes();
    if (pjs.every(a => this.seleccion.has(a.id))) this.seleccion.clear(); else pjs.forEach(a => this.seleccion.add(a.id));
    this.render();
  }
  static #alternarTodos() { this.verTodos = !this.verTodos; if (this.verTodos) this.personajes().forEach(a => this.seleccion.add(a.id)); this.render(); }

  /** El Maestresala tira por cada personaje seleccionado, sin diálogo (los efectos aplicables se usan solos). */
  static async #tirarGrupo() {
    const clave = this._clave();
    const sel = this._seleccionados();
    if (!sel.length) return ui.notifications.warn("No hay personajes seleccionados.");
    for (const a of sel) await tirarClave(a, clave, { conDialogo: false, etiqueta: `${etiquetaClave(clave)} (todo el grupo)` });
  }

  /** Publica en el chat una petición de tirada: cada jugador pulsa y tira con su personaje; la tarjeta sigue quién ha tirado. */
  static async #pedirGrupo() {
    const clave = this._clave();
    const sel = this._seleccionados();
    if (!sel.length) return ui.notifications.warn("No hay personajes seleccionados.");
    const peticion = { clave, actores: sel.map(a => a.id), respuestas: {} };
    await ChatMessage.implementation.create({
      speaker: { alias: "Maestresala" },
      content: htmlPeticion(peticion),
      flags: { [SISTEMA]: { peticion } }
    });
  }

  static async #atenderHeridas() {
    const sel = this._seleccionados();
    if (!sel.length) return ui.notifications.warn("Marca en el visor a quienes no han atendido sus heridas.");
    const { atenderHeridas } = await import("../reglas/heridas.mjs");
    return atenderHeridas(sel);
  }
  static #plaga() { return game.peregrinos?.plaga?.(this._seleccionados()); }

  /** ¿Se retiran? (p. 60): tirada de Instinto de las criaturas hostiles del combate; el Maestresala marca quién se va. */
  static async #retirada() {
    const c = game.combat;
    if (!c) return ui.notifications.warn("No hay ningún combate activo.");
    const filas = [];
    for (const t of c.combatants.filter(x => !x.isDefeated && x.actor?.type === "criatura" && x.token?.disposition === CONST.TOKEN_DISPOSITIONS.HOSTILE)) {
      const r = await tirarClave(t.actor, "instinto", { conDialogo: false, etiqueta: `Instinto: ¿se retira ${t.name}?` });
      if (r) filas.push(`<li>${t.name}: ${r.exito ? "supera" : "falla"} el Instinto <button type="button" data-pdr-retira="${t.token.uuid}"><i class="fa-solid fa-person-running"></i> Se retira</button></li>`);
    }
    if (!filas.length) return ui.notifications.info("No hay criaturas hostiles en pie en el combate.");
    return ChatMessage.implementation.create({ whisper: ChatMessage.getWhisperRecipients("GM"),
      content: `<div class="pdr-tarjeta"><h3>¿Se retiran?</h3><p>El Instinto sirve para saber cuándo se retiran; si se retiran con Salud perdida, vuelven recuperadas al siguiente encuentro (p. 60).</p><ul class="pdr-lista">${filas.join("")}</ul></div>` });
  }
  static async #restaurarRetirados() {
    const lista = retirados();
    for (const a of lista) {
      const s = a.system;
      await a.update({ "system.salud.value": s.salud.max, "system.heridas.value": 0, "system.pa.value": s.pa.max });
      await a.unsetFlag(SISTEMA, "retirada");
    }
    ui.notifications.info(lista.length ? `Recuperadas: ${lista.map(a => a.name).join(", ")}. Sus tokens siguen ocultos hasta que los muestres.` : "No hay criaturas retiradas.");
    this.render();
  }

  static #viajes() { return game.peregrinos?.viajes?.(this._seleccionados()); }

  /** Daño al grupo: una sola tirada (o un número) aplicada a cada seleccionado con el cálculo normal (PA, desgaste, Salud y Heridas). */
  static async #danoGrupo() {
    const sel = this._seleccionados();
    if (!sel.length) return ui.notifications.warn("No hay personajes seleccionados.");
    const formula = await pedirFormula("Daño al grupo", `Daño a ${sel.map(a => a.name).join(", ")}. Un número o una fórmula (por ejemplo, 1d5); se tira una sola vez para todos.`);
    if (!formula) return;
    const roll = await tirarFormula(formula, "Daño al grupo");
    if (!roll) return;
    const op = await opcionesAplicar(sel, { total: roll.total, titulo: "Daño al grupo", hiereDemonios: true });
    if (!op) return;
    const resumen = [];
    for (const a of sel) {
      const cu = await aplicarCustodia(a, roll.total, op);
      if (cu.linea) resumen.push(cu.linea);
      resumen.push(...await aplicarDano(a, { total: cu.total, herida: op.herida, escudoAbsorbe: op.escudoAbsorbe, sinArmadura: op.sinArmadura, hiereDemonios: op.hiereDemonios }));
    }
    return tarjetaResumen(`Daño al grupo (${roll.total})`, resumen);
  }

  /** Curar al grupo: suma Salud hasta el máximo; no cambia las Heridas. */
  static async #curarGrupo() {
    const sel = this._seleccionados();
    if (!sel.length) return ui.notifications.warn("No hay personajes seleccionados.");
    const formula = await pedirFormula("Curar al grupo", `Curación para ${sel.map(a => a.name).join(", ")}. Un número o una fórmula (por ejemplo, 1d5); se tira una sola vez para todos. Solo devuelve Salud, no quita Heridas.`);
    if (!formula) return;
    const roll = await tirarFormula(formula, "Curar al grupo");
    if (!roll) return;
    const lineas = [];
    for (const a of sel) {
      const s = a.system;
      const max = s.salud.maxTotal ?? s.salud.max;
      const nueva = Math.min(max, s.salud.value + roll.total);
      await a.update({ "system.salud.value": nueva });
      lineas.push(`${a.name}: +${nueva - s.salud.value} de Salud → ${nueva}/${max}.`);
    }
    return tarjetaResumen(`Curación al grupo (${roll.total})`, lineas);
  }

  static async #pesarGrupo() {
    const sel = this._seleccionados();
    if (!sel.length) return ui.notifications.warn("No hay personajes seleccionados.");
    const lineas = [];
    for (const a of sel) {
      const n = await sumarPesar(a, 1, { motivo: "Maestresala" });
      lineas.push(`${a.name}: ${n ? `+1 Pesar (ahora ${a.system.pesar.value})` : "evita el Pesar"}`);
    }
    ChatMessage.implementation.create({ speaker: { alias: "Maestresala" }, content: `<div class="pdr-tarjeta"><header><div><h3>Pesar</h3><span class="pdr-sub">Todo el grupo</span></div></header><ul class="pdr-notas">${lineas.map(l => `<li>${l}</li>`).join("")}</ul></div>` });
  }

  static async #desesperacionGrupo() {
    const sel = this._seleccionados();
    if (!sel.length) return ui.notifications.warn("No hay personajes seleccionados.");
    for (const a of sel) await tiradaDesesperacion(a);
  }

  /** En la fila de un personaje abre su descanso; en la barra, la ventana de descanso del grupo con los seleccionados. */
  static #descanso(ev, el) {
    const id = el.closest("[data-actor-id]")?.dataset.actorId;
    if (id) return game.peregrinos.descanso(game.actors.get(id));
    return game.peregrinos.descansoGrupo(this._seleccionados());
  }

  static async #sangrado(ev, el) {
    const a = game.actors.get(el.closest("[data-actor-id]").dataset.actorId);
    if (a) await aplicarSangrado(a);
  }

  static async #quitarEfecto(ev, el) {
    const a = game.actors.get(el.closest("[data-actor-id]").dataset.actorId);
    const tipo = el.dataset.tipo;
    if (!a) return;
    if (tipo === "efecto") await a.effects.get(el.dataset.id)?.delete();
    else await a.items.get(el.dataset.id)?.update({ "system.activa": false });
  }

  static async #ajustar(ev, el) {
    const a = game.actors.get(el.closest("[data-actor-id]").dataset.actorId);
    if (!a) return;
    const campo = el.dataset.campo;
    const delta = el.dataset.action === "mas" ? 1 : -1;
    const actual = foundry.utils.getProperty(a, campo) ?? 0;
    if (campo === "system.pesar.value" && delta > 0) return sumarPesar(a, 1, { motivo: "Maestresala" });
    const minimo = campo === "system.pesar.value" ? (a.system.pesar.min ?? 0) : 0;
    await a.update({ [campo]: Math.max(minimo, actual + delta) });
  }

  /** Tirada de un empleado (Combate, Instinto, Lealtad, Resolución o Fe) con el diálogo de tirada. */
  static async #tirarEmpleado(ev, el) {
    const a = game.actors.get(el.closest("[data-actor-id]").dataset.actorId);
    if (a) await tirarClave(a, el.dataset.clave);
  }

  static #verToken(ev, el) {
    const t = canvas.tokens?.get(el.dataset.tokenId);
    if (!t) return;
    t.control({ releaseOthers: true });
    canvas.animatePan({ x: t.center.x, y: t.center.y, duration: 300 });
  }
}

/** Botón en la pestaña de Actores, atajo de teclado y refresco automático. */
/** Criaturas de la escena que solo se ven con cierta Fe (p. ej. «Hace falta Fe 55+ para verlo») y quién puede verlas. */
function invisiblesEscena(pjs) {
  const lista = [];
  for (const t of canvas?.scene?.tokens ?? []) {
    const a = t.actor;
    if (a?.type !== "criatura") continue;
    const textos = [a.system.descripcion ?? "", ...a.items.filter(i => i.type === "poder").map(i => `${i.name} ${i.system.descripcion ?? ""}`)].join(" ");
    const m = textos.replace(/<[^>]+>/g, " ").match(/Fe\s*(\d+)\s*\+/i);
    if (!m) continue;
    const u = Number(m[1]);
    lista.push({ nombre: t.name, umbral: u, ven: pjs.filter(p => (p.system.fe?.value ?? 0) >= u).map(p => p.name).join(", ") || "nadie",
      noVen: pjs.filter(p => (p.system.fe?.value ?? 0) < u).map(p => p.name).join(", ") || "nadie" });
  }
  return lista;
}
function retirados() {
  const r = [];
  for (const sc of game.scenes) for (const t of sc.tokens) if (t.actor?.getFlag(SISTEMA, "retirada")) r.push(t.actor);
  for (const a of game.actors) if (a.getFlag(SISTEMA, "retirada")) r.push(a);
  return [...new Set(r)];
}

export function registrarVisor() {
  Hooks.on("renderChatMessageHTML", (m, html) => {
    html.querySelectorAll?.("[data-pdr-retira]").forEach(b => {
      if (!game.user.isGM) { b.remove(); return; }
      b.addEventListener("click", async () => {
        b.disabled = true;
        const tok = await fromUuid(b.dataset.pdrRetira);
        if (!tok?.actor) return;
        await tok.actor.setFlag(SISTEMA, "retirada", true);
        for (const c of game.combat?.combatants.filter(x => x.tokenId === tok.id) ?? []) await c.delete();
        await tok.update({ hidden: true });
        ui.notifications.info(`${tok.name} se retira: sale del combate y su token queda oculto.`);
      });
    });
  });
  game.keybindings.register(SISTEMA, "abrirVisor", {
    name: "Abrir la Mesa del Maestresala", editable: [{ key: "KeyV", modifiers: ["Shift"] }], restricted: true,
    onDown: () => { VisorMaestresala.abrir(); return true; }
  });
  Hooks.on("renderActorDirectory", (app, html) => {
    if (!game.user.isGM) return;
    const el = html instanceof HTMLElement ? html : html[0];
    if (!el || el.querySelector(".pdr-boton-visor")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pdr-boton-visor";
    b.innerHTML = `<i class="fa-solid fa-chess-rook"></i> Mesa del Maestresala`;
    b.addEventListener("click", () => VisorMaestresala.abrir());
    (el.querySelector(".header-actions") ?? el.querySelector("header") ?? el).append(b);
  });
  const refrescar = foundry.utils.debounce(() => {
    const v = foundry.applications.instances.get("pdr-visor");
    if (v?.rendered) v.render();
  }, 150);
  for (const h of ["updateActor", "createActor", "deleteActor", "createItem", "updateItem", "deleteItem", "createActiveEffect", "updateActiveEffect",
    "deleteActiveEffect", "updateCombat", "createCombat", "deleteCombat", "createCombatant", "updateCombatant", "deleteCombatant",
    "createChatMessage", "updateChatMessage", "deleteChatMessage"]) Hooks.on(h, refrescar);
  // Seguimiento de peticiones: el Maestresala anota en la tarjeta el resultado de cada tirada hecha desde ella
  Hooks.on("createChatMessage", async (m) => {
    if (!game.user.isActiveGM) return;
    const f = m.flags?.[SISTEMA];
    const idPeticion = f?.contexto?.peticion;
    if (f?.tipo !== "tirada" || !idPeticion) return;
    const tarjeta = game.messages.get(idPeticion);
    const pet = tarjeta?.flags?.[SISTEMA]?.peticion;
    const actorId = f.actorUuid ? foundry.utils.fromUuidSync(f.actorUuid)?.id : null;
    if (!pet || !actorId || !pet.actores.includes(actorId) || pet.respuestas?.[actorId]) return;
    const nueva = { ...pet, respuestas: { ...(pet.respuestas ?? {}), [actorId]: f.resultado } };
    await tarjeta.update({ content: htmlPeticion(nueva), [`flags.${SISTEMA}.peticion`]: nueva });
  });
  // Petición de tirada en el chat: cada jugador tira con su personaje (o con el token que controle)
  Hooks.on("renderChatMessageHTML", (msg, html) => {
    const b = html.querySelector?.("[data-pdr-peticion]");
    if (!b) return;
    b.addEventListener("click", async () => {
      const ids = msg.flags?.[SISTEMA]?.peticion?.actores ?? [];
      const candidatos = [game.user.character, ...canvas.tokens.controlled.map(t => t.actor)].filter(Boolean);
      const actor = candidatos.find(a => ids.includes(a.id) && a.isOwner) ?? candidatos.find(a => a.isOwner);
      if (!actor) return ui.notifications.warn("Asigna tu personaje o selecciona su token para tirar.");
      await tirarClave(actor, b.dataset.pdrPeticion, { etiqueta: `${etiquetaClave(b.dataset.pdrPeticion)} (pedida por el Maestresala)`, contexto: { peticion: msg.id } });
    });
  });
}
