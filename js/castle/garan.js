// The temple of the great pagoda, in the fields west of the castle. The pagoda is raised higher twice, and the temple grows round it.
import { h1 } from './plan.js';
import { course } from './yashiro.js';
const PI = Math.PI, W = 88, D = 80;
/** its middle, and how far it reaches from wall to wall */
export const GARAN = { x: -436, z: -400, w: W, d: D };
export const inGaran = (x, z, m = 0) => Math.abs(x - GARAN.x) < W / 2 + m && Math.abs(z - GARAN.z) < D / 2 + m;
const WAY = [[-436, -357], [-434, -343], [-416, -327], [-394, -319], [-382, -300], [-378, -274], [-371, -254], [-340, -248]];
let way;
/** plan: the way to it is painted and walked from there, and the paddies keep off its ground */
export function garan(plan, st, tr, out, f) {
  const lv = st.daito || 0; if (!lv) return; const { x: X, z: Z } = GARAN, pal = plan.pal, two = (a, b) => pal[a] | pal[b] << 6, y0 = f(X, Z) - .05; way ||= course(WAY);
  const P = (k, m, u, v, rot = 0, s = 1, y, col = 0, seed = h1(u, v, 7)) => out.push({ k: 'gr' + k, m, x: X + u, z: Z + v, y: y ?? f(X + u, Z + v) - .05, rot, s, col, seed }), T = (k, u, v, s) => tr.push([k, X + u, f(X + u, Z + v) - .12, Z + v, h1(u, v) * 6.28, s, h1(v, u)]);
  plan.grounds.push({ x: X, z: Z, rot: 0, w: W, d: D }); plan.paths.push([Array.from({ length: Math.ceil(way.L / 2) + 1 }, (_, i) => way.on(way.L * i / Math.ceil(way.L / 2)).slice(0, 2)), 4.4], [[[X, Z + 43], [X, Z + 34], [X, Z + 26]], 7]);
  P('great', ['daito_3', 'daito_5', 'daito_7'][lv - 1], 0, 5, 0, 1, y0); P('hon', 'hondo', 0, -25.6, 0, [.8, 1, 1.12][lv - 1], y0);
  // the wall, and later a gallery with a gate of two storeys
  const e = W / 2 - 2.6, b = D / 2 - 2.6, m = lv > 2 ? 'kairo' : 'tsuiji', gate = lv > 2 ? 7.5 : 7, over = lv > 2 ? 1.36 : 0; P('gate', lv > 2 ? 'roumon' : 'sanmon', 0, b, 0, lv > 1 ? 1 : .86);
  const run = (k, p, q, at) => { const L = q - p, N = Math.ceil(L / 3.64 - .03), S = L / N; for (let i = 0; i < N; i++) { const [u, v, r] = at(p + S * (i + .5)); P(k + i, m, u, v, r, lv > 2 ? S / 3.64 : 1); } };
  run('wn', -e - over, e + over, t => [t, -b, 0]); run('ww', -b, b, t => [-e, t, PI / 2]); run('we', -b, b, t => [e, t, -PI / 2]); run('wa', -e - over, -gate, t => [t, b, PI]); run('wb', gate, e + over, t => [t, b, PI]);
  P('sho', 'shoro', 29, 17, 0, 1.1); P('kuri', 'kuri', -30, -20, PI / 2, lv > 1 ? 1 : .9); P('cz', 'chozuya', 13, 27, -PI / 2); P('jz', 'jizo', -13, 31, .2); for (let z = b - 6; z > 20; z -= 8) P('sd' + z, 'sando', 0, z); for (const s of [-1, 1]) for (const v of [30, 22]) P(`t${s}${v}`, 'ishitoro', s * 3.8, v, 0, 1.05);
  if (lv > 1) { P('bo', 'bochi', 33, -29, -PI / 2); P('bo2', 'bochi', 33, -21, -PI / 2); P('kyo', 'azumaya', -28, 20, .1, 1.1); for (const s of [-1, 1]) { for (const v of [-9, -14]) P(`u${s}${v}`, 'ishitoro', s * 8, v, 0, 1.1); P('ha' + s, 'hata', s * 6, b + 5, 0, 1, undefined, two('white', 'plum')); } }
  if (lv > 2) for (const s of [-1, 1]) { P('ak' + s, 'akari', s * 17.5, 22, s * -.4, .9); P('so' + s, 'hondo_b', s * 27, -4, s * -PI / 2, .66, y0); for (const v of [-6, 5, 16]) P(`w${s}${v}`, 'ishitoro', s * 15.6, v, 0, 1.15); }
  for (const [k, u, v, s] of [['matsu0', -34, 30, 1.1], ['matsu1', -22, 32, .95], ['sakura0', 20, 32, 1], ['sakura1', 35, 31, .95], ['sakura0', -36, 6, .95], ['momiji0', 36, 4, .95], ['momiji1', -20, -30, .9], ['matsu2', 20, -31, 1.05], ['keyaki0', 36, -9, .9], ['momiji0', -37, -32, .9], ['tsutsuji', -16, 26, 1], ['tsutsuji', 22, 25, 1.1], ['niwaki', -19, 13, 1], ['niwaki', 21, 10, .95]]) if (lv < 3 || Math.abs(u) > 34 || Math.abs(v) > 24) T(k, u, v, s);
  for (let i = 0; i < 15; i++) { const [x, z, u, v] = way.on(10 + i * (way.L - 22) / 14); for (const s of [-1, 1]) if (h1(i, s, 41) < .62) { const q = s * (4.6 + 1.4 * h1(i, s, 42)); T(i % 3 ? 'sakura' + (i & 1) : 'matsu' + i % 2, x - v * q - X, z + u * q - Z, .7 + .3 * h1(i, s, 43)); } }
}
