# -*- coding: utf-8 -*-
# Bestiario del básico (pp. 61-82), ángeles (pp. 52-53) y Chain Censer (pp. 14-39).
# Formato: C (Combate), ataques, PA, I (Instinto), H (Heridas) y S (Salud por Herida), EE (éxitos de exorcismo).
from d_mec import S, M
B = []
def c(nombre, grupo, C, ataques, PA, I, H, S, EE=None, desc="", esp=None, origen="basico", pagina="", tipo="criatura", extra=None):
  B.append(dict(nombre=nombre, grupo=grupo, combate=C, ataques=ataques, pa=PA, instinto=I, heridas=H, salud=S, ee=EE,
                desc=desc, especiales=esp or [], origen=origen, pagina=pagina, tipo=tipo, extra=extra or {}))
def a(nombre, dano, herida="", especial="", paExtra=0, ignoraPA=0, **m):
  """Ataque. m = mecánica extra (tirada, modo, salvacion, sangrado, heridaGolpe…); por defecto tira Combate."""
  return dict(nombre=nombre, dano=dano, herida=herida, especial=especial, paExtra=paExtra, ignoraPA=ignoraPA, m=m)

EMB = ("Embestida", "Siempre carga al entrar en combate, causando 2d10 de daño perforante.")
EMB_AT = a("Embestida", "2d10", "perforante", "Siempre carga al entrar en combate.")
# ---------------- Animales y bestias (p. 61-62)
c("Alce", "Animales y bestias", 65, [a("Astas", "2d10", "perforante"), EMB_AT], 0, 50, 3, 20, esp=[EMB], pagina="61")
c("Bova", "Animales y bestias", 55, [a("Cuernos", "1d10", "perforante"), EMB_AT], 0, 50, 2, 15, esp=[EMB], pagina="61")
c("Ciervo", "Animales y bestias", 55, [a("Astas", "1d10", "perforante"), EMB_AT], 0, 45, 2, 20, esp=[EMB], pagina="61")
c("Felino pequeño", "Animales y bestias", 40, [a("Mordisco/zarpa", "1d5", "cortante")], 0, 35, 2, 5, esp=[("Sigilo", "Siempre sorprende y ataca primero.")], pagina="61")
c("Felino mediano", "Animales y bestias", 40, [a("Mordisco/garras", "2d5", "cortante")], 0, 40, 2, 10, esp=[("Sigilo", "Siempre sorprende y ataca primero.")], pagina="61")
c("Felino grande", "Animales y bestias", 50, [a("Mordisco/garras", "1d10", "cortante"), a("Encaramarse", "2d10", "cortante", "Usa ambas garras.")], 0, 50, 3, 10,
  esp=[("Sigilo y encaramarse", "Siempre sorprende, ataca primero y usa ambas garras para causar 2d10 de daño.")], pagina="61")
c("Jabalí", "Animales y bestias", 50, [a("Colmillos", "1d10", "perforante"), EMB_AT], 2, 20, 2, 25, esp=[EMB], pagina="62")
c("Lobo", "Animales y bestias", 60, [a("Mordisco", "2d5", "perforante")], 1, 70, 2, 15, pagina="62")
c("Oso", "Animales y bestias", 65, [a("Garras", "1d10", "cortante")], 3, 50, 3, 20,
  esp=[("Abrazo de oso", "Tras un ataque con éxito, el objetivo debe pasar una tirada de Agilidad o queda atrapado. Se puede escapar con una prueba de Fuerza o recibes 2d10 de daño automático cada asalto.",
       M(salvacion=S("agilidad", texto="queda atrapado; puede escapar con una prueba de Fuerza o recibe 2d10 de daño automático cada asalto"), danoExtra="2d10", danoExtraTexto="Atrapado, cada asalto"))], pagina="62")
c("Perro salvaje", "Animales y bestias", 40, [a("Mordisco", "1d5", "perforante")], 0, 40, 2, 6, esp=[("Manada", "Viajan en grupos de 4d5.")], pagina="62")
c("Perro guardián", "Animales y bestias", 60, [a("Mordisco", "2d5", "perforante")], 1, 75, 2, 8,
  esp=[("Instrucciones básicas", "Normalmente guardan un objeto o lugar. El dueño les puede dar nuevas instrucciones (o también si se les hechiza).")], pagina="62")
c("Perro de guerra", "Animales y bestias", 60, [a("Mordisco", "3d5", "perforante")], 3, 60, 3, 8, pagina="62")
c("Rana gigante", "Animales y bestias", 40, [a("Mordisco", "1d10", "perforante")], 0, 25, 3, 10,
  esp=[("Lengua pegajosa y tragar", "Pueden atacar a objetivos a tiro de piedra y arrastrarlos con sus lenguas pegajosas. Tirada de Agilidad para soltarse de la lengua en el siguiente asalto o te traga infligiendo 1d10 de daño automático por asalto mientras estés en su interior.",
       M(tirada="combate", objetivos="un objetivo a tiro de piedra", salvacion=S("agilidad", texto="no se suelta de la lengua y la rana se lo traga"), danoExtra="1d10", danoExtraTexto="Tragado, cada asalto"))], pagina="62")
c("Serpiente venenosa", "Animales y bestias", 45, [a("Mordisco venenoso", "", "perforante", "Tirada de Agilidad o te envenena.",
    salvacion=S("agilidad", texto="queda envenenado: 1d10 de daño a la Salud y 1d10 al Cuerpo cada hora hasta que se cure"), danoExtra="1d10", danoExtraTexto="Veneno, cada hora (también 1d10 de Cuerpo)")], 1, 55, 1, 10,
  esp=[("Mordisco venenoso", "Tirada de Agilidad o te envenena. 1d10 de daño a la Salud y el Cuerpo cada hora hasta que se cure.")], pagina="62")
c("Varano", "Animales y bestias", 55, [a("Mordisco", "2d10", "perforante")], 4, 65, 3, 15, esp=[("Sepsis", "Recibes la condición «infección», p. 34.")], pagina="62")
# Animales de montura y tiro (p. 23)
c("Bova de tiro", "Animales y bestias", 55, [a("Cuernos", "1d10", "perforante"), EMB_AT], 0, 50, 2, 15, esp=[EMB], pagina="23")
c("Bova de monta", "Animales y bestias", 35, [a("Cuernos", "1d10", "perforante"), EMB_AT], 0, 60, 2, 15, esp=[EMB], pagina="23")
c("Bova de guerra", "Animales y bestias", 65, [a("Cuernos", "1d10", "perforante"), EMB_AT], 3, 65, 3, 15, esp=[EMB], pagina="23")
c("Burro", "Animales y bestias", 45, [a("Mordisco", "1d5", "perforante")], 5, 60, 2, 10, pagina="23")
c("Caballo", "Animales y bestias", 40, [a("Cascos", "1d5", "contundente")], 0, 50, 2, 15, pagina="23")

# ---------------- Gente (p. 63)
ARMA = "Daño como su arma (según las tablas de equipo)."
c("Asesino", "Gente", 75, [a("Arma", "@arma+1d5", "", "Daño como su arma +1d5.")], 1, 75, 3, 7, pagina="63")
c("Bandido", "Gente", 50, [a("Arma", "@arma", "", ARMA)], 3, 20, 1, 15, esp=[("Instinto", "Usa el Instinto del líder si este está presente.")], pagina="63")
c("Bandido (líder)", "Gente", 60, [a("Arma", "@arma", "", ARMA)], 5, 55, 2, 15, pagina="63")
c("Bárbaro", "Gente", 55, [a("Arma", "@arma+1d10", "", "Daño como su arma +1d10.")], 2, 30, 2, 10, esp=[("Instinto", "Usa el Instinto del líder si este está presente.")], pagina="63")
c("Bárbaro (líder)", "Gente", 70, [a("Arma", "@arma+1d10", "", "Daño como su arma +1d10.")], 3, 60, 3, 10, pagina="63")
c("Bruja", "Gente", 40, [a("Arma", "@arma", "", ARMA)], 2, 70, 3, 6,
  esp=[("Poderes demoníacos", "Puede lanzar Adormecer, Enjambre, Hervir y Marchitar (p. 66 y 67) cada ronda con una tirada de Instinto exitosa."),
       ("Invocar familiar", "Una vez al día puede invocar a su animal (usa un animal (poseído) usando la tabla de la página 65).")], pagina="63",
  extra={"poderes": ["Adormecer", "Enjambre", "Hervir", "Marchitar"]})
c("Caballero", "Gente", 80, [a("Arma", "@arma", "", ARMA)], 8, 70, 2, 15, pagina="63")
c("Campesino", "Gente", 25, [a("Arma", "@arma", "", ARMA)], 1, 30, 1, 10, pagina="63")
c("Ladrón", "Gente", 40, [a("Arma", "@arma", "", ARMA)], 2, 65, 2, 7,
  esp=[("Sigiloso", "Superando tiradas de Instinto puede moverse en sigilo, esconderse en las sombras, robar bolsillos y hacer el doble de daño cuando ataque mientras estás escondido.")], pagina="63")
c("Nigromante", "Gente", 40, [a("Arma", "@arma", "", ARMA)], 2, 65, 2, 7,
  esp=[("Poderes demoníacos", "Puede lanzar Congelar, Estigmatizar, Mentiras o Pesadillas (pág. 66 y 67) cada ronda con una tirada de Instinto exitosa."),
       ("Esclavos muertos vivientes", "Una vez al día puede convocar a 1d5 zombis o esqueletos.")], pagina="63",
  extra={"poderes": ["Congelar", "Estigmatizar", "Mentiras", "Pesadilla"]})
c("Soldado", "Gente", 55, [a("Arma", "@arma", "", ARMA)], 5, 55, 2, 8, pagina="63")

# ---------------- Demonios (pp. 64-77)
INV = ("Invulnerable", "No se le puede herir con armas normales (p. 64).")
c("Demonio básico (plantilla)", "Demonios", 50, [a("Ataque", "2d10", "")], 3, 55, 3, 20, EE=2,
  desc="<p>Usa esta plantilla junto con la tabla de niveles de poder (p. 64). Los demonios van ganando de forma acumulativa todas las mejoras de estadísticas de su nivel.</p>",
  esp=[("Poderes", "P = Posesión, I = Invulnerabilidad, VC = Vil cacofonía, más los poderes que indique su nivel.")], pagina="64",
  extra={"poderes": ["Posesión", "Invulnerabilidad", "Vil cacofonía"]})
c("Diablillo incitador", "Demonios menores", 20, [], 3, 60, 2, 6, EE=2,
  desc="<p>Estos diablillos susurran ideas de violencia y caos al oído de la gente, a menudo centrándose en las mentes más corruptibles para causar tanto caos como puedan. Son invisibles para todos salvo los más devotos, y sus susurros son tan leves e insidiosos que sus objetivos asumen que las palabras vienen de su propia mente. Estos demonios menores son a menudo responsables de la formación de turbas o sirven de guía a los enloquecidos. No atacan normalmente, dejando que sus malignos susurros sean su arma.</p><p>Cuando son visibles tienen el aspecto de monos retorcidos, lagartos bípedos o extraños humanoides con rasgos de pájaro.</p>",
  esp=[("Invisible a la vista normal", "Hace falta Fe 45+ para verlo (no puede atacarte si no lo ves)."), INV,
       ("Susurros insidiosos", "El objetivo debe pasar una salvación de Resolución o pierde un punto de la misma.", M(salvacion=S("resolucion", perdida="1", perdidaClave="resolucion")))], pagina="69")
MANIP = ("<p>Los manipuladores son demonios menores capaces de animar cuerpos muertos. La posesión de un cadáver puede producir diferentes variantes con distinta fuerza. "
  "Estas manifestaciones particulares a menudo producen un cuerpo putrefacto que se arrastra hasta perder toda la piel y carne, dejando un esqueleto andante. "
  "Los manipuladores siempre desean carne fresca y a veces se especializan en órganos específicos. Cuando el cuerpo huésped es destruido, el demonio se desmaterializa. "
  "Si se exorciza a un manipulador, el cuerpo huésped deja de estar animado.</p>")
c("Zombi", "Demonios menores", 50, [a("Puños", "2d5", "contundente")], 3, 35, 2, 10, EE=2, desc=MANIP, pagina="69")
c("Esqueleto", "Demonios menores", 60, [a("Arma", "@arma", "", "Daño como su arma.")], 4, 45, 2, 15, EE=2, desc=MANIP, pagina="69")
c("Necrófago", "Demonios menores", 65, [a("Garras", "2d5", "cortante"), a("Mordisco", "1d10", "perforante", "Saliva paralizante.", salvacion=S("cuerpo", texto="las toxinas lo dejan inerte durante 1d10 asaltos"), tiradaLibre="1d10", tiradaLibreTexto="asaltos inerte")], 3, 55, 2, 20, EE=3, desc=MANIP,
  esp=[("Saliva paralizante", "Salvación de Cuerpo o las toxinas dejan a la víctima mordida inerte durante 1d10 asaltos.")], pagina="69")
c("Posesor", "Demonios menores", 45, [a("Varios apéndices", "1d10", "")], 3, 55, 2, 8, EE=3,
  desc="<p>Los posesores pueden poseer un cuerpo y, con el tiempo, causar cambios físicos al huésped. Algunos de estos demonios son capaces de manifestarse físicamente fuera del cuerpo del huésped si están dentro del alcance de una boca del Infierno. Todos los poderes demoníacos que tiene el demonio menor, como invulnerabilidad a las armas normales e invisible a la vista normal, no se trasladan al huésped. Un animal, humano u objeto poseído puede recibir daño de cualquier arma.</p>",
  esp=[("Invisible a la vista normal", "Hace falta Fe 55+ para verlo (no puede atacarte si no lo ves)."), INV], pagina="70")
ANIMAL_POS = """<p>Las estadísticas son las mismas que las del animal y añádele una o más mejoras de la tabla siguiente. Al destruir a su huésped, hay 50 % de posibilidades de que el demonio salga dramáticamente del cuerpo mientras aún mantiene rasgos del animal que estaba poseyendo en su forma física.</p>
<table><thead><tr><th>1d10</th><th>Mejora</th><th>Efecto</th></tr></thead><tbody>
<tr><td>1</td><td>Agrandado</td><td>Mayor de lo normal: +1d5 Heridas.</td></tr>
<tr><td>2</td><td>Alas</td><td>Alas de murciélago: puede volar.</td></tr>
<tr><td>3</td><td>Blindado</td><td>Osteodermos adicionales: +1d5 PA.</td></tr>
<tr><td>4</td><td>Cola</td><td>Cola huesuda como un látigo: ataque extra de 1d10. Si golpea, debes pasar una tirada de Agilidad o te derriba un asalto.</td></tr>
<tr><td>5</td><td>Dientes</td><td>Colmillos extra grandes: +3d5 de daño.</td></tr>
<tr><td>6</td><td>Espinas</td><td>Cubierto de espinas y pinchos que causan 2d5 de daño a atacantes que golpeen al animal poseído con éxito.</td></tr>
<tr><td>7</td><td>Musculoso</td><td>Hinchado por exceso de musculatura: +1d10×3 a Combate.</td></tr>
<tr><td>8</td><td>Poder</td><td>Sus ojos brillan con una luz siniestra: 1d5/2 poderes demoníacos al azar (pp. 66 y 67).</td></tr>
<tr><td>9</td><td>Veneno</td><td>Cada asalto pierdes 1d5 de daño y 1d5 puntos de un atributo al azar. Tira 1d5: (1) Combate, (2) Fuerza, (3) Intelecto, (4) Agilidad, (5) Presencia.</td></tr>
<tr><td>10</td><td>Vil cacofonía</td><td>Ataque mental: si fallas una salvación de Resolución, recibes 1d5 de daño, pierdes 1d5 de Miedo y 1 de Resolución.</td></tr>
</tbody></table>"""
ESTATUAS = """<p>Los posesores pueden invadir estatuas y, en algunos casos extremos, hacer que la madera o la roca maciza se muevan. Dado que las estatuas por lo común son incapaces de moverse, los poderes demoníacos que usan suelen ser de un carácter más mental. Al ser exorcizados, los posesores que habitan las estatuas por lo general se desmaterializan y son enviados a los Infiernos.</p>
<h3>Estatuas estáticas</h3>
<p>Usa la misma PA, Heridas, Salud y EE que las estatuas animadas, pero con los siguientes poderes mentales en lugar de ataques físicos.</p>
<p><strong>Telequinesis:</strong> Puede mover pequeños objetos y arrojarlos contra objetivos para causar daño. La primera vez que alguien vea esto debería hacer una salvación de Miedo o Cordura. Si alguien la falla, caerá de bruces por el terror y perderá uno o más asaltos.</p>
<p><strong>Vil cacofonía:</strong> Horribles verdades y mentiras lanzadas silenciosamente contra objetivos adyacentes y a tiro de piedra. Debes pasar una salvación de Resolución o recibes 1d5 de daño y pierdes 1 de Resolución (además del punto de Pesar habitual que se recibe al fallar).</p>"""
for (n, C, d, PA, H, Sal) in [("Efigie", 45, "1d5", 1, 1, 20), ("Talla de madera", 55, "1d10", 3, 3, 15), ("Escultura (esteatita)", 55, "1d10", 3, 2, 20),
                           ("Escultura (caliza/arenisca)", 55, "1d10", 4, 2, 20), ("Escultura (mármol/ónice)", 55, "2d10", 5, 2, 20), ("Escultura (granito)", 55, "2d10", 6, 2, 20)]:
  c("Estatua animada: " + n, "Demonios menores", C, [a("Puño o arma", d, "contundente", "Puño " + d + " de daño o arma.")], PA, 35, H, Sal, EE=3, desc=ESTATUAS, pagina="71")
c("Animal (poseído)", "Demonios menores", None, [], None, None, None, None, desc=ANIMAL_POS, pagina="70",
  esp=[("Plantilla", "Usa las estadísticas del animal y añade una o más mejoras de la tabla.")])

GHARRA = """<p>Antes de implantarse y tomar control de un huésped, estos demonios, si se les ve, parecen extraños gusanos o artrópodos, y poseen muy pocas capacidades ofensivas o defensivas. Cuando crecen en un huésped, son demonios mucho más formidables.</p>
<p>Un demonio parasítico que infecta, controla y en última instancia altera las extremidades de su huésped. Una vez infectado, el huésped pierde el control de su cuerpo y el demonio le hace crecer garras blindadas, pinzas, mazas, pezuñas, tentáculos y otras modificaciones donde solían estar las manos, brazos, pies y piernas.</p>
<p>Exorcizar a este demonio requiere tanto la cantidad habitual de éxitos de exorcismo como uno de cirugía. Si la posesión y la implantación están avanzadas, hace falta amputar para salvar al huésped.</p>
<p>En ocasiones se puede alcanzar la mente y consciencia del huésped. Puede intentar controlar las extremidades infectadas y puede acceder a un exorcismo. (V) a las tiradas de exorcismo si esto ocurre.</p>
<p><strong>Especial:</strong> Mejora al huésped alterando la carne y hueso de los brazos y piernas para otorgarle mayor armadura, fuerza y poderes.</p>
<p><strong>Implantado:</strong> C: X PA: X I: 65 H: 1(15) + X Heridas(Salud) EE: X. Tira en la tabla siguiente para saber cómo de avanzada está la infección. Tira en la tabla de la página 65 para saber el tipo de transformaciones de brazos y piernas.</p>
<table><thead><tr><th>1d10</th><th>Dónde y cuántas</th><th>% de que el huésped sea consciente</th><th>EE</th></tr></thead><tbody>
<tr><td>1</td><td>1d10 + 1 brazos y 1d10+2 piernas</td><td>Posesión avanzada N/A</td><td>6</td></tr>
<tr><td>2</td><td>1d5 + 1 brazos y 1d5 piernas</td><td>Posesión avanzada. N/A</td><td>6</td></tr>
<tr><td>3</td><td>2 brazos y 2 piernas</td><td>1 %</td><td>5</td></tr>
<tr><td>4</td><td>2 brazos y 1 pierna</td><td>5 %</td><td>5</td></tr>
<tr><td>5</td><td>1 brazo y 1 pierna</td><td>10 %</td><td>4</td></tr>
<tr><td>6</td><td>2 piernas</td><td>15 %</td><td>4</td></tr>
<tr><td>7</td><td>2 brazos</td><td>30 %</td><td>3</td></tr>
<tr><td>8</td><td>1 brazo</td><td>45 %</td><td>3</td></tr>
<tr><td>9</td><td>1 mano*</td><td>65 %</td><td>2</td></tr>
<tr><td>10</td><td>1 pie</td><td>75 %</td><td>2</td></tr>
</tbody></table><p>*Una Herida menos en el resultado de la tabla de brazos poseídos.</p>
<table><thead><tr><th>1d10</th><th>Forma del brazo</th><th>Combate</th><th>Heridas (Salud)</th><th>PA</th></tr></thead><tbody>
<tr><td>1</td><td>Puño descomunal</td><td>75</td><td>2(25)</td><td>2</td></tr>
<tr><td>2</td><td>Una tenaza quitinosa, esbelta y afilada</td><td>65</td><td>2(15)</td><td>4</td></tr>
<tr><td>3</td><td>Una gran pinza de cangrejo</td><td>70</td><td>2(20)</td><td>5</td></tr>
<tr><td>4</td><td>Con articulaciones extra y serrado, como el de una mantis</td><td>80</td><td>2(15)</td><td>3</td></tr>
<tr><td>5</td><td>Muy musculoso con garras retráctiles</td><td>65</td><td>2(20)</td><td>2</td></tr>
<tr><td>6</td><td>Grueso con tentáculos que se retuercen</td><td>75</td><td>2(25)</td><td>4</td></tr>
<tr><td>7</td><td>Depurado y con espinas venenosas retráctiles</td><td>85</td><td>2(15)</td><td>1</td></tr>
<tr><td>8</td><td>Con poros que contienen látigos cartilaginosos con puntas de hueso</td><td>85</td><td>3(15)</td><td>4</td></tr>
<tr><td>9</td><td>Piel reptiliana y garras</td><td>70</td><td>2(15)</td><td>6</td></tr>
<tr><td>10</td><td>Sacos cárnicos llenos de varios líquidos*</td><td>75</td><td>3(10)</td><td>2</td></tr>
</tbody></table>
<table><tbody>
<tr><td>1. Adherente</td><td>Ataque de chorro (piedra-tiro): un pringue pegajoso que reduce el movimiento. Reduce a la mitad los valores de Combate, Fuerza y Agilidad. El movimiento se reduce en 1. Se disuelve tras una hora expuesto al aire.</td></tr>
<tr><td>2. Ácido</td><td>Ataque de rociada (adyacente-piedra): ráfaga cáustica que causa daño adicional a la carne, la ropa y la armadura. 1d5 objetivos en el alcance, 1d10 esferas, 1d5 de daño cada una.</td></tr>
<tr><td>3. Infeccioso</td><td>Ataque de rociada (adyacente-piedra): fluido viscoso lleno de patógenos. Haz una salvación de Cuerpo o tira en la tabla de enfermedades de la página 35.</td></tr>
<tr><td>4. Pútrido</td><td>Ataque de chorro (piedra-tiro): una grasa de fluido asqueroso. Tirada de Agilidad o (D) en tiradas de Combate.</td></tr>
<tr><td>5. Inflamable</td><td>Ataque de cono (adyacente-piedra): líquido volátil que entra en ignición si se lo acerca a una llama, causando 1d10 de daño de fuego por asalto.</td></tr>
</tbody></table>
<p>*Golpear con éxito al demonio supone 50 % de posibilidades de que haya una explosión de líquidos que golpee a todos los combatientes adyacentes o a tiro de piedra.</p>
<table><thead><tr><th>1d10</th><th>Pie(s)/Pierna(s)</th><th>Especial</th></tr></thead><tbody>
<tr><td>1</td><td>Dedos pegajosos</td><td>Trepa por paredes y techos.</td></tr>
<tr><td>2</td><td>Pezuñas</td><td>Rápido: Se asume que siempre gana iniciativa y se mueve un alcance extra por asalto.</td></tr>
<tr><td>3</td><td>Tentáculos</td><td>Puede agarrar a un oponente y retenerlo. Tirada de Fuerza para escapar.</td></tr>
<tr><td>4</td><td>Espinas quitinosas</td><td>Devuelve 1d5 de daño a cualquier atacante que golpee con éxito al demonio.</td></tr>
<tr><td>5</td><td>Gigante</td><td>Herida extra y puede llevar a cabo un ataque de pisotón en lugar de uno normal. Ataque de pisotón: todos los que estén adyacentes y a tiro de piedra deben pasar una tirada de Agilidad o caen al suelo y les lleva un asalto levantarse.</td></tr>
<tr><td>6</td><td>Musculosas</td><td>En lugar de un ataque normal puede patear a un objetivo. Patear: 2d10 de daño y lo mueve a tiro de arco.</td></tr>
<tr><td>7</td><td>Armadura quitinosa</td><td>Suma 2 al total de PA.</td></tr>
<tr><td>8</td><td>Extra sangrientas y descarnadas</td><td>Cuando golpea con éxito al demonio, el atacante debe pasar una salvación de Cuerpo o pasará el siguiente asalto vomitando en lugar de atacar.</td></tr>
<tr><td>9</td><td>Pinzas de agarre</td><td>No se le puede mover o derribar a menos que el demonio lo permita.</td></tr>
<tr><td>10</td><td>Poros de limo</td><td>Varios resultados a continuación.</td></tr>
</tbody></table>
<table><tbody>
<tr><td>1. Limo pegamento</td><td>Los oponentes se adhieren al demonio a menos que pasen una tirada de fuerza. Fallar da (D) al Combate y no permite moverse hasta tener éxito en una tirada de Fuerza.</td></tr>
<tr><td>2. Limo psicotrópico</td><td>Salvación de Cuerpo o sucumbes a sus efectos. Debes pasar una salvación de Cordura para atacar al demonio.</td></tr>
<tr><td>3. Limo resbaladizo</td><td>Cada golpe libera líquido resbaladizo. Los oponentes solo pueden atacarle si pasa una tirada de Agilidad.</td></tr>
<tr><td>4. Limo humeante</td><td>Vapores nauseabundos. Salvación de Cuerpo o (D) a las tiradas de Combate.</td></tr>
<tr><td>5. Limo hechicero</td><td>Una vez el demonio les golpea una vez, los atacantes deben hacer una salvación de Resolución o no pueden atacar al demonio durante 1d5 asaltos.</td></tr>
</tbody></table>"""
c("Gharra", "Demonios suplantadores", 20, [a("Garra", "1d5", "cortante")], 1, 60, 1, 0, desc=GHARRA, pagina="72-74")
VHUCHE = """<p>Un demonio parasítico de hambre insaciable. Estas infecciones hacen que se formen bocas con horribles dientes y lenguas abominables en lugares donde no debería haberlas. Las bocas son más que capaces de tragar y luego digerir la materia que ingieran. No se le puede exorcizar con facilidad (de ahí que falten esas estadísticas) y se les debe eliminar de maneras más complicadas.</p>
<p><strong>Implantación:</strong> Mejora al huésped alterando la carne y el hueso, lo que lo dota de mejor armadura, fuerza y poderes.</p>
<p><strong>Implantado:</strong> C: 55 garra 1d10 de daño + ataque de boca de la tabla siguiente PA: 4 I: 50 H: 3(15)</p>
<table><thead><tr><th>1d10</th><th>Poder del vhuche</th><th>Tipo de daño/especial</th><th>Dónde</th></tr></thead><tbody>
<tr><td>1</td><td>Labios con zarcillos urticantes</td><td>1d10 cortante + salvación de Cuerpo o 2d5 de daño urticante.</td><td>Vientre</td></tr>
<tr><td>2</td><td>Mandíbulas de dientes afilados</td><td>2d10 de daño perforante.</td><td>Vientre</td></tr>
<tr><td>3</td><td>Lengua con dientes de agarre</td><td>1d10 de daño cortante. Con un ataque con éxito puede atrapar a un oponente a tiro de piedra y arrastrarlo hasta estar adyacente, luego hace daño automático cada asalto. Tirada de Fuerza para liberarse.</td><td>Vientre</td></tr>
<tr><td>4</td><td>Boca de veneno cegador</td><td>1d10 de daño cortante. También escupe veneno cegador hasta tiro de arco. Salvación de Cuerpo o el oponente queda cegado: (D) en tiradas de Combate 2d5 asaltos.</td><td>Cara</td></tr>
<tr><td>5</td><td>Fauces siempre hambrientas</td><td>1d10 de daño cortante. Tirada de Agilidad o te captura y devora el siguiente asalto.</td><td>Vientre</td></tr>
<tr><td>6</td><td>Miríada de bocas dentadas</td><td>5d5 de daño cortante.</td><td>Brazos y piernas</td></tr>
<tr><td>7</td><td>Boca de la locura</td><td>1d10 de daño + salvación de Cordura o deja estupefacto el siguiente asalto. Un crítico da 1d5 de Intelecto.</td><td>Cara/cabeza</td></tr>
<tr><td>8</td><td>Boca de sangre oculta</td><td>Vil cacofonía. Salvación de Resolución o recibes 1d5 de daño y pierdes 1 de Resolución.</td><td>Cabeza</td></tr>
<tr><td>9</td><td>Grito de ampliación eterna</td><td>1d10 + salvación de Miedo o te quedas paralizado el siguiente asalto de combate.</td><td>Cara/cabeza</td></tr>
<tr><td>10</td><td>Boca de terribles mentiras</td><td>Dice horribles mentiras. Tirada de Intelecto o atacas a un compañero el siguiente asalto.</td><td>Vientre</td></tr>
</tbody></table>"""
c("Vhuche", "Demonios suplantadores", 20, [a("Mordisco", "1d5", "perforante")], 1, 60, 1, 0, desc=VHUCHE, pagina="75")
c("Vhuche (implantado)", "Demonios suplantadores", 55, [a("Garra", "1d10", "cortante"), a("Ataque de boca", "", "", "Según la tabla de poderes del vhuche.")], 4, 50, 3, 15, desc=VHUCHE, pagina="75")

SOLD = "<p>Algunas bocas del Infierno son capaces de escupir criaturas físicas del averno. Estos seres infernales podrían ser las almas de los condenados, reencarnadas en carne infernal y transformadas en armas, o demonios menores capaces de tomar forma gracias a la concentración de energía de una boca del Infierno cercana.</p>"
c("Agresor infernal", "Soldados infernales", 60, [a("Hojas", "1d10", "cortante", "+ sangrado (1).", sangrado=1)], 5, 45, 2, 15,
  desc=SOLD + "<p>Estos soldados están cubiertos de armadura antigua fundida a su carne coriácea con antebrazos que acaban en hojas afiladas.</p>", pagina="76")
c("Lanzador infernal", "Soldados infernales", 55, [a("Vómito ácido", "", "", "Ataca la armadura: destruye 1d5 PA cada asalto y causa 1d10 de daño corrosivo una vez destruida la armadura. De adyacente (1d5 objetivos) a tiro de piedra (1d5 objetivos, tirada de Agilidad para esquivarlo).",
    tiradaLibre="1d5", tiradaLibreTexto="PA destruida este asalto", danoExtra="1d10", danoExtraTexto="Daño corrosivo (armadura ya destruida)"),
  a("Brazos arco", "1d10", "perforante", "De tiro de piedra a arco, a un objetivo."), a("Cañones de brazos", "3d10", "fuego", "Hasta 500 pasos; 2d10 a cualquiera cerca.", danoExtra="2d10", danoExtraTexto="A cualquiera cerca"), a("Barriga trabuco", "3d5", "fuego", "De adyacente a tiro de piedra.", objetivos="1d5", tiradaLibre="1d5", tiradaLibreTexto="objetivos")], 1, 35, 2, 10,
  desc=SOLD + """<p>Cuerpos modificados para arrojar, disparar y lanzar proyectiles (de alcance variable, se indica a continuación).</p>
<p><strong>Boca escupidora:</strong> Ojos enormes y una gran boca distendida. Alcance de adyacente (1d5 objetivos) a tiro de piedra (1d5 objetivos, tirada de Agilidad para esquivarlo). Cada lanzador infernal produce un tipo distinto de vómito.</p>
<ul><li><strong>Ácido:</strong> Ataca la armadura, destruyendo 1d5 PA cada asalto y causando 1d10 de daño corrosivo una vez la armadura ha sido destruida.</li>
<li><strong>Pegajoso:</strong> Te deja inmóvil hasta que pases una tirada de Fuerza.</li>
<li><strong>Infeccioso:</strong> Salvación de cuerpo o contraes una enfermedad de la tabla de la página 35.</li></ul>
<p><strong>Brazos arco:</strong> Brazos retorcidos con ligamentos como cuerdas. Alcance de tiro de piedra a arco, infligiendo 1d10 de daño perforante a un objetivo.</p>
<p><strong>Lanzadores de pólvora:</strong> Cubiertos de hollín y cenizas, los acompaña el hedor del azufre y la madera quemada. Tienen grandes vientres y extremidades reemplazados por cañones metálicos.</p>
<ul><li><strong>Cañones de brazos:</strong> De tiro de piedra a arco, y de ahí a fuera de alcance (hasta 500 pasos), infligiendo 3d10 de daño a un objetivo y 2d10 a cualquiera cerca.</li>
<li><strong>Barriga trabuco:</strong> De adyacente a tiro de piedra, inflige 3d5 de daño a 1d5 objetivos.</li></ul>""", pagina="76")
c("Bestia infernal", "Bestias infernales", 50, [a("Varios apéndices", "1d10", "")], 3, 35, 2, 20,
  desc="""<p>Cualquier tipo de híbrido de animal y humano. Mezclan distintas anatomías para que puedan volar con alas de pájaro, murciélago o insecto, y respirar por agallas, etc. Tira varias veces en la tabla siguiente.</p>
<table><thead><tr><th>1d10</th><th>¿Qué partes?</th></tr></thead><tbody>
<tr><td>1</td><td>Reptiliana</td></tr><tr><td>2</td><td>Aviar</td></tr><tr><td>3</td><td>Cabra, oveja o bova</td></tr><tr><td>4</td><td>Cerdo/Jabalí</td></tr><tr><td>5</td><td>Pez/Tiburón</td></tr>
<tr><td>6</td><td>Cangrejo/Gamba</td></tr><tr><td>7</td><td>Murciélago</td></tr><tr><td>8</td><td>Pulpo/Calamar</td></tr><tr><td>9</td><td>Oso/Lobo</td></tr><tr><td>10</td><td>Insecto/Larva</td></tr></tbody></table>""", pagina="77")
c("Infante infernal", "Bestias infernales", 55, [a("Arma", "@arma", "", "El daño de su arma se basa en la tabla de armas en la guarda frontal del libro.")], 2, 25, 2, 10,
  desc="<p>Humanoides con rasgos demoníacos como ojos brillantes, cuernos, escamas, garras y múltiples ojos y bocas.</p>", pagina="77")
c("Mosquito infernal", "Bestias infernales", 35, [a("Picadura", "1d5", "perforante")], 0, 40, 2, 6,
  esp=[("Chupar sangre", "Con un éxito, el mosquito infernal introduce su probóscide en el objetivo, infligiendo 1d10 de daño y restando 1d5 de Cuerpo en los siguientes asaltos hasta que se pase una tirada de Fuerza o Agilidad para zafarse.",
         M(dano="1d10", tiradaLibre="1d5", tiradaLibreTexto="Cuerpo perdido este asalto (hasta zafarse con Fuerza o Agilidad)")),
       ("Enfermedad", "Salvación de Cuerpo o contraes una enfermedad de la tabla (p. 35).", M(salvacion=S("cuerpo", texto="contrae una enfermedad de la tabla (p. 35)")))], pagina="77")
c("Gusano infernal", "Bestias infernales", 70, [a("Mordisco", "2d10", "perforante"), a("Aplastar", "", "masivo", "Causa 1 Herida de la columna «masivo» de la tabla de heridas (p. 31).", heridaGolpe="1d10", heridaGolpeColumna="masivo")], 7, 70, 5, 20,
  desc="<p>Gusanos enormes que viven en las profundidades de la tierra y a veces forman bocas del Infierno para vomitar soldados infernales.</p>",
  esp=[("Aplastar", "Pueden llevar a cabo un ataque que causa 1 Herida de la columna «masivo» de la tabla de heridas de la página 31. Usa el ataque «Aplastar».")], pagina="77")

# ---------------- Jinetes del vicio (pp. 80-81)
JIN = """<p>Caballeros que han sucumbido a sus vicios y traicionado a sus hermanos, sus hermanas, sus capítulos, la Iglesia y a Dios con todos sus santos y ángeles. Han entrado en una suerte de no muerte demoníaca y, aunque sean derrotados, con el tiempo pueden volver al plano mortal. Los jinetes a menudo cabalgan con una comitiva de demonios menores, soldados infernales e incluso bandidos.</p>"""
JIN_ESP = [("Sé lo que eres", "Los oponentes con el mismo vicio que el traidor deben pasar una salvación de Resolución antes de actuar contra él en combate (puede hacer una cada asalto hasta que tenga éxito).",
    M(salvacion=S("resolucion", texto="no puede actuar contra el jinete este asalto (repite la salvación cada asalto)"))),
  ("Témeme a mí y en lo que te podrías convertir", "Un traidor puede escoger un enemigo para que pase una salvación de Miedo. Si falla, ese enemigo sucumbe al vicio del traidor durante 1d5 asaltos (es decir, las víctimas de gula empezarán a comerse sus raciones, con ira atacarán al más próximo, con codicia dejarán de luchar y empezarán a cortar bolsas, etc.).",
    M(objetivos="un enemigo", salvacion=S("miedo", texto="sucumbe al vicio del jinete durante 1d5 asaltos"), tiradaLibre="1d5", tiradaLibreTexto="asaltos bajo el vicio"))]
for (n, C, ats, PA, I, H, Sal, d) in [
  ("Pereza", 70, [a("Arma", "1d10+1d5", "")], 7, 60, 4, 25, "Los Caballeros de la Pereza llevan corazas oxidadas con tabardos y pendones harapientos y mohosos. Llevan espadas cubiertas de orín, dagas melladas y escudos de madera podrida bajo la pintura descascarada. Sus brazos y piernas están desnudos y mugrientos, con piel suelta y músculo que cuelga de sus miembros huesudos."),
  ("Soberbia", 70, [a("Arma", "2d10", "")], 7, 80, 4, 20, "Los Caballeros de la Soberbia llevan armaduras brillantes, tan blancas y perfectas como la porcelana, con músculos esculpidos en ambos lados de la coraza, y caras hermosas de amplios ojos negros en los visores de sus yelmos. Las armaduras están vacías y solo las animan sus fatuos espíritus."),
  ("Lujuria", 75, [a("Arma", "2d10", "")], 7, 65, 4, 20, "Los Caballeros de la Lujuria portan armaduras oscuras cubiertas con pinturas de actos obscenos. Su armadura está esculpida para mostrar órganos sexuales tanto masculinos como femeninos, y sus yelmos están decorados con cuernos de cabra, mientras que el visor representa a cabras, ovejas, ciervos y otros rostros bestiales."),
  ("Envidia", 80, [a("Arma", "1d10+1d10", "fuego", "1d10 + 1d10 de daño de fuego.")], 7, 55, 4, 20, "Los Caballeros de la Envidia arden con odio y celos. Su armadura negra está abrasada y una luz roja emerge de las grietas y junturas. Un calor blanco emana de las rendijas de sus yelmos, iluminando los furibundos rostros esculpidos en el visor."),
  ("Gula", 85, [a("Arma", "1d10", ""), a("Mordisco", "1d10", "perforante")], 8, 75, 5, 20, "Los Caballeros de la Gula son grandes, con placas de armadura fundidas a su carne rezumante y bien atadas con tiras de cuero tachonado. Sus yelmos tienen rasgos de horribles bestias y se pueden abrir en dos para mostrar hileras de dientes afilados en bocas de tamaño imposible con las que muerden a sus enemigos. Combaten para devorar y nunca quieren parar de llenarse las fauces."),
  ("Avaricia", 75, [a("Arma", "2d10", "")], 6, 70, 4, 20, "Los Caballeros de la Avaricia llevan espléndidas armaduras doradas y finos tabardos de seda. Sus yelmos y vainas están incrustados con piedras preciosas y gemas. Cuando se los golpea, sangran monedas de oro y rubíes. Todas las riquezas, gemas y oro que adornan a los caballeros se disuelven en grasienta sangre negra en cuanto se los separa de ellos."),
  ("Ira", 85, [a("Arma", "3d10", "")], 7, 75, 5, 15, "Los Caballeros de la Ira están cubiertos de la sangre de los que se atreven a interponerse en su camino. Su armadura de placas tiene púas, filos y partes serradas cubriendo prácticamente cada superficie. A sus espaldas llevan numerosas armas de gran tamaño y enarbolan el pendón de la furia y el derramamiento de sangre. Estos caballeros están muy musculados y sobrepasan a la mayoría de mortales en una o dos cabezas."),
]:
  c("Jinete de la " + n, "Jinetes del vicio", C, ats, PA, I, H, Sal, desc=JIN + "<p>" + d + "</p>", esp=JIN_ESP, pagina="80-81")

# ---------------- Espíritus y fantasmas (p. 82)
c("Fantasma", "Espíritus y fantasmas", None, [a("Presencia gélida", "3d5", "", "Normalmente reservado como respuesta a los ataques.", tirada="")], 10, 65, 2, 30, EE=4,
  desc="<p>Restos inmateriales de alguien otrora vivo, pero que no ha sido capaz de seguir adelante. Algunos fantasmas pueden querer algo además de causar miedo. Como regla general, no pueden hablar por la falta de cuerdas vocales, pero podría haber excepciones.</p><p>C: Especial.</p>",
  esp=[("Rostro horroroso", "Los fantasmas se manifiestan con todas las heridas que recibieron y la corrupción de la tumba. Salvación de Miedo o recibes 1 punto extra de Pesar y tienes problemas para dormir las siguientes 1d5 noches, por lo que recuperas solo la mitad de la Salud y otros atributos o salvaciones dañados.",
         M(salvacion=S("miedo", pesar="1", texto="problemas para dormir 1d5 noches: solo recupera la mitad de la Salud y otros atributos o salvaciones dañados"), tiradaLibre="1d5", tiradaLibreTexto="noches sin dormir")),
       ("Presencia gélida", "Los fantasmas furiosos en especial pueden concentrar el frío de la tumba y sumergir en él a un objetivo para causarle 3d5 de daño. Normalmente se lo reservan como respuesta a los ataques. Tienden más a desaparecer (una tirada de Instinto fallida normalmente significa que atacan).")], pagina="82")
c("Retornado", "Espíritus y fantasmas", 50, [a("Arma", "@arma", "")], 8, 75, 2, 15,
  desc="<p>Los retornados son la manifestación semifísica de un alma que ha vuelto de los Infiernos para confundir y atraer a los mortales a sus dominios. Solo pueden atacar si se les ataca primero, de modo que a menudo provocan y humillan a sus víctimas. Cuando un retornado se aparece, siempre es a gente que los conocía en vida, aunque puede que los hayan olvidado.</p>",
  esp=[("Burlas", "Una interacción onírica con alguien vagamente familiar. Los retornados se mofan de sus objetivos haciendo referencia a hechos que un extraño no debería de saber. Salvación de Cordura o pierdes 1d5 de Resolución. Si pasas la salvación, recuerdas que esta persona lleva mucho tiempo muerta.", M(salvacion=S("cordura", perdida="1d5", perdidaClave="resolucion")))], pagina="82")
c("Retorcedura", "Espíritus y fantasmas", 25, [a("Pinchar o arañar", "1d5", "")], 2, 55, 4, 5, EE=1,
  desc="<p>Extrañas combinaciones de espíritu y objetos aleatorios, que a menudo contienen los huesos de los muertos. En su mayor parte están confusas, atrapadas y a veces asustadas. Las retorceduras tienen cierto conocimiento sobre eventos locales y los lugares donde habitan, pero a menudo se niegan a compartirlo. No siempre son conscientes de lo que son, pero a menudo el poder de las reliquias sagradas despierta su hambre. La luz del sol deshará en trozos a una retorcedura hasta que pueda rehacerse durante la siguiente luna nueva, lo que hace que tengan miedo de todas las luces salvo las más tenues.</p>",
  esp=[("Engatusar", "Una voz leve y ronca que gime y ruega pidiendo que lleven objetos de poder a su guarida. Deben hacerse salvaciones de Miedo, Cordura, Resolución o Fe, determinada al azar cada asalto.", M(salvacion=S("azar:miedo,cordura,resolucion,fe", texto="lleva objetos de poder a su guarida")))], pagina="82")

# ---------------- Ángeles (pp. 52-53)
ANG_NOTA = ("<p><em>*Poderes adicionales por nivel del invocador:</em></p><ul><li>Se añade una Herida por cada nivel par.</li><li>La duración de la aparición aumenta un asalto cuando aplique.</li>"
  "<li>Una acción extra por cada nivel múltiplo de tres.</li><li>Tira 1d10 extra de daño por cada nivel par.</li></ul>")
def ang(n, fe, deber, apar, dur, C, ats, PA, I, H, S, especial, extra_fe="", mec=None):
  d = f"<p><strong>Fe de los espectadores:</strong> {fe}{extra_fe}<br><strong>Deber y dominio:</strong> {deber}<br><strong>Apariencia:</strong> {apar}"
  if dur: d += f"<br><strong>Duración de la aparición:</strong> {dur}"
  d += "</p>" + ANG_NOTA
  c(n, "Ángeles", C, ats, PA, I, H, S, desc=d, esp=[("Especial", especial, mec or {})] if especial else [], pagina="52-53", extra={"feEspectadores": fe})
ang("Ángel de la Curación", 30, "Sanación y bienestar", "Esbelta, con una guirnalda de hierbas y flores. Ocho brazos que sostienen hierbas, medicinas, dagas, cuencos y vendas.", "",
    30, [a("Dagas", "2d5", "perforante")], 3, 85, 3, 15, "Puede decidir curar heridas horribles de un devoto o revelar recetas de pócimas desconocidas. A menudo pedirá que se lleve a cabo un acto o gesta para mayor gloria de Arevadah y la Iglesia.")
ang("Ángel de la Devastación", 80, "Aniquilación", "Una columna alada hecha de fuego ardiente y explosiones.", "1d5 asaltos",
    80, [a("Llamas", "3d10", "fuego")], 4, 60, 3, 30, "Al final de la aparición, estalla una gran bola de fuego, infligiendo 5d10 de daño a todos los que estén a tiro de piedra.", " y la salvación de Miedo se hace con desventaja",
    mec=M(dano="5d10", herida="fuego", objetivos="todos los que estén a tiro de piedra, al final de la aparición"))
ang("Ángel de la Ira", 75, "Guerra y batallas", "Espada flamígera y una ornada armadura brillante. Tres caras: una de león, una de fuego y una humana. 4 alas de llamas.", "1d10 asaltos.",
    None, [], None, None, None, None, "")
ang("Ángel de los Misterios", 65, "Conocimiento oculto y secretos", "Piel de pergamino ajado, arrugado y cubierto de letras. Seis brazos y cientos de delicados dedos cubiertos de manchas de tinta. Alas hechas de pergaminos y cintas cubiertas de runas que flotan a su alrededor.",
    "Lo que se tarde en hacer una pregunta y responderla. 50 % de posibilidades de que tenga que volver en 3d5 días con la respuesta.",
    65, [a("Golpe", "1d10", "contundente")], 5, 95, 4, 25, "Cualquiera al que toque en combate debe hacer una salvación de Cordura o empieza a vivir una pesadilla durante 1d5 horas mientras su cuerpo se retuerce en el suelo. Puede hacer una salvación de Cordura cada hora para intentar despertar antes de tiempo.",
    mec=M(salvacion=S("cordura", texto="vive una pesadilla durante 1d5 horas mientras su cuerpo se retuerce en el suelo (salvación de Cordura cada hora para despertar)"), tiradaLibre="1d5", tiradaLibreTexto="horas de pesadilla"))
ang("Ángel del Peregrinaje", 55, "Viaje y movimiento", "Muchas alas y manos.", "Un viaje de hasta 2d10×300 kilómetros.",
    65, [a("Puñetazo", "4d5", "contundente")], 2, 70, 3, 15, "Cualquiera al que toque en combate es transportado a fuera de alcance.")
ang("Ángel de la Protección", 35, "Protección y custodia", "Un toro alado con cabeza humana coronada de cuernos.", "2d10 asaltos",
    85, [a("Bloqueo", "1d10", "contundente")], 8, 70, 4, 25, "Bloquea dos ataques por asalto en lugar de atacar.")
ang("Ángel de la Ruina", 90, "Destrucción/Renacimiento", "Túnica negra que gotea sangre. Diez alas y ocho brazos con los que sostiene cuentas de cristal que albergan enfermedades, una guadaña, espadas y frascos de sangre.", "6 horas",
    85, [a("Espada", "4d10", "cortante")], 5, 90, 4, 50, "Convierte la sangre en agua, hace que lluevan piedras candentes de los cielos, libera enfermedades y causa destrucción a 2d10×4 kilómetros cuadrados.", ", los demás fallan automáticamente la salvación de Miedo")
