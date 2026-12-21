const CACHE_NAME = 'cssd-kiem-ke-54a85443f548';
const PRECACHE_URLS = [
  "./",
  "./assets/index-BBfwHpmC.js",
  "./assets/index-oBxi9-Ih.css",
  "./assets/web-BOA2wtek.js",
  "./assets/web-CIyvG6xJ.js",
  "./icons/apple-touch-icon.png",
  "./icons/cssd-badge.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./index.html",
  "./manifest.webmanifest"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('cssd-kiem-ke-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    const lastSegment = url.pathname.split('/').pop() || '';
    if (!lastSegment.includes('.') || lastSegment === 'index.html') {
      event.respondWith(
        caches.match('./index.html').then((cached) => {
          if (cached) return cached;
          return fetch(request).catch(() => caches.match('./'));
        })
      );
      return;
    }
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
