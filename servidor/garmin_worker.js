// Intermediario de la PWA. El origen limita el uso desde navegadores,
// pero no acredita identidad. Nunca usar aquí una clave común del titular.
const GARMIN = "https://personal.connectapi.garmin.com";
const ORIGEN = "https://nicosa03.github.io";
const TOKEN = "/personalapitoken-service/personal-api/personal-api-key/token";
const ACTIVIDADES = "/activitylist-service/activities/search/activities";
const DIAS = "/usersummary-service/v2/dailysummaries";
const PESO = /^\/weight-service\/weight\/range\/(\d{4}-\d{2}-\d{2})\/(\d{4}-\d{2}-\d{2})$/;
const SEGURIDAD = {
  "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff",
  "Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'; sandbox",
  "Referrer-Policy":"no-referrer", "Strict-Transport-Security":"max-age=31536000",
  "Vary":"Origin",
};

function fecha(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return NaN;
  const t = Date.parse(s+"T00:00:00Z");
  return Number.isFinite(t) && new Date(t).toISOString().slice(0,10) === s ? t : NaN;
}
function periodo(a,b,max) {
  const dias = (fecha(b)-fecha(a))/86400000;
  return dias >= 0 && dias <= max;
}
function destino(u) {
  const p = u.pathname, q = u.searchParams;
  if (p === TOKEN) return u.search ? null : GARMIN+p;
  const peso = PESO.exec(p);
  if (peso) return q.size === 1 && q.get("includeAll") === "true" && periodo(peso[1],peso[2],31)
    ? GARMIN+p+"?includeAll=true" : null;
  const a = q.get("startDate"), b = q.get("endDate");
  if (p === DIAS && q.size === 2 && periodo(a,b,8)) return GARMIN+p+"?startDate="+a+"&endDate="+b;
  if (p !== ACTIVIDADES || q.size !== 4 || !periodo(a,b,121)) return null;
  const start = q.get("start");
  if (!/^(0|[1-9]00)$/.test(start) || q.get("limit") !== "100") return null;
  return GARMIN+p+"?start="+start+"&limit=100&startDate="+a+"&endDate="+b;
}

export default {
  async fetch(req) {
    const u = new URL(req.url);
    if (u.protocol !== "https:" || req.headers.get("Origin") !== ORIGEN)
      return new Response(null,{status:403,headers:SEGURIDAD});
    const headers = {...SEGURIDAD, "Access-Control-Allow-Origin":ORIGEN,
      "Access-Control-Allow-Methods":"GET, POST, OPTIONS",
      "Access-Control-Allow-Headers":"Authorization"};
    const vacia = status => new Response(null,{status,headers});
    const url = destino(u);
    if (!url) return vacia(404);
    const token = u.pathname === TOKEN, method = token ? "POST" : "GET";
    if (req.method === "OPTIONS") {
      const solicitadas = req.headers.get("Access-Control-Request-Headers") || "";
      return vacia(req.headers.get("Access-Control-Request-Method") === method &&
        solicitadas.toLowerCase().trim() === "authorization" ? 204 : 403);
    }
    if (req.method !== method) return vacia(405);
    const auth = req.headers.get("Authorization") || "";
    const prefijo = token ? "ApiKey " : "Bearer ";
    if (!auth.startsWith(prefijo) || !/^[\x21-\x7e]{1,8192}$/.test(auth.slice(prefijo.length))) return vacia(401);
    const control = new AbortController();
    const timer = setTimeout(()=>control.abort(),15000);
    try {
      const r = await fetch(url,{method,redirect:"error",signal:control.signal,
        headers:{Authorization:auth,Accept:token ? "*/*" : "application/json"}});
      if (r.status !== 200) {
        await r.body?.cancel();
        return vacia([401,403,429].includes(r.status) ? r.status : 502);
      }
      headers["Content-Type"] = token ? "text/plain; charset=utf-8" : "application/json; charset=utf-8";
      return new Response(r.body,{headers});
    } catch {
      return vacia(502);
    } finally {
      clearTimeout(timer);
    }
  }
};
