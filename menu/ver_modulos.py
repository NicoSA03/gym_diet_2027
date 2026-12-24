# -*- coding: utf-8 -*-
"""Verificación de menu/modulos.js (v3.9.4): mover sesiones de día, solo entreno o
   solo dieta, y tipo de día de dieta. Se ejecuta desde la raíz:
       python3 menu/ver_modulos.py
   Necesita Node; sin Node avisa y no comprueba nada."""
import json, os, shutil, subprocess, sys
sys.path.insert(0, 'menu')
from entreno import DIAS, EJ

PLAN = [dict(cod=d["cod"], dia=d["dia"], n=d["n"], tipo=d["tipo"], ej=[list(x) for x in d["ej"]]) for d in DIAS]
SES = {d["cod"]: d["tipo"] for d in DIAS}

JS = r"""
const M = require(process.argv[1]);
const PLAN = JSON.parse(process.argv[2]), SES = JSON.parse(process.argv[3]), EJ = JSON.parse(process.argv[4]);
const f = [], ok = (c, m) => { if(!c) f.push(m); };
const cods = d => d.map(x => x.cod).join("");
const congela = o => JSON.stringify(o);

// 1. sin nada guardado todo queda igual
const v = M.vacio();
ok(cods(M.aplicar(PLAN, v, "2026-12-23")) === cods(PLAN), "sin cambios el orden debe ser el del plan");
ok(["2026-12-21","2026-12-22","2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-27"]
     .map(x => M.tipoDieta(v, x, SES, PLAN)).join("") === "ABABCDE", "sin cambios la dieta debe ser ABABCDE");
ok(M.usa(v, "entreno") && M.usa(v, "dieta"), "por defecto se usan las dos partes");
ok(congela(M.normaliza(null)) === congela(v) && congela(M.normaliza({v:2, uso:"dieta"})) === congela(v), "lo ilegible se trata como vacío");

// 2. mover lunes (fuerza) con martes (carrera) desde el miércoles 23 dic: vale desde el lunes 21
const antes = congela(v);
const m1 = M.mover(v, "2026-12-23", 0, 1, PLAN);
ok(congela(v) === antes, "mover no debe modificar lo que recibe");
ok(m1.cambios.length === 1 && m1.cambios[0].desde === "2026-12-21", "el cambio vale desde el lunes de esa semana");
const a1 = M.aplicar(PLAN, m1, "2026-12-22");
ok(a1[0].cod === PLAN[1].cod && a1[1].cod === PLAN[0].cod && a1[0].dia === "Lunes" && a1[1].dia === "Martes",
   "tras mover, el lunes hace la sesión del martes y al revés");
ok(a1[0].natural === PLAN[0].cod, "cada sesión movida dice cuál era la del día");
ok(cods(M.aplicar(PLAN, m1, "2026-12-14")) === cods(PLAN), "las semanas anteriores al cambio siguen igual");
ok(cods(M.aplicar(PLAN, m1, "2027-03-01")) === cods(a1), "las semanas siguientes llevan el cambio");
ok(cods(M.aplicar(PLAN, m1)) === cods(a1), "sin fecha vale el último cambio");
ok(M.tipoDieta(m1, "2026-12-21", SES, PLAN) === "B" && M.tipoDieta(m1, "2026-12-22", SES, PLAN) === "A",
   "la dieta del lunes y el martes sigue a la sesión");
ok(M.tipoDieta(m1, "2026-12-14", SES, PLAN) === "A", "la dieta de semanas anteriores no cambia");

// 3. el viernes no cambia de dieta aunque se mueva su sesión
const m2 = M.mover(v, "2026-12-23", 3, 4, PLAN);   // jueves (carrera) con viernes (fuerza)
ok(M.tipoDieta(m2, "2026-12-24", SES, PLAN) === "A", "el jueves con la fuerza del viernes es día A");
ok(M.tipoDieta(m2, "2026-12-25", SES, PLAN) === "F", "el viernes con carrera es carrera y turno (F)");

// 4. dos cambios la misma semana se acumulan; volver al plan borra el cambio
const m3 = M.mover(m1, "2026-12-24", 0, 1, PLAN);
ok(m3.cambios.length === 0, "deshacer el mismo movimiento la misma semana deja el plan sin cambios");
const m4 = M.mover(m1, "2027-01-05", 2, 4, PLAN);
ok(m4.cambios.length === 2 && cods(M.aplicar(PLAN, m4, "2026-12-28")) === cods(a1), "un cambio posterior no toca las semanas de en medio");
const r4 = M.restablecer(m4, "2027-01-04", PLAN);
ok(cods(M.aplicar(PLAN, r4, "2027-01-04")) === cods(PLAN) && cods(M.aplicar(PLAN, r4, "2026-12-28")) === cods(a1),
   "restablecer vuelve al plan desde esa semana sin tocar las anteriores");

// 5. lo que no encaja con el plan se ignora
const malo = {v:1, uso:"ambos", cambios:[{desde:"2026-12-21", orden:["L","L","X","J","V"]}]};
ok(cods(M.aplicar(PLAN, malo, "2026-12-23")) === cods(PLAN), "un orden con códigos repetidos se ignora");
ok(cods(M.aplicar(PLAN.slice(0, 4), m1, "2026-12-23")).length === 4, "con otro número de sesiones se usa el plan");
ok(M.mover(v, "2026-12-23", 0, 9, PLAN).cambios.length === 0 && M.mover(v, "x", 0, 1, PLAN).cambios.length === 0,
   "mover con datos erróneos no cambia nada");

// 6. solo entreno o solo dieta
const se = M.conUso(v, "entreno"), sd = M.conUso(v, "dieta");
ok(M.usa(se, "entreno") && !M.usa(se, "dieta") && M.usa(sd, "dieta") && !M.usa(sd, "entreno"), "conUso cambia las partes que se usan");
ok(M.conUso(v, "nada").uso === "ambos", "un uso desconocido no se acepta");

// 7. guardar y leer
const mem = {}, st = {getItem: k => mem[k] === undefined ? null : mem[k], setItem: (k, x) => { mem[k] = x; }};
ok(congela(M.lee(st)) === congela(v), "sin nada guardado se lee el vacío");
M.guarda(m1, st);
ok(congela(M.lee(st)) === congela(m1) && Object.keys(mem).join() === "modulos_v1", "se guarda solo en modulos_v1");
mem.modulos_v1 = "{roto"; ok(congela(M.lee(st)) === congela(v), "un JSON roto se lee como vacío");

// 8. v3.9.7: cualquier día, también el fin de semana
const m5 = M.mover(v, "2026-12-23", 0, 5, PLAN);   // Fuerza A del lunes al sábado
const a5 = M.aplicar(PLAN, m5, "2026-12-23");
ok(a5.length === PLAN.length && M.enDia(a5, 0) === null && M.enDia(a5, 5).cod === PLAN[0].cod && M.enDia(a5, 5).dia === "Sábado",
   "una sesión se puede pasar al sábado sin perder ninguna");
ok(M.tipoDieta(m5, "2026-12-21", SES, PLAN) === "E", "el lunes que se queda sin sesión come como descanso");
ok(M.tipoDieta(m5, "2026-12-26", SES, PLAN) === "H", "el sábado con fuerza es turno de 9 h y fuerza (H)");
const m7 = M.mover(v, "2026-12-23", 4, 6, PLAN);   // Fuerza C del viernes al domingo
ok(M.tipoDieta(m7, "2026-12-25", SES, PLAN) === "G" && M.tipoDieta(m7, "2026-12-27", SES, PLAN) === "A",
   "el viernes sin entreno es turno sin entreno (G) y el domingo con fuerza, A");
const m8 = M.mover(v, "2026-12-23", 3, 5, PLAN);   // tirada del jueves al sábado
ok(M.tipoDieta(m8, "2026-12-26", SES, PLAN) === "I", "el sábado con carrera es turno de 9 h y carrera (I)");
const m6 = M.mover(v, "2026-12-23", 1, 6, PLAN);   // carrera del martes al domingo
ok(M.tipoDieta(m6, "2026-12-27", SES, PLAN) === "B" && M.tipoDieta(m6, "2026-12-22", SES, PLAN) === "E",
   "la carrera pasada al domingo lleva su comida y el martes pasa a descanso");
ok(M.enDia(PLAN, 2).cod === PLAN[2].cod && M.enDia(PLAN, 6) === null, "enDia sin cambios da la sesión de siempre");
const viejo = {v:1, uso:"ambos", cambios:[{desde:"2026-12-21", orden:[PLAN[1].cod, PLAN[0].cod, PLAN[2].cod, PLAN[3].cod, PLAN[4].cod]}]};
ok(cods(M.aplicar(PLAN, viejo, "2026-12-23")) === PLAN[1].cod + PLAN[0].cod + PLAN[2].cod + PLAN[3].cod + PLAN[4].cod,
   "lo guardado con la v3.9.4 (5 días) se sigue leyendo igual");
ok(M.normaliza({v:1, cambios:[{desde:"2026-12-21", orden:["L","M","X","J","V",null,null,null]}]}).cambios.length === 0,
   "un orden de más de 7 días se ignora");

const SES_D = Object.assign({}, SES, {[PLAN[2].cod]: "descanso"});
ok(M.tipoDieta(v, "2026-12-23", SES_D, PLAN) === "E", "una sesión de descanso come como descanso aunque no se mueva nada");

// 9. avisos de fatiga
ok(M.avisos(PLAN, v, "2026-12-23", EJ).length === 0, "sin cambios no hay avisos");
const mx = M.mover(v, "2026-12-23", 1, 2, PLAN);    // Fuerza B al martes, junto a la Fuerza A
const av = M.avisos(PLAN, mx, "2026-12-23", EJ);
ok(av.length >= 1 && av[0].indexOf("Lunes y martes") === 0 && av[0].indexOf("fatiga") > 0, "juntar dos fuerzas que cargan lo mismo avisa");
ok(M.avisos(PLAN, M.mover(v, "2026-12-23", 4, 5, PLAN), "2026-12-23", EJ).every(x => x.indexOf("Jueves y viernes") < 0),
   "separar sesiones no avisa de días que ya no van seguidos");

console.log(JSON.stringify(f));
"""

node = shutil.which("node")
if not node:
    print("Node no está instalado: no se comprueba modulos.js")
    print("TODO OK")
    sys.exit(0)
r = subprocess.run([node, "-e", JS, os.path.abspath(os.path.join(os.path.dirname(__file__), "modulos.js")),
                    json.dumps(PLAN, ensure_ascii=False), json.dumps(SES, ensure_ascii=False), json.dumps({k: {"m": v["m"]} for k, v in EJ.items()}, ensure_ascii=False)],
                   capture_output=True, text=True, encoding="utf-8")
if r.returncode != 0:
    fallos = ["modulos.js no se ha podido ejecutar: " + r.stderr.strip()[:300]]
else:
    fallos = json.loads(r.stdout)
for x in fallos:
    print("FALLO", x)
print("TODO OK" if not fallos else f"HAY FALLOS: {len(fallos)}")
