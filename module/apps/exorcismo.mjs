/**
 * Exorcismo (p. 48). Elementos: libro de destierro (necesario), incienso purificador (desesperación con normalidad y (V) a
 * las tiradas de posesión), agua bendita ((V) a 1 prueba de Fuerza), conocer su verdadero nombre ((V) a las tiradas para
 * exorcizar) y vestiduras de exorcismo ((V) a las salvaciones de Miedo).
 * Los exorcistas atacan con salvaciones de Fe: cada éxito suma un EE; fallar no suma (decisión del usuario).
 * Mientras dura, cualquier desesperación de un implicado es el 20 (posesión) salvo con incienso purificador.
 * El demonio ataca según su entrada o, si no indica nada, con la tabla de tipo de ataque (1d5).
 */
import { SISTEMA } from "../config.mjs";
import { tirarClave } from "../dice/tirada.mjs";
import { tarjetaResumen } from "../dice/dano.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
export const ELEMENTOS = {
  libro: ["Libro de destierro", "Permite exorcizar al espíritu."],
  incienso: ["Incienso purificador", "Desesperación con normalidad y (V) a cualquier tirada de posesión."],
  agua: ["Agua bendita", "(V) a 1 prueba de Fuerza."],
  nombre: ["Conocer su verdadero nombre", "(V) a las tiradas para exorcizar al demonio."],
  vestiduras: ["Vestiduras de exorcismo", "(V) a las salvaciones de Miedo."]
};
const ROLES = { "": "No participa", exorcista: "Exorcista", extremidades: "Sujeta las extremidades", cabeza: "Sujeta la cabeza", presente: "Presente" };

export const exorcismoActivo = () => game.settings.get(SISTEMA, "exorcismoActivo");

export class Exorcismo extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor({ demonio, ...o } = {}) { super(o); this.demonio = demonio; this.roles = {}; this.elementos = {}; }
  static DEFAULT_OPTIONS = {
    id: "pdr-exorcismo", classes: ["peregrinos", "pdr-ficha", "pdr-generadores"],
    window: { title: "Exorcismo", icon: "fa-solid fa-cross", resizable: true }, position: { width: 520, height: "auto" },
    actions: { empezar: Exorcismo.#empezar, fe: Exorcismo.#fe, demonio: Exorcismo.#demonioAtaca, terminar: Exorcismo.#terminar }
  };
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/apps/exorcismo.hbs" } };

  static abrir(demonio) {
    if (!game.user.isGM) return ui.notifications.warn("El exorcismo lo dirige el Maestresala.");
    const v = foundry.applications.instances.get("pdr-exorcismo") ?? new Exorcismo({ demonio });
    v.demonio = demonio;
    return v.render(true);
  }

  _candidatos() { return game.actors.filter(a => (a.type === "personaje" && a.hasPlayerOwner) || a.type === "empleado"); }
  async _prepareContext() {
    const act = exorcismoActivo();
    const s = this.demonio.system;
    return {
      demonio: this.demonio.name, ee: s.ee?.value ?? 0, eeMax: s.ee?.max ?? 0, activo: act?.demonio === this.demonio.uuid,
      participantes: this._candidatos().map(a => ({ id: a.id, nombre: a.name, rol: this.roles[a.id] ?? "" })), roles: ROLES,
      elementos: Object.entries(ELEMENTOS).map(([k, [n, e]]) => ({ k, n, e, marcado: !!this.elementos[k] }))
    };
  }
  _leer() {
    this.element.querySelectorAll("select[data-rol]").forEach(s => { this.roles[s.dataset.rol] = s.value; });
    this.element.querySelectorAll("input[data-elemento]").forEach(i => { this.elementos[i.dataset.elemento] = i.checked; });
  }
  _con(rol) { return Object.entries(this.roles).filter(([, r]) => rol ? r === rol : !!r).map(([id]) => game.actors.get(id)).filter(Boolean); }

  static async #empezar() {
    this._leer();
    if (!this.elementos.libro) return ui.notifications.warn("Sin libro de destierro no se puede exorcizar al espíritu.");
    const implicados = this._con();
    if (!this._con("exorcista").length) return ui.notifications.warn("Indica al menos un exorcista.");
    await game.settings.set(SISTEMA, "exorcismoActivo", { demonio: this.demonio.uuid, participantes: implicados.map(a => a.uuid), incienso: !!this.elementos.incienso });
    await tarjetaResumen(`Comienza el exorcismo: ${this.demonio.name}`, [
      `Exorcistas: ${this._con("exorcista").map(a => a.name).join(", ")}. Implicados: ${implicados.map(a => a.name).join(", ")}.`,
      `Elementos: ${Object.keys(ELEMENTOS).filter(k => this.elementos[k]).map(k => ELEMENTOS[k][0].toLowerCase()).join(", ")}.`,
      `Éxitos necesarios: ${this.demonio.system.ee?.max ?? "?"}.`,
      this.elementos.incienso ? "Con incienso purificador, las tiradas de desesperación se hacen con normalidad." : "Sin incienso purificador, cualquier tirada de desesperación de un implicado es el 20: posesión."]);
    this.render();
  }

  static async #fe() {
    this._leer();
    const ex = this._con("exorcista");
    if (!ex.length) return ui.notifications.warn("Indica al menos un exorcista.");
    const d = this.demonio, lineas = [];
    for (const a of ex) {
      const r = await tirarClave(a, "fe", { conDialogo: false, modoInicial: this.elementos.nombre ? "ventaja" : "", etiqueta: `Exorcismo: salvación de Fe contra ${d.name}` });
      if (!r) continue;
      if (r.exito) {
        const v = (d.system.ee?.value ?? 0) + 1;
        await d.update({ "system.ee.value": v });
        lineas.push(`${a.name}: éxito, EE ${v}/${d.system.ee.max}.`);
        if (d.system.ee.max && v >= d.system.ee.max) { lineas.push(`<strong>¡Exorcismo completado!</strong> ${d.name} es expulsado de su huésped.`); break; }
      } else lineas.push(`${a.name}: falla, no suma éxito.`);
    }
    await tarjetaResumen(`Exorcismo: ataques de Fe`, lineas);
    this.render();
  }

  static async #demonioAtaca() {
    this._leer();
    const pack = game.packs.get(`${SISTEMA}.tablas`);
    const e = pack ? (await pack.getIndex()).find(x => x.name === "Exorcismo: tipo de ataque del demonio") : null;
    const t = e ? await pack.getDocument(e._id) : game.tables.getName("Exorcismo: tipo de ataque del demonio");
    if (!t) return ui.notifications.warn("No se encuentra la tabla de tipo de ataque del exorcismo.");
    const r = await t.roll();
    const texto = r.results.map(x => x.description || x.text || x.name).join(" ").replace(/<[^>]+>/g, "").trim();
    const lineas = [`Ataque del demonio (1d5 = ${r.roll.total}): <strong>${texto}</strong>. Si su entrada del bestiario indica otra estrategia, usa esa.`];
    const salv = /miedo/i.test(texto) ? "miedo" : /cordura/i.test(texto) ? "cordura" : /resoluci/i.test(texto) ? "resolucion" : null;
    if (salv) {
      for (const a of this._con()) {
        const v = salv === "miedo" && this.elementos.vestiduras;
        const x = await tirarClave(a, salv, { conDialogo: false, modoInicial: v ? "ventaja" : "", etiqueta: `Exorcismo: vil cacofonía contra ${salv === "resolucion" ? "Resolución" : salv[0].toUpperCase() + salv.slice(1)}` });
        if (x) lineas.push(`${a.name}: ${x.exito ? "resiste" : "falla (aplica el daño de la vil cacofonía de su entrada)"}${v ? " · (V) por las vestiduras" : ""}.`);
      }
    } else {
      const rol = /cabeza/i.test(texto) ? "cabeza" : "extremidades";
      const quien = this._con(rol);
      if (!quien.length) lineas.push(`Nadie sujeta ${rol === "cabeza" ? "la cabeza" : "las extremidades"}.`);
      for (const a of quien) {
        const agua = !!this.elementos.agua;
        const x = await tirarClave(a, "fuerza", { conDialogo: false, modoInicial: agua ? "ventaja" : "", etiqueta: `Exorcismo: tirada de Fuerza (${ROLES[rol].toLowerCase()})` });
        if (agua) { this.elementos.agua = false; lineas.push("Se gasta el agua bendita ((V) a 1 prueba de Fuerza)."); }
        if (x) lineas.push(`${a.name}: ${x.exito ? "lo mantiene sujeto" : "no lo sujeta: el demonio trata de liberarse y escapar del cuerpo"}.`);
      }
    }
    await tarjetaResumen(`Exorcismo: ataque de ${this.demonio.name}`, lineas);
    this.render();
  }

  static async #terminar() {
    await game.settings.set(SISTEMA, "exorcismoActivo", null);
    await tarjetaResumen("Termina el exorcismo", [`${this.demonio.name}: EE ${this.demonio.system.ee?.value ?? 0}/${this.demonio.system.ee?.max ?? 0}.`]);
    this.render();
  }
}

export function registrarExorcismo() {
  game.settings.register(SISTEMA, "exorcismoActivo", { scope: "world", config: false, type: Object, default: null });
}
