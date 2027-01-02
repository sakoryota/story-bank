// What stands behind the houses. On foot the first rows of a street hide most of the town: whatever lies behind them altogether is left out of the picture before it is drawn.
// Every column of the view keeps how high the houses in it reach, seen from the eye, and from which distance on. A thing is hidden when it is farther off than that and lower in every column it could touch.
import { CELL, LAY } from './walk.js';
const N = 384, K = 12, D0 = 5, GROW = 1.42, LG = 1 / Math.log(GROW), FAR = 150;      // columns; distances, each 1.42 times the one before, from 5 m to 235 m; how far houses are looked for
const rise = z => Math.log(z / D0) * LG;

/** the closed cores of a house: upright boxes no line of sight goes through, [x0, z0, x1, z1, top] in its own metres, the tallest first. g: what it fills, from walk.js: one bit for every 22 cm of height in each 30 cm square.
 *  The air outside is let in from the edges, layer by layer; where it does not come there is a wall or a closed room */
export function cores(g) {
  const { w, h, bits, low } = g, n = w * h, air = new Int32Array(n), Q = []; const let_ = (o, a) => { const add = a & ~bits[o] & ~air[o]; if (add) { air[o] |= add; Q.push(o); } };
  for (let i = 0; i < w; i++) { let_(i, -1); let_(n - 1 - i, -1); } for (let j = 0; j < h; j++) { let_(j * w, -1); let_(j * w + w - 1, -1); }
  while (Q.length) { const o = Q.pop(), a = air[o], i = o % w; if (i) let_(o - 1, a); if (i < w - 1) let_(o + 1, a); if (o >= w) let_(o - w, a); if (o < n - w) let_(o + w, a); }
  const foot = Math.ceil((.2 - low) / LAY), out = []; let had = 0;
  for (let top = 31; low + top * LAY > 2.4; top -= 2) {
    const mask = (top > 30 ? -1 : (1 << top + 1) - 1) & -1 << foot, H = new Int32Array(w + 1), S = []; let best = 0, B = null;
    for (let j = 0; j < h; j++) { S.length = 0; for (let i = 0; i <= w; i++) { if (i < w) H[i] = (~air[j * w + i] & mask) === mask ? H[i] + 1 : 0; const c = i < w ? H[i] : 0; let from = i; while (S.length && S[S.length - 1][1] >= c) { const [a, t] = S.pop(), wide = i - a - 2, deep = t - 2; from = a; if (wide > 0 && deep > 0 && wide * deep > best) { best = wide * deep; B = [a + 1, j - t + 2, i - 1, j]; } } if (c) S.push([from, c]); } }   // the squares along the edge hold the wall somewhere: only what is inside them counts
    if (B && best > 12 && best > had * 1.25) { had = best; out.push([g.x0 + B[0] * CELL, g.z0 + B[1] * CELL, g.x0 + B[2] * CELL, g.z0 + B[3] * CELL, low + top * LAY]); }
  }
  return out;
}

export class Skyline {
  constructor(w) { this.w = w; this.M = new Float32Array(N * K); this.on = false; this.C = {}; this.at = [1e9, 1e9]; this.boxes = []; this.homes = []; this.e = [0, 0, 0]; }
  /** the houses round the walker. Shapes not yet known are worked out a few at a time, the nearest first */
  gather(x, z) {
    const w = this.w, T = w.town.items, ver = w.rooms.ver, far = Math.hypot(x - this.at[0], z - this.at[1]); if (!this.more && this.items === T && this.ver === ver && far < 9) return;
    if (this.items !== T || far >= 9 || this.ver !== ver) { const M = w.L.man.models, O = this.open = new Map([...w.rooms.homes.values()].map(h => [h.hide, h])), L = []; for (const i of T.values()) { if (Math.abs(i.x - x) > FAR || Math.abs(i.z - z) > FAR || (i.g ?? 1) !== 1 || i.off && !O.has(i)) continue; const m = M[i.m]; if (!m || m.person || m.max[1] < 3.4 || Math.min(m.max[0] - m.min[0], m.max[2] - m.min[2]) < 3) continue; L.push([Math.hypot(i.x - x, i.z - z), i]); } this.near = L.sort((a, b) => a[0] - b[0]).map(l => l[1]); this.items = T; this.ver = ver; this.at = [x, z]; }
    const F = w.walk.feet, C = this.C, end = performance.now() + 3; this.more = false; this.boxes.length = 0; for (const i of this.near) { const H = this.open.get(i); if (H && H.R.panes.some(p => p[0] !== 'paper' && p[8] < .9)) continue; /* it stands open, and one sees right through it to a window on another side */ let c = C[i.m]; if (!c) { if (!(i.m in F.models)) { if (performance.now() < end) F.ahead(i.m, end); if (!(i.m in F.models)) { this.more = true; continue; } } const g = F.models[i.m]; c = C[i.m] = g ? cores(g) : []; } const s = i.s || 1, k = Math.cos(i.rot || 0), n = Math.sin(i.rot || 0); for (const [x0, z0, x1, z1, top] of c) { const a = (x0 + x1) / 2 * s, b = (z0 + z1) / 2 * s; this.boxes.push([i.x + k * a + n * b, i.z - n * a + k * b, k, n, (x1 - x0) / 2 * s, (z1 - z0) / 2 * s, i.y + top * s, H]); } }
    this.homes = [...w.rooms.homes.values()].map(h => [h.x, h.z, h.c, h.n, h.hw + .6, h.hd + .6]);
  }
  /** once a frame, before anything is picked for it */
  look() {
    const was = this.on, w = this.w; this.on = this.view(); if (this.on !== was) w.town.inst.dirty = w.people.dirty = w.F.dirty = true;
  }
  view() {
    const w = this.w, s = w.walk, c = w.E.cam; if (this.off || !s || w.mix || w.play || !w.rooms.inst || w.rooms.now && !w.rooms.now.open) return false; const e = c.matrixWorld.elements, L = Math.hypot(e[8], e[10]), v = Math.tan(c.fov * Math.PI / 360), room = L - v * Math.abs(e[9]); if (room < .3) return false;      // looking steeply up or down, a column is no longer upright
    const p = c.position; this.gather(p.x, p.z); const X = p.x, Y = p.y, Z = p.z, fx = -e[8] / L, fz = -e[10] / L, rx = -fz, rz = fx, T = v * c.aspect / room * 1.02, M = this.M.fill(-1e9), dt = 2 * T / N, q = 1 / dt; Object.assign(this, { X, Y, Z, fx, fz, rx, rz, T, q });
    const P = [0, 0, 0, 0, 0, 0, 0, 0], F = [], own = [...this.open.values()].find(h => { const dx = X - h.x, dz = Z - h.z; return Math.abs(h.c * dx - h.n * dz) < h.hw + .6 && Math.abs(h.n * dx + h.c * dz) < h.hd + 1.4; }); for (const [bx, bz, k, n, hx, hz, top, home] of this.boxes) {
      const up = top - Y; if (up < .3 || home && home === own) continue; const dx = bx - X, dz = bz - Z, cz = dx * fx + dz * fz, R = Math.hypot(hx, hz); if (cz + R < .5 || cz - R > 235) continue; if (Math.abs(k * dx - n * dz) < hx + .3 && Math.abs(n * dx + k * dz) < hz + .3) continue;      // whoever stands in it sees what is in it
      const cx = dx * rx + dz * rz, ax = k * rx - n * rz, az = k * fx - n * fz, ux = n * rx + k * rz, uz = n * fx + k * fz; for (let i = 0; i < 4; i++) { const a = i === 0 || i === 3 ? -hx : hx, b = i < 2 ? -hz : hz; P[i * 2] = cx + a * ax + b * ux; P[i * 2 + 1] = cz + a * az + b * uz; }
      let t0 = 1e9, t1 = -1e9; for (let i = 0; i < 4; i++) { const x = P[i * 2], z = P[i * 2 + 1], j = (i + 1) % 4 * 2, x2 = P[j], z2 = P[j + 1]; if (z >= .4) { const t = x / z; if (t < t0) t0 = t; if (t > t1) t1 = t; } if (z >= .4 !== z2 >= .4) { const t = (x + (x2 - x) * (.4 - z) / (z2 - z)) / .4; if (t < t0) t0 = t; if (t > t1) t1 = t; } }
      let i0 = Math.ceil((t0 + T) * q), i1 = Math.floor((t1 + T) * q); if (i0 < 0) i0 = 0; if (i1 > N) i1 = N; if (i1 <= i0) continue;
      F.length = 0; for (const [nx, nz, o] of [[ax, az, hx], [-ax, -az, hx], [ux, uz, hz], [-ux, -uz, hz]]) { const d = nx * cx + nz * cz + o; if (d < 0) F.push(nx / d, nz / d); }                    // the sides that face us: 1 / distance runs straight along each
      for (let i = i0; i < i1; i++) { const a = i * dt - T, b = a + dt; let near = 1e9; for (let f = 0; f < F.length; f += 2) near = Math.min(near, F[f] * a + F[f + 1], F[f] * b + F[f + 1]); if (near <= .004) continue; const l = Math.max(0, Math.ceil(rise(1 / near))); if (l < K && M[i * K + l] < up * near) M[i * K + l] = up * near; }
    }
    for (let i = 0; i < N; i++) for (let l = 1, o = i * K + 1; l < K; l++, o++) if (M[o] < M[o - 1]) M[o] = M[o - 1]; return true;
  }
  /** is all of it hidden: whatever stands within r of x, z and reaches up to top? */
  hides(x, top, z, r) {
    const dx = x - this.X, dz = z - this.Z, d = dx * this.fx + dz * this.fz, n = d - r; if (n < D0) return false; const X = dx * this.rx + dz * this.rz, a = X - r, b = X + r, T = this.T, q = this.q, up = top - this.Y, s = up / (up > 0 ? n : d + r), l = Math.min(K - 1, Math.floor(rise(n))), M = this.M;
    let i = Math.floor((a / (a < 0 ? n : d + r) + T) * q), j = Math.floor((b / (b > 0 ? n : d + r) + T) * q); if (j < 0 || i >= N) return false; if (i < 0) i = 0; if (j >= N) j = N - 1; for (let o = i * K + l; i <= j; i++, o += K) if (M[o] < s) return false; return true;
  }
  /** in one of the houses that stand open: seen through its front, whatever the skyline says */
  indoors(x, z) { for (const [hx, hz, c, n, a, b] of this.homes) { const dx = x - hx, dz = z - hz; if (Math.abs(c * dx - n * dz) < a && Math.abs(n * dx + c * dz) < b) return true; } return false; }
}
