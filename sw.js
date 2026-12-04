// ===== SERVICE WORKER =====
// Lets the app open even without internet, by keeping a copy of its files on the phone.
// It always tries the internet first (ignoring the phone's own saved copy), so your latest changes show up.
// If offline, it uses the copy it saved.

const CACHE_NAME = "senior-safe-v4";
const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./linkchecker.js",
  "./messagechecker.js",
  "./contacts.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request, { cache: "no-store" })
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
