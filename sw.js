const CACHE_NAME = 'routineos-cache-v2';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/reset.css',
  './css/variables.css',
  './css/layout.css',
  './css/components.css',
  './css/themes.css',
  './js/app.js',
  './js/router.js',
  './js/db/database.js',
  './js/services/analytics.js',
  './js/services/frequencyEngine.js',
  './js/services/exportImport.js',
  './js/components/progressRing.js',
  './js/components/taskCard.js',
  './js/components/chartCard.js',
  './js/pages/onboarding.js',
  './js/pages/dashboard.js',
  './js/pages/analytics.js',
  './js/pages/measurements.js',
  './js/pages/settings.js',
  './assets/icons/icon.png',
  './assets/images/splashscreen.png',
  'https://unpkg.com/@phosphor-icons/web',
  'https://cdn.jsdelivr.net/npm/dexie@3.2.4/dist/dexie.min.js',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Stale-while-revalidate strategy for CDN resources and local assets
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const networkFetch = fetch(event.request).then((response) => {
        // Update cache
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      }).catch(() => {
        // On network failure, return cached
        return cachedResponse;
      });

      return cachedResponse || networkFetch;
    })
  );
});