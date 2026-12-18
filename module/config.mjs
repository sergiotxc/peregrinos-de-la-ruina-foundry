/** Constantes del sistema Peregrinos de la Ruina. */
export const SISTEMA = "peregrinos-ruina";

export const PDR = {
  atributos: {
    fuerza: "Fuerza",
    agilidad: "Agilidad",
    intelecto: "Intelecto",
    combate: "Combate",
    presencia: "Presencia"
  },
  salvaciones: {
    cuerpo: "Cuerpo",
    miedo: "Miedo",
    cordura: "Cordura"
  },
  alterables: {
    resolucion: "Resolución",
    fe: "Fe"
  },
  nivelesHabilidad: {
    aprendiz: { label: "Aprendiz", bono: 10 },
    oficial: { label: "Oficial", bono: 15 },
    maestro: { label: "Maestro", bono: 20 }
  },
  tiposHerida: {
    contundente: "Contundente",
    cortante: "Cortante",
    perforante: "Perforante/Disparo",
    fuego: "Fuego y explosivos",
    masivo: "Masivo"
  },
  alcances: {
    "Adyacente": "Adyacente",
    "Adyacente-Piedra": "Adyacente - a tiro de piedra",
    "Piedra": "A tiro de piedra",
    "Piedra-Flecha": "A tiro de piedra - a tiro de arco",
    "Flecha": "A tiro de arco",
    "Fuera": "Fuera de alcance"
  },
  categoriasEquipo: {
    general: "General",
    incienso: "Incienso",
    unto: "Unto u óleo",
    animal: "Animal o vehículo",
    protesis: "Prótesis",
    instrumento: "Instrumento musical",
    juglar: "Objeto de juglar",
    kit: "Objeto de kit"
  },
  tiposPlegaria: { escrita: "Escrita", hablada: "Hablada" },
  tiposAfliccion: {
    herida: "Herida",
    desesperacion: "Efecto de desesperación",
    estado: "Estado",
    enfermedad: "Enfermedad",
    plaga: "Plaga",
    otro: "Otro"
  },
  /** Niveles de fatiga (p. 32): claves de tirada que reciben (D). */
  fatiga: {
    1: { texto: "(D) a las tiradas de Agilidad.", claves: ["agilidad"] },
    2: { texto: "(D) a las tiradas de Intelecto.", claves: ["intelecto"] },
    3: { texto: "(D) a las tiradas de Fuerza y Combate.", claves: ["fuerza", "combate"] },
    4: { texto: "(D) a salvaciones de Cordura.", claves: ["cordura"] },
    5: { texto: "(D) a salvaciones de Cuerpo.", claves: ["cuerpo"] },
    6: { texto: "(D) a salvaciones de Miedo.", claves: ["miedo"] },
    7: { texto: "Exhausto: (D) a todas las tiradas de atributo y salvaciones.", claves: ["fuerza", "agilidad", "intelecto", "combate", "presencia", "cuerpo", "miedo", "cordura", "resolucion", "fe"] }
  },
  /** Experiencia y puntos de mejora (p. 47). */
  niveles: [
    { nivel: 1, px: 0, pm: 0 }, { nivel: 2, px: 20, pm: 20 }, { nivel: 3, px: 40, pm: 20 },
    { nivel: 4, px: 60, pm: 20 }, { nivel: 5, px: 85, pm: 21 }, { nivel: 6, px: 110, pm: 22 },
    { nivel: 7, px: 135, pm: 23 }, { nivel: 8, px: 165, pm: 24 }, { nivel: 9, px: 195, pm: 25 },
    { nivel: 10, px: 225, pm: 26 }
  ]
};

/** Todas las claves tirables de un personaje con su etiqueta. */
export function etiquetaClave(clave) {
  return PDR.atributos[clave] ?? PDR.salvaciones[clave] ?? PDR.alterables[clave]
    ?? { instinto: "Instinto", lealtad: "Lealtad" }[clave] ?? clave;
}

/** Nivel correspondiente a una cantidad de PX. */
export function nivelPorPX(px) {
  let n = 1;
  for (const fila of PDR.niveles) if (px >= fila.px) n = fila.nivel;
  return n;
}
