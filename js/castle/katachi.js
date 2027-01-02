// The shapes of the town as tools/castle/mesh.c packs them, and how they are read again.
// This module asks for no other one, so that a worker can run it as well (read in models.js). What comes while somebody is already walking is unpacked beside the picture and not between one picture and the next.

/** the corners and triangles of one shape, l its row in the table, which begins at `from` in the pack buf: places, normals, where on the surface, which surface, and the triangles. mesh.c tells how they are written: a triangle hangs on an edge of one just before it, and a new corner is told by how far it is from where that edge leads one to expect it */
export function unpack(from, l, buf) {
  const n = l.v, nt = l.i / 3, [told, far] = l.c, B = new Uint8Array(buf, from), at = nt + told + 3 * far, P = new Int16Array(n * 4), N = new Int8Array(n * 4), U = new Uint16Array(n * 2), M = new Uint8Array(n * 4), I = l.w ? new Uint32Array(l.i) : new Uint16Array(l.i), E = new Int32Array(48); let v = nt, x = nt + told, ne = 0, next = 0;
  const edge = (a, b, d) => { const k = (ne++ & 15) * 3; E[k] = a; E[k + 1] = b; E[k + 2] = d; };
  const corner = (a, b, d) => {
    const s = B[v++]; if (s) return next - (s < 255 ? s : B[x] | B[x + far] << 8 | B[x++ + 2 * far] << 16); const i = next++, q = i * 4; let o = at + i, z, e; a *= 4; b *= 4; d *= 4;
    for (let k = 0; k < 4; k++, o += 2 * n) { z = B[o] | B[o + n] << 8; P[q + k] = P[a + k] + P[b + k] - P[d + k] + (z >> 1 ^ -(z & 1)); }
    for (let k = 0; k < 4; k++, o += n) { z = B[o]; e = N[a + k] + N[b + k] - N[d + k]; N[q + k] = (e < -127 ? -127 : e > 127 ? 127 : e) + (z >> 1 ^ -(z & 1)); }
    for (let k = 0; k < 2; k++, o += 2 * n) { z = B[o] | B[o + n] << 8; U[i * 2 + k] = U[a / 2 + k] + U[b / 2 + k] - U[d / 2 + k] + (z >> 1 ^ -(z & 1)); }
    for (let k = 0; k < 4; k++, o += n) { z = B[o]; M[q + k] = (k === 2 ? M[a + 2] + M[b + 2] >> 1 : M[b + k]) + (z >> 1 ^ -(z & 1)); } return i;
  };
  for (let t = 0, q = 0; t < nt; t++, q += 3) {
    const e = B[t] & 15, r = B[t] >> 4; let a, b, c;
    if (e < 15) { const f = (ne - 1 - e & 15) * 3; a = E[f + 1]; b = E[f]; c = corner(a, b, E[f + 2]); I[q + r] = a; I[q + (r + 1) % 3] = b; I[q + (r + 2) % 3] = c; }
    else { const s = Math.max(next - 1, 0); I[q] = a = corner(s, s, s); I[q + 1] = b = corner(a, a, a); I[q + 2] = c = corner(b, b, b); edge(a, b, c); } edge(b, c, a); edge(c, a, b);
  }
  return [P, N, U, M, I];
}
/** the shapes of the pack at url, each told as soon as it is there: tell(which of L, unpack of it). L: [where it begins, where it ends, its row in the table], in the order in which they lie there. size: of the whole pack; 0 when the table does not say, and then it is read to its end first */
export async function pour(url, L, size, tell) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); const all = r.body.pipeThrough(new DecompressionStream('gzip')); let n = 0, i = 0;
  const upto = buf => { for (; i < L.length && L[i][1] <= n; i++) tell(i, unpack(L[i][0], L[i][2], buf)); };
  if (!size) { const buf = await new Response(all).arrayBuffer(); n = Infinity; upto(buf); return; }
  const d = new Uint8Array(size), R = all.getReader(); for (;;) { const { done, value } = await R.read(); if (done) break; d.set(value, n); n += value.length; upto(d.buffer); } if (i < L.length) throw new Error(url + ' ends too soon');
}
if (typeof WorkerGlobalScope === 'function' && self instanceof WorkerGlobalScope) self.onmessage = ({ data: [url, L, size] }) => pour(url, L, size, (i, a) => self.postMessage([i, a], a.map(x => x.buffer))).then(() => self.postMessage([-1]), e => self.postMessage([-2, String(e)]));
