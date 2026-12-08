const CACHE = 'apt-fee-garden-8d67009993df5ead';
const ASSETS = ['./', './index.html', './manager-game.html', './bill-anatomy.html'];
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('apt-fee-garden-') && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode === 'navigate') {
      try {
        return await fetch(event.request);
      } catch (error) {
        const stored = await cache.match(event.request, { ignoreSearch: true });
        if (stored) return stored;
        throw error;
      }
    }
    return await cache.match(event.request, { ignoreSearch: true }) || fetch(event.request);
  })());
});
