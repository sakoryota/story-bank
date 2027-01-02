// The seven roads that lead out of the town, one to each of the yokai (js/40), and what stands along them. They are there for anybody to walk, at any hour; js/42 makes a journey of one of them.
// A road has a stone where it begins, places where something happens, a fire half way, and its end. Where they are is kept here and nowhere else.
import { dataTex, THREE, clamp } from './engine.js';
import { h1, spot } from './plan.js';
import { course } from './yashiro.js';
import { Mist, OKU } from './okumiya.js';
const PI = Math.PI, LIT = .37, OUT = 9, DEG = PI / 180;

/** P: the road as it was found over the saved land (no steeper than two in three anywhere, and inside the painted ground of ground.js). lead: how it is joined to the street it comes from. at: where its places are, as a part of its length. dark: how thick the mist lies on it by night */
const ROADS = {
  mikoshi: { P: [[-143.8, -866.8], [-158, -875], [-181, -884], [-212, -904], [-227, -926], [-228, -1024], [-221, -1111], [-220, -1272], [-228, -1384], [-228, -1448], [-232, -1480], [-247, -1505], [-322, -1574], [-343, -1598], [-351, -1625], [-349, -1700], [-350, -1786]], at: [.164, .31, .503, .607, .833], dark: .5 },
  nurikabe: { P: [[564, -484], [571, -560], [572, -700], [569, -900], [572, -1096], [602, -1342], [604, -1480]], at: [.165, .32, .48, .64, .79], dark: .3 },
  yamabiko: { P: [[-672, -232], [-714, -300], [-738, -372], [-766, -446], [-800, -505], [-842, -566], [-902, -610], [-956, -652], [-980, -712], [-974, -790], [-962, -862]], at: [.17, .34, .50, .66, .82], dark: .35 },
  kamaitachi: { lead: [[763, 322], [764, 200]], P: [[764, 200], [781, 150], [788, 100], [790, 40], [800, -30], [834, -110], [874, -200], [916, -408], [988, -600], [1006, -700], [1006, -774]], at: [.26, .40, .55, .69, .83], dark: .2 },
  tsuchigumo: { P: [[-420, -840], [-438, -900], [-439, -1027], [-448, -1058], [-467, -1092], [-486, -1111], [-520, -1130], [-640, -1163], [-712, -1184], [-745, -1182], [-775, -1186], [-802, -1200], [-815, -1222]], at: [.16, .31, .52, .64, .76], dark: .8 },
  nopperabo: { P: [[674, 330], [722, 420], [742, 560], [752, 680], [792, 764], [862, 792], [930, 788], [1000, 780]], at: [.17, .34, .52, .68, .83], dark: .4 },
  kokuryu: { P: [[-60, -960], [-59, -1021], [-34, -1121], [-36, -1149], [-46, -1177], [-83, -1235], [-129, -1321], [-152, -1384], [-181, -1394], [-200, -1416], [-206, -1449], [-216, -1475], [-240, -1500], [-280, -1528], [-312, -1570], [-343, -1598], [-351, -1625], [-349, -1700], [-350, -1786]], at: [.20, .305, .388, .62, .82], dark: .6 }
};
/** the places of a road in the order in which one comes to them */
export const PLACES = ['sign', 'mae', 'hito', 'yado', 'naka', 'saki', 'nushi'];
const ROOM = { sign: 7, mae: 9, hito: 7, yado: 13, naka: 9, saki: 9, nushi: 17 };
/** where a tea house can stand at each resting place (st.chaya, js/43): metres to the right of the road, and further on. It is the most level ground there is beside the fire */
const CHAYA = { mikoshi: [7.8, -15], nurikabe: [8.4, 0], yamabiko: [11, -9], kamaitachi: [-11.5, 3], tsuchigumo: [-7.8, 12], nopperabo: [10, 6], kokuryu: [-7.8, -15] };
/** What stands on one road and on no other: [the name of it, model, from which place, metres to the right, further on, turn, size, seed]. js/44 knows what is done with it */
const ONLY = {
  mikoshi: [112, 120, 128].flatMap((v, i) => [-3, 3].map((u, j) => ['koto' + (i * 2 + j), 'ishitoro', 'hito', u, v, 0, 1, OUT])),
  nurikabe: [['koto0', 'kakashi_f', 'hito', 5.3, 87, -28, 1.05]]
};
/** The last of a road goes up between five braziers, left and right of it in turn. Nobody lights them before one comes by with all five pieces. Two roads end on the same steps, and share them */
const HI = 5, hi = (R, i) => { const a = R.at.saki + 24, b = R.L - 30; return beside(R, a + (b - a) * i / (HI - 1), i & 1 ? 2.9 : -2.9, 0); };
const laid = {};
/** The road of one of the seven: { L, on(d), line: a point every 3 m, at: { place: metres from its beginning } }, or null */
export function road(k) {
  const R = ROADS[k]; if (!R) return null; if (laid[k]) return laid[k]; const C = course(R.P), n = Math.ceil(C.L / 3), at = Object.fromEntries(PLACES.map((p, i) => [p, i ? i > R.at.length ? C.L : C.L * R.at[i - 1] : 0]));
  return laid[k] = { k, L: C.L, on: C.on, line: Array.from({ length: n + 1 }, (_, i) => C.on(C.L * i / n).slice(0, 2)), at, dark: R.dark, lead: R.lead || null };
}
export const roads = () => Object.keys(ROADS).map(road);
/** a point u metres to the right of the road and v metres further on than d: [x, z, the way the road runs there] */
export function beside(R, d, u, v = 0) { const [x, z, a, b] = R.on(clamp(d + v, 0, R.L)), e = d + v - clamp(d + v, 0, R.L); return [x - b * u + a * e, z + a * u + b * e, a, b]; }
/** how far along a road the point nearest to x, z lies, and how far off the road x, z is: [d, off] */
export function along(R, x, z) { let b = 0, bd = 1e9; R.line.forEach(([a, c], i) => { const q = (a - x) ** 2 + (c - z) ** 2; if (q < bd) { bd = q; b = i; } }); const s = R.L / (R.line.length - 1); let d = b * s, off = Math.sqrt(bd); for (let e = -s; e <= s; e += s / 6) { const q = R.on(clamp(b * s + e, 0, R.L)), l = Math.hypot(q[0] - x, q[1] - z); if (l < off) { off = l; d = clamp(b * s + e, 0, R.L); } } return [d, off]; }

// ---------------------------------------------------------------- what makes room for it
const C = 24, LANE = 2.1; let near = null;
/** everything that has to stay open, in squares of 24 m: [x, z, radius] */
function open() {
  if (near) return near; near = new Map(); const put = (x, z, r) => { for (let i = Math.floor((x - r - 9) / C); i <= Math.floor((x + r + 9) / C); i++) for (let j = Math.floor((z - r - 9) / C); j <= Math.floor((z + r + 9) / C); j++) { const k = i * 4096 + j; (near.get(k) || near.set(k, []).get(k)).push([x, z, r]); } };
  for (const R of roads()) { for (let i = 0, n = 2 * (R.line.length - 1); i <= n; i++) put(...R.on(R.L * i / n).slice(0, 2), LANE); for (const p of PLACES) { const [x, z] = beside(R, R.at[p], 0, p === 'nushi' ? 8 : 0); put(x, z, ROOM[p]); } put(...beside(R, R.at.yado, ...CHAYA[R.k]).slice(0, 2), 6.4); if (R.k === 'nurikabe') for (const u of [-11, 0, 11]) put(...beside(R, R.L, u, 24).slice(0, 2), 8); /* before the old barrier and on both sides of its gate */ } return near;
}
/** ground the woods had to give up. r: how far the tree reaches */
export const onMichi = (x, z, r = 0) => (open().get(Math.floor(x / C) * 4096 + Math.floor(z / C)) || []).some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r);

/** Does a thing stand across a road, or so near that one could not get by? Measured with its own outline, and an arm's length round it */
const across = i => {
  const L = open().get(Math.floor(i.x / C) * 4096 + Math.floor(i.z / C)); if (!L) return false; const [x, z, a, b, r] = spot(i.m, i.x, i.z, i.rot || 0, i.s || 1, 1.3), c = Math.cos(r), n = Math.sin(r);
  return L.some(q => q[2] === LANE && Math.abs(c * (q[0] - x) - n * (q[1] - z)) < a && Math.abs(n * (q[0] - x) + c * (q[1] - z)) < b);
};

// ---------------------------------------------------------------- what stands there
/** the number of a lantern that burns, and of one that nobody has lit (okumiya.js) */
/** Things by the wayside: [model, metres to the right of the road, metres further on, the way it looks in degrees (0: at whoever comes, 90: to the right), size, its number]. side: on which side of the road the fire of the resting place is */
const DRESS = {
  mikoshi: { side: 1,
    sign: [['torii_s', 0, 9, 0, 1.25], ['ishitoro', -2.9, 11, 0, 1, LIT], ['ishitoro', 2.9, 11, 0, 1, LIT], ['jizo', -6.2, 1, 70, .8]], mae: [['ishitoro', -6.5, 5, 20, .95, OUT], ['jizo', 7.4, -2, -80, .8]], hito: [['takigi', 5.6, 3.5, -70, 1], ['takigi', 6.4, .2, -100, .9], ['makiwari', 4.3, -1.8, -60, 1]],
    yado: [['azumaya', 9.4, 1, -90, 1.05], ['takigi', 8.6, -6, -60, .9], ['ishitoro', -3.2, 8, 0, 1, LIT], ['jizo', -7.5, -1, 80, .85]], naka: [['ishitoro', 6.2, 4, -20, 1, OUT], ['ishitoro', -6.8, -3, 30, .9, OUT]], saki: [['torii_s', 0, 10.5, 0, 1.3], ['ishitoro', -2.9, 12, 0, 1, LIT], ['ishitoro', 2.9, 12, 0, 1, LIT]], nushi: [] },
  nurikabe: { side: -1,
    sign: [['ishitoro', -3.4, 4, 0, 1, LIT], ['jizo', 5.4, 2, -70, .8]], mae: [['hazakake', 7.6, 2, -80, 1], ['saku', -6.6, 4, 60, 1]], hito: [['fusebune', -6.8, 1, 75, .9], ['hoshikusa', 6.4, 3, -60, .9]],
    yado: [['minka_b', -15.5, 1, 90, .9], ['ido', -7.6, 8.4, 60, .95], ['tawarayama', -9.2, -5.6, 70, .8], ['ishitoro', 3.2, 7, 0, 1, LIT]], naka: [['saku', 6.4, 5, -40, 1], ['saku', 8.2, 2.1, -70, 1], ['kakashi', -6.6, 3, 30, 1]], saki: [['saku', -5.6, 6, 20, 1], ['saku', -9.1, 5, 12, 1], ['saku', 5.6, 6, -20, 1], ['nobori_a', 7.6, 4, -30, 1]], nushi: [['koraimon', 0, 24, 0, 1.15], ['saku', -7.6, 24.2, 0, 1.1], ['saku', -11.4, 24.2, 0, 1.1], ['saku', -15.2, 24.2, 0, 1.1], ['saku', 7.6, 24.2, 0, 1.1], ['saku', 11.4, 24.2, 0, 1.1], ['saku', 15.2, 24.2, 0, 1.1], ['bansho', -15.5, 9, 90, .8]] },
  yamabiko: { side: 1,
    sign: [['ishitoro', 3.3, 4, 0, 1, LIT], ['jizo', -5.6, 1, 70, .8]], mae: [['torii_s', -6.8, 3, 80, .8], ['ishitoro', -5.2, 5.6, 60, .8, OUT]], hito: [['hoshikusa', -6.8, 2, 60, 1], ['tsunagi', 6.9, 1, -90, .9]],
    yado: [['azumaya', 9.6, 2, -90, 1.05], ['nodate', -8.4, 0, 90, 1], ['ishitoro', -3.3, 7, 0, 1, LIT], ['takigi', 8.4, -5.4, -60, .9]], naka: [['jizo', -7, 2, 80, .9]], saki: [['torii_s', 0, 10, 0, 1.2], ['ishitoro', -3, 11.4, 0, .95, OUT], ['ishitoro', 3, 11.4, 0, .95, OUT]], nushi: [] },
  kamaitachi: { side: 1,
    sign: [['ishitoro', -3.3, 4, 0, 1, LIT], ['jizo', 5.8, 2, -70, .8]], mae: [['kakashi', -6.4, 4, 30, 1.05], ['hazakake', 7.6, 1, -80, 1]], hito: [['hoshikusa', 6.6, 3, -60, 1], ['hoshikusa', 8.6, .4, -30, .9], ['hazakake', -7.2, 2, 90, 1]],
    yado: [['minka_a', 18, 1, -90, .88], ['tawarayama', 9.4, 8, -60, .9], ['ido', 7.8, -7.4, -60, .95], ['ishitoro', -3.3, 7, 0, 1, LIT]], naka: [['kakashi', 6.8, 4, -25, 1.05], ['kakashi', -7.4, -1, 50, .95]], saki: [['nobori_a', -7.2, 4, 20, 1.05], ['nobori_a', 7.2, 5, -25, 1.05]], nushi: [['kakashi', -11, 8, 20, 1.1], ['hazakake', 12.6, 3, -70, 1]] },
  tsuchigumo: { side: -1,
    sign: [['ishitoro', 3.3, 4, 0, 1, LIT], ['jizo', -5.8, 2, 70, .85]], mae: [['ishitoro', -6, 4, 20, .95, OUT], ['ishitoro', 6.6, -1, -40, .9, OUT]], hito: [['takigi', -6.4, 2, 80, 1], ['takigi', -7.6, -1.6, 100, .95], ['tawarayama', -6.8, 5.8, 60, .8]],
    yado: [['naya', -12.4, 0, 90, 1.1], ['takigi', -8.4, 6.4, 60, 1], ['takigi', -10.4, -6, 100, .95], ['ishitoro', 3.3, 7, 0, 1, LIT]], naka: [['jizo', 6.8, 3, -60, .9], ['ishitoro', -6.4, 4, 30, .95, OUT]], saki: [['torii_s', 0, 10, 0, 1.2], ['ishitoro', -3, 11.2, 0, .9, OUT], ['ishitoro', 3, 11.2, 0, .9, OUT]], nushi: [['ishitoro', -10, 5, 30, 1, OUT], ['ishitoro', 10.5, 7, -30, 1, OUT]] },
  nopperabo: { side: 1,
    sign: [['ishitoro', -3.3, 4, 0, 1, LIT], ['jizo', 5.6, 2, -70, .8]], mae: [['fusebune', 7, 2, -60, .9], ['hoshikusa', -6.8, 3, 40, .9]], hito: [['fusebune', 6.8, 3, -70, .95], ['fusebune', 9.8, -1, -100, .9], ['tsunagi', -6.8, 2, 90, .9]],
    yado: [['yatai_a', 7.6, 2.4, -90, 1.05], ['mushiro', 4.6, 1, -90, 1], ['fusebune', -8.4, 3, 70, 1], ['ishitoro', -3.3, 8, 0, 1, LIT]], naka: [['fusebune', 7.2, 3, -50, .95]], saki: [['ishitoro', -6, 4, 20, .95, OUT], ['jizo', 7.2, 3, -60, .85]], nushi: [['ishitoro', -9, 7, 30, 1, OUT], ['torii_s', 0, 21, 0, 1.3]] },
  kokuryu: { side: -1,
    sign: [['torii_s', 0, 9, 0, 1.35], ['ishitoro', -3, 11, 0, 1, OUT], ['ishitoro', 3, 11, 0, 1, OUT], ['jizo', 5.8, 1, -70, .8]], mae: [['ishitoro', 6.2, 4, -20, 1, OUT]], hito: [['ema', 6.2, 2.6, -80, .8], ['ishitoro', -5.4, 3, 30, .95, OUT]],
    yado: [['azumaya', -9.4, 0, 90, 1.05], ['takigi', -8.4, 6, 60, .9], ['ishitoro', 3.2, 7, 0, 1, LIT]], naka: [['ishitoro', -6.2, 3, 30, 1, OUT], ['ishitoro', 6.4, 4, -30, 1, OUT]], saki: [], nushi: [] }
};
/** trees planted on purpose: [kind, to the right, further on, size], from a place, or every so many metres */
const GROVE = {
  mikoshi: { row: ['sugi0', 9, 5.4, 1.15, .02, .44] }, kokuryu: { row: ['sugi1', 9, 5.6, 1.1, .03, .40] }, tsuchigumo: { row: ['take', 4.6, 4.9, 1, .36, .96] }, nopperabo: { row: ['matsu1', 8.5, 6.4, .82, .60, .97], nushi: ['matsu0', 17] }, yamabiko: { row: ['momiji0', 17, 6.2, .9, .05, .46] }, nurikabe: { row: ['yanagi', 19, 6.4, .9, .04, .46] }, kamaitachi: {}
};
/** the fire of a resting place: [x, y, z] */
export function hearth(R, f) { const [x, z] = beside(R, R.at.yado, DRESS[R.k].side * 4.9, 0); return [x, f(x, z), z]; }
/** everything by the wayside, for one state of the town. Whatever else was going to stand on a road stands aside */
export function michi(plan, st, tr, out, f) {
  const off = (L, X, Z, r) => { for (let q = L.length - 1; q >= 0; q--) if (!L[q].plot && onMichi(X(L[q]), Z(L[q]), r)) L.splice(q, 1); }; off(tr, t => t[1], t => t[3], 1.2); for (let q = out.length - 1; q >= 0; q--) if (!out[q].plot && across(out[q])) out.splice(q, 1); plan.trails = []; plan.fires = [];
  for (const [ri, R] of roads().entries()) {
    const calm = ri < (st.oku || 0) /* its lanterns burn again, for good, once the one at its end is at peace */, D = DRESS[R.k], put = (n, m, x, z, rot, s, seed) => out.push({ k: `mi${R.k}${n}`, m, x, z, y: f(x, z) - .05, rot, s, col: 0, seed: seed ?? h1(x, z, 5) }); let n = 0; plan.trails.push(R);
    const lv = (st.chaya || {})[R.k] || 0, [hu, hv] = CHAYA[R.k], in_ = (p, u, v) => p === 'yado' && lv && Math.hypot(u - hu, v - hv) < 6.6;
    if (lv) { /* its floor is as high as the highest ground under it, and its stone foot hides the rest */ const [x, z, ux, uz] = beside(R, R.at.yado, hu, hv), e = -Math.sign(hu), rot = Math.atan2(-uz * e, ux * e); let top = -1e9; for (let a = -3.6; a <= 3.6; a += 1.2) for (let b = -3.6; b <= 3.6; b += 1.2) top = Math.max(top, f(x + a, z + b)); out.push({ k: `mi${R.k}chaya`, m: 'chashitsu', x, z, y: top, rot, s: 1, col: 0, seed: h1(x, z, 5) }); }
    if (lv > 1) { const e = Math.sign(hu), on = hv < 0 ? -1 : 1; for (const [m, u, v, a, s] of [['akari', 0, -11.5, 0, 1], ['akari', 0, 11.5, 0, 1], ['nobori_a', -e * 5.2, -7.5, 0, 1], ['nobori_a', -e * 5.2, 8.5, 0, 1], ['nodate', -e * 8.2, on * 5.5, e * 90, 1], ['nodate', e * 7.6, hv + on * 7.6, -e * 90, .95]]) { const [x, z, ux, uz] = beside(R, R.at.yado, u, v); put('yado' + (90 + n++), m, x, z, Math.atan2(-ux, -uz) + a * DEG, s); } }
    for (const p of PLACES) for (const [m, u, v, a, s, seed] of D[p]) { if (in_(p, u, v) || lv > 1 && p === 'yado' && /nodate|takigi|fusebune/.test(m)) continue; const [x, z, ux, uz] = beside(R, R.at[p], u, v); put(p + n++, m, x, z, Math.atan2(-ux, -uz) + a * DEG, s, calm && seed === OUT ? LIT : seed); }
    for (const [key, m, p, u, v, a, s, seed] of ONLY[R.k] || []) { const [x, z, ux, uz] = beside(R, R.at[p], u, v); put(key, m, x, z, Math.atan2(-ux, -uz) + a * DEG, s, calm && seed === OUT ? LIT : seed); } if (R.k !== 'kokuryu') for (let i = 0; i < HI; i++) { const [x, z] = hi(R, i); put('hi' + i, 'kagari', x, z, i * 1.3, 1, OUT); }
    { const [x, , z] = hearth(R, f); plan.fires.push([x, z, 1.5]); }
    const g = GROVE[R.k], T = (k, x, z, s) => { if (!onMichi(x, z, 1)) tr.push([k, x, f(x, z) - .2, z, h1(x, z) * 6.28, s, h1(z, x), true]); }; if (g.row) { const [k, each, side, s, a, b] = g.row; for (let d = R.L * a, i = 0; d < R.L * b; d += each, i++) for (const e of [-1, 1]) { const [x, z] = beside(R, d + each * .5 * h1(i, e, 2), e * (side + 1.4 * h1(i, e, 3))); T(k, x, z, s * (.84 + .36 * h1(i, e, 4))); } }
    if (R.k === 'nopperabo') { const [x, z] = beside(R, R.at.hito, 6.2, 83); T('yanagi', x, z, 1.05); }
    if (g.nushi) { const [k, r] = g.nushi, [x, z, ux, uz] = beside(R, R.L, 0, 4); for (let i = 0; i < 15; i++) { const a = -2.5 + 5 * i / 14, q = r * (1 + .25 * h1(i, 6)); T(k, x + (ux * Math.cos(a) - uz * Math.sin(a)) * q, z + (uz * Math.cos(a) + ux * Math.sin(a)) * q, .8 + .35 * h1(i, 7)); } }
  }
}
/** Feet have worn a road into the grass: deep in the middle, and less towards its edges, which are never quite where one expects them; and round each place, where one stands about. g: the painted ground (ground.js), to which this is added */
export function tread(g, R) {
  const P = R.line, way = (w, col, sway, n) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach(([x, z], i) => { const e = sway * (h1(i >> 1, n) - .5), [, , a, b] = R.on(R.L * i / (P.length - 1)); g[i ? 'lineTo' : 'moveTo'](x - b * e + 1024, z + a * e + 1000); }); g.stroke(); }; way(5.4, 'rgb(34,0,120)', 1.3, 41); way(3.3, 'rgb(80,0,135)', .9, 42); way(1.9, 'rgb(84,0,0)', .5, 43);
  if (R.lead) for (const [w, c] of [[5, 'rgb(60,0,150)'], [2.8, 'rgb(120,0,105)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); R.lead.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](x + 1024, z + 1000)); g.stroke(); }
  for (const p of PLACES) { const [x, z] = beside(R, R.at[p], 0, p === 'nushi' ? 8 : 0), r = ROOM[p] * .95, v = g.createRadialGradient(x + 1024, z + 1000, r * .2, x + 1024, z + 1000, r); v.addColorStop(0, 'rgb(96,0,255)'); v.addColorStop(.55, 'rgb(46,0,255)'); v.addColorStop(.86, 'rgb(0,0,255)'); v.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = v; g.fillRect(x + 1024 - r, z + 1000 - r, 2 * r, 2 * r); }
}
/** the stone at the beginning of each road, and the flat ones round each fire */
export function masonryMichi(B, H) {
  for (const R of roads()) {
    { const [x, z] = beside(R, 0, 2.9, 1.5), y = H(x, z), r = .17, t = y + 1.55; B.box(x - .34, y - .5, z - .34, x + .34, y + .14, z + .34, 'kiriishi', .8); B.box(x - r, y, z - r, x + r, t, z + r, 'kiriishi'); const P = [[x - r, t, z + r], [x + r, t, z + r], [x + r, t, z - r], [x - r, t, z - r]], top = [x, t + .15, z]; P.forEach((p, i) => { const q = P[(i + 1) % 4]; B.quad(p, q, top, top, [(p[0] + q[0]) / 2 - x, .2, (p[2] + q[2]) / 2 - z], 'kiriishi', [[0, 0], [.3, 0], [.15, .2], [.15, .2]]); }); }
    const [cx, , cz] = hearth(R, H); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + .2 * h1(i, 1), x = cx + Math.cos(a) * .68, z = cz + Math.sin(a) * .68, y = H(x, z), s = .13 + .06 * h1(i, 2); B.box(x - s, y - .2, z - s * .8, x + s, y + .12 + .09 * h1(i, 3), z + s * .8, 'kiriishi', .7); }
  }
}

// ---------------------------------------------------------------- what is only worked while somebody is there
/** The lamps of the town are on a map of their own that ends with the town (Town.lights). Out here a small one goes along with the eye; and over the darker roads lies mist */
export class Michi {
  constructor(town) { this.town = town; this.E = town.E; this.tex = null; this.r = null; this.on = false; this.mist = new Mist(town.E, 60); this.E.hooks.push({ update: () => this.look() }); }
  /** the roads and what one can ask about them, for the page (js/43) */
  road(k) { return road(k); } along(R, x, z) { return along(R, x, z); } beside(R, d, u, v) { return beside(R, d, u, v); } hearth(R) { return hearth(R, (x, z) => this.town.works.floor(x, z)); } chaya(R) { return beside(R, R.at.yado, ...CHAYA[R.k]); } get places() { return PLACES; }
  /** something has been built: the lamps are looked at again */
  light() { this.r = null; }
  /** what stands along this road under a name of its own: 'koto', or 'hi' for the five braziers at its end, in the order in which one comes to them */
  named(R, what) { const k = 'mi' + (what === 'hi' && R.k === 'kokuryu' ? 'mikoshi' : R.k) + what, L = []; for (let i = 0, it; it = this.town.items.get(k + i); i++) L.push(it); return L; }
  /** lamps are lit, or go out, while somebody looks at them. fire: one that burns in the open, and how brightly. Whatever is put together anew (Town.apply) has forgotten it */
  kindle(L, on = true, fire = 0) { const T = this.town, P = T.plan; T.handled = true; for (const it of L) { it.seed = on ? LIT : OUT; P.fires = (P.fires || []).filter(q => q[3] !== it.k); if (on && fire) P.fires.push([it.x, it.z, fire, it.k]); } T.inst.dirty = true; this.light(); const q = OKU.rect; if (T.oku && L.some(it => it.x > q.x && it.x < q.x + q.s && it.z > q.z && it.z < q.z + q.s)) T.oku.light(); }
  look() {
    this.mist.k.value = .22 + .78 * this.E.night; const p = this.E.cam.position, g = this.town.gr, out = p.x < g.x + 30 || p.z < g.z + 30 || p.x > g.x + g.s - 30 || p.z > g.z + g.s - 30, high = p.y - this.town.works.floor(p.x, p.z) > 60, O = this.town.oku, q = OKU.rect, in_ = O?.near && p.x > q.x + 12 && p.x < q.x + q.s - 12 && p.z > q.z + 12 && p.z < q.z + q.s - 12 /* the great shrine has a map of its own, and it ends a few steps before the first arch */, on = out && !high && !in_ && Math.abs(p.x) < 1500 && Math.abs(p.z) < 2100; if (!on) { if (this.on) { this.on = false; this.r = null; this.mist.set([]); if (O?.near) O.swap(); else this.swap(this.town.glowTex, g); } return; }
    if (this.r && Math.hypot(this.r.x + this.r.s / 2 - p.x, this.r.z + this.r.s / 2 - p.z) < 30) return; this.on = true; const S = 256, s = 208, r = this.r = { x: Math.round(p.x - s / 2), z: Math.round(p.z - s / 2), s }, px = this.town.glow(r, S, this.town.heights(r, S, 4), 2); if (!this.tex) this.tex = dataTex(px, S, S, { mips: false, wrap: THREE.ClampToEdgeWrapping }); else { this.tex.image.data.set(px); this.tex.needsUpdate = true; } this.swap(this.tex, r); if (O?.near) this.mist.set([]); else this.veil(p);
  }
  swap(t, r) { const U = this.E.U; U.uGlow.value = t; U.uGlowRect.value.set(r.x, r.z, 1 / r.s, 1 / r.s); }
  /** banks of mist on both sides of the road, thicker the further one has come */
  veil(p) {
    let R = null, d = 0, o = 90; for (const q of roads()) { const [a, b] = along(q, p.x, p.z); if (b < o) { o = b; d = a; R = q; } } if (!R) { this.mist.set([]); return; } const H = (x, z) => this.town.works.floor(x, z), L = []; for (let i = 0; i < 46; i++) { const k = Math.floor((d - 90) / 4) + i, at = k * 4; if (at < 0 || at > R.L + 40) continue; const e = h1(k, 2) < .5 ? -1 : 1, [x, z] = beside(R, at, e * (3 + 20 * h1(k, 3)), 0); L.push([x, H(x, z), z, 4.5 + 4 * h1(k, 4), 1.5 + 1.6 * h1(k, 5), R.dark * (.35 + .65 * at / R.L) * (.45 + .5 * h1(k, 6))]); } this.mist.set(L);
  }
}
