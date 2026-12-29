import { createHash, timingSafeEqual } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';

const types = { '.webmanifest': 'application/manifest+json', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.map': 'application/json' };
// Select a supported encoding without treating q=0 as consent. Explicit values
// take precedence over wildcard. Ties favor Brotli; identity remains the fallback.
export function acceptedEncodings(header = '') {
  const values = new Map();
  for (const item of String(header).split(',')) {
    const [name, ...params] = item.trim().toLowerCase().split(';');
    if (!name) continue;
    const q = params.map(p => p.trim()).find(p => p.startsWith('q='));
    const quality = q === undefined ? 1 : Number(q.slice(2));
    values.set(name.trim(), Number.isFinite(quality) && quality >= 0 && quality <= 1 ? quality : 0);
  }
  const score = name => values.get(name) ?? values.get('*') ?? 0;
  return ['br', 'gzip'].filter(name => score(name) > 0).sort((a,b) => score(b) - score(a));
}
const digest = (s) => createHash('sha256').update(s).digest();
export function hosting({ directory, password }) {
  if (!directory || !password || password.length < 12) throw new Error('Hosted demo requires STATIC_DIR and DEMO_PASSWORD (at least 12 characters).');
  const root = resolve(directory);
  const expected = digest('demo:' + password);
  function authorized(req, res) {
    const h = req.headers.authorization || '';
    const supplied = h.startsWith('Basic ') ? Buffer.from(h.slice(6), 'base64').toString('utf8') : '';
    if (timingSafeEqual(digest(supplied), expected)) return true;
    res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="InsureFlow demo", charset="UTF-8"', 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Enter the demo access credentials.');
    return false;
  }
  async function serve(req, res, path) {
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); res.end(); return; }
    try {
      const decoded = decodeURIComponent(path);
      if (decoded.includes('\\') || decoded.includes('\0')) { res.writeHead(400); res.end(); return; }
      let file = resolve(root, '.' + decoded);
      if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403); res.end(); return; }
      let found = await stat(file).then(s => s.isFile()).catch(() => false);
      if (!found) {
        if (extname(decoded) || decoded.startsWith('/assets/')) { res.writeHead(404); res.end(); return; }
        file = resolve(root, 'index.html');
      }
      // Build-time compressed representations are negotiated only for immutable JS/CSS.
      // A missing sidecar safely falls back to the original file.
      const compressible = found && /^\/assets\/[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{8,}\.(?:js|css)$/.test(decoded);
      let encoding, data;
      if (compressible) {
        for (const candidate of acceptedEncodings(req.headers['accept-encoding'])) {
          const sidecar = file + (candidate === 'br' ? '.br' : '.gz');
          try { data = await readFile(sidecar); encoding = candidate; break; } catch { /* original remains available */ }
        }
      }
      if (!data) data = await readFile(file);
      // V12.9: cache only content-hashed Vite bundles and versioned public art.
      // HTML, account/API data, mutable images and other files keep no-store.
      const immutable = found && (/^\/assets\/[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{8,}\.(?:js|css|png|jpe?g|webp|svg|woff2?)$/.test(decoded) || /^\/v129b?-art\/(?:premium-baku-skyline|premium-living-room|banners-dashboard-motor|premium-lounge|travel)-(?:640|960|1280|1600|1920)\.webp$/.test(decoded));
      res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': immutable ? 'private, max-age=31536000, immutable' : 'private, no-store', 'X-Content-Type-Options': 'nosniff', ...(compressible ? { Vary: 'Accept-Encoding' } : {}), ...(encoding ? { 'Content-Encoding': encoding } : {}) });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch { res.writeHead(404); res.end(); }
  }
  return { authorized, serve };
}
