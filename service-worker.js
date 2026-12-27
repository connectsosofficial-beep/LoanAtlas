const CACHE_NAME = "loanatlas-shell-v1";
const APP_SHELL = [
  "./index.html",
  "./dashboad.html",
  "./About.html",
  "./help.html",
  "./support.html",
  "./terms.html",
  "./privacy.html",
  "./Personal.html",
  "./business.html",
  "./student.html",
  "./Home.html",
  "./Vehicle.html",
  "./short.html",
  "./manifest.json",
  "./file_000000001c849211874e8942050e2739.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => Promise.all(
      cacheNames
        .filter((cacheName) => cacheName.startsWith("loanatlas-") && cacheName !== CACHE_NAME)
        .map((cacheName) => caches.delete(cacheName))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);

  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) {
    return;
  }

  event.respondWith((async () => {
    const cachedResponse = await caches.match(request);

    try {
      const networkResponse = await fetch(request);

      if (networkResponse.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, networkResponse.clone());
      }

      return networkResponse;
    } catch (error) {
      if (cachedResponse) {
        return cachedResponse;
      }

      if (request.mode === "navigate") {
        const offlinePage = await caches.match("./index.html");
        if (offlinePage) {
          return offlinePage;
        }
      }

      throw error;
    }
  })());
});
