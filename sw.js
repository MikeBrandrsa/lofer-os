// LoFER OS service worker: keeps the whole app usable offline.
const CACHE = 'lofer-os-v11';
const SHELL = ['/', '/index.html', '/data.json', '/data-mike.json', '/manifest.webmanifest', '/icon.svg',
  '/icon-192.png', '/icon-180.png', '/vendor/maplibre-gl.js', '/vendor/maplibre-gl.css', '/fonts/barlow-condensed-latin-600-normal.woff2', '/fonts/barlow-condensed-latin-800-normal.woff2', '/fonts/inter-latin-400-normal.woff2', '/fonts/inter-latin-600-normal.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && !k.startsWith('lofer-tiles')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.pathname.startsWith('/api/')) return; // always network
  // Map tiles: cache as they're viewed, so areas you've looked at work offline
  if (url.hostname.includes('arcgisonline') || url.hostname.includes('opentopomap')) {
    e.respondWith(caches.open('lofer-tiles').then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }
      catch { return new Response('', { status: 504 }); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // App shell: serve from cache instantly, refresh in the background
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = e.request.mode === 'navigate' ? '/index.html' : e.request;
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || new Response('Offline', { status: 503 });
  }));
});
