# -*- coding: utf-8 -*-
"""Verificación de la rutina propia, los tiempos y el plan según métricas (v3.9.5): menu/rutina.js.

   rutina.js solo se ejecuta en el móvil, así que esta prueba lo corre con Node.
   Sin Node instalado avisa y no falla. Comprueba con casos fijos:
   1. Sin nada guardado, aplicar() devuelve el plan tal cual (tu B2 no cambia).
   2. Sin rutina ningún día sale como editado y la duración calculada es sensata.
   3. Tiempos editados: calentamiento, descansos y minutos de carrera cambian la duración.
   4. Rutina propia y día libre: sustituyen al plan solo en su día; basura descartada.
   5. Plan según métricas: pide lo que falta, dice «Imposible» con su reajuste,
      cabe en los minutos pedidos y se puede deshacer.
   6. Ninguna función modifica lo que recibe."""
import json, os, shutil, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRUEBA = r"""
const R = require(process.argv[1]), E = JSON.parse(require("fs").readFileSync(process.argv[2], 'utf8'));
const fallos = [], ok = (c, m) => { if(!c) fallos.push(m); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const copia = JSON.stringify(E.dias);

// 1. Sin rutina, el plan tal cual (salvo los descansos por defecto en fuerza)
const base = R.aplicar(E.dias, null);
ok(base.every((d, i) => d.n === E.dias[i].n && eq(d.ej, E.dias[i].ej) && d.calMin === E.dias[i].calMin && d.tipo === E.dias[i].tipo), "sin rutina cambia el plan");
ok(eq(R.aplicar(E.dias, {v:2, dia:{L:"-"}}), base), "una rutina de otra versión no se descarta");

// 2. Sin rutina ningún día sale como editado (se ve la duración del plan) y la cuenta es sensata
ok(base.every(d => !d.editado), "sin rutina un día sale como editado");
Object.keys(E.fases).forEach(f => base.filter(d => d.tipo === "fuerza").forEach(d => {
  const m = R.minutos(d, E.fases[f].esquema);
  ok(m >= 45 && m <= 100, "el " + d.dia + " de " + f + " dura " + m + " min");
}));
ok(base.filter(d => d.tipo === "carrera").every(d => R.minutos(d) === null), "carrera sin minutos propios debería dar null");

// 3. Tiempos
const esq = E.fases.F1.esquema, L0 = R.minutos(base[0], esq);
const t1 = R.aplicar(E.dias, {v:1, tiempos:{L:{cal:15, desc:{T1:200}}, M:{min:50}}});
const nT1 = base[0].ej.filter(x => x[0] === "T1").length * esq.T1[0];
ok(Math.abs(R.minutos(t1[0], esq) - (L0 + 5 + nT1 * (200 - R.DESC.T1) / 60)) <= 1 && t1[0].editado, "calentamiento y descanso no suman bien");
ok(t1[1].minCarrera === 50 && R.minutos(t1[1]) === 50 + t1[1].calMin, "minutos de carrera no se aplican");
ok(t1[2].calMin === E.dias[2].calMin, "los tiempos del lunes tocan el miércoles");
const lim = R.valida({v:1, tiempos:{L:{cal:99, desc:{T1:5, T2:120}}, Z:{cal:5}}});
ok(lim.tiempos.L.cal === undefined && lim.tiempos.L.desc.T1 === undefined && lim.tiempos.L.desc.T2 === 120 && !lim.tiempos.Z, "valores fuera de rango no se descartan");

// 4. Rutina propia y día libre
const rut = {v:1, propias:{mia:{n:"Mi pierna", tipo:"fuerza", cal:12, ej:[{t:"T1", n:"Prensa", s:4, r:"8-10", rir:2}, {n:""}, {t:"ZZ", n:"Curl femoral", s:99}]}},
             dia:{X:"mia", V:"-", J:"noexiste"}};
const a = R.aplicar(E.dias, rut);
ok(a[2].n === "Mi pierna" && a[2].propia && a[2].ej.length === 2 && eq(a[2].ej[0], ["T1", "Prensa", [4, "8-10", "RIR 2"]]), "la rutina propia no sustituye al miércoles");
ok(eq(a[2].ej[1], ["T2", "Curl femoral", [3, "8-12", "RIR 2"]]), "un ejercicio con datos malos no toma los valores por defecto");
ok(a[4].tipo === "descanso" && a[4].ej.length === 0, "el día libre no queda en descanso");
ok(a[3].n === E.dias[3].n, "un día con una rutina que no existe cambia");
ok(a[0].n === E.dias[0].n, "la rutina propia toca el lunes");
ok(R.validaPropia({n:"Vacía", tipo:"fuerza", ej:[]}) === null, "una rutina de fuerza sin ejercicios es válida");

// 5. Plan según métricas
const f1 = R.generarPlan({dias:3}, E.dias);
ok(!f1.ok && eq(f1.faltan, ["min", "objetivo", "nivel", "material"]), "no pide lo que falta");
const f2 = R.generarPlan({dias:6, min:60, objetivo:"musculo", nivel:"medio", material:"gimnasio"}, E.dias);
ok(!f2.ok && /^Imposible/.test(f2.motivo) && f2.reajuste, "6 días no da Imposible con reajuste");
ok(!R.generarPlan({dias:3, min:20, objetivo:"musculo", nivel:"medio", material:"gimnasio"}, E.dias).ok, "20 minutos no da Imposible");
["gimnasio", "casa"].forEach(ma => ["musculo", "fuerza", "carrera", "salud"].forEach(o => [2, 3, 4, 5].forEach(n => ["inicio", "medio", "avanzado"].forEach(nv => [35, 45, 60, 90].forEach(mi => {
  const g = R.generarPlan({dias:n, min:mi, objetivo:o, nivel:nv, material:ma}, E.dias, E.casa), id = ma + " " + o + " " + n + " " + nv + " " + mi;
  if(!g.ok){ ok(false, id + ": no da plan: " + g.motivo); return; }
  ok(g.semana.length === 5 && g.semana.filter(s => s.p).length === n, id + ": no salen " + n + " días");
  ok(g.semana.every(s => !s.p || s.min <= mi), id + ": una sesión no cabe");
  ok(g.semana.every(s => !s.p || s.p.tipo !== "fuerza" || s.p.ej.length >= 3), id + ": fuerza con menos de 3 ejercicios");
  const nombres = g.semana.filter(s => s.p && s.p.tipo === "fuerza").map(s => s.p.n);
  ok(nombres.every(x => ma === "casa" ? /^Casa/.test(x) : !/^Casa/.test(x)), id + ": mezcla sesiones de casa y de gimnasio");
})))));
const g = R.generarPlan({dias:3, min:60, objetivo:"musculo", nivel:"inicio", material:"gimnasio"}, E.dias);
const previa = {v:1, propias:{mia:rut.propias.mia}, dia:{X:"mia"}};
const u = R.usarPlan(previa, g.semana), au = R.aplicar(E.dias, u);
ok(au.filter(d => d.tipo === "descanso").length === 2 && au[0].propia, "usar el plan no lo pone en los días");
const u2 = JSON.parse(JSON.stringify(u)); u2.propias.nueva = {n:"Nueva", tipo:"carrera", min:30};
const d = R.deshacerPlan(u2);
ok(d.dia.X === "mia" && d.propias.mia && !d.antes && !d.propias.gen_L, "deshacer no devuelve lo que había");
ok(d.propias.nueva, "deshacer borra una rutina hecha después del plan");

// Duración en la cabecera: día del plan sin tocar = rango del plan; editado = rango movido
const pl = R.aplicar(E.dias, null)[0], esqB2 = E.fases.F2.esquema, du0 = R.duracion(pl, pl, esqB2);
ok(du0.min === 65 && du0.max === 80 && !du0.pasa, "el lunes sin tocar no da 65-80 min: " + JSON.stringify(du0));
const ed = R.aplicar(E.dias, {v:1, tiempos:{L:{cal:9}}})[0], du1 = R.duracion(ed, pl, esqB2);
ok(du1.min === 64 && du1.max === 79 && !du1.pasa, "bajar 1 min de calentamiento no mueve el rango 1 min");
ok(R.duracion(a[2], pl, esqB2).min === R.minutos(a[2], esqB2), "una rutina propia no da su cuenta tal cual");
ok(!R.generarPlan({dias:3, min:"45,5", objetivo:"musculo", nivel:"medio", material:"gimnasio"}, E.dias).motivo, "la coma en los minutos no se acepta");
ok(/número/.test(R.generarPlan({dias:3, min:"abc", objetivo:"musculo", nivel:"medio", material:"gimnasio"}, E.dias).motivo), "minutos que no son número sin su mensaje");
ok(R.aplicar(E.dias, {v:1, dia:{L:"__proto__", M:"toString"}})[0].n === E.dias[0].n, "acepta claves heredadas como rutina");

// v3.9.8: dos planes guardados (gimnasio y casa) y carreras largas
const gc = R.generarPlan({dias:3, min:60, objetivo:"musculo", nivel:"medio", material:"casa"}, E.dias, E.casa);
const ug = R.usarPlan(R.usarPlan(null, g.semana, "gimnasio"), gc.semana, "casa");
ok(ug.planes.gimnasio && ug.planes.casa && R.aplicar(E.dias, ug)[0].n === "Casa A", "no guarda los dos planes o no pone el último");
ok(R.aplicar(E.dias, R.usarPlan(ug, ug.planes.gimnasio, "gimnasio"))[0].n === "Fuerza A", "no se puede volver al plan de gimnasio");
ok(!R.generarPlan({dias:3, min:60, objetivo:"musculo", nivel:"medio", material:"casa"}, E.dias, []).ok, "sin sesiones de casa no da Imposible");
const larga = R.validaPropia({n:"Media maratón", tipo:"carrera", min:150});
ok(larga && larga.min === 150, "una carrera de 150 min no se puede guardar");
ok(R.aplicar(E.dias, {v:1, tiempos:{J:{min:150}}})[3].minCarrera === 150, "una tirada de 150 min no se aplica");
ok(R.duracion(R.aplicar(E.dias, {v:1, propias:{m:larga}, dia:{J:"m"}})[3]) === null, "una carrera larga avisa de los 80 min");

const ses = {L:"fuerza", M:"carrera", X:"fuerza", J:"carrera", V:"fuerza"};
ok(eq(R.tiposSesion(ses, {v:1, propias:{c:{n:"Rodaje", tipo:"carrera", min:40}}, dia:{L:"c", V:"-"}}), {L:"carrera", M:"carrera", X:"fuerza", J:"carrera", V:"descanso"}), "la comida no sigue a la rutina propia");
ok(eq(R.tiposSesion(ses, null), ses) && ses.V === "fuerza", "sin rutina la comida cambia o se modifica la entrada");

ok(R.valida({v:1, planes:{gimnasio:[{p:{n:"F", tipo:"fuerza", ej:[{n:"x"}]}, min:{a:1}}, null, null, null, null]}}).planes.gimnasio[0].min === 0, "valida deja basura en planes");
// De punta a punta con la comida (MODULOS.tipoDieta), sin mover ningún día
const MOD = require(process.argv[1].replace("rutina.js", "modulos.js"));
const rc = {v:1, propias:{c:{n:"Rodaje", tipo:"carrera", min:40}}, dia:{L:"c", X:"-"}};
const lun = "2026-12-21", tdl = k => MOD.tipoDieta(MOD.vacio(), ["2026-12-21","2026-12-22","2026-12-23"][k], R.tiposSesion(ses, rc));
ok(tdl(0) === "B", "una carrera propia el lunes no come como carrera: " + tdl(0));
ok(tdl(2) === "E", "un día libre no come como descanso: " + tdl(2));
ok(MOD.tipoDieta(MOD.vacio(), lun, R.tiposSesion(ses, null)) === "A", "sin rutina el lunes no es tipo A");

// 6. Nada se modifica
ok(JSON.stringify(E.dias) === copia, "aplicar o generarPlan modifican E.dias");
ok(previa.dia.X === "mia" && !previa.antes, "usarPlan modifica la rutina que recibe");

console.log(JSON.stringify(fallos));
"""


def main():
    node = shutil.which("node")
    if not node:
        print("AVISO: sin Node no se puede probar rutina.js. Instálalo para esta verificación.")
        return 0
    pay = os.path.join(RAIZ, "menu", "pay_entreno.json")
    if not os.path.exists(pay):
        subprocess.run([sys.executable, os.path.join("menu", "payload_entreno.py")], cwd=RAIZ, check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    r = subprocess.run([node, "-e", PRUEBA, os.path.join(RAIZ, "menu", "rutina.js"), pay],
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        print("FALLO: rutina.js no se ejecuta\n" + r.stderr)
        return 1
    fallos = json.loads(r.stdout.strip().splitlines()[-1])
    for f in fallos:
        print("FALLO:", f)
    if not fallos:
        print("✓ Rutina, tiempos y plan según métricas: TODO OK")
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
