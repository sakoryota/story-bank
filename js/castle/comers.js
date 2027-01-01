// Customers. Whoever has looked at the wares for a while goes out under the curtain, along the street, and in at another door. Nobody appears or disappears: they only change houses.
import { clamp } from './engine.js';
import { Feet } from './walk.js';
const MOST = 8, REACH = 27, PI2 = Math.PI * 2;
export class Comers {
  constructor(w) { this.w = w; this.at = 2; this.on = []; }
  /** those of a house who could get up and leave: on their feet, and not in the middle of a conversation */
  idle(h) { const q = this.w.chat && this.w.chat.q; return h.folk.filter(p => p.role === 'guest' && p.m[0] === 'p' && !p.way && p !== q); }
  /** where one more customer could stand */
  room(h) { for (const q of h.R.spots.guest || []) { if (q[1] > .1) continue; const [x, , z] = h.at(q[0], q[1], q[2]), near = f => Math.hypot(f.x - x, f.z - z) < .6; if (!h.folk.some(near) && !this.on.some(p => p.to === h)) return { x, z, yaw: h.rot + q[3] }; } return null; }
  /** a walk from where p stands, through both doors, to that spot; null when something is in the way. out: how far from the fronts they keep */
  *route(p, h, t, end, out) {
    const F = this.F ||= new Feet(this.w); F.models = this.w.walk.feet.models; const a = h.R.spots.in[0], b = t.R.spots.in[0], pts = [h.at(a[0], 0, a[2]), h.at(a[0], 0, h.R.d / 2 + out), t.at(b[0], 0, t.R.d / 2 + out), t.at(b[0], 0, b[2]), [end.x, 0, end.z]], L = [[p.x, p.y, p.z]]; let [x, y, z] = L[0], k = 0; const post = p.post[0]; F.items = null;
    for (const [X, , Z] of pts) { const d = Math.hypot(X - x, Z - z), n = Math.ceil(d / .32), ux = (X - x) / (d || 1), uz = (Z - z) / (d || 1); for (let i = 0; i < n; i++) { x += ux * d / n; z += uz * d / n; F.gather(x, z); p.post[0] = 1e9; y = F.step(x, z, y, ux, uz); p.post[0] = post; if (y === null) return null; L.push([x, y, z]); if (++k % 7 === 0) yield; } } return L;
  }
  send() {
    const H = [...this.w.rooms.homes.values()].filter(h => h.k === 1 && !h.going), out = H.filter(h => this.idle(h).length); if (!out.length) return; const h = out[Math.floor(Math.random() * out.length)], L = this.idle(h), p = L[Math.floor(Math.random() * L.length)], T = H.filter(t => t !== h && Math.hypot(t.x - h.x, t.z - h.z) < REACH).sort(() => Math.random() - .5);
    for (const t of T) { const end = this.room(t); if (end) { this.plan = { p, h, t, end, way: this.route(p, h, t, end, [1.7, 2.3, 3.1][Math.floor(Math.random() * 3)]) }; return; } }
  }
  /** one step along the way; they wait for whoever stands in front of them */
  walk(p, dt) {
    const w = this.w, s = w.walk, L = p.way, q = L[p.i]; let v = p.pace; const dx = q[0] - p.x, dz = q[2] - p.z, d = Math.hypot(dx, dz), sx = s.x - p.x, sz = s.z - p.z, sd = Math.hypot(sx, sz); if (w.chat && w.chat.q === p || sd < 1.05 && (sx * dx + sz * dz) / (d * sd || 1) > .3) v = 0; const k = 1 - Math.exp(-dt * 8), g = w.L.man.models[p.m].gait || [1, 1];
    p.go += (clamp(v / 1.6, 0, 1) - p.go) * k; p.v = Math.max(v, .01); if (!v) return; let run = v * dt; p.st += run * 4.7 / (g[0] * (.62 + .38 * g[1])); while (run > 0 && p.i < L.length) { const [X, Y, Z] = L[p.i], e = Math.hypot(X - p.x, Z - p.z); if (e <= run) { p.x = X; p.z = Z; run -= e; p.i++; } else { p.x += (X - p.x) / e * run; p.z += (Z - p.z) / e * run; run = 0; } p.y += (Y - p.y) * (1 - Math.exp(-dt * 9)); }
    this.turn(p, Math.atan2(dx, dz), dt, 7); w.poke(.3);
  }
  turn(p, to, dt, k) { let q = (to - p.yaw) % PI2; if (q > Math.PI) q -= PI2; if (q < -Math.PI) q += PI2; p.yaw += q * (1 - Math.exp(-dt * k)); return Math.abs(q); }
  /** they have arrived and belong to the other house now */
  settle(p) { const h = p.room, t = p.to, i = h.folk.indexOf(p); if (i >= 0) h.folk.splice(i, 1); t.folk.push(p); Object.assign(p, { room: t, trade: t.tag.trade, home: t.hide.k, way: null, to: null, rest: p.end.yaw }); p.post[0] = p.x; p.post[1] = p.z; t.posts = t.folk.map(f => f.post); h.posts = h.folk.map(f => f.post); const s = this.w.walk; if (s && Math.hypot(s.x - p.x, s.z - p.z) < 14) s.feet.items = null; }
  tick(dt) {
    const w = this.w, R = w.rooms; if (!w.walk || !R.homes.size || w.inner) { this.on.length = 0; return; } const live = h => R.homes.get(h.key) === h; this.on = this.on.filter(p => { if (!live(p.room)) return false; if (!live(p.to)) { p.hide = true; return false; } if (p.i >= p.way.length) { this.settle(p); return false; } this.walk(p, dt); return true; });
    for (const h of R.homes.values()) for (const p of h.folk) if (p.rest !== undefined && !(w.chat && w.chat.q === p)) { p.go *= Math.exp(-dt * 7); if (this.turn(p, p.rest, dt, 5) < .02) { p.rest = undefined; p.go = 0; } w.poke(.2); }
    const P = this.plan; if (P) { const r = P.way.next(); if (!r.done) return; this.plan = null; const { p, h, t, end } = P; if (r.value && live(h) && live(t) && p.room === h && !(w.chat && w.chat.q === p)) { Object.assign(p, { way: r.value, i: 1, to: t, end, pace: .95 + .3 * Math.random() }); p.post[0] = 1e9; this.on.push(p); } else this.at = .2; return; }
    if ((this.at -= dt) < 0) { this.at = 1.1 + Math.random() * 1.5; if (this.on.length < MOST && !w.hearers.heads.length) this.send(); }   /* nobody leaves in the middle of a story */
  }
}
