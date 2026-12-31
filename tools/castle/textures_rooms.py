"""Material layers used inside the buildings.  PH_DIR=.. PAINT_DIR=<out of paint.mjs> python textures_rooms.py <outdir> [layer ...]"""
import sys, os, numpy as np
from texlib import *
OUT = sys.argv[1]; ONLY = set(sys.argv[2:]); PD = os.environ['PAINT_DIR']; u, v = grid(); L = {}
def layer(f): L[f.__name__] = f; return f
def pic(k, h=True): return load(f'{PD}/{k}.png'), load(f'{PD}/{k}_h.png', ch=1) if h else None

@layer
def tatami():
    """rush matting, .91 m square: fine weft ribs along u, warp threads every 1.5 cm"""
    rows = 128; y = v * rows; r = np.floor(y); f = y - r; warp = np.exp(-((((u * 60) % 1) - .5) / .10) ** 2); rib = np.sqrt(np.maximum(0, 1 - ((f - .5) / .52) ** 2)); hue = noise(301, 3, 26, 1.5); streak = noise(302, 6, 420, .9, ax=.05); one = hash1(r, 4)
    c = mix(rgb(186, 176, 122), rgb(168, 166, 110), hue); c = mix(c, rgb(202, 184, 132), smooth(.45, .75, streak) * .8) * (.90 + .16 * one)[..., None] * (.80 + .22 * rib)[..., None]; c = c * (1 - .16 * warp)[..., None]
    return c, normal(rib * .0011 - warp * .0004, N / .91), .60 + .12 * hue, .82 + .18 * rib, None
@layer
def doma():
    """beaten earth floor (2.4 m): swept smooth, a little uneven, damp in places"""
    a = ph('dirt_floor'); g = blur(lum(hp(a, 60)), 1.4); d = noise(311, 2, 30, 1.7); s = noise(312, 30, 420, 1.); c = mix(rgb(138, 110, 82), rgb(108, 84, 62), d) * mix(np.ones(3, np.float32), g[..., None] * np.ones(3, np.float32), .26) * (.95 + .10 * s)[..., None]
    return c, normal(blur(g, 1.6) * .0007 + noise(313, 3, 40, 1.6) * .008 + s * .0004, N / 2.4), .86 - .18 * smooth(.55, .8, d), None, None
@layer
def shiraki():
    """planed cypress, unpainted (1.82 m, six boards): pale, straight in the grain"""
    n = 6; y = v * n; r = np.floor(y); f = np.minimum(y - r, 1 - (y - r)) / n * 1.82; sh = (hash1(r, 17) * N).astype(int); X = (np.arange(N)[None, :] + sh) % N; F = np.take_along_axis(noise(331, 6, 240, .7, ax=.012), X, 1); joint = np.exp(-(f / .0018) ** 2); tone = .93 + .10 * hash1(r, 19)
    return mix(rgb(224, 199, 160), rgb(192, 156, 112), smooth(.35, .75, F)) * tone[..., None] * (1 - .55 * joint)[..., None], normal(-joint * .0016 + (F - .5) * .0003, N / 1.82), np.clip(.50 + .18 * F + .3 * joint, 0, 1), 1 - .45 * joint, None
@layer
def itanoma():
    """wide cedar boards rubbed dark and glossy by many feet (1.82 m, eight boards)"""
    n = 6; g = lum(hp(ph('wooden_planks'), 34)); y = v * n; r = np.floor(y); f = np.minimum(y - r, 1 - (y - r)) / n * 1.82; sh = (hash1(r, 7) * N).astype(int); X = (np.arange(N)[None, :] + sh) % N; G = np.take_along_axis(g, X, 1); fig = noise(321, 3, 220, 1.1, ax=.10); F = np.take_along_axis(fig, X, 1); joint = np.exp(-(f / .0022) ** 2); tone = .80 + .34 * hash1(r, 9)
    c = mix(rgb(156, 122, 88), rgb(112, 84, 60), F) * tone[..., None] * mix(np.ones(3, np.float32), G[..., None] * np.ones(3, np.float32), .5) * (1 - .72 * joint)[..., None]; w = noise(322, 4, 60, 1.4)
    return c, normal(-joint * .0022 + (F - .5) * .0004 - smooth(.0, .012, f) * -.0006, N / 1.82), np.clip(.40 + .16 * w + .4 * joint + .06 * F, 0, 1), 1 - .5 * joint, None
def picture(k, size, rough, high, gold=False):
    c, h = pic(k); g = blur(h, 1.0) * high; metal = smooth(.12, .30, c[..., 0] - c[..., 2]) * smooth(.40, .56, c[..., 0]) if gold else None; r = np.full((N, N), rough, np.float32)
    if gold: r = mix(np.full((N, N), .74, np.float32), .34 + .16 * noise(331, 20, 300, 1.), metal)
    return c, normal(g + noise(332, 60, 500, .6) * .00012 * (1 if gold else 2), N / size), r, None, None
@layer
def kin_a(): return picture('kin_a', 2.4, .5, .0016, True)
@layer
def kin_b(): return picture('kin_b', 2.4, .5, .0016, True)
@layer
def sumi(): return picture('sumi', 2.4, .86, .0)
@layer
def karakami(): return picture('karakami', 1.2, .80, .0003)
@layer
def tenjo(): return picture('tenjo', 3.6, .5, .0012, True)
@layer
def gaku(): return picture('gaku', 1.5, .84, .0)
def edge(m, reach=9.):
    """how far each pixel lies inside or outside the ink, .5 on the edge itself, 0 or 1 at reach pixels from it: letters kept like this stay smooth however near one stands (js/castle/models.js, layers 33 and 35)"""
    R = int(reach) + 1; P = np.pad(m, R, mode='wrap'); far = [np.full(m.shape, 99., np.float32) for _ in (0, 1)]; h, w = m.shape
    for y in range(-R, R + 1):
        for x in range(-R, R + 1):
            r = np.hypot(x, y)
            if r > R: continue
            q = P[R + y:R + y + h, R + x:R + x + w]; far[0] = np.where(q >= .5, np.minimum(far[0], r - (q - .5)), far[0]); far[1] = np.where(q < .5, np.minimum(far[1], r - (.5 - q)), far[1])
    return np.clip(.5 + np.where(m >= .5, far[1], -far[0]) / (2 * reach), 0, 1).astype(np.float32)
@layer
def moji():
    m = edge(pic('moji', False)[0][..., 0]); ink = noise(341, 8, 200, 1.1, ax=.3); return np.ones((N, N, 3), np.float32) * (.80 + .3 * ink)[..., None], normal(m * .0, 100.), m, None, None
@layer
def nobori():
    m = edge(pic('nobori', False)[0][..., 0]); return np.ones((N, N, 3), np.float32) * (.9 + .2 * noise(343, 8, 200, 1.1, ax=.3))[..., None], normal(m * .0, 100.), m, None, None
if __name__ == '__main__':
    for k, f in L.items():
        if ONLY and k not in ONLY: continue
        c, n, r, ao, m = f(); save(OUT, k, c, n, r, ao, m); print(k, flush=True)
