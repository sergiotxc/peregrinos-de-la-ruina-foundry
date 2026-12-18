/**
 * Peregrinos de la Ruina — sistema no oficial para Foundry VTT V13.
 */
import { SISTEMA, PDR } from "./config.mjs";
import { MODELOS_ACTOR, MODELOS_OBJETO } from "./data/modelos.mjs";
import { PeregrinosActor, PeregrinosItem, PeregrinosCombat, registrarIniciativaGrupo, registrarBestiarioEscena } from "./documents/documentos.mjs";
import { registrarChat, registrarSangrado, registrarMenuCombate } from "./documents/chat.mjs";
import * as Accion from "./dice/accion.mjs";
import * as Efectos from "./reglas/efectos.mjs";
import { registrarDados } from "./dados.mjs";
import * as Objetos from "./reglas/objetos.mjs";
import { FichaPersonaje, FichaEmpleado, FichaCriatura } from "./sheets/fichas-actor.mjs";
import { FichaObjeto } from "./sheets/ficha-objeto.mjs";
import * as Tiradas from "./dice/tirada.mjs";
import * as Dano from "./dice/dano.mjs";
import { AsistenteCreacion } from "./apps/creacion.mjs";
import { DialogoDescanso, DescansoGrupo, registrarDescanso } from "./apps/descanso.mjs";
import { GastarPM, registrarMejoras } from "./apps/mejoras.mjs";
import { Generadores, registrarGeneradores } from "./apps/generadores.mjs";
import { registrarAlcance } from "./apps/alcance.mjs";
import { ViajeEncuentros } from "./apps/viajes.mjs";
import { registrarPlazos, dialogoPlaga } from "./apps/plazos.mjs";
import { Exorcismo, registrarExorcismo } from "./apps/exorcismo.mjs";
import { registrarHeridas, tratamiento, atenderHeridas } from "./reglas/heridas.mjs";
import { registrarEspeciales } from "./reglas/especiales.mjs";
import { registrarEstados } from "./reglas/estados.mjs";
import { registrarNivel } from "./apps/ajustes.mjs";
import { registrarBarra } from "./apps/barra.mjs";
import { registrarCalendario, dialogoFecha, fechaTexto } from "./apps/calendario.mjs";
import { ImportadorCompendios, registrarImportador } from "./apps/importador.mjs";
import { VisorMaestresala, registrarVisor, registrarAventura } from "./apps/visor.mjs";
import { PanelSonidos, registrarSonidos, sonarEfecto } from "./apps/sonidos.mjs";

Hooks.once("init", () => {
  // Nombre del libro para el estado «derribado» (Foundry lo trae como «Prone» o con su propia traducción)
  const derribado = CONFIG.statusEffects?.find(e => e.id === "prone");
  if (derribado) derribado.name = "Derribado";
  console.log(`${SISTEMA} | Iniciando Peregrinos de la Ruina`);
  CONFIG.PDR = PDR;

  CONFIG.Actor.documentClass = PeregrinosActor;
  CONFIG.Item.documentClass = PeregrinosItem;
  CONFIG.Combat.documentClass = PeregrinosCombat;
  Object.assign(CONFIG.Actor.dataModels, MODELOS_ACTOR);
  Object.assign(CONFIG.Item.dataModels, MODELOS_OBJETO);
  CONFIG.Actor.trackableAttributes = {
    personaje: { bar: ["salud", "heridas", "pesar"], value: ["fatiga", "sangrado", "pa"] },
    empleado: { bar: ["heridas", "heridasRestantes"], value: ["pa"] },
    criatura: { bar: ["salud", "heridas", "pa", "ee"], value: [] }
  };

  // Fichas
  const DSC = foundry.applications.apps.DocumentSheetConfig;
  DSC.registerSheet(Actor, SISTEMA, FichaPersonaje, { types: ["personaje"], makeDefault: true, label: "Ficha de personaje" });
  DSC.registerSheet(Actor, SISTEMA, FichaEmpleado, { types: ["empleado"], makeDefault: true, label: "Ficha de empleado" });
  DSC.registerSheet(Actor, SISTEMA, FichaCriatura, { types: ["criatura"], makeDefault: true, label: "Ficha de criatura" });
  DSC.registerSheet(Item, SISTEMA, FichaObjeto, { makeDefault: true, label: "Ficha de objeto" });

  registrarAjustes();

  // Ayudantes de Handlebars
  if (!Handlebars.helpers.eq) Handlebars.registerHelper("eq", (a, b) => a === b);
  Handlebars.registerHelper("pdrPad", (n) => String(n ?? 0).padStart(2, "0"));

  foundry.applications.handlebars.loadTemplates([
    "systems/peregrinos-ruina/templates/actor/personaje-cabecera.hbs",
    "systems/peregrinos-ruina/templates/actor/personaje-principal.hbs",
    "systems/peregrinos-ruina/templates/actor/personaje-combate.hbs",
    "systems/peregrinos-ruina/templates/actor/personaje-equipo.hbs",
    "systems/peregrinos-ruina/templates/actor/personaje-estado.hbs",
    "systems/peregrinos-ruina/templates/actor/personaje-historia.hbs",
    "systems/peregrinos-ruina/templates/actor/empleado.hbs",
    "systems/peregrinos-ruina/templates/actor/criatura.hbs",
    "systems/peregrinos-ruina/templates/item/objeto.hbs",
    "systems/peregrinos-ruina/templates/apps/creacion.hbs",
    "systems/peregrinos-ruina/templates/apps/descanso.hbs",
    "systems/peregrinos-ruina/templates/apps/descanso-grupo.hbs",
    "systems/peregrinos-ruina/templates/apps/mejoras.hbs",
    "systems/peregrinos-ruina/templates/apps/generadores.hbs",
    "systems/peregrinos-ruina/templates/apps/viajes.hbs",
    "systems/peregrinos-ruina/templates/apps/exorcismo.hbs",
    "systems/peregrinos-ruina/templates/apps/ajustes-avanzados.hbs"
  ]);

  registrarChat();
  registrarSangrado();
  registrarMenuCombate();
  registrarIniciativaGrupo();
  registrarBestiarioEscena();
  Efectos.registrarCaducidad();
  registrarDados();
  registrarImportador();
  registrarVisor();
  registrarSonidos();
  registrarDescanso();
  registrarMejoras();
  registrarGeneradores();
  registrarAlcance();
  registrarPlazos();
  registrarExorcismo();
  registrarHeridas();
  registrarEspeciales();
  registrarEstados();
  registrarCalendario();
  registrarBarra();
  registrarNivel();
  // Diálogos del sistema con el estilo de las fichas (todo contenido envuelto en .pdr-dialogo)
  Hooks.on("renderDialogV2", (app, el) => { if (el.querySelector?.(".pdr-dialogo")) el.classList.add("peregrinos", "pdr-ficha", "pdr-ventana-dialogo"); });

  // API para macros
  game.peregrinos = {
    tirar: (clave, actor = null) => { const a = actor ?? actorActual(); return a ? Tiradas.tirarClave(a, clave) : ui.notifications.warn("Selecciona un token o asigna un personaje."); },
    desesperacion: (actor = null) => { const a = actor ?? actorActual(); return a ? Tiradas.tiradaDesesperacion(a) : null; },
    tablaHeridas: (herida = "contundente", formula = "1d10") => Tiradas.tirarTablaHeridas({ herida, formula }),
    tiradaMuerte: (actor = null) => { const a = actor ?? actorActual(); return a ? Tiradas.tiradaMuerte(a) : null; },
    descanso: (actor = null) => { const a = actor ?? actorActual(); return a ? new DialogoDescanso({ actor: a }).render(true) : (game.user.isGM ? DescansoGrupo.abrir() : null); },
    descansoGrupo: () => VisorMaestresala.abrir("descanso"),
    generadores: () => VisorMaestresala.abrir("crear"),
    viajes: () => VisorMaestresala.abrir("camino"),
    plaga: (actores = []) => dialogoPlaga(actores),
    exorcismo: (demonio) => Exorcismo.abrir(demonio),
    tratamiento: (actor) => tratamiento(actor),
    atenderHeridas: (actores = []) => atenderHeridas(actores),
    gastarPM: (actor = null) => { const a = actor ?? actorActual(); return a ? new GastarPM({ actor: a }).render(true) : null; },
    crear: (actor = null) => { const a = actor ?? actorActual(); return a ? new AsistenteCreacion({ actor: a }).render(true) : null; },
    usarItem: async (uuid) => { const item = await fromUuid(uuid); return item?.usar(); },
    importarCompendios: () => new ImportadorCompendios().render(true),
    visor: (tab = null) => VisorMaestresala.abrir(tab),
    mesa: (tab = null) => VisorMaestresala.abrir(tab),
    registrarAventura,
    fecha: () => dialogoFecha(), fechaTexto: (t) => fechaTexto(t),
    sonidos: () => VisorMaestresala.abrir("sonidos"),
    sonar: (clave) => sonarEfecto(clave.includes("/") ? clave : `systems/${SISTEMA}/assets/sonidos/efectos/${clave}.ogg`),
    tiradas: Tiradas, dano: Dano, accion: Accion, efectos: Efectos, objetos: Objetos
  };
});

function actorActual() {
  return canvas.tokens?.controlled[0]?.actor ?? game.user.character ?? null;
}

function registrarAjustes() {
  const r = (clave, datos) => game.settings.register(SISTEMA, clave, { scope: "world", config: false, ...datos }); // visibles en «Ajustes avanzados»
  r("automatizarPesar", { name: "Sumar Pesar al fallar", hint: "Cada tirada fallida de un personaje suma 1 punto de Pesar.", type: Boolean, default: true });
  r("desesperacionAutomatica", { name: "Tirada de desesperación automática al pifiar", hint: "Si está desactivado, la tarjeta muestra un botón para hacerla.", type: Boolean, default: true });
  r("efectosDesesperacion", { name: "Aplicar efectos de la tabla de desesperación", hint: "Aplica los efectos inequívocos (Pesar, Pesar mínimo, fatiga, Heridas máximas) y anota los demás como aflicciones.", type: Boolean, default: true });
  r("avisoSangrado", { name: "Sangrado al empezar el turno", hint: "Al empezar el turno de un personaje con sangrado, se aplica (o se avisa, según el ajuste siguiente). Desactivado, el sangrado se aplica a mano.", type: Boolean, default: true });
  r("sangradoAutomatico", { name: "Aplicar el sangrado automáticamente", hint: "Activado, el daño del sangrado se aplica solo al empezar el turno. Desactivado, el Maestresala recibe un aviso con botón. Con el tatuaje Custodia sangrante siempre se avisa, para poder intentar la salvación antes.", type: Boolean, default: true });
  r("sonidosTiradas", { name: "Sonidos en las tiradas", hint: "Críticos, pifias, desesperación, golpes críticos y muertes suenan solos con los efectos del panel de sonidos (al volumen de efectos del panel).", type: Boolean, default: true });
  r("iniciativaGrupo", { name: "Iniciativa de grupo al comenzar el combate", hint: "Al pulsar «Comenzar combate», las criaturas reciben 20, los empleados tiran Instinto y a los jugadores conectados les llega una tarjeta para tirar Agilidad (si no están conectados, tira el sistema). El asalto empieza por el primero cuando han tirado todos.", type: Boolean, default: true });
  r("localizacionGolpe", { name: "Localización de golpe", hint: "Regla opcional: la tarjeta de daño tira 1d10 para indicar dónde cae el golpe (1 cabeza, 2-6 torso, 7-8 brazos, 9-10 piernas).", type: Boolean, default: false });
  r("creacionAlChat", { name: "Tiradas de creación al chat", hint: "Muestra en el chat las tiradas del asistente de creación de personajes.", type: Boolean, default: true });
}

/** Macros desde la barra rápida. */
Hooks.on("hotbarDrop", (bar, data, slot) => {
  if (data.type !== "Item" || !data.uuid) return;
  crearMacro(data, slot);
  return false;
});
async function crearMacro(data, slot) {
  const item = await fromUuid(data.uuid);
  if (!item) return;
  const command = `game.peregrinos.usarItem("${data.uuid}");`;
  let macro = game.macros.find(m => m.name === item.name && m.command === command);
  if (!macro) macro = await Macro.create({ name: item.name, type: "script", img: item.img, command, flags: { [SISTEMA]: { itemMacro: true } } });
  game.user.assignHotbarMacro(macro, slot);
}
