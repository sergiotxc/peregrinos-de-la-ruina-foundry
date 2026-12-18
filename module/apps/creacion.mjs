/** Asistente de creación de personajes (pp. 3-19 y Chain Censer). */
import { SISTEMA, PDR } from "../config.mjs";
import { OFICIOS, TRASFONDOS, VICIOS_TABLA, SANTOS, KITS, KIT_DE_CLASE } from "../data/tablas.mjs";
import { PRERREQUISITOS } from "./mejoras.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const ATR = Object.keys(PDR.atributos);
const SALV = Object.keys(PDR.salvaciones);
const NOMBRE_A_CLAVE = { "Fuerza": "fuerza", "Agilidad": "agilidad", "Intelecto": "intelecto", "Combate": "combate", "Presencia": "presencia",
  "Cuerpo": "cuerpo", "Miedo": "miedo", "Cordura": "cordura", "Resolución": "resolucion", "Fe": "fe", "Salud": "salud" };
const PASOS = ["Atributos y salvaciones", "Clase", "Salud, Pesar, Resolución y Fe", "Vicio", "Oficio previo", "Trasfondo", "Habilidades", "Monedas y kit", "Santo patrón", "Resumen"];

async function tirar(formula, flavor, actor) {
  const r = await new Roll(formula).evaluate();
  if (game.settings.get(SISTEMA, "creacionAlChat")) await r.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `Creación: ${flavor}` });
  return r.total;
}

/** Separa «Arte (actuación)» en base de compendio y especialidad. */
function resolverHabilidad(texto) {
  const t = texto.replace(/\*$/, "").trim();
  const m = t.match(/^(Arte|Artesanía)\s*(?:\((.+)\))?$/i);
  if (m) return { base: m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() === "Arte" ? "Arte (x)" : "Artesanía (x)", especialidad: m[2] ?? "", nombre: t };
  const p = t.match(/^Pilotar\s*\((tierra|agua)\)$/i);
  if (p) return { base: "Pilotar (tierra o agua)", especialidad: p[1], nombre: `Pilotar (${p[1]})` };
  if (/^E\. armas$/i.test(t)) return { base: "Entrenamiento con armas", especialidad: "", nombre: "Entrenamiento con armas" };
  return { base: t[0].toUpperCase() + t.slice(1), especialidad: "", nombre: t[0].toUpperCase() + t.slice(1) };
}
/** «Regatear o matemáticas» → ["Regatear", "Matemáticas"] */
function opcionesDe(texto) {
  return texto.split(/\s+o\s+/).map(s => s.trim()).filter(Boolean).map(s => s[0].toUpperCase() + s.slice(1));
}

export class AsistenteCreacion extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor({ actor, ...opciones } = {}) {
    super(opciones);
    this.actor = actor;
    this.e = {
      paso: 0,
      base: Object.fromEntries([...ATR, ...SALV].map(k => [k, 0])),
      claseId: null, libre: "", porQue: "",
      salud: 0, resolucion: 0, fe: 0,
      vicio: null, oficio: null, oficioHab: "", oficioAtr: "", oficioEsp: "",
      trasfondo: null,
      iniciales: {}, extras: {}, especialidades: {},
      monedas: 0, kitTabla: "", kitN: null, kitElecciones: {}, santo: null
    };
  }

  static DEFAULT_OPTIONS = {
    classes: ["peregrinos", "pdr-ficha", "pdr-creacion"],
    window: { title: "Creación de personaje", icon: "fa-solid fa-feather", resizable: true },
    position: { width: 760, height: 760 },
    actions: {
      paso: AsistenteCreacion.#paso,
      tirarTodo: AsistenteCreacion.#tirarTodo,
      tirarUno: AsistenteCreacion.#tirarUno,
      tirarPorQue: AsistenteCreacion.#tirarPorQue,
      tirarSalud: AsistenteCreacion.#tirarSalud,
      tirarTabla: AsistenteCreacion.#tirarTabla,
      tirarMonedas: AsistenteCreacion.#tirarMonedas,
      tirarKit: AsistenteCreacion.#tirarKit,
      finalizar: AsistenteCreacion.#finalizar
    }
  };
  static PARTS = { cuerpo: { template: "systems/peregrinos-ruina/templates/apps/creacion.hbs", scrollable: [".pdr-scroll"] } };

  get title() { return `Creación de personaje: ${this.actor.name}`; }

  async _cargarCompendios() {
    if (this._clases) return;
    const pc = game.packs.get(`${SISTEMA}.clases`);
    const ph = game.packs.get(`${SISTEMA}.habilidades`);
    this._clases = pc ? (await pc.getDocuments()).sort((a, b) => (a.system.origen === b.system.origen ? 0 : a.system.origen === "basico" ? -1 : 1) || (a.sort - b.sort)) : [];
    this._habilidades = ph ? await ph.getDocuments() : [];
  }

  get clase() { return this._clases?.find(c => c.id === this.e.claseId) ?? null; }

  /** Modificadores totales (clase + oficio + trasfondo) por clave. */
  _mods() {
    const m = {};
    const add = (k, v) => { if (!k) return; m[k] = (m[k] ?? 0) + v; };
    const c = this.clase;
    if (c) {
      for (const [k, v] of Object.entries(c.system.bonos)) add(k, v);
      if (c.system.libre && this.e.libre) add(this.e.libre, c.system.libre);
    }
    const o = this.e.oficio !== null ? OFICIOS[this.e.oficio] : null;
    if (o) {
      const atr = o[3] === "A elegir" ? this.e.oficioAtr : NOMBRE_A_CLAVE[o[3]];
      add(atr, 5);
      add(NOMBRE_A_CLAVE[o[4]], 5);
    }
    const t = this.e.trasfondo !== null ? TRASFONDOS[this.e.trasfondo] : null;
    if (t) for (const [k, v] of Object.entries(t.mods ?? {})) add(k, v);
    return m;
  }

  _habilidadesElegidas() {
    const lista = [];
    const c = this.clase;
    if (c) c.system.inicialesOpciones.forEach((ops, i) => {
      const elegida = ops.length > 1 ? (this.e.iniciales[i] ?? ops[0]) : ops[0];
      if (elegida) lista.push({ texto: elegida, origen: "Clase" });
    });
    const o = this.e.oficio !== null ? OFICIOS[this.e.oficio] : null;
    if (o) {
      const ops = opcionesDe(o[2]);
      let h = ops.length > 1 ? (this.e.oficioHab || ops[0]) : ops[0];
      if (/^(Arte|Artesanía)$/i.test(h)) h = `${h} (${this.e.oficioEsp || o[1].toLowerCase()})`;
      lista.push({ texto: h, origen: "Oficio previo" });
    }
    const t = this.e.trasfondo !== null ? TRASFONDOS[this.e.trasfondo] : null;
    if (t?.habilidad) lista.push({ texto: t.habilidad, origen: "Trasfondo" });
    for (const [nombre, sel] of Object.entries(this.e.extras)) if (sel) {
      const esp = this.e.especialidades[nombre];
      lista.push({ texto: /\(x\)$/.test(nombre) ? nombre.replace("(x)", `(${esp || "?"})`) : nombre, origen: "Elegida" });
    }
    return lista;
  }

  async _prepareContext() {
    await this._cargarCompendios();
    const e = this.e;
    const c = this.clase;
    const mods = this._mods();
    const fila = (k, label) => ({ clave: k, label, base: e.base[k], mod: mods[k] ?? 0, total: e.base[k] + (mods[k] ?? 0) });
    const ctx = {
      e, pasos: PASOS.map((p, i) => ({ i, nombre: p, activo: i === e.paso, hecho: i < e.paso })),
      paso: e.paso, esPrimero: e.paso === 0, esUltimo: e.paso === PASOS.length - 1,
      ["p" + e.paso]: true,
      atributos: ATR.map(k => fila(k, PDR.atributos[k])),
      salvaciones: SALV.map(k => fila(k, PDR.salvaciones[k])),
      clases: this._clases.map(x => ({ id: x.id, name: x.name, origen: x.system.origen === "chain" ? "Chain Censer" : "Básico", selected: x.id === e.claseId })),
      clase: c ? {
        name: c.name, img: c.img, bonos: c.system.textoBonos, iniciales: c.system.iniciales, extra: c.system.extra, monedas: c.system.monedasTexto,
        nota: c.system.nota, libre: c.system.libre, tituloPorQue: c.system.tituloPorQue, heridas: c.system.heridas,
        opciones: c.system.inicialesOpciones.map((ops, i) => ({ i, ops: ops.map(o => ({ o, selected: (e.iniciales[i] ?? ops[0]) === o })), multiple: ops.length > 1 })),
        descripcion: await foundry.applications.ux.TextEditor.implementation.enrichHTML(c.system.descripcion)
      } : null,
      atrLibre: ATR.map(k => ({ k, label: PDR.atributos[k], selected: k === e.libre })),
      saludTotal: e.salud + (mods.salud ?? 0), heridasMax: 2 + (c?.system.heridas ?? 0),
      resolucionTotal: e.resolucion + (mods.resolucion ?? 0), feTotal: e.fe + (mods.fe ?? 0),
      pesarMin: 2 + (e.trasfondo !== null ? (TRASFONDOS[e.trasfondo].pesarMin ?? 0) : 0),
      vicios: VICIOS_TABLA.map((v, i) => ({ i, n: v[0], nombre: v[1], reaccion: v[2], selected: i === e.vicio })),
      vicio: e.vicio !== null ? VICIOS_TABLA[e.vicio] : null,
      oficios: OFICIOS.map((o, i) => ({ i, n: String(o[0]).padStart(2, "0"), nombre: o[1], selected: i === e.oficio })),
      oficio: e.oficio !== null ? (() => { const o = OFICIOS[e.oficio]; const ops = opcionesDe(o[2]);
        return { n: String(o[0]).padStart(2, "0"), nombre: o[1], habilidad: o[2], atr: o[3], salv: o[4], aElegir: o[3] === "A elegir",
          opcionesHab: ops.length > 1 ? ops.map(x => ({ x, selected: (e.oficioHab || ops[0]) === x })) : null,
          esArte: /^(Arte|Artesanía)$/i.test(ops.length > 1 ? (e.oficioHab || ops[0]) : ops[0]) }; })() : null,
      atrOpciones: ATR.map(k => ({ k, label: PDR.atributos[k], selected: k === e.oficioAtr })),
      trasfondos: TRASFONDOS.map((t, i) => ({ i, n: t.n, texto: t.texto, selected: i === e.trasfondo })),
      trasfondo: e.trasfondo !== null ? TRASFONDOS[e.trasfondo] : null,
      habilidadesFijas: this._habilidadesElegidas().filter(h => h.origen !== "Elegida"),
      catalogo: ["aprendiz", "oficial", "maestro"].map(n => ({
        nivel: PDR.nivelesHabilidad[n].label, bono: PDR.nivelesHabilidad[n].bono,
        lista: this._habilidades.filter(h => h.system.nivel === n).sort((a, b) => a.name.localeCompare(b.name)).map(h => ({
          name: h.name, docta: h.system.docta, checked: !!e.extras[h.name], esX: /\(x\)$/.test(h.name), esp: e.especialidades[h.name] ?? "" }))
      })),
      numExtras: Object.values(e.extras).filter(Boolean).length,
      kitTabla: e.kitTabla || (c ? KIT_DE_CLASE[c.name] ?? "" : ""),
      kitTablas: Object.keys(KITS).map(k => ({ k, selected: k === (e.kitTabla || (c ? KIT_DE_CLASE[c.name] : "")) })),
      kit: this._kitActual(),
      santos: SANTOS.map((s, i) => ({ i, n: i + 1, nombre: s[0], patronazgo: s[1], selected: i === e.santo })),
      santo: e.santo !== null ? SANTOS[e.santo] : null
    };
    ctx.resumenHab = this._habilidadesElegidas();
    ctx.avisosPrerreq = this._avisosPrerrequisitos(ctx.resumenHab);
    return ctx;
  }

  /** Aviso (no bloqueo) de habilidades elegidas sin la anterior del árbol. */
  _avisosPrerrequisitos(lista) {
    const base = (t) => resolverHabilidad(t).base.toLowerCase();
    const tiene = new Set([...lista.map(h => base(h.texto)), ...this.actor.items.filter(i => i.type === "habilidad").map(i => base(i.name))]);
    const avisos = [];
    for (const h of lista) {
      const b = resolverHabilidad(h.texto).base, req = PRERREQUISITOS[b];
      if (req && !req.some(r => tiene.has(r.toLowerCase()))) avisos.push(`${b} (${h.origen.toLowerCase()}) necesita antes ${req.join(" o ")}.`);
    }
    return avisos;
  }

  _kitActual() {
    const tabla = this.e.kitTabla || (this.clase ? KIT_DE_CLASE[this.clase.name] : "");
    if (!tabla || this.e.kitN === null || !KITS[tabla]) return null;
    const entradas = KITS[tabla][this.e.kitN];
    return {
      n: this.e.kitN + 1, tabla,
      entradas: entradas.map((en, j) => ({ ...en, j, opcionesSel: en.opciones?.map(o => ({ o, selected: (this.e.kitElecciones[j] ?? en.opciones[0]) === o })) }))
    };
  }

  /** Lectura de los campos al cambiar. */
  _onRender(context, options) {
    super._onRender(context, options);
    this.element.querySelectorAll("[data-campo]").forEach(el => el.addEventListener("change", ev => {
      const campo = el.dataset.campo;
      let v = el.type === "checkbox" ? el.checked : el.value;
      if (el.type === "number") v = Number(v) || 0;
      if (el.dataset.indice !== undefined) {
        foundry.utils.setProperty(this.e, `${campo}.${el.dataset.indice}`, v);
      } else if (["claseId", "libre", "oficioHab", "oficioAtr", "oficioEsp", "porQue", "kitTabla"].includes(campo)) {
        this.e[campo] = v;
        if (campo === "claseId") { this.e.iniciales = {}; this.e.porQue = ""; this.e.libre = ""; this.e.kitTabla = ""; this.e.kitN = null; }
        if (campo === "kitTabla") this.e.kitN = null;
      } else if (["vicio", "oficio", "trasfondo", "santo"].includes(campo)) {
        this.e[campo] = v === "" ? null : Number(v);
        if (campo === "oficio") { this.e.oficioHab = ""; this.e.oficioAtr = ""; this.e.oficioEsp = ""; }
      } else {
        foundry.utils.setProperty(this.e, campo, v);
      }
      this.render();
    }));
  }

  static async #paso(event, target) {
    const d = Number(target.dataset.delta ?? 0);
    const ir = target.dataset.ir;
    this.e.paso = ir !== undefined ? Number(ir) : Math.max(0, Math.min(PASOS.length - 1, this.e.paso + d));
    this.render();
  }
  static async #tirarTodo() {
    for (const k of ATR) this.e.base[k] = await tirar("3d10+10", PDR.atributos[k], this.actor);
    for (const k of SALV) this.e.base[k] = await tirar("2d10+10", PDR.salvaciones[k], this.actor);
    this.render();
  }
  static async #tirarUno(event, target) {
    const k = target.dataset.clave;
    this.e.base[k] = await tirar(ATR.includes(k) ? "3d10+10" : "2d10+10", PDR.atributos[k] ?? PDR.salvaciones[k], this.actor);
    this.render();
  }
  static async #tirarPorQue() {
    const c = this.clase; if (!c) return;
    const n = await tirar(`1d${c.system.porQue.length}`, c.system.tituloPorQue, this.actor);
    this.e.porQue = c.system.porQue[n - 1];
    this.render();
  }
  static async #tirarSalud(event, target) {
    const que = target.dataset.que;
    if (que === "salud" || que === "todo") this.e.salud = await tirar("1d10+10", "Salud", this.actor);
    if (que === "resolucion" || que === "todo") this.e.resolucion = await tirar("1d5+5", "Resolución", this.actor);
    if (que === "fe" || que === "todo") this.e.fe = await tirar("1d5+5", "Fe", this.actor);
    this.render();
  }
  static async #tirarTabla(event, target) {
    const t = target.dataset.tabla;
    if (t === "vicio") this.e.vicio = (await tirar("1d10", "Vicio", this.actor)) - 1;
    if (t === "oficio") { this.e.oficio = (await tirar("1d100", "Oficio previo", this.actor)) % 100; this.e.oficioHab = ""; this.e.oficioAtr = ""; this.e.oficioEsp = ""; }
    if (t === "trasfondo") this.e.trasfondo = (await tirar("1d20", "Trasfondo", this.actor)) - 1;
    if (t === "santo") this.e.santo = (await tirar("1d20", "Santo patrón", this.actor)) - 1;
    this.render();
  }
  static async #tirarMonedas() {
    const c = this.clase; if (!c) return ui.notifications.warn("Elige primero una clase.");
    this.e.monedas = await tirar(c.system.monedas, "Monedas iniciales", this.actor);
    this.render();
  }
  static async #tirarKit() {
    const tabla = this.e.kitTabla || (this.clase ? KIT_DE_CLASE[this.clase.name] : "");
    if (!tabla) return ui.notifications.warn("Elige una tabla de kit.");
    this.e.kitTabla = tabla;
    this.e.kitN = (await tirar("1d5", `Kit (${tabla})`, this.actor)) - 1;
    this.e.kitElecciones = {};
    this.render();
  }

  /** Aplica todo al actor. */
  static async #finalizar() {
    const e = this.e, c = this.clase, a = this.actor;
    if (!c) return ui.notifications.warn("Falta elegir la clase.");
    if ([...ATR, ...SALV].some(k => !e.base[k])) return ui.notifications.warn("Faltan atributos o salvaciones por tirar.");
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "Crear personaje" },
      content: `<p>Se sobrescribirán los atributos, salvaciones y datos de historia de <strong>${a.name}</strong> y se añadirán la clase, las habilidades y el kit. ¿Continuar?</p>`, rejectClose: false });
    if (!ok) return;
    const mods = this._mods();
    const upd = {};
    for (const k of ATR) upd[`system.atributos.${k}.value`] = e.base[k] + (mods[k] ?? 0);
    for (const k of SALV) upd[`system.salvaciones.${k}.value`] = e.base[k] + (mods[k] ?? 0);
    const salud = e.salud + (mods.salud ?? 0);
    const t = e.trasfondo !== null ? TRASFONDOS[e.trasfondo] : null;
    const pesarMin = 2 + (t?.pesarMin ?? 0);
    Object.assign(upd, {
      "system.salud.value": salud, "system.salud.max": salud,
      "system.heridas.value": 0, "system.heridas.max": 2 + (c.system.heridas || 0),
      "system.pesar.value": pesarMin, "system.pesar.min": pesarMin,
      "system.resolucion.value": e.resolucion + (mods.resolucion ?? 0),
      "system.fe.value": e.fe + (mods.fe ?? 0),
      "system.clase": c.name, "system.porQue": e.porQue,
      "system.monedas": e.monedas + (t?.monedas ?? 0),
      "system.creado": true, "system.fatiga": 0, "system.sangrado": 0
    });
    if (e.vicio !== null) { const v = VICIOS_TABLA[e.vicio]; upd["system.vicio.nombre"] = v[1]; upd["system.vicio.reaccion"] = v[2]; }
    if (e.oficio !== null) upd["system.oficio"] = OFICIOS[e.oficio][1];
    if (t) { upd["system.trasfondo.texto"] = t.texto; upd["system.trasfondo.beneficio"] = t.beneficio; upd["system.trasfondo.defecto"] = t.defecto; }
    if (e.santo !== null) { const s = SANTOS[e.santo]; upd["system.santo"] = `${s[0]} (patrón de: ${s[1]}). Reliquia: ${s[2]} (${s[3]}).`; }
    await a.update(upd);

    // Objetos
    const crear = [];
    const viejas = a.items.filter(i => i.type === "clase").map(i => i.id);
    if (viejas.length) await a.deleteEmbeddedDocuments("Item", viejas);
    crear.push(c.toObject());
    const ya = new Set(a.items.filter(i => i.type === "habilidad").map(i => i.name.toLowerCase()));
    for (const h of this._habilidadesElegidas()) {
      const r = resolverHabilidad(h.texto);
      const nombre = r.especialidad ? `${r.base.replace(/\s*\((x|tierra o agua)\)$/, "")} (${r.especialidad})` : r.nombre;
      if (ya.has(nombre.toLowerCase())) continue;
      ya.add(nombre.toLowerCase());
      const doc = this._habilidades.find(x => x.name.toLowerCase() === r.base.toLowerCase());
      const datos = doc ? doc.toObject() : { name: nombre, type: "habilidad", system: { nivel: "aprendiz" } };
      datos.name = nombre;
      delete datos._id;
      crear.push(datos);
    }
    const kit = this._kitActual();
    if (kit) for (const en of kit.entradas) {
      const datos = await this._datosKit(en, e.kitElecciones[en.j]);
      if (datos) crear.push(datos);
    }
    for (const d of crear) { delete d._id; d.folder = null; }
    await a.createEmbeddedDocuments("Item", crear);
    ChatMessage.implementation.create({ speaker: ChatMessage.getSpeaker({ actor: a }), content: `<div class="pdr-tarjeta"><h3>${a.name} está listo para peregrinar</h3><p>${c.name}${e.oficio !== null ? ", antes " + OFICIOS[e.oficio][1].toLowerCase() : ""}.</p></div>` });
    this.close();
    a.sheet.render(true);
  }

  /** Convierte una entrada de kit en datos de objeto. */
  async _datosKit(en, eleccion) {
    const nombre = en.opciones ? (eleccion ?? en.opciones[0]) : en.nombre;
    if (en.pack && nombre) {
      const pack = game.packs.get(`${SISTEMA}.${en.pack}`);
      const idx = pack ? (await pack.getIndex()).find(i => i.name === nombre) : null;
      if (idx) {
        const doc = await pack.getDocument(idx._id);
        const d = doc.toObject();
        if (en.cantidad && d.system.cantidad !== undefined) d.system.cantidad = en.cantidad;
        // Consumibles: la cantidad del kit se convierte en usos (vendas (3) = 3 usos; dos frascos de un unto ×5 = 10 usos)
        if (en.cantidad && d.system.usos?.max > 0) { const n = d.name === "Vendas" || d.system.usos.max === 1 ? en.cantidad : d.system.usos.max * en.cantidad; d.system.usos = { value: n, max: n }; }
        if (d.type === "arma" || d.type === "armadura") d.system.equipada = true;
        return d;
      }
    }
    return en.crear ? foundry.utils.deepClone(en.crear) : { name: en.texto, type: "equipo", system: { categoria: "kit" } };
  }
}
