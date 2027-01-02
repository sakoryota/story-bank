// Those who listen. Whoever tells a story in the street is not left alone with one person for long: passers-by come up, stand behind the one who asked for it, nod, and go their way when it is over. In a house everybody turns round.
import { clamp, smooth } from './engine.js';
import { Feet } from './walk.js';
/** where they stand, as the speaker sees it: metres to the right of the one who is spoken to, and metres behind him */
const PLACES = [[.98, 1.15], [-1.04, 1.4], [1.72, 1.9], [-1.80, 2.15], [.42, 2.5], [-.50, 3.0], [.9, 2.8], [-1.05, 2.9], [2.3, 2.4], [-2.4, 2.5]];
/** who comes: mostly townspeople. Children are asleep at night */
const KINDS = ['p_onna', 'p_chonin', 'p_kodomo', 'p_shokunin', 'p_onna', 'p_shonin', 'p_kodomo', 'p_hyakusho', 'p_chonin', 'p_samurai'], DYES = ['indigo', 'persim', 'navy', 'moss', 'plum', 'tea', 'patina', 'ochre'];
/** Somebody who stands there bows: p.nod = { t: seconds since it began, deep: how far, in radians, T: how long it takes }. Gives false once it is over */
export function nods(p, dt) { const b = p.nod; if (!b) return false; b.t += dt; const u = clamp(b.t / b.T, 0, 1); p.go = -b.deep * smooth(0, .36, u) * (1 - smooth(.42, 1, u)); if (u < 1) return true; p.nod = null; p.go = 0; return false; }

export class Audience {
  constructor(w) { this.w = w; this.on = []; this.heads = []; this.next = 0; }
  /** the picture as it is now: who is spoken to, where the eye is, which way it looks, what lies to its right, and how much it sees to either side of every metre of distance */
  axes() { const c = this.w.chat, V = c.view, q = c.q, dx = q.x - V.eye[0], dz = q.z - V.eye[2], d = Math.hypot(dx, dz) || 1, f = [dx / d, dz / d]; return { x: q.x, y: q.y, z: q.z, e: [V.eye[0], V.eye[2]], f, r: [-f[1], f[0]], d, half: Math.tan(V.fov * Math.PI / 360) * this.w.E.cam.aspect }; }
  /** the way from out of the picture to one of the places, or null when something is in it */
  route(A, u, v) {
    const w = this.w, F = this.F ||= new Feet(w), s = Math.sign(u), X = A.x + A.f[0] * v + A.r[0] * u, Z = A.z + A.f[1] * v + A.r[1] * u; F.models = w.walk.feet.models; F.gather(X, Z);
    const y = F.step(X, Z, Math.max(w.town.works.floor(X, Z), F.planks(X, Z)), A.r[0] * s, A.r[1] * s); if (y === null || Math.abs(y - A.y) > .5 || !F.clear(A.x, A.z, X, Z, A.y + 1.2) || !F.clear(...A.e, X, Z, A.y + 1.5)) return null;
    if ([...w.people.close, ...(w.extras || [])].some(p => { if (p.goes || p.sp > .01 && !p.held) return false; const a = w.people.at(p); /* among them whoever has come with a guest */ return Math.hypot(a[0] - X, a[2] - Z) < .7; })) return null;
    { const ex = X - A.e[0], ez = Z - A.e[1], l = Math.hypot(ex, ez); if ([A, ...(w.extras || [])].some(p => { const px = p.x - A.e[0], pz = p.z - A.e[1], t = (px * ex + pz * ez) / l; return !p.kiki && t > 0 && t < l && Math.abs(px * ez - pz * ex) / l < .3; })) return null; } // a face that looks over somebody's shoulder belongs to nobody
    for (const k of [.12, .5, 1.1, 2.4]) {      // straight in from the side, or more and more from behind
      const l = Math.hypot(1, k), dx = (A.r[0] * s + A.f[0] * k) / l, dz = (A.r[1] * s + A.f[1] * k) / l, L = [[X, y, Z]]; let h = y; for (let t = .3; t < 11; t += .3) { const x = X + dx * t, z = Z + dz * t; F.gather(x, z); h = F.step(x, z, h, dx, dz); if (h === null) break; L.push([x, h, z]); if (Math.abs(u) + t / l > A.half * (A.d + v + t * k / l) + .75 || t > 4 && !F.clear(...A.e, x, z, h + 1.4)) return L.reverse(); }
    } return null;
  }
  /** one more comes up to listen. Gives false when there is no room for anybody else */
  call() {
    const w = this.w, c = w.chat; if (!c || c.out || !w.walk || w.room) return false; const A = this.axes(), narrow = clamp(A.half * 2, .55, 1);
    while (this.next < PLACES.length) {
      const i = this.next++, [u, v] = PLACES[i], way = this.route(A, u * narrow, v); if (!way) continue; const P = w.L.pal, R = Math.random, K = KINDS.filter(m => (m !== 'p_kodomo' || w.E.night < .6 && v < 1.2) && !this.on.some(p => p.m === m && p.m !== 'p_onna')), D = DYES.filter(d => !this.on.some(p => p.dye === d)), dye = D[Math.floor(R() * D.length)] || 'indigo', [x, y, z] = way[0];
      const p = { m: K[Math.floor(R() * K.length)] || 'p_chonin', x, y, z, yaw: Math.atan2(way[1][0] - x, way[1][2] - z), st: 0, go: 0, v: .01, s: .99 + .06 * R(), dye, col: P[dye] | P.cream << 6, seed: R(), way, i: 1, pace: 1.1 + .35 * R(), kiki: true }; this.on.push(p); this.show(); return true;
    } return false;
  }
  /** everybody in the house turns to whoever speaks. Those who sit before a stage look at it already */
  heed() { const w = this.w, N = w.room, c = w.chat; if (!N || !c) return; const [ex, , ez] = c.view.eye; for (const p of N.folk) if (p !== c.q && !p.way && (c.from ? p.role === 'crowd' : p.m[0] === 'p' && Math.hypot(p.x - ex, p.z - ez) < 8) && !this.heads.some(h => h.p === p)) this.heads.push({ p, was: p.yaw, to: c.from ? p.yaw : Math.atan2(ex - p.x, ez - p.z) }); }
  /** heads go up and down, not all at once */
  nod(deep = .12) { for (const p of [...this.on, ...this.heads.map(h => h.p)]) if (!p.nod && !p.bow && !(p.way && p.i < p.way.length)) p.nod = { t: -Math.random() * (deep > .3 ? .9 : .5), deep: deep * (.8 + .5 * Math.random()), T: deep > .3 ? 2.2 : .9 }; }
  /** it is over: they turn and go, back the way they came */
  leave() { this.next = 0; for (const p of this.on) { if (p.goes) continue; p.goes = true; p.rest = Math.random() * 1.8; const L = p.way.slice(0, p.i + 1).reverse(); p.way = [[p.x, p.y, p.z], ...L]; p.i = 1; } for (const h of this.heads) { h.to = h.was; h.back = true; } }
  /** nobody is there any more */
  clear() { this.next = 0; if (!this.on.length && !this.heads.length) return; this.on = []; this.heads = []; this.show(); }
  show() { const w = this.w; w.extras = [...(w.extras || []).filter(p => !p.kiki), ...this.on]; w.cast(); w.poke(1); }
  seen(p) { const w = this.w, s = w.project(p.x, p.y + 1, p.z); return s.front && s.d < 45 && s.x > -w.w * .1 && s.x < w.w * 1.1; }
  tick(dt) {
    const w = this.w; if (!this.on.length && !this.heads.length) return; if (!w.walk) { this.clear(); return; } const C = w.rooms.comers, q = w.chat && w.chat.q, K = w.people.knots ||= [], n = this.on.length, off = p => { const i = K.indexOf(p.spot); if (i >= 0) K.splice(i, 1); p.spot = null; };
    this.on = this.on.filter(p => {
      if (p === q) return true; if (p.goes && p.rest > 0) { p.rest -= dt; nods(p, dt); return true; } if (p.goes && p.spot) off(p);
      if (p.i < p.way.length) { p.nod = null; C.walk(p, dt); return true; }
      if (p.goes) { if (!this.seen(p)) return false; const F = this.F, dx = Math.sin(p.yaw), dz = Math.cos(p.yaw), x = p.x + dx * .3, z = p.z + dz * .3; F.gather(x, z); const y = F.step(x, z, p.y, dx, dz); if (y === null) { p.go *= Math.exp(-dt * 7); return true; } p.way = [[p.x, p.y, p.z], [x, y, z]]; p.i = 1; C.walk(p, dt); return true; }      // on along the street, as far as there is one, until nobody sees them
      if (!p.spot) p.spot = { x: p.x, y: p.y, z: p.z, r: .34 }; if (!K.includes(p.spot)) K.push(p.spot); const c = w.chat, [ex, , ez] = c ? c.view.eye : [w.walk.x, 0, w.walk.z]; C.turn(p, Math.atan2(ex - p.x, ez - p.z), dt, 5); if (!nods(p, dt)) p.go *= Math.exp(-dt * 7); w.poke(.3); return true;
    });
    this.heads = this.heads.filter(h => { const { p } = h; if (p.way || p === q && h.back) return false; if (p !== q && C.turn(p, h.to, dt, 3) < .02 && h.back) return false; nods(p, dt); w.poke(.3); return true; }); if (this.on.length !== n) this.show();
  }
}
