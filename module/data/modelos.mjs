/** Modelos de datos (TypeDataModel) de actores y objetos. */
import { PDR, nivelPorPX } from "../config.mjs";

const F = foundry.data.fields;
const entero = (inicial = 0, opts = {}) => new F.NumberField({ required: true, nullable: false, integer: true, initial: inicial, ...opts });
const texto = (inicial = "") => new F.StringField({ required: true, blank: true, initial: inicial });
const html = () => new F.HTMLField({ required: true, blank: true, initial: "" });
const valor = (inicial = 0) => new F.SchemaField({ value: entero(inicial) });
const valorMax = (v = 0, m = 0) => new F.SchemaField({ value: entero(v), max: entero(m) });

/* ------------------------------------------------------------------ */
/*  Actores                                                            */
/* ------------------------------------------------------------------ */

export class PersonajeModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      atributos: new F.SchemaField(Object.fromEntries(Object.keys(PDR.atributos).map(k => [k, valor(0)]))),
      salvaciones: new F.SchemaField(Object.fromEntries(Object.keys(PDR.salvaciones).map(k => [k, valor(0)]))),
      resolucion: new F.SchemaField({ value: entero(0), min: entero(0) }),
      fe: new F.SchemaField({ value: entero(0), min: entero(0) }),
      pesar: new F.SchemaField({ value: entero(2, { min: 0 }), min: entero(2, { min: 0 }), max: entero(20) }),
      salud: valorMax(0, 0),
      heridas: valorMax(0, 2),
      fatiga: entero(0, { min: 0, max: 7 }),
      sangrado: entero(0, { min: 0 }),
      px: entero(0, { min: 0 }),
      pm: entero(0),
      nivel: entero(1, { min: 1 }),
      monedas: entero(0),
      clase: texto(),
      oficio: texto(),
      trasfondo: new F.SchemaField({ texto: texto(), beneficio: texto(), defecto: texto() }),
      vicio: new F.SchemaField({ nombre: texto(), reaccion: texto() }),
      santo: texto(),
      porQue: texto(),
      creado: new F.BooleanField({ initial: false }),
      biografia: html(),
      notas: html()
    };
  }

  prepareDerivedData() {
    const actor = this.parent;
    this.carga = Math.floor((this.atributos.fuerza.value ?? 0) / 10);
    this.nivelCalculado = nivelPorPX(this.px);
    const armaduras = actor.items.filter(i => i.type === "armadura" && i.system.equipada);
    this.pa = armaduras.reduce((s, a) => s + Math.max(0, a.system.pa.value), 0) + bonoPasivo(actor, "pa");
    this.salud.bono = bonoPasivo(actor, "saludMax");
    this.salud.maxTotal = this.salud.max + this.salud.bono;
    this.resonancia = actor.items.filter(i => i.type === "reliquia").reduce((s, r) => s + (r.system.resonancia || 0), 0);
  }
}

export class EmpleadoModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      oficio: texto(),
      combate: valor(0),
      instinto: valor(0),
      lealtad: valor(0),
      resolucion: valor(0),
      fe: valor(0),
      heridas: valorMax(0, 1),
      paga: texto(),
      motivacion: texto(),
      contratante: texto(),
      biografia: html()
    };
  }

  prepareDerivedData() {
    const armaduras = this.parent.items.filter(i => i.type === "armadura" && i.system.equipada);
    this.pa = armaduras.reduce((s, a) => s + Math.max(0, a.system.pa.value), 0) + bonoPasivo(this.parent, "pa");
    // Para la barra del token: Heridas restantes
    this.heridasRestantes = { value: Math.max(0, this.heridas.max - this.heridas.value), max: this.heridas.max };
  }
}

export class CriaturaModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      grupo: texto(),
      combate: new F.NumberField({ required: true, nullable: true, integer: true, initial: 50 }),
      instinto: new F.NumberField({ required: true, nullable: true, integer: true, initial: 50 }),
      pa: valorMax(0, 0),
      heridas: valorMax(0, 1),
      salud: valorMax(10, 10),
      ee: new F.SchemaField({ value: entero(0), max: entero(0) }),
      nivelDemonio: entero(0, { min: 0, max: 7 }),
      demonio: new F.BooleanField({ initial: false }),
      feEspectadores: entero(0),
      heridasExtra: texto(),
      pagina: texto(),
      origen: texto("basico"),
      descripcion: html()
    };
  }
}

/* ------------------------------------------------------------------ */
/*  Objetos                                                            */
/* ------------------------------------------------------------------ */

/**
 * Salvación (o tirada) que debe hacer la víctima de un ataque o poder.
 * clave: cuerpo, miedo, cordura, resolucion, fe, agilidad, fuerza, intelecto, presencia, combate,
 *        «azar:clave1,clave2…» (una al azar) o «desesperacion» (tirada de desesperación).
 * dano: cómo afecta al daño → «siempre» (no lo cambia), «mitad» (la mitad si la supera), «fallo» (solo si falla).
 * Al fallar: perdida (fórmula) de perdidaClave, pesar extra (fórmula), Herida directa (fórmula de la tabla) y texto.
 */
export const salvacionSchema = () => new F.SchemaField({
  clave: texto(),
  dano: texto("siempre"),
  perdidaClave: texto(),
  perdida: texto(),
  pesar: texto(),
  herida: texto(),
  heridaColumna: texto(),
  texto: texto(),
  // Efecto temporal si falla (p. ej. Vil cacofonía: (D) en la siguiente tirada de Combate)
  efectoClave: texto(),
  efectoModo: texto(),
  efectoValor: texto(),
  efectoUsos: texto()
});

/** Mecánica común de ataques y poderes. */
const mecanica = (tirada) => ({
  tirada: texto(tirada),            // combate | instinto | "" (sin tirada: el efecto ocurre y la víctima tira)
  modo: texto(),                    // "" | ventaja | desventaja
  herida: texto(),
  ignoraPA: entero(0, { min: 0 }),
  paExtra: entero(0, { min: 0 }),
  porNivel: texto(),                // daño adicional por cada nivel de poder del demonio (p. ej. «1d5»)
  extraImpar: texto(),              // qué gana por cada nivel impar: «objetivo» o «chorro»
  objetivos: texto(),
  sangrado: entero(0, { min: 0 }),  // sangrado que causa si el daño supera la PA
  heridaGolpe: texto(),             // Herida directa al acertar: fórmula de la tabla (p. ej. «1d10»)
  heridaGolpeColumna: texto(),
  danoExtra: texto(),               // daño adicional aplicable (p. ej. daño automático por asalto)
  danoExtraTexto: texto(),
  tiradaLibre: texto(),             // tirada informativa (duraciones, PA destruida…)
  tiradaLibreTexto: texto(),
  salvacion: salvacionSchema()
});

/** Modificador pasivo o temporal (bonos, (V)/(D), efectos especiales). Ver module/reglas/efectos.mjs. */
/** Suma de bonos pasivos de los objetos activos del actor para una clave (saludMax, pa…). */
function bonoPasivo(actor, clave) {
  let t = 0;
  for (const i of actor.items) {
    const sys = i.system;
    if (!sys.mods?.length) continue;
    const activo = i.type === "arma" || i.type === "armadura" ? sys.equipada : i.type === "plegaria" ? sys.tipo === "escrita" : i.type === "equipo" ? sys.activo : sys.activo !== false;
    if (!activo) continue;
    for (const m of sys.mods) if (m.clave === clave && m.modo === "bono" && !m.condicion) {
      // Protección: solo si la armadura a la que está atada está equipada
      if (clave === "pa" && sys.vinculo) { const v = actor.items.get(sys.vinculo); if (!v?.system.equipada) continue; }
      t += m.valor;
    }
  }
  return t;
}

export const modSchema = () => new F.SchemaField({
  clave: texto(),          // atributo, salvación, "*", "fisico", "mental", "saludMax", "pa", "desesperacionTabla", "heridasTabla", "evitaPesar", "atacadoPorDemoniosD", "custodiaAcerada"…
  valor: new F.NumberField({ required: true, integer: true, initial: 0 }),
  modo: texto("bono"),     // bono | ventaja | desventaja | fallo
  habilidad: texto(),      // nombre de habilidad (si el bono es a una habilidad)
  condicion: texto(),      // si tiene texto, el bono es opcional (casilla en el diálogo)
  soloCuerpo: new F.BooleanField({ initial: false }),
  danoDemonios: texto(),   // daño extra contra demonios (p. ej. «1d5»)
  hiereDemonios: new F.BooleanField({ initial: false })
});
/** Acción con botón (curar, dañar, Pesar, efecto temporal, tabla…). Ver module/reglas/objetos.mjs. */
export const accionSchema = () => new F.SchemaField({
  tipo: texto(), etiqueta: texto(), formula: texto(), clave: texto(), nombre: texto(), texto: texto(),
  objetivo: texto("propio"), duracion: texto(), usosEfecto: texto(), signo: texto("+"), turibulo: new F.BooleanField({ initial: false }),
  mods: new F.ArrayField(modSchema()),
  falloPesar: texto(), falloClave: texto(), falloValor: texto(), falloHerida: new F.BooleanField({ initial: false }), falloSalud: texto(), falloTexto: texto()
});
/** Campos de automatización comunes a los objetos. */
export const automatizacion = (activo = false) => ({
  mods: new F.ArrayField(modSchema()),
  acciones: new F.ArrayField(accionSchema()),
  usos: new F.SchemaField({ value: entero(0, { min: 0 }), max: entero(0, { min: 0 }) }),
  diario: new F.BooleanField({ initial: false }),
  usadoHoy: new F.BooleanField({ initial: false }),
  activo: new F.BooleanField({ initial: activo }),
  vinculo: texto(),
  eleccion: texto(),
  requiere: new F.SchemaField({ clave: texto(), habilidad: texto(), umbral: entero(0), etiqueta: texto() })
});

const modoSchema = () => new F.SchemaField({
  nombre: texto("Ataque"),
  dano: texto("1d10"),
  herida: texto("contundente"),
  ignoraPA: entero(0, { min: 0 }),
  paExtra: entero(0, { min: 0 }),
  distancia: new F.BooleanField({ initial: false }),
  sangrado: entero(0, { min: 0 }),
  salvacion: salvacionSchema()
});

export class ArmaModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...automatizacion(false),
      modos: new F.ArrayField(modoSchema(), { initial: [{ nombre: "Ataque", dano: "1d10", herida: "contundente", ignoraPA: 0, paExtra: 0, distancia: false }] }),
      alcance: texto("Adyacente"),
      coste: texto(),
      especial: texto(),
      dosManos: new F.BooleanField({ initial: false }),
      cantidad: entero(1, { min: 0 }),
      equipada: new F.BooleanField({ initial: false }),
      categoria: texto("arma"),
      origen: texto("basico"),
      descripcion: html()
    };
  }
}

export class ArmaduraModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...automatizacion(false),
      pa: valorMax(1, 1),
      coste: texto(),
      especial: texto(),
      escudo: new F.BooleanField({ initial: false }),
      equipada: new F.BooleanField({ initial: false }),
      origen: texto("basico"),
      descripcion: html()
    };
  }
}

export class EquipoModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...automatizacion(false),
      categoria: texto("general"),
      cantidad: entero(1, { min: 0 }),
      coste: texto(),
      efecto: texto(),
      caracteristica: texto(),
      origen: texto("basico"),
      descripcion: html()
    };
  }
}

export class HabilidadModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      nivel: texto("aprendiz"),
      docta: new F.BooleanField({ initial: false }),
      segmentos: entero(0, { min: 0 }),
      origen: texto("basico"),
      descripcion: html()
    };
  }
  get bono() { return PDR.nivelesHabilidad[this.nivel]?.bono ?? 0; }
}

export class ClaseModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      bonos: new F.ObjectField({ initial: {} }),
      libre: entero(0),
      heridas: entero(0),
      textoBonos: new F.ArrayField(texto()),
      iniciales: texto(),
      inicialesOpciones: new F.ArrayField(new F.ArrayField(texto())),
      extra: texto(),
      monedas: texto("1d10*10"),
      monedasTexto: texto(),
      tituloPorQue: texto("¿Por qué cambiaste de oficio?"),
      porQue: new F.ArrayField(texto()),
      kit: texto(),
      nota: texto(),
      origen: texto("basico"),
      pagina: texto(),
      descripcion: html()
    };
  }
}

export class PlegariaModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...automatizacion(true),
      tipo: texto("hablada"),
      longitud: texto(),
      efecto: texto(),
      duracion: texto(),
      coste: texto(),
      descripcion: html()
    };
  }
}

export class TatuajeModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...automatizacion(true),
      efecto: texto(),
      coste: texto(),
      sesiones: entero(1, { min: 0 }),
      apariencia: texto(),
      origen: texto("basico"),
      descripcion: html()
    };
  }
}

export class ReliquiaModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...automatizacion(true),
      santo: texto(),
      patronazgo: texto(),
      poder: texto(),
      resonancia: entero(0, { min: 0 }),
      descripcion: html()
    };
  }
}

export class AfliccionModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...automatizacion(true),
      tipo: texto("estado"),
      gravedad: texto(),
      efecto: texto(),
      duracion: texto(),
      activa: new F.BooleanField({ initial: true }),
      desventajas: new F.ArrayField(texto()),
      criticosAPifias: new F.BooleanField({ initial: false }),
      desesperacionConD: new F.BooleanField({ initial: false }),
      descripcion: html()
    };
  }
}

export class PoderModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return { ...mecanica(""), dano: texto(), descripcion: html() };
  }
}

export class AtaqueModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...mecanica("combate"),
      dano: texto("1d10"),
      especial: texto(),
      descripcion: html()
    };
  }
}

export const MODELOS_ACTOR = { personaje: PersonajeModel, empleado: EmpleadoModel, criatura: CriaturaModel };
export const MODELOS_OBJETO = {
  arma: ArmaModel, armadura: ArmaduraModel, equipo: EquipoModel, habilidad: HabilidadModel, clase: ClaseModel,
  plegaria: PlegariaModel, tatuaje: TatuajeModel, reliquia: ReliquiaModel, afliccion: AfliccionModel, poder: PoderModel, ataque: AtaqueModel
};
