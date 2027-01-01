// Drive the castle town (or any local page) in real-GPU headless Chrome and capture screenshots.
// usage: node tools/castle/shot.mjs <steps.json | -> [--port 8790] [--w 1440 --h 900 --dpr 1] [--out dir]
// steps: [{goto:"/tools/castle/viewer.html"},{js:"..."},{wait:500},{shot:"name"},{until:"expr",ms:20000}]
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const W = +arg('w', 1440), H = +arg('h', 900), DPR = +arg('dpr', 1), OUT = arg('out', process.env.SHOT_OUT || os.tmpdir());
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.gz': 'application/octet-stream', '.bin': 'application/octet-stream' };

export function serve(root, port = 0, transform) {
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || '/').split('?')[0]);
    const fp = path.join(root, u.endsWith('/') ? u + 'index.html' : u);
    if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end('404'); }
    const type = MIME[path.extname(fp)] || 'application/octet-stream';
    const size = fs.statSync(fp).size;
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (transform && fp === path.join(root, 'index.html')) {
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      return res.end(transform(fs.readFileSync(fp, 'utf8')));
    }
    if (range) {
      const a = +range[1] || 0, b = range[2] ? +range[2] : size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${a}-${b}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1, 'Cache-Control': 'no-store' });
      return fs.createReadStream(fp, { start: a, end: b }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(r => server.listen(port, '127.0.0.1', () => r(server)));
}

export async function launch({ w = W, h = H, dpr = DPR, flags = [] } = {}) {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'castle-shot-'));
  const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
    '--headless=new', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', '--mute-audio',
    '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${prof}`, `--window-size=${w},${h}`, ...flags, 'about:blank'
  ], { stdio: 'ignore' });
  process.on('exit', () => chrome.kill()); for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGALRM']) process.once(s, () => process.exit(1));   // never leave one running behind us
  let wsUrl = '';
  for (let i = 0; i < 120 && !wsUrl; i++) {
    try { const cdpPort = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0], p = (await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json()).find(t => t.type === 'page'); wsUrl = p?.webSocketDebuggerUrl || ''; } catch { /* starting */ }
    if (!wsUrl) await new Promise(r => setTimeout(r, 150));
  }
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0; const pending = new Map(); const logs = [], page = { hear: null };      // hear(method, params): every event of the browser, for whoever wants them
  ws.onmessage = ev => {
    const d = JSON.parse(ev.data);
    if (d.method && page.hear) page.hear(d.method, d.params);
    if (d.id && pending.has(d.id)) { const p = pending.get(d.id); pending.delete(d.id); d.error ? p.rej(new Error(d.error.message)) : p.res(d.result); }
    if (d.method === 'Runtime.consoleAPICalled') logs.push(`[${d.params.type}] ` + d.params.args.map(a => a.value ?? a.description ?? '').join(' '));
    if (d.method === 'Runtime.exceptionThrown') logs.push('[EXCEPTION] ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') logs.push('[LOG] ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: false });
  const js = async expression => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result?.value;
  };
  const close = () => { try { ws.close(); } catch { /* closed */ } chrome.kill('SIGKILL'); setTimeout(() => fs.rmSync(prof, { recursive: true, force: true }), 300); };
  return Object.assign(page, { send, js, logs, close });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = process.argv[2] === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(process.argv[2], 'utf8');
  const steps = JSON.parse(src);
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve(ROOT); const base = `http://127.0.0.1:${server.address().port}`;
  const b = await launch();
  let code = 0;
  try {
    for (const s of steps) {
      if (s.goto) await b.send('Page.navigate', { url: base + s.goto });
      if (s.wait) await new Promise(r => setTimeout(r, s.wait));
      if (s.until) { const t0 = Date.now(); let ok = false; while (Date.now() - t0 < (s.ms || 20000)) { try { if (await b.js(`!!(${s.until})`)) { ok = true; break; } } catch { /* loading */ } await new Promise(r => setTimeout(r, 120)); } if (!ok) throw new Error('timeout: ' + s.until); }
      if (s.file) await b.js(fs.readFileSync(path.resolve(ROOT, s.file), 'utf8'));
      const mouse = (type, x, y, o = {}) => b.send('Input.dispatchMouseEvent', { type, x, y, ...o });
      if (s.move) await mouse('mouseMoved', ...s.move);
      if (s.click) { const [x, y] = s.click; await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y, { button: s.button || 'left', clickCount: s.count || 1 }); await mouse('mouseReleased', x, y, { button: s.button || 'left', clickCount: s.count || 1 }); }
      if (s.tap) { const r = await b.js(`(()=>{const e=document.querySelector(${JSON.stringify(s.tap)});if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`); if (!r) throw new Error('no element ' + s.tap); await mouse('mouseMoved', ...r); await mouse('mousePressed', ...r, { button: 'left', clickCount: 1 }); await mouse('mouseReleased', ...r, { button: 'left', clickCount: 1 }); }
      if (s.wheel) await mouse('mouseWheel', s.wheel[0], s.wheel[1], { deltaX: s.wheel[3] || 0, deltaY: s.wheel[2] });
      if (s.drag) { const [x0, y0, x1, y1] = s.drag, B = s.button || 'left', bt = B === 'right' ? 2 : 1; await mouse('mouseMoved', x0, y0); await mouse('mousePressed', x0, y0, { button: B, buttons: bt, clickCount: 1 }); for (let i = 1; i <= 14; i++) { await mouse('mouseMoved', x0 + (x1 - x0) * i / 14, y0 + (y1 - y0) * i / 14, { button: B, buttons: bt }); await new Promise(r => setTimeout(r, 16)); } await mouse('mouseReleased', x1, y1, { button: B, clickCount: 1 }); }
      if (s.key) for (const type of ['keyDown', 'keyUp']) await b.send('Input.dispatchKeyEvent', { type, key: s.key, code: s.code || (s.key.length === 1 ? 'Key' + s.key.toUpperCase() : s.key), text: type === 'keyDown' && s.key.length === 1 ? s.key : undefined, windowsVirtualKeyCode: s.key === 'Escape' ? 27 : s.key.toUpperCase().charCodeAt(0) });
      if (s.js) { const v = await b.js(s.js); if (v !== undefined && !s.quiet) console.log('=>', typeof v === 'string' ? v : JSON.stringify(v)); }
      if (s.shot) { const { data } = await b.send('Page.captureScreenshot', { format: s.fmt || 'jpeg', quality: s.q || 88 }); const f = path.join(OUT, s.shot + (s.fmt === 'png' ? '.png' : '.jpg')); fs.writeFileSync(f, Buffer.from(data, 'base64')); console.log('shot', f); }
    }
  } catch (e) { console.log('FAILED', e.message); code = 1; }
  const seen = new Set(); for (const l of b.logs) { const k = l.slice(0, 600); if (!seen.has(k)) { seen.add(k); console.log(k); } }
  b.close(); server.close(); setTimeout(() => process.exit(code), 400);
}
