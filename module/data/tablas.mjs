/** Datos de tablas generados desde los manuales (no editar a mano: ver build/build.py). */
export const DESESPERACION = [[1, "Fuerzas recobradas", "(V) a todas las tiradas los siguientes 2d10 minutos. Reduce tu Pesar en 1d5."], [2, "Intranquilo", "Recibes 1 de Pesar."], [3, "Histérico", "Recibes 2 de Pesar. Los aliados próximos reciben 1 de Pesar."], [4, "Neurótico", "Todas las acciones tienen (D) los próximos 1d10 minutos. Tu mínimo de Pesar sube en 1 permanentemente."], [5, "Profecía", "Recibes 1d5 de Pesar y Fe."], [6, "Crisis de fe", "No puedes beneficiarte de plegarias pronunciadas.*"], [7, "Enfermo", "Recibes una enfermedad, tira en la tabla de enfermedades."], [8, "Pérdida de confianza", "Pierdes el bonificador de una habilidad de tu elección.*"], [9, "Marcado", "Un diablillo incitador se te engancha durante los siguientes 1d5 días y empieza a torcer tu mente."], [10, "Desesperado", "Todos los críticos se convierten en pifias.*"], [11, "Agotado", "Recibes el estado exhausto."], [12, "Pérdida de resolución", "Todas las salvaciones de Resolución tienen (D).*"], [13, "Pérdida de fe", "Todas las salvaciones de Fe tienen (D).*"], [14, "Melancolía", "No respondes y te derrumbas durante 2d10 minutos. Reduce tu Pesar en 1d10."], [15, "Mala conciencia", "Haz una salvación de Miedo cada asalto durante una aparición angélica.*"], [16, "Atribulado", "Haces las tiradas de desesperación con (D).*"], [17, "Vicio adicional", "Tira en la tabla de vicios y recibes uno nuevo que no tuvieras ya.*"], [18, "Te conocen", "Es más probable que atraigas demonios porque ahora saben tu nombre.*"], [19, "Ataque al corazón", "Tus Heridas máximas se reducen en 1, quedas exhausto y tu Pesar mínimo aumenta permanentemente en 1."], [20, "Poseído", "Una presencia maligna se retuerce en tu cuerpo, mente y alma. Es necesario un exorcismo en los siguientes 1d5 días."]];
export const HERIDAS = [{"n": 1, "gravedad": "N/A", "contundente": "Derribado.", "cortante": "La sangre resbala: se te caen los objetos de las manos.", "perforante": "Derribado.", "fuego": "Derribado.", "masivo": "Náuseas: (D) en la siguiente acción."}, {"n": 2, "gravedad": "Menor", "contundente": "Sin aliento: (D) a las acciones hasta pasar una salvación de Cuerpo.", "cortante": "Cegado por la sangre: (D) en combate hasta limpiarse.", "perforante": "Punción: sangrado (1).", "fuego": "Quemadura de 1.er grado: +1 Pesar.", "masivo": "Esguince: (D) al usar esa extremidad 1d5+2 días."}, {"n": 3, "gravedad": "Menor", "contundente": "Moratones: (D) al usar esa extremidad 1d5 días.", "cortante": "Laceración: sangrado (1).", "perforante": "Punción: sangrado (2).", "fuego": "Quemadura de 2.º grado: +2 Pesar.", "masivo": "Dedo roto y sangrado (2)."}, {"n": 4, "gravedad": "Menor", "contundente": "Dedo(s) roto(s).", "cortante": "Laceración: sangrado (2).", "perforante": "Punción en el ojo: sangrado (2).", "fuego": "Quemadura de 2.º grado en extremidad: (D) al usarlo 1d5 días.", "masivo": "Extremidad rota y sangrado (3)."}, {"n": 5, "gravedad": "Mayor", "contundente": "Mano o pie roto.", "cortante": "Laceración: sangrado (2).", "perforante": "Punción: sangrado (3) y fragmentos.", "fuego": "Quemadura de 3.er grado del 25 %: (D) a todas las tiradas de Cuerpo y Agilidad hasta curarte.", "masivo": "Extremidad rota y sangrado (4)."}, {"n": 6, "gravedad": "Mayor", "contundente": "Extremidad rota.", "cortante": "Mano o pie cercenado: sangrado (3).", "perforante": "Punción sucia: sangrado (3) e infección.", "fuego": "Quemadura de 3.er grado del 50 %: (D) a las acciones físicas hasta curarte.", "masivo": "Daño interno: sangrado (5)."}, {"n": 7, "gravedad": "Mayor", "contundente": "Contusión: (D) en tiradas mentales.", "cortante": "Laceración y fractura: sangrado (4).", "perforante": "Punción y extremidad fracturada: sangrado (4).", "fuego": "Quemadura de 3.er grado del 75 %: (D) a las acciones físicas hasta curarte.", "masivo": "Extremidad cercenada: sangrado (6)."}, {"n": 8, "gravedad": "Letal (tirada de muerte en 1d10 minutos)", "contundente": "Costillas rotas y órganos dañados.", "cortante": "Extremidad cercenada: sangrado (5).", "perforante": "Punción profunda y costillas rotas: sangrado (5).", "fuego": "En llamas: 2d10.", "masivo": "Empalamiento: sangrado (7)."}, {"n": 9, "gravedad": "Letal (tirada de muerte en 1d10 minutos)", "contundente": "Hemorragia interna.", "cortante": "Laceración arterial: sangrado (6).", "perforante": "Punción pulmonar: sangrado (6).", "fuego": "En llamas: 3d10.", "masivo": "Evisceración: sangrado (8)."}, {"n": 10, "gravedad": "Mortal (tirada de muerte)", "contundente": "Fractura de columna o cráneo.", "cortante": "Laceración en pecho o cabeza.", "perforante": "Punción en corazón o cráneo.", "fuego": "Quemaduras de 3.er grado en 100 %.", "masivo": "Daño corporal masivo: ¡muerto!"}];
export const VICIOS = {"blasfemia": "Cuando te desesperas, los compañeros que puedan oírte deben hacer salvaciones de Fe.", "soberbia": "Cuando tienes un fallo crítico en una tirada de habilidad, haz una salvación de Resolución o pierdes 1 punto de la misma.", "envidia": "Cuando un compañero tiene un éxito crítico en una tirada de habilidad, haz una salvación de Resolución o pierdes 1 punto de la misma."};
export const VICIOS_TABLA = [[1, "Lujuria", "Tiras todas las salvaciones con desventaja cuando te veas tentado en situaciones amatorias."], [2, "Pereza", "Cuando tu grupo haga descansos, haz una salvación de Resolución o decides no hacer nada."], [3, "Ira", "No puedes destrabarte de un combate sin hacer una salvación de Resolución."], [4, "Blasfemia", "Cuando te desesperas, los compañeros que puedan oírte deben hacer salvaciones de Fe."], [5, "Soberbia", "Cuando tienes un fallo crítico en una tirada de habilidad, haz una salvación de Resolución o pierdes 1 punto de la misma."], [6, "Envidia", "Cuando un compañero tiene un éxito crítico en una tirada de habilidad, haz una salvación de Resolución o pierdes 1 punto de la misma."], [7, "Avaricia", "Cuando gastas dinero o intercambias algo de valor, debes hacer una salvación de Resolución o pierdes 1 punto de la misma."], [8, "Adicción", "Cuando usas drogas o bebes alcohol, haz una salvación de Resolución o te tomas otra dosis."], [9, "Gula", "Cuando estás comiendo, haz una salvación de Resolución o consumes una ración extra."], [10, "Cobardía", "No puedes trabarte en combate si no pasas una salvación de Resolución."]];
export const OFICIOS = [[0, "Verdugo", "Entrenamiento con armas", "Fuerza", "Cuerpo"], [1, "Herrero", "Artesanía", "Fuerza", "Resolución"], [2, "Tejedor", "Artesanía", "Agilidad", "Cordura"], [3, "Cazador", "Tiro con arco", "Agilidad", "Miedo"], [4, "Panadero", "Artesanía", "Salud", "Resolución"], [5, "Artista", "Arte", "Presencia", "Cordura"], [6, "Guardia", "Entrenamiento con armas", "Combate", "Cuerpo"], [7, "Curtidor", "Artesanía", "Fuerza", "Cuerpo"], [8, "Notario", "Leer y escribir", "Intelecto", "Cordura"], [9, "Carretero", "Artesanía", "Agilidad", "Cuerpo"], [10, "Alfarero", "Artesanía", "Agilidad", "Resolución"], [11, "Caballero", "Entrenamiento militar", "Combate", "Miedo"], [12, "Barquero", "Pilotar (agua)", "Fuerza", "Miedo"], [13, "Minero", "Artesanía", "Fuerza", "Cuerpo"], [14, "Fabricante de armaduras", "Artesanía", "Fuerza", "Resolución"], [15, "Molinero", "Artesanía", "Fuerza", "Cuerpo"], [16, "Granjero", "Agricultura", "Salud", "Cordura"], [17, "Techador", "Soltura", "Agilidad", "Miedo"], [18, "Vidriero", "Artesanía", "Agilidad", "Resolución"], [19, "Carnicero", "Soltura", "Salud", "Cuerpo"], [20, "Comerciante", "Regatear o matemáticas", "Presencia", "Cordura"], [21, "Barbero", "Primeros auxilios", "Agilidad", "Resolución"], [22, "Tendero", "Regatear", "Presencia", "Resolución"], [23, "Escudero", "Cortesía", "Agilidad", "Resolución"], [24, "Escriba", "Leer y escribir", "Intelecto", "Cordura"], [25, "Marinero", "Pilotar (agua)", "Fuerza", "Cuerpo"], [26, "Herborista", "Herbología", "Intelecto", "Cuerpo"], [27, "Armero", "Herrería", "Fuerza", "Resolución"], [28, "Zapatero", "Artesanía", "Agilidad", "Resolución"], [29, "Pastor", "Manejar animales", "Fuerza", "Miedo"], [30, "Cordelero", "Artesanía", "Agilidad", "Cordura"], [31, "Abogado", "Leer y escribir", "Intelecto", "Resolución"], [32, "Vinatero", "Artesanía", "Intelecto", "Cuerpo"], [33, "Astrólogo", "Sabiduría antigua", "Intelecto", "Cordura"], [34, "Cervecero", "Artesanía", "Fuerza", "Cuerpo"], [35, "Fabricante de arcos", "Artesanía", "Fuerza", "Resolución"], [36, "Boticario", "Herbología", "Intelecto", "Cordura"], [37, "Prestamista", "Matemáticas", "Intelecto", "Miedo"], [38, "Intermediario", "Matemáticas", "Presencia", "Miedo"], [39, "Carpintero", "Artesanía", "Agilidad", "Cuerpo"], [40, "Pescador", "Cazar y pescar", "Salud", "Miedo"], [41, "Cantero", "Artesanía", "Fuerza", "Cuerpo"], [42, "Fabricante de velas", "Artesanía", "Agilidad", "Cuerpo"], [43, "Mayordomo", "Cortesía", "Presencia", "Resolución"], [44, "Médico", "Medicina", "Intelecto", "Resolución"], [45, "Sastre", "Artesanía", "Agilidad", "Cordura"], [46, "Tonelero", "Artesanía", "Fuerza", "Cuerpo"], [47, "Orfebre", "Artesanía", "Agilidad", "Miedo"], [48, "Bufón", "Arte", "Agilidad", "Cordura"], [49, "Tintorero", "Artesanía", "Agilidad", "Cuerpo"], [50, "Cartógrafo", "Arte", "Agilidad", "Miedo"], [51, "Mercenario", "Entrenamiento con armas", "Combate", "Miedo"], [52, "Paje", "Cortesía", "Presencia", "Cordura"], [53, "Guardabosques", "Supervivencia", "Fuerza", "Resolución"], [54, "Soldado", "Entrenamiento con armas", "Combate", "Cordura"], [55, "Cerrajero", "Artesanía", "Agilidad", "Miedo"], [56, "Posadero", "Matemáticas", "Presencia", "Resolución"], [57, "Contrabandista", "Bandidaje", "Combate", "Cuerpo"], [58, "Actor", "Arte", "Presencia", "Cuerpo"], [59, "Poeta", "Arte", "Intelecto", "Miedo"], [60, "Malabarista", "Soltura", "Agilidad", "Cuerpo"], [61, "Acróbata", "Soltura", "Agilidad", "Miedo"], [62, "Músico", "Arte (música)", "Agilidad", "Cordura"], [63, "Entrenador de animales", "Manejar animales", "Presencia", "Cuerpo"], [64, "Cantante", "Arte (cantar)", "Presencia", "Miedo"], [65, "Lutier", "Arte", "Agilidad", "Cordura"], [66, "Abad", "Religión", "Presencia", "Fe"], [67, "Halconero", "Manejar animales", "Agilidad", "Resolución"], [68, "Mozo de cuadra", "Manejar animales", "Fuerza", "Cuerpo"], [69, "Anacoreta", "Religión", "Intelecto", "Cuerpo"], [70, "Cocinero", "Artesanía", "Fuerza", "Cuerpo"], [71, "Preboste", "Matemáticas", "Intelecto", "Cordura"], [72, "Dramaturgo", "Leer y escribir", "Intelecto", "Miedo"], [73, "Fraile", "Religión", "Intelecto", "Fe"], [74, "Monje", "Leer y escribir", "Fuerza", "Fe"], [75, "Cantor", "Arte (cantar)", "Presencia", "Fe"], [76, "Sacristán", "Regatear", "Intelecto", "Fe"], [77, "Obispo", "Religión o cortesía", "Presencia", "Fe"], [78, "Vicario", "Leer y escribir", "Presencia", "Fe"], [79, "Arquero", "Tiro con arco", "Combate", "Cuerpo"], [80, "Grabador", "Leer y escribir", "Agilidad", "Cordura"], [81, "Portaantorchas", "Saber local", "Agilidad", "Cuerpo"], [82, "Carbonero", "Saber local", "Fuerza", "Cuerpo"], [83, "Fundidor", "Manitas", "Fuerza", "Cuerpo"], [84, "Arquitecto", "Arte", "Intelecto", "Cordura"], [85, "Cazador de ratas", "Soltura", "Agilidad", "Cuerpo"], [86, "Pregonero", "Saber local", "Presencia", "Miedo"], [87, "Conductor de carromato", "Pilotar (tierra)", "Agilidad", "Cuerpo"], [88, "Alguacil", "Entrenamiento con armas", "Presencia", "Miedo"], [89, "Herrero de reliquias", "Herrería", "Agilidad", "Resolución"], [90, "Grabador de reliquias", "Artesanía", "Agilidad", "Fe"], [91, "Desarticulador de reliquias", "Artesanía", "Fuerza", "Fe"], [92, "Guardia de caravana", "E. armas o Tiro con arco", "Combate", "Cuerpo"], [93, "Peregrino", "Saber local", "A elegir", "Resolución"], [94, "Quesero", "Artesanía", "Fuerza", "Resolución"], [95, "Inscriptor de oraciones", "Artesanía", "Intelecto", "Fe"], [96, "Flagelante", "Primeros auxilios", "Salud", "Fe"], [97, "Sacerdote guerrero", "Entrenamiento con armas", "Combate", "Fe"], [98, "Perseguidor de demonios", "Religión", "Intelecto", "Resolución"], [99, "Inquisidor", "Religión", "A elegir", "Fe"]];
export const TRASFONDOS = [{"n": 1, "texto": "Te abandonaron en los bosques de niño.", "beneficio": "Habilidad de supervivencia", "defecto": "-5 a Presencia", "mods": {"presencia": -5}, "habilidad": "Supervivencia"}, {"n": 2, "texto": "Asesinaste a un amigo de la infancia por accidente.", "beneficio": "+5 a Resolución y Cordura", "defecto": "+1 al Pesar mínimo", "mods": {"resolucion": 5, "cordura": 5}, "pesarMin": 1}, {"n": 3, "texto": "Te pillaron robando y te pusieron en el cepo.", "beneficio": "+5 a Agilidad y Resolución", "defecto": "Tatuaje de ladrón en una oreja", "mods": {"agilidad": 5, "resolucion": 5}}, {"n": 4, "texto": "Fuiste expulsado del clero por tus ideas y enseñanzas heréticas.", "beneficio": "+5 a Intelecto y Fe", "defecto": "La inquisición te busca", "mods": {"intelecto": 5, "fe": 5}}, {"n": 5, "texto": "Te hiciste bandido para poder sobrevivir.", "beneficio": "+5 a Fuerza y Agilidad", "defecto": "Algunos saben que fuiste un bandido", "mods": {"fuerza": 5, "agilidad": 5}}, {"n": 6, "texto": "Eres un noble caído en desgracia por las maniobras políticas de una familia rival.", "beneficio": "+10 a Presencia", "defecto": "Esa familia sigue confabulando", "mods": {"presencia": 10}}, {"n": 7, "texto": "Uno de tus padres fue un caballero de la iglesia.", "beneficio": "+10 a Combate", "defecto": "Un demonio te conoce", "mods": {"combate": 10}}, {"n": 8, "texto": "Dejaste tu familia de joven para ser aprendiz.", "beneficio": "Una habilidad de artesanía se incrementa a oficial.", "defecto": "-5 a Miedo", "mods": {"miedo": -5}, "manual": "Sube a mano una de tus habilidades de artesanía a nivel oficial."}, {"n": 9, "texto": "Te encerraron por un crimen que quizá cometiste o no.", "beneficio": "+5 a Combate y Miedo", "defecto": "Algunos saben que fuiste un convicto", "mods": {"combate": 5, "miedo": 5}}, {"n": 10, "texto": "Tus padres eran profesiones.", "beneficio": "+10 a Intelecto", "defecto": "-5 a Cuerpo", "mods": {"intelecto": 10, "cuerpo": -5}}, {"n": 11, "texto": "Fuiste poseído o exorcizado previamente.", "beneficio": "+5 a Fuerza y Miedo", "defecto": "-5 a Cuerpo", "mods": {"fuerza": 5, "miedo": 5, "cuerpo": -5}}, {"n": 12, "texto": "Te criaron actores ambulantes.", "beneficio": "+5 a Presencia y Agilidad", "defecto": "-5 a Cordura", "mods": {"presencia": 5, "agilidad": 5, "cordura": -5}}, {"n": 13, "texto": "Eres un sectario o sacerdote oscuro reformado.", "beneficio": "Sabes información de sectas esotéricas", "defecto": "Algunos saben que fuiste un sectario", "mods": {}, "manual": "Sabes información de sectas esotéricas."}, {"n": 14, "texto": "Uno de tus padres era sirviente de una familia noble.", "beneficio": "Empiezas con 100 monedas más", "defecto": "Se rumorea que robabais", "mods": {}, "monedas": 100}, {"n": 15, "texto": "Unos bandido mataron a tu cónyuge o familia.", "beneficio": "+5 a Miedo y Resolución", "defecto": "+1 al Pesar mínimo", "mods": {"miedo": 5, "resolucion": 5}, "pesarMin": 1}, {"n": 16, "texto": "Fuiste el escudero de un caballero famoso.", "beneficio": "+5 a Combate y Cuerpo", "defecto": "-5 a Presencia", "mods": {"combate": 5, "cuerpo": 5, "presencia": -5}}, {"n": 17, "texto": "Sobreviviste a una plaga.", "beneficio": "Inmune a las plagas.", "defecto": "-5 a Cuerpo", "mods": {"cuerpo": -5}, "manual": "Inmune a las plagas."}, {"n": 18, "texto": "De niño sobreviviste a una hambruna.", "beneficio": "+5 a Resolución y Fe", "defecto": "-5 de Fuerza", "mods": {"resolucion": 5, "fe": 5, "fuerza": -5}}, {"n": 19, "texto": "Eres veterano de la guerra de la Resurgencia (debes ser mayor de 35).", "beneficio": "+5 a Combate y Miedo", "defecto": "+1 al Pesar mínimo", "mods": {"combate": 5, "miedo": 5}, "pesarMin": 1}, {"n": 20, "texto": "Fuiste testigo de la posesión demoníaca de un familiar.", "beneficio": "+5 a Intelecto y Fe", "defecto": "-5 a Cordura", "mods": {"intelecto": 5, "fe": 5, "cordura": -5}}];
export const SANTOS = [["Binjeer el Benevolente", "Curación", "Sangre victoriosa", "+3d5 de curación por vial", 4], ["Peityr el Tallista", "Carpintería", "Falange", "+5 a carpintería", 2], ["Merthwyn el Cantor", "Canción", "Lengua", "+5 a canto", 2], ["Ulek el Ahogado", "Molineros", "Varios huesos", "+5 a Cuerpo", 3], ["Fedalin de Merone", "Lengua escrita", "Húmero (en un cetro metálico)", "+1d5 de daño a los demonios", 2], ["Dunast el Herrero", "Herrería", "Mano", "+5 a herrería", 2], ["Jendaryn", "Navegación", "Calavera", "+5 a pilotar por mar", 2], ["Dyszmare el Inocente", "Peregrinaciones y viajes", "Falanges del pie", "Vuelve a tirar un resultado de viaje", 3], ["Canterina la Bella", "Carreteros", "Cincel", "+5 a manitas", 2], ["Rakhil de Bufarla", "Lenguaje y verdad", "Huesos carpianos", "+1 a lenguas", 4], ["El Bendito Tomarre", "Sacrificio y humildad", "Cuenco de cobre", "+5 a Fe", 4], ["Mo-el", "Caza", "Puntas de flecha", "+5 a tiro con arco", 3], ["Dalmin", "Cosechas", "Mano derecha", "+5 a agricultura", 2], ["Mynn", "Maternidad y nacimiento", "Placenta seca", "+4 a Salud", 2], ["C’lara", "Conocimiento", "Cúbito", "+5 a Intelecto", 3], ["Scibyn", "Secretos y fórmulas", "Globo ocular en líquido", "+5 a sabiduría antigua", 3], ["Tuelan y Tuelash", "Batallas y luchas", "Dientes y mandíbula", "+5 a combate cuerpo a cuerpo", 3], ["Gyrsonnat", "Ira", "Pluma negra", "+5 a Fuerza", 4], ["Daeghar", "Minas y lugares profundos", "Clavícula", "+5 a una salvación contra Miedo", 3], ["Arevadah", "Combate", "Falanges", "+5 a Resolución", 4]];
export const KITS = {
"Guerrero": [
[
{
"texto": "Espada (1d10)",
"pack": "armas",
"opciones": [
"Espada (cortante)",
"Espada (perforante)"
]
},
{
"texto": "escudo (PA 1)",
"pack": "armaduras",
"nombre": "Escudo"
},
{
"texto": "armadura de cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "odre",
"crear": {
"name": "Odre",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "mirrosh (1)",
"pack": "equipo",
"nombre": "Mirrosh (×5)",
"cantidad": 1
}
],
[
{
"texto": "Arco largo (1d10)",
"pack": "armas",
"nombre": "Arco largo"
},
{
"texto": "armadura de cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "vendas (3)",
"pack": "equipo",
"nombre": "Vendas",
"cantidad": 3
},
{
"texto": "daga (1d5)",
"pack": "armas",
"nombre": "Daga"
},
{
"texto": "mochila",
"crear": {
"name": "Mochila",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Lanza (1d5)",
"pack": "armas",
"nombre": "Lanza"
},
{
"texto": "honda (1d5)",
"pack": "armas",
"nombre": "Honda"
},
{
"texto": "cota de malla (PA 5)",
"pack": "armaduras",
"nombre": "Malla"
},
{
"texto": "capa encerada (1)",
"crear": {
"name": "Capa encerada",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "libro andrajoso",
"crear": {
"name": "Libro andrajoso",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Hacha de batalla (1d10)",
"pack": "armas",
"nombre": "Hacha de batalla"
},
{
"texto": "cota de malla (PA 5)",
"pack": "armaduras",
"nombre": "Malla"
},
{
"texto": "capa encerada (1)",
"crear": {
"name": "Capa encerada",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "antorchas (2)",
"crear": {
"name": "Antorchas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 2,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "anillo de plata",
"crear": {
"name": "Anillo de plata",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Maza (1d10)",
"pack": "armas",
"nombre": "Maza"
},
{
"texto": "armadura de cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "escudo (PA 1)",
"pack": "armaduras",
"nombre": "Escudo"
},
{
"texto": "relicario (simple)",
"crear": {
"name": "Relicario (simple)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
]
],
"Mercader": [
[
{
"texto": "Chaleco de calidad (PA 1)",
"crear": {
"name": "Chaleco de calidad",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "carrillo de mano",
"crear": {
"name": "Carrillo de mano",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "gorra de cuero (4)",
"crear": {
"name": "Gorra de cuero",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 4,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "guantes de cuero (5)",
"crear": {
"name": "Guantes de cuero",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 5,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Ropa de lino (PA 1)",
"crear": {
"name": "Ropa de lino",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "burro",
"crear": {
"name": "Burro",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "mochila",
"crear": {
"name": "Mochila",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "gancho metálico decorativo (14)",
"crear": {
"name": "Gancho metálico decorativo",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 14,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Armadura de cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "carro",
"crear": {
"name": "Carro",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "burro",
"crear": {
"name": "Burro",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "urnas de barro grandes (4)",
"crear": {
"name": "Urnas de barro grandes",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 4,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cofre pequeño",
"crear": {
"name": "Cofre pequeño",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Ropa de viaje (PA 1)",
"crear": {
"name": "Ropa de viaje",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "estatuillas de santos de hueso (11)",
"crear": {
"name": "Estatuillas de santos de hueso",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 11,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "mochila",
"crear": {
"name": "Mochila",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "saco",
"crear": {
"name": "Saco",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Túnicas (PA 1)",
"crear": {
"name": "Túnicas",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "flauta de madera",
"crear": {
"name": "Flauta de madera",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "bastón (1d5)",
"pack": "armas",
"nombre": "Bastón"
},
{
"texto": "vasijas de cobre (8)",
"crear": {
"name": "Vasijas de cobre",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 8,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "mochila",
"crear": {
"name": "Mochila",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
]
],
"Erudito": [
[
{
"texto": "Túnica de calidad (PA 1)",
"crear": {
"name": "Túnica de calidad",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "lupa",
"crear": {
"name": "Lupa",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cuaderno de bocetos",
"crear": {
"name": "Cuaderno de bocetos",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "lápiz",
"crear": {
"name": "Lápiz",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Túnica de viaje (PA 1)",
"crear": {
"name": "Túnica de viaje",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "balanza y pesas",
"crear": {
"name": "Balanza y pesas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "libro de poemas",
"crear": {
"name": "Libro de poemas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Ropa raída (PA 1)",
"crear": {
"name": "Ropa raída",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "esfera armilar",
"crear": {
"name": "Esfera armilar",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "telescopio",
"crear": {
"name": "Telescopio",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Ropa de lana (PA 1)",
"crear": {
"name": "Ropa de lana",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "catalejo",
"crear": {
"name": "Catalejo",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "pergaminos en blanco",
"crear": {
"name": "Pergaminos en blanco",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "velas (3)",
"crear": {
"name": "Velas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 3,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Ropa bonita (PA 1)",
"crear": {
"name": "Ropa bonita",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cuadrante",
"crear": {
"name": "Cuadrante",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "tinta y pluma",
"crear": {
"name": "Tinta y pluma",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cuaderno",
"crear": {
"name": "Cuaderno",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
]
],
"Clérigo": [
[
{
"texto": "Túnica de viaje (PA 1)",
"crear": {
"name": "Túnica de viaje",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "frasco de agua bendita (1)",
"crear": {
"name": "Frasco de agua bendita",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "relicario (simple)",
"crear": {
"name": "Relicario (simple)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Vestimentas (PA 1)",
"crear": {
"name": "Vestimentas",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "libro de destierro",
"crear": {
"name": "Libro de destierro",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "incienso purificador (3)",
"pack": "equipo",
"nombre": "Incienso purificador",
"cantidad": 3
}
],
[
{
"texto": "Hábito (PA 1)",
"crear": {
"name": "Hábito",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "burro",
"crear": {
"name": "Burro",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "bastón (1d5)",
"pack": "armas",
"nombre": "Bastón"
},
{
"texto": "filosueño (1)",
"pack": "equipo",
"nombre": "Incienso filosueño",
"cantidad": 1
},
{
"texto": "censura simple",
"crear": {
"name": "Censura simple",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Vestimentas (PA 1)",
"crear": {
"name": "Vestimentas",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "incensario simple",
"crear": {
"name": "Incensario simple",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "bastón (1d5)",
"pack": "armas",
"nombre": "Bastón"
},
{
"texto": "mirrosh (1)",
"pack": "equipo",
"nombre": "Mirrosh (×5)",
"cantidad": 1
}
],
[
{
"texto": "Túnicas de calidad (PA 1)",
"crear": {
"name": "Túnicas de calidad",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "libro de cánticos",
"crear": {
"name": "Libro de cánticos",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "incienso ceremonial (3)",
"pack": "equipo",
"nombre": "Incienso ceremonial",
"cantidad": 3
}
]
],
"Campesino": [
[
{
"texto": "Vasijas de encurtidos (2)",
"crear": {
"name": "Vasijas de encurtidos",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 2,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cuerda de 15 metros",
"crear": {
"name": "Cuerda de 15 metros",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "túnica de cáñamo (PA 1)",
"crear": {
"name": "Túnica de cáñamo",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "látigo (1d5)",
"pack": "armas",
"nombre": "Látigo"
}
],
[
{
"texto": "3 kilos de patatas",
"crear": {
"name": "3 kilos de patatas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "delantal de cuero (PA 3)",
"crear": {
"name": "Delantal de cuero",
"type": "armadura",
"system": {
"pa": {
"value": 3,
"max": 3
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "pala (1d5)",
"crear": {
"name": "Pala",
"type": "arma",
"system": {
"modos": [
{
"nombre": "Golpe",
"dano": "1d5",
"herida": "",
"ignoraPA": 0,
"paExtra": 0,
"distancia": false
}
],
"equipada": true,
"descripcion": "<p>Del kit inicial. El libro no indica el tipo de herida.</p>"
}
}
},
{
"texto": "yesca y pedernal",
"crear": {
"name": "Yesca y pedernal",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "2 kilos de nabos",
"crear": {
"name": "2 kilos de nabos",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "pala (1d5)",
"crear": {
"name": "Pala",
"type": "arma",
"system": {
"modos": [
{
"nombre": "Golpe",
"dano": "1d5",
"herida": "",
"ignoraPA": 0,
"paExtra": 0,
"distancia": false
}
],
"equipada": true,
"descripcion": "<p>Del kit inicial. El libro no indica el tipo de herida.</p>"
}
}
},
{
"texto": "ropa tosca (PA 1)",
"crear": {
"name": "Ropa tosca",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "daga (1d5)",
"pack": "armas",
"nombre": "Daga"
}
],
[
{
"texto": "Rueda de queso de 5 kilos",
"crear": {
"name": "Rueda de queso de 5 kilos",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "chaleco de lana (PA 2)",
"crear": {
"name": "Chaleco de lana",
"type": "armadura",
"system": {
"pa": {
"value": 2,
"max": 2
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "azada (1d10)",
"crear": {
"name": "Azada",
"type": "arma",
"system": {
"modos": [
{
"nombre": "Golpe",
"dano": "1d10",
"herida": "",
"ignoraPA": 0,
"paExtra": 0,
"distancia": false
}
],
"equipada": true,
"descripcion": "<p>Del kit inicial. El libro no indica el tipo de herida.</p>"
}
}
}
],
[
{
"texto": "Salchichas secas (10)",
"crear": {
"name": "Salchichas secas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 10,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "bastón (1d5)",
"pack": "armas",
"nombre": "Bastón"
},
{
"texto": "ropa de lana (PA 1)",
"crear": {
"name": "Ropa de lana",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
]
],
"Bandido": [
[
{
"texto": "Armadura de cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "ganzúas",
"crear": {
"name": "Ganzúas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "ballesta (1d10)",
"pack": "armas",
"nombre": "Ballesta"
},
{
"texto": "polvo de carbón",
"crear": {
"name": "Polvo de carbón",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Armadura de cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "gancho de agarre",
"crear": {
"name": "Gancho de agarre",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cuerda de 50 pies",
"crear": {
"name": "Cuerda de 50 pies",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "daga (1d5)",
"pack": "armas",
"nombre": "Daga"
}
],
[
{
"texto": "Cota de malla (1d5)",
"pack": "armaduras",
"nombre": "Malla"
},
{
"texto": "herramientas de ladrón",
"crear": {
"name": "Herramientas de ladrón",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "sacos (3)",
"crear": {
"name": "Sacos",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 3,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "daga (1d5)",
"pack": "armas",
"nombre": "Daga"
},
{
"texto": "garrote (1d5)",
"pack": "armas",
"nombre": "Garrote"
}
],
[
{
"texto": "Ropa negra (PA 1)",
"crear": {
"name": "Ropa negra",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "kit de disfraz",
"crear": {
"name": "Kit de disfraz",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "espada (1d10)",
"pack": "armas",
"opciones": [
"Espada (cortante)",
"Espada (perforante)"
]
},
{
"texto": "túnica de sacerdote",
"crear": {
"name": "Túnica de sacerdote",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Ropa negra (PA 1)",
"crear": {
"name": "Ropa negra",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "lima de metal",
"crear": {
"name": "Lima de metal",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "palanca (1d5)",
"crear": {
"name": "Palanca",
"type": "arma",
"system": {
"modos": [
{
"nombre": "Golpe",
"dano": "1d5",
"herida": "",
"ignoraPA": 0,
"paExtra": 0,
"distancia": false
}
],
"equipada": true,
"descripcion": "<p>Del kit inicial. El libro no indica el tipo de herida.</p>"
}
}
},
{
"texto": "kit de trampa",
"crear": {
"name": "Kit de trampa",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
]
],
"Iniciado de los Secretos": [
[
{
"texto": "Espada (1d10)",
"pack": "armas",
"opciones": [
"Espada (cortante)",
"Espada (perforante)"
]
},
{
"texto": "armadura acolchada (PA 2)",
"pack": "armaduras",
"nombre": "Armadura acolchada"
},
{
"texto": "bálsamo dulce (2)",
"crear": {
"name": "Bálsamo dulce",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 2,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "vale de tatuaje (300 monedas)",
"crear": {
"name": "Vale de tatuaje (300 monedas)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Daga (1d5)",
"pack": "armas",
"nombre": "Daga"
},
{
"texto": "cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "raíz de coágulo (3)",
"crear": {
"name": "Raíz de coágulo",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 3,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "raciones (2)",
"crear": {
"name": "Raciones",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 2,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "agua bendita (1)",
"crear": {
"name": "Agua bendita",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Hacha de batalla (1d10)",
"pack": "armas",
"nombre": "Hacha de batalla"
},
{
"texto": "sobreveste (PA 1)",
"pack": "armaduras",
"nombre": "Sobreveste"
},
{
"texto": "armadura acolchada (PA 2)",
"pack": "armaduras",
"nombre": "Armadura acolchada"
},
{
"texto": "incienso de resina de savia áspera (2)",
"crear": {
"name": "Incienso de resina de savia áspera",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 2,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Espada (1d10)",
"pack": "armas",
"opciones": [
"Espada (cortante)",
"Espada (perforante)"
]
},
{
"texto": "túnica negra (PA 1)",
"crear": {
"name": "Túnica negra",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "armadura acolchada (PA 2)",
"pack": "armaduras",
"nombre": "Armadura acolchada"
},
{
"texto": "turíbulo",
"crear": {
"name": "Turíbulo",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "incienso purificador (2)",
"pack": "equipo",
"nombre": "Incienso purificador",
"cantidad": 2
}
],
[
{
"texto": "Espada (1d10)",
"pack": "armas",
"opciones": [
"Espada (cortante)",
"Espada (perforante)"
]
},
{
"texto": "sobreveste (PA 1)",
"pack": "armaduras",
"nombre": "Sobreveste"
},
{
"texto": "armadura acolchada (PA 2)",
"pack": "armaduras",
"nombre": "Armadura acolchada"
},
{
"texto": "incienso de susurros de tumba (1)",
"crear": {
"name": "Incienso de susurros de tumba",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "incensario",
"crear": {
"name": "Incensario",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
]
],
"Entrenador de animales": [
[
{
"texto": "Látigo (1d5)",
"pack": "armas",
"nombre": "Látigo"
},
{
"texto": "cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "golosinas (5)",
"crear": {
"name": "Golosinas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 5,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "collar y correa",
"crear": {
"name": "Collar y correa",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "perro (pequeño)",
"crear": {
"name": "Perro (pequeño)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "saco",
"crear": {
"name": "Saco",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Garrote (1d5)",
"pack": "armas",
"nombre": "Garrote"
},
{
"texto": "cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "trampa de lazo (2)",
"crear": {
"name": "Trampa de lazo",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 2,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "herramientas de oficio",
"crear": {
"name": "Herramientas de oficio",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "halcón",
"crear": {
"name": "Halcón",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "raciones (4)",
"crear": {
"name": "Raciones",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 4,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Daga (1d5)",
"pack": "armas",
"nombre": "Daga"
},
{
"texto": "cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "golosinas (3)",
"crear": {
"name": "Golosinas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 3,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "flauta de pan",
"crear": {
"name": "Flauta de pan",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "ratas (3)",
"crear": {
"name": "Ratas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 3,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "abrojos",
"crear": {
"name": "Abrojos",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "mochila",
"crear": {
"name": "Mochila",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Bastón (1d5)",
"pack": "armas",
"nombre": "Bastón"
},
{
"texto": "cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "carne curada (3)",
"crear": {
"name": "Carne curada",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 3,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "felino (pequeño)",
"crear": {
"name": "Felino (pequeño)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "plumas",
"crear": {
"name": "Plumas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Cayado (1d5)",
"pack": "armas",
"nombre": "Cayado"
},
{
"texto": "cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "saco de grano (2)",
"crear": {
"name": "Saco de grano",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 2,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cuerda (15 m)",
"crear": {
"name": "Cuerda (15 m)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "poni",
"crear": {
"name": "Poni",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "odre",
"crear": {
"name": "Odre",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
]
],
"Actor, Prestidigitador y Titiritero": [
[
{
"texto": "Daga (1d5)",
"pack": "armas",
"nombre": "Daga"
},
{
"texto": "atuendo llamativo (PA 1)",
"crear": {
"name": "Atuendo llamativo",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cartas (adivinación)",
"crear": {
"name": "Cartas (adivinación)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "rollo de tela (2)",
"crear": {
"name": "Rollo de tela",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 2,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "incensario",
"crear": {
"name": "Incensario",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Garrote (1d5)",
"pack": "armas",
"nombre": "Garrote"
},
{
"texto": "túnica (PA 1)",
"crear": {
"name": "Túnica",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "ropa de gala (PA 1)",
"crear": {
"name": "Ropa de gala",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "herramientas de oficio",
"crear": {
"name": "Herramientas de oficio",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "raciones (3)",
"crear": {
"name": "Raciones",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 3,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Espada de atrezo",
"crear": {
"name": "Espada de atrezo",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "disfraz (3, PA 1)",
"crear": {
"name": "Disfraz (3)",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "maquillaje",
"crear": {
"name": "Maquillaje",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "velas (3)",
"crear": {
"name": "Velas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 3,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "agua bendita",
"crear": {
"name": "Agua bendita",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "dados",
"crear": {
"name": "Dados",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Honda (1d5)",
"pack": "armas",
"nombre": "Honda"
},
{
"texto": "túnica (PA 1)",
"crear": {
"name": "Túnica",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "herramientas de oficio",
"crear": {
"name": "Herramientas de oficio",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "maquillaje",
"crear": {
"name": "Maquillaje",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "libro de obras de teatro",
"crear": {
"name": "Libro de obras de teatro",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Dardos (8, 1d5)",
"pack": "armas",
"nombre": "Dardo (5)",
"cantidad": 8
},
{
"texto": "ropa (PA 1)",
"crear": {
"name": "Ropa",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "libro de trucos",
"crear": {
"name": "Libro de trucos",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cartas (juego)",
"crear": {
"name": "Cartas (juego)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "canicas (25)",
"crear": {
"name": "Canicas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 25,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
]
],
"Músico": [
[
{
"texto": "Ropa de calidad (PA 1)",
"crear": {
"name": "Ropa de calidad",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "capa de viaje (PA 1)",
"crear": {
"name": "Capa de viaje",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "zanfona",
"crear": {
"name": "Zanfona",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cuenco de barro",
"crear": {
"name": "Cuenco de barro",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Ropa tosca (PA 1)",
"crear": {
"name": "Ropa tosca",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "laúd",
"crear": {
"name": "Laúd",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cartas (juego)",
"crear": {
"name": "Cartas (juego)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "libro de himnos",
"crear": {
"name": "Libro de himnos",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "frasco de aceite",
"crear": {
"name": "Frasco de aceite",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Atuendo llamativo (PA 1)",
"crear": {
"name": "Atuendo llamativo",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "flauta y tamboril",
"crear": {
"name": "Flauta y tamboril",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cascabeles de tobillo",
"crear": {
"name": "Cascabeles de tobillo",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "saco grande",
"crear": {
"name": "Saco grande",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "linterna",
"crear": {
"name": "Linterna",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Ropa gastada (PA 1)",
"crear": {
"name": "Ropa gastada",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "capa manchada (PA 1)",
"crear": {
"name": "Capa manchada",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "caramillo",
"crear": {
"name": "Caramillo",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "flauta",
"crear": {
"name": "Flauta",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "tela negra",
"crear": {
"name": "Tela negra",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Daga (1d5)",
"pack": "armas",
"nombre": "Daga"
},
{
"texto": "cuero (PA 1)",
"crear": {
"name": "Cuero",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "capa colorida (PA 1)",
"crear": {
"name": "Capa colorida",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "gaita",
"crear": {
"name": "Gaita",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "antorchas (4)",
"crear": {
"name": "Antorchas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 4,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
]
],
"Malabarista, Acróbata y Bufón": [
[
{
"texto": "Pelotas (6, cuero y corcho)",
"crear": {
"name": "Pelotas (6, cuero y corcho)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "atuendo llamativo (PA 1)",
"crear": {
"name": "Atuendo llamativo",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cuerda (15 m)",
"crear": {
"name": "Cuerda (15 m)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "yesquero",
"crear": {
"name": "Yesquero",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cascabeles",
"crear": {
"name": "Cascabeles",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Pelotas (5, piedra pulida, 1d5)",
"pack": "armas",
"nombre": "Pelotas de piedra pulida (3)"
},
{
"texto": "ropa colorida (PA 1)",
"crear": {
"name": "Ropa colorida",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "cuerno",
"crear": {
"name": "Cuerno",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "antorchas (2)",
"crear": {
"name": "Antorchas",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 2,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "saco",
"crear": {
"name": "Saco",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Dagas (4, de malabares, 1d5)",
"pack": "armas",
"nombre": "Daga de malabares",
"cantidad": 4
},
{
"texto": "cuero (PA 3)",
"pack": "armaduras",
"nombre": "Cuero"
},
{
"texto": "frasco de aceite (2)",
"crear": {
"name": "Frasco de aceite",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 2,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "gancho de escalada",
"crear": {
"name": "Gancho de escalada",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Mazas (3, 1d5)",
"pack": "armas",
"nombre": "Mazas de malabares (3)"
},
{
"texto": "ropa manchada (PA 1)",
"crear": {
"name": "Ropa manchada",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "tambor (sencillo)",
"crear": {
"name": "Tambor (sencillo)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "pandereta",
"crear": {
"name": "Pandereta",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "dados (3)",
"crear": {
"name": "Dados",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 3,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
],
[
{
"texto": "Túnica colorida (PA 1)",
"crear": {
"name": "Túnica colorida",
"type": "armadura",
"system": {
"pa": {
"value": 1,
"max": 1
},
"equipada": true,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "anillas (pequeñas, 5)",
"crear": {
"name": "Anillas (pequeñas, 5)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "aros (grandes, 2)",
"crear": {
"name": "Aros (grandes, 2)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "pértiga (3 m)",
"crear": {
"name": "Pértiga (3 m)",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
},
{
"texto": "flauta",
"crear": {
"name": "Flauta",
"type": "equipo",
"system": {
"categoria": "kit",
"cantidad": 1,
"descripcion": "<p>Del kit inicial.</p>"
}
}
}
]
]
};
export const KIT_DE_CLASE = {"Guerrero": "Guerrero", "Mercader": "Mercader", "Erudito": "Erudito", "Clérigo": "Clérigo", "Campesino": "Campesino", "Iniciado de los Secretos": "Iniciado de los Secretos", "Entrenador de animales": "Entrenador de animales", "Actor": "Actor, Prestidigitador y Titiritero", "Prestidigitador": "Actor, Prestidigitador y Titiritero", "Titiritero": "Actor, Prestidigitador y Titiritero", "Músico": "Músico", "Malabarista": "Malabarista, Acróbata y Bufón", "Acróbata": "Malabarista, Acróbata y Bufón", "Bufón": "Malabarista, Acróbata y Bufón"};
