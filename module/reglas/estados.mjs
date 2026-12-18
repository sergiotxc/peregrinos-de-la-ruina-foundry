/**
 * Estados en el token (propuesta 4): sangrado, fatiga y aflicciones activas que afectan a las tiradas o tienen duración
 * se reflejan como iconos sobre el token mediante efectos «espejo» (sin modificadores; el motor los ignora).
 * Los efectos temporales del sistema (plegarias, untos, paralizado…) ya salen solos porque tienen duración.
 * Foundry no dibuja números sobre los iconos: la duración va en el nombre del efecto (se ve en el HUD del token).
 * Ajuste de mundo «estadosToken» para desactivarlo.
 */
import { SISTEMA } from "../config.mjs";

const esGMActivo = () => game.user.isGM && (game.users.activeGM ? game.users.activeGM.isSelf : true);
const pendientes = new Map();

function deseados(actor) {
  const d = new Map(), s = actor.system;
  if (s.sangrado > 0) d.set("sangrado", { name: `Sangrado (${s.sangrado})`, img: "icons/svg/blood.svg" });
  if (s.fatiga > 0) d.set("fatiga", { name: `Fatiga ${s.fatiga}${s.fatiga >= 7 ? " (exhausto)" : ""}`, img: "icons/svg/downgrade.svg" });
  for (const i of actor.items.filter(x => x.type === "afliccion" && x.system.activa)) {
    const x = i.system;
    if (!(x.desventajas?.length || x.duracion || x.criticosAPifias || x.desesperacionConD || i.getFlag(SISTEMA, "infeccion") || i.getFlag(SISTEMA, "veneno"))) continue;
    d.set(`afl-${i.id}`, { name: `${i.name}${x.duracion ? ` (${x.duracion})` : ""}`, img: i.img || "icons/svg/hazard.svg" });
  }
  return d;
}

export async function sincronizarEstados(actor) {
  if (!actor || !["personaje", "empleado", "criatura"].includes(actor.type) || !game.settings.get(SISTEMA, "estadosToken")) return;
  const quiero = deseados(actor), tengo = actor.effects.filter(e => e.getFlag(SISTEMA, "espejo"));
  const borrar = tengo.filter(e => !quiero.has(e.getFlag(SISTEMA, "espejo"))).map(e => e.id);
  const actualizar = [], crear = [];
  for (const [k, v] of quiero) {
    const e = tengo.find(x => x.getFlag(SISTEMA, "espejo") === k);
    if (!e) crear.push({ name: v.name, img: v.img, statuses: [`pdr-${k}`], flags: { [SISTEMA]: { espejo: k } } });
    else if (e.name !== v.name || e.img !== v.img) actualizar.push({ _id: e.id, name: v.name, img: v.img });
  }
  if (borrar.length) await actor.deleteEmbeddedDocuments("ActiveEffect", borrar);
  if (actualizar.length) await actor.updateEmbeddedDocuments("ActiveEffect", actualizar);
  if (crear.length) await actor.createEmbeddedDocuments("ActiveEffect", crear);
}

/** Agrupa cambios seguidos del mismo actor en una sola sincronización. */
function programar(actor) {
  if (!actor || !esGMActivo()) return;
  clearTimeout(pendientes.get(actor.uuid));
  pendientes.set(actor.uuid, setTimeout(() => { pendientes.delete(actor.uuid); sincronizarEstados(actor); }, 250));
}

export function registrarEstados() {
  game.settings.register(SISTEMA, "estadosToken", { name: "Estados en el token", hint: "Muestra sobre el token el sangrado, la fatiga y las aflicciones activas que afectan a las tiradas o tienen duración.", scope: "world", config: false, type: Boolean, default: true,
    onChange: () => { if (esGMActivo()) for (const a of game.actors) sincronizarEstados(a); } });
  Hooks.on("updateActor", (a, cambios) => { if (cambios.system && ("sangrado" in cambios.system || "fatiga" in cambios.system)) programar(a); });
  for (const h of ["createItem", "updateItem", "deleteItem"]) Hooks.on(h, (i) => { if (i.type === "afliccion") programar(i.parent); });
  Hooks.once("ready", () => { if (esGMActivo()) for (const a of game.actors.filter(x => x.type !== "criatura")) programar(a); });
}
