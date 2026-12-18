# -*- coding: utf-8 -*-
# Habilidades (pp. 13-15). nivel: aprendiz/oficial/maestro. docta = marcada con (D) en el árbol.
# prereq: tal como se ve en el árbol de la p. 13 (se muestran como orientación; el árbol original va en el diario).
H = []
def h(nombre, nivel, desc, docta=False, prereq=""):
  H.append(dict(nombre=nombre, nivel=nivel, desc=desc, docta=docta, prereq=prereq))

# Aprendiz (+10)
h("Matemáticas", "aprendiz", "La aritmética que se usa para administrar tiendas, libros de cuentas e inventarios, llevar economías domésticas, hacer pronósticos, etc.")
h("Regatear", "aprendiz", "El arte de la negociación, mayormente enfocada a transacciones.")
h("Saber local", "aprendiz", "Historia local, relatos y cuentos de viejas.")
h("Cartografía", "aprendiz", "El trazado, interpretación y uso de mapas.")
h("Pilotar (tierra o agua)", "aprendiz", "Conducir o gobernar un vehículo por tierra o agua.")
h("Cazar y pescar", "aprendiz", "El conocimiento de los rastros y hábitos de la fauna, así como la forma de matarla y limpiarla.")
h("Agricultura", "aprendiz", "Lo básico sobre plantar, cuidar y cosechar plantas, así como conocimiento de ganadería.")
h("Herbología", "aprendiz", "Cómo encontrar, recolectar y emplear plantas medicinales.")
h("Primeros auxilios", "aprendiz", "Lo básico sobre limpiar y tratar heridas, y parar el sangrado.")
h("Leer y escribir", "aprendiz", "Cómo leer y escribir la lengua de la región.")
h("Herrería", "aprendiz", "Lo básico del martillo, la forja y el yunque. Diferentes focos permiten ser mejor en ciertos tipos de trabajo del metal.")
h("Tiro con arco", "aprendiz", "El arte de disparar flechas y manipular arcos.")
h("Entrenamiento con armas", "aprendiz", "El arte de las armas y el combate cuerpo a cuerpo.")
h("Manejar animales", "aprendiz", "El conocimiento de los hábitos y necesidades de los animales domésticos.")
h("Cortesía", "aprendiz", "Conocimiento de las sutilezas de la corte y el comportamiento adecuado entre la nobleza y la realeza.")
h("Manitas", "aprendiz", "Conocimiento básico de engranajes, mecanismos y pequeñas construcciones.")
h("Soltura", "aprendiz", "Una mezcla del refinamiento de las capacidades naturales para la destreza y la contorsión, junto con pequeñas y ágiles maniobras.")
h("Arte (x)", "aprendiz", "Arte (x) I: Un cajón de sastre para aquellos entrenados en un tipo específico de arte en base a su historia laboral (puede subirse a los niveles de oficial y maestro).")
h("Artesanía (x)", "aprendiz", "Artesanía (x) I: Un cajón de sastre para aquellos entrenados en un tipo específico de artesanía en base a su historia laboral (puede subirse a los niveles de oficial y maestro).")

# Oficial (+15)
h("Matemáticas avanzadas", "oficial", "Cómo usar trigonometría y geometría para resolver problemas más complejos.", prereq="Matemáticas")
h("Tasar", "oficial", "Conocimiento de lo que valen los artículos para aumentar las posibilidades de éxito en negocios de mayor envergadura.", prereq="Matemáticas o Regatear")
h("Historia", "oficial", "Un conocimiento más profundo de los hechos históricos y las gentes de un área mayor.", prereq="Saber local")
h("Orientación", "oficial", "La capacidad de usar mapas y herramientas para ubicarse y saber dónde dirigirse.", prereq="Cartografía o Pilotar")
h("Supervivencia", "oficial", "Conocimiento sobre presas, plantas, clima y refugios.", prereq="Cazar y pescar o Agricultura")
h("Sabiduría antigua", "oficial", "Un conocimiento más profundo de las hierbas y el mundo natural, lo que permite aprovechar conexiones ocultas y lo sobrenatural.", prereq="Herbología o Primeros auxilios")
h("Botica", "oficial", "La capacidad de mezclar químicos y hierbas para crear pociones médicas. Más técnico que la sabiduría antigua.", prereq="Herbología o Primeros auxilios")
h("Medicina", "oficial", "Conocimiento del cuerpo y las enfermedades. Permite hacer diagnósticos y sugerir remedios y soluciones.", prereq="Herbología o Primeros auxilios")
h("Religión", "oficial", "Conocimiento de las enseñanzas, estructura, dogma y ramas de la Iglesia.", prereq="Leer y escribir")
h("Metalurgia", "oficial", "Conocimiento de los metales, sus aleaciones y cómo producirlos.", prereq="Herrería")
h("Puntería", "oficial", "Entrenamiento avanzado con arcos y otras armas a distancia.", prereq="Tiro con arco")
h("Entrenamiento militar", "oficial", "Entrenamiento en estilos de combate y escaramuzas.", prereq="Tiro con arco o Entrenamiento con armas")
h("Lenguas", "oficial", "La capacidad de leer y hablar una lengua extranjera o antigua.", prereq="Leer y escribir o Manejar animales")
h("Diplomacia", "oficial", "Gestionar relaciones interpersonales e internacionales.", prereq="Cortesía")
h("Construcción", "oficial", "Proyectos a gran escala, desde edificios a armas de asedio.", prereq="Manitas")
h("Bandidaje", "oficial", "Aptitud natural y algo de entrenamiento en las artes que algunos consideran ilegales, incluidas robar, atracar, colocar mercancía robada, etc.", prereq="Soltura")

# Maestro (+20)
h("Ingeniería", "maestro", "Conocimiento sobre materiales, formas de construcción y matemáticas.", docta=True, prereq="véase el árbol de habilidades")
h("Gremio de mercaderes", "maestro", "Ser miembro de un gremio y conocer sus regulaciones.", prereq="Tasar")
h("Historia del mundo", "maestro", "Conocimiento de pueblos, lugares y eventos del pasado.", docta=True, prereq="Historia")
h("Astronomía", "maestro", "Conocimiento de las estrellas, cuerpos celestes y sus movimientos.", docta=True, prereq="Orientación")
h("Esoterismo místico", "maestro", "La capacidad de leer portentos y presagios por medio de la astronomía y otros medios mágicos que se ocultan a la población general.", prereq="véase el árbol de habilidades")
h("Alquimia", "maestro", "Las propiedades secretas de los materiales y su combinación con fines beneficiosos.", docta=True, prereq="véase el árbol de habilidades")
h("Cirugía", "maestro", "Conocimiento y práctica de cortar el cuerpo para arreglar y curar malestares internos.", docta=True, prereq="Medicina")
h("Teología", "maestro", "Conocimiento más profundo de la historia religiosa, lo divino, los santos y los ángeles.", docta=True, prereq="Religión")
h("Tácticas de guerra", "maestro", "Entrenamiento en estrategia militar a gran escala, unidades, posicionamiento y terreno.", prereq="Entrenamiento militar")
h("Lenguas antiguas", "maestro", "Conocimiento de una lengua olvidada que ya no se habla.", docta=True, prereq="Lenguas")
h("Liderazgo", "maestro", "Habilidad natural para tratar con la gente y entrenamiento para inspirar a otros, permitiendo liderar desde un par de personas a ejércitos enteros.", prereq="véase el árbol de habilidades")
h("Derecho", "maestro", "Conocimiento de leyes seculares y canónicas, y la estructura de los tribunales y el gobierno.", docta=True, prereq="véase el árbol de habilidades")
h("Mundo criminal", "maestro", "Conocimiento de la organización criminal de la región y contactos con la misma. Amén de habilidades de subterfugio, prestidigitación y otros aspectos del latrocinio y actividades de mala fama.", prereq="Bandidaje")

HAB_TEXTO_INTRO = """<p>Las habilidades se enseñan y pueden usarse para intentar ciertas acciones. Pueden escogerse del árbol de habilidades. Los personajes comienzan con habilidades específicas en base a su clase, adquiridas de otras tablas en las que hayan tirado, o algunas escogidas por ellos. Las habilidades también se pueden conseguir jugando cuando un personaje sube de nivel.</p>
<h3>Arte (x) y Artesanía (x)</h3>
<p>Usamos habilidades genéricas de «Artesanía» o «Arte» en la lista para imprimir al juego un carácter más medieval, pues muchos trabajos entonces se basaban en ofrecer una habilidad particular para manufacturar un producto. Si en la tabla de trabajos sale «armero», la Artesanía es armería. Si salió «músico» en la tabla de oficios previos, entonces hacer música es su Arte y puede ser Arte (músico) o Arte (cantar).</p>
<p>Aumentar las habilidades de Arte o Artesanía de aprendiz a oficial y finalmente a maestro es posible con avances cuando el personaje gane niveles en el futuro. Se debería permitir cuando las habilidades específicas se usan a menudo y tendría sentido que el personaje estuviese mejorando en ese oficio.</p>
<h3>¿Cómo se aprenden nuevas habilidades?</h3>
<p>Las habilidades básicas iniciales, también conocidas como habilidades de nivel aprendiz, llevan a habilidades superiores relacionadas. Esas habilidades iniciales son los prerrequisitos de otras habilidades que estén más altas en el árbol de habilidades.</p>
<h3>¿Cómo se usan las habilidades?</h3>
<p>Para usar una habilidad escoge el atributo más apropiado y súmale el bonificador del nivel de maestría (10, 15 o 20). Para hacer una tirada de Tasar un objeto, se usa el atributo de intelecto y se suma 15, porque Tasar es una habilidad de nivel oficial. El resultado de la tirada del dado de 100 deberá ser igual o inferior a ese número para tener éxito en la tasación. Otro personaje con la misma habilidad siempre podrá «ayudar» para otorgar ventaja a la tirada.</p>
<h3>Habilidades doctas maestras</h3>
<p>Los eruditos pueden escoger una habilidad de nivel maestro con una «D» al final, lo que indica que es una habilidad docta. Empiezan con una de ellas asumiendo que los entrenaron en algún tipo de universidad u otra institución de enseñanza superior.</p>"""
