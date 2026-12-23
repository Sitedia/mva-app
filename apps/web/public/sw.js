/*
 * The service worker of the site, for its installation only (PWA-02). It caches nothing: no fetch listener, no Cache
 * API. On activation it deletes every cache of the origin, left by an earlier site, and takes control of the pages.
 */
/* global caches -- the Cache API of the worker. */

async function deleteCachesAndClaim() {
  const names = await caches.keys();
  await Promise.all(names.map(name => caches.delete(name)));
  await globalThis.clients.claim();
}

globalThis.addEventListener('install', () => {
  globalThis.skipWaiting();
});

globalThis.addEventListener('activate', event => {
  event.waitUntil(deleteCachesAndClaim());
});
