/**
 * Bandas de alcance (p. 42) en la regla de medir y en la regla de los tokens:
 * adyacente (al alcance de la mano), a tiro de piedra (5-30 pasos), a tiro de arco (30-280) y fuera de alcance (más de 280).
 * Solo se muestran si la escena mide en metros o pasos (1 paso ≈ 1 metro, como dice el libro).
 * Entre la mano y los 5 pasos el libro no da nombre: se muestra «adyacente» (interpretación anotada en VERIFICACION).
 */
const banda = (d) => d < 5 ? "adyacente" : d <= 30 ? "a tiro de piedra" : d <= 280 ? "a tiro de arco" : "fuera de alcance";
const unidadesValidas = (u) => /^(m|mts?|metros?|pasos?)?$/i.test((u ?? "").trim());

function conBandas(Base) {
  return class extends Base {
    _getWaypointLabelContext(waypoint, state) {
      const c = super._getWaypointLabelContext(waypoint, state);
      try {
        const d = waypoint?.measurement?.distance;
        if (c && typeof d === "number" && d > 0 && game.settings.get("peregrinos-ruina", "bandasAlcance") && unidadesValidas(canvas.scene?.grid?.units)) c.units = `${c.units ?? ""} · ${banda(d)}`;
      } catch (e) { /* nunca romper la regla de medir */ }
      return c;
    }
  };
}

export function registrarAlcance() {
  game.settings.register("peregrinos-ruina", "bandasAlcance", {
    name: "Bandas de alcance en la regla de medir", hint: "Muestra junto a la distancia si es adyacente, a tiro de piedra (5-30 pasos), a tiro de arco (30-280) o fuera de alcance. Solo en escenas que miden en metros o pasos.",
    scope: "client", config: true, type: Boolean, default: true
  });
  if (CONFIG.Canvas?.rulerClass) CONFIG.Canvas.rulerClass = conBandas(CONFIG.Canvas.rulerClass);
  if (CONFIG.Token?.rulerClass) CONFIG.Token.rulerClass = conBandas(CONFIG.Token.rulerClass);
}
