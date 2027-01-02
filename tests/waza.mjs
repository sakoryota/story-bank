// What a body can do besides walking (js/castle/waza.js): leap, drop, swim, climb, and be kept nowhere. Nothing is drawn; the lord, his companions and his dog move through the town's own walls and water.
// node tests/waza.mjs [leap roofs water keep wander band eye rim bits]   (npm test runs all of it)
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { tally } from './castle-load.mjs';
import { Player } from './castle-play.mjs';
import { RIM, WAZA } from '../js/castle/waza.js';
import { Shape } from '../js/castle/shape.js';

const DT = 1 / 60, RAD = Math.PI / 180;
/** the lord, moved by hand and key with nothing else going on */
class Body {
  static async open(n = 60) { const b = new Body(), p = b.p = await Player.open(); p.town(n); p.down([20, 560, 0]); b.w = p.w; return b; }
  get s() { return this.w.walk; } get m() { return this.s.waza; }
  /** feet on the ground at x, z, looking that way (degrees; 0 is north, 90 west) */
  put(x, z, yaw = 0) { const { s, w } = this; w.keys.clear(); Object.assign(s, { x, z, goal: null, v: [0, 0], yaw, gy: yaw, pitch: -9, gp: -9, auto: false, rush: false }); s.y = s.h = w.town.works.floor(x, z); s.feet.at = [1e9, 1e9]; s.feet.gather(x, z); s.put(); s.me.yaw = (yaw + 180) * RAD; s.range(4.6); w.tomo.gather(); return this; }
  /** keys held for so long; each: what to look at in every frame, and true ends it */
  go(keys, secs, each) { const { w, s } = this; w.keys.clear(); for (const k of keys.split(' ').filter(Boolean)) w.keys.add(k); let t = 0; for (; t < secs; t += DT) { w.E.time += DT; s.place(DT); w.tomo.step(DT); assert(Number.isFinite(s.x + s.y + s.z + s.me.yaw + s.bd), 'The lord is nowhere'); if (each && each(t)) break; } w.keys.clear(); return t; }
  leap() { return this.m.leap(); }
  /** the nearest building of a kind, and a spot so many metres before its front */
  before(m, out = this.w.L.man.models[m].max[2] + 1.3) { const it = this.p.items.filter(i => i.m === m).sort((a, b) => Math.hypot(a.x - 20, a.z - 560) - Math.hypot(b.x - 20, b.z - 560))[0], a = it.rot || 0, x = it.x + Math.sin(a) * out, z = it.z + Math.cos(a) * out; return [x, z, Math.atan2(x - it.x, z - it.z) / RAD]; }
  over(y = this.s.y) { return y - this.w.town.works.floor(this.s.x, this.s.z); }
}
let B = null; const body = async () => B ||= await Body.open(), f = v => v.toFixed(1);

const CHECKS = {
  leap: ['A leap', async () => {
    const b = await body(); b.put(20, 640); let top = 0; const y0 = b.s.y; b.leap(); const t = b.go('', 2, () => { top = Math.max(top, b.s.y - y0); return !b.m.air; }); assert(top > .7 && top < 1.3 && t < .9, `A standing leap goes ${f(top)} m up and takes ${f(t)} s`);
    b.put(20, 640, 180); b.go('w shift', 1.2); const z = b.s.z; b.leap(); b.go('w shift', 2, () => !b.m.air); const far = b.s.z - z; assert(far > 4.5 && far < 9, `A running leap is ${f(far)} m long`); assert(!b.m.off && Math.abs(b.over()) < .05, 'He did not land on the ground');
    return `${f(top)} m up from where one stands, ${f(far)} m far at a run`;
  }],
  roofs: ['Roofs, and down again', async () => {
    const b = await body(), L = []; for (const [m, n] of [['machi_b', 2], ['nagaya', 1]]) { if (!b.p.items.some(i => i.m === m)) continue; b.put(...b.before(m)); const y = b.s.y; for (let i = 0; i < n; i++) { b.leap(); b.go('w', 1.7); } assert(b.s.y - y > (n > 1 ? 4.5 : 2.3), `${m}: ${n} leaps bring him only ${f(b.s.y - y)} m up`); assert(b.m.off, `${m}: he is not on it`); L.push(f(b.s.y - y)); b.go('w shift', 9, () => !b.m.off && !b.m.air && b.over() < .1); assert(b.over() < .6, `${m}: he does not come down again`); }
    return `${L.join(' and ')} m up with a leap or two, and down on the other side on both feet`;
  }],
  water: ['Water', async () => {
    const b = await body(); b.put(60, 846, 180); b.go('w shift', 3); assert(b.m.swims > .9, 'Off the quay one does not swim'); assert(Math.abs(b.s.y - (0 - WAZA.float)) < .15, `He floats at ${f(b.s.y)} m`); const z = b.s.z; b.go('w', 3); assert(b.s.z - z > 4, 'One does not get on in the water'); b.s.gy += 180; b.s.yaw += 180; const t = b.go('w', 30, () => b.s.y > 2 && !b.m.pull && !b.m.air); assert(b.s.y > 2, 'There is no way out of the harbour');
    let m = 330; while (b.w.town.works.floor(120, m) > 9 && m > 200) m--; b.put(120, m + 6); b.go('w shift', 8, () => b.m.swims > .9); assert(b.m.swims > .9, 'There is no water in the moat'); b.go('w', 60, () => b.s.y > 15.5); assert(b.s.y > 15.5, `He is still in the moat at ${f(b.s.x)}, ${f(b.s.z)}, ${f(b.s.y)} m`);
    return `off the quay, ${f(t)} s back to it and up, and through the moat up its wall of stone`;
  }],
  keep: ['The keep from outside', async () => {
    const b = await body(), it = b.p.items.filter(i => /^tenshu/.test(i.m)).sort((a, c) => b.w.L.man.models[c.m].max[1] - b.w.L.man.models[a.m].max[1])[0]; assert(it, 'There is no keep'); const M = b.w.L.man.models[it.m], out = M.max[2] * (it.s || 1) + 2, x = it.x + Math.sin(it.rot || 0) * out, z = it.z + Math.cos(it.rot || 0) * out; b.put(x, z, Math.atan2(x - it.x, z - it.z) / RAD); const y = b.s.y; let top = 0, last = 0; const t = b.go('w', 60, t => { if (t - last > .7) { last = t; b.leap(); } top = Math.max(top, b.s.y - y); return top > 18; }); assert(top > 18, `He gets ${f(top)} m up the keep`); return `${f(top)} m up it in ${Math.round(t)} s`;
  }],
  wander: ['Nobody is ever caught', async () => {
    const b = await body(); let R = 97, n = 0, off = 0; const rnd = () => (R = R * 16807 % 2147483647) / 2147483647, bad = [], K = ['w', 'w shift', 'w a', 'w d', 'w shift', 's', 'a shift', 'd']; for (const [x, z] of [[20, 640], [60, 846], [0, 345], [-90, 470], [150, 420], [-242, 200], [60, 20], [300, 420]]) {
      b.put(x, z, rnd() * 360); let low = 0, shut = 0; for (let i = 0; i < 12; i++) { b.s.gy += (rnd() - .5) * 200; let hop = rnd() * .8; b.go(K[Math.floor(rnd() * K.length)], 2.2, t => { if (t > hop) { hop = t + .5 + rnd(); b.leap(); n++; } const under = -b.over(); low = under > .6 && !b.w.inner && !(b.m.swims || b.m.deep) ? low + 1 : 0; shut = !b.m.pull && !b.m.air && !b.m.hold && b.m.off && b.s.feet.free(b.s.x, b.s.z, b.s.y)[1] ? shut + 1 : 0; if (b.m.off) off++; if (low === 30) bad.push(`under the ground at ${f(b.s.x)}, ${f(b.s.z)}`); if (shut === 60) bad.push(`caught at ${f(b.s.x)}, ${f(b.s.z)}, ${f(b.s.y)} m`); }); } b.go('', 3); if (b.m.air) bad.push(`still falling from ${f(x)}, ${f(z)}`); }
    assert.deepEqual(bad, []); return `${n} leaps at random from 8 places, ${Math.round(off * DT)} s of it on roofs, walls and in the water, and every time he goes on his way`;
  }],
  band: ['Companions come along', async () => {
    const b = await body(), T = b.w.tomo, far = () => Math.max(...T.list.map(q => Math.hypot(q.x - b.s.x, q.z - b.s.z, q.y - b.s.y))); T.set(['a', 'b', 'c'].map((id, i) => ({ id, m: 'p_tono', col: 0, seed: .2 + i * .2, s: 1 }))); let most = 0, P = null; const even = () => { const Q = T.list.map(q => [q.x, q.y, q.z]); if (P) Q.forEach((q, i) => { most = Math.max(most, Math.hypot(...q.map((v, k) => v - P[i][k]))); }); P = Q; }, at = (...a) => { b.put(...a); P = null; };
    try { at(60, 846, 180); b.go('w shift', 2, even); b.go('w', 6, even); b.go('', 2, even); assert(far() < 7 && T.list.every(q => q.act === 3 && q.afloat), 'They do not swim after him'); b.s.gy += 180; b.go('w', 25, () => { even(); return b.s.y > 2 && !b.m.pull; }); b.go('w', 4, even); b.go('', 12, even); assert(far() < 6 && T.list.every(q => !q.act), `They do not come out of the water: ${f(far())} m`);
      at(...b.before('machi_b')); b.go('', .5, even); for (let i = 0; i < 2; i++) { b.leap(); b.go('w', 1.9, even); } b.go('w', 1, even); b.go('', 7, even); const up = T.list.filter(q => q.y - b.w.town.works.floor(q.x, q.z) > 2).length; assert(up === 3, `${up} of them come up onto the roof`); for (const [i, q] of T.list.entries()) for (const o of T.list.slice(i + 1)) assert(Math.hypot(q.x - o.x, q.z - o.z, q.y - o.y) > .6, 'Two of them stand in one spot'); b.go('w shift', 9, () => { even(); return !b.m.off && !b.m.air && b.over() < .1; }); b.go('', 9, even); assert(far() < 6, `They stay up there: ${f(far())} m`);
    } finally { T.clear(); } assert(most < .7, `One of them leaps ${f(most)} m in a sixtieth of a second`); return `through the harbour and over a house, and nobody moves faster than ${Math.round(most / DT)} m/s`;
  }],
  eye: ['One never loses sight of oneself', async () => {
    const b = await body(); let R = 7, n = 0, hid = 0, run = 0, worst = 0; const rnd = () => (R = R * 16807 % 2147483647) / 2147483647, K = ['w', 'w shift', 'w a', 'w d', '', 'a', 'd']; for (const [x, z] of [[20, 640], [14, 612], [-90, 470], [150, 425], [-242, 200], [0, 720]]) { b.put(x, z, rnd() * 360); for (let i = 0; i < 9; i++) { b.s.gy += (rnd() - .5) * 150; b.go(K[Math.floor(rnd() * K.length)], 2, () => { n++; if (b.s.me.hide) { hid++; run++; worst = Math.max(worst, run); } else run = 0; }); } } assert(hid / n < .05 && worst * DT < 4, `For ${(hid / n * 100).toFixed(0)}% of the time there is nobody to be seen, once for ${f(worst * DT)} s`); return `${(hid / n * 100).toFixed(1)}% of the time the eye is too close, among houses, in shops and along walls`;
  }],
  rim: ['The end of the province', async () => {
    const b = await body(), said = []; const was = b.w.on.rim; b.w.on.rim = k => said.push(k); try { const L = []; for (const [x, z, yaw, at] of [[RIM.x - 30, 1250, -90, s => s.x], [725, RIM.n + 30, 0, s => -s.z]]) { b.put(x, z, yaw); b.go('w shift', 60); const d = at(b.s); L.push(Math.round(d)); assert(d < (z < 0 ? -RIM.n : RIM.x) + RIM.soft + 2, `He walks off the map: ${f(d)} m`); assert(said.length === L.length, `At ${f(d)} m nobody has told him why it goes no farther`); const q = Math.hypot(b.s.x, b.s.z); b.s.gy += 180; b.s.yaw += 180; b.go('w shift', 6); assert(Math.hypot(b.s.x, b.s.z) < q - 2, 'He does not get back out of the mist'); } assert(said.every(k => k === 'land')); return `the mist holds one at ${L.join(', ')} m, and lets one go back`; } finally { b.w.on.rim = was; }
  }],
  bits: ['What is solid, read a little at a time', async () => {
    const b = await body(), { w } = b, F = w.walk.feet, K = ['bits', 'sur', 'pool', 'veil', 'top', 'hi'], whole = m => { const s = Shape.of(w.L, m); s.read(); return s.rise(); }, same = (a, c, m) => { for (const k of K) { const x = a[k], y = c[k]; assert(!x === !y && (!x || x.length === y.length && x.every((v, i) => v === y[i])), `${m} comes out otherwise: ${k}`); } }; let most = 0;
    const all = Object.keys(w.L.man.models), L = ['tenshu_2', 'goten_a', 'machi_a', 'machi_b', 'ike_b', all.find(k => /bashi$/.test(k)), ...all.filter(k => /^in_/.test(k)).slice(0, 4)].filter(m => w.L.geo[m]); assert(L.length > 8, `Only ${L} are there`);
    for (const m of L) { const a = whole(m), c = Shape.of(w.L, m); let n = 0; while (!c.read(0)) n++; while (!c.rise(0)) n++; most = Math.max(most, n); same(a, c, m); } assert(most > 3, `Nothing was read in more than ${most} bits`);
    /* begun for later, and needed at once */ const m = L.find(k => { const s = Shape.of(w.L, k); return !s.read(0); }), had = F.models[m]; delete F.models[m]; w.half = null; F.ahead(m, 0); assert(w.half && !(m in F.models), 'A large shape is read in one go while somebody runs'); const s = F.model(m); s.rise(); same(whole(m), s, m); assert(!w.half); F.models[m] = had; return `${L.length} shapes are the same in up to ${most} bits as in one piece`;
  }],
};
/** only: the names of the checks that are wanted, or none for all of them */
export default async function waza(only = []) { const T = tally(); assert(only.every(k => CHECKS[k]), `There is ${Object.keys(CHECKS).join(', ')}`); for (const [k, [name, run]] of Object.entries(CHECKS)) if (!only.length || only.includes(k)) await T.check(name, run); return T.bad; }
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit((await waza(process.argv.slice(2))).length ? 1 : 0);
