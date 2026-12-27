// Runs the whole site with the chatbot: node local-server.mjs, then open http://localhost:4173
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fromEnv } from './server/chat-core.mjs';
import { facts } from './server/facts.mjs';
import { headers } from './server/headers.mjs';
import { localEnv } from './server/settings.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(root, 'dist'), env = localEnv(root);
const handle = fromEnv(env, facts), port = +env.PORT || 4173, host = env.HOST || '127.0.0.1';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8' };

const server = http.createServer(async (req, res) => {
  const { 'Strict-Transport-Security': _, ...safe } = headers; for (const [k, v] of Object.entries(safe)) res.setHeader(k, v);
  const end = (code, text) => { res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8' }); res.end(text); };
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return end(400, 'Bad address'); }
  if (p === '/api/chat') {
    const h = new Headers(); for (const [k, v] of Object.entries(req.headers)) h.set(k, Array.isArray(v) ? v.join(', ') : v);
    const r = await handle(new Request(`http://${req.headers.host || 'localhost'}/api/chat`, { method: req.method, headers: h, body: req.method === 'POST' ? req : undefined, duplex: 'half' }), req.socket.remoteAddress);
    r.headers.forEach((v, k) => res.setHeader(k, v)); res.statusCode = r.status; return res.end(Buffer.from(await r.arrayBuffer()));
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return end(405, 'Not allowed');
  if (p.endsWith('/')) p += 'index.html'; const file = path.join(dist, p), type = TYPES[path.extname(file).toLowerCase()];
  if (p.includes('\0') || !file.startsWith(dist + path.sep) || !type || p.split('/').some(s => s.startsWith('.'))) return end(404, 'Page not found');
  fs.stat(file, (e, s) => { if (e || !s.isFile()) return end(404, 'Page not found'); res.writeHead(200, { 'content-type': type, 'content-length': s.size, 'cache-control': 'no-cache' }); req.method === 'HEAD' ? res.end() : fs.createReadStream(file).pipe(res); });
});
server.requestTimeout = 20000; server.headersTimeout = 10000;
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is already in use. Close the other window, or add PORT=4174 to settings.env.` : e.message); process.exit(1); });
server.listen(port, host, () => { console.log(`\nYour site is running: http://localhost:${port}`); console.log(env.GEMINI_API_KEY ? 'Chatbot: key found.' : 'Chatbot: no key yet. Open settings.env and paste it after GEMINI_API_KEY='); console.log('Press Control + C to stop.\n'); });
