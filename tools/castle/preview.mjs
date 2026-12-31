// Try the castle town on this computer with made-up stories. No passphrase, and nothing is kept: a reload starts over.
// usage: node tools/castle/preview.mjs [port]
//   http://localhost:8930/           a town after 60 practices
//   http://localhost:8930/?town=0    from the very beginning (any number of practices up to 200)
//   http://localhost:8930/?hour=night   morning, day, golden, dusk or night in place of the clock
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './shot.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), port = Number(process.argv[2]) || 8930;
const HEAD = `<head><script>
delete Navigator.prototype.serviceWorker; // always the files on disk, never an old copy
{ const m = new Map(); Object.defineProperty(window, 'localStorage', { value: { getItem: k => m.get(String(k)) ?? null, setItem: (k, v) => void m.set(String(k), String(v)), removeItem: k => void m.delete(String(k)), clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } } }); } // forgotten when the page closes
</script>`;
const BOOT = `<script src="/tools/castle/demo.js"></script><script>addEventListener('load', () => { const q = new URLSearchParams(location.search), n = Math.min(200, Math.max(0, parseInt(q.get('town') ?? '60', 10) || 0)); castleDemo({ practise: n, intro: n === 0, hour: q.get('hour') || 'auto' }); switchView('castle'); });</script></body>`;
process.on('uncaughtException', e => { console.error(e.code === 'EADDRINUSE' ? `port ${port} is taken, try: node tools/castle/preview.mjs ${port + 1}` : e); process.exit(1); });
await serve(ROOT, port, html => html.replace('<head>', HEAD).replace(/<\/body>(?![\s\S]*<\/body>)/, () => BOOT));
console.log(`castle town: http://localhost:${port}/`);
