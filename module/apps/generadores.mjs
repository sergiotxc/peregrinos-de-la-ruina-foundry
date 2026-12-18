/**
 * Generadores del Maestresala: convierten tablas y plantillas del libro en actores, objetos y diarios.
 * - Gente armada (p. 63): plantilla con «daño como su arma» + un arma del compendio.
 * - Soberano Olvidado (Chain Censer): título, nombre, descriptor, símbolo de poder y recompensas.
 * - Bestia infernal (p. 77): varias tiradas en «¿Qué partes?» sobre su plantilla.
 * - Coro infernal (Chain Censer): instrumentos.
 * - Boca del Infierno (pp. 58-59): qué la mantiene abierta, qué se ve dentro y un encuentro, en un diario.
 * - Botín «¿Qué llevaban?» (Chain Censer): de 1 a 3 objetos al saquear un cuerpo.
 * - Demonio por nivel (p. 64): plantilla del demonio básico + mejoras acumulativas de cada título, poderes y distancia.
 */
import { SISTEMA } from "../config.mjs";
import { tarjetaResumen } from "../dice/dano.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/* ------------------------------------------------------------------ */
/*  Ayudantes                                                          */
/* ------------------------------------------------------------------ */

async function tabla(nombre) {
  const pack = game.packs.get(`${SISTEMA}.tablas`);
  const e = pack ? (await pack.getIndex()).find(x => x.name === nombre) : null;
  return e ? pack.getDocument(e._id) : game.tables.getName(nombre);
}

/** Tira una tabla sin publicarla y devuelve el texto del resultado. */
async function tirarTabla(nombre) {
  const t = await tabla(nombre);
  if (!t) { ui.notifications.warn(`No se encuentra la tabla «${nombre}».`); return { texto: "", total: 0 }; }
  const r = await t.roll();
  return { texto: r.results.map(x => x.description || x.text || x.name).join(" ").replace(/<[^>]+>/g, "").trim(), total: r.roll.total };
}

const packsActor = () => game.packs.filter(p => p.documentName === "Actor" && (p.metadata.packageName === SISTEMA || p.metadata.system === SISTEMA));

/** Busca una criatura por nombre en los compendios del sistema. */
async function criaturaCompendio(nombre) {
  for (const p of packsActor()) {
    const e = (await p.getIndex()).find(x => x.name === nombre);
    if (e) return p.getDocument(e._id);
  }
  return null;
}

async function carpetaGenerados() {
  return game.folders.find(f => f.type === "Actor" && f.name === "Generados")
    ?? Folder.implementation.create({ name: "Generados", type: "Actor", color: "#5a1e1e" });
}

/** Crea en el mundo una copia de una criatura del compendio con cambios. */
async function crearCopia(doc, { nombre, descripcionExtra = "", items = [] } = {}) {
  const datos = doc.toObject();
  delete datos._id;
  datos.name = nombre ?? datos.name;
  datos.folder = (await carpetaGenerados()).id;
  if (datos.prototypeToken) datos.prototypeToken.name = datos.name;
  foundry.utils.setProperty(datos, "_stats.compendiumSource", doc.uuid);
  if (descripcionExtra) datos.system.descripcion = `${descripcionExtra}${datos.system.descripcion ?? ""}`;
  datos.items = [...(datos.items ?? []), ...items];
  return Actor.implementation.create(datos);
}

/* ------------------------------------------------------------------ */
/*  Generadores                                                        */
/* ------------------------------------------------------------------ */

/** Gente armada: la plantilla lleva el arma, y «daño como su arma» la usa sin preguntar. */
export async function gentearmada(plantillaUuid, armaUuid) {
  const [p, arma] = await Promise.all([fromUuid(plantillaUuid), fromUuid(armaUuid)]);
  if (!p || !arma) return ui.notifications.warn("Elige una plantilla y un arma.");
  const a = arma.toObject(); delete a._id;
  foundry.utils.setProperty(a, "system.equipada", true);
  const actor = await crearCopia(p, { nombre: `${p.name} (${arma.name})`, items: [a] });
  await tarjetaResumen(`Creado: ${actor.name}`, [`Plantilla ${p.name} con ${arma.name}: su «daño como su arma» usa el daño del arma.`, `Está en la carpeta «Generados» del directorio de actores.`]);
  return actor;
}

/** Soberano Olvidado: nombre de las cuatro tablas y recompensas (1d5 gemas; con 9-10 en 1d10, el símbolo es una reliquia). */
export async function soberano() {
  const [t, n, d, s] = [await tirarTabla("Soberano Olvidado: título"), await tirarTabla("Soberano Olvidado: nombre"), await tirarTabla("Soberano Olvidado: descriptor"), await tirarTabla("Soberano Olvidado: símbolo de poder")];
  const gemas = (await new Roll("1d5").evaluate()).total;
  const rel = (await new Roll("1d10").evaluate()).total;
  const nombre = `${t.texto} ${n.texto} ${d.texto}`.replace(/\s+/g, " ").trim();
  const reliquia = rel >= 9;
  const base = await criaturaCompendio("Soberano Olvidado");
  const extra = `<p><strong>${nombre}</strong>. Símbolo de poder: ${s.texto}${reliquia ? " (es una reliquia)" : ""}. Recompensa: ${gemas} gema${gemas === 1 ? "" : "s"} de su corona.</p>`;
  const actor = base ? await crearCopia(base, { nombre, descripcionExtra: extra }) : null;
  await tarjetaResumen(`Soberano Olvidado: ${nombre}`, [`Símbolo de poder: ${s.texto}.`, `Recompensa: ${gemas} gema${gemas === 1 ? "" : "s"} (1d5); símbolo de poder ${reliquia ? "<strong>es una reliquia</strong>" : "no es una reliquia"} (1d10 = ${rel}).`,
    actor ? `Actor creado en «Generados».` : "No se encuentra el Soberano Olvidado en los compendios: solo se ha generado el nombre."]);
  return actor;
}

/** Bestia infernal: varias tiradas en «¿Qué partes?» (el Maestresala elige cuántas). */
export async function bestiaInfernal(veces = 2) {
  const partes = [];
  for (let i = 0; i < Math.max(1, veces); i++) partes.push((await tirarTabla("Bestia infernal: ¿qué partes?")).texto);
  const unicas = [...new Set(partes)];
  const base = await criaturaCompendio("Bestia infernal");
  const nombre = `Bestia infernal (${unicas.join(", ").toLowerCase()})`;
  const actor = base ? await crearCopia(base, { nombre, descripcionExtra: `<p><strong>Partes:</strong> ${partes.join(", ")}.</p>` }) : null;
  await tarjetaResumen(nombre, [`${veces} tirada${veces === 1 ? "" : "s"} en «¿Qué partes?»: ${partes.join(", ")}.`, actor ? "Actor creado en «Generados»." : "No se encuentra la bestia infernal en los compendios."]);
  return actor;
}

/** Coro infernal: instrumentos que tocan sus brazos. */
export async function coroInfernal(veces = 1) {
  const r = [];
  for (let i = 0; i < Math.max(1, veces); i++) r.push((await tirarTabla("Coro Infernal: instrumentos")).texto);
  return tarjetaResumen("Coro infernal: instrumentos", r);
}

/** Boca del Infierno: crea un diario con lo que la mantiene abierta, lo que se ve dentro y un encuentro. */
export async function bocaInfierno() {
  const abierta = await tirarTabla("Boca del Infierno: ¿qué la mantiene abierta?");
  const dentro = await tirarTabla("Boca del Infierno: ¿qué se ve en el interior?");
  const enc = await tirarTabla("Encuentros: Boca del Infierno");
  const nombre = `Boca del Infierno: ${dentro.texto.replace(/\.$/, "").toLowerCase()}`;
  const html = `<p><strong>¿Qué la mantiene abierta?</strong> ${abierta.texto}</p><p><strong>¿Qué se ve en el interior?</strong> ${dentro.texto}</p><p><strong>Encuentro (1d100 = ${enc.total}):</strong> ${enc.texto}</p>
    <p class="pdr-pista">Los demonios solo existen en cuerpos materiales a cierta distancia de una boca (según su nivel), salvo poseyendo humanos. Para abrir algunas en ambas direcciones hace falta una llave; para cerrar algunas, una acción o herramienta especial.</p>`;
  const diario = await JournalEntry.implementation.create({ name: nombre, pages: [{ name: "Boca del Infierno", type: "text", text: { content: html } }] });
  await tarjetaResumen(nombre, [`Abierta por: ${abierta.texto}`, `Dentro: ${dentro.texto}`, `Encuentro: ${enc.texto}`, `Diario creado: «${diario.name}».`]);
  return diario;
}

/** Botín: de 1 a 3 tiradas en «¿Qué llevaban?»; los objetos se añaden al actor elegido (o solo se anuncian). */
export async function botin(actor = null, veces = 1) {
  const objetos = [];
  for (let i = 0; i < Math.min(3, Math.max(1, veces)); i++) objetos.push((await tirarTabla("¿Qué llevaban? (objetos al azar)")).texto);
  if (actor) await actor.createEmbeddedDocuments("Item", objetos.map(o => ({ name: o.replace(/\.$/, ""), type: "equipo", img: "icons/svg/item-bag.svg",
    system: { descripcion: "<p>Encontrado al saquear (tabla «¿Qué llevaban?» de Chain Censer).</p>" } })));
  return tarjetaResumen(`Botín${actor ? `: ${actor.name}` : ""}`, [...objetos, actor ? `Añadido${objetos.length === 1 ? "" : "s"} al inventario de ${actor.name}.` : "Sin actor elegido: solo se anuncia."]);
}

/** Niveles de poder (p. 64): mejoras acumulativas, poderes extra al azar y distancia a una boca del Infierno. */
export const NIVELES_DEMONIO = [null,
  { titulo: "Vasallo", mejora: {}, extra: 0, vc: false, distancia: "1,5 km" },
  { titulo: "Soldado", mejora: { C: 10, I: 10, PA: 1, EE: 1 }, extra: 0, vc: true, distancia: "8 km" },
  { titulo: "Senescal", mejora: { dano: 1, H: 1, EE: 1 }, extra: 1, vc: true, distancia: "16 km" },
  { titulo: "Mariscal", mejora: { C: 10, PA: 1, EE: 1 }, extra: 2, vc: true, distancia: "24 km" },
  { titulo: "Duque", mejora: { C: 10, dano: 1, H: 1, EE: 1 }, extra: 3, vc: true, distancia: "40 km" },
  { titulo: "Príncipe", mejora: { I: 20, PA: 1, H: 1, EE: 1 }, extra: 4, vc: true, distancia: "56 km" },
  { titulo: "Rey", mejora: { C: 10, dano: 1, PA: 1, H: 1, EE: 2 }, extra: 5, vc: true, distancia: "80 km" }];
export const OBJETIVOS_VC = { salud: "Salud", intelecto: "Intelecto", resolucion: "Resolución", fe: "Fe" };

async function poderCompendio(nombre) {
  const p = game.packs.get(`${SISTEMA}.poderes`);
  const e = p ? (await p.getIndex()).find(x => x.name.toLowerCase() === nombre.toLowerCase()) : null;
  if (!e) return null;
  const o = (await p.getDocument(e._id)).toObject(); delete o._id;
  return o;
}

/** Demonio básico (C 50, 2d10, PA 3, I 55, H 3(20), EE 2) subido al nivel indicado. */
export async function demonio({ nivel = 1, nombre = "", vc = "salud" } = {}) {
  nivel = Math.min(7, Math.max(1, Number(nivel) || 1));
  const st = { C: 50, I: 55, PA: 3, H: 3, EE: 2, dano: 0 };
  for (let n = 2; n <= nivel; n++) for (const [k, v] of Object.entries(NIVELES_DEMONIO[n].mejora)) st[k] += v;
  const N = NIVELES_DEMONIO[nivel];
  const dano = `2d10${st.dano ? ` + ${st.dano}d10` : ""}`;
  const items = [{ name: "Ataque", type: "ataque", img: "icons/svg/claw.svg", system: { dano, herida: "", especial: "" } }];
  for (const n of ["Posesión", "Invulnerabilidad"]) { const p = await poderCompendio(n); if (p) items.push(p); }
  if (N.vc) {
    const p = await poderCompendio("Vil cacofonía");
    if (p) { p.system.descripcion = `<p><strong>Daña: ${OBJETIVOS_VC[vc]}</strong> (elegido por el Maestresala; el libro deja que lo indique cada entrada).</p>${p.system.descripcion ?? ""}`; items.push(p); }
  }
  const extras = [];
  for (let i = 0, intentos = 0; i < N.extra && intentos < 40; intentos++) {
    const r = await tirarTabla("Poderes demoníacos (al azar)");
    const nom = r.texto.split(":")[0].trim();
    if (!nom || extras.includes(nom) || items.some(x => x.name.toLowerCase() === nom.toLowerCase())) continue;
    const p = await poderCompendio(nom);
    items.push(p ?? { name: nom, type: "poder", img: "icons/svg/fire.svg", system: { descripcion: `<p>${r.texto}</p>` } });
    extras.push(nom); i++;
  }
  const nombreFinal = nombre?.trim() || `Demonio ${N.titulo.toLowerCase()} (nivel ${nivel})`;
  const desc = `<p class="pdr-stat"><strong>C: ${st.C} · PA: ${st.PA} · I: ${st.I} · H: ${st.H}(20) · EE: ${st.EE}</strong></p><p>${N.titulo} (nivel ${nivel}). Puede alejarse hasta ${N.distancia} de una boca del Infierno en forma corpórea. Poderes: posesión, invulnerabilidad${N.vc ? ", vil cacofonía" : ""}${extras.length ? `, ${extras.join(", ").toLowerCase()}` : ""}.</p>`;
  const actor = await Actor.implementation.create({
    name: nombreFinal, type: "criatura", img: "icons/svg/terror.svg", folder: (await carpetaGenerados()).id,
    prototypeToken: { name: nombreFinal, disposition: CONST.TOKEN_DISPOSITIONS.HOSTILE, actorLink: false, bar1: { attribute: "salud" }, bar2: { attribute: "pa" } },
    system: { grupo: "Demonios (generados)", combate: st.C, instinto: st.I, pa: { value: st.PA, max: st.PA }, heridas: { value: 0, max: st.H }, salud: { value: 20, max: 20 },
      ee: { value: 0, max: st.EE }, nivelDemonio: nivel, demonio: true, descripcion: desc },
    items
  });
  await tarjetaResumen(`Creado: ${actor.name}`, [`${N.titulo}: C ${st.C}, daño ${dano}, PA ${st.PA}, I ${st.I}, H ${st.H}(20), EE ${st.EE}.`,
    `Poderes: posesión, invulnerabilidad${N.vc ? `, vil cacofonía (${OBJETIVOS_VC[vc]})` : ""}${extras.length ? `, ${extras.join(", ").toLowerCase()} (al azar)` : ""}.`, `Hasta ${N.distancia} de una boca del Infierno.`]);
  return actor;
}


/* ------------------------------------------------------------------ */
/*  Empleados (p. 56), banda de Juramentados (Chain Censer), huéspedes  */
/* ------------------------------------------------------------------ */

/** Empleado: Lealtad 2d10+10; el Instinto se deja para que lo rellene el Maestresala; solo los mercenarios combaten. */
export async function empleado({ nombre = "", oficio = "", paga = "", motivacion = "", contratanteId = "" } = {}) {
  const lealtad = (await new Roll("2d10+10").evaluate()).total;
  const pj = contratanteId ? game.actors.get(contratanteId) : null;
  const ownership = { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE };
  if (pj) for (const u of game.users.filter(u => !u.isGM && pj.testUserPermission(u, "OWNER"))) ownership[u.id] = CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
  const nom = nombre?.trim() || `Empleado (${oficio || "sin oficio"})`;
  const a = await Actor.implementation.create({
    name: nom, type: "empleado", folder: (await carpetaGenerados()).id, ownership,
    prototypeToken: { name: nom, actorLink: true, disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY },
    system: { oficio, paga, motivacion, contratante: pj?.name ?? "", lealtad: { value: lealtad }, heridas: { value: 0, max: 1 } }
  });
  await tarjetaResumen(`Empleado: ${a.name}`, [`Lealtad 2d10+10 = ${lealtad}.`, "Instinto, Combate (solo mercenarios), Resolución, Fe y Heridas: rellénalos en la ficha.",
    pj ? `Lo controla el jugador de ${pj.name}, que lo contrata.` : "Sin contratante.", paga ? `Paga: ${paga} al comienzo de cada mes.` : ""].filter(Boolean));
  a.sheet.render(true);
  return a;
}

/** Banda de Juramentados: compañeros (tabla de la banda), elementos de los soldados infernales y armas propias del Juramentado. */
export async function bandaJuramentados(juramentado = "") {
  const comp = await tirarTabla("Juramentados: compañeros de la banda");
  const elem = await tirarTabla("Juramentados: elementos (soldados infernales)");
  const t = await tabla("Juramentados: armas de la banda");
  const fila = t?.results.find(r => (r.description || r.name || "").toLowerCase().startsWith(juramentado.toLowerCase()));
  const armas = fila ? (fila.description || fila.name).split(":").slice(1).join(":").trim() : "";
  return tarjetaResumen(`Banda de ${juramentado || "un Juramentado"}`, [`Compañeros: <strong>${comp.texto}</strong>.`,
    `Elementos de los soldados infernales (máscaras, yelmos, estandartes, partes híbridas): ${elem.texto}.`,
    armas ? `Armas de la banda: ${armas}.` : "Armas de la banda: según el Juramentado.", "Estadísticas de los compañeros: bestiario (gente, muertos, demonios y animales poseídos)."]);
}

/** Animal poseído (p. 70): el animal con una o más mejoras de la tabla 1d10. */
export async function animalPoseido(uuid, veces = 1) {
  const base = await fromUuid(uuid);
  if (!base) return ui.notifications.warn("Elige un animal.");
  const datos = base.toObject(); delete datos._id;
  const s = datos.system, mejoras = [], items = [];
  for (let i = 0; i < Math.max(1, veces); i++) {
    const r = await tirarTabla("Animal poseído: mejoras");
    const [nom, ...resto] = r.texto.split(":"); const efecto = resto.join(":").trim();
    let nota = "";
    switch (r.total) {
      case 1: { const x = (await new Roll("1d5").evaluate()).total; s.heridas.max += x; nota = `+${x} Heridas`; break; }
      case 3: { const x = (await new Roll("1d5").evaluate()).total; s.pa.max += x; s.pa.value = s.pa.max; nota = `+${x} PA`; break; }
      case 4: items.push({ name: "Cola", type: "ataque", img: "icons/svg/claw.svg", system: { dano: "1d10", especial: "Si golpea, tirada de Agilidad o derriba un asalto.", descripcion: `<p>${efecto}</p>` } }); nota = "ataque extra de 1d10"; break;
      case 5: for (const it of datos.items.filter(x => x.type === "ataque")) it.system.dano = `${it.system.dano || "0"} + 3d5`; nota = "+3d5 de daño"; break;
      case 7: { const x = (await new Roll("1d10").evaluate()).total * 3; s.combate = (s.combate ?? 0) + x; nota = `+${x} a Combate (1d10×3)`; break; }
      case 8: { const n = Math.ceil((await new Roll("1d5").evaluate()).total / 2); const ps = [];
        for (let k = 0; k < n; k++) { const p = await tirarTabla("Poderes demoníacos (al azar)"); const pn = p.texto.split(":")[0].trim(); ps.push(pn); items.push((await poderCompendio(pn)) ?? { name: pn, type: "poder", img: "icons/svg/fire.svg", system: { descripcion: `<p>${p.texto}</p>` } }); }
        nota = `${n} poder${n === 1 ? "" : "es"} al azar: ${ps.join(", ")}`; break; }
      default: items.push({ name: nom.trim(), type: "poder", img: "icons/svg/fire.svg", system: { descripcion: `<p>${efecto}</p>` } });
    }
    mejoras.push(`${nom.trim()}${nota ? ` (${nota})` : ""}`);
  }
  items.push({ name: "Huésped poseído", type: "poder", img: "icons/svg/terror.svg", system: { descripcion: "<p>Al destruir a su huésped, hay 50 % de posibilidades de que el demonio salga dramáticamente del cuerpo, con rasgos del animal en su forma física. Los poderes del demonio (invulnerable, invisible…) no pasan al huésped, que recibe daño de cualquier arma.</p>" } });
  datos.name = `${base.name} poseído`; datos.folder = (await carpetaGenerados()).id;
  if (datos.prototypeToken) { datos.prototypeToken.name = datos.name; datos.prototypeToken.disposition = CONST.TOKEN_DISPOSITIONS.HOSTILE; }
  s.salud.value = s.salud.max; s.descripcion = `<p><strong>Mejoras de la posesión:</strong> ${mejoras.join("; ")}.</p>${s.descripcion ?? ""}`;
  datos.items = [...datos.items, ...items];
  const a = await Actor.implementation.create(datos);
  await tarjetaResumen(`Creado: ${a.name}`, [`Mejoras (1d10): ${mejoras.join("; ")}.`, "Al destruir al huésped: 50 % de que el demonio salga del cuerpo."]);
  return a;
}

/** Gharra implantado (pp. 72-73): extensión de la infección, forma de cada brazo y de cada pie o pierna. */
const GH_EXT = [null,
  { txt: "1d10+1 brazos y 1d10+2 piernas", b: "1d10+1", p: "1d10+2", cons: null, ee: 6 }, { txt: "1d5+1 brazos y 1d5 piernas", b: "1d5+1", p: "1d5", cons: null, ee: 6 },
  { txt: "2 brazos y 2 piernas", b: "2", p: "2", cons: 1, ee: 5 }, { txt: "2 brazos y 1 pierna", b: "2", p: "1", cons: 5, ee: 5 },
  { txt: "1 brazo y 1 pierna", b: "1", p: "1", cons: 10, ee: 4 }, { txt: "2 piernas", b: "0", p: "2", cons: 15, ee: 4 },
  { txt: "2 brazos", b: "2", p: "0", cons: 30, ee: 3 }, { txt: "1 brazo", b: "1", p: "0", cons: 45, ee: 3 },
  { txt: "1 mano", b: "1", p: "0", cons: 65, ee: 2, mano: true }, { txt: "1 pie", b: "0", p: "1", cons: 75, ee: 2 }];
const GH_BRAZO = [null, ["Puño descomunal", 75, 2, 25, 2], ["Una tenaza quitinosa, esbelta y afilada", 65, 2, 15, 4], ["Una gran pinza de cangrejo", 70, 2, 20, 5],
  ["Con articulaciones extra y serrado, como el de una mantis", 80, 2, 15, 3], ["Muy musculoso con garras retráctiles", 65, 2, 20, 2], ["Grueso con tentáculos que se retuercen", 75, 2, 25, 4],
  ["Depurado y con espinas venenosas retráctiles", 85, 2, 15, 1], ["Con poros que contienen látigos cartilaginosos con puntas de hueso", 85, 3, 15, 4], ["Piel reptiliana y garras", 70, 2, 15, 6],
  ["Sacos cárnicos llenos de varios líquidos", 75, 3, 10, 2]];
const GH_SACOS = [null, "Adherente: ataque de chorro (piedra-tiro), pringue pegajoso que reduce a la mitad Combate, Fuerza y Agilidad y el movimiento en 1; se disuelve tras una hora al aire.",
  "Ácido: ataque de rociada (adyacente-piedra), 1d5 objetivos, 1d10 esferas de 1d5 de daño cada una.", "Infeccioso: ataque de rociada (adyacente-piedra); salvación de Cuerpo o tabla de enfermedades (p. 35).",
  "Pútrido: ataque de chorro (piedra-tiro); tirada de Agilidad o (D) en las tiradas de Combate.", "Inflamable: ataque de cono (adyacente-piedra); entra en ignición junto a una llama, 1d10 de daño de fuego por asalto."];
const GH_PIERNA = [null, ["Dedos pegajosos", "Trepa por paredes y techos."], ["Pezuñas", "Rápido: se asume que siempre gana iniciativa y se mueve un alcance extra por asalto."],
  ["Tentáculos", "Puede agarrar a un oponente y retenerlo. Tirada de Fuerza para escapar."], ["Espinas quitinosas", "Devuelve 1d5 de daño a cualquier atacante que golpee con éxito al demonio."],
  ["Gigante", "Herida extra y ataque de pisotón en lugar de uno normal: los adyacentes y a tiro de piedra pasan una tirada de Agilidad o caen y tardan un asalto en levantarse."],
  ["Musculosas", "En lugar de un ataque normal puede patear: 2d10 de daño y mueve al objetivo a tiro de arco."], ["Armadura quitinosa", "Suma 2 al total de PA."],
  ["Extra sangrientas y descarnadas", "Quien le golpea con éxito pasa una salvación de Cuerpo o pasa el siguiente asalto vomitando en lugar de atacar."],
  ["Pinzas de agarre", "No se le puede mover o derribar a menos que el demonio lo permita."], ["Poros de limo", ""]];
const GH_LIMO = [null, "Limo pegamento: los oponentes se adhieren salvo tirada de Fuerza; fallar da (D) al Combate e impide moverse hasta superar una tirada de Fuerza.",
  "Limo psicotrópico: salvación de Cuerpo o sucumbes a sus efectos; hace falta una salvación de Cordura para atacarle.", "Limo resbaladizo: cada golpe libera líquido resbaladizo; solo se le ataca superando una tirada de Agilidad.",
  "Limo humeante: vapores nauseabundos; salvación de Cuerpo o (D) a las tiradas de Combate.", "Limo hechicero: tras golpear a un atacante, este hace una salvación de Resolución o no puede atacarle durante 1d5 asaltos."];

export async function gharraImplantado(nombreHuesped = "") {
  const d = async (f) => (await new Roll(f).evaluate()).total;
  const n = await d("1d10"), ext = GH_EXT[n];
  const nb = await d(ext.b), np = await d(ext.p);
  const items = [], lineas = [`Infección (1d10 = ${n}): ${ext.txt} → ${nb} brazo${nb === 1 ? "" : "s"} y ${np} pierna${np === 1 ? "" : "s"}. EE ${ext.ee}.`];
  let heridas = 1, salud = 15, pa = 0, combate = 0;
  for (let i = 0; i < nb; i++) {
    const t = await d("1d10"); const [forma, c, h0, sal, p] = GH_BRAZO[t];
    const h = ext.mano ? Math.max(0, h0 - 1) : h0;
    heridas += h; salud += sal; pa += p; combate = Math.max(combate, c);
    let extra = "";
    if (t === 10) { const k = await d("1d5"); extra = ` ${GH_SACOS[k]}`; }
    items.push({ name: `${ext.mano ? "Mano" : "Brazo"}: ${forma}`, type: "ataque", img: "icons/svg/claw.svg", system: { dano: "", especial: `C ${c} · H ${h}(${sal}) · PA ${p}.${extra}`, descripcion: `<p>${forma}. Combate ${c}, Heridas ${h}(${sal}), PA ${p}.${extra}</p>` } });
    lineas.push(`${ext.mano ? "Mano" : "Brazo"} ${i + 1} (1d10 = ${t}): ${forma}, C ${c}, H ${h}(${sal}), PA ${p}.${extra}`);
  }
  for (let i = 0; i < np; i++) {
    const t = await d("1d10"); let [forma, esp] = GH_PIERNA[t];
    if (t === 10) { const k = await d("1d5"); esp = GH_LIMO[k]; }
    if (t === 7) pa += 2;
    if (t === 5) heridas += 1;
    items.push({ name: `Pierna: ${forma}`, type: "poder", img: "icons/svg/foot.svg", system: { descripcion: `<p>${esp}</p>` } });
    lineas.push(`Pie o pierna ${i + 1} (1d10 = ${t}): ${forma}. ${esp}`);
  }
  let consciente = "Posesión avanzada: el huésped no es consciente.";
  if (ext.cons !== null) { const r = await d("1d100"); consciente = r <= ext.cons ? `Huésped consciente (1d100 = ${r} ≤ ${ext.cons} %): puede intentar controlar las extremidades infectadas y acceder al exorcismo; (V) a las tiradas de exorcismo.` : `1d100 = ${r} > ${ext.cons} %: el huésped no es consciente.`; }
  lineas.push(consciente, "Exorcizarlo requiere los EE habituales y un éxito de cirugía; si la posesión está avanzada, hay que amputar para salvar al huésped.");
  lineas.push(`Total: Heridas ${heridas}(${salud}) [1(15) + las de los brazos], PA ${pa}. Combate: cada brazo ataca con el suyo; en la ficha queda el más alto (${combate}).`);
  const nom = `Gharra implantado${nombreHuesped ? ` en ${nombreHuesped}` : ""}`;
  const a = await Actor.implementation.create({
    name: nom, type: "criatura", img: "icons/svg/terror.svg", folder: (await carpetaGenerados()).id,
    prototypeToken: { name: nom, disposition: CONST.TOKEN_DISPOSITIONS.HOSTILE, bar1: { attribute: "salud" }, bar2: { attribute: "pa" } },
    system: { grupo: "Demonios suplantadores (generados)", combate, instinto: 65, pa: { value: pa, max: pa }, heridas: { value: 0, max: heridas }, salud: { value: salud, max: salud },
      ee: { value: 0, max: ext.ee }, demonio: true, descripcion: `<p class="pdr-stat"><strong>C: ${combate} · PA: ${pa} · I: 65 · H: ${heridas}(${salud}) · EE: ${ext.ee}</strong></p>${lineas.map(l => `<p>${l}</p>`).join("")}` },
    items
  });
  await tarjetaResumen(`Creado: ${a.name}`, lineas);
  return a;
}

const SECCIONES = { gente: /gente armada/i, demonio: /demonio por nivel/i, huesped: /hu[eé]sped/i, banda: /juramentados/i, empleado: /^empleado/i, lugar: /lugares/i, botin: /bot[ií]n/i, otros: /demonios y bestias/i };

/* ------------------------------------------------------------------ */
/*  Ventana                                                            */
/* ------------------------------------------------------------------ */

export class Generadores extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pdr-generadores",
    classes: ["peregrinos", "pdr-ficha", "pdr-generadores"],
    window: { title: "Generadores del Maestresala", icon: "fa-solid fa-dice", resizable: true },
    position: { width: 560, height: 760 },
    actions: {
      gente: Generadores.#gente, soberano: () => soberano(), bestia: Generadores.#bestia,
      coro: () => coroInfernal(), boca: () => bocaInfierno(), botin: Generadores.#botin, demonio: Generadores.#demonio,
      empleado: Generadores.#empleado, banda: Generadores.#banda, animal: Generadores.#animal, gharra: Generadores.#gharra
    }
  };
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/apps/generadores.hbs" } };

  static abrir() {
    if (!game.user.isGM) return ui.notifications.warn("Los generadores son para el Maestresala.");
    return (foundry.applications.instances.get("pdr-generadores") ?? new Generadores()).render(true);
  }

  async _prepareContext() {
    // Plantillas con «daño como su arma» (gente, infante infernal, juramentados…)
    const plantillas = [], animales = [], juramentados = [];
    for (const p of packsActor()) {
      const docs = await p.getDocuments();
      for (const d of docs) {
        if (d.type === "criatura" && d.items.some(i => /@arma/.test(i.system?.dano ?? ""))) plantillas.push({ uuid: d.uuid, nombre: d.name });
        if (d.system?.grupo === "Animales y bestias") animales.push({ uuid: d.uuid, nombre: d.name });
        if (d.system?.grupo === "Juramentados del Vicio") juramentados.push(d.name);
      }
    }
    const armas = [];
    const pa = game.packs.get(`${SISTEMA}.armas`);
    if (pa) for (const e of await pa.getIndex()) armas.push({ uuid: e.uuid, nombre: e.name });
    const destinos = [
      ...canvas.tokens?.controlled.map(t => t.actor).filter(Boolean).map(a => ({ id: a.uuid, nombre: `${a.name} (token seleccionado)` })) ?? [],
      ...game.actors.filter(a => a.type === "personaje").map(a => ({ id: a.uuid, nombre: a.name }))
    ];
    plantillas.sort((a, b) => a.nombre.localeCompare(b.nombre));
    armas.sort((a, b) => a.nombre.localeCompare(b.nombre));
    return { plantillas, armas, destinos, niveles: NIVELES_DEMONIO.slice(1).map((n, i) => ({ v: i + 1, t: `${i + 1} · ${n.titulo}` })), objetivosVC: OBJETIVOS_VC,
      animales: animales.sort((a, b) => a.nombre.localeCompare(b.nombre)), juramentados: juramentados.sort(),
      contratantes: game.actors.filter(a => a.type === "personaje").map(a => ({ id: a.id, nombre: a.name })) };
  }

  _valor(n) { return this.element.querySelector(`[name="${n}"]`)?.value; }
  /** Dentro de la Mesa: solo el formulario de la opción elegida en «¿Qué necesitas?». */
  _onRender(ctx, opts) {
    super._onRender?.(ctx, opts);
    const re = this.seccion ? SECCIONES[this.seccion] : null;
    this.element.querySelectorAll("fieldset").forEach(f => { f.hidden = !!re && !re.test(f.querySelector("legend")?.textContent ?? ""); });
  }
  static async #gente() { await gentearmada(this._valor("plantilla"), this._valor("arma")); }
  static async #demonio() { await demonio({ nivel: this._valor("nivelDem"), nombre: this._valor("nombreDem"), vc: this._valor("vcDem") }); }
  static async #empleado() { await empleado({ nombre: this._valor("empNombre"), oficio: this._valor("empOficio"), paga: this._valor("empPaga"), motivacion: this._valor("empMotivacion"), contratanteId: this._valor("empContratante") }); }
  static async #banda() { await bandaJuramentados(this._valor("juramentado")); }
  static async #animal() { await animalPoseido(this._valor("animal"), Number(this._valor("animalMejoras")) || 1); }
  static async #gharra() { await gharraImplantado(this._valor("huesped")); }
  static async #bestia() { await bestiaInfernal(Number(this._valor("partes")) || 2); }
  static async #botin() {
    const id = this._valor("destino");
    const actor = id ? await fromUuid(id) : null;
    await botin(actor, Number(this._valor("botinVeces")) || 1);
  }
}

export function registrarGeneradores() {
  Hooks.on("renderActorDirectory", (app, html) => {
    return; // Una sola entrada: la Mesa del Maestresala (pestaña Crear)
    // eslint-disable-next-line no-unreachable
    const el = html instanceof HTMLElement ? html : html[0];
    if (!el || el.querySelector(".pdr-boton-generadores")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pdr-boton-visor pdr-boton-generadores";
    b.innerHTML = `<i class="fa-solid fa-dice"></i> Generadores`;
    b.addEventListener("click", () => game.peregrinos?.visor?.("crear"));
    (el.querySelector(".header-actions") ?? el.querySelector("header") ?? el).append(b);
  });
}
