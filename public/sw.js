// Service worker tối giản: chỉ để trình duyệt nhận đây là ứng dụng có thể cài đặt.
// Không cache gì, mọi yêu cầu đi thẳng tới mạng như bình thường.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
