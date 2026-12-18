/**
 * Plazos del grupo y plagas.
 * - Al crear una aflicción con duración en días (enfermedades, plagas, «Exorcismo necesario en 1d5 días», marcado, ansias…)
 *   se anota su vencimiento en el tiempo del mundo. Al avanzar el tiempo, el Maestresala recibe un aviso de lo que vence:
 *   las duraciones normales terminan solas; el exorcismo pendiente solo avisa; la plaga ofrece tirar la mortalidad.
 * - Paga de los empleados: se abona al comienzo de cada mes (p. 56); al cambiar de mes, aviso con la paga de cada uno.
 * - Plaga (p. 36): exposición según el contacto (90/70/30 %), evitar el contagio (crítico en Cuerpo, Cuerpo con (D), Cuerpo),
 *   mortalidad y días restantes. Al acabarse los días: 1d100 ≤ mortalidad → muere (se evita en un santuario o con una reliquia especial).
 */
import { SISTEMA } from "../config.mjs";
import { tirarClave } from "../dice/tirada.mjs";
import { tarjetaResumen } from "../dice/dano.mjs";
import { revisarInfecciones, completarTratamiento } from "../reglas/heridas.mjs";
import { mesAbsoluto } from "./calendario.mjs";

const DIA = 86400;
export const CONTACTOS = {
  infectado: { nombre: "Contacto con un infectado", exposicion: 90, evitar: "Crítico en salvación de Cuerpo" },
  recientes: { nombre: "Contacto con cadáveres recientes", exposicion: 70, evitar: "Salvación de Cuerpo con (D)" },
  antiguos: { nombre: "Contacto con cuerpos antiguos", exposicion: 30, evitar: "Salvación de Cuerpo" }
};
export const PLAGAS = {
  "Los sarpullidos": "Una extrema fiebre en la sangre que a veces hace que el cuerpo explote por la presión, convirtiéndose en una niebla roja.",
  "La gran mortandad": "Bubas negras e hinchadas; fiebre, y vómitos sangrientos. O fiebre y toser sangre.",
  "La podredumbre": "La podredumbre arraiga en los órganos internos llevando a la muerte. Los muertos se alzan y tratan de llenar sus cuerpos vacíos con la carne de los vivos.",
  "El sueño": "Los afligidos no pueden despertar y en última instancia se consumen si no se les cuida.",
  "El lamento": "La sangre no se coagula y sale por ojos, orejas, nariz y boca hasta que al enfermo no le queda ni una gota."
};

const esGMActivo = () => game.user.isGM && (game.users.activeGM ? game.users.activeGM.isSelf : true);

/** Mes del calendario de la Iglesia (12 meses de 30 días). */
const mesDe = (t) => mesAbsoluto(t);

async function tablaMortalidad() {
  const pack = game.packs.get(`${SISTEMA}.tablas`);
  const e = pack ? (await pack.getIndex()).find(x => x.name === "Plaga: mortalidad") : null;
  const t = e ? await pack.getDocument(e._id) : game.tables.getName("Plaga: mortalidad");
  if (!t) return null;
  const r = await t.roll();
  const texto = r.results.map(x => x.description || x.text || x.name).join(" ").replace(/<[^>]+>/g, "");
  const m = Number(texto.match(/(\d+)\s*%/)?.[1] ?? 0);
  const f = texto.match(/D[ií]as restantes:\s*([0-9d+]+)/i)?.[1] ?? "1d5";
  return { mortalidad: m, formula: f, tirada: r.roll.total };
}

/** Expone a los personajes a una plaga y, a quien la contrae, le anota la aflicción con su mortalidad y sus días. */
export async function exponerPlaga(actores, { contacto = "infectado", plaga = "La gran mortandad" } = {}) {
  const c = CONTACTOS[contacto];
  const lineas = [`${plaga}: ${c.nombre.toLowerCase()} (${c.exposicion} % de exposición). Evitar el contagio: ${c.evitar.toLowerCase()}.`];
  for (const a of actores) {
    if (/plaga/i.test(a.system.trasfondo?.beneficio ?? "") || /sobreviviste a una plaga/i.test(a.system.trasfondo?.texto ?? "")) { lineas.push(`${a.name}: inmune a las plagas (trasfondo).`); continue; }
    const e = await new Roll("1d100").evaluate();
    if (e.total > c.exposicion) { lineas.push(`${a.name}: 1d100 = ${e.total}, no se expone.`); continue; }
    const r = await tirarClave(a, "cuerpo", { conDialogo: false, modoInicial: contacto === "recientes" ? "desventaja" : "", etiqueta: `Salvación de Cuerpo: evitar el contagio (${plaga})` });
    if (!r) continue;
    const evita = contacto === "infectado" ? r.resultado === "critico" : r.exito;
    if (evita) { lineas.push(`${a.name}: expuesto (${e.total}), pero evita el contagio.`); continue; }
    const t = await tablaMortalidad();
    const dias = t ? (await new Roll(t.formula).evaluate()).total : null;
    await a.createEmbeddedDocuments("Item", [{
      name: `Plaga: ${plaga}`, type: "afliccion", img: "icons/svg/biohazard.svg",
      flags: { [SISTEMA]: { plaga: { mortalidad: t?.mortalidad ?? 0, nombre: plaga } } },
      system: { tipo: "plaga", activa: true, duracion: dias ? `${dias} días` : "", efecto: `${PLAGAS[plaga] ?? ""} Mortalidad ${t?.mortalidad ?? "?"} %.`,
        descripcion: `<p><strong>${plaga}</strong></p><p>${PLAGAS[plaga] ?? ""}</p><p>Mortalidad ${t?.mortalidad ?? "?"} % al acabarse los días (${dias ?? "?"}, ${t?.formula ?? ""}). Puede evitarse en un santuario o con una reliquia especial.</p>` }
    }]);
    lineas.push(`${a.name}: <strong>contrae la plaga</strong>. Mortalidad ${t?.mortalidad ?? "?"} %, días restantes ${dias ?? "?"} (${t?.formula ?? ""}).`);
  }
  return tarjetaResumen("Exposición a una plaga", lineas);
}

export async function dialogoPlaga(actores) {
  if (!actores.length) return ui.notifications.warn("Selecciona en el visor a los personajes expuestos.");
  const opc = (o) => Object.entries(o).map(([k, v]) => `<option value="${k}">${typeof v === "string" ? k : `${v.nombre} (${v.exposicion} %)`}</option>`).join("");
  const plagas = Object.keys(PLAGAS).map(k => `<option>${k}</option>`).join("");
  const res = await foundry.applications.api.DialogV2.prompt({
    window: { title: "Exposición a una plaga" },
    content: `<p>Expuestos: ${actores.map(a => a.name).join(", ")}.</p><div class="form-group"><label>Plaga</label><select name="plaga">${plagas}</select></div><div class="form-group"><label>Contacto</label><select name="contacto">${opc(CONTACTOS)}</select></div>`,
    ok: { label: "Tirar", callback: (ev, b) => ({ plaga: b.form.elements.plaga.value, contacto: b.form.elements.contacto.value }) }
  });
  if (res) return exponerPlaga(actores, res);
}

/* ------------------------------------------------------------------ */
/*  Vencimientos                                                       */
/* ------------------------------------------------------------------ */

function tipoPlazo(item) {
  if (item.flags?.[SISTEMA]?.plaga) return "plaga";
  if (item.flags?.[SISTEMA]?.tratamiento) return "tratamiento";
  if (/exorcismo/i.test(item.system?.duracion ?? "")) return "exorcismo";
  return "duracion";
}

async function vencer(actor, item) {
  const tipo = item.getFlag(SISTEMA, "plazo")?.tipo ?? tipoPlazo(item);
  await item.setFlag(SISTEMA, "plazo.avisado", true);
  const whisper = ChatMessage.getWhisperRecipients("GM");
  if (tipo === "plaga") {
    const m = item.getFlag(SISTEMA, "plaga")?.mortalidad ?? 0;
    return ChatMessage.implementation.create({ whisper, speaker: ChatMessage.getSpeaker({ actor }),
      flags: { [SISTEMA]: { tipo: "plazo-plaga", itemUuid: item.uuid } },
      content: `<div class="pdr-tarjeta"><h3>Plazo: ${item.name}</h3><p>A ${actor.name} se le acaban los días de la plaga. Mortalidad ${m} %: con 1d100 igual o menor, muere. Se evita en un santuario o con una reliquia especial (en ese caso no pulses el botón).</p><div class="pdr-botones"><button type="button" data-pdr-mortalidad><i class="fa-solid fa-skull"></i> Tirar mortalidad (${m} %)</button></div></div>` });
  }
  if (tipo === "muerte") {
    await item.update({ "system.activa": false });
    return ChatMessage.implementation.create({ whisper, speaker: ChatMessage.getSpeaker({ actor }),
      flags: { [SISTEMA]: { tipo: "heridas", actorUuid: actor.uuid } },
      content: `<div class="pdr-tarjeta"><h3>Plazo: Herida letal de ${actor.name}</h3><p>Han pasado los minutos de la Herida letal: toca la tirada de muerte.</p><div class="pdr-botones"><button type="button" data-pdr-accion="muerte"><i class="fa-solid fa-skull-crossbones"></i> Tirada de muerte</button></div></div>` });
  }
  if (tipo === "tratamiento") return completarTratamiento(actor, item);
  if (tipo === "exorcismo") return tarjetaResumen(`Plazo: ${actor.name}`, [`Vence el plazo de «${item.name}» (${item.system.duracion}). El exorcismo debía hacerse antes de hoy.`]);
  await item.update({ "system.activa": false });
  return tarjetaResumen(`Termina: ${item.name}`, [`${actor.name}: se acaba la duración (${item.system.duracion}) y la aflicción se desactiva.`]);
}

async function revisarPlazos(ahora) {
  for (const a of game.actors.filter(x => x.type === "personaje" || x.type === "empleado")) {
    for (const i of a.items.filter(x => x.type === "afliccion" && x.system.activa)) {
      const p = i.getFlag(SISTEMA, "plazo");
      if (p?.fin && !p.avisado && p.fin <= ahora) await vencer(a, i);
    }
  }
  await revisarInfecciones(ahora);
  // Paga mensual de los empleados
  const mes = mesDe(ahora), anterior = game.settings.get(SISTEMA, "mesPagaIglesia");
  if (anterior === null || anterior === undefined || anterior < 0) return game.settings.set(SISTEMA, "mesPagaIglesia", mes);
  if (mes !== anterior) {
    await game.settings.set(SISTEMA, "mesPagaIglesia", mes);
    const emp = game.actors.filter(a => a.type === "empleado");
    if (emp.length) await tarjetaResumen("Comienza un nuevo mes: paga de los empleados", [
      "La paga se abona al comienzo de cada mes; las tareas especialmente peligrosas, terroríficas o arduas exigen un extra (p. 56).",
      ...emp.map(e => `${e.name}${e.system.contratante ? ` (contrata ${e.system.contratante})` : ""}: ${e.system.paga || "paga sin anotar"}.`)]);
  }
}

export function registrarPlazos() {
  game.settings.register(SISTEMA, "mesPagaIglesia", { scope: "world", config: false, type: Number, default: -1 });
  Hooks.on("preCreateItem", (item) => {
    if (item.type !== "afliccion" || !item.parent) return;
    const m = (item.system.duracion ?? "").match(/(\d+)\s*d[ií]as/i);
    if (!m) return;
    item.updateSource({ [`flags.${SISTEMA}.plazo`]: { fin: game.time.worldTime + Number(m[1]) * DIA, tipo: tipoPlazo(item), avisado: false } });
  });
  Hooks.on("updateWorldTime", (t) => { if (esGMActivo()) revisarPlazos(t); });
  Hooks.on("renderChatMessageHTML", (m, html) => {
    const b = html.querySelector?.("[data-pdr-mortalidad]");
    if (!b) return;
    if (!game.user.isGM) { b.remove(); return; }
    b.addEventListener("click", async () => {
      b.disabled = true;
      const item = await fromUuid(m.flags[SISTEMA]?.itemUuid);
      if (!item) return;
      const actor = item.parent, mort = item.getFlag(SISTEMA, "plaga")?.mortalidad ?? 0;
      const r = await new Roll("1d100").evaluate();
      const muere = r.total <= mort;
      if (!muere) await item.update({ "system.activa": false });
      await r.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `Mortalidad de la plaga (${mort} %)`,
        flags: { [SISTEMA]: { tipo: "plaga-mortalidad", muere } } });
      await tarjetaResumen(`${item.name}: ${actor.name}`, [muere ? `1d100 = ${r.total} ≤ ${mort}: <strong>${actor.name} muere</strong>.` : `1d100 = ${r.total} > ${mort}: sobrevive y la plaga remite.`]);
    });
  });
}
