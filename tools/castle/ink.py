# sumi: the one surface every window of the castle is written on. Alpha pictures of thin ink laid with a wide brush,
# trailing off in long streaks like the bands of mist between two scenes of a picture scroll.
#   python ink.py <out dir>        then cwebp each (see the end of this file)
import sys, numpy as np, OpenImageIO as oiio
out = sys.argv[1]; INK = np.array([17, 18, 20]) / 255.
def paint(p, rgb, a):
    im = np.dstack([rgb, a]).astype(np.float32); s = oiio.ImageSpec(a.shape[1], a.shape[0], 4, 'uint8'); o = oiio.ImageOutput.create(p); o.open(p, s); o.write_image(np.ascontiguousarray(im)); o.close()
def save(p, a): a = np.clip(a, 0, 1); paint(p, np.broadcast_to(INK, a.shape + (3,)), a)
def fbm(seed, H, W, f0, f1, beta=1.7, ax=1., ay=1.):
    """noise with a period of the picture; f in waves per 1000 px. ax > 1 makes it long along x, ay > 1 long along y"""
    r = np.random.default_rng(seed); fy, fx = np.fft.fftfreq(H)[:, None] * 1000 * ay, np.fft.rfftfreq(W)[None] * 1000 * ax; f = np.hypot(fx, fy); amp = np.where((f >= f0) & (f <= f1), 1 / np.maximum(f, .3) ** beta, 0); a = np.fft.irfft2(amp * np.exp(1j * r.uniform(0, 6.2832, amp.shape)), s=(H, W)); return a / a.std()
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def mist(d, seed, H, W, ax, ay, soft, k=1.):
    """d: pixels inside the edge. The edge breaks up into streaks that lie along the brush, soft pixels deep"""
    s1, s2, s3 = fbm(seed, H, W, 2, 14, 1.2, ax, ay), fbm(seed + 1, H, W, 12, 60, 1.1, ax * 1.7, ay * 1.7), fbm(seed + 2, H, W, 50, 330, 1., ax * 3, ay * 3); near = np.exp(-(np.maximum(d - soft * .25, 0) / (soft * .8)) ** 2)
    e = d + k * near * soft * (.34 * s1 + .20 * s2 + .07 * s3); return sm(-soft * .30, soft, e)
# 1. a label: one short press of a wide brush. Nine-sliced: the middle is the same along x, only the ends have shape
def dab(seed, W=560, H=150):
    r = np.random.default_rng(seed); X, Y = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5); v = Y / H * 2 - 1; pick = lambda n: np.interp(np.arange(H), np.linspace(0, H, n), r.random(n)); L, R = .5 * pick(17) + .3 * pick(44) + .2 * pick(100), .5 * pick(19) + .3 * pick(48) + .2 * pick(100)
    left = 12 + 44 * (L ** 1.5)[:, None] + 14 * np.abs(v) ** 3; right = 14 + 112 * (R ** 1.7)[:, None] + 16 * np.abs(v) ** 3; a = sm(-8, 40, X - left) * sm(-10, 64, W - X - right); up = sm(7, 27, Y) * sm(7, 27, H - Y); hair = (.5 * (L + R))[:, None]
    return a * up * (.80 + .10 * (1 - hair))
save(out + '/sumi-dab.png', dab(4))
# 2. where the paper of a map ends and the dark table begins: a torn edge. The paper thins to pale fibre before it stops, and a few hairs reach out over the table
W, H = 144, 1800; r = np.random.default_rng(41); X, Y = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5)
def wander(n, k=3): q = np.interp(np.arange(H), np.linspace(0, H, n), r.standard_normal(n)); w = np.hanning(2 * (H // n) // k * 2 + 3); return np.convolve(np.pad(q, len(w), mode='edge'), w / w.sum(), 'same')[len(w):-len(w)]
edge = 74 + 11 * wander(6) + 5.5 * wander(22) + 2.6 * wander(90) + 1.5 * wander(330, 6) + .8 * r.standard_normal(H); d = X - edge[:, None]; thin = 9 + 3.5 * wander(40)[:, None] + 1.5 * wander(400, 6)[:, None]
table = sm(-.9, .9, d); fibre = sm(-thin, -thin * .35, d) * (1 - table) * (.62 + .30 * fbm(43, H, W, 60, 420, .8, 1., 3.).clip(-1, 1))
for y, a, n in zip(r.integers(4, H - 4, 520), r.normal(0, .8, 520), r.gamma(2.2, 3.1, 520)):
    x0 = edge[y]
    for t in np.linspace(0, 1, int(3 + n * 2)):
        xx, yy = x0 + n * t - 1, y + a * n * t * (1 + .5 * t); ix, iy = int(xx), int(yy)
        if 0 <= ix < W - 1 and 0 <= iy < H - 1:
            for u, v in ((0, 0), (1, 0), (0, 1), (1, 1)): fibre[iy + v, ix + u] = max(fibre[iy + v, ix + u], (.62 - .5 * t) * (1 - abs(xx - ix - u)) * (1 - abs(yy - iy - v)))
A = np.clip(table + fibre * (1 - table), 0, 1); RGB = INK * (1 - fibre[..., None].clip(0, 1)) + np.array([255, 251, 240]) / 255. * fibre[..., None].clip(0, 1); RGB[table < .02] = np.array([255, 251, 240]) / 255.
paint(out + '/sumi-torn.png', RGB, A)

# 3. a pool: soft on every side, for small boxes
W, H = 760, 620; X, Y = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5); d = np.minimum(np.minimum(X, W - X) * .62, np.minimum(Y, H - Y)) - 26; a = mist(d, 107, H, W, 5., 1., 74, .85); save(out + '/sumi-pool.png', a * .90)
# for f in dab torn pool; do cwebp -q 80 -alpha_q 85 -m 6 sumi-$f.png -o assets/castle/ui/sumi-$f.webp; done
