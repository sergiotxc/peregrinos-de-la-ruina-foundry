# -*- coding: utf-8 -*-
# Clases del básico (pp. 6-10) y de Chain Censer #1 (traducidas).
# bonos: claves de atributo/salvación -> valor. "libre" = penalización a un atributo a elección.

CLASES = [
  dict(
    nombre="Guerrero", origen="basico", pagina="6",
    intro="Estos estoicos guerreros están entrenados para combatir, ya sea formalmente o por necesidad, y pueden centrarse en el combate cerrado o la lucha a distancia.",
    bonos={"combate": 20, "cuerpo": 10, "miedo": 20}, libre=-10, heridas=1,
    textoBonos=["+20 a Combate", "-10 a un atributo de su elección", "+10 a Cuerpo", "+20 a Miedo", "+1 Herida"],
    iniciales="Entrenamiento marcial o Tiro con arco",
    inicialesOpciones=[["Entrenamiento con armas", "Tiro con arco"]],
    extra="3 habilidades más a su elección a nivel aprendiz",
    monedas="1d10*10", monedasTexto="1d10 x 10",
    tituloPorQue="¿Por qué cambiaste de oficio?",
    porQue=[
      "Encontraste armas y armadura en un cadáver y te las quedaste.",
      "Se convirtió en tu sueño tras oír demasiados cuentos de gloria.",
      "Siempre quisiste pelear y se te daba bastante bien.",
      "Necesitabas vengar el asesinato de un ser querido. ¿Quién fue?",
      "Te reclutaron.",
    ],
  ),
  dict(
    nombre="Mercader", origen="basico", pagina="7",
    intro="Un vendedor, ya sea un tendero de aldea, un buhonero errante o un comerciante que recorre la Ruta del Demonio.",
    bonos={"presencia": 20, "cuerpo": 10, "miedo": 10, "cordura": 5, "resolucion": 5}, libre=0, heridas=0,
    textoBonos=["+20 a Presencia", "+10 a Cuerpo", "+10 a Miedo", "+5 a Cordura", "+5 a Resolución"],
    iniciales="Matemáticas y Regatear",
    inicialesOpciones=[["Matemáticas"], ["Regatear"]],
    extra="2 habilidades más a nivel aprendiz o una a nivel oficial, a su elección",
    monedas="3d10*10", monedasTexto="3d10 x 10",
    tituloPorQue="¿Por qué cambiaste de oficio?",
    porQue=[
      "Huiste con unos actores, pero no tenías otros talentos.",
      "Aprendiste tu oficio de un pariente. ¿Quién era?",
      "Encontraste un carro con mercancías y empezaste una nueva vida.",
      "Era el oficio de tus padres, pero murieron en una plaga.",
      "Simplemente te gusta tratar con otra gente y hacer conexiones.",
    ],
  ),
  dict(
    nombre="Erudito", origen="basico", pagina="8",
    intro="La universidad los ha formado muy bien en las artes y las ciencias, así que los eruditos dominan la lectura, la escritura y las bases de la matemática y las ciencias. Todos están bien formados en un campo, en el que tienen una habilidad docta a nivel maestro.",
    bonos={"intelecto": 20, "cordura": 20, "resolucion": 10}, libre=0, heridas=0,
    textoBonos=["+20 a Intelecto", "+20 a Cordura", "+10 a Resolución"],
    iniciales="Leer y escribir y Matemáticas",
    inicialesOpciones=[["Leer y escribir"], ["Matemáticas"]],
    extra="1 habilidad docta a nivel maestro",
    monedas="2d10*10", monedasTexto="2d10 x 10",
    tituloPorQue="¿Por qué cambiaste de oficio?",
    porQue=[
      "Un benefactor secreto pagó tus estudios.",
      "Fuiste autodidacta.",
      "El Maestro mismo te iluminó mediante un acto de voluntad divina.",
      "Fuiste aprendiz de un maestro erudito como forma de saldar una deuda.",
      "En la lotería de un gremio de sabios salió tu ficha de entre una pila de aspirantes.",
    ],
  ),
  dict(
    nombre="Clérigo", origen="basico", pagina="9",
    intro="A la mayoría de miembros del clero se les inicia en la fe a una edad temprana y aprenden poderosas oraciones que alteran la realidad e incluso invocan a los benditos santos y ángeles.",
    bonos={"intelecto": 5, "presencia": 10, "miedo": 10, "fe": 25}, libre=0, heridas=0,
    textoBonos=["+5 a Intelecto", "+10 a Presencia", "+10 a Miedo", "+25 a Fe"],
    iniciales="Leer y escribir y Religión",
    inicialesOpciones=[["Leer y escribir"], ["Religión"]],
    extra="2 habilidades más a su elección a nivel aprendiz",
    monedas="1d10*10", monedasTexto="1d10 x 10",
    tituloPorQue="¿Por qué cambiaste de oficio?",
    porQue=[
      "Te encontraste con un ángel que te inspiró.",
      "Asumiste la vida religiosa después de que todos los representantes de la Iglesia en tu pueblo murieran.",
      "Temías por el destino de tu alma. ¿Por qué?",
      "Tu amo y señor te forzó a ingresar en el servicio religioso.",
      "Cuando una terrible tragedia te azotó a ti y toda tu familia, solo la Iglesia se apiadó de vosotros.",
    ],
  ),
  dict(
    nombre="Campesino", origen="basico", pagina="10",
    intro="Aquellos que trabajan la tierra, ofreciendo mano de obra, comida, suministros y equipo. Los labriegos y artesanos son la base de la sociedad, que se desplomaría en su ausencia.",
    bonos={"combate": 5, "fuerza": 10, "agilidad": 10, "cuerpo": 5, "resolucion": 10}, libre=0, heridas=1,
    textoBonos=["+5 a Combate", "+10 a Fuerza", "+10 a Agilidad", "+5 a Cuerpo", "+10 a Resolución", "+1 Herida"],
    iniciales="3 habilidades a su elección a nivel aprendiz",
    inicialesOpciones=[],
    extra="1 habilidades más a su elección a nivel oficial",
    monedas="1d5*10", monedasTexto="1d5 x 10",
    tituloPorQue="¿Por qué cambiaste de oficio?",
    porQue=[
      "Te despertaste sin recuerdos de tu vida anterior.",
      "Te viste forzado a trabajar con tus manos a resultas de un proceso legal (secular o religioso).",
      "La forma que tenías antes de ganarte la vida fue destruida por completo. ¿Cómo?",
      "Odiabas tu trabajo anterior. ¿Por qué?",
      "Es una penitencia autoimpuesta para escapar de tu pasado pecaminoso.",
    ],
  ),
  # ---------------- Chain Censer #1 ----------------
  dict(
    nombre="Iniciado de los Secretos", origen="chain", pagina="CC 4-5",
    intro="Los escuderos que muestran una resistencia natural a las fuerzas demoníacas son iniciados en una rama secreta de la Orden de Relyeard. Reciben lecciones esotéricas además del entrenamiento físico habitual. Esta educación sancionada por la Iglesia les enseña a vincular y aprovechar poderes mágicos que normalmente solo poseen los Servidores del Infierno. Los iniciados pueden usar estos poderes para combatir a los demonios, en lugar de para fines malvados o caóticos. Obviamente, estos estudiantes permanecen bajo la atenta mirada de la Iglesia y sus órdenes militantes por si algún iniciado se adentra demasiado en las Artes y pierde el control.",
    bonos={"combate": 10, "cuerpo": 10, "cordura": 20, "resolucion": 10}, libre=0, heridas=0,
    textoBonos=["+10 a Combate", "+10 a Cuerpo", "+20 a Cordura", "+10 a Resolución"],
    iniciales="Entrenamiento con armas o Tiro con arco, Religión*",
    inicialesOpciones=[["Entrenamiento con armas", "Tiro con arco"], ["Religión"]],
    extra="2 habilidades más de nivel aprendiz",
    monedas="1d10*10", monedasTexto="1d10 x 10",
    nota="*A diferencia de la clase Clérigo, los iniciados no obtienen la habilidad Leer y escribir junto con Religión. Dependen de la memorización de la palabra sagrada. Si se desea Leer y escribir, debe seleccionarse.",
    tituloPorQue="¿Por qué son así?",
    porQue=[
      "Interactuó con un demonio de niño.",
      "Lo introdujo en los ritos un familiar.",
      "Leyó un Libro de los Secretos.",
      "Resolvió un misterioso acertijo y desbloqueó su mente.",
      "Lo acosó el fantasma de un mago.",
    ],
    extraHTML="""<h2>Cómo usan los iniciados a los demonios</h2>
<p><strong>Posesión:</strong> Un iniciado invita a un demonio de su elección a poseerlo. Los demonios son cautelosos y a menudo sospechan de estas trampas. Si el demonio supera una tirada de Instinto, evitará al iniciado.</p>
<p><strong>Resistencia:</strong> Hasta que el iniciado reciba un tatuaje de vinculación (Sigilo de vínculo, p. 24), debe hacer salvaciones de Cuerpo al amanecer y al anochecer. Si falla, su Cordura se reduce en 1d5 y su Resolución en 1. Si la Cordura llega a 0, el poseído deberá someterse a un exorcismo e ingresar en una abadía para convalecer. Si la Resolución llega a 0, el iniciado pierde la voluntad de seguir de aventuras y se retira.</p>
<p><strong>Tatuaje de vinculación:</strong> Una vez que el tatuaje de vinculación se coloca sobre el lugar de la posesión, ya no son necesarias las salvaciones de Cuerpo y el demonio queda vinculado.</p>
<p><strong>Invocación:</strong> Con una salvación de Cordura exitosa, el iniciado puede desatar un poder escogido de un demonio vinculado. Lo invocará según el nivel del demonio, aplicando cualquier mejora descrita en el bestiario (pp. 66 y 67). Los iniciados no pueden acceder a poderes como Invulnerabilidad, Posesión o Vil cacofonía. Algunos de los poderes de dominación de un Krowne, como Borrar, Marioneta y Reescribir, se consideran sumamente malignos y no los usarían los mortales en la sociedad educada, y mucho menos bajo la mirada de la Iglesia.</p>
<ul><li>Con un <strong>éxito crítico</strong>, el poder desatado se duplica.</li>
<li>Con un <strong>fallo</strong> en la salvación de Cordura, el intento de invocación fracasa y se gana Pesar por la tirada fallida, como es habitual.</li>
<li>Con un <strong>fallo crítico</strong> en la salvación de Cordura, consulta la tabla «Salvaciones de Cordura con fallo crítico».</li></ul>
<table><thead><tr><th>1d10</th><th>Salvaciones de Cordura con fallo crítico</th></tr></thead><tbody>
<tr><td>1</td><td>El demonio no responderá hasta que el iniciado consuma carne cruda.</td></tr>
<tr><td>2</td><td>El demonio no responderá hasta que el iniciado se trague dos huevos crudos.</td></tr>
<tr><td>3</td><td>El demonio no responderá hasta que el iniciado beba sangre animal.</td></tr>
<tr><td>4</td><td>El demonio no responderá hasta que el iniciado duerma 8 horas.</td></tr>
<tr><td>5</td><td>El demonio duerme hasta que el iniciado se corte con una daga (1d5 de daño).</td></tr>
<tr><td>6</td><td>La invocación se vuelve en su contra y el efecto se aplica al iniciado; tira 1d5 en esta tabla.</td></tr>
<tr><td>7</td><td>La invocación alcanza a un objetivo al azar a alcance adyacente; tira 1d5 en esta tabla.</td></tr>
<tr><td>8</td><td>La invocación alcanza a un objetivo al azar a tiro de piedra; tira 1d5 en esta tabla.</td></tr>
<tr><td>9</td><td>El demonio araña desde dentro (1d5+5 de daño). Hay que arreglar el tatuaje de vinculación o se aplica automáticamente el resultado 10 en el siguiente fallo con el mismo demonio.</td></tr>
<tr><td>10</td><td>El demonio sale explotando del cuerpo del iniciado y le causa 1 Herida al escapar.</td></tr>
</tbody></table>""",
  ),
]

# Juglar: texto común de la clase y sus ocho variantes (Chain Censer pp. 6-10)
JUGLAR_INTRO = ("Mucha gente puede ser entretenida, pero hay algunos que destacan muy por encima y se convierten de verdad en juglares. "
  "Hay muchas formas distintas de cautivar y asombrar al pueblo llano. Algunos cantan, otros tocan instrumentos, algunos realizan "
  "asombrosas proezas acrobáticas o ágiles juegos de manos, ¡y unos pocos trabajan con animales y los entrenan para actuar!")
JUGLAR_NOTA = ("Se presentan a continuación ocho subclases de juglar distintas. Como a menudo viajan juntos en compañías mixtas, un jugador "
  "podría trabajar con su Maestresala para crear un juglar con formación cruzada usando la mitad de los atributos y salvaciones de dos clases distintas.")
JUGLAR_PORQUE = [
  "Siempre ansiaste tener público.",
  "Llevas huyendo desde la infancia. Sigues huyendo. ¿Por qué?",
  "Naciste en una familia de artistas.",
  "Es literalmente lo único que se te da bien.",
  "Estás casi seguro de que la compañía te secuestró.",
  "Es la mejor forma de que un espía se mueva de un sitio a otro.",
  "Simplemente se te da muy bien.",
  "Te prometieron a la Iglesia, pero huiste.",
  "Necesitas saldar una deuda.",
  "Eras un luchador bastante bueno hasta que te lesionaste.",
]

JUGLARES = [
  dict(nombre="Actor", pagina="CC 7",
    intro="Diestros en memorizar, declamar, ser cualquiera menos ellos mismos y hacer que el público crea que son quienes fingen ser. Nobles duques, demonios aterradores, villanos despreciables y simples inocentes apenas arañan la superficie del repertorio de un actor.",
    bonos={"presencia": 25, "cordura": 15, "resolucion": 10}, heridas=0,
    textoBonos=["+25 a Presencia", "+15 a Cordura", "+10 a Resolución"],
    iniciales="Arte (actuación), Artesanía (sastrería)", inicialesOpciones=[["Arte (actuación)"], ["Artesanía (sastrería)"]],
    extra="2 habilidades más de nivel aprendiz a su elección", monedas="1d5*10", monedasTexto="1d5 x 10"),
  dict(nombre="Entrenador de animales", pagina="CC 7",
    intro="Algunas personas conectan mejor con los animales. Los entrenadores de animales lo llevan al extremo: son capaces de enseñar a los animales proezas asombrosas, trucos ¡y mucho más!",
    bonos={"fuerza": 5, "combate": 15, "cuerpo": 10, "miedo": 10}, heridas=1,
    textoBonos=["+5 a Fuerza", "+15 a Combate", "+10 a Cuerpo", "+10 a Miedo", "+1 Herida"],
    iniciales="Manejar animales, Artesanía (adiestramiento de animales)", inicialesOpciones=[["Manejar animales"], ["Artesanía (adiestramiento de animales)"]],
    extra="2 habilidades más de nivel aprendiz a su elección", monedas="1d5*10", monedasTexto="1d5 x 10"),
  dict(nombre="Bufón", pagina="CC 8",
    intro="Muchos son astutos y tienen gran ingenio, pero ninguno como el bufón. A menudo forman parte de una corte real y muchos incluso tienen el oído y el favor de la nobleza local.",
    bonos={"agilidad": 10, "intelecto": 15, "presencia": 10, "cordura": 10, "resolucion": 5}, heridas=0,
    textoBonos=["+10 a Agilidad", "+15 a Intelecto", "+10 a Presencia", "+10 a Cordura", "+5 a Resolución"],
    iniciales="Cortesía, Arte (bufonería)", inicialesOpciones=[["Cortesía"], ["Arte (bufonería)"]],
    extra="2 habilidades más de nivel aprendiz a su elección", monedas="1d5*10", monedasTexto="1d5 x 10"),
  dict(nombre="Malabarista", pagina="CC 8",
    intro="Ágiles y muy practicados en el arte de lanzar objetos y atraparlos. No importa si son pelotas, fruta o incluso cuchillos: los malabaristas pueden aplicar este talento a muchos aspectos distintos de la vida.",
    bonos={"agilidad": 20, "combate": 10, "presencia": 10, "miedo": 10}, heridas=0,
    textoBonos=["+20 a Agilidad", "+10 a Combate", "+10 a Presencia", "+10 a Miedo"],
    iniciales="Arte (malabares)*", inicialesOpciones=[["Arte (malabares)"]],
    extra="3 habilidades más de nivel aprendiz a su elección", monedas="1d5*10", monedasTexto="1d5 x 10",
    nota="*Puede sumar esta habilidad a la tirada de Combate si lanza objetos."),
  dict(nombre="Prestidigitador", pagina="CC 9",
    intro="Maestros del engaño y los juegos de manos, los prestidigitadores usan la distracción para confundir y deleitar al público. Algunos también son diestros en la contorsión y en escapar de ataduras.",
    bonos={"agilidad": 10, "intelecto": 10, "presencia": 15, "cuerpo": 5, "cordura": 10}, heridas=0,
    textoBonos=["+10 a Agilidad", "+10 a Intelecto", "+15 a Presencia", "+5 a Cuerpo", "+10 a Cordura"],
    iniciales="Artesanía (prestidigitación)", inicialesOpciones=[["Artesanía (prestidigitación)"]],
    extra="3 habilidades más de nivel aprendiz a su elección", monedas="1d10*10", monedasTexto="1d10 x 10"),
  dict(nombre="Músico", pagina="CC 9",
    intro="Los músicos saben tocar instrumentos o cantar y son grandes intérpretes. Son capaces de evocar una amplia gama de sentimientos en su público. A menudo los principiantes saben tocar bien un instrumento, pero aprenden más a medida que crecen en su profesión.",
    bonos={"agilidad": 10, "presencia": 20, "miedo": 10, "resolucion": 10}, heridas=0,
    textoBonos=["+10 a Agilidad", "+20 a Presencia", "+10 a Miedo", "+10 a Resolución"],
    iniciales="Arte (cantar) o Arte (instrumento)", inicialesOpciones=[["Arte (cantar)", "Arte (instrumento)"]],
    extra="3 habilidades más de nivel aprendiz a su elección. Otros instrumentos ocuparán otra casilla.", monedas="1d10*10", monedasTexto="1d10 x 10"),
  dict(nombre="Titiritero", pagina="CC 10",
    intro="Diestros en la fabricación y presentación de títeres, los titiriteros han memorizado muchas piezas absurdas, humorísticas y a veces incluso morales.",
    bonos={"fuerza": 10, "agilidad": 10, "presencia": 10, "miedo": 10, "cordura": 10}, heridas=0,
    textoBonos=["+10 a Fuerza", "+10 a Agilidad", "+10 a Presencia", "+10 a Miedo", "+10 a Cordura"],
    iniciales="Arte (títeres), Manitas", inicialesOpciones=[["Arte (títeres)"], ["Manitas"]],
    extra="2 habilidades más de nivel aprendiz a su elección", monedas="1d5*10", monedasTexto="1d5 x 10"),
  dict(nombre="Acróbata", pagina="CC 10",
    intro="Acrobacias, volteretas y a veces proezas que desafían a la muerte: los acróbatas han convertido sus cuerpos en herramientas de entretenimiento.",
    bonos={"fuerza": 10, "agilidad": 15, "combate": 5, "cuerpo": 10, "miedo": 10}, heridas=0,
    textoBonos=["+10 a Fuerza", "+15 a Agilidad", "+5 a Combate", "+10 a Cuerpo", "+10 a Miedo"],
    iniciales="Arte (acrobacias)", inicialesOpciones=[["Arte (acrobacias)"]],
    extra="3 habilidades más de nivel aprendiz a su elección", monedas="1d5*10", monedasTexto="1d5 x 10"),
]

for j in JUGLARES:
  j.update(origen="chain", libre=0, tituloPorQue="¿Por qué cambiaste de oficio?", porQue=JUGLAR_PORQUE, juglar=True)
  CLASES.append(j)
