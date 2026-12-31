// The great gate that stands in the sea, the way along the beach to it, and the shrine on its boards over the tide.
import { h1 } from './plan.js';
import { course } from './yashiro.js';
const PI = Math.PI, X = -720, SQUARE = 7.28, BAY = 3.64, HALF = 1.5 * SQUARE, LAND = 878, SIDE = 902, LONG = 8, ARM = HALF + (LONG + .5) * BAY, BACK = [4, 7];
/** x: the middle line. y: the boards over the tide. gate: where the great gate stands in the water. land, tip: where the boards begin and end. stage: where the lion dances, and up: how high above the boards */
export const NAGISA = { x: X, y: 1.95, gate: 966, land: LAND, tip: LAND + 7 * SQUARE, stage: SIDE - .6, up: .61 };
/** the boards: a broad floor before the hall, a tongue out towards the gate, and a gallery to either side that turns back to the shore as soon as the sand lies as high as the boards. [u0, u1, z0, z1], u from the middle line */
const BOARDS = [[-HALF, HALF, LAND, LAND + 5 * SQUARE], [-BAY, BAY, LAND + 5 * SQUARE, NAGISA.tip], [-ARM - 1.6, ARM + 1.6, SIDE - 1.6, SIDE + 1.6], ...BACK.flatMap((n, i) => { const u = (i ? 1 : -1) * ARM; return [[u - 1.6, u + 1.6, SIDE - (n + .5) * BAY, SIDE], [u - 1.82, u + 1.82, SIDE - 1.82, SIDE + 1.82]]; })];
export const boards = (x, z) => z >= 870 && z <= NAGISA.tip && Math.abs(x - X) < 46 && BOARDS.some(([a, b, c, d]) => x - X >= a && x - X <= b && z >= c && z <= d);
/** the beach that belongs to it, for the name of the place */
export const beach = (x, z) => Math.abs(x - X) < 56 && z > 842 && z < 940;
/** nothing grows wild where people walk to it. r: how far the tree reaches */
export const strand = (x, z, r) => z > 838 && z < 940 && Math.abs(x - X) < 50 + r;
/** where the lanterns drift: out through the gate and away with the tide, one for every story told */
const DRIFT = [[X, NAGISA.tip + 5], [X + 1, 950], [X, 966], [X - 3, 986], [X - 16, 1016], [X - 42, 1050], [X - 60, 1092], [X - 52, 1140], [X - 20, 1186]];
export const LANTERNS = { each: 9, most: 46 };
let stream;
/** everything on the beach and in the water before it. plan: the way to it is painted and walked from there */
export function nagisa(plan, st, tr, out, f) {
  const lv = st.umi || 0; if (!lv) return; const { y: Y, gate, tip } = NAGISA, pal = plan.pal, two = (a, b) => pal[a] | pal[b] << 6, pray = q => (4.5 + Math.floor(q * 4)) / 8;
  const P = (k, m, u, z, rot = 0, s = 1, y, col = 0, seed = h1(u, z, 5)) => out.push({ k: 'un' + k, m, x: X + u, z, y: y ?? f(X + u, z) - .05, rot, s, col, seed }), T = (k, x, z, s) => tr.push([k, x, f(x, z) - .12, z, h1(x, z) * 6.28, s, h1(z, x)]);
  P('great', 'otorii', 0, gate, 0, 1, 0, 0, 4.5 / 8);
  // the way: behind the fishermen's houses, under pines, and down to the sand
  const S = plan.shore.bind(plan), way = course([[-380, 833], [-398, S(-398) - 45], ...[-440, -490, -540, -590, -640].map(x => [x, S(x) - 74]), [-676, 832], [-697, 850], [X + (lv > 1 ? 16 : 8), 876]]), line = Array.from({ length: Math.ceil(way.L / 2) + 1 }, (_, i) => way.on(way.L * i / Math.ceil(way.L / 2)).slice(0, 2)); plan.paths.push([line, 3]);
  const by = (d, side) => { const [x, z, u, v] = way.on(d); return [x - v * side, z + u * side, Math.atan2(-u, -v)]; };
  for (let d = 30, i = 0; d < way.L - 40; d += 13 + 7 * h1(i, 31), i++) for (const s of [-1, 1]) { if (h1(i, s, 32) > (s < 0 ? .5 : .82)) continue; const [x, z] = by(d + 5 * h1(i, s, 33), s * (4.2 + 1.8 * h1(i, s, 34))); T('matsu' + Math.floor(h1(i, s, 35) * 3), x, z, .74 + .36 * h1(i, s, 36)); }
  for (let d = 18, i = 0; d < way.L - 12; d += lv > 1 ? 22 : 44, i++) { const [x, z] = by(d, i % 2 ? 2.7 : -2.7); P('l' + i, 'ishitoro', x - X, z, 0, .92 + .1 * h1(d, 1)); }
  { const [x, z, r] = by(way.L - 58, 0); P('first', 'torii', x - X, z, r, .82); for (const s of [-1, 1]) for (const i of [0, 1, 2]) { const [a, b, q] = by(way.L - 63 - 3 * i, s * (4.2 + .5 * i)); P(`n${s}${i}`, 'nobori_b', a - X, b, q + .2 * s, 1, undefined, i & 1 ? two('indigo', 'white') : two('white', 'indigo'), pray(h1(s, i, 6))); } }
  // on the grass above the sand. At first a small shrine that looks out to sea; then a great one, and the boards before it
  P('cz', 'chozuya', 27, 868, -PI / 2); P('rest', 'azumaya', 51, 868, .2); P('em', 'ema', -20, 868, .5); for (const [u, z, r] of [[-38, 876, 2.6], [-46, 878, 2.9], [56, 879, 3.3]]) P('boat' + u, 'tenma', u, z, r, .9, f(X + u, z) + .32);
  for (const [k, u, z, s] of [['matsu0', -28, 858, 1.05], ['matsu2', -44, 864, .92], ['matsu1', -58, 859, 1.1], ['matsu1', 33, 857, 1], ['matsu0', 46, 858, 1.12], ['matsu2', 64, 860, .9], ['matsu2', -18, 848, 1.1], ['matsu0', 18, 847, 1.05], ['sakura1', -36, 850, .9], ['sakura0', 42, 850, .86], ['tsutsuji', -25, 865, 1], ['tsutsuji', 21, 862, 1.1]]) T(k, X + u, z, s);
  if (lv < 2) { P('hon', 'honden', 0, 862, 0, 1.05); for (let z = 871; z < 886; z += 8) P('sd' + z, 'sando', 0, z); for (const s of [-1, 1]) for (const z of [869, 880]) P(`t${s}${z}`, 'ishitoro', s * 3.6, z, 0, 1.1); return; }
  P('hon', 'taisha', 0, 861.4, 0, 1, f(X, 872) - .02); for (const s of [-1, 1]) { P('kd' + s, 'komodaru', s * 13.4, 872, 0, 1, undefined, two('white', 'indigo')); P('t' + s, 'ishitoro', s * 9, 874.4, 0, 1.25); }
  const on = (k, m, u, z, rot = 0, s = 1, col = 0) => P(k, m, u, z, rot, s, Y, col);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) on(`y${i}${j}`, 'umiyuka', (i - 1) * SQUARE, LAND + (j + .5) * SQUARE); for (let j = 5; j < 7; j++) on('y1' + j, 'umiyuka', 0, LAND + (j + .5) * SQUARE);
  on('hai', 'haraiden', 0, LAND + 8.2); on('stage', 'takabutai', 0, NAGISA.stage);
  for (const [i, s] of [-1, 1].entries()) {
    for (let j = 0; j < LONG; j++) on(`g${s}${j}`, 'kaijo', s * (HALF + (j + .5) * BAY), SIDE); on('c' + s, 'kaijo_sumi', s * ARM, SIDE); for (let j = 0; j < BACK[i]; j++) on(`b${s}${j}`, 'kaijo', s * ARM, SIDE - (j + 1) * BAY, PI / 2);
    for (const z of [LAND + 16, LAND + 34.6]) on(`h${s}${z}`, 'hata', s * (HALF - .7), z, 0, .9, two(i ? 'deepred' : 'white', i ? 'white' : 'deepred')); on('to' + s, 'ishitoro', s * (BAY - .7), tip - 1.1, 0, .95); for (const z of [LAND + 22, LAND + 29]) on(`o${s}${z}`, 'ishitoro', s * (HALF - .9), z, 0, .9);
  }
  if (lv < 3) return;
  // a lantern for every story told, nine to a raft of them
  stream ||= course(DRIFT); const n = Math.min(LANTERNS.most, Math.ceil((st.gates || 0) / LANTERNS.each)); for (let i = 0; i < n; i++) { const d = 3 + (i >> 1) * (stream.L - 8) / (LANTERNS.most / 2 - 1), [x, z, u, v] = stream.on(d), near = Math.max(0, 1 - Math.abs(z - gate) / 14), wide = (i & 1 ? 1 : -1) * (near ? 1.5 + 3 * (1 - near) : 5 + 9 * h1(i, 51)); P('f' + i, 'umi_toro', x - X - v * wide, z + u * wide, h1(i, 52) * 6.28, near > .3 ? .5 : .92, 0, 0, 10 + h1(i, 53)); }
  for (const s of [-1, 1]) for (const z of [LAND + 13, LAND + 25]) on(`ak${s}${z}`, 'akari', s * (HALF - 1), z, PI / 2, .72);
}
