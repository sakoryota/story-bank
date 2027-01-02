// What a body can do besides walking: leap, drop from any height and land on its feet, wade and swim, go up a wall of stone, and pull itself up onto whatever its hands can reach. Nothing out of doors stops the lord for good: where walking (walk.js) has no answer, it asks here. All of it is for the one who steers; people of the town, companions on a way and the keeper of the map go by the stricter rules of Feet.step.
import { clamp, lerp, smooth } from './engine.js';
/** metres, seconds and metres per second. leap: how fast the feet leave the ground, and a horse's; pull, drop: what brings them back, on the way up and on the way down; reach: how high above the feet the hands find hold; scale, down: up and down a face too steep to stand on; steep: how much it rises in a metre; edge: a drop that is stepped over rather than stepped down; float: how deep a body lies in the water; dip: deeper than this, and one swims */
export const WAZA = { leap: 5.4, spring: 6.8, hop: 3.3, pull: 15, drop: 21, reach: 1.95, scale: 1.9, down: 2.8, steep: 1.2, edge: .62, float: 1.25, dip: 1.05 };
/** what the shader is told: which of these the body is doing (WALK in folk.js) */
export const ACT = { air: 1, land: 2, swim: 3, climb: 4 };
/** how fast one goes, v, and how far, k (0 to 1), the body is into something else, in one number */
export const pack = (v, act, k) => k > .01 ? clamp(v, 0, 31) + 32 * Math.round(clamp(k, 0, 1) * 31) + 1024 * act : v;

/** The land goes on behind the mountains, but this is where the province ends: metres from the middle of the town, and how many of them it takes until one cannot go on */
export const RIM = { x: 2740, n: -2780, s: 2240, soft: 160 };
/** how far one is into the mist at the end of it, 0 to 1, and which way is out of it */
export const rim = (x, z) => { let k = 0, u = 0, v = 0; for (const [d, a, b] of [[Math.abs(x) - RIM.x, Math.sign(x), 0], [RIM.n - z, 0, -1], [z - RIM.s, 0, 1]]) if (d / RIM.soft > k) { k = d / RIM.soft; u = a; v = b; } return [Math.min(k, 1), u, v]; };

export class Waza {
  constructor(s) { this.s = s; this.rest(); }
  /** nothing going on, both feet on the ground: after having been put somewhere else */
  rest() { Object.assign(this, { air: null, pull: null, hold: null, off: false, on: 0, deep: 0, water: -99, wall: null, sink: 0, sunk: 0, duck: 0, act: 0, k: 0, tight: 0, again: 0, clung: 0, jam: 0, give: 0, skim: null }); }
  get feet() { return this.s.feet; }
  /** is one free to do as one likes here? */
  get able() { const s = this.s, w = s.w; return !(s.boat || s.glass || w.chat || w.play); }

  /** the height one set out from, as long as one is in the air */
  get base() { return this.air ? this.air.from : this.s.y; }
  /** what whoever comes after has to do here: 0 walk, 1 leap, 3 swim, 4 climb, 5 pull oneself up */
  get deed() { return this.pull ? 5 : this.hold || this.wall ? 4 : this.air ? 1 : this.swims > .5 ? 3 : 0; }

  // ---------------------------------------------------------------- off the ground
  /** the key was pressed. Just before the feet touch the ground it still counts */
  leap() {
    const s = this.s, w = s.w; if (s.sat) { s.rise(); return false; } if (!this.able || this.pull) return false; if (this.air) { this.again = .18; return false; } if (this.hold) return this.spring(); const H = s.horse, V = Math.hypot(...s.v); this.again = 0;
    if (this.deep > WAZA.dip && !H && this.grab(this.ahead(), WAZA.reach + .9)) return true; const up = H ? WAZA.spring : w.inner || w.room ? WAZA.hop : this.deep > .7 ? WAZA.hop : WAZA.leap; if (this.wall) { const [nx, nz] = this.wall, W = this.want; if (!(W && W[0] * nx + W[1] * nz > .3)) s.v = [-nx * 3.4, -nz * 3.4]; }   /* off a wall, unless one is on the way up it */
    if (!H && this.on === 1 && this.off && this.feet.free(s.x, s.z, s.y + .6, 0)[1]) { const [ax, az] = this.ahead(); for (const t of [0, .8, -.8, 1.6, -1.6, 2.4, -2.4, 3.14]) { const c = Math.cos(t), n = Math.sin(t); if (this.grab([ax * c - az * n, ax * n + az * c], WAZA.reach + .9, .9, .9)) return true; } }   /* on the eaves of a house, close under the next */
    const a = this.ahead(), will = !H && V < 1.2 && !w.inner && !w.room && (this.edge(a, s.y + .9, s.y + WAZA.reach + .9) || this.face(s.x, s.z, a, s.y + .9)) ? a : null;   /* before a fence, under an eave or at the foot of a wall the key alone is enough */
    this.air = { vy: up, t: 0, top: s.y, from: s.y, leapt: true, will }; this.tight = this.feet.tight(s.x, s.z, s.y); w.emit('waza', 'tobu', clamp(V / 10, 0, 1), this.deep > .3); w.poke(1.2); return true;
  }
  /** the ground is gone from under one's feet */
  fall() { const s = this.s; if (this.air || this.pull) return; this.air = { vy: 0, t: 0, top: s.y, from: s.y }; this.tight = this.feet.tight(s.x, s.z, s.y); s.w.poke(1); }
  /** one frame in the air. want: where one is pressing to, or null. Gives the metres gone over the ground */
  fly(dt, want) {
    const s = this.s, F = this.feet, A = this.air, V = Math.hypot(...s.v); let gone = 0; want ||= A.will; A.t += dt; A.vy = Math.max(-34, A.vy - dt * (A.vy > 0 ? WAZA.pull : WAZA.drop)); if (want && !s.horse && A.vy < 3.6 && (A.look = (A.look || 0) - dt) < 0) { A.look = .05; if (this.grab(want, WAZA.reach, 1)) return 0; if (A.leapt && A.vy < 2.2 && this.cling(want)) return 0; }
    for (let i = 0, n = Math.max(1, Math.ceil(V * dt / .12), Math.ceil(Math.abs(A.vy) * dt / .5)); i < n; i++) {
      const p = s.v[0] * dt / n, q = s.v[1] * dt / n; if (V > .04) { const r = this.glide(p, q) || this.glide(p, 0) || this.glide(0, q); if (r) { s.x += r[0]; s.z += r[1]; gone += Math.hypot(...r); } else if (want && !s.horse && this.grab(want, WAZA.reach)) return gone; else s.v = [0, 0]; }
      const y = s.y + A.vy * dt / n, [t, , on, w] = F.free(s.x, s.z, s.y); if (t > s.y + .04 || A.vy <= 0 && y <= t) { this.touch(t, on, -A.vy, w); return gone; } if (A.vy > 0 && F.free(s.x, s.z, y)[1]) A.vy = 0; else s.y = y; A.top = Math.max(A.top, s.y);
    } return gone;
  }
  /** is there room for a body in the air so far on? */
  glide(p, q) { if (!p && !q) return null; const s = this.s, F = this.feet, X = s.x + p, Z = s.z + q, [t, shut] = F.free(X, Z, s.y); if (shut || t > s.y + WAZA.edge) return null; const n = F.tight(X, Z, Math.max(s.y, t)); if (n > this.tight) return null; this.tight = n; return [p, q]; }
  /** down again, at so many metres a second */
  touch(t, on, hit, w) {
    const s = this.s, A = this.air, deep = w - t, W = s.w; s.y = t; this.air = null; hit = Math.max(hit, 0);
    if (deep > .30) { const k = clamp(hit / 13, .12, 1.3) * smooth(.2, 1, deep); this.sunk = -Math.min(hit, 15) * .55 * smooth(.5, 1.2, deep); s.spray.puff(s.x, w - .02, s.z, s.v[0] * .4, s.v[1] * .4, .5 + 1.1 * k, 6 + Math.round(14 * k), 1.6 + 4.2 * k); W.emit('waza', 'zabun', k); }
    else { const k = clamp((hit - 2.5) / 12, 0, 1); this.duck = Math.max(this.duck, .25 + .75 * k); if (hit > 3 && !W.room && W.E.snow < .3 && on === 0) s.dust.puff(s.x, t, s.z, s.v[0] * .5, s.v[1] * .5, .8 + 1.5 * k, 3 + Math.round(6 * k)); W.emit('waza', 'chaku', k, on); if (k > .5) { s.v[0] *= 1.3 - k; s.v[1] *= 1.3 - k; } }
    this.clung = 0; if (this.again > 0 && A) this.leap();
  }

  // ---------------------------------------------------------------- hands
  /** the way one faces */
  ahead() { const a = this.s.me.yaw; return [Math.sin(a), Math.cos(a)]; }
  /** Is there an edge ahead that the hands reach, with room to stand behind it, and nothing overhead on the way up? round: it may hang out over one, and the body swings out from under it first, so many metres at most. [x, y, z, and where the body goes up: x, z, y] of the first */
  edge([ux, uz], lo, hi, round = 0, aside = 0) {
    const s = this.s, F = this.feet; for (let back = 0; back <= round + .01; back += .3) {
      const mx = s.x - ux * back - uz * aside, mz = s.z - uz * back + ux * aside; let my = s.y, roof = 1e9; if (back || aside) { while (my > s.y - 2.4 && F.free(mx, mz, my, 0)[1]) my -= .3; if (F.free(mx, mz, my, 0)[1]) break; }   /* an eave comes down as it goes out */ for (let h = my + .5; h < hi && roof > 1e8; h += .4) if (F.free(mx, mz, h, 0)[1]) roof = h;
      for (let d = .30; d < 1.05; d += .12) { const X = mx + ux * d, Z = mz + uz * d; for (let y = hi, n = 0; n < 6; n++) { const t = F.free(X, Z, y, 0)[0]; if (t < lo) break; if (t <= hi && t < roof + .1 && !F.free(X, Z, t + .02, .1)[1]) { const e = F.free(X + ux * .14, Z + uz * .14, t + .25, .1); if (F.tight(X, Z, t + .05) > 5) break; return !e[1] && Math.abs(e[0] - t) < .4 ? [X + ux * .14, e[0], Z + uz * .14, mx, mz, my] : [X, t, Z, mx, mz, my]; } y = Math.min(t, y) - .24; } }
    } return null;
  }
  /** up onto it. least: how far above the feet it has to be */
  grab(want, reach, least = .55, round = 0, aside = 0) { const s = this.s; if (s.w.inner || s.w.room) return false; const e = this.edge(want, s.y + least, s.y + reach, round, aside); if (!e) return false; this.hoist(e, want, .24 + .19 * (e[1] - e[5]) + .36 * Math.hypot(e[3] - s.x, e[4] - s.z)); return true; }
  hoist(to, want, T) { const s = this.s; this.air = null; this.pull = { t: 0, T, a: [s.x, s.y, s.z], m: to.length > 3 ? [to[3], to[5], to[4]] : [s.x, s.y, s.z], b: to, want }; s.v = [0, 0]; s.w.emit('waza', 'tsukamu', clamp(T, 0, 1)); s.w.poke(T + .6); }
  haul(dt, want) {
    const s = this.s, P = this.pull; P.t += dt; const u = Math.min(1, P.t / P.T), far = Math.hypot(P.m[0] - P.a[0], P.m[2] - P.a[2]), o = far > .01 ? clamp(.2 + far * .13, .2, .6) : 0, out = o ? smooth(0, o, u) : 1, up = smooth(o * .8, .86, u), on = smooth(Math.max(.55, o), 1, u); s.x = lerp(lerp(P.a[0], P.m[0], out), P.b[0], on); s.z = lerp(lerp(P.a[2], P.m[2], out), P.b[2], on); s.y = lerp(lerp(P.a[1], P.m[1], out), P.b[1], up); s.me.yaw += turn(Math.atan2(P.want[0], P.want[1]) - s.me.yaw) * (1 - Math.exp(-dt * 14));
    if (u === 1) { this.pull = null; s.y = P.b[1]; this.duck = .55; this.tight = this.feet.tight(s.x, s.z, s.y); if (want) s.v = [want[0] * 2.4, want[1] * 2.4]; } return 0;
  }

  // ---------------------------------------------------------------- a wall with nothing in reach to pull oneself up by
  /** is there something upright just ahead, at this height? */
  face(x, z, [ux, uz], y) { const F = this.feet; for (const d of [.36, .54, .72]) if (F.wall(x + ux * d, z + uz * d, y, y + .6)) return true; return false; }
  /** hands and feet on it. It asks for a leap: nobody who only walks into a wall finds himself on it */
  cling(want) { const s = this.s, w = s.w; if (s.horse || w.inner || w.room || !this.face(s.x, s.z, want, s.y + .9) || !this.face(s.x, s.z, want, s.y + .3)) return false; this.air = null; this.hold = { u: want, t: 0, dash: 0 }; s.v = [0, 0]; w.emit('waza', 'tsukamu', .3); return true; }
  /** the key again: with the wall one goes up it faster, otherwise one pushes off */
  spring() { const s = this.s, H = this.hold; if (H.on > .3) { H.dash = .34; s.w.emit('waza', 'tsukamu', .1); return true; } this.hold = null; s.v = [-H.u[0] * 3.6, -H.u[1] * 3.6]; this.air = { vy: 4.2, t: 0, top: s.y, from: s.y, leapt: true }; this.tight = this.feet.tight(s.x, s.z, s.y); s.w.emit('waza', 'tobu', .3); return true; }
  /** one frame on the face of it: up where one presses into it, down where one presses away, along it to either side, and otherwise one just holds on */
  crawl(dt, want, dash) {
    const s = this.s, F = this.feet, H = this.hold, u = H.u, on = want ? want[0] * u[0] + want[1] * u[1] : 0, side = want ? want[1] * u[0] - want[0] * u[1] : 0; H.t += dt; H.on = on; H.dash = Math.max(0, H.dash - dt); this.wall = [u[0], u[1], 9]; const y0 = s.y, done = () => { this.hold = null; this.wall = null; };
    if (on > .3) { const to = s.y + dt * (H.dash ? 4.6 : WAZA.scale * (dash ? 1.5 : 1)); const shut = H.shut = F.free(s.x, s.z, to + .06, 0)[1]; if ((H.look = (H.look || 0) - dt) < 0) { H.look = .08; if (this.grab(u, WAZA.reach + (shut ? .9 : 0), .5, shut ? 3.6 : 0)) { done(); return 0; } if (shut) { H.look = .24; for (const k of [.9, -.9, 1.8, -1.8]) if (this.grab(u, WAZA.reach + .9, .5, 3.6, k)) { done(); return 0; } } }   /* where a gable is over it, a little to one side */ if (!shut) { if (!this.face(s.x, s.z, u, to + .8)) { if (!this.grab(u, 1.5, .1)) { done(); s.v = [u[0] * 2, u[1] * 2]; this.air = { vy: 2.4, t: 0, top: s.y, from: s.y }; this.tight = F.tight(s.x, s.z, s.y); } return 0; } s.y = to; } }
    else if (on < -.3) { const to = s.y - dt * WAZA.down, t = F.free(s.x, s.z, s.y, .05)[0]; if (to <= t) { s.y = t; done(); } else s.y = to; }
    if (this.hold && Math.abs(side) > .5) { const d = dt * 1.5 * side, X = s.x - u[1] * d, Z = s.z + u[0] * d; if (!F.free(X, Z, s.y, 0)[1] && this.face(X, Z, u, s.y + .9)) { s.x = X; s.z = Z; s.bob += Math.abs(d) / .5; } } if (this.hold && on <= .3 && !this.face(s.x, s.z, u, s.y + .6) && !this.face(s.x, s.z, u, s.y + 1.1)) { done(); this.fall(); } return Math.abs(s.y - y0);
  }

  /** wedged in where there is no room for a body: out of it, by the shortest way there is */
  slip() { const s = this.s, F = this.feet; let b = null, c = 1e9; for (let r = .3; r < 2.6; r += .3) for (let a = 0; a < 12; a++) { const X = s.x + Math.cos(a / 6 * Math.PI) * r, Z = s.z + Math.sin(a / 6 * Math.PI) * r; for (const e of [0, -.6, .6, -1.2, 1.2, -2, 2]) { const [t, shut] = F.free(X, Z, s.y + e, .1), q = r + .7 * Math.abs(t - s.y); if (!shut && q < c && F.tight(X, Z, Math.max(t, s.y + e)) < 4) { c = q; b = [X, Math.max(t, s.y + e), Z]; } } } if (b) this.hoist(b, this.ahead(), .25 + .12 * c); this.jam = 0; }

  // ---------------------------------------------------------------- on foot, where walking has no answer
  /** How fast one may go on towards (ux, uz), when sp is how fast one would: slower uphill, slower through water, and hand over hand where it is steeper than feet can hold. Looks at the lie of the ground there */
  pace(sp, ux, uz, L, dash, dt) {
    const s = this.s, w = s.w; this.wall = null; if (w.inner) return sp; { const [k, u, v] = rim(s.x, s.z), o = k && L ? u * ux + v * uz : 0; this.end = o > 0 && k > .5; if (o > 0) sp *= 1 - Math.min(1, k * 1.05) * smooth(0, .35, o); if (k > .9) { const e = s.v[0] * u + s.v[1] * v; if (e > 0) { s.v[0] -= u * e; s.v[1] -= v * e; } } if (k > .25) { if (!this.rim) { this.rim = 1; w.emit('rim', this.deep > .6 ? 'sea' : 'land'); } } else if (k < .05) this.rim = 0; } if (this.air || this.pull || this.hold) return sp; const d = this.deep, H = Boolean(s.horse);
    if (d > .12) { const go = H ? dash ? 5.2 : 3.2 : dash ? 3.3 : 2.1; sp = lerp(Math.min(sp, lerp(sp, go * 1.5, smooth(.1, .6, d))), go, smooth(.5, WAZA.dip, d)); } if (this.on || w.room) return sp;
    const e = .3, T = w.town.works, x = s.x, z = s.z, y = s.y, a = T.floor(x + e, z), b = T.floor(x - e, z), c = T.floor(x, z + e), f = T.floor(x, z - e), gx = (a - b) / (2 * e), gz = (c - f) / (2 * e), g = Math.hypot(gx, gz), far = Math.max(a, b, c, f) - Math.min(a, b, c, f);
    /* an edge is not a slope: there the whole of the drop lies within a hand's breadth */ const sheer = k => { const h = T.floor(x + gx / g * e * k, z + gz / g * e * k) - y, q = T.floor(x + gx / g * e * k / 2, z + gz / g * e * k / 2) - y; return Math.abs(h) > .9 && (Math.abs(q) < .2 * Math.abs(h) || Math.abs(q) > .8 * Math.abs(h)); }, cliff = far > .9 && g > WAZA.steep && (sheer(1) || sheer(-1));
    const r = L ? gx * ux + gz * uz : 0; if (g > WAZA.steep && !cliff && far > .80 && d < .9) { if (H) return r > WAZA.steep * .8 ? 0 : Math.min(sp, 4.5); this.wall = [gx / g, gz / g, g]; if (!L) return 0; if (r < -WAZA.steep * .6 && dash) { this.wall = null; this.fall(); return sp; } sp = Math.min(sp, r > .2 ? WAZA.scale * (dash ? 1.35 : 1) / Math.max(r, .6) : r < -.2 ? WAZA.down / Math.max(-r, .6) : 1.7); }
    else if (r > .35 && !cliff) sp *= 1 - .42 * smooth(.35, 1.2, r); return sp;
  }
  /** A step of (p, q) by what hands, arms and a little courage allow: { p, q, y, drop }, or null when something is in the way. drop: there is nothing under it but air */
  dare(p, q) {
    const s = this.s, F = this.feet, X = s.x + p, Z = s.z + q, [t, shut, on, w] = F.free(X, Z, s.y, .30); if (shut) return null; const rise = t - s.y; if (rise > (this.wall ? 1.4 : WAZA.edge)) return null; if (s.horse && rise > .5) return null; const n = F.tight(X, Z, Math.max(t, s.y)); if (n && n > Math.max(this.tight, this.give)) return null;
    return { p, q, y: t, on, n, drop: -rise > (this.wall ? 1.6 : WAZA.edge) && !(w - t > .9 && -rise < .9) };
  }
  go(r) { const s = this.s; if (!r.n) this.give = 0; s.x += r.p; s.z += r.q; s.y = r.y; this.on = r.on; this.tight = r.n; return Math.hypot(r.p, r.q); }
  /** One short step of (p, q) on one's own two feet: metres gone, 0 when nothing lets one through. Whoever goes along an edge at a slant is kept on it; whoever goes straight at it goes over */
  tread(p, q) {
    const s = this.s, F = this.feet, d = Math.hypot(p, q), plain = (a, b, t) => { const e = Math.hypot(a, b); if (e < 1e-5) return 0; const y = F.step(s.x + a, s.z + b, s.y, a / e, b / e); if (y === null) return 0; if (t) s.side = Math.sign(t); s.x += a; s.z += b; s.y = y; s.dry = F.deck; this.on = F.deck; return e; };
    if (d < 1e-5) return 0; if (this.skim && !this.off) { const S = this.skim; if (S.left > 0 && (p * S.u + q * S.v) / d > .94) { const g = this.skirt(p, q, d, plain, S); if (g) { S.left -= g; return g; } } this.skim = null; } if (!this.off) { const g = plain(p, q, 0); if (g) return g; } const r = this.dare(p, q); if (r && !r.drop) return this.go(r); 
    for (const [a, b, t] of s.round(p, q, this.off)) { if (!t && a === p && b === q || r && (Math.abs(t) > .75 || !t) || Math.hypot(a, b) < d * .1) continue; if (!this.off) { const g = plain(a, b, t); if (g) return g; } const o = this.dare(a, b); if (o && !o.drop) { if (t) s.side = Math.sign(t); return this.go(o); } }
    if (r) { this.go({ ...r, y: s.y }); this.fall(); return d; } if (this.off || (this.feel = (this.feel || 0) - 1) > 0) return 0; this.feel = 4; const was = this.give; this.give = F.tight(s.x, s.z, s.y); return this.give > was ? 0 : this.skirt(p, q, d, plain);   /* the squares a thing is made of are not as straight as it is: where one is already as close to it, one may be again */
  }
  /** Held by something met at a slant, where the next piece of it juts out a little: along it, and no farther off it than that takes. Whoever goes straight at it stays in front of it */
  skirt(p, q, d, plain, S) {
    const s = this.s, F = this.feet; if (!S) { let x = 0, z = 0, n = 0; for (let i = 0; i < 16; i++) { const a = i / 8 * Math.PI, u = Math.sin(a), v = Math.cos(a); if (F.step(s.x + u * .34, s.z + v * .34, s.y, u, v) !== null) { x += u; z += v; n++; } } const L = Math.hypot(x, z); if (!n || n > 14 || L < .8 || Math.abs(p * z - q * x) / L / d < .30) return 0; S = this.skim = { x: x / L, z: z / L, u: p / d, v: q / d, left: 1 }; }
    const { x, z } = S, e = Math.sign(p * z - q * x) || 1, c = (p * z - q * x) * e / d; for (const k of [.2, .55, 1.1, 2.6, 9]) { const g = d * Math.min(1, c + .15) * (k > 2 ? .6 : 1) / Math.hypot(1, k), a = (z * e + x * k) * g, b = (-x * e + z * k) * g, m = plain(a, b, 0), o = m ? null : this.dare(a, b); if (m) return m; if (o && !o.drop) return this.go(o); } return 0;
  }

  // ---------------------------------------------------------------- and every frame
  /** What is under the feet now, how deep the water is, and what the body shows of it all. want: where one is pressing to */
  settle(dt, want, gone) {
    const s = this.s, F = this.feet, w = s.w, up = (v, to, k) => v + (to - v) * (1 - Math.exp(-dt * k)); this.again = Math.max(0, this.again - dt); this.want = want;
    if (!w.inner && !this.pull && !this.hold) { const [t, shut, on, wet] = F.free(s.x, s.z, s.y, .30); this.water = wet; this.jam = shut && (this.off || want && !gone) && !this.air && !w.room ? this.jam + dt : 0; if (this.jam > .25) { this.slip(); return; } if (!this.air) { const plain = F.probe(s.x, s.z, s.y, true)[0]; if (s.y - t > .5 && s.y - plain > .5) this.fall(); else if (on === 3 || this.off && Math.abs(t - s.y) > .002) s.y = t; this.on = on; this.deep = Math.max(0, wet - s.y); this.off = Math.abs(s.y - plain) > .35 || this.deep > .05; if (!this.off) this.tight = 0; } else this.deep = 0; } else if (w.inner) { this.deep = 0; this.water = -99; this.off = false; }
    /* pressed against a bank, a quay or a wall of stone for a moment, or against anything at all from the water: one goes up it */ if (want && !gone && !this.end && !this.air && !this.pull && !this.hold && !s.horse && !w.inner && !w.room) { this.clung += dt; if (this.clung > (this.deep > .8 ? .12 : .28)) { this.clung = 0; const [ux, uz] = want; if (!(this.deep > .8 && this.grab(want, WAZA.reach + .9))) { const T = w.town.works; for (let d = .15; d < .8; d += .15) { const X = s.x + ux * d, Z = s.z + uz * d, t = T.floor(X, Z); if (t - s.y < .6 || t - s.y > 14) continue; const q = F.free(X + ux * .3, Z + uz * .3, t + .1); if (F.free(X, Z, t, .1)[1] && q[1]) break; this.hoist([X + ux * .3, q[1] ? t : q[0], Z + uz * .3], want, .3 + (t - s.y) / (WAZA.scale * 1.15)); break; } } } } else if (gone || !want) this.clung = 0;
    { const e = this.sink; this.sunk += (-e * 24 - this.sunk * 5.4) * dt; this.sink += this.sunk * dt; if (Math.abs(this.sink) < .002 && Math.abs(this.sunk) < .01) this.sink = this.sunk = 0; else w.poke(.3); } this.duck = Math.max(0, this.duck - dt * 3.4);
    const swims = smooth(.80, WAZA.dip + .05, this.deep), A = this.air; let act = 0, k = 0; if (this.pull) { act = ACT.climb; k = 1 - .9 * smooth(.72, 1, this.pull.t / this.pull.T); } else if (A && (A.leapt || A.t > .10)) { act = ACT.air; k = 1; } else if (this.wall && (this.hold || this.deep < .6)) { act = ACT.climb; k = 1; } else if (swims > .02) { act = ACT.swim; k = swims; } else if (this.duck > .02) { act = ACT.land; k = Math.sin(Math.min(1, this.duck) * 1.5708); } this.swims = swims;
    if (act === this.act || this.k < .06) { this.act = act || this.act; this.k = act === ACT.land ? Math.max(k, up(this.k, k, 30)) : up(this.k, k, act === ACT.air ? 16 : 10); if (!act && this.k < .02) this.act = this.k = 0; } else if (act === ACT.land) { this.act = act; this.k = k; } else this.k = up(this.k, 0, 24); if (this.k > .02 || A) w.poke(.3);
  }
}
const turn = a => a - Math.PI * 2 * Math.round(a / Math.PI / 2);
