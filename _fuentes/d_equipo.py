# -*- coding: utf-8 -*-
# Armas (guarda delantera), armaduras, equipo, inciensos, untos, animales, prótesis (pp. 20-23, 38),
# tatuajes (pp. 24-25), plegarias (pp. 49-50), reliquias (p. 54) y objetos de Chain Censer (pp. 12-13).

# modos: lista de perfiles {nombre, dano, herida, alcance, ignoraPA, paExtra}
# herida: contundente | cortante | perforante | fuego | masivo
ARMAS = [
  dict(nombre="Arco largo", dano="1d10", herida="perforante", alcance="Piedra-Flecha", coste=60, dosManos=True,
       especial="A distancia. Ignora 3 de PA.", modos=[dict(nombre="Disparo", dano="1d10", herida="perforante", ignoraPA=3, distancia=True)],
       desc="Arco largo: 1d10 de daño. Tipo de daño: perforante/disparo. Especial: a distancia. Ignora 3 puntos de PA."),
  dict(nombre="Arma de asta", dano="1d10+1d5", herida="cortante", alcance="Adyacente", coste=30, dosManos=True,
       especial="(D) en tiradas de Agilidad en combate. Ignora 2 de PA.", modos=[dict(nombre="Golpe", dano="1d10+1d5", herida="cortante", ignoraPA=2)]),
  dict(nombre="Ballesta", dano="1d10", herida="perforante", alcance="Piedra-Flecha", coste=75, dosManos=True,
       especial="A distancia. Ignora 2 de PA. No es necesaria la habilidad Tiro con arco.", modos=[dict(nombre="Disparo", dano="1d10", herida="perforante", ignoraPA=2, distancia=True)]),
  dict(nombre="Bastón", dano="1d5", herida="contundente", alcance="Adyacente", coste=10, dosManos=True,
       especial="(V) en tiradas de Agilidad en combate.", modos=[dict(nombre="Golpe", dano="1d5", herida="contundente")]),
  dict(nombre="Daga", dano="1d5", herida="cortante", alcance="Adyacente-Piedra", coste=10,
       especial="Cuerpo a cuerpo y a distancia. Explota: si sale un 5, vuelve a tirar el daño.",
       modos=[dict(nombre="Tajo (cortante)", dano="1d5x5", herida="cortante"), dict(nombre="Puñalada o lanzada (perforante)", dano="1d5x5", herida="perforante")],
       desc="Daga: 1d5 de daño. Tipo de daño: cortante o perforante. Especial: cuerpo a cuerpo y a distancia. Explota."),
  dict(nombre="Dardo (5)", dano="1d5", herida="perforante", alcance="Piedra", coste=8, cantidad=5,
       especial="Se rompe si hace daño máximo.", modos=[dict(nombre="Lanzamiento", dano="1d5", herida="perforante", distancia=True)]),
  dict(nombre="Espada (cortante)", dano="1d10+1", herida="cortante", alcance="Adyacente", coste=35, dosManos=True,
       especial="+1 de daño.", modos=[dict(nombre="Tajo", dano="1d10+1", herida="cortante")],
       desc="Espada (cortante): 1d10 de daño. Tipo de daño: cortante. Especial: +1 de daño cada golpe."),
  dict(nombre="Espada (perforante)", dano="1d10", herida="perforante", alcance="Adyacente", coste=40,
       especial="Ignora 1 de PA.", modos=[dict(nombre="Estocada", dano="1d10", herida="perforante", ignoraPA=1)]),
  dict(nombre="Garrote", dano="1d5", herida="contundente", alcance="Adyacente", coste=3,
       especial="Se rompe si hace daño máximo.", modos=[dict(nombre="Golpe", dano="1d5", herida="contundente")]),
  dict(nombre="Guadaña de guerra", dano="1d10+1d5", herida="cortante", alcance="Adyacente", coste=25, dosManos=True,
       especial="(D) en tiradas de Agilidad en combate. Ignora 1 de PA.", modos=[dict(nombre="Tajo", dano="1d10+1d5", herida="cortante", ignoraPA=1)]),
  dict(nombre="Hacha de batalla", dano="1d10", herida="cortante", alcance="Adyacente", coste=35, dosManos=True,
       especial="Ignora 2 de PA.", modos=[dict(nombre="Tajo", dano="1d10", herida="cortante", ignoraPA=2)],
       desc="Hacha de batalla: 1d10 de daño. Tipo de daño: cortante. Especial: ignora 2 puntos de PA."),
  dict(nombre="Hacha de mano", dano="1d10", herida="cortante", alcance="Adyacente", coste=25,
       especial="Ignora 1 de PA.", modos=[dict(nombre="Tajo", dano="1d10", herida="cortante", ignoraPA=1)]),
  dict(nombre="Honda", dano="1d5", herida="contundente", alcance="Piedra-Flecha", coste=2,
       especial="N/A", modos=[dict(nombre="Disparo", dano="1d5", herida="contundente", distancia=True)]),
  dict(nombre="Lanza de caballería", dano="2d10", herida="perforante", alcance="Adyacente", coste=10, rompe50=True,
       especial="Descabalga: el oponente debe pasar una tirada de Combate o cae. 50 % de posibilidades de romperse al golpear.",
       modos=[dict(nombre="Carga", dano="2d10", herida="perforante", salvacion=dict(clave="combate", dano="siempre", texto="cae del caballo (descabalgado)"))],
       desc="Lanza de caballería: 2d10 de daño. Tipo de daño: perforante. Especial: descabalga."),
  dict(nombre="Lanza", dano="1d10", herida="perforante", alcance="Adyacente-Piedra", coste=15,
       especial="Cuerpo a cuerpo y a distancia. Se puede preparar contra un oponente que cargue para causarle 1d5 de daño adicional. A una mano si se usa con escudo.",
       modos=[dict(nombre="Cuerpo a cuerpo", dano="1d10", herida="perforante"), dict(nombre="Preparada contra una carga", dano="1d10+1d5", herida="perforante"), dict(nombre="Lanzada (a distancia)", dano="1d5", herida="perforante", distancia=True)],
       desc="Lanza: 1d10 de daño cuerpo a cuerpo, 1d5 al lanzarse. Tipo de daño: perforante. Especial: cuerpo a cuerpo y a distancia. Se puede preparar contra un oponente que cargue para causarle 1d5 de daño adicional."),
  dict(nombre="Látigo", dano="1d5", herida="cortante", alcance="Piedra", coste=20,
       especial="El objetivo cae si falla una tirada de Agilidad. 1 asalto para levantarse.", modos=[dict(nombre="Latigazo", dano="1d5", herida="cortante", salvacion=dict(clave="agilidad", dano="siempre", texto="cae al suelo; tarda 1 asalto en levantarse"))]),
  dict(nombre="Martillo de guerra", dano="1d10", herida="contundente", alcance="Adyacente", coste=45,
       especial="-1 de PA extra al golpear o ignora 2 PA.",
       modos=[dict(nombre="Contundente (-1 PA extra)", dano="1d10", herida="contundente", paExtra=1), dict(nombre="Perforante (ignora 2 PA)", dano="1d10", herida="perforante", ignoraPA=2)]),
  dict(nombre="Maza", dano="1d10", herida="contundente", alcance="Adyacente", coste=30,
       especial="-1 de PA extra al golpear.", modos=[dict(nombre="Golpe", dano="1d10", herida="contundente", paExtra=1)],
       desc="Maza: 1d10 de daño. Tipo de daño: contundente. Especial: -1 de PA a la armadura."),
]
NOTA_ARMAS = "* Arma de dos manos. ** 50 % de posibilidades de romperse al golpear. *** A una mano si se usa con escudo."

# Añadidos de prótesis (p. 38) que hacen daño
ARMAS_PROTESIS = [
  dict(nombre="Añadido de prótesis: aceite incendiario", coste=15, dano="1d10", herida="fuego", alcance="Adyacente", especial="1d10 + llamas (cono) 1d5 asaltos.", modos=[dict(nombre="Cono de llamas", dano="1d10", herida="fuego")], categoria="protesis"),
  dict(nombre="Añadido de prótesis: cuchilla con resorte", coste=150, dano="1d10", herida="cortante", alcance="Adyacente", especial="1d10 de daño cortante.", modos=[dict(nombre="Cuchillada", dano="1d10", herida="cortante")], categoria="protesis"),
  dict(nombre="Añadido de prótesis: cuchilla visible", coste=85, dano="1d5", herida="cortante", alcance="Adyacente", especial="1d5 de daño cortante.", modos=[dict(nombre="Cuchillada", dano="1d5", herida="cortante")], categoria="protesis"),
  dict(nombre="Añadido de prótesis: lanzadardos (6)", coste=45, dano="1d5", herida="perforante", alcance="Piedra", especial="1d5 de daño perforante.", modos=[dict(nombre="Dardo", dano="1d5", herida="perforante", distancia=True)], categoria="protesis"),
]

# Objetos de juglar de Chain Censer con daño
ARMAS_CC = [
  dict(nombre="Pelotas de piedra pulida (3)", coste=15, dano="1d5", herida="contundente", alcance="Piedra", especial="Pelotas de malabares. 1d5 de daño.", modos=[dict(nombre="Lanzamiento", dano="1d5", herida="contundente", distancia=True)], origen="chain"),
  dict(nombre="Daga de malabares", coste=12, dano="1d5", herida="perforante", alcance="Adyacente-Piedra", especial="Daga equilibrada para malabares. 1d5 de daño.", modos=[dict(nombre="Lanzamiento", dano="1d5", herida="perforante", distancia=True)], origen="chain"),
  dict(nombre="Cayado", coste=0, dano="1d5", herida="contundente", alcance="Adyacente", especial="Aparece en los kits de entrenador de animales con 1d5 de daño.", modos=[dict(nombre="Golpe", dano="1d5", herida="contundente")], origen="chain"),
  dict(nombre="Mazas de malabares (3)", coste=0, dano="1d5", herida="contundente", alcance="Adyacente-Piedra", especial="Aparecen en los kits de malabarista, acróbata y bufón con 1d5 de daño.", modos=[dict(nombre="Golpe o lanzamiento", dano="1d5", herida="contundente")], origen="chain"),
]

ARMADURAS = [
  dict(nombre="Ropa", pa=1, coste="1+", especial="N/A"),
  dict(nombre="Cuero", pa=3, coste=65, especial="N/A"),
  dict(nombre="Malla", pa=5, coste=120, especial="(D) en tiradas de natación. Ruidosa."),
  dict(nombre="Placas", pa=8, coste=200, especial="(D) en tiradas de natación. Ruidosa. Lleva un asalto más moverse entre alcances."),
  dict(nombre="Escudo", pa=1, coste=15, escudo=True, especial="Está hecho para recibir daño y no pierde PA con normalidad a menos que se decida absorber todo el daño de un ataque. Esto convierte el escudo en una pila de astillas."),
  # Chain Censer
  dict(nombre="Armadura acolchada", pa=2, coste="", especial="Aparece en los kits del iniciado de los secretos (PA 2).", origen="chain"),
  dict(nombre="Sobreveste", pa=1, coste="", especial="Aparece en los kits del iniciado de los secretos (PA 1).", origen="chain"),
]
NOTA_ARMADURAS = "Cada golpe exitoso reduce la PA de la armadura en 1 a menos que la descripción del arma especifique otra cosa. La armadura con 0 PA no otorga protección hasta que se repare."

EQUIPO = [
  ("Abrojos (bolsa)", 10), ("Antorchas (5)", 2), ("Bolsa de monedas", 1), ("Capa encerada", 5), ("Cepo de oso", 10),
  ("Cofre pequeño", 10), ("Cuerda (15 m)", 10), ("Gancho de escalada", 15), ("Herramientas de ladrón", 35),
  ("Herramientas de oficio", "15+"), ("Incensario, elaborado", 100), ("Incensario, sencillo", 10),
  ("Instrumento (de cuerda)", 25), ("Instrumento (flauta simple)", 2), ("Instrumento (tambor)", 8),
  ("Kit de trampas", 30), ("Libro en blanco (bueno)", 30), ("Libro en blanco (elaborado)", 120), ("Libro en blanco (sencillo)", 6),
  ("Linterna (básica)", 15), ("Linterna (ojo de buey)", 45), ("Mochila", 15), ("Odre (agua)", 1),
  ("Odre (vino o cerveza barata)", 5), ("Odre (vino o cerveza buena)", 15), ("Pértiga (3 m)", 2),
  ("Pluma, tintero, pergamino", 8), ("Raciones (7)", 25), ("Relicario (bueno)", 125), ("Relicario (elaborado)", 300),
  ("Relicario (sencillo)", 50), ("Saco", 1), ("Trampa de lazo", 2), ("Turíbulo", 25), ("Velas (5)", 6), ("Yesca y pedernal", 1),
]

INCIENSOS = [
  ("Incienso ceremonial", 5, "Un incienso ceremonial de aroma placentero."),
  ("Incienso filosueño", 80, "El usuario entra en un profundo sueño reparador durante 3d5 horas, reduce su Pesar en 2 y recupera 2d10 de Salud."),
  ("Incienso de polvo de semilla roja", 120, "(V) en tiradas de Fuerza y Combate durante 1d5 asaltos.*"),
  ("Incienso purificador", 70, "Se usa durante los exorcismos (véase p. 48)."),
  ("Incienso de resina de savia áspera", 100, "(V) en tiradas contra ataques de vil cacofonía durante 1d5 asaltos.*"),
  ("Incienso de rielamenta", 200, "Otorga (V) a tiradas de Intelecto durante 2d10 minutos."),
  ("Incienso de susurros de tumba", 120, "El usuario entra en un estado trascendental durante 1d5 horas y tiene (V) a las salvaciones de Fe y Resolución, pero falla automáticamente las salvaciones de Miedo y Cordura."),
]
NOTA_INCIENSO = "*Puede usarse durante el combate con un turíbulo. Puede requerir una tirada de Agilidad para que el humo llegue cerca de los aliados y mantenerlo lejos de los enemigos."

UNTOS = [
  ("Óleo matademonios (×5)", 100, "Ignora la invulnerabilidad de un demonio y añade 1d5 extra al daño cuando se aplica al arma. Dura todo un combate."),
  ("Hasot (×5)", 150, "Causa 1d5 de daño, pero detiene inmediatamente el sangrado sin una tirada de habilidad."),
  ("Mirrosh (×5)", 100, "Se aplica a las vendas. Evita la infección y restaura 2d5 de salud."),
]

ANIMALES = [
  ("Bova de tiro", 50, "C: 55 cuernos 1d10 daño PA: 0 I: 50 H: 2(15) Embestida"),
  ("Bova de monta", 75, "C: 35 cuernos 1d10 daño PA: 0 I: 60 H: 2(15) Embestida"),
  ("Bova de guerra", 150, "C: 65 cuernos 1d10 daño PA: 3 I: 65 H: 3(15) Embestida"),
  ("Burro", 20, "C: 45 mordisco 1d5 daño PA: 5 I: 60 H: 2(10)"),
  ("Caballo", 120, "C: 40 cascos 1d5 daño PA: 0 I: 50 H: 2(15)"),
  ("Carro", 120, "N/A"), ("Carreta", 200, "N/A"), ("Carrillo de mano", 35, "N/A"),
]

PROTESIS = [
  ("Prótesis básica", 200, "Buen equilibrio, pero nada del otro mundo."),
  ("Prótesis buena", 500, "Muy bien hecha. Puede incluir 1 añadido."),
  ("Prótesis excepcional", 1000, "Artesanía perfecta. Puede incluir hasta 3 añadidos."),
  ("Añadido de prótesis: compartimento oculto", 25, "N/A"),
]
PROTESIS_TEXTO = ("La brutalidad y confusión del combate deja a muchos sin dedos, manos, pies, brazos y piernas. Sin embargo, esto no significa el fin de una carrera de aventuras: la Iglesia necesita a todas las persona dispuestas a servir. "
  "Un herrero de aldea, con algunos diagramas y la ayuda de una persona con la habilidad «manitas», debería ser capaz de diseñar y fabricar un miembro prostético de nivel bajo. Para cualquier nivel de calidad más allá del básico es necesario consultar con un maestro herrero y un ingeniero, pero solo se encuentran en grandes ciudades. "
  "Acostumbrarse a la prótesis puede llevar 1d5+2 semanas y puede hacerse mientras se está convaleciente en una abadía u hospital. Las prótesis son mecanismos complicados e intrincados que podrían dañarse y necesitan reparaciones si las golpean en combate.")

# ---- Chain Censer: objetos ----
OBJ_INICIADO = [
  ("Bálsamo dulce", 50, "La tirada de Instinto de un demonio se hace con (D) a tiro de arco cuando huele este incienso penetrante.", "incienso"),
  ("Vapores de placidez", 80, "(V) en las salvaciones de Cuerpo al domar a un demonio mientras se inhala el humo. Las tiradas de Intelecto se hacen con (D) durante 1 día acumulativo por cada quema.", "incienso"),
  ("Raíz de coágulo*", 75, "Salvaciones de Cordura con (V) al «invocar» durante las siguientes 1d10+5 horas. Tiñe de rojo oscuro dientes, lengua y labios. *Puede causar miedo o una reacción negativa entre la población supersticiosa.", "general"),
]
TATUAJE_CC = ("Palabras de poder", 250, "Tatuaje que permite al iniciado invocar como si fuera un nivel superior.")

INSTRUMENTOS = [
  ("Gaita", "50-150", "Zumbón, fuerte"), ("Tambor (grande)", "20-80", "Fuerte, rítmico"),
  ("Fídula", "150", "Zumbón, melódico, relajante"), ("Flauta", "2-30", "Melódico, relajante"),
  ("Cuerno", "10-110", "Fuerte"), ("Zanfona", "75-250", "Zumbón, melódico"),
  ("Laúd", "40-200", "Melódico, relajante"), ("Lira", "100-500", "Melódico, relajante"),
  ("Flauta de pan", "15-125", "Melódico, relajante"), ("Flauta y tamboril", "20-100", "Melódico, rítmico"),
  ("Caramillo", "25-200", "Zumbón, melódico, fuerte"), ("Pandereta/cascabeles/sonajero", "5-30", "Rítmico"),
]
OBJ_JUGLAR = [
  ("Pelotas de cuero y corcho (3)", "5"), ("Cartas (adivinación)", "25"), ("Cartas (juego)", "5"), ("Disfraz", "5-250"),
  ("Dados", "2-30"), ("Títere (fieltro con palo)", "2-5"), ("Títere (marioneta)", "25-180"),
  ("Herramientas de oficio (actor)", "25"), ("Herramientas de oficio (entrenador de animales)", "45"),
  ("Herramientas de oficio (bufón)", "15"), ("Herramientas de oficio (prestidigitador)", "30"),
  ("Herramientas de oficio (titiritero)", "20-200"),
]
ANIMALES_CC = [("Oso", 850), ("Felino (grande)", 750), ("Felino (pequeño)", 55), ("Perro (pequeño)", 70), ("Halcón", 85),
  ("Hurón", 35), ("Lagarto (mediano)", 75), ("Mono", 125), ("Loro", 95), ("Poni", 85), ("Ratas (1d5)", 5), ("Cuervo", 25),
  ("Serpiente (mediana)", 20), ("Ardilla", 10)]

TATUAJES = [
  ("Aproximación diferida", "Los demonios que puedan ver el tatuaje tiran con (D) cuando ataquen al objetivo.", 250, 4, "Formas sobrepuestas, extrañas letras y runas en la espalda, el pecho los hombros y los brazos."),
  ("Llamada a las huestes", "+5 cuando invoque al tipo de ángel escogido.", 175, 2, "Representación de un tipo de ángel específico."),
  ("Sigilo de vínculo", "Ata a un demonio en tu interior, manteniéndolo contenido e incapacitado.", 300, 1, "Runas de vinculación en un glifo de protección."),
  ("Custodia sangrante", "Cancela sangrado (1) con una salvación de Cuerpo exitosa.", 200, 1, "Runas rodeando la representación de sangre que fluye."),
  ("Custodia acerada", "Evita 1d5 de daño una vez por día.", 150, 2, "Un complicado patrón de espadas solapadas que forman un glifo de protección."),
  ("Sigilo de fortuna", "Una vez por día puedes hacer una tirada con (V).", 150, 2, "La runa de «suerte» sobre la runa de «destino»."),
  ("Runas de repudio", "Vuelve a tirar un resultado de posesión una vez por día.", 350, 1, "Una red de runas conectadas por líneas geométricas."),
  ("Runas de discernimiento", "+5 a un atributo o salvación mental a tu elección.", 350, 1, "Una runa en capas de concentración e intelecto."),
  ("Custodia contra enfermedad", "Vuelve a tirar un resultado de enfermedad una vez por día.", 200, 1, "Runas de constitución."),
  ("Runas de poder y fuerza", "+5 a un atributo o salvación física una vez por día.", 350, 1, "Runa entrelazada de piedra y olas."),
  ("Salud bendita", "3 puntos de Salud extras.", 175, 2, "Un sigilo de salud protector."),
  ("Ojo de Arevadah", "Haz una tirada de salvación para ver lo invisible una vez por día.", 650, 1, "Uno o varios ojos angélicos en la frente."),
]
TATUAJES_TEXTO = ("Hay tatuadores en las grandes ciudades que hacen un buen negocio poniendo arte en la piel. Sin embargo, hay pocos artistas que conozcan el secreto de los tatuajes de poder. "
  "Los poderes de los tatuajes del mismo tipo no se acumulan. «Llamada a las huestes» otorgará el bonificador a la invocación a un ángel diferente por cada tatuaje. "
  "Si un tatuaje lleva varias sesiones, el precio se aplica a cada sesión (por ejemplo, «Aproximación diferida» costará en total 1000 monedas).")

PLEGARIAS_ESCRITAS = [
  ("Firme", "Resta 1 de las tiradas de desesperación.", 300),
  ("Poder", "Inflige 1d5 puntos de daño extra a los demonios.", 200),
  ("Bendito", "Suma 5 a Fe.", 350),
  ("Habilidad", "Mejora una habilidad en 5 puntos.", 250),
  ("Protección", "+1 a PA a menos que la cinta sea destruida.", 200),
  ("Reliquia", "Contiene los poderes de la reliquia por la que se intercambió.", "Gratis"),
  ("Salud", "Ventaja en una tirada de enfermedad.", 250),
  ("Sagrado", "Permite infligir daño a un demonio.", 50),
]
PLEG_ESCRITAS_TEXTO = ("Algunas plegarias sirven para la devoción y el sosiego, mientras que otras son armas poderosas contra las huestes demoníacas. Las plegarias escritas se pueden usar con armas y armaduras para infligir daño adicional y añadir protección. Estas plegarias se inscriben en scriptoriums sagrados sobre pergaminos benditos y cintas con tintas sagradas y tintes preparados en secreto. Los demonios enviados al Infierno por estas plegarias recuerdan las palabras, las retuercen y se burlan de ellas, haciendo en que pierdan su poder con el tiempo. Cada vez que se usa el poder de una plegaria escrita, tira 1d100: si el resultado es 99, la plegaria se consume en fuego y queda destruida. "
  "La mayoría de las plegarias escritas están activas hasta que son destruidas.")

PLEGARIAS_HABLADAS = [
  ("No hay motivo para temer", "Mientras se recita", "Da ventaja a las salvaciones de Miedo.", "Mientras se recite"),
  ("No caigáis en el pesar", "1 asalto", "Con una salvación de Fe exitosa evita recibir Pesar.", "1 hora"),
  ("Recios eran sus corazones", "2 asaltos", "+10 temporal a la Resolución.", "1 hora"),
  ("Hay solaz en la calidez de las escrituras", "3 asaltos", "Un objetivo que se ofrezca cae en un profundo sueño toda una noche (+5 a Salud).", "8 horas"),
  ("Fuertes de manos y corazón", "2 asaltos", "+10 temporal a Combate.", "2d5 asaltos"),
  ("Auxilio en la palabra sagrada", "3 asaltos", "+10 temporal a Fe.", "½ hora"),
  ("Abundante en sabiduría y conocimiento", "3 asaltos", "+10 temporal a Intelecto.", "½ hora"),
  ("Una mente hábil es una herramienta santa", "2 asaltos", "+10 temporal a una habilidad conocida.", "1 hora"),
  ("Que esta luz sea un faro de verdad", "3 asaltos", "Muestra entidades invisibles y suma 1d5 niveles de fatiga a quien la recite.", "½ hora"),
]
PLEG_HABLADAS_TEXTO = "Las plegarias habladas se aprenden durante el extenso entrenamiento que recibe el clero. Deben ser pronunciadas con precisión además de oídas para surtir efecto. El clero puede elevar estas plegarias con una tirada exitosa de Fe."

# Santos patrones y reliquias (p. 54)
SANTOS = [
  ("Binjeer el Benevolente", "Curación", "Sangre victoriosa", "+3d5 de curación por vial", 4),
  ("Peityr el Tallista", "Carpintería", "Falange", "+5 a carpintería", 2),
  ("Merthwyn el Cantor", "Canción", "Lengua", "+5 a canto", 2),
  ("Ulek el Ahogado", "Molineros", "Varios huesos", "+5 a Cuerpo", 3),
  ("Fedalin de Merone", "Lengua escrita", "Húmero (en un cetro metálico)", "+1d5 de daño a los demonios", 2),
  ("Dunast el Herrero", "Herrería", "Mano", "+5 a herrería", 2),
  ("Jendaryn", "Navegación", "Calavera", "+5 a pilotar por mar", 2),
  ("Dyszmare el Inocente", "Peregrinaciones y viajes", "Falanges del pie", "Vuelve a tirar un resultado de viaje", 3),
  ("Canterina la Bella", "Carreteros", "Cincel", "+5 a manitas", 2),
  ("Rakhil de Bufarla", "Lenguaje y verdad", "Huesos carpianos", "+1 a lenguas", 4),
  ("El Bendito Tomarre", "Sacrificio y humildad", "Cuenco de cobre", "+5 a Fe", 4),
  ("Mo-el", "Caza", "Puntas de flecha", "+5 a tiro con arco", 3),
  ("Dalmin", "Cosechas", "Mano derecha", "+5 a agricultura", 2),
  ("Mynn", "Maternidad y nacimiento", "Placenta seca", "+4 a Salud", 2),
  ("C’lara", "Conocimiento", "Cúbito", "+5 a Intelecto", 3),
  ("Scibyn", "Secretos y fórmulas", "Globo ocular en líquido", "+5 a sabiduría antigua", 3),
  ("Tuelan y Tuelash", "Batallas y luchas", "Dientes y mandíbula", "+5 a combate cuerpo a cuerpo", 3),
  ("Gyrsonnat", "Ira", "Pluma negra", "+5 a Fuerza", 4),
  ("Daeghar", "Minas y lugares profundos", "Clavícula", "+5 a una salvación contra Miedo", 3),
  ("Arevadah", "Combate", "Falanges", "+5 a Resolución", 4),
]
RESONANCIA_NOTA = "La resonancia es el poder emitido por las reliquias. Muchos espíritus creen que pueden usar ese poder para trascender el plano mortal que los mantiene atrapados o regresar a una forma física. La resonancia de todas las reliquias que lleve un grupo se suma y se aplica al porcentaje de encontrarse con fantasmas y espíritus en ruinas. Consulta las páginas 50 y 61."

# Kits (p. 19 y CC p. 11): lista de cadenas tal cual
KITS = {
  "Guerrero": [
    "Espada (1d10), escudo (PA 1), armadura de cuero (PA 3), odre, mirrosh (1)",
    "Arco largo (1d10), armadura de cuero (PA 3), vendas (3), daga (1d5), mochila",
    "Lanza (1d5), honda (1d5), cota de malla (PA 5), capa encerada (1), libro andrajoso",
    "Hacha de batalla (1d10), cota de malla (PA 5), capa encerada (1), antorchas (2), anillo de plata",
    "Maza (1d10), armadura de cuero (PA 3), escudo (PA 1), relicario (simple)",
  ],
  "Mercader": [
    "Chaleco de calidad (PA 1), carrillo de mano, gorra de cuero (4), guantes de cuero (5)",
    "Ropa de lino (PA 1), burro, mochila, gancho metálico decorativo (14)",
    "Armadura de cuero (PA 3), carro, burro, urnas de barro grandes (4), cofre pequeño",
    "Ropa de viaje (PA 1), estatuillas de santos de hueso (11), mochila, saco",
    "Túnicas (PA 1), flauta de madera, bastón (1d5), vasijas de cobre (8), mochila",
  ],
  "Erudito": [
    "Túnica de calidad (PA 1), lupa, cuaderno de bocetos, lápiz",
    "Túnica de viaje (PA 1), balanza y pesas, libro de poemas",
    "Ropa raída (PA 1), esfera armilar, telescopio",
    "Ropa de lana (PA 1), catalejo, pergaminos en blanco, velas (3)",
    "Ropa bonita (PA 1), cuadrante, tinta y pluma, cuaderno",
  ],
  "Clérigo": [
    "Túnica de viaje (PA 1), frasco de agua bendita (1), relicario (simple)",
    "Vestimentas (PA 1), libro de destierro, incienso purificador (3)",
    "Hábito (PA 1), burro, bastón (1d5), filosueño (1), censura simple",
    "Vestimentas (PA 1), incensario simple, bastón (1d5), mirrosh (1)",
    "Túnicas de calidad (PA 1), libro de cánticos, incienso ceremonial (3)",
  ],
  "Campesino": [
    "Vasijas de encurtidos (2), cuerda de 15 metros, túnica de cáñamo (PA 1), látigo (1d5)",
    "3 kilos de patatas, delantal de cuero (PA 3), pala (1d5), yesca y pedernal",
    "2 kilos de nabos, pala (1d5), ropa tosca (PA 1), daga (1d5)",
    "Rueda de queso de 5 kilos, chaleco de lana (PA 2), azada (1d10)",
    "Salchichas secas (10), bastón (1d5), ropa de lana (PA 1)",
  ],
  "Bandido": [
    "Armadura de cuero (PA 3), ganzúas, ballesta (1d10), polvo de carbón",
    "Armadura de cuero (PA 3), gancho de agarre, cuerda de 50 pies, daga (1d5)",
    "Cota de malla (1d5), herramientas de ladrón, sacos (3), daga (1d5), garrote (1d5)",
    "Ropa negra (PA 1), kit de disfraz, espada (1d10), túnica de sacerdote",
    "Ropa negra (PA 1), lima de metal, palanca (1d5), kit de trampa",
  ],
  "Iniciado de los Secretos": [
    "Espada (1d10), armadura acolchada (PA 2), bálsamo dulce (2), vale de tatuaje (300 monedas)",
    "Daga (1d5), cuero (PA 3), raíz de coágulo (3), raciones (2), agua bendita (1)",
    "Hacha de batalla (1d10), sobreveste (PA 1), armadura acolchada (PA 2), incienso de resina de savia áspera (2)",
    "Espada (1d10), túnica negra (PA 1), armadura acolchada (PA 2), turíbulo, incienso purificador (2)",
    "Espada (1d10), sobreveste (PA 1), armadura acolchada (PA 2), incienso de susurros de tumba (1), incensario",
  ],
  "Entrenador de animales": [
    "Látigo (1d5), cuero (PA 3), golosinas (5), collar y correa, perro (pequeño), saco",
    "Garrote (1d5), cuero (PA 3), trampa de lazo (2), herramientas de oficio, halcón, raciones (4)",
    "Daga (1d5), cuero (PA 3), golosinas (3), flauta de pan, ratas (3), abrojos, mochila",
    "Bastón (1d5), cuero (PA 3), carne curada (3), felino (pequeño), plumas",
    "Cayado (1d5), cuero (PA 3), saco de grano (2), cuerda (15 m), poni, odre",
  ],
  "Actor, Prestidigitador y Titiritero": [
    "Daga (1d5), atuendo llamativo (PA 1), cartas (adivinación), rollo de tela (2), incensario",
    "Garrote (1d5), túnica (PA 1), ropa de gala (PA 1), herramientas de oficio, raciones (3)",
    "Espada de atrezo, disfraz (3, PA 1), maquillaje, velas (3), agua bendita, dados",
    "Honda (1d5), túnica (PA 1), herramientas de oficio, maquillaje, libro de obras de teatro",
    "Dardos (8, 1d5), ropa (PA 1), libro de trucos, cartas (juego), canicas (25)",
  ],
  "Músico": [
    "Ropa de calidad (PA 1), capa de viaje (PA 1), zanfona, cuenco de barro",
    "Ropa tosca (PA 1), laúd, cartas (juego), libro de himnos, frasco de aceite",
    "Atuendo llamativo (PA 1), flauta y tamboril, cascabeles de tobillo, saco grande, linterna",
    "Ropa gastada (PA 1), capa manchada (PA 1), caramillo, flauta, tela negra",
    "Daga (1d5), cuero (PA 1), capa colorida (PA 1), gaita, antorchas (4)",
  ],
  "Malabarista, Acróbata y Bufón": [
    "Pelotas (6, cuero y corcho), atuendo llamativo (PA 1), cuerda (15 m), yesquero, cascabeles",
    "Pelotas (5, piedra pulida, 1d5), ropa colorida (PA 1), cuerno, antorchas (2), saco",
    "Dagas (4, de malabares, 1d5), cuero (PA 3), frasco de aceite (2), gancho de escalada",
    "Mazas (3, 1d5), ropa manchada (PA 1), tambor (sencillo), pandereta, dados (3)",
    "Túnica colorida (PA 1), anillas (pequeñas, 5), aros (grandes, 2), pértiga (3 m), flauta",
  ],
}
KIT_DE_CLASE = {
  "Guerrero": "Guerrero", "Mercader": "Mercader", "Erudito": "Erudito", "Clérigo": "Clérigo", "Campesino": "Campesino",
  "Iniciado de los Secretos": "Iniciado de los Secretos", "Entrenador de animales": "Entrenador de animales",
  "Actor": "Actor, Prestidigitador y Titiritero", "Prestidigitador": "Actor, Prestidigitador y Titiritero", "Titiritero": "Actor, Prestidigitador y Titiritero",
  "Músico": "Músico", "Malabarista": "Malabarista, Acróbata y Bufón", "Acróbata": "Malabarista, Acróbata y Bufón", "Bufón": "Malabarista, Acróbata y Bufón",
}
