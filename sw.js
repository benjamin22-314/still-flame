const CACHE_NAME = 'still-flame-v1';

// Relative paths so the app works from a GitHub Pages project path
// (https://user.github.io/repo/), not just a domain root.
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/core/audio.js',
  './js/core/achievements.js',
  './js/core/game.js',
  './js/core/garden.js',
  './js/core/quests.js',
  './js/core/state.js',
  './js/core/storage.js',
  './js/core/streak.js',
  './js/core/timer.js',
  './js/core/xp.js',
  './js/utils/date-helpers.js',
  './js/utils/rng.js',
  './js/ui/app.js',
  './js/ui/home-view.js',
  './js/ui/timer-view.js',
  './js/ui/complete-view.js',
  './js/ui/garden-view.js',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || event.request.method !== 'GET') {
          return response;
        }
        const toCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, toCache));
        return response;
      });
    }).catch(() => caches.match('./index.html'))
  );
});
