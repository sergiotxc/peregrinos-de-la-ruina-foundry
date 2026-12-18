# -*- coding: utf-8 -*-
"""Automatización de objetos (modificadores pasivos y acciones con botón).
Formato: ver module/data/modelos.mjs (modSchema, accionSchema) y module/reglas/{efectos,objetos}.mjs.
Decisiones aprobadas por el usuario: VERIFICACION.md, A1-A26."""
import re

def mod(clave="", valor=0, modo="bono", habilidad="", condicion="", soloCuerpo=False, danoDemonios="", hiereDemonios=False):
  return dict(clave=clave, valor=valor, modo=modo, habilidad=habilidad, condicion=condicion, soloCuerpo=soloCuerpo, danoDemonios=danoDemonios, hiereDemonios=hiereDemonios)

def acc(tipo, **k):
  base = dict(tipo=tipo, etiqueta="", formula="", clave="", nombre="", texto="", objetivo="propio", duracion="", usosEfecto="", signo="+", turibulo=False, mods=[],
              falloPesar="", falloClave="", falloValor="", falloHerida=False, falloSalud="", falloTexto="")
  base.update(k)
  return base

def efecto(nombre, mods, duracion, objetivo="objetivos", **k):
  return acc("efecto", nombre=nombre, mods=mods, duracion=duracion, objetivo=objetivo, **k)

V = lambda clave, condicion="": mod(clave, modo="ventaja", condicion=condicion)
D = lambda clave, condicion="": mod(clave, modo="desventaja", condicion=condicion)

# ---------------------------------------------------------------- Plegarias
PLEGARIAS = {
  # Escritas (p. 49): pasivas; el desgaste (1d100) se tira solo al actuar (A1). Poder/Sagrado se atan a un arma y Protección a una armadura (A2).
  "Salud": dict(mods=[mod("enfermedad", modo="ventaja", condicion="en la tirada de enfermedad")]),
  "Protección": dict(mods=[mod("pa", 1)]),
  "Firme": dict(mods=[mod("desesperacionTabla", -1)]),
  "Poder": dict(mods=[mod(danoDemonios="1d5")]),
  "Habilidad": dict(mods=[mod("@eleccion", 5)]),
  "Bendito": dict(mods=[mod("fe", 5)]),
  "Sagrado": dict(mods=[mod(hiereDemonios=True)]),
  # Habladas (p. 50): tirada de Fe y, con éxito, efectos a los objetivos marcados (A4)
  "Auxilio en la palabra sagrada": dict(acciones=[efecto("Auxilio en la palabra sagrada", [mod("fe", 10)], "½ hora")]),
  "Abundante en sabiduría y conocimiento": dict(acciones=[efecto("Abundante en sabiduría", [mod("intelecto", 10)], "½ hora")]),
  "Hay solaz en la calidez de las escrituras": dict(acciones=[acc("curar", formula="5", objetivo="objetivos", etiqueta="Al despertar: +5 de Salud")]),
  "No hay motivo para temer": dict(acciones=[efecto("No hay motivo para temer", [V("miedo")], "Mientras se recite")]),
  "Que esta luz sea un faro de verdad": dict(acciones=[efecto("Faro de verdad (entidades invisibles visibles)", [], "½ hora"), acc("fatiga", formula="1d5", etiqueta="Fatiga de quien recita +1d5")]),
  "Una mente hábil es una herramienta santa": dict(acciones=[efecto("Mente hábil", [mod(habilidad="@elegir", valor=10)], "1 hora", texto="+10 temporal a una habilidad conocida")]),
  "Recios eran sus corazones": dict(acciones=[efecto("Recios eran sus corazones", [mod("resolucion", 10)], "1 hora")]),
  "No caigáis en el pesar": dict(acciones=[efecto("No caigáis en el pesar", [mod("evitaPesar")], "1 hora", texto="Cada vez que fuera a recibir Pesar, salvación de Fe: si la supera, no lo recibe.")]),
  "Fuertes de manos y corazón": dict(acciones=[efecto("Fuertes de manos y corazón", [mod("combate", 10)], "2d5 asaltos")]),
}

# ---------------------------------------------------------------- Tatuajes
TATUAJES = {
  "Sigilo de fortuna": dict(diario=True, acciones=[efecto("Sigilo de fortuna", [mod("*", modo="ventaja")], "1 día", objetivo="propio", usosEfecto="1", etiqueta="Usar: (V) en la siguiente tirada")]),
  "Ojo de Arevadah": dict(diario=True, acciones=[acc("salvacionPropia", clave="@elegir", etiqueta="Salvación para ver lo invisible", falloTexto="No consigue ver lo invisible.")]),
  "Salud bendita": dict(mods=[mod("saludMax", 3)]),
  "Runas de poder y fuerza": dict(diario=True, acciones=[efecto("Runas de poder y fuerza", [mod("fisico", 5)], "1 día", objetivo="propio", usosEfecto="1", etiqueta="Usar: +5 a la siguiente tirada física")]),
  "Llamada a las huestes": dict(mods=[mod("fe", 5, condicion="al invocar a @eleccion")]),
  "Aproximación diferida": dict(mods=[mod("atacadoPorDemoniosD")]),
  "Runas de discernimiento": dict(mods=[mod("@eleccion", 5)]),
  "Custodia acerada": dict(diario=True, mods=[mod("custodiaAcerada")]),
  "Runas de repudio": dict(diario=True, acciones=[acc("nota", etiqueta="Usar: volver a tirar un resultado de posesión", texto="Vuelve a tirar el resultado de posesión (una vez al día).")]),
  "Custodia contra enfermedad": dict(diario=True, acciones=[acc("enfermedad", etiqueta="Usar: volver a tirar la enfermedad")]),
}

# ---------------------------------------------------------------- Reliquias (A10-A14, A20)
def auto_reliquia(poder):
  p = poder.strip()
  m = re.match(r"\+(\d+) a (.+)$", p)
  CLAVES = {"fuerza": "fuerza", "intelecto": "intelecto", "resolución": "resolucion", "cuerpo": "cuerpo", "fe": "fe"}
  if p.startswith("+3d5 de curación"):
    return dict(usos=dict(value=1, max=1), acciones=[acc("curar", formula="3d5", objetivo="objetivos", etiqueta="Usar un vial: curar 3d5")])
  if "daño a los demonios" in p:
    return dict(mods=[mod(danoDemonios=re.match(r"\+(\S+)", p).group(1))])
  if p.startswith("Vuelve a tirar"):
    return dict(acciones=[acc("tabla", nombre="Viajes", etiqueta="Volver a tirar el resultado de viaje")])
  if not m: return {}
  n, que = int(m.group(1)), m.group(2).strip()
  ql = que.lower()
  if ql == "salud": return dict(mods=[mod("saludMax", n)])
  if ql == "lenguas": return {}
  if ql in CLAVES: return dict(mods=[mod(CLAVES[ql], n)])
  if "salvación contra miedo" in ql: return dict(mods=[mod("miedo", n)])
  if ql == "combate cuerpo a cuerpo": return dict(mods=[mod("combate", n, soloCuerpo=True)])
  if ql == "pilotar por mar": return dict(mods=[mod(habilidad="Pilotar", valor=n, condicion="por mar")])
  return dict(mods=[mod(habilidad=que[0].upper() + que[1:], valor=n)])

# ---------------------------------------------------------------- Equipo: inciensos, untos, animales… (A17-A19, A25)
EQUIPO = {
  "Incienso de resina de savia áspera": dict(usos=dict(value=1, max=1), acciones=[efecto("Resina de savia áspera", [mod("*", modo="ventaja", condicion="contra vil cacofonía")], "1d5 asaltos", objetivo="propio", turibulo=True)]),
  "Incienso de rielamenta": dict(usos=dict(value=1, max=1), acciones=[efecto("Rielamenta", [V("intelecto")], "2d10 minutos", objetivo="propio", turibulo=True)]),
  "Incienso filosueño": dict(usos=dict(value=1, max=1), acciones=[acc("curar", formula="2d10", etiqueta="Despertar: +2d10 de Salud"), acc("pesar", formula="2", signo="-", etiqueta="Despertar: −2 de Pesar"), acc("tirada", formula="3d5", texto="horas de sueño")]),
  "Incienso de polvo de semilla roja": dict(usos=dict(value=1, max=1), acciones=[efecto("Semilla roja", [V("fuerza"), V("combate")], "1d5 asaltos", objetivo="propio", turibulo=True)]),
  "Incienso de susurros de tumba": dict(usos=dict(value=1, max=1), acciones=[efecto("Susurros de tumba", [V("fe"), V("resolucion"), mod("miedo", modo="fallo"), mod("cordura", modo="fallo")], "1d5 horas", objetivo="propio")]),
  "Incienso purificador": dict(usos=dict(value=1, max=1)),
  "Vapores de placidez": dict(usos=dict(value=1, max=1), acciones=[efecto("Vapores de placidez", [V("cuerpo", "al domar a un demonio"), D("intelecto")], "1 día", objetivo="propio")]),
  "Bálsamo dulce": dict(usos=dict(value=1, max=1), acciones=[efecto("Bálsamo dulce", [D("instinto", "si es un demonio a tiro de arco")], "1 hora", objetivo="objetivos", etiqueta="Aplicar a los demonios marcados: (D) a Instinto")]),
  "Raíz de coágulo*": dict(usos=dict(value=1, max=1), acciones=[efecto("Raíz de coágulo", [V("cordura", "al invocar")], "1d10+5 horas", objetivo="propio")]),
  "Mirrosh (×5)": dict(usos=dict(value=5, max=5), acciones=[acc("curar", formula="2d5", objetivo="objetivos"), acc("quitarAfliccion", nombre="Infección", objetivo="objetivos", etiqueta="Evita la infección")]),
  "Hasot (×5)": dict(usos=dict(value=5, max=5), acciones=[acc("danoPropio", formula="1d5", objetivo="objetivos", etiqueta="1d5 de daño al aplicarlo"), acc("sangrado", formula="detener", objetivo="objetivos")]),
  "Óleo matademonios (×5)": dict(usos=dict(value=5, max=5), acciones=[efecto("Óleo matademonios", [mod(danoDemonios="1d5", hiereDemonios=True)], "combate", objetivo="arma", etiqueta="Aplicar a un arma (todo el combate)")]),
  "Vendas": dict(usos=dict(value=3, max=3), requiere=dict(clave="agilidad", habilidad="Primeros auxilios", umbral=0, etiqueta="Primeros auxilios"), acciones=[acc("sangrado", formula="detener", objetivo="objetivos")]),
}
ANIMALES = {"Burro": "Burro", "Bova de tiro": "Bova de tiro", "Bova de guerra": "Bova de guerra", "Bova de monta": "Bova de monta", "Caballo": "Caballo"}

# ---------------------------------------------------------------- Aflicciones (A23, A24)
AFLICCIONES = {
  "Fuego": dict(acciones=[acc("danoPropio", formula="1d10", clave="fuego", etiqueta="Arder este asalto: 1d10")]),
  "Caídas": dict(acciones=[acc("caida")]),
  "Sangrado": dict(acciones=[acc("danoPropio", formula="1d5", etiqueta="Fuera de combate: 1d5 este asalto"), acc("sangrado", formula="detener")]),
  "Nadar/Ahogarse": dict(acciones=[acc("salvacionPropia", clave="cuerpo", etiqueta="Salvación de Cuerpo (cada 10 minutos)", falloPesar="1d5", falloTexto="Una persona que desespere en el agua empieza a ahogarse."), acc("herida", etiqueta="Ahogándose: pierde una Herida (cada minuto)")]),
  "Infección": dict(acciones=[acc("salvacionPropia", clave="cuerpo", etiqueta="Salvación de Cuerpo: ¿arraiga la infección?", falloTexto="La infección arraiga."), acc("danoPropio", formula="1d10", etiqueta="Sepsis (a partir del 5.º día): 1d10")]),
  "Hambre": dict(acciones=[acc("salvacionPropia", clave="resolucion", etiqueta="Hambriento: salvación de Resolución", falloClave="resolucion", falloValor="1"),
                           acc("salvacionPropia", clave="cuerpo", etiqueta="4.º día o más: salvación de Cuerpo", falloClave="salud,fuerza,cuerpo", falloValor="1d5", falloTexto="Todas las tiradas excepto Fe y Resolución con (D).")]),
  "Insolación": dict(acciones=[acc("herida", etiqueta="Una Herida (cada hora)")]),
  "Deshidratación": dict(acciones=[acc("herida", etiqueta="Una Herida (cada día desde el 3.º)")]),
  "Profecía": dict(acciones=[acc("valor", clave="pesar,fe", formula="1d5")]),
  "Enfermo": dict(acciones=[acc("enfermedad")]),
  "Poseído": dict(acciones=[acc("tirada", formula="1d5", texto="días para el exorcismo")]),
  "Marcado": dict(acciones=[acc("tirada", formula="1d5", texto="días marcado")]),
  "Fuerzas recobradas": dict(acciones=[efecto("Fuerzas recobradas", [mod("*", modo="ventaja")], "2d10 minutos", objetivo="propio"), acc("pesar", formula="1d5", signo="-")]),
  "Neurótico": dict(acciones=[efecto("Neurótico", [mod("*", modo="desventaja")], "1d10 minutos", objetivo="propio")]),
}
