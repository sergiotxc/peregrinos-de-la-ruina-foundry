/** Fichas de actor (ApplicationV2). */
import { SISTEMA, PDR, etiquetaClave } from "../config.mjs";
import { tirarClave, tiradaDesesperacion, tiradaMuerte, tirarTablaHeridas } from "../dice/tirada.mjs";
import { aplicarSangrado } from "../dice/dano.mjs";
import { tieneMecanica, resumenAccion, nivelDe } from "../dice/accion.mjs";
import { AsistenteCreacion } from "../apps/creacion.mjs";
import { DialogoDescanso } from "../apps/descanso.mjs";
import { GastarPM } from "../apps/mejoras.mjs";
import { Exorcismo } from "../apps/exorcismo.mjs";
import { tratamiento } from "../reglas/heridas.mjs";
import { descansoActual } from "../apps/descanso.mjs";
import { accionesCriatura, ejecutarEspecial } from "../reglas/especiales.mjs";
import { invocarAngel } from "../reglas/objetos.mjs";
import { bonosFicha } from "../reglas/efectos.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;
const TE = () => foundry.applications.ux.TextEditor.implementation;

/** Base común a las tres fichas de actor. */
class FichaActorBase extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["peregrinos", "pdr-ficha", "pdr-actor"],
    position: { width: 760, height: 820 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      tirar: FichaActorBase.#tirar,
      usarItem: FichaActorBase.#usarItem,
      editarItem: FichaActorBase.#editarItem,
      borrarItem: FichaActorBase.#borrarItem,
      crearItem: FichaActorBase.#crearItem,
      equipar: FichaActorBase.#equipar,
      alternarAfliccion: FichaActorBase.#alternarAfliccion,
      mostrarItem: FichaActorBase.#mostrarItem,
      desesperacion: FichaActorBase.#desesperacion,
      tablaHeridas: FichaActorBase.#tablaHeridas,
      muerte: FichaActorBase.#muerte,
      sangrado: FichaActorBase.#sangrado,
      borrarEfecto: FichaActorBase.#borrarEfecto,
      alternarActivo: FichaActorBase.#alternarActivo,
      alternarUsado: FichaActorBase.#alternarUsado,
      invocar: FichaActorBase.#invocar
    }
  };

  /** Contexto común. */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.document;
    context.actor = actor;
    context.esMujer = !!actor.getFlag(SISTEMA, "mujer");
    context.system = actor.system;
    context.isGM = game.user.isGM;
    context.fields = actor.system.schema.fields;
    context.editable = this.isEditable;
    context.config = PDR;
    context.tabs = this._prepareTabs("primary");
    const porTipo = (t) => actor.items.filter(i => i.type === t).sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.name.localeCompare(b.name));
    context.items = {
      armas: porTipo("arma").map(i => ({ item: i, modos: i.system.modos.map((m, idx) => ({ ...m, idx, heridaTxt: PDR.tiposHerida[m.herida] ?? m.herida })) })),
      armaduras: porTipo("armadura"),
      equipo: porTipo("equipo"),
      habilidades: porTipo("habilidad").map(i => { const p = i.getFlag(SISTEMA, "progreso"); return { item: i, nivelTxt: PDR.nivelesHabilidad[i.system.nivel]?.label ?? i.system.nivel, bono: i.system.bono,
        progreso: p ? `${p.nueva ? "aprendiendo" : `subiendo a ${PDR.nivelesHabilidad[p.nivel]?.label.toLowerCase() ?? p.nivel}`}: ${i.system.segmentos}/${p.requeridos} segmentos` : "", enAprendizaje: !!p?.nueva }; }),
      plegarias: porTipo("plegaria"),
      tatuajes: porTipo("tatuaje"),
      reliquias: porTipo("reliquia"),
      aflicciones: porTipo("afliccion"),
      poderes: porTipo("poder").map(i => ({ item: i, tirable: tieneMecanica(i), tiradaTxt: i.system.tirada ? etiquetaClave(i.system.tirada) : "", resumen: resumenAccion(i, nivelDe(actor)).join(" ") })),
      ataques: porTipo("ataque").map(i => ({ item: i, tiradaTxt: i.system.tirada ? etiquetaClave(i.system.tirada) : "sin tirada", resumen: resumenAccion(i, nivelDe(actor)).join(" "),
        danoTxt: (i.system.dano || "").replace("@arma", "arma") })),
      clases: porTipo("clase")
    };
    // Efectos temporales activos (plegarias, inciensos, música, óleo…)
    context.efectos = actor.effects.filter(e => !e.disabled && !e.duration?.expired && !e.getFlag(SISTEMA, "espejo")).map(e => ({ id: e.id, name: e.name, img: e.img,
      duracion: (Number.isFinite(e.duration?.value) && e.duration.label) || e.flags?.[SISTEMA]?.duracionTexto || "",
      usos: e.flags?.[SISTEMA]?.usos ?? null, resumen: (e.flags?.[SISTEMA]?.mods ?? []).map(m => `${m.modo === "bono" ? (m.valor > 0 ? "+" : "") + m.valor : m.modo === "ventaja" ? "(V)" : m.modo === "desventaja" ? "(D)" : m.modo === "fallo" ? "fallo automático" : ""} ${m.habilidad || etiquetaClave(m.clave) || ""}${m.danoDemonios ? " +" + m.danoDemonios + " contra demonios" : ""}${m.condicion ? " (" + m.condicion + ")" : ""}`.trim()).join("; ") }));
    context.bonos = bonosFicha(actor);
    return context;
  }

  /** Edición en línea de campos de objetos incrustados. */
  _onRender(context, options) {
    super._onRender(context, options);
    this.element.querySelectorAll("input.pdr-item-input, select.pdr-item-input").forEach(el => {
      el.addEventListener("change", async ev => {
        ev.stopPropagation();
        const item = this.document.items.get(el.closest("[data-item-id]")?.dataset.itemId);
        if (!item) return;
        let v = el.type === "checkbox" ? el.checked : el.value;
        if (el.type === "number") v = Number(v) || 0;
        await item.update({ [el.dataset.campo]: v });
      });
    });
  }

  /** Clase: solo una por personaje. */
  async _onDropItem(event, item) {
    if (!this.document.isOwner) return null;
    if (item.type === "clase" && this.document.type === "personaje") {
      const previas = this.document.items.filter(i => i.type === "clase").map(i => i.id);
      if (previas.length) await this.document.deleteEmbeddedDocuments("Item", previas);
      await this.document.update({ "system.clase": item.name });
    }
    return super._onDropItem(event, item);
  }

  _getItem(target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    return this.document.items.get(id);
  }

  static async #tirar(event, target) {
    return tirarClave(this.document, target.dataset.clave);
  }
  static async #usarItem(event, target) {
    const item = this._getItem(target);
    return item?.usar({ modoIdx: Number(target.dataset.modo ?? 0) });
  }
  static async #mostrarItem(event, target) { return this._getItem(target)?.mostrar(); }
  static async #editarItem(event, target) { return this._getItem(target)?.sheet.render(true); }
  static async #borrarItem(event, target) {
    const item = this._getItem(target);
    if (!item) return;
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "Borrar" }, content: `<p>¿Borrar <strong>${item.name}</strong>?</p>`, rejectClose: false });
    if (ok) return item.delete();
  }
  static async #crearItem(event, target) {
    const tipo = target.dataset.tipo;
    const nombres = { arma: "Nueva arma", armadura: "Nueva armadura", equipo: "Nuevo objeto", habilidad: "Nueva habilidad", plegaria: "Nueva plegaria", tatuaje: "Nuevo tatuaje", reliquia: "Nueva reliquia", afliccion: "Nueva aflicción", poder: "Nuevo poder", ataque: "Nuevo ataque" };
    const datos = { name: nombres[tipo] ?? "Nuevo", type: tipo };
    if (target.dataset.categoria) datos.system = { categoria: target.dataset.categoria };
    const [item] = await this.document.createEmbeddedDocuments("Item", [datos]);
    return item?.sheet.render(true);
  }
  static async #equipar(event, target) {
    const item = this._getItem(target);
    return item?.update({ "system.equipada": !item.system.equipada });
  }
  static async #alternarAfliccion(event, target) {
    const item = this._getItem(target);
    return item?.update({ "system.activa": !item.system.activa });
  }
  static async #desesperacion() { return tiradaDesesperacion(this.document); }
  static async #borrarEfecto(event, target) { const e = this.document.effects.get(target.closest("[data-efecto-id]")?.dataset.efectoId); return e?.delete(); }
  static async #alternarActivo(event, target) { const i = this._getItem(target); return i?.update({ "system.activo": !i.system.activo }); }
  static async #alternarUsado(event, target) { const i = this._getItem(target); return i?.update({ "system.usadoHoy": !i.system.usadoHoy }); }
  static async #invocar() { return invocarAngel(this.document); }
  static async #muerte() { return tiradaMuerte(this.document); }
  static async #sangrado() { return aplicarSangrado(this.document); }
  static async #tablaHeridas(event, target) {
    const col = await foundry.applications.api.DialogV2.wait({
      window: { title: "Tabla de Heridas" },
      content: `<div class="form-group"><label>Columna</label><select name="h">${Object.entries(PDR.tiposHerida).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div>
        <div class="form-group"><label>Dado</label><select name="f"><option value="1d10">1d10 (recibir una Herida)</option><option value="1d5">1d5 (golpe crítico)</option></select></div>
        <div class="form-group"><label>Anotar en la ficha</label><input type="checkbox" name="anotar" checked></div>`,
      rejectClose: false,
      buttons: [{ action: "ok", label: "Tirar", default: true, callback: (ev, b) => ({ h: b.form.elements.h.value, f: b.form.elements.f.value, anotar: b.form.elements.anotar.checked }) }, { action: "no", label: "Cancelar" }]
    });
    if (!col || col === "no") return;
    return tirarTablaHeridas({ actor: this.document, herida: col.h, formula: col.f, crearAfliccion: col.anotar, aplicarSangrado: col.anotar });
  }
}

/* ------------------------------------------------------------------ */

export class FichaPersonaje extends FichaActorBase {
  static DEFAULT_OPTIONS = {
    classes: ["peregrinos", "pdr-ficha", "pdr-actor", "pdr-personaje"],
    actions: {
      crear: FichaPersonaje.#crear,
      descanso: FichaPersonaje.#descanso,
      gastarPM: FichaPersonaje.#gastarPM,
      tratamiento: FichaPersonaje.#tratamiento
    }
  };
  static PARTS = {
    cabecera: { template: "systems/peregrinos-ruina/templates/actor/personaje-cabecera.hbs" },
    pestanas: { template: "templates/generic/tab-navigation.hbs" },
    principal: { template: "systems/peregrinos-ruina/templates/actor/personaje-principal.hbs", scrollable: [""] },
    combate: { template: "systems/peregrinos-ruina/templates/actor/personaje-combate.hbs", scrollable: [""] },
    equipo: { template: "systems/peregrinos-ruina/templates/actor/personaje-equipo.hbs", scrollable: [""] },
    estado: { template: "systems/peregrinos-ruina/templates/actor/personaje-estado.hbs", scrollable: [""] },
    historia: { template: "systems/peregrinos-ruina/templates/actor/personaje-historia.hbs", scrollable: [""] }
  };
  static TABS = {
    primary: {
      tabs: [
        { id: "principal", label: "Principal", icon: "fa-solid fa-user" },
        { id: "combate", label: "Combate", icon: "fa-solid fa-khanda" },
        { id: "equipo", label: "Equipo", icon: "fa-solid fa-sack" },
        { id: "estado", label: "Estado", icon: "fa-solid fa-heart-crack" },
        { id: "historia", label: "Historia", icon: "fa-solid fa-scroll" }
      ],
      initial: "principal"
    }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const d = descansoActual();
    context.enDescanso = !!d && (d.actores ?? []).includes(this.document.id);
    context.puedeGastarPM = (this.document.system.pm ?? 0) > 0;
    const s = this.document.system;
    context.atributos = Object.entries(PDR.atributos).map(([k, l]) => ({ clave: k, label: l, value: s.atributos[k].value, name: `system.atributos.${k}.value`, bono: context.bonos[k] }));
    context.salvaciones = Object.entries(PDR.salvaciones).map(([k, l]) => ({ clave: k, label: l, value: s.salvaciones[k].value, name: `system.salvaciones.${k}.value`, bono: context.bonos[k] }));
    context.fatigaOpciones = [0, 1, 2, 3, 4, 5, 6, 7].map(n => ({ n, label: n === 0 ? "Sin fatiga" : `${n}.º${n === 7 ? " (exhausto)" : ""}`, selected: n === s.fatiga }));
    context.fatigaEfectos = Array.from({ length: s.fatiga }, (_, i) => PDR.fatiga[i + 1].texto);
    const sig = PDR.niveles.find(f => f.px > s.px);
    context.siguienteNivel = sig ? `${sig.px} PX para el nivel ${sig.nivel}` : "Nivel máximo";
    context.biografiaHTML = await TE().enrichHTML(s.biografia, { relativeTo: this.document, secrets: this.document.isOwner });
    context.notasHTML = await TE().enrichHTML(s.notas, { relativeTo: this.document, secrets: this.document.isOwner });
    context.equipoPorCategoria = Object.entries(PDR.categoriasEquipo).map(([k, l]) => ({ clave: k, label: l, items: context.items.equipo.filter(i => (i.system.categoria || "general") === k) })).filter(g => g.items.length);
    context.heridasActivas = context.items.aflicciones.filter(a => a.system.activa);
    return context;
  }

  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    if (context.tabs?.[partId]) context.tab = context.tabs[partId];
    return context;
  }

  static async #crear() { return new AsistenteCreacion({ actor: this.document }).render(true); }
  static async #descanso() { return new DialogoDescanso({ actor: this.document }).render(true); }
  static async #gastarPM() { return new GastarPM({ actor: this.document }).render(true); }
  static async #tratamiento() { return tratamiento(this.document); }
}

/* ------------------------------------------------------------------ */

export class FichaEmpleado extends FichaActorBase {
  static DEFAULT_OPTIONS = { classes: ["peregrinos", "pdr-ficha", "pdr-actor", "pdr-empleado"], position: { width: 640, height: 700 },
    actions: { lealtadLazos: FichaEmpleado.#lealtadLazos, lealtadBotin: FichaEmpleado.#lealtadBotin, convertirPJ: FichaEmpleado.#convertirPJ } };

  /** Hacerse cargo de un empleado (p. 56): personaje nuevo con su nombre, retrato, equipo y biografía, completado con el asistente. */
  static async #convertirPJ() {
    const e = this.document;
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "Convertir en personaje" },
      content: `<p>Se creará un personaje llamado <strong>${e.name}</strong> con su retrato, su equipo y su biografía, y se abrirá el asistente de creación para completarlo con las tablas. El empleado no se borra.</p>` });
    if (!ok) return;
    const items = e.items.filter(i => ["arma", "armadura", "equipo", "reliquia"].includes(i.type)).map(i => { const o = i.toObject(); delete o._id; return o; });
    const pj = await Actor.implementation.create({ name: e.name, type: "personaje", img: e.img, folder: e.folder?.id ?? null, ownership: foundry.utils.deepClone(e.ownership),
      prototypeToken: { name: e.name, actorLink: true, disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY, texture: { src: e.prototypeToken.texture.src } },
      system: { biografia: `${e.system.biografia ?? ""}${e.system.oficio ? `<p>Antes, empleado: ${e.system.oficio}${e.system.contratante ? ` (contratado por ${e.system.contratante})` : ""}.</p>` : ""}` }, items });
    pj.sheet.render(true);
    new AsistenteCreacion({ actor: pj }).render(true);
  }

  /** Lealtad +1 por establecer lazos o amistad en el descanso, tirando en la tabla de trasfondo (p. 56). */
  static async #lealtadLazos() {
    const a = this.document, v = a.system.lealtad.value;
    const pack = game.packs.get(`${SISTEMA}.tablas`);
    const e = pack ? (await pack.getIndex()).find(x => x.name === "Trasfondo e historias") : null;
    const t = e ? await pack.getDocument(e._id) : game.tables.getName("Trasfondo e historias");
    const r = t ? await t.roll() : null;
    const texto = r ? r.results.map(x => x.description || x.text || x.name).join(" ").replace(/<[^>]+>/g, "").trim() : "";
    await a.update({ "system.lealtad.value": v + 1 });
    ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor: a }), content: `<div class="pdr-tarjeta"><h3>Lazos con ${a.name}</h3><p>Lealtad ${v} → ${v + 1}.</p>${texto ? `<p class="pdr-pista">Trasfondo (${r.roll.total}): ${texto}</p>` : ""}</div>` });
  }

  /** Lealtad +1d5 por darle una parte mayor del botín o salvarle la vida (p. 56). */
  static async #lealtadBotin() {
    const a = this.document, v = a.system.lealtad.value;
    const roll = await new Roll("1d5").evaluate();
    await a.update({ "system.lealtad.value": v + roll.total });
    await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: a }), flavor: `Lealtad +1d5 (más botín o le salvan la vida): ${v} → ${v + roll.total}` });
  }
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/actor/empleado.hbs", scrollable: [".pdr-scroll"] } };
  static TABS = { primary: { tabs: [{ id: "principal", label: "Principal" }], initial: "principal" } };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.biografiaHTML = await TE().enrichHTML(this.document.system.biografia, { relativeTo: this.document, secrets: this.document.isOwner });
    return context;
  }
}

/* ------------------------------------------------------------------ */

export class FichaCriatura extends FichaActorBase {
  static DEFAULT_OPTIONS = {
    classes: ["peregrinos", "pdr-ficha", "pdr-actor", "pdr-criatura"], position: { width: 680, height: 760 },
    actions: { tirarCriatura: FichaCriatura.#tirarCriatura, restaurar: FichaCriatura.#restaurar, exorcismo: FichaCriatura.#exorcismo, ventanaExorcismo: FichaCriatura.#ventanaExorcismo, especial: FichaCriatura.#especial }
  };
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/actor/criatura.hbs", scrollable: [".pdr-scroll"] } };
  static TABS = { primary: { tabs: [{ id: "principal", label: "Principal" }], initial: "principal" } };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.descripcionHTML = await TE().enrichHTML(this.document.system.descripcion, { relativeTo: this.document, secrets: this.document.isOwner });
    // Niveles de poder de los demonios (p. 64): título y distancia máxima a una boca del Infierno en forma corpórea
    const NIV = [null, ["Vasallo", "1,5 km"], ["Soldado", "8 km"], ["Senescal", "16 km"], ["Mariscal", "24 km"], ["Duque", "40 km"], ["Príncipe", "56 km"], ["Rey", "80 km"]];
    const n = NIV[this.document.system.nivelDemonio || 0];
    context.nivelPoder = n ? { titulo: n[0], distancia: n[1] } : null;
    context.especiales = game.user.isGM ? accionesCriatura(this.document) : [];
    return context;
  }

  static async #tirarCriatura(event, target) {
    const clave = target.dataset.clave;
    return tirarClave(this.document, clave, { etiqueta: `Tirada de ${etiquetaClave(clave)}`, permitirHabilidad: false });
  }
  static async #restaurar() {
    const s = this.document.system;
    await this.document.update({ "system.salud.value": s.salud.max, "system.heridas.value": 0, "system.pa.value": s.pa.max, "system.ee.value": 0 });
    await this.document.toggleStatusEffect?.("dead", { active: false });
  }
  static async #especial(event, target) { await ejecutarEspecial(this.document, target.dataset.especial); this.render(); }
  static #ventanaExorcismo() { Exorcismo.abrir(this.document); }
  static async #exorcismo(event, target) {
    const d = Number(target.dataset.delta) || 0;
    const s = this.document.system;
    const v = Math.max(0, s.ee.value + d);
    await this.document.update({ "system.ee.value": v });
    if (d > 0 && s.ee.max && v >= s.ee.max) ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor: this.document }), content: `<div class="pdr-tarjeta"><h3>¡Exorcismo completado!</h3><p>${this.document.name} alcanza ${v}/${s.ee.max} éxitos de exorcismo y es expulsado de su huésped.</p></div>` });
  }
}
