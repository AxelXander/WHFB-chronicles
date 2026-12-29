/* ============================================================================
 * Project: Chronicles of the Old World (WHFB Chronicles)
 * Author: AxelXander (https://github.com/AxelXander/WHFB-chronicles)
 * All rights to the UI, map compilation, and source code belong to the author.
 * ============================================================================ */
const CACHE_NAME = 'warhammer-chronicles-v1';
const ASSETS = [
    './',
    './index.html',
    './style.css',
    './data.js',
    './i18n.js',
    './tools.js',
    './scenario_demo.js',
    './provinces.js',
    './app.js',
    './img/logo_hammer.png',
    './img/map_base_mob.webp',
    './img/borders_baked_mob.webp',
    './img/map_base_hq.webp',
    './img/borders_baked_2x.webp',
    './manifest.json',
    './pwa/icon-192.png',
    './pwa/icon-512.png',
    './pwa/icon-maskable-192.png',
    './pwa/icon-maskable-512.png',
];

const OPTIONAL_ASSETS = ['https://fonts.googleapis.com/css2?family=Lora:wght@700&family=Yeseva+One&display=swap'];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then(async (cache) => {
            await cache.addAll(ASSETS);
            await Promise.all(OPTIONAL_ASSETS.map((u) => cache.add(u).catch(() => {})));
        }),
    );
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))),
    );
    self.clients.claim();
});

function fetchWithTimeout(req, ms) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => {
        if (controller) controller.abort();
    }, ms);
    const opts = controller ? { signal: controller.signal } : {};
    return fetch(req, opts).finally(() => clearTimeout(timer));
}

self.addEventListener('fetch', (e) => {
    const url = new URL(e.request.url);
    const isCodeFile =
        url.origin === self.location.origin &&
        (url.pathname.endsWith('/') || /\.(html|css|js|json)$/i.test(url.pathname)) &&
        !url.pathname.endsWith('provinces.js');

    if (isCodeFile) {
        e.respondWith(
            fetchWithTimeout(e.request, 2500)
                .then((resp) => {
                    if (resp && resp.ok) {
                        const copy = resp.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
                    }
                    return resp;
                })
                .catch(async () => {
                    const cached = await caches.match(e.request, { ignoreSearch: true });
                    if (cached) return cached;
                    if (e.request.mode === 'navigate') {
                        const fallback = await caches.match('./index.html', { ignoreSearch: true });
                        if (fallback) return fallback;
                    }
                    return new Response('', { status: 504, statusText: 'Offline' });
                }),
        );
        return;
    }

    e.respondWith(
        caches.match(e.request, { ignoreSearch: true }).then((cached) => {
            if (cached) return cached;
            return fetch(e.request)
                .then((resp) => {
                    if (
                        resp &&
                        resp.ok &&
                        (e.request.url.startsWith('https://fonts.gstatic.com') || url.pathname.endsWith('.webp'))
                    ) {
                        const copy = resp.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
                    }
                    return resp;
                })
                .catch(() => new Response('', { status: 504, statusText: 'Offline' }));
        }),
    );
});
