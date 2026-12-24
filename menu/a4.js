let fase = "F0", dia = 0;   // dia: día de la semana (0 = lunes a 6 = domingo), -1 el fin de semana sin sesión

const el = (t,c,x)=>{const n=document.createElement(t); if(c)n.className=c;
  if(x!==undefined)n.textContent=x; return n;};
const guarda=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const lee=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const TAG = {T1:"T1",T2:"T2",T3:"T3",TF:"Fijo"};

function estructura(nombre){
  const g = E.grupo[fase];
  const e = E.estructura[nombre];
  return (e && e[g]) || E.generico[g];
}

function pintaFases(){
  const box = document.getElementById("fases");
  box.replaceChildren();
  Object.keys(E.fases).forEach(k=>{
    const c = el("button","chip", k.replace(/^F/,"B")+": "+E.fases[k].n);
    c.setAttribute("role","tab");
    c.setAttribute("aria-selected", k===fase?"true":"false");
    c.addEventListener("click", ()=>{ fase=k; guarda("e_fase",k); render(); });
    box.append(c);
  });
  const f = E.fases[fase];
  document.getElementById("f-n").textContent = f.lema;
  document.getElementById("f-f").textContent =
    "Semanas " + f.s0 + "-" + f.s1;
}

// ---------------------------------------------------------------- v3.9.5: rutina propia y tiempos
// Todo vive en rutina_v1 y lo calcula RUTINA (menu/rutina.js). El plan (E.dias) no se toca.
const KEY_RUT = "rutina_v1";
function leeRut(){ try{ return RUTINA.valida(JSON.parse(localStorage.getItem(KEY_RUT))); }catch(e){ return RUTINA.vacia(); } }
function guardaRut(r){
  try{ localStorage.setItem(KEY_RUT, JSON.stringify(r)); }catch(e){ return false; }
  window.dispatchEvent(new CustomEvent("gd:rutina"));   // Registro se repinta
  return true;
}
// Primero el orden de los días (MODULOS, v3.9.4) y encima tu rutina
function diasEf(){ const b = diasDe(hoy()); try{ return RUTINA.aplicar(b, leeRut()); }catch(e){ return b; } }
const mmss = s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
const boton = (txt, fn, cl)=>{ const b = el("button", cl || "hq-btn", txt); b.type = "button"; b.addEventListener("click", fn); return b; };

function pintaDias(){
  const box = document.getElementById("dias");
  box.replaceChildren();
  const sem = diasEf(), libres = [5,6].filter(k=>!MODULOS.enDia(sem,k));
  if(dia >= 5 && libres.includes(dia)) dia = -1;
  // De lunes a viernes siempre hay pestaña; sábado y domingo, solo si se les ha pasado una sesión
  for(let i=0;i<7;i++){
    const d = MODULOS.enDia(sem, i);
    if(!d && i>=5) continue;
    const b = el("button","dia-btn");
    b.setAttribute("role","tab");
    b.setAttribute("aria-selected", i===dia?"true":"false");
    b.append(el("span",null,MODULOS.NOMBRES[i].slice(0,3)),
             el("small",null, !d || d.tipo==="descanso" ? "Libre" : d.tipo==="fuerza" ? d.n : "Carrera"));
    b.addEventListener("click", ()=>{ dia=i; render(); });
    box.append(b);
  }
  box.style.gridTemplateColumns = box.children.length > 5 ? "repeat(4,1fr)" : "";
  const fin = document.getElementById("finde");
  fin.hidden = !libres.length;
  if(libres.length) fin.textContent = (libres.length===2 ? "Sábado y domingo" : MODULOS.NOMBRES[libres[0]])+", descanso completo";
  fin.setAttribute("aria-selected", dia<0 ? "true":"false");
  fin.onclick = ()=>{ dia=-1; render(); };
}

function pintaSesion(){
  const box = document.getElementById("sesion");
  box.replaceChildren();
  const d = dia < 0 ? null : MODULOS.enDia(diasEf(), dia), f = E.fases[fase];
  if(!d){
    const w = (new Date().getDay()+6)%7;
    const c = el("div","descanso");
    c.append(el("h3",null, dia>=0 ? (dia===w ? "Hoy descanso" : MODULOS.NOMBRES[dia]+", descanso")
      : w>=5 ? "Hoy descanso" : "Fin de semana, descanso"));
    box.append(c);
    return;
  }
  if(d.tipo==="descanso"){
    const c = el("div","descanso");
    c.append(el("h3",null,"Día libre"), el("p","nota",d.dia), boton("Volver al plan", ()=>vuelvePlan(d.cod)));
    box.append(c);
    return;
  }

  const top = el("div","ses-top");
  const izq = el("div");
  izq.append(el("h3",null, d.dia + ": " + d.n), el("p","sub", d.sub));
  // Sin tocar nada se ve la duración del plan (cuenta con las superseries); al editar, la prevista
  let du = null; try{ du = d.editado ? RUTINA.duracion(d, MODULOS.enDia(RUTINA.aplicar(diasDe(hoy()), null), dia), f.esquema) : null; }catch(e){}
  const dur = du ? RUTINA.txtDur(du)
    : d.minCarrera ? (d.calMin + d.minCarrera)+" min"
    : d.cod==="J" ? f.largo[0]+"-"+f.largo[1]+" min" : d.dur;
  top.append(izq, el("span","dur", dur));
  box.append(top);
  const barra = el("div","rut-barra");
  if(d.propia) barra.append(el("span","rut-et","Rutina propia"));
  if(du && du.pasa) barra.append(el("span","rut-aviso","Pasa de "+RUTINA.MAX_MIN+" min"));
  if(d.propia) barra.append(boton("Volver al plan", ()=>vuelvePlan(d.cod)));
  barra.append(boton("Editar tiempos", ()=>{ editaT = editaT===d.cod ? null : d.cod; pintaSesion(); }));
  box.append(barra);
  if(editaT===d.cod) box.append(panelTiempos(d, f));
  const marca = marcaVigente();
  if(marca) box.append(el("p","ses-marca", (marca==="reentrada" ? "Reentrada" : "Repetir cargas")+": no subas peso, una serie menos, RIR +1."));

  // v3.8: una sola línea, como un ejercicio: «Calentamiento» y sus minutos (los ejercicios, tarea 21)
  if(d.calMin > 0){
    const row = el("div","ejer"), fila = el("div","fila");
    fila.append(el("span","t tf","C"), el("h4",null,"Calentamiento"), el("div","pres", d.calMin+" min"));
    row.append(fila);
    box.append(row);
  }

  if(d.tipo==="fuerza"){
    box.append(rirAyuda(f, marca, d.propia));
    d.ej.forEach(([tier,nombre,propia])=>{
      // un ejercicio escrito a mano no está en E.ej: sale sin indicaciones ni animación
      const ej = Object.prototype.hasOwnProperty.call(E.ej, nombre) ? E.ej[nombre] : {};
      const es = d.propia && !E.estructura[nombre] ? null : estructura(nombre);
      const p0 = propia || f.esquema[tier];
      const p = marca ? [Math.max(1, p0[0]-1), p0[1], String(p0[2]).replace(/\d+/g, n=>String(+n+1))] : p0;
      const row = el("div","ejer");
      const fila = el("div","fila");
      fila.append(el("span","t "+tier.toLowerCase(), TAG[tier]), el("h4",null,nombre));
      const pres = el("div","pres", p[0]+" × "+p[1]);
      pres.append(el("small",null,p[2]));
      pres.append(el("small",null,"Descanso "+mmss((d.desc || RUTINA.DESC)[tier])));
      fila.append(pres);
      row.append(fila);
      if(ej.cue) row.append(el("p","cue", ej.cue));
      if(es){
        const est = el("div","est");
        est.append(el("b",null,es[0]), document.createTextNode(es[1]));
        row.append(est);
      }
      if(ej.gif) row.append(comoSeHace(nombre, ej.gif));
      box.append(row);
    });
    if(d.tabata && E.tabata[d.tabata]){
      const t = E.tabata[d.tabata];
      const c = el("div","tab");
      c.append(el("span","reloj","Abdominales, tabata 20-20, "+t.dur), el("h5",null,t.n));
      [["1, 3, 5, 7",t.a],["2, 4, 6, 8",t.b]].forEach(([k,par])=>{
        const p = el("div","par");
        p.append(el("span","k",k));
        const txt = el("div");
        txt.append(el("b",null,par[0]+". "), document.createTextNode(par[1]));
        p.append(txt);
        c.append(p);
      });
      const como = el("div","como");
      como.append(el("i",null,"Cómo se sube"));
      t.sube.forEach(([n,s])=>{
        const l = el("div");
        l.append(el("b",null,n+": "), document.createTextNode(s));
        como.append(l);
      });
      if(t.regla) como.append(el("div","regla",t.regla));
      c.append(como);
      box.append(c);
    }
  } else {
    const c = el("div","carrera-caja");
    c.append(el("p","ppal", d.texto || (d.cod==="M" ? f.mar : f.jue)));
    if(!d.propia) c.append(el("p","nota", d.cod==="M"
      ? "Diez minutos de trote suave antes de la primera serie. A las siete de la mañana no es opcional."
      : "Toda en Z2: si no puedes hablar frases completas, vas demasiado rápido."));
    box.append(c);
  }
  if(d.nota) box.append(el("p","ses-nota", d.nota));
}

// ¿Qué es el RIR? (v3.4): desplegable de consulta, una vez por sesión. Los RIR de cada
// tipo de ejercicio salen del esquema del bloque; la regla de series, del plan (entreno.py).
function rirAyuda(f, marca, propia){
  const d = el("details","rir-ayuda");
  d.append(el("summary",null,"¿Qué es el RIR?"));
  const c = el("div","rir-cuerpo");
  const p = t=>c.append(el("p",null,t));
  p("RIR son las repeticiones que te quedan en la recámara al acabar una serie.");
  p("RIR 2: paras cuando aún podrías hacer 2 repeticiones más con buena técnica. RIR 0: no podrías hacer ni una más.");
  p("Ejemplo: haces 8 repeticiones y sabes que podrías hacer 2 más. Esa serie es de RIR 2.");
  p("Cómo saber si vas bien: si la última repetición sale rápida, te has quedado lejos del RIR que toca. Sube primero repeticiones y, cuando llegues al tope del rango, el peso. Si pierdes la técnica o se frena del todo, te has pasado.");
  if(propia){ d.append(c); return d; }   // en una rutina propia cada ejercicio lleva su RIR
  const h = el("h5",null,"En este bloque ("+fase.replace(/^F/,"B")+")");
  c.append(h);
  const ul = el("ul");
  Object.keys(f.esquema).forEach(t=>{
    const q = f.esquema[t];
    const rir = marca ? String(q[2]).replace(/\d+/g, n=>String(+n+1)) : q[2];
    ul.append(el("li",null,TAG[t]+": "+(marca ? Math.max(1,q[0]-1) : q[0])+" series, "+rir));
  });
  c.append(ul);
  const g = E.generico[E.grupo[fase]];
  p("En qué serie aplica: el RIR de la lista se mide en la primera serie de trabajo. Elige el peso que te deja en ese RIR y úsalo en todas, aunque la última se quede corta.");
  if(g) p(g[0]+": "+String(g[1]).replace(/,? ?(el que te deja )?a RIR \d+( real)?( en la primera)?/, "")+" Si un ejercicio se reparte de otra forma, lo indica abajo.");
  if(marca) p("Esta semana el RIR sube uno, como dice el aviso de arriba.");
  const des = (E.reglas||[]).find(x=>/^Descarga/.test(x[0]));
  if(des) p(des[1]);
  d.append(c);
  return d;
}

// «Cómo se hace» (v2.2): animación del ejercicio, plegada. La imagen solo se pide
// a ExerciseDB cuando la abres, así no gasta datos ni hace la página más lenta.
function comoSeHace(nombre, gif){
  const d = el("details","gif-ej");
  d.append(el("summary",null,"Cómo se hace"));
  d.addEventListener("toggle", ()=>{
    if(!d.open || d.dataset.cargado) return;
    d.dataset.cargado = "1";
    const img = new Image(180, 180);
    img.alt = "Animación de " + nombre.toLowerCase();
    img.decoding = "async";
    img.onerror = ()=>img.replaceWith(el("p","gif-err","No se ha podido cargar la animación: hace falta internet."));
    img.src = E.gif_url + gif + ".gif";
    d.append(img);
  });
  return d;
}

function pintaZonas(){
  const box = document.getElementById("zmini");
  box.replaceChildren();
  E.zonas.forEach(([z,a,b])=>{
    const d = el("div");
    d.append(el("span","z",z.split(": ")[1]), el("span","r",a+"-"+b),
             el("span","z",z.split(": ")[0]));
    box.append(d);
  });
}

function pintaKm(){
  const f = E.fases[fase];
  const box = document.getElementById("kmline");
  box.replaceChildren();
  const max = Math.max.apply(null, f.km);
  box.style.gridTemplateColumns = "repeat(" + f.km.length + ", 1fr)";
  f.km.forEach((k,i)=>{
    const col = el("div","col");
    col.append(el("span","n",String(k)));
    const bar = el("div","bar"+(f.des.indexOf(i+1)>=0 ? " des":""));
    bar.style.height = Math.round(14 + 80*(k/max)) + "px";
    col.append(bar, el("span","s","s"+(f.s0+i)));
    box.append(col);
  });
  document.getElementById("km-tope").textContent = max + " km en la semana tope";
}

function pintaVariantes(){
  const box = document.getElementById("variantes");
  if(box.childElementCount) return;
  E.variantes.forEach(v=>{
    const d = el("details","varcard");
    const s = el("summary");
    s.append(el("span",null,v.n), el("span","tag", v.dias+", "+v.dur));
    d.append(s);
    const c = el("div","cuerpo");
    c.append(el("p","cuando",v.cuando), el("p",null,v.regla));
    v.detalle.forEach(([t,x])=>{
      const s2 = el("div","ses-v");
      s2.append(el("h5",null,t), el("p",null,x));
      c.append(s2);
    });
    c.append(el("p","conserva",v.conserva));
    d.append(c);
    box.append(d);
  });
}

// ---- v3.9.5: editar tiempos de la sesión
let editaT = null;
function vuelvePlan(cod){
  const r = leeRut(); delete r.dia[cod]; guardaRut(r); editaT = null; render();
}
function campoR(txt, nodo, cl){ const l = el("label", cl || null, txt); l.append(nodo); return l; }
function entrada(valor, modo){
  const i = el("input"); i.type = "text"; i.inputMode = modo || "numeric";
  i.value = valor == null ? "" : String(valor); return i;
}
function lista(ops, valor){
  const s = el("select");
  ops.forEach(([v,t])=>{ const o = el("option",null,t); o.value = v; s.append(o); });
  s.value = valor; return s;
}
// select que empieza en «Elige», sin opción vacía elegible
function elige(ops, valor, texto){
  const s = lista(ops, ""), o = el("option",null,texto || "Elige");
  o.value = ""; o.disabled = true; s.prepend(o); s.value = valor || ""; return s;
}
function panelTiempos(d, f){
  const fuerza = d.tipo==="fuerza";
  const w = el("div","rut-panel"), g = el("div","hq-form");
  // lo que se ve sin tiempos guardados en este día: solo se guarda lo que cambies
  const sin = leeRut(); delete sin.tiempos[d.cod];
  let base = d; try{ base = MODULOS.enDia(RUTINA.aplicar(diasDe(hoy()), sin), dia); }catch(e){}
  const campos = [];
  const campo = (clave, txt, valor, lim, cl)=>{
    const i = entrada(valor); campos.push({clave, i, lim});
    i.addEventListener("input", vivo);
    g.append(campoR(txt, i, cl));
    return i;
  };
  const res = el("p","rut-prev"), err = el("p","nota");
  campo("cal", "Calentamiento (min)", d.calMin, RUTINA.LIM.cal, "full");
  if(fuerza) RUTINA_TIERS.forEach(t=>campo(t, "Descanso "+TAG[t]+" (s)", d.desc[t], RUTINA.LIM.desc));
  else {
    const i = campo("min", "Carrera sin calentamiento (min)", d.minCarrera, RUTINA.LIM.min, "full");
    i.placeholder = "Según el plan";
  }
  function leeCampos(){
    const v = {}; let mal = false;
    campos.forEach(c=>{
      const t = c.i.value.trim(); if(!t) return;
      const n = Number(t.replace(",","."));
      if(Number.isFinite(n) && n>=c.lim[0] && n<=c.lim[1]) v[c.clave] = Math.round(n); else mal = c;
    });
    return {v, mal};
  }
  function vivo(){
    const {v} = leeCampos();
    const x = Object.assign({}, d, {calMin: v.cal != null ? v.cal : base.calMin, minCarrera: v.min != null ? v.min : base.minCarrera});
    if(fuerza){ x.desc = Object.assign({}, base.desc || RUTINA.DESC); RUTINA_TIERS.forEach(t=>{ if(v[t] != null) x.desc[t] = v[t]; }); }
    let m = null, pasa = false;
    if(fuerza){ const du = RUTINA.duracion(x, MODULOS.enDia(RUTINA.aplicar(diasDe(hoy()), null), dia), f.esquema); m = RUTINA.txtDur(du); pasa = du.pasa; }
    else { const mm = RUTINA.minutos(x, f.esquema); if(mm != null) m = mm+" min"; }   // la carrera no tiene tope
    res.textContent = m == null ? "Duración según el plan" : "Duración prevista "+m;
    if(pasa) res.textContent += ". Pasa de "+RUTINA.MAX_MIN+" min";
    res.classList.toggle("pasa", pasa);
    err.textContent = "";
  }
  vivo();
  const acc = el("div","hq-fila");
  acc.append(boton("Guardar", ()=>{
    const {v, mal} = leeCampos();
    if(mal){ err.textContent = "Entre "+mal.lim[0]+" y "+mal.lim[1]+"."; mal.i.focus(); return; }
    const r = leeRut(), t = {}, desc = {};
    if(v.cal != null && v.cal !== base.calMin) t.cal = v.cal;
    if(v.min != null && v.min !== base.minCarrera) t.min = v.min;
    if(fuerza) RUTINA_TIERS.forEach(k=>{ if(v[k] != null && v[k] !== (base.desc || RUTINA.DESC)[k]) desc[k] = v[k]; });
    if(Object.keys(desc).length) t.desc = desc;
    r.tiempos[d.cod] = t;
    if(!guardaRut(RUTINA.valida(r))){ err.textContent = "No se pudo guardar."; return; }
    editaT = null; render();
  }, "hq-btn prim"), boton("Los de siempre", ()=>{
    const r = leeRut(); delete r.tiempos[d.cod]; guardaRut(r); editaT = null; render();
  }));
  w.append(g, res, err, acc);
  return w;
}

// ---- v3.9.5: Mis rutinas (lista, crear rutina y plan según tus datos)
const RUTINA_TIERS = ["T1","T2","T3","TF"];
const filaNueva = ()=>({t:"T2", n:"", s:"3", r:"8-12", rir:"2"});
const borradorNuevo = ()=>({n:"", tipo:"fuerza", cal:"10", tabata:"", ej:[filaNueva()], min:"45", texto:""});
let objetivoPerfil=null;
let bor = borradorNuevo(), abCrear = false, abPlan = false, misMsg = "", planM = {dias:"", min:"", objetivo:"", nivel:"", material:""}, planRes = null;
const OBJ_TXT = {musculo:"Ganar músculo", fuerza:"Ganar fuerza", carrera:"Correr mejor", salud:"Salud y forma"};
const NIV_TXT = {inicio:"Empiezo", medio:"Intermedio", avanzado:"Avanzado"};
const MAT_TXT = {gimnasio:"Con gimnasio", casa:"Sin gimnasio (casa o viaje)"};

function pintaMis(){
  const box = document.getElementById("mis-cuerpo"); box.replaceChildren();
  const r = leeRut();
  box.append(listaRutinas(r), crearRutina(), crearPlan(r));
}
function listaRutinas(r){
  const w = el("div","rut-lista");
  const ids = Object.keys(r.propias);
  if(!ids.length) w.append(el("p","nota","Aún no tienes rutinas."));
  ids.forEach(id=>{
    const p = r.propias[id], c = el("div","rut-item");
    const cab = el("div","rut-cab");
    cab.append(el("b",null,p.n), el("span",null, p.tipo==="fuerza" ? p.ej.length+(p.ej.length===1 ? " ejercicio" : " ejercicios") : p.min+" min"));
    c.append(cab);
    const en = diasDe(hoy()).filter(d=>r.dia[d.cod]===id).map(d=>d.dia);
    if(en.length) c.append(el("p","rut-en", en.join(", ")));
    const acc = el("div","rut-acc");
    const sel = elige(diasDe(hoy()).map(d=>[d.cod, d.dia]), "", "Poner el…");
    sel.setAttribute("aria-label","Poner "+p.n+" el día");
    sel.addEventListener("change", ()=>{
      const r2 = leeRut(); r2.dia[sel.value] = id; guardaRut(r2);
      const i = idxHoy(sel.value); if(i>=0) dia = i;
      render();
    });
    acc.append(sel, boton("Borrar", ()=>{
      if(!confirm("¿Borrar la rutina «"+p.n+"»?")) return;
      const r2 = leeRut(); delete r2.propias[id];
      Object.keys(r2.dia).forEach(k=>{ if(r2.dia[k]===id) delete r2.dia[k]; });
      guardaRut(r2); render();
    }));
    c.append(acc);
    w.append(c);
  });
  return w;
}
function plegable(titulo, abierto, alCambiar){
  const d = el("details","ap-ej"); d.open = abierto;
  d.addEventListener("toggle", ()=>alCambiar(d.open));
  d.append(el("summary",null,titulo));
  return d;
}
// Minutos previstos del borrador; null si todavía no hay nada que contar
function durBorrador(){
  const p = Object.assign({}, bor, {n: bor.n.trim() || "x"});
  if(!RUTINA.validaPropia(p)) return null;
  const vacio = {cod:"L", tipo:"fuerza", n:"", ej:[], calMin:0};
  return RUTINA.minutos(RUTINA.aplicar([vacio], {v:1, propias:{x:p}, dia:{L:"x"}})[0]);
}
function crearRutina(){
  const d = plegable("Crear rutina", abCrear, a=>{ abCrear = a; });
  const g = el("div","hq-form");
  const res = el("p","rut-prev full");
  const vivo = ()=>{
    const m = durBorrador(), pasa = bor.tipo==="fuerza" && m > RUTINA.MAX_MIN;   // el tope de 80 min es solo de fuerza
    res.textContent = m == null ? "" : "Duración prevista ≈ "+m+" min"+(pasa ? ". Pasa de "+RUTINA.MAX_MIN+" min" : "");
    res.classList.toggle("pasa", pasa);
  };
  const liga = (obj, clave, nodo)=>{ nodo.value = obj[clave]; nodo.addEventListener("input", ()=>{ obj[clave] = nodo.value; vivo(); }); return nodo; };
  g.append(campoR("Nombre", liga(bor, "n", Object.assign(entrada("", "text"), {maxLength:40})), "full"));
  const tipo = lista([["fuerza","Fuerza"],["carrera","Carrera"]], bor.tipo);
  tipo.addEventListener("change", ()=>{ bor.tipo = tipo.value; misMsg = ""; pintaMis(); });
  g.append(campoR("Tipo", tipo), campoR("Calentamiento (min)", liga(bor, "cal", entrada(""))));
  if(bor.tipo==="fuerza"){
    const dl = el("datalist"); dl.id = "rut-ejs";
    Object.keys(E.ej).forEach(n=>{ const o = el("option"); o.value = n; dl.append(o); });
    g.append(dl);
    bor.ej.forEach((e, i)=>{
      const c = el("div","rut-ej full");
      const nom = liga(e, "n", Object.assign(entrada("", "text"), {maxLength:60}));
      nom.setAttribute("list","rut-ejs");
      c.append(campoR("Ejercicio "+(i+1), nom, "full"));
      const t = lista(RUTINA_TIERS.map(k=>[k, TAG[k]]), e.t);
      t.addEventListener("change", ()=>{ e.t = t.value; vivo(); });
      c.append(campoR("Tipo", t), campoR("Series", liga(e, "s", entrada(""))),
               campoR("Reps", liga(e, "r", Object.assign(entrada("", "text"), {maxLength:10}))), campoR("RIR", liga(e, "rir", entrada(""))));
      if(bor.ej.length > 1) c.append(boton("Quitar", ()=>{ bor.ej.splice(i,1); pintaMis(); }, "hq-btn full"));
      g.append(c);
    });
    if(bor.ej.length < 12) g.append(boton("+ Ejercicio", ()=>{ bor.ej.push(filaNueva()); pintaMis(); }, "hq-btn full"));
    const tb = lista([["","Ninguno"]].concat(Object.keys(E.tabata).map(k=>[k, k+": "+E.tabata[k].n])), bor.tabata);
    tb.addEventListener("change", ()=>{ bor.tabata = tb.value; vivo(); });
    g.append(campoR("Abdominales (tabata)", tb, "full"));
  } else {
    g.append(campoR("Minutos", liga(bor, "min", entrada("")), "full"),
             campoR("Qué haces", liga(bor, "texto", Object.assign(entrada("", "text"), {maxLength:200, placeholder:"Continuo en Z2"})), "full"));
  }
  g.append(res);
  g.append(boton("Guardar rutina", ()=>{
    const p = RUTINA.validaPropia(bor);
    const mi = Number(bor.min), L = RUTINA.LIM.min;
    misMsg = !bor.n.trim() ? "Falta el nombre."
      : bor.tipo==="carrera" && !(mi>=L[0] && mi<=L[1]) ? "Minutos entre "+L[0]+" y "+L[1]+"."
      : !p ? "Falta al menos un ejercicio." : "";
    if(!misMsg){
      const r = leeRut(); r.propias["p_"+Date.now()] = p;
      if(guardaRut(r)){ bor = borradorNuevo(); abCrear = false; }
      else misMsg = "No se pudo guardar.";
    }
    pintaMis();
  }, "hq-btn prim full"));
  if(misMsg) g.append(el("p","nota full",misMsg));
  vivo();
  d.append(g);
  return d;
}
function crearPlan(r){
  const d = plegable("Crear plan con mis datos", abPlan, a=>{ abPlan = a; });
  d.classList.add("editor-plan");
  const g = el("div","hq-form"), sal = el("div","rut-plan full");
  const cambia = (clave, nodo, evento)=>{
    nodo.addEventListener(evento, ()=>{ planM[clave] = nodo.value.trim(); planRes = null; sal.replaceChildren(); });
    return nodo;
  };
  const P = RUTINA.PREGUNTAS;
  g.append(campoR("Días por semana", cambia("dias", elige(P.dias.ops.map(n=>[String(n), String(n)]), planM.dias), "change")),
           campoR("Minutos por sesión", cambia("min", Object.assign(entrada(planM.min), {placeholder:"35 a 120"}), "input")),
           campoR("Objetivo", cambia("objetivo", elige(P.objetivo.ops.map(k=>[k, OBJ_TXT[k]]), planM.objetivo), "change"), "full"),
           campoR("Nivel", cambia("nivel", elige(P.nivel.ops.map(k=>[k, NIV_TXT[k]]), planM.nivel), "change"), "full"),
           campoR("Dónde entrenas", cambia("material", elige(P.material.ops.map(k=>[k, MAT_TXT[k]]), planM.material), "change"), "full"));
  g.append(boton("Generar", ()=>{
    try{ planRes = RUTINA.generarPlan(planM, E.dias, E.casa); }catch(e){ planRes = {ok:false, motivo:"No se ha podido generar.", reajuste:""}; }
    pintaMis();
  }, "hq-btn prim full"), sal);
  if(planRes && planRes.faltan) sal.append(el("p","nota","Falta: "+planRes.faltan.map(k=>P[k].txt).join(", ")));
  else if(planRes && !planRes.ok){
    const a = el("div","avi"); a.append(el("p",null,planRes.motivo), el("p",null,planRes.reajuste)); sal.append(a);
  } else if(planRes){
    const l = el("div","rut-semana");
    // El plan va por código de sesión: se enseña en el día en que cae ahora cada una
    const orden = diasDe(hoy()).map(d=>d.cod);
    planRes.semana.slice().sort((a,b)=>orden.indexOf(a.cod)-orden.indexOf(b.cod)).forEach(s=>{
      const d = diasDe(hoy()).find(x=>x.cod===s.cod);
      const fl = el("div");
      fl.append(el("span",null,d ? d.dia : s.dia), el("b",null, s.p ? s.p.n : "Libre"), el("span",null, s.p ? s.min+" min" : ""));
      l.append(fl);
    });
    sal.append(l, boton("Usar este plan", ()=>{
      if(!guardaRut(RUTINA.usarPlan(leeRut(), planRes.semana, planRes.m.material))) return;
      planRes = null; editaT = null; render();
      document.dispatchEvent(new Event("gd:planAplicado"));
    }, "hq-btn prim"));
  }
  // v3.9.8: el último plan con gimnasio y el último sin gimnasio quedan guardados para cambiar de uno a otro
  RUTINA.MATERIAL.forEach(k=>{
    if(r.planes && r.planes[k]) g.append(boton("Usar mi plan "+(k==="casa" ? "sin gimnasio" : "con gimnasio"), ()=>{
      if(guardaRut(RUTINA.usarPlan(leeRut(), r.planes[k], k))){ editaT = null; render(); }
    }, "hq-btn full"));
  });
  if(r.antes) g.append(boton("Deshacer plan", ()=>{
    guardaRut(RUTINA.deshacerPlan(leeRut())); render();
  }, "hq-btn full"));
  d.append(g);
  return d;
}

// ---------------------------------------------------------------- v2.6: pregunta diaria, avisos y calendario
// Lo que se apunta aquí vive en registro_v1 (claves dias, ajustes, descartes y plazos_desde).
// Nunca se reescribe lo que ya había: se lee el registro, se cambia una clave y se guarda.
// La cuenta la hace PLAZOS (menu/plazos.js); aquí solo se pregunta, se pinta y se guarda.
const KEY_REG = "registro_v1", KEY_DIARIO = "diario_v1";
const MES_L = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const MES_C = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const DIA_L = ["lunes","martes","miércoles","jueves","viernes","sábado","domingo"];
const TIPOS_ACT = [["caminar","Caminar"],["carrera","Carrera"],["bici","Bici"],["fuerza","Fuerza"],["natacion","Natación"],["deporte","Deporte"],["otro","Otro"]];
const INTS_ACT = [["suave","Suave"],["media","Media"],["alta","Alta"]];
const z2 = n=>String(n).padStart(2,"0");
const isoF = d=>d.getFullYear()+"-"+z2(d.getMonth()+1)+"-"+z2(d.getDate());
const deIso = s=>{ const [a,m,d]=s.split("-").map(Number); return new Date(a,m-1,d); };
const hoy = ()=>isoF(new Date());
const sumaDias = (s,n)=>{ const d=deIso(s); d.setDate(d.getDate()+n); return isoF(d); };
const lunesDe = s=>{ const d=deIso(s); d.setDate(d.getDate()-(d.getDay()+6)%7); return isoF(d); };
const cortaF = s=>{ const d=deIso(s); return d.getDate()+" "+MES_C[d.getMonth()]; };
const nfe = n=>Math.round(n).toLocaleString("es-ES");
const esFecha = s=>typeof s==="string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
// v3.9.4: las sesiones pueden cambiar de día (menu/modulos.js). diasDe(fecha) es el plan de esa semana.
// Desde la v3.9.7 pueden caer en cualquier día: la de un día se busca con sesionEn (0 = lunes) y
// nunca por índice. El contenido de una sesión se busca por cod.
let cacheDias = {};
function diasDe(f){
  const l = lunesDe(f);
  return cacheDias[l] || (cacheDias[l] = MODULOS.aplicar(E.dias, MODULOS.lee(), l));
}
const planDe = f=>({dias: diasDe(f).map(d=>({cod:d.cod, n:d.n, tipo:d.tipo, slot:d.slot}))});
const sesionEn = (f,k)=>MODULOS.enDia(diasDe(f), k);
const sesionCod = cod=>E.dias.find(x=>x.cod===cod);
// Día de la semana en que cae hoy la sesión (o -1)
const idxHoy = cod=>[0,1,2,3,4,5,6].find(k=>{ const d = sesionEn(hoy(), k); return d && d.cod===cod; }) ?? -1;
// Sesión apuntada hoy: «Lo que toca» sigue a la sesión de hoy aunque se haya movido después
function codApuntado(d){
  const s = sesionEn(hoy(), (new Date().getDay()+6)%7);
  return d.modo==="plan" && d.sesion && s ? s.cod : d.sesion;
}

function leeJ(k){ try{ const t=localStorage.getItem(k); if(t){ const d=JSON.parse(t); if(d) return d; } }catch(e){} return null; }
function leeReg(){ const d = leeJ(KEY_REG); return d && d.v===1 ? d : null; }
function regVacio(){ return {v:1, inicio:null, sesiones:[], peso:[], carrera:[], activa:null}; }
// true si hay algo guardado en registro_v1 que no es un registro v1 legible
function registroIlegible(){
  try{ const t = localStorage.getItem(KEY_REG); if(!t) return false; const d = JSON.parse(t); return !(d && d.v===1); }catch(e){ return true; }
}
let silencio = false;
// Guarda el registro entero y avisa a Registro (que lo recarga) y a Menús (que repinta).
// No escribe si lo que hay guardado no es un registro v1 que se pueda leer.
function guardaReg(r){
  try{
    const crudo = localStorage.getItem(KEY_REG);
    if(crudo){ let p = null; try{ p = JSON.parse(crudo); }catch(e){} if(!p || p.v!==1) return false; }
    localStorage.setItem(KEY_REG, JSON.stringify(r));
  }catch(e){ return false; }
  silencio = true;
  try{ window.dispatchEvent(new CustomEvent("gd:registro")); window.dispatchEvent(new CustomEvent("gd:plazos")); }
  finally{ silencio = false; }
  return true;
}
const desdeDe = r=>(r && esFecha(r.plazos_desde)) ? r.plazos_desde : hoy();

// Semana vigente con marca de repetir o de reentrada (no se sube carga, una serie menos, RIR +1)
function marcaVigente(){
  const r = leeReg(); if(!r || !Array.isArray(r.ajustes)) return null;
  const lun = lunesDe(hoy()); let m = null;
  r.ajustes.forEach(a=>{
    if(a && !a.deshecho && (a.que==="repetir" || a.que==="reentrada") && esFecha(a.f) && lunesDe(a.f)===lun)
      if(!m || a.que==="reentrada") m = a.que;
  });
  return m;
}

// ---- pregunta diaria
let editandoQ = false, subQ = null;
function textoDia(d){
  if(d.modo==="descanso") return "Descanso";
  if(d.modo==="otra" && d.act) return (d.act.nombre || "Otra actividad")+", "+d.act.min+" min";
  const s = diasEf().find(x=>x.cod===codApuntado(d));
  return s ? s.n : "Descanso";
}
function guardaDia(d){
  const r = leeReg() || regVacio(), h = hoy();
  r.dias = (r.dias && typeof r.dias==="object") ? r.dias : {};
  r.dias[h] = Object.assign({modo:"plan", sesion:null, act:null}, d, {t:Date.now()});
  if(!esFecha(r.plazos_desde)) r.plazos_desde = h;
  if(!guardaReg(r)) return false;
  editandoQ = false; subQ = null;
  const i = idxHoy(d.sesion); if(i>=0) dia = i;
  render();
  document.dispatchEvent(new Event("gd:actividad"));
  return true;
}
// Reutiliza la pregunta diaria también desde el inicio y el registro.
document.addEventListener("gd:conectar", e=>{
  e.detail.actividad={
    ajustes(objetivo){
      const sugerido=objetivo==="5k"?"carrera":objetivo==="ganar"?"musculo":"";
      if(objetivo!==objetivoPerfil){
        planM.objetivo=sugerido; planRes=null; objetivoPerfil=objetivo;
      }
      abPlan=true; pintaMis();
      document.getElementById("mis").open=true;
    },
    editar(){
      editandoQ=true; subQ=null; pintaPregunta();
      document.getElementById("hoyq").scrollIntoView({block:"start"});
    },
    elegir(cod){
      if(registroIlegible() || !diasEf().some(d=>d.cod===cod)) return false;
      const corresponde=sesionEn(hoy(), (new Date().getDay()+6)%7);
      return guardaDia({modo:corresponde?.cod===cod?"plan":"otro_plan",sesion:cod});
    }
  };
});
function pintaPregunta(){
  const box = document.getElementById("hoyq"); box.replaceChildren();
  if(registroIlegible()){ box.append(el("p","hq-err","No se puede leer el registro: no se guarda nada.")); return; }
  const r = leeReg(), h = hoy(), d = r && r.dias && r.dias[h];
  const w = (new Date().getDay()+6)%7, semana = diasEf(), toca = MODULOS.enDia(semana,w), cod = toca ? toca.cod : null;
  if(d && d.modo && !editandoQ){
    const f = el("div","hq-lin");
    f.append(el("span","et","Hoy"), el("b",null,textoDia(d)));
    const b = el("button","hq-btn","Cambiar");
    b.addEventListener("click", ()=>{ editandoQ = true; subQ = d.modo==="otro_plan" ? "otro" : d.modo==="otra" ? "otra" : null; pintaPregunta(); });
    f.append(b); box.append(f); return;
  }
  const c = el("div","hq");
  c.append(el("h3",null,"¿Qué vas a hacer hoy?"));
  const ops = el("div","hq-ops");
  const op = (txt, sub, activo, fn)=>{
    const b = el("button","hq-op"); b.type = "button"; b.append(document.createTextNode(txt));
    if(sub) b.append(el("small",null,sub));
    b.setAttribute("aria-pressed", activo ? "true":"false");
    b.addEventListener("click", fn); ops.append(b);
  };
  const m = d && d.modo;
  // un día entre semana que se ha quedado sin sesión (v3.9.7) ya tiene su botón «Descanso»
  if(toca || w>=5) op("Lo que toca", toca ? toca.n : "Fin de semana", m==="plan", ()=>guardaDia({modo:"plan", sesion:cod}));
  op("Otro entreno", "del plan", subQ==="otro" || m==="otro_plan", ()=>{ subQ = "otro"; pintaPregunta(); });
  op("Otra actividad", null, subQ==="otra" || m==="otra", ()=>{ subQ = "otra"; pintaPregunta(); });
  op("Descanso", null, m==="descanso", ()=>guardaDia({modo:"descanso", sesion:null}));
  c.append(ops);
  if(subQ==="otro"){
    const ch = el("div","hq-chips");
    semana.forEach(x=>{
      const b = el("button","chip",x.n); b.type = "button";
      b.setAttribute("aria-selected", d && d.modo==="otro_plan" && d.sesion===x.cod ? "true":"false");
      b.addEventListener("click", ()=>guardaDia({modo:"otro_plan", sesion:x.cod}));
      ch.append(b);
    });
    c.append(ch);
  }
  if(subQ==="otra") c.append(formActividad(d && d.modo==="otra" ? d.act : null));
  if(editandoQ){
    const x = el("button","hq-btn","Dejarlo como está"); x.type = "button";
    x.addEventListener("click", ()=>{ editandoQ = false; subQ = null; pintaPregunta(); document.dispatchEvent(new Event("gd:cancelarActividad")); });
    c.append(x);
  }
  box.append(c);
}
function formActividad(act, alGuardar){
  alGuardar = alGuardar || guardaDia;
  const f = el("div","hq-form");
  const campo = (txt, nodo, cl)=>{ const l = el("label",cl||null,txt); l.append(nodo); f.append(l); return nodo; };
  const nom = el("input"); nom.type = "text"; nom.maxLength = 30; nom.placeholder = "Qué haces"; nom.value = (act && act.nombre) || "";
  campo("Nombre", nom, "full");
  const tipo = el("select");
  TIPOS_ACT.forEach(([v,t])=>{ const o = el("option",null,t); o.value = v; tipo.append(o); });
  tipo.value = (act && act.tipo) || "caminar";
  campo("Tipo", tipo);
  const min = el("input"); min.type = "text"; min.inputMode = "numeric"; min.placeholder = "min"; min.value = act && act.min ? String(act.min) : "";
  campo("Minutos", min);
  let inten = (act && act.int) || "media";
  const seg = el("div","hq-seg");
  const pinta = ()=>seg.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed", b.dataset.v===inten ? "true":"false"));
  INTS_ACT.forEach(([v,t])=>{
    const b = el("button","hq-op",t); b.type = "button"; b.dataset.v = v; b.style.minHeight = "44px";
    b.addEventListener("click", ()=>{ inten = v; pinta(); }); seg.append(b);
  });
  pinta();
  const l = el("label","full","Intensidad"); l.append(seg); f.append(l);
  const ok = el("button","hq-btn prim","Guardar"); ok.type = "button"; ok.style.gridColumn = "1/-1";
  const err = el("p","nota"); err.style.gridColumn = "1/-1"; err.hidden = true;
  ok.addEventListener("click", ()=>{
    const mm = parseInt(min.value, 10);
    if(!(mm>0 && mm<=600)){ err.textContent = "Pon los minutos."; err.hidden = false; return; }
    const lbl = TIPOS_ACT.find(x=>x[0]===tipo.value)[1];
    alGuardar({modo:"otra", sesion:null, act:{nombre: nom.value.trim() || lbl, tipo:tipo.value, min:mm, int:inten}});
  });
  f.append(err, ok);
  return f;
}

// ---- avisos de reajuste
let hechos = [];   // avisos aplicados en esta visita: se pueden deshacer desde su tarjeta
function claveAviso(p){
  // recuperar lleva la sesión perdida (va en su texto): mañana no repite el mismo aviso
  return p.tipo==="recuperar" ? "recuperar|"+p.texto : p.tipo+"|"+lunesDe(hoy());
}
function propuestas(r){
  const h = hoy(), des = desdeDe(r), out = [];
  try{
    // primero la del día (reentrada o recuperar) y luego la de la semana (repetir o alargar)
    // cada una con el orden de la semana que mira: la de hoy y la anterior
    [PLAZOS.propuestaDia(r, h, planDe(h), des), PLAZOS.propuestaSemana(r, h, planDe(sumaDias(lunesDe(h), -7)), des)].forEach(p=>{
      if(p && !(r.descartes && r.descartes[claveAviso(p)])) out.push(p);
    });
  }catch(e){}
  return out;
}
function tarjetaAviso(texto, hecho, botones){
  const c = el("div","avi"+(hecho ? " hecho" : ""));
  c.append(el("p",null,texto));
  const f = el("div","hq-fila");
  botones.forEach(([t,fn,prim])=>{ const b = el("button","hq-btn"+(prim?" prim":""),t); b.type = "button"; b.addEventListener("click", fn); f.append(b); });
  c.append(f);
  return c;
}
function pintaAvisos(){
  const box = document.getElementById("avisos"); box.replaceChildren();
  const r = leeReg(); if(!r) return;
  // una tarjeta aplicada solo vale mientras su ajuste siga activo (se puede deshacer desde el calendario)
  const h0 = hoy();
  hechos = hechos.filter(x=>Array.isArray(r.ajustes) && r.ajustes.some(a=>a && !a.deshecho && a.que===x.tipo && a.f===h0));
  hechos.forEach(x=>{
    box.append(tarjetaAviso(x.texto, true, [["Deshacer", ()=>{
      const r2 = leeReg(); if(!r2) return;
      let n; try{ n = x.prop.deshacer(r2); }catch(e){ return; }
      if(guardaReg(n)){ hechos = hechos.filter(y=>y!==x); render(); }
    }]]));
  });
  const p = propuestas(r)[0];
  if(!p) return;
  box.append(tarjetaAviso(p.texto, false, [
    ["Aplicar", ()=>{
      const r2 = leeReg(); if(!r2) return;
      let n; try{ n = p.aplicar(r2); }catch(e){ return; }
      if(guardaReg(n)){
        hechos.push({texto:p.texto, tipo:p.tipo, prop:p});
        const dd = n.dias && n.dias[hoy()]; const i = dd ? idxHoy(dd.sesion) : -1; if(i>=0) dia = i;
        render();
      }
    }, true],
    ["Dejar como está", ()=>{
      const r2 = leeReg(); if(!r2) return;
      r2.descartes = (r2.descartes && typeof r2.descartes==="object") ? r2.descartes : {};
      r2.descartes[claveAviso(p)] = true;
      if(guardaReg(r2)) render();
    }]
  ]));
}

// ---- parón: alarga el plan tantas semanas como estuviste sin entrenar (PLAZOS.propuestaParon)
function pintaParon(){
  const d = document.getElementById("paron"), box = document.getElementById("paron-cuerpo");
  const r = leeReg();
  if(!r || !PLAZOS.propuestaParon(r, hoy(), 1)){ d.hidden = true; return; }
  d.hidden = false; box.replaceChildren();
  box.append(el("p",null,"Mueve la fecha de inicio hacia delante: el bloque en curso se alarga y el final se retrasa. Lo guardado no se toca y se puede deshacer."));
  const f = el("div","hq-form"), lab = el("label","full","Semanas sin entrenar"), sel = document.createElement("select");
  for(let n = 1; n <= 8; n++){ const o = document.createElement("option"); o.value = String(n); o.textContent = n + (n===1 ? " semana" : " semanas"); sel.append(o); }
  lab.append(sel); f.append(lab); box.append(f);
  const fila = el("div","hq-fila"), b = el("button","hq-btn prim","Alargar el plan"); b.type = "button";
  b.addEventListener("click", ()=>{
    const r2 = leeReg(); if(!r2) return;
    const p = PLAZOS.propuestaParon(r2, hoy(), Number(sel.value)); if(!p) return;
    let n; try{ n = p.aplicar(r2); }catch(e){ return; }
    if(guardaReg(n)){ hechos.push({texto:p.texto, tipo:p.tipo, prop:p}); d.open = false; render(); }
  });
  fila.append(b); box.append(fila);
}

// ---- calendario
let calMes = null, calSel = null;
function mesDeHoy(){ const d = new Date(); return {a:d.getFullYear(), m:d.getMonth()}; }
// Cuántas series cuenta una sesión de fuerza; las del reloj traen ej vacío
const serieN = s=>(Array.isArray(s.ej) ? s.ej : []).reduce((n,e)=>n+(Array.isArray(e && e.series) ? e.series.filter(x=>x && x.tipo!=="C").length : 0), 0);
function semanaCiclo(lun, r){
  if(!r || !esFecha(r.inicio)) return null;
  const w = Math.round((deIso(lun)-deIso(lunesDe(r.inicio)))/6048e5) + 1;
  const ks = Object.keys(E.fases);
  const k = ks.find(x=>w>=E.fases[x].s0 && w<=E.fases[x].s1);
  return k ? k.replace(/^F/,"B")+", sem "+w : null;
}
// Kcal extra de los avisos de peso aplicados y no deshechos, desde el día en que se aplicaron
// v3.6: más la entrada suave de la primera semana del bloque, igual que en a2.js
function extraDesde(r, bloque, f){
  let ent = 0;
  try{
    const fa = E.fases[String(bloque).replace(/^B/,"F")];
    if(fa && esFecha(r.inicio)){
      const w = Math.round((deIso(lunesDe(f))-deIso(lunesDe(r.inicio)))/6048e5) + 1;
      if(w>=fa.s0 && w<=fa.s1) ent = PLAZOS.kcalEntrada(bloque, w-fa.s0+1) || 0;
    }
  }catch(e){}
  return ent + (Array.isArray(r.ajustes) ? r.ajustes : []).reduce((s,a)=>
    (a && !a.deshecho && a.que==="kcal" && a.bloque===bloque && typeof a.f==="string" && a.f<=f && a.antes && a.despues) ? s+(a.despues.kcal-a.antes.kcal) : s, 0);
}
// Tipo de día de dieta de esa fecha sin entreno: viernes G, sábado D y el resto E (v3.9.9)
function sinEntreno(f){ const k = (deIso(f).getDay()+6)%7; return k===4 ? "G" : k===5 ? "D" : "E"; }
function kcTipo(fase, tipo){ const o = MO.obj[fase+"|"+tipo], t = MO.tipos[tipo]; return o && t ? t.tomas.reduce((a,b)=>a+(o[b]?o[b][0]:0), 0) : 0; }
// Sesión prevista de un día (undefined = la que toca por fecha en el plan): la que cae ese día si
// las sesiones se han movido, u otra si el tipo del día se cambió a mano en Menús. Igual que en a2.js
function sesionDeTipo(t, f){
  const k = (deIso(f).getDay()+6)%7, mod = MODULOS.lee();
  const tipos = E.dias.reduce((o,d)=>{ o[d.cod] = d.tipo; return o; }, {});
  const orden = MODULOS.ordenDe(mod, f, E.dias), rut = leeRut();
  // v3.9.8: el mismo objetivo que Menús, con tu rutina encima (tipo del día y sesión que resta)
  let conRut = tipos; try{ conRut = RUTINA.tiposSesion(tipos, rut); }catch(e){}
  // v3.9.9: el sábado con entreno tiene su propia comida (tipos H e I), así que su sesión cuenta
  if(t === MODULOS.tipoDieta(mod, f, conRut, E.dias)){
    const cod = orden ? orden[k] : (k<5 ? E.dias[k].cod : null);
    let ru; try{ ru = RUTINA.sesionDieta(cod, tipos, rut); }catch(e){}
    if(ru !== undefined) return ru;
    return orden ? orden[k] : undefined;
  }
  const nat = (orden || ["L","M","X","J","V"])[k];
  // v3.9.9: H es fuerza y turno de sábado; F e I, carrera y turno; G y D, turno sin entreno
  return (t==="A"||t==="H") ? (nat==="L"||nat==="X" ? nat : "L") : (t==="B"||t==="F"||t==="I") ? (nat==="M"||nat==="J" ? nat : "M") : t==="C" ? "V" : null;
}
function pesoDe(r, f){ let p = null; (Array.isArray(r.peso) ? r.peso : []).forEach(x=>{ if(x && x.f<=f && (!p || x.f>p.f)) p = x; }); return p ? p.kg : 0; }
// Dieta del día según el diario de Menús: {estado, kc, obj, p, objP} o null.
// El objetivo es el mismo que ve Menús: kcal extra del bloque y, hoy, el factor de lo que vas a hacer
// (se aplica a las tomas por comer y a las comidas después de elegirlo).
function dietaDe(f, h, ctx){
  const d = ctx.diario && ctx.diario.dias && ctx.diario.dias[f];
  if(!d || !d.tomas) return null;
  try{
    let kc = 0, p = 0, n = 0;
    Object.keys(d.tomas).forEach(b=>{ const t = d.tomas[b]; if(t && t.ok && Array.isArray(t.m)){ n++; kc += t.m[0]||0; p += t.m[1]||0; } });
    const tipo = MO.tipos[d.tipo], tablaO = MO.obj[d.fase+"|"+d.tipo];
    if(!n || !tipo || !tablaO) return null;
    const base0 = kcTipo(d.fase, d.tipo), ex = extraDesde(ctx.r, d.fase, f);
    const k = base0 > 0 && ex ? (base0+ex)/base0 : 1;
    let fac = 1;
    if(ctx.r.dias && ctx.r.dias[f]){
      try{
        // v3.9.9: cancelar el entreno no baja de lo que come ese mismo día sin entreno (viernes G, sábado D)
        const plan = {kcal:base0+ex, kcalE:Math.min(kcTipo(d.fase, sinEntreno(f))+ex, base0+ex), kcalD:kcTipo(d.fase,"D")+ex};
        const ses = sesionDeTipo(d.tipo, f); if(ses !== undefined) plan.sesion = ses;
        const a = PLAZOS.dietaDelDia(ctx.r, f, plan, pesoDe(ctx.r, f)); if(a && a.factor) fac = a.factor;
      }catch(e){}
    }
    const t0 = fac!==1 ? (ctx.r.dias[f].t || 0) : 0;
    let obj = 0, objP = 0, todas = true;
    tipo.tomas.forEach(b=>{
      const o = tablaO[b], t = d.tomas[b], ok = !!(t && t.ok);
      if(o){ const q = (fac!==1 && (!ok || (t.h>0 && t0>0 && t.h>t0))) ? k*fac : k; obj += o[0]*q; objP += o[1]*q; }
      if(!ok) todas = false;
    });
    if(!(obj > 0)) return null;
    if(!(f < h || (f===h && todas))) return {estado:null, kc, obj, p, objP};
    const dentro = Math.abs(kc-obj) <= Math.max(0.05*obj, 25);
    return {estado: dentro ? "ok" : kc < obj ? "corta" : "pasada", kc, obj, p, objP};
  }catch(e){ return null; }
}
function contexto(r){
  const ctx = {r, ses:{}, car:{}, adh:{}, diario:leeJ(KEY_DIARIO)};
  (Array.isArray(r.sesiones) ? r.sesiones : []).forEach(s=>{ if(s && esFecha(s.fecha)) (ctx.ses[s.fecha] = ctx.ses[s.fecha] || []).push(s); });
  (Array.isArray(r.carrera) ? r.carrera : []).forEach(c=>{ if(c && esFecha(c.f)) (ctx.car[c.f] = ctx.car[c.f] || []).push(c); });
  return ctx;
}
function adhDe(lun, ctx){
  if(!ctx.adh[lun]){ try{ ctx.adh[lun] = PLAZOS.adherencia(ctx.r, lun, planDe(lun)); }catch(e){ ctx.adh[lun] = {detalle:[]}; } }
  return ctx.adh[lun];
}
function marcasDia(f, h, ctx){
  const r = ctx.r, dd = r.dias && r.dias[f];
  const k = (deIso(f).getDay()+6)%7;
  const m = {fuerza:!!ctx.ses[f], carrera:!!ctx.car[f], otra: !!(dd && dd.modo==="otra" && dd.act), descanso: !!(dd && dd.modo==="descanso"),
             falta:false, prev:null, ajuste:false, dieta:dietaDe(f, h, ctx)};
  const hecho = m.fuerza || m.carrera || m.otra;
  const toca = sesionEn(f, k);
  if(toca && !hecho && !m.descanso){
    if(f >= h) m.prev = toca.tipo==="carrera" ? "pc" : "pf";
    else if(esFecha(r.inicio)){
      // el detalle sigue el orden del plan que se le pasa, no el día de la semana
      const det = adhDe(lunesDe(f), ctx).detalle[diasDe(f).indexOf(toca)];
      if(det && det.prevista && det.valor===0) m.falta = true;
    }
  }
  m.ajuste = Array.isArray(r.ajustes) && r.ajustes.some(a=>a && a.f===f && !a.deshecho);
  return m;
}
const ETQ_AJ = {alargar:"Bloque alargado", recuperar:"Sesión recuperada", reentrada:"Reentrada", repetir:"Repetir cargas", kcal:"kcal del bloque"};
function pintaCalendario(){
  const box = document.getElementById("calen-cuerpo"); box.replaceChildren();
  if(!document.getElementById("calen").open) return;
  const r = leeReg() || regVacio(), h = hoy(), ctx = contexto(r);
  if(!calMes) calMes = mesDeHoy();
  if(!calSel) calSel = h;
  const cab = el("div","cal-cab");
  const mv = (n)=>{ const d = new Date(calMes.a, calMes.m+n, 1); calMes = {a:d.getFullYear(), m:d.getMonth()}; pintaCalendario(); };
  const ant = el("button",null,"‹"); ant.type = "button"; ant.setAttribute("aria-label","Mes anterior"); ant.addEventListener("click", ()=>mv(-1));
  const sig = el("button",null,"›"); sig.type = "button"; sig.setAttribute("aria-label","Mes siguiente"); sig.addEventListener("click", ()=>mv(1));
  cab.append(ant, el("b",null,MES_L[calMes.m]+" "+calMes.a), sig);
  box.append(cab);
  const g = el("div","cal-grid");
  ["L","M","X","J","V","S","D"].forEach(x=>g.append(el("span","cal-dow",x)));
  const primero = isoF(new Date(calMes.a, calMes.m, 1)), ultimo = isoF(new Date(calMes.a, calMes.m+1, 0));
  for(let lun = lunesDe(primero); lun <= ultimo; lun = sumaDias(lun, 7)){
    const et = semanaCiclo(lun, r);
    if(et) g.append(el("span","cal-sem",et));
    for(let i=0;i<7;i++){
      const f = sumaDias(lun, i), m = marcasDia(f, h, ctx);
      const b = el("button","cal-d"+(deIso(f).getMonth()!==calMes.m ? " fuera":"")+(f===h ? " hoy":"")+(f===calSel ? " sel":""));
      b.type = "button"; b.append(document.createTextNode(String(deIso(f).getDate())));
      const pts = el("span","cal-pts");
      if(m.fuerza) pts.append(el("i","cal-pt f"));
      if(m.carrera) pts.append(el("i","cal-pt c"));
      if(m.otra) pts.append(el("i","cal-pt o"));
      if(m.falta) pts.append(el("i","cal-pt x"));
      if(m.prev) pts.append(el("i","cal-pt "+m.prev));
      b.append(pts);
      if(m.dieta && m.dieta.estado) b.append(el("i","cal-dieta "+m.dieta.estado));
      if(m.ajuste) b.append(el("i","cal-aj"));
      b.setAttribute("aria-label", DIA_L[i]+" "+cortaF(f));
      b.addEventListener("click", ()=>{ calSel = f; pintaCalendario(); });
      g.append(b);
    }
  }
  box.append(g);
  const ley = el("div","cal-leyenda");
  [["f","Fuerza"],["c","Carrera"],["o","Otra"],["x","No hecha"]].forEach(([c,t])=>{ const s = el("span"); s.append(el("i","cal-pt "+c), document.createTextNode(t)); ley.append(s); });
  box.append(ley);
  box.append(detalleDia(calSel, r, h, ctx));
}
function detalleDia(f, r, h, ctx){
  const c = el("div","cal-det"), m = marcasDia(f, h, ctx), k = (deIso(f).getDay()+6)%7;
  c.append(el("h5",null,DIA_L[k]+" "+cortaF(f)));
  let n = 0;
  const linea = t=>{ c.append(el("p",null,t)); n++; };
  // Lo apuntado desde el calendario (cal:true) se puede quitar; lo demás no se toca
  const lineaCal = (t, quita)=>{
    if(!quita) return linea(t);
    const fl = el("div","fila"); fl.append(el("p",null,t));
    const b = el("button","hq-btn","Quitar"); b.type = "button"; b.addEventListener("click", quita);
    fl.append(b); c.append(fl); n++;
  };
  (ctx.ses[f]||[]).forEach(s=>{
    const ns = serieN(s);
    lineaCal("Fuerza: "+(s.nombre || "sesión")+(ns ? ", "+ns+(ns===1 ? " serie" : " series") : "")+(s.origen==="reloj" ? ", reloj" : ""),
      s.cal===true ? ()=>quitaApunte("sesiones", s.id, "este entreno") : null);
  });
  (ctx.car[f]||[]).forEach(x=>lineaCal("Carrera: "+(x.km!=null ? String(x.km).replace(".",",")+" km" : "")+(x.min!=null ? ", "+Math.round(x.min)+" min" : "")+(x.origen==="reloj" ? ", reloj" : ""),
      x.cal===true ? ()=>quitaApunte("carrera", x.id, "esta carrera") : null));
  const dd = r.dias && r.dias[f];
  if(dd && dd.hecho && !(ctx.ses[f]||[]).length && !(ctx.car[f]||[]).length){
    const sm = sesionCod(dd.sesion);
    linea((sm ? sm.n : "Entreno")+", marcada a mano");
  }
  if(dd && dd.modo==="otra" && dd.act) linea("Otra: "+(dd.act.nombre||"actividad")+", "+dd.act.min+" min, "+dd.act.int);
  if(dd && dd.modo==="descanso") linea("Descanso");
  if(m.falta) linea("Tocaba "+sesionEn(f,k).n+" y no se hizo.");
  if(m.dieta){
    linea("Dieta: "+nfe(m.dieta.kc)+" de "+nfe(m.dieta.obj)+" kcal, proteína "+nfe(m.dieta.p)+" de "+nfe(m.dieta.objP)+" g"+
          (m.dieta.estado ? ", "+({ok:"cumplida", corta:"corta", pasada:"pasada"})[m.dieta.estado] : ""));
  }
  if(Array.isArray(r.ajustes)) r.ajustes.forEach((a, i)=>{
    if(!a || a.f!==f) return;
    const fila = el("div","fila");
    fila.append(el("p",null,"Ajuste: "+(ETQ_AJ[a.que]||a.que)+(a.deshecho ? ", deshecho" : "")));
    if(!a.deshecho){
      const b = el("button","hq-btn","Deshacer"); b.type = "button";
      b.addEventListener("click", ()=>{
        const r2 = leeReg(); if(!r2) return;
        let nr; try{ nr = PLAZOS.deshacerAjuste(r2, i); }catch(e){ return; }
        if(guardaReg(nr)) render();
      });
      fila.append(b);
    }
    c.append(fila); n++;
  });
  if(!n) c.append(el("p",null,"Sin registro."));
  if(f <= h){ pintaCambio(c, f, r, h, ctx, dd); pintaApuntar(c, f, r); }
  return c;
}

// ---- v3.4: apuntar la carrera o el entreno de un día (hoy o pasado) desde el calendario
// Se guarda en registro_v1 con el mismo formato que Registro (sesiones y carrera), más cal:true.
function quitaApunte(clave, id, txt){
  if(!confirm("¿Quitar "+txt+" del registro?")) return;
  const r = leeReg(); if(!r || !Array.isArray(r[clave])) return;
  r[clave] = r[clave].filter(x=>!(x && x.cal===true && x.id===id));
  if(guardaReg(r)) render();
}
const numA = s=>{ const x = parseFloat(String(s).replace(",",".")); return isFinite(x) ? x : 0; };
// Bloque que toca en una fecha: misma cuenta que semanaCiclo; fuera del ciclo, el bloque abierto
function faseDeFecha(r, f){
  if(!r || !esFecha(r.inicio)) return fase;
  const w = Math.round((deIso(lunesDe(f))-deIso(lunesDe(r.inicio)))/6048e5) + 1;
  const ks = Object.keys(E.fases);
  if(w < 1) return ks[0];
  return ks.find(k=>w>=E.fases[k].s0 && w<=E.fases[k].s1) || fase;
}
let apF = null, apTipo = null, apCod = null, apEj = [], apDur = "", apAb = {0:true}, apMsg = "", apCar = {tipo:null, km:"", min:""};
function apNuevaSesion(r, f, cod){
  apCod = cod;
  const fe = E.fases[faseDeFecha(r, f)];
  const d = sesionCod(cod);
  apEj = d.ej.map(([t,n])=>({n:n, t:t, series:Array.from({length:fe.esquema[t][0]}, ()=>({kg:"", reps:""}))}));
  apAb = {0:true};
}
function pintaApuntar(c, f, r){
  if(apF !== f){ apF = f; apTipo = null; apMsg = ""; }
  const k = (deIso(f).getDay()+6)%7;
  const fila = el("div","hq-fila");
  const bt = (t, tipo)=>{
    const b = el("button","hq-btn"+(apTipo===tipo ? " prim" : ""),t); b.type = "button";
    b.addEventListener("click", ()=>{
      apMsg = "";
      if(apTipo===tipo){ apTipo = null; }
      else{
        apTipo = tipo;
        if(tipo==="entreno"){
          const toca = sesionEn(f, k);
          const nat = toca && toca.tipo==="fuerza" ? toca.cod : E.dias.find(x=>x.tipo==="fuerza").cod;
          apNuevaSesion(r, f, nat); apDur = "";
        } else {
          const s = sesionEn(f, k), toca = s ? s.cod : null;
          apCar = {tipo: toca==="M" ? "Calidad" : toca==="J" ? "Tirada larga" : "Rodaje", km:"", min:""};
        }
      }
      pintaCalendario();
    });
    fila.append(b);
  };
  bt("Apuntar carrera", "carrera"); bt("Apuntar entreno", "entreno");
  c.append(fila);
  if(apTipo==="carrera") c.append(formApCarrera(f));
  if(apTipo==="entreno") c.append(formApEntreno(f, r));
}
function apAviso(f, txt){ apMsg = txt; pintaCalendario(); }
function formApCarrera(f){
  const w = el("div","hq-form");
  const campo = (t, nodo)=>{ const l = el("label",null,t); l.append(nodo); w.append(l); return nodo; };
  const tp = campo("Tipo", el("select"));
  ["Rodaje","Calidad","Tirada larga","Test 5 km"].forEach(x=>{ const o = el("option",null,x); o.value = x; tp.append(o); });
  tp.value = apCar.tipo;
  const km = campo("Km", el("input")); km.inputMode = "decimal"; km.placeholder = "8,2"; km.value = apCar.km;
  const mi = campo("Minutos", el("input")); mi.inputMode = "decimal"; mi.placeholder = "52"; mi.value = apCar.min;
  tp.addEventListener("change", ()=>{ apCar.tipo = tp.value; });
  km.addEventListener("input", ()=>{ apCar.km = km.value; });
  mi.addEventListener("input", ()=>{ apCar.min = mi.value; });
  const ok = el("button","hq-btn prim","Guardar carrera"); ok.type = "button"; ok.style.gridColumn = "1/-1";
  ok.addEventListener("click", ()=>{
    const kk = numA(km.value), mm = numA(mi.value);
    if(!(kk>0) || !(mm>0)) return apAviso(f, "Pon los km y los minutos.");
    if(registroIlegible()) return apAviso(f, "No se puede leer el registro.");
    const r = leeReg() || regVacio();
    r.carrera = Array.isArray(r.carrera) ? r.carrera : [];
    const nueva = {id:Date.now(), f:f, tipo:tp.value, km:kk, min:mm, cal:true};
    if(window.Garmin) window.Garmin.preguntaRepetida(r, "carrera", nueva);
    r.carrera.push(nueva);
    r.carrera.sort((x,y)=>x.f<y.f ? -1 : x.f>y.f ? 1 : 0);
    if(!guardaReg(r)) return apAviso(f, "No se pudo guardar.");
    apTipo = null; apMsg = ""; render();
  });
  w.append(ok);
  if(apMsg) w.append(el("p","nota",apMsg));
  return w;
}
function formApEntreno(f, r){
  const w = el("div","hq-form");
  const l1 = el("label","full","Sesión del plan");
  const sel = el("select");
  diasDe(f).filter(x=>x.tipo==="fuerza").forEach(x=>{ const o = el("option",null,x.dia+": "+x.n); o.value = x.cod; sel.append(o); });
  sel.value = apCod; l1.append(sel); w.append(l1);
  sel.addEventListener("change", ()=>{ apNuevaSesion(r, f, sel.value); pintaCalendario(); });
  const l2 = el("label","full","Duración en minutos (opcional)");
  const du = el("input"); du.inputMode = "numeric"; du.placeholder = "60"; du.value = apDur; l2.append(du); w.append(l2);
  du.addEventListener("input", ()=>{ apDur = du.value; });
  apEj.forEach((e, i)=>{
    const det = el("details","ap-ej full"); det.open = !!apAb[i];
    det.addEventListener("toggle", ()=>{ apAb[i] = det.open; });
    det.append(el("summary",null,e.n+", "+e.series.length+(e.series.length===1 ? " serie" : " series")));
    e.series.forEach((s, j)=>{
      const fl = el("div","ap-fila");
      fl.append(el("span",null,"S"+(j+1)));
      const kg = el("input"); kg.inputMode = "decimal"; kg.placeholder = "kg"; kg.value = s.kg; kg.setAttribute("aria-label","kg");
      const rp = el("input"); rp.inputMode = "numeric"; rp.placeholder = "reps"; rp.value = s.reps; rp.setAttribute("aria-label","repeticiones");
      kg.addEventListener("input", ()=>{ s.kg = kg.value; });
      rp.addEventListener("input", ()=>{ s.reps = rp.value; });
      fl.append(kg, rp); det.append(fl);
    });
    const acc = el("div","hq-fila");
    const mas = el("button","hq-btn","+ Serie"); mas.type = "button";
    mas.addEventListener("click", ()=>{ e.series.push({kg:"", reps:""}); apAb[i] = true; pintaCalendario(); });
    const men = el("button","hq-btn","Quitar serie"); men.type = "button";
    men.addEventListener("click", ()=>{ if(e.series.length > 1){ e.series.pop(); apAb[i] = true; pintaCalendario(); } });
    acc.append(mas, men); det.append(acc);
    w.append(det);
  });
  const ok = el("button","hq-btn prim","Guardar entreno"); ok.type = "button"; ok.style.gridColumn = "1/-1";
  ok.addEventListener("click", ()=>{
    const ej = apEj.map(e=>({n:e.n, t:e.t, notas:"",
      series: e.series.filter(s=>numA(s.reps)>0).map(s=>({kg:numA(s.kg), reps:numA(s.reps), tipo:"N"}))})).filter(e=>e.series.length);
    if(!ej.length) return apAviso(f, "Apunta las repeticiones de al menos una serie.");
    if(registroIlegible()) return apAviso(f, "No se puede leer el registro.");
    const r2 = leeReg() || regVacio();
    const d = diasDe(f).find(x=>x.cod===apCod), mn = numA(apDur);
    r2.sesiones = Array.isArray(r2.sesiones) ? r2.sesiones : [];
    const nueva = {id:Date.now(), fecha:f, fase:faseDeFecha(r2, f), dia:d.cod, nombre:d.dia+": "+d.n,
      dur: mn>0 ? Math.round(mn*60) : 0, ej:ej, abd:null, cal:true};
    if(window.Garmin) window.Garmin.preguntaRepetida(r2, "fuerza", nueva);
    r2.sesiones.push(nueva);
    r2.sesiones.sort((x,y)=>x.fecha<y.fecha ? -1 : x.fecha>y.fecha ? 1 : x.id-y.id);
    if(!guardaReg(r2)) return apAviso(f, "No se pudo guardar.");
    apTipo = null; apMsg = ""; render();
  });
  w.append(ok);
  if(apMsg) w.append(el("p","nota",apMsg));
  return w;
}

// ---- corregir un día pasado (o el de hoy) desde el calendario
let cambF = null, cambSub = null, cambAv = null, cambMsg = null;
function guardaCambio(f, dia){
  const h = hoy();
  if(registroIlegible()){ cambMsg = {f:f, t:"No se puede leer el registro."}; pintaCalendario(); return; }
  const r = leeReg() || regVacio();
  let nr = null;
  try{ nr = PLAZOS.corregirDia(r, f, dia, h); }catch(e){}
  if(!nr){ cambMsg = {f:f, t:"No se puede guardar este cambio."}; pintaCalendario(); return; }
  if(!guardaReg(nr)){ cambMsg = {f:f, t:"No se pudo guardar."}; pintaCalendario(); return; }
  let idx = [];
  try{ idx = PLAZOS.revisarAjustes(nr, f, planDe(f), esFecha(nr.plazos_desde) ? nr.plazos_desde : undefined) || []; }catch(e){}
  cambF = null; cambSub = null; cambMsg = null;
  cambAv = idx.length ? {f:f, idx:idx} : null;
  render();
}
function pintaCambio(c, f, r, h, ctx, dd){
  if(cambMsg && cambMsg.f===f) c.append(el("p","nota",cambMsg.t));
  if(cambAv && cambAv.f===f){
    cambAv.idx.forEach(i=>{
      const a = r.ajustes && r.ajustes[i];
      if(!a || a.deshecho) return;
      const av = el("div","avi");
      av.append(el("p",null,"Con este cambio, este ajuste ya no hace falta: "+(ETQ_AJ[a.que]||a.que)));
      const b = el("button","hq-btn","Deshacer"); b.type = "button";
      b.addEventListener("click", ()=>{
        const r2 = leeReg(); if(!r2) return;
        let nr; try{ nr = PLAZOS.deshacerAjuste(r2, i); }catch(e){ return; }
        if(guardaReg(nr)) render();
      });
      av.append(b); c.append(av);
    });
  }
  const fila = el("div","hq-fila");
  if(cambF !== f){
    const b = el("button","hq-btn","Cambiar"); b.type = "button";
    b.addEventListener("click", ()=>{ cambF = f; cambSub = null; cambMsg = null; pintaCalendario(); });
    fila.append(b);
    if(dd && dd.corregido === true){
      const q = el("button","hq-btn","Quitar"); q.type = "button";
      q.addEventListener("click", ()=>guardaCambio(f, null));
      fila.append(q);
    }
    c.append(fila); return;
  }
  const k = (deIso(f).getDay()+6)%7, semana = diasDe(f), suya = sesionEn(f, k), cod = suya ? suya.cod : null;
  const pasado = f < h, sinSes = !(ctx.ses[f]||[]).length && !(ctx.car[f]||[]).length;
  const manual = pasado && sinSes ? {hecho:true} : {};
  const cuerpo = el("div","hq");
  cuerpo.append(el("h3",null,"¿Qué hiciste?"));
  const ops = el("div","hq-ops");
  const m = dd && dd.modo;
  const op = (txt, sub, activo, fn)=>{
    const b = el("button","hq-op"); b.type = "button"; b.append(document.createTextNode(txt));
    if(sub) b.append(el("small",null,sub));
    b.setAttribute("aria-pressed", activo ? "true":"false");
    b.addEventListener("click", fn); ops.append(b);
  };
  const libre = !suya && k<5;
  op("Lo que toca", suya ? suya.n : libre ? "Descanso" : "Fin de semana", m==="plan",
     ()=>guardaCambio(f, libre ? {modo:"descanso", sesion:null} : Object.assign({modo:"plan", sesion:cod}, manual)));
  op("Otro entreno", "del plan", cambSub==="otro" || m==="otro_plan", ()=>{ cambSub = "otro"; pintaCalendario(); });
  op("Otra actividad", null, cambSub==="otra" || m==="otra", ()=>{ cambSub = "otra"; pintaCalendario(); });
  op("Descanso", null, m==="descanso", ()=>guardaCambio(f, {modo:"descanso", sesion:null}));
  cuerpo.append(ops);
  if(cambSub==="otro"){
    const ch = el("div","hq-chips");
    semana.forEach(x=>{
      const b = el("button","chip",x.n); b.type = "button";
      b.setAttribute("aria-selected", dd && dd.modo==="otro_plan" && dd.sesion===x.cod ? "true":"false");
      b.addEventListener("click", ()=>guardaCambio(f, Object.assign({modo:"otro_plan", sesion:x.cod}, manual)));
      ch.append(b);
    });
    cuerpo.append(ch);
  }
  if(cambSub==="otra") cuerpo.append(formActividad(dd && dd.modo==="otra" ? dd.act : null, d=>guardaCambio(f, d)));
  const x = el("button","hq-btn","Dejarlo como está"); x.type = "button";
  x.addEventListener("click", ()=>{ cambF = null; cambSub = null; pintaCalendario(); });
  cuerpo.append(x);
  c.append(cuerpo);
}
document.getElementById("calen").addEventListener("toggle", pintaCalendario);

function pintaV26(){
  try{ pintaPregunta(); pintaAvisos(); pintaParon(); pintaCalendario(); }catch(e){ if(window.console) console.error(e); }
}
// Si Registro o Menús cambian algo (un entreno, el peso), se repinta aquí
window.addEventListener("gd:peso", ()=>{ if(!silencio) pintaV26(); });
window.addEventListener("gd:registro", ()=>{ if(!silencio) pintaV26(); });

// ---- v3.9.4: cambiar las sesiones de día (cualquiera, desde la v3.9.7), desde esta semana
let moverSel = null, moverMsg = "";
function guardaOrden(mod){
  moverSel = null;
  moverMsg = MODULOS.guarda(mod) ? "" : "No se pudo guardar.";
  if(moverMsg){ pintaMover(); return; }
  window.dispatchEvent(new CustomEvent("gd:modulos"));
}
function pintaMover(){
  const box = document.getElementById("mover-cuerpo"); box.replaceChildren();
  // Los días que ya pasaron no se tocan: entre semana se mueve de hoy en adelante;
  // el sábado y el domingo, la semana que viene.
  const w = (new Date().getDay()+6)%7, finde = w >= 5;
  const h = finde ? sumaDias(lunesDe(hoy()), 7) : hoy(), desde = finde ? 0 : w;
  box.append(el("p","nota","Toca dos días para intercambiarlos, también el fin de semana. Vale "+(finde ? "desde el lunes que viene" : "desde hoy")+" y las semanas siguientes, hasta que vuelvas al plan. La comida de cada día sigue a su entreno; el viernes y el sábado le suman la del turno."));
  MODULOS.NOMBRES.forEach((nombre,i)=>{
    const d = sesionEn(h, i);
    const b = el("button","hq-op"); b.type = "button";
    b.append(document.createTextNode(nombre), el("small",null, d ? d.n : "Descanso"));
    b.setAttribute("aria-pressed", moverSel===i ? "true":"false");
    if(i < desde){ b.disabled = true; box.append(b); return; }
    b.addEventListener("click", ()=>{
      if(moverSel===null || moverSel===i){ moverSel = moverSel===i ? null : i; pintaMover(); return; }
      guardaOrden(MODULOS.mover(MODULOS.lee(), h, moverSel, i, E.dias));
    });
    box.append(b);
  });
  if(MODULOS.ordenDe(MODULOS.lee(), h, E.dias)){
    const v = el("button","hq-btn","Volver al plan"); v.type = "button";
    // Si algún día ya pasado de esta semana va movido, volver al plan vale desde el lunes que viene
    // desde es como mucho viernes: hasta ahí el plan pone E.dias[i] en el día i
    const o = MODULOS.ordenDe(MODULOS.lee(), h, E.dias), limpio = o.slice(0, desde).every((c,i)=>c===E.dias[i].cod);
    const f = limpio ? h : sumaDias(lunesDe(h), 7);
    v.addEventListener("click", ()=>guardaOrden(MODULOS.restablecer(MODULOS.lee(), f, E.dias)));
    box.append(v);
  }
  MODULOS.avisos(E.dias, MODULOS.lee(), h, E.ej).forEach(t=>{
    const c = el("div","avi"); c.append(el("p",null,t)); box.append(c);
  });
  box.append(el("p","nota","Las sesiones siguen siendo las mismas: solo cambian de día."));
  if(moverMsg) box.append(el("p","nota",moverMsg));
}
window.addEventListener("gd:modulos", ()=>{ cacheDias = {}; render(); });

function render(){ pintaMover(); pintaFases(); pintaDias(); pintaSesion(); pintaKm(); pintaMis(); pintaV26(); }

// Al abrir: el día de hoy (sábado y domingo sin sesión, descanso) y el bloque que toca hoy
// según la fecha de inicio del Registro (misma cuenta que menu/a6.js). Sin fecha
// o fuera del ciclo, el bloque que dejaste elegido a mano.
function faseDeHoy(){
  const t = lee("registro_v1"); if(!t) return null;
  const ini = JSON.parse(t).inicio;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(ini||"")) return null;
  const lun = d=>{ const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()); x.setDate(x.getDate()-(x.getDay()+6)%7); return x.getTime(); };
  const [a,m,d] = ini.split("-").map(Number);
  const w = Math.round((lun(new Date())-lun(new Date(a,m-1,d)))/6048e5) + 1;
  const ks = Object.keys(E.fases);
  if(w < 1) return ks[0];
  return ks.find(k=>w>=E.fases[k].s0 && w<=E.fases[k].s1) || null;
}
try{
  const f = lee("e_fase"); if(f && E.fases[f]) fase = f;
}catch(e){}
try{ const h = faseDeHoy(); if(h) fase = h; }catch(e){}
{ const w = (new Date().getDay()+6)%7; dia = w < 5 || sesionEn(hoy(), w) ? w : -1;
  try{ const r = leeReg(), d = r && r.dias && r.dias[hoy()]; const i = d && (d.modo==="plan" || d.modo==="otro_plan") ? idxHoy(codApuntado(d)) : -1; if(i>=0) dia = i; }catch(e){} }
pintaZonas(); pintaVariantes(); render();

// v4.1.1: puente de solo lectura para el frontend 4.0 (docs/v4/). No guarda nada.
// dia(fecha) devuelve la sesión que toca ese día (con tus cambios de día y tu rutina) y si está hecha.
window.GD = window.GD || {};
window.GD.entreno = {
  dia(f){
    f = f || hoy();
    const w = (deIso(f).getDay()+6)%7, r = leeReg();
    const eleccion=r?.dias?.[f];
    let semana=diasDe(f);
    try{ semana=RUTINA.aplicar(semana,leeRut()); }catch(e){}
    // «Lo que toca» sigue el calendario. Una sustitución explícita sigue su código.
    const d=eleccion?.modo==="otro_plan" ? semana.find(x=>x.cod===eleccion.sesion) : MODULOS.enDia(semana,w);
    let fa = fase; try{ fa = faseDeHoy() || fase; }catch(e){}
    // Hecha: una sesión de fuerza, una carrera o el día marcado como hecho, igual que el Registro
    const hecha = !!(r && ((r.sesiones || []).some(s=>s.fecha===f) || (r.carrera || []).some(c=>c.f===f) || (r.dias && r.dias[f] && r.dias[f].hecho)));
    if(eleccion?.modo==="otra" && eleccion.act){
      const a=eleccion.act;
      const intensidad=INTS_ACT.find(x=>x[0]===a.int)?.[1];
      return {fecha:f,fase:fa,hecha,tipo:"actividad",n:a.nombre||"Otra actividad",
        sub:intensidad?"Intensidad "+intensidad.toLowerCase():"Otra actividad",
        dur:a.min+" min",ej:[],actividad:a.tipo};
    }
    if(eleccion?.modo==="descanso" || !d || d.tipo==="descanso") return {fecha:f, fase:fa, descanso:true, hecha};
    // La misma duración que enseña la pestaña (pintaSesion)
    const fx = E.fases[fa]; let dur = d.dur || "";
    try{
      const du = d.editado ? RUTINA.duracion(d, RUTINA.aplicar(diasDe(f), null).find(x=>x.cod===d.cod), fx.esquema) : null;
      dur = du ? RUTINA.txtDur(du) : d.minCarrera ? (d.calMin + d.minCarrera)+" min" : d.cod==="J" ? fx.largo[0]+"-"+fx.largo[1]+" min" : d.dur;
    }catch(e){}
    return {fecha:f, fase:fa, cod:d.cod, n:d.n, sub:d.sub || "", tipo:d.tipo, dur:dur || "",
      ej:(d.ej || []).map(e=>Array.isArray(e) ? e[1] : e.n).filter(Boolean), hecha};
  }
};
