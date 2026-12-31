# -*- coding: utf-8 -*-
"""Verificación de Garmin automático (v3.9.1), sin red ni cuenta de Garmin.

   Con Node: carga menu/conectividad.js y menu/garmin.js, simula el intermediario
   y el almacenamiento del móvil, y comprueba que:
   1. se leen bien actividades, pulso en reposo y peso (en gramos) de Garmin;
   2. lo que falta no se inventa;
   3. la segunda sincronización no repite actividades y respeta la media hora;
   4. al Registro solo pasan las de desde el día de conexión y no se pisa lo apuntado a mano;
   5. una clave rechazada da un aviso claro y no borra nada.
   No toca el plan en curso ni ningún archivo del repositorio."""
import os, shutil, subprocess, sys, tempfile

JS = r"""
const [,, cn, gm] = process.argv;
const mem = {}; global.localStorage = {getItem:k=>k in mem? mem[k] : null, setItem:(k,v)=>{mem[k]=String(v)}, removeItem:k=>{delete mem[k]}};
mem.garmin_v1 = JSON.stringify({v:1,clave:"anterior",token:"anterior",pasados:["123"]});
global.Conectividad = require(cn); const G = require(gm);
const fallos = []; const ok = (c,t)=>{ console.log((c?"  ok    ":"  FALLO ")+t); if(!c) fallos.push(t); };
const hoy = new Date(), iso = d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"), dia = n=>{ const d=new Date(hoy); d.setDate(d.getDate()-n); return iso(d); };
const ACTS = [
  {activityId:1, startTimeLocal:dia(10)+" 07:00:00", activityType:{typeKey:"running"}, distance:5000, duration:1650, averageHR:150, maxHR:181},
  {activityId:2, startTimeLocal:dia(0)+" 18:00:00", activityType:{typeKey:"treadmill_running"}, distance:8000, duration:2700, averageHR:145},
  {activityId:3, startTimeLocal:dia(0)+" 08:00:00", activityType:{typeKey:"strength_training"}, duration:3600},
  {activityId:4, startTimeLocal:"", activityType:{typeKey:"running"}, duration:100}];
let llamadas = [], clave = "buena-clave-123";
global.fetch = async (url, o)=>{ llamadas.push(url);
  const r = (s,b)=>({status:s, ok:s<300, text:async()=>typeof b==="string"? b : JSON.stringify(b)});
  if(/token$/.test(url)) return (o.headers.Authorization==="ApiKey "+clave) ? r(200,"jwt.falso") : r(401,"");
  if(o.headers.Authorization!=="Bearer jwt.falso") return r(401,"");
  if(/activities/.test(url)) return r(200, ACTS);
  if(/dailysummaries/.test(url)) return r(200, {data:[{calendarDate:dia(2), heartRate:{restingHeartRate:58}},{calendarDate:dia(1), heartRate:{restingHeartRate:55, minHeartRate:48}},{calendarDate:dia(0), heartRate:{minHeartRate:47, averageHeartRate:70}}]});
  if(/weight/.test(url)) return r(200, {dailyWeightSummaries:[{summaryDate:dia(3), latestWeight:{weight:79500, calendarDate:dia(3)}}]});
  return r(404,"");
};
(async()=>{
  console.log("1. Lectura");
  const l = G.leer(ACTS, [], null);
  ok(l.actividades.length===3, "3 actividades válidas de 4 (la sin fecha se descarta)");
  ok(l.actividades[0].deporte==="carrera" && l.actividades[0].dist===5000 && l.actividades[0].fc_max===181, "carrera con distancia y pulso");
  ok(l.actividades[2].deporte==="fuerza" && l.actividades[2].dist===0, "fuerza sin distancia");
  ok(l.actividades[1].fc_max===null, "pulso máximo que falta queda vacío, no se inventa");
  ok(Object.keys(l.perfil).length===0, "sin resúmenes ni peso, el perfil queda vacío");
  console.log("2. Conectar");
  ok(!mem.garmin_v1.includes("anterior") && mem.garmin_v1.includes("123") && !G.conectado(), "retira solo secretos antiguos sin reconectar");
  ok(G.conectar("https://otro.ejemplo.workers.dev",clave)!==null,"rechaza otro Worker");
  ok(G.conectar("http://x", clave)!==null, "rechaza un intermediario sin https");
  ok(G.conectar("https://garmin-gymdiet.nicotenis01.workers.dev", "corta")!==null, "rechaza una clave incompleta");
  ok(G.conectar("https://garmin-gymdiet.nicotenis01.workers.dev/", clave)===null && G.conectado(), "conecta solo en memoria");
  ok(G.lee().alta===iso(hoy), "apunta el día de alta");
  ok(G.toca(), "toca sincronizar la primera vez");
  console.log("3. Sincronizar");
  const r1 = await G.sincronizar();
  ok(!JSON.stringify([mem,G.lee()]).includes(clave) && !JSON.stringify([mem,G.lee()]).includes("jwt.falso"), "sin claves ni tokens en el estado visible o persistente");
  ok(r1.nuevas===3 && r1.total===3, "primera vez: 3 nuevas");
  ok(r1.lectura.perfil.fc_reposo===55, "pulso en reposo del último día que lo trae (55)");
  ok(r1.lectura.perfil.peso===79.5, "peso en gramos pasado a kg (79,5)");
  ok(llamadas[0]==="https://garmin-gymdiet.nicotenis01.workers.dev/personalapitoken-service/personal-api/personal-api-key/token", "usa el intermediario sin barra doble");
  ok(!G.toca(), "no vuelve a tocar antes de media hora");
  const nTok = llamadas.filter(u=>/token$/.test(u)).length;
  const r2 = await G.sincronizar();
  ok(r2.nuevas===0 && r2.total===3, "segunda vez: nada repetido");
  ok(llamadas.filter(u=>/token$/.test(u)).length===nTok, "reutiliza el acceso de 24 h");
  console.log("4. Registro");
  const pes = {id:9, fecha:dia(0), dur:3000, ej:[{n:"Sentadilla"}]};
  const n = G.pendientes({sesiones:[pes], carrera:[]});
  ok(n.carrera.length===1 && n.carrera[0].km===8 && n.carrera[0].origen==="reloj", "pasa la carrera de hoy, marcada como del reloj");
  ok(!n.carrera.some(x=>x.f===dia(10)), "la carrera de antes de conectar no pasa sola");
  ok(n.sesiones.length===0, "la fuerza de hoy no se repite: manda la apuntada a mano");
  G.marcar(n.ids);
  const b = G.pendientes({sesiones:[], carrera:[]});
  ok(b.carrera.length===0 && b.sesiones.length===0, "lo borrado del Historial no vuelve a entrar");
  ACTS.push({activityId:5, startTimeLocal:dia(0)+" 21:00:00", activityType:{typeKey:"running"}, distance:3000, duration:1000});
  await G.sincronizar();
  const c2 = G.pendientes({sesiones:[pes], carrera:n.carrera});
  ok(c2.carrera.length===1 && c2.carrera[0].km===3, "una segunda carrera el mismo día sí entra");
  const mez = G.conLoLeido({datos:{vo2max:50, peso:80}, sesiones:[{fecha:dia(200), tipo:"carrera", km:4, min:20}], actividades:1}, {datos:{peso:79}, sesiones:[{fecha:dia(0), tipo:"carrera", km:3, min:16}], actividades:1});
  ok(mez.sesiones.length===2 && mez.datos.vo2max===50 && mez.datos.peso===79, "lo subido antes en archivos se conserva");
  const dup = G.conLoLeido({datos:{fc_max:190}, sesiones:[{fecha:dia(9), tipo:"carrera", km:10, min:52.1}]}, {datos:{fc_max:181}, sesiones:[{fecha:dia(9), tipo:"carrera", km:10, min:52.2}]});
  ok(dup.sesiones.length===1 && dup.datos.fc_max===190, "la misma carrera en archivo y en Garmin cuenta una vez; queda el pulso máximo mayor");
  const dos = G.conLoLeido({datos:{}, sesiones:[{fecha:dia(9), tipo:"carrera", km:1, min:4.5},{fecha:dia(9), tipo:"carrera", km:1.1, min:5}]}, {datos:{}, sesiones:[{fecha:dia(9), tipo:"carrera", km:1, min:4.6}]});
  ok(dos.sesiones.length===2, "dos carreras parecidas del mismo día no se funden en una");
  const f1 = global.fetch; global.fetch = async(u,o)=>/daily|weight/.test(u) ? {status:500, ok:false, text:async()=>""} : f1(u,o);
  ok((await G.sincronizar()).total===4, "si fallan el pulso o el peso, las actividades llegan igual"); global.fetch = f1;
  ok(G.conectar("https://ejemplo.com", clave)!==null, "rechaza una dirección que no sea .workers.dev");
  G.conectar("https://garmin-gymdiet.nicotenis01.workers.dev", clave);
  ok(G.lee().pasados.length===2 && G.lee().acts.length===4, "reconectar la misma clave conserva lo ya traído");
  console.log("   Apuntar a mano lo que Garmin ya trajo");
  const reg = ()=>({carrera:[{id:1,f:dia(0),km:8,min:45,origen:"reloj"},{id:2,f:dia(0),km:3,min:16.7,origen:"reloj"},{id:3,f:dia(1),km:8,min:45}], sesiones:[{id:4,fecha:dia(0),dur:3600,origen:"reloj"}]});
  let preg = []; global.confirm = t=>{ preg.push(t); return true; };
  let r = reg(); G.preguntaRepetida(r, "carrera", {f:dia(0), km:8.2, min:46});
  ok(preg.length===1 && /8 km en 45 min/.test(preg[0]) && r.carrera.map(x=>x.id).join()==="2,3", "pregunta por la más parecida y, si es la misma, quita solo esa");
  r = reg(); const fz = {fecha:dia(0), dur:0}; G.preguntaRepetida(r, "fuerza", fz);
  ok(r.sesiones.length===0 && fz.dur===3600, "fuerza: la sustituye y hereda la duración si falta");
  preg = []; r = reg(); G.preguntaRepetida(r, "carrera", {f:dia(1), km:8, min:45});
  ok(preg.length===0 && r.carrera.length===3, "ni pregunta ni toca nada si la otra también es a mano");
  global.confirm = ()=>false; G.preguntaRepetida(r, "carrera", {f:dia(0), km:8, min:45}); G.preguntaRepetida(r, "fuerza", {fecha:dia(0), dur:60});
  ok(r.carrera.length===3 && r.sesiones.length===1, "si dices que no, se quedan las dos");
  console.log("5. Clave rechazada");
  G.conectar(G.PROXY,clave); clave = "otra";
  let msg = ""; try{ await G.sincronizar(); }catch(e){ msg = e.message; }
  ok(/clave/.test(msg), "avisa de que la clave no vale");
  ok(G.lee().acts.length===4 && G.lee().error, "no borra lo guardado y apunta el error");
  ok(!G.toca(), "tras un error espera media hora antes de reintentar solo");
  const f0 = global.fetch; global.fetch = async()=>{ throw new TypeError("Failed to fetch"); };
  try{ await G.sincronizar(); }catch(e){ msg = e.message; }
  ok(/Sin conexión/.test(msg), "sin red, aviso en español");
  global.fetch = async()=>{ G.desconectar(); throw new TypeError("x"); };
  try{ await G.sincronizar(); }catch(e){}
  ok(G.lee()===null, "si se desconecta a mitad, la clave no reaparece");
  global.fetch = f0; G.conectar("https://garmin-gymdiet.nicotenis01.workers.dev", clave);
  G.desconectar(); ok(!G.conectado() && !mem.garmin_v1.includes(clave), "desconectar borra la clave del móvil");
  G.conectar(G.PROXY,"fixture-prueba");
  let resolver;
  global.fetch = ()=>new Promise(resolve=>{resolver=resolve});
  const tardia = G.sincronizar().then(()=>false,()=>true);
  G.desconectar(); G.conectar(G.PROXY,"fixture-prueba");
  resolver({ok:true,status:200,text:async()=>"jwt.falso"});
  ok(await tardia && !G.lee().acts.length,"una respuesta tardía no entra en otra sesión");
  console.log(fallos.length? "\nFALLO: "+fallos.length : "\nTODO OK"); process.exit(fallos.length?1:0);
})();
"""

def main():
    node = shutil.which("node")
    if not node:
        print("Sin Node: no se puede comprobar menu/garmin.js. Instala Node para esta verificación.")
        return 0
    with tempfile.TemporaryDirectory() as tmp:
        f = os.path.join(tmp, "prueba.js")
        open(f, "w", encoding="utf8").write(JS)
        r = subprocess.run([node, f, os.path.abspath("menu/conectividad.js"), os.path.abspath("menu/garmin.js")])
        return r.returncode

if __name__ == "__main__":
    sys.exit(main())
