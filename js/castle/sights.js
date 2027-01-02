// The sights of the town: where somebody is put down who asks for one of them by name, so that it stands before them in full.
import { clamp } from './engine.js';
import { fieldCell } from './ground.js';
const TAU = Math.PI * 2, DEG = 180 / Math.PI;
/** what each of these places is called after, as the models of it. A place that is not here is a view of its own, and its mark in WALKS is where one looks at it from */
export const SIGHTS = { shiro: /^tenshu/, dejima: /^taikobashi/, tera: /^pagoda/, sato: /^minka/, yashiro: /^(taisha|honden)/, daito: /^daito/ };
/** The thing of this kind that belongs to the place round x, z, or null while none stands there */
export function sight(w, re, x, z) { const M = w.L.man.models; let b = null, bd = 130; for (const i of w.town.items.values()) { if (i.g !== 1 || !re.test(i.m)) continue; const d = Math.hypot(i.x - x, i.z - z) - 2 * M[i.m].max[1] * (i.s || 1); if (d < bd) { bd = d; b = i; } } return b; }
/** What lies between an eye and this thing? Everything that is drawn counts: the ground, houses and walls, trunks and crowns. Gives (x, y, z, rest) => how much of it is seen from there, 0 to 1 */
export function outlook(w, it, far) {
  const M = w.L.man.models[it.m], s = it.s || 1, c = Math.cos(it.rot || 0), n = Math.sin(it.rot || 0), T = w.town.works, F = (w.scout), trees = [], hx = Math.max(M.max[0], -M.min[0]) * s, hz = Math.max(M.max[2], -M.min[2]) * s, H = M.max[1] * s;
  for (const S of Object.values(w.F.sets)) for (const q of S) { if (Math.abs(q.c.x - it.x) > far + 92 || Math.abs(q.c.z - it.z) > far + 92) continue; for (let i = 0, d = q.d; i < q.n; i++) if (d[i * 8 + 7] > .4) w.F.each(d, i * 8, (k, x, y, z, rot, g) => { if (Math.abs(x - it.x) < far && Math.abs(z - it.z) < far) { const m = w.F.V[k].m; trees.push([x, y, z, m.h * g, m.r * g, m.sp === 'take']); } }); }
  const at = (u, v, h) => [it.x + c * u + n * v, it.y + h, it.z - n * u + c * v], P = [at(0, 0, H * .92), at(0, 0, H * .62), at(hx * .6, 0, H * .55), at(-hx * .6, 0, H * .55), at(0, hz * .6, H * .5), at(0, -hz * .6, H * .5), at(hx * .5, hz * .5, H * .3), at(-hx * .5, hz * .5, H * .3)], inside = (x, z) => { const a = x - it.x, b = z - it.z; return Math.abs(c * a - n * b) < hx + .8 && Math.abs(n * a + c * b) < hz + .8; };
  const clear = (x, y, z, [X, Y, Z]) => {
    const dx = X - x, dy = Y - y, dz = Z - z, L = Math.hypot(dx, dz) || 1; for (const [a, b, e, h, r, all] of trees) { const t = ((a - x) * dx + (e - z) * dz) / (L * L); if (t < 0 || t > 1) continue; const d = Math.hypot(x + dx * t - a, z + dz * t - e), up = (y + dy * t - b) / h; if (up < 1 && up > 0 && d < (all || up > .3 ? r * .8 : .5)) return false; }
    for (let d = .6; d < L; d += .8) { const t = d / L, px = x + dx * t, py = y + dy * t, pz = z + dz * t; if (inside(px, pz)) return true; if (T.floor(px, pz) > py) return false; F.square(px, pz); if (F.solid(px, py, pz)) return false; } return true;
  };
  const flags = [...w.town.items.values()].filter(i => i.g === 1 && /^(hata|nobori_)/.test(i.m) && Math.hypot(i.x - it.x, i.z - it.z) < far);
  return { H, W: Math.max(hx, hz) * 2, /* how much stands close before this eye: posts, barrels and the long banners */ crowd: (x, y, z) => { const L = Math.hypot(it.x - x, it.z - z), u = (it.x - x) / L, v = (it.z - z) / L; let k = 0; for (const i of flags) { const a = (i.x - x) * u + (i.z - z) * v, b = Math.abs((i.x - x) * v - (i.z - z) * u); if (a > 0 && a < 13 && b < .9 + a * .34) k += .5; } for (const t of [-.24, -.12, 0, .12, .24]) for (let d = .6; d < 9; d += .25) { const px = x + (u - v * t) * d, pz = z + (v + u * t) * d; if (inside(px, pz)) break; F.square(px, pz); if (F.solid(px, y - .5, pz) || F.trees.some(q => Math.hypot(q[0] - px, q[1] - pz) < q[2])) { k += .25; break; } } return k; }, see: (x, y, z) => P.filter(p => clear(x, y, z, p)).length / P.length, open: (x, y, z, far) => { const L = Math.hypot(it.x - x, it.z - z), u = (it.x - x) / L, v = (it.z - z) / L; for (let d = .5; d < far; d += .5) { const px = x + u * d, pz = z + v * d; if (inside(px, pz)) return far; F.square(px, pz); if (F.solid(px, y, pz) || F.trees.some(t => Math.hypot(t[0] - px, t[1] - pz) < t[2] + .3)) return d; } return far; } };
}
/** is this out in somebody's field? 1 where it is tilled and no foot has trodden it bare; 0 on a road, a yard, open grass, or the ridge between two fields */
const afield = (w, x, z) => { const [edge, , X, Z] = fieldCell(x, z); return edge < 1.1 || w.G.bioAt(X, Z, 0) < .5 ? 0 : 1 - w.G.mark(x, z); };
/** Where to be put down to look at it, as [x, z, yaw, pitch]: near the mark, rather before its front than behind it, far enough away for the whole of it, on dry ground from which one can walk on, and with nothing in the way. Null when there is no such spot */
export function vantage(w, re, x0, z0) {
  const it = sight(w, re, x0, z0); if (!it) return null; const F = w.scout, T = w.town.works, M = w.L.man.models[it.m], k = it.s || 1, H = M.max[1] * k, W = Math.max(M.max[0] - M.min[0], M.max[2] - M.min[2]) * k, R = clamp(Math.max(H * 1.45, W * 1.05), 24, 92), O = outlook(w, it, R * 1.7 + 8), rot = it.rot || 0, all = [], from = []; F.big = false;
  for (const q of [.72, .86, 1, 1.18, 1.4, 1.65]) for (let j = 0; j < 36; j++) from.push([rot + j / 36 * TAU, q, 0]);
  // and from the roads that pass it: nobody comes to see a thing and finds himself up to the knees in somebody's rice
  for (const [P, b] of w.town.ways || []) for (let i = 1, last = -9, L = 0; i < P.length; i++) { const [u, v] = P[i - 1], ex = P[i][0] - u, ez = P[i][1] - v, l = Math.hypot(ex, ez); for (let d = 0; d < l; d += 2) { if (L + d - last < 5) continue; const x = u + ex * d / l - it.x, z = v + ez * d / l - it.z, q = Math.hypot(x, z) / R; if (q < .66 || q > 1.9 || b < 1.5) continue; last = L + d; from.push([Math.atan2(x, z), q, 1]); } L += l; }
  for (const [a, q, road] of from) {
    const x = it.x + Math.sin(a) * R * q, z = it.z + Math.cos(a) * R * q; F.square(x, z); const y = F.step(x, z, Math.max(T.floor(x, z), F.planks(x, z)), 1, 0); if (y === null || w.G.soaked(x, z) > 0) continue;
    const ex = x + Math.sin(a) * 3.4, ez = z + Math.cos(a) * 3.4, ey = y + 2.1; if (T.floor(ex, ez) > ey - .4) continue; F.square(ex, ez); if (F.solid(ex, ey, ez)) continue; const seen = O.see(ex, ey, ez); if (seen < .3) continue;
    all.push({ x, z, y, a, seen, k: seen * 4.5 + Math.cos(a - rot) * .7 - Math.abs(Math.log(q)) * 1.7 - Math.hypot(x - x0, z - z0) / 90 - (1 - O.open(x, y + 1.1, z, 7) / 7) * 1.6 - O.crowd(ex, ey, ez) * .8 - (road ? 0 : afield(w, x, z) * 2.6) });
  }
  all.sort((a, b) => b.k - a.k); for (const b of all.slice(0, 12)) { const s = F.spot(b.x, b.z, 2); if (!s || Math.hypot(s[0] - b.x, s[1] - b.z) > 1.7 || !F.leads(s[0], s[1], s[2], new Set())) continue; const d = Math.hypot(it.x - s[0], it.z - s[1]); return [s[0], s[1], Math.atan2(s[0] - it.x, s[1] - it.z) * DEG, clamp(Math.atan2(it.y + H - s[2] - 2.1, d + 3.4) * DEG - 21, -8, 9), b.seen]; } return null;
}
