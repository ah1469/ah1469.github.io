// Retire the offline worker for visitors who installed the previous portfolio.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('adam-portfolio-'))
      .map(key => caches.delete(key)));
    await self.registration.unregister();
  })());
});
