/**
 * Importador de compendios: trae al mundo todos los compendios del sistema de una vez,
 * con su estructura de carpetas y sin duplicar lo que ya se importó.
 */
import { SISTEMA } from "../config.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const RAIZ = "Peregrinos de la Ruina";
const ICONOS = { Actor: "fa-user", Item: "fa-suitcase", JournalEntry: "fa-book-open", RollTable: "fa-table-list", Macro: "fa-code", Scene: "fa-map", Playlist: "fa-music" };
const TIPOS = { Actor: "Actores", Item: "Objetos", JournalEntry: "Diarios", RollTable: "Tablas", Macro: "Macros", Scene: "Escenas", Playlist: "Listas de sonido" };

/** Documentos del mundo que vienen de un compendio dado (por su origen). */
function importadosDe(pack) {
  const col = game.collections.get(pack.documentName);
  const prefijo = `Compendium.${pack.collection}.`;
  const mapa = new Map();
  for (const d of col ?? []) {
    const origen = d._stats?.compendiumSource ?? d.getFlag?.("core", "sourceId") ?? "";
    if (origen.startsWith(prefijo)) mapa.set(origen.split(".").pop(), d);
  }
  return mapa;
}

export class ImportadorCompendios extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pdr-importador",
    classes: ["peregrinos", "pdr-ficha", "pdr-importador"],
    window: { title: "Importar compendios de Peregrinos de la Ruina", icon: "fa-solid fa-file-import", resizable: true },
    position: { width: 560, height: "auto" },
    actions: { importar: ImportadorCompendios.#importar, todos: ImportadorCompendios.#todos, ninguno: ImportadorCompendios.#ninguno }
  };
  static PARTS = { cuerpo: { template: `systems/${SISTEMA}/templates/apps/importador.hbs` } };

  /** Compendios del sistema (y de los módulos de aventura que dependan de él, salvo aventuras). */
  static packs() {
    return game.packs.filter(p => p.metadata.packageName === SISTEMA || (p.metadata.system === SISTEMA && p.documentName !== "Adventure" && p.metadata.packageType === "module"))
      .filter(p => p.documentName !== "Adventure");
  }

  async _prepareContext() {
    const filas = [];
    for (const p of ImportadorCompendios.packs()) {
      const total = p.index.size;
      const hechos = importadosDe(p).size;
      filas.push({ id: p.collection, nombre: p.metadata.label, tipo: TIPOS[p.documentName] ?? p.documentName, icono: ICONOS[p.documentName] ?? "fa-box",
        total, hechos, completo: hechos >= total && total > 0, marcado: hechos < total });
    }
    return { filas, hayPendientes: filas.some(f => !f.completo) };
  }

  static #todos() { this.element.querySelectorAll('input[name="pack"]').forEach(i => { i.checked = true; }); }
  static #ninguno() { this.element.querySelectorAll('input[name="pack"]').forEach(i => { i.checked = false; }); }

  static async #importar() {
    const ids = [...this.element.querySelectorAll('input[name="pack"]:checked')].map(i => i.value);
    const reemplazar = this.element.querySelector('input[name="reemplazar"]')?.checked;
    if (!ids.length) return ui.notifications.warn("No has marcado ningún compendio.");
    const boton = this.element.querySelector('[data-action="importar"]');
    if (boton) boton.disabled = true;
    const resumen = await importarCompendios(ids, { reemplazar });
    await this.render();
    ChatMessage.implementation.create({
      whisper: ChatMessage.getWhisperRecipients("GM").map(u => u.id),
      content: `<div class="pdr-tarjeta"><header><div><h3>Compendios importados</h3><span class="pdr-sub">${RAIZ}</span></div></header><ul class="pdr-notas">${resumen.map(l => `<li>${l}</li>`).join("")}</ul></div>`
    });
  }
}

/** Busca o crea una carpeta del mundo. */
async function carpeta(nombre, tipo, padre = null, extra = {}) {
  const existente = game.folders.find(f => f.type === tipo && f.name === nombre && (f.folder?.id ?? null) === (padre?.id ?? padre ?? null));
  if (existente) return existente;
  return Folder.implementation.create({ name: nombre, type: tipo, folder: padre?.id ?? padre ?? null, sorting: "a", color: "#7d1f19", ...extra });
}

/**
 * Importa los compendios indicados (por su colección) al mundo.
 * @returns {Promise<string[]>} líneas de resumen
 */
export async function importarCompendios(ids, { reemplazar = false } = {}) {
  if (!game.user.isGM) { ui.notifications.warn("Solo el Maestresala puede importar compendios."); return []; }
  const resumen = [];
  const packs = ids.map(id => game.packs.get(id)).filter(Boolean);
  const aviso = ui.notifications.info(`Importando ${packs.length} compendios…`, { progress: true, permanent: true });
  let n = 0;
  for (const pack of packs) {
    try {
      const tipo = pack.documentName;
      const col = game.collections.get(tipo);
      const cls = getDocumentClass(tipo);
      const raiz = await carpeta(RAIZ, tipo);
      const base = await carpeta(pack.metadata.label, tipo, raiz);
      // Carpetas internas del compendio, de arriba abajo
      const mapa = new Map();
      const pendientes = [...pack.folders];
      let vueltas = 0;
      while (pendientes.length && vueltas++ < 20) {
        for (const f of [...pendientes]) {
          const padreId = f.folder?.id ?? f.folder ?? null;
          if (padreId && !mapa.has(padreId)) continue;
          const padre = padreId ? mapa.get(padreId) : base;
          mapa.set(f.id, await carpeta(f.name, tipo, padre, { sort: f.sort ?? 0 }));
          pendientes.splice(pendientes.indexOf(f), 1);
        }
      }
      const ya = importadosDe(pack);
      const docs = await pack.getDocuments();
      const crear = [], reemplazos = [], borrar = [];
      for (const d of docs) {
        const previo = ya.get(d.id);
        if (previo && !reemplazar) continue;
        // V14 (14.371) no deja crear con keepId un documento cuyo id ya existe: el que ya se importó con el mismo id se
        // reemplaza con createOrReplaceDocuments; solo se conserva el id si está libre.
        const mismoId = previo?.id === d.id;
        const datos = col.fromCompendium(d, { keepId: mismoId || !game.collections.get(tipo).has(d.id) });
        datos.folder = mapa.get(d.folder?.id ?? d.folder)?.id ?? base.id;
        if (mismoId) reemplazos.push(datos);
        else { if (previo) borrar.push(previo.id); crear.push(datos); }
      }
      if (borrar.length) await cls.deleteDocuments(borrar);
      for (let i = 0; i < reemplazos.length; i += 100) await cls.createOrReplaceDocuments(reemplazos.slice(i, i + 100), { keepId: true });
      for (let i = 0; i < crear.length; i += 100) await cls.createDocuments(crear.slice(i, i + 100), { keepId: true });
      const importados = crear.length + reemplazos.length, saltados = docs.length - importados;
      resumen.push(`<strong>${pack.metadata.label}</strong>: ${importados} importados${reemplazos.length + borrar.length ? ` (${reemplazos.length + borrar.length} reemplazados)` : ""}${saltados ? `, ${saltados} ya estaban` : ""}.`);
    } catch (e) {
      console.error(`Peregrinos | Error al importar ${pack.collection}`, e);
      resumen.push(`<strong>${pack.metadata.label}</strong>: error (${e.message}).`);
    }
    n++;
    aviso?.update?.({ pct: n / packs.length, message: `Importando compendios… ${n}/${packs.length}` });
  }
  aviso?.update?.({ pct: 1 });
  setTimeout(() => aviso?.remove?.(), 1500);
  ui.notifications.info("Compendios importados.");
  return resumen;
}

/** Botón en la pestaña de Compendios y aviso la primera vez. */
export function registrarImportador() {
  game.settings.registerMenu(SISTEMA, "importadorMenu", {
    name: "Importar compendios", label: "Abrir el importador", hint: "Importa al mundo todos los compendios del sistema de una vez, con sus carpetas y sin duplicados.",
    icon: "fa-solid fa-file-import", type: ImportadorCompendios, restricted: true
  });
  game.settings.register(SISTEMA, "importadorOfrecido", { scope: "world", config: false, type: Boolean, default: false });
  Hooks.on("renderCompendiumDirectory", (app, html) => {
    if (!game.user.isGM) return;
    const el = html instanceof HTMLElement ? html : html[0];
    if (!el || el.querySelector(".pdr-boton-importar")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pdr-boton-importar";
    b.innerHTML = `<i class="fa-solid fa-file-import"></i> Importar compendios de Peregrinos`;
    b.addEventListener("click", () => new ImportadorCompendios().render(true));
    const cab = el.querySelector(".header-actions") ?? el.querySelector("header") ?? el;
    cab.append(b);
  });
  Hooks.once("ready", () => {
    if (!game.user.isGM || game.settings.get(SISTEMA, "importadorOfrecido")) return;
    game.settings.set(SISTEMA, "importadorOfrecido", true);
    const algoImportado = ImportadorCompendios.packs().some(p => importadosDe(p).size);
    if (!algoImportado) new ImportadorCompendios().render(true);
  });
}
