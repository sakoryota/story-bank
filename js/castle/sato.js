// The country a town grows out of. Wherever nobody has built yet the plain is worked as it always was: rice in every holding that lies level, a thicket where the soil is poor, grass along the ways. And until somebody pays for a quay the land runs out to the sea in sand, with a small stone landing where the great street ends.
import { clamp, lerp, smooth } from './engine.js';
import { furrows, wander } from './ground.js';
import { OTE, place, warp } from './plan.js';
import { POSTS, STAND } from './touch.js';
const X0 = -768, Z0 = -520, W = 1312, D = 1432, S = 2, GW = W / S, GD = D / S, AT = (Z0 + 1000) * 2048 + X0 + 1024;   // the plain, in metres; the net on which it is told what is taken; and where it begins in the near ground
const h = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
/** the stone landing there is from the beginning: x from, x to, and the line of its wall */
export const LANDING = [-12, 44, 850];
/** where the waves end on the beach, and how high the sand lies s metres behind (less than 0) or before that line */
const tide = x => 853 + 4.5 * Math.sin(x * .021 + .5) + 2.2 * Math.sin(x * .057 + 2);
const SAND = [[-42, 2.96], [-34, 2.62], [-23, 1.93], [-13, 1.26], [-4, .52], [3, -.20], [17, -2.24], [32, -3.84], [46, -4.7]];
const sand = s => { if (s <= SAND[0][0]) return SAND[0][1]; for (let i = 1; i < SAND.length; i++) if (s < SAND[i][0]) { const [a, y] = SAND[i - 1], [b, z] = SAND[i]; return lerp(y, z, (s - a) / (b - a)); } return SAND.at(-1)[1]; };
/** how high the beach lies at x, z */
export const strand = (x, z) => sand(z - tide(x));
/** the edge between worked and trodden ground is nowhere straight */
const frayed = (x, z) => .8 * Math.sin(x * .19 + 2.1 * Math.sin(z * .11)) + .6 * Math.sin(z * .23 + x * .07 + 1.3);
/** where the soil is poor: thickets lie together, a few holdings at a time */
const poor = (x, z) => Math.sin(x * .0113 + .9 * Math.sin(z * .0071 + 1)) * Math.cos(z * .0131 - .6) + .55 * Math.sin(x * .029 - z * .021 + 2);
/** where the hill under the castle is wooded, and where it lies open */
const grove = (x, z) => Math.sin(x * .034 + 1.7 * Math.sin(z * .021)) * Math.cos(z * .031 + .8) + .5 * Math.sin(x * .071 - z * .052 + 1);
/** which way the rows of a field run */
const along = (x, z) => { const v = (x, z) => { const [p, q] = wander(x, z); return q * .966 - p * .259; }; return Math.atan2(v(x + 1, z) - v(x - 1, z), v(x, z + 1) - v(x, z - 1)); };
/** what the season asks for: rice to be guarded, sheaves to be dried, or the soil to be turned */
const RICE = [3, 4, 5, 6, 7], SHEAVES = [8, 9, 10];
const BED = /^(hatake|hazakake|naya|takigi|minka|amiboshi|nagaya)/;
export class Sato {
  constructor(G) {
    this.G = G; this.id = new Uint16Array(W * D); this.bund = new Uint8Array(W * D); this.near = new Float32Array(GW * GD); this.wild = G.bio.slice(); this.ground = new Float32Array(W * D); const L = this.lots = [], seen = new Map(), B = G.H.near;
    furrows(X0 + .5, Z0 + .5, W, D, (k, e, H) => { let i = seen.get(H.key); if (i === undefined) { seen.set(H.key, i = L.length); L.push({ x: H.x, z: H.z, n: 0, lo: 1e9, hi: -1e9, bio: [], is: 0 }); } this.id[k] = i; this.bund[k] = e < 1.25 ? (1.25 - e) * 204 : 0; const y = B[AT + Math.floor(k / W) * 2048 + k % W], l = L[i]; l.n++; if (y < l.lo) l.lo = y; if (y > l.hi) l.hi = y; });
    for (let j = Math.ceil((Z0 + 3369) / 6); 6 * j - 3369 < Z0 + D; j++) for (let i = Math.ceil((X0 + 3069) / 6); 6 * i - 3069 < X0 + W; i++) L[this.id[Math.floor(6 * j - 3369 - Z0) * W + Math.floor(6 * i - 3069 - X0)]].bio.push(j * 1024 + i);
    // what will never be a field: the river with its banks, the shore, the castle hill, the lake, and what the land survey has already ploughed or wooded
    const still = this.still = new Float32Array(GW * GD).fill(9), [lx, lz, ra, rb] = G.W.lake, R = G.W.river.filter(r => r[1] > Z0 - 60 && r[1] < 900); this.way(R.map(r => [r[0], r[1]]), 48, 27, still); for (let j = 0; j < GD; j++) for (let i = 0; i < GW; i++) { const x = X0 + i * S + 1, z = Z0 + j * S + 1, k = j * GW + i; still[k] = Math.min(still[k], 799 + 5 * Math.sin(x * .031) + 3 * Math.sin(x * .083 + 1) - z); }
    for (const l of L) { l.y = Math.round(G.h(l.x, l.z) / .35) * .35 - .25; l.level = l.n > 340 && l.hi - l.lo < 1.55 && l.hi < 13.3 && l.lo > 2.7 && ((l.x - lx) / ra) ** 2 + ((l.z - lz) / rb) ** 2 > 2.05 && G.bioAt(l.x, l.z, 0) < .5 && G.bioAt(l.x, l.z, 1) < .3; l.hill = l.hi > 13.6 && Math.hypot(l.x, l.z - 24) < 380; }
  }
  /** the land before anybody worked it, for the town to be laid out on: dug as far as the castle is built, and ending in a beach while there is no quay */
  rest(st) {
    const G = this.G, H = G.H.near, key = [!!st.ni, !!st.san, !st.harbor].join(); if (this.key !== key) { this.key = key; H.set(G.base); G.dig(+!!st.ni, +!!st.san); if (!st.harbor) this.beach(H); this.note(); }
    else for (let j = 0; j < D; j++) H.set(this.ground.subarray(j * W, (j + 1) * W), AT + j * 2048); for (const l of this.lots) if (l.is) { l.is = 0; for (const k of l.bio) { G.bio[k * 4] = this.wild[k * 4]; G.bio[k * 4 + 1] = this.wild[k * 4 + 1]; } }
  }
  /** this is what the ground looks like before a field is laid out on it */
  note() { const H = this.G.H.near; for (let j = 0; j < D; j++) this.ground.set(H.subarray(AT + j * 2048, AT + j * 2048 + W), j * W); }
  beach(H) {
    const [a, b, q] = LANDING; for (let z = 806; z < 906; z++) for (let i = 0; i < 910; i++) { const x = -410 + i + .5, Z = z + .5, k = (z + 1000) * 2048 + i - 410 + 1024, e = smooth(-406, -386, x) * smooth(494, 476, x) * (z < q + 1 ? +(x < a || x > b) : 1 - smooth(a - 12, a + 5, x) * smooth(b + 12, b - 5, x)), s = Z - tide(x); if (!e || s > 48) continue; const y = sand(s) + (s < 2 ? .05 * Math.sin(x * .13 + Z * .19) + .04 * Math.sin(x * .37 - Z * .23) : 0); H[k] = lerp(H[k], s < -30 ? Math.min(H[k], y) : lerp(y, H[k], smooth(38, 48, s)), e); }
  }
  /** something stands here, or is trodden: how far each place is from it, less the margin m it keeps */
  box(x, z, rot, a, b, m, N = this.near) { const c = Math.cos(rot), n = Math.sin(rot), r = Math.hypot(a, b) + m + 9, i0 = Math.max(0, Math.floor((x - r - X0) / S)), i1 = Math.min(GW - 1, Math.ceil((x + r - X0) / S)), j0 = Math.max(0, Math.floor((z - r - Z0) / S)), j1 = Math.min(GD - 1, Math.ceil((z + r - Z0) / S)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = X0 + i * S + 1 - x, Z = Z0 + j * S + 1 - z, u = Math.abs(c * X - n * Z) - a, v = Math.abs(n * X + c * Z) - b, d = (u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v)) - m, k = j * GW + i; if (d < N[k]) N[k] = d; } }
  way(P, w, m, N = this.near) { const r = w / 2 + m; for (let q = 1; q < P.length; q++) { const [x, z] = P[q - 1], ex = P[q][0] - x, ez = P[q][1] - z, L = ex * ex + ez * ez || 1, i0 = Math.max(0, Math.floor((Math.min(x, x + ex) - r - 9 - X0) / S)), i1 = Math.min(GW - 1, Math.ceil((Math.max(x, x + ex) + r + 9 - X0) / S)), j0 = Math.max(0, Math.floor((Math.min(z, z + ez) - r - 9 - Z0) / S)), j1 = Math.min(GD - 1, Math.ceil((Math.max(z, z + ez) + r + 9 - Z0) / S)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = X0 + i * S + 1 - x, Z = Z0 + j * S + 1 - z, t = clamp((X * ex + Z * ez) / L, 0, 1), d = Math.hypot(X - ex * t, Z - ez * t) - r, k = j * GW + i; if (d < N[k]) N[k] = d; } } }
  /** how far x, z is from whatever is built or trodden: more than 0 out in the open */
  open(x, z, N = this.near) { const u = clamp((x - X0 - 1) / S, 0, GW - 1.001), v = clamp((z - Z0 - 1) / S, 0, GD - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GW + i; return (N[k] * (1 - a) + N[k + 1] * a) * (1 - b) + (N[k + GW] * (1 - a) + N[k + GW + 1] * a) * b; }
  lot(x, z) { return x > X0 && x < X0 + W - 1 && z > Z0 && z < Z0 + D - 1 ? this.lots[this.id[Math.floor(z - Z0) * W + Math.floor(x - X0)]] : null; }
  /** Put the plain to use round the town c. ways: the roads and lanes that were just drawn; bare: the empty lots kept for sale */
  till(st, c, ways, bare, plan) {
    const G = this.G, N = this.near, L = this.lots, wild = new Set(plan.wild.map(t => t.x)); N.set(this.still);
    c.count.forEach((n, i) => { const [a, b, z0, z1] = plan.cells[i].r; if (n < plan.cellLots[i].length * .3) return; const [x, z, rot] = place((a + b) / 2, (z0 + z1) / 2); this.box(x, z, rot, (b - a) / 2 + 6, (z1 - z0) / 2 + 6, 2.4); });
    for (const l of c.on.keys()) { const m = l.kind === 'machi', y = l.kind === 'mura' || l.kind === 'ama'; this.box(l.x - (m ? 4.5 * Math.sin(l.rot) : 0), l.z - (m ? 4.5 * Math.cos(l.rot) : 0), l.rot, y ? 9 : l.w / 2, y ? 9 : m ? 11.5 : l.d / 2, m ? 3.4 : 3); }
    for (const p of [...c.plots, ...plan.grounds]) this.box(p.x, p.z, p.rot, p.w / 2 + 6, p.d / 2 + 6, 2.2); for (const r of bare) { const [x, z, rot] = place((r[0] + r[1]) / 2, (r[2] + r[3]) / 2); this.box(x, z, rot, (r[1] - r[0]) / 2, (r[3] - r[2]) / 2, 3); }
    for (const i of c.items) if (!i.plot && BED.test(i.m)) this.box(i.x, i.z, i.rot || 0, 4.6, 3.6, 1.6); for (const t of c.trees) if (!wild.has(t[1])) this.box(t[1], t[3], 0, .4, .4, 1.5); for (const m of plan.mori) this.box(m.x, m.z, 0, 15, 15, 5); this.box(...(st.san ? [-2, 35, 0, 332, 275] : st.ni ? [2, 23, 0, 184, 163] : [0, 0, 0, 70, 66]), 9); for (const [x, z] of [...POSTS, STAND]) this.box(x, z, 0, 1.4, 1.4, 1.3);
    (this.built ||= new Float32Array(GW * GD)).set(N); for (const [P, w, verge] of ways) this.way(P, w, verge || (w > 5 ? 2.1 : 1.3)); this.roadside(c, plan, ways);
    // which holdings are fields, and which are left to the trees
    const free = new Uint16Array(L.length), all = new Uint16Array(L.length); for (let j = 0; j < GD; j++) for (let i = 0; i < GW; i++) { const q = this.id[(2 * j + 1) * W + 2 * i + 1]; all[q]++; if (N[j * GW + i] > .5) free[q]++; }
    L.forEach((l, i) => { if (l.hill) { l.is = 3; for (const k of l.bio) { const x = 6 * (k & 1023) - 3069, z = 6 * (k >> 10) - 3369; G.bio[k * 4 + 1] = 240 * smooth(1, 9, this.open(x, z)) * smooth(-.30, .30, grove(x, z)); } return; } if (!l.level) return; const f = free[i] / all[i]; l.is = f < .36 ? 0 : f > .8 && Math.abs(l.x - OTE) > 46 && poor(l.x, l.z) > .96 ? 2 : 1; if (l.is) for (const k of l.bio) { G.bio[k * 4] = l.is === 1 ? 255 : 0; if (l.is === 2) G.bio[k * 4 + 1] = 235; } }); G.tex.bio.needsUpdate = true; this.sown = L.map(l => l.is).join('');
    // a field lies level behind its ridges, a little lower than the ways past it
    const H = G.H.near, E = this.ground; for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const k = j * W + i, l = L[this.id[k]]; if (l.is !== 1) continue; let q = N[(j >> 1) * GW + (i >> 1)], e = 1; if (q < 5) { const x = X0 + i + .5, z = Z0 + j + .5; q = this.open(x, z) + frayed(x, z); if (q <= -.4) continue; e = smooth(-.4, 2.1, q); } const y = l.y + .42 * this.bund[k] / 255; H[AT + j * 2048 + i] = e < 1 ? lerp(E[k], y, e) : y; }
    this.trim(); G.dress(); this.woods(c, wild, plan); this.work(st.stage ?? 1, c, plan);
  }
  /** by the ways, until the town reaches them: a row of old trees along the great street, a saint under a roof where people rest, a hut with its woodpile at the corner of a field */
  roadside(c, plan, ways) {
    const G = this.G, P = (k, m, x, z, rot, s = 1) => { c.items.push({ k, m, x, z, y: G.h(x, z) - .06, rot, s, col: plan.pal.indigo, seed: h(x, z, 5) }); }, T = (k, x, z, s) => c.trees.push([k, x, G.h(x, z) - .14, z, h(x, z) * 6.28, s, h(z, x)]), free = (x, z, r) => this.open(x, z, this.built) > r, big = ways.filter(w => w[1] > 6.9 && w[0].every(p => p[1] > 330)), half = z => { let b = 1e9, w = 7; for (const [Q, W] of big) { const d = Math.abs(Q[0][1] - z); if (d < b) { b = d; w = W; } } return w / 2; };
    for (const [i, [z, s]] of [[596, 1], [742, -1]].entries()) { const [x, Z] = warp(OTE + s * (half(z) + 2.7), z); if (!free(x, Z, 7)) continue; P('mj' + i, 'jizo', x, Z, -s * Math.PI / 2, .9); this.box(x, Z, 0, 1.6, 3.4, 1.4); this.box(x, Z, 0, 1.6, 3.4, 1.4, this.built); }
    for (const s of [-1, 1]) for (let z = 556, i = 0; z < 806; z += 24 + 26 * h(i, s, 8), i++) { const [x, Z] = warp(OTE + s * (half(z) + 1.8 + .9 * h(i, s, 9)), z); if (free(x, Z, 4.5)) T(h(i, s, 10) < .62 ? 'matsu' + Math.floor(h(i, s, 11) * 3) : h(i, s, 10) < .84 ? 'sakura' + (i & 1) : 'yanagi', x, Z, .62 + .34 * h(i, s, 12)); }
    const huts = []; for (const [i, l] of this.lots.map((l, i) => [i, l]).filter(([i, l]) => l.level && h(i, 21) < .30).sort((a, b) => h(a[0], 27) - h(b[0], 27))) { const o = this.open(l.x, l.z); if (o < 7 || o > 46 || Math.abs(l.x - OTE) < 16 || huts.some(q => Math.hypot(q.x - l.x, q.z - l.z) < 150)) continue; if (huts.push(l) > 9) break; const r = along(l.x, l.z) + (h(i, 22) > .5 ? Math.PI : 0), at = (u, v) => [l.x + Math.cos(r) * u + Math.sin(r) * v, l.z - Math.sin(r) * u + Math.cos(r) * v]; P(`sn${i}`, 'naya', l.x, l.z, r, .92); P(`st${i}`, 'takigi', ...at(5.4, -.6), r + 1.5); if (h(i, 23) > .4) P(`sh${i}`, 'hoshikusa', ...at(-5.6, .8), r, .9); T(['momiji0', 'kashi0', 'keyaki1', 'sakura1'][Math.floor(h(i, 24) * 4)], ...at(h(i, 25) > .5 ? 5 : -5, -4.6), .62 + .2 * h(i, 26)); this.box(l.x, l.z, r, 7, 5.2, 1.6); }
  }
  /** somebody is at work in the fields near the ways; in the ripening rice stand scarecrows, over the stubble hang the sheaves */
  work(stage, c, plan) {
    const G = this.G, P = (k, m, x, z, rot, s = 1) => c.items.push({ k, m, x, z, y: G.h(x, z) - .08, rot, s, col: plan.pal.indigo, seed: h(x, z, 5) }); plan.farm = (plan.farm || []).slice(0, 60); let men = 0;
    this.lots.forEach((l, i) => {
      if (l.is !== 1) return; const o = this.open(l.x, l.z), r = k => h(i, k, 31), a = along(l.x, l.z), at = (u, v) => [l.x + Math.cos(a) * u + Math.sin(a) * v, l.z - Math.sin(a) * u + Math.cos(a) * v], deep = p => this.open(...p) > 2.4 && this.lot(...p) === l; if (o < 3 || o > 190) return;
      if (RICE.includes(stage) && r(1) < .15) { const p = at(16 * (r(2) - .5), 9 * (r(3) - .5)); if (deep(p)) P('kk' + i, 'kakashi', ...p, r(4) * 6.28); }
      if (SHEAVES.includes(stage) && r(1) < .36) { const n = 1 + Math.floor(3 * r(2)), u = 10 * (r(3) - .5); for (let k = 0; k < n; k++) { const p = at(u + .4 * k, 2.1 * (k - (n - 1) / 2)); if (deep(p)) P(`hz${i}_${k}`, 'hazakake', ...p, a + .03 * (r(5 + k) - .5), .96); } }
      if (o < 74 && men < 34 && stage < 11 && r(6) < .16) { const p = at(18 * (r(7) - .5), 12 * (r(8) - .5)); if (deep(p)) { men++; plan.farm.push([...p, r(9) * 6.28]); if (r(10) < .5) { const q = at(18 * (r(7) - .5) + 1.7, 12 * (r(8) - .5) + .9); if (deep(q)) { men++; plan.farm.push([...q, r(9) * 6.28 + 1.1]); } } } }
    });
  }
  /** the town's painting keeps the rice off whatever is trodden, with a strip of grass between */
  trim() {
    const v = this.cv ||= new OffscreenCanvas(GW, GD), q = v.getContext('2d'), im = q.getImageData(0, 0, GW, GD), d = im.data, N = this.near; for (let j = 0; j < GD; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i, o = k * 4, n = N[k]; d[o] = d[o + 1] = 0; d[o + 3] = 255; d[o + 2] = n > 4 || this.lots[this.id[(2 * j + 1) * W + 2 * i + 1]].is !== 1 ? 0 : 255 * (1 - smooth(-.3, 1.3, n + frayed(X0 + i * S + 1, Z0 + j * S + 1))); }
    q.putImageData(im, 0, 0); const g = this.G.g2; g.save(); g.setTransform(1, 0, 0, 1, 0, 1024); g.globalCompositeOperation = 'lighten'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(v, X0 + 1024, Z0 + 1000, W, D); g.restore(); this.G.tex.splat.needsUpdate = true;
  }
  /** no tree stands in the rice; thickets on the poor soil, one here and there on a ridge */
  woods(c, wild, plan) {
    const G = this.G, T = c.trees = c.trees.filter(t => { if (!wild.has(t[1])) return true; const l = this.lot(t[1], t[3]); return !l || l.is !== 1 && (l.is !== 3 || grove(t[1], t[3]) > -.35 || h(t[1], t[3]) < .22) || this.open(t[1], t[3]) < -.6; }), put = (k, x, z, s, r) => T.push([k, x, G.h(x, z) - .14, z, r * 6.28, s, h(r, x)]);
    // on the hill the trees stand close in some places, with bushes under them, and leave others open
    for (let z = -330; z < 380; z += 6.4) for (let x = -350; x < 350; x += 6.4) { const p = h(x, z, 7), X = x + 5 * (h(z, x) - .5), Z = z + 5 * (h(x, z) - .5), g = grove(X, Z); if (p > .30 * smooth(-.35, .5, g) || this.lot(X, Z)?.is !== 3 || this.open(X, Z) < 5) continue; const q = p / .30 / smooth(-.35, .5, g), low = q > .52; put(low ? 'tsutsuji' : ['kashi0', 'matsu1', 'kashi1', 'keyaki1', 'matsu2', 'momiji0', 'kashi0', 'sakura1'][Math.floor(h(Z, X) * 8)], X, Z, low ? .8 + 1.1 * h(X, Z, 2) : .46 + .36 * h(X, Z, 2), q); }
    this.lots.forEach((l, i) => {
      const r = k => h(i, k, 3); if (l.is === 1) { if (r(1) < .10) { const a = r(2) * 6.28, x = l.x + 21 * Math.cos(a), z = l.z + 13 * Math.sin(a); for (let k = 0; k < 9; k++) { const X = x + (k % 3 - 1) * 1.5, Z = z + (Math.floor(k / 3) - 1) * 1.5; if (this.bund[Math.floor(Z - Z0) * W + Math.floor(X - X0)] > 190 && this.open(X, Z) > 3) { put(['momiji0', 'kashi1', 'keyaki1', 'matsu2', 'sakura1', 'kashi0'][Math.floor(r(3) * 6)], X, Z, .46 + .3 * r(4), r(5)); break; } } } return; }
      if (l.is !== 2) return; const kind = r(1) < .16 ? 'take' : l.z > 690 || r(1) > .84 ? 'matsu' : 'zoki', step = kind === 'take' ? 3.9 : 5.6, X = Math.ceil(27 / step), mix = kind === 'take' ? ['take'] : kind === 'matsu' ? ['matsu0', 'matsu1', 'matsu2', 'matsu1', 'kashi1'] : ['kashi0', 'keyaki1', 'kashi1', 'momiji0', 'keyaki0', 'kashi0', 'matsu1', 'sakura1', 'kashi1'];
      for (let a = -X; a <= X; a++) for (let b = -X; b <= X; b++) { const p = h(i, a, b), x = l.x + (a + (h(a, b, i) - .5) * .8) * step, z = l.z + (b + (h(b, i, a) - .5) * .8) * step; if (this.lot(x, z) !== l || this.open(x, z) < 3 || p > .82) continue; const k = Math.floor(z - Z0) * W + Math.floor(x - X0); if (this.bund[k] > 60 || p > .70) { put('tsutsuji', x, z, .8 + .9 * h(a, i, b), p); continue; } put(mix[Math.floor(h(p, a, b) * mix.length)], x, z, kind === 'take' ? .72 + .4 * h(b, a, i) : .42 + .34 * h(b, a, i), p); }
    });
  }
}
