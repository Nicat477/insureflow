/* InsureFlow PWA: network-only. Never persist authenticated content or API responses. */
const offlinePage = `<!doctype html><html lang="az"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>InsureFlow — Offline</title><style>body{font:16px system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f7fa;color:#202d49}main{max-width:30rem;padding:32px;margin:20px;background:white;border:1px solid #dbe3ef;border-radius:20px}a{display:inline-block;background:#4a62a2;color:white;padding:12px 20px;border-radius:10px;text-decoration:none}@media(prefers-color-scheme:dark){body{background:#0b1018;color:#e9eff8}main{background:#111923;border-color:#2b3747}}</style></head><body><main><h1>InsureFlow</h1><h2>İnternet bağlantısı yoxdur</h2><p>Məlumatların təhlükəsizliyi üçün tətbiq internet bağlantısı tələb edir.</p><p>No internet connection. Reconnect to access your workspace.</p><p>Нет подключения к интернету. Подключитесь к сети.</p><a href="/">Yenidən aç / Try again / Повторить</a></main></body></html>`;
self.addEventListener('install', event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || request.mode !== 'navigate' || url.origin !== self.location.origin || url.pathname === '/api' || url.pathname.startsWith('/api/')) return;
  event.respondWith(fetch(request).catch(() => new Response(offlinePage, {
    status: 503,
    headers: {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"}
  })));
});
