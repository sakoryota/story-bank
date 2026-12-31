/* The order of the triangles of a mesh, and how it is written down (pack.py; shape() in js/castle/models.js reads it). Nothing is lost: the same
   triangles with the same corners come back, only in an order that suits the graphics card and packs three times as small.

   A triangle mostly hangs on an edge of one drawn just before. It is told by that edge (0 newest to 14, plus 16 or 32 when the triangle starts on
   another corner; 15: on no such edge, and all three corners follow) and by its remaining corner: 0 a new one, 1 to 254 how many corners ago it was
   new, 255 farther back than that. Corners are numbered as they turn up, and a new one is written as the difference from where the triangle across
   the edge a-b leads one to expect it: a + b - d, d being the far corner of that triangle.

   A block: a byte per triangle | a byte per corner so told | the far ones, 3 bytes each | 20 bytes per vertex. Everything wider than a byte is laid
   out as all the low bytes, then all the high ones: x y z w of the position (16 bits), then of the normal (8), u v (16), layer colour shade flag (8). */
#include <stdlib.h>
#include <string.h>
#include <math.h>
#define SZ 32
typedef unsigned char byte;

/* ---- the order: corners used lately are worth most, and so are those with few triangles left (after T. Forsyth) */
static float worth(int pos, int left) { if (!left) return -1; float s = pos < 0 ? 0 : pos < 3 ? .75f : powf(1.f - (pos - 3) / (float)(SZ - 3), 1.5f); return s + 2.f / sqrtf((float)left); }
void order(int nt, const int *T, int nv, int *O) {
  int *st = calloc(nv + 1, 4), *ad = malloc(12 * (size_t)nt + 4), *left = calloc(nv + 1, 4), *fill = malloc(4 * (nv + 1)), cache[SZ + 3], nc = 0, best = -1, scan = 0; float *S = malloc(4 * (nv + 1)); char *done = calloc(nt + 1, 1);
  for (int i = 0; i < nt * 3; i++) left[T[i]]++; for (int i = 0; i < nv; i++) st[i + 1] = st[i] + left[i]; memcpy(fill, st, 4 * nv); for (int i = 0; i < nt * 3; i++) ad[fill[T[i]]++] = i / 3; for (int i = 0; i < nv; i++) S[i] = worth(-1, left[i]);
  for (int k = 0; k < nt; k++) {
    if (best < 0) { while (done[scan]) scan++; best = scan; } const int t = best, *q = T + t * 3; int nw[SZ + 6], n = 0; O[k] = t; done[t] = 1;
    for (int j = 0; j < 3; j++) { int v = q[j], twice = 0, *a = ad + st[v]; for (int i = 0; i < n; i++) twice |= nw[i] == v; if (!twice) nw[n++] = v; for (int i = 0; i < left[v]; i++) if (a[i] == t) { a[i] = a[left[v] - 1]; a[left[v] - 1] = t; break; } left[v]--; }
    for (int i = 0; i < nc; i++) if (cache[i] != q[0] && cache[i] != q[1] && cache[i] != q[2]) nw[n++] = cache[i];
    for (int i = 0; i < n; i++) S[nw[i]] = worth(i < SZ ? i : -1, left[nw[i]]); nc = n < SZ ? n : SZ; memcpy(cache, nw, 4 * nc); best = -1; float bs = -1;
    for (int i = 0; i < nc; i++) for (int v = cache[i], r = 0; r < left[v]; r++) { int u = ad[st[v] + r]; float s = S[T[u * 3]] + S[T[u * 3 + 1]] + S[T[u * 3 + 2]]; if (s > bs) { bs = s; best = u; } }
  }
  free(st); free(ad); free(left); free(fill); free(S); free(done);
}

/* ---- one vertex, against what the vertices a, b and d (or a alone, or none) lead one to expect. way +1 writes it, -1 reads it */
typedef struct { short *P; signed char *N; unsigned short *U; byte *M, *at; int nv; } Mesh;
static unsigned zig(int d) { return ((unsigned)d << 1) ^ (unsigned)(d >> 31); }
static int zag(unsigned z) { return (int)(z >> 1) ^ -(int)(z & 1); }
static int within(int x) { return x < -127 ? -127 : x > 127 ? 127 : x; }
static void vertex(Mesh *m, int i, int a, int b, int d, int way) {
  byte *o = m->at + i; const int n = m->nv;
  #define HOPE(X, k, w) (a < 0 ? 0 : b < 0 ? X[a * w + k] : X[a * w + k] + X[b * w + k] - X[d * w + k])
  #define WIDE(X, k, w, T) { int e = HOPE(X, k, w); if (way > 0) { unsigned z = zig((short)(X[i * w + k] - e)); o[0] = z; o[n] = z >> 8; } else X[i * w + k] = (T)(e + zag(o[0] | o[n] << 8)); o += 2 * n; }
  #define SLIM(X, k, T, e) { if (way > 0) o[0] = zig((signed char)(X[i * 4 + k] - (e))); else X[i * 4 + k] = (T)((e) + zag(o[0])); o += n; }
  for (int k = 0; k < 4; k++) WIDE(m->P, k, 4, short) for (int k = 0; k < 4; k++) { int e = within(HOPE(m->N, k, 4)); SLIM(m->N, k, signed char, e) } for (int k = 0; k < 2; k++) WIDE(m->U, k, 2, unsigned short)
  for (int k = 0; k < 4; k++) { int e = a < 0 ? 0 : b < 0 ? m->M[a * 4 + k] : k == 2 ? (m->M[a * 4 + k] + m->M[b * 4 + k]) >> 1 : m->M[b * 4 + k]; SLIM(m->M, k, byte, e) }
}
#define EDGE(a, b, d) do { int *e_ = E[ne++ & 15]; e_[0] = a; e_[1] = b; e_[2] = d; } while (0)

/* writes the mesh (its corners numbered as they turn up) to out; told and far receive how many corners were told, and how many of those lay far back. The length is what comes back */
int put(int nt, const int *T, int nv, short *P, signed char *N, unsigned short *U, byte *M, byte *out, int *told, int *far) {
  int E[16][3], ne = 0, next = 0, nV = 0, nX = 0, *R = malloc(12 * (size_t)nv + 4), *X = malloc(12 * (size_t)nt + 4); byte *V = out + nt;
  #define TELL(c, a, b, d) do { int c_ = (c), far_ = next - c_; if (!far_) { R[next * 3] = a; R[next * 3 + 1] = b; R[next++ * 3 + 2] = d; } if (far_ < 255) V[nV++] = far_; else { V[nV++] = 255; X[nX++] = far_; } } while (0)
  for (int t = 0; t < nt; t++) { const int *q = T + t * 3; int e = 15, r = 0; for (int k = 0; k < 15 && k < ne && e > 14; k++) for (int j = 0; j < 3; j++) { int *f = E[(ne - 1 - k) & 15]; if (f[0] == q[(j + 1) % 3] && f[1] == q[j]) { e = k; r = j; break; } }
    out[t] = e + 16 * r; if (e < 15) { int a = q[r], b = q[(r + 1) % 3], c = q[(r + 2) % 3], d = E[(ne - 1 - e) & 15][2]; TELL(c, a, b, d); EDGE(b, c, a); EDGE(c, a, b); } else { TELL(q[0], next - 1, -1, -1); TELL(q[1], q[0], -1, -1); TELL(q[2], q[1], -1, -1); EDGE(q[0], q[1], q[2]); EDGE(q[1], q[2], q[0]); EDGE(q[2], q[0], q[1]); } }
  byte *x = V + nV; for (int i = 0; i < nX; i++) { x[i] = X[i]; x[nX + i] = X[i] >> 8; x[2 * nX + i] = X[i] >> 16; } Mesh m = { P, N, U, M, x + 3 * nX, nv }; for (int i = 0; i < nv; i++) vertex(&m, i, R[i * 3], R[i * 3 + 1], R[i * 3 + 2], 1);
  free(R); free(X); *told = nV; *far = nX; return next == nv ? nt + nV + 3 * nX + 20 * nv : -1;
}
/* the way back */
void get(int nt, int *T, int nv, short *P, signed char *N, unsigned short *U, byte *M, byte *in, int told, int far) {
  int E[16][3], ne = 0, next = 0, a, b, c, d; byte *V = in + nt, *X = V + told; Mesh m = { P, N, U, M, X + 3 * far, nv };
  #define HEAR(c, a, b, d) do { int g_ = *V++; if (!g_) { vertex(&m, next, a, b, d, -1); c = next++; } else if (g_ < 255) c = next - g_; else { c = next - (X[0] | X[far] << 8 | X[2 * far] << 16); X++; } } while (0)
  for (int t = 0; t < nt; t++) { int e = in[t] & 15, r = in[t] >> 4, *q = T + t * 3; if (e < 15) { int *f = E[(ne - 1 - e) & 15]; a = f[1]; b = f[0]; d = f[2]; HEAR(c, a, b, d); q[r] = a; q[(r + 1) % 3] = b; q[(r + 2) % 3] = c; EDGE(b, c, a); EDGE(c, a, b); } else { HEAR(a, next - 1, -1, -1); HEAR(b, a, -1, -1); HEAR(c, b, -1, -1); q[0] = a; q[1] = b; q[2] = c; EDGE(a, b, c); EDGE(b, c, a); EDGE(c, a, b); } }
}
