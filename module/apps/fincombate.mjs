/**
 * Fin del combate (fase 1 de simplificación): al terminar el combate, un solo resumen con casillas que sustituye a
 * «¿Heridas sin atender?» y «Recuperar retiradas»: salvación contra la infección, criaturas retiradas que vuelven
 * recuperadas (p. 60), efectos que duran asaltos y tokens derrotados.
 */
import { SISTEMA } from "../config.mjs";
import { tarjetaResumen } from "../dice/dano.mjs";

/** Foto al empezar: Heridas y Pesar de cada personaje, para el resumen. */
export function fotoInicial(combate) {
  const f = {};
  for (const c of combate.combatants) {
    const a = c.actor;
    if (a?.type === "personaje") f[a.id] = { heridas: a.system.heridas?.value ?? 0, pesar: a.system.pesar?.value ?? 0 };
  }
  return f;
}

export function retirados() {
  const r = [];
  for (const sc of game.scenes) for (const t of sc.tokens) if (t.actor?.getFlag(SISTEMA, "retirada")) r.push(t.actor);
  for (const a of game.actors) if (a.getFlag(SISTEMA, "retirada")) r.push(a);
  return [...new Set(r)];
}

export async function recuperarRetirados(lista = retirados()) {
  for (const a of lista) {
    const s = a.system;
    await a.update({ "system.salud.value": s.salud.max, "system.heridas.value": 0, "system.pa.value": s.pa.max });
    await a.unsetFlag(SISTEMA, "retirada");
  }
  return lista;
}

const conHeridasAbiertas = (a) => a.items.some(i => i.type === "afliccion" && i.system.activa && i.system.tipo === "herida")
  && !a.items.some(i => i.type === "afliccion" && i.system.activa && /infecci/i.test(i.name));

/** Diálogo de fin de combate. Devuelve true si se ha terminado el combate. */
export async function finDelCombate(combate) {
  const foto = combate.getFlag(SISTEMA, "fotoInicial") ?? {};
  const pjs = combate.combatants.map(c => c.actor).filter(a => a?.type === "personaje");
  const resumen = [...new Set(pjs)].map(a => {
    const f = foto[a.id], dh = f ? (a.system.heridas.value - f.heridas) : 0, dp = f ? (a.system.pesar.value - f.pesar) : 0;
    const partes = [dh > 0 ? `${dh} Herida${dh === 1 ? "" : "s"}` : "", dp > 0 ? `+${dp} Pesar` : "", a.system.sangrado > 0 ? "sangrando" : ""].filter(Boolean);
    return `${a.name}${partes.length ? `: ${partes.join(", ")}` : ": sin daños"}`;
  });
  const derrotados = combate.combatants.filter(c => c.isDefeated && c.actor?.type !== "personaje");
  resumen.push(...derrotados.map(c => `${c.name}: derrotado`));
  const ret = retirados();
  resumen.push(...ret.map(a => `${a.name}: se retiró`));
  const heridos = [...new Set(pjs)].filter(conHeridasAbiertas);
  const efectos = combate.combatants.map(c => c.actor).filter(Boolean).flatMap(a => a.effects.filter(e => e.duration?.units === "rounds" || e.getFlag(SISTEMA, "finCombate")).map(e => ({ a, e })));

  const fila = (name, marcado, texto, deshabilitado = false) => `<label class="pdr-check-fila"><input type="checkbox" name="${name}" ${marcado ? "checked" : ""} ${deshabilitado ? "disabled" : ""}> <span>${texto}</span></label>`;
  const content = `<div class="pdr-fin-combate">
    <p class="pdr-pista">${combate.scene?.name ?? ""} · ${combate.round} asalto${combate.round === 1 ? "" : "s"}</p>
    <h4>Resumen</h4><p>${resumen.join(" · ") || "Sin cambios."}</p>
    <fieldset><legend>Qué hacer ahora</legend>
      <div class="pdr-check-grupo"><strong>Heridas sin atender</strong> (salvación de Cuerpo contra la infección; desmarca a quien se haya limpiado o vendado):
        ${heridos.length ? heridos.map(a => fila(`herido-${a.id}`, true, a.name)).join("") : "<em> nadie con Heridas abiertas.</em>"}</div>
      ${fila("retiradas", ret.length > 0, `<strong>Criaturas retiradas:</strong> ${ret.length ? `${ret.map(a => a.name).join(", ")} vuelven recuperadas al siguiente encuentro` : "ninguna"}`, !ret.length)}
      ${fila("efectos", efectos.length > 0, `<strong>Efectos de combate:</strong> ${efectos.length ? `quitar los que duran asaltos (${[...new Set(efectos.map(x => x.e.name))].join(", ")})` : "ninguno"}`, !efectos.length)}
      ${fila("tokens", false, `<strong>Tokens derrotados:</strong> ${derrotados.length ? `borrar ${derrotados.length} de la escena` : "ninguno"}`, !derrotados.length)}
    </fieldset></div>`;
  const res = await foundry.applications.api.DialogV2.wait({
    window: { title: "Fin del combate" }, classes: ["pdr-dialogo"], content, rejectClose: false,
    buttons: [
      { action: "cerrar", label: "Solo cerrar", callback: () => ({ solo: true }) },
      { action: "aplicar", label: "Aplicar y terminar", default: true, callback: (ev, b) => {
        const el = b.form.elements, val = (n) => !!el[n]?.checked && !el[n]?.disabled;
        return { heridos: heridos.filter(a => val(`herido-${a.id}`)), retiradas: val("retiradas"), efectos: val("efectos"), tokens: val("tokens") };
      } }
    ]
  });
  if (!res) return false;
  const lineas = [...resumen];
  if (!res.solo) {
    if (res.heridos?.length) { const { atenderHeridas } = await import("../reglas/heridas.mjs"); await atenderHeridas(res.heridos); }
    if (res.retiradas) { const l = await recuperarRetirados(ret); if (l.length) lineas.push(`Recuperadas para el siguiente encuentro: ${l.map(a => a.name).join(", ")}.`); }
    if (res.efectos) { for (const { a, e } of efectos) if (a.effects.get(e.id)) await e.delete(); lineas.push("Efectos de combate retirados."); }
    if (res.tokens) {
      const ids = derrotados.map(c => c.tokenId).filter(id => combate.scene?.tokens.get(id));
      if (ids.length) await combate.scene.deleteEmbeddedDocuments("Token", ids);
      lineas.push(`Tokens derrotados borrados: ${ids.length}.`);
    }
  }
  await tarjetaResumen("Fin del combate", lineas);
  await combate.delete();
  return true;
}
