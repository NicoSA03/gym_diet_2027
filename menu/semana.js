// Montar mi semana con preguntas (v4.1). Sin pantalla y sin almacenamiento: solo la cuenta.
// La verificación está en menu/ver_semana.py (python3 menu/ver_semana.py, necesita Node).
//
// Qué hace: con las respuestas del usuario (horario de trabajo, objetivo, días, minutos,
// sueño y datos para las kcal) devuelve una semana de lunes a domingo: tipo de cada día,
// a qué hora entrena y qué sesión, kcal del día y a qué hora come cada toma.
// Si no cabe, devuelve «Imposible» y qué reajustar.
// Reglas fijas:
//   Nunca modifica lo que recibe. No guarda nada: quien llama decide (clave semana_v1).
//   No inventa datos biométricos: si falta peso, altura, edad o sexo, no calcula y los pide.
//   El plan de Abraham no se toca: esto solo se aplica si el usuario pulsa «Usar esta semana».
// Formato de las respuestas (semana_v1):
//   {v:1, patron:"rutina"|"vacaciones",
//    horarios:{rutina:{L:[["08:00","16:00"]], M:[], ...}, vacaciones:{...}}   ([] = día libre;
//             una franja puede cruzar la medianoche, por ejemplo ["22:00","06:00"])
//    gimVacaciones:true|false, objetivo:"mantener"|"hibrido"|"grasa", dias:2..7, min:35..300,
//    material:"gimnasio"|"casa", nivel:"inicio"|"medio"|"avanzado",
//    levantarse:"07:00", acostarse:"23:00", peso, altura, edad, sexo:"h"|"m",
//    opcionales: prefiere:"manana"|"tarde"|"igual", trabajo:"sentado"|"pie"|"fisico",
//    desplaz (min), comidas:3..6, noCome:[...], lesion:"ninguna"|"hombro"|"espalda"|"rodilla",
//    grasa (%), km (por semana, solo híbrido)}

const SEMANA = (function(){
  const DIAS = ["L","M","X","J","V","S","D"];
  const NOMBRE = {L:"Lunes",M:"Martes",X:"Miércoles",J:"Jueves",V:"Viernes",S:"Sábado",D:"Domingo"};
  // Añadidos por Claude, pendientes de que Abraham los apruebe. Con false desaparecen.
  const OPC_GRASA = true;          // pregunta del % de grasa y aviso de la farmacia
  const OPC_GIM_VACACIONES = true; // en vacaciones, preguntar si hay gimnasio

  const OBLIGATORIAS = ["horarios","objetivo","dias","min","material","nivel","levantarse","acostarse","peso","altura","edad","sexo"];
  const OPS = {objetivo:["mantener","hibrido","grasa"], material:["gimnasio","casa"], nivel:["inicio","medio","avanzado"],
    sexo:["h","m"], prefiere:["manana","tarde","igual"], trabajo:["sentado","pie","fisico"], lesion:["ninguna","hombro","espalda","rodilla"]};
  const LIM = {dias:[2,7], min:[35,300], peso:[30,250], altura:[120,230], edad:[14,100], desplaz:[0,180], comidas:[3,6], grasa:[3,60], km:[0,200]};
  const DEF = {prefiere:"igual", trabajo:"pie", desplaz:0, comidas:5, noCome:[], lesion:"ninguna", grasa:null, km:0, patron:"rutina", gimVacaciones:true};

  const MARGEN_SUENO = 120;   // no entrenar en las 2 h antes de acostarse
  const DIGESTION = 60;       // ni en la primera hora tras levantarse
  const PASO = 15;            // las horas se proponen de 15 en 15 min
  const TURNO_LARGO = 480;    // 8 h o más de trabajo en un día
  const TOPE_FUERZA = 80;     // la fuerza no pasa de 80 min (el resto del tiempo, carrera)
  // Actividad del día sin contar el entreno (multiplica el gasto en reposo)
  const NEAT = {libre:1.3, sentado:1.35, pie:1.5, fisico:1.65};
  // Intensidad (MET) de cada sesión: kcal = (MET - 1) × peso × horas, lo que suma al reposo
  const MET = {fuerza:5, carrera:8, series:9, larga:7.5, cardio:6};
  const DEFICIT = {max:300, pct:0.10};   // regla de la v3.6: moderado, nunca más de 300 ni del 10 %
  // Reparto de sesiones: cuántas de fuerza con n días (el resto, carrera o cardio)
  const FUERZA = {
    mantener: n => Math.min(2, n),
    hibrido:  n => Math.min(3, Math.ceil(n / 2)),
    grasa:    n => Math.min(3, n),
  };
  const PESO_TOMA = {Desayuno:3, Comida:4, Cena:3.5, Preentreno:1.2, Postentreno:1.5, Merienda:1.2, "Media mañana":1.2, Recena:1, "Tentempié":1};

  const aMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || "")); if(!m) return null;
    const h = +m[1], mi = +m[2]; return h < 24 && mi < 60 ? h * 60 + mi : null; };
  const aHora = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  const r10 = n => Math.round(n / 10) * 10;
  const num = (x, [a, b]) => { const n = Number(String(x).replace(",", ".")); return x !== "" && x != null && Number.isFinite(n) && n >= a && n <= b ? n : null; };

  // ---------------------------------------------------------------- respuestas
  function franjas(dia){
    if(!Array.isArray(dia)) return null;
    const r = [];
    for(const f of dia.slice(0, 2)){
      const a = aMin(f && f[0]), b = aMin(f && f[1]);
      if(a === null || b === null || a === b) return null;
      r.push([a, b > a ? b : b + 1440]);   // si cruza la medianoche, el final pasa de 1440
    }
    return r;
  }

  function horarioOk(h){ return h && DIAS.every(d => franjas(h[d]) !== null); }

  // faltan(r) -> lista de preguntas obligatorias sin contestar o con un valor que no vale
  function faltan(r){
    r = r || {};
    return OBLIGATORIAS.filter(k => {
      if(k === "horarios") return !horarioOk(r.horarios && r.horarios[r.patron || DEF.patron]);
      if(OPS[k]) return OPS[k].indexOf(r[k]) < 0;
      if(LIM[k]) return num(r[k], LIM[k]) === null;
      if(k === "acostarse" && aMin(r.acostarse) !== null && aMin(r.acostarse) === aMin(r.levantarse)) return true;   // misma hora: no vale
      return aMin(r[k]) === null;
    });
  }

  function limpia(r){
    const o = {patron: r.patron === "vacaciones" ? "vacaciones" : "rutina"};
    OBLIGATORIAS.forEach(k => { o[k] = LIM[k] ? num(r[k], LIM[k]) : r[k]; });
    o.dias = Math.round(o.dias); o.min = Math.round(o.min);
    o.horario = {}; DIAS.forEach(d => { o.horario[d] = franjas(r.horarios[o.patron][d]); });
    ["prefiere","trabajo","lesion"].forEach(k => { o[k] = OPS[k].indexOf(r[k]) >= 0 ? r[k] : DEF[k]; });
    ["desplaz","comidas","km"].forEach(k => { const v = num(r[k], LIM[k]); o[k] = v === null ? DEF[k] : Math.round(v); });
    o.grasa = OPC_GRASA ? num(r.grasa, LIM.grasa) : null;
    o.noCome = Array.isArray(r.noCome) ? r.noCome.slice(0, 10).map(String) : [];
    // Vacaciones sin gimnasio: se entrena en casa
    o.gimVacaciones = r.gimVacaciones !== false;
    if(OPC_GIM_VACACIONES && o.patron === "vacaciones" && !o.gimVacaciones) o.material = "casa";
    return o;
  }

  // ---------------------------------------------------------------- kcal
  // Gasto en reposo. Con % de grasa, Katch-McArdle (usa la masa magra); sin él, Mifflin-St Jeor.
  function reposo(o){
    if(o.grasa !== null) return {kcal: 370 + 21.6 * o.peso * (1 - o.grasa / 100), metodo:"katch"};
    return {kcal: 10 * o.peso + 6.25 * o.altura - 5 * o.edad + (o.sexo === "h" ? 5 : -161), metodo:"mifflin"};
  }

  // Sin déficit para menores de 18 ni con un IMC por debajo de 18,5 (peso bajo)
  const imc = o => o.peso / Math.pow(o.altura / 100, 2);
  const sinDeficit = o => o.edad < 18 || imc(o) < 18.5;
  function kcalDia(o, base, trabajoMin, sesion){
    const neat = trabajoMin > 0 ? NEAT[o.trabajo] : NEAT.libre;
    let k = base * neat;
    if(sesion) k += (MET[sesion.clase] - 1) * o.peso * sesion.min / 60;
    if(o.objetivo === "grasa" && !sinDeficit(o)) k = Math.max(base, k - Math.min(DEFICIT.max, k * DEFICIT.pct));
    return r10(k);
  }

  // ---------------------------------------------------------------- huecos
  // Para cada día (0 = lunes): minutos ocupados por trabajo (con desplazamiento) y sueño, y huecos libres.
  function mapa(o){
    const lev = aMin(o.levantarse), aco0 = aMin(o.acostarse), aco = aco0 < lev ? aco0 + 1440 : aco0;  // acostarse después de medianoche cuenta como esa noche
    const sueno = ((lev - aco0) + 1440) % 1440 || 480;
    const ocup = DIAS.map(() => []);
    const marca = (d, a, b) => { // [a, b) en minutos desde el inicio del día d, puede pasar al siguiente
      while(a < 0){ a += 1440; b += 1440; d = (d + 6) % 7; }   // empieza antes de medianoche: es del día anterior
      for(let x = a; x < b; ){ const dd = (d + Math.floor(x / 1440)) % 7, ini = x % 1440, fin = Math.min(1440, ini + (b - x));
        ocup[dd].push([ini, fin]); x += fin - ini; }
    };
    const trabajo = DIAS.map(d => o.horario[d].reduce((s, [a, b]) => s + b - a, 0));
    DIAS.forEach((d, i) => o.horario[d].forEach(([a, b]) => marca(i, a - o.desplaz, b + o.desplaz)));
    // Sueño: el normal, salvo que el turno lo pise; entonces se duerme al salir del turno
    const dias = DIAS.map((d, i) => {
      let ini = aco, fin = aco + sueno;   // sueño que empieza esta noche
      const pisa = o.horario[d].concat(o.horario[DIAS[(i + 1) % 7]].map(([a, b]) => [a + 1440, b + 1440]))
        .find(([a, b]) => a < fin && b > ini);
      if(pisa){
        const a = pisa[0] - o.desplaz, b = pisa[1] + o.desplaz;
        // Si el turno solo roza el sueño, se recorta; si cae en medio, se duerme al salir
        // Turno de tarde o de noche (empieza antes de la hora de dormir o poco después): se duerme al salir.
        // Turno de mañana: se duerme menos y se levanta antes. Si solo roza el final del turno, se recorta.
        if(a <= ini + 120 && b - ini >= sueno / 2){ ini = b; fin = ini + sueno; }
        else if(a > ini) fin = Math.min(fin, a);
        else ini = Math.max(ini, b);
      }
      return {ini, fin};
    });
    // Se levanta cuando acaba el sueño de la noche anterior (más tarde si salió de un turno de noche)
    const despierta = DIAS.map((d, i) => Math.max(0, dias[(i + 6) % 7].fin - 1440));
    dias.forEach((s, i) => { marca(i, s.ini - MARGEN_SUENO, s.ini); marca(i, s.ini, s.fin); });
    DIAS.forEach((d, i) => { marca(i, 0, despierta[i] + DIGESTION); });
    return DIAS.map((d, i) => {
      const o2 = ocup[i].sort((a, b) => a[0] - b[0]), libres = []; let t = 0;
      o2.forEach(([a, b]) => { if(a > t) libres.push([t, a]); t = Math.max(t, b); });
      if(t < 1440) libres.push([t, 1440]);
      return {cod:d, trabajo:trabajo[i], libres, despierta:despierta[i], acuesta:dias[i].ini};
    });
  }

  const cabe = (dia, min) => dia.libres.some(([a, b]) => b - a >= min);
  const mayorHueco = dia => Math.max(0, ...dia.libres.map(([a, b]) => b - a));

  function hora(dia, min, prefiere){
    const cand = [];
    dia.libres.forEach(([a, b]) => { for(let t = Math.ceil(a / PASO) * PASO; t + min <= b; t += PASO) cand.push(t); });
    if(!cand.length) return null;
    if(prefiere === "manana") return cand[0];
    const objetivo = prefiere === "tarde" ? 18 * 60 : 10 * 60;
    return cand.reduce((m, t) => Math.abs(t - objetivo) < Math.abs(m - objetivo) ? t : m);
  }

  // ---------------------------------------------------------------- reparto
  const pega = (a, b) => (b - a + 7) % 7 === 1 || (a - b + 7) % 7 === 1;

  // Elige qué días entrena: separados, mejor libres que de turno largo, y con más hueco
  function eligeDias(m, n, necesita){
    const vale = m.map((d, i) => cabe(d, necesita) ? i : -1).filter(i => i >= 0);
    if(vale.length < n) return null;
    let mejor = null, nota = Infinity;
    const prueba = (desde, sel) => {
      if(sel.length === n){
        let s = 0;
        sel.forEach((a, x) => sel.slice(x + 1).forEach(b => { if(pega(a, b)) s += 2; }));
        sel.forEach(i => { if(m[i].trabajo >= TURNO_LARGO) s += 1; s -= mayorHueco(m[i]) / 2000; });
        if(s < nota){ nota = s; mejor = sel.slice(); }
        return;
      }
      for(let k = desde; k < vale.length; k++){ sel.push(vale[k]); prueba(k + 1, sel); sel.pop(); }
    };
    prueba(0, []);
    return mejor;
  }

  // Decide qué día es de fuerza: sin dos de fuerza seguidos y no tras un turno largo de pie si se puede
  function reparteFuerza(m, sel, nF, o){
    let mejor = null, nota = Infinity;
    const duro = i => o.trabajo !== "sentado" && m[i].trabajo >= TURNO_LARGO;
    const prueba = (desde, f) => {
      if(f.length === nF){
        let s = 0;
        f.forEach((a, x) => f.slice(x + 1).forEach(b => { if(pega(a, b)) s += 3; }));
        f.forEach(i => { if(duro(i) || duro((i + 6) % 7)) s += 1; });
        if(s < nota){ nota = s; mejor = f.slice(); }
        return;
      }
      for(let k = desde; k < sel.length; k++){ f.push(sel[k]); prueba(k + 1, f); f.pop(); }
    };
    prueba(0, []);
    return mejor;
  }

  function sesiones(o, sel, fuerzaDias, m){
    const casa = o.material === "casa", letras = ["A","B","C"];
    const res = {}; let iF = 0;
    const otros = sel.filter(i => fuerzaDias.indexOf(i) < 0);
    const larga = o.objetivo === "hibrido" && otros.length >= 2 ? otros.reduce((a, b) => mayorHueco(m[b]) > mayorHueco(m[a]) ? b : a) : -1;
    let series = o.objetivo === "hibrido" && o.nivel !== "inicio" && otros.length >= 2;
    sel.forEach(i => {
      if(fuerzaDias.indexOf(i) >= 0){
        const l = letras[iF++ % 3];
        res[i] = {clase:"fuerza", n:(casa ? "Casa " : "Fuerza ") + l, sub:"Cuerpo entero" + (casa ? ", sin gimnasio" : ""), min:Math.min(o.min, TOPE_FUERZA)};
      } else if(o.objetivo === "hibrido"){
        if(i === larga) res[i] = {clase:"larga", n:"Tirada larga", sub:"Toda en Z2: tienes que poder hablar", min:Math.min(Math.round(o.min * 1.5 / 5) * 5, Math.max(o.min, mayorHueco(m[i]) - 15), 300)};
        else if(series){ series = false; res[i] = {clase:"series", n:"Series", sub:"6×(2′ fuerte / 2′ suave) y el resto suave", min:o.min}; }
        else res[i] = {clase:"carrera", n:"Carrera", sub:o.km < 10 ? "Alterna 4′ trotando y 1′ andando" : "Continua fácil en Z2", min:o.min};
      } else {
        res[i] = {clase: o.objetivo === "mantener" ? "carrera" : "cardio", n: o.objetivo === "mantener" ? "Carrera suave" : "Cardio Z2",
          sub: o.objetivo === "mantener" ? "Continua en Z2" : "Andar rápido, bici o elíptica en Z2", min:o.min};
      }
    });
    return res;
  }

  // ---------------------------------------------------------------- comidas
  const PLATOS = {
    Desayuno:[["Tostadas con huevo y fruta",["huevo","gluten"]],["Avena con yogur y fruta",["lactosa"]],["Avena con bebida vegetal y plátano",[]]],
    Comida:[["Arroz con pollo y verdura",["carne"]],["Pasta con atún",["pescado","gluten"]],["Lentejas con arroz y verdura",[]]],
    Cena:[["Salmón con patata",["pescado"]],["Tortilla con ensalada",["huevo"]],["Tofu salteado con arroz",[]]],
    Snack:[["Yogur con nueces",["lactosa","frutos secos"]],["Plátano y tortitas de arroz",[]]],
  };
  function plato(n, noCome){
    const lista = PLATOS[n] || PLATOS.Snack;
    return (lista.find(([, t]) => t.every(x => noCome.indexOf(x) < 0)) || lista[lista.length - 1])[0];
  }

  // Las horas posibles para comer: despierto, nunca en las 2 h antes de dormir ni durante el entreno
  // (ni 30 min antes ni 15 después). Entre dos comidas, al menos 1 h.
  const SEPARA = 60;
  function comidas(o, dia, ses, kcal){
    const des = dia.despierta, aco = dia.acuesta, ini = ses ? ses.t : 0, fin = ses ? ses.t + ses.min : 0;
    const cand = [];
    for(let t = Math.ceil((des + 30) / PASO) * PASO; t <= aco - 120; t += PASO) if(!ses || t <= ini - 30 || t >= fin + 15) cand.push(t);
    if(!cand.length) cand.push(des + 30);
    const lista = [], cabe = t => lista.every(c => Math.abs(c.t - t) >= SEPARA);
    const cerca = (obj, ok) => cand.filter(t => cabe(t) && (!ok || ok(t))).reduce((m, t) => m === null || Math.abs(t - obj) < Math.abs(m - obj) ? t : m, null);
    const pon = (n, t) => { if(t !== null){ lista.push({n, t}); return true; } return false; };
    pon("Desayuno", cand[0]);
    pon("Cena", cerca(aco - 150));
    const ds = lista[0].t, ce = (lista[1] || lista[0]).t;
    pon("Comida", cerca((ds + ce) / 2, t => t > ds && t < ce));
    if(ses){
      if(lista.length < o.comidas) pon("Preentreno", cerca(ini - 75, t => t <= ini - 30 && t >= ini - 120));
      const post = lista.find(c => c.t >= fin + 15 && c.t <= fin + 90);
      if(post) post.post = true;
      else if(lista.length < o.comidas) pon("Postentreno", cerca(fin + 30, t => t >= fin + 15 && t <= fin + 120));
    }
    while(lista.length < o.comidas){
      const s = lista.slice().sort((a, b) => a.t - b.t);
      let mejor = null;
      s.slice(1).forEach((c, k) => { const t = cerca((s[k].t + c.t) / 2, x => x > s[k].t && x < c.t);
        if(t !== null && (!mejor || c.t - s[k].t > mejor.g)) mejor = {t, g:c.t - s[k].t}; });
      if(!mejor) break;
      lista.push({n:"", t:mejor.t});
    }
    lista.sort((a, b) => a.t - b.t);
    // Nombre de los tentempiés según dónde caen, sin repetir
    const tC = (lista.find(c => c.n === "Comida") || lista.find(c => c.n === "Cena") || {t:Infinity}).t;
    const tN = (lista.find(c => c.n === "Cena") || {t:Infinity}).t, usados = {};
    lista.forEach(c => { if(c.n) return; let n = c.t < tC ? "Media mañana" : c.t < tN ? "Merienda" : "Recena";
      if(usados[n]){ n = "Tentempié"; let k = 2; while(usados[n]) n = "Tentempié " + k++; } usados[n] = 1; c.n = n; });
    const peso = c => (PESO_TOMA[c.n.replace(/ \d+$/, "")] || 1) + (c.post ? 0.5 : 0);
    const total = lista.reduce((a, c) => a + peso(c), 0);
    const turno = o.horario[dia.cod];
    return lista.map(c => ({
      n:c.n, hora:aHora(c.t), t:c.t, kcal:r10(kcal * peso(c) / total),
      plato: plato(["Desayuno","Comida","Cena"].indexOf(c.n) >= 0 ? c.n : "Snack", o.noCome),
      enTurno: turno.some(([a, b]) => (c.t >= a && c.t < b) || (c.t + 1440 >= a && c.t + 1440 < b) || (c.t - 1440 >= a && c.t - 1440 < b)),
      post: !!c.post,
    }));
  }

  // ---------------------------------------------------------------- montar
  // montar(respuestas) -> {ok:true, semana:[...], kcalReposo, metodo, avisos:[...]}
  //   o {ok:false, faltan:[...]} o {ok:false, motivo:"Imposible...", reajuste:"..."}
  function montar(r){
    const f = faltan(r); if(f.length) return {ok:false, faltan:f};
    const o = limpia(r), m = mapa(o), avisos = [];
    const nF = FUERZA[o.objetivo](o.dias);
    const necesita = Math.min(o.min, TOPE_FUERZA);
    const sel = eligeDias(m, o.dias, necesita);
    if(!sel){
      const conHueco = m.filter(d => cabe(d, necesita)).length;
      const huecos = m.map(mayorHueco).sort((a, b) => b - a), posible = Math.floor((huecos[o.dias - 1] || 0) / 5) * 5;
      return {ok:false, motivo:"Imposible: " + (conHueco === 1 ? "solo 1 día tiene" : (conHueco ? "solo " + conHueco : "ningún día") + (conHueco ? " días tienen" : " tiene")) + " un hueco libre de " + necesita + " min.",
        reajuste: (conHueco >= LIM.dias[0] ? "Baja a " + conHueco + " días" : "Revisa el horario o las horas de sueño") +
          (posible >= LIM.min[0] ? " o a " + posible + " min por sesión." : ".")};
    }
    const fDias = reparteFuerza(m, sel, nF, o);
    if(fDias.some((a, x) => fDias.slice(x + 1).some(b => pega(a, b)))) avisos.push("Hay dos días de fuerza seguidos: puede suponer más fatiga muscular.");
    const ses = sesiones(o, sel, fDias, m);
    const rep = reposo(o);
    if(OPC_GRASA && rep.metodo === "mifflin") avisos.push("Para afinar más las kcal, mide tu % de grasa con una báscula de bioimpedancia, por ejemplo en una farmacia, y apúntalo.");
    if(o.objetivo === "grasa" && sinDeficit(o)) avisos.push(o.edad < 18 ? "Con menos de 18 años no se resta nada a las kcal: consulta con un profesional antes de buscar perder grasa."
      : "Tu peso ya es bajo para tu altura: no se resta nada a las kcal. Consulta con un profesional.");
    if(o.lesion !== "ninguna") avisos.push("Molestia de " + o.lesion + ": consulta con un profesional antes de cargar esa zona.");
    if(o.min > TOPE_FUERZA && nF) avisos.push("Las sesiones de fuerza se quedan en " + TOPE_FUERZA + " min; las de carrera o cardio usan tus " + o.min + ".");
    const semana = m.map((d, i) => {
      let s = ses[i] || null;
      if(s){ const t = hora(d, s.min, o.prefiere); if(t === null){ s = Object.assign({}, s, {min:necesita}); } s = Object.assign({}, s, {t: t === null ? hora(d, necesita, o.prefiere) : t}); s.hora = aHora(s.t); }
      const kcal = kcalDia(o, rep.kcal, d.trabajo, s);
      const tipo = d.trabajo ? (s ? "turno_entreno" : "turno") : (s ? "libre_entreno" : "descanso");
      return {cod:d.cod, dia:NOMBRE[d.cod], tipo, trabajo:o.horario[d.cod].map(([a, b]) => [aHora(a), aHora(b)]),
        sesion: s ? {n:s.n, sub:s.sub, clase:s.clase, min:s.min, hora:s.hora, t:s.t} : null, kcal, comidas:comidas(o, d, s, kcal)};
    });
    const pocas = semana.filter(d => d.comidas.length < 3);
    if(pocas.length) return {ok:false, motivo:"Imposible: el " + pocas[0].dia.toLowerCase() + " no caben 3 comidas separadas al menos 1 h.",
      reajuste:"Revisa el horario de trabajo o las horas de sueño de ese día."};
    if(semana.some(d => d.comidas.some((c, k) => k && c.t - d.comidas[k - 1].t > 420))) avisos.push("Algún día pasas más de 7 h despierto sin comer: sube las comidas al día.");
    if(semana.some(d => d.comidas.length < o.comidas)) avisos.push("Algunos días solo caben " + Math.min(...semana.map(d => d.comidas.length)) + " comidas: el horario no deja más separadas al menos 1 h.");
    return {ok:true, semana, kcalReposo:r10(rep.kcal), metodo:rep.metodo, avisos, material:o.material, patron:o.patron};
  }

  const TIPOS = {turno_entreno:"Turno con entreno", turno:"Turno sin entreno", libre_entreno:"Libre con entreno", descanso:"Descanso"};

  return {DIAS, NOMBRE, TIPOS, OPS, LIM, DEF, OPC_GRASA, OPC_GIM_VACACIONES, faltan, montar, reposo, aMin, aHora};
})();
if(typeof module !== "undefined") module.exports = SEMANA;
