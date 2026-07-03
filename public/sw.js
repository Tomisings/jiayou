/* JiaYou service worker — network-first (always fresh online), cache fallback offline.
   CACHE version bumped whenever this file changes — bump it again on any future
   deploy where you want to force a clean cache (activate() deletes old-named caches). */
const CACHE = 'jiayou-v2';
const SHELL = ['/', '/index.html', '/css/styles.css', '/js/data.js', '/js/config.js',
  '/js/badges.js', '/js/culture.js', '/js/essentials.js', '/js/lesson0.js',
  '/js/hanzi-parts.js', '/js/panda.js', '/js/app.js', '/panda-icon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map((u) => c.add(u).catch(() => {})));
  })());
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Only handle same-origin GETs; never touch the API (live data) or cross-origin CDN scripts.
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    // 'no-store' bypasses the browser's own HTTP cache too — without this, "network-first"
    // could still silently hand back a stale cached response before ever reaching the server.
    fetch(req, { cache: 'no-store' })
      .then((r) => {
        if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
        return r;
      })
      .catch(() => caches.match(req).then((c) => c || (req.mode === 'navigate' ? caches.match('/index.html') : undefined)))
  );
});
