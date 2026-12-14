/*
 * Legacy self-destructing service worker.
 *
 * The previous Jekyll/Chirpy site registered `/sw.min.js` with a cache-first
 * strategy. The Astro site does not use a service worker, so this file exists
 * only to replace any old registration, clear its caches, and unregister
 * itself. Browsers check for an updated worker on navigation even when the old
 * worker is still controlling the page.
 */
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));

      await self.clients.claim();

      const clients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const client of clients) {
        client.navigate(client.url).catch(() => {});
      }

      await self.registration.unregister();
    })(),
  );
});
