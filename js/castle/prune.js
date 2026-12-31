// Trees and houses share small yards. Whatever the plan plants is held here against what stands round it: moved aside within its own yard, cut back, or left out, so that no branch comes through a wall or a roof and no two trees grow out of one root.
const LOW = { sugi: .10, matsu: .34, keyaki: .30, kashi: .26, sakura: .24, momiji: .24, take: .28, yanagi: .12, niwaki: .12, tsutsuji: 0 };   // where the crown begins, as a part of the height
const C = 16, key = (x, z) => Math.floor(x / C) * 4096 + Math.floor(z / C);

/** what stands about, as upright boxes: [x, z, half width, half depth, cos, sin, height of the eaves, kind]. kind 0: a house, 1: a wall, a gate post, a sign, 2: a path to be kept clear, such as the way in and out through a gate */
function boxes(items, M) {
  const grid = new Map(), file = B => { const r = Math.hypot(B[2], B[3]) + 9; for (let x = Math.floor((B[0] - r) / C); x <= Math.floor((B[0] + r) / C); x++) for (let z = Math.floor((B[1] - r) / C); z <= Math.floor((B[1] + r) / C); z++) { const k = x * 4096 + z; (grid.get(k) || grid.set(k, []).get(k)).push(B); } };
  for (const i of items) {
    const m = M[i.m]; if (!m || m.person) continue; const s = i.s || 1, top = m.max[1] * s, path = /^(sando|tobiishi)$/.test(i.m); if (top < 1.2 && !path) continue;
    const a = (m.max[0] - m.min[0]) / 2 * s, b = (m.max[2] - m.min[2]) / 2 * s, u = (m.max[0] + m.min[0]) / 2 * s, v = (m.max[2] + m.min[2]) / 2 * s, c = Math.cos(i.rot || 0), n = Math.sin(i.rot || 0), kind = path ? 2 : Math.min(a, b) < .8 ? 1 : 0;
    const B = [i.x + c * u + n * v, i.z - n * u + c * v, a, b, c, n, i.y + top * (kind || Math.min(a, b) < 2 ? 1 : .72), kind]; file(B); if (/^((muna|nagaya|san|korai|kido|yagura)mon|torii|yotsuashi|roumon)$/.test(i.m)) file([i.x, i.z, 1.2, 6.5, c, n, i.y, 2]);
  }
  return grid;
}
/** how far a tree of this kind and size, standing at x, z, y, still has to go to be clear of a box. Below nought it is clear */
function short(B, x, z, y, k, h, r) {
  const dx = x - B[0], dz = z - B[1], u = Math.abs(B[4] * dx - B[5] * dz) - B[2], v = Math.abs(B[5] * dx + B[4] * dz) - B[3], d = u > 0 || v > 0 ? Math.hypot(Math.max(u, 0), Math.max(v, 0)) : Math.max(u, v); if (B[7] === 2) return .8 - d;
  const low = y + LOW[k] * h, up = B[6] - low, mid = .45 * (1 - LOW[k]) * h; const reach = up <= 0 ? 0 : k === 'sugi' ? r : r * Math.sqrt(1 - (1 - Math.min(1, up / mid)) ** 2); return Math.max(.55, reach * (B[7] ? .5 : .86)) - d;
}
/** trees: [kind, x, y, z, turn, size, seed, left alone?]. size(kind) → { h, r } at size 1; yard(x, z) names the plot of land a point lies in; floor(x, z) gives its height */
export function prune(trees, items, M, size, yard, floor) {
  const grid = boxes(items, M), out = [], held = new Map(), crown = (name, s) => name === 'tsutsuji' ? 0 : size(name).r * s; const tally = { moved: 0, cut: 0, small: 0, gone: 0 };
  const plant = t => { out.push(t); const k = key(t[1], t[3]); (held.get(k) || held.set(k, []).get(k)).push([t[1], t[3], crown(t[0], t[5])]); };
  /** is there a place for one more crown here? k: how near two may stand, as a part of their two widths. A bush only has to keep off the trunk */
  const room = (name, x, z, s, k) => { const r = crown(name, s); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of held.get(key(x + i * C, z + j * C)) || []) if (Math.hypot(x - q[0], z - q[1]) < (r && q[2] ? k * (r + q[2]) : .9)) return false; return true; };
  for (const t of trees) if (t[7]) plant(t);
  for (const t of trees) {
    if (t[7]) continue; const near = grid.get(key(t[1], t[3])), home = yard(t[1], t[3]), thick = home === undefined ? .32 : .46, free = room(t[0], t[1], t[3], t[5], thick);
    if (!near && free) { plant(t); continue; } if (!free && home === undefined) { tally.gone++; continue; }
    const fit = (name, x, z, y, s, N) => { const k = name.replace(/\d$/, ''), q = size(name); let w = -9; for (const B of N) { const e = short(B, x, z, y, k, q.h * s, q.r * s); if (e > w) { w = e; if (w > .15) return false; } } return true; };
    if (free && fit(t[0], t[1], t[3], t[2], t[5], near)) { plant(t); continue; }
    const spots = [[t[1], t[3], t[2]]]; if (home !== undefined) for (const r of [1.3, 2.6, 4]) for (let a = 0; a < 10; a++) { const x = t[1] + r * Math.cos(a * .6283 + t[6] * 6), z = t[3] + r * Math.sin(a * .6283 + t[6] * 6); if (yard(x, z) === home) spots.push([x, z]); }
    let done = false; for (const [name, k] of [[t[0], 1], [t[0], .82], [t[0], .66], ['niwaki', 0], ['tsutsuji', 0]]) { const s = k ? t[5] * k : name === 'niwaki' ? .62 + .3 * t[6] : .8 + .3 * t[6]; if (k && k < 1 && s < .42) continue; for (const p of spots) { if (!room(name, p[0], p[1], s, thick) || !fit(name, p[0], p[1], p[2] ?? t[2], s, grid.get(key(p[0], p[1])) || [])) continue; plant([name, p[0], p[2] ?? floor(p[0], p[1]) - .1, p[1], t[4], s, t[6]]); done = true; tally[k === 1 ? 'moved' : k ? 'cut' : 'small']++; break; } if (done) break; }
    if (!done) tally.gone++;
  }
  prune.tally = tally; return out;
}
