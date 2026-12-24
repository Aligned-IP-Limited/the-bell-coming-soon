const CACHE = "the-bell-static-v111";
const ASSETS = ["./","index.html","signup.html","apps.html","reels.html","publish.html","sma.html","sma-reset.html","js/sma-reset.js","account.html","support.html","concerns.html","lost-and-theft.html","school.html","interview.html","advertise.html","donate.html","awards.html","aspirations.html","covers.html","cover.html","burns.html","news.html","updates.html","about.html","privacy.html","terms.html","cookies.html","safeguarding.html","css/bell.css","js/app.js","js/seed.js","js/cloud.js","manifest.json","sma-manifest.json","icon.svg","assets/sma-icon-180.png","assets/sma-icon-192.png","assets/sma-icon-512.png","assets/sma-icon-512-maskable.png","assets/harris-portrait.jpg","assets/braveheart-group.jpg","assets/futurechef-certificate.jpg","assets/harris-culinary.jpg","assets/school-profile.jpg"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  // Central storage (Supabase) requests go straight to the network and are never answered with a cached page.
  if (new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request).then((hit) => hit || caches.match("index.html"))));
});
