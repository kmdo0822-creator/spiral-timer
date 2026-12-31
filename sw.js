// Offline support: every file is stored on the device at install, and always served from there.
// The build script fills in VERSION and FILES; a new VERSION is what makes devices update
// (downloaded in the background, used from the next launch, never in the middle of a round).
const VERSION = "6763bc44febd";
const FILES = ["./","fonts/montserrat-latin-600-normal.woff2","fonts/montserrat-latin-800-normal.woff2","fonts/montserrat-latin-900-normal.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","manifest.webmanifest","pwa.css","pwa.js"];
const PREFIX = "spiral-timer-";
const CACHE = PREFIX + VERSION;

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(FILES.map(f => new Request(f, {cache: "reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request.mode === "navigate" ? "./" : e.request, {ignoreSearch: true});
    return hit || fetch(e.request);
  })());
});
