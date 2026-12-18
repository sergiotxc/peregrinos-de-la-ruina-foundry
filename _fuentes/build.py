# -*- coding: utf-8 -*-
"""Genera module/data/tablas.mjs y las fuentes JSON de los compendios (packs-src/)."""
import json, os, re, hashlib, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
from d_clases import CLASES
from d_habilidades import H as HABILIDADES
from d_equipo import *
from d_bestiario import B as BESTIARIO
import d_bestiario_cc  # añade las criaturas de Chain Censer a B
from d_otros import PODERES, AFLICCIONES, TABLAS, FATIGA, MEC_PODERES
from d_reglas import P as PAGINAS_REGLAS, tabla, lore

AQUI = os.path.dirname(os.path.abspath(__file__))
if os.path.basename(AQUI) == "_fuentes":  # copia dentro del sistema: peregrinos-ruina/_fuentes
  SIS = os.path.dirname(AQUI)
  SRC = os.path.join(SIS, "packs-src")
  TB = json.load(open(os.path.join(AQUI, "tablas_basicas.json")))
else:  # estructura de trabajo original: proyecto/build, proyecto/data, proyecto/sistema/peregrinos-ruina
  RAIZ = os.path.join(AQUI, "..")
  SIS = os.path.join(RAIZ, "sistema", "peregrinos-ruina")
  SRC = os.path.join(RAIZ, "packs-src")
  TB = json.load(open(os.path.join(RAIZ, "data", "tablas_basicas.json")))
SYS_ID, SYS_VER = "peregrinos-ruina", "2.0.0"
# V14 exige createdTime y modifiedTime en las estadísticas de los documentos: fecha fija para que el resultado no cambie.
T_BUILD = 1797552000000  # 2026-12-18 00:00 UTC
CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

def uid(*partes):
  h = hashlib.sha256("|".join(partes).encode()).digest()
  return "".join(CHARS[b % 62] for b in h[:16])

def stats():
  return {"systemId": SYS_ID, "systemVersion": SYS_VER, "coreVersion": "14.371", "createdTime": T_BUILD, "modifiedTime": T_BUILD, "lastModifiedBy": None}

def p(t): return f"<p>{t}</p>" if t else ""

PACKS = {}
def doc(pack, d): PACKS.setdefault(pack, []).append(d)

def carpeta(pack, nombre, tipo, color=None, orden=0):
  fid = uid("folder", pack, nombre)
  d = {"_id": fid, "_key": f"!folders!{fid}", "name": nombre, "type": tipo, "folder": None, "sorting": "a", "sort": orden, "color": color, "flags": {}, "description": ""}
  if not any(x["_id"] == fid for x in PACKS.get(pack, [])): doc(pack, d)
  return fid

VACIA_SALV = dict(clave="", dano="siempre", perdidaClave="", perdida="", pesar="", herida="", heridaColumna="", texto="")
def salv(x):
  """Salvación completa con todos sus campos."""
  return {**VACIA_SALV, **(x or {})}
def mec(m, tirada):
  """Mecánica completa de un ataque o poder (campos de module/data/modelos.mjs)."""
  m = dict(m or {})
  base = dict(tirada=tirada, modo="", herida="", ignoraPA=0, paExtra=0, porNivel="", extraImpar="", objetivos="", sangrado=0,
              heridaGolpe="", heridaGolpeColumna="", danoExtra="", danoExtraTexto="", tiradaLibre="", tiradaLibreTexto="")
  base.update({k: v for k, v in m.items() if k != "salvacion"})
  base["salvacion"] = salv(m.get("salvacion"))
  return base

def item(pack, nombre, tipo, system, img, folder=None, sort=0, clave=None):
  iid = uid("item", pack, clave or nombre, tipo)
  d = {"_id": iid, "_key": f"!items!{iid}", "name": nombre, "type": tipo, "img": img, "system": system, "effects": [], "folder": folder,
       "sort": sort, "ownership": {"default": 0}, "flags": {}, "_stats": stats()}
  doc(pack, d)
  return d

ORIGEN_TXT = {"basico": "", "chain": "<p><em>Fuente: Chain Censer #1 (traducción).</em></p>"}

# ------------------------------------------------------------ clases
for i, c in enumerate(CLASES):
  bonos_html = "<ul>" + "".join(f"<li>{b}</li>" for b in c["textoBonos"]) + "</ul>"
  html = p(c["intro"])
  if c.get("juglar"):
    from d_clases import JUGLAR_INTRO, JUGLAR_NOTA
    html = p(JUGLAR_INTRO) + p("<em>" + JUGLAR_NOTA + "</em>") + f"<h3>{c['nombre']}</h3>" + html
  nombre_clase = c["nombre"].lower() if not c["nombre"].endswith("s") else c["nombre"].lower()
  html += f"<p>Suman los siguientes bonificadores a sus atributos y salvaciones:</p>{bonos_html}"
  html += f"<p><strong>Habilidades iniciales:</strong> {c['iniciales']}</p><p><strong>Habilidades extra:</strong> {c['extra']}</p><p><strong>Monedas iniciales:</strong> {c['monedasTexto']}</p>"
  if c.get("nota"): html += p("<em>" + c["nota"] + "</em>")
  n = len(c["porQue"])
  html += f"<h3>{c['tituloPorQue']}</h3>" + tabla([f"1d{n}", c["tituloPorQue"]], [[j + 1, t] for j, t in enumerate(c["porQue"])])
  html += c.get("extraHTML", "") + ORIGEN_TXT[c["origen"]]
  fid = carpeta("clases", "Básico" if c["origen"] == "basico" else "Chain Censer #1", "Item", "#7a2420" if c["origen"] == "basico" else "#4f5fa8", 0 if c["origen"] == "basico" else 1)
  item("clases", c["nombre"], "clase", {
    "bonos": c["bonos"], "libre": c.get("libre", 0), "heridas": c.get("heridas", 0), "textoBonos": c["textoBonos"],
    "iniciales": c["iniciales"], "inicialesOpciones": c["inicialesOpciones"], "extra": c["extra"], "monedas": c["monedas"],
    "monedasTexto": c["monedasTexto"], "tituloPorQue": c["tituloPorQue"], "porQue": c["porQue"], "kit": KIT_DE_CLASE.get(c["nombre"], ""),
    "nota": c.get("nota", ""), "origen": c["origen"], "pagina": c["pagina"], "descripcion": html
  }, "icons/svg/mystery-man.svg", folder=fid, sort=i * 10)

# ------------------------------------------------------------ habilidades
for nivel, orden in (("aprendiz", 0), ("oficial", 1), ("maestro", 2)):
  fid = carpeta("habilidades", {"aprendiz": "Aprendiz (+10)", "oficial": "Oficial (+15)", "maestro": "Maestro (+20)"}[nivel], "Item", None, orden)
  for j, h in enumerate([x for x in HABILIDADES if x["nivel"] == nivel]):
    item("habilidades", h["nombre"], "habilidad", {"nivel": nivel, "docta": h["docta"], "segmentos": 0, "origen": "basico",
      "descripcion": p(h["desc"]) + ("<p><em>Habilidad docta (D).</em></p>" if h["docta"] else "")}, "icons/svg/book.svg", folder=fid, sort=j)

# ------------------------------------------------------------ armas
def arma(a, folder, sort, origen="basico"):
  modos = [dict(nombre=m["nombre"], dano=m["dano"], herida=m["herida"], ignoraPA=m.get("ignoraPA", 0), paExtra=m.get("paExtra", 0), distancia=m.get("distancia", False),
                sangrado=m.get("sangrado", 0), salvacion=salv(m.get("salvacion"))) for m in a["modos"]]
  coste = "" if a.get("coste") in (0, None) else str(a["coste"])
  desc = p(a.get("desc", "")) + f"<p><strong>Daño:</strong> {a['dano'].replace('x5', '')} · <strong>Alcance:</strong> {PDR_ALC.get(a['alcance'], a['alcance'])} · <strong>Coste:</strong> {coste or '—'} · <strong>Herida:</strong> {a['herida']}</p>" + p("<strong>Especial:</strong> " + a["especial"])
  if a.get("dosManos"): desc += p("<em>Arma de dos manos.</em>")
  if a.get("rompe50"): desc += p("<em>50 % de posibilidades de romperse al golpear.</em>")
  desc += ORIGEN_TXT[a.get("origen", origen)]
  return item("armas", a["nombre"], "arma", {"modos": modos, "alcance": a["alcance"], "coste": coste, "especial": a["especial"], "dosManos": a.get("dosManos", False),
    "cantidad": a.get("cantidad", 1), "equipada": False, "categoria": a.get("categoria", "arma"), "origen": a.get("origen", origen), "descripcion": desc},
    "icons/svg/sword.svg", folder=folder, sort=sort)
PDR_ALC = {"Adyacente": "Adyacente", "Adyacente-Piedra": "Adyacente - a tiro de piedra", "Piedra": "A tiro de piedra", "Piedra-Flecha": "A tiro de piedra - a tiro de arco"}
f1 = carpeta("armas", "Armas", "Item", "#7a2420", 0)
for j, a in enumerate(ARMAS): arma(a, f1, j)
f2 = carpeta("armas", "Añadidos de prótesis", "Item", None, 1)
for j, a in enumerate(ARMAS_PROTESIS): arma(a, f2, j)
f3 = carpeta("armas", "Chain Censer #1", "Item", "#4f5fa8", 2)
for j, a in enumerate(ARMAS_CC): arma(a, f3, j, "chain")

# ------------------------------------------------------------ armaduras
for j, a in enumerate(ARMADURAS):
  desc = f"<p><strong>Protección de Armadura:</strong> {a['pa']} · <strong>Coste:</strong> {a['coste'] or '—'}</p>" + p(a["especial"]) + p("<em>" + NOTA_ARMADURAS + "</em>") + ORIGEN_TXT[a.get("origen", "basico")]
  item("armaduras", a["nombre"], "armadura", {"pa": {"value": a["pa"], "max": a["pa"]}, "coste": str(a["coste"]), "especial": a["especial"] if a["especial"] != "N/A" else "",
    "escudo": a.get("escudo", False), "equipada": False, "origen": a.get("origen", "basico"), "descripcion": desc},
    "icons/svg/shield.svg", sort=j)

# ------------------------------------------------------------ equipo
def eq(nombre, cat, coste, efecto="", carpeta_nombre="General", orden=0, img="icons/svg/item-bag.svg", origen="basico", extra="", caracteristica=""):
  fid = carpeta("equipo", carpeta_nombre, "Item", None, orden)
  desc = (p("<strong>Efecto:</strong> " + efecto) if efecto else "") + p(f"<strong>Coste:</strong> {coste}") + (p("<strong>Característica:</strong> " + caracteristica) if caracteristica else "") + extra + ORIGEN_TXT[origen]
  return item("equipo", nombre, "equipo", {"categoria": cat, "cantidad": 1, "coste": str(coste), "efecto": efecto, "caracteristica": caracteristica, "origen": origen, "descripcion": desc}, img)
for j, (n, c) in enumerate(EQUIPO): eq(n, "general", c, carpeta_nombre="General", orden=0)
for n, c, e in INCIENSOS: eq(n, "incienso", c, e, "Inciensos", 1, "icons/svg/aura.svg", extra=p("<em>" + NOTA_INCIENSO + "</em>") if "*" in e else "")
for n, c, e in UNTOS: eq(n, "unto", c, e, "Untos y óleos", 2, "icons/svg/acid.svg")
for n, c, e in ANIMALES: eq(n, "animal", c, "" if e == "N/A" else "Estadísticas: " + e, "Animales y vehículos", 3, "icons/svg/pawprint.svg")
eq("Vendas", "general", "—", "Permiten detener el sangrado con una tirada de Primeros auxilios.", "General", 0, "icons/svg/regen.svg")
for n, c, e in PROTESIS: eq(n, "protesis", c, "" if e == "N/A" else e, "Prótesis", 4, "icons/svg/upgrade.svg", extra=p(PROTESIS_TEXTO))
for n, c, e, cat in OBJ_INICIADO: eq(n, cat, c, e, "Chain Censer: objetos del iniciado", 5, "icons/svg/aura.svg", "chain")
for n, c, car in INSTRUMENTOS: eq(n, "instrumento", c, "", "Chain Censer: instrumentos", 6, "icons/svg/sound.svg", "chain", caracteristica=car)
for n, c in OBJ_JUGLAR: eq(n, "juglar", c, "", "Chain Censer: objetos de juglar", 7, "icons/svg/item-bag.svg", "chain")
for n, c in ANIMALES_CC: eq(n, "animal", c, "", "Chain Censer: animales", 8, "icons/svg/pawprint.svg", "chain")

# ------------------------------------------------------------ plegarias, tatuajes, reliquias
fe = carpeta("plegarias", "Plegarias escritas", "Item", None, 0)
for j, (n, e, c) in enumerate(PLEGARIAS_ESCRITAS):
  item("plegarias", n, "plegaria", {"tipo": "escrita", "longitud": "", "efecto": e, "duracion": "Activa hasta que sea destruida", "coste": str(c),
    "descripcion": p("<strong>Efecto:</strong> " + e) + p(f"<strong>Coste:</strong> {c}") + p(PLEG_ESCRITAS_TEXTO)}, "icons/svg/book.svg", folder=fe, sort=j)
fh = carpeta("plegarias", "Plegarias habladas", "Item", None, 1)
for j, (n, l, e, d) in enumerate(PLEGARIAS_HABLADAS):
  item("plegarias", n, "plegaria", {"tipo": "hablada", "longitud": l, "efecto": e, "duracion": d, "coste": "",
    "descripcion": p(f"<strong>Longitud:</strong> {l} · <strong>Duración:</strong> {d}") + p("<strong>Efecto:</strong> " + e) + p(PLEG_HABLADAS_TEXTO)}, "icons/svg/holy-shield.svg", folder=fh, sort=j)
for j, (n, e, c, s, ap) in enumerate(TATUAJES):
  item("tatuajes", n, "tatuaje", {"efecto": e, "coste": str(c), "sesiones": s, "apariencia": ap, "origen": "basico",
    "descripcion": p("<strong>Efecto:</strong> " + e) + p(f"<strong>Coste:</strong> {c} por sesión · <strong>Sesiones:</strong> {s}") + p("<strong>Apariencia:</strong> " + ap) + p("<em>" + TATUAJES_TEXTO + "</em>")}, "icons/svg/eye.svg", sort=j)
n, c, e = TATUAJE_CC
item("tatuajes", n, "tatuaje", {"efecto": e, "coste": str(c), "sesiones": 1, "apariencia": "", "origen": "chain",
  "descripcion": p("<strong>Efecto:</strong> " + e) + p(f"<strong>Coste:</strong> {c}") + ORIGEN_TXT["chain"]}, "icons/svg/eye.svg", sort=99)
for j, (s, pat, rel, pod, res) in enumerate(SANTOS):
  item("reliquias", f"{rel} de {s}", "reliquia", {"santo": s, "patronazgo": pat, "poder": pod, "resonancia": res,
    "descripcion": p(f"<strong>Santo:</strong> {s} · <strong>Patronazgo:</strong> {pat}") + p(f"<strong>Reliquia:</strong> {rel} · <strong>Poder:</strong> {pod} · <strong>Resonancia:</strong> {res}") + p("<em>" + RESONANCIA_NOTA + "</em>")},
    "icons/svg/holy-shield.svg", sort=j)

# ------------------------------------------------------------ aflicciones y poderes
fa = {k: carpeta("aflicciones", v, "Item", None, i) for i, (k, v) in enumerate([("estado", "Estados"), ("plaga", "Plagas"), ("fatiga", "Fatiga"), ("desesperacion", "Efectos de desesperación")])}
for j, (n, t, h, desv) in enumerate(AFLICCIONES):
  item("aflicciones", n, "afliccion", {"tipo": t, "gravedad": "", "efecto": re.sub("<[^>]+>", " ", h).strip()[:200], "duracion": "", "activa": True, "desventajas": desv,
    "criticosAPifias": False, "desesperacionConD": False, "descripcion": h}, "icons/svg/biohazard.svg" if t == "plaga" else "icons/svg/daze.svg", folder=fa[t], sort=j)
for n, texto, claves in FATIGA:
  item("aflicciones", f"Fatiga: nivel {n}" + (" (exhausto)" if n == 7 else ""), "afliccion", {"tipo": "estado", "gravedad": "", "efecto": texto, "duracion": "", "activa": True,
    "desventajas": claves, "criticosAPifias": False, "desesperacionConD": False,
    "descripcion": p(texto) + p("<em>La fatiga es acumulativa. En la ficha del personaje se lleva con el selector de fatiga, que ya aplica la (D); estos objetos sirven para criaturas o empleados.</em>")}, "icons/svg/sleep.svg", folder=fa["fatiga"], sort=n)
DESV_DESP = {10: dict(criticosAPifias=True), 12: dict(desventajas=["resolucion"]), 13: dict(desventajas=["fe"]), 16: dict(desesperacionConD=True)}
for fila in TB["desesperacion"]["filas"]:
  nn, nombre, texto = fila
  base = {"tipo": "desesperacion", "gravedad": "", "efecto": texto, "duracion": "", "activa": True, "desventajas": [], "criticosAPifias": False, "desesperacionConD": False,
          "descripcion": p(f"<strong>{nn}. {nombre}:</strong> {texto}") + (p("<em>" + TB["desesperacion"]["nota"] + "</em>") if "*" in texto else "")}
  base.update(DESV_DESP.get(nn, {}))
  item("aflicciones", nombre, "afliccion", base, "icons/svg/terror.svg", folder=fa["desesperacion"], sort=nn)
for j, (n, t) in enumerate(PODERES):
  item("poderes", n, "poder", {**mec(MEC_PODERES.get(n), ""), "dano": MEC_PODERES.get(n, {}).get("dano", ""), "descripcion": p(t)}, "icons/svg/fire.svg" if j < 17 else "icons/svg/terror.svg", sort=j)

# ------------------------------------------------------------ bestiario
GRUPOS_ORDEN = ["Animales y bestias", "Gente", "Demonios", "Demonios menores", "Demonios suplantadores", "Soldados infernales", "Bestias infernales",
  "Jinetes del vicio", "Espíritus y fantasmas", "Ángeles", "Juramentados del Vicio", "Demonios menores (Chain Censer)", "Demonios mayores (Chain Censer)"]
IMG_GRUPO = {"Animales y bestias": "icons/svg/pawprint.svg", "Gente": "icons/svg/mystery-man.svg", "Demonios": "icons/svg/terror.svg", "Demonios menores": "icons/svg/terror.svg",
  "Demonios suplantadores": "icons/svg/acid.svg", "Soldados infernales": "icons/svg/combat.svg", "Bestias infernales": "icons/svg/terror.svg", "Jinetes del vicio": "icons/svg/skull.svg",
  "Espíritus y fantasmas": "icons/svg/invisible.svg", "Ángeles": "icons/svg/angel.svg", "Juramentados del Vicio": "icons/svg/skull.svg",
  "Demonios menores (Chain Censer)": "icons/svg/terror.svg", "Demonios mayores (Chain Censer)": "icons/svg/terror.svg"}
PODER_TXT = dict(PODERES)
for j, cr in enumerate(BESTIARIO):
  aid = uid("actor", cr["nombre"])
  fid = carpeta("bestiario", cr["grupo"], "Actor", "#4f5fa8" if cr["origen"] == "chain" else None, GRUPOS_ORDEN.index(cr["grupo"]))
  img = IMG_GRUPO.get(cr["grupo"], "icons/svg/mystery-man.svg")
  items = []
  for k, at in enumerate(cr["ataques"]):
    iid = uid("ataque", cr["nombre"], at["nombre"], str(k))
    items.append({"_id": iid, "_key": f"!actors.items!{aid}.{iid}", "name": at["nombre"], "type": "ataque", "img": "icons/svg/sword.svg",
      "system": {**mec({**at.get("m", {}), "herida": at["herida"], "ignoraPA": at.get("ignoraPA", 0), "paExtra": at.get("paExtra", 0)}, at.get("m", {}).get("tirada", "combate")),
        "dano": at["dano"], "especial": at["especial"], "descripcion": p(at["especial"])},
      "effects": [], "folder": None, "sort": k, "ownership": {"default": 0}, "flags": {}, "_stats": stats()})
  for k, esp in enumerate(cr["especiales"]):
    titulo, texto = esp[0], esp[1]
    m = esp[2] if len(esp) > 2 else {}
    iid = uid("poder", cr["nombre"], titulo, str(k))
    items.append({"_id": iid, "_key": f"!actors.items!{aid}.{iid}", "name": titulo, "type": "poder", "img": "icons/svg/fire.svg",
      "system": {**mec(m, m.get("tirada", "")), "dano": m.get("dano", ""), "descripcion": p(texto) if texto else ""}, "effects": [], "folder": None, "sort": 100 + k, "ownership": {"default": 0}, "flags": {}, "_stats": stats()})
  for k, pn in enumerate(cr["extra"].get("poderes", [])):
    iid = uid("poderdem", cr["nombre"], pn)
    mp = dict(MEC_PODERES.get(pn, {}))
    # Bruja y Nigromante (p. 63): lanzan sus poderes «cada ronda con una tirada de Instinto exitosa»
    if cr["grupo"] == "Gente" and mp: mp["tirada"] = "instinto"
    items.append({"_id": iid, "_key": f"!actors.items!{aid}.{iid}", "name": pn, "type": "poder", "img": "icons/svg/fire.svg",
      "system": {**mec(mp, mp.get("tirada", "")), "dano": mp.get("dano", ""), "descripcion": p(PODER_TXT.get(pn, ""))}, "effects": [], "folder": None, "sort": 200 + k, "ownership": {"default": 0}, "flags": {}, "_stats": stats()})
  H, S = cr["heridas"], cr["salud"]
  stat = f"C: {cr['combate'] if cr['combate'] is not None else 'Especial'} · PA: {cr['pa'] if cr['pa'] is not None else '—'} · I: {cr['instinto'] if cr['instinto'] is not None else '—'} · H: {H if H is not None else '—'}" + (f"({S})" if S else "") + (f" · EE: {cr['ee']}" if cr["ee"] else "")
  desc = f"<p class=\"pdr-stat\"><strong>{stat}</strong></p>" + cr["desc"]
  if cr["ataques"]: desc += "<p><strong>Ataques:</strong> " + "; ".join(f"{a['nombre']} {a['dano'].replace('@arma', 'como su arma')}" + (f" ({a['especial']})" if a["especial"] else "") for a in cr["ataques"]) + "</p>"
  for esp in cr["especiales"]:
    t, x = esp[0], esp[1]
    desc += f"<p><strong>{t}:</strong> {x}</p>" if x else f"<p><strong>{t}</strong></p>"
  desc += ORIGEN_TXT[cr["origen"]] + (f"<p><em>Página {cr['pagina']}.</em></p>" if cr["pagina"] else "")
  disp = 1 if cr["grupo"] == "Ángeles" else (0 if cr["grupo"] == "Animales y bestias" else -1)
  d = {"_id": aid, "_key": f"!actors!{aid}", "name": cr["nombre"], "type": "criatura", "img": img, "folder": fid, "sort": j,
    "system": {"grupo": cr["grupo"], "combate": cr["combate"], "instinto": cr["instinto"], "pa": {"value": cr["pa"] or 0, "max": cr["pa"] or 0},
      "heridas": {"value": 0, "max": H or 0}, "salud": {"value": S or 0, "max": S or 0}, "ee": {"value": 0, "max": cr["ee"] or 0},
      "nivelDemonio": 0, "feEspectadores": cr["extra"].get("feEspectadores", 0), "heridasExtra": cr["extra"].get("heridasExtra", ""), "pagina": cr["pagina"], "origen": cr["origen"], "descripcion": desc},
    "items": items, "effects": [], "ownership": {"default": 0}, "flags": {}, "_stats": stats(),
    "prototypeToken": {"name": cr["nombre"], "displayName": 20, "actorLink": False, "disposition": disp, "displayBars": 20,
      "bar1": {"attribute": "salud"}, "bar2": {"attribute": "heridas"}, "texture": {"src": img}, "width": 1, "height": 1, "sight": {"enabled": False}}}
  doc("bestiario", d)

# ------------------------------------------------------------ tablas tirables
def tabla_tirable(nombre, carpeta_n, formula, filas, desc="", orden=0):
  tid = uid("tabla", nombre)
  fid = carpeta("tablas", carpeta_n, "RollTable", None, orden)
  results = []
  for k, (lo, hi, txt) in enumerate(filas):
    rid = uid("res", nombre, str(k))
    results.append({"_id": rid, "_key": f"!tables.results!{tid}.{rid}", "type": "text", "name": "", "description": txt, "img": "icons/svg/d20-black.svg",
      "range": [lo, hi], "weight": 1, "drawn": False, "flags": {}, "_stats": stats()})
  doc("tablas", {"_id": tid, "_key": f"!tables!{tid}", "name": nombre, "img": "icons/svg/d20-grey.svg", "description": desc, "formula": formula,
    "replacement": True, "displayRoll": True, "results": results, "folder": fid, "sort": 0, "ownership": {"default": 0}, "flags": {}, "_stats": stats()})

ORD = {"Reglas básicas": 0, "Heridas": 1, "Creación de personajes": 2, "Kits": 3, "Santuarios": 4, "Fe y demonios": 5, "Enfermedades": 6, "Viajes": 7, "Encuentros": 8, "Bocas del Infierno": 9, "Chain Censer": 10}
tabla_tirable("Tabla de desesperación", "Reglas básicas", "1d20", [(f[0], f[0], f"<strong>{f[1]}:</strong> {f[2]}") for f in TB["desesperacion"]["filas"]],
  "Solo se consulta si la tirada de desesperación falla (1d20 menor que el Pesar actual): se aplica el resultado del número que saliera. " + TB["desesperacion"]["nota"], 0)
tabla_tirable("Tabla de muerte", "Reglas básicas", "1d10", [tuple(f) for f in TB["muerte"]["filas"]], TB["muerte"]["nota"], 0)
tabla_tirable("Localización de golpe", "Reglas básicas", "1d10", [tuple(f) for f in TB["localizacion"]["filas"]], "Regla opcional (p. 29).", 0)
for col, label in [("contundente", "Contundente"), ("cortante", "Cortante"), ("perforante", "Perforante/Disparo"), ("fuego", "Fuego y explosivos"), ("masivo", "Masivo")]:
  tabla_tirable(f"Heridas: {label}", "Heridas", "1d10", [(f["n"], f["n"], f"<strong>{f['gravedad']}:</strong> {f[col]}") for f in TB["heridas"]["filas"]],
    "Recibir una Herida: 1d10 en la columna del tipo de daño. Golpe crítico: 1d5. " + TB["heridas"]["nota"], 1)
tabla_tirable("Vicios y reacción", "Creación de personajes", "1d10", [(f[0], f[0], f"<strong>{f[1]}:</strong> {f[2]}") for f in TB["vicios"]["filas"]], TB["vicios"]["nota"], 2)
tabla_tirable("Oficio previo", "Creación de personajes", "1d100", [(f[0] if f[0] else 100, f[0] if f[0] else 100, f"<strong>{f[1]}</strong> · Habilidad: {f[2]} · +5 a {f[3]} · +5 a {f[4]}") for f in TB["oficios"]["filas"]],
  "El resultado 100 del d100 de Foundry equivale al 00 del libro.", 2)
tabla_tirable("Trasfondo e historias", "Creación de personajes", "1d20", [(k + 1, k + 1, f"<strong>{f[1]}</strong> Beneficio: {f[2]}. Defecto: {f[3]}.") for k, f in enumerate(TB["trasfondos"]["filas"])], "", 2)
tabla_tirable("Santo patrón", "Creación de personajes", "1d20", [(k + 1, k + 1, f"<strong>{s[0]}</strong> · Patronazgo: {s[1]} · Reliquia: {s[2]} · Poder: {s[3]} · Resonancia: {s[4]}") for k, s in enumerate(SANTOS)], RESONANCIA_NOTA, 2)
for c in CLASES:
  n = len(c["porQue"])
  tabla_tirable(f"{c['nombre']}: {c['tituloPorQue']}", "Creación de personajes", f"1d{n}", [(k + 1, k + 1, t) for k, t in enumerate(c["porQue"])], "", 2)
for k, filas in KITS.items():
  tabla_tirable(f"Kit: {k}", "Kits", "1d5", [(i + 1, i + 1, t) for i, t in enumerate(filas)], "", 3)
for t in TABLAS:
  tabla_tirable(t["nombre"], t["carpeta"], t["formula"], t["filas"], t["desc"], ORD.get(t["carpeta"], 11))

# ------------------------------------------------------------ diarios
def diario(pack, nombre, paginas, folder=None, sort=0):
  jid = uid("journal", pack, nombre)
  pages = []
  for k, (titulo, html) in enumerate(paginas):
    pid = uid("page", pack, nombre, titulo)
    pages.append({"_id": pid, "_key": f"!journal.pages!{jid}.{pid}", "name": titulo, "type": "text", "title": {"show": True, "level": 1},
      "text": {"format": 1, "content": f'<div class="pdr-diario">{html}</div>'}, "sort": (k + 1) * 1000, "ownership": {"default": -1}, "flags": {}, "_stats": stats()})
  doc(pack, {"_id": jid, "_key": f"!journal!{jid}", "name": nombre, "pages": pages, "folder": folder, "sort": sort, "ownership": {"default": 0}, "flags": {}, "_stats": stats()})

diario("reglas", "Peregrinos de la Ruina: reglas", PAGINAS_REGLAS)
diario("reglas", "Guía del sistema en Foundry", [("Cómo usar este sistema", open(os.path.join(os.path.dirname(__file__), "guia.html")).read())], sort=1)

# Chain Censer
from d_clases import JUGLAR_INTRO, JUGLAR_NOTA, JUGLARES, JUGLAR_PORQUE
cc = []
ini = [c for c in CLASES if c["nombre"] == "Iniciado de los Secretos"][0]
cc.append(("Iniciado de los Secretos", p(ini["intro"]) + "<ul>" + "".join(f"<li>{b}</li>" for b in ini["textoBonos"]) + "</ul>" +
  p(f"<strong>Habilidades iniciales:</strong> {ini['iniciales']}") + p(f"<strong>Habilidades extra:</strong> {ini['extra']}") + p(f"<strong>Monedas iniciales:</strong> {ini['monedasTexto']}") +
  p("<em>" + ini["nota"] + "</em>") + tabla(["1d5", ini["tituloPorQue"]], [[i + 1, t] for i, t in enumerate(ini["porQue"])]) + ini["extraHTML"]))
jhtml = p(JUGLAR_INTRO) + p(JUGLAR_NOTA) + tabla(["1d10", "¿Por qué cambiaste de oficio?"], [[i + 1, t] for i, t in enumerate(JUGLAR_PORQUE)])
for j in JUGLARES:
  jhtml += f"<h2>{j['nombre']}</h2>" + p(j["intro"]) + "<ul>" + "".join(f"<li>{b}</li>" for b in j["textoBonos"]) + "</ul>" + p(f"<strong>Habilidades iniciales:</strong> {j['iniciales']}") + p(f"<strong>Habilidades extra:</strong> {j['extra']}") + p(f"<strong>Monedas iniciales:</strong> {j['monedasTexto']}") + (p("<em>" + j["nota"] + "</em>") if j.get("nota") else "")
cc.append(("Juglares", jhtml))
kcc = ""
for k in ["Iniciado de los Secretos", "Entrenador de animales", "Actor, Prestidigitador y Titiritero", "Músico", "Malabarista, Acróbata y Bufón"]:
  kcc += f"<h3>Kits: {k}</h3>" + tabla(["1d5", "Kit"], [[i + 1, f] for i, f in enumerate(KITS[k])])
cc.append(("Kits", kcc))
cc.append(("Música e instrumentos musicales", open(os.path.join(os.path.dirname(__file__), "cc_musica.html")).read() +
  "<h3>Instrumentos</h3>" + tabla(["Instrumento", "Coste", "Característica"], INSTRUMENTOS)))
cc.append(("Objetos, instrumentos, animales y equipo", "<h3>Objetos que usan los iniciados</h3>" + tabla(["Objeto", "Coste", "Descripción"], [[n, c, e] for n, c, e, _ in OBJ_INICIADO] + [[TATUAJE_CC[0], TATUAJE_CC[1], TATUAJE_CC[2]]]) +
  "<p><em>*Puede causar miedo o una reacción negativa entre la población supersticiosa.</em></p>" +
  "<h3>Objetos de juglar</h3>" + tabla(["Objeto", "Coste"], [["Pelotas de cuero y corcho (3)", 5], ["Pelotas de piedra pulida (3), 1d5 de daño", 15]] + [list(x) for x in OBJ_JUGLAR[1:]] + [["Daga (malabares)", 12]]) +
  "<h3>Animales</h3>" + tabla(["Animal", "Coste"], ANIMALES_CC)))
cc.append(("Juramentados del Vicio y sus bandas", open(os.path.join(os.path.dirname(__file__), "cc_bandas.html")).read()))
cc.append(("Extractos del bestiario de la Ruina", p("Chain Censer #1 reproduce en sus pp. 42-43 extractos del bestiario del básico (osos, jabalíes, perros salvajes, lobos, gente, soldados infernales y muertos vivientes) para las bandas de los juramentados. Esas criaturas ya están en el compendio «Bestiario» con su texto del básico en castellano.") +
  "<h3>Mejoras de animal poseído (versión de Chain Censer, 1d5)</h3>" + tabla(["1d5", "Mejora", "Efecto"], [
    [1, "Blindado", "Excrecencias óseas adicionales: +1d5 PA."], [2, "Agrandado", "Mayor de lo normal: +1d5 Heridas."], [3, "Musculoso", "Hinchado por exceso de musculatura: +1d10×3 a Combate."],
    [4, "Espinas", "Cubierto de espinas y pinchos: +2d5 de daño a los atacantes que golpeen con éxito al animal poseído."],
    [5, "Dientes", "Cola huesuda como un látigo: ataque extra de 1d10. Quienes reciban el golpe deben hacer una tirada de Agilidad o caen derribados durante 1 asalto."]]) +
  p("<em>Nota de traducción: en el original, la fila 5 se llama «Teeth» (dientes) pero describe la cola huesuda; se respeta tal cual.</em>")))
diario("chain-censer", "Chain Censer #1", cc)

# ------------------------------------------------------------ macros
def macro(nombre, cmd, img, sort):
  mid = uid("macro", nombre)
  doc("macros", {"_id": mid, "_key": f"!macros!{mid}", "name": nombre, "type": "script", "command": cmd, "img": img, "scope": "global", "folder": None, "sort": sort, "ownership": {"default": 2}, "flags": {}, "_stats": stats()})
macro("Tirada de desesperación", "game.peregrinos.desesperacion();", "icons/svg/terror.svg", 0)
macro("Tirada de muerte (secreta)", "game.peregrinos.tiradaMuerte();", "icons/svg/skull.svg", 1)
macro("Actividades de descanso", "game.peregrinos.descanso();", "icons/svg/sleep.svg", 2)
macro("Asistente de creación", "game.peregrinos.crear();", "icons/svg/mystery-man.svg", 3)
for k, (col, lab) in enumerate([("contundente", "contundente"), ("cortante", "cortante"), ("perforante", "perforante"), ("fuego", "fuego"), ("masivo", "masivo")]):
  macro(f"Tabla de Heridas ({lab})", f'game.peregrinos.tablaHeridas("{col}", "1d10");', "icons/svg/blood.svg", 10 + k)
for k, (cl, lab) in enumerate([("fuerza", "Fuerza"), ("agilidad", "Agilidad"), ("intelecto", "Intelecto"), ("combate", "Combate"), ("presencia", "Presencia"), ("cuerpo", "Cuerpo"), ("miedo", "Miedo"), ("cordura", "Cordura"), ("resolucion", "Resolución"), ("fe", "Fe")]):
  macro(f"Tirar {lab}", f'game.peregrinos.tirar("{cl}");', "icons/svg/d20-black.svg", 20 + k)

# ------------------------------------------------------------ automatización (d_auto.py)
import d_auto
VACIO_AUTO = dict(mods=[], acciones=[], usos=dict(value=0, max=0), diario=False, usadoHoy=False, vinculo="", eleccion="", requiere=dict(clave="", habilidad="", umbral=0, etiqueta=""))
GRUPOS_DEMONIO = ("Demonios", "Demonios menores", "Demonios suplantadores", "Soldados infernales", "Bestias infernales", "Jinetes del vicio", "Demonios mayores (Chain Censer)", "Demonios menores (Chain Censer)")
nombres_bestiario = {d["name"] for d in PACKS["bestiario"] if d.get("type") == "criatura"}
cuenta = {}
for pack, docs in PACKS.items():
  for d in docs:
    t = d.get("type")
    if t == "criatura": d["system"]["demonio"] = d["system"].get("grupo") in GRUPOS_DEMONIO
    auto = None
    if t == "plegaria": auto = d_auto.PLEGARIAS.get(d["name"])
    elif t == "tatuaje": auto = d_auto.TATUAJES.get(d["name"])
    elif t == "reliquia": auto = d_auto.auto_reliquia(d["system"].get("poder", ""))
    elif t == "afliccion": auto = d_auto.AFLICCIONES.get(d["name"])
    elif t == "equipo":
      auto = d_auto.EQUIPO.get(d["name"])
      if not auto and d["system"].get("categoria") == "animal" and d["name"] in nombres_bestiario:
        auto = dict(acciones=[d_auto.acc("criatura", nombre=d["name"], etiqueta=f"Crear la ficha de {d['name']}")])
    if t in ("plegaria", "tatuaje", "reliquia", "afliccion", "equipo", "arma", "armadura"):
      base = json.loads(json.dumps(VACIO_AUTO))
      base["activo"] = t in ("tatuaje", "reliquia", "plegaria", "afliccion")
      if auto: base.update(json.loads(json.dumps(auto))); cuenta[t] = cuenta.get(t, 0) + 1
      for k, v in base.items():
        if k not in d["system"] or auto: d["system"][k] = v
print("automatizados:", cuenta)

# ------------------------------------------------------------ escribir fuentes
if os.path.exists(SRC): shutil.rmtree(SRC)
for pack, docs in PACKS.items():
  os.makedirs(os.path.join(SRC, pack), exist_ok=True)
  for d in docs:
    tipo = d["_key"].split("!")[1]
    with open(os.path.join(SRC, pack, f"{tipo}_{d['_id']}.json"), "w") as f: json.dump(d, f, ensure_ascii=False, indent=1)
print({k: len(v) for k, v in PACKS.items()})

# ------------------------------------------------------------ tablas.mjs (datos del cliente)
VIC_KEY = {"Soberbia": "soberbia", "Envidia": "envidia", "Blasfemia": "blasfemia"}
VICIOS = {VIC_KEY[f[1]]: f[2] for f in TB["vicios"]["filas"] if f[1] in VIC_KEY}
MODS_TRAS = {
  1: dict(mods={"presencia": -5}, habilidad="Supervivencia"), 2: dict(mods={"resolucion": 5, "cordura": 5}, pesarMin=1), 3: dict(mods={"agilidad": 5, "resolucion": 5}),
  4: dict(mods={"intelecto": 5, "fe": 5}), 5: dict(mods={"fuerza": 5, "agilidad": 5}), 6: dict(mods={"presencia": 10}), 7: dict(mods={"combate": 10}),
  8: dict(mods={"miedo": -5}, manual="Sube a mano una de tus habilidades de artesanía a nivel oficial."), 9: dict(mods={"combate": 5, "miedo": 5}), 10: dict(mods={"intelecto": 10, "cuerpo": -5}),
  11: dict(mods={"fuerza": 5, "miedo": 5, "cuerpo": -5}), 12: dict(mods={"presencia": 5, "agilidad": 5, "cordura": -5}), 13: dict(mods={}, manual="Sabes información de sectas esotéricas."),
  14: dict(mods={}, monedas=100), 15: dict(mods={"miedo": 5, "resolucion": 5}, pesarMin=1), 16: dict(mods={"combate": 5, "cuerpo": 5, "presencia": -5}),
  17: dict(mods={"cuerpo": -5}, manual="Inmune a las plagas."), 18: dict(mods={"resolucion": 5, "fe": 5, "fuerza": -5}), 19: dict(mods={"combate": 5, "miedo": 5}, pesarMin=1),
  20: dict(mods={"intelecto": 5, "fe": 5, "cordura": -5}),
}
TRASFONDOS = []
for k, f in enumerate(TB["trasfondos"]["filas"]):
  t = {"n": k + 1, "texto": f[1], "beneficio": f[2], "defecto": f[3]}
  t.update(MODS_TRAS[k + 1])
  TRASFONDOS.append(t)

# Resolución de kits
ARMAS_N = {a["nombre"].lower(): a["nombre"] for a in ARMAS + ARMAS_CC}
INC_UNTO = {**{n.lower(): (n, e) for n, c, e in INCIENSOS}, **{n.lower(): (n, e) for n, c, e in UNTOS}}
def nombre_kit(t, base, cant):
  n = base if cant is not None else t
  return n[0].upper() + n[1:]
def resolver(entrada):
  t = entrada.strip()
  low = t.lower()
  m = re.match(r"^(.*?)\s*\((.*)\)\s*$", t)
  base, par = (m.group(1).strip(), m.group(2)) if m else (t, "")
  bl = base.lower()
  cant = int(par) if par.isdigit() else None
  r = {"texto": t}
  pa = re.search(r"PA\s*(\d+)", par)
  if bl.startswith("espada") and "atrezo" not in bl: return {**r, "pack": "armas", "opciones": ["Espada (cortante)", "Espada (perforante)"]}
  if pa:
    n = int(pa.group(1))
    q = re.match(r"(\d+),", par)
    for clave, nom, pa_libro in [("armadura de cuero", "Cuero", 3), ("cuero", "Cuero", 3), ("cota de malla", "Malla", 5), ("escudo", "Escudo", 1), ("armadura acolchada", "Armadura acolchada", 2), ("sobreveste", "Sobreveste", 1)]:
      if bl == clave and n == pa_libro: return {**r, "pack": "armaduras", "nombre": nom}
    nom = base[0].upper() + base[1:] + (f" ({q.group(1)})" if q else "")
    return {**r, "crear": {"name": nom, "type": "armadura", "system": {"pa": {"value": n, "max": n}, "equipada": True, "descripcion": "<p>Del kit inicial.</p>"}}}
  if bl == "cota de malla": return {**r, "pack": "armaduras", "nombre": "Malla"}
  if bl.startswith("dardos"): return {**r, "pack": "armas", "nombre": "Dardo (5)", "cantidad": int(re.match(r"(\d+)", par).group(1)) if re.match(r"(\d+)", par) else None}
  if bl.startswith("dagas") and "malabares" in par: return {**r, "pack": "armas", "nombre": "Daga de malabares", "cantidad": 4}
  if bl.startswith("pelotas") and "piedra" in par: return {**r, "pack": "armas", "nombre": "Pelotas de piedra pulida (3)"}
  if bl.startswith("mazas"): return {**r, "pack": "armas", "nombre": "Mazas de malabares (3)"}
  if bl in ARMAS_N: return {**r, "pack": "armas", "nombre": ARMAS_N[bl]}
  dm = re.search(r"(\d+d\d+)", par)
  if dm: return {**r, "crear": {"name": base[0].upper() + base[1:], "type": "arma", "system": {"modos": [{"nombre": "Golpe", "dano": dm.group(1), "herida": "", "ignoraPA": 0, "paExtra": 0, "distancia": False}], "equipada": True, "descripcion": "<p>Del kit inicial. El libro no indica el tipo de herida.</p>"}}}
  # inciensos y untos
  if bl.startswith("vendas"): return {**r, "pack": "equipo", "nombre": "Vendas", "cantidad": cant}
  for k2, (nom, efecto) in INC_UNTO.items():
    clave = k2.replace("incienso ", "").replace("de ", "").split(" (")[0]
    if clave and clave in bl:
      return {**r, "pack": "equipo", "nombre": nom, "cantidad": cant}
  return {**r, "crear": {"name": nombre_kit(t, base, cant), "type": "equipo", "system": {"categoria": "kit", "cantidad": cant or 1, "descripcion": "<p>Del kit inicial.</p>"}}}

KITS_RES = {k: [[resolver(x) for x in fila.split(", ")] for fila in filas] for k, filas in KITS.items()}
# Los textos con comas internas (p. ej. «Pelotas (6, cuero y corcho)») se reconstruyen
def partir(fila):
  partes, prof, actual = [], 0, ""
  for ch in fila:
    if ch == "(": prof += 1
    if ch == ")": prof -= 1
    if ch == "," and prof == 0:
      partes.append(actual.strip()); actual = ""
    else: actual += ch
  if actual.strip(): partes.append(actual.strip())
  return partes
KITS_RES = {k: [[resolver(x) for x in partir(fila)] for fila in filas] for k, filas in KITS.items()}

with open(os.path.join(SIS, "module", "data", "tablas.mjs"), "w") as f:
  f.write("/** Datos de tablas generados desde los manuales (no editar a mano: ver build/build.py). */\n")
  f.write("export const DESESPERACION = " + json.dumps(TB["desesperacion"]["filas"], ensure_ascii=False) + ";\n")
  f.write("export const HERIDAS = " + json.dumps(TB["heridas"]["filas"], ensure_ascii=False) + ";\n")
  f.write("export const VICIOS = " + json.dumps(VICIOS, ensure_ascii=False) + ";\n")
  f.write("export const VICIOS_TABLA = " + json.dumps(TB["vicios"]["filas"], ensure_ascii=False) + ";\n")
  f.write("export const OFICIOS = " + json.dumps(TB["oficios"]["filas"], ensure_ascii=False) + ";\n")
  f.write("export const TRASFONDOS = " + json.dumps(TRASFONDOS, ensure_ascii=False) + ";\n")
  f.write("export const SANTOS = " + json.dumps(SANTOS, ensure_ascii=False) + ";\n")
  f.write("export const KITS = " + json.dumps(KITS_RES, ensure_ascii=False, indent=0) + ";\n")
  f.write("export const KIT_DE_CLASE = " + json.dumps(KIT_DE_CLASE, ensure_ascii=False) + ";\n")
json.dump(KITS_RES, open("/tmp/kits_res.json", "w"), ensure_ascii=False, indent=1)
print("tablas.mjs escrito")
