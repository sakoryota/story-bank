// Going indoors. A room stands exactly where its building stands, so its windows look out on the real street and the real sun falls through them. The shops, inns and row houses along the streets stand open: whoever comes near sees right in, and walks in and out without a thought. Any other door is opened first (enter), and then the building outside gives way to the room.
import { THREE, clamp, lerp, smooth } from './engine.js';
import { ROOMS, ROOM_ROW } from './glsl.js';
import { Instances, OPEN, ROOM } from './models.js';
import { DOORS, OPENS, unitsOf, inside, latecomers } from './insides.js';
import { Comers } from './comers.js';
const RAD = Math.PI / 180, lum = c => c[0] * .3 + c[1] * .55 + c[2] * .15, FAR = 32, MOST = 12;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/** the part of the sky over a surface that a glowing rectangle fills, as in roomLight() of glsl.js */
const arc = (a, b) => { const x = clamp(dot(a, b), -1, 1), y = Math.abs(x), v = (.8543985 + (.4965155 + .0145206 * y) * y) / (3.4175940 + (4.1616724 + y) * y), k = x > 0 ? v : .5 / Math.sqrt(Math.max(1 - x * x, 1e-6)) - v; return cross(a, b).map(q => q * k); };
const seen = (c, u, v, n) => { const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => unit(c.map((q, i) => q + u[i] * s + v[i] * t))); let F = [0, 0, 0]; for (let i = 0; i < 4; i++) F = arc(P[i], P[(i + 1) % 4]).map((q, j) => q + F[j]); if (dot(F, c) < 0) F = F.map(q => -q); const L = Math.hypot(...F); return Math.max((L * L + dot(F, n)) / (L + 1), 0); };
const LETS = { open: .85, lattice: .46, paper: .40 };
/** how much sun a face takes before the eye closes: a little more than a slanting evening sun gives */
const DAZZLE = 11;

export class Rooms {
  constructor(w) {
    this.w = w; this.E = w.E; this.inst = this.shell = null; this.now = null; this.homes = new Map(); this.rows = new Array(ROOMS).fill(null); this.extra = []; this.ver = 0; this.at = 0; this.eye = 1; this.turn = 0; this.comers = new Comers(w);
    this.data = new Float32Array(ROOMS * ROOM_ROW * 4); const t = this.tex = new THREE.DataTexture(this.data, ROOM_ROW, ROOMS, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; w.E.U.uRooms.value = t;
  }
  /** fetched once, on the first walk */
  load() { return this.wait ||= this.w.L.more().then(() => { this.shell = new Instances(this.E, this.w.L, { steps: 2, cut: true }); this.inst = new Instances(this.E, this.w.L, { steps: 2, lod: [34, 75], minPx: .7, cut: true }); this.todo = Object.keys(this.w.L.man.models).filter(k => /^(in|fu)_/.test(k)).sort((a, b) => /tenshu|hiroma|hondo|yagura/.test(b) - /tenshu|hiroma|hondo|yagura/.test(a)); /* read from the end: the shops of the street first, the great halls last */ }, e => { this.wait = null; throw e; }); }
  /** everything that stands and everybody who is in a room. m: room model, x, y, z, rot, s: where in the world; put: more things to stand in it [[model, x, y, z, rot, {col, s}]]; folk: people [{m, x, y, z, yaw, col, s, seed, role}] in room coordinates; hide: the building it is in */
  build({ m, x, y, z, rot = 0, s = 1, put = [], folk = [], hide = null, tag = null, key = '', open = false }) {
    const w = this.w, M = w.L.man.models, R = M[m].room, c = Math.cos(rot), n = Math.sin(rot), row = this.rows.indexOf(null), at = (a, b, e) => [x + s * (c * a + n * e), y + s * b, z + s * (c * e - n * a)], items = new Map(); let k = 0;
    const add = (m, a, b, e, r = 0, o = {}) => { if (!M[m]) return; const p = at(a, b, e), id = 'in' + row + '.' + k++; items.set(id, { k: id, m, x: p[0], y: p[1], z: p[2], rot: rot + r, s: (o.s || 1) * s, seed: o.seed ?? (k * .37 % 1), g: o.g ?? 1, col: typeof o.col === 'string' ? w.L.pal[o.col] | w.L.pal[o.col2 || 'white'] << 6 : o.col || 0 }); }; add(m, 0, 0, 0, 0, { seed: .31, col: tag?.col || 'indigo', g: open ? ROOM + row : 1 }); for (const p of [...R.put, ...put]) add(...p);
    const h = { key, m, R, x, y, z, s, rot, c, n, at, row, open, items, hide, tag, hw: R.w / 2 * s, hd: R.d / 2 * s, k: open ? 0 : 1, gone: [], felled: [] }; h.folk = folk.map((p, i) => this.seat(h, p, i)); h.posts = h.folk.map(p => p.post); this.rows[row] = h; this.relight(h); return h;
  }
  /** somebody of a room, given in its own coordinates, as he stands in the world */
  seat(h, p, i) { const q = h.at(p.x, p.y, p.z); return { st: 0, go: 0, v: .01, s: 1.04, seed: (i * .37 + .11) % 1, ...p, x: q[0], y: q[1], z: q[2], yaw: h.rot + (p.yaw || 0), room: h, post: [q[0], q[2], .12] }; }
  /** the theatre is sold out: every place is taken, and there are two rows to a box */
  fill() { const h = this.now, w = this.w; if (!h) return; const taken = (x, z) => { const [a, , b] = h.at(x, 0, z); return h.folk.some(p => Math.hypot(p.x - a, p.z - b) < .45 * h.s); }; for (const p of latecomers(w, h, 2, taken)) { const q = this.seat(h, p, h.folk.length); h.folk.push(q); h.posts.push(q.post); } w.cast(); w.poke(1); }
  /** tell everybody who draws or walks that the rooms have changed */
  pack() {
    const w = this.w, I = [...this.extra], S = new Map(), U = this.E.U; let x = 0, z = 0, n = 0; for (const h of this.rows) { if (!h) continue; for (const i of h.items.values()) I.push(i); if (h.open) for (const i of [h.hide, ...h.gone]) S.set(i.k, i); x += h.x; z += h.z; n++; }
    this.inst.set(I); this.shell.set([...S.values()].map(i => ({ ...i, g: OPEN, off: false }))); if (n) { x /= n; z /= n; } let r = 0, last = 0; this.rows.forEach((h, i) => { const P = U.uRoomP.value[i], Q = U.uRoomS.value[i]; if (!h) { Q.set(-1, 0, -1, 0); return; } last = i + 1; P.set(h.x, h.z, h.c, h.n); Q.set(h.hw, h.y, h.hd, h.R.h * h.s + .02); r = Math.max(r, Math.hypot(h.x - x, h.z - z) + Math.hypot(h.hw, h.hd) + .4); });
    U.uRoomN.value = last; U.uRoomO.value.set(x, z, n ? r * r : -1, n ? (r + 9) ** 2 : -1); w.town.inst.dirty = true; this.ver++; w.cast(); w.poke(1);
  }
  // ---------------------------------------------------------------- a door that is opened first
  /** stand inside. from: where the feet start (defaults to the door); cut: the outside stays as it is, for the top of a keep. For a house that stands open anyway this only takes one there */
  enter(q) {
    const w = this.w, s = w.walk; if (q.open) return this.visit(q); this.shut(); const h = this.build(q), { rot, R } = h; this.now = w.room = w.people.room = h; h.cut = Boolean(q.cut); this.clear(h); this.pack();
    const f = q.from || R.spots.in[0], tiny = R.w * R.d < 12; s.dismount(); s.peer(false); s.feet.items = null; const p = q.from ? h.at(f[0], f[1], f[2]) : this.sill(h, f, s.feet); s.goal = null; s.v = [0, 0]; Object.assign(s, { x: p[0], y: p[1], z: p[2], h: p[1], back0: s.back0 ?? s.back, back: tiny ? 0 : Math.min(s.back, 2.3), bd: 0, pitch: -6, gp: -6 }); s.put(); s.yaw = s.gy = (rot + f[3] - Math.PI) / RAD; s.me.yaw = rot + f[3]; s.push = q.from || tiny ? 0 : .5; const host = !q.from && h.folk.find(g => g.role === 'host'); if (host) { const y0 = s.gy; s.turnTo(host.x, host.z, s.low ? -3 : tiny ? -13 : -6); const o = s.gy - y0, far = Math.abs(o); if (!tiny) { const t = Math.sign(o) * clamp(far - 14, 0, 34), k = [1, .7, .4, 0, -.4].find(q => { const g = (y0 + t * q) * RAD; return this.stride(s.feet, s.x, s.z, s.y, -Math.sin(g), -Math.cos(g)) > 2.2; }); /* he is looked at, unless a post stands in that direction */ s.gy = y0 + t * (k ?? 1); } s.yaw = s.gy; s.pitch = s.gp; } w.mix = null; this.eye = lerp(1, h.want, .55); this.E.U.uFill.value = 0; this.gaze(0); w.poke(3); return h;
  }
  /** Where one stands on coming in: at the middle of the doorway f, or a little to one side or further in when a post, a bench or the door frame is in the way there. As far as may be, with an open way and an open view ahead */
  sill(h, f, F) {
    const D = h.hide && DOORS[h.hide.m], room = D ? Math.max(.3, Math.min(D.w, h.R.w / 2 - .5)) : .3, a = h.rot + f[3], ux = Math.sin(a), uz = Math.cos(a); let b = null; for (const e of [0, .3, -.3, .6, -.6, .9, -.9, 1.3, -1.3, 1.8, -1.8]) for (const d of [0, .2, .4]) { if (Math.abs(e) > room) continue; const p = h.at(f[0] + e, f[1], f[2] - d); F.gather(p[0], p[2]); const y = F.step(p[0], p[2], p[1], ux, uz); if (y === null) continue;
      const go = this.stride(F, p[0], p[2], y, ux, uz); let see = 0; while (see < 6 && !F.solid(p[0] + ux * see, y + 1.4, p[2] + uz * see)) see += .15; const k = go + see * .3 - Math.abs(e) * .5 - d * .4; if (!b || k > b.k + .05) b = { k, p: [p[0], y, p[2]] }; } return b ? b.p : h.at(f[0], f[1], f[2]);
  }
  /** how many metres, up to 2.4, one can go straight on from here */
  stride(F, x, z, y, ux, uz) { let go = 0; while (go < 2.4 && (y = F.step(x + ux * (go + .15), z + uz * (go + .15), y, ux, uz)) !== null) go += .15; return go; }
  /** take out of the picture what a room stands in the place of: its building, what reaches into it and, when one is shut in, the trees */
  clear(h) {
    if (h.hide && !h.cut) h.hide.off = true; h.gone = h.cut ? [] : this.reaching(h, h.hide).filter(i => !h.open || !OPENS.has(i.m)); for (const i of h.gone) i.off = true; if (h.open) return;
    const { x, z, c, n } = h, F = this.w.F; for (const L of Object.values(F.sets)) for (const q of L) { if (Math.hypot(q.c.x - x, q.c.z - z) > 110) continue; for (let i = 0; i < q.n; i++) { const o = i * 8, dx = q.d[o] - x, dz = q.d[o + 2] - z; if (q.d[o + 7] && Math.abs(c * dx - n * dz) < h.hw + 2.6 && Math.abs(n * dx + c * dz) < h.hd + 2.6) { h.felled.push([q.d, o + 7, q.d[o + 7]]); q.d[o + 7] = 0; } } } F.dirty = true; this.E.sc.forEach(q => q.dirty = true);
  }
  /** and put it back, but for what another open house still needs gone */
  cover(h) { const still = i => [...this.homes.values()].some(q => q !== h && (q.hide === i || q.gone.includes(i))); for (const i of [h.hide, ...h.gone]) if (i && !still(i)) i.off = false; h.gone = []; for (const [d, o, g] of h.felled) d[o] = g; if (!h.open) { h.felled = []; this.w.F.dirty = true; this.E.sc.forEach(q => q.dirty = true); } }
  /** whatever else of the town reaches into the room: a storehouse built against the back, a fence */
  reaching(N, but) {
    const M = this.w.L.man.models, W = N.hw - .25, D = N.hd - .25, o = []; for (const i of this.w.town.items.values()) { if (i === but || Math.hypot(i.x - N.x, i.z - N.z) > 45) continue; const m = M[i.m], s = i.s || 1, e = m.max[1] > 3 ? .8 : .1, ex = Math.min(e, (m.max[0] - m.min[0]) * s * .25), ez = Math.min(e, (m.max[2] - m.min[2]) * s * .25), x0 = m.min[0] * s + ex, x1 = m.max[0] * s - ex, z0 = m.min[2] * s + ez, z1 = m.max[2] * s - ez; if (x1 < x0 || z1 < z0 || i.y > N.y + N.R.h || i.y + m.max[1] * s < N.y) continue; const c = Math.cos(i.rot || 0), n = Math.sin(i.rot || 0); let hit = false;
      for (let u = 0; u <= 6 && !hit; u++) for (let v = 0; v <= 6 && !hit; v++) { const a0 = -W + 2 * W * u / 6, e0 = -D + 2 * D * v / 6, a = N.x + N.c * a0 + N.n * e0 - i.x, b = N.z - N.n * a0 + N.c * e0 - i.z, X = c * a - n * b, Z = n * a + c * b; if (X > x0 && X < x1 && Z > z0 && Z < z1) hit = true; const lx = x0 + (x1 - x0) * u / 6, lz = z0 + (z1 - z0) * v / 6, wx = i.x + c * lx + n * lz - N.x, wz = i.z - n * lx + c * lz - N.z; if (Math.abs(N.c * wx - N.n * wz) < W && Math.abs(N.n * wx + N.c * wz) < D) hit = true; } if (hit) o.push(i); } return o;
  }
  /** take the room away and put the outside back; the feet stay where they are */
  shut() { const N = this.now, w = this.w; if (!N) return; this.now = w.room = w.people.room = null; if (w.walk) { w.walk.back = w.walk.back0 ?? w.walk.back; w.walk.back0 = undefined; } w.people.talk(null); if (N.open) return; this.rows[N.row] = null; this.cover(N); if (w.walk) w.walk.feet.items = null; this.eye = 1; this.pack(); }
  /** out through the door, a step into the street */
  leave() { const N = this.now, s = this.w.walk; if (!N) return; const f = N.R.spots.in[0], D = DOORS[N.hide?.m], p = D?.over ? N.at(0, 0, ((D.f + 1.2) * (N.hide.s || 1)) / N.s) : N.at(f[0], 0, N.R.d / 2 + 1.5); this.shut(); const q = s.feet.spot(p[0], p[2], 24); if (q) [s.x, s.z, s.y] = q; s.h = s.y; s.put(); s.v = [0, 0]; s.bd = 0; s.goal = null; s.yaw = s.gy = (N.rot + Math.PI) / RAD; s.me.yaw = N.rot; this.around(0, true); this.w.poke(3); }
  /** which way to look from a veranda: to where most of what grows out there stands, within an hour's turn of straight out */
  garden(x, z, out) {
    const L = []; for (const S of Object.values(this.w.F.sets)) for (const q of S) { if (Math.hypot(q.c.x - x, q.c.z - z) > 110) continue; for (let i = 0; i < q.n; i++) { const o = i * 8, dx = q.d[o] - x, dz = q.d[o + 2] - z, d = Math.hypot(dx, dz); if (q.d[o + 7] && d > 3 && d < 30) L.push([Math.atan2(-dx, -dz) / RAD, 1 / (d + 5)]); } }
    let b = out, most = .02; for (let a = -58; a <= 58; a += 4) { let k = -.0006 * Math.abs(a); for (const [t, g] of L) { const e = Math.abs(t - out - a - 360 * Math.round((t - out - a) / 360)); if (e < 24) k += g * (1 - e / 24); } if (k > most) { most = k; b = out + a; } } return b;
  }
  /** has somebody walked out through the front? */
  out(x, z) { const N = this.now, dx = x - N.x, dz = z - N.z; return N.n * dx + N.c * dz > N.hd + .12; }
  // ---------------------------------------------------------------- houses that stand open
  /** open the houses near somebody on foot, the nearest first, and close them again behind; all: at once, when they have just been set down */
  around(dt, all = false) {
    const w = this.w, s = w.walk; if (!this.inst || !s || w.play || this.now && !this.now.open || !all && (this.at -= dt) > 0) return; this.at = .10; const L = [];
    for (const it of w.touch.about(s.x, s.z, FAR + 6)) { if (!OPENS.has(it.m) || it.g !== 1 || (it.s || 1) < .9 || Math.abs(it.y - s.y) > 7) continue; const D = DOORS[it.m], c = Math.cos(it.rot || 0), n = Math.sin(it.rot || 0), k = it.s || 1; for (const u of unitsOf(it)) { const dx = s.x - it.x - k * (c * u + n * D.f), dz = s.z - it.z - k * (c * D.f - n * u), d = Math.hypot(dx, dz); if (d < FAR && n * dx + c * dz > -9) L.push([d, it, u, it.k + ':' + u]); } } L.sort((a, b) => a[0] - b[0]);
    const near = L.slice(0, MOST), stay = new Set(L.slice(0, MOST + 1).map(q => q[3])), q = w.chat && (w.chat.q.of || w.chat.q); let new_ = 0; for (const h of this.homes.values()) if (!stay.has(h.key) && h !== this.now && !(q && q.room === h)) h.going = true; else h.going = false;
    for (const [, it, u, key] of near) { if (this.homes.has(key) || !this.rows.includes(null)) continue; this.unlock(inside(w, it, { u }), all); new_++; if (!all) break; } if (new_) this.pack();
  }
  unlock(q, now) { const h = this.build(q); if (now) h.k = 1; this.clear(h); this.homes.set(h.key, h); return h; }
  lock(h) { this.homes.delete(h.key); this.rows[h.row] = null; this.cover(h); if (this.now === h) this.shut(); }
  /** nobody walks any more: every house closes */
  close() { if (this.now && !this.now.open) this.leave(); for (const h of [...this.homes.values()]) this.lock(h); if (this.inst) this.pack(); }
  /** before the town is built anew: everything back in its place … */
  fold() { for (const h of this.rows) if (h) this.cover(h); }
  /** … and after it: rooms whose building still stands where it stood go on as they were, with everybody in them. Whoever was in one that is gone finds himself in the street */
  unfold() {
    const w = this.w, s = w.walk, T = w.town.items, N = this.now; let out = false; for (const h of this.rows.slice()) { if (!h) continue; const o = h.hide, it = o && T.get(o.k); if (it && it.g === 1 && it.m === o.m && Math.hypot(it.x - o.x, it.z - o.z) < .05) { h.hide = h.tag.item = it; this.clear(h); } else { if (h === N) out = true; if (h.open) this.lock(h); } }
    if (!s) return; if (out && this.now) this.leave(); else if (out) { s.feet.items = null; const q = s.feet.spot(s.x, s.z, 40); if (q) { [s.x, s.z, s.y] = q; s.h = s.y; s.put(); s.v = [0, 0]; s.bd = 0; } } if (this.inst) this.pack(); this.around(0, true);
  }
  /** put somebody into a house that stands open, a step inside its door */
  visit(q) { const s = this.w.walk; let h = this.homes.get(q.key); if (this.now && !this.now.open) this.shut(); if (!h) { if (!this.rows.includes(null)) { const f = [...this.homes.values()].sort((a, b) => Math.hypot(b.x - q.x, b.z - q.z) - Math.hypot(a.x - q.x, a.z - q.z))[0]; this.lock(f); } h = this.unlock(q, true); this.pack(); } const f = h.R.spots.in[0], p = h.at(f[0], f[1], f[2] - .35); s.goal = null; s.dismount(); s.v = [0, 0]; Object.assign(s, { x: p[0], y: p[1], z: p[2], h: p[1], bd: 0, pitch: -6, gp: -6 }); s.put(); s.yaw = s.gy = (h.rot + f[3] - Math.PI) / RAD; s.me.yaw = h.rot + f[3]; s.feet.items = null; this.w.mix = null; this.step(s.x, s.z); this.eye = lerp(1, h.want, .55); this.around(0, true); this.w.poke(3); return h; }
  /** over a threshold, in or out: nothing goes dark and nothing jumps */
  step(x, z) {
    const n = this.now, w = this.w, s = w.walk; if (n && !n.open) return; if (n) { const dx = x - n.x, dz = z - n.z, u = n.c * dx - n.n * dz, e = n.n * dx + n.c * dz, U = n.hw - .1, B = .1 - n.hd; if (e < n.hd - .3 && (Math.abs(u) > U || e < B) && Math.abs(u) < U + .7 && e > B - .7) { const a = Math.max(-U, Math.min(U, u)), b = Math.max(B, e); s.x = x = n.x + n.c * a + n.n * b; s.z = z = n.z - n.n * a + n.c * b; s.v = [0, 0]; } } /* the front is the only way out: what closes off the shop behind stands a little further back in some houses, and one slipped in between */ let h = null; for (const q of this.homes.values()) { const dx = x - q.x, dz = z - q.z, e = q.n * dx + q.c * dz - q.hd; if (Math.abs(q.c * dx - q.n * dz) < q.hw + .3 && e < (q === n ? .30 : -.20) && e > -2 * q.hd - .3) { h = q; break; } } if (h === n) return; this.now = w.room = h; if (h && !n) { s.back0 = s.back; s.back = Math.min(s.back, 2.5); } else if (n && !h) { s.back = s.back0 ?? s.back; s.back0 = undefined; } w.poke(2); w.emit('cross', h, n);
  }
  /** the way through the door of an open house: a step in front of it, and a step inside */
  way(h) { const f = h.R.spots.in[0], p = h.at(f[0], 0, h.R.d / 2 + .9), q = h.at(f[0], 0, f[2] - .3); return [{ x: p[0], z: p[2] }, { x: q[0], z: q[2] }]; }
  /** the open house a point is in (or in the doorway of), and everybody who is in one */
  house(x, z, out = .62) { for (const h of this.homes.values()) { const dx = x - h.x, dz = z - h.z, e = h.n * dx + h.c * dz - h.hd; if (e < out && e > -2 * h.hd - .05 && Math.abs(h.c * dx - h.n * dz) < h.hw) return h; } return null; }
  folk() { const o = []; for (const h of this.homes.values()) o.push(...h.folk); return o; }
  // ---------------------------------------------------------------- every frame
  /** somebody lowers their head for a moment; deep: how far, in radians */
  bow(p, deep = p.m.startsWith('k_') ? .82 : .52, wait = 0) { p.bow = { t: -wait, deep }; this.w.poke(4); }
  tick(dt) {
    const N = this.now, w = this.w; for (const h of N && !N.open ? [N] : this.homes.values()) for (const p of h.folk) if (p.bow) { const b = p.bow; b.t += dt; p.go = -b.deep * smooth(0, .7, b.t) * (1 - smooth(1.7, 2.7, b.t)); if (b.t > 2.7) { p.bow = null; p.go = 0; } }
    let gone = false; for (const h of this.homes.values()) { const to = h.going ? 0 : 1; if (h.k === to) { if (h.going) { this.lock(h); gone = true; } continue; } const was = h.k; h.k = to ? Math.min(1, h.k + dt / .5) : Math.max(0, h.k - dt / .4); if (was < .5 !== h.k < .5) { const [a, b, c] = this.E.sc; a.dirty = b.dirty = true; c.dirty ||= 'soon'; } w.poke(.3); } if (gone) this.pack();
    this.comers.tick(dt); if (w.walk) { this.around(dt); if (!w.half && this.todo && this.todo.length && !(w.busy > 2)) w.walk.feet.ahead(this.todo.pop(), performance.now() + 2); else if ((this.peek = (this.peek || 0) - dt) < 0) this.peek = w.walk.feet.foresee(w.walk.x, w.walk.z) ? 0 : .1; } const L = this.rows.filter(Boolean); if (L.length) { this.relight(L[this.turn++ % L.length]); if (N) this.relight(N); for (const h of L) this.flicker(h); this.tex.needsUpdate = true; }
  }
  sky(n) { const h = this.E.U.uSH.value, [x, y, z] = n, w = [1, y, z, x, x * y, y * z, 3 * z * z - 1, x * z, x * x - y * y], o = [0, 0, 0]; for (let i = 0; i < 9; i++) { o[0] += h[i].x * w[i]; o[1] += h[i].y * w[i]; o[2] += h[i].z * w[i]; } return o.map(v => Math.max(0, v)); }
  /** windows and lamps of a room as the shader wants them, what the walls throw back, and how wide a pupil would open in there */
  relight(N) {
    const E = this.E, U = E.U, R = N.R, T = this.data, o = N.row * ROOM_ROW * 4, put = (i, a, b, c, d = 0) => { const q = o + i * 4; T[q] = a; T[q + 1] = b; T[q + 2] = c; T[q + 3] = d; }, ex = E.look.e * 1.75, sd = U.uSunDir.value.toArray(), sc = U.uSunCol.value.toArray(), P = [], dir = (a, b) => [N.c * a + N.n * b, 0, -N.n * a + N.c * b], k = N.s, moon = lerp(1, R.lamps.length ? .22 : .6, E.night); let flux = [0, 0, 0], sun = [0, 0, 0];   /* beside a lamp the moon in a window is next to nothing */
    R.panes.forEach(([kind, x, y, z, ux, uz, h, nx, nz], i) => { const p = N.at(x, y, z), u = dir(ux * k, uz * k), v = [0, h * k, 0], n = dir(nx, nz), e = this.sky(n), d = Math.max(dot(n, sd), 0), A = 4 * Math.hypot(ux, uz) * h * k * k, C = e.map((q, j) => moon * LETS[kind] * (kind === 'paper' ? (q + sc[j] * d / Math.PI * .4) * [1, .95, .85][j] : lerp(lum(e) * [1.10, 1, .84][j], q, .12)));   // what comes in at an open front is mostly the street, lit by the sun, and only a little of the sky
      put(2 + i * 3, ...p, v[1]); put(3 + i * 3, u[0], u[2], Math.hypot(u[0], u[2])); put(4 + i * 3, ...C); P.push([p, u, v, C]); flux = flux.map((q, j) => q + C[j] * A * Math.PI); if (kind !== 'paper') sun = sun.map((q, j) => q + moon * sc[j] * d * A * LETS[kind] * .35); });
    const on = Math.max(E.lampOn, R.dim || 0), L = []; let lit = 0; R.lamps.forEach(([kind, x, y, z, k, size], i) => { const live = kind === 'fire' ? lerp(.34, 1, E.lampOn) : on, g = k * live * 1.15 / ex, C = kind === 'fire' ? [g, g * .58, g * .26] : [g, g * .74, g * .48], p = N.at(x, y, z); put(26 + i * 2, ...p, size); L.push([p, C, size, kind === 'fire' ? .13 : .045]); lit += k * live; flux = flux.map((q, j) => q + C[j] * 4 * Math.PI * Math.PI); });
    const S = 2 * (R.w * R.d + (R.w + R.d) * R.h), a = R.rho || .50, tint = [1, .93, .82], B = flux.map((q, j) => q * a * tint[j] / (Math.PI * S * (1 - a))), G = sun.map((q, j) => q * .30 * tint[j] / (Math.PI * R.w * R.d)), leak = this.sky([0, 1, 0]), top = B.map((q, j) => q + G[j] * .35 + leak[j] * .010), low = B.map((q, j) => q * 1.05 + G[j] + leak[j] * .010); put(0, ...top, P.length); put(1, ...low, L.length); N.flames = L; this.flicker(N);
    const E0 = (p, n) => { const e = [0, 1, 2].map(j => lerp(low[j], top[j], n[1] * .5 + .5)); for (const [c, u, v, C] of P) { const f = seen(c.map((q, i) => q - p[i]), u, v, n); for (let j = 0; j < 3; j++) e[j] += C[j] * f; } for (const [q, C, r] of L) { const d = q.map((v, i) => v - p[i]), l = dot(d, d), k = clamp(dot(n, d) / Math.sqrt(l) * .84 + .16, 0, 1) / (l + r * r + .02); for (let j = 0; j < 3; j++) e[j] += C[j] * Math.min(k, 1.2); } return lum(e); };
    let m = 0, q = 0; for (const [u, v] of [[0, 0], [-.55, -.4], [.55, -.4], [-.5, .4], [.5, .4]]) { const p = N.at(u * R.w / 2, 1.1, v * R.d / 2); for (const n of [[0, 1, 0], dir(0, 1), dir(0, -1)]) { m += Math.pow(E0(p, n), .6); q++; } } m = Math.pow(m / q, 1 / .6); N.want = clamp(lerp(1.5, .92, E.night) / Math.max(m * ex, 1e-4), .8, 11); N.sky = lum(leak); N.lit = Math.min(lit, 3) / ex;
  }
  /** flames are never still: that much brighter or darker they burn right now */
  flicker(N) { const s = this.E.U.uTime.value + N.row * 3.7, T = this.data; N.flames.forEach(([, C, , k], i) => { const f = 1 + k * (Math.sin(s * 9.1 + i * 7) * .5 + Math.sin(s * 13.7 + i * 3) * .3 + Math.sin(s * 4.3 + i) * .4), q = (N.row * ROOM_ROW + 27 + i * 2) * 4; T[q] = C[0] * f; T[q + 1] = C[1] * f; T[q + 2] = C[2] * f; }); }
  /** A low sun full in the face of whoever one talks to: the eye closes a little. An hour after it has risen the grass is still half dark, and a face turned to it was as white as paper */
  dazzled() {
    const E = this.E, c = this.w.chat, q = c && !c.out && c.view; if (!q || !q.head || !q.eye || E.isMoon) return 1; const d = q.eye.map((v, i) => v - q.head[i]), l = Math.hypot(...d) || 1, s = E.U.uSunDir.value, S = E.U.uSunCol.value, on = Math.max(0, (d[0] * s.x + d[1] * s.y + d[2] * s.z) / l); return clamp(DAZZLE / Math.max(.1, (S.x * .2126 + S.y * .7152 + S.z * .0722) * on * E.look.e), .45, 1);
  }
  /** how wide the pupil stands: it opens slowly on the way in and closes on the way out, and far from the lamps of the town it gets used to the dark, the more so the more trees stand about. The light of a room is lifted for an eye that is still outside */
  gaze(dt) {
    const N = this.now, E = this.E, U = E.U, far = !N && this.w.tabi ? E.night : 0, deep = far && this.w.walk ? clamp(((this.w.walk.feet.trees || []).length - 2) / 12, 0, 1) : 0, out = 1 + .35 * U.uFill.value + far * (.85 + 2.1 * deep), want = N ? N.want : out * this.dazzled(); this.eye *= Math.pow(want / this.eye, 1 - Math.exp(-dt * (want > this.eye ? 2.2 : 3.4))); E.adapt = this.eye; /* the night out there stays night, however wide the eye has opened in here */ U.uYoru.value = lerp(1, Math.min(1, out * 1.3 / this.eye), E.night); U.uLit.value.set(1 / (E.look.e * 1.75 * this.eye), E.lampOn, Math.sqrt(E.night), far * this.w.lamp.k); if (N && !N.open) U.uLit.value.y = Math.max(E.lampOn, N.R.dim || 0); E.home = lerp(E.home, N && N.R.lamps.length ? U.uLit.value.y : 0, 1 - Math.exp(-dt * 2.6));
    this.rows.forEach((h, i) => { if (!h) return; const k = h.want > 1.05 ? clamp(1 - Math.log(Math.max(this.eye, 1)) / Math.log(h.want), 0, 1) : 0; U.uRoomE.value[i].set(h.open ? k * lerp(.62, .84, E.lampOn) : 0, lerp(h.sky * .55, 1.7 / (E.look.e * 1.75), E.lampOn), h.k, h.open ? h.lit * h.k : 0); }); if (N && N.R.lamps.length) this.w.poke(.2);
  }
}
