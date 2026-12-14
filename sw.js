// CMS service worker v9: network-first, cache only offline fallback.
const CACHE = "cms-v9";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => { const hadOld = keys.some((k) => k !== CACHE); return Promise.all(keys.map((k) => caches.delete(k))).then(() => self.clients.claim()).then(() => { if (hadOld) return self.clients.matchAll({type:"window"}).then((cs) => cs.forEach((c) => c.navigate(c.url))); }); }));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
