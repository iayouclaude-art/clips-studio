// Service worker de Clips Studio (generado al compilar).
// - Precarga la aplicación para que funcione sin conexión e instalada como app.
// - Guarda bajo demanda los motores WASM de la voz (/vendor/).
// - No intercepta peticiones a otros dominios (las voces se guardan con Cache Storage desde la app).
const VERSION = 'f83ec2eb94';
const PRECACHE = [
  "./",
  "./assets/index-CaOzyMZv.js",
  "./assets/mediabunny-aac-encoder-B_xRkZbM.js",
  "./assets/anton-latin-400-normal-Byf51wtH.woff2",
  "./assets/bangers-latin-400-normal-DeHY8Ncq.woff2",
  "./assets/index-it9jvLwU.css",
  "./assets/inter-latin-400-normal-C38fXH4l.woff2",
  "./assets/inter-latin-600-normal-LgqL8muc.woff2",
  "./assets/inter-latin-700-normal-Yt3aPRUw.woff2",
  "./assets/inter-latin-800-normal-BYj_oED-.woff2",
  "./assets/montserrat-latin-800-normal-axpkC1rd.woff2",
  "./assets/montserrat-latin-900-normal-B0TD3Qnu.woff2",
  "./assets/piper.worker-CnoZec4K.js",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];
const SHELL = 'rcs-app-' + VERSION;
const RUNTIME = 'rcs-runtime-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('rcs-app-') && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(req) {
  try {
    const res = await fetch(req);
    if (res.ok) {
      const c = await caches.open(SHELL);
      c.put('./', res.clone());
    }
    return res;
  } catch {
    const c = await caches.open(SHELL);
    return (await c.match('./', { ignoreVary: true })) || (await c.match('./index.html', { ignoreVary: true })) || Response.error();
  }
}

async function cacheFirst(req, cacheName) {
  const hit = await caches.match(req, { ignoreSearch: true, ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && res.type === 'basic') {
    const c = await caches.open(cacheName);
    c.put(req, res.clone());
  }
  return res;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.headers.has('range')) return;
  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req));
    return;
  }
  event.respondWith(cacheFirst(req, RUNTIME));
});
