# -*- coding: utf-8 -*-
# Ayudantes para describir la mecánica de ataques y poderes (ver module/data/modelos.mjs).
def S(clave, dano="siempre", texto="", perdida="", perdidaClave="", pesar="", herida="", heridaColumna=""):
  """Salvación de la víctima. dano: siempre | mitad (la mitad si la supera) | fallo (solo si falla)."""
  return dict(clave=clave, dano=dano, perdidaClave=perdidaClave, perdida=perdida, pesar=pesar, herida=herida, heridaColumna=heridaColumna, texto=texto)

def M(**k):
  return k
