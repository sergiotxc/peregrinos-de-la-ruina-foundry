/**
 * Barra de macros automática (fase 2 de simplificación): al entrar por primera vez, cada usuario recibe en la
 * primera página de su barra las macros de su papel. Solo rellena huecos vacíos y no vuelve a hacerlo si el usuario
 * las quita (bandera de usuario). Las macros las crea el Maestresala una vez, en la carpeta «Peregrinos de la Ruina · barra».
 */
import { SISTEMA } from "../config.mjs";

const ARMA = `const a = canvas.tokens.controlled[0]?.actor ?? game.user.character;
const w = a?.items.find(i => i.type === "arma" && i.system.equipada) ?? a?.items.find(i => i.type === "arma");
if (w) game.peregrinos.usarItem(w.uuid); else ui.notifications.warn("No hay arma.");`;
const FICHA = `(canvas.tokens.controlled[0]?.actor ?? game.user.character)?.sheet.render(true);`;

export const JUGADOR = [
  ["j-fuerza", "Fuerza", `game.peregrinos.tirar("fuerza");`, "icons/svg/d20-black.svg"],
  ["j-agilidad", "Agilidad", `game.peregrinos.tirar("agilidad");`, "icons/svg/d20-black.svg"],
  ["j-combate", "Combate", `game.peregrinos.tirar("combate");`, "icons/svg/sword.svg"],
  ["j-cuerpo", "Cuerpo", `game.peregrinos.tirar("cuerpo");`, "icons/svg/shield.svg"],
  ["j-miedo", "Miedo", `game.peregrinos.tirar("miedo");`, "icons/svg/terror.svg"],
  ["j-cordura", "Cordura", `game.peregrinos.tirar("cordura");`, "icons/svg/daze.svg"],
  ["j-desesperacion", "Desesperación", `game.peregrinos.desesperacion();`, "icons/svg/skull.svg"],
  ["j-arma", "Arma principal", ARMA, "icons/svg/combat.svg"],
  ["j-ficha", "Mi ficha", FICHA, "icons/svg/book.svg"]
];
export const MAESTRESALA = [
  ["m-mesa", "Mesa", `game.peregrinos.mesa();`, "icons/svg/castle.svg"],
  ["m-grupo", "Tirada de grupo", `game.peregrinos.mesa("grupo");`, "icons/svg/d20-grey.svg"],
  ["m-fin", "Terminar combate", `game.combat ? game.combat.endCombat() : ui.notifications.info("No hay combate.");`, "icons/svg/door-exit.svg"],
  ["m-reloj", "Reloj +1 día", `game.time.advance(86400);`, "icons/svg/clockwork.svg"],
  ["m-camino", "Encuentro", `game.peregrinos.mesa("camino");`, "icons/svg/direction.svg"],
  ["m-crear", "Crear", `game.peregrinos.mesa("crear");`, "icons/svg/dice-target.svg"],
  ["m-descanso", "Descanso", `game.peregrinos.mesa("descanso");`, "icons/svg/sleep.svg"],
  ["m-sonidos", "Sonidos", `game.peregrinos.mesa("sonidos");`, "icons/svg/sound.svg"]
];

const esGMActivo = () => game.user.isGM && (game.users.activeGM ? game.users.activeGM.isSelf : true);
const macroDe = (clave) => game.macros.find(m => m.getFlag(SISTEMA, "barra") === clave);

/** El Maestresala crea (una vez) las macros compartidas. */
async function asegurarMacros() {
  let carpeta = game.folders.find(f => f.type === "Macro" && f.getFlag(SISTEMA, "barra"));
  if (!carpeta) carpeta = await Folder.implementation.create({ name: "Peregrinos de la Ruina · barra", type: "Macro", flags: { [SISTEMA]: { barra: true } } });
  const crear = [];
  for (const [clave, name, command, img] of [...JUGADOR, ...MAESTRESALA]) {
    if (macroDe(clave)) continue;
    const jugador = clave.startsWith("j-");
    crear.push({ name, type: "script", command, img, folder: carpeta.id, flags: { [SISTEMA]: { barra: clave } },
      ownership: { default: jugador ? CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER : CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE } });
  }
  if (crear.length) await Macro.implementation.createDocuments(crear);
}

/** Rellena los huecos vacíos de la primera página con las macros del papel del usuario. */
async function rellenarBarra() {
  if (game.user.getFlag(SISTEMA, "barraHecha")) return;
  const lista = (game.user.isGM ? MAESTRESALA : JUGADOR).map(d => macroDe(d[0])).filter(Boolean);
  if (!lista.length) return; // aún no existen: se reintenta cuando el Maestresala las cree
  const ocupados = new Set(Object.entries(game.user.hotbar ?? {}).filter(([, id]) => id).map(([s]) => Number(s)));
  const yaEsta = new Set(Object.values(game.user.hotbar ?? {}));
  let slot = 1;
  for (const m of lista) {
    if (yaEsta.has(m.id)) continue;
    while (slot <= 10 && ocupados.has(slot)) slot++;
    if (slot > 10) break;
    await game.user.assignHotbarMacro(m, slot);
    ocupados.add(slot);
  }
  await game.user.setFlag(SISTEMA, "barraHecha", true);
}

export function registrarBarra() {
  game.settings.register(SISTEMA, "barraAutomatica", { name: "Barra de macros automática", hint: "Al entrar por primera vez, cada usuario recibe en su barra las macros de su papel (solo en huecos vacíos).", scope: "world", config: false, type: Boolean, default: true });
  Hooks.once("ready", async () => {
    if (!game.settings.get(SISTEMA, "barraAutomatica")) return;
    if (esGMActivo()) await asegurarMacros();
    await rellenarBarra();
  });
  Hooks.on("createMacro", (m) => { if (m.getFlag(SISTEMA, "barra") && game.settings.get(SISTEMA, "barraAutomatica")) foundry.utils.debounce(rellenarBarra, 500)(); });
}
