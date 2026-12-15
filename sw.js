const CACHE = 'elfzwolf-v7';
const ASSETS = [
  './',
  './index.html',
  './css/estilos.css',
  './js/util.js',
  './js/config.js',
  './js/store.js',
  './js/datos.js',
  './js/vistas.js',
  './js/komunitas.js',
  './js/ekstra.js',
  './js/app.js',
  './manifest.webmanifest',
  './imagenes/logo.svg',
  './imagenes/logo-maskable.svg',
  './imagenes/banner.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).catch(() => {}).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  const isDoc = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  const isAsset = /\.(?:js|css|svg|png|jpg|jpeg|webp|json|webmanifest)$/i.test(url.pathname);
  if (isDoc || isAsset) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
        return res;
      }).catch(() => caches.match(req).then((m) => m || (isDoc ? caches.match('./index.html') : undefined)))
    );
    return;
  }

  event.respondWith(caches.match(req).then((cached) => cached || fetch(req).then((res) => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
    return res;
  }).catch(() => cached)));
});
