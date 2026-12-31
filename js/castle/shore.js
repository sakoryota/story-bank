// The built-up edge of the river: a path above the water, held at first by boards on stakes, later by a wall of stone with steps down to the boats.
// Everywhere below, u is metres along the river, s the bank (1 the town's, -1 the far one), o metres from the water's edge out over the land, and heights are counted from the water.
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, h = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 3.3) * 43758.5453; return s - Math.floor(s); };
const STAIR = { w: 1.7, n: 10, run: .34 };   // a flight down to the boats: its width, its steps and how far each reaches
const HEM = [2, 4.1];   // from here outwards the ground itself is raised to the path, and as far as here a strip of earth lies over the join. With a corner only every metre, and every eight from afar, the ground cannot climb any nearer to the wall
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export class Shore {
  /** level: 1 stakes on the town side, 2 stone on both, 3 with lanterns */
  constructor(river, level) {
    this.level = level; this.stone = level > 1; this.sides = level > 1 ? [1, -1] : level ? [1] : []; this.up = this.stone ? 1.75 : .95; this.lip = this.stone ? -1.35 : -1.1; this.deep = this.stone ? 6.4 : 4.5; const S = this.S = []; let u = 0;
    river.forEach((r, i) => { if (r[1] < -700 || r[1] > 775) return; const a = river[i - 1], b = river[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), p = S.at(-1); if (p) u += Math.hypot(r[0] - p.x, r[1] - p.z); S.push({ x: r[0], z: r[1], y: r[2], h: r[3] / 2, nx: -(b[1] - a[1]) / L, nz: (b[0] - a[0]) / L, u }); });
    this.long = u; this.stairs = []; if (this.stone) for (const s of this.sides) for (let k = 0, v = s > 0 ? 38 : 84; v < u - 30; k++, v += 88 + 30 * h(k, s)) if (Math.abs(this.on(v).z - 322) > 26) this.stairs.push({ s, u: v });
  }
  /** the middle of the river u metres along, with its level, half its width and the way out to the town */
  on(u) { const S = this.S; let i = 0; while (i < S.length - 2 && S[i + 1].u < u) i++; const a = S[i], b = S[i + 1], t = clamp((u - a.u) / (b.u - a.u), 0, 1), o = { i, t }; for (const k of ['x', 'z', 'y', 'h', 'nx', 'nz']) o[k] = mix(a[k], b[k], t); return o; }
  at(u, s, o) { const m = this.on(u); return [m.x + m.nx * s * (m.h + o), m.y, m.z + m.nz * s * (m.h + o)]; }
  /** how high the path lies o metres out: a little fall towards the water, and not quite even */
  lie(u, o) { return this.up + (o - this.lip) * .02 + .035 * Math.sin(u * .43 + o) + .025 * Math.sin(u * 1.1 - o * 2.); }
  /** a place as the river sees it: its bank s, metres o from the edge and u along, and the level y of the water there; null far from anything built. It is told in the same object every time */
  near(x, z) {
    const S = this.S; if (!this.sides.length || x < 500 || x > 720 || z < S[0].z || z > S.at(-1).z) return null; if (!this.ix) { this.ix = []; for (let q = Math.floor(S[0].z), i = 0; q <= S.at(-1).z; q++) { while (i < S.length - 2 && S[i + 1].z <= q) i++; this.ix.push(i); } }
    const i = this.ix[Math.floor(z) - Math.floor(S[0].z)] ?? 0; let best = 1e9, o = 0, s = 1, u = 0, y = 0;
    for (let j = Math.max(0, i - 1); j < Math.min(S.length - 1, i + 2); j++) { const a = S[j], b = S[j + 1], ex = b.x - a.x, ez = b.z - a.z, L = Math.hypot(ex, ez), t = clamp(((x - a.x) * ex + (z - a.z) * ez) / (L * L), 0, 1), dx = x - a.x - ex * t, dz = z - a.z - ez * t, d = Math.hypot(dx, dz); if (d < best) { best = d; o = d - mix(a.h, b.h, t); s = dx * a.nx + dz * a.nz > 0 ? 1 : -1; u = a.u + L * t; y = mix(a.y, b.y, t); } }
    const q = this.q ||= {}; q.s = s; q.o = o; q.u = u; q.y = y; return this.sides.includes(s) ? q : null;
  }
  /** height of what is built at x, z, or -99 */
  y(x, z) {
    const p = this.near(x, z); if (!p || p.o > this.deep || p.o < this.lip - STAIR.w - .8) return -99; const { s, o, u, y } = p; if (o >= this.lip) return y + this.lie(u, o);
    for (const q of this.stairs) if (q.s === s && Math.abs(u - q.u) < 8) { const c = q.c ||= this.on(q.u), k = s * (c.h + this.lip), dx = x - c.x - c.nx * k, dz = z - c.z - c.nz * k, v = dx * c.nz - dz * c.nx, w = (dx * c.nx + dz * c.nz) * s; if (v > -1.5 && v < STAIR.n * STAIR.run && w > -STAIR.w && w < .5) return c.y + this.up - Math.max(0, v) / STAIR.run * this.rise; } return -99;   // a flight is straight, where the river bends too
  }
  get rise() { return (this.up + .32) / STAIR.n; }
  /** bring the ground up to the path, or give it back what it was */
  raise(G, up) {
    const H = G.H.near, m = G.t.near; if (!up) { const W = this.was || []; for (let i = W.length - 2; i >= 0; i -= 2) H[W[i]] = W[i + 1]; this.was = null; return; } const W = this.was = [];
    if (this.sides.length) for (let j = Math.ceil(this.S[0].z - m.z); j <= this.S.at(-1).z - m.z; j++) for (let i = Math.ceil(500 - m.x); i <= 720 - m.x; i++) { const q = this.near(m.x + i, m.z + j); if (!q || q.o < HEM[0] || q.o > this.deep + 5) continue; const k = j * m.w + i, y = q.y + this.lie(q.u, Math.min(q.o, this.deep)) - .015 - .55 * Math.max(0, q.o - this.deep); if (H[k] < y) { W.push(k, H[k]); H[k] = y; } }
  }
  /** the earth between the edge and the ground, to be drawn as the ground is: corners, how far they are from any shade, and how much is still seen of the strip where the ground takes over */
  hem() {
    const P = [], A = [], I = [], n = Math.ceil(this.long / 2.5), R = [this.stone ? this.lip + .62 : this.lip - .02, this.lip + 1, .35, 1.1, 1.9, HEM[1] - .9, HEM[1]], w = R.length;
    for (const s of this.sides) { const b = P.length / 3; for (let k = 0; k <= n; k++) { const u = this.long * k / n, c = this.on(u); R.forEach((o, r) => { P.push(c.x + c.nx * s * (c.h + o), c.y + this.lie(u, o) + .012, c.z + c.nz * s * (c.h + o)); A.push(r ? 1 : .70, r < w - 1 ? 1 : 0); if (k && r) { const q = b + k * w + r; I.push(q, q - 1, q - w, q - 1, q - w - 1, q - w); } }); } } return { P, A, I };
  }
  /** where the grass gives way: for each bank the band no field reaches into, the earth trodden bare in it, and the line people keep to. The path is broader before the town, where goods are carried, and goes right up to the stones at the head of every flight of steps */
  trails() {
    const n = Math.ceil(this.long / 4), L = Array.from({ length: n + 1 }, (_, i) => this.long * i / n); return this.sides.map(s => {
      const P = (u, o) => { const q = this.at(u, s, o); return [q[0], q[2]]; }, busy = u => this.stairs.reduce((m, q) => q.s === s ? Math.max(m, ease(1.25 - Math.abs(u - q.u + .8) / 6)) : m, 0), ring = (a, b) => [...L.map(u => P(u, a(u))), ...[...L].reverse().map(u => P(u, b(u)))], near = this.stone ? this.lip + .5 : this.lip;
      return [ring(() => -1, () => this.deep + 1.5), ring(u => mix(this.lip + 1.6 + .5 * Math.sin(u * .37 + s) + .35 * Math.sin(u * .91), near, busy(u)), u => this.lip + (s > 0 ? 5 : 4) + .6 * Math.sin(u * .21 + 2 * s) + .4 * Math.sin(u * .63) + 1.3 * busy(u)), L.filter((_, i) => i % 3 === 0 || i === n).map(u => P(u, this.lip + 2.9))];
    });
  }
  /** the stone and the boards, into the mesh the castle walls are made of */
  build(B) {
    const U = []; for (let i = 0; i + 1 < this.S.length; i++) { const a = this.S[i].u, b = this.S[i + 1].u, n = Math.max(1, Math.round((b - a) / 5)); for (let k = 0; k < n; k++) U.push(a + (b - a) * k / n); } U.push(this.long); const { lip, up } = this;
    for (const s of this.sides) {
      const C = U.map(u => this.on(u)), P = (c, o, y) => [c.x + c.nx * s * (c.h + o), c.y + y, c.z + c.nz * s * (c.h + o)], out = (c, a, y) => [c.nx * s * a, y, c.nz * s * a], sheet = (l, R) => B.grid(R.map(f => C.map((c, k) => f(c, U[k], k))), l);
      if (this.stone) {
        sheet('ishigaki', [[lip, up - .24, 1], [lip - .12, up - .95, .94], [lip - .36, -.15, .72], [lip - .84, -2.4, .45]].map(([o, y, ao], r) => (c, u, k) => ({ p: P(c, o + (r ? .07 * Math.sin(u * 1.7 + r * 2.1) : 0), y), n: out(c, -.96, .28), u: [u, (up - y) * 1.04], ao })));
        const e = lip - .12, f = lip + .64, t = up + .10; sheet('kiriishi', [[e, t - .36, .8], [e, t, 1]].map(([o, y, ao]) => (c, u) => ({ p: P(c, o, y), n: out(c, -1, 0), u: [u, .72 + (t - y) * .5], ao }))); sheet('kiriishi', [e, f].map(o => (c, u) => ({ p: P(c, o, t), n: [0, 1, 0], u: [u, o - e], ao: 1 }))); sheet('kiriishi', [[f, t, .9], [f, t - .2, .6]].map(([o, y, ao]) => (c, u) => ({ p: P(c, o, y), n: out(c, 1, 0), u: [u, .72 + (t - y) * .5], ao })));
      } else {
        sheet('planks', [[up, 1], [-.2, .7], [-2.2, .45]].map(([y, ao]) => (c, u) => ({ p: P(c, lip, y), n: out(c, -1, .1), u: [up - y, u], ao }))); sheet('beam', [[up - .30, .8], [up - .12, 1]].map(([y, ao]) => (c, u) => ({ p: P(c, lip - .10, y), n: out(c, -1, .2), u: [y, u], ao }))); sheet('beam', [lip - .10, lip].map(o => (c, u) => ({ p: P(c, o, up - .12), n: [0, 1, 0], u: [o, u], ao: 1 })));
        for (let u = .8, k = 0; u < this.long; u += 1.5 + .5 * h(k, 5), k++) { const c = this.on(u), d = [-c.nz, c.nx], r = .075 + .03 * h(k, 6), t = up + .10 + .28 * h(k, 7), Q = (a, o, y) => { const p = P(c, lip - .20 + o, y); return [p[0] - d[0] * a, p[1], p[2] - d[1] * a]; }; for (const [a, b, n] of [[[-r, -r], [r, -r], out(c, -1, 0)], [[r, -r], [r, r], [-d[0], 0, -d[1]]], [[-r, r], [-r, -r], [d[0], 0, d[1]]], [[r, r], [-r, r], out(c, 1, 0)]]) B.quad(Q(...a, -2), Q(...b, -2), Q(...b, t), Q(...a, t), n, 'beam', [[0, 0], [2 * r, 0], [2 * r, t + 2], [0, t + 2]], [.5, .5, 1, 1]); B.quad(Q(-r, -r, t), Q(r, -r, t), Q(r, r, t), Q(-r, r, t), [0, 1, 0], 'beam', [[0, 0], [2 * r, 0], [2 * r, 2 * r], [0, 2 * r]]); }
      }
      for (const k of [0, C.length - 1]) { const c = C[k], f = k ? -1 : 1, n = [c.nz * f, 0, -c.nx * f]; B.quad(P(c, lip - .8, -2.4), P(c, this.deep, -2.4), P(c, this.deep, up), P(c, lip - .1, up), n, this.stone ? 'ishigaki' : 'planks', [[0, 4], [this.deep - lip, 4], [this.deep - lip, 0], [0, 0]], [.5, .5, 1, 1]); }
    }
    for (const q of this.stairs) {   // each step one course of cut stone, on a body of rubble that stands in the river
      const c = this.on(q.u), d = [c.nz, -c.nx], P = (a, o, y) => [c.x + c.nx * q.s * (c.h + lip + o) + d[0] * a, c.y + y, c.z + c.nz * q.s * (c.h + lip + o) + d[1] * a], N = (a, o) => [d[0] * a + c.nx * q.s * o, 0, d[1] * a + c.nz * q.s * o], { w, n, run } = STAIR, foot = -2.4;
      const slab = (a, b, y, y1, i) => {   // stones side by side, each with its own grey. Where the river reaches they are darker, and moss sits where a step meets the next
        const cut = [0, ...(i % 2 ? [.30 + .08 * h(q.u, i), .66 + .06 * h(q.u, i + 40)] : [.46 + .12 * h(q.u, i + 20)]), 1].map(t => -w * t), [r0, r1] = [[1.01, 1.205], [.79, .965], [.52, .745]][i % 3], damp = clamp((.95 - y) / 1.05, 0, 1), up_ = [0, 1, 0], out = N(1, 0), lie = (c, d, t, m, e, l) => B.quad(P(d, m, t), P(d, e, t), P(c, e, t), P(c, m, t), up_, ...l);
        B.quad(P(b, -w, y - .02), P(b, 0, y - .02), P(a, 0, y - .02), P(a, -w, y - .02), up_, 'ishigaki', [[0, 0], [w, 0], [w, .3], [0, .3]], .1); if (y1 > y) B.quad(P(a - .02, -w, y - .02), P(a - .02, 0, y - .02), P(a - .02, 0, y1), P(a - .02, -w, y1), out, 'ishigaki', [[0, 0], [w, 0], [w, .3], [0, .3]], .1);
        for (let k = 0; k + 1 < cut.length; k++) {
          const e = cut[k] - .004 * (k > 0), f = cut[k + 1] + .004 * (k + 2 < cut.length), r = h(q.u + i * 3.1, k + 7), o = 7 * r, wet = damp + .34 * (h(q.u + i, k * 5 + 3) - .5), tint = 'step_' + (wet > .80 ? 'kane' : wet > .46 ? 'grey' : wet > .14 ? 'ashi' : 'stone'), l = 1 - .25 * damp;
          lie(a, b, y, f, e, [tint, [[o + f, r1], [o + e, r1], [o + e, r0], [o + f, r0]], [l, l, .55 * l, .55 * l]]); if (y1 > y) B.quad(P(a, f, y), P(a, e, y), P(a, e, y1), P(a, f, y1), out, tint, [[o + f, r1], [o + e, r1], [o + e, r0], [o + f, r0]], [.4, .4, .85, .85]);
          if (y1 > y && y < 1.15) { const m = .02 + .10 * damp * h(q.u + i, k + 11), g = .02 + .10 * damp * h(q.u + i, k + 17); B.quad(P(a + m, f, y + .003), P(a + g, e, y + .003), P(a, e, y + .003), P(a, f, y + .003), up_, 'step_moss', [[f, m], [e, g], [e, 0], [f, 0]], [.8, .8, .5, .5]); B.quad(P(a + .003, f, y), P(a + .003, e, y), P(a + .003, e, y + g * .8), P(a + .003, f, y + m * .8), out, 'step_moss', [[f, 0], [e, 0], [e, g], [f, m]], [.4, .4, .75, .75]); }
        }
        B.quad(P(a, -w, foot), P(b, -w, foot), P(b, -w, y), P(a, -w, y), N(0, -1), 'ishigaki', [[a + 3, up - foot], [b + 3, up - foot], [b + 3, up - y], [a + 3, up - y]], [.45, .45, 1, 1]);
      };
      slab(-1.5, 0, up, up, 0); for (let i = 0; i < n; i++) slab(i * run, (i + 1) * run, up - this.rise * (i + 1), up - this.rise * i, i + 1); B.quad(P(-1.5, 0, foot), P(-1.5, -w, foot), P(-1.5, -w, up), P(-1.5, 0, up), N(-1, 0), 'ishigaki', [[0, up - foot], [w, up - foot], [w, 0], [0, 0]], [.45, .45, .9, .9]); const e = n * run, y = up - this.rise * n; B.quad(P(e, -w, foot), P(e, 0, foot), P(e, 0, y), P(e, -w, y), N(1, 0), 'ishigaki', [[0, up - foot], [w, up - foot], [w, up - y], [0, up - y]], .5);
    }
  }
  /** boats at the foot of the steps, and a lantern by each flight once the banks are lit */
  items() {
    const O = []; this.stairs.forEach((q, i) => { const c = this.on(q.u), turn = Math.atan2(c.nz, -c.nx), put = (k, m, u, o, y, rot, seed) => { const p = this.at(u, q.s, o); O.push({ k: `${k}${i}`, m, x: p[0], y: p[1] + y, z: p[2], rot, s: 1, col: 0, seed }); };
      if (h(i, 3) < .8) put('ks_f', h(i, 4) < .5 ? 'tenma' : 'kobune', q.u + 1.2, this.lip - STAIR.w - 1.35, 0, turn + (h(i, 5) < .5 ? Math.PI : 0) + .06 * (h(i, 6) - .5), 10 + h(i, 7)); if (this.level > 2) { put('ks_a', 'ishitoro', q.u - 2.6, this.lip + 1.3, this.up, turn + Math.PI / 2, h(i, 8)); if (h(i, 9) < .75) put('ks_b', 'ishitoro', q.u + 44, this.deep - 1.4, this.up + .08, turn + Math.PI / 2, h(i, 10)); } }); return O;
  }
  /** a straight piece of the path to walk along, for two numbers from 0 to 1: its two ends */
  way(a, b) { const s = this.sides[Math.floor(a * 97) % this.sides.length], i = Math.floor(a * (this.S.length - 1)), p = this.S[i], q = this.S[i + 1], o = this.lip + 2.9; return [mix(p.u, q.u, .04 + .2 * b), mix(p.u, q.u, .80 + .16 * b)].map(u => { const [x, , z] = this.at(u, s, o); return [x, z]; }); }
}
