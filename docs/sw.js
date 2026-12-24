// Service worker de «Junio 2027», versión c4638d07 (lo genera menu/pwa.py)
const V = "junio2027-c4638d07";
const BASE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./catalogo.json",
              "./vendor/quagga.min.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("junio2027-") && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  // v4.1.1: la vista previa del frontend 4.0 (carpeta v4/) va siempre a la red y nunca
  // sustituye a la copia guardada de la app
  if (r.mode === "navigate" && new URL(r.url).pathname.indexOf("/v4/") >= 0) return;
  if (r.mode === "navigate") {
    // la página: primero la red (así ves la versión nueva), y si no hay en 3 s, la copia guardada
    const red = fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(V).then(ca => ca.put("./index.html", c)); }
      return res;
    });
    const espera = new Promise((_, no) => setTimeout(no, 3000));
    e.respondWith(Promise.race([red, espera]).catch(() => caches.match("./index.html")));
    return;
  }
  // Open Food Facts (buscar un código escaneado): siempre a la red, nunca a la copia
  if (new URL(r.url).hostname.endsWith("openfoodfacts.org")) return;
  // el intermediario de Garmin: siempre a la red, y los datos de salud no se copian en la caché
  if (new URL(r.url).hostname.endsWith(".workers.dev")) return;
  // las animaciones de los ejercicios (ExerciseDB) tampoco: se piden solo al abrir
  // «Cómo se hace» y guardarlas ocuparía mucho sitio en el móvil
  if (new URL(r.url).hostname.endsWith("exercisedb.dev")) return;
  // el catálogo de alimentos cambia cada semana sin que cambie la app: se sirve
  // la copia guardada al momento y se pide la nueva por detrás para la próxima vez
  if (new URL(r.url).pathname.endsWith("/catalogo.json")) {
    const nueva = fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(V).then(ca => ca.put(r, c)); }
      return res;
    });
    e.respondWith(caches.match(r).then(hit => hit || nueva));
    return;
  }
  // iconos, tipografías y demás: primero la copia guardada
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok || res.type === "opaque") { const c = res.clone(); caches.open(V).then(ca => ca.put(r, c)); }
    return res;
  })));
});
