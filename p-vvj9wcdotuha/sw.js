const CACHE = "the-bell-static-v81";
const ASSETS = ["./","index.html","signup.html","apps.html","reels.html","publish.html","sma.html","account.html","support.html","concerns.html","lost-and-theft.html","school.html","interview.html","advertise.html","donate.html","awards.html","aspirations.html","covers.html","cover.html","burns.html","news.html","about.html","privacy.html","terms.html","cookies.html","safeguarding.html","css/bell.css","js/app.js","js/seed.js","manifest.json","sma-manifest.json","icon.svg","assets/harris-portrait.jpg","assets/braveheart-group.jpg","assets/futurechef-certificate.jpg","assets/harris-culinary.jpg","assets/school-profile.jpg"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request).then((hit) => hit || caches.match("index.html"))));
});
