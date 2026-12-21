const CACHE = "the-bell-static-v5";
const ASSETS = ["./","index.html","signup.html","apps.html","reels.html","publish.html","sma.html","account.html","css/bell.css","js/app.js","js/seed.js","manifest.json","sma-manifest.json","icon.svg"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request).then((hit) => hit || caches.match("index.html"))));
});
