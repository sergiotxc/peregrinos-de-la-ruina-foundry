/**
 * Gastar puntos de mejora (PM), con las normas del manual (p. 47):
 * - 1 PM: +1 a un atributo o salvación, hasta 5 puntos por nivel en cada uno; ni Resolución ni Fe;
 *   atributos hasta 90 y salvaciones hasta 80.
 * - 10 PM: un segmento de habilidad. Aprendiz: 2 segmentos. Oficial: prerrequisito y 2 segmentos.
 *   Maestro: prerrequisito y 4 segmentos. Se pueden tener varias habilidades en progreso.
 *   Arte (x) y Artesanía (x) suben de nivel (I → II → III) con los mismos segmentos.
 * - 5 PM: +2 a la Salud máxima (se puede comprar varias veces).
 */
import { SISTEMA, PDR } from "../config.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Prerrequisitos según el árbol de habilidades (basta con tener uno de la lista). Las ramas dudosas, decididas por lógica del árbol. */
export const PRERREQUISITOS = {
  "Matemáticas avanzadas": ["Matemáticas"],
  "Tasar": ["Matemáticas", "Regatear"],
  "Historia": ["Saber local"],
  "Orientación": ["Cartografía", "Pilotar"],
  "Supervivencia": ["Cazar y pescar", "Agricultura"],
  "Sabiduría antigua": ["Herbología", "Primeros auxilios"],
  "Botica": ["Herbología", "Primeros auxilios"],
  "Medicina": ["Herbología", "Primeros auxilios"],
  "Religión": ["Leer y escribir"],
  "Metalurgia": ["Herrería"],
  "Puntería": ["Tiro con arco"],
  "Entrenamiento militar": ["Tiro con arco", "Entrenamiento con armas"],
  "Lenguas": ["Leer y escribir", "Manejar animales"],
  "Diplomacia": ["Cortesía"],
  "Construcción": ["Manitas"],
  "Bandidaje": ["Soltura"],
  "Ingeniería": ["Matemáticas avanzadas", "Construcción"],
  "Gremio de mercaderes": ["Tasar"],
  "Historia del mundo": ["Historia"],
  "Astronomía": ["Orientación"],
  "Esoterismo místico": ["Sabiduría antigua", "Religión"],
  "Alquimia": ["Botica", "Metalurgia"],
  "Cirugía": ["Medicina"],
  "Teología": ["Religión"],
  "Tácticas de guerra": ["Entrenamiento militar"],
  "Lenguas antiguas": ["Lenguas"],
  "Liderazgo": ["Diplomacia"],
  "Derecho": ["Diplomacia"],
  "Mundo criminal": ["Bandidaje"]
};
const SEGMENTOS = { aprendiz: 2, oficial: 2, maestro: 4 };
const SIGUIENTE = { aprendiz: "oficial", oficial: "maestro" };
const esArte = (nombre) => /^(arte|artesan[ií]a)\b/i.test(nombre);
const norm = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** ¿Tiene el actor (aprendida, no en progreso) alguna habilidad que empiece por ese nombre? */
function tieneHabilidad(actor, nombre) {
  const n = norm(nombre);
  return actor.items.some(i => i.type === "habilidad" && !i.getFlag(SISTEMA, "progreso")?.nueva && norm(i.name).startsWith(n));
}
export function prerrequisitoCumplido(actor, nombre) {
  const lista = PRERREQUISITOS[nombre];
  return !lista || lista.some(p => tieneHabilidad(actor, p));
}

/** Compras del nivel actual (para el límite de 5 por atributo y nivel). */
function comprasNivel(actor) {
  const f = actor.getFlag(SISTEMA, "mejorasNivel");
  return f?.nivel === actor.system.nivel ? f : { nivel: actor.system.nivel, atributos: {} };
}

async function registrar(actor, texto) {
  await ChatMessage.implementation.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class="pdr-tarjeta pdr-nivel"><h3>Puntos de mejora</h3><p>${texto}</p><p class="pdr-pista">Quedan ${actor.system.pm} PM.</p></div>`
  });
}

export class GastarPM extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor({ actor, ...opciones } = {}) {
    super({ id: `pdr-pm-${actor.id}`, ...opciones });
    this.actor = actor;
  }
  static DEFAULT_OPTIONS = {
    classes: ["peregrinos", "pdr-ficha", "pdr-pm"],
    window: { title: "Gastar puntos de mejora", icon: "fa-solid fa-arrow-up-right-dots", resizable: true },
    position: { width: 600, height: "auto" },
    actions: { atributo: GastarPM.#atributo, salud: GastarPM.#salud, segmento: GastarPM.#segmento, aprender: GastarPM.#aprender }
  };
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/apps/mejoras.hbs", scrollable: [".pdr-pm-scroll"] } };

  get title() { return `Puntos de mejora: ${this.actor.name}`; }

  async _prepareContext() {
    const a = this.actor, s = a.system, pm = s.pm ?? 0;
    const compras = comprasNivel(a);
    const fila = (clave, nombre, valor, tope) => {
      const hechas = compras.atributos[clave] ?? 0;
      const motivo = pm < 1 ? "No quedan PM" : hechas >= 5 ? "Ya ha subido 5 en este nivel" : valor >= tope ? `Tope ${tope}` : "";
      return { clave, nombre, valor, hechas, motivo };
    };
    const atributos = Object.entries(PDR.atributos).map(([k, l]) => fila(k, l, s.atributos[k].value, 90));
    const salvaciones = Object.entries(PDR.salvaciones).map(([k, l]) => fila(k, l, s.salvaciones[k].value, 80));
    // Habilidades en progreso y Arte/Artesanía que pueden subir
    const enProgreso = a.items.filter(i => i.type === "habilidad" && i.getFlag(SISTEMA, "progreso")).map(i => {
      const p = i.getFlag(SISTEMA, "progreso");
      return { id: i.id, nombre: i.name, nivel: PDR.nivelesHabilidad[p.nivel]?.label ?? p.nivel, segmentos: i.system.segmentos, requeridos: p.requeridos,
        nueva: p.nueva, motivo: pm < 10 ? "Hacen falta 10 PM" : "" };
    });
    const artes = a.items.filter(i => i.type === "habilidad" && esArte(i.name) && SIGUIENTE[i.system.nivel] && !i.getFlag(SISTEMA, "progreso")).map(i => ({
      id: i.id, nombre: i.name, siguiente: PDR.nivelesHabilidad[SIGUIENTE[i.system.nivel]].label, requeridos: SEGMENTOS[SIGUIENTE[i.system.nivel]], motivo: pm < 10 ? "Hacen falta 10 PM" : "" }));
    // Habilidades nuevas que se pueden empezar a aprender
    const pack = game.packs.get(`${SISTEMA}.habilidades`);
    const indice = pack ? await pack.getIndex({ fields: ["system.nivel"] }) : [];
    const nuevas = [...indice].filter(e => !a.items.some(i => i.type === "habilidad" && norm(i.name) === norm(e.name)))
      .map(e => {
        const nivel = e.system?.nivel ?? "aprendiz";
        const ok = prerrequisitoCumplido(a, e.name);
        return { uuid: e.uuid, nombre: e.name, nivel, nivelTxt: PDR.nivelesHabilidad[nivel]?.label ?? nivel, requeridos: SEGMENTOS[nivel] ?? 2,
          prerreq: (PRERREQUISITOS[e.name] ?? []).join(" o "), ok };
      })
      .sort((x, y) => (["aprendiz", "oficial", "maestro"].indexOf(x.nivel) - ["aprendiz", "oficial", "maestro"].indexOf(y.nivel)) || x.nombre.localeCompare(y.nombre));
    return {
      actor: a, pm, nivel: s.nivel, atributos, salvaciones, enProgreso, artes,
      nuevasOk: nuevas.filter(n => n.ok), nuevasNo: nuevas.filter(n => !n.ok),
      salud: { max: s.salud.max, motivo: pm < 5 ? "Hacen falta 5 PM" : "" }, puedeAprender: pm >= 10
    };
  }

  async _gastar(coste) {
    const pm = this.actor.system.pm ?? 0;
    if (pm < coste) { ui.notifications.warn(`Hacen falta ${coste} PM y quedan ${pm}.`); return false; }
    await this.actor.update({ "system.pm": pm - coste });
    return true;
  }

  static async #atributo(ev, el) {
    const a = this.actor, clave = el.dataset.clave;
    const esSalv = !!PDR.salvaciones[clave];
    const ruta = esSalv ? `system.salvaciones.${clave}.value` : `system.atributos.${clave}.value`;
    const valor = foundry.utils.getProperty(a, ruta), tope = esSalv ? 80 : 90;
    const compras = comprasNivel(a);
    if ((compras.atributos[clave] ?? 0) >= 5) return ui.notifications.warn("Como máximo 5 puntos por nivel en cada atributo o salvación.");
    if (valor >= tope) return ui.notifications.warn(`No puede pasar de ${tope}.`);
    if (!(await this._gastar(1))) return;
    compras.atributos[clave] = (compras.atributos[clave] ?? 0) + 1;
    await a.update({ [ruta]: valor + 1, [`flags.${SISTEMA}.mejorasNivel`]: compras });
    await registrar(a, `1 PM: ${esSalv ? PDR.salvaciones[clave] : PDR.atributos[clave]} ${valor} → ${valor + 1}.`);
    this.render();
  }

  static async #salud() {
    const a = this.actor;
    if (!(await this._gastar(5))) return;
    const max = a.system.salud.max;
    await a.update({ "system.salud.max": max + 2 });
    await registrar(a, `5 PM: Salud máxima ${max} → ${max + 2}.`);
    this.render();
  }

  /** Un segmento más para una habilidad en progreso o para subir Arte/Artesanía. */
  static async #segmento(ev, el) {
    const item = this.actor.items.get(el.dataset.id);
    if (!item) return;
    let p = item.getFlag(SISTEMA, "progreso");
    let base = item.system.segmentos ?? 0;
    if (!p) { // Empieza a subir Arte o Artesanía al siguiente nivel: los segmentos cuentan desde 0
      const nivel = SIGUIENTE[item.system.nivel];
      if (!nivel || !esArte(item.name)) return;
      p = { nivel, requeridos: SEGMENTOS[nivel], nueva: false };
      base = 0;
    }
    if (!(await this._gastar(10))) return;
    const seg = base + 1;
    if (seg >= p.requeridos) {
      await item.update({ "system.segmentos": seg, "system.nivel": p.nivel, [`flags.${SISTEMA}.-=progreso`]: null });
      await registrar(this.actor, `10 PM: ${item.name} completa ${seg}/${p.requeridos} segmentos y ${p.nueva ? "se aprende" : "sube"} a nivel ${PDR.nivelesHabilidad[p.nivel].label.toLowerCase()} (+${PDR.nivelesHabilidad[p.nivel].bono}).`);
    } else {
      await item.update({ "system.segmentos": seg, [`flags.${SISTEMA}.progreso`]: p });
      await registrar(this.actor, `10 PM: ${item.name}, segmento ${seg}/${p.requeridos}${p.nueva ? " (aún no se puede usar)" : ""}.`);
    }
    this.render();
  }

  /** Empieza a aprender una habilidad nueva del compendio (primer segmento). */
  static async #aprender() {
    const uuid = this.element.querySelector('[name="nueva"]')?.value;
    if (!uuid) return;
    const doc = await fromUuid(uuid);
    if (!doc) return;
    const nivel = doc.system.nivel ?? "aprendiz";
    if (!prerrequisitoCumplido(this.actor, doc.name)) return ui.notifications.warn(`${doc.name} necesita antes: ${PRERREQUISITOS[doc.name].join(" o ")}.`);
    if (!(await this._gastar(10))) return;
    const requeridos = SEGMENTOS[nivel] ?? 2;
    const datos = doc.toObject();
    datos.system.segmentos = 1;
    foundry.utils.setProperty(datos, `flags.${SISTEMA}.progreso`, { nivel, requeridos, nueva: true });
    foundry.utils.setProperty(datos, "_stats.compendiumSource", uuid);
    const [item] = await this.actor.createEmbeddedDocuments("Item", [datos]);
    await registrar(this.actor, `10 PM: empieza a aprender ${item.name} (${PDR.nivelesHabilidad[nivel]?.label.toLowerCase() ?? nivel}), segmento 1/${requeridos}. No se puede usar hasta completarla.`);
    this.render();
  }
}

export function registrarMejoras() {
  const refrescar = foundry.utils.debounce(() => {
    for (const app of foundry.applications.instances.values()) if (app instanceof GastarPM) app.render();
  }, 150);
  for (const h of ["updateActor", "createItem", "updateItem", "deleteItem"]) Hooks.on(h, refrescar);
}
