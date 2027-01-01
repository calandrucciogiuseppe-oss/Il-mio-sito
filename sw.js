const CACHE_NAME = 'ilmiosito-pwa-v1';
const ASSETS_TO_CACHE = [
    './', './index.html', './chi-siamo.html', './servizi.html',
    './web-design.html', './sviluppo.html', './consulenza.html',
    './galleria.html', './contatti.html', './modello.html',
    './calcolatore.html', './scala-chiocciola.html', './alfabeto.html',
    './archivio-bollette.html', './album-fotografico.html',
    './domotica.html', './domotica.css', './domotica.js',
    './style.css', './script.js', './manifest.json', './icon.svg'
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS_TO_CACHE)));
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys().then((ks) => Promise.all(ks.map((k) => k !== CACHE_NAME ? caches.delete(k) : null))));
    self.clients.claim();
});

self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
    e.respondWith(
        fetch(e.request).then((res) => {
            if (res && res.status === 200) {
                const clone = res.clone();
                caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
            }
            return res;
        }).catch(() => caches.match(e.request))
    );
});
