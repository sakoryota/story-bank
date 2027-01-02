// What goes on in the streets: who performs and where there is room for it, who stops to watch, what is on the boil at the stalls, and the dogs, cats and hens nobody planned for.
import { clamp, smooth, lerp } from './engine.js';
import { h1, place, OTE } from './plan.js';
import { NAGISA } from './nagisa.js';
import { wear } from './life.js';
import { FACE } from './folk.js';
const TAU = Math.PI * 2, near2 = (a, x, z, r) => Math.abs(a.x - x) < r && Math.abs(a.z - z) < r;

/** r: the ground a show needs for itself; ring: where people stand to watch; n: how many at most; kids: how many of them are children; late: it goes on after dark.
    cast: [model, angle from the front (radians), distance from the middle, turned (radians, 0 looks outward), trade] */
export const SHOWS = {
  shishi: { r: 2.7, ring: 3.5, n: 24, kids: .34, cast: [['p_shishi', 0, 0, 0], ['p_taiko', 2.86, 2.9, Math.PI, 'gei'], ['p_fue', -2.82, 2.9, Math.PI, 'gei']] },
  kasa: { r: 1.3, ring: 2.5, n: 17, kids: .3, late: true, cast: [['p_kasamawashi', 0, 0, 0, 'gei'], ['p_taiko', 2.7, 1.55, Math.PI - .3, 'gei']] },
  houka: { r: 1.2, ring: 2.4, n: 15, kids: .4, late: true, cast: [['p_houka', 0, 0, 0, 'gei'], ['p_fue', 2.6, 1.6, Math.PI - .4, 'gei']] },
  saru: { r: 1.3, ring: 2.3, n: 15, kids: .5, cast: [['p_saru', 0, .35, 0], ['p_taiko', Math.PI, 1.0, Math.PI, 'saru']] },
  ame: { r: 1.5, ring: 2.0, n: 9, kids: .86, arc: 1.15, cast: [['p_ameya', Math.PI, .55, Math.PI, 'ame']], prop: ['ameya', 0, 0] },
  yomi: { r: .8, ring: 1.7, n: 12, kids: .08, arc: 1.9, cast: [['p_yomiuri', 0, 0, 0, 'yomi']] },
  biwa: { r: 1.1, ring: 2.1, n: 8, kids: .15, arc: 1.6, cast: [['k_biwa', 0, 0, 0, 'biwa']], prop: ['mushiro', 0, 0] }
};
/** what each kind of place draws, and from which stage of building */
const WANT = { rakuichi: [['ame', 1], ['saru', 2], ['houka', 3]], jinja: [['shishi', 2], ['ame', 3]], tera: [['biwa', 2]], shibai: [['kasa', 1], ['ame', 2], ['houka', 3]], toba: [['houka', 2], ['kasa', 3]], shonin: [['yomi', 1], ['ame', 2], ['shishi', 3]], minato: [['saru', 2], ['yomi', 3]], niwa: [['ame', 2], ['biwa', 3]], chinatown: [['houka', 2], ['shishi', 3]], koreatown: [['kasa', 3]], nanban: [['houka', 3]], yado: [['yomi', 2], ['saru', 3]], sake: [['kasa', 3]] };
/** stalls: how many at each stage */
const STALLS = { rakuichi: [0, 1, 2], jinja: [1, 3, 4], tera: [0, 1, 2], shibai: [1, 3, 4], toba: [2, 4, 6], shonin: [0, 1, 2], minato: [1, 2, 3], niwa: [0, 1, 2], yado: [1, 2, 3], sake: [1, 1, 2], maki: [0, 1, 1] };
/** the great street: [how many people the town must have, what comes, where along it] */
const GREAT = [[420, 'ame', 604], [900, 'yomi', 468], [1500, 'kasa', 712], [2600, 'shishi', 556], [4000, 'saru', 424], [5500, 'houka', 656], [7500, 'ame', 372], [9000, 'shishi', 768]], WAYSIDE = [[700, 'yatai_b', 520, 1], [1300, 'yatai_a', 632, -1], [2200, 'yatai_c', 690, 1], [3200, 'yatai_a', 444, 1], [5000, 'yatai_b', 742, -1], [8000, 'yatai_c', 398, -1]];
/** who carries each street trade. Whoever of them works nearest the middle of the great street is the one everybody knows by name */
const LEAD = { gei: 'p_kasamawashi', saru: 'p_taiko', ame: 'p_ameya', yomi: 'p_yomiuri', biwa: 'k_biwa' };

/** everything solid round a place, to ask how much room there is */
class Room {
  constructor(items, trees, M, x, z, R) { this.b = []; this.t = trees.filter(t => Math.abs(t[1] - x) < R && Math.abs(t[3] - z) < R); for (const it of items) { const m = M[it.m]; if (!m || !near2(it, x, z, R + 9)) continue; this.put(it, m); } }
  put(it, m) { const s = it.s || 1; if (m.max[1] * s < .36) return; const x0 = m.min[0] * s, x1 = m.max[0] * s, z0 = m.min[2] * s, z1 = m.max[2] * s; this.b.push([it.x, it.z, Math.cos(it.rot || 0), Math.sin(it.rot || 0), x0, x1, z0, z1, Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1))]); }
  /** metres to the nearest thing. Asked for every spot a stall might stand on, so whatever is too far off to be the nearest is passed over by its reach alone, and once something is nearer than lo that is answer enough */
  clear(x, z, lo = -99) { let d = 9; for (const q0 of this.b) { const a = x - q0[0], b = z - q0[1], g = d + q0[8]; if (g <= 0 || a * a + b * b >= g * g) continue; const [, , c, n, x0, x1, z0, z1] = q0, u = c * a - n * b, v = n * a + c * b, p = Math.max(x0 - u, u - x1), q = Math.max(z0 - v, v - z1), e = p > 0 && q > 0 ? Math.hypot(p, q) : Math.max(p, q); if (e < d) { d = e; if (d < lo) return d; } } for (const t of this.t) { const a = t[1] - x, b = t[3] - z, r = 1.15 * t[5], g = d + r; if (g <= 0 || a * a + b * b >= g * g) continue; const e = Math.hypot(a, b) - r; if (e < d) { d = e; if (d < lo) return d; } } return d; }
}
/** finds a place for every show and stall in a composed town. The stalls and parasols go in among its items; the rest comes back as a list of shows {k, kind, x, z, y, yaw, seats, way} */
export function fairs(c, st, floor, M, pal) {
  const out = [], pop = c.pop * 1; let R; const taken = [], col = (a, b) => pal[a] | pal[b] << 6;
  const item = (k, m, x, z, rot, a, b, plot) => { const it = { k, m, x, z, y: floor(x, z) + (m === 'mushiro' ? .02 : -.03), rot, s: 1, col: col(a, b), seed: h1(x, z, 5), ...(plot ? { plot } : {}) }; c.items.push(it); R.put(it, M[m]); return it; };
  const free = (x, z, r, lo) => Math.min(R.clear(x, z, lo), ...taken.filter(t => near2(t, x, z, 14)).map(t => Math.hypot(t.x - x, t.z - z) - t.r - r - .4));
  const level = (x, z, r) => { const y = floor(x, z); return [[r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => Math.abs(floor(x + a, z + b) - y) < .16 * r + .06); };
  const show = (k, kind, x, z, yaw, plot) => {
    const S = SHOWS[kind], y = floor(x, z), seed = h1(x, z, 9), s = { k, kind, x, z, y, yaw, plot, seed, late: S.late || plot?.type === 'toba', seats: [], r: S.r }; if (S.prop) item(k + '|' + S.prop[0], S.prop[0], x, z, yaw, 'red', 'white', plot?.id); taken.push({ x, z, r: S.ring + .5 });
    const arc = S.arc || 2.35, N = Math.floor(2 * arc * S.ring / .66); for (let i = 0; i <= N; i++) { const q = h1(i, seed * 91, 2), child = h1(i, seed * 53, 4) < S.kids, a = yaw - arc + 2 * arc * i / N + (q - .5) * .10, d = S.ring + (child ? -.34 : .16 * q) + (i % 2 && !child ? .52 : 0), X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (R.clear(X, Z, .34) > .34) s.seats.push([X, Z, a + Math.PI + (h1(i, seed, 7) - .5) * .5, child, h1(i, seed * 17, 6)]); }
    s.way = Math.min(S.ring + .85, Math.max(S.ring - .2, R.clear(x, z) - .5)); out.push(s); return s;
  };
  const stall = (k, m, x, z, rot, plot) => { const it = item(k, m, x, z, rot, ['deepred', 'indigo', 'kuri', 'navy'][Math.floor(h1(x, z, 3) * 4)], 'white', plot?.id); taken.push({ x, z, r: 1.5 }); out.push({ k, kind: 'yatai', m, x, z, y: it.y, yaw: rot, plot, seed: it.seed, late: true, seats: [[-.52, 1.34, Math.PI], [.18, 1.40, Math.PI], [.80, 1.32, Math.PI]].map(([u, v, a], i) => [x + Math.cos(rot) * u + Math.sin(rot) * v, z - Math.sin(rot) * u + Math.cos(rot) * v, rot + a + (i - 1) * .16, false, h1(i, it.seed, 6)]) }); };
  for (const p of c.plots) {
    const cs = Math.cos(p.rot), sn = Math.sin(p.rot), X = (u, v) => [p.x + cs * u + sn * v, p.z - sn * u + cs * v]; R = new Room(c.items, c.trees, M, p.x, p.z, Math.hypot(p.w, p.d) / 2 + 6);
    (WANT[p.type] || []).forEach(([kind, lv], i) => { if (p.lv < lv) return; const need = SHOWS[kind].r + .5; let b = null; for (const [u0, u1, v0, v1] of p.f) for (let v = v0; v <= v1 + .01; v += Math.max((v1 - v0) / 4, .5)) for (let u = u0 + 2; u <= u1 - 2; u += 1.1) { const [x, z] = X(u, v), off = .010 * Math.abs(u - (i % 2 ? 1 : -1) * p.w * .16) + .004 * Math.abs(v - p.d * .2), lo = Math.max(need, b ? b.k + off : 0), most = SHOWS[kind].ring + 1; if (lo > most) continue; const e = Math.min(free(x, z, SHOWS[kind].ring, lo), most), k = e - off; if (e >= need && (!b || k > b.k) && level(x, z, need)) b = { x, z, k, v }; } if (b) show(`${p.id}|${kind}`, kind, b.x, b.z, p.rot, p); });
    const n = (STALLS[p.type] || [0, 0, 0])[p.lv - 1]; for (let j = 0; j < n; j++) { let b = null; for (const [u0, u1, v0, v1] of p.f) { const long = u1 - u0 > v1 - v0; for (const e of [-1, 1]) for (const o of [0, .8, 1.6, 2.4]) for (let t = (long ? u0 : v0) + 2; t <= (long ? u1 : v1) - 2; t += 1.3) { let cut = false; const [u, v] = long ? [t, e < 0 ? v0 - o : v1 + o] : [e < 0 ? u0 - o : u1 + o, t], rot = long ? (e < 0 ? 0 : Math.PI) : (e < 0 ? Math.PI / 2 : -Math.PI / 2), q = (a, b) => X(u + Math.cos(rot) * a + Math.sin(rot) * b, v - Math.sin(rot) * a + Math.cos(rot) * b), f = q(0, 1.9), k = Math.min(...[0, -.8, .8].map(a => { if (cut) return 0; const [x, z] = q(a, 0), d = free(x, z, .9, .82); cut = d < .82; return d; })), w = cut ? 0 : free(f[0], f[1], .1, .75); if (k < .82 || w < .75) continue; const s = Math.min(k, 1.5) + Math.min(w, 1.4) * .5 - .012 * Math.abs(t - ((h1(j, p.x, 8) - .5) * .8 * (long ? p.w : p.d))) + (o ? 0 : -.1); if (!b || s > b.s) { const [x, z] = q(0, 0); b = level(x, z, 1.2) ? { s, x, z, rot } : b; } } } if (b) stall(`${p.id}|yatai${j}`, ['yatai_a', 'yatai_b', 'yatai_c'][(j + Math.floor(h1(p.x, p.z) * 3)) % 3], b.x, b.z, b.rot + p.rot, p); }
  }
  R = new Room(c.items, c.trees, M, 20, 580, 290); R.b = R.b.filter(b => Math.abs(b[0] - 20) < 46); R.t = R.t.filter(t => Math.abs(t[1] - 20) < 40);
  GREAT.forEach(([n, kind, z0], i) => { if (pop < n) return; const need = SHOWS[kind].r + .5; let b = null; for (let dz = -14; dz <= 14; dz += 2) for (const dx of [0, -1, 1, -2, 2]) { const [x, z, rot] = place(OTE + dx, z0 + dz, 0), e = Math.min(free(x, z, SHOWS[kind].ring, need), SHOWS[kind].ring + 1.4), k = e - Math.abs(dz) * .02 - Math.abs(dx) * .08; if (e >= need && (!b || k > b.k)) b = { x, z, rot, k }; } if (b) show('ote|' + i, kind, b.x, b.z, b.rot + (i % 2 ? 0 : Math.PI)); });
  WAYSIDE.forEach(([n, m, z0, e], i) => { if (pop < n) return; let b = null; for (let dz = -16; dz <= 16; dz += 1.6) for (const o of [5.9, 5.3, 4.7]) { const [x, z, rot] = place(OTE + e * o, z0 + dz, -e * Math.PI / 2), g = [-.8, 0, .8].map(a => free(x + Math.cos(rot) * a, z - Math.sin(rot) * a, .9, .8)), k = Math.min(...g), s = Math.min(k, 1.2) + o * .12 - Math.abs(dz) * .02; if (k > .8 && (!b || s > b.s)) b = { x, z, rot, s }; } if (b) stall('ote|yatai' + i, m, b.x, b.z, b.rot); });
  for (const p of c.plots) for (const [u, v, r, n] of p.mari || []) { const x = p.x + Math.cos(p.rot) * u + Math.sin(p.rot) * v, z = p.z - Math.sin(p.rot) * u + Math.cos(p.rot) * v; out.push({ k: p.id + '|mari', kind: 'mari', x, z, y: floor(x, z), yaw: p.rot, plot: p, seed: h1(x, z, 9), seats: [], r, n, way: 0 }); }
  /* on the stage over the tide the lion dances by lantern light too */
  if (st.umi > 1) { R = new Room(c.items, c.trees, M, NAGISA.x, NAGISA.stage, 14); Object.assign(show('nagisa|shishi', 'shishi', NAGISA.x, NAGISA.stage, 0), { up: NAGISA.up, late: true }); }
  return out;
}

const FUR = { q_inu: [['susu', 'white'], ['susu', 'cream'], ['white', 'white'], ['hair', 'cream'], ['kuri', 'cream'], ['susu', 'white']], q_neko: [['white', 'susu'], ['hair', 'white'], ['susu', 'white'], ['ashi', 'white'], ['hair', 'hair'], ['tea', 'cream'], ['white', 'white'], ['susu', 'cream'], ['tea', 'white']], q_tori: [['white', 'white'], ['kuri', 'hair'], ['kage', 'hair'], ['cream', 'tsuki']] };
/** the pair of colours an animal wears, and its collar */
export function fur(m, seed, pal) { const L = FUR[m.replace(/_[sn]$/, '')] || (m.startsWith('q_tori') ? FUR.q_tori : m.startsWith('p_saru') ? [['tea', 'saru'], ['ashi', 'saru']] : null); if (!L) return 0; const [a, b] = L[Math.floor(seed * 991) % L.length]; return pal[['red', 'gold', 'indigo', 'plum'][Math.floor(seed * 3371) % 4]] | pal[a] << 12 | pal[b] << 18; }
/** drawn sizes: a dog that walks is made in a horse's measure, one that sits in metres */
const SIZE = { q_inu: .345, q_inu_s: .345, q_neko: .222, q_neko_s: .222, q_neko_n: .222, q_tori: .25 };

/** everybody a list of shows brings along, as people for the crowd. late: it is night, and only some go on */
export function troupe(shows, { late, pal, busy = 1 }) {
  const out = [], of = (L, q) => pal[L[Math.floor(q * L.length) % L.length]], best = {}, first = (s, t) => { const d = Math.hypot(s.x - 20, s.z - 600); if (!best[t] || d < best[t][0]) best[t] = [d, s]; };
  for (const s of shows) if (s.kind === 'yatai') first(s, s.m); else for (const c of SHOWS[s.kind]?.cast || []) if (LEAD[c[4]] === c[0]) first(s, c[4]);
  const add = (s, m, x, z, yaw, col, tag, o = {}) => { const seed = o.seed ?? h1(x, z, 31) * .999; out.push({ m, a: [x, o.y0 ?? s.y, z], b: [x + Math.sin(yaw), s.y, z + Math.cos(yaw)], sp: 0, ph: 0, lat: 0, s: o.s ?? 1.02 + .12 * h1(x, z, 32), col, seed, tag, keep: 0, show: s, ...o }); return out.at(-1); };
  for (const s of shows) {
    if (late && !s.late || s.kind === 'mari') continue; const S = SHOWS[s.kind]; s.cast = [];
    if (s.kind === 'yatai') { const x = s.x - Math.sin(s.yaw) * .36, z = s.z - Math.cos(s.yaw) * .36, q = s.seed, star = best[s.m][1] === s; s.cast.push(add(s, s.m === 'yatai_b' ? 'p_onna' : q < .5 ? 'p_shokunin' : 'p_chonin', x, z, s.yaw, of(['indigo', 'tea', 'navy', 'persim'], q * 7 % 1) | of(['white', 'red', 'black'], q * 13 % 1) << 6, 'yatai', { trade: s.m, role: 'host', star, hid: s.k, ...(star ? { seed: FACE[s.m] } : {}) })); }
    else for (const [m, a, d, t, trade] of S.cast) { const A = s.yaw + a, x = s.x + Math.sin(A) * d, z = s.z + Math.cos(A) * d, q = h1(s.seed, a, 5), beast = m === 'p_saru', star = LEAD[trade] === m && best[trade][1] === s; s.cast.push(add(s, m, x, z, A + t, m === 'p_shishi' ? pal.green | pal.navy << 6 : beast ? pal.red | pal.gold << 6 | pal.tea << 12 | pal.saru << 18 : m === 'p_kasamawashi' ? of(['persim', 'sky', 'plum'], q) | of(['deepred', 'indigo'], q * 5 % 1) << 6 : of(['indigo', 'persim', 'navy', 'deepred', 'green'], q) | of(['deepred', 'navy', 'plum'], q * 7 % 1) << 6, 'gei', { trade, role: trade ? 'host' : undefined, star, hid: s.k + ':' + m, mute: m === 'p_shishi' || beast, act: m === 'p_shishi' ? 'shishi' : beast ? 'saru' : undefined, seed: m === 'p_shishi' ? s.seed * .99 : star ? FACE[trade] : q * .99, y0: s.y + (s.up || (m === 'k_biwa' ? .04 : 0)) })); }
    const full = clamp((s.kind === 'yatai' ? .62 : .60) * busy * (late ? .72 : 1), 0, 1); let n = 0; for (const [x, z, yaw, child, q] of s.seats) { if (q > full || S && n >= S.n || late && child && busy <= 1 /* by then they are at home, but for a festival */) continue; n++; const v = h1(q, s.seed, 3), fem = !child && v < .46, m = child ? 'p_kodomo' : fem ? (v < .06 ? 'p_kasa' : 'p_onna') : v < .80 ? 'p_chonin' : v < .87 ? 'p_samurai' : v < .93 ? 'p_so' : v < .97 ? 'p_ninsoku' : 'p_botefuri'; add(s, m, x, z, yaw, of(wear(m)[0], v * 17 % 1) | of(wear(m)[1], v * 29 % 1) << 6, s.kind === 'yatai' ? 'machi' : 'mimono', { role: s.kind === 'yatai' ? 'kyaku' : 'mimono' }); }
  }
  return out;
}
/** dogs, cats and hens, by the liveliness of each block; tame ones may be petted */
export function strays(plan, now, floor, pal) {
  const out = [], W = plan.constructor.warp; let n = 0; const add = (m, ax, az, bx, bz, sp) => { n++; const seed = h1(ax, az, 41) * .999; out.push({ m, a: [ax, floor(ax, az), az], b: [bx, floor(bx, bz), bz], sp, ph: h1(n, 3, 42), lat: sp ? .4 + 1.6 * h1(n, 5, 43) : 0, s: SIZE[m] * (.92 + .16 * h1(n, 7, 44)), col: fur(m, seed, pal), seed, mute: true, pet: m.startsWith('q_inu') ? 'inu' : m.startsWith('q_neko') ? 'neko' : undefined, keep: h1(n, 9, 45) }); };
  const lamps = now.items.filter(i => i.m === 'akari'), sit = (m, x, z, a) => { if (lamps.some(l => Math.hypot(l.x - x, l.z - z) < .8)) { x += 1.1 * Math.cos(a); z -= 1.1 * Math.sin(a); } add(m, x, z, x + Math.sin(a), z + Math.cos(a), 0); };
  plan.cells.forEach((c, i) => { const k = now.count[i]; if (k < 3 || c.zone === 'buke' && k < 4) return; const [x0, x1, z0, z1] = c.r, N = Math.min(3, k * .055 + h1(i, 1, 46) * 1.1); for (let j = 0; j + .35 < N; j++) { const q = h1(i, j, 47), e = h1(i, j, 48) < .5 ? 1 : -1, t = .1 + .8 * h1(i, j, 49), zf = e > 0 ? z1 + 1.8 : z0 - 1.8, a = W(x0 + (x1 - x0) * t, zf), out_ = e > 0 ? 0 : Math.PI; if (q < .30) { const v = e > 0 ? z1 + 3.2 : z0 - 3.2, p = W(x0, v), r = W(x1, v); add('q_inu', p[0], p[1], r[0], r[1], 1.05); } else if (q < .46) sit('q_inu_s', a[0], a[1], out_ + (h1(i, j, 50) - .5) * 1.6); else if (q < .60) { const p = W(x0 + 2, zf + e * .5), r = W(x1 - 2, zf + e * .5); add('q_neko', p[0], p[1], r[0], r[1], .62); } else sit(q < .82 ? 'q_neko_s' : 'q_neko_n', a[0], a[1], out_ + (h1(i, j, 51) - .5) * 2.4); } });
  for (const p of now.plots) { const X = (u, v) => [p.x + Math.cos(p.rot) * u + Math.sin(p.rot) * v, p.z - Math.sin(p.rot) * u + Math.cos(p.rot) * v], L = { jinja: [['q_tori', 4], ['q_neko_s', 1]], tera: [['q_neko_n', 1], ['q_neko_s', 1], ['q_neko', 1]], maki: [['q_inu', 1]], minato: [['q_neko_s', 2], ['q_neko', 1]], toba: [['q_neko', 1], ['q_inu_s', 1]], niwa: [['q_neko_n', 1]], yado: [['q_inu_s', 1]] }[p.type] || []; let i = 0; for (const [m, k] of L) for (let e = 0; e < k; e++) { const j = i++; const [u0, u1, v0, v1] = p.f.length ? p.f[Math.floor(h1(j, p.x, 52) * p.f.length)] : [-6, 6, p.d / 2 - 5, p.d / 2 - 2], u = u0 + (u1 - u0) * (m === 'q_tori' ? .5 + .25 * (h1(j, p.z, 53) - .5) : h1(j, p.z, 53)), v = lerp(v0, v1, h1(j, p.x, 54)), a = X(u, v); if (SPEED[m]) { const b = X(clamp(u + 14 * (h1(j, p.x, 55) - .5), u0, u1), lerp(v0, v1, h1(j, p.z, 56))); add(m, a[0], a[1], b[0], b[1], SPEED[m]); } else sit(m, a[0], a[1], h1(j, p.x, 57) * TAU); } }
  const yards = [...now.on.keys()].filter(l => l.kind === 'mura' && h1(l.x, l.z, 58) < .5).map(l => [l.x, l.z, l.rot]).concat(now.items.filter(i => i.plot && i.m.startsWith('minka')).map(i => [i.x, i.z, i.rot]));
  for (const [X, Z, a] of yards) { const u = 5 * h1(X, 1, 59) - 2.5, v = 6.4 + 1.5 * h1(Z, 1, 60), x = X + Math.cos(a) * u + Math.sin(a) * v, z = Z - Math.sin(a) * u + Math.cos(a) * v, l = { x: X, z: Z }; if (plan.G.bioAt(x, z, 1) > .06 || plan.G.bioAt(x, z, 0) > .06) continue; for (let j = 0; j < 3; j++) sit('q_tori', x + 1.5 * h1(j, l.x, 61), z + 1.4 * h1(j, l.z, 62), h1(j, l.x + l.z, 63) * TAU); }
  return out;
}
const SPEED = { q_inu: .9, q_neko: .5 };

/** what a show does for whoever pays: who does it, how many seconds it takes, and what it tells the shader (folk.js, perform and lion) at each of them; land: when the drum should fall; far, mid: from how many metres, and at what height above the ground, it is best watched */
const hop = k => k > 0 && k < 1 ? 4 * k * (1 - k) : 0, inside = k => k > 0 && k < 1 ? k : 0;
const FEAT = {
  kasa: { m: 'p_kasamawashi', secs: 2.6, land: [.72, 2.22], far: 3.3, mid: 2.35, v: t => .62 * hop(t / .72) + 1.5 * hop((t - 1.1) / 1.12) },
  houka: { m: 'p_houka', secs: 3.4, land: [3.3], far: 3.5, mid: 2.12, v: t => 1.05 * Math.sin(Math.PI * clamp(t / 3.4, 0, 1)) ** 2 },
  saru: { m: 'p_saru', secs: 2.7, land: [1.04, 2.34], far: 2.6, mid: .62, v: t => inside((t - .3) / .74) + inside((t - 1.6) / .74) },
  shishi: { m: 'p_shishi', secs: 3, land: [.45], far: 3.3, mid: 1.4, v: t => .9 + 1.1 * smooth(0, .4, t) * (1 - smooth(2.5, 3, t)) }
};
/** how long the ball is in the air from one foot to the next */
export const KICK = 1.55;

/** the ones near enough to matter: they are given room in the street, a beat, and a ball to keep in the air */
export class Shows {
  constructor(w) { this.w = w; this.list = []; this.acts = []; this.near = []; this.at = 0; this.pals = []; this.kick = new Map(); this.bite = this.toss = null; this.fright = []; }
  /** after the town has been put down again */
  set(list) { this.list = list; this.kick.clear(); this.acts = []; this.near = []; this.at = 0; this.bite = this.toss = null; this.fright = []; }
  /** the crowd was made anew: whoever was led by hand is somebody else now */
  fresh() { this.kick.clear(); for (const d of this.pals) d.p = null; this.pals = this.pals.filter(d => d.follow); this.bite = this.toss = null; this.fright = []; this.at = 0; }
  look() {
    const w = this.w, s = w.walk, P = w.E.cam.position, x = s ? s.x : P.x, z = s ? s.z : P.z, up = s ? 0 : Math.max(0, P.y - w.G.h(P.x, P.z)), late = w.E.night > .6; const L = this.list.filter(q => near2(q, x, z, 130) && (!late || q.late || q.kind === 'mari')).map(q => [Math.hypot(q.x - x, q.z - z, up), q]).sort((a, b) => a[0] - b[0]); this.near = L.filter(q => q[0] < 130);
    const U = w.people.uShun.value, C = this.near.filter(q => q[1].way > 0 && q[1].cast?.length).slice(0, 4); for (let i = 0; i < 4; i++) { const q = C[i] && C[i][1]; U[i].set(q ? q.x : 0, q ? q.z : 0, q ? q.way : 0); } w.people.dirty = true;
  }
  tick(dt) {
    const w = this.w; if ((this.at -= dt) <= 0) { this.at = .5; this.look(); } this.acts = [];
    for (const [d, s] of this.near) if (s.kind === 'mari' && d < 110) this.mari(s, dt);
    for (const d of this.pals) this.heel(d, dt); this.pals = this.pals.filter(d => !d.gone); if (this.bite) this.gnaw(dt); if (this.toss) this.hand(dt); if (this.fright.length) this.wonder(dt);
    if (this.acts.length || this.had) { this.had = this.acts.length; w.cast(); }
  }
  /** four nobles and a ball that must not touch the ground. Speak to one of them, and the kick under way is the last until you have done */
  mari(s, dt) {
    const w = this.w, n = s.n; let K = this.kick.get(s.k); if (!K) { K = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + .4, x = s.x + Math.sin(a + s.yaw) * s.r, z = s.z + Math.cos(a + s.yaw) * s.r, y = w.town.works.floor(x, z); return { m: 'p_kuge', x, y, z, yaw: a + s.yaw + Math.PI, y0: a + s.yaw + Math.PI, st: -1.5708, go: 0, v: .4, s: 1.05 + .05 * h1(i, s.seed), col: w.L.pal[['plum', 'green', 'indigo', 'deepred'][i % 4]] | w.L.pal[['white', 'sky', 'cream', 'gold'][i % 4]] << 6, seed: h1(i, s.seed, 3) * .99, tag: 'kuge', trade: 'kuge', hid: s.k + ':' + i }; }); this.kick.set(s.k, K); }
    const stop = w.chat && !w.chat.out && K.includes(w.chat.q); s.u ??= s.seed * 10; s.u = stop ? Math.min(s.u + dt / KICK, Math.floor(s.u) + .9999) : s.u + dt / KICK; const i = Math.floor(s.u), k = s.u - i, rest = s.rest = clamp((s.rest || 0) + (stop && k > .99 ? dt : -dt) * 3, 0, 1);
    const who = j => { let a = 0; for (let q = j - 5; q <= j; q++) a = (a + 1 + Math.floor(h1(q, s.seed, 7) * (n - 1))) % n; return a; }, a = K[who(i)], b = K[who(i + 1)] === a ? K[(who(i + 1) + 1) % n] : K[who(i + 1)], foot = p => [p.x + Math.sin(p.yaw) * .52, p.y + .38, p.z + Math.cos(p.yaw) * .52], A = foot(a), B = foot(b), hop = 4 * 2.75 * k * (1 - k);
    for (const p of K) { const f = p === b ? smooth(.72, 1, k) : p === a ? 1 - smooth(0, .22, k) : 0; p.go = f * 1.25 * (1 - rest); const o = Math.atan2(lerp(A[0], B[0], k) - p.x, lerp(A[2], B[2], k) - p.z) - p.y0; p.yaw = p.y0 + clamp(o - TAU * Math.round(o / TAU), -.45, .45) * .8; }
    this.acts.push(...K, { m: 'sh_mari', x: lerp(A[0], B[0], k), y: lerp(lerp(A[1], B[1], k) + hop, b.y + .10, rest * rest), z: lerp(A[2], B[2], k), yaw: s.u * 4.6, st: 0, go: 0, v: .01, s: 1, col: 0, seed: .5, mute: true });
  }
  /** something loud at x, z: whoever is on foot within reach of it stops, turns round to it, and goes on after a moment. How many there are */
  startle(x, z, far = 40) {
    const P = this.w.people, M = this.w.L.man.models, L = []; for (const p of P.list) { if (p.held || p.pet || p.mute || p.act || !p.m.startsWith('p_') || M[p.m].horse || M[p.m].row === 3 || Math.abs((p.a[0] + p.b[0]) / 2 - x) > far + p.half || Math.abs((p.a[2] + p.b[2]) / 2 - z) > far + p.half) continue; const q = P.at(p), d = Math.hypot(q[0] - x, q[2] - z); if (d < far) L.push([d, p]); }
    for (const [d, p] of L.sort((a, b) => a[0] - b[0]).slice(0, 36)) if (!this.fright.some(f => f.p === p)) this.fright.push({ p, x, z, t: -.1 - d / 110 - .35 * p.seed, rest: 1.9 + 1.4 * (p.seed * 7.3 % 1) }); return L.length;
  }
  wonder(dt) {
    const w = this.w, P = w.people; w.poke(.3); for (const f of this.fright) {
      f.t += dt; if (f.t < 0) continue; if (!f.q) { if (f.p.held) { f.over = 1; continue; } f.q = P.hold(f.p); f.yaw = f.q.yaw; } const q = f.q; if (w.chat?.q === q || f.p.held !== q) { f.over = 1; continue; }   /* somebody has begun to talk to them */
      const back = f.t > f.rest, a = (back ? f.yaw : Math.atan2(f.x - q.x, f.z - q.z)) - q.yaw, o = a - TAU * Math.round(a / TAU); q.yaw += o * (1 - Math.exp(-dt * (back ? 5 : 8))); q.go *= Math.exp(-dt * 10); if (back && Math.abs(o) < .05) { f.over = 1; f.p.slow = f.p.sp > .01 ? 1 : 0; P.free(q); continue; } this.acts.push(q);
    }
    this.fright = this.fright.filter(f => !f.over);
  }
  /** an animal that has been made a fuss of. A dog spins round, sits, and then trots after us for a while; a cat stays for as long as it likes */
  fuss(p) {
    const w = this.w, s = w.walk; let d = this.pals.find(q => q.q === p || q.q === p.held); if (!d) { const q = w.people.hold(p); d = { p, q, kind: p.pet, walk: p.m.replace(/_[sn]$/, ''), size: p.s / SIZE[p.m], t: 0 }; q.pet = p.pet; q.hid = 'pet' + p.seed; this.pals.push(d); const L = this.pals.filter(e => e.follow && !e.own); if (L.length > 2) L[0].left = 0; }
    const q = d.q; q.go = 0; d.t = 0; d.v = 0; d.glad = 4.6; d.spin = d.kind === 'inu' ? .85 : 0; d.follow = d.kind === 'inu'; d.left = d.own ? Infinity : 100; d.since = s.since; s.goal = null; s.lean = 1.9; s.turnTo(q.x, q.z, s.back ? -17 : -Math.atan2(1.2, Math.max(.6, Math.hypot(q.x - s.x, q.z - s.z))) * 57.3 * .8); w.cast(); return d;
  }
  /** The white dog that was won over with a dumpling. It is there on every walk, and if it is left behind it comes running round the next corner */
  keep(on) {
    const d = this.pals.find(q => q.own); if (Boolean(d) === on) return; if (d) { this.pals.splice(this.pals.indexOf(d), 1); this.w.cast(); return; } const m = 'q_inu', seed = .4147;
    this.pals.push({ p: null, own: true, q: { m, x: 1e4, y: 0, z: 1e4, yaw: 0, st: 0, go: 0, v: .01, s: SIZE[m], col: fur(m, seed, this.w.L.pal), seed, mute: true, pet: 'inu', hid: 'pet:own' }, kind: 'inu', walk: m, size: 1, t: 0, glad: 0, spin: 0, follow: true, left: Infinity, since: null }); this.w.poke(1);
  }
  pose(d, m) { if (d.q.m === m) return; d.q.m = m; d.q.s = SIZE[m] * d.size; }
  heel(d, dt) {
    const w = this.w, q = d.q, s = w.walk; if (d.own && (!s || Math.hypot(s.x - q.x, s.z - q.z) > 55)) { d.since = null; if (!s || s.boat || w.room) return; } if (s && s.since !== d.since) d.glad = Math.min(d.glad, 0); d.t += dt; d.left -= dt; const go = d.glad > 0; d.glad -= dt; this.acts.push(q);
    if (go && s && d.spin > 0) { d.spin -= dt; this.pose(d, d.walk); q.yaw += TAU * dt / .85; q.go = .8; q.v = .9; q.st += dt * 1.9; return; }   // once round after its own tail
    q.go = go ? -clamp(d.glad, 0, 1) : 0; if (go && s) { const a = Math.atan2(s.x - q.x, s.z - q.z) - q.yaw, o = a - TAU * Math.round(a / TAU); q.yaw += o * (1 - Math.exp(-dt * 7)); if (Math.abs(o) < .5 || d.glad < 3.4) this.pose(d, d.walk + '_s'); return; }
    let far = s ? Math.hypot(s.x - q.x, s.z - q.z) : 99; if (s && !s.boat && !w.room && s.since !== d.since) { d.since = s.since; if (far > 12 && d.follow) { const a = s.yaw / 57.3 + (d.own ? Math.PI - .62 : .9), x = s.x + Math.sin(a) * 1.9, z = s.z + Math.cos(a) * 1.9, [h, shut] = s.feet.probe(x, z, s.y), ok = !shut && Math.abs(h - s.y) < .6; q.x = ok ? x : s.x; q.z = ok ? z : s.z; q.y = ok ? h : s.y; q.yaw = s.me.yaw; d.trail = []; d.v = 0; far = 1.9; } }   // put down somewhere else, we find it there with us
    if (!d.follow || !s || d.left < 0 || far > 60) { const seen = far < 34 && s; if (!d.follow || !seen) { d.gone = true; if (d.p) w.people.free(q); return; } }
    if (w.room) return; const T = d.trail ||= [], l = T.at(-1), M = s.waza, high = s.y - w.town.works.floor(s.x, s.z) > 1.2 && !M.swims || M.pull || M.hold;
    /* up a wall or over the roofs no dog comes along: it sits down and looks up, and when he is down again it runs to him, round the houses if it has to */ if (high) { d.up = true; T.length = 0; d.v = lerp(d.v || 0, 0, 1 - Math.exp(-dt * 7)); d.rest = (d.rest || 0) + dt; q.go = 0; const a = Math.atan2(s.x - q.x, s.z - q.z) - q.yaw, o = a - TAU * Math.round(a / TAU); if (q.m === d.walk && Math.abs(o) > .25) { q.yaw += clamp(o, -1, 1) * 3.2 * dt; q.st += dt * 1.6; q.go = .55; q.v = .8; } else if (d.rest > .9) this.pose(d, d.walk + '_s'); return; }
    if (d.up) { d.up = false; if (far > 2.5 && !(Math.abs(q.y - s.y) < 1.5 && s.feet.clear(q.x, q.z, s.x, s.z, s.y + .5))) { const a = s.yaw / 57.3; for (const r of [11, 9, 7]) { const x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r; s.feet.gather(x, z); const [h, shut] = s.feet.probe(x, z, s.y); s.feet.gather(s.x, s.z); if (!shut && Math.abs(h - s.y) < 1.5 && s.feet.clear(x, z, s.x, s.z, s.y + .5)) { q.x = x; q.z = z; q.y = h; far = r; break; } } } }
    if (!l || Math.hypot(l[0] - s.x, l[1] - s.z) > .5) T.push([s.x, s.z, s.y]); if (T.length > 90) T.shift(); const want = s.horse ? 3.4 : 1.9, V = Math.hypot(...s.v), most = Math.max(14, V * 1.2), side = this.beside(d, s, V, far), home = V < .6 && d.off && far < 9 ? [s.x + d.off[0], s.z + d.off[1]] : null, gap = home ? Math.hypot(home[0] - q.x, home[1] - q.z) : far - want; if (home) T.length = 0; if (side) { d.rest = 0; T.length = 0; this.pose(d, d.walk); d.v = lerp(d.v || 0, clamp(V + side[2] * 1.7, .3, most), 1 - Math.exp(-dt * 5)); } else if (V < .6 && gap < (home ? d.v > .15 ? .4 : .9 : .3) || d.left < 0) { d.v = lerp(d.v || 0, 0, 1 - Math.exp(-dt * 7)); if (d.v < .15) { d.rest = (d.rest || 0) + dt; const a = Math.atan2(s.x - q.x, s.z - q.z) - q.yaw, o = a - TAU * Math.round(a / TAU), up = q.m === d.walk; if (up && Math.abs(o) > .25) { q.yaw += clamp(o, -1, 1) * 3.2 * dt; q.st += dt * 1.6; q.go = .55; q.v = .8; } else { q.go = 0; if (d.rest > .9) this.pose(d, d.walk + '_s'); } } } /* it turns to us and sits down */ else { d.rest = 0; this.pose(d, d.walk); while (T.length > 1 && Math.hypot(T[0][0] - q.x, T[0][1] - q.z) < .7) T.shift(); d.v = lerp(d.v || 0, clamp(home ? gap * 2.4 : V + gap * 1.5 + 1, .8, most), 1 - Math.exp(-dt * 4)); }
    if (d.v > .1 && q.m === d.walk) { const p = side || home || T[0] || [s.x, s.z], a = Math.atan2(p[0] - q.x, p[1] - q.z) - q.yaw; q.yaw += (a - TAU * Math.round(a / TAU)) * (1 - Math.exp(-dt * 9)); const m = d.v * dt, g = smooth(4, 7, d.v / .587); q.x += Math.sin(q.yaw) * m; q.z += Math.cos(q.yaw) * m; q.st += m / (lerp(1.7, 4.3, g) * .34 * (1 + .55 * smooth(7, 11, d.v))); q.v = d.v; q.go = clamp(d.v / .7, 0, 1); }
    const g = w.town.works.floor(q.x, q.z), wet = s.feet.surf(q.x, q.z, g), y = wet - g > .42 ? wet - .30 : Math.max(g, T[0] && Math.abs(T[0][2] - q.y) < 2 && s.waza.deep < .2 ? T[0][2] : -99); q.y += (y - q.y) * (1 - Math.exp(-dt * 12));
  }
  /** where a dog runs that has caught up: at our side and a little ahead, where we see it, on the side it is on already unless a wall is there. [x and z to make for, metres it is behind], or null: then it comes the way we came */
  beside(d, s, V, far) {
    if (V < .6 || far > 5 || this.w.rooms.now) return null; const q = d.q, hx = s.v[0] / V, hz = s.v[1] / V, ex = q.x - s.x, ez = q.z - s.z, lat = ex * hz - ez * hx; if (Math.abs(lat) > .35) d.side = Math.sign(lat);
    for (const k of [d.side || 1, -(d.side || 1)]) { const o = k * (s.horse ? 2.4 : 1.3), x = s.x + hz * o + hx * 1.2, z = s.z - hx * o + hz * 1.2, [h, shut] = s.feet.probe(x, z, s.y); if (shut || Math.abs(h - s.y) > .5) continue; d.side = k; d.off = [hz * o + hx * .6, hz * .6 - hx * o]; const on = Math.max(1.3, V * .3); return [x + hx * on, z + hz * on, (x - q.x) * hx + (z - q.z) * hz]; } d.off = null; return null;
  }
  /** the lion comes over and closes its teeth on a head, three times, for luck. done() when it has let go */
  ask(p, done) { const w = this.w, s = w.walk; if (this.bite || !s) return; const q = w.people.hold(p); s.goal = null; s.lean = 3; s.turnTo(q.x, q.z, s.back ? -8 : 2); this.bite = { q, t: 0, hold: 0, n: 0, done }; w.cast(); w.poke(6); }
  gnaw(dt) {
    const w = this.w, b = this.bite, q = b.q, s = w.walk; b.t += dt; w.poke(.4); this.acts.push(q); if (b.over || !s) { b.back = (b.back || 0) + dt; if (this.rejoin(q, dt) || b.back > 14) { this.bite = null; w.people.free(q); w.cast(); } return; }
    const dx = s.x - q.x, dz = s.z - q.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) - q.yaw; q.yaw += (a - TAU * Math.round(a / TAU)) * (1 - Math.exp(-dt * 6)); q.y = w.town.works.floor(q.x, q.z);
    if (d > 1.18 && !b.hold) { const m = Math.min(d - 1.12, dt * 1.5); q.x += dx / d * m; q.z += dz / d * m; q.st += m * 4.7; q.go = lerp(q.go, 1, 1 - Math.exp(-dt * 8)); q.v = 1.2; if (b.t > 7) b.over = 1; return; }
    b.hold += dt; q.go = lerp(q.go, 0, 1 - Math.exp(-dt * 10)); if (Math.abs(q.go) < .02) q.go = 0; const c = Math.floor(w.E.time * 2 + .08); if (c !== b.beat) { b.beat = c; if (b.hold > .4 && b.n < 3) { w.emit('clack'); if (++b.n === 3) b.end = b.hold; } }   // the jaws meet a little before every half second (lion in folk.js)
    const e = b.end ?? 1e9; q.v = 1 + smooth(.05, .4, b.hold) * (1 - smooth(e, e + .5, b.hold)); if (b.hold > e + .4 && !b.said) { b.said = 1; b.done?.(); } if (b.hold > e + .7) b.over = 1;
  }
  /** the round has gone on without its lion: it makes for the place where it would be by now and takes up the dance there. True once it has */
  rejoin(q, dt) {
    const w = this.w, to = w.people.prowl(q.of), dx = to.x - q.x, dz = to.z - q.z, d = Math.hypot(dx, dz), m = Math.min(d, dt * 2.2), near = d < .25, a = (near ? to.yaw : Math.atan2(dx, dz)) - q.yaw, o = a - TAU * Math.round(a / TAU), e = 1 - Math.exp(-dt * 7);
    if (d > 1e-4) { q.x += dx / d * m; q.z += dz / d * m; } q.y += (q.of.a[1] - q.y) * e; q.yaw += o * e; q.st += m * 4.7; q.go += ((near ? to.go : 1) - q.go) * e; q.v += (to.v - q.v) * e; return near && d < .03 && Math.abs(o) < .05 && to.go < .02 && Math.abs(q.go - to.go) < .05;
  }
  /** a place to watch from: far metres from x, z, nobody and nothing on it or in the line of sight, as nearly as may be where one stands already, and rather toward the front (yaw) than the back. Null when one is well placed as it is */
  seat(x, z, yaw, far) {
    const w = this.w, s = w.walk, F = s.feet, d0 = Math.hypot(s.x - x, s.z - z), a0 = Math.atan2(s.x - x, s.z - z); if (d0 > far - .35) return null; F.gather(s.x, s.z); const L = w.people.list.filter(p => p.sp < .01 && near2({ x: p.a[0], z: p.a[2] }, x, z, far + 2)), hid = (X, Z) => { const u = x - X, v = z - Z, l = Math.hypot(u, v); return L.some(p => { const a = p.a[0] - X, b = p.a[2] - Z, k = (a * u + b * v) / l; return k > -.3 && k < l - .5 && Math.abs(a * v - b * u) / l < .52; }); }; let b = null;
    for (const t of [0, .25, -.25, .5, -.5, .8, -.8, 1.15, -1.15]) for (let d = far; d > d0 + .3; d -= .35) { const X = x + Math.sin(a0 + t) * d, Z = z + Math.cos(a0 + t) * d, k = (far - d) * .9 + Math.abs(t) * .35 + .5 * (1 - Math.cos(a0 + t - yaw)); if (b && k >= b.k) continue; const l = Math.hypot(X - s.x, Z - s.z) || 1; if (L.some(p => Math.hypot(p.a[0] - X, p.a[2] - Z) < .62) || hid(X, Z) || F.step(X, Z, s.y, (X - s.x) / l, (Z - s.z) / l) === null || !F.clear(s.x, s.z, X, Z, s.y + .6)) continue; b = { x: X, z: Z, k }; }
    return b;
  }
  /** Coins in a twist of paper, thrown to whoever works here. Then comes the best they have, and a bow. tell() hears of it: 'caught', 'feat' as the trick begins, 'done' as it ends */
  tip(p, tell) {
    const w = this.w, s = w.walk; if (this.toss || !s) return; const F = FEAT[p.show?.kind], star = F && p.show.cast.find(c => c.m === F.m), [x, y, z, ux = 0, uz = 0] = w.people.at(p), a = s.yaw * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), seat = p.m[0] === 'k', q = star ? w.people.at(star) : [x, y, z];
    const to = star && this.seat(q[0], q[2], Math.atan2(star.b[0] - star.a[0], star.b[2] - star.a[2]), F.far); s.go(to && { x: to.x, z: to.z, aback: true }); const X = s.x, Z = s.z; if (to) Object.assign(s, { x: to.x, z: to.z }); s.turnTo(q[0], q[2], star ? Math.atan2(F.mid - 1.5, Math.hypot(s.x - q[0], s.z - q[2]) + s.back * 1.2) * 57.3 - (s.back ? 3 : 0) : s.back ? -9 : -5); Object.assign(s, { x: X, z: Z }); this.toss = { p, F: star ? F : null, star, t: 0, u: 0, tell, from: [s.x + c * .22 - n * .3, s.h + 1.22, s.z - n * .22 - c * .3], to: [x + ux * .34, y + (seat ? .30 : .98), z + uz * .34] }; w.poke(6);
  }
  hand(dt) {
    const w = this.w, T = this.toss, fly = .8; T.t += dt; w.poke(.4); if (T.t < fly) { const k = T.t / fly, a = T.from, b = T.to; this.acts.push({ m: 'sh_mari', x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k) + 2.6 * k * (1 - k), z: lerp(a[2], b[2], k), yaw: T.t * 9, st: 0, go: 0, v: .01, s: .26, col: 0, seed: .5, mute: true }); return; }
    if (!T.got) { T.got = 1; T.tell('caught'); } if (w.chat) return; const F = T.F, end = F ? F.secs : 0, u = T.u += dt;   // the view may still be on its way back from their face
    if (F && !T.begun) { T.begun = 1; T.q = w.people.hold(T.star); T.tell('feat', F.land); } if (T.q) { this.acts.push(T.q); if (u < end) { T.q.v = F.v(u); T.q.go = 0; } else { T.q.v = F.m === 'p_shishi' ? T.q.v : 0; if (F.m !== 'p_shishi' || this.rejoin(T.q, dt) || u > end + 14) { w.people.free(T.q); T.q = null; } } }
    if (u < end) return; if (!T.done) { T.done = 1; T.tell('done'); } if (T.p !== T.star) { const k = (u - end) / 1.5; if (k < 1) { T.b ||= w.people.hold(T.p); T.b.go = -.8 * Math.sin(Math.PI * k); this.acts.push(T.b); } else if (T.b) { w.people.free(T.b); T.b = null; } }
    if (u > end + 1.6 && !T.q) { this.toss = null; w.cast(); }
  }
}
