/** Daño, armadura, Salud y Heridas (pp. 29-31). */
import { SISTEMA, PDR, etiquetaClave } from "../config.mjs";
import { tirarTablaHeridas, tiradaMuerte, tirarClave } from "./tirada.mjs";
import { extrasDemonios, esDemonio, desgastePlegaria, fuentes, tieneEspecial } from "../reglas/efectos.mjs";
import { tiene as tieneHab, botonesDano, danoExtraAngel } from "../reglas/especiales.mjs";

/** Pide una fórmula cuando el daño es «como su arma». */
async function pedirFormula(base) {
  return foundry.applications.api.DialogV2.prompt({
    window: { title: "Daño como su arma" },
    content: `<p>El daño de esta criatura depende de su arma (tablas de equipo).</p>
      <div class="form-group"><label>Fórmula de daño del arma</label><input type="text" name="f" value="1d10"></div>`,
    ok: { label: "Tirar", callback: (ev, button) => button.form.elements.f.value },
    rejectClose: false
  }).then(f => f ? base.replace("@arma", f) : null);
}

/** Fórmula con el daño adicional por nivel de poder del demonio (p. ej. «1d10» + 3 × «1d5»). */
export function formulaConNivel(base, porNivel, nivel) {
  if (!base) return base;
  if (!porNivel || !(nivel > 0)) return base;
  return `${base} + ${Array(nivel).fill(`(${porNivel})`).join(" + ")}`;
}

/** Cuántos objetivos o chorros tiene un poder según el nivel del demonio (uno más por cada nivel impar). */
export function textoExtraImpar(extraImpar, nivel) {
  if (!extraImpar) return "";
  const n = 1 + Math.ceil(Math.max(0, nivel || 0) / 2);
  const plural = { objetivo: "objetivos", chorro: "chorros" }[extraImpar] ?? extraImpar;
  return nivel > 0 ? `${n} ${n === 1 ? extraImpar : plural} (uno más por cada nivel impar; nivel ${nivel}).`
    : `1 ${extraImpar} (uno más por cada nivel impar del demonio).`;
}

/** Descripción breve de una salvación. */
export function textoSalvacion(salv) {
  if (!salv?.clave) return "";
  if (salv.clave === "desesperacion") return "El objetivo hace una tirada de desesperación.";
  const nombre = salv.clave.startsWith("azar:")
    ? "una salvación al azar entre " + salv.clave.slice(5).split(",").map(etiquetaClave).join(", ")
    : `${esSalvacion(salv.clave) ? "salvación" : "tirada"} de ${etiquetaClave(salv.clave)}`;
  const partes = [`El objetivo hace ${nombre}`];
  if (salv.dano === "mitad") partes.push("la mitad de daño si la supera");
  if (salv.dano === "fallo") partes.push("el daño solo se aplica si falla");
  let t = partes.join("; ") + ".";
  const fallo = [];
  if (salv.perdida) fallo.push(`pierde ${salv.perdida} de ${etiquetaClave(salv.perdidaClave)}`);
  if (salv.pesar) fallo.push(`+${salv.pesar} de Pesar`);
  if (salv.herida) fallo.push(`recibe una Herida (${salv.herida} en la tabla)`);
  if (salv.texto) fallo.push(salv.texto);
  if (fallo.length) t += ` Si falla: ${fallo.join("; ")}.`;
  return t;
}
export function esSalvacion(clave) { return !!(PDR.salvaciones[clave] || PDR.alterables[clave] || clave === "lealtad"); }

/**
 * Tira el daño de un arma (modo), un ataque o un poder y crea la tarjeta de chat.
 * datos: {nombre, dano, herida, ignoraPA, paExtra, especial, porNivel, nivel, extraImpar, objetivos, sangrado, salvacion}
 */
export async function tirarDano(actor, datos, { critico = false } = {}) {
  let formula = formulaConNivel(datos.dano || "", datos.porNivel, datos.nivel);
  if (!formula) return ui.notifications.warn("Este ataque no tiene fórmula de daño; aplica su efecto especial a mano.");
  const notas = [];
  // Ángel invocado: +1d10 por cada nivel par del invocador
  const extraAngel = danoExtraAngel(actor);
  if (extraAngel > 0) { formula = `${formula} + ${extraAngel}d10`; notas.push(`Nivel del invocador: +${extraAngel}d10.`); }
  if (formula.includes("@arma")) {
    // «Daño como su arma»: si la criatura lleva un arma (gente armada de los generadores), se usa su daño
    const arma = actor?.type === "criatura" ? (actor.items.find(i => i.type === "arma" && i.system.equipada) ?? actor.items.find(i => i.type === "arma")) : null;
    const modo = arma?.system.modos?.[0];
    if (modo?.dano) {
      formula = formula.replace("@arma", `(${modo.dano})`);
      notas.push(`Daño de su arma: ${arma.name} (${modo.dano}).`);
      if (!datos.herida && modo.herida) datos = { ...datos, herida: modo.herida };
    } else { formula = await pedirFormula(formula); if (!formula) return; }
  }
  // Contra demonios: plegarias Poder y Sagrado, reliquias y óleo matademonios (A2, A19)
  let hiereDemonios = false;
  const contraDemonio = [...game.user.targets].some(t => esDemonio(t.actor));
  if (actor && contraDemonio) {
    const extras = extrasDemonios(actor, datos.armaId ?? null);
    for (const x of extras) {
      if (x.formula) { formula += ` + ${x.formula}`; notas.push(`+${x.formula} contra demonios (${x.nombre}).`); }
      if (x.hiere) { hiereDemonios = true; notas.push(`${x.nombre}: puede herir a los demonios.`); }
      if (x.plegariaId) await desgastePlegaria(actor.items.get(x.plegariaId));
    }
  }
  const roll = await new Roll(formula).evaluate();
  const esp = (datos.especial || "").toLowerCase();
  if (esp.includes("se rompe si hace daño máximo")) {
    const max = (await new Roll(formula).evaluate({ maximize: true })).total;
    if (roll.total >= max) notas.push("¡Daño máximo: el arma se rompe!");
  }
  if (esp.includes("50 % de posibilidades de romperse")) {
    const r = await new Roll("1d100").evaluate();
    notas.push(r.total <= 50 ? `¡Se rompe al golpear! (d100: ${r.total})` : `No se rompe (d100: ${r.total}).`);
  }
  if (game.settings.get(SISTEMA, "localizacionGolpe")) {
    const r = await new Roll("1d10").evaluate();
    const zona = r.total === 1 ? "cabeza" : r.total <= 6 ? "torso" : { 7: "brazo izquierdo", 8: "brazo derecho", 9: "pierna izquierda", 10: "pierna derecha" }[r.total];
    notas.push(`Localización (1d10 = ${r.total}): ${zona}.`);
  }
  if (datos.ignoraPA) notas.push(`Ignora ${datos.ignoraPA} de PA.`);
  if (datos.paExtra) notas.push(`-${datos.paExtra} de PA extra a la armadura al golpear.`);
  if (datos.sangrado) notas.push(`Sangrado (${datos.sangrado}) si el daño supera la PA.`);
  const extra = textoExtraImpar(datos.extraImpar, datos.nivel);
  if (extra) notas.push(extra);
  if (datos.objetivos) notas.push(`Objetivos: ${datos.objetivos}.`);
  if (datos.salvacion?.clave) notas.push(textoSalvacion(datos.salvacion));
  if (datos.especial) notas.push(datos.especial);
  // Sin notas repetidas (el texto especial del arma puede repetir una nota ya generada, como «Ignora 2 de PA.»)
  const clave = (t) => String(t).toLowerCase().replace(/<[^>]+>/g, "").replace(/[\s.]+/g, " ").trim();
  const vistas = new Set();
  const unicas = notas.filter(n => !vistas.has(clave(n)) && vistas.add(clave(n)));
  notas.splice(0, notas.length, ...unicas);
  const herida = datos.herida || "";
  const salv = datos.salvacion?.clave ? datos.salvacion : null;
  const especiales = botonesDano(actor, datos);
  const content = `<div class="pdr-tarjeta pdr-dano">
    <header><img src="${actor?.img ?? "icons/svg/sword.svg"}"><div><h3>Daño: ${datos.nombre}</h3>
    <span class="pdr-sub">${formula}${herida ? " · " + (PDR.tiposHerida[herida] ?? herida) : ""}${critico ? " · ¡Crítico!" : ""}</span></div></header>
    <div class="pdr-total">${roll.total}</div>
    ${notas.length ? `<ul class="pdr-notas">${notas.map(n => `<li>${n}</li>`).join("")}</ul>` : ""}
    <div class="pdr-botones pdr-botones-principal">
      ${salv ? `<button type="button" class="pdr-principal" data-pdr-accion="salvacion"><i class="fa-solid fa-shield-heart"></i> Salvación de los objetivos y aplicar</button>`
        : `<button type="button" class="pdr-principal" data-pdr-accion="aplicar-dano"><i class="fa-solid fa-heart-pulse"></i> Aplicar a objetivos</button>`}
      <details class="pdr-desplegable"><summary>Más</summary><div class="pdr-menu">
        <span class="pdr-menu-grupo">Aplicar</span>
        ${salv ? `<button type="button" data-pdr-accion="aplicar-dano"><i class="fa-solid fa-heart-pulse"></i> Aplicar sin salvación</button>` : ""}
        <button type="button" data-pdr-accion="aplicar-dano" data-mitad="true"><i class="fa-solid fa-heart-circle-minus"></i> Aplicar la mitad</button>
        ${especiales.length ? `<span class="pdr-menu-grupo">Efectos del atacante</span>${especiales.join("")}` : ""}
      </div></details>
    </div></div>`;
  const chatData = {
    speaker: ChatMessage.getSpeaker({ actor }), content, rolls: [roll], sound: CONFIG.sounds.dice,
    flags: { [SISTEMA]: { tipo: "dano", actorUuid: actor?.uuid, nombre: datos.nombre, total: roll.total, herida, ignoraPA: datos.ignoraPA || 0, paExtra: datos.paExtra || 0, sangrado: datos.sangrado || 0, salvacion: salv, hiereDemonios } }
  };
  ChatMessage.implementation.applyRollMode(chatData, game.settings.get("core", "rollMode"));
  return ChatMessage.implementation.create(chatData);
}

/** Pregunta qué columna de la tabla de heridas usar cuando el tipo de daño no se conoce. */
export async function elegirColumna(pregunta = "¿Qué tipo de daño hizo caer la Salud a 0?") {
  const r = await foundry.applications.api.DialogV2.prompt({
    window: { title: "Tipo de daño" },
    content: `<div class="pdr-dialogo"><p>${pregunta}</p><div class="form-group"><select name="h">${Object.entries(PDR.tiposHerida).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div></div>`,
    ok: { label: "Aceptar", callback: (ev, b) => b.form.elements.h.value },
    rejectClose: false
  });
  return r || "contundente";
}

/** Armadura equipada de un personaje o empleado: {total, piezas, escudos}. */
function armaduraDe(actor) {
  const eq = actor.items.filter(i => i.type === "armadura" && i.system.equipada);
  const base = eq.reduce((s, a) => s + Math.max(0, a.system.pa.value), 0);
  return { piezas: eq.filter(a => !a.system.escudo), escudos: eq.filter(a => a.system.escudo), total: base, base };
}

/** ¿Es una criatura con el poder Invulnerabilidad (p. 64)? */
export function esInvulnerable(actor) {
  return actor?.type === "criatura" && actor.items.some(i => i.type === "poder" && /^invulnerab/i.test(i.name));
}

/**
 * Aplica daño a un actor. opciones: {total, herida, ignoraPA, paExtra, escudoAbsorbe, sinArmadura, sangrado, hiereDemonios}
 * Devuelve líneas de resumen.
 */
export async function aplicarDano(actor, { total, herida = "", ignoraPA = 0, paExtra = 0, escudoAbsorbe = false, sinArmadura = false, sangrado = 0, hiereDemonios = true }) {
  const lineas = [];
  const sys = actor.system;
  // Soberano Olvidado, «Cuerpo de piedra»: recibe el doble de daño de los ataques contundentes
  if (herida === "contundente" && tieneHab(actor, "Cuerpo de piedra")) { total *= 2; lineas.push(`${actor.name} (cuerpo de piedra) recibe el doble del daño contundente.`); }

  // Invulnerabilidad: solo las armas mejoradas (reliquias, cintas de oración, inscripciones, metales especiales u óleos) hieren a los demonios.
  if (!hiereDemonios && esInvulnerable(actor)) {
    lineas.push(`${actor.name} es <strong>invulnerable</strong> a las armas comunes: el golpe no le hace nada.`);
    return lineas;
  }

  // Flat Jack/Jane, «Enjambre protector» (1 Herida, 30 de Salud): hay que destruirlo antes de poder dañar al juramentado.
  // Respuesta del usuario: una sola ficha con dos reservas; el enjambre recibe la mitad del daño perforante y de sangrado.
  if (actor.type === "criatura" && tieneHab(actor, "Enjambre protector")) {
    const e = actor.getFlag(SISTEMA, "enjambre") ?? { salud: 30, max: 30, heridas: 0, destruido: false };
    if (!e.destruido) {
      let d = total;
      if (herida === "perforante" || sangrado > 0) { d = Math.floor(d / 2); lineas.push(`El enjambre protector recibe la mitad del daño ${herida === "perforante" ? "perforante" : "de sangrado"}: ${d}.`); }
      if (e.salud > 0) {
        e.salud = Math.max(0, e.salud - d);
        lineas.push(`Enjambre protector: ${d} de daño, Salud ${e.salud}/${e.max}.`);
        if (e.salud === 0 && e.heridas < 1) { e.heridas = 1; lineas.push("El enjambre recibe su Herida: el siguiente golpe lo destruye."); }
      } else { e.destruido = true; lineas.push(`<strong>El enjambre protector queda destruido.</strong> Ya se puede atacar a ${actor.name}.`); }
      await actor.setFlag(SISTEMA, "enjambre", e);
      return lineas;
    }
  }

  // Armadura: criaturas con PA propia; personajes y empleados con objetos equipados
  let pa = 0, pieza = null;
  if (actor.type === "criatura") {
    pa = sinArmadura ? 0 : Math.max(0, sys.pa.value - ignoraPA);
  } else {
    const arm = armaduraDe(actor);
    if (escudoAbsorbe && arm.escudos.length) {
      const esc = arm.escudos[0];
      await esc.update({ "system.pa.value": 0, "system.equipada": false });
      lineas.push(`${actor.name} absorbe todo el daño con ${esc.name}, que queda hecho astillas.`);
      return lineas;
    }
    pa = sinArmadura ? 0 : Math.max(0, arm.total + (actor.system.pa - arm.base) - ignoraPA);
    // Protección (plegaria escrita atada a una armadura equipada): desgaste cada golpe recibido (A1)
    if (!sinArmadura) for (const pl of actor.items.filter(i => i.type === "plegaria" && i.system.tipo === "escrita" && i.system.mods?.some(m => m.clave === "pa"))) {
      const v = actor.items.get(pl.system.vinculo);
      if (!pl.system.vinculo || v?.system.equipada) await desgastePlegaria(pl);
    }
    pieza = arm.piezas.filter(a => a.system.pa.value > 0).sort((a, b) => b.system.pa.value - a.system.pa.value)[0];
  }
  const dano = Math.max(0, total - pa);
  lineas.push(`${actor.name}: ${total} de daño − PA ${pa} = <strong>${dano}</strong>.`);

  // Desgaste: cada golpe exitoso quita 1 de PA (+ el extra del arma). El escudo no se desgasta.
  if (!sinArmadura) {
    let custodia = null;
    if (actor.type === "criatura" && sys.pa.value > 0 && tieneHab(actor, "Custodias mágicas")) {
      custodia = await tirarClave(actor, "instinto", { conDialogo: false, etiqueta: "Instinto: custodias mágicas" });
      if (custodia?.exito) lineas.push("Custodias mágicas: supera el Instinto y su PA no se degrada.");
    }
    if (actor.type === "criatura" && sys.pa.value > 0 && !custodia?.exito) {
      const nuevo = Math.max(0, sys.pa.value - 1 - paExtra);
      await actor.update({ "system.pa.value": nuevo });
      lineas.push(`Su PA baja a ${nuevo}.`);
    } else if (pieza) {
      const nuevo = Math.max(0, pieza.system.pa.value - 1 - paExtra);
      await pieza.update({ "system.pa.value": nuevo });
      lineas.push(`${pieza.name} pierde ${pieza.system.pa.value - nuevo} de PA (queda en ${nuevo}).`);
    }
  }

  // Sangrado del arma o ataque: solo si el daño supera la PA (confirmado por el usuario)
  if (sangrado && dano > 0 && actor.type === "personaje") {
    await actor.update({ "system.sangrado": (sys.sangrado ?? 0) + sangrado });
    lineas.push(`Sangrado +${sangrado} (total ${actor.system.sangrado}).`);
  }

  // Empleados: un impacto les causa una Herida
  if (actor.type === "empleado") {
    if (dano > 0) lineas.push(...await heridaEmpleado(actor));
    return lineas;
  }

  // Personajes y criaturas: primero la Salud; al llegar a 0, primera Herida (con tabla).
  // Con la Salud ya en 0, cualquier golpe es otra Herida directa (sin tabla).
  // Sin Heridas libres: tirada de muerte (personaje) o derrota (criatura).
  const hAct = sys.heridas.value, hMax = sys.heridas.max;
  const sinHueco = hAct >= hMax;
  if (sys.salud.value > 0) {
    if (dano <= 0) return lineas;
    const salud = sys.salud.value - dano;
    if (salud > 0) {
      await actor.update({ "system.salud.value": salud });
      lineas.push(`Salud: ${salud}/${sys.salud.max}.`);
      return lineas;
    }
    if (sinHueco) {
      await actor.update({ "system.salud.value": 0 });
      return lineas.concat(await sinHeridasLibres(actor));
    }
    await actor.update({ "system.salud.value": 0, "system.heridas.value": hAct + 1 });
    lineas.push(`Salud a 0: recibe su primera Herida (${hAct + 1}/${hMax}).`);
    const columna = herida || await elegirColumna();
    await tirarTablaHeridas({ actor, herida: columna, formula: "1d10", titulo: "Recibir una Herida",
      crearAfliccion: actor.type === "personaje", aplicarSangrado: actor.type === "personaje" });
    if (hAct + 1 >= hMax) lineas.push("Ya no puede recibir más Heridas: el siguiente golpe será fatal.");
    return lineas;
  }
  // Salud ya en 0: cualquier golpe es una Herida
  if (sinHueco) return lineas.concat(await sinHeridasLibres(actor));
  await actor.update({ "system.heridas.value": hAct + 1 });
  lineas.push(`Con la Salud a 0, el golpe le causa otra Herida (${hAct + 1}/${hMax}).`);
  if (hAct + 1 >= hMax) lineas.push("Ya no puede recibir más Heridas: el siguiente golpe será fatal.");
  return lineas;
}

async function heridaEmpleado(actor) {
  const h = actor.system.heridas.value + 1, hMax = actor.system.heridas.max;
  await actor.update({ "system.heridas.value": Math.min(h, hMax) });
  const l = [`${actor.name} recibe una Herida (${Math.min(h, hMax)}/${hMax}).`];
  if (h >= hMax) l.push("¡Ha agotado sus Heridas!");
  return l;
}

/**
 * Herida directa (golpe crítico, poder Herir, Aplastar…): ocupa una Herida y se tira en la tabla con la fórmula indicada.
 * No cambia la Salud. Sin Heridas libres: tirada de muerte o derrota.
 */
export async function recibirHerida(actor, { formula = "1d10", columna = "", titulo = "Recibir una Herida" } = {}) {
  if (actor.type === "empleado") return heridaEmpleado(actor);
  const hAct = actor.system.heridas.value, hMax = actor.system.heridas.max;
  if (hAct >= hMax) return sinHeridasLibres(actor);
  await actor.update({ "system.heridas.value": hAct + 1 });
  const col = columna || await elegirColumna(`¿Qué columna de la tabla de Heridas usa ${titulo.toLowerCase()} contra ${actor.name}?`);
  await tirarTablaHeridas({ actor, herida: col, formula, titulo: `${titulo}: ${actor.name}`,
    crearAfliccion: actor.type === "personaje", aplicarSangrado: actor.type === "personaje" });
  const l = [`${actor.name} recibe una Herida (${hAct + 1}/${hMax}).`];
  if (hAct + 1 >= hMax) l.push("Ya no puede recibir más Heridas: el siguiente golpe será fatal.");
  return l;
}

/** No puede recibir más Heridas: tirada de muerte (personaje) o derrota (criatura). */
async function sinHeridasLibres(actor) {
  if (actor.type === "personaje") {
    await tiradaMuerte(actor);
    return [`${actor.name} no puede recibir más Heridas: <strong>tirada de muerte</strong>.`];
  }
  await actor.toggleStatusEffect?.("dead", { active: true, overlay: true });
  return [`${actor.name} no puede recibir más Heridas: <strong>¡derrotado!</strong>`];
}

/** Objetivos marcados (o, si no hay, tokens seleccionados) que el usuario puede modificar. */
export function objetivosDelUsuario() {
  let objetivos = [...game.user.targets].map(t => t.actor).filter(Boolean);
  if (!objetivos.length) objetivos = canvas.tokens?.controlled.map(t => t.actor).filter(Boolean) ?? [];
  if (!objetivos.length) { ui.notifications.warn("Marca como objetivo o selecciona los tokens afectados."); return null; }
  const sinPermiso = objetivos.filter(a => !a.isOwner);
  if (sinPermiso.length) { ui.notifications.warn(`No tienes permiso para modificar a: ${sinPermiso.map(a => a.name).join(", ")}. Pide al Maestresala que lo aplique.`); return null; }
  return objetivos;
}

/** Diálogo común antes de aplicar daño: columna de heridas, armadura, escudo e invulnerabilidad. */
export async function opcionesAplicar(objetivos, { total, herida = "", titulo = "Aplicar daño", intro = "", hiereDemonios = false }) {
  // Custodia acerada (A15): evita 1d5 de daño una vez al día
  const custodias = objetivos.map(a => ({ a, t: a.items?.find(i => i.type === "tatuaje" && tieneMod(i, "custodiaAcerada") && !i.system.usadoHoy) })).filter(x => x.t);
  const hayEscudo = objetivos.some(a => a.items?.some(i => i.type === "armadura" && i.system.escudo && i.system.equipada));
  const invulnerables = objetivos.filter(esInvulnerable);
  const content = `<div class="pdr-dialogo">${intro}<p>Daño: <strong>${total}</strong>${herida ? ` (${PDR.tiposHerida[herida] ?? herida})` : ""} a ${objetivos.map(a => a.name).join(", ")}.</p>
    <div class="form-group"><label>Tipo de herida si la Salud llega a 0</label><select name="herida">${Object.entries(PDR.tiposHerida).map(([k, l]) => `<option value="${k}" ${k === (herida || "contundente") ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <div class="form-group"><label>Ignorar toda la armadura</label><input type="checkbox" name="sinArmadura"></div>
    ${hayEscudo ? `<div class="form-group"><label>El escudo absorbe todo el daño (se destruye)</label><input type="checkbox" name="escudo"></div>` : ""}
    ${invulnerables.length ? `<p class="pdr-aviso">${invulnerables.map(a => a.name).join(", ")}: invulnerable a las armas comunes.</p>
      <div class="form-group"><label>El arma o ataque puede herir demonios (reliquia, cinta de oración, inscripción santificada, metal especial, óleo matademonios o poder sobrenatural)</label><input type="checkbox" name="hiere" ${hiereDemonios ? "checked" : ""}></div>` : ""}
    ${custodias.map(x => `<div class="form-group"><label>${x.a.name}: usar Custodia acerada (−1d5 de daño, una vez al día)</label><input type="checkbox" name="custodia-${x.a.id}"></div>`).join("")}</div>`;
  const r = await foundry.applications.api.DialogV2.wait({
    window: { title: titulo }, content, rejectClose: false,
    buttons: [{ action: "ok", label: "Aplicar", default: true, callback: (ev, b) => ({ herida: b.form.elements.herida.value, sinArmadura: b.form.elements.sinArmadura.checked, escudoAbsorbe: b.form.elements.escudo?.checked ?? false, hiereDemonios: b.form.elements.hiere ? b.form.elements.hiere.checked : true,
        custodias: custodias.filter(x => b.form.elements[`custodia-${x.a.id}`]?.checked).map(x => ({ actorId: x.a.id, itemId: x.t.id })) }) },
      { action: "cancelar", label: "Cancelar" }]
  });
  return (!r || r === "cancelar") ? null : r;
}

function tieneMod(item, clave) { return item.system.mods?.some(m => m.clave === clave); }

/** Resta Custodia acerada al daño de un actor si se marcó. Devuelve {total, linea}. */
export async function aplicarCustodia(actor, total, op) {
  const c = op?.custodias?.find(x => x.actorId === actor.id);
  if (!c || total <= 0) return { total, linea: null };
  const t = actor.items.get(c.itemId);
  const r = await new Roll("1d5").evaluate();
  await t?.update({ "system.usadoHoy": true });
  return { total: Math.max(0, total - r.total), linea: `${actor.name}: Custodia acerada evita ${r.total} de daño (1d5).` };
}

/** Aplica el daño de una tarjeta a los objetivos o tokens seleccionados. */
export async function aplicarDanoDesdeMensaje(mensaje, { mitad = false, doble = false } = {}) {
  const f = mensaje.flags?.[SISTEMA];
  if (!f?.tipo) return;
  const objetivos = objetivosDelUsuario();
  if (!objetivos) return;
  const total = mitad ? Math.floor(f.total / 2) : doble ? f.total * 2 : f.total;
  const op = await opcionesAplicar(objetivos, { total, herida: f.herida, hiereDemonios: !!f.hiereDemonios });
  if (!op) return;
  const resumen = [];
  for (const a of objetivos) {
    const cu = await aplicarCustodia(a, total, op);
    if (cu.linea) resumen.push(cu.linea);
    resumen.push(...await aplicarDano(a, { total: cu.total, herida: op.herida, ignoraPA: f.ignoraPA, paExtra: f.paExtra, sangrado: f.sangrado, escudoAbsorbe: op.escudoAbsorbe, sinArmadura: op.sinArmadura, hiereDemonios: op.hiereDemonios }));
  }
  return tarjetaResumen("Daño aplicado", resumen);
}

export function tarjetaResumen(titulo, lineas) {
  return ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker(), content: `<div class="pdr-tarjeta"><h3>${titulo}</h3><ul class="pdr-notas">${lineas.map(l => `<li>${l}</li>`).join("")}</ul></div>` });
}

/** Aplica el sangrado acumulado de un personaje (en combate, por asalto). Con la Salud a 0 causa Herida (confirmado). */
export async function aplicarSangrado(actor) {
  const n = actor.system.sangrado ?? 0;
  if (!n) return;
  const lineas = await aplicarDano(actor, { total: n, herida: "", sinArmadura: true });
  return ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="pdr-tarjeta"><h3>Sangrado (${n})</h3><ul class="pdr-notas">${lineas.map(l => `<li>${l}</li>`).join("")}</ul></div>` });
}
