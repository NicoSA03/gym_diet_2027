// Service worker de «Junio 2027», versión be35d6c2 (lo genera menu/pwa.py)
const V = "junio2027-be35d6c2";
const BASE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./catalogo.json",
              "./vendor/quagga.min.js", "./privacidad.html"];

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
  if (r.method !== "GET" || r.headers.has("Authorization")) return;
  const url = new URL(r.url);
  const scope = self.registration.scope;
  if (url.origin !== self.location.origin || !url.href.startsWith(scope)) return;
  const ruta = url.href.slice(scope.length).split("?")[0];
  const inicio = ruta === "" || ruta === "index.html";
  // Ninguna respuesta de API, ruta desconocida o página secundaria se guarda como inicio.
  if (r.mode === "navigate" && inicio) {
    const red = fetch(r);
    const espera = new Promise((_, no) => setTimeout(no, 3000));
    e.respondWith(Promise.race([red, espera]).catch(async () =>
      (await caches.open(V)).match("./index.html")));
    return;
  }
  if (url.search || !BASE.includes("./" + ruta)) return;
  const cache = caches.open(V);
  if (ruta === "catalogo.json") {
    const nueva = fetch(r).then(async res => {
      if (res.ok && !res.redirected && res.headers.get("Content-Type")?.includes("application/json")) {
        await (await cache).put(r, res.clone());
      }
      return res;
    });
    e.waitUntil(nueva.then(()=>{},()=>{}));
    e.respondWith(cache.then(c=>c.match(r)).then(hit=>hit || nueva));
    return;
  }
  e.respondWith(cache.then(c=>c.match(r)).then(hit=>hit || fetch(r)));
});
