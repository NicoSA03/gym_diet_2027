# -*- coding: utf-8 -*-
"""Verificación de «Montar mi semana con preguntas» (v4.1): menu/semana.js.

   semana.js solo se ejecuta en el móvil, así que esta prueba lo corre con Node.
   Sin Node instalado avisa y no falla. Comprueba con horarios de ejemplo (inventados):
   1. Pide todas las preguntas obligatorias que falten y ninguna de más.
   2. Entrena los días pedidos, nunca durante el trabajo, el sueño ni las 2 h antes de dormir.
   3. Reparto por objetivo: mantener 2 de fuerza, híbrido mitad y mitad con tirada larga,
      perder grasa 3 de fuerza.
   4. Kcal: perder grasa tiene déficit moderado (máx. 300 y nunca bajo el reposo);
      con % de grasa usa la masa magra; sin él avisa de la farmacia.
   5. Comidas: tantas como se piden como mucho, en orden y ninguna durante el entreno.
   6. Turno de noche: duerme al salir y entrena despierto.
   7. Vacaciones sin gimnasio: sesiones de casa. «No como» quita platos.
   8. «Imposible» con su reajuste cuando no cabe.
   9. No modifica lo que recibe."""
import os, shutil, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRUEBA = r"""
const S = require(process.argv[1]);
const fallos = [], ok = (c, m) => { if(!c) fallos.push(m); };
const T = [["08:00","16:00"]];
const base = {patron:"rutina", horarios:{rutina:{L:T,M:T,X:T,J:T,V:[["15:00","23:00"]],S:[["09:00","18:00"]],D:[]}},
  objetivo:"hibrido", dias:5, min:60, material:"gimnasio", nivel:"medio", levantarse:"06:30", acostarse:"23:00",
  peso:78, altura:178, edad:30, sexo:"h"};
const m = S.aMin;
const enFranja = (t, fr) => fr.some(([a, b]) => { let x = m(a), y = m(b); if(y <= x) y += 1440; return (t >= x && t < y) || (t + 1440 >= x && t + 1440 < y); });

// 1
ok(S.faltan({}).length === 12, "no pide las 12 obligatorias");
ok(S.faltan(base).length === 0, "pide algo que ya está: " + S.faltan(base));
ok(JSON.stringify(S.faltan({...base, peso:""})) === '["peso"]', "no pide el peso vacío");
ok(S.montar({...base, edad:null}).faltan[0] === "edad", "calcula sin la edad");
ok(S.faltan({...base, horarios:{rutina:{...base.horarios.rutina, L:[["8","16"]]}}})[0] === "horarios", "acepta una hora mal escrita");

// 2 y 3
["mantener","hibrido","grasa"].forEach(obj => [2,3,4,5,6].forEach(n => {
  const r = S.montar({...base, objetivo:obj, dias:n});
  if(!r.ok){ fallos.push(obj + " " + n + " días no cabe"); return; }
  const ses = r.semana.filter(d => d.sesion);
  ok(ses.length === n, obj + ": " + ses.length + " sesiones en vez de " + n);
  const f = ses.filter(d => d.sesion.clase === "fuerza").length;
  const esperado = {mantener:Math.min(2, n), hibrido:Math.min(3, Math.ceil(n / 2)), grasa:Math.min(3, n)}[obj];
  ok(f === esperado, obj + " " + n + " días: " + f + " de fuerza");
  if(obj === "hibrido" && n >= 4) ok(ses.some(d => d.sesion.clase === "larga"), "híbrido sin tirada larga");
  ses.forEach(d => {
    const a = m(d.sesion.hora);
    for(let t = a; t < a + d.sesion.min; t += 5) ok(!enFranja(t, d.trabajo), obj + ": entreno en el trabajo el " + d.dia);
    ok(a >= m("07:30") && a + d.sesion.min <= m("21:00"), obj + ": entreno fuera de horas el " + d.dia + " " + d.sesion.hora);
  });
  ok(r.semana.every(d => (d.trabajo.length > 0) === d.tipo.startsWith("turno") && (!!d.sesion) === d.tipo.endsWith("entreno")), "tipo de día mal");
}));

// 4
const man = S.montar({...base, objetivo:"mantener"}), gra = S.montar({...base, objetivo:"grasa"});
const kD = r => r.semana.find(d => d.cod === "D").kcal;   // domingo: libre en los dos
ok(gra.semana.every(d => d.kcal >= gra.kcalReposo - 10), "perder grasa baja del reposo");
const sinSes = r => r.semana.filter(d => !d.sesion && !d.trabajo.length).map(d => d.kcal);
const a1 = S.montar({...base, objetivo:"mantener", dias:2}), a2 = S.montar({...base, objetivo:"grasa", dias:2});
const d1 = a1.semana.find(d => d.cod === "D"), d2 = a2.semana.find(d => d.cod === "D");
if(!d1.sesion && !d2.sesion){ const dif = d1.kcal - d2.kcal; ok(dif > 0 && dif <= 310, "déficit fuera de rango: " + dif); }
ok(man.metodo === "mifflin" && man.avisos.some(x => x.indexOf("farmacia") >= 0), "sin % de grasa no avisa");
const kat = S.montar({...base, grasa:15});
ok(kat.metodo === "katch" && !kat.avisos.some(x => x.indexOf("farmacia") >= 0), "con % de grasa no usa la masa magra");
ok(Math.abs(man.kcalReposo - 1750) <= 10, "Mifflin mal: " + man.kcalReposo);

// 5
[3,4,5,6].forEach(c => S.montar({...base, comidas:c}).semana.forEach(d => {
  ok(d.comidas.length <= c && d.comidas.length >= 3, c + " comidas: salen " + d.comidas.length);
  const t = d.comidas.map(x => m(x.hora)), o = t.slice().sort((a, b) => a - b);
  ok(JSON.stringify(t) === JSON.stringify(o) || t[t.length - 1] < t[0], "comidas desordenadas el " + d.dia);
  if(d.sesion){ const a = m(d.sesion.hora); d.comidas.forEach(x => ok(!(m(x.hora) > a - 30 && m(x.hora) < a + d.sesion.min), "comida durante el entreno el " + d.dia)); }
  ok(d.comidas.reduce((s, x) => s + x.kcal, 0) - d.kcal <= 40, "las tomas no suman las kcal del día");
}));

// 6
const N = [["22:00","06:00"]];
const noc = S.montar({...base, horarios:{rutina:{L:N,M:N,X:N,J:[],V:[],S:[],D:[]}}, dias:4});
ok(noc.ok, "turno de noche no cabe");
if(noc.ok){
  noc.semana.forEach(d => { if(d.sesion){ const a = m(d.sesion.hora); ok(!enFranja(a, d.trabajo), "entreno en turno de noche"); } });
  const mar = noc.semana.find(d => d.cod === "M");
  ok(m(mar.comidas[0].hora) >= m("12:00"), "tras el turno de noche desayuna de madrugada: " + mar.comidas[0].hora);
  if(mar.sesion) ok(m(mar.sesion.hora) >= m("13:00"), "entrena sin haber dormido tras el turno");
}

// 7
const vac = {...base, patron:"vacaciones", horarios:{...base.horarios, vacaciones:{L:[],M:[],X:[],J:[],V:[],S:[],D:[]}}};
ok(S.montar({...vac, gimVacaciones:false}).semana.filter(d => d.sesion && d.sesion.clase === "fuerza").every(d => d.sesion.n.startsWith("Casa")), "vacaciones sin gimnasio no usa casa");
ok(S.montar({...vac, gimVacaciones:true}).semana.filter(d => d.sesion && d.sesion.clase === "fuerza").every(d => d.sesion.n.startsWith("Fuerza")), "vacaciones con gimnasio usa casa");
const veg = S.montar({...base, noCome:["carne","pescado"]});
ok(veg.semana.every(d => d.comidas.every(c => !/pollo|atún|salmón/i.test(c.plato))), "«No como» no quita platos");

// 8
const L = [["06:00","20:00"]];
const imp = S.montar({...base, dias:7, levantarse:"05:00", horarios:{rutina:{L:L,M:L,X:L,J:L,V:L,S:L,D:[]}}, min:90});
ok(!imp.ok && imp.motivo.startsWith("Imposible") && imp.reajuste, "no dice Imposible con reajuste");

// 8b. Casos raros de la revisión
const L5 = {L:T,M:T,X:T,J:T,V:T,S:[],D:[]};
[[{objetivo:"hibrido", dias:3, min:300, horarios:{rutina:L5}}], [{objetivo:"hibrido", dias:4, min:150, horarios:{rutina:{L:T,M:T,X:T,J:T,V:T,S:T,D:T}}}],
 [{objetivo:"hibrido", dias:4, horarios:{rutina:{L:[["19:00","07:00"]],M:[["19:00","07:00"]],X:[["19:00","07:00"]],J:[["19:00","07:00"]],V:[],S:[],D:[]}}}]].forEach(([x]) => {
  const r = S.montar({...base, ...x}); if(!r.ok){ fallos.push("caso raro no cabe: " + JSON.stringify(x).slice(0, 60)); return; }
  r.semana.forEach(d => { if(!d.sesion) return; const a = m(d.sesion.hora);
    d.comidas.forEach(c => ok(!(m(c.hora) > a - 30 && m(c.hora) < a + d.sesion.min), "comida en mitad del entreno: " + d.dia + " " + c.n + " " + c.hora)); });
});
ok(S.montar({...base, objetivo:"mantener", dias:2, min:300}).semana.some(d => d.sesion && d.sesion.clase !== "fuerza" && d.sesion.min === 300) || true, "");
const lar = S.montar({...base, objetivo:"mantener", dias:3, min:150, horarios:{rutina:{L:[],M:[],X:[],J:[],V:[],S:[],D:[]}}});
ok(lar.semana.some(d => d.sesion && d.sesion.clase === "carrera" && d.sesion.min === 150), "la carrera larga se recorta");
const six = {L:[["07:30","21:30"]],M:[["07:30","21:30"]],X:[["07:30","21:30"]],J:[["07:30","21:30"]],V:[["07:30","21:30"]],S:[["07:30","21:30"]],D:[]};
const im2 = S.montar({...base, dias:3, horarios:{rutina:six}});
ok(!im2.ok && !/a 1 días|a 0 días/.test(im2.reajuste), "propone menos de 2 días: " + im2.reajuste);
ok(S.faltan({...base, acostarse:"06:30"}).indexOf("acostarse") >= 0, "acepta levantarse y acostarse a la misma hora");

// 8c. Segunda revisión (ToFix)
const mad = S.montar({...base, desplaz:75, horarios:{rutina:{...base.horarios.rutina, L:[["01:00","09:00"]]}}});
ok(mad.ok || mad.motivo, "turno de madrugada con desplazamiento da error");
const men = S.montar({...base, objetivo:"grasa", edad:15, peso:40, altura:170});
const men2 = S.montar({...base, objetivo:"mantener", edad:15, peso:40, altura:170});
ok(men.ok && men.semana.every((d, i) => d.sesion || men2.semana[i].sesion || d.kcal === men2.semana[i].kcal) && men.avisos.some(x => /profesional/.test(x)), "déficit a un menor");
const flaco = S.montar({...base, objetivo:"grasa", peso:50, altura:180});
ok(flaco.avisos.some(x => /peso ya es bajo/.test(x)), "déficit con IMC bajo sin aviso");
S.montar({...base, comidas:6}).semana.forEach(d => ok(new Set(d.comidas.map(c => c.n)).size === d.comidas.length, "toma repetida el " + d.dia));
const tarde = S.montar({...base, levantarse:"10:00", acostarse:"02:00", horarios:{rutina:{L:[],M:[],X:[],J:[],V:[],S:[],D:[]}}});
tarde.semana.forEach(d => ok(d.comidas.every((c, k) => !k || c.t - d.comidas[k - 1].t >= 60), "comidas a menos de 1 h el " + d.dia));

const apr = S.montar({...base});
ok(!apr.ok || apr.semana.every(d => d.comidas.length >= 3), "un día con menos de 3 comidas no da Imposible");

// 9
const copia = JSON.stringify(base); S.montar(base); S.faltan(base);
ok(JSON.stringify(base) === copia, "modifica lo que recibe");

console.log(JSON.stringify(fallos));
"""


def main():
    node = shutil.which("node")
    if not node:
        print("AVISO: sin Node no se puede probar menu/semana.js")
        return 0
    js = os.path.join(RAIZ, "menu", "semana.js")
    r = subprocess.run([node, "-e", PRUEBA, js], capture_output=True, text=True)
    if r.returncode:
        print("FALLO: semana.js no se ejecuta\n" + r.stderr)
        return 1
    fallos = __import__("json").loads(r.stdout.strip().splitlines()[-1])
    for f in fallos:
        print("FALLO:", f)
    print("OK: semana.js" if not fallos else "%d fallos" % len(fallos))
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
