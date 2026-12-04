// Service worker: cache có chọn lọc để app dùng được khi mất mạng.
// - Trang HTML: thử mạng trước, mất mạng thì dùng bản đã xem.
// - File tĩnh (JS/CSS của Next, WASM và model MediaPipe): lấy từ cache trước, vì không đổi theo người dùng.
// - /api/* và dữ liệu người dùng: không cache bao giờ, để không lộ hoặc cũ dữ liệu.
// Đổi CACHE_VERSION khi thay đổi cách cache, để xoá bản cũ.
const CACHE_VERSION = "gymcoach-v2";
const PAGES = ["/", "/coach", "/library", "/in-ke-hoach", "/progress", "/nutrition", "/chat"];
const STATIC_PREFIXES = ["/_next/static/", "/mediapipe/", "/models/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) =>
        // Lưu trước các trang chính; lỗi từng trang không làm hỏng cài đặt
        Promise.all(PAGES.map((p) => fetch(p, { credentials: "same-origin" }).then((r) => (r.ok ? cache.put(p, r) : null)).catch(() => null))),
      )
      .finally(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    const cached = (await cache.match(request)) ?? (await cache.match(new URL(request.url).pathname));
    return cached ?? new Response("Bạn đang ngoại tuyến và trang này chưa được lưu trên máy.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (req.mode === "navigate") {
    event.respondWith(networkFirst(req));
    return;
  }
  if (STATIC_PREFIXES.some((p) => url.pathname.startsWith(p))) {
    event.respondWith(cacheFirst(req));
  }
});
