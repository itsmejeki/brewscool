/* Brew's Cool service worker: works offline after the first visit */
var CACHE = "brewscool-v32";
var CORE = ["./", "index.html", "privacy.html", "css/fonts.css", "fonts/bricolage-grotesque-latin-opsz-normal.woff2", "fonts/instrument-sans-latin-wght-normal.woff2", "css/app.css", "css/rewards.css", "js/theme.js", "js/data.js", "js/tries.js", "js/beans.js", "js/avatar.js", "js/siopao.js", "js/guide.js", "js/find.js", "js/art.js", "js/taste.js", "js/rewards.js", "js/photos.js", "js/edit.js", "js/share.js", "js/app.js", "manifest.webmanifest", "icons/icon-192.png", "img/jeki.png", "learn/index.html", "learn/news.json"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var req = e.request; if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin === location.origin) {
    /* network first for our own files so updates show up; cache when offline */
    e.respondWith(fetch(req).then(function (r) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); return r; }).catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match("index.html"); }); }));
  }
});
