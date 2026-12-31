// Droplet hydraulic erosion on a square height grid (metres). cc -O3 -shared -o erode.dylib erode.c
#include <math.h>
#include <stdint.h>
static uint64_t S; static float rnd(void) { S ^= S << 13; S ^= S >> 7; S ^= S << 17; return (float)((S >> 40) / 16777216.0); }
void erode(float *h, const float *mask, int n, float cell, int drops, int life, float inertia, float capk, float minslope, float dep, float ero, float evap, float grav, float maxdig, uint64_t seed) {
  S = seed * 88172645463325252ull + 1;
  for (int d = 0; d < drops; d++) {
    float x = 2 + rnd() * (n - 5), y = 2 + rnd() * (n - 5), dx = 0, dy = 0, v = 1, w = 1, s = 0; if (mask[(int)y * n + (int)x] < .05f) continue;
    for (int k = 0; k < life; k++) {
      int i = (int)x, j = (int)y; if (i < 2 || j < 2 || i > n - 4 || j > n - 4) break; float u = x - i, t = y - j; float *p = h + j * n + i, a = p[0], b = p[1], c = p[n], e = p[n+1];
      float gx = ((b - a) * (1 - t) + (e - c) * t) / cell, gy = ((c - a) * (1 - u) + (e - b) * u) / cell, h0 = a*(1-u)*(1-t) + b*u*(1-t) + c*(1-u)*t + e*u*t;
      dx = dx * inertia - gx * (1 - inertia); dy = dy * inertia - gy * (1 - inertia); float l = sqrtf(dx*dx + dy*dy); if (l < 1e-6f) break; dx /= l; dy /= l; float X = x + dx, Y = y + dy; int I = (int)X, J = (int)Y; if (I < 2 || J < 2 || I > n - 4 || J > n - 4) break;
      float U = X - I, V = Y - J, *q = h + J * n + I, h1 = q[0]*(1-U)*(1-V) + q[1]*U*(1-V) + q[n]*(1-U)*V + q[n+1]*U*V, dh = h1 - h0, sl = -dh / cell, cap = fmaxf(sl, minslope) * v * w * capk * cell, m = mask[j * n + i];
      if (s > cap || dh > 0) { float z = dh > 0 ? fminf(dh, s) : (s - cap) * dep; s -= z; p[0] += z*(1-u)*(1-t); p[1] += z*u*(1-t); p[n] += z*(1-u)*t; p[n+1] += z*u*t; }
      else { float z = fminf(fminf((cap - s) * ero, -dh), maxdig) * m; s += z; static const float W[9] = {.0625f,.125f,.0625f,.125f,.25f,.125f,.0625f,.125f,.0625f}; int ci = (int)(x + .5f), cj = (int)(y + .5f); for (int b2 = 0; b2 < 9; b2++) h[(cj + b2/3 - 1) * n + ci + b2%3 - 1] -= z * W[b2]; }
      v = sqrtf(fmaxf(v*v + sl * grav * cell * .1f, .01f)); w *= 1 - evap; if (w < .02f) break; x = X; y = Y;
    } } }
