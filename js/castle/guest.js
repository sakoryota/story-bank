// Where a visitor is met, and who has come along. The place is looked for in the town as it stands: dry, level ground for everybody's feet, nothing between them and the eye, and no roof that would lift the eye off their faces.
import { WALKS } from './main.js';
const RAD = Math.PI / 180, SHORE = new Set(['minato', 'umi', 'suigun', 'dejima']), OWN = new Set(['kawa', 'tera', 'sato']);
/** the eye stands this far from the one who speaks, this far to the side in degrees, and looks down by as much; UP: how high above their feet it looks */
const EYE = { dist: 2.75, side: 9, pitch: 2.6, up: 1.27, off: .20 };
/** where everybody of a party of n stands: [aside, behind], the one who speaks first */
export const ranks = n => Array.from({ length: n }, (_, i) => { const r = Math.floor((i - 1) / 2); return i ? [(i & 1 ? 1 : -1) * (1.15 + .5 * r), -1.1 - 1.2 * r] : [0, 0]; });
const at = (x, z, a, u, v) => [x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v];
/** a picture held upright has no room beside them for the words: there the eye stands further off and looks straight at them */
export const stand = w => { const k = Math.min(Math.max((1.15 - w.w / w.h) / .55, 0), 1); return { ...EYE, dist: EYE.dist * (1 + .36 * k), off: EYE.off * (1 - k) }; };
/** the camera's place for somebody at x, z: [x, z, how far above their feet] */
export function eye(E, x, z, yaw) { const a = yaw * RAD, b = (yaw + E.side) * RAD, c = Math.cos(E.pitch * RAD) * E.dist; return [x + Math.cos(a) * E.off + Math.sin(b) * c, z - Math.sin(a) * E.off + Math.cos(b) * c, E.up + Math.sin(E.pitch * RAD) * E.dist]; }
/** Can they be met here? Their heights when they can, or null. F: feet that know every wall, tree and plank; open: not under the boughs of a tree, which would hide their faces and keep the light from them */
function meets(w, F, x, z, yaw, n, open) {
  const T = w.town, a = yaw * RAD, low = T.st.harbor || z < 780 ? .9 : 1.25, ground = (X, Z) => { F.square(X, Z); const y = Math.max(T.works.floor(X, Z), F.planks(X, Z)); return y < low ? null : F.step(X, Z, y, 1, 0); }, Y = []; for (const [u, v] of ranks(n)) { const [X, Z] = at(x, z, a, u, v), y = ground(X, Z); if (y === null || Y.length && Math.abs(y - Y[0]) > .34) return null; Y.push(y); }
  const [ex, ez, up] = eye(stand(w), x, z, yaw), ey = Y[0] + up, base = Math.max(T.works.floor(ex, ez), 0); if (open && [[x, z], [ex, ez]].some(([X, Z]) => (F.square(X, Z), F.trees.some(t => Math.hypot(t[0] - X, t[1] - Z) < (t[3] || 0) * .8)))) return null; if (base > Y[0] + .35 || Math.max(...[[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].map(([p, q]) => T.roof(ex + p, ez + q))) + 2 > ey) return null;
  for (const s of T.now.fairs || []) if (Math.hypot(s.x - x, s.z - z) < (s.way || 0) + 7) return null;
  for (const [i, [u, v]] of ranks(n).entries()) { const [X, Z] = at(x, z, a, u, v), L = Math.hypot(X - ex, Z - ez); for (let d = 0; d < L - .3; d += .14) { const k = d / L, px = ex + (X - ex) * k, pz = ez + (Z - ez) * k; F.square(px, pz); for (const h of [.5, 1.1, 1.5]) if (F.solid(px, ey + (Y[i] + h - ey) * k, pz)) return null; if (F.trees.some(t => Math.hypot(t[0] - px, t[1] - pz) < t[2] + (d < 1 ? 1.4 : .5))) return null; } } return Y;
}
/** how far off the next thing stands, before them or behind their backs, up to nine metres: a face wants some air around it */
function air(w, x, z, yaw) { const a = yaw * RAD; let m = 9; for (const i of w.town.items.values()) { const dx = i.x - x, dz = i.z - z; if (Math.abs(dx) > 18 || Math.abs(dz) > 18) continue; const v = Math.sin(a) * dx + Math.cos(a) * dz, u = Math.cos(a) * dx - Math.sin(a) * dz; m = Math.min(m, Math.hypot(u, v > 0 ? v * .45 : v * .7)); } return m; }
/** the places that come into question, [x, z, yaw, how far from where one would like to be]. They look into the sun of the hour, so that it lies on their faces */
function* places(w, where) {
  const st = w.town.st, sun = w.hour < 12.5 ? 78 : 282;
  if (where === 'dejima' && st.harbor > 1) for (const d of [0, 1, -1, 2, -2, 3, -3]) for (const z of [930, 938, 946]) yield [45 + d * 14, z, 6, Math.abs(d) * 14 + z - 1730];
  if (SHORE.has(where)) { for (let d = 0; d < 172; d += 4) for (const s of d ? [1, -1] : [1]) for (const z of st.harbor ? [838, 832, 826] : [838, 834, 830, 826, 822]) yield [96 + d * s, z, sun, d + (838 - z) * 2]; }
  const [x, z, yaw] = where === 'shiro' ? st.ni ? [8, 100, 8] : [2, 88, 8] : OWN.has(where) ? WALKS[where] : [20, 356, 5]; for (const [X, Z] of where === 'machi' || !OWN.has(where) ? [[x, z]] : [[x, z], [20, 356]]) for (let r = 0; r < 44; r += 4) for (let k = 0, n = Math.max(1, r); k < n; k++) { const a = k / n * 6.2832; for (const t of [0, 22, -22, 48, -48]) yield [X + Math.cos(a) * r, Z + Math.sin(a) * r, (X === x ? yaw : 5) + t, 200 + r * 2 + Math.abs(t) * .1 + (X === x ? 0 : 200)]; }
}
/** the best of them: { x, z, yaw, Y: how high everybody stands } */
export function meeting(w, F, where, n) {
  const L = [...places(w, where)].map(p => [p, p[3] * .012 - (p[3] < 200 ? air(w, p[0], p[1], p[2]) : 0)]).sort((a, b) => a[1] - b[1]); for (const open of [true, false]) for (const [[x, z, yaw]] of L) { const Y = meets(w, F, x, z, yaw, n, open); if (Y) return { x, z, yaw, Y }; }
  return { x: 20, z: 356, yaw: 5, Y: Array(n).fill(w.town.works.floor(20, 356)) };
}
