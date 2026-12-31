// Ambient occlusion for mesh vertices. cc -O3 -shared -o ao.dylib ao.c
#include <math.h>
#include <pthread.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float lo[3], hi[3]; int l, n; } Node;   // n>0 leaf (tris l..l+n), else children l,l+1
static Node *N; static int nn; static int *I; static float *C; static const float *V; static const int *T;
static void bounds(Node *b) {
  for (int k = 0; k < 3; k++) { b->lo[k] = 1e30f; b->hi[k] = -1e30f; }
  for (int i = b->l; i < b->l + b->n; i++) for (int j = 0; j < 3; j++) { const float *p = V + 3 * T[3 * I[i] + j];
    for (int k = 0; k < 3; k++) { if (p[k] < b->lo[k]) b->lo[k] = p[k]; if (p[k] > b->hi[k]) b->hi[k] = p[k]; } }
}
static void split(int id) {
  Node *b = N + id; bounds(b); if (b->n <= 4) return;
  float lo[3] = {1e30f,1e30f,1e30f}, hi[3] = {-1e30f,-1e30f,-1e30f};
  for (int i = b->l; i < b->l + b->n; i++) for (int k = 0; k < 3; k++) { float c = C[3*I[i]+k]; if (c < lo[k]) lo[k] = c; if (c > hi[k]) hi[k] = c; }
  int ax = 0; for (int k = 1; k < 3; k++) if (hi[k]-lo[k] > hi[ax]-lo[ax]) ax = k;
  if (hi[ax]-lo[ax] < 1e-6f) return;
  float m = .5f * (lo[ax] + hi[ax]); int i = b->l, j = b->l + b->n - 1;
  while (i <= j) { if (C[3*I[i]+ax] < m) i++; else { int t = I[i]; I[i] = I[j]; I[j--] = t; } }
  int c = i - b->l; if (!c || c == b->n) c = b->n / 2;
  int a = nn; nn += 2; N[a].l = b->l; N[a].n = c; N[a+1].l = b->l + c; N[a+1].n = b->n - c; b->l = a; b->n = 0;
  split(a); split(a + 1);
}
// a wall's vertex often sits inside the post in front of it: leaving that post (a back face, close by) is not shade
static float trace(const float *o, const float *d, float tm, float skip) {
  int st[64], sp = 0; st[sp++] = 0; float inv[3] = {1/d[0],1/d[1],1/d[2]};
  while (sp) { Node *b = N + st[--sp]; float a = 0, z = tm;
    for (int k = 0; k < 3; k++) { float t0 = (b->lo[k]-o[k])*inv[k], t1 = (b->hi[k]-o[k])*inv[k]; if (t0 > t1) { float t = t0; t0 = t1; t1 = t; } if (t0 > a) a = t0; if (t1 < z) z = t1; }
    if (a > z) continue;
    if (!b->n) { st[sp++] = b->l; st[sp++] = b->l + 1; continue; }
    for (int i = b->l; i < b->l + b->n; i++) { const int *t = T + 3 * I[i]; const float *p = V+3*t[0], *q = V+3*t[1], *r = V+3*t[2];
      float e[3] = {q[0]-p[0],q[1]-p[1],q[2]-p[2]}, f[3] = {r[0]-p[0],r[1]-p[1],r[2]-p[2]};
      float h[3] = {d[1]*f[2]-d[2]*f[1], d[2]*f[0]-d[0]*f[2], d[0]*f[1]-d[1]*f[0]}; float det = e[0]*h[0]+e[1]*h[1]+e[2]*h[2];
      if (fabsf(det) < 1e-9f) continue; int back = det < 0; det = 1/det; float s[3] = {o[0]-p[0],o[1]-p[1],o[2]-p[2]};
      float u = (s[0]*h[0]+s[1]*h[1]+s[2]*h[2])*det; if (u < 0 || u > 1) continue;
      float g[3] = {s[1]*e[2]-s[2]*e[1], s[2]*e[0]-s[0]*e[2], s[0]*e[1]-s[1]*e[0]}; float v = (d[0]*g[0]+d[1]*g[1]+d[2]*g[2])*det; if (v < 0 || u+v > 1) continue;
      float w = (f[0]*g[0]+f[1]*g[1]+f[2]*g[2])*det; if (w > (back ? skip : 1e-4f) && w < tm) tm = w; } }
  return tm;
}
typedef struct { const float *P, *Nr; float *out; int a, b, rays, ground; float md; } Job;
static void *run(void *x) { Job *j = x;
  for (int i = j->a; i < j->b; i++) { const float *n = j->Nr + 3*i, *p = j->P + 3*i; float t[3], b[3];
    if (fabsf(n[1]) < .9f) { t[0] = n[2]; t[1] = 0; t[2] = -n[0]; } else { t[0] = 0; t[1] = -n[2]; t[2] = n[1]; }
    float l = 1/sqrtf(t[0]*t[0]+t[1]*t[1]+t[2]*t[2]); for (int k = 0; k < 3; k++) t[k] *= l;
    b[0] = n[1]*t[2]-n[2]*t[1]; b[1] = n[2]*t[0]-n[0]*t[2]; b[2] = n[0]*t[1]-n[1]*t[0];
    float s = 0, off = fmaxf(.03f, .0115f * j->md), o[3] = {p[0]+n[0]*off, p[1]+n[1]*off, p[2]+n[2]*off}; float r0 = fmodf(i * .618034f, 1);
    for (int r = 0; r < j->rays; r++) { float u = (r+.5f)/j->rays, a = 6.2831853f*fmodf(r*.618034f + r0, 1), q = sqrtf(u), z = sqrtf(1-u), d[3];
      for (int k = 0; k < 3; k++) d[k] = t[k]*q*cosf(a) + b[k]*q*sinf(a) + n[k]*z;
      float h = trace(o, d, j->md, .045f * j->md); if (j->ground && d[1] < -1e-3f) { float g = -o[1]/d[1]; if (g > 0 && g < h) h = g + (j->md-g)*.35f; }
      s += h >= j->md ? 1 : sqrtf(h / j->md) * .8f; }
    j->out[i] = s / j->rays; }
  return 0;
}
void ao(const float *v, int nv, const int *t, int nt, const float *p, const float *n, int np, int rays, float md, int ground, float *out) {
  V = v; T = t; N = malloc(sizeof(Node)*(2*nt+4)); I = malloc(4*nt+4); C = malloc(12*nt+12); nn = 1;
  for (int i = 0; i < nt; i++) { I[i] = i; for (int k = 0; k < 3; k++) C[3*i+k] = (v[3*t[3*i]+k]+v[3*t[3*i+1]+k]+v[3*t[3*i+2]+k])/3; }
  N[0].l = 0; N[0].n = nt; if (nt) split(0); else { N[0].n = 1; memset(N[0].lo, 0, 24); }
  enum { K = 8 }; pthread_t th[K]; Job j[K];
  for (int k = 0; k < K; k++) { j[k] = (Job){p, n, out, (int)((long)np*k/K), (int)((long)np*(k+1)/K), rays, ground, md}; pthread_create(th+k, 0, run, j+k); }
  for (int k = 0; k < K; k++) pthread_join(th[k], 0);
  free(N); free(I); free(C);
}
