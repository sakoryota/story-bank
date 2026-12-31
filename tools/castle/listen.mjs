// Hear the castle town without speakers: render pieces, effects and the outdoors to WAV files through the page's own code.
// usage: node tools/castle/listen.mjs <out dir> '<json job>' ...    jobs run in one headless Chrome
//   {"piece":"hiru","grow":3,"seed":1,"only":"flute"}   {"fx":"tsuchi"}   {"air":{...ear},"secs":20}   {"band":"shishi","d":4,"secs":16}: what a show or a stall sounds like d metres off   add "name" to choose the file name
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch } from './shot.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [out, ...jobs] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const PAGE = `async o => {
  const SR = 44100, A = castleAudio; await Promise.all(['oto', 'gakki', 'keshiki'].map(castleBank)); A.ready = A.airReady = true;
  const a = o.piece ? castleArrange(o.piece, o) : null; if (a && o.only) a.events = a.events.filter(e => o.only.split(',').includes(e.k)); const secs = o.secs || (a ? a.secs : 9), ctx = new OfflineAudioContext(2, Math.ceil(secs * SR), SR), D = castleDesk(ctx); D.master.gain.value = o.vol ?? Math.pow(.7, 1.5) * 1.5;
  if (a) { const P = { ...castleStage(D), ...a, i: 0, t0: 0 }; castlePump(D, P, 1e9); }
  if (o.fx) CASTLE_EFFECTS[o.fx](D, .05, o, (pan, wet) => castleSeat(D, D.fx, D.send, pan, wet));
  if (o.hit) castleHit(D, D.fx, o.hit, .05, o.v || .5);
  if (o.band) { const M = CASTLE_BAND[o.band], f = ctx.createBiquadFilter(), P = castleStage(D, f), g = M.v / (1 + ((o.d ?? 4) / M.r) ** 2); f.type = 'lowpass'; f.Q.value = .2; f.frequency.value = Math.max(1800, 9000 - 90 * (o.d ?? 4)); f.connect(D.air); P.out.gain.value = P.send.gain.value = g; for (let n = 0; n < secs * 2 - 1; n++) M.play(D, P, n, n / 2 + .05, { seed: o.seed ?? 0, kind: o.band, u: 0 }); }
  if (o.air) { const M = castleAirMix({ yaw: 14, dist: 200, eye: 60, ex: 0, ez: 0, sea: false, hour: 12, night: 0, snow: 0, stage: 0, grow: 600, festival: false, harbor: 2, coast: [], river: [], sites: [], ...o.air }); for (const [n, [v, pan]] of Object.entries(M)) { if (v < .012 || o.layer && n !== o.layer) continue; const q = A.got[n], s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = q.b; s.loop = true; s.loopStart = q.at; s.loopEnd = q.at + q.d; g.gain.value = v; p.pan.value = pan; s.connect(g); g.connect(p); p.connect(D.air); s.start(0, q.at + q.d * .5); } o.mix = M; }
  const r = await ctx.startRendering(), L = r.getChannelData(0), R = r.getChannelData(1), x = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { x[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; x[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
  window.pcm = new Uint8Array(x.buffer); return { bytes: window.pcm.length, secs, mix: o.mix, events: a && a.events.map(e => [+e.t.toFixed(4), e.k, e.m || e.n || e.ms, +(e.d || 0).toFixed(3), +e.v.toFixed(3)]) };
}`;
const server = await serve(ROOT), b = await launch({ w: 400, h: 300, dpr: 1 });
try {
  await b.send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/tools/castle/blank.html` }); await new Promise(r => setTimeout(r, 300));
  await b.js(`var state = { castleTown: { soundOn: true, volume: .7, plots: {} } }; var castleIsFestival = () => false;`); await b.js(fs.readFileSync(path.join(ROOT, 'js/21-castle-sound.js'), 'utf8').replace(/^const /gm, 'var '));
  await b.js(`castleAudio.base = '/assets/castle/sound/'`);
  for (const j of jobs) {
    const o = JSON.parse(j), name = o.name || [o.piece || o.fx || o.hit || o.band || 'air', o.only].filter(Boolean).join('_'), r = await b.js(`(${PAGE})(${j})`), parts = [];
    for (let i = 0; i < r.bytes; i += 3e6) parts.push(Buffer.from(await b.js(`(() => { let s = ''; const a = window.pcm.subarray(${i}, ${i + 3e6}); for (let k = 0; k < a.length; k += 32768) s += String.fromCharCode.apply(null, a.subarray(k, k + 32768)); return btoa(s); })()`), 'base64'));
    const d = Buffer.concat(parts), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
    fs.writeFileSync(path.join(out, name + '.wav'), Buffer.concat([h, d])); fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ job: o, ...r })); console.log(name, r.secs.toFixed(1) + 's', r.mix ? JSON.stringify(Object.fromEntries(Object.entries(r.mix).filter(([, v]) => v[0] > .012).map(([k, v]) => [k, v.map(q => +q.toFixed(2))]))) : '');
  }
} catch (e) { console.error(e.message); process.exitCode = 1; } finally { if (b.logs.length) console.log(b.logs.slice(0, 8).join('\n')); b.close(); server.close(); }
