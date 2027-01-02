// Somebody plays the castle town, and nothing is drawn: the page's own code (js/17 … js/34) in front of the page's own 3D town (js/castle), with a hand that walks, presses E and answers.
//   node tests/castle-play.mjs             the short visit that is part of npm test
//   node tests/castle-play.mjs doors map   only these parts of the long inspection (npm test -- --long runs them all, several at a time)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { CODE, JA, REPO, loadCastle, paperPage, read, tally } from './castle-load.mjs';
import { openWorld, unnamed } from './castle-world.mjs';
import { lot } from '../js/castle/folk.js';
import { DOORS, OPENS, doorNear, inside, unitsOf } from '../js/castle/insides.js';
import { SHOWS } from '../js/castle/shows.js';
import { HANDS } from '../js/castle/touch.js';
import { CELL, LAY, Feet } from '../js/castle/walk.js';
import { SIGHTS, outlook, sight } from '../js/castle/sights.js';
import { WALKS } from '../js/castle/main.js';
import { OTE, warp } from '../js/castle/plan.js';

const DEG = 180 / Math.PI, FPS = 20, round = v => Math.round(v * 10) / 10, near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), soon = () => new Promise(r => setTimeout(r, 1));

/** a player with the page open: `w` the town, `X` the page's functions, `me` whoever walks about */
export class Player {
  static async open() {
    const p = new Player(), page = paperPage(); p.page = page; Object.assign(p, loadCastle({ document: page.document, setTimeout: (f, ms = 0) => setTimeout(f, ms / 50) }, ['04-speech-coach.js', '32-prompter.js']));   // the page waits for its curtains; nobody watches here. Whoever asks for a story says what will help while it is told, and js/32 knows that
    const w = p.w = await openWorld(), V = p.V = p.X.castleView; await w.rooms.load(); Object.assign(V, { world: w, on: true, built: true }); w.lead = p.X.castleBestHouse; p.ctx.castleClock = () => 12;      // the town asks the clock every twenty seconds, and after dark only four in ten people are about
    const wires = /w\.on = (\{.*?\}); w\.canvas/.exec(CODE['20-castle-ui.js']); assert(wires, 'js/20 no longer tells the town whom to call'); p.ctx.town = w; vm.runInContext(`town.on = ((w, V) => (${wires[1]}))(town, castleView)`, p.ctx); return p;
  }
  /** the town after n practices, at noon unless told otherwise */
  town(n, hour = 12) { const { w, X, V } = this; if (w.walk) X.castleWalkEnd(); this.n = n; this.ct = this.live(n); this.ct.soundOn = false; w.festival = false; w.setHour(hour, true); this.count = w.apply({ ...X.castleWorldState(this.ct), ships: X.castleFleetList(this.ct) }, { animate: false }); V.shown.pop = this.count.pop; return this; }
  get me() { return this.w.walk; }
  get items() { return [...this.w.town.items.values()]; }
  /** come down from the sky, to a named place, a plot or [x, z] */
  down(to, yaw) { const ok = this.X.castleWalk(to, yaw); this.w.mix = null; return ok; }
  /** be exactly here, looking this way (0 is north, 90 west) */
  stand(x, z, yaw, y) { const s = this.me, F = s.feet; Object.assign(s, { x, z, goal: null, v: [0, 0], yaw, gy: yaw, bd: 0, stuck: 0 }); F.gather(x, z); s.y = s.h = y ?? Math.max(this.w.town.works.floor(x, z), F.planks(x, z)); this.w.mix = null; this.w.touch.at = 0; }
  face(x, z) { const s = this.me; s.yaw = s.gy = Math.atan2(s.x - x, s.z - z) * DEG; }
  wait(secs) { this.w.run(secs, FPS); }
  /** hold keys down for a while, or until something has happened */
  press(keys, secs, until) { const w = this.w; for (const k of keys.split(' ')) w.keys.add(k); let t = 0; while (t < secs && !(until && until())) { w.run(1 / FPS, FPS); t += 1 / FPS; } w.keys.clear(); return t; }
  /** press on the ground at a point and wait for one's feet to get there */
  goTo(x, z, secs = 12) { const s = this.me; s.go({ x, z }); let t = 0; while (s.goal && t < secs) { this.w.run(1 / FPS, FPS); t += 1 / FPS; } return Math.hypot(s.x - x, s.z - z); }
  /** the words over the E key, '' when there are none */
  get label() { const el = this.page.el('castle-act'); return el.hidden ? '' : el.querySelector('span').textContent; }
  async act() { this.X.castleAct(); while (this.V.fading) await soon(); }
  /** what stands in the frame of a conversation */
  get talk() { const h = this.page.el('castle-chat').innerHTML, text = t => t.replace(/<[^>]*>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim(), one = re => text((re.exec(h) || ['', ''])[1]); return { who: one(/<header><b>(.*?)<\/b>/), rank: one(/<\/b><span[^>]*>(.*?)<\/span>/), line: one(/<p class="ct-chat-line">(.*?)<\/p>/), picks: [...h.matchAll(/<button type="button" data-act="say" data-id="([^"]*)" class="[^"]*" style[^>]*>.*?<span>(.*?)<\/span>/g)].map(m => [m[1], text(m[2])]) }; }
  /** where a person is now, and the way they face: [x, y, z] with yaw 0 looking south, as models do */
  at(p) { const q = this.w.people.at(p); return { x: q[0], y: q[1], z: q[2], yaw: p.yaw ?? Math.atan2(p.b[0] - p.a[0], p.b[2] - p.a[2]) }; }
  /** can a body stand here? the height of its feet, or null */
  room(x, z) { const F = this.me.feet; F.gather(x, z); return F.step(x, z, Math.max(this.w.inner ? this.w.inner.y : this.w.town.works.floor(x, z), this.w.inner ? -99 : F.planks(x, z)), 1, 0); }
  /** the places before a door where one can stand, the nearest to a comfortable step away first: [x, z, height, and the point to look at] */
  doorsteps(it, unit) { const d = DOORS[it.m], s = it.s || 1, c = Math.cos(it.rot || 0), n = Math.sin(it.rot || 0), U = unit ?? d.x, at = (u, v) => [it.x + s * c * (U + u) + n * (s * d.f + v), it.z - s * n * (U + u) + c * (s * d.f + v)], o = []; for (const v of [1.2, .8, 1.7, 2.3, 3, 4, 5, 6.2]) if (v < Math.max(2.4, d.r * .95)) for (const u of [0, .6, -.6, 1.2, -1.2, 1.8, -1.8]) { const [x, z] = at(u, v), y = this.room(x, z); if (y !== null) o.push([x, z, y, ...at(u * .5, -.6)]); } return o; }
  /** go in as a player does: with E on the doorstep, or on one's own feet where the front stands open. '' when it worked, otherwise what was in the way */
  async enter(it, unit) {
    const w = this.w, s = this.me, said = new Set(), L = this.doorsteps(it, unit); if (!L.length) return 'there is nowhere to stand before the door';
    for (const [x, z, y, X, Z] of L.slice(0, 16)) {
      this.stand(x, z, 0, y); this.face(X, Z); w.rooms.around(0, true); const h = [...w.rooms.homes.values()].find(q => q.hide === it && (unit === undefined || Math.abs(q.tag.u - unit) < .1));
      if (h) { const [a, b] = w.rooms.way(h); s.go(a, b); for (let t = 0; t < 5 && s.goal && w.room !== h; t += .1) this.wait(.1); this.wait(.3); if (w.room === h) return ''; said.add(`the way in ends at ${round(s.x)}, ${round(s.z)}`); continue; }
      this.wait(.1); said.add(`E says “${this.label}”`); if (!/に入る$/.test(this.label) || this.V.reach.it !== it) continue; await this.act(); this.wait(.6); return w.room && w.room.tag.item === it ? '' : 'E leads nowhere';
    }
    return [...said].slice(0, 4).join(', ');
  }
  /** and out again */
  async leave() {
    const w = this.w, s = this.me, R = w.room; if (R.open) { const [a, b] = w.rooms.way(R); s.go(b, a); for (let t = 0; t < 6 && w.room === R && s.goal; t += .1) this.wait(.1); return w.room === R ? `the way out ends at ${round(s.x)}, ${round(s.z)}` : ''; }
    s.yaw = s.gy = (R.rot + Math.PI) * DEG + 180; for (let i = 0; i < 6 && this.label !== '外へ出る'; i++) { this.wait(.1); if (i > 1) s.gy = s.yaw += 60; } if (this.label !== '外へ出る') return `no way out: E says “${this.label}”`; await this.act(); this.wait(.2); return w.room ? 'E does not lead out' : '';
  }
  /** walk up to somebody until E offers to talk to them (or to do `what`). '' when it worked */
  meet(q, what = /に話しかける$/) {
    const w = this.w, inn = w.room && !w.room.open, a = this.at(q), said = new Set(), who = () => { const r = this.V.reach; return r && r.p && (r.p.of || r.p) === (q.of || q); };
    for (const r of [1.7, 1.3, 2.1, 2.5]) for (const t of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const b = this.at(q), x = b.x + Math.sin(a.yaw + t) * r, z = b.z + Math.cos(a.yaw + t) * r, y = this.room(x, z); if (y === null || Math.abs(y - b.y) > 1.3) continue; this.stand(x, z, 0, y); this.face(b.x, b.z); this.wait(.1); if (what.test(this.label) && who()) return ''; said.add(this.label); }
    return `${q.m} at ${round(a.x)}, ${round(a.z)}${inn ? ' indoors' : ''}: E says ${[...said].slice(0, 4).map(t => `“${t}”`).join(', ') || 'nothing, as there is nowhere to stand'}`;
  }
}

// ==================== FEET ====================
/** the town from above, cut into squares of 8 m that each know what stands in them. There feet need not look through a whole street to take a step. free() gives them back to the walker */
export class Plan {
  constructor(p, x0, z0, x1, z1) {
    const F = this.F = p.me.feet, Q = this.Q = 8; Object.assign(this, { w: p.w, x0, z0, x1, z1, nz: Math.ceil((z1 - z0) / Q), nx: Math.ceil((x1 - x0) / Q), none: [[], []] }); F.take(x0, z0, x1, z1); const A = this.A = new Array(this.nx * this.nz), cl = (v, n) => Math.max(0, Math.min(n - 1, v));
    const put = (k, v, a, b, c, d) => { for (let i = cl(Math.floor((a - x0) / Q), this.nx), I = cl(Math.floor((c - x0) / Q), this.nx); i <= I; i++) for (let j = cl(Math.floor((b - z0) / Q), this.nz), J = cl(Math.floor((d - z0) / Q), this.nz); j <= J; j++) (A[i * this.nz + j] ||= [[], []])[k].push(v); };
    for (const g of F.near) { const [G, X, Z, , s, c, n] = g, P = [[G.x0, G.z0], [G.x0 + G.w * .3, G.z0], [G.x0, G.z0 + G.h * .3], [G.x0 + G.w * .3, G.z0 + G.h * .3]].map(([u, v]) => [X + s * (c * u + n * v), Z + s * (c * v - n * u)]), U = P.map(q => q[0]), V = P.map(q => q[1]); put(0, g, Math.min(...U) - 1.6, Math.min(...V) - 1.6, Math.max(...U) + 1.6, Math.max(...V) + 1.6); }
    for (const t of F.trees) { const r = t[2] + 2; put(1, t, t[0] - r, t[1] - r, t[0] + r, t[1] + r); } F.homes = []; F.gather = (x, z) => this.at(x, z);
  }
  at(x, z) { const q = this.A[Math.floor((x - this.x0) / this.Q) * this.nz + Math.floor((z - this.z0) / this.Q)] || this.none; this.F.near = q[0]; this.F.trees = q[1]; }
  free() { delete this.F.gather; this.F.items = null; this.F.at = [1e9, 1e9]; }
  has(x, z) { return x > this.x0 && x < this.x1 && z > this.z0 && z < this.z1; }
  ground(x, z) { this.at(x, z); return Math.max(this.w.town.works.floor(x, z), this.F.planks(x, z)); }
  /** the height one stands at here, or null */
  stand(x, z) { return this.F.step(x, z, this.ground(x, z), 1, 0); }
  /** in paces of 12 cm from point to point as far as the feet will go: { x, z, y, leg: the point they were on the way to, all: did they get to the end } */
  pace(points, y) {
    let [x, z] = points[0], leg = 0; y ??= this.stand(x, z); if (y === null) return { x, z, y, leg, all: false }; for (const [X, Z] of points.slice(1)) { leg++; const L = Math.hypot(X - x, Z - z), n = Math.max(1, Math.ceil(L / .12)), ux = (X - x) / L, uz = (Z - z) / L; let a = x, b = z; for (let i = 1; i <= n; i++) { const u = x + (X - x) * i / n, v = z + (Z - z) * i / n; this.at(u, v); const q = this.F.step(u, v, y, ux, uz); if (q === null) return { x: a, z: b, y, leg, all: false }; a = u; b = v; y = q; } x = X; z = Z; } return { x, z, y, leg, all: true };
  }
  /** look for a way from x, z on one's own feet, 40 cm at a time, until done(x, z, y) says one is there; first in the direction of `to`, when there is one. Gives where that was, and how many places were tried */
  seek(x, z, done, { to, S = .4, most = 6e5, y } = {}) {
    y ??= this.stand(x, z); if (y === null) return { found: false, n: 0, x, z }; const seen = new Map(), key = (i, j) => i * 40009 + j, rank = to ? (i, j) => Math.hypot(x + i * S - to[0], z + j * S - to[1]) : () => 0, B = []; let n = 0, low = 0, best = { r: 1e9 };
    const put = (i, j, h) => { const r = Math.floor(rank(i, j)); seen.set(key(i, j), h); (B[r] ||= []).push([i, j, h]); if (r < low) low = r; }; put(0, 0, y);
    while (n < most) { while (low < B.length && !(B[low] && B[low].length)) low++; if (low >= B.length) break; const [i, j, h] = to ? B[low].pop() : B[low][n], X = x + i * S, Z = z + j * S; n++; if (low < best.r) best = { r: low, x: X, z: Z, y: h }; if (done(X, Z, h)) return { found: true, n, x: X, z: Z, y: h, seen };
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (seen.has(key(i + a, j + b)) || !this.has(X + a * S, Z + b * S)) continue; let q = h; for (let t = 1; t <= 4 && q !== null; t++) { const u = X + a * S * t / 4, v = Z + b * S * t / 4; this.at(u, v); q = this.F.step(u, v, q, a, b); } if (q !== null) put(i + a, j + b, q); }
      if (!to && n >= B[0].length) break; }
    return { found: false, n, seen, far: n >= most, x: best.x, z: best.z, y: best.y };
  }
}

// ==================== WHAT IS LOOKED AT ====================
const list = (L, n = 6) => L.slice(0, n).join('\n') + (L.length > n ? `\n… and ${L.length - n} more` : ''), none = (L, what, n) => assert(!L.length, `${what}: ${L.length}\n${list(L, n)}`), spread = (L, n) => L.length <= n ? L : Array.from({ length: n }, (_, i) => L[Math.floor((i + .5) / n * L.length)]), by = (L, f) => { const m = new Map(); for (const v of L) { const k = f(v); (m.get(k) || m.set(k, []).get(k)).push(v); } return m; };
/** the page that shows the town to strangers (castle/index.html): what it points to is there, every line is there in both languages, and its numbers are the game's own */
function shown(p) {
  const html = read('castle/index.html'), site = 'https://sakoryota.github.io/story-bank/', files = [...html.matchAll(/\b(src|srcset|poster|href|content|url)(?:="|\(")([^"]+)"/g)].filter(([, at, f]) => f.startsWith(site) || at !== 'content' && /^[.\w-]+(\/|\.\w+$)/.test(f)).map(([, , f]) => f.startsWith(site) ? f.slice(site.length) : path.posix.normalize('castle/' + f)).map(f => f.replace(/[?#].*/, ''));
  none([...new Set(files)].filter(f => !fs.existsSync(path.join(REPO, f || '.'))), 'The page points to what is not there'); assert(files.length > 15, `Only ${files.length} files were found on the page`);
  const pairs = [...html.matchAll(/<span lang="en">(.*?)<\/span><span lang="ja">(.*?)<\/span>/g)]; assert.equal(pairs.length, html.split('<span lang="').slice(1).length / 2, 'A line of the page is there in one language only'); none(pairs.filter(([, en, ja]) => JA.test(en) || !JA.test(ja)).map(m => m[1]), 'A line of the page in the wrong language');
  for (const t of JSON.parse(/id="towns">(.*?)<\/script>/.exec(html)[1])) { p.town(t.told); assert.deepEqual({ told: t.told, houses: p.count.houses, people: p.count.pop }, t, `The page has another town after ${t.told} answers than the game`); }
  const { X } = p, quiet = +/quiet: (\d+)/.exec(read('js/32-prompter.js'))[1]; assert.deepEqual([X.CASTLE_SPOKEN.step, quiet, Object.keys(X.CASTLE_SCORES).length], [10, 4, 24], 'The page still says ten seconds, four seconds and twenty-four pieces');
  return `${pairs.length} lines in two languages, ${new Set(files).size} files and five towns are as the game has them`;
}

/** half the width of a body */
const girth = m => /^q_tori/.test(m) ? .12 : /^q_/.test(m) ? .17 : /kodomo/.test(m) ? .19 : .23;

/** everything the town is made of has a shape, every stall and mat a show needs is there, and nobody stands inside anybody else */
function stands(p) {
  const { w } = p, L = p.items, M = w.L.man.models, kinds = [...new Set(L.map(i => i.m))]; none(kinds.filter(m => !(w.L.geo[m] && w.L.geo[m][0].index.count > 3)), 'Things without a shape');
  none(w.town.now.fairs.map(f => f.kind === 'yatai' ? f.k : SHOWS[f.kind]?.prop ? f.k + '|' + SHOWS[f.kind].prop[0] : null).filter(k => k && !w.town.items.has(k)), 'Shows whose stall or mat was left at home');
  let n = 0; const bad = []; for (const hour of [21, 12]) { w.setHour(hour, true); const A = w.people.list.filter(q => !(q.sp > .01) && !q.hide && !M[q.m].horse && !/^(u_|p_shishi)/.test(q.m)).map(q => ({ ...p.at(q), m: q.m })).sort((a, b) => a.x - b.x); n = A.length; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length && A[j].x - A[i].x < .5; j++) if (Math.abs(A[i].y - A[j].y) < 1 && near(A[i], A[j]) < girth(A[i].m) + girth(A[j].m) - .02) bad.push(`${A[i].m} and ${A[j].m} are ${near(A[i], A[j]).toFixed(2)} m apart at ${round(A[i].x)}, ${round(A[i].z)}, ${hour} o'clock`); }
  none(bad, 'People inside one another'); return `${p.n} practices: ${p.count.houses} houses, ${p.count.pop} people, ${L.length} things of ${kinds.length} kinds, all of them there and ${n} people standing about, none inside another`;
}

/** feet that walk, run, turn and stop when they are told to */
function strolls(p) {
  const { w } = p; assert(p.down('ote'), 'Nobody can be set down in the main street'); const s = p.me, a = { x: s.x, z: s.z }; p.press('w', 2); const b = { x: s.x, z: s.z }, walked = near(a, b); assert(walked > 5 && walked < 8, `W for two seconds takes one ${walked.toFixed(1)} m`); assert(b.z < a.z - 4, 'From the main street the way ahead leads to the castle');
  p.press('w shift', 2); const run = near(b, s); assert(run > 13, `Running for two seconds takes one ${run.toFixed(1)} m`); p.wait(.8); const c = { x: s.x, z: s.z }; p.wait(.5); assert(near(c, s) < .02, 'The feet go on after the keys are let go'); p.press('arrowleft', .5); assert(Math.abs(s.gy - 46) < 6, `Half a second of ← turns one ${Math.round(s.gy)}°`); let back = 0; for (let i = 0; i < 4 && back < 1.5; i++) { if (i) p.press('arrowleft', 1); const d = { x: s.x, z: s.z }; p.press('s', 1); back = near(d, s); } /* somebody may be standing behind one's back */ assert(back > 1.5 && back < 5, `S for a second steps back ${back.toFixed(1)} m`); assert(!w.room, 'Still in the street'); return `One walks ${walked.toFixed(1)} m and runs ${run.toFixed(1)} m in two seconds, turns, steps back and stops`;
}

/** One picture is laid over the last, so it has to know where whoever is led stood in it (People.stir in js/castle/life.js). When that was guessed from pace and heading, the face of whoever walked came out smeared */
function traced(p) {
  const { w } = p; p.down('ote'); const m = p.me.me, most = [0, 0, 0]; let n = 0; p.wait(.2);
  for (const [keys, pictures] of [['w', 50], ['w shift', 70], ['w shift arrowleft', 40], ['s', 40]]) { for (const k of keys.split(' ')) w.keys.add(k); for (let i = 0; i < pictures; i++, n++) { const o = { ...m }; w.run(1 / 60); const d = m.did, turn = m.yaw - o.yaw, real = [m.x - o.x, m.y - o.y, m.z - o.z, m.st - o.st, turn - Math.PI * 2 * Math.round(turn / Math.PI / 2)]; real.forEach((v, k) => assert(Math.abs(v - d[k]) < 1e-9, `${keys}, picture ${i}: ${['x', 'y', 'z', 'the stride', 'the turn'][k]} went ${v.toFixed(4)} on and the picture is told ${d[k].toFixed(4)}`)); [1, 3, 4].forEach((k, j) => { most[j] = Math.max(most[j], Math.abs(real[k])); }); } w.keys.clear(); }
  assert(most[0] > .001 && most[1] > .2 && most[2] > .02, 'No slope, run or turn was on the way: ' + most.map(v => v.toFixed(3))); p.stand(20, 520, 0); w.run(1 / 60); assert(m.did.every(v => !v), 'Put down somewhere else, one seems to have flown there');
  /* whoever gives thanks bows deeply, and what the shader reads of it (iD.z) is how much deeper than in the last picture */ p.down('ote'); const q = [...w.people.list].sort((a, b) => near(p.at(a), p.me) - near(p.at(b), p.me)).slice(0, 40).find(a => /^p_(chonin|onna|samurai)$/.test(a.m) && !a.mute && !p.meet(a)); assert(q, 'Nobody to talk to in the main street'); p.X.castleTalkTo(q); p.wait(1.5); const b = w.chat.q; let deep = 0, was = Math.max(0, -b.go); w.nod(.5);
  for (let i = 0; i < 150; i++) { w.run(1 / 60); const a = new Float32Array(16); w.people.lead({ n: 0, cap: 1, a }, b); const now = Math.max(0, -b.go), told = (a[14] % 2 - 1) / 4; assert(Math.abs(told - (now - was)) < 1e-4, `In picture ${i} somebody bows ${(now - was).toFixed(4)} deeper, and ${told.toFixed(4)} is told`); assert.equal(Math.floor(a[14] / 2), 0, 'Whoever bows fades'); deep = Math.max(deep, Math.abs(told)); was = now; } assert(deep > .008, `Nobody bowed: ${deep}`); p.X.castleTalkEnd(); p.wait(.5);
  return `Over ${n} pictures the last step is told as it was, up to ${(most[0] * 1000).toFixed(0)} mm of slope in one, and every bow`;
}

/** what stands behind the houses is left out of the picture (js/castle/skyline.js). Whatever is left out has to be out of sight by the true shape of the houses as well: on its way from the eye to the top of the thing the look runs into a wall or a roof */
function behind(p) {
  const { w } = p, S = w.skyline, M = w.L.man.models, bad = [], C = 24, near_ = new Map(); let hid = 0, all = 0, looks = 0; p.down('ote'); const F = w.walk.feet;
  for (const i of w.town.items.values()) { const g = (i.g ?? 1) === 1 && !M[i.m].person && F.model(i.m); if (!g) continue; const r = M[i.m].r * (i.s || 1); for (let a = Math.floor((i.x - r) / C); a <= (i.x + r) / C; a++) for (let b = Math.floor((i.z - r) / C); b <= (i.z + r) / C; b++) { const k = a * 4096 + b; (near_.get(k) || near_.set(k, []).get(k)).push([i, g]); } }
  const wall = (x, y, z) => (near_.get(Math.floor(x / C) * 4096 + Math.floor(z / C)) || []).some(([i, g]) => { const s = i.s || 1, c = Math.cos(i.rot || 0), n = Math.sin(i.rot || 0), dx = x - i.x, dz = z - i.z, a = Math.floor(((c * dx - n * dz) / s - g.x0) / CELL), b = Math.floor(((n * dx + c * dz) / s - g.z0) / CELL), l = Math.floor(((y - i.y) / s - g.low) / LAY); return a >= 0 && b >= 0 && a < g.w && b < g.h && l >= 0 && l < 32 && g.bits[b * g.w + a] >>> l & 1; });
  for (const at of ['ote', 'tera', 'minato', 'kawa']) for (const yaw of [0, 70, 190]) { if (!p.down(at, yaw)) continue; p.wait(1); assert(S.on, 'Down in the street nothing is left out'); looks++; const e = w.E.cam.position, L = [...w.town.items.values()].filter(i => !i.off && Math.hypot(i.x - e.x, i.z - e.z) < 180 && (i.x - e.x) * S.fx + (i.z - e.z) * S.fz > 0); all += L.length;
    const H = L.filter(i => { const m = M[i.m], s = i.s || 1; return S.hides(i.x, i.y + m.max[1] * s + .4, i.z, m.r * s + .4); }); hid += H.length; for (let k = 0; k < H.length; k += Math.ceil(H.length / 50)) { const i = H[k], m = M[i.m], s = i.s || 1, d = Math.hypot(i.x - e.x, i.z - e.z), ux = (i.x - e.x) / d, uz = (i.z - e.z) / d, y = i.y + m.max[1] * s; for (const o of [-1, 0, 1]) { const X = i.x - uz * o * m.r * s, Z = i.z + ux * o * m.r * s; let t = 1; while (t < d && !wall(e.x + (X - e.x) * t / d, e.y + (y - e.y) * t / d, e.z + (Z - e.z) * t / d)) t += .1; if (t >= d) { bad.push(`${i.m} at ${round(i.x)}, ${round(i.z)}, seen from ${round(e.x)}, ${round(e.z)}`); break; } } } }
  none(bad, 'Left out of the picture although nothing stands before it'); assert(all < 1000 || hid > all * .08, `Of ${all} things ahead only ${hid} are left out`);      /* a town of a few houses has no rows for things to hide behind */ return `From ${looks} places ${hid} of ${all} things ahead stand behind the houses and are not drawn, each of them out of sight`;
}

/** whoever walks before our eyes has a body: everybody ahead who stands behind no house and is not fading at the camera is on one of the lists that are drawn, and not only on those for shadows */
function bodies(p) {
  const { w } = p, P = w.people, S = w.skyline, M = w.L.man.models, bad = [], drawn = new Set(), put = P.put, lists = new Set(Object.values(P.B).flatMap(b => [...b.main, ...(b.hero?.all || []), ...(b.mid?.all || [])])); let seen = 0, looks = 0;
  P.put = (l, q) => { if (lists.has(l)) drawn.add(q); return put.call(P, l, q); };
  try { for (const at of ['ote', 'minato', 'tera', [-46, 372]]) for (const yaw of [0, 120, 240]) { if (!p.down(at, yaw)) continue; p.wait(1.5); looks++; drawn.clear(); P.dirty = true; P.update(0); const e = w.E.cam.position;
    for (const q of P.list) { if (q.held || q.gone > 0) continue; const [x, y, z] = P.at(q), d = Math.hypot(x - e.x, z - e.z), m = M[q.m]; if (d < 3 || d > 50 || (x - e.x) * S.fx + (z - e.z) * S.fz < .92 * d || S.on && !S.indoors(x, z) && S.hides(x, y + m.max[1] * q.s + .3, z, m.r * q.s + .3)) continue; seen++; if (!drawn.has(q)) bad.push(`${q.m} at ${round(x)}, ${round(z)}, ${round(d)} m before ${round(e.x)}, ${round(e.z)}`); } } } finally { delete P.put; }
  none(bad, 'In plain view and not drawn'); assert(seen > 30, `Only ${seen} people in plain view from ${looks} places`); return `From ${looks} places ${seen} people walk or stand in plain view, and every one of them is drawn`;
}

/** every person can be spoken with: who they are, what they say, what can be answered, and all of it in English too */
async function speaks(p, q, at, bad, rest = true) {
  const { X, w } = p, titles = p.ctx.state.stories.map(s => s.title), en = t => { if (!t || !JA.test(t)) return; let e = X.castleEn(t); for (const k of titles) e = e.replaceAll(k, ''); if (!e || JA.test(e)) bad.push(`${at}: no English for “${t}”`); }, say = why => bad.push(`${at}: ${why}`);
  en(p.label); await p.act(); const T = p.talk; if (!p.V.talk) { say('E starts no talk'); return; } if (!T.who || !T.rank || !T.line || T.picks.at(-1)?.[0] !== 'bye' || T.picks.length < 2) say(`the talk begins with ${JSON.stringify(T)}`); en(T.rank); en(T.line); assert(w.chat && w.chat.q, 'Nobody turns to face one');
  if (rest) for (const [id, text] of T.picks) { en(text); if (/^(bye|play|stage|coin)$/.test(id)) continue; X.castleTalkStep(id); const U = p.talk; if (!U.picks.length || !U.line && U.picks.length < 2) say(`“${text}” leads to ${JSON.stringify(U)}`); en(U.line); for (const o of U.picks) en(o[1]); X.castleTalkStep('top'); if (p.talk.picks.length < 2) { say(`no way back from “${text}”`); break; } }
  X.castleTalkStep('bye'); for (let t = 0; t < 2.5 && w.chat; t += .1) p.wait(.1); if (w.chat || p.V.talk || p.talk.line) { say('the talk does not end'); X.castleTalkEnd(); p.wait(2); } return T;
}


/** through every gate, from 4.5 m before it to 4.5 m behind it, somewhere between its posts. A gate that stands in the sea is for boats, the way straight through */
/** the way to the shrine is looked at where its gates stand, from the first one to the last */
function row(p) {
  const w = p.w, st = w.town.st, bad = []; for (const n of [1, 8, 24, 60, 90, 91, 224, 448]) { w.apply({ ...st, yashiro: Math.max(1, st.yashiro), gates: n }, { animate: false }); const s = w.sight('sando'), L = [...w.town.items.values()].filter(i => i.gate !== undefined), d = Math.min(...L.map(i => Math.hypot(i.x - s.x, i.z - s.z))); if (L.length !== n || !(d < 34) || !(s.dist > 20 && s.dist < 260)) bad.push(`${n} gates: ${L.length} stand, the nearest ${d.toFixed(0)} m from the middle of the view, ${s.dist.toFixed(0)} m off`); }
  w.apply(st, { animate: false }); none(bad, 'The gates are not in their own view'); return 'the first gate and the last are in the view of the way to the shrine';
}
/** pointing at a great work from the sky finds it, and pointing past it does not */
function pointing(p) {
  const w = p.w, st = w.town.st, bad = []; w.unwalk(); w.apply({ ...st, tier: 5, yashiro: 3, umi: 3, daito: 3 }, { animate: false });
  for (const [view, head, model, up] of [['kin', 'te', 'tenshu', .5], ['daito', 'gr', 'daito', .5], ['oki', 'un', 'otorii', .9], ['yashiro', 'ys', 'roumon', .7]]) {
    w.cut(w.sight(view)); w.run(.1); w.E.cam.updateMatrixWorld(); const i = [...w.town.items.values()].find(i => String(i.k).startsWith(head) && i.m.startsWith(model)), q = w.project(i.x, i.y + w.L.man.models[i.m].max[1] * up, i.z), hit = w.great(q.x, q.y), sky = w.great(q.x, 2); if (!hit || !hit.k.startsWith(head)) bad.push(`${view}: ${hit ? hit.k : 'nothing'} where ${i.m} stands`); if (sky) bad.push(`${view}: ${sky.k} up in the sky`);
  }
  w.apply(st, { animate: false }); none(bad, 'Pointing at a great work'); return 'the keep, the pagoda, the gate in the sea and the shrine answer when pointed at';
}
function gates(p) {
  const P = new Plan(p, -1100, -900, 1100, 1100), G = p.items.filter(i => /mon$|torii|kido/.test(i.m) && !/tamon|hoshimono/.test(i.m)), bad = [];
  let sea = 0; for (const it of G) { const c = Math.cos(it.rot || 0), n = Math.sin(it.rot || 0), at = (u, v) => [it.x + c * u + n * v, it.z - n * u + c * v]; let far = -9;
    if (p.w.town.works.floor(it.x, it.z) < -.55) { sea++; for (let v = -8; v <= 8; v += .5) if (!p.w.sail.free_(...at(0, v), (it.rot || 0) + Math.PI)) { bad.push(`${it.m} ${it.k} at ${round(it.x)}, ${round(it.z)}: the boat is stopped ${v} m from it`); break; } continue; }
    if ([0, .4, -.4, .8, -.8, 1.2, -1.2, 1.6, -1.6, 2, -2, 2.6, -2.6, 3.2, -3.2].some(u => { const r = P.pace([at(u, 4.5), at(u, -4.5)]); far = Math.max(far, -(n * (r.x - it.x) + c * (r.z - it.z))); return r.all; })) continue; bad.push(`${it.m} ${it.k} at ${round(it.x)}, ${round(it.z)}: feet stop ${Math.abs(far).toFixed(1)} m ${far < 0 ? 'before' : 'behind'} it`); }
  P.free(); none(bad, 'Gates nobody can walk through'); assert(G.length > 60, `Only ${G.length} gates stand in the town`); return `${p.n} practices: ${G.length} gates of ${new Set(G.map(i => i.m)).size} kinds let one through${sea ? `, ${sea} of them by boat` : ''}`;
}

/** on one's own feet from the main street to where E offers to go in */
function wayTo(p, P, it, from = [20, 640]) {
  const d = DOORS[it.m], a = it.rot || 0, q = { x: it.x + Math.sin(a) * d.f, z: it.z + Math.cos(a) * d.f }, r = P.seek(...from, (x, z, y) => { const o = doorNear(it, x, z); return o.front && o.d < d.r * (it.s || 1) * .92 && Math.abs(it.y - y) < (d.y || 0) + 2.4; }, { to: [q.x, q.z], S: .5 }); if (!r.found) return `${it.m} at ${round(it.x)}, ${round(it.z)}: the way there ends at ${round(r.x)}, ${round(r.z)}`;
  P.free(); p.stand(r.x, r.z, 0, r.y); const o = doorNear(it, r.x, r.z); p.face(o.x, o.z); p.wait(.1); return /に入る$/.test(p.label) && p.V.reach.it === it ? '' : `${it.m} at ${round(it.x)}, ${round(it.z)}: at ${round(r.x)}, ${round(r.z)} E says “${p.label}”`;
}
/** up to the castle as it is by now: over its moats, through its gates and up its steps */
function castleWays(p) {
  const goals = p.items.filter(i => /^(tenshu|goten)$/.test(i.k)), bad = []; assert(goals.some(i => i.k === 'tenshu'), 'There is no keep'); for (const it of goals) { const P = new Plan(p, -420, -300, 420, 700), why = wayTo(p, P, it); P.free(); if (why) bad.push(why); } none(bad, 'One cannot walk up from the main street'); return `${p.n} practices: one can walk from the main street up to the door of ${goals.map(i => i.k === 'tenshu' ? 'the keep' : 'the palace').join(' and ')}`;
}
/** the rider with good news (js/castle/courier.js): on the road, through nobody and nothing, up towards the castle, and in sight of whoever watches */
function courier(p) {
  const { w } = p; if (w.walk) p.X.castleWalkEnd(); const secs = w.herald(), C = w.courier, F = new Feet(w); assert(secs > 5, 'No horse gets through the main street'); F.loose = F.big = true; const me = C.me, z0 = me.z; let seen = 0, all = 0, turn = 0, yaw = me.yaw;
  for (let t = 0; t < secs + 1.8; t += 1 / FPS) {
    p.wait(1 / FPS); const by = me.yaw - yaw; turn = Math.max(turn, Math.abs(Math.atan2(Math.sin(by), Math.cos(by))) * DEG * FPS); yaw = me.yaw; F.square(me.x, me.z); assert(!F.probe(me.x, me.z, me.y + .1)[1], `He rides into something at ${round(me.x)}, ${round(me.z)}`); let off = 99; for (let z = me.z - 6; z < me.z + 6; z += .5) { const [X, Z] = warp(OTE, z); off = Math.min(off, Math.hypot(X - me.x, Z - me.z)); } assert(off < 5.5, `He has left the road at ${round(me.x)}, ${round(me.z)}`);
    for (const q of w.people.list) { const a = w.people.at(q); assert(Math.hypot(a[0] - me.x, a[2] - me.z) > .9, `He rides somebody down at ${round(me.x)}, ${round(me.z)}`); } if (!C.film || C.behind) continue; const c = w.E.cam.position; all++; F.take(Math.min(c.x, me.x) - 4, Math.min(c.z, me.z) - 2, Math.max(c.x, me.x) + 4, Math.max(c.z, me.z) + 2); F.at = [1e9, 1e9]; if (F.clear(c.x, c.z, me.x, me.z, me.y + 2)) seen++;
  }
  assert(z0 - me.z > 70 && !C.film, 'He gets nowhere'); assert(turn < 20, `At a gallop he turns ${Math.round(turn)}° in a second`); assert(seen > all * .8, 'Something stands between him and whoever watches'); const way = round(z0 - me.z); C.end(); assert(!w.people.list.some(q => q.tag === 'haya') && !w.people.who, 'The street does not go back to its business'); return `he gallops ${way} m up the road to the castle, and nobody and nothing is in his way`;
}
/** over the great river on the planks of the long bridge, at a run */
function bridge(p) { const s = p.me; p.stand(532, 322, -90); const t = p.press('w shift', 16, () => s.x > 634 || s.y < 11); assert(s.x > 634, `The long bridge ends for one's feet at ${round(s.x)}, ${round(s.z)}, at a height of ${round(s.y)} m`); return `The long bridge carries one over the river in ${t.toFixed(0)} seconds`; }
/** down every flight of steps to the boats, up again, and along the path above the water */
function quays(p) {
  const S = p.w.town.now.shore, P = new Plan(p, 440, -760, 760, 860), at = (u, s, o) => { const q = S.at(u, s, o); return [q[0], q[2]]; }, bad = []; assert(S.stairs.length > 20, 'No steps lead down to the river');
  for (const { s, u } of S.stairs) { const [x, , z] = S.at(u, s, 0), L = [at(u - 1, s, S.lip + 2)]; for (let v = -.8; v < 3.5; v += .4) L.push(at(u + v, s, S.lip - .85)); const r = P.pace(L), over = r.y - S.at(u + 2, s, 0)[1]; if (r.y === null || over > .6) { bad.push(`the steps at ${round(x)}, ${round(z)} end ${r.y === null ? 'before they begin' : round(over) + ' m above the water'}`); continue; } const b = P.pace([[r.x, r.z], ...L.slice(0, r.leg).reverse()], r.y); if (!b.all) bad.push(`the steps at ${round(x)}, ${round(z)} do not lead up again`); }
  for (const s of S.sides) { let run = 0; for (let u = 2; u < S.long - 2; u += .5) { const free = [2.9, 2.2, 3.6, 4.4, 1.5].some(o => P.stand(...at(u, s, S.lip + o)) !== null); run = free ? 0 : run + .5; if (run === 1.5) bad.push(`the path is shut at ${at(u, s, S.lip + 2.9).map(round).join(', ')}`); } }
  P.free(); none(bad, 'Along the river'); return `${S.stairs.length} flights of steps lead down to the boats and up again, and the path above them is open for ${S.sides.length} times ${Math.round(S.long)} m`;
}

/** wherever one presses on the map one is set down where one can walk on to the rest of the town; on the sea, in a boat */
function mapDrops(p, part = 0, of = 1) {
  const { w } = p, S = .9, X0 = -1300, X1 = 1300, Z0 = -900, Z1 = 1060, nx = Math.floor((X1 - X0) / S), nz = Math.floor((Z1 - Z0) / S), P = new Plan(p, X0 - 130, Z0 - 130, X1 + 130, Z1 + 130), F = P.F, H = new Float32Array(nx * nz).fill(-99), C = new Uint8Array(nx * nz);
  // a square of 90 cm is open when a body fits in its middle; what hangs together with the main street is main (1)
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = X0 + (i + .5) * S, z = Z0 + (j + .5) * S; P.at(x, z); const f = w.town.works.floor(x, z), [h, shut, on] = F.probe(x, z, F.near.length ? Math.max(f, F.planks(x, z)) : f); if (shut || !on && F.wet(x, z, h)) continue; let free = true; if (F.near.length) for (let a = 0; a < 6 && free; a++) free = !F.probe(x + Math.cos(a * 1.0472) * .34, z + Math.sin(a * 1.0472) * .34, h, true)[1]; if (free) H[i * nz + j] = h; }
  const cell = (x, z) => { const i = Math.floor((x - X0) / S), j = Math.floor((z - Z0) / S); return i >= 0 && j >= 0 && i < nx && j < nz ? i * nz + j : -1; }, Q = [cell(20, 640)]; C[Q[0]] = 1; while (Q.length) { const o = Q.pop(), i = Math.floor(o / nz), j = o % nz; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b, q = I * nz + J; if (I < 0 || J < 0 || I >= nx || J >= nz || C[q] || H[q] < -90 || Math.abs(H[q] - H[o]) > .75) continue; C[q] = 1; Q.push(q); } }
  // whoever is set down elsewhere looks for a way on foot; pockets that were searched once are remembered
  const main = (x, z, y) => { const o = cell(x, z); return o >= 0 && C[o] === 1 && Math.abs(H[o] - y) < .5; }, held = []; let turn = 0; const key = (x, z) => Math.round(x / .4) * 100003 + Math.round(z / .4); let n = 0, sea = 0; const lost = [];
  for (let x = X0 + 10, i = 0; x < X1 - 10; x += 9, i++) for (let z = Z0 + 10, j = 0; z < Z1 - 10; z += 9, j++) {
    if ((i % 3 || j % 3) && (x < -760 || x > 720 || z < -520)) continue;   /* out in the hills every 27 m will do */ if (turn++ % of !== part) continue;
    if (p.X.castleMapSea(w, x, z)) { sea++; continue; } const [a, b] = p.X.castleMapAim(x, z), s = F.spot(a, b); n++; if (!s) { lost.push([x, z, null]); continue; } if (main(...s)) continue; const old = held.find(h => h.seen.has(key(s[0], s[1])) || h.seen.has(key(s[0] + .4, s[1])) || h.seen.has(key(s[0], s[1] + .4))); if (old) { old.n++; continue; }
    const r = P.seek(s[0], s[1], main, { y: s[2], to: [20, 640], most: 6e4 }); if (r.found) { for (const k of r.seen.keys()) ; continue; } const seen = new Set(); for (const k of r.seen.keys()) { const i = Math.round(k / 40009), j = k - i * 40009; seen.add(key(s[0] + i * .4, s[1] + j * .4)); } held.push({ seen, n: 1, press: [x, z], s, size: Math.round(r.seen.size * .16), far: r.far }); }
  P.free(); held.sort((a, b) => b.n - a.n); none([...held.map(h => `pressed at ${round(h.press[0])}, ${round(h.press[1])}: set down at ${h.s.slice(0, 2).map(round).join(', ')}, shut in on ${h.size}${h.far ? ' or more' : ''} m² (${h.n} presses)`), ...lost.map(l => `pressed at ${round(l[0])}, ${round(l[1])}: nowhere to be set down`)], `Of ${n} places on the map, ${held.reduce((a, h) => a + h.n, 0) + lost.length} lead to where one cannot walk on; pockets`, 24);
  return `${n} places all over the map set one down where one can walk on to the rest of the town`;
}

/** After dark: the children are at home, nobody carries a parasol, and lanterns go about the streets and light them. And none of it by day */
function nightly(p) {
  const { w } = p, bad = [], of = re => w.people.list.filter(q => re.test(q.m)).length; p.w.setHour(12, true); p.w.crowd(); if (of(/^p_hi_/)) bad.push('somebody carries a lantern at noon'); const kids = of(/^p_kodomo$/); if (kids < 20) bad.push(`only ${kids} children at noon`);
  p.w.setHour(22, true); p.w.crowd(); p.down('ote'); p.wait(1.2); const L = w.people.list, lamps = of(/^p_hi_/), lit = w.E.U.uTe.value; if (lamps < 30) bad.push(`only ${lamps} lanterns in the whole town`); const out = L.filter(q => q.m === 'p_kodomo' && !q.show && !q.role && !q.sells).length, shade = L.filter(q => q.m === 'p_kasa' && !q.show).length; if (out) bad.push(`${out} children about at ten at night`); if (shade) bad.push(`${shade} parasols at ten at night`);
  const close = L.filter(q => /^p_hi_/.test(q.m)).map(q => w.people.at(q)).filter(a => Math.hypot(a[0] - w.walk.x, a[2] - w.walk.z) < 30).length, on = lit.filter(u => u.w > .3).length; if (close && !on) bad.push('there are lanterns close by, and none of them gives light'); const gone = L.filter(q => q.duo && !L.includes(q.duo)).length; if (gone) bad.push(`${gone} walk beside somebody who has gone home`);
  /* whoever carries one goes on lighting the street while one speaks with them */ const s = w.walk, by = L.filter(q => /^p_hi_/.test(q.m) && !q.mute).sort((a, b) => near(p.at(a), s) - near(p.at(b), s)).slice(0, 40).find(q => !p.meet(q)); if (!by) bad.push('nobody with a lantern can be spoken to'); else { p.X.castleTalkTo(by); p.wait(1.5); const a = p.at(by); if (!lit.some(u => u.w > .5 && Math.hypot(u.x - a.x, u.z - a.z) < 1.2)) bad.push('the lantern of whoever one speaks to gives no light'); p.X.castleTalkEnd(); p.wait(.5); }
  p.w.setHour(12, true); p.w.crowd(); p.down('ote'); p.wait(.6); if (w.E.U.uTe.value.some(u => u.w > 0)) bad.push('the lanterns still throw light at noon'); return bad.length ? bad : `${lamps} lanterns by night, ${on} of them lighting the street about one; ${kids} children by day`;
}
/** Out to sea by rowing straight on: the boat lies with her bow to open water, whatever has been built in the harbour */
function rowed(p) {
  const { w } = p, bad = [], far = []; for (const n of [8, 30, 60, 120]) {
    p.town(n); p.down('ote'); const S = w.sail, s = w.walk, q = S.ship; p.stand(2, 845, 180); S.board(s); const x = q.x, z = q.z, bump = w.on.bump; let hit = 0; w.on.bump = () => { hit++; }; p.press('w', 20); w.on.bump = bump; const d = Math.hypot(q.x - x, q.z - z); far.push(Math.round(d)); if (hit) bad.push(`after ${n} practices she runs into something after ${Math.round(d)} m`); if (d < 90) bad.push(`after ${n} practices she gets no farther than ${Math.round(d)} m in 20 s`); S.leave(s, true); if (Math.hypot(q.x - x, q.z - z) > 1) bad.push('she does not come back to her landing stage');
  } return bad.length ? bad : `${far.join(', ')} m in 20 s`;
}
/** At a gallop through the streets with the rider only holding on: a horse that meets a wall turns into the next way that is open */
function rides(p) {
  const { w } = p, bad = []; let k = 7, n = 0, still = 0, far = 0, stuck = 0; const rnd = () => { k = (k * 16807) % 2147483647; return k / 2147483647; }; p.down('ote');
  for (let tries = 0; n < 24 && tries < 900; tries++) {
    const x = -330 + rnd() * 700, z = 330 + rnd() * 500; if (!w.walk) p.down('ote'); const s = w.walk; if (s.horse) s.dismount(); s.land(x, z, 0); s.feet.items = null; s.feet.gather(s.x, s.z); s.feet.big = true; const t = s.feet.tight(s.x, s.z, s.y); s.feet.big = false; if (t || Math.hypot(s.x - x, s.z - z) > 6) continue; const o = s.open(rnd() * 6.283, 14); if (o.d < 9) continue;
    const X = s.x, Z = s.z; s.mount({ m: 'u_uma', x: X, y: s.y, z: Z, yaw: 0, st: 0, go: 0, v: 0, s: 1.02, seed: .3, col: 0 }); s.x = X; s.z = Z; s.yaw = s.gy = o.a * 180 / Math.PI; s.feet.items = null; p.wait(.1); let stop = 0, worst = 0, was = [s.x, s.z]; const place = s.place.bind(s);
    s.place = d => { place(d); const g = Math.hypot(s.x - was[0], s.z - was[1]); far += g; was = [s.x, s.z]; if (g < d * .6) { stop += d; still += d; worst = Math.max(worst, stop); } else stop = 0; }; p.press('w shift', 6); s.place = place; n++; if (worst > 2.5) stuck++; if (s.horse) s.dismount();
  } if (n < 24) bad.push(`only ${n} places to ride from`); if (still / n > 1.1) bad.push(`${(still / n).toFixed(1)} s of every 6 standing before a wall`); if (stuck > 2) bad.push(`${stuck} of ${n} rides end with the nose to a wall`); return bad.length ? bad : `${n} rides, ${Math.round(far / n)} m each, ${(still / n).toFixed(1)} s of 6 held up`;
}
// ==================== THE PARTS OF THE INSPECTION ====================
/** Every one of the twenty-one people one may be sent to: the page takes us before them, they speak of the errand first, and once a story has been told they hold out what they promised */
async function asked(p) {
  const { X, w, V, ct } = p, all = Object.entries(X.CASTLE_DOGU).flatMap(([k, d]) => d.from.map(([who], n) => [k, n, who])), bad = [], P = p.ctx.BLIND_PROMPTS, story = p.ctx.state.stories[0].id; let met = 0; const beat = setInterval(() => p.wait(.25), 1);
  try {
    for (const [k, n, who] of all) {
      ct.dogu = n ? { [k]: n } : {}; ct.tanomi = {}; ct.oi = k; const e = X.castleErrands(ct).find(q => q.k === k), name = `${e.name} (${who})`; if (!e.here) { bad.push(`${name} does not live in a town of ${p.n} practices`); continue; }
      const ok = await X.castleMeet(who), t = V.talk; if (!ok || !t || t.who.id !== '@' + who) { bad.push(`${name}: ${t ? t.who.id + ' stands there instead' : 'nobody begins to talk'}`); if (t) X.castleTalkEnd(); continue; }
      if (!/^tell/.test(p.talk.picks[0]?.[0] || '')) bad.push(`${name} offers ${p.talk.picks.map(q => q[1]).join(', ')}`); X.castleErrandPromise(ct, k, { id: P[0].id, storyId: story }); ct.tanomi[k].done = 1; X.castleErrandHand(); const L = p.talk; if ((ct.dogu[k] || 0) !== n + 1) bad.push(`${name} keeps what was promised`); if (!L.line || !L.picks.length) bad.push(`${name} has nothing to say with it`); met++; X.castleTalkEnd(); while (V.talk || V.fading) await soon();
    }
  } finally { clearInterval(beat); ct.dogu = {}; ct.tanomi = {}; ct.oi = ''; }
  none(bad, 'The people one is sent to'); assert.equal(met, 21); return `All ${met} people one is sent to can be found, speak of it first and give what they promised`;
}

/** The same twenty-one, sought on foot. The button sets one down in a street some way off, never at their feet; pressing the name over the roof runs there by a way that exists, and it ends with them talking about what one came for, in a shop that stands open at once and behind a shut door after E. dt: how long one picture takes. walked: how many of them are walked to the end, the way to the others is only looked for */
async function sought(p, walked = 21, turn = 0, dt = .1) {
  const { X, w, V, ct } = p, all = Object.entries(X.CASTLE_DOGU).flatMap(([k, d]) => d.from.map(([who], n) => [k, n, who])), bad = [], far = []; let went = 0, longest = 0; const wait = async () => { while (V.fading) await soon(); };
  try {
    for (const [i, [k, n, who]] of all.entries()) {
      ct.dogu = n ? { [k]: n } : {}; ct.tanomi = {}; ct.oi = k; const e = X.castleErrands(ct).find(q => q.k === k), it = w.town.items.get(X.castleErrandHouse(who)); if (!e.here || !it) continue; const d = w.touch.doorOf(it, it.x, it.z), say = t => bad.push(`${e.name} (${who}): ${t}`), on = (i + turn) % Math.ceil(all.length / walked) === 0;
      if (!on) { const at = X.castleSeekFrom(w, d); if (!at) say('there is nowhere to walk from'); else far.push(Math.hypot(at[0] - d.x, at[1] - d.z)); continue; }
      if (w.walk) X.castleWalkEnd(); const ok = await X.castleSeek(e), s = w.walk; await wait(); if (!ok || !s) { say('one is not set down anywhere'); continue; } far.push(Math.hypot(s.x - d.x, s.z - d.z)); if (V.talk || s.goal) say('one is not left where one was set down'); const t0 = performance.now(); await X.castleSeek(e); longest = Math.max(longest, performance.now() - t0); if (!s.goal || !s.goal.lead) { say(`no way leads there from ${round(s.x)}, ${round(s.z)}`); continue; }
      /* one is there when they speak, and not when one stands before them and nothing happens */ let t = 0, door = false; const dark = []; for (; t < 70 && !V.talk; t += dt) { w.run(dt, 1 / dt); if (!V.seek) await soon(); /* somebody waits for a clock */ if (V.fading) { dark.push(`after ${round(t)} s, ${round(Math.hypot(s.x - d.x, s.z - d.z))} m from the door${V.seek ? ' on leg ' + V.seek.n : ''}`); await wait(); await new Promise(f => setTimeout(f, 450)); } if (!door && !w.room && !s.goal && /入る$/.test(p.label) && V.reach.it === it) { door = true; if (!p.label.startsWith(e.name + 'のいる')) say(`before the right door E says “${p.label}”`); X.castleAct(); } }
      const T = V.talk; if (!T) { say(`nobody speaks after ${round(t)} s, ${round(Math.hypot(s.x - d.x, s.z - d.z))} m from the door${w.room ? ' in ' + w.room.hide.k : ''}, and E says “${p.label}”`); continue; } went++; if (T.who.id !== '@' + who) say(`${T.who.id} speaks instead`); if (!/^tell/.test(p.talk.picks[0]?.[0] || '')) say(`they speak of something else: ${p.talk.picks.map(q => q[1]).join(', ')}`); if (dark.length > (door ? who === 'yagura' ? 2 : 1 : 0)) say(`it goes dark on the way: ${dark.join('; ')}`); X.castleTalkEnd(); while (V.talk || V.fading) await soon();
    }
  } finally { ct.dogu = {}; ct.tanomi = {}; ct.oi = ''; if (w.walk) X.castleWalkEnd(); }
  none(bad, 'Those who are sought on foot'); assert(Math.min(...far) > 60 && Math.max(...far) < 260, `One is set down ${far.map(Math.round).join(', ')} m from the door`); return `${far.length} people are sought on foot from ${Math.round(Math.min(...far))} to ${Math.round(Math.max(...far))} m off; ${went} of them walked to until they spoke, each way found within ${Math.round(longest)} ms`;
}

/** One step that fails is no harm. When every one of them fails the town stands still, and then the page is told, once, and draws it anew */
function ill(p) {
  const { w } = p, was = { step: w.step, ill: w.on.ill, running: w.running }, G = globalThis, old = [G.requestAnimationFrame, G.cancelAnimationFrame, console.error]; let next, told = [], said = 0, fail = true;
  try { assert.equal(w.on.ill, p.X.castleLostWorld, 'Nobody hears that the picture has stopped'); G.requestAnimationFrame = f => { next = f; return 1; }; G.cancelAnimationFrame = () => {}; console.error = () => { said++; }; w.on.ill = e => told.push(e.message); w.step = () => { if (fail) throw new Error('a step that fails'); }; w.running = false; Object.getPrototypeOf(w).start.call(w); for (let i = 0; i < 20; i++) next(i * 16); fail = false; next(1e3); fail = true; for (let i = 0; i < 59; i++) next(2e3 + i * 16); assert.deepEqual([told, said], [[], 2], 'A short trouble is not the end'); for (let i = 0; i < 90; i++) next(4e3 + i * 16); assert.deepEqual(told, ['a step that fails']);
  } finally { [G.requestAnimationFrame, G.cancelAnimationFrame, console.error] = old; Object.assign(w, { step: was.step, running: was.running }); w.on.ill = was.ill; } return 'A town that stands still for a second is drawn anew, and the reason is written down';
}

/** Whoever presses the name from wherever they are arrives as well: out of another shop, on horseback, from a place no way leads from. Whoever takes the reins is let go, and the front of a shop is the only way out of it */
async function soughtFrom(p) {
  const { X, w, V, ct } = p, bad = [], open = []; let dark = 0; const wait = async () => { while (V.fading) await soon(); }, go = async (who, set) => {
    const [k, d] = Object.entries(X.CASTLE_DOGU).find(([, d]) => d.from.some(f => f[0] === who)), i = d.from.findIndex(f => f[0] === who); ct.dogu = i ? { [k]: i } : {}; ct.tanomi = {}; ct.oi = k; const e = X.castleErrands(ct).find(q => q.k === k); if (w.walk) X.castleWalkEnd(); await X.castleSeek(e); await wait(); set(w.walk, w.town.items.get(X.castleErrandHouse(who))); await X.castleSeek(e); await wait(); dark = 0;
    let t = 0; for (; t < 70 && !V.talk && (V.seek || V.fading); t += .1) { w.run(.1, 10); if (V.fading) dark++; await wait(); } for (let i = 0; i < 90 && !V.talk; i++) { w.run(.05, 20); await soon(); } const ok = V.talk && V.talk.who.id === '@' + who; if (V.talk) X.castleTalkEnd(); while (V.talk || V.fading) await soon(); return ok;
  };
  try {
    if (!await go('oke', s => { w.rooms.around(0, true); const h = [...w.rooms.homes.values()].find(q => q.hide.k !== X.castleErrandHouse('oke') && Math.hypot(q.x - s.x, q.z - s.z) < 60); assert(h, 'No other shop stands open near by'); w.rooms.visit(h); assert(w.room === h); })) bad.push('out of another shop');
    if (!await go('oke', s => { s.mount({ m: 'u_uma', x: s.x, y: s.y, z: s.z, yaw: 0, st: 0, go: 0, v: 0, s: 1.02, seed: .3, col: 0 }); })) bad.push('on horseback'); if (w.walk && w.walk.horse) bad.push('and talks to them from the saddle');
    if (!await go('oke', s => { s.auto = true; }) || dark) bad.push('while he runs by himself');
    if (!await go('oke', s => { s.lead = () => false; })) bad.push('where no way leads'); if (w.walk) delete w.walk.lead;
    if (await go('oke', s => { const was = s.lead.bind(s); s.lead = (...a) => { const q = was(...a); w.keys.add('a'); setTimeout(() => w.keys.delete('a'), 60); return q; }; })) bad.push('although one has turned away'); if (w.walk) delete w.walk.lead; w.keys.clear(); assert(!V.seek, 'One is still led after taking the reins');
  } finally { ct.dogu = {}; ct.tanomi = {}; ct.oi = ''; w.keys.clear(); if (w.walk) X.castleWalkEnd(); } assert.deepEqual(bad, [], 'One does not arrive');
  p.down('ote'); for (const m of ['machi_a', 'machi_g', 'machi_h', 'machi_d']) { const it = p.items.find(q => q.m === m && q.g === 1); if (!it) continue; const d = w.touch.doorOf(it, it.x, it.z), s = w.walk; if (!s.land(d.x, d.z, 0)) continue; w.rooms.around(0, true); const h = [...w.rooms.homes.values()].find(q => q.hide === it); if (!h) continue; open.push(m); for (const a of [0, 40, -40, 90, -90]) { w.rooms.visit(h); s.yaw = s.gy = h.rot * 180 / Math.PI + a; p.press('w shift', 1.3); const dx = s.x - h.x, dz = s.z - h.z; if (w.room !== h || h.n * dx + h.c * dz < -h.hd || Math.abs(h.c * dx - h.n * dz) > h.hw) bad.push(`${m} ${it.k} facing ${a}`); } } X.castleWalkEnd(); none(bad, 'Shops one can leave through the wall');
  return `One arrives out of another shop, on horseback, at a run and where no way leads, and is let go when one turns away; ${open.length} kinds of shops have no way out but the front`;
}

/** whoever comes to call, with every kind of harbour, in the morning and towards evening: all of them stand on dry land, and nothing hides from the eye the one who speaks */
function callers(p) {
  const { w, X, ct } = p, bad = [], F = new Feet(w), was = ct.harborLevel, hour = w.hour, tan = Math.tan(18 / DEG); let n = 0;
  for (const h of [0, 1, 2, 3]) { ct.harborLevel = h; w.apply({ ...X.castleWorldState(ct), ships: [] }, { animate: false }); for (const t of [9, 17]) { w.setHour(t, true); const seen = new Set(); for (const id of [...Object.keys(X.CASTLE_VISITORS), 'banto']) {
    const fig = X.castleGuestFigure(id), where = (X.CASTLE_VISITORS[id] || { where: 'machi' }).where, key = where + fig[1], say = s => bad.push(`${id} (${where}), harbour ${h}, ${t}:00: ${s}`); if (seen.has(key)) continue; seen.add(key); n++; w.guest(fig, where, .02, .3); w.c.y0 = undefined; w.place(1); w.place(1); const G = w.stage3.folk, q = G[0], c = w.E.cam.position; assert.equal(G.length, 1 + fig[1]);
    for (const g of G) { const [x, y, z] = g.a, k = { ...g, a: [...g.a], b: [...g.b] }; F.square(x, z); const on = Math.max(w.town.works.floor(x, z), F.planks(x, z)); if (y < .9 || Math.abs(y - on) > .35) say(`somebody stands at a height of ${round(y)} m where the ground is at ${round(on)}`); else if (!w.people.scout(k) || Math.hypot(k.a[0] - x, k.a[2] - z) > .05) say('there is no room for all of them'); }
    const f = [w.T.x - c.x, w.T.y - c.y, w.T.z - c.z], l = Math.hypot(...f), [a, b, e] = f.map(v => v / l), g = Math.hypot(a, e), v = [q.a[0] - c.x, q.a[1] + 1.5 - c.y, q.a[2] - c.z], deep = v[0] * a + v[1] * b + v[2] * e, side = (v[2] * a - v[0] * e) / g / deep / tan / 1.6, up = (v[1] * g - b * (v[0] * a + v[2] * e) / g) / deep / tan; if (deep < 1.5 || deep > 4 || Math.abs(side) > .4 || up < -.2 || up > .8) say(`the face is ${round(deep)} m off, ${round(side)} to the side and ${round(up)} up`);
    for (let s = .05; s < .85; s += .04) { const x = c.x + v[0] * s, z = c.z + v[2] * s; F.square(x, z); if ([-.5, 0].some(r => F.solid(x, c.y + (v[1] + r) * s, z)) || F.trees.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2])) { say('something stands before their face'); break; } } w.stage3 = w.fly = w.back = null;
  } } } ct.harborLevel = was; w.setHour(hour, true); w.apply({ ...X.castleWorldState(ct), ships: X.castleFleetList(ct) }, { animate: false }); w.view('machi', .01); w.place(1); none(bad, 'Those who come to call'); return `${n} calls, with every harbour, morning and evening: everybody stands on dry land, and one can look the guest in the eye`;
}

/** Whoever comes to call waits in the town itself. One can walk up to each of them and speak as with anybody else; what he asked for or brought comes of it; and nobody ever sees him, or his people, appear or vanish */
export async function waiting(p) {
  const { w, X, V, ct, page } = p, bad = [], was = { ...ct }, story = p.ctx.state.stories[0], all = Object.entries(X.CASTLE_VISITORS), there = () => (w.extras || []).filter(e => /^kyaku:/.test(e.hid || '')), tick = () => { V.callAt = 0; p.wait(.1); }; let led = 0, near = 0; if (!w.walk) p.down('ote');
  for (const [id, v] of all) {
    const say = t => bad.push(`${v.who}: ${t}`), C = X.castleCallersAt(w, id), a = C.yaw / DEG, size = 1 + X.castleGuestFigure(id)[1]; ct.visitor = ct.wish = null; p.stand(C.at[0], C.at[1], C.yaw, p.room(...C.at) ?? C.y); tick(); if (there().length) { say('somebody else stands there before he has come'); w.extras = []; V.callers = null; }
    ct.visitor = { id, step: ct.steps, storyId: v.story ? story.id : '', why: '' }; p.face(C.x, C.z); tick(); if (there().length) say('appears before one\u2019s eyes'); p.stand(C.at[0] + Math.sin(a) * 9, C.at[1] + Math.cos(a) * 9, C.yaw + 180); tick(); if (there().length !== size) { say(`${there().length} of ${size} have come behind one\u2019s back`); continue; }
    const s = p.me; if (Math.hypot(C.x - 20, C.z - 620) < 420) { near++; p.stand(20, 620, 0); tick(); if (s.lead(...C.at)) led++; else say('no way leads to him from the main street'); s.goal = null; }
    p.stand(C.at[0], C.at[1], C.yaw, p.room(...C.at) ?? C.y); p.face(C.x, C.z); p.wait(.3); if (p.label !== v.who + 'に話しかける') { say(`before him E says \u201c${p.label}\u201d`); continue; } await p.act(); const t = V.talk; if (!t || t.who.id !== 'v' + id) { say('does not speak'); continue; }
    const P = p.talk.picks.map(q => q[1]); if (v.story ? !P.includes('いま語る') || !p.talk.line.includes(story.title) : !v.picks.every(q => P.includes(q[0]))) say(`offers ${P.join(', ')} and says \u201c${p.talk.line}\u201d`); X.castleTalkStep(v.story ? 'kyaku:promise' : 'kyaku:0'); if (ct.visitor) say('waits for an answer he has had');
    if (v.story) { if (!ct.wish || ct.wish.from !== id) say('has not heard the promise'); X.castleTalkEnd(); p.wait(1); await p.act(); if (!V.talk || V.talk.picks[0][1] !== '約束の話を語る' || !p.talk.line.includes(story.title)) say(`waits for the story and says \u201c${V.talk && p.talk.line}\u201d`); ct.wish = null; X.castleTalkEnd(); } else if (v.aloud) X.castleTalkEnd(); else if (id === 'shisetsu') { if (!V.kaiken || !p.talk.picks.some(q => q[0] === 'kai:koe')) say(`does not begin the meeting, but offers ${p.talk.picks.map(q => q[1]).join(', ')}`); X.castleTalkEnd(); if (V.kaiken) say('goes on with the meeting after one has walked off'); } else if (id === 'tsushinshi') { await until(p, () => w.gyo.on && !V.fading); if (!w.gyo.on) say('nobody walks in procession'); w.gyo.end(); V.callers = null; ct.visitor = null; continue; } else if (V.talk || !page.el('castle-caption').innerHTML.includes(v.picks[0][1])) say('what comes of it is not told');
    p.stand(C.at[0], C.at[1], C.yaw, p.room(...C.at) ?? C.y); tick(); if (there().length !== size) say('vanishes before one\u2019s eyes'); p.stand(C.at[0] + Math.sin(a) * 9, C.at[1] + Math.cos(a) * 9, C.yaw + 180); tick(); if (there().length) say('is still there when nothing keeps him');
  }
  Object.assign(ct, { visitor: null, wish: null, nextVisit: was.nextVisit }); w.extras = []; V.callers = null; X.castleWalkEnd(); none(bad, 'Visitors who wait in the town'); return `All ${all.length} visitors wait where one can walk up to them, answer in their own way, and come and go unseen; a way leads from the main street to ${led} of the ${near} who wait near it`;
}

/** The meeting with the envoy (js/45) begins with one press from wherever one is: in the street, in the sky, in a house. He and his people stand where there is room, whoever stops to listen finds a place of their own, and when it is over nobody is left behind */
export async function meeting(p) {
  const { w, X, V } = p, S = p.ctx.state, bad = [], flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), his = () => V.callers && V.callers.id === 'shisetsu' ? (w.extras || []).filter(e => /^kyaku:/.test(e.hid || '')) : []; /* somebody else may be in town besides */ let came = 0, near = 9; const mic = S.drillMicOn; S.drillMicOn = false;
  for (const from of ['the street', 'the sky', 'a house']) {
    const say = t => bad.push(`from ${from}: ${t}`); if (from === 'the sky') X.castleWalkEnd(); else if (!w.walk) p.down('ote'); if (from === 'a house') { const it = p.items.find(i => i.g === 1 && OPENS.has(i.m) && Math.abs(i.x - 20) < 90 && i.z > 380 && i.z < 700); const no = it && await p.enter(it); if (no || !w.room) say(`no house to begin in (${no})`); }
    X.castleDo({ dataset: { act: 'mock' } }); if (!await until(p, () => V.talk && V.kaiken && !V.fading)) { say(`nobody is met; the screen is ${S.view}`); S.view = 'castle'; V.kaiken = null; continue; } const t = V.talk, c = w.E.cam.position; if (t.who.id !== 'vshisetsu' || S.view !== 'castle') say(`${t.who.id} is there, on the ${S.view} screen`); if (his().length !== 3) say(`${his().length} of 3 have come`); if (w.room) say('one still stands in the house');
    const d = flat(p.me, t.q); if (d < 1 || d > 4) say(`he stands ${round(d)} m away`); p.me.feet.square(c.x, c.z); if (p.me.feet.solid(c.x, c.y, c.z)) say('one looks at him from inside a wall'); if (!p.talk.picks.some(q => q[0] === 'kai:jiko')) say(`offers ${p.talk.picks.map(q => q[1]).join(', ')}`);
    X.castleTalkStep('kai:jiko'); X.castleTalkStep('kai:koe'); const M = V.kaiken, K = M.K; if (!await until(p, () => K.ready)) { say('nobody listens'); X.castleTalkEnd(); continue; } for (let i = 0; i < 1100 && K.spoken < 62; i++) { K.at = performance.now() - 100; p.wait(.1); } const L = [...w.hearers.on]; came += L.length; if (!L.length) say('nobody stops to listen'); for (const a of L) for (const b of [...L, ...his(), p.me]) if (a !== b) near = Math.min(near, flat(a, b)); if (near < .45) say(`two of them stand ${round(near)} m apart`);
    X.castleTalkStep('kai:ieta'); if (M.i !== 0 || !M.gold) say('the introduction is not over'); if (L.some(a => a.goes)) say('whoever has stopped to listen goes before the first question'); for (const q of ['kai:tobasu', 'kai:tobasu', 'kai:tobasu', 'kai:kotae:0', 'kai:fumi']) X.castleTalkStep(q); if (!/王への書状/.test(p.page.el('castle-chat').innerHTML)) say(`there is no letter at the end, but \u201c${p.talk.line}\u201d`); X.castleTalkStep('bye');
    if (V.talk || V.kaiken || w.chat && !w.chat.out) say('it does not end'); if (w.extras.some(e => e.hid === 'kyaku:0' && e.guest !== 'shisetsu')) say('two visitors stand in the town at once'); if (L.some(a => !a.goes)) say('they stand there for ever'); const a = p.me, C = [a.x + Math.sin(a.yaw / DEG) * 16, a.z + Math.cos(a.yaw / DEG) * 16]; p.stand(...C, a.yaw + 180); V.callAt = 0; p.wait(1.5); if (his().length) say('he is still there when one has turned one\u2019s back');
  }
  S.drillMicOn = mic; X.castleWalkEnd(); w.extras = []; V.callers = null; none(bad, 'The meeting'); return `The envoy is met from the street, the sky and a house; ${came} stop to listen, never nearer than ${round(near)} m to anybody, and go when it is over`;
}

/** the world goes on, a quarter of a second at a time, until something is so; false when it never was */
async function until(p, ok, secs = 40) { for (let t = 0; t < secs && !ok(); t += .25) { p.wait(.25); await new Promise(r => setTimeout(r, 2)); } return ok(); }

/** The envoys are met with a procession in a town of any size: there is a way for it, nobody walks or stands in a wall or in the air, nobody is run into, and the envoy gets to the castle */
export function marched(p) {
  const { w, X } = p, bad = [], F = new Feet(w); let n = 0, folk = 0;
  for (const k of [0, 9, 20, 60, 120, 200]) {
    p.town(k); const say = t => bad.push(`after ${k} practices ${t}`), g = w.gyo, at = g.start(X.castleCallersAt(w, 'tsushinshi').folk); if (!at) { say('there is no way through the street'); continue; } n++; folk += g.mi.length; const h = (x, y, z) => { F.square(x, z); return F.probe(x, z, y + .1); };
    if (h(at[0], w.town.works.floor(at[0], at[1]), at[1])[1]) say('one is to look on from inside a wall');
    for (const q of g.mi) { const [y, no] = h(q.x, q.y, q.z); if (no || Math.abs(y - q.y) > .3) say(`somebody looks on from inside a wall, or from the air, at ${round(q.x)}, ${round(q.z)}`); }
    let close = 9, sunk = 0, t = 0; const own = Math.min(...g.P.map(c => Math.hypot(c[0] - at[0], c[2] - at[1]))); if (own < 1.7) say(`one stands ${round(own)} m from the middle of their way`);
    while (g.on && g.s < g.S.at(-1) - .5 && t < 400) { g.step(.1); t += .1; if (Math.round(t * 10) % 20) continue; for (const e of g.list) { const [y, no] = h(e.x, e.y, e.z); if (no || Math.abs(y - e.y) > .5) sunk++; for (const q of g.mi) close = Math.min(close, Math.hypot(q.x - e.x, q.z - e.z)); } }
    if (sunk > 3) say(`${sunk} times somebody in the procession walked through a wall or over nothing`); if (close < .55) say(`they pass ${round(close)} m from somebody who looks on`); const e = g.list[4]; if (!e || e.z > 300) say(`the envoy gets no further than z = ${round(e ? e.z : NaN)}`); if (!g.on) say('it broke up on the way'); g.end(); if (g.all.length) say('they are still there when it is over');
  }
  none(bad, 'The procession'); return `The envoys are met in ${n} towns from the first day to the last, with ${Math.round(folk / n)} people along the street, and walk up to the castle`;
}

/** What a house offers is there to be had: one sits down where a guest sits, sees what one is told of, hears a word at the end, gets up where one can stand, and nothing is paid for it */
export async function offered(p) {
  const { w, X, V } = p, bad = [], M = X.CASTLE_MOTE, had = new Set(); let eyes = 9;
  for (const k of [60, 120, 200]) { p.town(k); if (!w.walk) p.down('ote'); const ct = p.ct;
    for (const it of p.items) { const tr = it.g === 1 && w.tradeOf(it); if (!M[tr] || had.has(tr)) continue; const say = t => bad.push(`${tr}, after ${k}: ${t}`); if (w.room) await p.leave(); const no = await p.enter(it); if (no || !w.room) continue; had.add(tr); const N = w.room, host = N.folk.find(f => f.role === 'host'); if (!host) { say('nobody is in'); continue; }
      X.castleTalkTo(host); const pick = X.castleTopics().find(t => t[0] === 'mote'); if (!pick) { say('nothing is offered'); X.castleTalkEnd(); continue; } const gold = ct.gold, from = [p.me.x, p.me.z]; X.castleTalkStep('mote'); if (!await until(p, () => p.me.sat && !V.fading)) { say('one never sits down'); continue; }
      const s = p.me, [u, v] = N.in ? N.in(s.x, s.z) : [0, 0]; for (const f of N.folk) { const q = p.at(f), d = Math.hypot(q.x - s.x, q.z - s.z); eyes = Math.min(eyes, d); if (d < .62) say(`one sits ${round(d)} m from ${X.castleWho(f).name}`); } if (Math.hypot(s.x - N.x, s.z - N.z) > 14) say('one sits outside the house');
      const other = new Set(), free = () => { if (s.sat && s.sat.still && p.label && p.label !== '立ちあがる') other.add(p.label); return V.hover && V.hover.p === host; }; if (!await until(p, free, 60)) say('the house has nothing to say at the end'); if (other.size) say(`while one is entertained, E says “${[...other].join('”, “')}”`); if (ct.gold !== gold) say('it costs something'); p.press('w', .3); if (s.sat) say('one never gets up again'); else if (Math.hypot(s.x - from[0], s.z - from[1]) > 1.2) say('one does not get up where one stood before'); await until(p, () => !V.fading); /* the step may have led out through the door */
    } if (w.room) await p.leave(); await until(p, () => !V.fading); X.castleWalkEnd(); }
  const lack = Object.keys(M).filter(k => !had.has(k)); if (lack.length) bad.push('never found in any town: ' + lack.join(', ')); none(bad, 'What a house offers');
  // a round with a child: what the lord and the child hold up is what is said of it
  p.town(60); p.down('ote'); const kid = w.people.list.find(q => /kodomo/.test(q.m) && !q.mute && !q.show && !q.trade && !X.castleWho(q).trade); assert(kid, 'No child in town'); X.castleTalkTo(kid); assert(X.castleTopics().some(t => t[0] === 'jan'), 'No child wants to play'); const H = ['ぐう', 'ちょき', 'ぱあ'], seen = new Set();
  for (let i = 0; i < 60; i++) { X.castleTalkStep('jan'); X.castleTalkStep('jan:' + i % 3); const h = p.page.el('castle-chat').innerHTML, [a, b] = [...h.matchAll(/<\/small>(ぐう|ちょき|ぱあ)</g)].map(m => H.indexOf(m[1])), key = ['jan.aiko', 'jan.kachi', 'jan.make'][(b - a + 3) % 3]; assert(a === i % 3 && b >= 0, 'The hands are not shown'); assert(X.castleLines(key).includes(p.talk.line), `${H[a]} against ${H[b]}, and the child says “${p.talk.line}”`); seen.add(key); } assert.equal(seen.size, 3, 'A child always plays the same'); X.castleTalkEnd(); X.castleWalkEnd();
  return `${had.size} kinds of houses offer something and give it, each with a seat of its own, never nearer than ${round(eyes)} m to anybody; and a child plays a fair round`;
}

/** From wherever one looks down one can also step down, and no key and no wheel throws anybody out of the street again */
function comes(p) {
  const { w, X, V } = p, key = (k, o = {}) => X.castleKey({ key: k, target: w.canvas, preventDefault() {}, stopPropagation() {}, ...o }), bad = []; if (w.walk) X.castleWalkEnd(); w.mix = null; for (const id of ['cmdk-modal', 'ai-chat-modal', 'data-modal']) p.page.el(id).classList.add('hidden'); let n = 0;
  for (const [x, z, dist, what] of [[364, 998, 180, 'the open sea'], [-900, 1900, 300, 'far out'], [20, 110, 329, 'the keep'], [-330, 40, 120, 'the outer moat'], [20, 640, 60, 'the main street'], [1400, -1800, 320, 'the hills'], [20, 640, 900, 'high above the town']]) { Object.assign(w.c, { x, z, dist }); Object.assign(w.g, { x, z, dist }); V.plot = null; const ok = X.castleDown(); w.mix = null; if (!ok || !w.walk) { bad.push(`over ${what} one cannot step down`); continue; } n++; const s = p.me, y = p.room(s.x, s.z); if (y === null || y < .3) bad.push(`from above ${what} one comes down at ${round(s.x)}, ${round(s.z)}, where nobody can stand`); X.castleWalkEnd(); w.mix = null; }
  none(bad, 'Coming down'); p.down('ote'); const at = () => [Boolean(w.walk), V.pop || '', Boolean(V.map && V.map.on)]; key('Escape'); assert.deepEqual(at(), [true, 'menu', false], 'Escape in the street does not open the menu'); key('Escape'); assert.deepEqual(at(), [true, '', false], 'The menu does not close again'); key('Tab'); assert.deepEqual(at(), [true, '', true], 'Tab does not bring out the map'); key('Tab'); assert.deepEqual(at(), [true, '', false], 'Tab does not put the map away'); assert(!('leave' in w.on), 'The wheel throws one into the sky');
  // nothing that was put away keeps hold of the keys, and a town without words gives them back at the first touch
  const up = () => { const y = p.me.y; key(' '); p.wait(.25); const r = p.me.y - y; p.wait(1); return r; }; assert(up() > .3, 'Space does not jump once the map has been put away'); key('h'); assert(V.bare, 'H does not take the words away'); const stood = [p.me.x, p.me.z]; X.castleTap(700, 620); p.wait(.6); assert(!V.bare, 'The first touch does not bring the words back'); assert(Math.hypot(p.me.x - stood[0], p.me.z - stood[1]) < .2, 'The touch that brings the words back sends one walking'); key('h'); key('Escape'); assert(!V.bare && !V.pop, 'Esc brings the words back and opens something as well');
  X.castleWalkEnd(); w.mix = null;
  // whoever asks for a place by its name sees what it is called after: over one's own shoulder, with nothing before it
  const here = p.n; let seen = 0; for (const k of [40, 120]) { p.town(k); for (const s of Object.keys(SIGHTS)) { const it = sight(w, SIGHTS[s], WALKS[s][0], WALKS[s][1]); if (!it) continue; if (!p.down(s)) { bad.push(`${s} after ${k}: nowhere to stand`); continue; } const me = p.me, a = me.yaw / DEG, O = outlook(w, it, 170), v = O.see(me.x + Math.sin(a) * 3.4, me.y + 2.1, me.z + Math.cos(a) * 3.4), off = Math.abs(((Math.atan2(me.x - it.x, me.z - it.z) * DEG - me.yaw) % 360 + 540) % 360 - 180); seen++; if (v < .6 || off > 12) bad.push(`${s} after ${k} practices: ${round(v * 100)}% of ${it.m} is seen, ${round(off)} degrees to the side`); if (w.G.soaked(me.x, me.z) > 0) bad.push(`${s} after ${k}: one stands in a paddy`); X.castleWalkEnd(); w.mix = null; } }
  none(bad, 'Sights'); p.town(here); p.down('ote'); return `One steps down from ${n} views, the sea and the keep among them, and stays down whatever is pressed; ${seen} sights are seen in full by whoever asks for them`;
}

/** Whatever stands out of doors and looks as if one could use it can be used: E names it, and something is said. Towers are gone up and come down from, a seat is sat on until one gets up, and whoever lies down at the inn wakes at another hour */
async function hands(p) {
  const { w, X, V, ct } = p, bad = [], said = new Map(), cap = p.page.el('castle-caption'); let n = 0, up = 0; const later = async (secs = 1) => { for (let t = 0; t < secs; t += .25) { p.wait(.25); await new Promise(r => setTimeout(r, 6)); } };
  const before = (it, ok, far) => { const B = w.L.man.models[it.m], k = it.s || 1, R = (far ?? Math.max(B.max[0], B.max[2]) + 3) * k; for (const d of [0, 1.57, 3.14, -1.57]) { const a = (it.rot || 0) + d, x = it.x + Math.sin(a) * R, z = it.z + Math.cos(a) * R; if (!p.down([x, z, a * DEG]) || Math.hypot(p.me.x - x, p.me.z - z) > 4) continue; p.face(it.x, it.z); p.press('w', 5, () => { p.face(it.x, it.z); return V.reach && V.reach.it === it && ok(V.reach); }); if (V.reach && V.reach.it === it && ok(V.reach)) return true; } return false; };
  for (const [m, [use]] of Object.entries(HANDS)) {
    const L = p.items.filter(i => i.m === m && i.g === 1); if (!L.length) continue; const it = L.slice(0, 6).find(i => before(i, q => q.use === use)); if (!it) { bad.push(`nobody gets near enough to a ${m}`); continue; } const label = p.label; if (!label || /undefined/.test(label)) bad.push(`E says “${label}” before ${m}`); cap.innerHTML = ''; await p.act(); if (use === 'kago') { /* the bearers ask where to, and one is set down there */ const M = V.map, ask = p.page.el('castle-ezu').querySelector('.ez-side .ct-ph p'); if (!M || !M.on || !V.kago) { bad.push('the bearers do not ask where to'); continue; } const from = [p.me.x, p.me.z]; X.castleMapGo('shiro'); for (let i = 0; i < 60 && (V.fading || Math.hypot(p.me.x - from[0], p.me.z - from[1]) < 20); i++) await later(.25); if (Math.hypot(p.me.x - from[0], p.me.z - from[1]) < 20) bad.push('the palanquin goes nowhere'); if (V.kago) bad.push('the bearers never let go'); n++; said.set(label, ask ? ask.textContent : ''); continue; } await later(use === 'tsubute' ? 1.6 : use === 'hansho' ? 2.2 : 1.3); const t = cap.innerHTML.replace(/<[^>]*>/g, ''); if (!t || /undefined/.test(t)) bad.push(`${m} (${label}) says “${t}”`); n++; said.set(label, t);
    if (use === 'suwaru') { const s = p.me; if (!s.sat) bad.push(`one does not sit down on ${m}`); else { const e = s.y; if (p.label !== '立ちあがる') bad.push(`on ${m} E says “${p.label}”`); p.press('w', .12); if (s.sat) bad.push(`one never gets up from ${m}`); else if (p.room(s.x, s.z) === null) bad.push(`one gets up from ${m} where nobody can stand`); } }
  }
  for (const m of Object.keys(DOORS).filter(k => DOORS[k].over)) {
    const it = p.items.filter(i => i.m === m && i.g === 1).find(i => before(i, q => q.kind === 'climb')); if (!it) { if (p.items.some(i => i.m === m && i.g === 1)) bad.push(`nobody finds the way up ${m}`); continue; } const s = p.me, low = s.y; await p.act(); p.wait(.5); if (!w.room || w.room.tag.item !== it) { bad.push(`E does not lead up ${m}`); continue; } if (s.y < low + 3) bad.push(`up ${m} one is only ${round(s.y - low)} m higher`); const name = X.castleRoomName(w.room); if (!/の上$/.test(name)) bad.push(`up ${m} one is in “${name}”`);
    for (let i = 0; i < 9 && p.label !== '下へ降りる'; i++) { s.yaw = s.gy += 45; p.wait(.1); } if (p.label !== '下へ降りる') { bad.push(`up ${m} E says “${p.label}”`); w.rooms.leave(); continue; } await p.act(); p.wait(.4); if (w.room || p.room(s.x, s.z) === null || Math.abs(s.y - w.town.works.floor(s.x, s.z)) > 1.6) bad.push(`from ${m} one does not come down to the ground`); up++;
  }
  // a night at the inn: nothing goes on by itself but the light
  const inn = p.items.filter(i => i.g === 1 && w.tradeOf(i) === 'yado'); let slept = ''; for (const it of inn.slice(0, 6)) { if (!p.down([it.x + 20, it.z, 0]) || await p.enter(it)) continue; const h = w.room.folk.find(f => f.role === 'host'); if (!h) continue; const was = [ct.koku, ct.steps, ct.totalPractices]; X.castleTalkTo(h); if (!p.talk.picks.some(q => q[0] === 'tomaru')) { bad.push('the inn has no bed'); break; } X.castleTalkStep('tomaru'); const T = p.talk.picks.map(q => q[0]).filter(q => /^nemuru/.test(q)); if (T.length !== 3) bad.push(`the inn offers ${T}`); const done = X.castleTalkStep('nemuru:night'); while (V.fading || !V.nap) { p.wait(.1); await soon(); } p.wait(.3); await done; const at = X.castleHour(ct); if (Math.abs(at - 22) > .2 || Math.abs(w.hour - at) > .3) bad.push(`one wakes at ${round(at)}, and it looks like ${round(w.hour)}`); assert.deepEqual([ct.koku, ct.steps, ct.totalPractices], was, 'Something goes on while one sleeps'); slept = `, and a guest of the inn wakes at ${Math.round(at)} o'clock`; break; } if (inn.length && !slept) bad.push('nobody can sleep at an inn'); V.nap = null; if (w.walk) X.castleWalkEnd();
  none(bad, 'Things within reach'); return `${n} things by the way are used with E, ${up} towers gone up and down${slept}`;
}

/** the hawk: she clears every roof, turns back at the edge of the world, and wherever she comes down one can walk away */
function flight(p) {
  const { w, X, ct } = p, H = w.hawk, bad = []; ct.dogu = { taka: 3 }; let low = 99, far = 0, downs = 0; const fly = (keys, secs) => p.press(keys, secs, () => { if (H.t > 3) { const r = H.y - H.roof(H.x, H.z); if (r < low) low = r; } far = Math.max(far, Math.abs(H.x), Math.abs(H.z)); return false; });
  for (const [x, z, yaw, keys] of [[20, 700, 0, 'w'], [20, 700, 180, 'w shift'], [-300, 520, 90, 'w a'], [300, 520, -90, 'd shift'], [20, 100, 0, 's'], [40, 860, 180, 'shift']]) {
    p.down([x, z, yaw]); X.castleHawk(true); assert(H.on && !w.walk, 'She does not leave the arm'); fly(keys, 9); fly('w', 3); X.castleHawk(false); p.wait(.3); if (H.on || !w.walk) { bad.push(`from ${x}, ${z} one does not come down again`); continue; } downs++; const s = p.me, a = [s.x, s.z]; let free = 0; for (let k = 0; k < 8 && free < 3; k++) { const y = p.room(s.x, s.z); p.stand(a[0], a[1], k * 45, y ?? undefined); p.press('w', 1.4); free = Math.max(free, Math.hypot(s.x - a[0], s.z - a[1])); } if (free < 3) bad.push(`down at ${round(a[0])}, ${round(a[1])} one cannot walk away`);
  }
  ct.dogu = {}; assert(low > 1, `She grazes a roof by ${round(low)} m`); assert(far < 2400, `She leaves the world at ${round(far)}`); none(bad, 'Flying'); return `The hawk clears every roof by ${round(low)} m, and from ${downs} flights one comes down where one can walk away`;
}

// ==================== BEING THERE ====================
/** who stands about and may be spoken to, nearest first */
const idle = p => p.w.people.list.filter(q => /^p_/.test(q.m) && !q.mute && !q.role && !q.held && q.sp < .01 && !p.w.L.man.models[q.m].horse).sort((a, b) => near(p.at(a), p.me) - near(p.at(b), p.me));
/** From the top of the keep: what is said fits the side one looks to and the hour, and one step gives everything back */
async function looksOut(p) {
  const { w, X, V } = p, said = new Map(); for (const h of [12, 22]) {
    w.setHour(h, true); if (!w.walk) p.down('ote'); await Promise.all([X.castleMeet('yagura', ''), until(p, () => w.room && !V.fading)]); assert(w.room && w.room.R.spots.use_nagame, 'One does not get to the window'); const go = X.castleNagame(); assert(V.bare, 'Names and figures stay before the view'); await until(p, () => V.nagame && V.nagame.go); await go;
    for (const yaw of [180, 90, 0, 270]) { const el = p.page.el('castle-caption'); p.me.yaw = p.me.gy = yaw; p.wait(.1); if (said.size % 4) assert(!el.classList.contains('is-on'), 'What was said of one side stays when one looks to another'); V.nagame.at = -1e9; p.wait(.2); const t = el.innerHTML.replace(/<[^>]*>/g, ''); assert(t && !said.has(t), `At ${h}:00, ${yaw} degrees round, it says “${t}”, as at ${said.get(t)}`); said.set(t, h + ':00, ' + yaw); }
    p.press('w', .2); assert(!V.nagame && !V.bare, 'After a step the screen is still bare'); X.castleWalkEnd();
  } w.setHour(12, true); return `${said.size} different things are said, one for every side and hour, and a step gives the screen back`;
}
/** Whoever walks between the eye and the one it rests on is out of the picture, and back again after that */
function between(p) {
  const { w, X } = p; if (!w.walk) p.down('ote'); const q = idle(p).find(f => !p.meet(f)); assert(q, 'Nobody can be spoken to'); X.castleTalkTo(q); p.wait(1.5); const a = p.at(q), e = w.E.cam.position, o = idle(p).find(f => f !== q && near(p.at(f), a) > 6), was = [o.a, o.b], put = (k, side) => { const ux = a.x - e.x, uz = a.z - e.z, l = Math.hypot(ux, uz), x = e.x + ux * k - uz / l * side, z = e.z + uz * k + ux / l * side; o.a = [x, a.y, z]; o.b = [x + .01, a.y, z]; w.people.dirty = true; p.wait(.7); return o.gone || 0; };
  try { const L = [put(.5, 0), put(.5, 2.2), put(.45, .2)]; assert.deepEqual(L.map(Math.round), [1, 0, 1], `Between the two of them, beside them and between them again he is gone by ${L.map(round)}`); X.castleTalkEnd(); p.wait(2.5); assert(!o.gone || near(p.at(o), { x: e.x, z: e.z }) < 1.5, 'After the talk he does not come back'); } finally { [o.a, o.b] = was; w.people.dirty = true; X.castleTalkEnd(); } return 'Somebody who stops between the two is not seen, beside them he is, and after the talk he is back';
}
/** No two of a party share hair, age and face */
function parties(p) {
  const { w, X } = p, bad = [], trait = q => [w.people.cut(q.m, q.seed), lot(q.seed, 6)[0], lot(q.seed, 30)[0]]; let n = 0; if (w.walk) X.castleWalkEnd();
  for (const [id, v] of Object.entries(X.CASTLE_VISITORS)) { w.guest(X.castleGuestFigure(id), v.where, .02, .3); const G = w.stage3.folk.filter(q => /^p_/.test(q.m)); G.forEach((a, i) => { for (const b of G.slice(i + 1)) { const [s, t] = [trait(a), trait(b)]; n++; if (s[0] === t[0] && Math.abs(s[1] - t[1]) < .06 && Math.abs(s[2] - t[2]) < .03) bad.push(`two of those who come with ${v.who} are twins`); } }); w.stage3 = w.fly = w.back = null; }
  none(bad, 'Those who come with a visitor'); assert(n > 10, `Only ${n} pairs were looked at`); w.view('machi', .01); w.place(1); return `${n} pairs among the visitors and their people, and no twins`;
}
/** What somebody in the street says hangs over their head, and goes round whatever else is written on the screen (castlePin in js/20-castle-ui.js) */
function aloud(p) {
  const { X, w, V, page } = p, B = page.el('castle-bubble'), was = [B.offsetWidth, B.offsetHeight, B.style, V.writ, V.writAt, V.hover]; p.town(60); p.down('ote'); p.wait(.4); let seed = 7; const R = (a, b) => a + (b - a) * (seed = seed * 16807 % 2147483647) / 2147483647, css = fs.readFileSync(new URL('../styles/castle.css', import.meta.url), 'utf8'), rule = css.match(/^\.ct-bubble \{[^}]*\}/m)[0]; assert(/translate: -50% -100%/.test(rule) && !/margin/.test(rule), 'The style sheet moves the words as well: ' + rule);
  const heads = w.people.list.map(q => ({ q, a: p.at(q) })).filter(({ q, a }) => !q.hide && !w.L.man.models[q.m].horse && near(a, p.me) < 30).map(({ q, a }) => ({ q, s: w.project(a.x, a.y + 2, a.z) })).filter(({ s }) => s.ok && s.x > 60 && s.x < w.w - 60); assert(heads.length > 3, `Only ${heads.length} people to be seen`); B.style = {}; V.writAt = Infinity; let moved = 0, lost = 0; const bad = [], N = 600;
  for (let i = 0; i < N; i++) { const { q, s } = heads[i % heads.length], W = B.offsetWidth = Math.round(R(90, 330)), H = B.offsetHeight = Math.round(R(44, 128)); V.writ = Array.from({ length: 1 + i % 5 }, () => { const x0 = s.x + R(-320, 200), y0 = s.y + R(-260, 120); return { x0, y0, x1: x0 + R(40, 420), y1: y0 + R(20, 180) }; }); V.hover = { p: q }; V.michi = null; X.castlePin(); if (!V.hover) continue; if (B.classList.contains('is-lost')) { lost++; continue; }
    const [x, y] = B.style.transform.match(/-?[\d.]+/g).map(Number), b = [x - W / 2, y - H, x + W / 2, y], on = V.writ.find(r => b[0] < r.x1 && b[2] > r.x0 && b[1] < r.y1 - .6 && b[3] > r.y0 + .6); if (on) bad.push(`${W}x${H} over ${round(s.x)},${round(s.y)}: the words at ${b.map(Math.round)} lie on what is written at ${[on.x0, on.y0, on.x1, on.y1].map(Math.round)}`); if (b[0] < 0 || b[1] < 4 || b[2] > w.w || b[3] > w.h) bad.push(`${W}x${H}: the words at ${b.map(Math.round)} are cut off by the edge of ${w.w}x${w.h}`); if (Math.abs(x - s.x) > 40) moved++; }
  [B.offsetWidth, B.offsetHeight, B.style, V.writ, V.writAt, V.hover] = was; V.writAt = 0; none(bad, 'What is said in the street'); assert(moved > N / 20 && lost < N / 4, `Of ${N} sayings ${moved} went aside and ${lost} found no room`); return `${N} sayings over the heads of ${heads.length} people: none lies on what is written, ${moved} went aside for it, ${lost} had to wait`;
}

/** A fire bell: whoever is near turns round to it, and goes on a moment later */
function loud(p) {
  const { w } = p; if (!w.walk) p.down('ote'); p.stand(20, 560, 0); p.wait(1); const x = 34, z = 540, n = w.shows.startle(x, z, 42), F = w.shows.fright.slice(); assert(n > 5, `Only ${n} people hear it`); p.wait(1.5); const L = F.filter(f => f.q && f.p.held === f.q), to = L.filter(f => Math.cos(Math.atan2(x - f.q.x, z - f.q.z) - f.q.yaw) > .9).length; assert(L.length > 4 && to > L.length * .6, `${to} of ${L.length} look round`); p.wait(7); assert(!w.shows.fright.length && F.every(f => f.p.held !== f.q), 'Some of them stand there for ever'); return `${to} of ${L.length} people near a fire bell look round to it, and all of them go on`;
}
/** From a roof nobody in the street is spoken to, and nobody calls up. Beside a mill one hears it */
function overhead(p) {
  const { w, X, me: s } = p, q = idle(p).find(f => !p.meet(f)); assert(q); s.stuck = 0; assert(s.meet(), 'Nobody greets one in the street'); const y = s.y; s.y = s.h = y + 5; assert(!s.meet() && !X.castleBarker(w), 'One is greeted on a roof'); s.y = s.h = y;
  const L = X.castleMills(w); assert(L.length > 1, `${L.length} mills`); for (const [d, m] of L) { const it = m.cast[0]; assert(Math.abs(d - Math.hypot(m.x - w.E.cam.position.x, m.y - w.E.cam.position.y, m.z - w.E.cam.position.z)) < .01 && Math.abs(Math.hypot(m.x - it.x, m.z - it.z) - 5.76) < .01, 'A mill sounds from somewhere else than its wheel'); } return `People greet whoever walks by, and nobody up on a roof. ${L.length} mills sound from their wheels`;
}
/** In a tea room one sits, and the eye stays that low however one turns the wheel */
async function low(p) {
  const { w, me: s } = p, it = p.items.find(i => i.m === 'chashitsu' && i.g === 1); assert(it, 'There is no tea room'); assert.equal(await p.enter(it), ''); p.wait(1); const h = () => w.E.cam.position.y - s.y, a = h(); assert(s.low && a > .6 && a < 1.35, `In the tea room the eye is ${round(a)} m up`); s.range(6); p.wait(1); assert(Math.abs(h() - a) < .15, 'The wheel lifts one off the mat'); assert.equal(await p.leave(), ''); p.wait(1); assert(!s.low); return `In the tea room the eye is ${a.toFixed(2)} m above the mats`;
}
/** Upright on a phone the answers stand two by two, and a short one goes up beside another where there is room (.ct-chat-picks in styles/castle.css). The last is the way out and stands in the last row, whatever the lengths of the others */
function ways(p) {
  const { X, ct } = p, was = ct.lang, T = ['失礼する', 'またの機会に', '着物をえらぶ', '仕事の話を聞く', '町のうわさを聞く', 'どの話が合うか聞く', '英語の問いを受ける', 'いまの話の文を直す', '自分の話を、舞台で語る', 'あとで語ると約束する', '話すことで、点をつけてもらう'], el = { hidden: true, innerHTML: '', querySelectorAll: () => [], querySelector: () => null }; let seed = 11, n = 0, alone = 0; const R = k => (seed = seed * 16807 % 2147483647) % k;
  for (const lang of ['ja', 'en', 'both']) { ct.lang = lang; for (let i = 0; i < 300; i++, n++) {
    const L = Array.from({ length: 3 + R(5) }, (_, k) => ['x' + k, T[R(T.length)], R(4) ? '' : 'is-main']); X.castleSpeech(el, { who: 'x', lines: ['x'], picks: L }); const C = [...el.innerHTML.matchAll(/<button type="button" data-act="say" data-id="x\d" class="([^"]*)"/g)].map(m => m[1]); assert.equal(C.length, L.length);
    const free = [], at = C.map(c => { const whole = /is-main|is-hitori/.test(c) || (lang === 'en' ? /is-wide/ : /is-hiro/).test(c); for (let r = 0; ; r++) { free[r] ??= 2; if (free[r] >= (whole ? 2 : 1)) { free[r] -= whole ? 2 : 1; return r; } } }); alone += C.filter(c => /is-hitori/.test(c)).length; assert(at.every(r => r <= at.at(-1)), `${lang}: “${L.at(-1)[1]}” stands in row ${at.at(-1) + 1} of ${Math.max(...at) + 1}, among ${L.map(l => l[1]).join(', ')}`); } }
  ct.lang = was; assert(alone > 20, `Only ${alone} times was there anything to keep it from`); return `${n} pages of answers in three languages: the way out stands in the last row of each, ${alone} times because of a rule for it`;
}

/** A phone held upright: visitors stand in the middle of it, and the face of whoever hears a story is above the words */
function upright(p) {
  const { w, X } = p, cam = w.E.cam, was = [w.canvas.clientWidth, w.canvas.clientHeight], bad = [], to = (a, b) => { w.canvas.clientWidth = w.w = a; w.canvas.clientHeight = w.h = b; /* the next picture asks the canvas how large it is */ cam.aspect = a / b; cam.updateProjectionMatrix(); }; if (w.walk) X.castleWalkEnd(); let most = 0, n = 0, face = 0;
  try { to(390, 844); for (const [id, v] of Object.entries(X.CASTLE_VISITORS)) { w.guest(X.castleGuestFigure(id), v.where, .02, .3); w.c.y0 = undefined; w.place(1); w.place(1); const q = w.stage3.folk[0], o = w.project(q.a[0], q.a[1] + 1.5, q.a[2]); n++; most = Math.max(most, Math.abs(o.x / 390 - .5)); if (!o.front || Math.abs(o.x / 390 - .5) > .15 || o.y < 40 || o.y > 480) bad.push(`${v.who} stands at ${round(o.x)}, ${round(o.y)}`); w.stage3 = w.fly = w.back = null; }
    p.down('ote'); const q = idle(p).find(f => !p.meet(f)); X.castleTalkTo(q); w.attend(true); p.wait(2.5); const a = p.at(q), o = w.project(a.x, a.y + 1.5 * (q.s || 1), a.z); face = o.y / 844; if (!o.front || face < .04 || face > .36) bad.push(`While a story is told the face is ${round(face * 100)}% down the page`); w.attend(false); X.castleTalkEnd(); p.wait(1);
  } finally { to(was[0], was[1]); } none(bad, 'On a phone held upright'); return `${n} visitors stand within ${Math.round(most * 100)}% of the middle, and a listener's face is ${Math.round(face * 100)}% down the page`;
}
/** What the first steps into the street ask for is there before anybody takes them, a little of it with every picture; and a town that stands as it should is not put up twice */
function early(p) {
  const { w, X } = p; p.town(36); if (w.walk) X.castleWalkEnd(); w.sheet.key = ''; let n = 0; for (; w.chores && n < 6000; n++) w.run(1 / 60); assert(!w.chores, 'The small chores never come to an end'); assert(n > 5, 'The map to carry along is made at one go');
  assert(w.sheet.survey(0) && w.sheet.now === w.town.now, 'The map to carry along is not ready'); const M = w.L.man.models, L = p.items.filter(i => !M[i.m].person && Math.hypot(i.x - 20, i.z - 640) < 60), not = new Set(L.filter(i => !(i.m in w.solids)).map(i => i.m)); assert(L.length > 20 && !not.size, `Nobody has looked yet at ${[...not]}`);
  const put = o => { const was = w.town.items, r = X.castleApply(o); assert(r.houses > 50 && r.pop > 300, 'Nobody is counted'); return w.town.items !== was; }; put(); assert(!put({ same: true }), 'The same town is put up twice'); w.town.michi.kindle([p.items.find(i => i.m === 'ishitoro')], true); assert(put({ same: true }), 'A lamp that was lit by hand burns on in a town that is opened anew'); assert(put(), 'A town is not put up when it is asked for'); return `The map and ${new Set(L.map(i => i.m)).size} kinds of things are ready after ${n} pictures`;
}

const PARTS = {
  /** what it is like to be there, where nothing one looks at may be in the way, repeat itself or shout. Part of npm test as well */
  async feel(p, T) {
    p.town(60); await T.check('Looking out from the keep', () => looksOut(p)); p.down('ote'); await T.check('Somebody in between', () => between(p)); await T.check('A bell', () => loud(p)); await T.check('Said aloud', () => aloud(p)); await T.check('Overhead', () => overhead(p)); await T.check('The tea room', () => low(p)); await T.check('The people of a visitor', () => parties(p)); await T.check('A phone held upright', () => upright(p)); await T.check('The way out', () => ways(p)); await T.check('Beforehand', () => early(p));
  },
  /** whoever comes to town, and what it is like to be a guest in it. Part of npm test as well, beside the short visit */
  async guests(p, T) {
    p.town(60); await T.check('Visitors in the town', () => waiting(p)); p.town(60); await T.check('The meeting', () => meeting(p)); await T.check('The procession', () => marched(p)); await T.check('What a house offers', () => offered(p));
    p.town(60); await T.check('The streets by night', () => nightly(p)); await T.check('Out to sea', () => rowed(p)); p.town(60); await T.check('On horseback', () => rides(p));
    p.town(12); await T.check('The rider with good news', () => courier(p)); await T.check('Whoever comes to call', () => callers(p));
  },
  /** the short visit that is part of npm test */
  async quick(p, T) {
    await T.check('The first visit', async () => {
      const { w, X, V, ct } = p.town(0, 22), key = k => X.castleKey({ key: k, target: { tagName: 'DIV', closest: () => null }, preventDefault() {}, stopPropagation() {} }); ct.lighting = 'night'; ct.introDone = false; for (const id of ['cmdk-modal', 'ai-chat-modal', 'data-modal']) p.page.el(id).classList.add('hidden');
      const told = X.castleArrive(); assert(V.skip && w.hour > 6 && w.hour < 8, `The story opens at ${round(w.hour)} o'clock`); p.wait(2); key('f'); assert(V.skip && !w.walk, 'A key for the town is heard during the story'); key('Escape'); await soon(); assert(!V.skip && ct.introDone, 'The story cannot be hurried on'); assert(w.hour < 12, 'The day has jumped'); p.wait(6); assert.equal(w.hour, X.castleHour(ct), 'After the story it is some other hour than the clock says'); await told; return 'The story opens in the morning, a press ends it, and the day runs on to the hour it is';
    });
    await T.check('The town after 24 practices', () => { p.town(24); return stands(p); });
    await T.check('From the sky', () => comes(p)); await T.check('Down in the street', () => strolls(p)); await T.check('The last step', () => traced(p));
    await T.check('Behind the houses', () => behind(p));
    await T.check('Before our eyes', () => bodies(p));
    await T.check('In and out of houses', async () => { const L = p.items.filter(i => i.g === 1 && Math.abs(i.x - 20) < 90 && i.z > 380 && i.z < 700), open = L.find(i => OPENS.has(i.m)), shut = L.find(i => DOORS[i.m] && !OPENS.has(i.m)), told = []; for (const it of [open, shut]) { assert(it, 'No house by the main street'); const why = await p.enter(it); assert.equal(why, '', `The way into ${it.m} at ${round(it.x)}, ${round(it.z)}`); const { room } = p.w, name = p.X.castleRoomName(room); assert(room.folk.length, `Nobody is at home in ${it.m}`); assert.equal(await p.leave(), '', `The way out of ${it.m} at ${round(it.x)}, ${round(it.z)}`); told.push(name.trim()); } return `One walks into an open house (${told[0]}), goes in at a shut door with E (${told[1]}), and out again`; });
    await T.check('Somewhere to go', () => {      // those who cross the street from one shop into another: they start and end under a roof, and nothing stands between the doors
      const { w } = p, F = w.scout, M = w.L.man.models, L = w.people.list.filter(q => q.tag === 'kayoi'), bad = []; let free = 0; assert(L.length > 40, `Only ${L.length} people of the town have somewhere to go`);
      const under = ([x, , z]) => p.items.some(i => i.g === 1 && OPENS.has(i.m) && (() => { const c = Math.cos(i.rot || 0), n = Math.sin(i.rot || 0), s = i.s || 1, u = (c * (x - i.x) - n * (z - i.z)) / s, v = (n * (x - i.x) + c * (z - i.z)) / s, { min, max } = M[i.m]; return u > min[0] && u < max[0] && v > min[2] && v < max[2]; })());
      for (const q of L) { if (!under(q.a) || !under(q.b)) bad.push(`${q.m} starts or ends in the open at ${q.a.map(round)}`); const c = { ...q, a: q.a.slice(), b: q.b.slice() }; if (!F.fit(c)) continue; free++; const [x0, z0, x1, z1] = q.gate, l = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(l / .5); for (const e of [q.lat, -q.lat]) for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n + (z1 - z0) / l * e, z = z0 + (z1 - z0) * i / n - (x1 - x0) / l * e; if ([[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]].some(([a, b]) => { F.square(x + a, z + b); return F.probe(x + a, z + b, w.town.works.floor(x, z) + .1)[1]; })) { bad.push(`something stands in the way of ${q.m} at ${[x, z].map(round)}, step ${i} of ${n}`); break; } } }   /* there on one side of the line, home on the other */
      none(bad, 'On the way to the shop opposite'); assert(free > L.length * .5, `${free} of ${L.length} people find their way free`); return `${free} people cross from one shop into another, and ${L.length - free} stay at home because something stands in the way`;
    });
    await T.check('Next door', () => {
      const { w } = p, bad = [], kinds = new Set(); let n = 0; for (const it of p.items) { const U = unitsOf(it); if (it.g !== 1 || U.length < 2) continue; const L = U.map(u => inside(w, it, { u }).folk); L.forEach((l, i) => { kinds.add(l.map(f => f.m).join(' ')); if (!l.some(f => f.role === 'host')) bad.push(`nobody at home at ${round(it.x)}, ${round(it.z)}`); if (i) { n++; for (const f of l) if (L[i - 1].some(g => g.m === f.m && g.col === f.col && g.seed === f.seed)) bad.push(`the same ${f.m} lives on both sides of a wall at ${round(it.x)}, ${round(it.z)}`); } }); }
      none(bad, 'In the rows of homes'); assert(n > 20 && kinds.size > 3, `${n} pairs of homes, ${kinds.size} kinds of household`); return `${n} pairs of neighbours, and ${kinds.size} kinds of household among them`;
    });
    await T.check('A word with somebody', async () => { const bad = []; let said = null; for (const q of p.w.people.list) { if (q.mute || q.sp > .01 || q.role || p.w.L.man.models[q.m].horse || p.meet(q)) continue; said = await speaks(p, q, q.m, bad); break; } assert(said, 'Nobody in town can be spoken to'); none(bad, 'A talk in the street'); return `${said.who} (${said.rank}) says “${said.line}”, answers and lets one go`; });
    await T.check('Nobody in the way', () => {
      const { w, me: s } = p, was = [s.x, s.z, s.y], L = w.people.list.filter(f => /^p_/.test(f.m) && f.sp < .01 && !w.L.man.models[f.m].horse).map(f => [f, p.at(f)]), bad = []; let n = 0;
      for (const [f, a] of L) {      // one walks up to them from behind somebody else
        if (n >= 120) break; const o = L.find(([g, b]) => g !== f && Math.abs(a.y - b.y) < 1 && near(a, b) > .7 && near(a, b) < 1.4); if (!o) continue; const k = 2 / near(a, o[1]), x = a.x + (o[1].x - a.x) * k, z = a.z + (o[1].z - a.z) * k, y = p.room(x, z); if (y === null) continue; n++; [s.x, s.z, s.y] = [x, z, y];
        const [ex, , ez] = s.frame({ m: f.m, x: a.x, y: a.y, z: a.z, yaw: 0, s: f.s, seed: f.seed }).eye, d = Math.hypot(a.x - ex, a.z - ez), u = (a.x - ex) / d, v = (a.z - ez) / d; if (L.some(([g, b]) => { const t = (b.x - ex) * u + (b.z - ez) * v; return g !== f && Math.abs(a.y - b.y) < 1 && t > -.2 && t < d - .3 && Math.abs((b.x - ex) * v - (b.z - ez) * u) < .30; })) bad.push(f.m);
      }
      [s.x, s.z, s.y] = was; assert(n > 60, `Only ${n} people stand close to others`); assert(bad.length < n * .06, `${bad.length} of ${n} people are hidden behind somebody while one speaks with them`); return `${n} people were walked up to from behind somebody else, and ${n - bad.length} of them are seen in full`;
    });
    await T.check('In the middle of a talk', async () => {
      const { w, X, V } = p, H = w.canvas.heard, at = (x, y) => ({ pointerId: 1, clientX: x, clientY: y, button: 0 }), q = w.people.list.find(f => !f.mute && f.sp < .01 && !f.role && !w.L.man.models[f.m].horse && !p.meet(f)); assert(q, 'Nobody in town can be spoken to'); X.castleTalkTo(q); assert(V.talk); H.pointerdown(at(200, 200)); X.castleTalkEnd(); H.pointermove(at(240, 210)); H.pointerup(at(240, 210));
      X.castleTalkTo(q); assert(V.talk); X.onCastlePracticed({ totalGain: 1, lines: [''], best: null, aside: false }); assert(!V.talk, 'The eye has gone up to the town, and the talk is still open'); V.scene++; p.ct.news = []; if (!w.walk) p.down('ote'); return 'a finger held down when it ends does no harm, and news of a practice closes it before the eye goes up';
    });
    await T.check('A dog', async () => {
      const { w, X, me: s } = p, far = () => { const d = w.shows.pals[0]; return d ? near(d.q, s) : 99; }, L = w.people.list.filter(q => q.pet === 'inu' && q.sp < .01).sort((a, b) => near(p.at(a), s) - near(p.at(b), s)); let dog = null;
      for (const q of L) { const a = p.at(q); for (let k = 0; k < 8 && !dog; k++) { const x = a.x + 1.2 * Math.sin(k * Math.PI / 4), z = a.z + 1.2 * Math.cos(k * Math.PI / 4), y = p.room(x, z); if (y === null) continue; p.stand(x, z, 0, y); p.face(a.x, a.z); p.wait(.2); if (p.label === '犬をなでる') dog = q; } if (dog) break; } assert(dog, 'No dog in town can be petted'); await p.act(); p.wait(6);
      await X.castleJump([20, 700, 0]); p.wait(.4); assert(far() < 3, `Put down elsewhere, the dog is ${round(far())} m away`); let worst = 0; for (const [keys, secs] of [['w', 3], ['w shift', 4]]) { for (let i = 0; i < secs; i++) { p.press(keys, 1); if (i) worst = Math.max(worst, far()); } } assert(worst < 4.5, `The dog falls ${round(worst)} m behind`); p.wait(3); assert(far() < 2.6, `The dog waits ${round(far())} m away`); return `It lets itself be petted, comes along on a jump and keeps within ${round(worst)} m of somebody running`;
    });
    await T.check('Nobody about, and another tab in front', async () => {
      const { w, X, V } = p, a = p.items.find(i => i.g === 1 && OPENS.has(i.m)) && w.people.list.find(q => q.sells && !q.held); assert(a, 'Nobody sells anything'); const at = p.at(a); for (let k = 0; k < 12 && !V.reach; k++) { const x = at.x + 1.6 * Math.sin(k * Math.PI / 6), z = at.z + 1.6 * Math.cos(k * Math.PI / 6), y = p.room(x, z); if (y === null) continue; p.stand(x, z, 0, y); p.face(at.x, at.z); p.wait(.2); } assert(V.reach && p.label, 'Nothing to press beside somebody who sells');
      await X.castleJump([560, 846, -60]); p.wait(.5); assert.equal(p.label, '', 'On an empty beach E still speaks of whoever was there before'); assert(!V.reach, 'Something is within reach on an empty beach'); const x = p.me.x, z = p.me.z; w.start = () => { w.running = true; }; w.running = true; X.castleRest(); assert(V.resting && !w.running && w.walk, 'The town does not rest while another tab is in front'); X.castleWake(); assert(w.running && w.walk && w.walk.x === x && w.walk.z === z, 'Back from another tab one does not stand where one stood'); w.running = false; return 'E falls silent where nobody is, and one comes back from another tab to the same step';
    });
    p.town(60); await T.check('Things within reach', () => hands(p)); p.town(60); await T.check('The people one is sent to', () => asked(p)); await T.check('Seeking them on foot', () => sought(p, 3)); p.town(30); await T.check('Seeking them from anywhere', () => soughtFrom(p)); p.town(60); await T.check('A picture that fails', () => ill(p)); await T.check('Flying with the hawk', () => flight(p));
    await T.check('While the hour passes', () => {
      const { w } = p, C = w.E.sc, seen = [0, 0, 0, 0]; let most = 0, late = 0; p.town(24); p.down('ote'); p.V.minute = Infinity; /* every twenty seconds the page sets the town to the hour it really is, and a leap of hours needs every shadow */ for (const [h, to] of [[5.6, 7], [16.6, 18]]) { w.setHour(h, true); p.wait(.5); w.setHour(to, false, .05); for (let i = 0; i < 900; i++) { for (const c of C) c.go = false; w.run(1 / 60); most = Math.max(most, C.filter(c => c.go).length); C.forEach((c, i) => { seen[i] += c.go; late = Math.max(late, Math.abs(w.E.hour - c.h)); }); } }
      assert(seen.every(n => n > 5), `One of the shadows stands still: ${seen}`); assert(most < 3, `${most} shadows are drawn anew for one picture`); assert(late < .12, `A shadow is ${round(late * 60)} minutes behind the sun`); p.V.minute = performance.now(); w.setHour(12, true); return `The shadows follow in turns, ${most} at a time at most and never more than ${Math.ceil(late * 60)} minutes behind`;
    });
    await T.check('Shaders', () => { none(unnamed(p.w), 'Named by nobody, and so made while one walks'); return 'Everything that was drawn on the way had its shader named beforehand'; });
    await T.check('The page for strangers', () => shown(p));
  },
  /** everything one can lay hands on, in towns of two sizes */
  async hands(p, T) { for (const n of [120, 200]) { p.town(n); await T.check(`Things within reach after ${n} practices`, () => hands(p)); } },
  /** the great gates, bridges, steps and ways */
  async paths(p, T) {
    for (const n of [0, 12, 60, 160]) { p.town(n); await T.check(`The rider with good news after ${n} practices`, () => courier(p)); }
    for (const n of [2, 24, 60, 160]) { p.town(n); await T.check(`Whoever comes to call after ${n} practices`, () => callers(p)); }
    for (const n of [0, 6, 24, 60, 210]) { p.town(n); p.down('ote'); await T.check(`The castle after ${n} practices`, () => castleWays(p)); if (n > 50) await T.check(`Gates after ${n} practices`, () => gates(p)); await T.check(`Behind the houses after ${n} practices`, () => behind(p)); if (n === 60) { await T.check('The view of the gates', () => row(p)); await T.check('Pointing at the great works', () => pointing(p)); p.town(n); p.down('ote'); await T.check('The long bridge', () => bridge(p)); await T.check('The river', () => quays(p)); } }
  },
  /** everybody one may be sent to, sought on foot in a town of every size */
  ...Object.fromEntries([14, 30, 60, 160].map(n => ['seek' + n, async (p, T) => { p.town(n); await T.check(`Seeking them on foot after ${n} practices`, () => sought(p, 21, 0, n === 30 ? .05 : .1)); }])),
  /** the whole map, pressed every nine metres */
  async map(p, T) { p.town(60); p.down('ote'); await T.check('The map', () => mapDrops(p)); },
  /** the same in three parts, to be walked side by side */
  ...Object.fromEntries([1, 2, 3].map(k => ['map' + k, async (p, T) => { p.town(60); p.down('ote'); await T.check('The map, part ' + k, () => mapDrops(p, k - 1, 3)); }])),
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const want = process.argv.slice(2), names = want.length ? want : ['quick'], wrong = names.filter(n => !PARTS[n]); if (wrong.length) { console.log(`No part called ${wrong.join(', ')}. There are: ${Object.keys(PARTS).join(', ')}`); process.exit(2); }
  const T = tally(), p = await Player.open(); for (const n of names) try { await PARTS[n](p, T); } catch (e) { T.bad.push(n); console.log(`FAIL: ${n} broke off\n   ${String(e && e.stack || e).split('\n').filter(l => l.trim() && l.length < 400).join('\n   ')}`); } process.exit(T.bad.length ? 1 : 0);
}
