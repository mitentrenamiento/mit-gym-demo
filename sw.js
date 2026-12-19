const name = "mit-15";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) =>
        c.addAll([
          "./",
          "./app.js",
          "./fees.js",
          "./exercises.js",
          "./style.css",
          "./gym.jpg",
          "./mit.jpg",
          "./180.png",
          "./body.woff2",
          "./display.woff2",
          "./lucide.min.js",
          "./192.png",
          "./512.png",
          "./app.webmanifest",
        ]),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method === "GET")
    e.respondWith(
      fetch(e.request).catch(() =>
        caches.match(e.request, { cacheName: name }),
      ),
    );
});
