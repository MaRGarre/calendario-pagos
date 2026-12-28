const V = 'pagos-v19';
const LOGOS = 'logos-v1';
const LOGO_HOSTS = ['www.google.com', 'icons.duckduckgo.com'];
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== LOGOS).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // logos de empresas: primero la copia guardada (funcionan sin internet), si no, internet y se guardan
  if (LOGO_HOSTS.includes(u.hostname)) {
    e.respondWith(caches.open(LOGOS).then(c => c.match(e.request).then(hit =>
      hit || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(() => hit)
    )));
    return;
  }
  e.respondWith(
    fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(ch => ch.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request))
  );
});
