# -*- coding: utf-8 -*-
"""Modelo del macrociclo de entrenamiento: 5 días, 39 semanas, 6 bloques.
   Fuente única de verdad para la página interactiva y para la verificación."""
import json, math, re, sys, datetime as dt
from pathlib import Path

# Métricas personales: viven en datos/perfil.json (no se sube, ver .gitignore).
# Si no existe se usa datos/perfil_ejemplo.json y se avisa por stderr.
_DATOS = Path(__file__).resolve().parent.parent / "datos"

def _cargar_perfil():
    ruta = _DATOS / "perfil.json"
    if not ruta.is_file():
        ruta = _DATOS / "perfil_ejemplo.json"
        sys.stderr.write("AVISO: Usando datos/perfil_ejemplo.json: "
                         "copia a datos/perfil.json con tus datos\n")
    try:
        with open(str(ruta), encoding="utf-8") as f:
            p = json.load(f)
    except (OSError, ValueError) as e:
        raise SystemExit("Error en %s: no se puede leer (%s)" % (ruta.name, e))
    if not isinstance(p, dict):
        raise SystemExit("Error en %s: debe ser un objeto JSON con peso, altura, test_5k y objetivo_5k" % ruta.name)
    for k in ("peso", "altura"):
        v = p.get(k)
        if isinstance(v, bool) or not isinstance(v, (int, float)) or v <= 0:
            raise SystemExit("Error en %s: '%s' debe ser un número mayor que 0, y es %r" % (ruta.name, k, v))
    for k in ("test_5k", "objetivo_5k"):
        v = p.get(k)
        if not isinstance(v, str) or not re.match(r"^\d{1,3}:[0-5]\d$", v):
            raise SystemExit("Error en %s: '%s' debe tener formato mm:ss (por ejemplo 27:30), y es %r"
                             % (ruta.name, k, v))
        if sum(int(x) for x in v.split(":")) == 0:
            raise SystemExit("Error en %s: '%s' no puede ser 0:00" % (ruta.name, k))
    return p

_PERFIL = _cargar_perfil()
PESO = _PERFIL["peso"]               # kg, media real de partida
ALTURA = _PERFIL["altura"]           # cm
TEST_5K = _PERFIL["test_5k"]         # último test de 5 km (mm:ss); fija las zonas de carrera
OBJETIVO_5K = _PERFIL["objetivo_5k"] # 5 km objetivo en junio

def seg(mmss):
    m, s = mmss.split(":")
    return int(m)*60 + int(s)

# ---------------------------------------------------------------- el plan
# El plan por defecto (bloques, ejercicios, días, tabata, variantes y textos)
# vive en datos/plan_entreno.json desde la v3.9.4: este archivo solo lo lee y
# hace las cuentas. Para cambiar el plan se edita el JSON (README, sección 3).
# JSON no tiene tuplas: aquí se devuelven las que el resto del código espera.
def _cargar_plan():
    ruta = _DATOS / "plan_entreno.json"
    try:
        with open(str(ruta), encoding="utf-8") as f:
            p = json.load(f)
    except (OSError, ValueError) as e:
        raise SystemExit("Error en %s: no se puede leer (%s)" % (ruta.name, e))
    t = tuple
    for f in p["fases"].values():
        f["esquema"] = {k: t(v) for k, v in f["esquema"].items()}
        f["largo"] = t(f["largo"])
    p["generico"] = {k: t(v) for k, v in p["generico"].items()}
    p["estructura"] = {e: {g: t(v) for g, v in d.items()} for e, d in p["estructura"].items()}
    for tb in p["tabata"].values():
        tb["a"], tb["b"] = t(tb["a"]), t(tb["b"])
        tb["sube"] = [t(s) for s in tb["sube"]]
    for d in p["dias"]:
        d["ej"] = [t(x) for x in d["ej"]]
    for v in p["variantes"]:
        v["detalle"] = [t(x) for x in v["detalle"]]
    p["marcas"] = {k: t(v) for k, v in p["marcas"].items()}
    p["seguimiento"] = [t(x) for x in p["seguimiento"]]
    p["reglas"] = [t(x) for x in p["reglas"]]
    return p

_PLAN = _cargar_plan()
FASES = _PLAN["fases"]            # bloques F0 a F5: semanas, esquema de series, carrera y dieta
EJ = _PLAN["ejercicios"]          # m: músculos con estímulo directo (cuenta para el volumen)
GRUPO = _PLAN["grupo"]            # V volumen, F fuerza, D definición, P pico
GENERICO = _PLAN["generico"]
ESTRUCTURA = _PLAN["estructura"]  # cómo se organizan las series de cada ejercicio
TABATA = _PLAN["tabata"]          # abdominales 20-20
TABATA_REGLA = _PLAN["tabata_regla"]
DIAS = _PLAN["dias"]              # la semana: qué sesión va cada día
VARIANTES = _PLAN["variantes"]    # semanas especiales (exámenes, viaje...)
CASA = _PLAN.get("casa", [])      # sesiones sin gimnasio para el plan según métricas (v3.9.8)
MARCAS = _PLAN["marcas"]          # marcas previas para estimar las cargas de arranque
SEGUIMIENTO = _PLAN["seguimiento"]
REGLAS = _PLAN["reglas"]


def estructura(ej, fase):
    g = GRUPO[fase]
    return ESTRUCTURA.get(ej, GENERICO if False else {}).get(g) or GENERICO[g]

# ---------------------------------------------------------------- calendario
# El plan se mide en SEMANAS, no en fechas. Un bloque va de la semana s0 a la s1
# contando desde que empiezas. Qué día del calendario es cada semana lo resuelve
# la app con la fecha de inicio que tú le das, así que el ciclo vale para
# cualquier arranque y se puede repetir las veces que haga falta.
def calendario():
    out=[]; sem=1
    for cod,f in FASES.items():
        out.append(dict(cod=cod, n=f["n"], sem=f["sem"], s0=sem, s1=sem+f["sem"]-1,
                        dieta=f["dieta"]))
        sem+=f["sem"]
    return out

SEMANAS = sum(f["sem"] for f in FASES.values())   # lo que dura un ciclo entero

MES={1:"ene",2:"feb",3:"mar",4:"abr",5:"may",6:"jun",7:"jul",8:"ago",9:"sep",10:"oct",11:"nov",12:"dic"}
def fecha(d): return f"{d.day} {MES[d.month]} {d.year}"

# ---------------------------------------------------------------- fuerza
def e1rm(kg, reps):
    """Media de Epley y Brzycki."""
    ep = kg*(1+reps/30)
    br = kg/(1.0278-0.0278*reps)
    return (ep+br)/2

DESENTR = 0.88          # ~12 % perdido en 8 semanas parado (rango 10-15 %)

def arranque():
    """Cargas de la semana 1 del bloque F0: 60 % del 1RM actual estimado."""
    out={}
    for ej,(kg,r) in MARCAS.items():
        antes=e1rm(kg,r); ahora=antes*DESENTR
        out[ej]=dict(antes=round(antes), ahora=round(ahora),
                     s1=round(ahora*0.60/2.5)*2.5, s4=round(ahora*0.70/2.5)*2.5)
    return out

# ---------------------------------------------------------------- carrera
def vdot(dist_m, seg):
    v = dist_m/(seg/60)                      # m/min
    vo2 = -4.60 + 0.182258*v + 0.000104*v*v
    t = seg/60
    pct = 0.8 + 0.1894393*math.exp(-0.012778*t) + 0.2989558*math.exp(-0.1932605*t)
    return vo2/pct

def ritmo(seg_km):
    return f"{int(seg_km)//60}:{int(seg_km)%60:02d}"

def zonas(seg5k):
    """Ritmos por zona a partir del 5k actual, en segundos por km."""
    base = seg5k/5
    return [
      ("Z2: Fácil",   ritmo(base+85), ritmo(base+115),
       "Hablas frases completas. Aquí va el 80 % de tus kilómetros."),
      ("Z3: Medio",   ritmo(base+45), ritmo(base+70),
       "Frases cortas. Es la zona que más se usa por error y la que menos aporta."),
      ("Z4: Umbral",  ritmo(base+15), ritmo(base+30),
       "Palabras sueltas. Ritmo de 10 km. Es donde se gana la media maratón."),
      ("Z5: VO2máx",  ritmo(base-25), ritmo(base-5),
       "No hablas. Series de 3 a 5 minutos. Es donde sube el techo."),
    ]
