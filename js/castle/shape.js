// The room that a thing of the town takes up, read from the very triangles that are drawn: for every square of 30 cm the layers of 22 cm it fills, the height one can step onto, and, for whoever leaps and climbs, how high it is altogether.
export const CELL = .3, LAY = .22, SPAN = 32 * LAY;
const DECK = /bashi|^sanbashi$/, NONE = -99, SPELL = 3000;      // after about so much work one looks at the clock
export class Shape {
  /** the shape of a model; null for somebody, for what is not there, and for what is too large to be a thing */
  static of(lib, name) { const M = lib.man.models[name], g = lib.geo[name] && lib.geo[name][0]; if (!g || M.person) return null; const s = new Shape(M, g, name); return s.w * s.h > 4e5 ? null : s; }
  constructor(M, g, name) {
    const deck = this.deck = DECK.test(name); this.name = name; this.M = M; this.g = g; this.k = M.ext / 32767; this.low = deck ? M.max[1] + .5 - SPAN : -1.5;   // a bridge reaches far below its planks
    this.step = name.startsWith('fu_') && M.max[1] > .15 ? -9 : name === 'ike_b' ? 2.6 : .62; this.x0 = M.min[0] - CELL; this.z0 = M.min[2] - CELL; this.w = Math.ceil((M.max[0] - this.x0) / CELL) + 2; this.h = Math.ceil((M.max[2] - this.z0) / CELL) + 2; this.up = Math.max(0, Math.min(7, Math.ceil((M.max[1] - this.low) / SPAN) - 1)); this.t = 0; this.top = this.hi = this.peak = null;
  }
  /** Near the ground. bits: one bit for every layer; sur: the height one can step onto; pool: the water of a garden pond. Cloth is left out: people walk through a noren. What hangs before a house goes into `veil`, which keeps the view from backing in behind it. A large house takes a thirtieth of a second, and whoever runs towards it would see the picture stop: until is the moment at which to leave off, and the next call goes on from there. True when all of it has been read */
  read(until = Infinity) {
    const { M, k, low, x0, z0, w, h, deck, step, name } = this, P = this.g.attributes.aPos.array, F = this.g.attributes.aMat.array, I = this.g.index.array, high = low + SPAN, hung = M.max[1] > 2.6 && M.max[1] < 11 && !/^(nobori|hata|hoshi|dashi|goza)/.test(name); if (!this.bits) { this.bits = new Uint32Array(w * h); this.sur = new Float32Array(w * h).fill(NONE); this.pool = name.startsWith('ike_') ? new Float32Array(w * h).fill(NONE) : null; this.tops = name.startsWith('in_') ? new Map() : null; this.veil = null; }
    const { bits, sur, pool, tops } = this; let { veil } = this, work = 0; if (this.t === I.length) return true;
    for (let t = this.t; t < I.length; t += 3) {
      if (++work > SPELL) { work = 0; if (performance.now() > until) { this.veil = veil; this.t = t; return false; } }
      const a = I[t] * 4, b = I[t + 1] * 4, c = I[t + 2] * 4, f = F[a + 3], soft = f > 0 && f < 110; if (soft && !(hung && F[a] === 15)) continue; const ax = P[a] * k, ay = P[a + 1] * k, az = P[a + 2] * k, ux = P[b] * k - ax, uy = P[b + 1] * k - ay, uz = P[b + 2] * k - az, vx = P[c] * k - ax, vy = P[c + 1] * k - ay, vz = P[c + 2] * k - az;
      if (Math.min(ay, ay + uy, ay + vy) > high || Math.max(ay, ay + uy, ay + vy) < low) continue; const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, flat = Math.abs(ny) > .74 * Math.hypot(nx, ny, nz), n = Math.min(110, Math.ceil(Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, (ux - vx) ** 2 + (uy - vy) ** 2 + (uz - vz) ** 2)) / .17)) || 1; work += n * n >> 2;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const p = i / n, q = j / n, y = ay + uy * p + vy * q; if (y < low || y >= high) continue; const o = Math.floor((az + uz * p + vz * q - z0) / CELL) * w + Math.floor((ax + ux * p + vx * q - x0) / CELL); if (f === 110 && pool) { pool[o] = y; continue; } if (soft) { (veil ||= new Uint32Array(w * h))[o] |= 1 << Math.floor((y - low) / LAY); continue; } bits[o] |= 1 << Math.floor((y - low) / LAY); if (flat && (deck || y < step) && y > sur[o]) sur[o] = y; if (tops && flat && y > -.3 && y < 1.6) { const L = tops.get(o); if (!L) tops.set(o, [y]); else if (!L.some(v => Math.abs(v - y) < .04)) L.push(y); } }
    }
    // indoors: the highest floor, step or stage with room for somebody to stand on it
    if (tops) for (const [o, L] of tops) { for (const y of L.sort((a, b) => b - a)) { let free = true; for (let l = Math.ceil((y + .17 - low) / LAY); l <= Math.min(31, Math.floor((y + 1.5 - low) / LAY)) && free; l++) if (bits[o] >>> l & 1) free = false; if (free) { sur[o] = y; break; } } }
    this.veil = veil; this.t = I.length; return true;
  }
  /** All the way up. hi: the layers above the first 32, `up` times 32 of them; top: the highest point over every square. Read when somebody near it first leaves the ground, or ahead of that, in spells, as above */
  rise(until = Infinity) {
    if (this.top) return this; const { k, low, x0, z0, w, h, up } = this, N = w * h, P = this.g.attributes.aPos.array, F = this.g.attributes.aMat.array, I = this.g.index.array, high = low + SPAN, peak = high + up * SPAN, R = this.peak ||= { t: 0, top: new Float32Array(N).fill(NONE), hi: up ? new Uint32Array(N * up) : null }, { top, hi } = R, pool = this.pool; let work = 0;
    const put = (x, y, z) => { if (y < low || y >= peak) return; const o = Math.floor((z - z0) / CELL) * w + Math.floor((x - x0) / CELL); if (y > top[o]) top[o] = y; if (y >= high) { const l = Math.floor((y - low) / LAY); hi[((l >> 5) - 1) * N + o] |= 1 << (l & 31); } };
    for (let t = R.t; t < I.length; t += 3) {
      if (++work > SPELL) { work = 0; if (performance.now() > until) { R.t = t; return null; } }
      const a = I[t] * 4, b = I[t + 1] * 4, c = I[t + 2] * 4, f = F[a + 3]; if (f > 0 && f < 110 || f === 110 && pool) continue; const ax = P[a] * k, ay = P[a + 1] * k, az = P[a + 2] * k, bx = P[b] * k, by = P[b + 1] * k, bz = P[b + 2] * k, cx = P[c] * k, cy = P[c + 1] * k, cz = P[c + 2] * k, e = Math.max((bx - ax) ** 2 + (by - ay) ** 2 + (bz - az) ** 2, (cx - ax) ** 2 + (cy - ay) ** 2 + (cz - az) ** 2, (bx - cx) ** 2 + (by - cy) ** 2 + (bz - cz) ** 2);
      if (e < .0289) { put(ax, ay, az); put(bx, by, bz); put(cx, cy, cz); continue; } const n = Math.min(110, Math.ceil(Math.sqrt(e) / .17)); work += n * n >> 2; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const p = i / n, q = j / n, r = 1 - p - q; put(ax * r + bx * p + cx * q, ay * r + by * p + cy * q, az * r + bz * p + cz * q); }
    }
    this.top = top; this.hi = hi; this.peak = null; return this;
  }
  /** the word that holds the layers 32 k to 32 k + 31 over square o */
  word(o, k) { return k ? k <= this.up ? this.hi[(k - 1) * this.w * this.h + o] : 0 : this.bits[o]; }
  /** the highest layer at or below l that is filled over square o, or -1 */
  under(o, l) { let k = l >> 5, m = (2 << (l & 31)) - 1; if (k > this.up) { k = this.up; m = -1; } for (; k >= 0; k--, m = -1) { const x = this.word(o, k) & m; if (x) return k * 32 + 31 - Math.clz32(x); } return -1; }
  /** how high the surface of layer l is over square o */
  level(o, l) { const { low } = this, t = this.top ? this.top[o] : NONE; if (Math.floor((t - low) / LAY) === l) return t; const s = this.sur[o]; return Math.floor((s - low) / LAY) === l ? s : low + (l + 1) * LAY - .05; }
  /** is anything filled over square o from layer a to layer b? */
  full(o, a, b) { for (let l = Math.max(a, 0); l <= b; l++) if (this.word(o, l >> 5) >>> (l & 31) & 1) return true; return false; }
}
