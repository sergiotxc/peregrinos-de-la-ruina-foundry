# -*- coding: utf-8 -*-
# Poderes demoníacos (pp. 66-67), aflicciones y estados (pp. 32-36), y tablas tirables varias.

PODERES = [
  ("Adormecer", "Una ola de calor hace que pierdas la sensibilidad en la extremidades y cuerpo. Salvación de Cuerpo para evitar perder 1d10 de Agilidad (objetivo adicional por cada nivel impar)."),
  ("Azote", "Un látigo, cola o tentáculo que trata de agarrarte o hacerte caer: tirada de Agilidad para evitarlo. Dejas caer el arma o escudo si ataca el brazo o te derriba si ataca la pierna."),
  ("Bola de fuego", "Una explosión de fuego. 2d10 de daño a todos los que estén a tiro de piedra. Salvación de Cuerpo o prendes en llamas (1d10 de daño hasta que se apague)."),
  ("Congelar", "Ausencia de calor. 1d10 de daño, salvación de Cuerpo para reducirlo a la mitad (+1d5 de daño por nivel del demonio y objetivo adicional por cada nivel impar)."),
  ("Grito", "Un horrible grito fuerza una salvación de Miedo a todos los que estén adyacentes y a tiro de piedra. 1d10 de daño (la mitad si pasas la salvación) y +1d5 de Pesar."),
  ("Enjambre", "Emite un enjambre de moscas, arañas o escarabajos. 1d5 de daño por asalto y (D) a las tiradas de Combate y Agilidad (objetivo adicional por cada nivel impar)."),
  ("Envolver", "Te oprime con brazos, tentáculos, alas, etc. 1d5 de daño a PA y Salud por asalto (+1d5 de daño por nivel del demonio y objetivo adicional por cada nivel impar). Tirada de Fuerza para escapar."),
  ("Estigmatizar", "Te llenas de dudas e inseguridades. Haz una salvación de Fe o pierdes 1d10 de Presencia (objetivo adicional por cada nivel impar)."),
  ("Fundir", "Ataque contra metales. Pierdes 1d5 PA o el daño de un arma se reduce en 1d5 (objetivo adicional por cada nivel impar)."),
  ("Herir", "Un toque horrible absorbe la vitalidad de la víctima. Haz una salvación de Fe. Si fallas, el objetivo recibe una Herida (tira 1d5+2 en la tabla de heridas, p. 31)."),
  ("Hervir", "Te calienta el cuerpo desde dentro. 1d10 de daño, salvación de Cuerpo para reducirlo a la mitad. Añade un objetivo adicional por cada nivel impar del demonio."),
  ("Llamas", "Lanza un chorro de llamas por sus manos, boca u ojos. 2d5 de daño por cada chorro (gana uno adicional por cada nivel impar)."),
  ("Marchitar", "Te roba fuerza. Salvación de Resolución o recibes 1d5 de daño y pierdes 1d10 de Fuerza (objetivo adicional por cada nivel impar)."),
  ("Mentiras", "Palabras viles que retuercen la mente. Haz una tirada de Intelecto o les das crédito y debes tirar 1d10. Con 1-5 te marchas, con 6-10 empiezas a atacar a los aliados."),
  ("Pesadilla", "Este ataque mental te hace vivir una pesadilla. Haz una salvación de Cordura o te pierdes en ella 2d10 minutos durante los cuales tus únicas acciones son gritar, llorar o pedir clemencia."),
  ("Ráfaga", "Una ola de aire caliente emerge de sus alas o boca. 1d5 de daño (+1d5 adicional por nivel) y tirada de Agilidad o te derriba un asalto."),
  ("Tragar", "Una boca distendida se traga entera a la víctima. 1d5 de daño. Salvación de Resolución para poder actuar tras ser tragado y recibes 1d10 de daño automático cada asalto hasta salir del estómago."),
  ("Invulnerabilidad", "A los demonios no se les puede herir con armas comunes, sino que deben mejorarse con reliquias sagradas, cintas de oración, inscripciones santificadas o metales especiales. También hay óleos y untos que pueden aplicárseles, pero solo durarán un combate."),
  ("Posesión", "Todos los demonios son capaces de poseer personas, animales u objetos. Siempre intentarán controlarlo de la forma más profana para lograr el máximo efecto. Los demonios posesores son expertos y pueden poseer a varios objetos y seres vivos."),
  ("Vil cacofonía", "Un ataque mental, físico y espiritual combinado en un único envite psíquico. Las viles cacofonías pueden hacer daño a la Salud, el Intelecto, la Resolución o incluso la Fe dependiendo de lo que se indique en la entrada del bestiario."),
]

# Mecánica de los poderes demoníacos (pp. 66-67). Decisión del usuario: los físicos (Azote, Envolver, Herir, Llamas,
# Ráfaga, Tragar) tiran Combate; los mentales o de área no tiran nada y solo piden la salvación de la víctima.
from d_mec import S, M
MEC_PODERES = {
  "Adormecer": M(extraImpar="objetivo", salvacion=S("cuerpo", perdida="1d10", perdidaClave="agilidad")),
  "Azote": M(tirada="combate", salvacion=S("agilidad", texto="deja caer el arma o el escudo si ataca el brazo, o cae derribado si ataca la pierna")),
  "Bola de fuego": M(dano="2d10", herida="fuego", objetivos="todos los que estén a tiro de piedra",
    salvacion=S("cuerpo", texto="prende en llamas (1d10 de daño hasta que se apague)"), danoExtra="1d10", danoExtraTexto="En llamas, hasta que se apague"),
  "Congelar": M(dano="1d10", porNivel="1d5", extraImpar="objetivo", salvacion=S("cuerpo", dano="mitad")),
  "Grito": M(dano="1d10", objetivos="todos los que estén adyacentes y a tiro de piedra", salvacion=S("miedo", dano="mitad", pesar="1d5")),
  "Enjambre": M(dano="1d5", extraImpar="objetivo"),
  "Envolver": M(tirada="combate", dano="1d5", porNivel="1d5", extraImpar="objetivo",
    salvacion=S("fuerza", texto="no consigue escapar y sigue oprimido (el daño es a la PA y a la Salud cada asalto)")),
  "Estigmatizar": M(extraImpar="objetivo", salvacion=S("fe", perdida="1d10", perdidaClave="presencia")),
  "Fundir": M(extraImpar="objetivo", tiradaLibre="1d5", tiradaLibreTexto="PA perdida o reducción del daño del arma"),
  "Herir": M(tirada="combate", salvacion=S("fe", herida="1d5+2")),
  "Hervir": M(dano="1d10", extraImpar="objetivo", salvacion=S("cuerpo", dano="mitad")),
  "Llamas": M(tirada="combate", dano="2d5", herida="fuego", extraImpar="chorro"),
  "Marchitar": M(dano="1d5", extraImpar="objetivo", salvacion=S("resolucion", dano="fallo", perdida="1d10", perdidaClave="fuerza")),
  "Mentiras": M(salvacion=S("intelecto", texto="les da crédito y tira 1d10: con 1-5 se marcha, con 6-10 empieza a atacar a los aliados"),
    tiradaLibre="1d10", tiradaLibreTexto="1-5 se marcha, 6-10 ataca a los aliados"),
  "Pesadilla": M(salvacion=S("cordura", texto="se pierde en la pesadilla 2d10 minutos; solo puede gritar, llorar o pedir clemencia"), tiradaLibre="2d10", tiradaLibreTexto="minutos de pesadilla"),
  "Ráfaga": M(tirada="combate", dano="1d5", porNivel="1d5", salvacion=S("agilidad", texto="cae derribado un asalto")),
  "Tragar": M(tirada="combate", dano="1d5", salvacion=S("resolucion", texto="no puede actuar tras ser tragado"),
    danoExtra="1d10", danoExtraTexto="Dentro del estómago, cada asalto"),
}

# Aflicciones: (nombre, tipo, texto, desventajas[list de claves], criticosAPifias)
AFLICCIONES = [
  ("Hambre", "estado", "<ul><li>Si no come en 24 horas, un viajero está hambriento y se hace una salvación de Resolución. Si falla, pierde 1 punto de esta salvación.</li><li>A partir del cuarto día sin comer (o muy poco), debe hacer una salvación de Cuerpo diaria. Si falla, pierde 1d5 puntos de Salud, Fuerza y Cuerpo, y todas las tiradas excepto Fe y Resolución se hacen con (D). Estos puntos solo pueden recuperarse estando convaleciente 1d5 semanas. Si un atributo o salvación se reduce a 0, el paciente está comatoso. Cuando el segundo rasgo caiga a 0, el paciente muere.</li></ul>", []),
  ("Deshidratación", "estado", "<ul><li>Los viajeros que no puedan beber dos litros de agua por día (o cuatro para alguien que esté haciendo mucho esfuerzo) están deshidratados: (D) a tiradas de Agilidad, Intelecto, Cordura y Cuerpo.</li><li>A partir del tercer día sin agua, se gana una Herida diaria hasta morir. Es posible recuperar las Heridas perdidas por deshidratación con 1d5 de descanso con suficiente líquido.</li></ul>", ["agilidad", "intelecto", "cordura", "cuerpo"]),
  ("Insolación", "estado", "<ul><li>3 horas en temperaturas de más de 37 °C sin ropa adecuada, cobijo y agua.</li><li>Las tiradas de atributo y salvaciones tienen (D) salvo Fe y Resolución.</li><li>Los viajeros que sufran de insolación reciben una Herida cada hora hasta que encuentren refugio y provisiones, o mueran.</li></ul>", ["fuerza", "agilidad", "intelecto", "combate", "presencia", "cuerpo", "miedo", "cordura"]),
  ("Hipotermia", "estado", "<ul><li>3 horas en temperaturas de menos de 0 °C sin ropa adecuada, cobijo o un fuego.</li><li>Las tiradas de atributo y salvaciones tienen (D) salvo Fe y Resolución.</li><li>Los viajeros que sufran de hipotermia reciben una Herida cada hora hasta que encuentren refugio y provisiones, o mueran.</li></ul>", ["fuerza", "agilidad", "intelecto", "combate", "presencia", "cuerpo", "miedo", "cordura"]),
  ("Nadar/Ahogarse", "estado", "<ul><li>Se debe hacer una salvación de Cuerpo cada 10 minutos para seguir nadando. Esta salvación tiene (D) si llevas armadura o ropas pesadas. Una salvación fallida recibe 1d5 de Pesar.</li><li>Una persona que desespere en el agua empieza a ahogarse. Alguien que esté ahogándose pierde una Herida cada minuto.</li></ul>", []),
  ("Sangrado", "estado", "<ul><li>Para detener el sangrado se pueden usar ungüentos, vendas, cauterización, etc.</li><li>En combate, si se indica «sangrado (n)», n es la cantidad de puntos de Salud que se pierden cada asalto.</li><li>Fuera de combate se pierden 1d5 de Salud cada asalto (aproximadamente 10 segundos) a menos que se atienda la herida.</li></ul>", []),
  ("Huesos rotos", "estado", "<ul><li>Un ensalmador tiene que colocar el hueso y mantenerlo bien con vendajes apretados o una escayola.</li><li>Curarse lleva 1d5+4 semanas y las actividades que empleen la extremidad rota tienen (D) al menos hasta la mitad de la recuperación.</li></ul>", []),
  ("Borracho", "estado", "<ul><li>Cuando tomes más de dos copas en una hora, haz una salvación de Cuerpo. Si fallas, se te considera borracho: (D) a todas las tiradas de atributo físicas y (V) a las salvaciones de Miedo y Cordura.</li></ul>", ["fuerza", "agilidad", "combate"]),
  ("Caídas", "estado", "<ul><li>1d5 de daño por cada 3 m.</li></ul>", []),
  ("Fuego", "estado", "<ul><li>1d10 de daño por asalto hasta que se extinga.</li></ul>", []),
  ("Infección", "estado", "<ul><li>Si no se atiende una herida tras el combate, puede infectarse. Si no se intenta limpiar o vendar la herida, haz una salvación de Cuerpo. Un fallo indica que la infección arraiga.</li><li>A una herida infectada le cuesta curarse. Cualquier intento de recuperar Salud requiere una salvación de Cuerpo con (D) durante la infección.</li><li>A los tres días, la fiebre causa (D) en las tiradas y salvaciones mentales.</li><li>A los 5 días, la sepsis causa 1d10 de daño por día.</li></ul>", []),
  # Plagas (p. 36)
  ("Los sarpullidos", "plaga", "<p>Una extrema fiebre en la sangre que a veces hace que el cuerpo explote por la presión, convirtiéndose en una niebla roja.</p>", []),
  ("La gran mortandad", "plaga", "<p>Bubas negras e hinchadas; fiebre, y vómitos sangrientos. O fiebre y toser sangre.</p>", []),
  ("La podredumbre", "plaga", "<p>La podredumbre arraiga en los órganos internos llevando a la muerte. Los muertos se alzan y tratan de llenar sus cuerpos vacíos con la carne de los vivos.</p>", []),
  ("El sueño", "plaga", "<p>Los afligidos no pueden despertar y en última instancia se consumen si no se les cuida.</p>", []),
  ("El lamento", "plaga", "<p>La sangre no se coagula y sale por ojos, orejas, nariz y boca hasta que al enfermo no le queda ni una gota.</p>", []),
]
PLAGAS_TEXTO = """<p>Las plagas se extienden rápido y golpean con fuerza. Los viajeros inteligentes pronto aprenden a evitar exponerse a estas virulentas enfermedades. Muy muy pocos son inmunes y las posibilidades de recuperación no son buenas.</p>
<table><thead><tr><th>Exposición y contacto</th><th>Contacto con infectado</th><th>Contacto con cadáveres recientes</th><th>Contacto con cuerpos antiguos</th></tr></thead><tbody>
<tr><td>% de exposición</td><td>90</td><td>70</td><td>30</td></tr>
<tr><td>Evitar el contagio</td><td>Crítico en salvación de Cuerpo</td><td>Salvación de Cuerpo con (D)</td><td>Salvación de Cuerpo</td></tr></tbody></table>
<table><thead><tr><th>1d100</th><th>Mortalidad*</th><th>Días restantes</th></tr></thead><tbody>
<tr><td>00-70</td><td>80 %</td><td>1d5+3</td></tr><tr><td>71-86</td><td>90 %</td><td>1d5+2</td></tr><tr><td>87-95</td><td>95 %</td><td>1d5+1</td></tr><tr><td>96-99</td><td>99 %</td><td>1d5</td></tr></tbody></table>
<p>*Puede evitarse en un santuario o con una reliquia especial.</p>"""

ENFERMEDAD_TEXTO = """<p>Las tierras están llenas de dolencias, desde las producidas por la desnutrición y las condiciones antihigiénicas hasta extrañas plagas extendidas por demonios u otros agentes de dispersión.</p>
<p>Si te expones al contagio, haz una salvación de Cuerpo para ver si lo evitas. Si fallas, tira en la tabla siguiente. Tira 1d10 para conocer la gravedad y varios d10 para dar nombre al mal. Tira 1d5 para saber cuántos síntomas generar.</p>
<table><thead><tr><th>1d10</th><th>Síntomas</th><th>Gravedad</th><th>Nombre</th><th>Nombre*</th></tr></thead><tbody>
<tr><td>1</td><td>Diarrea</td><td>Molestias</td><td>Ampollas</td><td>ardiente</td></tr>
<tr><td>2</td><td>Dolor corporal</td><td>Molestias</td><td>Fiebre</td><td>azul</td></tr>
<tr><td>3</td><td>Dolor de cabeza</td><td>Molestias</td><td>Flujo</td><td>corrupto</td></tr>
<tr><td>4</td><td>Estreñimiento</td><td>Molestias</td><td>Forúnculos</td><td>danzante</td></tr>
<tr><td>5</td><td>Fiebre</td><td>Seria</td><td>Mal</td><td>negro</td></tr>
<tr><td>6</td><td>Infección</td><td>Seria</td><td>Muerte</td><td>pulmonar</td></tr>
<tr><td>7</td><td>Llagas</td><td>Seria</td><td>Sudores</td><td>rojo</td></tr>
<tr><td>8</td><td>Náuseas</td><td>Debilitante</td><td>Temblores</td><td>sangriento</td></tr>
<tr><td>9</td><td>Sarpullidos</td><td>Debilitante</td><td>Tos</td><td>sudoroso</td></tr>
<tr><td>10</td><td>Tos</td><td>Letal</td><td>Viruela</td><td>tembloroso</td></tr></tbody></table>
<p>*Ajusta el género y el plural/singular en función de la columna anterior.</p>
<ul><li>Molestias: 1d5+2 días.<ul><li>2 de fatiga y no se cura hasta recuperarse.</li></ul></li>
<li>Seria: 1d5+5 días.<ul><li>3 de fatiga y no se cura hasta recuperarse.</li></ul></li>
<li>Debilitante: 2d10+10 días.<ul><li>4 de fatiga y no se cura hasta recuperarse.</li></ul></li>
<li>Mortal: rápida (70 %) o lenta (30 %).<ul><li>Exhausto, no se cura.</li><li>Rápida: Los atributos y salvaciones se reducen en 20 por día.*</li><li>Lenta: Los atributos y salvaciones se reducen en 1d10 por día.*</li></ul></li></ul>
<p>*Cuando un atributo o salvación llega a 0, el afligido cae en coma. Cuando dos llegan a 0, el afligido muere.</p>"""

FATIGA = [
  (1, "(D) a las tiradas de Agilidad.", ["agilidad"]),
  (2, "(D) a las tiradas de Intelecto.", ["intelecto"]),
  (3, "(D) a las tiradas de Fuerza y Combate.", ["fuerza", "combate"]),
  (4, "(D) a salvaciones de Cordura.", ["cordura"]),
  (5, "(D) a salvaciones de Cuerpo.", ["cuerpo"]),
  (6, "(D) a salvaciones de Miedo.", ["miedo"]),
  (7, "Exhausto: (D) a todas las tiradas de atributo y salvaciones.", ["fuerza", "agilidad", "intelecto", "combate", "presencia", "cuerpo", "miedo", "cordura", "resolucion", "fe"]),
]

# Tablas tirables simples: (nombre, carpeta, formula, [(lo, hi, texto)], descripcion)
def seq(lista, start=1):
  return [(i + start, i + start, t) for i, t in enumerate(lista)]

TABLAS = []
def T(nombre, carpeta, formula, filas, desc=""):
  TABLAS.append(dict(nombre=nombre, carpeta=carpeta, formula=formula, filas=filas, desc=desc))

T("Santuario: tipo de ritual", "Santuarios", "1d10", seq([
  "Quemar incienso.", "Recitar una oración.", "Lectura devocional diaria.", "Construir un santuario en miniatura con piedrecitas.",
  "Construir un tótem con ramas y hierba.", "Escribir palabras y quemar el papel.", "Orar sobre una comida e ingerirla.",
  "Dibujar un glifo sagrado en una piedra pequeña.", "Meditación matutina.", "Ofrenda de sangre propia."]))
T("Santuario: bonificadores", "Santuarios", "1d10", seq([
  "La Resolución mínima sube a 5.", "La Fe mínima sube a 5.", "Bonificador de +5 a una habilidad relacionada con el dominio del santo.",
  "Cada noche recupera 1d5 puntos extra de Salud.", "El mínimo de un atributo al azar sube 5 puntos.", "El mínimo de una salvación al azar sube 5 puntos.",
  "Te recuperas de una enfermedad no mortal en la mitad del tiempo.", "Restas 1 de las tiradas de desesperación.",
  "Viajas 3 km más rápido de lo normal.", "Restas 1 de las tiradas en la tabla de Heridas."]))
T("Exorcismo: tipo de ataque del demonio", "Fe y demonios", "1d5", seq([
  "Viles cacofonías contra Miedo", "Viles cacofonías contra Cordura", "Viles cacofonías contra Resolución",
  "Tirada de Fuerza contra quien le sujete las extremidades", "Tirada de Fuerza contra quien le sujete la cabeza"]))
T("Boca del Infierno: ¿qué la mantiene abierta?", "Bocas del Infierno", "1d10", seq([
  "Patas quitinosas de insecto.", "Muchos brazos peludos unidos.", "Runas ardientes.", "Una oleaginosa red negra.",
  "Colmillos largos, retorcidos y amarillos.", "Cientos de dedos sangrientos.", "Garras putrefactas.", "Tiras de tendón ensangrentado.",
  "Lanzas y garfios de hueso.", "Cuerpos retorcidos."]))
T("Boca del Infierno: ¿qué se ve en el interior?", "Bocas del Infierno", "1d10", seq([
  "Océano de sangre.", "Pliegues de carne húmeda.", "Un muro de llamas candentes y denso humo.", "Una vorágine oscura.",
  "Una extensión de estrellas.", "Pilares de llama negra.", "Un campo de huesos.", "Un pantano nauseabundo.",
  "Dunas de arena negra bajo una luna roja.", "Chapiteles de metal corroído."]))
ENC_COLS = ["Cavernas", "Ruinas", "Mazmorras", "Ruinas consagradas", "Boca del Infierno"]
ENC = {
  "Animal": ["00-24", "00-14", "00-14", "00-09", None],
  "Bandido": ["25-54", "15-45", "15-25", "10-24", "00-04"],
  "Demonio": ["55-59", None, "26-40", "25-34", "05-44"],
  "Espíritu": ["60-74", "46-88", "41-56", "35-54", "45-54"],
  "Soldado": ["75-79", None, "57-68", "55-69", "55-89"],
  "No muerto": ["80-99", "89-99", "69-99", "70-99", "90-99"],
}
for i, col in enumerate(ENC_COLS):
  filas = []
  for tipo, rangos in ENC.items():
    r = rangos[i]
    if not r: continue
    lo, hi = [int(x) for x in r.split("-")]
    # 00 se representa como 100 en el d100 de Foundry: desplazamos a 1-100 (00->1 ... 99->100)
    filas.append((lo + 1, hi + 1, tipo))
  T("Encuentros: " + col, "Encuentros", "1d100", filas, "Los rangos del libro (00-99) están desplazados en +1 para el d100 de Foundry (1-100).")
T("Demonio: señales de posesión (nueva)", "Fe y demonios", "1d10", seq([
  "Ojos: inyectados en sangre", "Boca: abierta como la de una rana", "Nariz: larga, brillante", "Orejas: apuntadas", "Manos: uñas gordas y afiladas",
  "Brazos: articulación adicional", "Pies: dedos abiertos y uñas duras", "Piernas: articulaciones que se doblan de forma antinatural",
  "Pecho: repleto de llagas supurantes", "Espalda: pelo grueso crece a parches"]))
T("Demonio: señales de posesión (progresando)", "Fe y demonios", "1d10", seq([
  "Ojos: pupilas de cabra", "Boca: estirándose como la de una serpiente", "Nariz: alargada y ganchuda", "Orejas: peludas",
  "Manos: manos ennegrecidas con forma de garra", "Brazos: escamado como la pata de un ave", "Pies: arco del pie alargado",
  "Piernas: longitud extraña", "Pecho: retorcido y abultado", "Espalda: espinas protuberantes"]))
T("Demonio: señales de posesión (avanzada)", "Fe y demonios", "1d10", seq([
  "Ojos: rezuman un líquido negro", "Boca: imposiblemente amplia y llena de colmillos", "Nariz: aplastada como la de un murciélago",
  "Orejas: enormes, con cuernos", "Manos: demasiadas falanges", "Brazos: prensil y tentaculado", "Pies: pezuña partida",
  "Piernas: escamadas como un lagarto", "Pecho: piel repleta de cortezas y quemada", "Espalda: alas de murciélago"]))
T("Animal poseído: mejoras", "Fe y demonios", "1d10", seq([
  "Agrandado: Mayor de lo normal: +1d5 Heridas.", "Alas: Alas de murciélago: puede volar.", "Blindado: Osteodermos adicionales: +1d5 PA.",
  "Cola: Cola huesuda como un látigo: ataque extra de 1d10. Si golpea, debes pasar una tirada de Agilidad o te derriba un asalto.",
  "Dientes: Colmillos extra grandes: +3d5 de daño.", "Espinas: Cubierto de espinas y pinchos que causan 2d5 de daño a atacantes que golpeen al animal poseído con éxito.",
  "Musculoso: Hinchado por exceso de musculatura: +1d10×3 a Combate.", "Poder: Sus ojos brillan con una luz siniestra: 1d5/2 poderes demoníacos al azar (pp. 66 y 67).",
  "Veneno: Cada asalto pierdes 1d5 de daño y 1d5 puntos de un atributo al azar. Tira 1d5: (1) Combate, (2) Fuerza, (3) Intelecto, (4) Agilidad, (5) Presencia.",
  "Vil cacofonía: Ataque mental: si fallas una salvación de Resolución, recibes 1d5 de daño, pierdes 1d5 de Miedo y 1 de Resolución."]))
T("Poderes demoníacos (al azar)", "Fe y demonios", "1d17", seq([p[0] + ": " + p[1] for p in PODERES[:17]]))
T("Bestia infernal: ¿qué partes?", "Fe y demonios", "1d10", seq(["Reptiliana", "Aviar", "Cabra, oveja o bova", "Cerdo/Jabalí", "Pez/Tiburón",
  "Cangrejo/Gamba", "Murciélago", "Pulpo/Calamar", "Oso/Lobo", "Insecto/Larva"]))
T("Enfermedad: síntomas", "Enfermedades", "1d10", seq(["Diarrea", "Dolor corporal", "Dolor de cabeza", "Estreñimiento", "Fiebre", "Infección", "Llagas", "Náuseas", "Sarpullidos", "Tos"]))
T("Enfermedad: gravedad", "Enfermedades", "1d10", [(1, 4, "Molestias: 1d5+2 días. 2 de fatiga y no se cura hasta recuperarse."), (5, 7, "Seria: 1d5+5 días. 3 de fatiga y no se cura hasta recuperarse."),
  (8, 9, "Debilitante: 2d10+10 días. 4 de fatiga y no se cura hasta recuperarse."), (10, 10, "Letal: rápida (70 %) o lenta (30 %). Exhausto, no se cura. Rápida: los atributos y salvaciones se reducen en 20 por día. Lenta: se reducen en 1d10 por día.")])
T("Enfermedad: nombre (1.ª parte)", "Enfermedades", "1d10", seq(["Ampollas", "Fiebre", "Flujo", "Forúnculos", "Mal", "Muerte", "Sudores", "Temblores", "Tos", "Viruela"]))
T("Enfermedad: nombre (2.ª parte)", "Enfermedades", "1d10", seq(["ardiente", "azul", "corrupto", "danzante", "negro", "pulmonar", "rojo", "sangriento", "sudoroso", "tembloroso"]))
T("Plaga: mortalidad", "Enfermedades", "1d100", [(1, 71, "Mortalidad 80 %. Días restantes: 1d5+3."), (72, 87, "Mortalidad 90 %. Días restantes: 1d5+2."),
  (88, 96, "Mortalidad 95 %. Días restantes: 1d5+1."), (97, 100, "Mortalidad 99 %. Días restantes: 1d5.")],
  "Los rangos del libro (00-99) están desplazados en +1 para el d100 de Foundry. *Puede evitarse en un santuario o con una reliquia especial.")
COMP = [
  ("1-2*", "Cansado: +1 en la tirada del día siguiente.", "Traqueteo: +1 a la tirada del día siguiente.", "Traqueteo: +1 a la tirada del día siguiente.", "Irritable: +1 a la tirada del día siguiente.", "Ignóralo o 1 hora durante el descanso."),
  ("3-4*", "Ampollas: +2 a la tirada del día siguiente.", "Reparación menor: +2 a la tirada del día siguiente.", "Reparación menor: +2 a la tirada del día siguiente.", "Cuidados adicionales: +2 a la tirada del día siguiente.", "Ignóralo o 2 horas durante el descanso."),
  ("5-6", "Pie torcido (1d5 días de reposo).", "Rueda rota (necesita reparaciones).", "Rueda rota (necesita reparaciones).", "La montura se tuerce una pata (1d5 días de reposo).", "Reparaciones: cada tirada lleva 2 horas, hay que sacar éxito en 1."),
  ("7-8", "Esguince (2d5 días de reposo).", "Avería grave (necesita reparaciones).", "Avería grave (necesita reparaciones).", "La montura tiene un esguince (2d5 días de reposo).", "Reparaciones: cada tirada lleva 2 horas, hay que sacar éxito en 2."),
  ("9", "Pierna o brazo roto (huesos, p. 37).", "Eje roto (necesita repuesto).", "Eje roto (necesita repuesto).", "La montura se rompe el tobillo (hay que reemplazarla).", "Reparaciones: cada tirada lleva 2 horas, hay que sacar éxito en 2 y tener repuestos."),
  ("10", "Tira en la tabla de heridas, p. 31.", "Carro destruido.", "Carreta destruida.", "La montura muere.", "N/A"),
]
for i, modo in enumerate(["A pie", "En carro", "En carreta", "Montando"]):
  filas = []
  for r in COMP:
    rng = r[0].replace("*", "")
    lo, hi = (int(rng.split("-")[0]), int(rng.split("-")[-1]))
    filas.append((lo, hi, r[i + 1] + " Tiempo perdido: " + r[5]))
  T("Viaje: complicaciones (" + modo.lower() + ")", "Viajes", "1d10", filas,
    "Rápido: tira 1d5. Intenso: tira 1d10. *Los resultados de 1-4 asumen que los viajeros han completado la distancia de viaje. El problema y el tiempo perdido asociados con esos resultados son una situación binaria: o bien te tomas el tiempo extra de descanso, mantenimiento o atención de la montura, o añades el penalizador a la tirada de viaje del siguiente día. Los resultados de 5 o más requieren una tirada porcentual para ver lo lejos que habían viajado antes de tener el percance, y se debe dedicar el tiempo de reparación antes de poder proseguir el camino.")

# ---- Chain Censer
T("Iniciado: salvaciones de Cordura con fallo crítico", "Chain Censer", "1d10", seq([
  "El demonio no responderá hasta que el iniciado consuma carne cruda.", "El demonio no responderá hasta que el iniciado se trague dos huevos crudos.",
  "El demonio no responderá hasta que el iniciado beba sangre animal.", "El demonio no responderá hasta que el iniciado duerma 8 horas.",
  "El demonio duerme hasta que el iniciado se corte con una daga (1d5 de daño).", "La invocación se vuelve en su contra y el efecto se aplica al iniciado; tira 1d5 en esta tabla.",
  "La invocación alcanza a un objetivo al azar a alcance adyacente; tira 1d5 en esta tabla.", "La invocación alcanza a un objetivo al azar a tiro de piedra; tira 1d5 en esta tabla.",
  "El demonio araña desde dentro (1d5+5 de daño). Hay que arreglar el tatuaje de vinculación o se aplica automáticamente el resultado 10 en el siguiente fallo con el mismo demonio.",
  "El demonio sale explotando del cuerpo del iniciado y le causa 1 Herida al escapar."]))
T("Pushermun: desencadenante", "Chain Censer", "1d10", seq(["Beber agua limpia", "Comer", "Contacto piel con piel", "Hacer una compra", "Lavarse el cuerpo",
  "Cantar o bailar", "Rezar", "Apostar", "Mantener relaciones sexuales", "Hacerse un tatuaje"]))
T("Pushermun: efecto", "Chain Censer", "1d10", seq([
  "Alucinaciones: (D) en las salvaciones de Cordura durante 1 día.", "Paranoia: (D) en las salvaciones de Miedo durante 1 día.",
  "Somnolencia: (D) en las salvaciones de Agilidad durante 1 día.", "Desapego: (D) en las salvaciones de Resolución durante 1 día.",
  "Confianza: tiradas de Presencia con (V), pero tiradas de Intelecto con (D) durante 1d5 horas.",
  "Manía: salvaciones de Miedo con (V), pero salvaciones de Cordura con (D) durante 1d5 horas.",
  "Adrenalina: tiradas de Fuerza, Combate o Agilidad con (V), pero salvaciones de Cuerpo con (D) durante 1d5 horas.",
  "Concentración: (V) en las siguientes 1d5 tiradas. Después, (D) en todas las tiradas hasta que el efecto de la droga pase al cabo de 1d5 horas.",
  "Alivio del dolor: recuperas 1d5 de Salud. Cuando el efecto de la droga pase al cabo de 1d5 horas, pierdes 1 de Salud.",
  "Euforia: reduce el Pesar en 1d5. Cuando el efecto de la droga pase al cabo de 1d5 horas, aumenta el Pesar en 1d5 y haz una tirada de desesperación."]))
T("Aguafiestas: ansia", "Chain Censer", "1d10", seq(["Sangre", "Bichos y gusanos", "Tiza y tierra", "Heces y orina", "Uñas de manos y pies", "Carne", "Pelo y pelaje", "Papel", "Metales preciosos", "Reliquias"]))
BANDAS = [
  ("1-3", ["2 bandidos con cuero", "4 bandidos con cuero", "5 bandidos con malla", "8 bandidos con malla"]),
  ("4-5", ["4 campesinos con cuero", "3 bárbaros con cuero", "4 soldados con malla", "2 asesinos con cuero, 3 caballeros con placas"]),
  ("6-7", ["2 zombis", "4 zombis", "5 esqueletos", "5 necrófagos"]),
  ("8-9", ["2 mosquitos infernales", "3 infantes infernales", "5 bestias infernales", "5 agresores infernales"]),
  ("10", ["1 perro salvaje poseído con 2 mejoras", "2 lobos poseídos con 3 mejoras", "1 jabalí poseído con 2 mejoras", "1 oso poseído con 2 mejoras"]),
]
filas = []
for (rng, cols) in BANDAS:
  lo, hi = (int(rng.split("-")[0]), int(rng.split("-")[-1]))
  for j, (clo, chi) in enumerate([(1, 4), (5, 7), (8, 9), (10, 10)]):
    for a in range(lo, hi + 1):
      for b in range(clo, chi + 1):
        filas.append((a, b, cols[j]))
# Se convierte en tabla 2d10 combinada (primer d10 = filas, segundo d10 = columnas): resultado = (a-1)*10 + b
filas2 = [((a - 1) * 10 + b, (a - 1) * 10 + b, txt) for (a, b, txt) in filas]
T("Juramentados: compañeros de la banda", "Chain Censer", "1d100", filas2,
  "Tira 2d10 en esta tabla: el primer d10 es la fila (decenas) y el segundo la columna (unidades). En Foundry se tira 1d100: decenas (0-9) = primer d10 - 1, unidades (1-10) = segundo d10. Las estadísticas de los enemigos están en el bestiario.")
T("Juramentados: elementos (soldados infernales)", "Chain Censer", "1d10", seq(["Cabra/oveja", "Serpiente/lagarto", "Insecto/gusano", "Cangrejo/pez", "Rata/sapo", "Murciélago/caracol", "Cerdo/oso", "Pulpo/pavo real", "Águila/loro", "Burro/alce"]),
  "Elementos (máscaras, yelmos, estandartes) y partes híbridas de los soldados infernales. Fila del libro: Tahalí Azul, Candallero, Flat Jack/Jane, Necio Dorado, Pushermun, Saffright, Aguafiestas, Bruja del Trueque, Templario de las Borlas, Voz del Vacío.")
T("Juramentados: armas de la banda", "Chain Censer", "1d10", seq(["Tahalí Azul: látigos/garrotes", "Candallero: hachas de batalla/frascos de aceite", "Flat Jack/Jane: dagas oxidadas",
  "Necio Dorado: espadas con tinte dorado", "Pushermun: dardos/dagas", "Saffright: ballestas/bastones", "Aguafiestas: mazas/guadañas de guerra", "Bruja del Trueque: armas de asta",
  "Templario de las Borlas: espadas/arcos", "Voz del Vacío: látigo/dagas"]))
T("Soberano Olvidado: título", "Chain Censer", "1d10", seq(["Duque", "Duquesa", "Señor", "Dama", "Caudillo", "Princesa", "Príncipe", "Emperador", "Reina", "Rey"]))
T("Soberano Olvidado: nombre", "Chain Censer", "1d10", seq(["Windsor", "Byron", "Stroud", "Lightfoot", "Gregarin", "Macheze", "Dewthorne", "Ironhand", "Volfe", "Braunhauer"]))
T("Soberano Olvidado: descriptor", "Chain Censer", "1d10", seq(["el de Sangre de Lobo", "el Cobarde", "el Loco", "el Bondadoso", "el Sabio", "el Justo", "el Menor", "el Loco", "el Firme", "el Perdido"]))
T("Soberano Olvidado: símbolo de poder", "Chain Censer", "1d10", seq(["Tablilla", "Cetro", "Vara", "Báculo", "Balanza", "Espada", "Incensario", "Calavera", "Cornucopia", "Copa"]))
T("Coro Infernal: instrumentos", "Chain Censer", "1d10", seq([
  "Flauta y tamboril a juego, con una cabeza de jabalí sonriente adornando el extremo de la flauta.", "Lira con «Para mi amada» grabado en la caja de resonancia.",
  "Pandereta con el blasón de una casa noble local teñido en el parche.", "Laúd con trastes decorados con incrustaciones de concha.", "Flauta de pan tallada en madera de sangre.",
  "Lira con un motivo floral de pan de oro en los brazos y el travesaño.", "Flauta de plata con dorados florales a lo largo.", "Lira con clavijas rematadas con joyas.",
  "Vuelve a tirar. El objeto también es una reliquia que aumenta la habilidad Arte (música) en 10 al tocarlo.", "Vuelve a tirar. El objeto también es una reliquia que reduce el Pesar en 1 al tocarlo."]))
QUE_LLEVABAN = [
  "Aguja larga y afilada", "Pipa y bolsita de hierba para fumar", "Dientes de leche en un vial", "Bolsa de setas comestibles", "Tarro lleno de huevas de rana (183)",
  "Bolsa de caramelos de cristal", "Brazalete de hierro hecho de huesos", "Brazalete de cobre de enredaderas", "Anillo de plata con piedra azul", "Monedas de cobre antiguas (7)",
  "Vidrio de colores que representa a un ángel", "Vial vacío con tapón de corcho", "Lengua seca, quizá humana", "Flauta tallada a mano", "Pergamino con una canción de taberna perdida",
  "Vial de tinta de tatuar", "Juego de campanillas de metal", "Saco de canicas de cristal diminutas (44)", "Silbato de hojalata", "Salchichas secas (6)",
  "Caballero de metal de cuerda de 15 cm", "Dados de taba (5)", "Piel de serpiente curada de casi 3 m", "Monedas modernas (42)", "Rubí pequeño (1)",
  "Vela negra medio quemada", "Brújula bien construida", "Conos de incienso almizclado (3)", "Bolsa de monedas sin acuñar (29)", "Medallón de santo estropeado",
  "Perlas negras (5)", "Saco de bolitas de metal (37)", "Ojo demoníaco de cristal", "Estatuilla de la fertilidad de madera", "Un dedo seco de aspecto humano",
  "Relicario diminuto enjoyado", "Calavera de pájaro de metal", "Garra curva de marfil (1d5 de daño)", "Rabos de cerdo secos (9)", "Oreja de piedra de una estatua",
  "Sarta de cuentas de oración", "Símbolo sagrado de los Ciclos", "Formón de madera (1d5 de daño)", "Venda sin usar", "Cuerda de arco nueva",
  "Tambor de mano pequeño", "Vial de agua bendita", "Paquete de cuerdas de laúd", "Cilindro de jade", "Un collar de huesos de dedos del pie",
  "Pendientes de plata (2)", "Tarro de miel pegajosa", "Crótalos (4)", "Vial de limo púrpura viscoso", "Un himno perdido a Arevadah",
  "Mano monstruosa marchita", "Muñeca hecha de pelo humano atado", "Relicario con un vial de sangre", "Agujas de tatuar de hueso (5) y mazo", "Setas psicodélicas secas",
  "Petaca de zumo rojo, espeso y dulce", "Estatua demoníaca tallada en ónice", "Cristales de amatista (3) en una bolsita", "Marioneta muy articulada de 20 cm", "Yesquero con incrustación de jade de dos amantes",
  "Moneda de oro con un símbolo demoníaco", "Pergamino aceitado que contiene púas de plata de 20 cm (3)", "La mitad de una plegaria en un pergamino quemado", "Bramante enrollado alrededor de un fragmento de cristal rojo", "Pluma brillante, blanca y casi indestructible",
  "Yesquero que contiene una mota caliente y brillante que nunca se apaga", "Bolsa aceitada con granos de centeno infectados de cornezuelo (48)", "Repollo seco que parece una cabeza humana", "Manivela, clavijas y teclas de zanfona", "Juguete infantil de madera: un caballero articulado luchando contra un demonio",
  "Bolsa de cuero con polvo inflamable", "Daga de obsidiana (1d5 de daño, 50 % de posibilidades de romperse)", "Tela costrosa de sangre negra seca", "Trozo de ámbar con una gota de sangre atrapada", "Pergamino de un tatuaje de poder desconocido",
  "Porra (1d5 de daño, +1d10 si el ataque golpea la cabeza o la cara)", "Navaja (1d5 de daño solo si el oponente tiene menos de PA 3)", "Ilustración de un cometa funesto en el cielo nocturno", "Pergamino con instrucciones para cerrar una boca del Infierno en el Espanto", "Bolsa con un zafiro tallado y pulido",
  "Palo de 20 cm con un chiste blasfemo tallado", "Pergamino doblado con una pequeña cantidad de una especia fragante", "Bolsa de tela con monedas modernas (63) y una pesada moneda negra", "Puntas de flecha de metal (7) y de obsidiana (3)", "Dardos de aspecto horrible (3) con emplumado de pelo negro y áspero (1d5 +2 de daño)",
  "Piel tatuada y seca convertida en pergamino", "Monedas modernas (28) envueltas en un trapo ensangrentado", "Colmillo amarillo de 30 cm (1d5 de daño)", "Piedra negra pulida con la runa de la Custodia acerada", "Bolsita con ágatas de colores (8)",
  "Placas de metal de 7 cm (4) con extraños glifos", "Daga pesada y curva con un pomo de calavera sonriente (1d5 +2 de daño)", "Flor aplastada y seca que parece una calavera humana", "Pergamino pintado de un santo olvidado", "Plegaria sagrada tallada en un fémur humano",
]
T("¿Qué llevaban? (objetos al azar)", "Chain Censer", "1d100", seq(QUE_LLEVABAN),
  "Esta tabla de objetos se puede usar para saquear cuerpos (tira 1-3 veces), al crear un personaje (tira 1 vez) o siempre que necesites generar un objeto al azar. ¡Algunos podrían ser más interesantes si no son exactamente lo que parecen!")
