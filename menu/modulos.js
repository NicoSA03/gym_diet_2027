// Dieta y entreno modulares (v3.9.4; cualquier día de la semana desde la v3.9.7).
// Sin pantalla: solo la cuenta. La verificación está en menu/ver_modulos.py.
//
// Qué hace:
//   1. Dice qué partes de la app usa cada persona: entreno y dieta, solo entreno
//      o solo dieta (usa).
//   2. Permite mover las sesiones a cualquier día de la semana, también al sábado
//      y al domingo, desde una semana en adelante. Nunca se pierde una sesión: solo
//      cambian de día, así que la semana sigue teniendo las mismas. Las semanas
//      anteriores siguen con el orden que tenían (aplicar, mover, restablecer).
//   3. Dice qué tipo de día de dieta toca cada fecha según la sesión que cae ese
//      día (tipoDieta): fuerza es tipo A, carrera tipo B y sin sesión tipo E
//      (descanso). El viernes y el sábado llevan además el turno (v3.9.9): viernes
//      con fuerza C, con carrera F y sin entreno G; sábado sin entreno D, con fuerza
//      H y con carrera I.
//   4. Avisa cuando el orden nuevo carga el mismo músculo en días seguidos y el
//      plan no lo hacía (avisos). El domingo y el lunes también cuentan como seguidos.
// Reglas fijas:
//   Nunca modifica lo que recibe: mover, restablecer y conUso devuelven una copia.
//   Quien llama decide si la guarda en localStorage (clave modulos_v1).
//   Sin nada guardado todo queda como en el plan: mismo orden y misma dieta.
//   Si lo guardado no encaja con el plan (códigos repetidos o que no existen), se
//   ignora y se usa el plan tal cual.
//   Las fechas son texto AAAA-MM-DD.
// Formato guardado: {v:1, uso:"ambos"|"entreno"|"dieta",
//                    cambios:[{desde:"AAAA-MM-DD" (un lunes), orden:[7 códigos o null]}]}
//   orden[i] es el código de la sesión que se hace el día i (0 = lunes, 6 = domingo)
//   o null si ese día no hay sesión. Los guardados de la v3.9.4 tienen 5 huecos y se
//   leen como si sábado y domingo fueran null.

const MODULOS = (function(){
  const CLAVE = "modulos_v1";
  const USOS = ["ambos", "entreno", "dieta"];
  const NOMBRES = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const TIPO_NATURAL = ["A", "B", "A", "B", "C", "D", "E"];   // tipo de día de dieta, 0 = lunes
  // tipo de día según lo que se entrena: [fuerza, carrera, sin sesión]; viernes y sábado con turno
  const POR_DIA = {4: ["C", "F", "G"], 5: ["H", "I", "D"]};
  const NORMAL = ["A", "B", "E"];
  const PIERNA_CARRERA = ["Cuádriceps", "Isquios", "Gemelo"];   // lo que carga una carrera
  const PRINCIPALES = ["T1", "T2"];   // los ejercicios que cuentan para la fatiga

  const esFecha = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const z2 = n => String(n).padStart(2, "0");
  const deIso = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  const iso = d => d.getFullYear() + "-" + z2(d.getMonth() + 1) + "-" + z2(d.getDate());
  const diaSemana = s => (deIso(s).getDay() + 6) % 7;
  const lunesDe = s => { const d = deIso(s); d.setDate(d.getDate() - diaSemana(s)); return iso(d); };
  const clon = o => JSON.parse(JSON.stringify(o));
  const slotDe = (d, i) => (typeof d.slot === "number") ? d.slot : i;

  function vacio(){ return {v:1, uso:"ambos", cambios:[]}; }

  // 7 huecos: lo que venga con menos se completa con null
  function siete(o){ const r = o.slice(0, 7); while(r.length < 7) r.push(null); return r; }

  // Lo guardado, limpio: nunca falla, como mucho devuelve el vacío
  function normaliza(mod){
    const m = vacio();
    if(!mod || typeof mod !== "object" || mod.v !== 1) return m;
    if(USOS.indexOf(mod.uso) >= 0) m.uso = mod.uso;
    if(Array.isArray(mod.cambios)){
      mod.cambios.forEach(c => {
        if(c && esFecha(c.desde) && Array.isArray(c.orden) && c.orden.length <= 7
           && c.orden.every(x => x === null || typeof x === "string"))
          m.cambios.push({desde: lunesDe(c.desde), orden: siete(c.orden)});
      });
      m.cambios.sort((a, b) => a.desde < b.desde ? -1 : a.desde > b.desde ? 1 : 0);
    }
    return m;
  }

  function lee(storage){
    try{ const t = (storage || localStorage).getItem(CLAVE); return normaliza(t ? JSON.parse(t) : null); }
    catch(e){ return vacio(); }
  }
  function guarda(mod, storage){
    try{ (storage || localStorage).setItem(CLAVE, JSON.stringify(normaliza(mod))); return true; }
    catch(e){ return false; }
  }

  function usa(mod, parte){ const u = normaliza(mod).uso; return u === "ambos" || u === parte; }
  function conUso(mod, uso){ const m = normaliza(mod); if(USOS.indexOf(uso) >= 0) m.uso = uso; return m; }

  // El orden de siempre: cada sesión en su día
  function natural(dias){
    const o = siete([]);
    dias.forEach((d, i) => { const k = slotDe(d, i); if(k >= 0 && k < 7) o[k] = d.cod; });
    return o;
  }

  // true si orden pone cada sesión del plan exactamente una vez
  function encaja(orden, dias){
    if(!Array.isArray(orden) || orden.length !== 7) return false;
    const a = orden.filter(x => x !== null).sort(), b = dias.map(d => d.cod).sort();
    return a.length === b.length && a.every((x, i) => x === b[i]);
  }
  const igual = (a, b) => a.every((x, i) => x === b[i]);

  // Orden de 7 huecos que vale la semana de `fecha`, o null si es el del plan
  function ordenDe(mod, fecha, dias){
    const m = normaliza(mod), lun = esFecha(fecha) ? lunesDe(fecha) : null;
    let o = null;
    m.cambios.forEach(c => { if(!lun || c.desde <= lun) o = c.orden; });
    if(!o || !encaja(o, dias)) return null;
    return igual(o, natural(dias)) ? null : o.slice();
  }

  // aplicar(dias, mod, fecha) -> copia de dias. Sin cambios, igual que el plan.
  //   Con cambios, las sesiones van ordenadas por el día en que caen y cada una lleva
  //   `slot` (0 = lunes a 6 = domingo), `dia` (el nombre de ese día) y `natural`
  //   (el código de la sesión que ese día tenía en el plan, o null). Conserva su
  //   código (cod) y su contenido. Sin fecha, vale el último cambio guardado.
  function aplicar(dias, mod, fecha){
    const base = clon(dias || []);
    const o = ordenDe(mod, fecha, base);
    if(!o) return base;
    const nat = natural(base), out = [];
    o.forEach((cod, k) => {
      if(cod === null) return;
      const d = clon(base.filter(x => x.cod === cod)[0]);
      d.slot = k; d.dia = NOMBRES[k]; d.natural = nat[k];
      out.push(d);
    });
    return out;
  }

  // enDia(diasAplicados, k) -> la sesión que cae el día k (0 = lunes) o null
  function enDia(dias, k){
    const ds = dias || [];
    for(let i = 0; i < ds.length; i++) if(slotDe(ds[i], i) === k) return ds[i];
    return null;
  }

  // mover(mod, fecha, i, j, dias) -> copia con lo que hay los días i y j
  //   (0 = lunes, 6 = domingo) intercambiado desde la semana de `fecha`. Un día sin
  //   sesión también vale: así se pasa una sesión a un día libre.
  function mover(mod, fecha, i, j, dias){
    const m = normaliza(mod);
    if(!esFecha(fecha) || !(i >= 0 && i < 7 && j >= 0 && j < 7) || i === j || !(dias || []).length) return m;
    const o = ordenDe(m, fecha, dias) || natural(dias);
    const t = o[i]; o[i] = o[j]; o[j] = t;
    return conOrden(m, fecha, o, dias);
  }

  // restablecer(mod, fecha, dias) -> copia con el orden del plan desde la semana de `fecha`
  function restablecer(mod, fecha, dias){
    return esFecha(fecha) ? conOrden(normaliza(mod), fecha, natural(dias), dias) : normaliza(mod);
  }

  function conOrden(m, fecha, o, dias){
    const lun = lunesDe(fecha);
    m.cambios = m.cambios.filter(c => c.desde < lun);
    const antes = ordenDe(m, lun, dias) || natural(dias);
    if(!igual(antes, o)) m.cambios.push({desde: lun, orden: o});
    return m;
  }

  // tipoDieta(mod, fecha, sesiones, dias) -> letra del tipo de día de dieta (A a E).
  //   sesiones = {cod: "fuerza"|"carrera"}; dias = plan de días (por defecto, el de
  //   las claves de `sesiones`). Sin cambios, el tipo de siempre de ese día.
  //   Una sesión de tipo "descanso" da tipo E.
  function tipoDieta(mod, fecha, sesiones, dias){
    const k = diaSemana(fecha), nat = TIPO_NATURAL[k];
    if(!sesiones) return nat;
    const plan = dias || Object.keys(sesiones).map(cod => ({cod}));
    // con el plan de siempre sale lo mismo que TIPO_NATURAL; se calcula igual para
    // que una sesión marcada como "descanso" (un plan de rutina propia que deja el día libre) coma como descanso
    const o = ordenDe(mod, fecha, plan) || natural(plan);
    const tabla = POR_DIA[k] || NORMAL, t = o[k] === null ? "descanso" : sesiones[o[k]];
    return t === "fuerza" ? tabla[0] : t === "carrera" ? tabla[1] : t === "descanso" ? tabla[2] : nat;
  }

  // Músculos que carga una sesión: los de sus ejercicios principales, o la pierna si es carrera
  function musculos(d, ej){
    if(!d) return [];
    if(d.tipo === "carrera") return PIERNA_CARRERA.slice();
    const out = [];
    (d.ej || []).forEach(x => {
      if(PRINCIPALES.indexOf(x[0]) < 0) return;
      ((ej && ej[x[1]] && ej[x[1]].m) || []).forEach(mu => { if(out.indexOf(mu) < 0) out.push(mu); });
    });
    return out;
  }
  // [{a, b, comunes}] de días seguidos que cargan algún músculo igual
  function seguidos(o, porCod, ej){
    const r = [];
    for(let k = 0; k < 7; k++){
      const b = (k + 1) % 7;   // el domingo va seguido del lunes de la semana siguiente
      if(o[k] === null || o[b] === null) continue;
      const ma = musculos(porCod[o[k]], ej), mb = musculos(porCod[o[b]], ej);
      const c = ma.filter(x => mb.indexOf(x) >= 0);
      if(c.length) r.push({a:k, b, comunes:c});
    }
    return r;
  }

  // avisos(dias, mod, fecha, ej) -> lista de frases. Vacía si el orden de esa semana es
  //   el del plan o si no junta nada que el plan no juntara ya.
  //   ej = {nombre: {m:[músculos]}} (los ejercicios del plan).
  function avisos(dias, mod, fecha, ej){
    const o = ordenDe(mod, fecha, dias || []);
    if(!o) return [];
    const porCod = {}; dias.forEach(d => { porCod[d.cod] = d; });
    const nat = natural(dias), out = [];
    const antes = seguidos(nat, porCod, ej);
    seguidos(o, porCod, ej).forEach(p => {
      const ya = antes.filter(q => q.a === p.a)[0];
      const nuevos = p.comunes.filter(x => !ya || ya.comunes.indexOf(x) < 0);
      if(!nuevos.length) return;
      out.push(NOMBRES[p.a] + " y " + NOMBRES[p.b].toLowerCase() + " cargan seguido " + lista(nuevos)
               + ": más fatiga en " + (nuevos.length > 1 ? "esos músculos" : "ese músculo") + ". Si lo notas, baja una serie o el peso.");
    });
    return out;
  }
  function lista(xs){
    const t = xs.map(x => x.toLowerCase());
    if(t.length < 2) return t[0];
    const ult = t[t.length - 1], y = /^h?i(?![aeou])/.test(ult) ? " e " : " y ";   // «e» ante i o hi
    return t.slice(0, -1).join(", ") + y + ult;
  }

  return {CLAVE, NOMBRES, TIPO_NATURAL, vacio, normaliza, lee, guarda, usa, conUso,
          ordenDe, aplicar, enDia, mover, restablecer, tipoDieta, avisos};
})();
if (typeof module !== "undefined") module.exports = MODULOS;
