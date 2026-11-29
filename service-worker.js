const CACHE_NAME = “assignments-app-v2”;

const STATIC_FILES = [
“./”,
“./index.html”,
“./style.css”,
“./index.js”,
“./manifest.json”
];

// =====================================
// УСТАНОВКА
// =====================================

self.addEventListener(“install”, event => {

event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
        return cache.addAll(STATIC_FILES);
    })
);
self.skipWaiting();

});

// =====================================
// АКТИВАЦИЯ
// =====================================

self.addEventListener(“activate”, event => {

event.waitUntil(
    caches.keys().then(cacheNames => {
        return Promise.all(
            cacheNames
                .filter(name => name !== CACHE_NAME)
                .map(name => caches.delete(name))
        );
    })
);
self.clients.claim();

});

// =====================================
// СЕТЕВЫЕ ЗАПРОСЫ
// =====================================

self.addEventListener(“fetch”, event => {

const request = event.request;
if (request.method !== "GET") {
    return;
}
const url = new URL(request.url);
// Обрабатываем только файлы своего сайта
if (url.origin !== self.location.origin) {
    return;
}
// Файлы с причинами и сообщениями
if (
    url.pathname.endsWith("/reasons.txt") ||
    url.pathname.endsWith("/messages")
) {
    event.respondWith(networkFirst(request));
    return;
}
// Остальные файлы
event.respondWith(cacheFirst(request));

});

// =====================================
// NETWORK FIRST
// =====================================

async function networkFirst(request) {

const cache = await caches.open(CACHE_NAME);
try {
    const response = await fetch(request);
    if (response.ok) {
        await cache.put(request, response.clone());
    }
    return response;
} catch (error) {
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
        return cachedResponse;
    }
    return new Response("Offline: file unavailable", {
        status: 503,
        headers: {
            "Content-Type": "text/plain"
        }
    });
}

}

// =====================================
// CACHE FIRST
// =====================================

async function cacheFirst(request) {

const cache = await caches.open(CACHE_NAME);
const cachedResponse = await cache.match(request);
if (cachedResponse) {
    return cachedResponse;
}
const response = await fetch(request);
if (response.ok) {
    await cache.put(request, response.clone());
}
return response;

}