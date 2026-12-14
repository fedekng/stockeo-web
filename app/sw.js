// Service worker de la versión de computadora (rotalo.com.ar/app).
// Los archivos con huella en el nombre (_expo/static, assets) no cambian nunca: se guardan y se sirven al instante.
// La página en sí (index.html) va siempre a la red primero, así cada publicación nueva se ve enseguida.
const CACHE = "rotalo-app-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (/\/(_expo\/static|assets)\//.test(u.pathname)) {
    e.respondWith(
      caches.open(CACHE).then(async (c) => {
        const hit = await c.match(r);
        if (hit) return hit;
        const res = await fetch(r);
        if (res.ok) c.put(r, res.clone());
        return res;
      })
    );
    return;
  }
  if (r.mode === "navigate") {
    e.respondWith(
      fetch(r).then((res) => { const copia = res.clone(); caches.open(CACHE).then((c) => c.put("/app/", copia)); return res; })
        .catch(() => caches.match("/app/").then((x) => x || Response.error()))
    );
  }
});
