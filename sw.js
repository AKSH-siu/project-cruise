/* PROJECT CRUISE Service Worker — strict version-busted updates for iPhone Safari PWA */
const CACHE_NAME = 'project-cruise-2026.12.27-1902';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(['./', './index.html', './manifest.webmanifest', './version.json', './icon-192.png', './icon-512.png'])
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // Network-first for HTML, version metadata, JS, and PCK so updates show immediately on iPhone Safari!
  const alwaysFresh = (
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('version.json') ||
    url.pathname.endsWith('index.html') ||
    url.pathname.endsWith('index.js') ||
    url.pathname.endsWith('index.pck') ||
    url.pathname.endsWith('sw.js')
  );
  if (alwaysFresh) {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((res) => {
      if (res.ok && (url.pathname.endsWith('.wasm') || url.pathname.endsWith('.png'))) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
      }
      return res;
    }).catch(() => cached))
  );
});
