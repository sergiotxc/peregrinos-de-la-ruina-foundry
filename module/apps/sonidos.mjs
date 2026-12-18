/**
 * Panel de sonidos del Maestresala: ambientes en bucle (en una lista de reproducción del mundo,
 * sincronizada con todos los jugadores) y efectos sueltos que suenan para todos.
 * Los sonidos del sistema están sintetizados por código; el Maestresala puede añadir los suyos.
 */
import { SISTEMA } from "../config.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const RUTA = `systems/${SISTEMA}/assets/sonidos`;
const NOMBRE_LISTA = "Peregrinos de la Ruina · Ambientes";

export const AMBIENTES = [
  ["viento", "Viento helado", "fa-wind"], ["lluvia", "Lluvia", "fa-cloud-rain"], ["tormenta", "Tormenta", "fa-cloud-bolt"],
  ["hoguera", "Hoguera", "fa-fire"], ["cripta", "Cripta", "fa-dungeon"], ["coro", "Canto monástico", "fa-church"],
  ["campanas", "Campanas lejanas", "fa-bell"], ["bosque", "Bosque de noche", "fa-tree"], ["tension", "Tensión", "fa-heart-pulse"]
];
export const EFECTOS = [
  ["campanada", "Campanada", "fa-bell"], ["trueno", "Trueno", "fa-bolt"], ["latido", "Latido", "fa-heart"],
  ["acero", "Choque de acero", "fa-khanda"], ["punetazo", "Golpe", "fa-hand-fist"], ["cadenas", "Cadenas", "fa-link"],
  ["puerta", "Llaman a la puerta", "fa-door-closed"], ["grito", "Grito demoníaco", "fa-skull"], ["susurros", "Susurros", "fa-ghost"],
  ["llamarada", "Llamarada", "fa-fire-flame-curved"], ["flecha", "Flecha", "fa-location-arrow"], ["coro-angelical", "Coro angelical", "fa-dove"],
  ["critico", "Crítico", "fa-star"], ["pifia", "Pifia", "fa-face-dizzy"], ["desesperacion", "Desesperación", "fa-face-scream"]
];

function propios() { return game.settings.get(SISTEMA, "sonidosPropios") ?? []; }

/** La lista de reproducción de ambientes del mundo (se crea o completa si falta algo). */
export async function listaAmbientes({ crear = true } = {}) {
  let lista = game.playlists.find(p => p.getFlag(SISTEMA, "ambientes"));
  const deseados = [...AMBIENTES.map(([c, n]) => ({ clave: c, name: n, path: `${RUTA}/ambientes/${c}.ogg` })),
    ...propios().filter(s => s.tipo === "ambiente").map(s => ({ clave: s.id, name: s.nombre, path: s.ruta }))];
  if (!lista) {
    if (!crear || !game.user.isGM) return null;
    lista = await Playlist.implementation.create({
      name: NOMBRE_LISTA, mode: CONST.PLAYLIST_MODES.SIMULTANEOUS, fade: 1500, flags: { [SISTEMA]: { ambientes: true } },
      sounds: deseados.map(d => ({ name: d.name, path: d.path, repeat: true, volume: 0.5, fade: 1500, flags: { [SISTEMA]: { clave: d.clave } } }))
    });
    return lista;
  }
  if (game.user.isGM) {
    const faltan = deseados.filter(d => !lista.sounds.some(s => s.getFlag(SISTEMA, "clave") === d.clave));
    if (faltan.length) await lista.createEmbeddedDocuments("PlaylistSound", faltan.map(d => ({ name: d.name, path: d.path, repeat: true, volume: 0.5, fade: 1500, flags: { [SISTEMA]: { clave: d.clave } } })));
  }
  return lista;
}

/** Hace sonar un efecto para todos. */
export function sonarEfecto(ruta, volumen = null) {
  const v = volumen ?? game.settings.get(SISTEMA, "volumenEfectos");
  return foundry.audio.AudioHelper.play({ src: ruta, volume: v, autoplay: true, loop: false }, true);
}

export class PanelSonidos extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pdr-sonidos",
    classes: ["peregrinos", "pdr-ficha", "pdr-sonidos"],
    window: { title: "Panel de sonidos", icon: "fa-solid fa-music", resizable: true },
    position: { width: 620, height: "auto" },
    actions: {
      ambiente: PanelSonidos.#ambiente, efecto: PanelSonidos.#efecto, parar: PanelSonidos.#parar,
      anadir: PanelSonidos.#anadir, quitar: PanelSonidos.#quitar,
      guardarEscena: PanelSonidos.#guardarEscena, quitarEscena: PanelSonidos.#quitarEscena
    }
  };
  static PARTS = { cuerpo: { template: `systems/${SISTEMA}/templates/apps/sonidos.hbs` } };

  static abrir() {
    if (!game.user.isGM) return ui.notifications.warn("El panel de sonidos es solo para el Maestresala.");
    return (foundry.applications.instances.get("pdr-sonidos") ?? new PanelSonidos()).render(true);
  }

  async _prepareContext() {
    const lista = await listaAmbientes();
    const iconos = Object.fromEntries(AMBIENTES.map(([c, , i]) => [c, i]));
    const ambientes = (lista?.sounds.contents ?? []).sort((a, b) => a.sort - b.sort).map(s => {
      const clave = s.getFlag(SISTEMA, "clave");
      return { id: s.id, nombre: s.name, icono: iconos[clave] ?? "fa-music", sonando: s.playing, volumen: Math.round((s.volume ?? 0.5) * 100),
        propio: propios().some(p => p.id === clave), clave };
    });
    const efectos = [...EFECTOS.map(([c, n, i]) => ({ clave: c, nombre: n, icono: i, ruta: `${RUTA}/efectos/${c}.ogg` })),
      ...propios().filter(s => s.tipo === "efecto").map(s => ({ clave: s.id, nombre: s.nombre, icono: "fa-volume-high", ruta: s.ruta, propio: true }))];
    const escena = canvas?.scene ?? null;
    const guardado = escena?.getFlag(SISTEMA, "ambiente") ?? null;
    const nombres = (guardado ?? []).map(g => ambientes.find(a => a.clave === g.clave)?.nombre).filter(Boolean);
    return { ambientes, efectos, volumenEfectos: Math.round(game.settings.get(SISTEMA, "volumenEfectos") * 100), haySonando: ambientes.some(a => a.sonando),
      escena: escena ? { nombre: escena.name, guardado: !!guardado, texto: guardado ? (nombres.length ? nombres.join(", ") : "silencio") : "" } : null };
  }

  _onRender(ctx, opts) {
    super._onRender?.(ctx, opts);
    this.element.querySelectorAll('input[data-volumen-sonido]').forEach(r => r.addEventListener("change", async (ev) => {
      const lista = await listaAmbientes({ crear: false });
      await lista?.sounds.get(ev.currentTarget.dataset.volumenSonido)?.update({ volume: Number(ev.currentTarget.value) / 100 });
    }));
    this.element.querySelector('input[name="volumenEfectos"]')?.addEventListener("change", (ev) => game.settings.set(SISTEMA, "volumenEfectos", Number(ev.currentTarget.value) / 100));
  }

  static async #ambiente(ev, el) {
    const lista = await listaAmbientes();
    const s = lista?.sounds.get(el.dataset.id);
    if (!s) return;
    if (s.playing) await lista.stopSound(s); else await lista.playSound(s);
    this.render();
  }
  static #efecto(ev, el) { sonarEfecto(el.dataset.ruta); }
  static async #parar() {
    const lista = await listaAmbientes({ crear: false });
    if (lista) await lista.stopAll();
    this.render();
  }

  /** Guarda en la escena que se está viendo los ambientes que suenan y su volumen. */
  static async #guardarEscena() {
    const escena = canvas?.scene;
    const lista = await listaAmbientes();
    if (!escena || !lista) return;
    const datos = lista.sounds.filter(x => x.playing).map(x => ({ clave: x.getFlag(SISTEMA, "clave"), volumen: x.volume }));
    await escena.setFlag(SISTEMA, "ambiente", datos);
    ui.notifications.info(`Ambiente guardado para «${escena.name}»${datos.length ? "" : " (silencio)"}.`);
    this.render();
  }
  static async #quitarEscena() {
    const escena = canvas?.scene;
    if (!escena) return;
    await escena.unsetFlag(SISTEMA, "ambiente");
    this.render();
  }

  /** Añadir un sonido propio (ambiente en bucle o efecto). */
  static async #anadir() {
    const content = `<div class="pdr-dialogo">
      <div class="form-group"><label>Nombre</label><input type="text" name="nombre" placeholder="p. ej. Taberna llena"></div>
      <div class="form-group"><label>Tipo</label><select name="tipo"><option value="ambiente">Ambiente (en bucle)</option><option value="efecto">Efecto (una vez)</option></select></div>
      <div class="form-group"><label>Archivo</label><div class="form-fields"><input type="text" name="ruta" placeholder="ruta del archivo de audio"><button type="button" class="pdr-elegir-audio"><i class="fa-solid fa-file-audio"></i></button></div></div>
    </div>`;
    const datos = await foundry.applications.api.DialogV2.prompt({
      window: { title: "Añadir un sonido propio" }, content, rejectClose: false,
      render: (e, dlg) => {
        const el = dlg.element ?? dlg;
        el.querySelector(".pdr-elegir-audio")?.addEventListener("click", () => {
          const FP = foundry.applications.apps.FilePicker.implementation ?? FilePicker;
          new FP({ type: "audio", callback: (ruta) => { el.querySelector('input[name="ruta"]').value = ruta; } }).render(true);
        });
      },
      ok: { label: "Añadir", callback: (e, b) => ({ nombre: b.form.elements.nombre.value.trim(), tipo: b.form.elements.tipo.value, ruta: b.form.elements.ruta.value.trim() }) }
    });
    if (!datos?.nombre || !datos?.ruta) return;
    const lista = propios();
    lista.push({ id: foundry.utils.randomID(), ...datos });
    await game.settings.set(SISTEMA, "sonidosPropios", lista);
    if (datos.tipo === "ambiente") await listaAmbientes();
    this.render();
  }

  static async #quitar(ev, el) {
    const clave = el.dataset.clave;
    await game.settings.set(SISTEMA, "sonidosPropios", propios().filter(s => s.id !== clave));
    const lista = await listaAmbientes({ crear: false });
    const s = lista?.sounds.find(x => x.getFlag(SISTEMA, "clave") === clave);
    if (s) await s.delete();
    this.render();
  }
}

/** Pone el ambiente guardado en una escena: apaga lo que no toca y enciende lo suyo con su volumen. */
export async function aplicarAmbienteEscena(escena) {
  const guardado = escena?.getFlag(SISTEMA, "ambiente");
  if (!guardado) return false;
  const lista = await listaAmbientes();
  if (!lista) return false;
  const quiero = new Map(guardado.map(g => [g.clave, g.volumen]));
  for (const snd of lista.sounds) {
    const clave = snd.getFlag(SISTEMA, "clave");
    if (quiero.has(clave)) {
      const vol = quiero.get(clave);
      if (vol != null && vol !== snd.volume) await snd.update({ volume: vol });
      if (!snd.playing) await lista.playSound(snd);
    } else if (snd.playing) await lista.stopSound(snd);
  }
  return true;
}

/** Efecto que corresponde a un mensaje del chat (tiradas del sistema), o null. */
function efectoDeMensaje(m) {
  const f = m.flags?.[SISTEMA];
  if (!f) return null;
  if (f.tipo === "tirada") return f.resultado === "critico" ? "critico" : f.resultado === "pifia" ? "pifia" : null;
  if (f.tipo === "desesperacion") return "desesperacion";
  if (f.tipo === "heridas" && /^Golpe crítico/i.test(f.titulo ?? "")) return "acero";
  if (f.muere) return "campanada";
  return null;
}

/** Cada cliente que ve el mensaje toca el efecto en local, al acabar la animación de Dice So Nice si la hay. */
function registrarSonidosTiradas() {
  Hooks.on("createChatMessage", (m) => {
    if (!game.settings.get(SISTEMA, "sonidosTiradas")) return;
    const clave = efectoDeMensaje(m);
    if (!clave || !m.visible) return;
    const tocar = () => foundry.audio.AudioHelper.play({ src: `${RUTA}/efectos/${clave}.ogg`, volume: game.settings.get(SISTEMA, "volumenEfectos"), autoplay: true, loop: false }, false);
    if (!(game.dice3d && m.rolls?.length)) return tocar();
    let hecho = false;
    const fin = () => { if (hecho) return; hecho = true; Hooks.off("diceSoNiceRollComplete", gancho); tocar(); };
    const gancho = Hooks.on("diceSoNiceRollComplete", (id) => { if (id === m.id) fin(); });
    setTimeout(fin, 6000); // por si Dice So Nice no anima esta tirada
  });
}

export function registrarSonidos() {
  game.settings.register(SISTEMA, "sonidosPropios", { scope: "world", config: false, type: Array, default: [] });
  game.settings.register(SISTEMA, "volumenEfectos", { scope: "world", config: false, type: Number, default: 0.8 });
  game.settings.registerMenu(SISTEMA, "panelSonidos", {
    name: "Panel de sonidos", label: "Abrir el panel", hint: "Ambientes en bucle y efectos sonoros para toda la mesa; admite sonidos propios.",
    icon: "fa-solid fa-music", type: PanelSonidos, restricted: true
  });
  Hooks.on("renderPlaylistDirectory", (app, html) => {
    if (!game.user.isGM) return;
    const el = html instanceof HTMLElement ? html : html[0];
    if (!el || el.querySelector(".pdr-boton-sonidos")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pdr-boton-sonidos";
    b.innerHTML = `<i class="fa-solid fa-music"></i> Panel de sonidos`;
    b.addEventListener("click", () => game.peregrinos?.sonidos?.());
    (el.querySelector(".header-actions") ?? el.querySelector("header") ?? el).append(b);
  });
  const refrescar = foundry.utils.debounce(() => {
    const p = foundry.applications.instances.get("pdr-sonidos");
    if (p?.rendered) p.render();
  }, 150);
  for (const h of ["updatePlaylist", "updatePlaylistSound", "createPlaylistSound", "deletePlaylistSound", "canvasReady"]) Hooks.on(h, refrescar);
  Hooks.on("updateScene", (escena, cambios) => {
    if (escena.id === canvas?.scene?.id && foundry.utils.hasProperty(cambios, `flags.${SISTEMA}`)) refrescar();
    if (!game.user.isActiveGM || cambios.active !== true) return;
    aplicarAmbienteEscena(escena);
  });
  registrarSonidosTiradas();
}
