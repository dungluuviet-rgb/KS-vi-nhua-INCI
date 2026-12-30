// Service worker: cho phép mở ứng dụng và đọc nhãn khi không có mạng.
// Đổi VERSION mỗi khi cập nhật trang để máy người dùng nhận bản mới.
const VERSION = 'v4-2026-12-31';
const SHELL = 'shell-' + VERSION;
const OCR = 'ocr-v7.0.0';            // bộ đọc nhãn ít thay đổi, giữ qua các phiên bản
const FONTS = 'fonts-v1';
const SHELL_FILES = ['./', './index.html', './config.js', './manifest.webmanifest', './icon.svg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './chinh-sach-bao-mat.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => ![SHELL, OCR, FONTS].includes(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data === 'cache-ocr') {
    const files = ['tesseract.min.js', 'worker.min.js', 'eng-data.js', 'tesseract-core-lstm.wasm.js',
      'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js'].map(f => './ocr/' + f);
    e.waitUntil(caches.open(OCR).then(c => c.addAll(files)).then(() =>
      self.clients.matchAll().then(cs => cs.forEach(c => c.postMessage('ocr-cached')))).catch(() =>
      self.clients.matchAll().then(cs => cs.forEach(c => c.postMessage('ocr-cache-failed')))));
  }
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;                       // phiếu gửi lên máy chủ (POST) đi thẳng
  if (url.origin === location.origin && url.pathname.includes('/ocr/')) {
    e.respondWith(caches.open(OCR).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }))));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => hit))));
    return;
  }
  if (url.origin !== location.origin) return;
  // Trang và tệp của ứng dụng: lấy bản mới khi có mạng, dùng bản đã lưu khi mất mạng
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(SHELL).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
