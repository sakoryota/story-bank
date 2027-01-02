// Good news on its way up the main street to the castle, at a gallop: what is shown when a story beats its own best score.
// He keeps to the road through every bend of it, goes round whatever stands there, and whoever would be in his way is somewhere else today.
import { THREE, clamp, lerp, smooth } from './engine.js';
import { OTE, warp } from './plan.js';
import { Feet, Dust } from './walk.js';

const PACE = 12.5, GATE = 332, LONG = 100, LANE = .5, SIDE = 11, V3 = THREE.Vector3, PLAIN = /^p_(chonin|onna|kasa|botefuri|ninsoku|kodomo|samurai|so|hyakusho)$/;
/** how long the film is, in seconds */
export const FILM = 6.8;
export class Courier {
  constructor(w) { this.w = w; this.on = this.film = false; }
  /** The way: a point [x, y, z] for every metre of the last LONG metres of the street before the castle, or, if no horse gets through there, of the nearest stretch where one does. null when there is none */
  route() { for (let z = GATE; z + LONG < 846; z += 20) { const P = this.lane(z + LONG, z); if (P) return P; } return null; }
  lane(z0, z1) {
    const F = this.feet ||= Object.assign(new Feet(this.w), { big: true, loose: true }), floor = (x, z) => this.w.town.works.floor(x, z), n = z0 - z1, N = 2 * SIDE + 1, shows = this.w.town.now.fairs.filter(s => s.way > 0), at = (i, o) => warp(OTE + o, z0 - i), shut = new Uint8Array((n + 1) * N);
    for (let i = 0; i <= n; i++) for (let k = 0; k < N; k++) { const [x, z] = at(i, (k - SIDE) * LANE); F.square(x, z); const y = floor(x, z), [h, no, on] = F.probe(x, z, y + .1); shut[i * N + k] = no || Math.abs(h - y) > .35 || !on && F.wet(x, z, h) || shows.some(s => Math.hypot(s.x - x, s.z - z) < s.way + .9) ? 1 : 0; }
    const tight = (i, k, r) => { for (let a = -1; a < 2; a++) for (let b = -r; b <= r; b++) { const I = i + a, K = k + b; if (K < 0 || K >= N || I >= 0 && I <= n && shut[I * N + K]) return true; } return false; }, cost = (i, k) => tight(i, k, 2) ? Infinity : .03 * ((k - SIDE) * LANE) ** 2 + (tight(i, k, 4) ? .4 : 0);
    let D = Array.from({ length: N }, (_, k) => cost(0, k)); const from = []; for (let i = 1; i <= n; i++) { const f = [], E = D.map((_, k) => { let b = Infinity; for (let j = k - 1; j < k + 2; j++) if (j >= 0 && j < N && D[j] + .8 * Math.abs(j - k) < b) { b = D[j] + .8 * Math.abs(j - k); f[k] = j; } return b + cost(i, k); }); from.push(f); D = E; }
    let k = D.indexOf(Math.min(...D)); if (D[k] === Infinity) return null; let O = [k]; for (let i = n - 1; i >= 0; i--) O.unshift(k = from[i][k]); O = O.map(q => (q - SIDE) * LANE);
    // A horse at a gallop does not turn on the spot. In the strip of road that is free around this way he takes the gentlest line there is, as a rod would lie that is pushed through it: the road's own bends count too
    const mid = O.map((_, i) => at(i, 0)[0]), free = O.map((o, i) => { let a = Math.round(o / LANE) + SIDE, b = a; while (a > 0 && !tight(i, a - 1, 2)) a--; while (b < N - 1 && !tight(i, b + 1, 2)) b++; return [a, b].map(q => mid[i] + (q - SIDE) * LANE); }), X = O.map((o, i) => mid[i] + o), hold = (i, x) => { X[i] = clamp(x, ...free[i]); };
    for (let r = 32; r; r >>= 1) for (let t = 0; t < 240; t++) for (let i = 0; i <= n; i++) { const a = X[Math.max(0, i - r)], b = X[Math.min(n, i + r)], a2 = X[Math.max(0, i - 2 * r)], b2 = X[Math.min(n, i + 2 * r)]; hold(i, i < r ? 2 * b - b2 : i > n - r ? 2 * a - a2 : i < 2 * r || i > n - 2 * r ? (a + b) / 2 : (4 * (a + b) - a2 - b2) / 6); }
    O = X.map((x, i) => x - mid[i]);
    return O.map((o, i) => { const [x, z] = at(i, o); return [x, floor(x, z), z]; });
  }
  /** [x, y, z, heading x, heading z] after s metres, and beyond the ends of the way straight on */
  at(s) { const { P, S } = this, L = S[S.length - 1], q = clamp(s, 0, L), pos = u => { const v = clamp(u, 0, L); let i = Math.min(S.length - 2, Math.floor(v)); while (i && S[i] > v) i--; while (i < S.length - 2 && S[i + 1] < v) i++; const k = (v - S[i]) / (S[i + 1] - S[i]); return [0, 1, 2].map(a => lerp(P[i][a], P[i + 1][a], k)); }, a = pos(q - 1.4), b = pos(q + 1.4), p = pos(q), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, ux = (b[0] - a[0]) / l, uz = (b[2] - a[2]) / l; return [p[0] + ux * (s - q), p[1], p[2] + uz * (s - q), ux, uz]; }
  lay(P) { this.P = P; this.S = [0]; for (let i = 1; i < P.length; i++) this.S.push(this.S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2])); return this.S[P.length - 1]; }
  /** where to stand to see him come, and pass: beside the road, with as much of it in sight as there is. [metres along, metres to his left] */
  stand(S = [34, 31, 37, 28, 40], O = [2.6, -2.6, 3.2, -3.2], side = 0) {
    const { P, feet: F } = this, X = P.map(p => p[0]), Z = P.map(p => p[2]); F.take(Math.min(...X) - 9, Math.min(...Z) - 2, Math.max(...X) + 9, Math.max(...Z) + 2); let best = null, most = -1;
    for (const s of S) for (const o of O) { const [x, y, z] = this.beside(s, o); if (F.probe(x, z, y + .1)[1]) continue; let n = -.06 * Math.abs(s - S[0]) - .3 * (Math.abs(o) - Math.abs(O[0])) + side * (o * O[0] > 0); for (let q = 2; q < s - 2; q += 4) { const r = this.at(q); for (const h of [1, 2.1]) if (F.clear(x, z, r[0], r[2], r[1] + h)) n++; } if (n > most) { most = n; best = [s, o]; } }
    return best || [S[0], O[0]];
  }
  beside(s, o) { const [x, , z, ux, uz] = this.at(s), X = x + uz * o, Z = z - ux * o; return [X, this.w.town.works.floor(X, Z), Z]; }
  /** the people in the street while he rides: some of those about stand along the road to see him pass, and nobody is where he will be */
  gather(all) {
    const w = this.w, F = this.feet, t0 = w.E.time - this.t, L = this.S[this.S.length - 1], mid = this.at(L / 2), near = all.filter(p => PLAIN.test(p.m) && p.a && !p.show && !p.trade && !p.knot && !p.duo && !p.role && !p.star && !p.sells && !p.keep && Math.abs(p.a[0] - mid[0]) < 90 && Math.abs(p.a[2] - mid[2]) < 130), used = new Set(), out = [];
    for (let j = 0; j < 16 && near.length > j; j++) {
      const s = 9 + j * 5.4, o = (s < this.eye[0] + 3 ? -Math.sign(this.eye[1]) : j & 1 ? 1 : -1); for (let d = 2.7 + j * .381 % 1 * .9; d < 6; d += .45) { const [x, y, z] = this.beside(s, o * d); F.square(x, z); const [h, no] = F.probe(x, z, y + .1); if (no || Math.abs(h - y) > .3 || F.wet(x, z, h) || w.town.now.fairs.some(f => f.way > 0 && Math.hypot(f.x - x, f.z - z) < f.way)) continue; const p = near[Math.floor(j * .618 % 1 * near.length)], q = used.has(p) ? near.find(n => !used.has(n)) : p; used.add(q); const [rx, , rz] = this.at(s - 5); out.push({ ...q, a: [x, h, z], b: [rx, h, rz], sp: 0, lat: 0, side: 0, off: 0, lv: 0, want: 0, slow: 0, held: null, fit: true, tag: 'haya' }); break; }
    }
    const lo = [0, 2].map(k => Math.min(...this.P.map(p => p[k])) - 5), hi = [0, 2].map(k => Math.max(...this.P.map(p => p[k])) + 5), out_ = (p, i, k) => Math.max(p.a[i], p.b[i]) + (p.lat || 0) < lo[k] || Math.min(p.a[i], p.b[i]) - (p.lat || 0) > hi[k];
    const E = this.beside(...this.eye), first = this.eye[0] / PACE, clear = p => { if (!p.a || out_(p, 0, 0) || out_(p, 2, 1)) return true; for (let t = 0; t < L / PACE + 1; t += .1) { const r = this.at(Math.min(L, t * PACE)), q = w.people.at(p, t0 + t); if (Math.hypot(q[0] - r[0], q[2] - r[2]) < 1.7 || t < first && Math.hypot(q[0] - E[0], q[2] - E[2]) < 2.4) return false; } return true; };      // nor does anybody walk past right before the lens
    return all.filter(p => !used.has(p) && clear(p)).concat(out);
  }
  /** Off he goes. false when no horse could get through, and then there is nothing to see */
  ride() {
    const w = this.w; if (this.on) this.end(); const P = this.route(); if (!P) return false; this.lay(P); this.eye = this.stand(); const pal = w.L.pal; this.s = this.t = 0; this.v = PACE; this.hoof = 0; this.behind = false; this.dust ||= new Dust(w.E);
    this.me = { m: 'p_haya', x: 0, y: 0, z: 0, yaw: 0, st: 0, go: 1, v: PACE, s: 1.06, col: pal.navy | pal.white << 6 | w.people.coat(5), seed: .4, h: 0, eye: 2.3, tag: 'haya' };
    w.unwalk(); w.mix = w.fly = w.track = w.want = null; w.up = w.drift = 0; this.on = this.film = true; w.crowd(); w.people.feet(this.me); w.cast(); this.step(0); w.E.keep = false; return true;
  }
  /** he is out of sight, or somebody has had enough */
  end() { if (!this.on) return; this.on = this.film = false; const w = this.w; if (!w.walk) w.people.feet(null); w.crowd(); w.cast(); w.poke(1); }
  step(dt) {
    const w = this.w, me = this.me, L = this.S[this.S.length - 1]; this.t += dt; this.v = Math.min(PACE, Math.sqrt(Math.max(0, 11 * (L - 1 - this.s)))); const d = Math.min(this.v * dt, Math.max(0, L - this.s)); this.s += d; const [x, y, z, ux, uz] = this.at(this.s), V = this.v;
    Object.assign(me, { x, y, z, h: y, yaw: Math.atan2(ux, uz), v: Math.max(V, .01), go: clamp(V / 1.6, 0, 1) }); me.st += d / lerp(1.7, 4.3, smooth(4, 7, V)); if (V > 5 && me.st - this.hoof > .5) { this.hoof = me.st; const o = Math.floor(me.st * 2) & 1 ? .16 : -.16; this.dust.puff(x - ux * .5 + uz * o, y, z - uz * .5 - ux * o, ux * V, uz * V, 1.7, 4); }
    w.poke(.4); if (this.film) this.shoot();
  }
  /** Two shots. From beside the road, low down: he comes, larger and larger, and is past. Then from behind him with the castle ahead, and while he rides on the eye rises over the street */
  shoot() {
    const w = this.w, cam = w.E.cam, [S, o] = this.eye, me = this.me, T = w.T; if (this.t > FILM) { this.film = false; return; }
    if (this.s < S - 1.6) { const [x, y, z] = this.beside(S, o), k = clamp(this.s / S, 0, 1); cam.fov = lerp(17, 50, k * k * k); cam.position.set(x, y + 1.05, z); cam.lookAt(T.set(me.x, me.y + 1.75, me.z)); this.t1 = this.t; w.c.x = me.x; w.c.z = me.z; w.c.dist = Math.max(8, cam.position.distanceTo(T)); }
    else { if (!this.behind) { this.behind = true; w.E.keep = false; w.jolt(.2); } const u = clamp((this.t - this.t1) / (FILM - this.t1), 0, 1), e = smooth(.12, 1, u), back = lerp(7.4, 25, e * e), a = this.at(this.s - back), b = this.at(this.s + lerp(3, 7, e)); cam.fov = lerp(46, 36, smooth(0, .7, u)); cam.position.set(a[0], a[1] + lerp(2.1, 9.5, e * e), a[2]); T.set(b[0], b[1] + 2, b[2]); cam.lookAt(T); const d = new V3().subVectors(cam.position, T), D = d.length(); Object.assign(w.c, { x: T.x, z: T.z, y0: undefined, lift: 2, dist: D, yaw: Math.atan2(d.x, d.z) * 180 / Math.PI, pitch: Math.asin(d.y / D) * 180 / Math.PI }); Object.assign(w.g, w.c); }
  }
}
