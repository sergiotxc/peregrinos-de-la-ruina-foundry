/**
 * Efectos de la tabla de Heridas (p. 30), infección (p. 34), tratamientos de curación (p. 37)
 * y aflicciones de desesperación con regla clara (p. 28): Vicio adicional, Pérdida de confianza e Histérico.
 * Decisiones del usuario: «se te caen los objetos» solo avisa; las quemaduras «hasta curarte» se quitan a mano;
 * de los tratamientos solo la recuperación de Heridas se resuelve sola, el resto se anota con su coste.
 */
import { SISTEMA, PDR } from "../config.mjs";
import { VICIOS_TABLA } from "../data/tablas.mjs";
import { sumarPesar, GRUPOS } from "./efectos.mjs";
import { tirarClave } from "../dice/tirada.mjs";
import { aplicarDano, tarjetaResumen } from "../dice/dano.mjs";

const DIA = 86400;
const esGMActivo = () => game.user.isGM && (game.users.activeGM ? game.users.activeGM.isSelf : true);
const aflActivas = (a) => a.items.filter(i => i.type === "afliccion" && i.system.activa);
const tieneInfeccion = (a) => aflActivas(a).some(i => /infecci/i.test(i.name));

/* ------------------------------------------------------------------ */
/*  Tabla de Heridas                                                   */
/* ------------------------------------------------------------------ */

/**
 * Lee el texto del resultado y devuelve los datos extra de la aflicción, las notas y los botones de la tarjeta.
 * Se llama antes de crear la aflicción (datos) y después (aplicar).
 */
export async function analizarHerida(texto) {
  const datos = { desventajas: [], duracion: "", boton: null, pesar: 0, derribado: false, infeccion: false, llamas: "", nauseas: false, suelta: false };
  if (/^Sin aliento/i.test(texto)) { datos.desventajas = ["todas"]; datos.boton = "aliento"; }
  if (/^Cegado por la sangre/i.test(texto)) { datos.desventajas = ["combate"]; datos.boton = "limpiar"; }
  if (/Contusión/i.test(texto)) datos.desventajas = [...GRUPOS.mental];
  if (/3\.er grado del 25/i.test(texto)) datos.desventajas = ["cuerpo", "agilidad"];
  if (/acciones físicas/i.test(texto)) datos.desventajas = [...GRUPOS.fisico];
  const dias = texto.match(/(\d+d\d+(?:\+\d+)?) días/i);
  if (dias) { const r = await new Roll(dias[1]).evaluate(); datos.duracion = `${r.total} días (${dias[1]})`; }
  const p = texto.match(/\+(\d) Pesar/i); if (p) datos.pesar = Number(p[1]);
  datos.derribado = /^Derribado/i.test(texto);
  datos.infeccion = /e infección/i.test(texto);
  const ll = texto.match(/En llamas: (\d+d10)/i); if (ll) datos.llamas = ll[1];
  datos.nauseas = /^Náuseas/i.test(texto);
  datos.suelta = /se te caen los objetos/i.test(texto);
  return datos;
}

/** Aplica lo que no es la aflicción en sí: Pesar, derribado, náuseas, infección, plazo de la Herida letal. Devuelve notas y botones. */
export async function aplicarHerida(actor, datos, { n, item = null, conAfliccion = false } = {}) {
  const notas = [], botones = [];
  if (conAfliccion && datos.pesar) { const x = await sumarPesar(actor, datos.pesar, { motivo: "herida" }); notas.push(x ? `+${datos.pesar} Pesar (quemadura).` : "El Pesar se evita."); }
  if (datos.desventajas.length) notas.push(`(D) en ${datos.desventajas.includes("todas") ? "todas las tiradas" : datos.desventajas.map(k => PDR.atributos[k] ?? PDR.salvaciones[k] ?? PDR.alterables[k] ?? k).join(", ")}${datos.duracion ? ` durante ${datos.duracion}` : ""}.`);
  else if (datos.duracion) notas.push(`Dura ${datos.duracion}: la aflicción se desactiva sola al pasar ese tiempo.`);
  if (datos.derribado) {
    try { await actor.toggleStatusEffect("prone", { active: true }); notas.push("Derribado: estado puesto en el token."); } catch (e) { notas.push("Derribado."); }
  }
  if (datos.suelta) notas.push("Se le caen los objetos de las manos.");
  if (datos.nauseas) {
    const { crearEfecto } = await import("./efectos.mjs");
    await crearEfecto(actor, { nombre: "Náuseas", img: "icons/svg/poison.svg", mods: [{ clave: "*", modo: "desventaja", valor: 0 }], usos: 1 });
    notas.push("Náuseas: (D) en la siguiente acción (efecto de un uso).");
  }
  if (datos.infeccion && conAfliccion) notas.push(await crearInfeccion(actor, "Punción sucia"));
  if (datos.boton === "aliento" && item) botones.push(`<button type="button" data-pdr-herida="aliento" data-item="${item.uuid}"><i class="fa-solid fa-lungs"></i> Salvación de Cuerpo: recuperar el aliento</button>`);
  if (datos.boton === "limpiar" && item) botones.push(`<button type="button" data-pdr-herida="limpiar" data-item="${item.uuid}"><i class="fa-solid fa-hand-sparkles"></i> Limpiarse la sangre</button>`);
  if (datos.llamas) botones.push(`<button type="button" data-pdr-herida="llamas" data-actor="${actor.uuid}" data-formula="${datos.llamas}"><i class="fa-solid fa-fire"></i> En llamas: ${datos.llamas} de daño</button>`);
  if (conAfliccion && (n === 8 || n === 9) && actor.type === "personaje") {
    const m = (await new Roll("1d10").evaluate()).total;
    await actor.createEmbeddedDocuments("Item", [{ name: "Herida letal: tirada de muerte pendiente", type: "afliccion", img: "icons/svg/skull.svg",
      flags: { [SISTEMA]: { plazo: { fin: game.time.worldTime + m * 60, tipo: "muerte", avisado: false } } },
      system: { tipo: "herida", activa: true, duracion: `${m} minutos (1d10)`, efecto: "Tirada de muerte al cabo de ese tiempo.", descripcion: "<p>Herida letal: tirada de muerte en 1d10 minutos.</p>" } }]);
    notas.push(`Tirada de muerte dentro de ${m} minutos de tiempo del mundo: llegará un aviso al Maestresala.`);
  }
  return { notas, botones };
}

/* ------------------------------------------------------------------ */
/*  Infección (p. 34)                                                  */
/* ------------------------------------------------------------------ */

export async function crearInfeccion(actor, motivo = "") {
  if (tieneInfeccion(actor)) return `${actor.name} ya tiene una infección.`;
  await actor.createEmbeddedDocuments("Item", [{ name: "Infección", type: "afliccion", img: "icons/svg/biohazard.svg",
    flags: { [SISTEMA]: { infeccion: { inicio: game.time.worldTime, fiebre: false, ultimoDia: 4 } } },
    system: { tipo: "estado", activa: true, gravedad: motivo, efecto: "Recuperar Salud exige una salvación de Cuerpo con (D). A los 3 días, (D) en tiradas y salvaciones mentales (fiebre). Desde los 5 días, 1d10 de daño por día (sepsis).",
      descripcion: `<p><strong>Infección</strong>${motivo ? ` (${motivo})` : ""}.</p><p>A una herida infectada le cuesta curarse: cualquier intento de recuperar Salud requiere una salvación de Cuerpo con (D). A los tres días, la fiebre causa (D) en las tiradas y salvaciones mentales. A los 5 días, la sepsis causa 1d10 de daño por día.</p>` } }]);
  return `${actor.name}: <strong>la infección arraiga</strong>.`;
}

/** Fiebre al tercer día y sepsis desde el quinto (llamado al avanzar el tiempo del mundo). */
export async function revisarInfecciones(ahora) {
  for (const a of game.actors.filter(x => x.type === "personaje" || x.type === "empleado")) {
    for (const i of aflActivas(a).filter(x => x.getFlag(SISTEMA, "infeccion"))) {
      const f = i.getFlag(SISTEMA, "infeccion"), dias = Math.floor((ahora - f.inicio) / DIA);
      if (dias >= 3 && !f.fiebre) {
        await i.update({ "system.desventajas": [...GRUPOS.mental], [`flags.${SISTEMA}.infeccion.fiebre`]: true });
        await tarjetaResumen(`Infección: ${a.name}`, ["Tercer día: la fiebre causa (D) en las tiradas y salvaciones mentales."]);
      }
      if (dias >= 5 && dias > (f.ultimoDia ?? 4)) {
        const lineas = [];
        for (let d = Math.max(5, (f.ultimoDia ?? 4) + 1); d <= dias; d++) {
          const r = await new Roll("1d10").evaluate();
          await aplicarDano(a, { total: r.total, sinArmadura: true });
          lineas.push(`Día ${d}: la sepsis causa ${r.total} de daño.`);
        }
        await i.setFlag(SISTEMA, "infeccion.ultimoDia", dias);
        await tarjetaResumen(`Infección: ${a.name}`, lineas);
      }
    }
  }
}

/** ¿Heridas sin atender? Quien no limpie ni vende su herida tras el combate hace una salvación de Cuerpo; si falla, se infecta. */
export async function atenderHeridas(actores) {
  const lineas = ["Heridas sin limpiar ni vendar tras el combate: salvación de Cuerpo; un fallo indica que la infección arraiga."];
  for (const a of actores) {
    if (!aflActivas(a).some(i => i.system.tipo === "herida")) { lineas.push(`${a.name}: no tiene Heridas abiertas.`); continue; }
    if (tieneInfeccion(a)) { lineas.push(`${a.name}: ya está infectado.`); continue; }
    const r = await tirarClave(a, "cuerpo", { conDialogo: false, etiqueta: "Salvación de Cuerpo: herida sin atender" });
    if (!r) continue;
    lineas.push(r.exito ? `${a.name}: supera la salvación, la herida no se infecta.` : await crearInfeccion(a, "Herida sin atender"));
  }
  return tarjetaResumen("¿Heridas sin atender?", lineas);
}

/* ------------------------------------------------------------------ */
/*  Tratamientos (p. 37)                                               */
/* ------------------------------------------------------------------ */

export const TRATAMIENTOS = {
  heridas: { nombre: "Recuperación de Heridas", coste: "550", texto: "Se recupera 1 Herida al cabo de 1d5 semanas." },
  huesos: { nombre: "Colocar huesos", coste: "75", texto: "Recolocan el hueso y lo fijan con vendajes ceñidos." },
  cirugia: { nombre: "Cirugía", coste: "125 por nivel de gravedad", texto: "Abrir el cuerpo para curar daño interno o fracturas expuestas. Requiere convalecencia tras el procedimiento." },
  convalecencia: { nombre: "Convalecencia", coste: "100 por semana", texto: "Recuperación de enfermedades, cirugía, dolencias o heridas. Las puntuaciones de atributos recuperan 2d5 por semana." },
  meditacion: { nombre: "Meditación", coste: "80", texto: "La contemplación pacífica y la horticultura reducen el Pesar en 2d10 al cabo de 1d5+2 días." },
  estudio: { nombre: "Profundo estudio religioso", coste: "300 por semana", texto: "Aumento de la Fe en 1d5 si se pasan sendas salvaciones de Resolución y Fe al cabo de una semana." },
  mental: { nombre: "Convalecencia (mental)", coste: "200 por semana", texto: "Tratamiento de enfermedades mentales hasta que el paciente se marche (sin curarse) o pase 2 salvaciones contra Miedo y/o Cordura al cabo de la semana." }
};

export async function tratamiento(actor) {
  const opciones = Object.entries(TRATAMIENTOS).map(([k, t]) => `<option value="${k}">${t.nombre} (${t.coste})</option>`).join("");
  const k = await foundry.applications.api.DialogV2.prompt({ window: { title: `Tratamiento: ${actor.name}` },
    content: `<div class="form-group"><label>Tratamiento</label><select name="t">${opciones}</select></div><p class="pdr-pista">Solo la recuperación de Heridas se resuelve sola (al vencer el plazo). Los demás se anotan en la ficha con su coste; el pago se hace a mano.</p>`,
    ok: { label: "Anotar", callback: (ev, b) => b.form.elements.t.value } });
  if (!k) return;
  const t = TRATAMIENTOS[k];
  const datos = { name: `Tratamiento: ${t.nombre}`, type: "afliccion", img: "icons/svg/heal.svg", system: { tipo: "otro", activa: true, efecto: `${t.texto} Coste: ${t.coste}.`, descripcion: `<p><strong>${t.nombre}</strong> (coste ${t.coste}).</p><p>${t.texto}</p>` } };
  let linea = `${t.texto} Coste: ${t.coste}.`;
  if (k === "heridas") {
    if (!(actor.system.heridas?.value > 0)) return ui.notifications.warn(`${actor.name} no tiene Heridas que recuperar.`);
    const s = (await new Roll("1d5").evaluate()).total;
    datos.system.duracion = `${s * 7} días (1d5 = ${s} semanas)`;
    datos.flags = { [SISTEMA]: { tratamiento: "heridas" } };
    linea = `Recuperará 1 Herida dentro de ${s} semana${s === 1 ? "" : "s"} (llegará un aviso al vencer). Coste: ${t.coste}.`;
  }
  await actor.createEmbeddedDocuments("Item", [datos]);
  return tarjetaResumen(`Tratamiento: ${actor.name}`, [`${t.nombre}. ${linea}`]);
}

/** Al vencer la recuperación de Heridas: −1 Herida. */
export async function completarTratamiento(actor, item) {
  const h = Math.max(0, (actor.system.heridas?.value ?? 0) - 1);
  await actor.update({ "system.heridas.value": h });
  await item.update({ "system.activa": false });
  return tarjetaResumen(`Tratamiento completado: ${actor.name}`, [`Recupera 1 Herida (ahora ${h}/${actor.system.heridas.max}). Quita a mano la nota de la Herida curada en la pestaña Estado.`]);
}

/* ------------------------------------------------------------------ */
/*  Desesperación: Vicio adicional, Pérdida de confianza, Histérico     */
/* ------------------------------------------------------------------ */

/** Nombres de todos los vicios del personaje (el de creación y los adicionales). */
export function viciosDe(actor) {
  const v = [actor.system.vicio?.nombre ?? ""];
  for (const i of aflActivas(actor)) { const x = i.getFlag(SISTEMA, "vicio"); if (x) v.push(x); }
  return v.filter(Boolean).map(x => x.toLowerCase());
}

/** «Vicio adicional»: tira en la tabla de vicios hasta sacar uno que no tenga. */
export async function vicioAdicional(actor) {
  const tiene = viciosDe(actor);
  const libres = VICIOS_TABLA.filter(v => !tiene.some(t => t.includes(v[1].toLowerCase())));
  if (!libres.length) return "Ya tiene todos los vicios de la tabla.";
  let fila = null, tiradas = [];
  for (let k = 0; k < 50 && !fila; k++) {
    const r = await new Roll(`1d${VICIOS_TABLA.length}`).evaluate(); tiradas.push(r.total);
    const v = VICIOS_TABLA.find(x => x[0] === r.total);
    if (v && libres.includes(v)) fila = v;
  }
  if (!fila) fila = libres[0];
  await actor.createEmbeddedDocuments("Item", [{ name: `Vicio adicional: ${fila[1]}`, type: "afliccion", img: "icons/svg/wine.svg",
    flags: { [SISTEMA]: { vicio: fila[1] } }, system: { tipo: "desesperacion", activa: true, efecto: fila[2], descripcion: `<p><strong>${fila[1]}.</strong> ${fila[2]}</p>` } }]);
  return `Vicio adicional (1d${VICIOS_TABLA.length}: ${tiradas.join(", ")}): <strong>${fila[1]}</strong>. ${fila[2]}`;
}

/** «Pérdida de confianza»: el jugador elige una habilidad y pierde su bonificador. */
export async function perdidaConfianza(actor) {
  const habs = actor.items.filter(i => i.type === "habilidad" && !i.getFlag(SISTEMA, "progreso")?.nueva);
  if (!habs.length) return { id: null, texto: "No tiene habilidades: no pierde ningún bonificador." };
  let id = habs[0].id;
  try {
    id = await foundry.applications.api.DialogV2.prompt({ window: { title: `Pérdida de confianza: ${actor.name}` },
      content: `<p>Pierdes el bonificador de una habilidad de tu elección.</p><div class="form-group"><label>Habilidad</label><select name="h">${habs.map(h => `<option value="${h.id}">${h.name} (+${h.system.bono})</option>`).join("")}</select></div>`,
      ok: { label: "Elegir", callback: (ev, b) => b.form.elements.h.value } }) ?? id;
  } catch (e) { /* diálogo cerrado: la primera */ }
  const h = actor.items.get(id);
  return { id: h?.id ?? null, texto: h ? `Pierde el bonificador de <strong>${h.name}</strong>.` : "" };
}

/** Bonificador de una habilidad teniendo en cuenta «Pérdida de confianza». */
export function bonoHabilidad(actor, hab) {
  if (!hab) return 0;
  const sin = aflActivas(actor).some(i => i.getFlag(SISTEMA, "sinBono") === hab.id);
  return sin ? 0 : (hab.system.bono ?? 0);
}

/* ------------------------------------------------------------------ */
/*  Botones de las tarjetas                                            */
/* ------------------------------------------------------------------ */

export function registrarHeridas() {
  Hooks.on("renderChatMessageHTML", (m, html) => {
    html.querySelectorAll?.("[data-pdr-herida], [data-pdr-histerico]").forEach(b => {
      if (b.dataset.pdrHisterico && !game.user.isGM) { b.remove(); return; }
      b.addEventListener("click", async () => {
        if (b.dataset.pdrHisterico) return histerico(b);
        const tipo = b.dataset.pdrHerida;
        if (tipo === "llamas") {
          const a = await fromUuid(b.dataset.actor); if (!a?.isOwner) return;
          b.disabled = true;
          const r = await new Roll(b.dataset.formula).evaluate();
          await r.toMessage({ speaker: ChatMessage.getSpeaker({ actor: a }), flavor: `En llamas: ${b.dataset.formula} de daño de fuego` });
          return aplicarDano(a, { total: r.total, herida: "fuego" });
        }
        const item = await fromUuid(b.dataset.item);
        if (!item?.isOwner || !item.system.activa) return;
        const a = item.parent;
        if (tipo === "aliento") {
          const r = await tirarClave(a, "cuerpo", { conDialogo: false, etiqueta: "Salvación de Cuerpo: recuperar el aliento" });
          if (r?.exito) { await item.update({ "system.activa": false }); b.disabled = true; ui.notifications.info(`${a.name} recupera el aliento.`); }
        }
        if (tipo === "limpiar") { await item.update({ "system.activa": false }); b.disabled = true; ui.notifications.info(`${a.name} se limpia la sangre: sin (D) en combate.`); }
      });
    });
  });
}

/** Histérico: +1 Pesar a los aliados próximos que elija quien pulsa (el libro no define «próximo»). */
async function histerico(b) {
  b.disabled = true;
  const a = await fromUuid(b.dataset.pdrHisterico);
  const aliados = game.actors.filter(x => x.type === "personaje" && x.id !== a?.id && x.hasPlayerOwner);
  if (!aliados.length) return;
  const elegidos = await foundry.applications.api.DialogV2.prompt({ window: { title: "Histérico: aliados próximos" },
    content: `<p>Los aliados próximos reciben 1 de Pesar.</p>${aliados.map(x => `<label class="check"><input type="checkbox" name="a" value="${x.id}" checked> ${x.name}</label>`).join("<br>")}`,
    ok: { label: "+1 Pesar", callback: (ev, bt) => [...bt.form.querySelectorAll('input[name="a"]:checked')].map(i => i.value) } });
  if (!elegidos?.length) { b.disabled = false; return; }
  const lineas = [];
  for (const id of elegidos) { const x = game.actors.get(id); if (!x) continue; const ok = await sumarPesar(x, 1, { motivo: "histerico" }); lineas.push(`${x.name}: ${ok ? `+1 Pesar (ahora ${x.system.pesar.value})` : "el Pesar se evita"}.`); }
  return tarjetaResumen(`Histérico: ${a?.name ?? ""}`, lineas);
}
