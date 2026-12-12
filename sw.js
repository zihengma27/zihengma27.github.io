// Bump the cache name with each content release. Updates wait for old tabs to close.
const prefix = "mak-atlas-";
const version = prefix + "1.5.0";
const assets = [
  "./", "index.html", "favicon.svg", "app.webmanifest",
  "math/atlas-launch.css",
  "math/atlas.css",
  "math/atlas.js",
  "math/bookmarks.js",
  "math/calculus.html",
  "math/complex.html",
  "math/counting.html",
  "math/discover/book.js",
  "math/discover/chapter.css",
  "math/discover/chapter.js",
  "math/discover/discover.css",
  "math/discover/explore.js",
  "math/discover/galaxy.js",
  "math/discover/home.js",
  "math/discover/models.js",
  "math/discover/mystery.js",
  "math/discover/network.js",
  "math/discover/people.js",
  "math/equations.html",
  "math/explore.html",
  "math/geometry.html",
  "math/graphs.html",
  "math/history.html",
  "math/history/contents.js",
  "math/history/essays.js",
  "math/history/plates.js",
  "math/history/reader.css",
  "math/history/reader.js",
  "math/illustrations/algebra.js",
  "math/illustrations/analysis.js",
  "math/illustrations/applied.js",
  "math/illustrations/combinatorics.js",
  "math/illustrations/drawing.js",
  "math/illustrations/foundations.js",
  "math/illustrations/fourier-waveforms.js",
  "math/illustrations/fourier.css",
  "math/illustrations/fourier.js",
  "math/illustrations/geometry.js",
  "math/illustrations/illustrations.css",
  "math/illustrations/probability.js",
  "math/illustrations/solids.js",
  "math/illustrations/viewer.js",
  "math/index.html",
  "math/integers.html",
  "math/lab/exhibits.js",
  "math/lab/math.js",
  "math/lab/paint.js",
  "math/lab/studio.css",
  "math/lab/studio.js",
  "math/linear.html",
  "math/logic.html",
  "math/manifolds.html",
  "math/mobile/apple-touch-icon.png",
  "math/mobile/icon-192.png",
  "math/mobile/icon-512.png",
  "math/mobile/install.css",
  "math/mobile/install.js",
  "math/mobile/scan.svg",
  "math/numerical.html",
  "math/optimization.html",
  "math/paper-list.js",
  "math/papers.css",
  "math/papers.html",
  "math/papers.js",
  "math/portraits/atlas-cast.webp",
  "math/portraits/euler.jpg",
  "math/portraits/gauss.jpg",
  "math/probability.html",
  "math/real.html",
  "math/sets.html",
  "math/statistics.html",
  "math/structures.html",
  "math/systems.html",
  "math/topology.html"
];
const local = new Set(assets.map(path => new URL(path, self.registration.scope).href));

self.addEventListener("install", event => {
  // addAll is atomic. An incomplete download never replaces the previous offline copy.
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll([...local].map(url => new Request(url, { cache: "reload" })))
  ));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;
  const url = new URL(request.url);
  url.search = url.hash = "";
  if (!local.has(url.href)) return;
  event.respondWith((async () => {
    const cached = await caches.match(url.href, { cacheName: version });
    return cached || fetch(request);
  })());
});
