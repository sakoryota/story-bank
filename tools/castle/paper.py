# washi paper tile, brush stroke masks and an ink-wash loading picture, all drawn by numpy
import sys, numpy as np, OpenImageIO as oiio
out = sys.argv[1]; rng = np.random.default_rng(11)
def save(p, a):
    a = np.clip(a, 0, 1).astype(np.float32); s = oiio.ImageSpec(a.shape[1], a.shape[0], a.shape[2], 'uint8'); o = oiio.ImageOutput.create(p); o.open(p, s); o.write_image(a); o.close()
def blur(a, r, wrap=True):
    F = np.fft.fft2(a); fy = np.fft.fftfreq(a.shape[0])[:, None]; fx = np.fft.fftfreq(a.shape[1])[None]; return np.real(np.fft.ifft2(F * np.exp(-2 * (np.pi * r) ** 2 * (fx * fx + fy * fy))))
N = 640
pulp = blur(rng.standard_normal((N, N)), 26); pulp /= pulp.std(); fine = blur(rng.standard_normal((N, N)), 1.1); fine /= fine.std(); cloud = blur(rng.standard_normal((N, N)), 6); cloud /= cloud.std()
fib = np.zeros((N, N))
for i in range(520):                       # kozo fibres: long, soft, gently curved
    x, y, a = rng.random() * N, rng.random() * N, rng.random() * 6.28; L = int(rng.gamma(3., 22)); k = rng.normal(0, .035); s = rng.choice([1, 1, 1, -1]) * rng.uniform(.25, 1.)
    for j in range(L):
        x += np.cos(a); y += np.sin(a); a += k + rng.normal(0, .045); xi, yi = int(x) % N, int(y) % N; w = np.sin(np.pi * j / L) * s; fib[yi, xi] += w
fib = blur(fib, .75) * 2.2
v = .5 + .010 * pulp + .0065 * cloud + .007 * fine + .055 * fib
base = np.array([244, 237, 223]) / 255.
img = base[None, None] * (1 + (v - .5)[..., None] * np.array([1., 1.05, 1.25])); save(out + '/washi.png', img)
# brush strokes: alpha masks 900x200
def stroke(seed, W=900, H=200, dry=.5, head=.05, tail=.30):
    r = np.random.default_rng(seed); y = np.linspace(-1, 1, H)[:, None]; x = np.linspace(0, 1, W)[None]
    m = lambda n, amp: np.interp(np.linspace(0, 1, W), np.linspace(0, 1, n), r.normal(0, amp, n))
    mid = .06 * np.sin(np.linspace(-.6, 2.4, W)) + m(7, .02); half = .74 + m(14, .022) + m(60, .010); half *= np.clip(np.linspace(0, 1, W) / head, 0, 1) ** .42; t = np.clip((np.linspace(0, 1, W) - (1 - tail)) / tail, 0, 1); half *= 1 - .16 * t
    q = (y - mid[None]) / np.maximum(half[None], 1e-3)
    br = np.interp(np.linspace(0, 1, H), np.linspace(0, 1, 74), r.random(74)); br2 = np.interp(np.linspace(0, 1, H), np.linspace(0, 1, H // 2), r.random(H // 2)); hair = (.65 * br + .35 * br2)[:, None]
    nz = blur(np.pad(r.standard_normal((H, W)), 0), 1.0); nz = np.real(np.fft.ifft2(np.fft.fft2(nz) * np.exp(-2 * (np.pi * 16) ** 2 * (np.fft.fftfreq(W)[None] ** 2)))); nz /= nz.std()
    wet = 1 - t[None] ** 1.5 * (1.05 + .5 * dry) - .10 * dry; body = np.clip((wet - hair * 1.0 + .16 * nz) * 5 + 1.2, 0, 1); edge = np.clip((1 - np.abs(q)) * 13 + .5 * nz * .35, 0, 1); end = np.clip((1 - x - .012 * (1 + hair * 9 * t[None])) * 60, 0, 1)
    return np.clip(edge * body * end, 0, 1)
for i, (s, d, tl) in enumerate([(3, .35, .20), (8, .9, .42), (21, .6, .55)]):
    a = stroke(s, dry=d, tail=tl); save(out + f'/brush{i+1}.png', np.dstack([np.ones_like(a)] * 3 + [a]))
# a round seal edge (for the small red stamps): worn square
S = 160; yy, xx = np.mgrid[0:S, 0:S] / (S - 1) * 2 - 1; r = np.random.default_rng(5); n1 = blur(r.standard_normal((S, S)), 5); n1 /= n1.std(); n2 = blur(r.standard_normal((S, S)), 1.2); n2 /= n2.std(); d = np.maximum(np.abs(xx), np.abs(yy)); k = np.clip((.90 + .022 * n1 - (d ** 6 * .0 + (np.abs(xx) ** 7 + np.abs(yy) ** 7) ** (1 / 7))) * 40, 0, 1) * np.clip(1.25 + .42 * n2 + .25 * n1, .25, 1); save(out + '/seal.png', np.dstack([np.ones_like(k)] * 3 + [k]))
