// Module 21: Sound of the castle town.
// The music was written for this town and is played by an orchestra with koto, shakuhachi and drums (tools/castle/music.py). Everything else is put
// together here out of real instruments and real places, one recorded sound at a time (tools/castle/sound.py), and mixed from where the camera stands.
// Loading this file opens no audio device and touches no DOM: that waits for startCastleMusic() or castleSound().

// ==================== THE MUSIC ====================
/** every piece is a file in assets/castle/sound/kyoku/. old: a tune that was there before us. from: where it begins under the picture scroll, in seconds */
const CASTLE_SCORES = {
  emaki: { ja: '城下絵巻', from: 85.5 }, asa: { ja: '朝の庭' }, hiru: { ja: '町づくり' }, ichi: { ja: '市のにぎわい' }, sato: { ja: '里の風' }, yu: { ja: '夕映え' }, yoru: { ja: '月の庭' }, minato: { ja: '船出' }, shiro: { ja: '天守' }, nanban: { ja: '南蛮の風' },
  tojin: { ja: '茉莉花', old: 1 }, korai: { ja: 'アリラン', old: 1 }, haru: { ja: 'さくらさくら', old: 1 }, natsu: { ja: 'お江戸日本橋', old: 1 }, aki: { ja: 'うさぎ', old: 1 }, fuyu: { ja: '雪あかり' }, komori: { ja: '江戸子守唄', old: 1 },
  tsuchi: { ja: '槌の音' }, kawakaze: { ja: '川風' }, tabiji: { ja: '旅路' }, yomichi: { ja: '夜道' }, takibi: { ja: '火のそば' }, chaya: { ja: '峠の茶屋' }, miya: { ja: '言霊の宮' }
};
/** what each place and hour has on its stand. '*' is the tune of the season, '~' whatever the hour would play. The day grows with the town: a list for each castleGrowLevel, from fields to a full market */
const CASTLE_PROGRAM = {
  asa: ['asa', '*', 'kawakaze'], hiru: [['sato', '*', 'kawakaze', 'hiru'], ['hiru', 'kawakaze', '*', 'tsuchi', 'sato'], ['hiru', 'tsuchi', '*', 'ichi', 'kawakaze', 'emaki'], ['ichi', 'kawakaze', '*', 'tsuchi', 'hiru', 'emaki']], yu: ['yu', '*'], yoru: ['yoru', 'komori', '*'],
  sato: ['sato', '~'], minato: ['minato', '~'], shiro: ['shiro', '~', 'emaki'], nanban: ['nanban', '~'], tojin: ['tojin', '~'], korai: ['korai', '~'], emaki: ['emaki'], matsuri: ['ichi', 'natsu', 'hiru']
};
/** The stands away from the town: the road by day and by night, the fire and the tea house on the way, the shrine in the mountains, daybreak. The first piece of each belongs to the place and is what one hears on coming there; it does not wait for the town to finish */
const CASTLE_AFIELD = { tabi: ['tabiji', 'minato'], yomichi: ['yomichi', 'yoru'], takibi: ['takibi', 'komori'], chaya: ['chaya', 'sato'], miya: ['miya', 'yoru'], yoake: ['asa'] };
/** and the houses in the town where one sits down and is at peace: after a moment inside they have a piece of their own, and the street goes on with its own afterwards */
const CASTLE_RESTS = { cha: 'chaya', kashi: 'chaya', yado: 'takibi', minka: 'takibi', tera: 'miya', jinja: 'miya' };

const castleDice = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// ==================== THE DESK ====================
const castleAudio = { ctx: null, desk: null, banks: {}, got: {}, index: null, on: false, timer: 0, piece: null, theme: '', want: '', since: 0, rest: 0, hayashi: -1e9, turn: null, kept: null, blessed: false, calling: 0, loops: {}, calls: {}, duck: false, vol: 0 };

/** the room it is all heard in: wood, paper and a garden outside. Two seconds, the high notes die first */
function castleRoom(ctx) {
  const sr = ctx.sampleRate, n = Math.floor(sr * 2.3), b = ctx.createBuffer(2, n, sr), R = castleDice(7); for (let c = 0; c < 2; c++) {
    const x = b.getChannelData(c), pre = Math.floor(sr * .016); let lp = 0, hp = 0; for (let i = pre; i < n; i++) { const t = (i - pre) / sr, a = .10 + .62 * Math.exp(-t * 2.6); lp += a * ((R() * 2 - 1) - lp); hp += .02 * (lp - hp); x[i] = (lp - hp) * Math.exp(-t * 3.3) * Math.min(1, t / .012) * Math.min(1, (n - i) / (sr * .3)); }
    [[.011, .5], [.019, -.38], [.029, .32], [.041, -.24], [.057, .18]].forEach(([t, a], i) => { x[Math.floor(sr * (t + c * .0023 * (i + 1)))] += a * .5; });
  } return b;
}
/** how loud the pieces are beside the town: they are written at -20 LUFS and leave the desk at about -22 */
const CASTLE_BATON = .6;
/** faders for one audio context, live or offline. The music and the town (what is heard in it, and what is done) each have their own under the main one. The pieces bring their hall with them; what the town says, the room answers */
function castleDesk(ctx) {
  const G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, lim = ctx.createDynamicsCompressor(); lim.threshold.value = -11; lim.knee.value = 10; lim.ratio.value = 6; lim.attack.value = .004; lim.release.value = .2; lim.connect(ctx.destination);
  const master = G(1, lim), room = ctx.createConvolver(); room.buffer = castleRoom(ctx); room.connect(G(.9, master)); const tune = G(1, master), town = G(1, master), townWet = G(1, room), D = { ctx, master, faders: { musicVol: [tune], townVol: [town, townWet] }, send: G(1, townWet), street: G(1, tune), air: G(1, town), fx: G(1, town) }; D.music = G(1, D.street); D.stand = G(CASTLE_BATON, D.music); D.box = {}; return D;
}
/** a seat for one player: where they sit, how far into the room */
function castleSeat(D, to, send, pan, wet, vol = 1) { const c = D.ctx, g = c.createGain(), p = c.createStereoPanner(), w = c.createGain(); g.gain.value = vol; p.pan.value = pan; w.gain.value = wet; g.connect(p); p.connect(to); p.connect(w); w.connect(send); g.seat = p; return g; }
/** a stage for whoever plays by hand, with a seat for every kind of player: fading one out never touches the next */
function castleStage(D, to) {
  const out = D.ctx.createGain(), send = D.ctx.createGain(); out.connect(to); send.connect(D.send); const s = (pan, wet, vol) => castleSeat(D, out, send, pan, wet, vol);
  return { out, send, ring: new Map(), koto: [s(-.26, .26, .80), s(-.08, .30, .86), s(.14, .34, .86)], flute: s(.12, .46, .62), drum: s(-.05, .34, 1), small: s(.26, .36, 1), bell: s(.18, .62, 1) };
}
/** a bank of sounds: one file, an index, and a click near its start that shows where time zero is after decoding */
function castleBank(name) {
  const A = castleAudio; return A.banks[name] ||= (async () => {
    A.index ||= fetch(castleFile('sound/sound.json')).then(r => { if (!r.ok) throw new Error('sound.json ' + r.status); return r.json(); }); const [ix, raw] = await Promise.all([A.index, fetch(castleFile('sound/' + name + '.m4a')).then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.arrayBuffer(); })]);
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, b = await new Off(1, 1, 32000).decodeAudioData(raw), x = b.getChannelData(0); let z = 0; for (let i = 0, n = Math.floor(.4 * b.sampleRate); i < n; i++) if (Math.abs(x[i]) > Math.abs(x[z])) z = i;
    for (const [n, q] of Object.entries(ix[name])) A.got[n] = { n, b, at: z / b.sampleRate + q.s, d: q.d, m: q.m, a: q.a, z: q.b }; A.sets = null; return true;
  })().catch(e => { A.index = null; delete A.banks[name]; console.warn('castle sound:', e); return false; });
}
/** the recorded note closest to the one wanted */
function castleNearest(kind, m) { const A = castleAudio; A.sets ||= Object.values(A.got).filter(q => q.m).reduce((s, q) => { (s[q.n.slice(0, 2)] ||= []).push(q); return s; }, {}); let b = null; for (const k of kind) for (const q of A.sets[k] || []) if (!b || Math.abs(q.m - m) < Math.abs(b.m - m)) b = q; return b; }
const castleHush1 = (g, t, tau) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, tau); };

/** pluck a string. The same string stops itself, its semitone neighbors are damped, and a low string gives way to the next */
function castlePluck(D, P, t, { m, v, low, d = 2.5, vib }) {
  const q = castleNearest(low ? m < 48 ? ['kb'] : m > 56 ? ['ko'] : ['km'] : v > .66 ? ['kf'] : ['km'], m); if (!q) return; const c = D.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), r = 2 ** ((m - q.m) / 12); s.buffer = q.b; s.playbackRate.setValueAtTime(r, t);
  for (const [k, o] of P.ring) if (k === m) castleHush1(o.g, t, .012); else if (Math.abs(k - m) === 1) castleHush1(o.g, t + .03, .07); else if (low && o.low && k < 55 && m < 55) castleHush1(o.g, t + .02, .16); else if (t - o.t > 5) P.ring.delete(k);
  f.type = 'lowpass'; f.frequency.value = low ? 1500 + 4200 * v : 2600 + 7000 * v; f.Q.value = .3; g.gain.setValueAtTime(Math.pow(v, 1.35), t); g.gain.setTargetAtTime(0, t + d, .35); if (vib) { const n = 40, L = 1.25, a = new Float32Array(n); for (let i = 0; i < n; i++) { const u = i / (n - 1) * L; a[i] = r * 2 ** (13 * Math.min(1, u / .5) * Math.min(1, (L - u) / .3) * (1 - Math.cos(2 * Math.PI * 4.6 * u)) / 1200); } s.playbackRate.setValueCurveAtTime(a, t + .26, L); }
  s.connect(f); f.connect(g); g.connect(P.koto[m < 57 ? 0 : m < 69 ? 1 : 2]); s.start(t, q.at, q.d); s.stop(t + Math.min(q.d / r, d + 2.4)); P.ring.set(m, { g, t, low });
}
/** a bamboo flute for the street: a phrase starts with a little breath from below and its last note sinks. prev: the note it slides over from */
function castleBlow(D, P, t, { m, d, v, first, last, prev }) {
  const q = castleNearest(['fu'], m); if (!q) return; const c = D.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), r = 2 ** ((m - q.m) / 12), off = last ? .24 : .07, len = Math.max(.12, d * (last ? .92 : 1) + off), H = 80, n = Math.ceil(len * H) + 1, pitch = new Float32Array(n), amp = new Float32Array(n), tone = new Float32Array(n), glide = prev && Math.abs(prev - m) < 4 ? (prev - m) * 100 : 0, sway = 4.3 + (m % 5) * .12, top = Math.pow(v, 1.25);
  for (let i = 0; i < n; i++) {
    const u = i / H, x = Math.min(1, u / d), deep = Math.min(1, Math.max(0, u - .38) / 1.1) * (d > .75 ? 1 : 0), w = Math.sin(2 * Math.PI * (sway * u + .35 * u * Math.min(1, u / 3))), k = (first ? -24 * Math.exp(-u / .045) : glide * Math.exp(-((u / .026) ** 2))) + deep * w * 9 + 3 * Math.sin(u * 1.7 + m) - (last && u > d * .92 ? 34 * Math.min(1, (u - d * .92) / off) : 0);
    const rise = first ? 1 - Math.exp(-u / .018) : Math.min(1, u / .045), body = .80 + .20 * Math.sin(Math.PI * Math.pow(x, .75)), fall = Math.min(1, Math.max(0, (len - u) / off)); pitch[i] = r * 2 ** (k / 1200); amp[i] = top * rise * body * (fall * fall * (3 - 2 * fall)) * (1 + deep * w * .05); tone[i] = 2200 + 5200 * v * rise * body * (1 + deep * w * .12);
  }
  amp[n - 1] = 0; s.buffer = q.b; s.loop = true; s.loopStart = q.at + q.a; s.loopEnd = q.at + q.z; f.type = 'lowpass'; f.Q.value = .4; const T = (n - 1) / H; s.playbackRate.setValueCurveAtTime(pitch, t, T); g.gain.setValueCurveAtTime(amp, t, T); f.frequency.setValueCurveAtTime(tone, t, T); s.connect(f); f.connect(g); g.connect(P.flute); s.start(t, q.at + (first ? 0 : Math.min(.45, q.a * .4))); s.stop(t + T + .02);
}
/** one stroke, bell, or any other sound that is simply let go */
function castleHit(D, to, name, t, v, { rate = 1, cut = 0, secs = 0 } = {}) { const q = castleAudio.got[name]; if (!q) return null; const c = D.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = q.b; s.playbackRate.value = rate; g.gain.setValueAtTime(v, t); if (secs) g.gain.setTargetAtTime(0, t + secs, .12); if (cut) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; f.Q.value = .2; s.connect(f); f.connect(g); } else s.connect(g); g.connect(to); s.start(t, q.at, q.d); return g; }
/** two seconds of hiss kept on the desk; doors, oars, a horse's breath and clapping hands are shaped from it. beat: how fast it flutters */
function castleHiss(D, to, t, { d = .3, f = 800, g = f, q = .8, v = .1, a = .01, beat = 0, slow = beat } = {}) {
  const c = D.ctx; if (!D.box.hiss) { const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0), R = castleDice(11); for (let i = 0; i < n; i++) x[i] = R() * 2 - 1; D.box.hiss = b; }
  const s = c.createBufferSource(), p = c.createBiquadFilter(), e = c.createGain(); s.buffer = D.box.hiss; s.loop = true; p.type = 'bandpass'; p.Q.value = q; p.frequency.setValueAtTime(f, t); p.frequency.exponentialRampToValueAtTime(g, t + d); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(v * .01, t + d); s.connect(p); p.connect(e); let out = e;
  if (beat) { const o = c.createOscillator(), k = c.createGain(), m = c.createGain(); o.frequency.setValueAtTime(beat, t); o.frequency.linearRampToValueAtTime(slow, t + d); k.gain.value = .5; m.gain.value = .5; o.connect(k); k.connect(m.gain); e.connect(m); out = m; o.start(t); o.stop(t + d + .05); } out.connect(to); s.start(t, Math.random() * 1.6); s.stop(t + d + .05);
}

// ==================== THE ORCHESTRA ====================
/** Two players of files, so that one piece can go while the next one comes. A piece is fetched whole and then played by an <audio> element: decoded, it would fill 50 MB */
const castleDecks = D => D.decks ||= [0, 1].map(() => { const el = new Audio(), out = D.ctx.createGain(); el.preload = 'auto'; out.gain.value = 0; D.ctx.createMediaElementSource(el).connect(out); out.connect(D.stand); return { el, out, url: '', piece: null }; });
/** Safari lets an element play by itself only after it has once been started by a hand: any press will do, and a tenth of a second of nothing */
const CASTLE_SILENCE = 'data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAG' + 'A'.repeat(2136);
function castleBless() {
  const A = castleAudio; if (!A.desk || A.blessed || typeof Audio === 'undefined') return; A.blessed = true;
  for (const d of castleDecks(A.desk)) if (!d.piece) { d.el.src = CASTLE_SILENCE; Promise.resolve(d.el.play()).catch(() => { if (!d.piece) A.blessed = false; }); }
}
const castleFetchPiece = name => fetch(castleFile('sound/kyoku/' + name + '.m4a')).then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.blob(); });
/** Put a piece on the stand. t0 is when it began to sound, 0 until then; show: it belongs to the scroll or the play that is on, and ends with it. When its file cannot be had, the town goes on without music for a while */
function castlePerform(D, name, { scene = name, from = 0, blob = castleFetchPiece(name) } = {}) {
  const A = castleAudio, d = castleDecks(D).find(q => !q.piece) || D.decks.find(q => q.piece.over) || D.decks[0]; if (d.piece) castleClearDeck(d); const P = d.piece = { name, scene, show: A.theme, deck: d, t0: 0, over: false }, mine = () => d.piece === P && !P.over;
  P.ready = (async () => {
    try {
      const b = await blob, g = d.out.gain; if (!mine()) return; d.url = URL.createObjectURL(b); d.el.src = d.url; g.cancelScheduledValues(0); g.value = from ? 0 : 1; await d.el.play(); if (!mine()) return;
      if (from) { d.el.currentTime = from; g.setTargetAtTime(1, D.ctx.currentTime + .1, 1); } P.t0 = D.ctx.currentTime; if (document.hidden) d.el.pause(); castleTellPiece();
    } catch (e) { if (!mine()) return; console.warn('castle sound:', e); castleClearDeck(d); if (A.piece === P) { A.piece = null; A.rest = D.ctx.currentTime + 25; } if (e && e.name === 'NotAllowedError') A.blessed = false; }
  })(); return P;
}
function castleClearDeck(d) { d.el.pause(); d.el.removeAttribute('src'); if (d.url) URL.revokeObjectURL(d.url); d.url = ''; d.piece = null; }
function castleFadePiece(D, P, secs) { const t = D.ctx.currentTime, d = P.deck; P.over = true; d.out.gain.cancelScheduledValues(t); d.out.gain.setTargetAtTime(0, t, secs / 3.2); setTimeout(() => { if (d.piece === P) castleClearDeck(d); }, secs * 1000 + 500); }
/** The orchestra has a word to say (music.py, CALLS), and whatever it was playing waits. False when the calls are not here yet */
function castleCall(D, t, name) { const A = castleAudio, q = A.got[name], g = D.stand.gain; if (!q) return false; castleHit(D, D.fx, name, t, .8); A.calling = t + q.d; g.cancelScheduledValues(t); g.setTargetAtTime(CASTLE_BATON * .05, t, .06); g.setTargetAtTime(CASTLE_BATON, t + q.d - .8, 1.3); return true; }

// ==================== WHERE THE CAMERA STANDS ====================
const castleEase = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const CASTLE_CROWD = { rakuichi: 1, shibai: 1, yado: .7, nanban: .8, chinatown: .8, koreatown: .6, minato: .5, sake: .4, jinja: .3, shonin: 1, toba: .9, kuge: .15 };
/** everything the ear needs to know, read once from the 3D town and the state */
function castleEar() {
  const w = typeof castleView === 'object' && castleView.world, ct = state.castleTown; if (!w || !ct) return null; const c = w.c, p = w.E.cam.position, G = w.G && w.G.W || {}, sites = Object.entries(ct.plots || {}).map(([id, b]) => { try { const q = w.plotCentre(id); return { id, type: b.type, lv: b.level || 1, x: q[0], z: q[2] }; } catch { return null; } }).filter(Boolean);
  return { x: c.x, z: c.z, dist: c.dist, yaw: c.yaw, eye: p.y, ex: p.x, ez: p.z, sea: w.town.works.floor(c.x, c.z) < .5, hour: w.hour, night: w.E.night, snow: w.E.cover || 0, stage: w.stage || 0, grow: ct.growth, festival: castleIsFestival(ct), floats: w.floats, harbor: ct.harborLevel, coast: G.coast || [], river: G.river || [], sites, port: castleView.panel === 'minato', walk: !!w.walk };
}
/** how loud and from which side each layer of the outdoors is heard: {name: [gain, pan]} */
function castleAirMix(e) {
  const a = e.yaw * Math.PI / 180, rx = Math.cos(a), rz = -Math.sin(a), haze = Math.max(0, e.dist - 90) * .55, far = (x, z) => Math.hypot(x - e.x, z - e.z) + haze, near = (x, z, r) => 1 / (1 + (far(x, z) / r) ** 2), pan = (x, z) => { const dx = x - e.ex, dz = z - e.ez, d = Math.hypot(dx, dz) || 1; return Math.max(-.85, Math.min(.85, (dx * rx + dz * rz) / d * Math.min(1, d / 40))); };
  const closest = L => { let b = 1e9, q = null; for (const p of L) { const d = (p[0] - e.x) ** 2 + (p[1] - e.z) ** 2; if (d < b) { b = d; q = p; } } return q; };
  const season = Math.floor(e.stage / 3), day = 1 - e.night, h = e.hour, dawn = castleEase(4.6, 6, h) * (1 - castleEase(8.5, 11, h)), hush = 1 - .55 * Math.min(1, e.snow), M = {}, shore = closest(e.coast), stream = closest(e.river), sea = e.sea ? 1 / (1 + (haze / 420) ** 2) : shore ? near(shore[0], shore[1], 150) : 0;
  M.nami = [.46 * sea, e.sea || !shore ? 0 : pan(shore[0], shore[1])]; M.kawa = [stream && !e.sea ? .34 * near(stream[0], stream[1], 85) * (1 - .7 * sea) : 0, stream ? pan(stream[0], stream[1]) : 0];
  let s = 0, px = 0; const street = Math.min(846, Math.max(322, e.z)), add = (x, z, k, r) => { const v = k * near(x, z, r); s += v; px += v * pan(x, z); }; add(20, street, Math.min(1, e.grow / 380) * .8, 90); for (const q of e.sites) if (CASTLE_CROWD[q.type]) add(q.x, q.z, CASTLE_CROWD[q.type] * Math.sqrt(q.lv), 80); M.ichi = [.30 * (1 - Math.exp(-s * 1.1)) * (.06 + .94 * castleEase(5.5, 8, h) * (1 - .9 * castleEase(18, 21.5, h))) * (e.festival ? 1.25 : 1) * hush, s ? px / s : 0];
  const green = castleEase(330, 1000, Math.hypot(e.x - 90, e.z - 470)) * (e.sea ? 0 : 1), low = 1 - .75 * castleEase(150, 900, e.eye); M.tori = [(.07 + .20 * green) * low * [1, .75, .6, .22][season] * (day * .55 + dawn * .9) * hush * (1 - .6 * sea), .2 * Math.sin(a)];
  M.semi = [season === 1 ? (.045 + .13 * green) * low * castleEase(8, 10.5, h) * (1 - castleEase(16.5, 18.6, h)) * (1 - .7 * sea) : 0, -.3 * Math.cos(a)]; M.natsuyo = [e.stage > 1 && e.stage < 6 ? (.03 + .20 * Math.max(near(1000, 60, 480), near(-1000, 620, 480), near(-40, -620, 340))) * e.night * low : 0, .3 * Math.cos(a)];
  M.mushi = [e.stage > 4 && e.stage < 9 ? (.13 + .15 * green) * e.night * low * (1 - .6 * sea) : 0, -.2 * Math.sin(a)]; M.kaze = [.03 + .15 * castleEase(70, 620, e.eye) + (season === 3 ? .04 : 0) + .04 * Math.min(1, e.snow), .25 * Math.sin(a * .5)];
  const float = e.festival && closest(e.floats || []); M.hayashi = float ? [(e.hayashi || 0) * (.12 + .60 * near(float[0], float[1], 170)), pan(float[0], float[1])] : [0, 0]; return M;
}
/** now and then something calls: a kite over the bay, a warbler in the plum, the temple bell at dusk. [name, seconds between, loudness, side, wetness] */
function castleCalls(e) {
  const season = Math.floor(e.stage / 3), day = 1 - e.night, M = castleAirMix(e), sea = M.nami[0] / .46, h = e.hour, L = [], site = t => e.sites.filter(q => t.includes(q.type)).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z))[0], side = q => { const a = e.yaw * Math.PI / 180, d = Math.hypot(q.x - e.ex, q.z - e.ez) || 1; return Math.max(-.8, Math.min(.8, ((q.x - e.ex) * Math.cos(a) - (q.z - e.ez) * Math.sin(a)) / d)); }, reach = (q, r) => 1 / (1 + ((Math.hypot(q.x - e.x, q.z - e.z) + Math.max(0, e.dist - 90) * .5) / r) ** 2);
  if (day > .5 && sea > .10) L.push(['tobi', 21, .10 + .16 * sea, null, .7]); if (season === 0 && h > 5 && h < 17.5 && sea < .8) L.push(['uguisu', 27, .10 + .12 * castleEase(330, 1000, Math.hypot(e.x - 90, e.z - 470)), null, .7]); if (season === 1 && day > .5 && e.dist < 420 && !e.sea) L.push(['furin', 24, .11, null, .5]);
  if (h > 5.4 && h < 6.6 || h > 17.2 || h < 4) { const q = site(['tera']) || { x: -120, z: -560 }; L.push([h > 20.5 || h < 4 ? 'kane' : 'kane', h > 20.5 || h < 4 ? 150 : 74, .10 + .34 * reach(q, 420), side(q), .9]); }
  const smith = site(['teppo']); if (smith && day > .4 && reach(smith, 170) > .12) L.push(['tsuchi', 26, .05 + .16 * reach(smith, 130), side(smith), .5]); const shrine = site(['jinja']); if (shrine && day > .3 && reach(shrine, 120) > .3) L.push(['suzu', 38, .10 * reach(shrine, 120), side(shrine), .5]); if (sea > .35 && e.dist < 420) L.push(['kishi', 19, .12 * sea, null, .3]);
  const herd = site(['maki']); if (herd && day > .2 && reach(herd, 120) > .25) L.push(['inanaki', 41, .16 * reach(herd, 120), side(herd), .5]); const court = site(['kuge']); if (court && reach(court, 90) > .3) L.push(['koto', 47, .15 * reach(court, 90), side(court), .7]); return L;
}
/** where the town ends for somebody on foot, in metres beyond its last houses */
const castleBeyond = (x, z) => Math.max(Math.abs(x) - 780, -720 - z);
/** the stand away from the town that one is at, or ''. now: seconds on the clock of the music */
function castleAfield(e, now) {
  const A = castleAudio, V = typeof castleView === 'object' && castleView, s = V && V.world && V.world.walk, M = s && V.michi; let k = ''; if (s && !s.boat) {
    const ct = ensureCastleTownState(), road = (M ? (ct.michi[M.k] || {}).at > 3 : e.night > .5) ? 'yomichi' : 'tabi' /* on a journey the night begins at the fire */, holy = V.world.holy(s.x, s.z); if (!A.room) A.inAt = 0; else if (!A.inAt || A.inRoom !== A.room) { A.inAt = now; A.inRoom = A.room; }
    if (M) k = M.over ? 'yoake' : M.camp ? (ct.chaya[M.k] ? 'chaya' : 'takibi') : road; else if (A.room) k = CASTLE_RESTS[A.room] && (A.field === CASTLE_RESTS[A.room] || A.hop || now - A.inAt > 4) ? CASTLE_RESTS[A.room] : ''; else if (holy && !(e.festival && /^(yashiro|sando)$/.test(holy))) k = 'miya' /* before any god and before the great pagoda it is quiet; only the feast of the town has its own drums there */; else if (!holy && (castleMichiBy(s.x, s.z) || castleBeyond(s.x, s.z) > (/^(tabi|yomichi)$/.test(A.field) ? -60 : 0))) k = road;
  } return A.field = k;
}
/** which stand of music fits what is on screen */
function castleScene(e, theme) {
  if (theme) return theme; if (!e) return 'hiru'; const h = e.hour, time = h >= 4.7 && h < 9 ? 'asa' : h >= 9 && h < 15.8 ? 'hiru' : h >= 15.8 && h < 18.9 ? 'yu' : 'yoru'; if (e.festival && (e.night > .3 || h > 16)) return 'matsuri'; if (e.port) return 'minato';
  if (e.dist < 520) { const at = { nanban: 0, chinatown: 0, koreatown: 0 }; for (const q of e.sites) if (q.type in at) at[q.type] = Math.max(at[q.type], 1 - Math.hypot(q.x - e.x, q.z - e.z) / 150); const best = Object.entries(at).sort((a, b) => b[1] - a[1])[0]; if (best[1] > .25 && e.dist < 330) return { nanban: 'nanban', chinatown: 'tojin', koreatown: 'korai' }[best[0]]; if (Math.abs(e.x) < 200 && e.z > -230 && e.z < 170) return 'shiro'; if (Math.hypot(e.x - 842, e.z - 75) < 300) return 'sato'; if (e.sea || e.z > 800 && e.x > -420 && e.x < 660) return 'minato'; }
  else if (e.sea || e.z > 960) return 'minato'; return time;
}
const castleGrowLevel = g => g < 60 ? 0 : g < 320 ? 1 : g < 950 ? 2 : 3;

// ==================== STREET MUSIC ====================
// Whoever performs near by is heard in time with their hands. The town's own clock (E.time, in seconds) moves both: a drummer's right hand falls on every whole second and the left one half a second later (folk.js, perform and lion).

/** four seconds on a bamboo flute, counted in half seconds: [starts, lasts, note] */
const CASTLE_FUE = {
  mai: [[0, 1.5, 81], [1.5, .5, 79], [2, 1, 77], [3, 1, 74], [4, 1, 77], [5, .5, 79], [5.5, .5, 81], [6, 2, 79]], agari: [[0, 2, 84], [2, .5, 81], [2.5, .5, 79], [3, 1, 81], [4, 1.5, 79], [5.5, .5, 77], [6, 2, 74]], okuri: [[0, .5, 74], [.5, .5, 77], [1, 1, 79], [2, 1.5, 81], [3.5, .5, 79], [4, 1, 77], [5, 1, 74], [6, 1, 72], [7, 1, 74]], nemuri: [[0, 3, 74], [4, 1, 72], [5, 3, 69]],
  tama: [[0, .5, 79], [.5, .5, 81], [1, .5, 79], [1.5, .5, 77], [2, 1, 79], [3, .5, 74], [3.5, .5, 77], [4, .5, 79], [4.5, .5, 81], [5, .5, 84], [5.5, .5, 81], [6, 1.5, 79]], mari: [[0, 1, 77], [1, .5, 74], [1.5, .5, 72], [2, 1, 74], [3, 1, 77], [4, .5, 79], [4.5, .5, 77], [5, .5, 79], [5.5, .5, 81], [6, 1, 79], [7, 1, 77]], ame: [[0, .7, 76], [.7, .5, 79], [1.2, 1.6, 81], [2.8, .6, 79], [3.4, 2.2, 76]]
};
/** five strokes on a lute, a second apart, before three seconds of nothing */
const CASTLE_BIWA = [[45, 52, 57, 56, 52], [57, 56, 52, 50, 45], [52, 53, 57, 64, 57], [45, 45, 52, 50, 52]];
function castleTune(D, P, name, t, v) { const L = CASTLE_FUE[name]; L.forEach(([at, d, m], i) => castleBlow(D, P, t + at / 2, { m, d: d / 2, v, first: !i || at > L[i - 1][0] + L[i - 1][1] + .01, last: i === L.length - 1, prev: i ? L[i - 1][2] : 0 })); }
/** by kind of show: how loud (v), how far it carries (r, m), whether the music of the town steps back for it (loud), and what is played on the half second that begins at t. n counts the half seconds since the clock began */
const CASTLE_BAND = {
  shishi: { v: .95, r: 12, loud: 1, play(D, P, n, t, s) {
    const u = (n / 2 + s.seed * .99 * 32) % 32, low = u >= 17.8 && u < 25.6, b = n & 7, k = [1, .36, .62, .36, .90, .5, .62, .78][b] * (low ? .42 : 1); castleHit(D, P.drum, n & 1 ? 'oke2' : 'oke1', t, .46 * k); if (!low) { castleHit(D, P.small, 'shime1', t, .20 * k); if (b === 3 || b === 7) for (const q of [.125, .25, .375]) castleHit(D, P.small, 'shime2', t + q, .10 + .10 * q); if (!b) castleHit(D, P.bell, 'chin', t, .05); }
    if (!b) castleTune(D, P, low ? 'nemuri' : ['mai', 'okuri', 'mai', 'agari'][(n >> 3) & 3], t, low ? .30 : .50); if (u >= 12.4 && u < 16.4) castleHit(D, P.small, 'wood1', t + .46, .42, { rate: .82 });   // the jaws meet
  } },
  kasa: { v: .75, r: 9, loud: 1, play(D, P, n, t) { const b = n & 15; castleHit(D, P.small, n & 1 ? 'shime2' : 'shime1', t, [.30, .12, .18, .12, .26, .12, .18, .20][b & 7]); if (!(b & 3)) castleHit(D, P.drum, 'oke1', t, b ? .20 : .34); if (b > 13) for (const q of [.125, .25, .375]) castleHit(D, P.small, 'shime2', t + q, .08 + .06 * (b - 13)); castleHiss(D, P.small, t, { d: .54, f: 1500, g: 1750, q: 1.1, v: .022, a: .12, beat: 10.8 }); } },
  houka: { v: .7, r: 8, loud: 1, play(D, P, n, t) { if (!(n & 7)) castleTune(D, P, (n >> 3) % 3 ? 'tama' : 'mari', t, .46); for (let k = Math.ceil(n / .52 - .9), q; (q = .26 * (k + .9) - n / 2) < .5; k++) castleHit(D, P.small, 'ni', t + q, .07, { rate: 1.5 + .1 * (k % 3), cut: 1300 }); } },   // five balls: one lands in the hand every 1.30 / 5 s
  saru: { v: .7, r: 8, loud: 1, play(D, P, n, t) { const b = n & 15; castleHit(D, P.small, n & 1 ? 'shime2' : 'shime1', t, [.30, .10, .20, .16, .28, .10, .14, .22][b & 7], { rate: 1.12 }); if (b > 11 && b < 15) for (const q of [.125, .25, .375]) castleHit(D, P.small, 'shime2', t + q, .05 + .04 * (b - 11), { rate: 1.12 }); if (b === 15) castleHit(D, P.drum, 'oke1', t + .1, .42); } },   // it has turned right round by then, every eight seconds
  /** the band of a procession: a slow march on the great drum, the small one between, and the two flutes over it */
  gyo: { v: 1.05, r: 13, loud: 1, play(D, P, n, t) { const b = n & 7; if (b === 0 || b === 3 || b === 4) castleHit(D, P.drum, b ? 'don2' : 'don1', t, b === 3 ? .26 : .50); castleHit(D, P.small, b & 1 ? 'oke2' : 'oke1', t, [.34, .12, .22, .10, .30, .12, .24, .18][b]); if (b === 7) for (const q of [.125, .25, .375]) castleHit(D, P.small, 'shime2', t + q, .10 + .10 * q); if (!(b & 3)) castleHit(D, P.bell, 'chin', t, b ? .05 : .08); if (!b) castleTune(D, P, ['agari', 'mai', 'okuri', 'mai'][(n >> 3) & 3], t, .56); } },
  /** a mill among the fields: water on the boards of the wheel, two of them in a second, and the pestle that falls indoors */
  suisha: { v: .8, r: 7, play(D, P, n, t) { castleHiss(D, P.small, t, { d: 1, f: 1150 + 300 * Math.random(), g: 900, q: .45, v: .13, a: .34 }); castleHiss(D, P.small, t + .1, { d: .28, f: 1900, g: 620, q: .9, v: .18, a: .016 }); if (n % 3 === 1) castleHit(D, P.drum, 'don2', t + .32, .19, { rate: .7, cut: 380 }); if (n % 7 === 2) castleHit(D, P.small, 'kishi', t + .05, .07, { rate: .72, cut: 1300, secs: .4 }); } },
  ame: { v: .55, r: 7, play(D, P, n, t) { if (n % 20 === 3) castleTune(D, P, 'ame', t, .62); } },
  yomi: { v: .6, r: 6, play(D, P, n, t) { const b = n % 11; if (b === 2) for (const q of [0, .17]) castleHit(D, P.small, 'wood2', t + q, .22, { rate: .94 }); if (b === 6) castleHit(D, P.small, 'kami1', t, .26, { rate: .9 }); } },
  biwa: { v: .85, r: 6, loud: 1, play(D, P, n, t) { const b = n & 15; if (!(b & 1) && b < 10) castlePluck(D, P, t, { m: CASTLE_BIWA[(n >> 4) & 3][b >> 1], v: b ? .52 : .74, low: true, d: 3.2, vib: b === 8 }); } },
  yatai_a: { v: .8, r: 2.6, play(D, P, n, t) { castleHiss(D, P.small, t, { d: .9, f: 3400 + 900 * Math.random(), g: 4300, q: .5, v: .15, a: .25, beat: 21, slow: 15 }); if (Math.random() < .3) castleHiss(D, P.small, t + .4 * Math.random(), { d: .05, f: 2600, q: 1.8, v: .32, a: .002 }); } },
  yatai_b: { v: .7, r: 2.4, play(D, P, n, t) { castleHiss(D, P.small, t, { d: .95, f: 2100, g: 2500, q: 2.4, v: .24, a: .3, beat: 6 }); } },
  yatai_c: { v: .9, r: 2.4, play(D, P, n, t) { castleHiss(D, P.small, t, { d: .9, f: 330 + 90 * Math.random(), g: 420, q: 3.2, v: .62, a: .2, beat: 8.5, slow: 6.5 }); } }
};
/** the water mills, looked up again when the town has changed, each as far away as its wheel is */
function castleMills(w) {
  const A = castleAudio, T = w.town, c = w.E.cam.position; if (A.millsOf !== T.now) { A.millsOf = T.now; A.mills = [...T.items.values()].filter(i => i.m === 'suisha' && i.g === 1).map((i, n) => ({ kind: 'suisha', k: 'suisha' + n, cast: [i], seed: n * .37 % 1, x: i.x + 5.76 * Math.cos(i.rot || 0), y: i.y + 1, z: i.z - 5.76 * Math.sin(i.rot || 0) })); }
  return A.mills.map(s => [Math.hypot(s.x - c.x, s.y - c.y, s.z - c.z), s]);
}
/** give everybody who performs near by a seat of their own, and hand them the next moments. The kick of a ball is told by the ball */
function castleStreet(D, now) {
  const A = castleAudio, w = typeof castleView === 'object' && castleView.world, B = A.street ||= { seats: new Map(), next: 0 }; if (!w || !A.ready || !w.lastT || document.hidden) return; const T = w.E.time + Math.min(.1, (performance.now() - w.lastT) / 1000), room = A.room || '', shut = room && room !== 'top' && !A.open, p = w.E.cam.position, a = w.c.yaw * Math.PI / 180;
  if (Math.abs(B.next / 2 - T) > 2) B.next = Math.ceil(T * 2); const till = Math.floor((T + .8) * 2), here = new Set(); let loud = 0;
  for (const [d, s] of castleView.replay ? [] : [...w.gyo.heard(), ...castleMills(w), ...w.shows.near]) {
    const M = s.kind === 'mari' ? { v: .5, r: 7 } : CASTLE_BAND[s.kind === 'yatai' ? s.m : s.kind]; if (!M || s.kind !== 'mari' && !(s.cast && s.cast.length)) continue; const g = M.v / (1 + (d / M.r) ** 2) * (shut ? .22 : room && room !== 'top' ? .55 : 1) * (castleView.talk ? .5 : 1); if (g < .012 || here.size > 5) continue; here.add(s.k); if (M.loud) loud += g;
    let q = B.seats.get(s.k); if (!q) { const f = D.ctx.createBiquadFilter(), l = D.ctx.createStereoPanner(); f.type = 'lowpass'; f.Q.value = .2; f.frequency.value = 9000; f.connect(l); l.connect(D.air); q = { P: castleStage(D, f), f, l }; q.P.out.gain.value = q.P.send.gain.value = 0; B.seats.set(s.k, q); }
    const dx = s.x - p.x, dz = s.z - p.z, e = Math.hypot(dx, dz) || 1; for (const o of [q.P.out, q.P.send]) o.gain.setTargetAtTime(g, now, .15); q.l.pan.setTargetAtTime(Math.max(-.8, Math.min(.8, (dx * Math.cos(a) - dz * Math.sin(a)) / e * Math.min(1, e / 6))), now, .12); q.f.frequency.setTargetAtTime(shut ? 620 : Math.max(1800, 9000 - 90 * d), now, .2); q.gone = 0;
    if (s.kind === 'mari') { const i = Math.floor(s.u || 0), t = (1 - (s.u || 0) + i) * 1.55; if (t < .5 && s.hit !== i && !s.rest) { s.hit = i; castleHit(D, q.P.small, 'ni', now + t, .55, { rate: .92, cut: 760 }); castleHit(D, q.P.small, 'kami2', now + t, .10, { rate: .6, cut: 1200 }); } } else for (let n = Math.max(B.next, q.next || 0); n <= till; n++) { M.play(D, q.P, n, Math.max(now + .005, now + n / 2 - T), s); q.next = n + 1; }
  }
  B.next = till + 1; for (const [k, q] of B.seats) if (!here.has(k)) { if (!q.gone) { q.gone = now; for (const o of [q.P.out, q.P.send]) o.gain.setTargetAtTime(0, now, .4); } else if (now - q.gone > 5) { q.P.out.disconnect(); q.P.send.disconnect(); q.l.disconnect(); B.seats.delete(k); } }
  D.street.gain.setTargetAtTime(1 - .78 * Math.min(1, loud * 2.2), now, .8);
}

// ==================== CONDUCTOR ====================
/** the flute and drums on the festival floats are a recording that comes round. They have one turn between two pieces, then rest: never over the koto, never round and round. secs: how long a turn is; every: how long until the next */
const CASTLE_HAYASHI = { secs: 46, every: 210 };
const castleHayashi = now => { const t = now - castleAudio.hayashi, { secs } = CASTLE_HAYASHI; return castleEase(0, 6, t) * (1 - castleEase(secs - 12, secs, t)); };
const castleHayashiEnd = now => { castleAudio.hayashi = Math.min(castleAudio.hayashi, now - CASTLE_HAYASHI.secs); };
const castleHayashiDue = (e, now) => Boolean(e && e.festival && now - castleAudio.hayashi > CASTLE_HAYASHI.every && castleAirMix({ ...e, hayashi: 1 }).hayashi[0] > .16);
/** whose turn it is at every stand is kept on this device, so that somebody who drops in ten times a day does not hear the same beginning ten times */
const CASTLE_TURNS_KEY = 'castle_tunes';
/** what is played next at a stand. The first piece of a day in the open town is its own theme */
function castleNextPiece(e, scene) {
  const A = castleAudio, own = CASTLE_AFIELD[scene], grow = castleGrowLevel(e ? e.grow : 400), hour = castleScene(e ? { ...e, festival: false, port: false, dist: 2000, sea: false, z: 0 } : null, ''), season = ['haru', 'natsu', 'aki', 'fuyu'][Math.floor((e ? e.stage : 0) / 3)], day = castleDayKey(); if (!A.turn) try { A.turn = JSON.parse(localStorage.getItem(CASTLE_TURNS_KEY)); } catch (x) { /* a device that keeps nothing begins anew */ } if (!A.turn || typeof A.turn !== 'object') A.turn = {};
  const take = k => { const P = CASTLE_AFIELD[k] || CASTLE_PROGRAM[k] || CASTLE_PROGRAM.hiru, L = Array.isArray(P[0]) ? P[grow] : P, n = L[(A.turn[k] = (Number(A.turn[k] ?? -1) + 1) % 5040) % L.length]; return n === '~' ? take(hour) : n === '*' ? season : n; };
  if (own && A.came !== scene) { A.came = scene; A.turn[scene] = -1; } else if (!own) A.came = ''; let n = ''; if (!A.theme && A.turn.day !== day && ['asa', 'hiru', 'yu'].includes(scene)) { A.turn.day = day; n = 'emaki'; } else { n = take(scene); if (n === A.turn.last) n = take(scene); } A.turn.last = n; try { localStorage.setItem(CASTLE_TURNS_KEY, JSON.stringify(A.turn)); } catch (x) { /* nor is this one kept */ } return n;
}
/** a piece that was cut short goes on from there, if one is back soon and in the same place */
function castleKeepPlace(P) { const s = P.deck.el.currentTime || 0; if (P.t0 && !P.show && !CASTLE_AFIELD[P.scene]) castleAudio.kept = { name: P.name, scene: P.scene, at: s, left: (P.deck.el.duration || 0) - s, when: Date.now() }; }
function castleConduct() {
  const A = castleAudio, D = A.desk; if (!D || !A.on) return; const now = A.ctx.currentTime, e = castleEar(); if (e) e.hayashi = castleHayashi(now); castleAirTick(D, e, now); castleStreet(D, now); const w = typeof castleView === 'object' && castleView.world; if (w && w.fire && !w.fire.on) w.fire.on = castleBoom;
  const want = castleScene(e, A.theme || e && castleAfield(e, now)), far = CASTLE_AFIELD[want]; if (want !== A.want) { if (far) { castleHayashiEnd(now); if (!A.piece) A.rest = Math.min(A.rest, now + .8); } A.want = want; A.since = now; } const P = A.piece, hop = A.hop; A.hop = false;
  if (P) {
    const show = A.theme || P.show, quick = show || far || CASTLE_AFIELD[P.scene]; if (P.scene !== A.want && (hop || now - A.since > (show ? .1 : quick ? 1.2 : 8) && (quick || P.t0 && now - P.t0 > 45))) { if (quick || hop) castleKeepPlace(P); castleFadePiece(D, P, hop ? 1.1 : show ? 1.4 : quick ? 2.6 : 4); A.piece = null; A.rest = now + (hop ? .6 : show ? .4 : quick ? 1 : 3); }
    else if (P.t0 && P.deck.el.ended) { castleClearDeck(P.deck); A.piece = null; A.rest = now + 5 + Math.random() * 7; }
  } else if (now > A.rest) {
    if (!A.theme && !far && castleHayashiDue(e, now)) { A.hayashi = now; A.rest = now + CASTLE_HAYASHI.secs; castleTellPiece(); return; }
    const K = A.kept && A.kept.scene === A.want && A.kept.left > 25 && Date.now() - A.kept.when < 12e5 ? A.kept : null, name = K ? K.name : castleNextPiece(e, A.want); if (!A.theme && !far) A.kept = null; A.piece = castlePerform(D, name, { scene: A.want, from: K ? Math.max(0, K.at - 1.5) : A.theme && CASTLE_SCORES[name].from || 0 });
  }
}
/** somebody has been set down elsewhere with eyes closed: the piece of the place that was left does not go on in the new one */
function castleHop() { castleAudio.hop = true; }
/** the listener asked for something else */
function castleNextPlease() { const A = castleAudio; if (!A.desk) return; if (A.piece) castleFadePiece(A.desk, A.piece, 1.2); A.piece = A.kept = null; castleHayashiEnd(A.ctx.currentTime); A.rest = A.ctx.currentTime + .9; }
/** what is on the stand now, for the menu */
function castleNowPlaying() { const A = castleAudio, P = A.piece; return P && P.t0 ? { ...CASTLE_SCORES[P.name], name: P.name } : A.on && A.ctx && A.ctx.currentTime - A.hayashi < CASTLE_HAYASHI.secs ? { ja: '祭りのお囃子', name: 'hayashi' } : null; }
function castleTellPiece() { const n = castleNowPlaying(); if (n && 'mediaSession' in navigator && typeof MediaMetadata === 'function') { navigator.mediaSession.metadata = new MediaMetadata({ title: n.ja, artist: '城下町' }); navigator.mediaSession.setActionHandler('nexttrack', castleNextPlease); } if (typeof castleShowPiece === 'function') castleShowPiece(); }
/** a house that has a sound of its own: [layer, loudness, how clear] */
const CASTLE_ROOM_AIR = { shibai: ['ichi', .26, 5200], yuya: ['kawa', .20, 3000], yado: ['ichi', .07, 1500], toba: ['ichi', .06, 1300], sakagura: ['kawa', .07, 1400] };
/** the street goes quiet behind a wall; 'top' is the open gallery of a tower, '' the open air */
function castleIndoors(room, open) { castleAudio.room = room || ''; castleAudio.open = Boolean(open); }
function castleAirTick(D, e, now) {
  const A = castleAudio; if (!e || !A.airReady) return; const M = castleAirMix(e), room = A.room || '', shut = room && room !== 'top' && !A.open, own = CASTLE_ROOM_AIR[room]; let dull = 9000 - 6200 * Math.min(1, e.snow);
  if (shut) { dull = 620; for (const n in M) M[n] = [M[n][0] * .30, M[n][1] * .5]; if (own) M[own[0]] = [own[1], 0]; } else if (room && A.open) { dull = 2600; for (const n in M) M[n] = [M[n][0] * .62, M[n][1] * .7]; } else if (room) M.kaze = [Math.max(M.kaze[0], .17), 0];
  for (const [n, [v, pan]] of Object.entries(M)) {
    let q = A.loops[n]; if (!q && v < .012) continue; if (!q) { const s = A.got[n]; if (!s) continue; const c = D.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); src.buffer = s.b; src.loop = true; src.loopStart = s.at; src.loopEnd = s.at + s.d; f.type = 'lowpass'; f.frequency.value = dull; f.Q.value = .1; g.gain.value = 0; src.connect(f); f.connect(g); g.connect(p); p.connect(D.air); src.start(now, s.at + Math.random() * s.d * .9); q = A.loops[n] = { src, f, g, p, v: 0, idle: 0 }; }
    q.v = v; q.g.gain.setTargetAtTime(v, now, .7); q.p.pan.setTargetAtTime(pan * .8, now, .35); q.f.frequency.setTargetAtTime(own && n === own[0] ? own[2] : dull, now, shut || A.wasShut ? .12 : 1); if (v < .008) { q.idle ||= now; if (now - q.idle > 6) { q.src.stop(); q.p.disconnect(); delete A.loops[n]; } } else q.idle = 0;
  }
  A.wasShut = shut; const due = new Set(); for (const [n, gap, loud, pan, wet] of castleCalls(e)) { const v = shut ? loud * .4 : loud;
    due.add(n); const c = A.calls[n]; if (c === undefined) { A.calls[n] = now + gap * (.15 + .5 * Math.random()); continue; } if (now < c) continue; A.calls[n] = now + gap * (.65 + .8 * Math.random()); const side = pan ?? (Math.random() * 1.3 - .65), S = castleSeat(D, D.air, D.send, side, wet), t = now + .05; setTimeout(() => S.seat.disconnect(), 16000);
    if (n === 'tsuchi') { const k = 3 + Math.floor(Math.random() * 4), step = .42 + .14 * Math.random(); for (let i = 0; i < k; i++) castleHit(D, S, 'tsuchi' + (1 + i % 5), t + i * step, v * (.7 + .5 * Math.random()), { rate: 1.18 + .06 * Math.random(), cut: 3000 }); } else if (n === 'tobi' || n === 'uguisu') { castleHit(D, S, n + (1 + Math.floor(Math.random() * 2)), t, v, { rate: .97 + .06 * Math.random() }); if (n === 'tobi' && Math.random() < .4) castleHit(D, S, 'tobi1', t + 2.6, v * .5, { rate: 1.03 }); } else castleHit(D, S, n, t, v, { rate: .98 + .04 * Math.random(), cut: shut ? 900 : n === 'kane' ? 2400 : 0 });
  }
  for (const n in A.calls) if (!due.has(n)) delete A.calls[n];
}

/** a struck bar, block or string out of nothing but sine waves, for sounds that must be there before any recording is. P: [times the pitch, how loud, how many seconds]; from: where the pitch starts, times itself */
function castleStrike(D, to, t, f, v, P = [[1, 1, .3]], from = 1) { const c = D.ctx; for (const [r, a, d] of P) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * r * from, t); if (from !== 1) o.frequency.exponentialRampToValueAtTime(f * r, t + .035); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .002); g.gain.exponentialRampToValueAtTime(v * a * .001, t + d); o.connect(g); g.connect(to); o.start(t); o.stop(t + d + .02); } }
const CASTLE_WOOD = [[1, 1, .075], [2.14, .45, .042], [3.92, .22, .022]], CASTLE_BELL = [[1, 1, .55], [2.76, .30, .24], [5.40, .10, .09]], CASTLE_STRING = Array.from({ length: 9 }, (_, i) => [(i + 1) * Math.sqrt(1 + .0005 * (i + 1) ** 2), Math.sin(3.1416 * (i + 1) * .19) / (i + 1) * 1.6, 1.1 / (1 + .55 * i)]);

// ==================== EFFECTS ====================
/** made on the spot, with no recording to wait for: what a hand hears when it touches something */
/** small phrases that hold their tongue while the orchestra has the word */
const CASTLE_GIVE_WAY = new Set(['koto', 'kane', 'taiko', 'matsuri']);
const CASTLE_AT_ONCE = new Set(['osu', 'erabu', 'kettei', 'dekita', 'dame', 'kin', 'oyogi']);
/** a small phrase on the koto, only when its strings are loaded */
function castleRun(D, t, ms, v, gap, o = {}) { if (!castleAudio.ready) return; const P = castleStage(D, D.fx); ms.forEach((m, i) => castlePluck(D, P, t + i * gap * (1 - .02 * i), { m, v: v * (.7 + .3 * i / ms.length), d: o.d || 1.6 })); setTimeout(() => { P.out.disconnect(); P.send.disconnect(); }, 7000); }
const CASTLE_EFFECTS = {
  /** a press: a fingertip on a small wooden block */
  osu(D, t, o, S) { const k = o.soft ? .5 : 1; castleStrike(D, S(0, .10), t, 640 + 30 * Math.random(), .105 * k, CASTLE_WOOD, 1.2); castleHiss(D, S(0, .06), t, { d: .022, f: 2600, q: .9, v: .035 * k, a: .001 }); },
  /** moving from one choice to the next */
  erabu(D, t, o, S) { castleStrike(D, S(.05, .12), t, 1180, .038, [[1, 1, .045], [2.6, .35, .02]]); },
  /** settling something: a drum under the hand, a string over it */
  kettei(D, t, o, S) { castleStrike(D, S(0, .22), t, 104, .34, [[1, 1, .26], [1.52, .5, .12], [2.6, .22, .05]], 1.7); castleStrike(D, S(-.1, .30), t + .012, 293.66, .12, CASTLE_STRING); castleStrike(D, S(.1, .30), t + .055, 440, .095, CASTLE_STRING); },
  /** it went well: four steps up, and a small bell */
  dekita(D, t, o, S) { if (castleCall(D, t, 'dekita')) return; [587.33, 783.99, 880, 1174.66].forEach((f, i) => castleStrike(D, S(-.2 + .13 * i, .34), t + i * .075, f, .085 + .012 * i, CASTLE_STRING)); castleStrike(D, S(.2, .5), t + .31, 2349.3, .030, CASTLE_BELL); },
  /** a great work stands. The score is better than ever. Something rare changes hands */
  taisei(D, t, o, S) { if (!castleCall(D, t, 'taisei')) CASTLE_EFFECTS.taiko(D, t, o, S); },
  kippo(D, t, o, S) { if (!castleCall(D, t, 'kippo')) CASTLE_EFFECTS.koto(D, t, o, S); },
  sazukari(D, t, o, S) { if (!castleCall(D, t, 'sazukari')) CASTLE_EFFECTS.dekita(D, t, o, S); },
  /** not now: two soft knocks, the second lower. Nobody is being told off */
  dame(D, t, o, S) { castleStrike(D, S(0, .16), t, 176, .20, [[1, 1, .12], [1.6, .35, .06]], 1.25); castleStrike(D, S(0, .16), t + .125, 139, .17, [[1, 1, .16], [1.6, .3, .07]], 1.2); },
  /** gold leaf and coins arriving, one light touch after another */
  kin(D, t, o, S) { const L = [1760, 1975.5, 2349.3, 2637, 2960, 3520]; for (let i = 0; i < (o.n || 5); i++) castleStrike(D, S(-.55 + .1 * i, .36), t + (o.late || 0) + i * .062 + .02 * Math.random(), L[Math.min(5, Math.floor(i * .7 + 1.6 * Math.random()))], .020 + .012 * Math.random(), CASTLE_BELL); },
  tsuchi(D, t, o, S) { const n = o.soft ? 4 : 9; let u = t; for (let i = 0; i < n; i++) { castleHit(D, i & 1 ? S(-.3, .25) : S(.25, .25), 'tsuchi' + (1 + i * 2 % 5), u, (o.soft ? .20 : .34) * (.8 + .35 * Math.random()), { rate: (i & 1 ? 1.08 : .96) + .04 * Math.random() }); u += i & 1 ? .19 : .29; } if (!o.soft) castleHit(D, S(.45, .2), 'noko', t + .75, .15); },
  koto(D, t, o, S) { castleRun(D, t, [62, 64, 67, 69, 71, 74, 76, 81], .52, .062); castleHit(D, S(.2, .6), 'rin1', t + .5, .14, { rate: 1.0687 }); },
  /** a fire catches: a breath of air, the first crackle, and one note, higher for each that burns already (js/44) */
  tomoru(D, t, o, S) { const f = 440 * 2 ** (([62, 67, 69, 74, 79][o.i || 0] - 69) / 12); castleHiss(D, S(.05, .25), t, { d: .55, f: 320, g: 1500, q: .6, v: .085, a: .05 }); for (let i = 0; i < 5; i++) castleHiss(D, S(-.1 + .05 * i, .2), t + .18 + .11 * i + .05 * Math.random(), { d: .03, f: 2400 + 900 * Math.random(), q: 1.2, v: .05, a: .001 }); castleStrike(D, S(.1, .55), t + .06, f, .075, CASTLE_BELL); castleStrike(D, S(-.1, .5), t + .06, f / 2, .06, CASTLE_STRING); },
  fumi(D, t, o, S) { castleHit(D, S(.1, .1), 'kami' + (1 + Math.floor(Math.random() * 3)), t, .42, { rate: .95 + .1 * Math.random() }); },
  suzu(D, t, o, S) { castleHit(D, S(.15, .5), 'suzu', t, .24); castleHit(D, S(-.1, .6), 'rin1', t + .35, .20); },
  taiko(D, t, o, S) { const s = S(0, .45); castleHit(D, s, 'don1', t, .62); castleHit(D, s, 'don2', t + .44, .38); castleHit(D, s, 'don1', t + .62, .70); },
  kane(D, t, o, S) { castleHit(D, S(.05, .6), 'kane2', t, .30, { rate: .9654 }); castleHit(D, S(.2, .5), 'rin1', t + .12, .12, { rate: 1.0687 }); castleRun(D, t + .15, [69, 74, 76, 81], .34, .11, { d: 2.4 }); },
  /** the great bell of a temple, from close by: the blow of the log, the note, and the slow beat of it going away */
  bonsho(D, t, o, S) { castleHit(D, S(.02, .3), 'don1', t, .16, { rate: 1.5 }); castleHit(D, S(.05, .7), 'kane', t + .012, .46, { rate: .84 }); castleHit(D, S(-.3, .9), 'kane2', t + .03, .15, { rate: .6 }); },
  ni(D, t, o, S) { castleHit(D, S(-.15, .15), 'ni', t, .42, { rate: 1.05 }); castleHit(D, S(.15, .15), 'ni', t + .19, .28, { rate: .94 }); },
  horagai(D, t, o, S) { castleHit(D, S(-.2, .7), 'hora1', t, .34); castleHit(D, S(.35, .9), 'hora2', t + 5.4, .16, { rate: .94 }); castleHit(D, S(0, .5), 'don1', t + .1, .45); },
  fune(D, t, o, S) { castleHit(D, S(-.2, .3), 'kishi', t, .22); castleHit(D, S(0, .5), 'don1', t + .25, .50); castleHit(D, S(0, .5), 'don2', t + 1.05, .34); castleHit(D, S(0, .5), 'don1', t + 1.45, .46); castleHit(D, S(.3, .8), 'hora1', t + 1.9, .15, { rate: 1.06 }); },
  koe(D, t, o, S) { castleRun(D, t, Math.random() < .5 ? [69, 74] : [71, 76], .26, .09, { d: .9 }); castleHit(D, S(.1, .2), 'wood2', t, .05, { rate: 1.2 }); },
  matsuri(D, t, o, S) { const d = S(0, .4), k = S(.3, .3); [[0, .62], [.36, .40], [.54, .64], [1.08, .48], [1.26, .48], [1.44, .72]].forEach(([u, v], i) => castleHit(D, d, i & 1 ? 'don2' : 'don1', t + u, v)); [.18, .72, .90].forEach(u => castleHit(D, k, 'wood1', t + u, .16)); castleHit(D, S(-.2, .5), 'suzu', t + 1.44, .26); castleRun(D, t + 1.5, [62, 64, 67, 69, 71, 74, 76, 79, 81], .50, .05); },
  /** the ride in js/castle/courier.js: he comes, is past after 2.6 s and gallops off towards the castle */
  hayauma(D, t, o, S) {
    for (let i = 0; i < 20; i++) { const u = i * .344, near = u < 2.6 ? .13 + .87 * (u / 2.6) ** 2.4 : u < 3.1 ? .92 : .92 * Math.exp((3.1 - u) / 2), pan = u < 2.6 ? -.10 - .55 * (u / 2.6) ** 3 : .05; for (const [d, k] of [[0, .8], [.095, .6], [.18, 1]]) castleHit(D, S(pan, .34 - .22 * near), 'hizume' + (1 + (i * 3 + Math.round(d * 20)) % 3), t + u + d, .38 * near * k, { rate: 1 + .06 * Math.random(), cut: 700 + 3900 * near }); castleHit(D, S(pan, .4), 'suzu1', t + u, .12 * near); }
    castleHit(D, S(0, .5), 'don1', t + 4.7, .6); castleHit(D, S(.1, .6), 'kane2', t + 4.75, .26, { rate: .9654 }); castleRun(D, t + 4.9, [62, 66, 69, 74, 78, 81], .50, .075);
  },
  /** straw sandals on trodden earth: under the music, but there */
  ashi(D, t, o, S) { if (o.wade) { const s = S(o.left ? -.14 : .14, .10), k = (o.run ? 1.35 : 1) * (.8 + .4 * Math.random()); castleHiss(D, s, t, { d: .26, f: 520, g: 1500 + 500 * Math.random(), q: .7, v: .085 * k, a: .035 }); castleHiss(D, s, t + .12, { d: .20, f: 2300, g: 900, q: 1.4, v: .040 * k, a: .02 }); castleHit(D, s, 'ni', t + .02, .07 * k, { rate: .8, cut: 420 }); return; } if (o.kawara) { const s = S(o.left ? -.10 : .10, .12), k = (o.run ? 1.2 : 1) * (.7 + .5 * Math.random()); castleStrike(D, s, t, 520 + 190 * Math.random(), .032 * k, [[1, 1, .04], [2.7, .5, .03], [5.1, .2, .016]]); castleHit(D, s, 'kami' + (1 + Math.floor(Math.random() * 3)), t, .13 * k, { rate: .8, cut: 1900 }); return; } if (o.floor) { const s = S(o.left ? -.08 : .08, .16); castleHit(D, s, 'ni', t, (o.run ? .20 : .12) * (.8 + .4 * Math.random()), { rate: 1.05 + .2 * Math.random(), cut: 460 }); castleHit(D, s, 'kami' + (1 + Math.floor(Math.random() * 3)), t, .07, { rate: .66, cut: 1500 }); return; } const s = S(o.left ? -.12 : .12, .04), v = o.run ? .30 : .21; castleHit(D, s, 'kami' + (1 + Math.floor(Math.random() * 3)), t, v * (.8 + .4 * Math.random()), { rate: .58 + .12 * Math.random(), cut: o.run ? 1300 : 950 }); castleHit(D, s, 'ni', t, v * .35, { rate: 1.5 + .2 * Math.random(), cut: 420 }); },
  hanabi() {},
  /* hands on things: the rope of a well and the bucket, water over the fingers, wood that splits, a cannon without a ball and the mountains that answer, a pebble, a bowl that cools, a door that is locked, sparrows */
  tsurube(D, t, o, S) { const s = S(.05, .2); castleHit(D, s, 'kishi', t, .10, { rate: 1.1, cut: 1900, secs: .4 }); castleHiss(D, s, t + .52, { d: .55, f: 1300, g: 420, q: .6, v: .085, a: .012 }); for (let i = 0; i < 6; i++) castleStrike(D, S(.3 * Math.random() - .15, .3), t + .72 + i * .11 + .06 * Math.random(), 620 + 520 * Math.random(), .020, [[1, 1, .07]], .7); },
  mizu(D, t, o, S) { const s = S(.05, .2); castleHiss(D, s, t + .12, { d: 1.1, f: 2100, g: 1500, q: .8, v: .034, a: .1 }); for (let i = 0; i < 9; i++) castleStrike(D, S(.4 * Math.random() - .2, .3), t + .2 + i * .12 + .07 * Math.random(), 560 + 640 * Math.random(), .018, [[1, 1, .06]], .7); },
  wari(D, t, o, S) { const s = S(.05, .25); castleHiss(D, s, t, { d: .26, f: 300, g: 900, q: .5, v: .05, a: .2 }); castleHit(D, s, 'wood2', t + .24, .46, { rate: .92 }); castleHit(D, s, 'ni', t + .25, .26, { rate: 1.3, cut: 1500 }); castleStrike(D, S(.3, .2), t + .46, 520, .035, [[1, 1, .05], [2.7, .5, .03]]); castleStrike(D, S(-.25, .2), t + .53, 440, .028, [[1, 1, .05], [2.7, .5, .03]]); },
  hansho(D, t, o, S) { for (const [u, g] of [[0, 1], [.62, .5]]) { castleHit(D, S(.06, .6), 'kane2', t + u, .26 * g, { rate: 1.62 }); castleStrike(D, S(.06, .6), t + u, 1180, .07 * g, [[1, 1, 1.1], [1.51, .6, .7], [2.74, .35, .4]], .8); } },
  taru(D, t, o, S) { for (const [u, g] of [[0, 1], [.34, .8]]) { castleStrike(D, S(0, .3), t + u, 176, .17 * g, [[1, 1, .16], [2.3, .45, .07], [4.1, .2, .03]]); castleHiss(D, S(0, .2), t + u, { d: .05, f: 900, g: 400, q: .7, v: .03 * g, a: .003 }); } },
  te(D, t, o, S) { for (const u of [0, .36]) { castleHiss(D, S(0, .4), t + u, { d: .07, f: 1500, g: 900, q: .8, v: .26, a: .002 }); castleHiss(D, S(.05, .5), t + u + .004, { d: .045, f: 3100, g: 2300, q: .9, v: .12, a: .002 }); } for (let i = 0; i < 4; i++) castleStrike(D, S(.3 * Math.random() - .15, .3), t + .86 + i * .13 + .06 * Math.random(), 480 + 420 * Math.random(), .022, [[1, 1, .07]], .7); },
  butai(D, t, o, S) { castleStrike(D, S(0, .5), t, 118, .22, [[1, 1, .5], [1.9, .4, .22], [3.6, .2, .08]]); castleHit(D, S(0, .5), 'don2', t + .01, .16, { rate: .9, cut: 420 }); },
  suisha(D, t, o, S) { castleHiss(D, S(-.2, .35), t, { d: 3.2, f: 900, g: 700, q: .5, v: .05, a: .4 }); for (const u of [.25, 1.45, 2.65]) { castleHit(D, S(.15, .4), 'don2', t + u, .22, { rate: .7, cut: 380 }); castleHit(D, S(-.1, .3), 'kishi', t + u - .2, .05, { rate: .8, cut: 1500, secs: .3 }); } },
  kago(D, t, o, S) { for (let i = 0; i < 9; i++) { castleHiss(D, S(i % 2 ? .14 : -.14, .12), t + .1 + i * .29, { d: .09, f: 520, g: 240, q: .7, v: .075, a: .006 }); if (i % 2) castleHit(D, S(0, .2), 'kishi', t + .1 + i * .29, .06, { rate: 1.3, cut: 1700, secs: .22 }); } },
  yoroi(D, t, o, S) { for (let i = 0; i < 6; i++) castleStrike(D, S(.3 * Math.random() - .15, .3), t + i * .06 + .03 * Math.random(), 820 + 900 * Math.random(), .056, [[1, 1, .05], [2.7, .4, .03]], .7); castleHiss(D, S(0, .3), t + .05, { d: .3, f: 1800, g: 900, q: .6, v: .05, a: .02 }); },
  koiguchi(D, t, o, S) { castleStrike(D, S(0, .3), t, 2450, .075, [[1, 1, .06], [1.9, .4, .03]]); castleHiss(D, S(0, .4), t + .05, { d: .5, f: 4200, g: 6400, q: 1.6, v: .055, a: .03 }); castleStrike(D, S(0, .4), t + .12, 3300, .018, [[1, 1, .9], [1.48, .5, .6]], .8); castleStrike(D, S(0, .3), t + 1.5, 2100, .085, [[1, 1, .05], [2.2, .4, .03]]); },
  ozutsu(D, t, o, S) { castleHit(D, S(0, .6), 'don1', t, 1, { rate: .52 }); castleHit(D, S(0, .6), 'don2', t + .012, .8, { rate: .44 }); castleHiss(D, S(0, .7), t, { d: 1.5, f: 1400, g: 70, q: .35, v: .42, a: .004 }); for (const [u, v, x] of [[.9, .16, -.5], [1.5, .09, .55], [2.3, .05, -.2]]) { castleHit(D, S(x, .9), 'don2', t + u, v, { rate: .40, cut: 260 }); castleHiss(D, S(x, .9), t + u, { d: 1.6, f: 220, g: 60, q: .4, v: v * .5, a: .2 }); } },
  kotsun(D, t, o, S) { const s = S(0, .35); if (o.hit) castleStrike(D, s, t, 690, .11, [[1, 1, .05], [2.6, .5, .035], [5.3, .25, .02]]); else castleHiss(D, s, t, { d: .16, f: 480, g: 200, q: .6, v: .05, a: .005 }); },
  /** into hot water, and drops from the ceiling afterwards */
  yu(D, t, o, S) { const s = S(0, .35); castleHiss(D, s, t + .1, { d: 1.5, f: 520, g: 260, q: .5, v: .13, a: .18 }); castleHiss(D, s, t + .5, { d: 1.9, f: 1500, g: 900, q: .7, v: .035, a: .4 }); for (let i = 0; i < 6; i++) castleStrike(D, S(.8 * Math.random() - .4, .7), t + 1.9 + i * .9 + .5 * Math.random(), 760 + 520 * Math.random(), .024, [[1, 1, .09]], .8); },
  /** a kettle that sings, and tea into a cup */
  cha(D, t, o, S) { const s = S(.06, .2); castleHiss(D, S(-.1, .3), t, { d: 3, f: 2400, g: 2600, q: 5, v: .016, a: .8, beat: 7, slow: 6 }); castleHiss(D, s, t + .6, { d: 1.2, f: 900, g: 1900, q: 2.4, v: .05, a: .1, beat: 15, slow: 20 }); castleStrike(D, s, t + 2, 1500, .03, [[1, 1, .12], [2.6, .3, .06]]); },
  /** small bubbles in a great vat, one after another */
  awa(D, t, o, S) { for (let i = 0; i < 26; i++) { const a = t + .4 + i * .3 + .22 * Math.random(); castleStrike(D, S(.7 * Math.random() - .35, .55), a, 230 + 210 * Math.random(), .05 * (.5 + .5 * Math.random()), [[1, 1, .05], [1.5, .5, .03]], 1.1); } },
  chin(D, t, o, S) { for (let i = 0; i < 7; i++) castleStrike(D, S(Math.random() * .8 - .4, .5), t + i * .24 + .16 * Math.random(), 2100 + 1700 * Math.random(), .012, [[1, 1, .18], [2.4, .4, .09]]); },
  jo(D, t, o, S) { const s = S(.05, .2); for (const [u, v] of [[0, .22], [.13, .15], [.30, .24]]) { castleHit(D, s, 'ni', t + u, v, { rate: 1.5, cut: 1100 }); castleStrike(D, s, t + u + .008, 1180, v * .13, [[1, 1, .09], [2.3, .5, .06]]); } },
  suzume(D, t, o, S) { for (let i = 0; i < 9; i++) { const u = t + .25 + i * .31 + .2 * Math.random(), x = S(Math.random() * 1.6 - .8, .7), f = 3300 + 1300 * Math.random(); castleStrike(D, x, u, f, .012, [[1, 1, .05]]); castleStrike(D, x, u + .07, f * .86, .009, [[1, 1, .05]]); } },
  /** feet off the ground: cloth snapping, and the push of a sandal; out of the water, a gulp */
  tobu(D, t, o, S) { const k = .7 + .5 * (o.k || 0); castleHiss(D, S(0, .08), t, { d: .24, f: 520, g: 1250, q: .7, v: .085 * k, a: .03 }); castleHit(D, S(0, .08), 'kami2', t, .20 * k, { rate: .62, cut: 1300 }); },
  /** both feet on the ground again; on tiles they ring, and out of a great height the whole body is in it */
  chaku(D, t, o, S) { const k = o.k || 0, s = S(0, .10 + .1 * k); if (o.o === 1) { castleStrike(D, s, t, 410 + 60 * Math.random(), .06 + .08 * k, [[1, 1, .05], [2.7, .5, .035], [5.1, .25, .02]]); castleHit(D, s, 'ni', t, .16 + .2 * k, { rate: 1.25, cut: 1200 }); } else castleHit(D, s, 'ni', t, .20 + .34 * k, { rate: .82, cut: 420 + 500 * k }); castleHit(D, s, 'kami1', t + .01, .20 + .12 * k, { rate: .55, cut: 1100 }); castleHiss(D, s, t + .02, { d: .20 + .25 * k, f: 420, g: 180, q: .6, v: .05 + .07 * k, a: .01 }); },
  /** into the water */
  zabun(D, t, o, S) { const k = .45 + .8 * (o.k || 0); castleHiss(D, S(-.1, .22), t, { d: .5 + .5 * k, f: 1500, g: 380, q: .5, v: .17 * k, a: .012 }); castleHiss(D, S(.15, .3), t + .09, { d: .7 + .5 * k, f: 3200, g: 900, q: .6, v: .075 * k, a: .08 }); castleHit(D, S(0, .2), 'don1', t, .17 * k, { rate: .8, cut: 300 }); for (let i = 0; i < 4; i++) castleStrike(D, S(Math.random() * .6 - .3, .2), t + .25 + .13 * i + .08 * Math.random(), 420 + 380 * Math.random(), .018 * k, [[1, 1, .06]], .6); },
  /** a stroke of the arms */
  oyogi(D, t, o, S) { const s = S(o.left ? -.2 : .2, .12), k = .8 + .4 * Math.random(); castleHiss(D, s, t, { d: .5, f: 420, g: 1150, q: .6, v: .062 * k, a: .14 }); castleHiss(D, s, t + .24, { d: .34, f: 1700, g: 700, q: .9, v: .026 * k, a: .05 }); castleStrike(D, s, t + .30 + .06 * Math.random(), 380 + 160 * Math.random(), .012, [[1, 1, .07]], .55); },
  /** hands on an edge, and the scrape of feet below it */
  tsukamu(D, t, o, S) { castleHit(D, S(0, .08), 'kami2', t, .24, { rate: .8, cut: 1700 }); for (let i = 0; i < 2 + 3 * (o.k || 0); i++) castleHiss(D, S(i & 1 ? .12 : -.12, .1), t + .08 + .15 * i, { d: .12, f: 900, g: 500, q: .8, v: .045, a: .02 }); },
  /** wind past the ears of somebody running */
  hayate(D, t, o, S) { castleHiss(D, S(Math.random() * .5 - .25, .05), t, { d: 1.0, f: 340 + 120 * Math.random(), g: 620 + 260 * Math.random(), q: .5, v: .05 * (o.k || 1), a: .38 }); },
  /** a folded map shaken open */
  /** cloth parting as somebody goes in under it */
  noren(D, t, o, S) { castleHiss(D, S(.1, .14), t, { d: .34, f: 900, g: 420, q: .5, v: .10, a: .07 }); castleHiss(D, S(-.15, .14), t + .16, { d: .30, f: 700, g: 1100, q: .5, v: .06, a: .10 }); castleHit(D, S(0, .1), 'kami2', t + .05, .16, { rate: .72, cut: 2200 }); },
  kami(D, t, o, S) { [[0, .92, .50], [.07, .74, .42], [.17, 1.1, .34]].forEach(([u, r, v], i) => castleHit(D, S(i * .25 - .25, .1), 'kami' + (1 + i), t + u, v, { rate: r })); castleHiss(D, S(0, .1), t, { d: .28, f: 2600, g: 1500, q: .6, v: .05, a: .05 }); },
  /** gone, and there: a breath of wind and one small drum */
  /* a hawk leaves the arm: two or three beats of broad wings, then her voice once, higher and shorter than a kite's */
  taka(D, t, o, S) { [0, .24, .47].forEach((u, i) => castleHiss(D, S(-.1 + .2 * i, .12), t + u, { d: .20, f: 300, g: 900, q: .6, v: .20 - .045 * i, a: .05 })); castleHit(D, S(.15, .5), Math.random() < .5 ? 'tobi1' : 'tobi2', t + .62, .30, { rate: 1.16, secs: 1.25 }); },
  /** the blade: wind as it is drawn across, and steel that rings on after it */
  tachi(D, t, o, S) { const u = t + .15; castleHiss(D, S(-.5, .2), t, { d: .20, f: 900, g: 6200, q: .8, v: .26, a: .12 }); castleHiss(D, S(.3, .3), u, { d: .34, f: 5200, g: 1400, q: .7, v: .16, a: .004 }); castleStrike(D, S(.1, .6), u, 1864.7, .07, [[1, 1, 1.5], [1.51, .6, 1.1], [2.62, .35, .7], [4.1, .2, .3]]); castleHit(D, S(0, .4), 'don1', u, o.hard ? .78 : .56, { rate: .80 }); castleHit(D, S(.05, .5), 'don2', u + .02, o.hard ? .50 : .30, { rate: .72 }); if (o.hard) castleHit(D, S(-.2, .8), 'kane2', u + .03, .16, { rate: .75 }); },
  /** something very large that was not there a moment ago: a breath from under the ground, and a drum one feels more than hears */
  /* on a journey: something comes out of nowhere, a small stroke lands, one is struck, and a fire crackles */
  deru(D, t, o, S) { castleHiss(D, S(.1, .5), t, { d: .55, f: 300, g: 1500, q: 1.1, v: .12, a: .30 }); castleHit(D, S(0, .5), 'don1', t + .42, .34, { rate: .74 }); castleHit(D, S(.2, .6), 'hyo2', t + .46, .16, { rate: .62 }); },
  kiri(D, t, o, S) { castleHiss(D, S(-.3, .2), t, { d: .14, f: 1400, g: 6800, q: .9, v: .20, a: .05 }); castleStrike(D, S(.1, .4), t + .08, 2217.5, .045, [[1, 1, .6], [1.51, .5, .4], [2.62, .3, .25]]); castleHit(D, S(0, .3), 'don2', t + .08, o.hard ? .40 : .24, { rate: .84 }); if (o.hard) castleHit(D, S(.1, .4), 'shime1', t + .10, .22, { rate: .8 }); },
  itai(D, t, o, S) { castleHit(D, S(0, .3), 'don1', t, .52, { rate: .62, cut: 900 }); castleHit(D, S(-.2, .3), 'wood2', t + .02, .30, { rate: .5, cut: 1200 }); castleHiss(D, S(0, .4), t + .02, { d: .4, f: 500, g: 140, q: .8, v: .14, a: .01 }); },
  takibi(D, t, o, S) { castleHiss(D, S(0, .2), t, { d: 1.8, f: 420, g: 260, q: .5, v: .05, a: .5 }); for (let i = 0; i < 8; i++) castleHit(D, S(.6 * Math.random() - .3, .15), 'wood' + (1 + (i & 1)), t + .05 + i * .2 + .12 * Math.random(), .05 + .08 * Math.random(), { rate: 2.4 + 1.6 * Math.random(), cut: 5200 }); },
  ayakashi(D, t, o, S) { castleHiss(D, S(0, .6), t, { d: 2.6, f: 150, g: 90, q: 1.2, v: .34, a: .9, beat: 2.3, slow: 1.6 }); castleHiss(D, S(-.3, .7), t + .4, { d: 2.0, f: 620, g: 240, q: .8, v: .07, a: .8 }); castleHit(D, S(0, .6), 'don1', t + .25, .40, { rate: .58 }); castleHit(D, S(.1, .7), 'don1', t + 1.35, .52, { rate: .52 }); castleHit(D, S(.3, .9), 'kane2', t + 1.4, .08, { rate: .5 }); },
  tobu(D, t, o, S) { castleHiss(D, S(-.2, .3), t, { d: .42, f: 420, g: 1500, q: .7, v: .16, a: .16 }); castleHit(D, S(.1, .45), 'don2', t + .30, .30, { rate: 1.18 }); castleHit(D, S(.1, .5), 'suzu1', t + .34, .08); },
  /** a sliding door: the rattle along its groove, then wood on wood */
  to(D, t, o, S) { const s = S(.05, .22); castleHiss(D, s, t, { d: .36, f: 380, g: 900, v: .13, a: .05, beat: 36, slow: 21 }); castleHit(D, s, 'ni', t + .33, .26, { rate: 1.45, cut: 900 }); castleHit(D, s, 'wood2', t + .345, .10, { rate: .72 }); },
  /** a great gate on iron hinges */
  tobira(D, t, o, S) { const s = S(0, .55); castleHit(D, s, 'kishi', t, .20, { rate: .60, cut: 1500, secs: .85 }); castleHiss(D, s, t, { d: .9, f: 160, g: 90, v: .22, a: .3, beat: 13, slow: 8 }); castleHit(D, s, 'don2', t + .78, .42, { rate: .66, cut: 420 }); },
  /** the lion's teeth, right over one's head */
  kachi(D, t, o, S) { const s = S(0, .2); castleHit(D, s, 'hyo2', t, .46, { rate: .78 }); castleHit(D, s, 'wood1', t + .004, .40, { rate: .66 }); castleHit(D, s, 'ni', t, .34, { rate: 1.1, cut: 640 }); },
  /** a twist of paper with coins in it, thrown and caught */
  ohineri(D, t, o, S) { castleHit(D, S(0, .1), 'kami2', t, .26, { rate: 1.2 }); castleHiss(D, S(0, .2), t + .06, { d: .55, f: 520, g: 1300, q: .8, v: .05, a: .2 }); castleHit(D, S(.05, .25), 'zeni', t + .79, .34); castleHit(D, S(.05, .15), 'kami1', t + .79, .18, { rate: 1.3 }); },
  /** the best trick there is. o.land: when it comes down, in seconds from now. The drum runs up to it and falls with it */
  misedokoro(D, t, o, S) { const s = S(.15, .3), d = S(-.05, .45); let z = 0; for (const u of o.land || [1]) { const from = Math.max(z + .06, u - .85), n = Math.floor((u - from) / .068); for (let i = 0; i < n; i++) castleHit(D, s, i & 1 ? 'shime2' : 'shime1', t + from + i * .068, .07 + .16 * (i / n) ** 1.5, { rate: 1.06 }); castleHit(D, d, 'don1', t + u, .52); castleHit(D, s, 'shime1', t + u, .30); castleHit(D, S(.3, .6), 'chin', t + u, .06); z = u; } },
  /** three strokes on a lute */
  biwa(D, t, o, S) { if (!castleAudio.ready) return; const P = castleStage(D, D.fx); [[0, 45, .82], [.05, 52, .6], [.95, 57, .7], [1.9, 56, .5], [2.05, 52, .6]].forEach(([u, m, v], i) => castlePluck(D, P, t + u, { m, v, low: true, d: 3, vib: i === 2 })); setTimeout(() => { P.out.disconnect(); P.send.disconnect(); }, 9000); },
  /** a dog's whole greeting: a small whine, breath, and the bell at its neck */
  inu(D, t, o, S) { const s = S(.08, .12), c = D.ctx; for (const [u, d, f0, f1, f2, v] of [[0, .30, 560, 760, 600, .080], [.42, .22, 620, 820, 640, .060]]) { const w = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(); w.type = 'triangle'; l.type = 'bandpass'; l.frequency.value = 1100; l.Q.value = .8; w.frequency.setValueAtTime(f0, t + u); w.frequency.linearRampToValueAtTime(f1, t + u + d * .4); w.frequency.linearRampToValueAtTime(f2, t + u + d); g.gain.setValueAtTime(0, t + u); g.gain.linearRampToValueAtTime(v, t + u + .05); g.gain.setValueAtTime(v, t + u + d * .6); g.gain.linearRampToValueAtTime(0, t + u + d); w.connect(l); l.connect(g); g.connect(s); w.start(t + u); w.stop(t + u + d + .02); } for (let i = 0; i < 11; i++) castleHiss(D, s, t + .85 + i * .165, { d: .12, f: i & 1 ? 1700 : 1150, g: i & 1 ? 1200 : 900, q: 1.1, v: (i & 1 ? .035 : .055) * (1 - i * .05), a: .03 }); for (const u of [.02, .28, .55, .9]) castleHit(D, s, 'suzu1', t + u, .07 + .03 * Math.random(), { rate: 1.25 }); },
  /** a cat makes up its mind: one word, and then the engine starts */
  neko(D, t, o, S) { const s = S(-.06, .10), c = D.ctx, w = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(), d = .46; w.type = 'sawtooth'; l.type = 'bandpass'; l.Q.value = 2.2; w.frequency.setValueAtTime(560, t); w.frequency.linearRampToValueAtTime(790, t + .16); w.frequency.linearRampToValueAtTime(520, t + d); l.frequency.setValueAtTime(900, t); l.frequency.linearRampToValueAtTime(2100, t + .17); l.frequency.linearRampToValueAtTime(1000, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.100, t + .07); g.gain.setValueAtTime(.092, t + .26); g.gain.linearRampToValueAtTime(0, t + d); w.connect(l); l.connect(g); g.connect(s); w.start(t); w.stop(t + d + .02); castleHiss(D, s, t + .6, { d: 1.7, f: 230, g: 200, q: 1.1, v: .42, a: .35, beat: 25, slow: 23 }); castleHiss(D, s, t + 2.1, { d: 1.9, f: 210, g: 240, q: 1.1, v: .34, a: .4, beat: 23, slow: 25 }); castleHit(D, s, 'suzu1', t + .62, .06, { rate: 1.4 }); },
  /** something hot, handed over a counter: off the coals, out of a kettle, or out of the pot */
  taberu(D, t, o, S) { const s = S(.06, .14); if (o.k === 'yatai_b') { castleHiss(D, s, t, { d: 1.05, f: 620, g: 1500, q: 2.6, v: .13, a: .12, beat: 17, slow: 24 }); castleHit(D, s, 'ni', t + 1.15, .16, { rate: 1.6, cut: 1400 }); } else if (o.k === 'yatai_c') { castleHiss(D, s, t, { d: .8, f: 300, g: 460, q: 3, v: .28, a: .1, beat: 8, slow: 11 }); castleHiss(D, s, t + .55, { d: .4, f: 900, g: 500, q: 1.4, v: .08, a: .08 }); castleHit(D, s, 'ni', t + 1.0, .20, { rate: 1.25, cut: 1100 }); } else { castleHiss(D, s, t, { d: 1.2, f: 4200, g: 2800, q: .5, v: .13, a: .03, beat: 24, slow: 14 }); castleHit(D, s, 'wood2', t + .75, .09, { rate: 1.5 }); } },
  kaidan(D, t, o, S) { for (let i = 0; i < 6; i++) { const s = S(i & 1 ? .12 : -.12, .25); castleHit(D, s, 'ni', t + i * .21, .26, { rate: .92 + i * .035, cut: 620 }); if (i % 3 === 1) castleHit(D, s, 'kishi', t + i * .21, .05, { rate: 1.5, secs: .1, cut: 2200 }); } },
  hidume(D, t, o, S) { const near = o.far ? Math.max(.10, 1 / (1 + (o.far / 7) ** 2)) : 1, k = o.run ? [[0, .8], [.10, .6], [.19, 1]] : [[0, 1], [.17, .7]]; for (const [u, v] of k) castleHit(D, S(o.left ? -.1 : .1, .08), 'hizume' + (1 + Math.floor(Math.random() * 3)), t + u, (o.run ? .20 : .13) * v * near, { rate: .92 + .14 * Math.random(), cut: 2600 }); },
  /** a horse blowing through its lips, and a stamp */
  inanaki(D, t, o, S) { const s = S(.12, .2); castleHiss(D, s, t, { d: .72, f: 760, g: 380, q: 1.1, v: .30, a: .05, beat: 29, slow: 13 }); castleHiss(D, s, t, { d: .60, f: 2300, g: 1200, q: .7, v: .07, a: .04, beat: 29, slow: 13 }); castleHit(D, s, 'hizume2', t + .82, .16, { cut: 2000 }); castleHit(D, s, 'suzu1', t + .05, .05); },
  ro(D, t, o, S) { const s = S(-.12, .15); castleHit(D, s, 'kishi', t, .10, { rate: .86, secs: .5, cut: 1800 }); castleHiss(D, s, t + .15, { d: .8, f: 420, g: 1150, q: .6, v: .075, a: .32 }); castleHiss(D, s, t + .75, { d: .6, f: 900, g: 320, q: .6, v: .05, a: .1 }); },
  kishimi(D, t, o, S) { const s = S(0, .25); castleHit(D, s, 'ni', t, .30, { rate: .62, cut: 420 }); castleHit(D, s, 'kishi', t + .03, .13, { rate: .8, secs: .6, cut: 1600 }); },
  /** dice in a cup, the cup turned over, a breath, and the result */
  saikoro(D, t, o, S) { const s = S(.05, .18); for (let i = 0; i < 11; i++) castleHit(D, s, 'wood2', t + i * .062 + .02 * Math.random(), .07 + .05 * Math.random(), { rate: 1.6 + .7 * Math.random() }); castleHit(D, s, 'ni', t + .80, .46, { rate: .84, cut: 1500 }); castleHit(D, s, 'wood1', t + 1.25, .14, { rate: .9 }); if (o.won) { castleHit(D, s, 'zeni', t + 1.36, .26); castleRun(D, t + 1.4, [69, 74, 76, 81], .34, .06); } },
  /** wooden clappers: a quickening run for the curtain, or a double crack under a pose */
  ki(D, t, o, S) { if (o.short) { const s = S(.35, .3); [[0, .5], [.13, .62]].forEach(([u, v]) => { castleHit(D, s, 'hyo2', t + u, v, { rate: .80 }); castleHit(D, s, 'ni', t + u, v * .6, { rate: 1.3, cut: 900 }); }); return; } const s = S(-.3, .5); let u = 0, g = .50; castleHit(D, s, 'hyo1', t, .36); for (let i = 0; i < 15; i++) { u += g; g = Math.max(.062, g * .78); castleHit(D, s, i & 1 ? 'hyo2' : 'hyo1', t + u, .22 + .012 * i, { rate: 1 + .015 * Math.random() }); } castleHit(D, s, 'hyo1', t + u + .42, .44); },
  /** a full house: voices swell, hands come in one after another */
  kassai(D, t, o, S) { if (o.soft) { const L = [S(-.6, .3), S(-.2, .3), S(.25, .3), S(.62, .3)]; castleHit(D, S(0, .3), 'ichi', t, .26, { rate: 1.22, secs: 1.2 }); for (let i = 0; i < 44; i++) { const u = .05 + 1.9 * Math.random() ** 1.4; castleHiss(D, L[i % 4], t + u, { d: .04 + .03 * Math.random(), f: 900 + 1100 * Math.random(), q: 1.6, v: (.03 + .05 * Math.random()) * (1 - u / 2.3), a: .002 }); } return; } castleHit(D, S(0, .3), 'ichi', t, .62, { rate: 1.16, secs: 2.0 }); castleHit(D, S(.2, .3), 'ichi', t + .06, .34, { rate: 1.34, secs: 1.5 }); const L = [S(-.6, .3), S(-.2, .3), S(.25, .3), S(.62, .3)]; for (let i = 0; i < 110; i++) { const u = .12 + 2.6 * Math.random() ** 1.3; castleHiss(D, L[i % 4], t + u, { d: .045 + .03 * Math.random(), f: 850 + 1100 * Math.random(), q: 1.6, v: (.05 + .08 * Math.random()) * (1 - u / 3.1), a: .002 }); } },
  /** two fingers and a breath: up, then a long fall */
  kuchibue(D, t, o, S) { const c = D.ctx, s = S(0, .45); for (const [u, d, a, b, e] of [[0, .20, 1500, 2350, 2250], [.27, .52, 2250, 2480, 1560]]) { const w = c.createOscillator(), g = c.createGain(); w.type = 'sine'; w.frequency.setValueAtTime(a, t + u); w.frequency.linearRampToValueAtTime(b, t + u + d * .35); w.frequency.exponentialRampToValueAtTime(e, t + u + d); g.gain.setValueAtTime(0, t + u); g.gain.linearRampToValueAtTime(.085, t + u + .03); g.gain.setValueAtTime(.085, t + u + d * .7); g.gain.linearRampToValueAtTime(0, t + u + d); w.connect(g); g.connect(s); w.start(t + u); w.stop(t + u + d + .02); castleHiss(D, s, t + u, { d, f: b, g: e, q: 6, v: .05, a: .02 }); } }
};
/** a firework burst: seen first, heard a breath later */
function castleBoom(delay, kind, r, x = 40, z = 1120) {
  const A = castleAudio, D = A.desk, w = castleView.world; if (!D || !A.on || !w || A.vol <= 0) return; const p = w.E.cam.position, d = Math.hypot(x - p.x, z - p.z), a = w.c.yaw * Math.PI / 180, side = ((x - p.x) * Math.cos(a) - (z - p.z) * Math.sin(a)) / (d || 1), t = A.ctx.currentTime + Math.max(.01, delay + Math.min(.7, d / 1300)), v = .6 / (1 + d / 900), S = castleSeat(D, D.fx, D.send, side * .7, .8); setTimeout(() => S.seat.disconnect(), (delay + 9) * 1000);
  castleHit(D, S, 'doon' + (1 + (Math.round(r) % 3)), t, v * (.8 + .3 * Math.random()), { rate: .86 + .2 * Math.random(), cut: 5200 - Math.min(3600, d * 2.4) }); if (kind > 1) castleHit(D, S, 'para', t + (kind === 3 ? .95 : .5), v * .34); if (delay > 1.5 && Math.random() < .4) castleHit(D, S, 'hyuu' + (Math.random() < .5 ? 1 : 2), t - 1.55, v * .16);
}
/** What is loud by nature is played softer, so that nothing one does is louder than the loudest the music gets. `node tools/castle/listen.mjs loud` measures them all */
const CASTLE_SOFTER = { ozutsu: .33, tachi: .5, matsuri: .56, dekita: .57, taiko: .6, kippo: .63, sazukari: .65, kuchibue: .65, hayauma: .68, fune: .72, biwa: .74, koto: .75, misedokoro: .75, taisei: .61, ayakashi: .8, bonsho: .84, horagai: .86, itai: .88 };
/** One effect on the desk, live or offline. What it gives takes it off again */
function castleEffect(D, kind, t, o = {}) {
  const k = CASTLE_SOFTER[kind] ?? 1, [fx, send] = [D.fx, D.send].map(to => { const g = D.ctx.createGain(); g.gain.value = k; g.connect(to); return g; }), E = Object.assign(Object.create(D), { fx, send });
  CASTLE_EFFECTS[kind](E, t, o, (pan, wet) => castleSeat(E, fx, send, pan, wet)); return () => { fx.disconnect(); send.disconnect(); };
}
/** kind: a name from CASTLE_EFFECTS */
async function castleSound(kind, o = {}) {
  const A = castleAudio, ct = state.castleTown; if (!ct || !ct.soundOn || !(ct.volume > 0) || !CASTLE_EFFECTS[kind] || typeof window === 'undefined' || !(window.AudioContext || window.webkitAudioContext)) return; castleOpenDesk(); castleSetVolume(ct); if (!CASTLE_AT_ONCE.has(kind) && !await castleBank('oto')) return; if (A.ctx.state !== 'running') { await Promise.race([A.ctx.resume().catch(() => {}), new Promise(r => setTimeout(r, 400))]); if (A.ctx.state !== 'running') return; }
  if (CASTLE_GIVE_WAY.has(kind) && A.ctx.currentTime < (A.calling || 0)) return; const off = castleEffect(A.desk, kind, A.ctx.currentTime + .02, o); setTimeout(() => { off(); if (!A.on) A.ctx.suspend(); }, 14000);
}

// ==================== ON AND OFF ====================
function castleOpenDesk() {
  const A = castleAudio; if (A.desk) return; A.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'balanced' }); A.desk = castleDesk(A.ctx); A.desk.master.gain.value = 0;
  for (const k of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(k, () => { if (!A.on) return; castleBless(); if (A.ctx.state === 'suspended' && !document.hidden) A.ctx.resume(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!A.on) return; const P = A.piece, el = P && P.t0 ? P.deck.el : null; if (document.hidden) { A.ctx.suspend(); if (el) el.pause(); } else { castleMix(true); A.ctx.resume(); if (el) el.play().catch(() => {}); } });
}
/** a fader stands at .7 until it is moved, and there it changes nothing */
const castleLoud = v => Math.pow(Math.min(1, Math.max(0, Number(v ?? .7) || 0)) / .7, 1.5);
/** A part of the desk goes to a loudness: down at once, up in two slow steps, first a whisper and after three seconds all of it. While it is on its way, nothing that sounds in between can hurry it. anew: from nothing */
function castleLevel(g, v, t, anew = false) {
  if (v === g.goal && !anew) return; const now = anew ? 0 : g.gain.value; g.goal = v; g.gain.cancelScheduledValues(t); if (anew) g.gain.setValueAtTime(0, t);
  if (v <= now) g.gain.setTargetAtTime(v, t, .12); else { g.gain.setTargetAtTime(now + (v - now) * .2, t, .7); g.gain.setTargetAtTime(v, t + 1.2, 1); }
}
/** Who is heard now. While somebody speaks into the microphone (still) nothing is: it would be on the recording, and the AI would take it for words. While a voice of the town speaks (duck), the rest steps back. Afterwards what one does is heard at once, but the music and the air come back slowly: ears that have had a minute of silence are startled by anything else */
function castleMix(anew = false) {
  const A = castleAudio, D = A.desk; if (!D) return; const t = A.ctx.currentTime, off = A.still || A.gone, back = A.duck; D.master.gain.setTargetAtTime(off ? 0 : A.vol, t, off ? .1 : .06);
  castleLevel(D.music, off ? 0 : back ? .4 : 1, t, anew); castleLevel(D.air, off ? 0 : back ? .5 : 1, t, anew); castleLevel(D.send, back ? .5 : 1, t);
}
function castleSetVolume(ct) { const A = castleAudio, D = A.desk; A.vol = ct.soundOn ? castleLoud(ct.volume) * .88 : 0; if (D) { castleMix(); for (const [k, L] of Object.entries(D.faders)) for (const g of L) g.gain.setTargetAtTime(castleLoud(ct[k]), A.ctx.currentTime, .08); } if (A.on && A.vol > 0 && !A.timer) startCastleMusic(ct); }
async function startCastleMusic(ct) {
  const A = castleAudio; A.on = true; if (typeof window === 'undefined' || !(window.AudioContext || window.webkitAudioContext) || !ct.soundOn) return; castleOpenDesk(); const going = A.timer; A.timer ||= setInterval(castleConduct, 250); castleSetVolume(ct); A.ctx.resume().catch(() => {}); castleBless(); if (going) return; A.rest = A.ctx.currentTime + 1.2; A.want = ''; A.hayashi = Math.max(A.hayashi, A.ctx.currentTime + 60 - CASTLE_HAYASHI.every);
  if (!await castleBank('oto')) return; A.airReady = await castleBank('keshiki'); A.ready = await castleBank('gakki'); await castleBank('iwai');
}
function stopCastleMusic() {
  const A = castleAudio; A.on = false; A.theme = ''; A.room = ''; clearInterval(A.timer); A.timer = 0; if (!A.desk) return; const t = A.ctx.currentTime; if (A.piece) { castleKeepPlace(A.piece); castleFadePiece(A.desk, A.piece, .8); } A.piece = null; castleHayashiEnd(t); for (const n in A.loops) { const q = A.loops[n]; q.g.gain.setTargetAtTime(0, t, .2); setTimeout(() => { q.src.stop(); q.p.disconnect(); }, 1200); } A.loops = {}; A.calls = {}; if (A.street) { for (const q of A.street.seats.values()) { q.P.out.disconnect(); q.P.send.disconnect(); q.l.disconnect(); } A.street = null; A.desk.street.gain.setTargetAtTime(1, t, .1); } setTimeout(() => { if (!A.on) A.ctx.suspend(); }, 1600);
}
/** the town makes no sound at all while somebody speaks */
function castleShizuka(on) { castleAudio.still = Boolean(on); castleMix(); }
/** every sound goes out, for so many milliseconds */
async function castleNoSound(ms) { const A = castleAudio; A.gone = true; castleMix(); await castleWait(ms); A.gone = false; castleMix(); }
/** 'emaki' while the picture scroll unrolls, '' to go back to the town */
function castleTheme(name) { const A = castleAudio; A.theme = name || ''; A.want = ''; if (A.ctx) { castleHayashiEnd(A.ctx.currentTime); A.rest = Math.min(A.rest, A.ctx.currentTime + .6); } }
/** how loud a voice of the town is: one arrives louder than the next, and each is brought to this by what has come of it so far */
const CASTLE_VOICE = .085;
/** Somebody speaks, in front of everything else, at the loudness of the town: a player (js/30) for the voice that is coming. A child's runs faster and higher */
function castleVoice(sampleRate, child) {
  const A = castleAudio; castleOpenDesk(); if (A.ctx.state !== 'running') A.ctx.resume().catch(() => {}); castleQuiet(); const g = A.ctx.createGain(); g.gain.value = .95; g.connect(A.desk.faders.townVol[0]);
  const P = voicePlayer({ ctx: A.ctx, out: g, sampleRate: Math.round(sampleRate * (child ? 1.16 : 1)), alive: () => A.voice === P, onFirstAudio: () => castleDuck(true), onComplete: () => { if (A.voice === P) castleQuiet(); } }), push = P.push; let sum = 0, n = 0;
  P.push = x => { for (let i = 0; i + 240 <= x.length; i += 240) { let s = 0; for (let k = i; k < i + 240; k++) s += x[k] * x[k]; if (s > .01) { sum += s; n += 240; } } if (n > 2400) g.gain.setTargetAtTime(Math.max(.2, Math.min(1.4, CASTLE_VOICE / Math.sqrt(sum / n))), A.ctx.currentTime, A.duck ? .4 : .01); push(x); }; return A.voice = P;
}
/** whoever speaks falls silent, and the music comes back */
function castleQuiet() { const A = castleAudio, P = A.voice; A.voice = null; if (P) P.stop(); castleDuck(false); }
/** step back while a voice reads English aloud */
function castleDuck(on) { castleAudio.duck = Boolean(on); castleMix(); }
