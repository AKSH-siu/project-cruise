/* PROJECT CRUISE Service Worker — network-first HTML/version, versioned asset cache */
const CACHE_NAME = 'project-cruise-2026.12.26-1859';
const CORE = ['./', './index.html', './manifest.webmanifest', './version.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('project-cruise-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // Always check network first for HTML & version.json so updates arrive automatically!
  if (event.request.mode === 'navigate' || url.pathname.endsWith('version.json') || url.pathname.endsWith('index.html')) {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((res) => {
      if (res.ok && (url.pathname.endsWith('.wasm') || url.pathname.endsWith('.pck') || url.pathname.endsWith('.js') || url.pathname.endsWith('.png'))) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
      }
      return res;
    }))
  );
});
