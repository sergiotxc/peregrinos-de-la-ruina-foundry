/**
 * Viaje y encuentros (pp. 43 y 59).
 * Viaje: kilómetros por día según paso y medio (el grupo va al paso del más lento). Paso rápido: salvación de Cuerpo de
 * todos; quien falla tira 1d5 en la tabla de complicaciones de su medio y recibe 1 nivel de fatiga. Paso intenso: 1d10 y 2 niveles.
 * Encuentros: probabilidad según dónde y si es de día o de noche (+ modificador del Maestresala: reliquias, estar marcado…),
 * tipo de adversario con 1d100 según el lugar y distancia según el terreno.
 */
import { SISTEMA } from "../config.mjs";
import { tirarClave } from "../dice/tirada.mjs";
import { tarjetaResumen } from "../dice/dano.mjs";
import { componentes } from "./calendario.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export const MEDIOS = { pie: "A pie", carro: "En carro", carreta: "En carreta", montando: "Montando" };
export const PASOS = { normal: "Normal", rapido: "Rápido", intenso: "Intenso" };
const KM = { normal: { pie: 13, carro: 12, carreta: 16, montando: 20 }, rapido: { pie: 18, carro: 16, carreta: 22, montando: 25 }, intenso: { pie: 23, carro: 20, carreta: 28, montando: 35 } };
const TABLA_MEDIO = { pie: "Viaje: complicaciones (a pie)", carro: "Viaje: complicaciones (en carro)", carreta: "Viaje: complicaciones (en carreta)", montando: "Viaje: complicaciones (montando)" };

/** ¿Dónde? → probabilidad de día y de noche, y qué tabla de lugar se usa (null = gente, sin tabla). */
export const DONDE = {
  ciudad: { nombre: "Ciudad", dia: 35, noche: 15, lugar: null, que: "Gente vendiendo, viviendo, necesitando o robando" },
  camino: { nombre: "Camino", dia: 25, noche: 20, lugar: "cavernas", que: "Viajeros + Cavernas" },
  aldea: { nombre: "Aldea", dia: 15, noche: 10, lugar: null, que: "Gente viviendo vidas sencillas" },
  campos: { nombre: "Campos", dia: 15, noche: 20, lugar: "cavernas", que: "Usa cavernas" },
  salvajes: { nombre: "Territorios salvajes", dia: 30, noche: 30, lugar: "mazmorras", que: "Usa mazmorras" }
};
export const LUGARES = { cavernas: "Cavernas", mazmorras: "Mazmorras", ruinas: "Ruinas", consagradas: "Ruinas consagradas", boca: "Boca del Infierno" };
const TABLA_LUGAR = { cavernas: "Encuentros: Cavernas", mazmorras: "Encuentros: Mazmorras", ruinas: "Encuentros: Ruinas", consagradas: "Encuentros: Ruinas consagradas", boca: "Encuentros: Boca del Infierno" };
export const TERRENOS = { lejos: ["Se ve a lo lejos", "fuera de alcance"], cubierto: ["Árboles, arbustos o edificios", "a tiro de arco"], sorpresa: ["Les sorprenden", "a tiro de piedra"] };

async function tabla(nombre) {
  const pack = game.packs.get(`${SISTEMA}.tablas`);
  const e = pack ? (await pack.getIndex()).find(x => x.name === nombre) : null;
  return e ? pack.getDocument(e._id) : game.tables.getName(nombre);
}
async function tirarTabla(nombre, formula = null) {
  const t = await tabla(nombre);
  if (!t) return { texto: `(no se encuentra la tabla «${nombre}»)`, total: 0 };
  const r = await t.roll(formula ? { roll: new Roll(formula) } : {});
  return { texto: r.results.map(x => x.description || x.text || x.name).join(" ").replace(/<[^>]+>/g, "").trim(), total: r.roll.total };
}

/** Un día (o varios) de viaje para los personajes indicados. */
export async function viajar(actores, { medio = "pie", paso = "normal", dias = 1, avanzarTiempo = false } = {}) {
  dias = Math.max(1, Number(dias) || 1);
  const km = KM[paso][medio];
  const lineas = [`${MEDIOS[medio]}, paso ${PASOS[paso].toLowerCase()}: ${km} km al día${dias > 1 ? ` × ${dias} días = ${km * dias} km` : ""}. El grupo va al paso del viajero más lento.`];
  if (paso !== "normal") {
    const formula = paso === "rapido" ? "1d5" : "1d10", fatiga = paso === "rapido" ? 1 : 2;
    for (let d = 1; d <= dias; d++) {
      if (dias > 1) lineas.push(`<strong>Día ${d}</strong>`);
      for (const a of actores) {
        const r = await tirarClave(a, "cuerpo", { conDialogo: false, etiqueta: `Salvación de Cuerpo: viaje a paso ${PASOS[paso].toLowerCase()}` });
        if (!r) continue;
        if (r.exito) { lineas.push(`${a.name}: supera la salvación de Cuerpo.`); continue; }
        const c = await tirarTabla(TABLA_MEDIO[medio], formula);
        const f0 = a.system.fatiga ?? 0, f1 = Math.min(7, f0 + fatiga);
        if (a.type === "personaje") await a.update({ "system.fatiga": f1 });
        lineas.push(`${a.name}: falla. Complicación (${formula} = ${c.total}): ${c.texto} Fatiga ${f0} → ${f1}.`);
      }
    }
  }
  if (avanzarTiempo && game.user.isGM) { await game.time.advance(dias * 86400); lineas.push(`El tiempo del mundo avanza ${dias} día${dias === 1 ? "" : "s"}.`); }
  return tarjetaResumen(`Viaje${dias > 1 ? ` (${dias} días)` : ""}`, lineas);
}

/** Comprueba si hay encuentro y, si lo hay, de qué tipo y a qué distancia. */
export async function encuentro({ donde = "camino", momento = "dia", lugar = "", terreno = "cubierto", modificador = 0, forzar = false } = {}) {
  const d = DONDE[donde];
  const prob = Math.max(0, Math.min(100, (momento === "noche" ? d.noche : d.dia) + (Number(modificador) || 0)));
  const lineas = [];
  if (!forzar) {
    const r = await new Roll("1d100").evaluate();
    const hay = r.total <= prob;
    lineas.push(`${d.nombre}, de ${momento === "noche" ? "noche" : "día"}: ${prob} %${Number(modificador) ? ` (con ${Number(modificador) > 0 ? "+" : ""}${Number(modificador)})` : ""}. 1d100 = ${r.total}: <strong>${hay ? "hay encuentro" : "no hay encuentro"}</strong>.`);
    if (!hay) return tarjetaResumen("Encuentro", lineas);
  }
  const l = lugar || d.lugar;
  if (l) {
    const t = await tirarTabla(TABLA_LUGAR[l]);
    lineas.push(`Adversario (${LUGARES[l]}, 1d100 = ${t.total}): <strong>${t.texto}</strong>.${donde === "camino" && !lugar ? " En el camino también puede ser un viajero." : ""}`);
  } else lineas.push(`Tipo: ${d.que}.`);
  lineas.push(`Distancia: ${TERRENOS[terreno][1]} (${TERRENOS[terreno][0].toLowerCase()}).`);
  return tarjetaResumen("Encuentro", lineas);
}

export class ViajeEncuentros extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor({ actores = [], ...o } = {}) { super(o); this.actores = actores; }
  static DEFAULT_OPTIONS = {
    id: "pdr-viajes", classes: ["peregrinos", "pdr-ficha", "pdr-generadores"],
    window: { title: "Viaje y encuentros", icon: "fa-solid fa-route", resizable: true },
    position: { width: 540, height: "auto" },
    actions: { viajar: ViajeEncuentros.#viajar, comprobar: ViajeEncuentros.#comprobar, tipo: ViajeEncuentros.#tipo }
  };
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/apps/viajes.hbs" } };

  static abrir(actores = []) {
    if (!game.user.isGM) return ui.notifications.warn("La ventana de viaje y encuentros es para el Maestresala.");
    const v = foundry.applications.instances.get("pdr-viajes") ?? new ViajeEncuentros({ actores });
    if (actores.length) v.actores = actores;
    return v.render(true);
  }

  async _prepareContext() {
    const lista = this.actores.length ? this.actores : game.actors.filter(a => a.type === "personaje" && a.hasPlayerOwner);
    return { deNoche: !componentes().deDia, viajeros: lista.map(a => a.name).join(", ") || "nadie", medios: MEDIOS, pasos: PASOS, donde: DONDE, lugares: LUGARES, terrenos: TERRENOS };
  }
  _v(n) { const el = this.element.querySelector(`[name="${n}"]`); return el?.type === "checkbox" ? el.checked : el?.value; }
  _viajeros() { return this.actores.length ? this.actores : game.actors.filter(a => a.type === "personaje" && a.hasPlayerOwner); }
  static async #viajar() { await viajar(this._viajeros(), { medio: this._v("medio"), paso: this._v("paso"), dias: this._v("dias"), avanzarTiempo: this._v("avanzar") }); }
  static async #comprobar() { await encuentro({ donde: this._v("donde"), momento: this._v("momento"), lugar: this._v("lugar"), terreno: this._v("terreno"), modificador: this._v("mod") }); }
  static async #tipo() { await encuentro({ donde: this._v("donde"), momento: this._v("momento"), lugar: this._v("lugar") || DONDE[this._v("donde")].lugar || "cavernas", terreno: this._v("terreno"), forzar: true }); }
}
