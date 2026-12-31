// Registro al estilo Hevy. Los datos del plan (R) los genera menu/payload_registro.py;
// aquí solo se pinta, se guarda en el navegador y se dibujan las gráficas.
const KEY = "registro_v1";
const MES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const CHECK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const RELOJ = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></svg>';

const el = (t,c,x)=>{const n=document.createElement(t); if(c)n.className=c; if(x!==undefined)n.textContent=x; return n;};
const nf = (n,d)=>Number(n).toLocaleString("es-ES",{maximumFractionDigits:d===undefined?1:d});
const num = v=>{ const x=parseFloat(String(v).replace(",",".")); return isFinite(x)?x:null; };

// ---------------------------------------------------------------- almacenamiento
// «inicio» es la fecha en la que empezaste el ciclo, la única que hay en todo el
// sistema. De ella salen la semana y el bloque que te toca. Si algún día paras,
// no hace falta ningún ajuste aparte: mueves la fecha de inicio hacia delante
// tantas semanas como hayas estado fuera y todo vuelve a cuadrar.
function vacio(){ return {v:1, inicio:null, sesiones:[], peso:[], carrera:[], activa:null}; }
function cargaDatos(){
  try{ const t=localStorage.getItem(KEY); if(t){ const d=JSON.parse(t); if(d && d.v===1) return Object.assign(vacio(), d); } }catch(e){}
  return vacio();
}
let D = cargaDatos();
function guarda(){
  try{ localStorage.setItem(KEY, JSON.stringify(D)); window.dispatchEvent(new CustomEvent("gd:peso")); }
  catch(e){ aviso("No se ha podido guardar: el navegador tiene el almacenamiento lleno o bloqueado."); }
}
let avisoT = null;
function aviso(txt){
  const a = document.getElementById("r-aviso");
  a.textContent = txt; a.hidden = false;
  clearTimeout(avisoT); avisoT = setTimeout(()=>{ a.hidden = true; }, 2600);
}

// ---------------------------------------------------------------- fechas
const z2 = n=>String(n).padStart(2,"0");
const iso = d=>d.getFullYear()+"-"+z2(d.getMonth()+1)+"-"+z2(d.getDate());
const hoy = ()=>iso(new Date());
const deIso = s=>{ const [a,m,d]=s.split("-").map(Number); return new Date(a,m-1,d); };
const corta = s=>{ const d=deIso(s); return d.getDate()+" "+MES[d.getMonth()]; };
const lunes = s=>{ const d=deIso(s); d.setDate(d.getDate()-(d.getDay()+6)%7); return iso(d); };
// Semana del ciclo en la que cae una fecha, contando desde la fecha de inicio.
// null = todavía no has puesto fecha. Menor que 1 = aún no has empezado. Mayor
// que R.semanas = ciclo terminado.
function semanaDe(s){
  if(!D.inicio) return null;
  const a = deIso(lunes(D.inicio)).getTime(), b = deIso(lunes(s)).getTime();
  return Math.round((b-a)/6048e5) + 1;
}
// Bloque que toca en esa fecha, o null si no se puede saber (sin fecha de inicio
// o ciclo terminado). Al terminar no encadena otro ciclo solo: eliges tú.
function faseDe(s){
  const ks = Object.keys(R.fases), w = semanaDe(s);
  if(w===null) return null;
  if(w < 1) return ks[0];
  for(const k of ks){ const f=R.fases[k]; if(w>=f.s0 && w<=f.s1) return k; }
  return null;
}
// Para lo que necesita un bloque sí o sí: el de hoy, y si no se sabe, el que
// tengas elegido a mano.
function faseHoy(){ return faseDe(hoy()) || selFase || Object.keys(R.fases)[0]; }
// v2.6: semana con aviso aplicado de repetir o reentrada: no se sube carga, una serie menos y RIR +1
function marcaSemana(){
  const lun = lunes(hoy()); let m = null;
  (Array.isArray(D.ajustes) ? D.ajustes : []).forEach(a=>{
    if(a && !a.deshecho && (a.que==="repetir" || a.que==="reentrada") && /^\d{4}-\d{2}-\d{2}$/.test(a.f||"") && lunes(a.f)===lun) m = (m==="reentrada" ? m : a.que);
  });
  return m;
}
const TXT_MARCA = ()=>{ const m = marcaSemana(); return m ? (m==="reentrada" ? "Reentrada" : "Repetir cargas")+": no subas peso, una serie menos, RIR +1." : null; };
const txtSeries = n=>n+(n===1 ? " serie" : " series");
function lineaMarca(){ const t = TXT_MARCA(); if(!t) return null; const p = el("p","nota",t); p.style.color = "var(--amber)"; p.style.fontWeight = "700"; return p; }
function esqAj(f, t){
  const p = f.esquema[t];
  return marcaSemana() ? [Math.max(1, p[0]-1), p[1], String(p[2]).replace(/\d+/g, n=>String(+n+1))] : p;
}
// v3.9.4: las sesiones pueden cambiar de día (menu/modulos.js). semana(fecha) es el plan de esa semana
// (cada sesión en su día, que puede ser cualquiera); diaDe devuelve el índice en R.dias de la sesión
// que cae ese día, o null.
const semana = s=>MODULOS.aplicar(R.dias, MODULOS.lee(), s);
const idxCod = cod=>R.dias.findIndex(x=>x.cod===cod);
function diaDe(s){ const d = MODULOS.enDia(semana(s), (deIso(s).getDay()+6)%7); return d ? idxCod(d.cod) : null; }
// v3.9.5: rutina propia y tiempos de la pestaña El entreno (rutina_v1, aquí solo se lee)
function leeRut(){ try{ return RUTINA.valida(JSON.parse(localStorage.getItem("rutina_v1"))); }catch(e){ return RUTINA.vacia(); } }
// Primero el orden de la semana (MODULOS) y encima tu rutina
function diasEf(s){ const b = semana(s); try{ return RUTINA.aplicar(b, leeRut()); }catch(e){ return b; } }
// Pauta [series, reps, RIR]: la de la rutina propia si la hay, con el mismo ajuste de marca
function pautaDe(f, t, propia){
  if(!propia) return esqAj(f, t);
  return marcaSemana() ? [Math.max(1, propia[0]-1), propia[1], String(propia[2]).replace(/\d+/g, n=>String(+n+1))] : propia;
}
// La pauta de un ejercicio del entreno en curso (D.activa no la guarda)
function pautaActiva(f, e){
  const d = diasEf(D.activa.fecha || hoy()).find(x=>x.cod===D.activa.dia);
  const x = d && d.propia && d.ej.find(y=>y[0]===e.t && y[1]===e.n);
  return pautaDe(f, e.t, x && x[2]);
}
// Descanso en segundos: el que hayas puesto para ese día y, si no, el del plan
function descansoDe(t){
  const x = D.activa && leeRut().tiempos[D.activa.dia];
  return (x && x.desc && x.desc[t]) || R.descanso[t];
}
function fmtDur(seg){
  seg = Math.max(0, Math.floor(seg));
  const h=Math.floor(seg/3600), m=Math.floor(seg%3600/60), s=seg%60;
  return h ? h+"h "+m+"min" : m ? m+"min "+s+"s" : s+"s";
}
const fmtMS = s=>Math.floor(s/60)+":"+z2(s%60);
const fmtDesc = s=>s%60 ? Math.floor(s/60)+"min "+s%60+"s" : (s/60)+"min";
function ritmo(km, min){ if(!(km>0) || !(min>0)) return "-"; const s=Math.round(min*60/km); return fmtMS(s)+"/km"; }

// ---------------------------------------------------------------- cálculos
function e1rm(kg, reps){
  if(!(reps>0) || !(kg>0)) return 0;
  const ep = kg*(1+reps/30);
  if(reps>10) return ep;
  return (ep + kg/(1.0278-0.0278*reps))/2;
}
function pesoEn(s){
  let p = null;
  D.peso.forEach(x=>{ if(x.f<=s && (!p || x.f>p.f)) p=x; });
  return p ? p.kg : R.peso;
}
const corporal = n=>!!(R.ej[n] && R.ej[n].corporal);
const carga = (n,kg,fecha)=>corporal(n) ? pesoEn(fecha)+(kg||0) : (kg||0);
const cuenta = s=>s.tipo!=="C";
function volumen(ses){
  let v=0; (ses.ej||[]).forEach(e=>e.series.filter(cuenta).forEach(s=>{ v+=(s.kg||0)*(s.reps||0); })); return v;
}
function nSeries(ses){ let n=0; (ses.ej||[]).forEach(e=>{ n+=e.series.filter(cuenta).length; }); return n; }
function mejor1rm(n){
  let b=0;
  D.sesiones.forEach(ses=>(ses.ej||[]).forEach(e=>{ if(e.n===n) e.series.filter(cuenta).forEach(s=>{ b=Math.max(b, e1rm(carga(n,s.kg,ses.fecha),s.reps)); }); }));
  return b;
}
function anterior(n){
  for(let i=D.sesiones.length-1;i>=0;i--){
    const e = (D.sesiones[i].ej||[]).find(x=>x.n===n);
    if(e && e.series.length) return e.series;
  }
  return null;
}
function txtSerie(n, s){
  if(corporal(n)) return (s.kg ? "+"+nf(s.kg)+"kg " : "")+"× "+s.reps;
  return nf(s.kg)+"kg × "+s.reps;
}

// ---------------------------------------------------------------- navegación
const VISTAS = [["entrenar","Entrenar"],["cuerpo","Peso y carrera"],["progreso","Progreso"],["historial","Historial"],["reloj","Reloj"]];
// v3.7: una sola instancia sirve a dos pestañas de la barra: «registro» (entrenar, peso y carrera)
// y «usuario» (perfil, progreso, historial y reloj). La navegación avisa con el evento gd:modo.
const VISTAS_MODO = {registro:["entrenar","cuerpo"], usuario:["progreso","historial","reloj"]};
const VISTA_KEY = {registro:"reg_vista", usuario:"usr_vista"};
const USR_KEY = "usuario_v1";
let modo = "registro", vista = "entrenar";
try{ if(localStorage.getItem("app_sec")==="usuario") modo = "usuario"; }catch(e){}
function cargaVista(){
  const ok = VISTAS_MODO[modo]; let v = null;
  try{ v = localStorage.getItem(VISTA_KEY[modo]); }catch(e){}
  vista = ok.includes(v) ? v : ok[0];
  if(modo==="registro" && D.activa) vista = "entrenar";
}
cargaVista();
const usrLee = ()=>{ try{ const u = JSON.parse(localStorage.getItem(USR_KEY)); return u && typeof u==="object" ? {nombre:String(u.nombre||""), correo:String(u.correo||"")} : {nombre:"", correo:""}; }catch(e){ return {nombre:"", correo:""}; } };
let editaPerfil = false, verTodas = false;

function pintaTabs(){
  const b = document.getElementById("r-tabs"); b.replaceChildren();
  VISTAS.filter(x=>VISTAS_MODO[modo].includes(x[0])).forEach(([k,t])=>{
    const c = el("button","chip",t);
    c.setAttribute("role","tab"); c.setAttribute("aria-selected", k===vista?"true":"false");
    c.addEventListener("click", ()=>{ vista=k; try{ localStorage.setItem(VISTA_KEY[modo],k); }catch(e){} render(); });
    b.append(c);
  });
}
// Tarjeta de perfil de la pestaña Usuario: nombre y correo solo se guardan en este móvil
function pintaPerfil(){
  const box = document.getElementById("r-perfil"); box.replaceChildren();
  box.hidden = modo!=="usuario" || (actividadDia && vista!=="cuenta");
  if(box.hidden) return;
  const u = usrLee(), c = el("div","r-card u-perfil");
  const cab = el("div","u-cab");
  const ini = (u.nombre.trim() || u.correo.trim() || "").charAt(0).toUpperCase();
  const dt = el("div"); dt.append(el("b",null,u.nombre.trim() || "Tu perfil"), el("span",null,u.correo.trim() || "Sin correo"));
  if(ini || !actividadDia) cab.append(el("div","u-ini",ini || "?"));
  cab.append(dt);
  c.append(cab);
  if(editaPerfil){
    const w = el("div","r-form");
    const ln = el("label","ancho","Nombre"), n = el("input"); n.value = u.nombre; n.maxLength = 40; n.autocomplete = "name"; ln.append(n);
    const lc = el("label","ancho","Correo"), m = el("input"); m.type = "email"; m.inputMode = "email"; m.value = u.correo; m.maxLength = 80; m.autocomplete = "email"; lc.append(m);
    const ok = el("button","r-btn","Guardar"), no = el("button","r-btn sec","Cancelar");
    ok.addEventListener("click", ()=>{
      const nv = n.value.trim(), mv = m.value.trim();
      if(mv && !/^\S+@\S+\.\S+$/.test(mv)){ aviso("Ese correo no parece correcto."); return; }
      try{ if(nv || mv) localStorage.setItem(USR_KEY, JSON.stringify({nombre:nv, correo:mv})); else localStorage.removeItem(USR_KEY); }
      catch(e){ aviso("No se ha podido guardar."); return; }
      editaPerfil = false; render(); aviso("Perfil guardado");
    });
    no.addEventListener("click", ()=>{ editaPerfil = false; render(); });
    const dos = el("div","r-dos ancho"); dos.append(ok, no);
    w.append(ln, lc, dos); c.append(w);
  } else {
    const b = el("button","r-btn sec", (u.nombre||u.correo) ? "Editar" : "Añadir nombre y correo");
    b.addEventListener("click", ()=>{ editaPerfil = true; render(); });
    c.append(b);
  }
  c.append(el("p","nota","Estos datos se guardan en este dispositivo."));
  box.append(c);
  if(actividadDia) return;
  box.append(tarjetaUso());
  const km = D.carrera.reduce((a,x)=>a+(x.km||0),0);
  const ult = D.peso.length ? D.peso[D.peso.length-1].kg : null;
  const st = el("div","r-stats");
  [[String(D.sesiones.length),"Entrenos"],[nf(km)+" km","Corridos"],[ult===null?"-":nf(ult)+" kg","Último peso"]].forEach(([v,k])=>{
    const d=el("div"); d.append(el("span","v",v), el("span","k",k)); st.append(d);
  });
  box.append(st);
}
// v3.9.4: entreno y dieta, o solo una de las dos (la barra oculta lo que no uses)
function tarjetaUso(){
  const c = el("div","r-card"), mod = MODULOS.lee();
  c.append(el("h3",null,"Qué usas"));
  [["ambos","Entreno y dieta"],["entreno","Solo entreno"],["dieta","Solo dieta"]].forEach(([k,t])=>{
    const b = el("button","r-btn full"+(mod.uso===k ? "" : " sec"), t); b.type = "button";
    b.setAttribute("aria-pressed", mod.uso===k ? "true":"false");
    b.addEventListener("click", ()=>{
      if(!MODULOS.guarda(MODULOS.conUso(MODULOS.lee(), k))){ aviso("No se ha podido guardar."); return; }
      window.dispatchEvent(new CustomEvent("gd:modulos"));
    });
    c.append(b);
  });
  return c;
}
function guias(box){
  const c = el("div","r-card u-guias");
  c.append(el("h3",null,"Guías"));
  [["teoria","La teoría"],["info","Cómo funciona"]].forEach(([id,t])=>{
    const b = el("button","u-fila"); b.type = "button"; b.setAttribute("data-ir", id);
    b.append(el("span",null,t), el("i",null,"›"));
    c.append(b);
  });
  box.append(c);
}
// ---------------------------------------------------------------- fecha de inicio
function pintaInicio(){
  const i = document.getElementById("r-ini"), s = document.getElementById("r-sem");
  if(i.value !== (D.inicio || "")) i.value = D.inicio || "";
  const w = semanaDe(hoy());
  s.classList.remove("fin");
  if(w === null){ s.textContent = ""; }
  else if(w < 1){ s.textContent = "Empiezas en " + (1-w) + (1-w===1 ? " semana" : " semanas"); }
  else if(w > R.semanas){ s.textContent = "Ciclo terminado, elige bloque"; s.classList.add("fin"); }
  else { s.textContent = "Semana " + w + " de " + R.semanas + ", " + String(faseDe(hoy())).replace(/^F/,"B"); }
}
document.getElementById("r-ini").addEventListener("change", function(){
  D.inicio = this.value || null;
  guarda(); selFase = null; render();
  aviso(D.inicio ? "Fecha de inicio guardada" : "Fecha de inicio borrada");
});

function render(){
  pintaTabs(); paraReloj(); pintaInicio(); pintaPerfil();
  document.getElementById("r-inicio-p").hidden = actividadDia ? vista!=="cuenta" : modo!=="usuario";
  document.getElementById("r-tabs").hidden = !!actividadDia;
  document.getElementById("r-pie").hidden = !(modo==="usuario" && vista==="progreso");
  const box = document.getElementById("r-vista"); box.replaceChildren(); garTecleo = false;
  if(vista==="cuenta") return;
  ({entrenar:vEntrenar, cuerpo:vCuerpo, progreso:vProgreso, historial:vHistorial, reloj:vReloj})[vista](box);
  if(modo==="usuario" && !actividadDia) guias(box);
}
window.addEventListener("gd:rutina", ()=>render());
document.addEventListener("gd:modo", e=>{
  const m = e.detail==="usuario" ? "usuario" : "registro";
  if(m===modo) return;
  modo = m; editaPerfil = false; cargaVista(); render();
});

// ---------------------------------------------------------------- entrenar
let selFase = null, selDia = null, resumen = null;
let actividadDia=null;
function usarHoy(cod){
  if(!actividadDia || window.GD.entreno.dia(hoy()).cod===cod) return true;
  if(actividadDia.elegir(cod)) return true;
  aviso("No se pudo guardar la actividad de hoy.");
  return false;
}

function vEntrenar(box){
  if(D.activa){ vSesion(box); return; }
  if(resumen) box.append(tarjetaResumen(resumen));
  const h = hoy();
  const prevista=actividadDia && window.GD.entreno.dia(h);
  if(prevista && selDia===null && !prevista.cod){
    const c=el("div","r-card");
    c.append(el("h3",null,prevista.n||"Descanso"),el("p","nota",[prevista.dur,prevista.sub].filter(Boolean).join(" · ") || "Hoy no hay sesión programada."));
    const cambiar=el("button","r-btn full","Cambiar actividad");
    cambiar.addEventListener("click",()=>document.dispatchEvent(new Event("gd:editarActividad")));
    c.append(cambiar);
    if(prevista.actividad==="carrera") c.append(formCarrera("Rodaje"));
    box.append(c);return;
  }
  if(selFase===null) selFase = faseHoy();
  if(selDia===null){ const d=diaDe(h); selDia = d===null ? 0 : d; }
  const f = R.fases[selFase], sem = diasEf(h), d = sem.find(x=>x.cod===R.dias[selDia].cod);

  const card = el("div","r-card");
  card.append(el("p","eyebrow","Bloque"));
  const fc = el("div","chips");
  Object.keys(R.fases).forEach(k=>{
    const c = el("button","chip sm",k.replace(/^F/,"B")+": "+R.fases[k].n);
    c.setAttribute("aria-selected", k===selFase?"true":"false");
    c.addEventListener("click", ()=>{ selFase=k; render(); });
    fc.append(c);
  });
  card.append(fc, el("p","eyebrow","Día"));
  const dg = el("div","r-dias");
  sem.forEach(x=>{
    const i = idxCod(x.cod);
    const b = el("button","dia-btn");
    b.setAttribute("aria-selected", i===selDia?"true":"false");
    b.append(el("span",null,x.dia.slice(0,3)), el("small",null, x.tipo==="fuerza" ? x.n : x.tipo==="descanso" ? "Libre" : "Carrera"));
    b.addEventListener("click", ()=>{ selDia=i; render(); });
    dg.append(b);
  });
  card.append(dg);
  const w = semanaDe(h);
  if(w !== null && w > R.semanas)
    card.append(el("p","nota","Has terminado las "+R.semanas+" semanas del ciclo. Elige arriba con qué bloque sigues; si quieres empezar otro ciclo entero, pon la fecha de inicio de hoy."));
  if(!prevista && diaDe(h)===null) card.append(el("p","nota",((deIso(h).getDay()+6)%7 >= 5 ? "Hoy es fin de semana y el plan no entrena." : "Hoy no toca ninguna sesión.")+" Si aun así vas a recuperar una sesión, elige cuál."));

  const otra=prevista && prevista.cod!==d.cod;
  card.append(el("h3",null,(prevista&&!otra?"Hoy":d.dia)+": "+d.n), el("p","nota",d.sub));
  if(otra && d.tipo!=="descanso"){
    const elegir=el("button","r-btn sec full","Usar hoy");
    elegir.addEventListener("click",()=>{ if(usarHoy(d.cod)){render();aviso("Actividad de hoy actualizada");} });
    card.append(elegir);
  }
  if(d.tipo==="fuerza"){
    const lm = lineaMarca(); if(lm) card.append(lm);
    const l = el("div","r-prev");
    d.ej.forEach(([t,n,x])=>{ const p=pautaDe(f,t,x); const r=el("div"); r.append(el("span",null,n), el("b",null,p[0]+" × "+p[1])); l.append(r); });
    if(d.tabata && R.tabatas[d.tabata]){ const r=el("div"); r.append(el("span",null,"Abdominales, "+R.tabatas[d.tabata]), el("b",null,"8 × 20 s")); l.append(r); }
    card.append(l);
    const b = el("button","r-btn full","Empezar entreno");
    b.addEventListener("click", ()=>empezar(selFase, selDia));
    card.append(b);
  } else if(d.tipo==="descanso"){
    card.append(el("p",null,"Día libre"));
  } else {
    card.append(el("p",null, d.texto || (d.cod==="M" ? f.mar : f.jue)));
    card.append(formCarrera(d.propia ? (/tirada/i.test(d.n) ? "Tirada larga" : "Rodaje") : d.cod==="M" ? "Calidad" : "Tirada larga",d.cod));
  }
  box.append(card);
  if(D.sesiones.length){
    const u = D.sesiones[D.sesiones.length-1];
    box.append(el("p","nota","Último entreno: "+corta(u.fecha)+", "+(u.nombre||"Fuerza")+(nSeries(u) ? ", "+nf(volumen(u),0)+" kg, "+txtSeries(nSeries(u)) : "")));
  }
}

function empezar(fk, di){
  const d = diasEf(hoy()).find(x=>x.cod===R.dias[di].cod), f = R.fases[fk];
  if(!d || d.tipo==="descanso") return;
  if(!usarHoy(d.cod)) return;
  D.activa = {
    id: Date.now(), inicio: Date.now(), fecha: hoy(), fase: fk, dia: d.cod, nombre: (actividadDia?["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"][new Date().getDay()]:d.dia)+": "+d.n,
    abd: d.tabata && R.tabatas[d.tabata] ? {n:R.tabatas[d.tabata], hecha:false} : null,
    ej: d.ej.map(([t,n,x])=>({ n, t, notas:"",
      series: Array.from({length:pautaDe(f,t,x)[0]}, ()=>({kg:"", reps:"", tipo:"N", hecha:false})) }))
  };
  resumen = null; guarda(); render(); window.scrollTo(0,0);
}

let refs = {}, reloj = null;
function arrancaReloj(){
  paraReloj();
  const t = ()=>{ if(D.activa && refs.dur) refs.dur.textContent = fmtDur((Date.now()-D.activa.inicio)/1000); };
  t(); reloj = setInterval(t, 1000);
}
function paraReloj(){ clearInterval(reloj); reloj = null; }
function actualizaTop(){
  if(!D.activa || !refs.vol) return;
  let v=0, n=0;
  D.activa.ej.forEach(e=>e.series.forEach(s=>{ if(s.hecha && cuenta(s)){ n++; v+=(num(s.kg)||0)*(num(s.reps)||0); } }));
  refs.vol.textContent = nf(v,0)+" kg"; refs.ser.textContent = String(n);
}

function vSesion(box){
  const a = D.activa, f = R.fases[a.fase];
  refs = {};
  const top = el("div","r-top");
  const cel = (k,id,cls)=>{ const d=el("div"); d.append(el("div","k",k)); const v=el("div","v"+(cls?" "+cls:"")); refs[id]=v; d.append(v); return d; };
  top.append(cel("Duración","dur","acc"), cel("Volumen","vol"), cel("Series","ser"));
  const fin = el("button","r-btn","Terminar"); fin.addEventListener("click", terminar);
  const x = el("button","r-x","✕"); x.title = "Descartar entreno"; x.setAttribute("aria-label","Descartar entreno");
  x.addEventListener("click", ()=>{
    if(confirm("¿Descartar este entreno? Se pierde todo lo apuntado.")){ D.activa=null; guarda(); paraDescanso(); render(); }
  });
  top.append(fin, x);
  box.append(top, el("h2","r-tit",a.nombre), el("p","nota",a.fase.replace(/^F/,"B")+": "+f.n+", "+corta(a.fecha)));
  { const lm = lineaMarca(); if(lm) box.append(lm); }
  a.ej.forEach(e=>box.append(bloqueEj(e, f)));
  if(a.abd){
    const ab = el("div","r-abd");
    const t = el("div"); t.append(el("b",null,"Abdominales"), el("p","nota",a.abd.n+", tabata 20-20, 8 rondas"));
    const ok = el("button","r-ok"); ok.innerHTML = CHECK; ok.style.width="44px";
    if(a.abd.hecha){ ok.style.background="var(--accent)"; ok.style.color="#FFFFFF"; }
    ok.addEventListener("click", ()=>{ a.abd.hecha=!a.abd.hecha; guarda(); render(); });
    ab.append(t, ok); box.append(ab);
  }
  const fin2 = el("button","r-btn full","Terminar entreno"); fin2.style.marginTop="18px";
  fin2.addEventListener("click", terminar); box.append(fin2);
  actualizaTop(); arrancaReloj();
}

function bloqueEj(e, f){
  const p = pautaActiva(f, e), ant = anterior(e.n) || [], cor = corporal(e.n);
  const minReps = String(p[1]).split("-")[0];
  const w = el("div","r-ej");
  w.append(el("h3",null,e.n));
  const meta = el("div","r-meta");
  meta.append(el("span","r-tier", e.t==="TF" ? "Fijo" : e.t), el("span","r-obj", p[0]+" × "+p[1]+", "+p[2]));
  w.append(meta);
  if(R.ej[e.n] && R.ej[e.n].cue) w.append(el("p","r-cue",R.ej[e.n].cue));
  const notas = el("textarea","r-notas"); notas.rows=1; notas.placeholder="Agregar notas aquí…"; notas.value=e.notas;
  notas.addEventListener("input", ()=>{ e.notas=notas.value; guarda(); });
  w.append(notas);
  const ds = el("p","r-desc"); ds.innerHTML = RELOJ; ds.append(document.createTextNode("Descanso: "+fmtDesc(descansoDe(e.t))));
  w.append(ds);
  const hd = el("div","r-fila r-hd");
  ["Serie","Anterior", cor ? "+kg" : "kg","Reps"].forEach(t=>hd.append(el("span",null,t)));
  const hc = el("span"); hc.innerHTML = CHECK; hd.append(hc);
  w.append(hd);
  let n = 0;
  e.series.forEach((s,si)=>{ if(s.tipo!=="C") n++; w.append(filaSerie(e, s, s.tipo==="C" ? "C" : s.tipo==="F" ? "F" : String(n), ant[si], minReps, cor)); });
  const acc = el("div","r-acc");
  const add = el("button","r-btn sec","+ Agregar serie");
  add.addEventListener("click", ()=>{ e.series.push({kg:"",reps:"",tipo:"N",hecha:false}); guarda(); render(); });
  const qu = el("button","r-btn sec","Quitar");
  qu.addEventListener("click", ()=>{ if(e.series.length){ e.series.pop(); guarda(); render(); } });
  acc.append(add, qu); w.append(acc);
  return w;
}

function filaSerie(e, s, etiqueta, a, minReps, cor){
  const f = el("div","r-fila"+(s.hecha?" hecha":""));
  const nb = el("button","r-num "+s.tipo, etiqueta);
  nb.title = "Toca para cambiar: normal, calentamiento (C) o al fallo (F)";
  nb.addEventListener("click", ()=>{ s.tipo = s.tipo==="N" ? "C" : s.tipo==="C" ? "F" : "N"; guarda(); render(); });
  const an = el("span","r-ant", a ? txtSerie(e.n, a) : "-");
  const kg = el("input","r-in"); kg.inputMode="decimal"; kg.value=s.kg; kg.setAttribute("aria-label","kg");
  kg.placeholder = a ? nf(a.kg) : (cor ? "0" : "kg");
  const rp = el("input","r-in"); rp.inputMode="numeric"; rp.value=s.reps; rp.setAttribute("aria-label","repeticiones");
  rp.placeholder = a ? String(a.reps) : minReps;
  kg.addEventListener("input", ()=>{ s.kg=kg.value; guarda(); actualizaTop(); });
  rp.addEventListener("input", ()=>{ s.reps=rp.value; guarda(); actualizaTop(); });
  const ok = el("button","r-ok"); ok.innerHTML = CHECK; ok.setAttribute("aria-label","Serie hecha");
  ok.addEventListener("click", ()=>{
    if(!s.hecha){
      if(s.kg===""){
        if(kg.placeholder==="kg"){ aviso("Pon los kilos antes de marcar la serie."); kg.focus(); return; }
        s.kg = kg.placeholder;
      }
      if(s.reps==="") s.reps = rp.placeholder;
      if(!(num(s.reps)>0)){ aviso("Pon las repeticiones antes de marcar la serie."); rp.focus(); return; }
      kg.value = s.kg; rp.value = s.reps;
    }
    s.hecha = !s.hecha; f.classList.toggle("hecha", s.hecha); guarda(); actualizaTop();
    if(s.hecha) empiezaDescanso(descansoDe(e.t));
  });
  f.append(nb, an, kg, rp, ok);
  return f;
}

function terminar(){
  const a = D.activa;
  const ej = a.ej.map(e=>({ n:e.n, t:e.t, notas:e.notas.trim(),
    series: e.series.filter(s=>s.hecha).map(s=>({kg:num(s.kg)||0, reps:num(s.reps)||0, tipo:s.tipo})) }))
    .filter(e=>e.series.length);
  if(!ej.length && !(a.abd && a.abd.hecha)){
    if(!confirm("No has marcado ninguna serie. ¿Cerrar el entreno sin guardar nada?")) return;
    D.activa = null; guarda(); paraDescanso(); render(); return;
  }
  const ses = {id:a.id, fecha:a.fecha, fase:a.fase, dia:a.dia, nombre:a.nombre,
               dur:Math.round((Date.now()-a.inicio)/1000), ej, abd: a.abd ? a.abd.hecha : null};
  const recs = [];
  ej.forEach(e=>{
    const antes = mejor1rm(e.n);
    const ahora = Math.max(0, ...e.series.filter(cuenta).map(s=>e1rm(carga(e.n,s.kg,ses.fecha), s.reps)));
    if(antes>0 && ahora>antes+0.05) recs.push({n:e.n, ahora, antes});
  });
  Garmin.preguntaRepetida(D, "fuerza", ses);
  D.sesiones.push(ses);
  D.sesiones.sort((x,y)=>x.fecha<y.fecha ? -1 : x.fecha>y.fecha ? 1 : x.id-y.id);
  D.activa = null; guarda(); paraDescanso();
  resumen = {ses, recs}; render(); window.scrollTo(0,0);
}

function tarjetaResumen(r){
  const c = el("div","r-card");
  c.append(el("h3",null,"Entreno guardado, "+r.ses.nombre));
  const st = el("div","r-stats");
  [[fmtDur(r.ses.dur),"Duración"],[nf(volumen(r.ses),0)+" kg","Volumen"],[String(nSeries(r.ses)),"Series"]].forEach(([v,k])=>{
    const d=el("div"); d.append(el("span","v",v), el("span","k",k)); st.append(d);
  });
  c.append(st);
  r.recs.forEach(x=>c.append(el("p","r-rec","Récord en "+x.n+": 1RM estimado "+nf(x.ahora)+" kg (antes "+nf(x.antes)+")")));
  const b = el("button","r-btn sec","Cerrar"); b.addEventListener("click", ()=>{ resumen=null; render(); });
  c.append(b);
  return c;
}

// ---------------------------------------------------------------- descanso
let descFin = 0, descTotal = 0, descT = null;
function empiezaDescanso(seg){
  descTotal = seg; descFin = Date.now()+seg*1000; pintaDescanso();
  if(!descT) descT = setInterval(pintaDescanso, 250);
}
function pintaDescanso(){
  const r = Math.ceil((descFin-Date.now())/1000);
  if(r<=0){
    paraDescanso();
    try{ if(navigator.vibrate) navigator.vibrate([250,120,250]); }catch(e){}
    aviso("Descanso terminado");
    return;
  }
  document.getElementById("r-descanso").hidden = false;
  document.getElementById("r-desc-t").textContent = fmtMS(r);
  document.getElementById("r-desc-bar").style.width = Math.min(100, 100*r/descTotal)+"%";
}
function paraDescanso(){ clearInterval(descT); descT = null; document.getElementById("r-descanso").hidden = true; }

// ---------------------------------------------------------------- peso y carrera
function formCarrera(tipoDef,cod=null){
  const w = el("div","r-form");
  const campo = (t,inp,ancho)=>{ const l=el("label",ancho?"ancho":null,t); l.append(inp); w.append(l); return inp; };
  const f = campo("Fecha", el("input")); f.type="date"; f.value=hoy();
  const tp = campo("Tipo", el("select"));
  ["Rodaje","Calidad","Tirada larga","Test 5 km"].forEach(x=>{ const o=el("option",null,x); o.value=x; if(x===tipoDef) o.selected=true; tp.append(o); });
  const km = campo("Km", el("input")); km.inputMode="decimal"; km.placeholder="8,2";
  const mi = campo("Minutos", el("input")); mi.inputMode="decimal"; mi.placeholder="52";
  const b = el("button","r-btn ancho","Guardar carrera");
  b.addEventListener("click", ()=>{
    const k=num(km.value), m=num(mi.value);
    if(!(k>0) || !(m>0)){ aviso("Pon los km y los minutos."); return; }
    if(cod && (!f.value || f.value===hoy()) && !usarHoy(cod)) return;
    const nueva = {id:Date.now(), f:f.value||hoy(), tipo:tp.value, km:k, min:m};
    Garmin.preguntaRepetida(D, "carrera", nueva);
    D.carrera.push(nueva);
    D.carrera.sort((x,y)=>x.f<y.f?-1:x.f>y.f?1:0);
    guarda(); aviso("Carrera guardada, "+ritmo(k,m)); render();
  });
  w.append(b);
  return w;
}

function vCuerpo(box){
  const h = hoy(), fk = faseHoy(), f = R.fases[fk];
  const c = el("div","r-card");
  c.append(el("h3",null,"Peso corporal"));
  const w = el("div","r-form");
  const lf = el("label",null,"Fecha"); const fi = el("input"); fi.type="date"; fi.value=h; lf.append(fi);
  const lk = el("label",null,"Kg"); const ki = el("input"); ki.inputMode="decimal"; ki.placeholder=nf(pesoEn(h)); lk.append(ki);
  const b = el("button","r-btn ancho","Guardar peso");
  b.addEventListener("click", ()=>{
    const kg = num(ki.value);
    if(!(kg>30 && kg<250)){ aviso("Ese peso no parece correcto."); return; }
    const fe = fi.value || h;
    D.peso = D.peso.filter(x=>x.f!==fe); D.peso.push({f:fe, kg});
    D.peso.sort((x,y)=>x.f<y.f?-1:1); ki.value = ""; guarda(); aviso("Peso guardado"); render();
  });
  w.append(lf, lk, b); c.append(w);

  const media = (desde, hasta)=>{ const xs=D.peso.filter(x=>x.f>desde && x.f<=hasta).map(x=>x.kg); return xs.length ? xs.reduce((a,b)=>a+b,0)/xs.length : null; };
  const d7 = iso(new Date(deIso(h).getTime()-7*864e5)), d14 = iso(new Date(deIso(h).getTime()-14*864e5));
  const m1 = media(d7,h), m0 = media(d14,d7);
  const st = el("div","r-stats");
  [[m1===null?"-":nf(m1)+" kg","Media 7 días"],
   [m1===null||m0===null?"-":(m1-m0>=0?"+":"")+nf(m1-m0,2)+" kg","Cambio semanal"],
   [f.ritmo===null?"mantener":(f.ritmo>0?"+":"")+nf(f.ritmo)+" kg","Buscado en "+fk]].forEach(([v,k])=>{
    const d=el("div"); d.append(el("span","v",v), el("span","k",k)); st.append(d);
  });
  c.append(st, el("p","nota","Lo que decide si tocar las calorías es la media de 7 días durante dos semanas, nunca el dato de un día."));
  if(D.peso.length){
    const l = el("div","r-lista");
    D.peso.slice(-7).reverse().forEach(x=>{
      const r=el("div"); r.append(el("span",null,corta(x.f)), el("b",null,nf(x.kg)+" kg"));
      const del=el("button","r-mini","✕"); del.setAttribute("aria-label","Borrar");
      del.addEventListener("click", ()=>{ D.peso=D.peso.filter(y=>y!==x); guarda(); render(); });
      r.append(del); l.append(r);
    });
    c.append(l);
  }
  box.append(c);

  const c2 = el("div","r-card");
  c2.append(el("h3",null,"Carrera"), formCarrera("Rodaje"));
  if(D.carrera.length){
    const l = el("div","r-lista");
    D.carrera.slice(-5).reverse().forEach(x=>{
      const r=el("div"); r.append(el("span",null,corta(x.f)+", "+x.tipo), el("b",null,nf(x.km)+" km, "+ritmo(x.km,x.min)));
      l.append(r);
    });
    c2.append(l);
  }
  box.append(c2);
}

// ---------------------------------------------------------------- Reloj (v3.0, usa Conectividad)
const MAN_KEY = "perfil_manual_v1";
const manualLee = ()=>{ try{ return JSON.parse(localStorage.getItem(MAN_KEY)) || {}; }catch(e){ return {}; } };
const manualGuarda = m=>{ try{ localStorage.setItem(MAN_KEY, JSON.stringify(m)); }catch(e){ aviso("No se ha podido guardar."); } };
// v3.3: lo leído del reloj se guarda en el móvil (clave propia, no toca registro_v1) para que no se pierda al recargar
const REL_KEY = "reloj_v1";
const relojLee = ()=>{ try{ const d = JSON.parse(localStorage.getItem(REL_KEY)); return d && d.v===1 && d.datos ? d : null; }catch(e){ return null; } };
const relojGuarda = d=>{ try{ if(d) localStorage.setItem(REL_KEY, JSON.stringify(Object.assign({v:1, leido:hoy()}, d))); else localStorage.removeItem(REL_KEY); }catch(e){ aviso("No se ha podido guardar lo leído del reloj."); } };
const OBJ_TXT = {"5k":"Mejorar mi 5 km", perder:"Perder grasa", ganar:"Ganar músculo", mantener:"Mantenerme"};
let relMarca = "garmin", relDatos = relojLee(), relSes = relDatos ? (relDatos.sesiones||[]) : [], relMsg = "";

// v3.9.1: Garmin automático. Al abrir la app (o volver a ella) trae lo nuevo de Garmin.
// Al Registro solo pasan solas las actividades desde el día en que se conecta; las anteriores
// sirven para las métricas y se pueden añadir a mano con «Añadir al Registro».
let garOcupado = false, garCambiar = false;
// hay algo a medio escribir en esta pestaña: no se repinta encima
let garTecleo = false;
["r-vista","r-perfil"].forEach(i=>{ const x = document.getElementById(i); if(x) x.addEventListener("input", ()=>{ garTecleo = true; }); });
const garEscribiendo = ()=>garTecleo;
function garminPasa(){
  if(D.activa || garEscribiendo()) return 0;        /* se queda pendiente para la próxima vez */
  // Trabaja sobre lo último guardado (puede haber otra ventana abierta) sin cambiar D aquí: la
  // pantalla está enganchada a D, así que solo se recarga a la vez que se repinta (gd:registro).
  let r = null;
  try{ const t = localStorage.getItem(KEY); if(!t || (JSON.parse(t)||{}).v===1) r = cargaDatos(); }catch(e){}
  if(!r || r.activa) return 0;                      /* si no se entiende, no se toca */
  const n = Garmin.pendientes(r), nc = n.carrera.length, nf = n.sesiones.length;
  if(nc || nf){
    r.carrera = r.carrera.concat(n.carrera).sort((x,y)=>x.f<y.f?-1:x.f>y.f?1:0);
    r.sesiones = r.sesiones.concat(n.sesiones).sort((x,y)=>x.fecha<y.fecha?-1:x.fecha>y.fecha?1:0);
    try{ localStorage.setItem(KEY, JSON.stringify(r)); }
    catch(e){ aviso("No se ha podido guardar lo de Garmin."); return 0; }
  }
  Garmin.marcar(n.ids);
  if(nc || nf){
    window.dispatchEvent(new CustomEvent("gd:registro"));
    aviso("Garmin: "+[nc ? nc+(nc===1?" carrera":" carreras") : "", nf ? nf+(nf===1?" fuerza":" fuerzas") : ""].filter(Boolean).join(" y ")+" al Registro");
  }
  return nc + nf;
}
async function garminSync(aMano){
  if(typeof Garmin==="undefined" || !Garmin.conectado() || garOcupado) return;
  if(aMano || Garmin.toca()){
    garOcupado = true;
    const pinta = ()=>{ if(vista==="reloj" && !D.activa && !garEscribiendo()) render(); };
    pinta();
    let txt = null;
    try{
      const r = await Garmin.sincronizar();
      if(Garmin.conectado()){                       /* por si se desconecta mientras tanto */
        const j = Garmin.conLoLeido(relojLee(), Conectividad.juntar([r.lectura], hoy()));
        relojGuarda(j); relDatos = Object.assign({v:1, leido:hoy()}, j); relSes = j.sesiones;
      }
      if(aMano) txt = D.activa ? "Leído. Tras el entreno, entra al volver a abrir la app" : "Garmin al día";
    }catch(e){ if(aMano) txt = e.message; }
    garOcupado = false;
    pinta();
    if(txt) aviso(txt);
  }
  if(Garmin.conectado()) garminPasa();
}
function vGarmin(c){
  const g = Garmin.lee();
  c.append(el("h3",null,"Garmin automático"));
  if(Garmin.avisoLocal) c.append(el("p","nota","No se pudo comprobar el almacenamiento anterior. Si ya usabas Garmin, revisa y revoca la clave antigua en Garmin Connect."));
  if(!g || garCambiar){
    c.append(el("p","nota","Al conectar, la clave pasa por el intermediario de GD plan para consultar Garmin. El registro y las medidas importadas quedan en este navegador. La clave y el acceso se olvidan al salir o recargar. Usa un dispositivo personal."));
    const f = el("div","r-form");
    const l1 = el("label",null,"Intermediario"), i1 = el("input"); i1.type = "url"; i1.defaultValue = Garmin.PROXY; i1.readOnly = true; l1.append(i1);
    const l2 = el("label",null,"Clave personal de Garmin"), i2 = el("input"); i2.type = "password"; i2.autocomplete = "off"; i2.maxLength = 8192; l2.append(i2);
    f.append(l1, l2); c.append(f);
    const b = el("button","r-btn ancho", g ? "Guardar clave" : "Conectar Garmin");
    b.addEventListener("click", ()=>{
      const err = Garmin.conectar(i1.value, i2.value);
      i2.value = "";
      if(err){ aviso(err); return; }
      garCambiar = false; garTecleo = false; render(); garminSync(true);
    });
    c.append(b);
    return;
  }
  const t = g.ultima ? new Date(g.ultima) : null;
  c.append(el("p",null, t ? "Última vez: "+corta(iso(t))+", "+z2(t.getHours())+":"+z2(t.getMinutes()) : "Aún sin sincronizar"));
  if(g.error){ const p = el("p","nota",g.error); p.style.color = "var(--amber)"; c.append(p); }
  const b = el("button","r-btn ancho", garOcupado ? "Sincronizando..." : "Sincronizar ahora");
  b.disabled = garOcupado;
  b.addEventListener("click", ()=>garminSync(true));
  const k = el("button","r-btn ancho sec","Cambiar clave");
  k.addEventListener("click", ()=>{ garCambiar = true; render(); });
  const q = el("button","r-btn ancho sec","Desconectar Garmin");
  q.addEventListener("click", ()=>{ if(!confirm("Se desconecta Garmin en esta página. Los datos importados permanecen en el Registro.")) return; Garmin.desconectar(); render(); });
  c.append(b, k, q);
}

function vReloj(box){
  const CN = Conectividad;
  const c = el("div","r-card");
  c.append(el("h3",null,"Reloj"));
  const chips = el("div","chips");
  CN.MARCAS.forEach(m=>{
    const b = el("button","chip",m.n); b.setAttribute("aria-selected", m.id===relMarca?"true":"false");
    b.addEventListener("click", ()=>{ relMarca = m.id; render(); });
    chips.append(b);
  });
  c.append(chips);
  if(relMarca==="garmin" && typeof Garmin!=="undefined") vGarmin(c);
  const M = CN.MARCAS.find(x=>x.id===relMarca);
  const ol = el("ol","nota"); M.pasos.forEach(p=>ol.append(el("li",null,p)));
  // con Garmin conectado, subir archivos queda plegado
  let man0 = c;
  if(relMarca==="garmin" && typeof Garmin!=="undefined"){ man0 = el("details"); man0.append(el("summary",null,"Subir archivos a mano")); c.append(man0); }
  man0.append(ol);
  if(M.url && /^https/.test(M.url)){ const a = el("a","r-btn ancho","Abrir "+M.n); a.href = M.url; a.target = "_blank"; a.rel = "noopener"; a.style.textAlign = "center"; man0.append(a); }
  const fi = el("input"); fi.type = "file"; fi.multiple = true; fi.accept = M.tipos.join(",");
  fi.setAttribute("aria-label","Subir archivos del reloj");
  const lista = el("div","r-lista");
  fi.addEventListener("change", async ()=>{
    const lecs = [], errs = [];
    const archivos = Array.from(fi.files);
    if(archivos.length > 50 || archivos.reduce((s,f)=>s+f.size,0)>64*1024*1024){
      aviso("Selecciona hasta 50 archivos y 64 MB en total."); return;
    }
    for(const f of archivos){
      try{
        const cont = /\.fit$/i.test(f.name) ? await f.arrayBuffer() : await f.text();
        lecs.push(CN.leerArchivo(f.name, cont));
      }catch(e){ errs.push(f.name+": "+(e.message||"no se pudo leer")); }
    }
    if(lecs.length){ const r = CN.juntar(lecs, hoy()); relDatos = r; relSes = r.sesiones; relDatos = Object.assign({v:1, leido:hoy()}, r); relojGuarda(r); }
    relMsg = errs.join("\n");
    render();
  });
  man0.append(fi);
  if(relMsg){ relMsg.split("\n").forEach(t=>{ const p = el("p","nota",t); p.style.color = "var(--amber)"; c.append(p); }); }
  if(relDatos){
    c.append(el("p",null,relDatos.actividades+(relDatos.actividades===1?" actividad":" actividades")+(relDatos.leido?", leído el "+corta(relDatos.leido):"")));
    const ks = Object.keys(relDatos.datos).filter(k=>CN.METRICAS.some(m=>m.k===k));
    if(ks.length){
      const st = el("div","r-lista");
      ks.forEach(k=>{ const m = CN.METRICAS.find(x=>x.k===k), r = el("div"); r.append(el("span",null,m.n), el("b",null,relDatos.datos[k]+(m.u?" "+m.u:""))); st.append(r); });
      c.append(st);
    } else c.append(el("p","nota","No hay métricas en esos archivos."));
    const add = el("button","r-btn ancho","Añadir al Registro");
    add.addEventListener("click", ()=>{
      const n = CN.aRegistro(relSes, D);
      if(!n.carrera.length && !n.sesiones.length){ aviso("No hay nada nuevo que añadir."); return; }
      if(!confirm("Se añadirán "+n.carrera.length+(n.carrera.length===1?" carrera":" carreras")+" y "+n.sesiones.length+(n.sesiones.length===1?" fuerza nueva.":" fuerzas nuevas."))) return;
      D.carrera = D.carrera.concat(n.carrera).sort((x,y)=>x.f<y.f?-1:x.f>y.f?1:0);
      D.sesiones = D.sesiones.concat(n.sesiones).sort((x,y)=>x.fecha<y.fecha?-1:x.fecha>y.fecha?1:0);
      guarda();
      try{ window.dispatchEvent(new CustomEvent("gd:registro")); }catch(e){}
      aviso("Añadido al Registro"); render();
    });
    c.append(add);
    const qu = el("button","r-btn ancho","Olvidar lo leído");
    qu.addEventListener("click", ()=>{ if(!confirm("Se borra lo leído del reloj. Tu Registro no cambia.")) return; relojGuarda(null); relDatos = null; relSes = []; render(); });
    c.append(qu);
  }
  box.append(c);

  // Datos que faltan
  const man = manualLee();
  const ev = CN.evaluar(relDatos ? relDatos.datos : {}, man);
  const c2 = el("div","r-card");
  c2.append(el("h3",null,"Tu objetivo"));
  // v3.3: el objetivo va siempre a la vista, en un desplegable, para poder cambiarlo
  const lo = el("label",null,"Objetivo"), so = el("select");
  so.setAttribute("aria-label","Objetivo");
  [""].concat(CN.METRICAS.find(m=>m.k==="objetivo").op).forEach(o=>{ const op = el("option",null,o ? OBJ_TXT[o]||o : "Elige"); op.value = o; so.append(op); });
  so.value = man.objetivo || "";
  so.addEventListener("change", ()=>{ const m2 = Object.assign({}, man); if(so.value) m2.objetivo = so.value; else delete m2.objetivo; manualGuarda(m2); render(); });
  const wo = el("div","r-form"); lo.append(so); wo.append(lo); c2.append(wo);
  c2.append(el("h3",null,"Datos que faltan"));
  const pedir = CN.METRICAS.filter(m=>m.k!=="objetivo" && (ev.faltan.indexOf(m.k)>=0 || ev.malas.indexOf(m.k)>=0));
  if(pedir.length){
    const w = el("div","r-form"), campos = {};
    pedir.forEach(m=>{
      const mala = ev.malas.indexOf(m.k)>=0;
      const l = el("label",null,m.n+(m.u?" ("+m.u+")":"")+(mala?" revisa":""));
      let inp;
      if(m.op){ inp = el("select"); [""].concat(m.op).forEach(o=>{ const op = el("option",null,o); op.value = o; inp.append(op); }); }
      else { inp = el("input"); inp.inputMode = "decimal"; }
      if(man[m.k]!=null) inp.value = man[m.k];
      if(mala){ inp.style.borderColor = "var(--amber)"; l.style.color = "var(--amber)"; }
      campos[m.k] = inp; l.append(inp); w.append(l);
    });
    const b = el("button","r-btn ancho","Guardar datos");
    b.addEventListener("click", ()=>{
      const m2 = Object.assign({}, man);
      for(const k in campos){ const v = campos[k].value.trim(); if(v!=="") m2[k] = v; else delete m2[k]; }
      manualGuarda(m2); render();
    });
    w.append(b); c2.append(w);
  } else if(ev.estado!=="listo"){ c2.append(el("p","nota","Elige un objetivo."));
  } else {
    const v = ev.viabilidad;
    if(v.ok){ const p = el("p",null,"Plan viable en "+ev.valores.dias_plan+" días"); p.style.fontWeight = "700"; c2.append(p); }
    else {
      const t = el("div","r-card"); t.style.borderColor = "var(--amber)";
      const p = el("p",null,v.aviso); p.style.fontWeight = "700"; t.append(p);
      v.motivos.forEach(x=>t.append(el("p","nota",x)));
      const a = el("button","r-btn ancho","Alargar a "+v.min_dias+" días");
      a.addEventListener("click", ()=>{ manualGuarda(Object.assign({}, man, {dias_plan:v.min_dias})); render(); });
      const b = el("button","r-btn ancho","Bajar el objetivo");
      b.addEventListener("click", ()=>{ manualGuarda(Object.assign({}, man, v.alcanzable)); render(); });
      t.append(a); if(v.alcanzable && Object.keys(v.alcanzable).length) t.append(b); c2.append(t);
    }
  }
  box.append(c2);
}

// ---------------------------------------------------------------- gráficas
const fx = t=>{ const d=new Date(t); return d.getDate()+" "+MES[d.getMonth()]; };
function svgLinea(linea, puntos, uni){
  const W=320, H=170, L=40, Rm=12, T=12, B=26;
  const todo = linea.concat(puntos||[]);
  let x0=Math.min(...todo.map(p=>p.x)), x1=Math.max(...todo.map(p=>p.x));
  if(x1===x0){ x0-=3*864e5; x1+=3*864e5; }
  let y0=Math.min(...todo.map(p=>p.y)), y1=Math.max(...todo.map(p=>p.y));
  const pad = (y1-y0)*0.15 || Math.max(1, y1*0.05); y0-=pad; y1+=pad;
  const X=x=>L+(x-x0)/(x1-x0)*(W-L-Rm), Y=y=>T+(1-(y-y0)/(y1-y0))*(H-T-B);
  let s = '<svg class="g-svg" viewBox="0 0 '+W+' '+H+'" role="img">';
  for(let i=0;i<=3;i++){
    const v=y0+(y1-y0)*i/3, yy=Y(v).toFixed(1);
    s += '<line class="g-grid" x1="'+L+'" x2="'+(W-Rm)+'" y1="'+yy+'" y2="'+yy+'"/><text class="g-eje" x="'+(L-6)+'" y="'+(+yy+3)+'" text-anchor="end">'+nf(v, Math.abs(v)>=100?0:1)+'</text>';
  }
  s += '<text class="g-eje" x="'+L+'" y="'+(H-8)+'">'+fx(x0)+'</text><text class="g-eje" x="'+(W-Rm)+'" y="'+(H-8)+'" text-anchor="end">'+fx(x1)+'</text>';
  (puntos||[]).forEach(q=>{ s += '<circle class="g-pt2" cx="'+X(q.x).toFixed(1)+'" cy="'+Y(q.y).toFixed(1)+'" r="2.5"/>'; });
  if(linea.length>1) s += '<polyline class="g-line" points="'+linea.map(q=>X(q.x).toFixed(1)+","+Y(q.y).toFixed(1)).join(" ")+'"/>';
  linea.forEach(q=>{ s += '<circle class="g-pt" cx="'+X(q.x).toFixed(1)+'" cy="'+Y(q.y).toFixed(1)+'" r="3.2"><title>'+fx(q.x)+": "+nf(q.y)+" "+uni+'</title></circle>'; });
  return s+'</svg>';
}
function svgBarras(items){
  const W=320, H=170, L=30, Rm=8, T=12, B=26;
  const max = Math.max(1, ...items.map(i=>Math.max(i.v, i.plan||0)))*1.1;
  const bw = (W-L-Rm)/items.length, Y=v=>T+(1-v/max)*(H-T-B);
  let s = '<svg class="g-svg" viewBox="0 0 '+W+' '+H+'" role="img">';
  for(let i=0;i<=2;i++){ const v=max*i/2, yy=Y(v).toFixed(1); s += '<line class="g-grid" x1="'+L+'" x2="'+(W-Rm)+'" y1="'+yy+'" y2="'+yy+'"/><text class="g-eje" x="'+(L-5)+'" y="'+(+yy+3)+'" text-anchor="end">'+nf(v,0)+'</text>'; }
  items.forEach((it,i)=>{
    const x=L+i*bw+bw*0.18, w=bw*0.64;
    if(it.v>0) s += '<rect class="g-bar'+(it.des?" des":"")+'" x="'+x.toFixed(1)+'" y="'+Y(it.v).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(Y(0)-Y(it.v)).toFixed(1)+'" rx="2"><title>'+it.et+": "+nf(it.v)+' km</title></rect>';
    if(it.plan) s += '<line class="g-plan" x1="'+(x-2).toFixed(1)+'" x2="'+(x+w+2).toFixed(1)+'" y1="'+Y(it.plan).toFixed(1)+'" y2="'+Y(it.plan).toFixed(1)+'"/>';
    if(i%3===0) s += '<text class="g-eje" x="'+(x+w/2).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">'+it.et+'</text>';
  });
  return s+'</svg>';
}
const leyenda = pares=>{ const l=el("div","g-ley"); pares.forEach(([c,t])=>{ const s=el("span"); s.innerHTML='<i class="'+c+'"></i>'; s.append(document.createTextNode(t)); l.append(s); }); return l; };
const hueco = t=>el("p","nota",t);

let selEj = null, selMet = "1rm";
const METRICAS = [["1rm","1RM estimado"],["max","Carga máxima"],["vol","Volumen"]];

function vProgreso(box){
  // --- ejercicio
  const c = el("div","r-card");
  c.append(el("h3",null,"Por ejercicio"));
  const conDatos = Object.keys(R.ej).filter(n=>D.sesiones.some(s=>(s.ej||[]).some(e=>e.n===n)));
  // ejercicios que ya no están en el plan (cambiados por otro) pero tienen registros: se siguen viendo
  D.sesiones.forEach(s=>(s.ej||[]).forEach(e=>{ if(e.n && !conDatos.includes(e.n)) conDatos.push(e.n); }));
  if(!conDatos.length){
    c.append(hueco("Cuando termines tu primer entreno aparecerán aquí las gráficas de cada ejercicio."));
  } else {
    if(!conDatos.includes(selEj)) selEj = conDatos[0];
    const sel = el("select","r-sel");
    conDatos.forEach(n=>{ const o=el("option",null,n); o.value=n; if(n===selEj) o.selected=true; sel.append(o); });
    sel.addEventListener("change", ()=>{ selEj=sel.value; verTodas=false; render(); });
    const ch = el("div","chips");
    METRICAS.forEach(([k,t])=>{ const b=el("button","chip sm",t); b.setAttribute("aria-selected",k===selMet?"true":"false"); b.addEventListener("click",()=>{ selMet=k; render(); }); ch.append(b); });
    c.append(sel, ch);
    const pts = [], ult = []; let rec = 0, mejor = null;
    D.sesiones.forEach(ses=>(ses.ej||[]).filter(e=>e.n===selEj).forEach(e=>{
      const ss = e.series.filter(cuenta); if(!ss.length) return;
      let v = 0;
      ss.forEach(s=>{
        const cg = carga(selEj, s.kg, ses.fecha), r1 = e1rm(cg, s.reps);
        if(selMet==="1rm") v = Math.max(v, r1);
        else if(selMet==="max") v = Math.max(v, cg);
        else v += (s.kg||0)*(s.reps||0);
        if(r1>rec){ rec = r1; mejor = {cg, reps:s.reps}; }
      });
      pts.push({x:deIso(ses.fecha).getTime(), y:v});
      ult.push([ses.fecha, ss.map(s=>corporal(selEj) ? txtSerie(selEj,s) : nf(s.kg)+" × "+s.reps).join(", ")]);
    }));
    c.append(el("div")); c.lastChild.innerHTML = svgLinea(pts, [], "kg");
    const st = el("div","r-stats");
    [[nf(rec)+" kg","Récord 1RM"],[mejor?nf(mejor.cg)+" × "+mejor.reps:"-","Mejor serie"],[String(pts.length),"Sesiones"]].forEach(([v,k])=>{ const d=el("div"); d.append(el("span","v",v), el("span","k",k)); st.append(d); });
    c.append(st);
    if(corporal(selEj)) c.append(hueco("En este ejercicio la carga es tu peso corporal del día más el lastre."));
    // v3.7: pesos de las últimas sesiones del ejercicio
    c.append(el("h4",null,"Últimas sesiones"));
    const lu = el("div","r-lista r-ult"), rev = ult.slice().reverse();
    (verTodas ? rev : rev.slice(0,8)).forEach(([f,t])=>{ const r=el("div"); r.append(el("span",null,corta(f)), el("b",null,t)); lu.append(r); });
    c.append(lu);
    if(rev.length>8 && !verTodas){
      const vt = el("button","r-btn sec","Ver todas ("+rev.length+")");
      vt.addEventListener("click", ()=>{ verTodas=true; render(); });
      c.append(vt);
    }
  }
  box.append(c);

  // --- peso corporal
  const c2 = el("div","r-card");
  c2.append(el("h3",null,"Peso corporal"));
  if(D.peso.length<2) c2.append(hueco("Apunta tu peso en «Peso y carrera»: con dos días ya sale la gráfica."));
  else {
    const pts = D.peso.map(p=>({x:deIso(p.f).getTime(), y:p.kg}));
    const med = D.peso.map(p=>{ const d=deIso(p.f).getTime(); const xs=D.peso.filter(q=>{ const t=deIso(q.f).getTime(); return t<=d && t>d-7*864e5; }); return {x:d, y:xs.reduce((a,q)=>a+q.kg,0)/xs.length}; });
    const g = el("div"); g.innerHTML = svgLinea(med, pts, "kg");
    c2.append(g, leyenda([["","Media de 7 días"],["d","Cada pesada"]]));
  }
  box.append(c2);

  // --- km por semana
  const c3 = el("div","r-card");
  c3.append(el("h3",null,"Kilómetros por semana"));
  const sem = lunes(hoy()), items = [];
  for(let i=11;i>=0;i--){
    const l = iso(new Date(deIso(sem).getTime()-i*7*864e5));
    const fin = iso(new Date(deIso(l).getTime()+6*864e5));
    const km = D.carrera.filter(x=>x.f>=l && x.f<=fin).reduce((a,x)=>a+x.km,0);
    const w = semanaDe(l);                      // el plan va por semana, no por fecha
    const p = w===null ? null : R.km_plan.find(x=>x[0]===w);
    items.push({et:corta(l), v:km, plan:p?p[1]:0, des:p?p[2]:false});
  }
  const g3 = el("div"); g3.innerHTML = svgBarras(items);
  c3.append(g3, leyenda([["","Hecho"],["p","Lo que marca el plan"]]));
  box.append(c3);

  // --- series por grupo esta semana
  const c4 = el("div","r-card");
  const fk = faseHoy(), f = R.fases[fk], l0 = lunes(hoy());
  c4.append(el("h3",null,"Series por grupo, esta semana"));
  const cnt = {}; R.musculos.forEach(m=>{ cnt[m]=0; });
  D.sesiones.filter(s=>s.fecha>=l0).forEach(s=>(s.ej||[]).forEach(e=>{
    const k = e.series.filter(cuenta).length;
    ((R.ej[e.n]||{}).m||[]).forEach(m=>{ cnt[m]=(cnt[m]||0)+k; });
  }));
  const MAX = R.techo+4;
  R.musculos.forEach(m=>{
    const piso = R.grandes.includes(m) ? f.piso : R.piso_peq;
    const r = el("div","gb"); r.append(el("span",null,m));
    const p = el("div","pista");
    const rg = el("div","rango"); rg.style.left=(100*piso/MAX)+"%"; rg.style.width=(100*(R.techo-piso)/MAX)+"%";
    const fl = el("div","fill"); fl.style.width=Math.min(100,100*cnt[m]/MAX)+"%";
    const pl = el("div","plan"); pl.style.left=Math.min(99,100*(f.plan[m]||0)/MAX)+"%";
    p.append(rg, fl, pl);
    r.append(p, el("span","n",cnt[m]+" / "+(f.plan[m]||0)));
    c4.append(r);
  });
  c4.append(leyenda([["","Hechas"],["p","Plan de "+fk]]), hueco("La franja clara es el rango útil (de "+f.piso+" a "+R.techo+" series en los grupos grandes). Solo cuentan las series que no son de calentamiento."));
  box.append(c4);
}

// ---------------------------------------------------------------- historial y copia
function vHistorial(box){
  const items = D.sesiones.map(s=>({f:s.fecha, t:"s", o:s})).concat(D.carrera.map(c=>({f:c.f, t:"c", o:c})))
    .sort((a,b)=>a.f<b.f?1:a.f>b.f?-1:(b.o.id||0)-(a.o.id||0));
  if(!items.length) box.append(hueco("Todavía no hay nada registrado."));
  items.slice(0,60).forEach(it=>{
    const d = el("details","r-hist"), s = el("summary"), c = el("div","cuerpo");
    if(it.t==="s"){
      const x = it.o;
      // las sesiones del reloj pueden venir sin ejercicios, sin duración o sin abdominales
      const ns = nSeries(x);
      s.append(el("b",null,x.nombre||"Fuerza"), el("span",null,corta(x.fecha)+(x.dur>0 ? ", "+fmtDur(x.dur) : "")+(ns ? ", "+nf(volumen(x),0)+" kg, "+txtSeries(ns) : "")+(x.origen==="reloj" ? ", reloj" : "")));
      (x.ej||[]).forEach(e=>{
        c.append(el("h5",null,e.n));
        let n=0;
        e.series.forEach(se=>{ const et = se.tipo==="C" ? "C" : se.tipo==="F" ? "F" : String(++n); c.append(el("p",null,et+"   "+txtSerie(e.n,se))); });
        if(e.notas) c.append(el("p","nota",e.notas));
      });
      if(x.abd===true || x.abd===false) c.append(el("p",null,"Abdominales: "+(x.abd?"hechos":"no")));
    } else {
      const x = it.o;
      s.append(el("b",null,"Carrera, "+x.tipo), el("span",null,corta(x.f)+", "+nf(x.km)+" km, "+nf(x.min,0)+" min, "+ritmo(x.km,x.min)));
    }
    const del = el("button","r-btn peligro","Borrar");
    del.addEventListener("click", ()=>{
      if(!confirm("¿Borrar este registro?")) return;
      if(it.t==="s") D.sesiones = D.sesiones.filter(y=>y!==it.o); else D.carrera = D.carrera.filter(y=>y!==it.o);
      guarda(); render();
    });
    c.append(del); d.append(s, c); box.append(d);
  });

  const cp = el("div","r-card");
  cp.append(el("h3",null,"Copia de seguridad"),
    el("p","nota","Tienes "+D.sesiones.length+" entrenos, "+D.peso.length+" pesos y "+D.carrera.length+" carreras en este móvil. Si borras los datos del navegador o cambias de móvil, se pierden: exporta una copia de vez en cuando y guárdala en tu carpeta del gimnasio."));
  const dos = el("div","r-dos");
  const ex = el("button","r-btn","Exportar copia");
  ex.addEventListener("click", ()=>{
    aviso("Copia sin cifrar. Guárdala en un lugar privado.");
    const blob = new Blob([JSON.stringify(D,null,1)], {type:"application/json"});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "junio2027-registro-"+hoy()+".json";
    document.body.append(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  });
  const inp = el("input"); inp.type="file"; inp.accept=".json,application/json"; inp.hidden=true;
  const im = el("button","r-btn sec","Importar copia"); im.addEventListener("click", ()=>inp.click());
  inp.addEventListener("change", ()=>{
    const fl = inp.files[0]; inp.value = ""; if(!fl) return;
    if(fl.size > 16*1024*1024){ aviso("La copia supera 16 MB."); return; }
    fl.text().then(t=>{
      const d = JSON.parse(t, (k,v)=>{
        if(["__proto__","constructor","prototype","token","apiKey","garmin_v1"].includes(k)) throw new Error("campo");
        return v;
      });
      const filas = xs => Array.isArray(xs) && xs.every(x=>x && typeof x==="object" && !Array.isArray(x));
      if(!d || d.v!==1 || !filas(d.sesiones) || !filas(d.peso ?? []) || !filas(d.carrera ?? [])) throw new Error("formato");
      if(!confirm("La copia tiene "+d.sesiones.length+" entrenos, "+(d.peso||[]).length+" pesos y "+(d.carrera||[]).length+" carreras. Sustituye a todo lo que hay ahora en este móvil. ¿Seguir?")) return;
      D = Object.assign(vacio(), d); guarda(); render(); aviso("Copia importada");
    }).catch(()=>aviso("Ese archivo no es una copia válida del registro."));
  });
  dos.append(ex, im); cp.append(dos, inp);
  box.append(cp);
}

// ---------------------------------------------------------------- arranque
document.getElementById("r-desc-menos").addEventListener("click", ()=>{ descFin -= 15000; pintaDescanso(); });
document.getElementById("r-desc-mas").addEventListener("click", ()=>{ descFin += 15000; descTotal = Math.max(descTotal, Math.ceil((descFin-Date.now())/1000)); pintaDescanso(); });
document.getElementById("r-desc-saltar").addEventListener("click", paraDescanso);
render();
// Menús también guarda el peso del día en registro_v1: al hacerlo avisa y aquí se recarga.
window.addEventListener("gd:registro", ()=>{ D = cargaDatos(); render(); });
// v3.9.4: cambió lo que usas o el orden de las sesiones
window.addEventListener("gd:modulos", ()=>{ selDia = null; render(); });
// v3.9.1: Garmin al abrir la app y al volver a ella
// v4.1.1: dentro del marco oculto del frontend 4.0 (solo lectura) no se sincroniza
const enMarco = (()=>{ try{ return window.top !== window; }catch(e){ return true; } })();
if(!enMarco) garminSync(false);
document.addEventListener("visibilitychange", ()=>{ if(!enMarco && document.visibilityState==="visible") garminSync(false); });

// Comparte el registro en memoria con la interfaz 4.0, sin duplicar el almacenamiento.
document.addEventListener("gd:conectar", e=>{
  actividadDia=e.detail.actividad;
  e.detail.registro={
    perfil(){
      const u=usrLee(), objetivo=manualLee().objetivo;
      const inicio=deIso(hoy()); inicio.setDate(inicio.getDate()-6);
      const desde=iso(inicio),hasta=hoy();
      const reciente=f=>f>=desde&&f<=hasta;
      const sesiones=D.sesiones.filter(s=>reciente(s.fecha));
      const carreras=D.carrera.filter(c=>reciente(c.f));
      const pesos=D.peso.filter(p=>p.f<=hasta).slice().sort((a,b)=>a.f.localeCompare(b.f));
      const peso=pesos.at(-1)?.kg;
      const anterior=pesos.at(-2)?.kg;
      const cambio=peso!=null&&anterior!=null?Math.round((peso-anterior)*10)/10:null;
      return {nombre:u.nombre.trim(),correo:u.correo.trim(),sesiones:sesiones.length+carreras.length,
        km:nf(carreras.reduce((sum,c)=>sum+Number(c.km||0),0)),peso:peso==null?null:nf(peso),
        cambio:cambio===null?'':(cambio>0?'+':'')+nf(cambio)+' kg desde el pesaje anterior',
        objetivo:Object.hasOwn(OBJ_TXT,objetivo)?objetivo:'',opciones:OBJ_TXT};
    },
    objetivo(valor){
      if(valor&&!Object.hasOwn(OBJ_TXT,valor))return false;
      const datos=manualLee();
      if(valor)datos.objetivo=valor;
      else delete datos.objetivo;
      manualGuarda(datos);
      return (manualLee().objetivo||'')===valor;
    },
    dia(f){
      const d=window.GD.entreno.dia(f), activa=D.activa;
      if(activa?.fecha===f){
        const sesion=diasEf(f).find(x=>x.cod===activa.dia);
        return {tipo:'fuerza',nombre:activa.nombre?.replace(/^[^:]+: /,'')||sesion?.n||'Entreno',
          detalle:sesion?.sub||'',dur:d.cod===activa.dia?d.dur||'':'',ejercicios:activa.ej.length,activa:true,pendiente:true,hecho:d.hecha};
      }
      return {tipo:d.tipo||'descanso',actividad:d.actividad,nombre:d.n||'Descanso',detalle:d.sub||'',dur:d.dur||'',
        ejercicios:d.ej?.length||0,semana:semanaDe(f),semanas:R.semanas,
        hecho:d.hecha,activa:activa?.fecha===f,pendiente:!!activa};
    },
    abrir(destino, iniciar=false){
      modo=destino==="cuenta"||VISTAS_MODO.usuario.includes(destino)?"usuario":"registro";
      vista=destino; editaPerfil=false;
      if(destino==="entrenar" && !D.activa){
        const plan=window.GD.entreno.dia(hoy());
        const d=plan.cod && diasEf(hoy()).find(x=>x.cod===plan.cod);
        selDia=d?idxCod(d.cod):null;
        selFase=faseHoy();
        if(iniciar && d?.tipo==="fuerza" && selDia>=0){ empezar(selFase,selDia); return; }
      }
      render();
    }
  };
});
