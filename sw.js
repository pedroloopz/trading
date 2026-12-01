// Service worker: guarda a "casca" do app para abrir rápido e funcionar como app instalado.
// Dados de mercado NUNCA ficam em cache aqui (sempre vêm ao vivo da ponte).
const CACHE = "painel-v3";
const SHELL = ["./", "index.html", "lightweight-charts.js", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== "GET") return; // ponte e fontes: direto da rede
  // Rede primeiro (pega versão nova do painel), cache se estiver sem internet
  // cache: "no-cache" força conferir com o servidor (senão o cache HTTP de 10 min do Pages segura a versão velha)
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => {
    const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});

// Tocar na notificação de A+ abre (ou traz para frente) o app
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => x.url.includes("/trading/"));
    return c ? c.focus() : self.clients.openWindow("./");
  }));
});
