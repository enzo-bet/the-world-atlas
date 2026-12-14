/* World Atlases offline support: pages and files you open are saved so they work without a connection. */
var CACHE = "atlas-v1";
var CORE = ["/", "/mobile.js", "/manifest.webmanifest", "/icon-192.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // ads, Wikipedia, images from other sites: untouched
  if (url.pathname === "/sw.js" || url.pathname.indexOf("/api/") === 0) return;
  // Network first, so the site is always fresh; fall back to the saved copy when offline.
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok && res.type === "basic") {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: req.mode === "navigate" }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === "navigate") return caches.match("/");
        return Response.error();
      });
    })
  );
});
