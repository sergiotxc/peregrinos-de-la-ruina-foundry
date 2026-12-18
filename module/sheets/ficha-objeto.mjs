/** Ficha de objeto (todos los tipos). */
import { PDR } from "../config.mjs";
import { etiquetaAccion } from "../reglas/objetos.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

export class FichaObjeto extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["peregrinos", "pdr-ficha", "pdr-objeto"],
    position: { width: 560, height: 620 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      anadirModo: FichaObjeto.#anadirModo,
      quitarModo: FichaObjeto.#quitarModo,
      usar: FichaObjeto.#usar
    }
  };
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/item/objeto.hbs", scrollable: [".pdr-scroll"] } };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const item = this.document;
    context.item = item;
    context.system = item.system;
    context.fields = item.system.schema.fields;
    context.editable = this.isEditable;
    context.config = PDR;
    context.esTipo = { [item.type]: true };
    context.tipoTxt = game.i18n.localize(CONFIG.Item.typeLabels?.[item.type] ?? item.type);
    context.descripcionHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(item.system.descripcion ?? "", { relativeTo: item, secrets: item.isOwner });
    context.heridas = Object.entries(PDR.tiposHerida).map(([k, l]) => ({ k, l }));
    context.alcances = Object.entries(PDR.alcances).map(([k, l]) => ({ k, l }));
    context.niveles = Object.entries(PDR.nivelesHabilidad).map(([k, v]) => ({ k, l: `${v.label} (+${v.bono})` }));
    context.categorias = Object.entries(PDR.categoriasEquipo).map(([k, l]) => ({ k, l }));
    context.tiposPlegaria = Object.entries(PDR.tiposPlegaria).map(([k, l]) => ({ k, l }));
    context.tiposAfliccion = Object.entries(PDR.tiposAfliccion).map(([k, l]) => ({ k, l }));
    context.clavesDesventaja = [
      { k: "todas", l: "Todas las tiradas" },
      ...Object.entries(PDR.atributos).map(([k, l]) => ({ k, l })),
      ...Object.entries(PDR.salvaciones).map(([k, l]) => ({ k, l })),
      ...Object.entries(PDR.alterables).map(([k, l]) => ({ k, l }))
    ].map(o => ({ ...o, checked: item.system.desventajas?.includes(o.k) }));
    if (item.type === "arma") context.modos = item.system.modos.map((m, i) => ({ ...m, i }));
    context.esMecanica = item.type === "ataque" || item.type === "poder";
    context.opcionesTirada = [{ k: "", l: "Nada (solo la víctima)" }, { k: "combate", l: "Combate" }, { k: "instinto", l: "Instinto" }];
    context.opcionesDanoSalv = [{ k: "siempre", l: "No lo cambia" }, { k: "mitad", l: "Mitad si la supera" }, { k: "fallo", l: "Solo si falla" }];
    context.opcionesModoEfecto = [{ k: "desventaja", l: "(D)" }, { k: "ventaja", l: "(V)" }, { k: "bono", l: "Bono/penalizador" }];
    const claves = [...Object.entries(PDR.salvaciones), ...Object.entries(PDR.alterables), ...Object.entries(PDR.atributos)].map(([k, l]) => ({ k, l }));
    context.clavesPerdida = claves;
    context.clavesSalvacion = [...claves, { k: "desesperacion", l: "Tirada de desesperación" }];
    context.tieneAuto = Array.isArray(item.system.mods);
    if (context.tieneAuto) {
      const limpio = (arr) => arr.map(x => Object.fromEntries(Object.entries(x).filter(([k, v]) => v !== "" && v !== false && v !== 0 && !(Array.isArray(v) && !v.length) && !(k === "modo" && v === "bono") && !(k === "objetivo" && v === "propio") && !(k === "signo" && v === "+"))));
      context.modsJSON = item.system.mods.length ? JSON.stringify(limpio(item.system.mods.map(m => ({ ...m })))) : "";
      context.accionesJSON = item.system.acciones.length ? JSON.stringify(limpio(item.system.acciones.map(a => ({ ...a, mods: a.mods?.length ? limpio(a.mods.map(m => ({ ...m }))) : [] })))) : "";
      const txtMod = (m) => `${m.modo === "bono" ? (m.valor > 0 ? "+" : "") + m.valor : m.modo === "ventaja" ? "(V)" : m.modo === "desventaja" ? "(D)" : m.modo} ${m.habilidad || m.clave || ""}${m.danoDemonios ? " +" + m.danoDemonios + " contra demonios" : ""}${m.hiereDemonios ? " hiere demonios" : ""}${m.condicion ? " (" + m.condicion + ")" : ""}`;
      context.autoResumen = [...item.system.mods.map(m => "Pasivo: " + txtMod(m)), ...item.system.acciones.map(a => "Botón: " + etiquetaAccion(a))];
      context.autoAbierta = !context.autoResumen.length;
      const act = item.actor;
      context.opcionesVinculo = act && (item.type === "plegaria" || item.type === "equipo") ? act.items.filter(i => i.type === "arma" || i.type === "armadura").map(i => ({ id: i.id, name: i.name })) : [];
      context.elecciones = [...Object.entries(PDR.atributos), ...Object.entries(PDR.salvaciones), ...Object.entries(PDR.alterables)].map(([k, l]) => ({ k, l }))
        .concat((act?.items.filter(i => i.type === "habilidad") ?? []).map(i => ({ k: i.name, l: "Habilidad" })));
    }
    if (item.type === "clase") {
      context.bonosTxt = item.system.textoBonos.join(" · ");
      context.porQueLista = item.system.porQue.map((t, i) => ({ n: i + 1, t }));
    }
    return context;
  }

  /** Convierte los modos (objeto indexado) en array y recoge las casillas de desventaja. */
  _processFormData(event, form, formData) {
    const data = super._processFormData(event, form, formData);
    const modos = data.system?.modos;
    if (modos && !Array.isArray(modos)) data.system.modos = Object.keys(modos).sort((a, b) => a - b).map(k => modos[k]);
    // Automatización en JSON (modificadores y acciones)
    for (const [campo, ruta] of [["pdrMods", "mods"], ["pdrAcciones", "acciones"]]) {
      if (!(campo in (data ?? {}))) continue;
      const txt = String(data[campo] ?? "").trim();
      delete data[campo];
      try { data.system ??= {}; data.system[ruta] = txt ? JSON.parse(txt) : []; }
      catch (e) { ui.notifications.error(`JSON no válido en ${ruta}: ${e.message}`); }
    }
    if (this.document.type === "afliccion") {
      data.system ??= {};
      data.system.desventajas = [...form.querySelectorAll("input[data-desventaja]:checked")].map(i => i.dataset.desventaja);
    }
    return data;
  }

  static async #anadirModo() {
    const modos = foundry.utils.deepClone(this.document.system.modos);
    modos.push({ nombre: "Nuevo ataque", dano: "1d10", herida: "contundente", ignoraPA: 0, paExtra: 0, distancia: false, sangrado: 0 });
    return this.document.update({ "system.modos": modos });
  }
  static async #quitarModo(event, target) {
    const i = Number(target.dataset.indice);
    const modos = foundry.utils.deepClone(this.document.system.modos);
    modos.splice(i, 1);
    return this.document.update({ "system.modos": modos });
  }
  static async #usar() { return this.document.usar(); }
}
