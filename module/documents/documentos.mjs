/** Clases de documento: actor, objeto y combate. */
import { SISTEMA, PDR, nivelPorPX } from "../config.mjs";
import { tiradaPorcentual, dialogoTirada, tirarClave, tirarHabilidad, textoOpciones } from "../dice/tirada.mjs";
import { usarObjeto } from "../reglas/objetos.mjs";
import { usarAccion, tieneMecanica, nivelDe } from "../dice/accion.mjs";
import { tiene as tieneHab, atacaPrimero } from "../reglas/especiales.mjs";
import { bonoHabilidad } from "../reglas/heridas.mjs";
import { fotoInicial, finDelCombate } from "../apps/fincombate.mjs";

export class PeregrinosActor extends Actor {
  /** Ajustes del token por defecto. */
  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;
    if (data.prototypeToken) return; // Importado de un compendio o duplicado: se respeta su token.
    const proto = {};
    if (this.type === "personaje") Object.assign(proto, { actorLink: true, disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY, bar1: { attribute: "salud" }, bar2: { attribute: "pesar" }, sight: { enabled: true } });
    if (this.type === "empleado") Object.assign(proto, { actorLink: true, disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY, bar1: { attribute: "heridasRestantes" } });
    if (this.type === "criatura") Object.assign(proto, { disposition: CONST.TOKEN_DISPOSITIONS.HOSTILE, bar1: { attribute: "salud" }, bar2: { attribute: "pa" } });
    this.updateSource({ prototypeToken: proto });
  }

  /** Detecta subidas de nivel al ganar PX (p. 47). */
  async _preUpdate(changes, options, user) {
    if ((await super._preUpdate(changes, options, user)) === false) return false;
    if (this.type !== "personaje") return;
    const px = foundry.utils.getProperty(changes, "system.px");
    if (px === undefined) return;
    const nivelActual = this.system.nivel;
    const nuevo = nivelPorPX(px);
    if (nuevo > nivelActual) {
      let pm = 0;
      for (const fila of PDR.niveles) if (fila.nivel > nivelActual && fila.nivel <= nuevo) pm += fila.pm;
      foundry.utils.setProperty(changes, "system.nivel", nuevo);
      foundry.utils.setProperty(changes, "system.pm", (this.system.pm ?? 0) + pm);
      options.pdrSubida = { nivel: nuevo, pm };
    }
  }

  _onUpdate(changes, options, userId) {
    super._onUpdate(changes, options, userId);
    if (options.pdrSubida && userId === game.user.id) {
      const { nivel, pm } = options.pdrSubida;
      ChatMessage.implementation.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        content: `<div class="pdr-tarjeta pdr-nivel"><h3>¡${this.name} sube al nivel ${nivel}!</h3>
          <p>Obtiene <strong>${pm} PM</strong>. Con 1 PM: +1 a un atributo o salvación (máx. 5 por nivel; atributos hasta 90, salvaciones hasta 80; no Resolución ni Fe). 10 PM: un segmento de habilidad. 5 PM: +2 a la Salud máxima. Usa el botón «Gastar PM» de la ficha.</p></div>`
      });
    }
  }

  tirar(clave, opciones = {}) { return tirarClave(this, clave, opciones); }

  /** Ataque con un arma (personaje o empleado). */
  async atacarConArma(arma, modoIdx = 0) {
    const modo = arma.system.modos[modoIdx] ?? arma.system.modos[0];
    if (!modo) return ui.notifications.warn("Esta arma no tiene modos de ataque.");
    const esPJ = this.type === "personaje";
    const objs = [...game.user.targets].map(t => t.actor).filter(Boolean);
    // Saffright, «Debate enérgico»: se le ataca con Presencia (+ Regatear o Diplomacia) en lugar de Combate
    const debate = esPJ && objs.some(a => tieneHab(a, "Debate enérgico"));
    // Templario de las Borlas, «Derecho a fanfarronear»: el Maestresala tira en secreto y anuncia éxito
    const fanfarron = objs.some(a => tieneHab(a, "Derecho a fanfarronear"));
    const piedra = objs.some(a => tieneHab(a, "Cuerpo de piedra"));
    const claveAtq = debate ? "presencia" : "combate";
    const valor = debate ? this.system.atributos.presencia.value : esPJ ? this.system.atributos.combate.value : this.type === "criatura" ? this.system.combate : this.system.combate.value;
    if (valor === null || valor === undefined) return ui.notifications.warn(`${this.name} no tiene valor de Combate.`);
    // Apuntar (p. 29): (V) a la siguiente tirada de Combate a distancia
    const apunta = modo.distancia && this.getFlag(SISTEMA, "apuntando");
    const opciones = await dialogoTirada({
      actor: this, titulo: `Ataque: ${arma.name}${arma.system.modos.length > 1 ? " · " + modo.nombre : ""}${debate ? " (Presencia: debate enérgico)" : ""}`, clave: claveAtq,
      permitirHabilidad: esPJ, habilidadId: this.getFlag(SISTEMA, `habArma.${arma.id}`) ?? null, modoInicial: apunta ? "ventaja" : "",
      extraHTML: `${debate ? `<p class="pdr-aviso">Debate enérgico: se ataca con Presencia; puedes sumar Regatear o Diplomacia.</p>` : ""}${fanfarron ? `<p class="pdr-aviso">Derecho a fanfarronear: el Maestresala tira en secreto.</p>` : ""}${apunta ? `<p class="pdr-aviso">Ha apuntado el asalto anterior: (V).</p>` : ""}<p class="pdr-aviso">${arma.system.especial || ""}</p>`,
      contextoMods: { cuerpoACuerpo: !modo.distancia, tipo: "atributo" }
    });
    if (!opciones) return;
    if (apunta) await this.unsetFlag(SISTEMA, "apuntando");
    if (esPJ) await this.setFlag(SISTEMA, `habArma.${arma.id}`, opciones.habilidadId || null);
    const hab = opciones.habilidadId ? this.items.get(opciones.habilidadId) : null;
    const bono = bonoHabilidad(this, hab);
    const res = await tiradaPorcentual({
      actor: this, clave: claveAtq, objetivo: valor + bono + (opciones.modificador || 0), ...(fanfarron ? { rollMode: "blindroll" } : {}),
      etiqueta: `Ataque: ${arma.name}`, modo: opciones.modo, habilidad: hab ? { nombre: hab.name, bono } : null, tipo: "combate",
      contexto: { ataque: true, itemId: arma.id, modoIdx },
      falloAutomatico: !!opciones.falloAutomatico,
      flavor: `${modo.nombre} · ${modo.dano} ${PDR.tiposHerida[modo.herida] ?? ""}${textoOpciones(opciones) ? " · " + textoOpciones(opciones) : ""}`
    });
    if (fanfarron) await ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor: this }), content: `<div class="pdr-tarjeta"><h3>Ataque: ${arma.name}</h3><p>¡El ataque contra el Templario de las Borlas tiene éxito!</p></div>` });
    if (piedra && res?.resultado === "pifia") await ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor: this }), content: `<div class="pdr-tarjeta"><h3>Cuerpo de piedra</h3><p>Pifia contra el Soberano Olvidado: <strong>${arma.name} se rompe</strong>.</p></div>` });
    return res;
  }

  /** Ataque o poder de criatura (objeto «ataque» o «poder» con mecánica). */
  async atacarCriatura(ataque) { return usarAccion(this, ataque); }

  /** Datos de daño de un objeto (arma, ataque o poder) para la tarjeta de daño. */
  datosDano(itemId, modoIdx = 0) {
    const item = this.items.get(itemId);
    if (!item) return null;
    const clon = (x) => x?.clave ? foundry.utils.deepClone(x) : null;
    if (item.type === "arma") {
      const m = item.system.modos[modoIdx] ?? item.system.modos[0];
      return { nombre: `${item.name}${item.system.modos.length > 1 ? " (" + m.nombre + ")" : ""}`, dano: m.dano, herida: m.herida, ignoraPA: m.ignoraPA, paExtra: m.paExtra,
        sangrado: m.sangrado || 0, salvacion: clon(m.salvacion), especial: item.system.especial, armaId: item.id };
    }
    if (item.type === "ataque" || item.type === "poder") {
      const s = item.system;
      return { nombre: item.name, dano: s.dano, herida: s.herida, ignoraPA: s.ignoraPA, paExtra: s.paExtra, porNivel: s.porNivel, nivel: nivelDe(this),
        extraImpar: s.extraImpar, objetivos: s.objetivos, sangrado: s.sangrado, salvacion: clon(s.salvacion), especial: s.especial ?? "" };
    }
    return null;
  }
}

export class PeregrinosItem extends Item {
  /** Acción principal al pulsar el objeto en la ficha. */
  async usar(opciones = {}) {
    const actor = this.actor;
    switch (this.type) {
      case "arma": return actor?.atacarConArma(this, opciones.modoIdx ?? 0);
      case "ataque": return actor ? usarAccion(actor, this) : this.mostrar();
      case "poder": return actor && tieneMecanica(this) ? usarAccion(actor, this) : this.mostrar();
      case "habilidad": return actor ? tirarHabilidad(actor, this) : null;
      default: return usarObjeto(this);
    }
  }

  /** Muestra el objeto en el chat. */
  async mostrar() {
    const desc = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.system.descripcion ?? "", { relativeTo: this });
    const extra = this.system.efecto ? `<p><strong>Efecto:</strong> ${this.system.efecto}</p>` : (this.system.poder ? `<p><strong>Poder:</strong> ${this.system.poder}</p>` : "");
    const content = `<div class="pdr-tarjeta"><header><img src="${this.img}"><div><h3>${this.name}</h3></div></header>${extra}<div class="pdr-desc">${desc}</div>
      </div>`;
    return ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor: this.actor }), content });
  }
}

/** Combate: iniciativa por tirada de Agilidad (p. 29). */
export class PeregrinosCombat extends Combat {
  async rollInitiative(ids, { updateTurn = true } = {}) {
    ids = typeof ids === "string" ? [ids] : ids;
    const updates = [];
    for (const id of ids) {
      const c = this.combatants.get(id);
      if (!c?.isOwner) continue;
      const actor = c.actor;
      let ini = 20;
      if (actor?.type === "personaje" || actor?.type === "empleado") {
        // Empleados: el Instinto sustituye a la Agilidad (p. 56)
        const clave = actor.type === "personaje" ? "agilidad" : "instinto";
        const valor = actor.type === "personaje" ? actor.system.atributos.agilidad.value : actor.system.instinto.value;
        const r = await tiradaPorcentual({
          actor, clave, objetivo: valor, etiqueta: `Iniciativa (${actor.type === "personaje" ? "Agilidad" : "Instinto"})`, tipo: "atributo", aplicarPesar: false, conDesesperacion: false,
          flavor: "Con éxito actúa antes que el enemigo; si falla, después.", modo: "normal"
        });
        ini = r.exito ? 30 : 10;
      }
      updates.push({ _id: id, initiative: ini });
    }
    if (!updates.length) return this;
    const actualId = this.combatant?.id;
    await this.updateEmbeddedDocuments("Combatant", updates);
    // Mientras se espera la iniciativa de grupo, el turno lo coloca el Maestresala cuando han tirado todos
    if (updateTurn && actualId && game.user.isGM && !this.getFlag(SISTEMA, "esperandoIniciativa")) {
      const turno = this.turns.findIndex(t => t.id === actualId);
      if (turno >= 0 && turno !== this.turn) await this.update({ turn: turno });
    }
    return this;
  }

  /** Comenzar combate: iniciativa de grupo (ajuste «iniciativaGrupo»). */
  async startCombat() {
    if (game.user.isGM) await this.setFlag(SISTEMA, "fotoInicial", fotoInicial(this));
    if (game.user.isGM && game.settings.get(SISTEMA, "iniciativaGrupo")) await this.iniciativaGrupo();
    return super.startCombat();
  }

  /** «Terminar combate»: resumen con casillas (heridas sin atender, retiradas, efectos, derrotados) en lugar de la confirmación. */
  async endCombat() {
    if (!game.user.isGM || game.settings.get(SISTEMA, "nivelAutomatizacion") === "minima") return super.endCombat();
    await finDelCombate(this);
    return this;
  }

  /**
   * Criaturas: 20 (actúan tras quien supera la Agilidad). Empleados: tiran Instinto solos.
   * Personajes: si su jugador está conectado, le llega una tarjeta para tirar; si no, tira el sistema.
   */
  async iniciativaGrupo() {
    const pendientes = this.combatants.filter(c => c.initiative == null);
    if (!pendientes.length) return;
    const fijos = [], autos = [], porJugador = new Map();
    for (const c of pendientes) {
      const a = c.actor;
      if (a?.type === "personaje") {
        const jugadores = game.users.filter(u => !u.isGM && u.active && a.testUserPermission(u, "OWNER"));
        if (!jugadores.length) { autos.push(c.id); continue; }
        for (const u of jugadores) { if (!porJugador.has(u.id)) porJugador.set(u.id, []); porJugador.get(u.id).push(c); }
      } else if (a?.type === "empleado") autos.push(c.id);
      else fijos.push({ _id: c.id, initiative: atacaPrimero(a) ? 30 : 20 });
    }
    if (porJugador.size) await this.setFlag(SISTEMA, "esperandoIniciativa", true);
    if (fijos.length) await this.updateEmbeddedDocuments("Combatant", fijos);
    if (autos.length) await this.rollInitiative(autos, { updateTurn: false });
    const gms = game.users.filter(u => u.isGM).map(u => u.id);
    for (const [uid, lista] of porJugador) {
      await ChatMessage.implementation.create({
        whisper: [uid, ...gms],
        content: `<div class="pdr-tarjeta pdr-peticion"><h3>¡Combate! Tirad iniciativa</h3>
          <p>${lista.map(c => c.name).join(", ")}: tirada de Agilidad. Con éxito actúa antes que el enemigo; si falla, después.</p>
          <div class="pdr-botones"><button type="button" data-pdr-iniciativa data-combate="${this.id}" data-combatientes="${lista.map(c => c.id).join(",")}"><i class="fa-solid fa-person-running"></i> Tirar iniciativa</button></div></div>`,
        flags: { [SISTEMA]: { tipo: "peticion-iniciativa" } }
      });
    }
  }

  /** Aguantar ataque (p. 29): al empezar el asalto siguiente actúa primero, como si hubiera pasado la tirada de Agilidad. */
  async _onStartRound(context) {
    await super._onStartRound?.(context);
    if (!game.user.isActiveGM) return;
    const updates = this.combatants.filter(c => c.getFlag(SISTEMA, "aguantar")).map(c => ({ _id: c.id, initiative: 30, [`flags.${SISTEMA}.-=aguantar`]: null }));
    if (updates.length) {
      await this.updateEmbeddedDocuments("Combatant", updates);
      ChatMessage.implementation.create({ content: `<div class="pdr-tarjeta"><h3>Aguantar ataque</h3><p>${updates.map(u => this.combatants.get(u._id)?.name).join(", ")} actúa${updates.length > 1 ? "n" : ""} primero este asalto.</p></div>` });
    }
  }
}


/** Iniciativa de grupo: botón de la tarjeta y comienzo del asalto cuando han tirado todos. */
export function registrarIniciativaGrupo() {
  Hooks.on("renderChatMessageHTML", (mensaje, html) => {
    const b = html.querySelector?.("[data-pdr-iniciativa]");
    if (!b) return;
    b.addEventListener("click", async (ev) => {
      ev.preventDefault();
      const combate = game.combats.get(b.dataset.combate);
      if (!combate) return ui.notifications.warn("Ese combate ya no existe.");
      const ids = b.dataset.combatientes.split(",").filter(id => { const c = combate.combatants.get(id); return c?.isOwner && c.initiative == null; });
      if (!ids.length) return ui.notifications.info("La iniciativa ya está tirada.");
      await combate.rollInitiative(ids, { updateTurn: false });
    });
  });
  Hooks.on("updateCombatant", async (c, cambios) => {
    if (!game.user.isActiveGM || !("initiative" in cambios)) return;
    const combate = c.parent;
    if (!combate?.getFlag(SISTEMA, "esperandoIniciativa") || combate.combatants.some(x => x.initiative == null)) return;
    await combate.update({ turn: 0, [`flags.${SISTEMA}.-=esperandoIniciativa`]: null });
    ChatMessage.implementation.create({ content: `<div class="pdr-tarjeta"><p>Han tirado todos la iniciativa: empieza el asalto ${combate.round} con ${combate.combatant?.name ?? "el primero"}.</p></div>` });
  });
}


/**
 * Bestiario listo para la escena: el token de una criatura sale con la barra 1 en Salud y la 2 en PA y,
 * si no es amistoso, entra con iniciativa 20 en el combate ya empezado de esa escena. La actitud se respeta
 * tal como viene del bestiario (demonios y humanos hostiles, animales neutrales, ángeles amistosos);
 * una criatura creada a mano en el mundo nace hostil.
 */
export function registrarBestiarioEscena() {
  Hooks.on("preCreateToken", (token, datos) => {
    const actor = token.actor ?? game.actors.get(datos.actorId);
    if (actor?.type !== "criatura") return;
    token.updateSource({ bar1: { attribute: "salud" }, bar2: { attribute: "pa" }, displayBars: CONST.TOKEN_DISPLAY_MODES.OWNER_HOVER });
  });
  Hooks.on("createToken", async (token, opciones, userId) => {
    if (userId !== game.user.id || !game.user.isGM) return;
    if (token.actor?.type !== "criatura" || token.disposition === CONST.TOKEN_DISPOSITIONS.FRIENDLY) return;
    const combate = game.combats.find(c => c.started && c.scene?.id === token.parent?.id);
    if (!combate || combate.combatants.some(c => c.tokenId === token.id)) return;
    await combate.createEmbeddedDocuments("Combatant", [{ tokenId: token.id, sceneId: token.parent.id, actorId: token.actorId, hidden: token.hidden, initiative: atacaPrimero(token.actor) ? 30 : 20 }]);
  });
}
