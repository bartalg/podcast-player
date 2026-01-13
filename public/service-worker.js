const cacheName = 'podcast-player-v1'
const assetsToCache = [
    '/',
    '/index.html',
    '/style.css',
    '/script.js',
    '/podcast-icon-192.png',
    '/podcast-icon-512.png',
    '/default-podcast.png',
    '/favicon.png'
];

// Install event - caching assets
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(cacheName)
            .then(cache => {
                return cache.addAll(assetsToCache);
            })
    );
});

// Fetch event - serving cached content
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) return;
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                return response || fetch(event.request) /* If it matches, we wanna grab it. If it is not, go ahead and return the response. */
                    .catch(() => {
                        // Handle being offline
                    });
            })
     )
});

// Activate event - clean up old cached
self.addEventListener('activate', event => {
    const cacheWhitelist = [cacheName];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (!cacheWhitelist.includes(cache)) {
                        return caches.delete(cache);
                    }
                })
            )
        })
    )
});