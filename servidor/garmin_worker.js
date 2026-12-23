/* Intermediario v3.9.1 entre la app y la API personal de Garmin (Cloudflare Worker).
   Garmin no deja que una web llame a su API desde el navegador (CORS), así que la app
   llama aquí y esto reenvía la petición tal cual. No guarda ni registra nada:
   la clave y los datos solo pasan. Solo acepta la app y solo las rutas que usa.
   Cómo ponerlo en marcha: README, sección «Garmin automático». */
const GARMIN = "https://personal.connectapi.garmin.com";
/* La web donde está publicada la app. Si la publicas en otra dirección, cámbiala aquí. */
const ORIGENES = ["https://nicosa03.github.io"];
const RUTAS = [
  /^\/personalapitoken-service\/personal-api\/personal-api-key\/token$/,
  /^\/activitylist-service\/activities\/search\/activities$/,
  /^\/usersummary-service\/v2\/dailysummaries$/,
  /^\/weight-service\/weight\/range\/\d{4}-\d{2}-\d{2}\/\d{4}-\d{2}-\d{2}$/,
];

export default {
  async fetch(req){
    const origen = req.headers.get("Origin") || "";
    if(!ORIGENES.includes(origen)) return new Response("Origen no permitido", {status:403});
    const cors = {"Access-Control-Allow-Origin":origen, "Access-Control-Allow-Methods":"GET, POST, OPTIONS",
                  "Access-Control-Allow-Headers":"Authorization", "Access-Control-Max-Age":"86400", "Vary":"Origin"};
    if(req.method === "OPTIONS") return new Response(null, {status:204, headers:cors});
    const u = new URL(req.url);
    const esToken = RUTAS[0].test(u.pathname);
    if(!RUTAS.some(r=>r.test(u.pathname)) || req.method !== (esToken ? "POST" : "GET"))
      return new Response("Ruta no permitida", {status:404, headers:cors});
    let r;
    try{
      r = await fetch(GARMIN + u.pathname + u.search, {method:req.method,
        headers:{"Authorization":req.headers.get("Authorization") || "", "Accept": esToken ? "*/*" : "application/json"}});      /* el acceso llega como texto: con json Garmin da 406 */
    }catch(e){ return new Response("Garmin no responde", {status:502, headers:cors}); }
    const h = new Headers(cors);
    h.set("Content-Type", r.headers.get("Content-Type") || "text/plain");
    h.set("Cache-Control", "no-store");
    return new Response(r.body, {status:r.status, headers:h});
  }
};
