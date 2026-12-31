/* Garmin v3.9.1: trae solas las actividades de Garmin Connect al abrir la app.
   Usa la clave personal de Garmin (cada uno la crea en Garmin Connect) a través del
   intermediario de servidor/garmin_worker.js, porque Garmin no deja llamar desde el navegador.
   Sin interfaz: devuelve lecturas con el mismo formato que los lectores de Conectividad
   ({actividades, perfil}), y quien la usa decide qué guarda. La clave solo vive durante la sesión de esta página. */
var Garmin = (function(){
"use strict";

const KEY = "garmin_v1";
const DIAS_PRIMERA = 120;          /* la primera vez trae los últimos 4 meses */
const CADA_MIN = 30;               /* como mucho un intento solo cada media hora, haya ido bien o mal */
const REPASO = 7;                  /* repasa la última semana, por si el reloj tardó en volcar algo */
const PAGINA = 100, MAX_PAGINAS = 10;
const RUTA = {
  token:  "/personalapitoken-service/personal-api/personal-api-key/token",
  acts:   "/activitylist-service/activities/search/activities",
  dias:   "/usersummary-service/v2/dailysummaries",
  peso:   (a,b)=>"/weight-service/weight/range/"+a+"/"+b+"?includeAll=true",
};

const z2 = n=>String(n).padStart(2,"0");
const iso = d=>d.getFullYear()+"-"+z2(d.getMonth()+1)+"-"+z2(d.getDate());
const menosDias = (n, d)=>{ const x = d ? new Date(d) : new Date(); x.setDate(x.getDate()-n); return iso(x); };
const lista = j=>Array.isArray(j) ? j : (j && typeof j==="object" ? (Object.values(j).find(Array.isArray) || []) : []);
const n0 = x=>{ const v = Number(x); return isFinite(v) && v>0 ? v : null; };

// Este destino público identifica el intermediario, no es una credencial.
const PROXY = "https://garmin-gymdiet.nicotenis01.workers.dev";
let sesion = null;
let avisoLocal = false;
// Retirar solo las credenciales de versiones antiguas. No reutilizar la
// dirección guardada ni mezclar el historial antiguo con una conexión nueva.
try {
  const antes = JSON.parse(localStorage.getItem(KEY));
  if (antes && typeof antes === "object" && ("clave" in antes || "token" in antes)) {
    delete antes.clave; delete antes.token; delete antes.tokenHasta; delete antes.proxy;
    localStorage.setItem(KEY, JSON.stringify(antes));
  }
} catch (_) { avisoLocal = true; }
function lee(){ return sesion; }
function estado(){
  const d = lee();
  if(!d) return null;
  const {alta,ultima,error,acts,pasados} = d;
  return {alta,ultima,error,acts:acts.map(a=>({...a})),pasados:[...pasados]};
}
function vigente(d){
  if(d !== sesion) throw new Error("La conexión de Garmin ha cambiado.");
}
function conectado(){ const d = lee(); return !!(d && d.clave); }
function toca(ahora){
  const d = lee(); if(!d || !d.clave) return false;
  return !d.intento || ((ahora||Date.now()) - d.intento) / 6e4 >= CADA_MIN;
}

/* ---------------------------------------------------------------- de JSON de Garmin a lectura
   acts: lista de actividades de Garmin. dias: resúmenes diarios. pesos: medidas de peso.
   Solo se toma lo que Garmin trae: si un dato falta, no se inventa. */
function actividad(a){
  const fecha = String(a.startTimeLocal || a.startTimeGMT || "").slice(0,10);
  const seg = n0(a.duration) || n0(a.elapsedDuration) || n0(a.movingDuration);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !seg) return null;
  const tipo = (a.activityType && (a.activityType.typeKey || a.activityType.parentTypeKey)) || a.activityName || "";
  const fcm = n0(a.averageHR), fcx = n0(a.maxHR), dist = n0(a.distance);
  return {id: a.activityId!=null ? String(a.activityId) : null, fecha,
    deporte: Conectividad.tipoSesion(tipo), dist: dist ? Math.round(dist) : 0, seg: Math.round(seg),
    fc_media: fcm ? Math.round(fcm) : null, fc_max: fcx ? Math.round(fcx) : null};
}
/* Garmin lo trae dentro de heartRate. Solo valen nombres de pulso en reposo: ni medias ni mínimos */
function reposo(d){
  for(const o of [d.heartRate, d]) if(o && typeof o==="object")
    for(const k of ["restingHeartRate","restingHeartRateValue","restingHeartRateInBeatsPerMinute","resting","restingValue"]) if(n0(o[k])) return n0(o[k]);
  return null;
}
function leer(acts, dias, pesos){
  const out = {actividades:[], perfil:{}};
  for(const a of lista(acts)){ const x = actividad(a); if(x) out.actividades.push(x); }
  /* pulso en reposo: el último día que lo traiga */
  const rep = lista(dias).map(d=>({f:String(d.calendarDate||"").slice(0,10), v:reposo(d)}))
                          .filter(d=>d.v && d.f).sort((a,b)=>a.f<b.f?-1:1);
  if(rep.length) out.perfil.fc_reposo = Math.round(rep[rep.length-1].v);
  /* peso: la última medida; Garmin lo da en gramos */
  const ps = [];
  for(const p of lista(pesos)){
    const m = p && p.latestWeight ? p.latestWeight : p;
    const g = m && n0(m.weight), f = m && String(m.calendarDate || p.summaryDate || "").slice(0,10);
    if(g && f) ps.push({f, kg: g>1000 ? g/1000 : g});
  }
  ps.sort((a,b)=>a.f<b.f?-1:1);
  if(ps.length) out.perfil.peso = Math.round(ps[ps.length-1].kg*10)/10;
  return out;
}

/* Junta las actividades nuevas con las ya guardadas, sin repetir y quitando las de más de 4 meses */
function mezclar(viejas, nuevas, hoy){
  const lim = menosDias(DIAS_PRIMERA, hoy ? new Date(hoy+"T12:00:00") : null), por = new Map();
  for(const a of (viejas||[]).concat(nuevas||[])){
    if(!a || a.fecha < lim) continue;
    por.set(a.id || (a.fecha+"|"+a.dist+"|"+a.seg), a);
  }
  return Array.from(por.values()).sort((a,b)=>a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0);
}

/* ---------------------------------------------------------------- red */
async function pide(d, ruta, opc){
  let r;
  vigente(d);
  try{ r = await fetch(PROXY + ruta, {...opc,credentials:"omit",cache:"no-store",
    redirect:"error",referrerPolicy:"no-referrer",signal:d.control.signal}); }
  catch(e){ throw new Error("Sin conexión con el intermediario. Revisa internet y su dirección."); }
  vigente(d);
  if(r.status===401 || r.status===403) { const e = new Error("Garmin no acepta la clave. Revisa que no haya caducado."); e.clave = true; throw e; }
  if(r.status===429) throw new Error("Garmin pide esperar un poco. Se volverá a intentar más tarde.");
  if(!r.ok) throw new Error("Garmin respondió con error "+r.status+".");
  return r;
}
async function token(d){
  if(d.token && d.tokenHasta && Date.now() < d.tokenHasta) return d.token;
  const r = await pide(d, RUTA.token, {method:"POST", headers:{Authorization:"ApiKey "+d.clave}});
  const tk = (await r.text()).trim();                  /* Garmin devuelve el acceso (JWT) como texto */
  if(!/^[\x21-\x7e]{1,8192}$/.test(tk)) throw new Error("Garmin no ha dado acceso.");
  d.token = tk; d.tokenHasta = Date.now() + 23*36e5;   /* dura 24 h: se renueva una hora antes */
  return tk;
}
async function json(d, ruta){
  let r;
  try{ r = await pide(d, ruta, {headers:{Authorization:"Bearer "+await token(d), Accept:"application/json"}}); }
  catch(e){                      /* el acceso guardado pudo caducar antes de tiempo: se pide otro una vez */
    if(!e.clave || !d.token) throw e;
    d.token = null; d.tokenHasta = null;
    r = await pide(d, ruta, {headers:{Authorization:"Bearer "+await token(d), Accept:"application/json"}});
  }
  const t = await r.text(); try{ return t ? JSON.parse(t) : null; }catch(e){ throw new Error("Garmin ha respondido algo que no se entiende."); }
}

/* Trae lo nuevo de Garmin. Devuelve {lectura, nuevas, total} o lanza un error con un texto para el usuario.
   lectura tiene todas las actividades guardadas (para recalcular métricas) y el perfil leído. */
/* si mientras tanto se desconectó o se cambió la clave, no se guarda nada de esta vuelta */
async function sincronizar(){
  const d = lee(); if(!d || !d.clave) throw new Error("Garmin no está conectado.");
  const hoy = iso(new Date());
  const desde = d.ultima ? menosDias(REPASO, d.ultima) : menosDias(DIAS_PRIMERA);
  d.intento = Date.now();
  try{
    let acts = [];
    for(let p=0; p<MAX_PAGINAS; p++){
      const hoja = lista(await json(d, RUTA.acts+"?start="+p*PAGINA+"&limit="+PAGINA+"&startDate="+desde+"&endDate="+hoy));
      acts = acts.concat(hoja); if(hoja.length < PAGINA) break;
    }
    let dias = null, pesos = null;
    try{ dias = await json(d, RUTA.dias+"?startDate="+menosDias(7)+"&endDate="+hoy); }catch(e){}   /* las actividades ya han llegado: la clave vale */
    try{ pesos = await json(d, RUTA.peso(menosDias(30), hoy)); }catch(e){}
    vigente(d);
    const l = leer(acts, dias, pesos);
    const antes = new Set((d.acts||[]).map(a=>a.id).filter(Boolean));
    const nuevas = l.actividades.filter(a=>!a.id || !antes.has(a.id)).length;
    d.acts = mezclar(d.acts, l.actividades, hoy);
    d.perfil = Object.assign({}, d.perfil, l.perfil);
    d.ultima = new Date().toISOString(); d.error = null;
    return {lectura:{actividades:d.acts.map(a=>Object.assign({}, a)), perfil:Object.assign({}, d.perfil)}, nuevas, total:d.acts.length};
  }catch(e){
    d.error = e.message || "No se pudo hablar con Garmin.";
    throw e;
  }
}

/* Actividades que aún no han pasado al Registro: desde el día de alta y sin repetir,
   aunque luego se borren del Historial. Devuelve lo que hay que añadir y sus ids;
   no guarda nada: quien la usa lo añade y después llama a marcar(). */
function pendientes(D){
  const d = lee(), out = {carrera:[], sesiones:[], ids:[]}; if(!d) return out;
  const ya = new Set(d.pasados||[]), aMano = l=>(l||[]).filter(x=>x.origen!=="reloj");
  const mano = {carrera:aMano(D.carrera), sesiones:aMano(D.sesiones)};
  let id = Date.now();
  for(const a of d.acts||[]){
    if(!a.id || a.fecha < d.alta || ya.has(a.id)) continue;
    out.ids.push(a.id);
    const n = Conectividad.aRegistro(Conectividad.sesionesCalendario([a]), mano);
    for(const c of n.carrera) if(!(D.carrera||[]).some(x=>x.f===c.f && x.km===c.km && x.min===c.min)) out.carrera.push(Object.assign(c, {id:id++}));
    for(const s of n.sesiones) if(!(D.sesiones||[]).some(x=>x.fecha===s.fecha && x.dur===s.dur)) out.sesiones.push(Object.assign(s, {id:id++}));
  }
  return out;
}
function marcar(ids){
  const d = lee(); if(!d || !ids.length) return;
  const vivos = new Set((d.acts||[]).map(a=>a.id));
  d.pasados = Array.from(new Set((d.pasados||[]).concat(ids))).filter(x=>vivos.has(x));
}

/* Al apuntar a mano: la entrada del reloj de ese día que más se parece, o null.
   Si hay varias, la más cercana en km (carrera) o en duración (fuerza). */
function parecida(reg, que, x){
  if(que==="carrera"){
    const dif = y=>Math.abs((y.km||0)-x.km);
    return (reg.carrera||[]).filter(y=>y.origen==="reloj" && y.f===x.f).sort((a,b)=>dif(a)-dif(b))[0] || null;
  }
  const dif = y=>Math.abs((y.dur||0)-(x.dur||0));
  return (reg.sesiones||[]).filter(y=>y.origen==="reloj" && y.fecha===x.fecha).sort((a,b)=>dif(a)-dif(b))[0] || null;
}
/* Pregunta si es la misma. Con un sí, quita la del reloj de reg (la escrita a mano la sustituye);
   con un no, se quedan las dos. No guarda: lo hace quien la llama, a la vez que añade x. */
function preguntaRepetida(reg, que, x){
  const y = parecida(reg, que, x); if(!y) return false;
  const n = v=>String(Math.round(v*10)/10).replace(".", ",");
  const txt = que==="carrera" ? "una carrera de "+n(y.km)+" km en "+n(y.min)+" min" : "una fuerza de "+n((y.dur||0)/60)+" min";
  if(!confirm("El reloj ya trajo "+txt+" ese día. ¿Es la misma?\n\nAceptar: se queda solo la tuya.\nCancelar: se guardan las dos.")) return false;
  const k = que==="carrera" ? "carrera" : "sesiones";
  reg[k] = reg[k].filter(z=>z!==y);
  if(que!=="carrera" && !(x.dur>0) && y.dur>0) x.dur = y.dur;      /* si no pusiste duración, vale la del reloj */
  return true;
}

/* Junta lo nuevo de Garmin con lo que ya había en reloj_v1 (archivos subidos), sin quitar nada */
function conLoLeido(viejo, nuevo){
  if(!viejo) return nuevo;
  /* la misma sesión en un archivo y en la API puede variar en segundos o metros */
  const casi = (a,b)=>a.fecha===b.fecha && a.tipo===b.tipo && Math.abs((a.km||0)-(b.km||0))<=0.2 && Math.abs(a.min-b.min)<=1;
  const nv = nuevo.sesiones||[];
  const usada = new Set();         /* una a una: cada sesión de Garmin sustituye como mucho a una */
  const quedan = (viejo.sesiones||[]).filter(x=>{ const i = nv.findIndex((y,k)=>!usada.has(k) && casi(x,y)); if(i<0) return true; usada.add(i); return false; });
  const sesiones = quedan.concat(nv).sort((a,b)=>a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0);
  const datos = Object.assign({}, viejo.datos, nuevo.datos), fx = Math.max((viejo.datos||{}).fc_max||0, (nuevo.datos||{}).fc_max||0);
  if(fx) datos.fc_max = fx;
  return {datos, sesiones, actividades:Math.max(sesiones.length, viejo.actividades||0)};
}

function conectar(proxy, clave){
  if(String(proxy||"").trim().replace(/\/+$/,"") !== PROXY) return "Intermediario de Garmin no autorizado.";
  clave = String(clave||"").trim();
  if(!/^[\x21-\x7e]{10,8192}$/.test(clave)) return "Revisa la clave personal.";
  const anterior = sesion;
  desconectar();
  const misma = anterior && anterior.clave===clave;
  sesion = {alta:misma ? anterior.alta : iso(new Date()), ultima:null, clave, control:new AbortController(),
    acts:misma ? anterior.acts : [], perfil:misma ? anterior.perfil : {}, pasados:misma ? anterior.pasados : []};
  return null;
}
function desconectar(){
  const anterior = sesion;
  sesion = null;
  if(anterior) anterior.control.abort();
}
if(typeof window!=="undefined") {
  window.addEventListener("pagehide",desconectar);
  window.addEventListener("pageshow",e=>{ if(e.persisted) location.reload(); });
}

return {KEY, PROXY, avisoLocal, CADA_MIN, lee:estado, conectado, toca, leer, mezclar, sincronizar, pendientes, marcar, conLoLeido, parecida, preguntaRepetida, conectar, desconectar};
})();
if(typeof window!=="undefined") window.Garmin = Garmin;      /* El entreno (menu/a4.js) también pregunta por las repetidas */
if(typeof module!=="undefined") module.exports = Garmin;
