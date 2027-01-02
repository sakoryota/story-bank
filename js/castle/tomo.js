// Whoever goes along on a journey (js/43): a few people who walk and run beside the lord, come the way the lord came where there is no room for two, stand still when the lord does, and stand in line when something has to be faced.
import { clamp, lerp, smooth } from './engine.js';
import { ACT, pack } from './waza.js';
import { WADE } from './walk.js';
const TAU = Math.PI * 2, turn = a => a - TAU * Math.round(a / TAU);
/** where each of them goes: metres to the right of the lord, and metres ahead. The eye is behind the lord, so the first two are always in the picture and never in the middle of it */
const SEATS = [[-1.75, .75], [1.75, .35], [-2.75, -.7], [2.85, -1.0]];
/** and where they stand against something: each on the side they walk on, so that it can be seen between them and nobody has to cross over when it is gone */
/** in the water there is room, and nobody swims in front of the eye: so far to the side of the lord's own way */
const WIDE = [-1.5, 1.6, -2.7, 2.8];
const LINE = [[-1.75, .55], [1.95, -.15], [-3.05, -.35], [3.15, -.9]];
/** how long it takes to run up to a foe and strike, and to be back in line; seconds */
const BLOW = { on: .26, off: .52, near: 1.15 };
/** what the lord did at a point of the way (deed in waza.js), as the body shows it */
const SHOWN = { 1: ACT.air, 3: ACT.swim, 4: ACT.climb, 5: ACT.climb };

export class Tomo {
  constructor(w) { this.w = w; this.list = []; this.trail = []; this.hx = 0; this.hz = -1; this.foe = null; this.since = null; this.still = false; }
  /** L: [{ id, m, col, seed, s }], in the order of their seats */
  set(L) { const old = new Map(this.list.map(q => [q.id, q])); this.list = L.map((o, i) => Object.assign(old.get(o.id) || { x: 0, y: 0, z: 0, yaw: 0, st: i * .37, go: 0, v: .01, s: 1, hid: 'tomo:' + o.id, role: 'tomo', back: 1, mute: true, fresh: true }, o)); if (this.list.some(q => q.fresh)) this.gather(); this.w.cast(); this.w.poke(1); }
  clear() { if (!this.list.length) return; this.list = []; this.foe = null; this.trail = []; if (this.w.walk) this.w.cast(); }
  /** can one stand there, coming from the height y? Gives the height of the ground, or null */
  stand(x, z, y) { const F = this.w.walk.feet, [h, shut] = F.probe(x, z, y); return shut || Math.abs(h - y) > .62 || F.wet(x, z, h) ? null : h; }
  /** the place that belongs to one of them: [x, z, y], or null when something stands there */
  seat([u, v], k = 1) { const s = this.w.walk, x = s.x - this.hz * u * k + this.hx * v * k, z = s.z + this.hx * u * k + this.hz * v * k, y = this.stand(x, z, s.waza.base); return y === null ? null : [x, z, y]; }
  /** put down beside the lord: after a leap to another place */
  gather() {
    const s = this.w.walk; if (!s) return; const a = s.yaw * Math.PI / 180; this.hx = -Math.sin(a); this.hz = -Math.cos(a); this.trail = []; this.since = s.since; this.still = false;
    this.list.forEach((q, i) => { const P = this.room(SEATS[i], this.list.slice(0, i)) || [s.x - this.hx * (1.3 + .8 * i), s.z - this.hz * (1.3 + .8 * i), s.y]; q.x = P[0]; q.z = P[1]; q.y = P[2]; q.ty = P[2]; q.yaw = Math.atan2(this.hx, this.hz); q.fresh = false; q.pace = 0; q.go = 0; q.run = null; q.way = null; q.act = q.k = 0; q.afloat = false; });
  }
  /** the nearest place to a seat where one stands clear of the lord and of the others, or null */
  room([u, v], by) {
    const r0 = Math.hypot(u, v), a0 = Math.atan2(u, v); for (let r = Math.max(r0, 1.45); r < 4.2; r += .55) for (const t of [0, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9, 2.6, -2.6]) { const P = this.seat([Math.sin(a0 + t) * r, Math.cos(a0 + t) * r]); if (P && by.every(o => Math.hypot(o.x - P[0], o.z - P[1]) > 1.05)) return P; } return null;
  }
  /** The lord has stopped, and everybody is given one place to go to: first those whose own seat is free, then the others, clear of them. Whoever no longer comes nearer to it stays where they are (follow) */
  settle() {
    const L = this.list, by = [], give = (q, P) => { q.spot = P; q.best = 1e9; q.tire = 0; q.done = q.back2 = false; by.push({ x: P[0], z: P[1] }); }, own = L.map((q, i) => this.seat(SEATS[i])); L.forEach((q, i) => { if (own[i]) give(q, own[i]); }); L.forEach((q, i) => { if (!own[i]) give(q, this.room(SEATS[i], by) || [q.x, q.z, q.y]); });
  }
  /** Something stands at f, and they take their places against it, or go back to walking when f is null. quick: at once, because nobody sees them go */
  face(f, quick = false) {
    this.foe = f; this.glad = this.still = false; const s = this.w.walk; for (const q of this.list) { q.way = null; q.stuck = 0; } if (!f || !s) { this.list.forEach(q => { q.run = null; }); return; } const d = Math.hypot(f.x - s.x, f.z - s.z) || 1; this.hx = (f.x - s.x) / d; this.hz = (f.z - s.z) / d; this.trail = [];
    this.list.forEach((q, i) => { q.home = this.seat(LINE[i]) || this.seat(LINE[i], .7) || [q.x, q.z, q.y]; if (quick) { [q.x, q.z, q.y] = q.home; q.yaw = Math.atan2(f.x - q.x, f.z - q.z); q.pace = 0; } });
  }
  /** it is over: they look round at the lord */
  greet() { this.glad = true; this.w.poke(2); }
  /** one of them runs at it, strikes, and is back in line */
  strike(id) { const q = this.list.find(p => p.id === id); if (q && this.foe && !q.run) q.run = { t: 0, x: q.x, z: q.z }; this.w.poke(1); }
  /** who stands there */
  of(id) { return this.list.find(q => q.id === id) || null; }

  step(dt) {
    const w = this.w, s = w.walk; if (!this.list.length || !s || s.boat || w.room || w.play) return; const far = Math.max(0, ...this.list.map(q => Math.hypot(q.x - s.x, q.z - s.z))); if (s.since !== this.since && far > 9 || far > 55) this.gather(); this.since = s.since;
    const V = Math.hypot(...s.v), T = this.trail; this.calm = V > .3 ? 0 : (this.calm || 0) + dt; /* nobody is offered a word with them while one walks */ const deed = s.waza.deed, l = T.at(-1); if (!l || Math.hypot(l[0] - s.x, l[1] - s.z, l[2] - s.y) > .4 || deed !== l[3]) { T.push([s.x, s.z, s.y, deed, s.me.yaw]); if (T.length > 190) { T.shift(); for (const q of this.list) { if (q.way !== null && q.way !== undefined) q.way = Math.max(0, q.way - 1); if (q.tie) q.tie--; } } }
    if (this.foe) { const a = turn(Math.atan2(this.foe.x - s.x, this.foe.z - s.z) - s.me.yaw); s.me.yaw += a * (1 - Math.exp(-dt * 8)); } else if (V > .5) { const k = 1 - Math.exp(-dt * 2.6), x = lerp(this.hx, s.v[0] / V, k), z = lerp(this.hz, s.v[1] / V, k), n = Math.hypot(x, z) || 1; this.hx = x / n; this.hz = z / n; }
    if (V > .5 || this.foe) this.still = false; else if (!this.still) { this.still = true; this.settle(); } const C = w.chat && !this.foe ? w.chat.q : null; this.list.forEach((q, i) => C ? this.heed(q, C, dt) : this.foe ? this.hold(q, dt) : q.way === null || q.way === undefined ? this.follow(q, i, V, dt) : this.after(q, i, V, dt)); for (const q of this.list) q.low = lerp(q.low || 0, q.k > .3 || w.inner ? 0 : WADE * w.G.soaked(q.x, q.z), 1 - Math.exp(-dt * 10)); if (V > .3 || this.list.some(q => q.pace > .2)) w.poke(.3);
  }
  /** somebody is speaking: one stays where one is, and turns to them. Who speaks looks at the lord */
  heed(q, c, dt) { const s = this.w.walk, [x, z] = c === q || c.role === 'yokai' || c.hide ? [s.x, s.z] : [c.x, c.z]; q.pace = 0; q.idle = 0; if (q.afloat) { this.show(q, q.act, q.k ? 1 : 0, dt); return; } const a = turn(Math.atan2(x - q.x, z - q.z) - q.yaw); if (Math.abs(a) > .05) q.yaw += a * (1 - Math.exp(-dt * 4)); this.legs(q, 0, dt); }
  /** in line: each at their own place, and out of it for a moment to strike */
  hold(q, dt) {
    const f = this.foe, s = this.w.walk; if (q.k) this.show(q, 0, 0, dt); if (q.run) {
      const r = q.run; r.t += dt; const dx = f.x - r.x, dz = f.z - r.z, d = Math.hypot(dx, dz) || 1, far = Math.max(0, d - (f.r || 0) - BLOW.near), on = r.t < BLOW.on, u = on ? (r.t / BLOW.on) ** 1.5 : 1 - smooth(0, 1, (r.t - BLOW.on) / BLOW.off), x = r.x + dx / d * far * u, z = r.z + dz / d * far * u, m = Math.hypot(x - q.x, z - q.z); q.x = x; q.z = z; q.y = this.w.town.works.floor(x, z); q.yaw += turn(Math.atan2(dx, dz) - q.yaw) * (1 - Math.exp(-dt * 20)); this.legs(q, on ? m : -m, dt); if (r.t >= BLOW.on + BLOW.off) q.run = null; return;
    }
    const P = q.home, d = Math.hypot(P[0] - q.x, P[1] - q.z), v = d < .06 ? 0 : clamp(d * 4, .7, 5.5), m = Math.min(d, v * dt); if (d > .06) { q.x += (P[0] - q.x) / d * m; q.z += (P[1] - q.z) / d * m; } q.y += (P[2] - q.y) * (1 - Math.exp(-dt * 10)); q.pace = v; const way = d > .5 ? Math.atan2(P[0] - q.x, P[1] - q.z) : this.glad ? Math.atan2(s.x - q.x, s.z - q.z) : Math.atan2(f.x - q.x, f.z - q.z); q.yaw += turn(way - q.yaw) * (1 - Math.exp(-dt * (this.glad ? 3.4 : 9))); this.legs(q, m, dt);
  }
  /** the point of the way the lord came that is nearest to one of them, looking back from the end; -1 when none is near */
  near(q, r = 1.5) { const T = this.trail; for (let k = T.length - 1, b = -1, m = r; k >= -1; k--) { if (k < 0) return b; const d = Math.hypot(T[k][0] - q.x, T[k][1] - q.z, (T[k][2] - q.y) * .8); if (T[k] === q.from) return Math.max(b, k); if (d < .6) return k; if (d < m) { m = d; b = k; } else if (b >= 0 && d > m + 1.5) return b; } return -1; }
  /** has the lord, since he was there, gone by a way that walking does not find: through water, up a wall, over an edge? */
  wild(k) { const T = this.trail; for (let i = Math.max(1, k); i < T.length; i++) if (T[i][3] >= 3 || Math.abs(T[i][2] - T[i - 1][2]) > .62 || T[i][3] === 1 && Math.abs((T.slice(i).find(p => p[3] !== 1) || T[i])[2] - (T.slice(0, i).reverse().find(p => p[3] !== 1) || T[i])[2]) > .62) return true; return false; }
  /** what the body shows besides walking, and how far it is into it */
  show(q, act, k, dt) { const up = 1 - Math.exp(-dt * 12); if (act && act !== q.act && (q.k || 0) < .12) q.act = act; q.k = lerp(q.k || 0, act === q.act ? k : 0, up); if (q.k < .02) { q.k = 0; if (!act) q.act = 0; } q.afloat = q.k > .3; q.v = pack(clamp(q.v >= 32 ? 1 : q.v, .01, 12), q.act || 0, q.k); }
  /** the very way the lord went, and as he went it: through the water, up the wall, across the roofs and down again. Nobody stops in the middle of a leap, and nobody sets out on one before there is room to land */
  after(q, i, V, dt) {
    const T = this.trail, s = this.w.walk, len = k => Math.hypot(T[k + 1][0] - T[k][0], T[k + 1][1] - T[k][1], T[k + 1][3] === 0 && Math.abs(T[k + 1][2] - T[k][2]) < .7 ? 0 : T[k + 1][2] - T[k][2]); let k = Math.floor(q.way), u = q.way - k; if (k >= T.length - 1) { k = T.length - 1; u = 0; } let rest = k < T.length - 1 ? -u * len(k) : 0; for (let j = k; j < T.length - 1; j++) rest += len(j);
    const e = T.at(-1); rest += Math.hypot(e[0] - s.x, e[1] - s.z, e[2] - s.y); const D = (T[Math.min(k + 1, T.length - 1)][3]), flies = n => T[n] && (T[n][3] === 1 || T[n][3] === 5), fixed = flies(Math.min(k + 1, T.length - 1)) && (flies(k) || u > .02), gap = (D === 4 ? 2.1 : 1.5) + (D === 4 ? 1.9 : 1.05) * i;
    /* a leap that is still to come: where does it end, and is there room? */ let wait = false; if (!fixed && (flies(k + 1) || flies(k + 2))) { let j = flies(k + 1) ? k + 1 : k + 2, on = 0; while (j < T.length - 1 && flies(j)) j++; for (let n = j; n < T.length - 1; n++) on += len(n); wait = on + Math.hypot(e[0] - s.x, e[1] - s.z) < 1.1 || flies(j) || this.list.some((o, n) => o !== q && o.way !== null && o.way !== undefined && (o.way > q.way + .5 || n < i && o.way > q.way - 1.5) && (o.way < j || Math.hypot(o.x - T[j][0], o.z - T[j][1], o.y - T[j][2]) < 1.05)); }
    const top = { 1: 7.5, 3: 4.2, 4: 3.1, 5: 2.6 }[D] || Math.max(7, V * 1.3), want = fixed ? top * .85 : wait || rest < gap ? 0 : clamp(V + (rest - gap) * 1.5, 0, top); q.pace = fixed ? want : lerp(q.pace || 0, want, 1 - Math.exp(-dt * 7)); if (q.pace < .05) q.pace = 0;
    let m = q.pace * dt, gone = 0; while (m > 1e-5 && k < T.length - 1) { const L = Math.max(len(k), 1e-4), r = (1 - u) * L; if (m < r) { u += m / L; gone += m; m = 0; } else { m -= r; gone += r; k++; u = 0; } } q.way = k + u;
    const a = T[k], b = T[Math.min(k + 1, T.length - 1)], x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u), y = lerp(a[2], b[2], u), dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz), w = b[3] === 3 && dl > .1 && !s.feet.free(x + dz / dl * WIDE[i], z - dx / dl * WIDE[i], y)[1] ? WIDE[i] : 0; q.lat = lerp(q.lat || 0, w, 1 - Math.exp(-dt * 1.6)); if (dl > .1) q.across = [dz / dl, -dx / dl]; const [ax, az] = q.across || [0, 0], mx = x + ax * q.lat - q.x, mz = z + az * q.lat - q.z, my = y - q.y, off = Math.hypot(mx, mz, my), near = Math.min(1 - Math.exp(-dt * 16), (q.pace + 7) * dt / Math.max(off, 1e-4)); q.x += mx * near; q.z += mz * near; q.y += my * near; q.ty = q.y; const act = b[3]; if (gone > 0 || act >= 4) { const to = act >= 4 ? b[4] : Math.hypot(b[0] - a[0], b[1] - a[1]) > .05 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : q.yaw; q.yaw += turn(to - q.yaw) * (1 - Math.exp(-dt * 12)); }
    if (act >= 4 || act === 1) { q.st += act === 1 ? 0 : Math.abs(my) * near * 3.4; q.go += ((act === 1 ? .8 : 0) - q.go) * (1 - Math.exp(-dt * 10)); } else this.legs(q, Math.hypot(mx, mz) * near, dt); q.v = Math.max(Math.min(q.pace, 9), .01); this.show(q, SHOWN[act] || 0, 1, dt);
    /* and back to walking beside him, as soon as walking will do */ if (!fixed && !act && off < .5 && !(k < q.tie && rest > gap + .5) && !s.waza.deed && !s.waza.off && Math.abs(q.y - s.y) < 1.5 && !this.wild(k + 1) && this.stand(q.x, q.z, q.y) !== null) { q.way = null; q.stuck = 0; q.from = a; }
  }
  /** Beside the lord where there is room, and otherwise the way the lord came. One who is held up keeps to what they do instead for a while: whoever changes their mind in every picture turns on the spot */
  follow(q, i, V, dt) {
    const s = this.w.walk, F = s.feet, T = this.trail, still = this.still, P = still ? q.spot : this.seat(SEATS[i]), lost = still && q.done && !q.back2 && (Math.hypot(q.x - s.x, q.z - s.z) > 4.4 || Math.abs(q.y - s.y) > 1.5);
    if (!P || q.stuck > .2 || lost || s.waza.off) {
      let k = this.near(q, lost || q.stuck > .8 ? 9 : 2); while (k > 0 && (T[k][3] === 1 || T[k][3] === 5)) k--; /* from where he set out on it */
      if (k >= 0 && (lost || s.waza.off || q.stuck > .8 && !still || this.wild(k + 1))) { q.way = k; q.tie = k + 8; q.stuck = 0; q.best = 1e9; q.tire = 0; q.back2 = lost; q.done = false; this.after(q, i, V, dt); return; }
    }
    if (q.k) this.show(q, 0, 0, dt); q.shut = still ? 0 : !P || q.stuck > .25 ? .7 : Math.max(0, (q.shut || 0) - dt); let to = P; if (q.shut > 0) {
      let back = 1.5 + .95 * i, k = T.length - 1; while (k > 0 && back > 0) { back -= Math.hypot(T[k][0] - T[k - 1][0], T[k][1] - T[k - 1][1]); k--; } to = T[Math.max(0, k)] || [s.x, s.z, s.y];
      /* behind the lord, but not between him and whoever looks on: a step to their own side, if there is ground there */ const e = Math.sign(SEATS[i][0]); for (const o of [1.05, .75, .5]) { const X = to[0] - this.hz * e * o, Z = to[1] + this.hx * e * o, y = this.stand(X, Z, to[2]); if (y !== null) { to = [X, Z, y]; break; } }
    }
    let dx = to[0] - q.x, dz = to[1] - q.z, d = Math.hypot(dx, dz); const lag = dx * this.hx + dz * this.hz, most = Math.max(12, V * 1.25); if (!still) { const on = Math.max(1.2, V * .32); dx += this.hx * on; dz += this.hz * on; }   /* it is a place that moves: one makes for where it will be */
    if (still && !q.done) { if (d < q.best - .04) { q.best = d; q.tire = 0; } else if ((q.tire += dt) > .7) q.done = true; }
    const want = !still ? clamp(V + lag * 1.6 + Math.max(0, d - 2) * .7, 0, most) : q.done || d < (q.pace > .3 ? .25 : .9) ? 0 : clamp(d * 2.2, .9, most); q.pace = lerp(q.pace || 0, want, 1 - Math.exp(-dt * (want > (q.pace || 0) ? 6 : 8)));
    if (q.pace < .12) { q.pace = 0; q.stuck = 0; const a = turn(Math.atan2(s.x - q.x, s.z - q.z) - q.yaw); q.gx = q.gz = 0; q.idle = (q.idle || 0) + dt; if (q.idle > .5 && Math.abs(a) > .35) q.yaw += clamp(a, -1, 1) * 3 * dt; this.legs(q, 0, dt); return; } q.idle = 0;
    const L = Math.hypot(dx, dz) || 1, m = Math.min(q.pace * dt, still ? d : L); let ux = dx / L, uz = dz / L; for (const o of [s, ...this.list]) { if (o === q) continue; const ex = q.x - o.x, ez = q.z - o.z, e = Math.hypot(ex, ez), r = o === s ? 1.15 : .95; if (e < r && e > .01) { const k = (r - e) / r * 1.5; ux += ex / e * k; uz += ez / e * k; } } const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
    let go = 0; for (const a of [0, .6, -.6, 1.2, -1.2]) { const c = Math.cos(a), e = Math.sin(a), p = ux * c - uz * e, r = uz * c + ux * e, X = q.x + p * m, Z = q.z + r * m, [h, shut] = F.probe(X, Z, q.y); if (shut || h - q.y > .55 || F.wet(X, Z, h)) continue; q.x = X; q.z = Z; q.ty = h; go = m; ux = p; uz = r; break; }
    q.stuck = go || m < 1e-3 /* there already */ ? Math.max(0, (q.stuck || 0) - dt) : (q.stuck || 0) + dt; if (q.stuck > 2.2) { const P2 = T[Math.max(0, T.length - 4 - 2 * i)] || [s.x, s.z, s.y]; q.x = P2[0]; q.z = P2[1]; q.ty = P2[2]; q.stuck = 0; }
    const g = q.ty ?? this.w.town.works.floor(q.x, q.z); q.y += (g - q.y) * (1 - Math.exp(-dt * 12)); /* the body turns to where it has really been going for a moment, and not to every step it tries */ const c = 1 - Math.exp(-dt * 6), v = go / Math.max(dt, 1e-4); q.gx = lerp(q.gx || 0, ux * v, c); q.gz = lerp(q.gz || 0, uz * v, c); if (Math.hypot(q.gx, q.gz) > Math.max(.35, q.pace * .45)) q.yaw += turn(Math.atan2(q.gx, q.gz) - q.yaw) * (1 - Math.exp(-dt * 11)); this.legs(q, go, dt);
  }
  /** the same step as the lord's own (Stroll.place): m metres have been gone, backwards when it is less than nothing */
  legs(q, m, dt) { const V = Math.abs(m) / Math.max(dt, 1e-4), g = this.w.L.man.models[q.m].gait || [1, 1], gal = smooth(4, 7, V), top = smooth(6.4, 10, V), wind = smooth(10.6, 15, V); q.go += ((Math.abs(m) > 1e-4 ? clamp(V / 1.6, 0, 1) : 0) - q.go) * (1 - Math.exp(-dt * 10)); q.v = Math.max(lerp(q.v > 31 ? V : q.v, V, 1 - Math.exp(-dt * 12)), .01); q.st += m * lerp(lerp(4.7, 2.75, gal), lerp(1.62, 1.15, wind), top) / (g[0] * lerp(.62, 1, g[1])); }
}
