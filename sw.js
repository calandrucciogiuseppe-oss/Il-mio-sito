const CACHE_NAME = 'ilmiosito-pwa-v1';

const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './chi-siamo.html',
    './servizi.html',
    './web-design.html',
    './sviluppo.html',
    './consulenza.html',
    './galleria.html',
    './contatti.html',
    './calcolatore.html',
    './scala-chiocciola.html',
    './alfabeto.html',
    './archivio-bollette.html',
    './album-fotografico.html',
    './domotica.html',
    './style.css',
    './domotica.css',
    './script.js',
    './domotica.js',
    './manifest.json',
    './icon.svg'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) {
        return;
    }
    event.respondWith(
        fetch(event.request)
            .then((res) => {
                if (res && res.status === 200) {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                }
                return res;
            })
            .catch(() => caches.match(event.request))
    );
});
