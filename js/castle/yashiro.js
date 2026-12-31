// The shrine of the told stories: the road on from the north gate, a red gate over it for every practice, the stone steps up the hillside, and the halls on their terrace in the woods.
import { h1 } from './plan.js';
const PI = Math.PI, AX = -160;                                                  // the middle line of everything on the terrace
/** the terrace: how high it lies and the line of its wall, with the forecourt the steps come up to; where the steps begin and end */
export const YASHIRO = { x: AX, y: 26.2, poly: [[AX - 22, -957], [AX - 8, -957], [AX - 8, -944], [AX + 8, -944], [AX + 8, -957], [AX + 22, -957], [AX + 22, -1013], [AX - 22, -1013]], top: -944, foot: -918, wide: 10 };
/** how many gates stand one behind the other before the steps are reached. The rest go up beside them (js/17-castle-town.js, CASTLE_GATES) */
export const ROW = 224;
/** the middle of the approach, from the end of the north road to the first step */
const BENDS = [[25.6, -631.3], [24.4, -656], [14, -693], [-13, -732], [-50, -771], [-90, -812], [-125, -853], [-150, -889], [AX, YASHIRO.foot]], SIDE = 4.7, HEAD = 7, TAIL = 4;
/** a road through these points that bends without a corner. on(d): [x, z, the way it runs there] d metres along it */
export function course(P) {
  const n = P.length, at = (i, t) => { const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map(k => k < 0 ? P[0].map((v, o) => 2 * v - P[1][o]) : k < n ? P[k] : P[n - 1].map((v, o) => 2 * v - P[n - 2][o])); return [0, 1].map(o => .5 * (2 * b[o] + (c[o] - a[o]) * t + (2 * a[o] - 5 * b[o] + 4 * c[o] - d[o]) * t * t + (3 * b[o] - a[o] - 3 * c[o] + d[o]) * t * t * t)); };
  const fine = Array.from({ length: (n - 1) * 60 + 1 }, (_, k) => at(Math.min(n - 2, Math.floor(k / 60)), k === (n - 1) * 60 ? 1 : k % 60 / 60)), far = [0]; for (let i = 1; i < fine.length; i++) far.push(far[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  return { L: far.at(-1), on(d) { let i = 1; while (i < far.length - 1 && far[i] < d) i++; const t = (d - far[i - 1]) / (far[i] - far[i - 1]), [a, b] = [fine[i - 1], fine[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; } };
}
let laid;
/** line: the road, a point every two metres. gates: [x, z, turn] of every gate, first the row that starts by the town, then the one beside it */
export function approach() {
  if (laid) return laid; const { L, on } = course(BENDS);
  const row = side => Array.from({ length: ROW }, (_, i) => { const [x, z, u, v] = on(HEAD + (L - HEAD - TAIL) * i / (ROW - 1)); return [x - v * side, z + u * side, Math.atan2(-u, -v)]; }), way = side => Array.from({ length: Math.ceil(L / 2) + 1 }, (_, i) => { const [x, z, u, v] = on(L * i / Math.ceil(L / 2)); return [x - v * side, z + u * side]; });
  return laid = { L, on, line: way(0), beside: way(SIDE), gates: [...row(0), ...row(SIDE)] };
}
/** the gate somebody stands under, or the one a point lies on: its place, or -1. n: how many there are */
export function gateAt(x, z, n) { if (z > -628 || z < -924 || x > 40 || x < -176) return -1; const G = approach().gates; let b = -1, bd = 1; for (let i = 0; i < n; i++) { const [a, c, r] = G[i], dx = x - a, dz = z - c, s = Math.sin(r), k = Math.cos(r), d = Math.abs(s * dx + k * dz); if (d < bd && Math.abs(k * dx - s * dz) < 2.3) { bd = d; b = i; } } return b; }
/** which part of the holy ground a point lies on, or '' */
export const ground = (x, z) => z > -620 || z < -1014 ? '' : onTerrace(x, z) || z < YASHIRO.foot + 1 && z > YASHIRO.top - 2 && Math.abs(x - AX) < YASHIRO.wide / 2 + 1 ? 'yashiro' : approach().line.some(p => Math.hypot(p[0] - x, p[1] - z) < 7) ? 'sando' : '';
const inside = (P, x, z, m) => { let c = false, d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if (b > z !== f > z && x < (e - a) * (z - b) / (f - b) + a) c = !c; const t = Math.max(0, Math.min(1, ((x - a) * (e - a) + (z - b) * (f - b)) / ((e - a) ** 2 + (f - b) ** 2))); d = Math.min(d, Math.hypot(x - a - t * (e - a), z - b - t * (f - b))); } return c || d < m; };
export const onTerrace = (x, z, m = 0) => z < YASHIRO.top + m + 1 && z > -1014 - m && Math.abs(x - AX) < 23 + m && inside(YASHIRO.poly, x, z, m);
/** ground the woods had to give up. r: how far the tree reaches */
export function cleared(x, z, r) {
  if (z > -620 || z < -1032 || x > 48 || x < -200) return false; if (onTerrace(x, z, r)) return true; if (Math.abs(x - AX) < YASHIRO.wide / 2 + 1 + r && z < YASHIRO.foot + 6 && z > YASHIRO.top - 2) return true;
  return approach().line.some(p => Math.hypot(p[0] - x, p[1] - z) < 5.5 + r) || approach().beside.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.4 + r);
}
/** the wall of the terrace, its ground, and the steps. low: the lowest ground at the foot */
export function masonry(B, H) {
  const { poly, y, x, top, foot, wide } = YASHIRO; B.wall(poly, () => y, 13.4, { rows: 9, b: .22, c: .008, cap: 1.1 });
  const quad = (x0, x1, z0, z1, l) => B.quad([x0, y + .02, z1], [x1, y + .02, z1], [x1, y + .02, z0], [x0, y + .02, z0], [0, 1, 0], l, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]); quad(x - 22, x + 22, -1013, -957, 'jari'); quad(x - 8, x + 8, -957, -944, 'jari');
  B.flight(x, top, 'z', foot - top, wide, y, H(x, foot + 1) + .04, 13.4, [0, 0, 0]);
}
/** everything that stands along the approach and on the terrace. plan: the paths to paint and to walk go there */
export function shrine(plan, st, tr, out, f) {
  plan.gates = 0; const lv = st.yashiro || 0; if (!lv) return;
  const { x: X, foot, top } = YASHIRO, { L, on, line, beside, gates } = approach(), n = plan.gates = Math.min(gates.length, st.gates || 0), Y = YASHIRO.y, pal = plan.pal, two = (a, b) => pal[a] | pal[b] << 6, pray = q => (4.5 + Math.floor(q * 4)) / 8;
  const P = (k, m, x, z, rot = 0, s = 1, y, col = 0, seed = h1(x, z, 5)) => out.push({ k: 'ys' + k, m, x, z, y: y ?? f(x, z) - .05, rot, s, col, seed }), T = (k, x, z, s) => tr.push([k, x, f(x, z) - .12, z, h1(x, z) * 6.28, s, h1(z, x)]), by = (d, side) => { const [x, z, u, v] = on(d); return [x - v * side, z + u * side, Math.atan2(-u, -v)]; };
  plan.paths.push([line, 3.2]); if (n > ROW) plan.paths.push([beside.slice(0, Math.ceil(beside.length * (n - ROW) / ROW) + 3), 2.6]);
  plan.paths.push([[[X - 4.5, foot + 5.5], [X, foot + 5.6], [X + 4.5, foot + 5.5]], 11.5]);
  for (let i = 0; i < n; i++) { const [x, z, r] = gates[i], old = Math.floor((st.gates - 1 - i) / gates.length); P('g' + i + (old ? '_' + old : ''), 'torii_s', x, z, r + .03 * (h1(i, 7) - .5), .97 + .06 * h1(i, 3), undefined, 0, pray(h1(i, 4))); out.at(-1).gate = i; }
  // lanterns beside the way; from the second rank on twice as many. On the right they stand clear of the gates still to come
  const gap = lv > 1 ? 12 : 24; for (let d = 8, i = 0; d < L - 6; d += gap, i++) for (const s of lv > 1 || i % 2 ? [-3.3, 8.2] : [-3.3]) P(`l${Math.round(d)}${s < 0 ? 'a' : 'b'}`, 'ishitoro', ...by(d, s), .92 + .1 * h1(d, s));
  for (const s of [-1, 1]) for (const i of [0, 1, 2]) { const [x, z, r] = by(4.4 - i * 2.1, s * (3.3 + i * .5)); P(`n${s}${i}`, 'nobori_b', x, z, r + s * .2, 1, undefined, i & 1 ? two('white', 'deepred') : two('deepred', 'white'), pray(h1(s, i, 5))); }
  // the way comes out of the open fields under a few old pines and goes in among cedars
  for (let d = 26, i = 0; d < L - 30; d += 7 + 6 * h1(i, 21), i++) for (const s of [-1, 1]) { const q = h1(i, s, 22), deep = d / L; if (q > (deep > .66 ? .92 : deep > .5 ? .4 : .13)) continue; const [x, z] = by(d + 4 * h1(i, s, 23), s < 0 ? -8.2 - 3 * h1(i, 24) : 13 + 3 * h1(i, 25)); T(deep > .55 ? 'sugi' + i % 2 : q < .07 ? 'matsu' + i % 3 : 'tsutsuji', x, z, deep > .55 ? .78 + .4 * h1(i, s, 26) : .9); }
  // the foot of the steps
  for (const s of [-1, 1]) { P('fl' + s, 'ishitoro', X + s * 7, foot + 2.4, 0, 1.5); P('fn' + s, 'nobori_b', X + s * 8.8, foot + 4, 0, 1.1, undefined, two('white', 'deepred'), pray(h1(s, 3))); T('sugi' + (s > 0 ? 0 : 1), X + s * 15, foot - 6, 1.2); T(s > 0 ? 'momiji0' : 'sakura1', X + s * 14, foot + 7, .8); }
  if (lv > 1) { P('noh', 'nohbutai', X - 25, foot + 13, PI / 2 + .3); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) P(`sl${s}${i}`, 'ishitoro', X + s * 6.4, top + 3 + i * 6.4, 0, .95, undefined); }
  // the terrace. The first shrine is a small one behind a gate of wood; then a storied gate and a hall to pray in; in the end the great shrine with a gallery all round
  const up = (k, m, u, z, rot = 0, s = 1, col = 0, seed) => P(k, m, X + u, z, rot, s, Y - .02, col, seed); for (let z = lv > 1 ? -967 : -951; z > (lv > 2 ? -981 : lv > 1 ? -966 : -979); z -= 8) up('sd' + z, 'sando', 0, z);
  up('cz', 'chozuya', 12.6, -967, -PI / 2); up('em', 'ema', -12.4, -967.5, .5); up('em2', 'ema', -14.4, -971, 1.2);
  if (lv < 2) { up('gate', 'torii', 0, -950, 0, .86); up('hon', 'honden', 0, -988, 0, 1.12); for (const s of [-1, 1]) for (const z of [-956, -969]) up(`t${s}${z}`, 'ishitoro', s * 3.4, z); }
  else {
    up('gate', 'roumon', 0, -959.6); for (const s of [-1, 1]) { for (const z of lv > 2 ? [-968, -974] : [-968, -974, -983]) up(`t${s}${z}`, 'ishitoro', s * 3.6, z, 0, 1.12); up('kd' + s, 'komodaru', s * 9.6, -965.6, 0, 1, two('white', 'deepred')); up('ha' + s, 'hata', s * 6.6, -949, 0, 1, two('white', 'deepred')); }
    if (lv < 3) { up('hai', 'haiden', 0, -979.6, 0, 1.1); up('hon', 'honden', 0, -999, 0, 1.2); } else { up('hon', 'taisha', 0, -992.4); for (const s of [-1, 1]) up('ak' + s, 'akari', s * 13.6, -978.6, s * -.5, .9); }
  }
  const [a, b, c, e] = lv > 2 ? [-19.4, 19.4, -1010.4, -959.6] : [-21, 21, -1012, -958], m = lv > 2 ? 'kairo' : lv > 1 ? 'tsuiji' : 'takegaki', gate = lv > 1 ? 7.4 : 8.2, over = lv > 2 ? 1.36 : 0;
  const run = (k, p, q, at) => { const l = q - p, N = Math.ceil(l / 3.64 - .03), S = l / N; for (let i = 0; i < N; i++) { const [u, v, r] = at(p + S * (i + .5)); up(k + i, m, u, v, r, lv > 2 ? S / 3.64 : 1); } };
  run('kn', a - over, b + over, t => [t, c, 0]); run('kw', c, e, t => [a, t, PI / 2]); run('ke', c, e, t => [b, t, -PI / 2]); run('ks', a - over, -gate, t => [t, e, PI]); run('kt', gate, b + over, t => [t, e, PI]);
  for (const [k, u, z, s] of [['sugi1', -17, -1005, 1.1], ['sugi0', 16.4, -1005.4, 1.2], ['sugi0', -9, -1006.4, 1], ['sugi1', 8, -1006, 1.06], ['momiji0', 16.2, -985, .72], ['sakura0', -16.4, -984, .76], ['matsu1', 15.4, -974.6, .66], ['niwaki', -8.4, -966.4, .8], ['tsutsuji', 8.6, -970.4, 1], ['tsutsuji', -9.4, -976, 1.1]]) if (lv < 3 || Math.abs(u) > 12.4 || z > -978) tr.push([k, X + u, Y - .1, z, h1(u, z) * 6.28, s, h1(z, u)]);
}
