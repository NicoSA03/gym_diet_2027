// Rutina propia, tiempos editables y plan según métricas (v3.9.5). Sin pantalla y sin
// almacenamiento: solo la cuenta. La verificación está en menu/ver_rutina.py.
//
// Qué hace:
//   1. Tiempos: cambia los minutos de calentamiento, los descansos entre series y los
//      minutos de carrera de cada día, y calcula cuánto dura la sesión (minutos).
//   2. Rutina propia: una sesión hecha por ti que sustituye a la del plan en un día.
//   3. Plan según métricas: con días, minutos, objetivo y nivel propone una semana o
//      dice que es imposible y qué reajustar (generarPlan).
// Reglas fijas:
//   Nunca modifica lo que recibe: devuelve copias. Quien llama decide si guarda.
//   Todo vive en una clave propia del móvil, rutina_v1. El plan (E.dias, R.dias) y el
//   registro (registro_v1) no se tocan: aplicar() pone la rutina encima al pintar.
//   Sin nada guardado, aplicar() devuelve el plan tal cual.
//   Formato de rutina_v1:
//     {v:1,
//      tiempos:{L:{cal:12, desc:{T1:150,T2:90,T3:60,TF:45}}, M:{min:50}},
//      propias:{id:{n, tipo:"fuerza"|"carrera", cal, tabata, ej:[{t,n,s,r,rir}], min, texto}},
//      dia:{L:id, M:"-"}     ("-" = ese día descanso)
//      antes:{...}|null,     (el reparto de días previo al último plan generado, para deshacer)
//      planes:{gimnasio:[5 días], casa:[5 días]}}   (el último plan de cada tipo, v3.9.8)

const RUTINA = (function(){
  const TIERS = ["T1","T2","T3","TF"];
  // Descanso entre series por tipo de ejercicio, en segundos (lo que se usa si no lo cambias)
  const DESC = {T1:180, T2:120, T3:90, TF:60};   // los mismos que el temporizador del Registro (payload_registro.py)
  const TRABAJO = 35;      // segundos que dura una serie
  const CAMBIO = 30;       // segundos para pasar de un ejercicio a otro
  const TABATA_MIN = 6;    // tabata 20-20: 5:20 de reloj y montarlo
  const MAX_MIN = 80;      // tope de una sesión de fuerza, abdominales incluidos (solo avisa; la carrera no lo tiene)
  const LIM = {cal:[0,30], desc:[15,300], min:[10,300], s:[1,10], rir:[0,5]};   // carrera hasta 5 h: una media o una maratón caben
  const DIAS_COD = ["L","M","X","J","V"];
  const NOMBRE_DIA = {L:"Lunes", M:"Martes", X:"Miércoles", J:"Jueves", V:"Viernes"};

  const clon = o => JSON.parse(JSON.stringify(o));
  const propio = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const num = (x, [a, b]) => { const n = Number(x); return Number.isFinite(n) && n >= a && n <= b ? Math.round(n) : null; };
  const txt = (x, max) => String(x == null ? "" : x).replace(/\s+/g, " ").trim().slice(0, max);

  function vacia(){ return {v:1, tiempos:{}, propias:{}, dia:{}, antes:null, planes:{}}; }

  // Limpia lo que venga del móvil: lo que no se entiende se descarta, nunca da error.
  function valida(o){
    const r = vacia();
    if(!o || o.v !== 1) return r;
    Object.keys(o.tiempos || {}).forEach(c => {
      if(DIAS_COD.indexOf(c) < 0) return;
      const t = o.tiempos[c] || {}, s = {};
      const cal = num(t.cal, LIM.cal); if(cal !== null) s.cal = cal;
      const mi = num(t.min, LIM.min); if(mi !== null) s.min = mi;
      if(t.desc){ const d = {}; TIERS.forEach(k => { const v = num(t.desc[k], LIM.desc); if(v !== null) d[k] = v; });
        if(Object.keys(d).length) s.desc = d; }
      if(Object.keys(s).length) r.tiempos[c] = s;
    });
    Object.keys(o.propias || {}).forEach(id => {
      const k = txt(id, 40); if(k === "__proto__") return;
      const p = validaPropia(o.propias[id]); if(p) r.propias[k] = p;
    });
    Object.keys(o.dia || {}).forEach(c => {
      const v = o.dia[c];
      if(DIAS_COD.indexOf(c) >= 0 && (v === "-" || propio(r.propias, v))) r.dia[c] = v;
    });
    if(o.antes && typeof o.antes === "object") r.antes = clon(o.antes);
    // Los dos últimos planes generados (con gimnasio y sin él), para cambiar de uno a otro
    MATERIAL.forEach(k => {
      const sem = o.planes && o.planes[k];
      if(!Array.isArray(sem) || sem.length !== DIAS_COD.length) return;
      const limpio = sem.map((x, i) => ({cod: DIAS_COD[i], dia: NOMBRE_DIA[DIAS_COD[i]], p: x && x.p ? validaPropia(x.p) : null, min: num(x && x.min, [0, 300]) ?? 0}));
      if(limpio.some(x => x.p)) r.planes[k] = limpio;
    });
    return r;
  }

  // Una rutina propia válida o null. Fuerza: al menos un ejercicio. Carrera: minutos.
  function validaPropia(p){
    if(!p) return null;
    const n = txt(p.n, 40), tipo = p.tipo === "carrera" ? "carrera" : "fuerza";
    if(!n) return null;
    const out = {n, tipo, cal: num(p.cal, LIM.cal) ?? 10};
    if(tipo === "fuerza"){
      out.tabata = p.tabata ? txt(p.tabata, 2) : null;
      out.ej = (Array.isArray(p.ej) ? p.ej : []).map(e => e && {
        t: TIERS.indexOf(e.t) >= 0 ? e.t : "T2", n: txt(e.n, 60),
        s: num(e.s, LIM.s) ?? 3, r: txt(e.r, 10) || "8-12", rir: num(e.rir, LIM.rir) ?? 2
      }).filter(e => e && e.n).slice(0, 12);
      if(!out.ej.length) return null;
    } else {
      out.min = num(p.min, LIM.min) ?? 45;
      out.texto = txt(p.texto, 200) || "Continuo en Z2.";
    }
    return out;
  }

  function descansos(rut, cod){
    const t = (rut && rut.tiempos && rut.tiempos[cod]) || {};
    return Object.assign({}, DESC, t.desc || {});
  }

  // aplicar(dias, rut) -> copia de los días del plan con la rutina encima.
  // En un ejercicio de rutina propia va un tercer dato con su pauta: [tier, nombre, [s, reps, "RIR n"]].
  function aplicar(dias, rut){
    rut = valida(rut);
    return clon(dias).map(d => {
      const t = rut.tiempos[d.cod] || {}, a = rut.dia[d.cod];
      if(a === "-"){
        return Object.assign(d, {n:"Descanso", sub:"Día libre en tu plan", tipo:"descanso", ej:[], tabata:null, calMin:0, dur:"", nota:"", propia:true});
      }
      const p = a && propio(rut.propias, a) ? rut.propias[a] : null;
      if(p){
        d.n = p.n; d.sub = "Rutina propia"; d.tipo = p.tipo; d.propia = true; d.nota = "";
        d.calMin = p.cal;
        if(p.tipo === "fuerza"){
          d.ej = p.ej.map(e => [e.t, e.n, [e.s, e.r, "RIR " + e.rir]]);
          d.tabata = p.tabata || null;
        } else { d.ej = []; d.tabata = null; d.texto = p.texto; d.minCarrera = p.min; }
      }
      if(t.cal != null) d.calMin = t.cal;
      d.editado = !!(p || Object.keys(t).length);   // true si tu rutina cambia algo de este día
      if(d.tipo === "carrera" && t.min != null) d.minCarrera = t.min;
      if(d.tipo === "fuerza") d.desc = descansos(rut, d.cod);
      return d;
    });
  }

  // minutos(dia, esquema) -> duración prevista en minutos enteros (null en carrera sin minutos propios). dia es uno de los
  // que devuelve aplicar(); esquema es el del bloque (E.fases[f].esquema).
  // Fuerza: calentamiento + cada serie (trabajo y descanso) + cambios + tabata.
  function minutos(d, esquema){
    if(!d) return 0;
    if(d.tipo === "descanso") return 0;
    if(d.tipo === "carrera") return d.minCarrera ? (d.calMin || 0) + d.minCarrera : null;   // sin minutos propios manda el texto del plan
    const desc = d.desc || DESC;
    let s = (d.calMin || 0) * 60;
    (d.ej || []).forEach(x => {
      const p = x[2] || (esquema && esquema[x[0]]) || [3];
      s += Number(p[0]) * (TRABAJO + (desc[x[0]] ?? DESC.T2)) + CAMBIO;
    });
    if(d.tabata) s += TABATA_MIN * 60;
    return Math.round(s / 60);
  }

  // duracion(dia, delPlan, esquema) -> {min, max, pasa} para la cabecera, o null si no es fuerza.
  //   En un día del plan la cuenta absoluta no sirve (no sabe de superseries): se toma el
  //   rango del plan («65-80 min») y se mueve lo que suman o restan tus cambios.
  //   delPlan es ese mismo día sin rutina (aplicar(dias, null)[i]). En una rutina propia, la cuenta tal cual.
  function duracion(d, delPlan, esquema){
    if(!d || d.tipo !== "fuerza") return null;
    const m = minutos(d, esquema), r = !d.propia && delPlan && String(delPlan.dur || "").match(/(\d+)\s*-\s*(\d+)/);
    if(!r) return {min:m, max:m, pasa: m > MAX_MIN};
    const dl = m - minutos(delPlan, esquema), lo = Number(r[1]) + dl, hi = Number(r[2]) + dl;
    return {min:lo, max:hi, pasa: hi > MAX_MIN};
  }
  const txtDur = x => x ? (x.min === x.max ? "≈ " + x.min : x.min + "-" + x.max) + " min" : "";

  // tiposSesion(sesiones, rut) -> copia de {cod: tipo} con tu rutina encima, para la comida (v3.9.8).
  //   La comida va con el entreno: si en un día pones una carrera propia, ese día come como
  //   carrera; si un plan generado lo deja libre, vale "descanso". sesiones es M.sesiones.
  function tiposSesion(sesiones, rut){
    const r = valida(rut), out = Object.assign({}, sesiones || {});
    Object.keys(out).forEach(cod => {
      const a = r.dia[cod];
      if(a === "-") out[cod] = "descanso";
      else if(a && propio(r.propias, a)) out[cod] = r.propias[a].tipo;
    });
    return out;
  }

  // sesionDieta(cod, tiposPlan, rut) -> qué sesión debe restar la comida (PLAZOS.dietaDelDia) en el
  //   día en que cae la sesión cod, si tu rutina la cambia: null si la deja libre, cod si sigue
  //   siendo del mismo tipo, o la primera sesión del plan de su tipo nuevo (fuerza o carrera).
  //   undefined si la rutina no toca ese día (manda el plan).
  function sesionDieta(cod, tiposPlan, rut){
    const r = valida(rut), a = cod && r.dia[cod];
    if(!a) return undefined;
    if(a === "-") return null;
    if(!propio(r.propias, a)) return undefined;
    const t = r.propias[a].tipo, plan = tiposPlan || {};
    if(plan[cod] === t) return cod;
    const otra = Object.keys(plan).filter(c => plan[c] === t)[0];
    return otra || null;
  }

  // ---------------------------------------------------------------- plan según métricas
  // Solo pide lo que usa. Peso, altura o edad no cambian la rutina, así que no se piden.
  const PREGUNTAS = {
    dias:     {txt:"Días por semana", ops:[2,3,4,5]},
    min:      {txt:"Minutos por sesión", rango:[35,120]},
    objetivo: {txt:"Objetivo", ops:["musculo","fuerza","carrera","salud"]},
    nivel:    {txt:"Nivel", ops:["inicio","medio","avanzado"]},
    material: {txt:"Dónde entrenas", ops:["gimnasio","casa"]},
  };
  const MATERIAL = ["gimnasio","casa"];
  // Cuántas sesiones de fuerza y de carrera según objetivo y días
  const REPARTO = {
    musculo: {2:[2,0], 3:[3,0], 4:[3,1], 5:[3,2]},
    fuerza:  {2:[2,0], 3:[3,0], 4:[3,1], 5:[3,2]},
    carrera: {2:[1,1], 3:[1,2], 4:[2,2], 5:[2,3]},
    salud:   {2:[1,1], 3:[2,1], 4:[2,2], 5:[3,2]},
  };
  // Qué días se usan, separando lo más posible
  const HUECOS = {2:["L","J"], 3:["L","X","V"], 4:["L","M","J","V"], 5:["L","M","X","J","V"]};
  const SERIES = {inicio:{T1:3,T2:3,T3:2,TF:2}, medio:{T1:4,T2:3,T3:3,TF:3}, avanzado:{T1:5,T2:4,T3:3,TF:3}};
  const REPS = {
    musculo:{T1:"6-8", T2:"8-12", T3:"12-15", TF:"15-20"},
    fuerza: {T1:"3-5", T2:"5-8",  T3:"8-12",  TF:"12-15"},
    carrera:{T1:"8-10",T2:"10-12",T3:"12-15", TF:"15-20"},
    salud:  {T1:"8-10",T2:"10-12",T3:"12-15", TF:"15-20"},
  };
  // Sin gimnasio (peso corporal, banda y mancuernas ligeras) hacen falta más repeticiones
  const REPS_CASA = {T1:"10-15", T2:"12-15", T3:"15-20", TF:"15-25"};
  const RIR = {inicio:3, medio:2, avanzado:1};
  const MIN_EJ = 3;        // menos de tres ejercicios ya no es una sesión de cuerpo entero
  const MIN_SERIES = 2;
  const MIN_MIN = 35;      // con menos, ni tres ejercicios a dos series caben

  function faltan(m){ return Object.keys(PREGUNTAS).filter(k => m == null || m[k] == null || m[k] === ""); }

  // Comprueba las métricas. Devuelve {ok:true, m} con los valores limpios o
  // {ok:false, faltan:[...]} o {ok:false, motivo:"Imposible...", reajuste:"..."}.
  function compruebaMetricas(m){
    const f = faltan(m); if(f.length) return {ok:false, faltan:f};
    const dias = Number(m.dias), min = Number(String(m.min).replace(",", "."));
    if(!Number.isFinite(min)) return {ok:false, motivo:"Los minutos tienen que ser un número.", reajuste:"Escribe los minutos por sesión, por ejemplo 60."};
    if(PREGUNTAS.dias.ops.indexOf(dias) < 0)
      return {ok:false, motivo:"Imposible con " + m.dias + " días por semana.", reajuste:"Elige entre 2 y 5 días: el plan entrena de lunes a viernes."};
    if(!(min >= MIN_MIN))
      return {ok:false, motivo:"Imposible en menos de " + MIN_MIN + " minutos.", reajuste:"Sube a " + MIN_MIN + " minutos o más por sesión."};
    const malas = ["objetivo","nivel","material"].filter(k => PREGUNTAS[k].ops.indexOf(m[k]) < 0);
    if(malas.length) return {ok:false, faltan:malas};
    return {ok:true, m:{dias, min: Math.min(min, 120), objetivo:m.objetivo, nivel:m.nivel, material:m.material}};
  }

  // Una sesión de fuerza a partir de un día de fuerza del plan, recortada para caber en min.
  function sesionFuerza(base, m, cod){
    const ser = SERIES[m.nivel], reps = m.material === "casa" ? REPS_CASA : REPS[m.objetivo], rir = RIR[m.nivel];
    const p = {n: base.n, tipo:"fuerza", cal:10, tabata: base.tabata || null,
      ej: base.ej.map(([t, n]) => ({t, n, s: ser[t], r: reps[t], rir: t === "TF" ? Math.max(rir, 2) : rir}))};
    const dura = () => minutos(aplicar([{cod, tipo:"fuerza", calMin:p.cal, ej:[]}], {v:1, propias:{x:p}, dia:{[cod]:"x"}})[0]);
    // Lo primero que sale es el tabata, luego los ejercicios del final (los accesorios)
    if(dura() > m.min && p.tabata) p.tabata = null;
    while(dura() > m.min && p.ej.length > MIN_EJ) p.ej.pop();
    while(dura() > m.min && p.ej.some(e => e.s > MIN_SERIES)) p.ej.forEach(e => { if(e.s > MIN_SERIES) e.s--; });
    return {p, min: dura()};
  }

  // generarPlan(metricas, dias, casa) -> {ok:true, semana:[...]} o {ok:false, faltan|motivo, reajuste}
  //   dias: E.dias del plan (de ahí salen las sesiones de fuerza de cuerpo entero A, B y C).
  //   casa: E.casa, las tres sesiones sin gimnasio (se usan si material es "casa").
  //   semana: [{cod, dia, p}] con p una rutina propia lista para guardar, o p:null si es descanso.
  function generarPlan(metricas, dias, casa){
    const c = compruebaMetricas(metricas); if(!c.ok) return c;
    const m = c.m, [nF, nC] = REPARTO[m.objetivo][m.dias], huecos = HUECOS[m.dias];
    const bases = (m.material === "casa" ? (casa || []) : (dias || []).filter(d => d.tipo === "fuerza"))
      .filter(d => d && d.ej && d.ej.length);
    if(nF && !bases.length) return {ok:false, motivo:"Imposible: no hay sesiones de fuerza " + (m.material === "casa" ? "sin gimnasio" : "en el plan") + ".",
      reajuste: m.material === "casa" ? "Elige gimnasio o añade sesiones de casa al plan." : "Revisa el plan de entreno."};
    // Alternar: la que más hay va primero, sin dos iguales seguidas si se puede
    const tipos = []; let f = nF, k = nC;
    while(f + k){ const toca = (f >= k) ? (tipos[tipos.length-1] === "fuerza" && k ? "carrera" : "fuerza") : (tipos[tipos.length-1] === "carrera" && f ? "fuerza" : "carrera");
      tipos.push(toca); if(toca === "fuerza") f--; else k--; }
    const semana = []; let iF = 0, iC = 0, peor = null;
    DIAS_COD.forEach(cod => {
      const i = huecos.indexOf(cod);
      if(i < 0){ semana.push({cod, dia:NOMBRE_DIA[cod], p:null}); return; }
      if(tipos[i] === "fuerza"){
        const s = sesionFuerza(bases[iF++ % bases.length], m, cod);
        if(s.min > m.min) peor = Math.max(peor || 0, s.min);
        semana.push({cod, dia:NOMBRE_DIA[cod], p:s.p, min:s.min});
      } else {
        const largo = iC === nC - 1 && nC > 1, mi = Math.min(m.min - 10, MAX_MIN);
        const texto = largo ? "Tirada larga, toda en Z2: tienes que poder hablar."
          : (m.nivel === "inicio" ? "Continuo fácil en Z2." : "Series: 6×(2′ fuerte / 2′ suave) y el resto suave.");
        iC++;
        semana.push({cod, dia:NOMBRE_DIA[cod], p:{n: largo ? "Tirada larga" : "Carrera", tipo:"carrera", cal:10, min:mi, texto}, min: mi + 10});
      }
    });
    if(peor) return {ok:false, motivo:"Imposible que la fuerza quepa en " + m.min + " minutos (necesita " + peor + ").",
      reajuste:"Sube a " + peor + " minutos" + (m.nivel === "inicio" ? "." : " o baja de nivel.")};
    return {ok:true, m, semana};
  }

  // usarPlan(rut, semana) -> copia de la rutina con el plan generado puesto en los días.
  // Guarda el reparto anterior en `antes` para poder deshacerlo.
  //   material ("gimnasio" o "casa") guarda además ese plan en planes[material] para volver a él.
  function usarPlan(rut, semana, material){
    const r = valida(rut);
    const antes = {dia: clon(r.dia), propias: clon(r.propias)};
    Object.keys(r.propias).forEach(id => { if(id.indexOf("gen_") === 0) delete r.propias[id]; });
    r.dia = {};
    semana.forEach(s => {
      if(!s.p){ r.dia[s.cod] = "-"; return; }
      const id = "gen_" + s.cod, p = validaPropia(s.p);
      if(p){ r.propias[id] = p; r.dia[s.cod] = id; }
    });
    r.antes = antes;
    if(MATERIAL.indexOf(material) >= 0) r.planes[material] = clon(semana);
    return valida(r);
  }

  function deshacerPlan(rut){
    const r = valida(rut);
    if(!r.antes) return r;
    // Vuelve el reparto de días de antes. Las rutinas que hiciste después se quedan;
    // las del plan generado (gen_) se cambian por las que hubiera antes.
    const prop = {};
    Object.keys(r.propias).forEach(id => { if(id.indexOf("gen_") !== 0) prop[id] = r.propias[id]; });
    Object.keys(r.antes.propias || {}).forEach(id => { if(id.indexOf("gen_") === 0 || !prop[id]) prop[id] = r.antes.propias[id]; });
    r.dia = clon(r.antes.dia || {}); r.propias = clon(prop); r.antes = null;
    return valida(r);
  }

  return {vacia, valida, validaPropia, aplicar, minutos, duracion, txtDur, descansos, tiposSesion, sesionDieta, faltan, compruebaMetricas,
          generarPlan, usarPlan, deshacerPlan, PREGUNTAS, MATERIAL, DESC, MAX_MIN, LIM};
})();
if(typeof module !== "undefined") module.exports = RUTINA;
