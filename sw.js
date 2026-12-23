/* Cache only Překážky assets, never another Bernio application. */
const PREFIX = 'bernio-prekazky-';
const CACHE = PREFIX + 'v1';
const scope = self.registration.scope;
const ASSETS = ['./', './index.html', './manifest.webmanifest', './pwa-install.js', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
const urls = new Set(ASSETS.map(path => new URL(path, scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    // Update the game's HTML when online; the installed game still opens offline.
    if (url.pathname !== new URL('./', scope).pathname && url.pathname !== new URL('./index.html', scope).pathname) return;
    event.respondWith(fetch(request).then(async response => {
      if (!response.ok) return (await caches.match(new URL('./index.html', scope).href, {cacheName: CACHE})) || response;
      const cache = await caches.open(CACHE);
      await cache.put(new URL('./index.html', scope).href, response.clone());
      await cache.put(new URL('./', scope).href, response.clone());
      return response;
    }).catch(async () => (await caches.match(new URL('./index.html', scope).href, {cacheName: CACHE})) || Response.error()));
  } else if (urls.has(url.href)) {
    event.respondWith(caches.match(request, {cacheName: CACHE}).then(hit => hit || fetch(request)));
  }
});
