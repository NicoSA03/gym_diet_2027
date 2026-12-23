// Dieta y entreno modulares (v3.9.4). Sin pantalla: solo la cuenta.
// La verificación está en menu/ver_modulos.py.
//
// Qué hace:
//   1. Dice qué partes de la app usa cada persona: entreno y dieta, solo entreno
//      o solo dieta (usa).
//   2. Permite mover las sesiones entre los días de lunes a viernes, desde una
//      semana en adelante; las semanas anteriores siguen con el orden que tenían
//      (aplicar, mover, restablecer).
//   3. Dice qué tipo de día de dieta toca cada fecha según la sesión que cae ese
//      día (tipoDieta): de lunes a jueves, fuerza es tipo A y carrera tipo B; el
//      viernes, el sábado y el domingo no cambian porque manda el turno o el descanso.
// Reglas fijas:
//   Nunca modifica lo que recibe: mover, restablecer y conUso devuelven una copia.
//   Quien llama decide si la guarda en localStorage (clave modulos_v1).
//   Sin nada guardado todo queda como en el plan: mismo orden y misma dieta.
//   Si lo guardado no encaja con el plan (otro número de sesiones, códigos que no
//   existen), se ignora y se usa el plan tal cual.
//   Las fechas son texto AAAA-MM-DD.
// Formato guardado: {v:1, uso:"ambos"|"entreno"|"dieta",
//                    cambios:[{desde:"AAAA-MM-DD" (un lunes), orden:["L","X","M","J","V"]}]}
//   orden[i] es el código de la sesión que se hace el día i (0 = lunes).

const MODULOS = (function(){
  const CLAVE = "modulos_v1";
  const USOS = ["ambos", "entreno", "dieta"];
  const NOMBRES = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const TIPO_NATURAL = ["A", "B", "A", "B", "C", "D", "E"];   // tipo de día de dieta, 0 = lunes
  const HUECOS_LIBRES = 4;   // de lunes a jueves la dieta sigue a la sesión; viernes en adelante, no

  const esFecha = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const z2 = n => String(n).padStart(2, "0");
  const deIso = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  const iso = d => d.getFullYear() + "-" + z2(d.getMonth() + 1) + "-" + z2(d.getDate());
  const diaSemana = s => (deIso(s).getDay() + 6) % 7;
  const lunesDe = s => { const d = deIso(s); d.setDate(d.getDate() - diaSemana(s)); return iso(d); };
  const clon = o => JSON.parse(JSON.stringify(o));

  function vacio(){ return {v:1, uso:"ambos", cambios:[]}; }

  // Lo guardado, limpio: nunca falla, como mucho devuelve el vacío
  function normaliza(mod){
    const m = vacio();
    if(!mod || typeof mod !== "object" || mod.v !== 1) return m;
    if(USOS.indexOf(mod.uso) >= 0) m.uso = mod.uso;
    if(Array.isArray(mod.cambios)){
      mod.cambios.forEach(c => {
        if(c && esFecha(c.desde) && Array.isArray(c.orden) && c.orden.every(x => typeof x === "string"))
          m.cambios.push({desde: lunesDe(c.desde), orden: c.orden.slice()});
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

  // true si orden es una reordenación exacta de los códigos del plan
  function encaja(orden, dias){
    if(!Array.isArray(orden) || orden.length !== dias.length) return false;
    const a = orden.slice().sort(), b = dias.map(d => d.cod).sort();
    return a.every((x, i) => x === b[i]);
  }

  // Orden que vale la semana de `fecha`, o null si es el del plan
  function ordenDe(mod, fecha, dias){
    const m = normaliza(mod), lun = esFecha(fecha) ? lunesDe(fecha) : null;
    let o = null;
    m.cambios.forEach(c => { if(!lun || c.desde <= lun) o = c.orden; });
    if(!o || !encaja(o, dias)) return null;
    return dias.every((d, i) => d.cod === o[i]) ? null : o;
  }

  // aplicar(dias, mod, fecha) -> copia de dias con las sesiones en su día de esa semana.
  //   Cada sesión conserva su código (cod) y su contenido; cambia `dia` (el nombre
  //   del día en que cae) y se añade `natural` con el código del día de siempre.
  //   Sin fecha, vale el último cambio guardado.
  function aplicar(dias, mod, fecha){
    const base = clon(dias || []);
    const o = ordenDe(mod, fecha, base);
    if(!o) return base;
    return o.map((cod, i) => {
      const d = clon(base.filter(x => x.cod === cod)[0]);
      d.natural = base[i].cod;
      if(i < NOMBRES.length) d.dia = NOMBRES[i];
      return d;
    });
  }

  // mover(mod, fecha, i, j, dias) -> copia con las sesiones de los días i y j
  //   (0 = lunes, hasta 4 = viernes) intercambiadas desde la semana de `fecha`.
  function mover(mod, fecha, i, j, dias){
    const m = normaliza(mod), n = (dias || []).length;
    if(!esFecha(fecha) || !(i >= 0 && i < n && j >= 0 && j < n) || i === j) return m;
    const o = (ordenDe(m, fecha, dias) || dias.map(d => d.cod)).slice();
    const t = o[i]; o[i] = o[j]; o[j] = t;
    return conOrden(m, fecha, o, dias);
  }

  // restablecer(mod, fecha, dias) -> copia con el orden del plan desde la semana de `fecha`
  function restablecer(mod, fecha, dias){
    return esFecha(fecha) ? conOrden(normaliza(mod), fecha, dias.map(d => d.cod), dias) : normaliza(mod);
  }

  function conOrden(m, fecha, o, dias){
    const lun = lunesDe(fecha);
    m.cambios = m.cambios.filter(c => c.desde < lun);
    const antes = ordenDe(m, lun, dias) || dias.map(d => d.cod);
    if(!antes.every((x, i) => x === o[i])) m.cambios.push({desde: lun, orden: o});
    return m;
  }

  // tipoDieta(mod, fecha, sesiones, dias) -> letra del tipo de día de dieta (A a E).
  //   sesiones = {cod: "fuerza"|"carrera"}; dias = plan de días (por defecto, el de
  //   las claves de `sesiones`). Sin cambios, el tipo de siempre de ese día.
  function tipoDieta(mod, fecha, sesiones, dias){
    const k = diaSemana(fecha), nat = TIPO_NATURAL[k];
    if(k >= HUECOS_LIBRES || !sesiones) return nat;
    const plan = dias || Object.keys(sesiones).map(cod => ({cod}));
    const o = ordenDe(mod, fecha, plan);
    if(!o) return nat;
    const t = sesiones[o[k]];
    return t === "fuerza" ? "A" : t === "carrera" ? "B" : nat;
  }

  return {CLAVE, NOMBRES, TIPO_NATURAL, vacio, normaliza, lee, guarda, usa, conUso,
          ordenDe, aplicar, mover, restablecer, tipoDieta};
})();
if (typeof module !== "undefined") module.exports = MODULOS;
