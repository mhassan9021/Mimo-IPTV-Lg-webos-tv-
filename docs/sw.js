/* Mimo IPTV service worker.
   0.9.207: the host serves the page and the scripts with max-age=600, so a tab
   opened before a push kept running the previous build for up to ten minutes and
   a reload did not fix it. This worker is network-first: every same-origin GET
   goes to the network, the answer is stored, and the stored copy is read only
   when the network fails. Nothing is precached, so a new push is what the next
   reload runs, and a device that is genuinely offline still opens. */
var CACHE = "mimo-net-first-v3";

self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  /* the worker itself is never served from the cache, or a broken build could
     not be replaced */
  if (url.pathname.slice(-6) === "/sw.js") return;
  /* 0.9.231: the entry shell is never stored. It is the one document that has to be
     the deployed copy on every launch, and it is small enough to fetch every time. */
  var isShell = (url.pathname === "/" || /\/index\.html$/.test(url.pathname));

  /* 0.9.219: a plain fetch() is answered from the browser's HTTP cache while it
     is fresh, and this host sends max-age=600 for the document itself, so a
     reload could still open the previous build. A navigation asks the network
     with the cache bypassed. */
  /* 0.9.227: a navigation asks the network with both caches bypassed and is never
     answered from the store unless the network is gone */
  var ask = (req.mode === "navigate") ? fetch(req, { cache: "reload" }) : fetch(req);

  e.respondWith(
    ask.then(function (res) {
      if (res && res.ok && res.type === "basic" && !isShell) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        /* a page navigated offline opens the app shell it kept */
        if (req.mode === "navigate") return caches.match("index.html");
        return new Response("", { status: 504, statusText: "offline" });
      });
    })
  );
});
