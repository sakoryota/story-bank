// The film of the town and the pictures of castle/index.html, taken from the running game.
//   node tools/castle/film/make.mjs wide out.mp4    1920 × 1080
//   node tools/castle/film/make.mjs tall out.mp4    1080 × 1350, for the feed on a phone
//   node tools/castle/film/make.mjs page            castle/film.mp4 and every picture beside it
//   node tools/castle/film/make.mjs film            only castle/film.mp4
//   node tools/castle/film/make.mjs stills town-0 street …   only these pictures
// Needs macOS, Chrome and cwebp. A film takes about eight minutes, because the page's clock waits for every picture. What was taken stays in the temporary folder: with KEEP=1 the film is only cut again.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { FROM, SCENES } from './scenes.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..'), TMP = path.join(os.tmpdir(), 'castle-film'), PAGE = path.join(ROOT, 'castle'), FPS = 30; fs.mkdirSync(TMP, { recursive: true });
const run = (args, env = {}) => new Promise((done, no) => spawn(process.execPath, args, { stdio: 'inherit', env: { ...process.env, ...env } }).on('exit', c => c ? no(new Error(args.join(' '))) : done()));

/** two cameras at a time: more of them do not open */
async function take(name, w, h, dpr) {
  const dir = path.join(TMP, name), half = ['hook', 'grow', 'street', 'yo1', 'yo2', 'yo3'], env = { W: w, H: h, DPR: dpr, FPS };
  if (!process.env.KEEP) await Promise.all([half, Object.keys(SCENES).filter(s => !half.includes(s))].map(L => run([path.join(HERE, 'shoot.mjs'), L.join(','), dir], env))); return dir;
}
/** the piece the scenes are cut to, from the bar where the film begins, with a fade at the end */
function sound(secs) {
  const all = path.join(TMP, 'emaki.wav'), cut = path.join(TMP, 'sound.wav'); execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@44100', path.join(ROOT, 'assets/castle/sound/kyoku/emaki.m4a'), all]);
  const b = fs.readFileSync(all); let at = 12; while (b.toString('latin1', at, at + 4) !== 'data') at += 8 + b.readUInt32LE(at + 4); const from = at + 8 + Math.round(FROM * 44100) * 4, n = Math.round(secs * 44100), x = Buffer.from(b.subarray(from, from + n * 4)); let top = 1;
  const g = i => Math.min(1, i / 44100 / .12) * Math.min(1, Math.max(0, (secs - i / 44100) / 1.9)) ** 1.4; for (let i = 0; i < n; i++) for (const c of [0, 2]) top = Math.max(top, Math.abs(x.readInt16LE(i * 4 + c)) * g(i)); const k = Math.min(1.55, .89 * 32767 / top); for (let i = 0; i < n; i++) for (const c of [0, 2]) x.writeInt16LE(Math.round(x.readInt16LE(i * 4 + c) * g(i) * k), i * 4 + c);
  const head = Buffer.alloc(44); head.write('RIFF'); head.writeUInt32LE(36 + x.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22); head.writeUInt32LE(44100, 24); head.writeUInt32LE(176400, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(x.length, 40); fs.writeFileSync(cut, Buffer.concat([head, x])); return cut;
}
function join(dir, out, w, h, mbit) {
  const tool = path.join(TMP, 'encode'), src = path.join(HERE, 'encode.swift'), list = path.join(TMP, 'pictures.txt'); if (!fs.existsSync(tool) || fs.statSync(tool).mtimeMs < fs.statSync(src).mtimeMs) execFileSync('swiftc', ['-O', '-o', tool, src]);
  const L = Object.keys(SCENES).flatMap(s => fs.readdirSync(path.join(dir, s)).filter(f => f.endsWith('.jpg')).sort().map(f => path.join(dir, s, f))); fs.writeFileSync(list, L.join('\n'));
  execFileSync(tool, [path.resolve(out), FPS, w, h, mbit, sound(L.length / FPS), list].map(String), { stdio: 'inherit' }); for (const f of fs.readdirSync(path.dirname(path.resolve(out)))) if (f.startsWith(path.basename(out) + '.sb-')) fs.unlinkSync(path.join(path.dirname(path.resolve(out)), f));   // the encoder forgets its draft
}

// ==================== THE PICTURES OF THE PAGE ====================
const FIREWORKS = `w.setHour(20.4, true); w.fire.show(46); { const q = w.fire.q, t0 = q[0].t; q.forEach((s, i) => { s.t = t0 + i * .33 + (i % 3) * .07; }); w.fire.until = q[q.length - 1].t + 6; } w.cut({ x: 30, z: 640, yaw: 183, pitch: 3.2, dist: 400, lift: 52 })`, later = ms => `await new Promise(r => setTimeout(r, ${ms}))`;
/** town: answers given. size: css pixels and how many of the screen's are in one. wait: until the picture is taken */
const STILLS = {
  ...Object.fromEntries([0, 10, 30, 60, 150].map(n => ['town-' + n, { town: n, size: [1280, 720, 1.25], js: `w.setHour(16.6, true); w.cut({ x: 0, z: 385, yaw: 10, pitch: 12.2, dist: 1090, lift: 26 })` }])),
  hero: { town: 150, size: [1820, 800, 1.4], js: `w.setHour(18.55, true); w.cut({ x: 4, z: 60, yaw: 9, pitch: 7.6, dist: 440, lift: 14 })` },
  og: { town: 150, size: [1200, 627, 1], js: `w.setHour(17.9, true); w.cut({ x: -4, z: 44, yaw: 10, pitch: 6.8, dist: 372, lift: 34 })` },
  street: { town: 60, size: [960, 720, 1.25], wait: 200, js: `w.setHour(15.6, true); castleWalk('ote'); ${later(3600)}; w.keys.add('w'); ${later(1300)}; w.keys.delete('w'); ${later(900)}` },
  talk: { town: 60, size: [1080, 810, 1.12], ui: true, wait: 1500, js: `castleWalk('ote'); ${later(3500)}; const it = [...w.town.items.values()].filter(i => w.tradeOf(i) === 'gofuku').sort((a, b) => Math.hypot(a.x - 20, a.z - 560) - Math.hypot(b.x - 20, b.z - 560))[0]; await castleEnter(it, 0); ${later(1500)}; castleTalkTo(w.room.folk.find(f => f.role === 'host')); ${later(2600)}` },
  night: { town: 150, size: [960, 720, 1.25], wait: 6500, js: FIREWORKS }, film: { town: 150, size: [1280, 720, 1], wait: 6900, js: FIREWORKS }
};
async function stills(names) {
  const { launch, serve } = await import('../shot.mjs'), wait = ms => new Promise(r => setTimeout(r, ms)), port = 9850 + process.pid % 90; await serve(ROOT, port);
  for (const n of names) {
    const s = STILLS[n], b = await launch({ w: s.size[0], h: s.size[1], dpr: s.size[2] }); await b.send('Page.navigate', { url: `http://localhost:${port}/?demo=1&lang=en&town=${s.town}&hour=day` });
    for (let i = 0; ; i++) { try { if (await b.js('!!(typeof castleView !== "undefined" && castleView.world && castleView.world.running && state.castleTown.seen)')) break; } catch { /* loading */ } if (i > 400) throw new Error('the town never opened'); await wait(150); }
    await wait(1200); await b.js(`(() => { const e = document.createElement('style'); e.textContent = ${s.ui ? "'.ct-mihon { display: none !important }'" : "'#view-castle > *:not(#castle-canvas), #view-castle > *:not(#castle-canvas) * { visibility: hidden !important }'"}; document.head.append(e); const ct = state.castleTown; ct.news = []; ct.asked = null; castleLead(); castleApply(); })()`);
    await b.js(`(async () => { const w = castleView.world; ${s.js}; w.poke(5); return 0; })()`); await wait(s.wait || 4200); const { data } = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 95 }), raw = path.join(TMP, n + '.jpg'); fs.writeFileSync(raw, Buffer.from(data, 'base64')); await b.close();
    if (n === 'og') execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '86', raw, '--out', path.join(PAGE, 'og.jpg')], { stdio: 'ignore' }); else execFileSync('cwebp', ['-quiet', '-q', /^town/.test(n) ? '76' : n === 'hero' ? '80' : '78', '-m', '6', '-sharp_yuv', raw, '-o', path.join(PAGE, n + '.webp')]); console.log(n);
  }
}

const [what, ...rest] = process.argv.slice(2);
if (what === 'wide') join(await take('wide', 1920, 1080, 1.5), rest[0] || 'castle-town-16x9.mp4', 1920, 1080, 12);
else if (what === 'tall') join(await take('tall', 1080, 1350, 1.5), rest[0] || 'castle-town-4x5.mp4', 1080, 1350, 11);
else if (what === 'film' || what === 'page') { join(await take('wide', 1920, 1080, 1.5), path.join(PAGE, 'film.mp4'), 1280, 720, 2.4); if (what === 'page') await stills(Object.keys(STILLS)); }
else if (what === 'stills') await stills(rest.length ? rest : Object.keys(STILLS));
else console.log('wide | tall | page | film | stills'); process.exit(0);
