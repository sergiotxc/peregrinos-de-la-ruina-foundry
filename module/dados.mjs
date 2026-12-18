/**
 * Dados para Dice So Nice, copiados de los dados físicos del usuario:
 * negros con numerales góticos blancos (6. y 9. con punto), calavera con huesos en el 20 del d20,
 * cero con calavera y laurel en el d10 (y 00 en el dado de decenas), y d5 como un d10 numerado del 1 al 5 dos veces.
 */
import { SISTEMA } from "./config.mjs";

export function registrarDados() {
  // Si el usuario no ha elegido apariencia en Dice So Nice, se le ponen los dados del sistema (Dice So Nice
  // no aplica por sí solo el sistema «preferido» a la apariencia por defecto).
  Hooks.once("ready", async () => {
    if (!game.modules.get("dice-so-nice")?.active || game.user.getFlag("dice-so-nice", "appearance")) return;
    try {
      await game.user.setFlag("dice-so-nice", "appearance", { global: {
        system: SISTEMA, colorset: "pdr-negro", labelColor: "#f7f0e3", diceColor: "#0e0c0b",
        outlineColor: "#000000", edgeColor: "#0e0c0b", texture: "none", material: "plastic", font: "PdR Fraktur"
      } });
    } catch (e) { console.warn("Peregrinos | No se pudo fijar la apariencia de Dice So Nice:", e); }
  });
  Hooks.once("diceSoNiceReady", (dice3d) => {
    // Registro síncrono: Dice So Nice decide la apariencia por defecto justo después de este hook.
    // La fuente se precarga aparte para que esté lista antes de la primera tirada.
    document.fonts?.load?.('64px "PdR Fraktur"').catch(() => {});
    const base = `systems/${SISTEMA}/assets/dados`;
    const fuente = "PdR Fraktur";
    dice3d.addSystem({ id: SISTEMA, name: "Peregrinos de la Ruina" }, "preferred");
    dice3d.addColorset({
      name: "pdr-negro", description: "Peregrinos de la Ruina: negro y hueso", category: "Peregrinos de la Ruina",
      foreground: "#f7f0e3", background: "#0e0c0b", outline: "#000000", edge: "#0e0c0b",
      texture: "none", material: "plastic", font: fuente, visibility: "visible"
    }, "preferred");
    const comun = { system: SISTEMA, colorset: "pdr-negro", font: fuente };
    // Tamaño de los números: el de serie de Dice So Nice para cada forma. Las imágenes (cero con calavera y
    // laurel, calavera del d20) se dibujan a cara completa, así que llevan el dibujo ya reducido al alto de un número.
    const unidades = ["1", "2", "3", "4", "5", "6.", "7", "8", "9.", `${base}/cero-laurel.png`];
    dice3d.addDicePreset({ ...comun, type: "d10", labels: unidades });
    dice3d.addDicePreset({ ...comun, type: "d100", labels: ["10", "20", "30", "40", "50", "60.", "70", "80", "90.", "00"] });
    dice3d.addDicePreset({ ...comun, type: "d20", labels: ["1", "2", "3", "4", "5", "6.", "7", "8", "9.", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", `${base}/calavera-huesos.png`] });
    // d5: forma de d10; Dice So Nice repite las cinco caras (1-5 dos veces, como el dado físico)
    try { dice3d.addDicePreset({ ...comun, type: "d5", labels: ["1", "2", "3", "4", "5"], values: { min: 1, max: 5 } }, "d10"); }
    catch (e) { console.warn("Peregrinos | Dice So Nice no admite el d5 personalizado:", e); }
    for (const t of ["d4", "d6", "d8", "d12"]) {
      try { dice3d.addDicePreset({ ...comun, type: t, labels: Array.from({ length: Number(t.slice(1)) }, (_, i) => String(i + 1)) }); } catch (e) { /* opcional */ }
    }
  });
}
