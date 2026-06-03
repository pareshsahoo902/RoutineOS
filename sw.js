const CACHE_NAME = 'routineos-v1';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './manifest.json',
    './css/variables.css',
    './css/reset.css',
    './css/layout.css',
    './css/components.css',
    './css/themes.css',
    './js/app.js',
    './js/router.js',
    './js/db/database.js',
    './js/services/analytics.js',
    './js/services/frequencyEngine.js',
    './js/services/exportImport.js',
    './js/services/notifications.js',
    './js/components/progressRing.js',
    './js/components/taskCard.js',
    './js/components/chartCard.js',
    './js/components/modal.js',
    './js/pages/onboarding.js',
    './js/pages/dashboard.js',
    './js/pages/analytics.js',
    './js/pages/measurements.js',
    './js/pages/settings.js',
    './assets/icons/logo.png',
    './assets/icons/icon-192x192.png',
    './assets/icons/icon-512x512.png',
    './assets/images/logo-full.png',
    'https://cdn.jsdelivr.net/npm/dexie@3.2.4/dist/dexie.mjs',
    'https://cdn.jsdelivr.net/npm/chart.js'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                // Use addAll for local assets, but we might want to handle external carefully
                // We'll wrap in a try/catch or just map over them to avoid 1 failure breaking all
                return Promise.all(
                    ASSETS_TO_CACHE.map(url => {
                        return cache.add(url).catch(err => {
                            console.warn('Failed to cache:', url, err);
                        });
                    })
                );
            })
    );
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', event => {
    // Basic Cache-First Strategy for Offline Support
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Return cached response if found
                if (response) {
                    return response;
                }

                // Otherwise fetch from network
                return fetch(event.request).then(networkResponse => {
                    // Check if we received a valid response
                    if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                        return networkResponse;
                    }

                    // Clone the response because it's a stream
                    const responseToCache = networkResponse.clone();

                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(event.request, responseToCache);
                        });

                    return networkResponse;
                }).catch(() => {
                    // Fallback for failed network requests when offline and not in cache
                    // Could return a custom offline page here if we had one
                });
            })
    );
});
