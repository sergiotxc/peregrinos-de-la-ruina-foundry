/**
 * Nivel de automatización (fase 1 de simplificación): un solo ajuste visible que fija de golpe los demás.
 * Los ajustes concretos quedan en «Ajustes avanzados» (menú del sistema, solo Maestresala).
 */
import { SISTEMA } from "../config.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Ajustes de mundo que controla el nivel (y que aparecen en «Avanzado»). */
export const AVANZADOS = ["automatizarPesar", "desesperacionAutomatica", "efectosDesesperacion", "avisoSangrado", "sangradoAutomatico", "sonidosTiradas", "iniciativaGrupo", "estadosToken", "localizacionGolpe", "creacionAlChat", "barraAutomatica"];

export const NIVELES = {
  completa: { automatizarPesar: true, desesperacionAutomatica: true, efectosDesesperacion: true, avisoSangrado: true, sangradoAutomatico: true, sonidosTiradas: true, iniciativaGrupo: true, estadosToken: true },
  equilibrada: { automatizarPesar: true, desesperacionAutomatica: false, efectosDesesperacion: true, avisoSangrado: true, sangradoAutomatico: false, sonidosTiradas: true, iniciativaGrupo: true, estadosToken: true },
  minima: { automatizarPesar: false, desesperacionAutomatica: false, efectosDesesperacion: false, avisoSangrado: false, sangradoAutomatico: false, sonidosTiradas: false, iniciativaGrupo: false, estadosToken: false }
};

async function aplicarNivel(nivel) {
  if (!game.user.isGM || !NIVELES[nivel]) return;
  for (const [k, v] of Object.entries(NIVELES[nivel])) if (game.settings.get(SISTEMA, k) !== v) await game.settings.set(SISTEMA, k, v);
  ui.notifications.info(`Nivel de automatización: ${nivel}. Los ajustes concretos están en «Ajustes avanzados».`);
}

class AjustesAvanzados extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pdr-ajustes-avanzados", tag: "form", classes: ["peregrinos", "pdr-ficha", "pdr-generadores"],
    window: { title: "Peregrinos de la Ruina: ajustes avanzados", icon: "fa-solid fa-sliders" }, position: { width: 560, height: "auto" },
    form: { handler: AjustesAvanzados.#guardar, closeOnSubmit: true }
  };
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/apps/ajustes-avanzados.hbs" } };
  async _prepareContext() {
    return { ajustes: AVANZADOS.map(k => { const c = game.settings.settings.get(`${SISTEMA}.${k}`); return { clave: k, nombre: c?.name ?? k, pista: c?.hint ?? "", valor: game.settings.get(SISTEMA, k) }; }) };
  }
  static async #guardar(event, form, datos) {
    for (const k of AVANZADOS) { const v = !!datos.object[k]; if (game.settings.get(SISTEMA, k) !== v) await game.settings.set(SISTEMA, k, v); }
  }
}

export function registrarNivel() {
  game.settings.register(SISTEMA, "nivelAutomatizacion", {
    name: "Nivel de automatización", scope: "world", config: true, type: String, default: "completa",
    hint: "Completa: el sistema aplica solo Pesar, desesperación, sangrado, efectos e iniciativa. Equilibrada: avisa y propone con un botón (desesperación y sangrado). Mínima: solo tiradas y fichas. Cambiarlo fija los ajustes avanzados.",
    choices: { completa: "Completa", equilibrada: "Equilibrada", minima: "Mínima" },
    onChange: (v) => aplicarNivel(v)
  });
  game.settings.registerMenu(SISTEMA, "avanzado", {
    name: "Ajustes avanzados", label: "Abrir", hint: "Los diez ajustes concretos de automatización, para afinar después de elegir el nivel.",
    icon: "fa-solid fa-sliders", type: AjustesAvanzados, restricted: true
  });
  // Las fichas de personaje cambian sus botones al empezar o terminar un descanso
  Hooks.on("updateSetting", (s) => {
    if (s.key !== `${SISTEMA}.descansoActual`) return;
    for (const a of game.actors.filter(x => x.type === "personaje")) if (a.sheet?.rendered) a.sheet.render();
  });
}
