// Envoys from over the sea are met with a procession: flutes and drums go before them up the main street, over the bridge and in at the castle gate, and the street comes out to see it.
// The way through the street is found as it is for the rider with good news (courier.js). These walk it in step, two by two, and one may walk along.
import { clamp, lerp, smooth } from './engine.js';
import { Courier } from './courier.js';
import { Feet } from './walk.js';
import { OTE, warp } from './plan.js';

const PACE = 1.14, BRIDGE = 312, INNER = 236, PLAIN = /^p_(chonin|onna|kasa|ninsoku|kodomo|samurai|so|hyakusho|botefuri)$/, TAU = Math.PI * 2, turn = a => a - TAU * Math.round(a / TAU);
/** who goes where: metres behind the head of it, metres to the left of the middle, and for the town's own people the figure and two colours */
const BAND = [[0, .74, 'p_fue', 'white', 'deepred'], [0, -.74, 'p_fue', 'white', 'deepred'], [2, .8, 'p_taiko', 'white', 'indigo'], [2, -.8, 'p_taiko', 'white', 'indigo']], SUITE = [[4.9, 0], [6.9, .74], [6.9, -.74], [8.7, .74], [8.7, -.74]], GUARD = [[10.9, .78, 'p_samurai', 'navy', 'grey'], [10.9, -.78, 'p_samurai', 'navy', 'grey']], BEHIND = [[13, 1.1, 'p_kodomo', 'red', 'indigo'], [13.7, -.5, 'p_kodomo', 'green', 'persim'], [14.6, .6, 'p_kodomo', 'sky', 'deepred']];
/** how long it all is from the first flute to the last child */
const LONG = 15;
export class Gyoretsu extends Courier {
  constructor(w) { super(w); this.list = []; }
  /** From the last free stretch of the street before the bridge, over it and through the gate, as far as feet can go */
  way() {
    this.feet ||= Object.assign(new Feet(this.w), { loose: true }); let P = null; for (let z = BRIDGE + 120; z > BRIDGE + 50 && !P; z -= 8) P = this.lane(z, BRIDGE); if (!P) return null; this.open = P.length - 1;
    const F = this.feet; let [x, y, z] = P[P.length - 1]; while (z > INNER) { const q = warp(OTE, z - 1), nx = lerp(x, q[0], .12), nz = z - 1, d = Math.hypot(nx - x, nz - z); F.gather(nx, nz); const h = F.step(nx, nz, y, (nx - x) / d, (nz - z) / d); if (h === null) break; x = nx; y = h; z = nz; P.push([x, y, z]); } return P;
  }
  /** Off they go, with the envoy and his people in the middle: folk as w.party gives them. Gives the place beside the road to see them come from, [x, z, yaw in degrees], or null when there is no way through */
  start(folk) {
    const w = this.w, pal = w.L.pal; this.end(); const P = this.way(); if (!P) return null; this.lay(P); this.s = LONG + .5; this.t = 0; this.v = 0; this.now = w.town.now; const one = ([back, off, m, a, b], i, o = {}) => ({ m, x: 0, y: 0, z: 0, yaw: 0, st: i * .29 % 1, go: 1, v: PACE, s: 1.03, col: pal[a] | pal[b] << 6, seed: .07 + i * .381 % .9, hid: 'gyo:' + i, mute: true, back, off, ...o });
    this.list = [...BAND.map((q, i) => one(q, i)), ...SUITE.slice(0, folk.length).map((q, i) => one(q, 20 + i, { m: folk[i].m, col: folk[i].col, seed: folk[i].seed, s: folk[i].s })), ...GUARD.map((q, i) => one(q, 30 + i)), ...BEHIND.map((q, i) => one(q, 40 + i, { child: true }))]; this.eye = this.stand([LONG + 19, LONG + 16, LONG + 22, LONG + 13, LONG + 25], [-2.9, 2.9, -3.4, 3.4], 5); /* they pass on the right, where the lord's own back is not in the way */ this.on = true; this.step(0);
    const [ex, , ez] = this.beside(...this.eye); this.mi = this.line([ex, ez]); w.crowd(); w.cast(); const q = this.list[4]; return [ex, ez, Math.atan2(ex - q.x, ez - q.z) * 180 / Math.PI];
  }
  /** the people of the street along both sides of it, as near as they can stand, and nobody where the lord stands */
  line([ex, ez]) {
    const w = this.w, F = this.feet, near = w.people.list.filter(p => PLAIN.test(p.m) && p.a && !p.show && !p.trade && !p.role && !p.sells && Math.abs(p.a[0] - ex) < 110 && Math.abs(p.a[2] - ez) < 150), out = []; if (!near.length) return out;
    for (let j = 0, s = 4; s < this.open - 2; j++, s += 1.25) { const o = j & 1 ? 1 : -1; for (let d = 2.5 + (j * .381 % 1) * .8; d < 6; d += .4) { const [x, y, z] = this.beside(s, o * d); if (Math.hypot(x - ex, z - ez) < 1.5) break; F.square(x, z); const [h, no] = F.probe(x, z, y + .1); if (no || Math.abs(h - y) > .3 || F.wet(x, z, h) || w.town.now.fairs.some(f => f.way > 0 && Math.hypot(f.x - x, f.z - z) < f.way)) continue; const p = near[Math.floor(j * .618034 % 1 * near.length)]; out.push({ m: p.m, x, y: h, z, yaw: 0, st: 0, go: 0, v: .01, s: p.s, col: p.col, seed: p.seed, hid: 'mi:' + j, mute: true, along: s }); break; } } return out;
  }
  /** the street itself is theirs: whoever would walk through it is somewhere else today */
  gather(all) { if (!this.P) return all; const [x0, x1, z0, z1] = [Math.min(...this.P.map(p => p[0])) - 6.4, Math.max(...this.P.map(p => p[0])) + 6.4, this.P[this.P.length - 1][2] - 2, this.P[0][2] + 2], out = (p, i, lo, hi) => Math.max(p.a[i], p.b[i]) + (p.lat || 0) < lo || Math.min(p.a[i], p.b[i]) - (p.lat || 0) > hi; return all.filter(p => !p.a || p.show || p.trade || p.sells || out(p, 0, x0, x1) || out(p, 2, z0, z1)); }
  /** it is over, or the town has become another */
  end() { if (!this.on) return; this.on = false; this.list = this.mi = []; const w = this.w; w.crowd(); w.cast(); w.poke(1); }
  /** who is to be drawn */
  get all() { return this.on ? [...this.list, ...this.mi || []] : []; }
  /** the band, for the ears: [how far off, where] */
  heard() { if (!this.on) return []; const q = this.list[2], c = this.w.E.cam.position; return [[Math.hypot(q.x - c.x, q.z - c.z), { kind: 'gyo', k: 'gyo', x: q.x, z: q.z, cast: [q], seed: .2 }]]; }
  step(dt) {
    if (!this.on) return; const w = this.w, s = w.walk, L = this.S[this.S.length - 1], far = s ? Math.min(...this.list.map(q => Math.hypot(q.x - s.x, q.z - s.z))) : 0; if (w.town.now !== this.now || this.t && s && far > 190) { this.end(); return; }
    this.t += dt; this.v = lerp(this.v, this.s < L - .2 ? PACE : 0, 1 - Math.exp(-dt * 1.8)); this.s = Math.min(L, this.s + this.v * dt); let moved = false;
    for (const q of this.list) {
      const a = this.at(Math.max(0, this.s - q.back + (q.child ? .5 * Math.sin(this.t * .9 + q.off * 3) : 0))), k = q.off * (this.s - q.back > this.open - 2 ? .8 : 1) + (q.child ? .35 * Math.sin(this.t * .7 + q.off * 5) : 0), x = a[0] + a[4] * k, z = a[2] - a[3] * k, m = this.t ? Math.hypot(x - q.x, z - q.z) : 0; q.y = this.t ? lerp(q.y, a[1], 1 - Math.exp(-dt * 9)) : a[1]; q.x = x; q.z = z; q.yaw += turn(Math.atan2(a[3], a[4]) - q.yaw) * (this.t ? 1 - Math.exp(-dt * 6) : 1); w.tomo.legs(q, m, Math.max(dt, 1e-3)); if (m > 1e-4) moved = true;
    }
    /* every head follows the envoy from when the flutes are near until the last child is past */ const e = this.list[4]; for (const q of this.mi || []) { const d = this.s - q.along, to = this.at(d < 0 ? this.s : d > LONG + 6 ? this.s - LONG : clamp(this.s - 4.9, q.along - 7, q.along + 7)); q.yaw += turn(Math.atan2(to[0] - q.x, to[2] - q.z) - q.yaw) * (this.t ? 1 - Math.exp(-dt * 2.2) : 1); }
    if (moved) w.poke(.4); /* they have arrived: when nobody looks that way any more, everybody is back at their work */ if (this.s >= L - .3 && !this.seen(e)) this.end();
  }
  /** is the street, or the place they have come to, before anybody's eyes? */
  seen(e) { const w = this.w, c = w.E.cam, d = w.T, a = [d.x - c.position.x, d.z - c.position.z], l = Math.hypot(...a) || 1, by = (x, z) => { const u = x - c.position.x, v = z - c.position.z, r = Math.hypot(u, v); return r < 8 || r < 130 && (u * a[0] + v * a[1]) / l / r > .35; }; return !w.inner && (by(e.x, e.z) || (this.mi || []).some(q => by(q.x, q.z))); }
}
