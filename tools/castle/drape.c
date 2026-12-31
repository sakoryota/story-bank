/* Cloth hung on a body and left to settle: position based dynamics, many small steps with one pass each. Called by robe.py.
   Threads keep their length, resist shear a little and bending less; the cloth slides over a torso given as a stack of rounded ellipses and over limbs given as cones with round ends. */
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef float f; typedef struct { f x, y, z; } v3;
static inline v3 V(f x, f y, f z) { v3 r = { x, y, z }; return r; }
static inline v3 add(v3 a, v3 b) { return V(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline v3 sub(v3 a, v3 b) { return V(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline v3 mul(v3 a, f k) { return V(a.x * k, a.y * k, a.z * k); }
static inline f dot(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline v3 cross(v3 a, v3 b) { return V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline f clampf(f x, f a, f b) { return x < a ? a : x > b ? b : x; }
/* T: cx, cz, rx, rz, squareness every centimetre from y0 up. Gives the distance to the skin (to first order) and the way out */
static f torso(const f *T, int nt, f y0, v3 q, v3 *g) {
  f k = clampf((q.y - y0) * 100.f, 0.f, nt - 1.001f); int i = (int)k; f u = k - i, a[5]; const f *A = T + i * 5, *B = A + 5; for (int j = 0; j < 5; j++) a[j] = A[j] * (1 - u) + B[j] * u;
  f x = q.x - a[0], z = q.z - a[1], ax = fabsf(x) / a[2] + 1e-5f, az = fabsf(z) / a[3] + 1e-5f, p = a[4], s = powf(powf(ax, p) + powf(az, p), 1.f / p), ex = powf(ax / s, p - 1), ez = powf(az / s, p - 1);
  v3 G = V(ex / a[2] * (x < 0 ? -1 : 1), -(ex * ax * (B[2] - A[2]) / a[2] + ez * az * (B[3] - A[3]) / a[3]) * 100.f, ez / a[3] * (z < 0 ? -1 : 1)); f l = sqrtf(dot(G, G)) + 1e-9f; *g = mul(G, 1 / l); return (s - 1) / l; }
typedef struct { int steps, fine, pinned, lower, nt, nk, ncap, nleg, nout, nin, npr; f mu, grip, y0, gap, belt[4], wind[4], tilt; } Job;   /* mu, grip: how much of a slide the body and the arms hold back; belt: lo, hi, from step, to step; wind: a push on the sleeves as they come down, and the step it dies at; tilt: how much lower a sash sits in front */
/* x: n points; w: 0 pinned, else free. P: where pinned points go, reached at step `pinned`. c: nc threads (i, j), L their lengths, k how firmly (negative: only against being squeezed; above 1: only against being stretched, by k - 1)
   caps: nk key frames of ncap cones (ax ay az ra bx by bz rb), played over the first `lower` steps; the first nleg of them are the legs, the rest the arms
   ot, ol, oa: how far each point keeps from the trunk, the legs and the arms; hi: how far from the trunk it may stray once the sash is tied (hs & 1: only within the height of the sash; hs & 2: a sleeve)
   out, in: points of an upper layer, and of the layer it lies on with their four neighbours (j, a1, a2, b1, b2); pr: fixed pairs (i, j, a1, a2, b1, b2): i keeps to the side of j that (a2 - a1) x (b2 - b1) points to */
void drape(const Job *J, int n, f *X, const f *w, const f *P, int nc, const int *c, const f *L, const f *k, const f *T, const f *caps, const f *ot, const f *ol, const f *oa, const f *hi, const unsigned char *hs, const int *out, const int *in, const int *pr) {
  v3 *x = (v3 *)X, *v = calloc(n, sizeof(v3)), *o = malloc(n * sizeof(v3)), *x0 = malloc(n * sizeof(v3)); const v3 *tp = (const v3 *)P; memcpy(x0, x, n * sizeof(v3)); f dt = 1.f / 60 / J->fine, *C = malloc((J->ncap * 8 + 8) * sizeof(f)), *B0 = malloc((J->ncap * 8 + 8) * sizeof(f)); memcpy(C, caps, J->ncap * 8 * sizeof(f)); int np = J->npr + J->nout, *Q = malloc((np * 6 + 6) * sizeof(int)); memcpy(Q, pr, J->npr * 6 * sizeof(int));
  for (int st = 0; st < J->steps; st++) {
    np = J->npr; for (int a = 0; a < J->nout; a++) { v3 p = x[out[a]]; f bd = .0036f; int bj = -1; for (int b = 0; b < J->nin; b++) { v3 d = sub(x[in[b * 5]], p); f l = dot(d, d); if (l < bd) { bd = l; bj = b; } } if (bj >= 0) { Q[np * 6] = out[a]; memcpy(Q + np * 6 + 1, in + bj * 5, 5 * sizeof(int)); np++; } }
    for (int ss = 0; ss < J->fine; ss++) {
    f t = st + (f)ss / J->fine, a = clampf(t / J->lower, 0, 1); a = a * a * (3 - 2 * a); f kf = a * (J->nk - 1.001f); int ki = (int)kf; f ku = kf - ki; memcpy(B0, C, J->ncap * 8 * sizeof(f)); for (int j = 0; j < J->ncap * 8; j++) C[j] = caps[ki * J->ncap * 8 + j] * (1 - ku) + caps[(ki + 1) * J->ncap * 8 + j] * ku;
    f pa = clampf(t / J->pinned, 0, 1); pa = pa * pa * (3 - 2 * pa); f b = clampf((t - J->belt[2]) / (J->belt[3] - J->belt[2]), 0, 1), loose = .20f * (1 - b), calm = t > J->steps * .8f ? .97f : .996f;
    for (int i = 0; i < n; i++) { o[i] = x[i]; if (w[i] == 0) { x[i] = add(mul(x0[i], 1 - pa), mul(tp[i], pa)); continue; } v[i].y -= 9.8f * dt; if (hs[i] & 2 && t < J->wind[3]) v[i] = add(v[i], V(J->wind[0] * dt, J->wind[1] * dt, J->wind[2] * dt)); f l = sqrtf(dot(v[i], v[i])), m = 2.2f; if (l > m) v[i] = mul(v[i], m / l); x[i] = add(x[i], mul(v[i], dt)); }
    for (int q = 0; q < nc; q++) { int e = (ss & 1) ? nc - 1 - q : q, i = c[e * 2], j = c[e * 2 + 1]; f W = w[i] + w[j]; if (W == 0) continue; v3 d = sub(x[j], x[i]); f l = sqrtf(dot(d, d)) + 1e-9f, r = l - L[e], K = k[e]; if (K < 0) { if (r > 0) continue; K = -K; } else if (K > 1) { if (r < 0) continue; K -= 1; } d = mul(d, K * r / (l * W)); x[i] = add(x[i], mul(d, w[i])); x[j] = sub(x[j], mul(d, w[j])); }
    for (int q = 0; q < np; q++) { const int *e = Q + q * 6; int i = e[0], j = e[1]; f W = w[i] + w[j]; if (W == 0) continue; v3 m = cross(sub(x[e[3]], x[e[2]]), sub(x[e[5]], x[e[4]])); f l = sqrtf(dot(m, m)) + 1e-9f; m = mul(m, 1 / l); f d = dot(sub(x[i], x[j]), m); if (d < J->gap && d > -.05f) { m = mul(m, fminf(J->gap - d, .004f) / W * .5f); x[i] = add(x[i], mul(m, w[i])); x[j] = sub(x[j], mul(m, w[j])); } }
    for (int i = 0; i < n; i++) { if (w[i] == 0) continue; int hit = 0; v3 g, q = x[i], go = V(0, 0, 0); f keep = 1;
      if (q.y > J->y0 - .01f) { f d = torso(T, J->nt, J->y0, q, &g), far = hi[i] + loose; if (d < ot[i]) { q = add(q, mul(g, ot[i] - d)); hit = 1; keep = 1 - J->mu; } else if (d > far && (!(hs[i] & 1) || (q.y + J->tilt * q.z > J->belt[0] && q.y + J->tilt * q.z < J->belt[1]))) { q = sub(q, mul(g, (d - far) * .5f)); if (b > .5f) { hit = 1; keep = .15f; } } }
      for (int j = 0; j < J->ncap; j++) { const f *e = C + j * 8; v3 A = V(e[0], e[1], e[2]), B = V(e[4], e[5], e[6]), ab = sub(B, A), aq = sub(q, A); f s = clampf(dot(aq, ab) / (dot(ab, ab) + 1e-9f), 0, 1), r = e[3] + (e[7] - e[3]) * s + (j < J->nleg ? ol[i] : oa[i]); v3 d = sub(aq, mul(ab, s)); f l2 = dot(d, d); if (l2 < r * r) { f l = sqrtf(l2) + 1e-6f; q = add(q, mul(d, (r - l) / l)); hit = 1; if (j >= J->nleg) { const f *u = B0 + j * 8; keep = fminf(keep, 1 - J->grip); go = V((e[0] - u[0]) * (1 - s) + (e[4] - u[4]) * s, (e[1] - u[1]) * (1 - s) + (e[5] - u[5]) * s, (e[2] - u[2]) * (1 - s) + (e[6] - u[6]) * s); } } }   /* go: the arm takes along what lies on it */
      if (hit) { v3 mv = sub(q, o[i]), out = sub(q, x[i]); q = add(add(o[i], mul(mv, keep)), mul(add(out, go), 1 - keep)); }
      x[i] = q; }
    for (int i = 0; i < n; i++) v[i] = mul(sub(x[i], o[i]), calm / dt); } }
  free(v); free(o); free(x0); free(C); free(B0); free(Q); }
