/** Botones de las tarjetas de chat y acciones de combate. */
import { SISTEMA } from "../config.mjs";
import { tiradaDesesperacion, tirarTablaHeridas, tiradaMuerte, revelarMuerte, salvacionMuerte, tirarClave } from "../dice/tirada.mjs";
import { tirarDano, aplicarDanoDesdeMensaje, aplicarSangrado, elegirColumna } from "../dice/dano.mjs";
import { resolverSalvacion, heridaAObjetivos, golpeCritico } from "../dice/accion.mjs";
import { ejecutarAccion, curar, objetivosOPropio, miedoEspectadores, crearCriatura } from "../reglas/objetos.mjs";
import { desgastePlegaria } from "../reglas/efectos.mjs";
import { tarjetaResumen } from "../dice/dano.mjs";

export function registrarChat() {
  Hooks.on("renderChatMessageHTML", (mensaje, html) => {
    html.querySelectorAll("[data-pdr-accion]").forEach(b => b.addEventListener("click", ev => accion(ev, mensaje)));
  });
}

async function accion(ev, mensaje) {
  ev.preventDefault();
  const b = ev.currentTarget;
  const acc = b.dataset.pdrAccion;
  const f = mensaje.flags?.[SISTEMA] ?? {};
  const actor = f.actorUuid ? await fromUuid(f.actorUuid) : null;
  const item = f.contexto?.itemId ? actor?.items.get(f.contexto.itemId) : null;
  const necesitaDueno = ["dano", "critica", "desesperacion", "muerte", "salvacion-muerte", "sangrado", "dano-extra", "objeto", "desgaste", "custodia-sangrante"];
  if (necesitaDueno.includes(acc) && actor && !actor.isOwner) return ui.notifications.warn("Solo el propietario de este actor o el Maestresala pueden usar este botón.");

  switch (acc) {
    case "dano": {
      const datos = actor?.datosDano(f.contexto?.itemId, f.contexto?.modoIdx ?? 0);
      if (!datos) return ui.notifications.warn("No se encuentra el arma o ataque de esta tirada.");
      if (f.contexto?.nivel !== undefined) datos.nivel = f.contexto.nivel;
      return tirarDano(actor, datos, { critico: b.dataset.critico === "true" });
    }
    case "critica": {
      const datos = actor?.datosDano(f.contexto?.itemId, f.contexto?.modoIdx ?? 0);
      const herida = datos?.herida || "";
      const hecho = await golpeCritico(herida);
      if (hecho !== null) return;
      // Sin objetivos marcados: solo se tira en la tabla
      return tirarTablaHeridas({ herida: herida || await elegirColumna("¿Qué columna de la tabla usa el golpe crítico?"), formula: "1d5", titulo: "Golpe crítico: aplica al adversario (marca el objetivo para anotarlo)" });
    }
    case "salvacion": return resolverSalvacion(mensaje);
    case "herida-golpe":
      if (!item) return ui.notifications.warn("No se encuentra el ataque de esta tarjeta.");
      return heridaAObjetivos(item);
    case "dano-extra":
      if (!item) return ui.notifications.warn("No se encuentra el ataque de esta tarjeta.");
      return tirarDano(actor, { nombre: `${item.name}: ${item.system.danoExtraTexto || "daño adicional"}`, dano: item.system.danoExtra, herida: item.system.herida });
    case "desesperacion": return tiradaDesesperacion(actor);
    case "aplicar-dano": return aplicarDanoDesdeMensaje(mensaje, { mitad: b.dataset.mitad === "true" });
    case "muerte": return tiradaMuerte(actor);
    case "revelar-muerte":
      if (!game.user.isGM) return ui.notifications.warn("Solo el Maestresala puede revelar la tirada de muerte.");
      return revelarMuerte(actor, Number(b.dataset.n));
    case "salvacion-muerte": return salvacionMuerte(actor);
    case "sangrado": return aplicarSangrado(actor);
    case "objeto": {
      const it = f.itemUuid ? await fromUuid(f.itemUuid) : null;
      if (!it) return ui.notifications.warn("El objeto ya no existe.");
      return ejecutarAccion(it, Number(b.dataset.i));
    }
    case "desgaste": {
      const it = f.itemUuid ? await fromUuid(f.itemUuid) : null;
      return it ? desgastePlegaria(it) : null;
    }
    case "curar": {
      const l = [];
      for (const t of objetivosOPropio(actor)) l.push(await curar(t, b.dataset.formula, { fuente: "cuidados" }));
      return l.length ? tarjetaResumen("Curación", l) : null;
    }
    case "detener-sangrado": {
      const l = [];
      for (const t of objetivosOPropio(actor)) if (t.system.sangrado !== undefined) { await t.update({ "system.sangrado": 0 }); l.push(`${t.name}: sangrado detenido.`); }
      return l.length ? tarjetaResumen("Sangrado", l) : null;
    }
    case "custodia-sangrante": {
      // Custodia sangrante (A16): salvación de Cuerpo; si la pasa, el sangrado baja en 1
      const r = await tirarClave(actor, "cuerpo", { etiqueta: "Custodia sangrante: salvación de Cuerpo" });
      if (r?.exito && actor.system.sangrado > 0) { await actor.update({ "system.sangrado": actor.system.sangrado - 1 }); return tarjetaResumen("Custodia sangrante", [`${actor.name}: sangrado −1 (queda ${actor.system.sangrado}).`]); }
      return;
    }
    case "miedo-angel": return miedoEspectadores(Number(b.dataset.fe), b.dataset.d === "true");
    case "crear-criatura":
      if (!game.user.isGM && !game.user.can("ACTOR_CREATE")) return ui.notifications.warn("Solo el Maestresala puede crear la ficha.");
      return crearCriatura(b.dataset.nombre, f.tipo === "invocacion" && f.actorUuid ? fromUuidSync(f.actorUuid) : null);
    case "tabla": {
      const pack = game.packs.get(`${SISTEMA}.tablas`);
      const e = pack ? (await pack.getIndex()).find(x => x.name === b.dataset.nombre) : null;
      const tabla = e ? await pack.getDocument(e._id) : game.tables.getName(b.dataset.nombre);
      if (!tabla) return ui.notifications.warn(`No se encuentra la tabla «${b.dataset.nombre}».`);
      return tabla.draw();
    }
    case "dano-libre": {
      const r = await new Roll(b.dataset.formula).evaluate();
      return r.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: b.dataset.nombre });
    }
  }
}

/**
 * Al empezar el turno de un personaje con sangrado: se aplica solo (ajuste «sangradoAutomatico»)
 * o el Maestresala recibe un aviso con botón. Si el personaje lleva el tatuaje Custodia sangrante,
 * siempre se avisa, para que pueda intentar la salvación antes de sangrar.
 */
const sangradoHecho = new Set();
export function registrarSangrado() {
  Hooks.on("updateCombat", async (combate, cambios, opciones) => {
    if (!game.user.isActiveGM || !("turn" in cambios || "round" in cambios)) return;
    if (!game.settings.get(SISTEMA, "avisoSangrado")) return;
    if (opciones?.direction === -1) return; // retroceder un turno no vuelve a sangrar
    const c = combate.combatant;
    const actor = c?.actor;
    const n = actor?.system?.sangrado ?? 0;
    if (!actor || actor.type !== "personaje" || !n) return;
    const marca = `${combate.id}.${combate.round}.${c.id}`;
    if (sangradoHecho.has(marca)) return;
    sangradoHecho.add(marca);
    const custodia = actor.items.some(i => i.type === "tatuaje" && /custodia sangrante/i.test(i.name));
    if (game.settings.get(SISTEMA, "sangradoAutomatico") && !custodia) return aplicarSangrado(actor);
    ChatMessage.implementation.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="pdr-tarjeta"><header><img src="${actor.img}"><div><h3>${actor.name} sangra</h3><span class="pdr-sub">Sangrado (${n}): pierde ${n} de Salud este asalto${actor.system.salud.value <= 0 ? " (con la Salud a 0, causa una Herida)" : ""}.</span></div></header>
        <div class="pdr-botones"><button type="button" data-pdr-accion="sangrado"><i class="fa-solid fa-droplet"></i> Aplicar sangrado (${n})</button>
        ${custodia ? `<button type="button" data-pdr-accion="custodia-sangrante"><i class="fa-solid fa-shield-halved"></i> Custodia sangrante (Cuerpo)</button>` : ""}</div></div>`,
      flags: { [SISTEMA]: { tipo: "sangrado", actorUuid: actor.uuid } }
    });
  });
}

/** Menú contextual del tracker de combate: acciones de combate de la p. 29. */
export function registrarMenuCombate() {
  Hooks.on("getCombatTrackerEntryContext", (app, entradas) => {
    const combatiente = (li) => game.combat?.combatants.get(li.dataset.combatantId ?? li.closest?.("[data-combatant-id]")?.dataset.combatantId);
    entradas.unshift(
      {
        name: "Aguantar ataque (actúa primero el asalto siguiente)", icon: '<i class="fa-solid fa-hand"></i>',
        condition: li => !!combatiente(li)?.isOwner,
        callback: async li => {
          const c = combatiente(li);
          await c.setFlag(SISTEMA, "aguantar", true);
          ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor: c.actor }), content: `<div class="pdr-tarjeta"><p>${c.name} aguanta el ataque: atacará primero en el siguiente asalto.</p></div>` });
        }
      },
      {
        name: "Apuntar ((V) al siguiente ataque a distancia)", icon: '<i class="fa-solid fa-crosshairs"></i>',
        condition: li => !!combatiente(li)?.actor?.isOwner,
        callback: async li => {
          const c = combatiente(li);
          await c.actor.setFlag(SISTEMA, "apuntando", true);
          ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor: c.actor }), content: `<div class="pdr-tarjeta"><p>${c.name} apunta: su siguiente tirada de Combate a distancia tendrá (V).</p></div>` });
        }
      },
      {
        name: "Sorpresa (salvación de Miedo)", icon: '<i class="fa-solid fa-ghost"></i>',
        condition: li => !!combatiente(li)?.actor?.isOwner,
        callback: async li => {
          const c = combatiente(li);
          const r = await tirarClave(c.actor, "miedo", { etiqueta: "Sorpresa: salvación de Miedo" });
          if (r && !r.exito) ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor: c.actor }), content: `<div class="pdr-tarjeta"><h3>¡Sorprendido!</h3><p>${c.name} no puede actuar durante el primer asalto de combate.</p></div>` });
        }
      }
    );
  });
}
