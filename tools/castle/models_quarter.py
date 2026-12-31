"""The quarters people walk to: court nobles behind striped walls, the gaming house, the great merchants, the horse pastures.
Every function takes q (0 near, 1 street, 2 far)."""
from jp import *
from models_town import machiya, goods, chochin, barrel, tawara, steps, KEN, EM
from models_wares import inked, label
import figures as F
MODELS = {}
def model(name, foot, lights=(), **meta):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, lights=[list(map(float, l)) for l in lights], **meta); return f
    return deco
TAU = 2 * np.pi

# ---------------------------------------------------------------- court nobles
def blind(m, q, x0, x1, y0, y1, z, back=False):
    """a green bamboo blind bound in brocade, seen from +z (and from behind)"""
    for s, e in ((1, .0), (-1, -.012)) if back else ((1, .0),):
        a, b, c, d = (x1, y0, z + e), (x1, y1, z + e), (x0, y1, z + e), (x0, y0, z + e); quad(m, a, b, c, d, 'bamboo', 'leafy', uv=(0, 0, (y1 - y0) * 3.2, (x1 - x0) * .5), n=V(0, 0, s))
    if q == 0: [quad(m, (u - .045, y0, z + .008), (u + .045, y0, z + .008), (u + .045, y1, z + .008), (u - .045, y1, z + .008), 'cloth', 'ochre', n=V(0, 0, 1)) for u in np.linspace(x0 + .05, x1 - .05, 4)]; quad(m, (x0, y1 - .16, z + .012), (x1, y1 - .16, z + .012), (x1, y1, z + .012), (x0, y1, z + .012), 'cloth', 'ochre', n=V(0, 0, 1)); [F.blob(m, (u, y0 - .05, z + .02), (.022, .055, .022), 'red', n=6) for u in np.linspace(x0 + .28, x1 - .28, 2)]
def hall(q, nb, d, fl=1.05, h=3.25, mid=2, canopy=True, ov=2.5):
    """a hall of the old court: white mound, bare posts, lattice shutters swung up under a deep roof of cypress bark"""
    m = Mesh(); w = nb * KEN; X = np.linspace(-w / 2, w / 2, nb + 1); z = d / 2; g = 1.5; box(m, -w / 2 - .5, -1.2, -z - .5, w / 2 + .5, .42, z + .5, 'shikkui', 'white', faces='xXzZY', taper=.22)
    box(m, -w / 2 - g, fl - .13, -z - g, w / 2 + g, fl, z + g, 'planks', 'sugi', faces='xXzZYy'); box(m, -w / 2, .3, -z, w / 2, fl, z, 'planks', 'black', faces='xXzZ')
    if q < 2: [box(m, x - .08, -.6, zz - .08, x + .08, fl - .1, zz + .08, 'beam', 'sugi', faces='xXzZ', grain='y') for zz in (z + g - .14, -z - g + .14) for x in np.linspace(-w / 2 - g + .14, w / 2 + g - .14, nb + 2)]
    k = mid * KEN / 2 + .1; body(m, q, w, d, fl, fl + h, S='', N=('wwsw' * nb)[:nb], E=('kssw' * 3)[:max(2, round(d / KEN))], W=('wssk' * 3)[:max(2, round(d / KEN))], wall='shikkui', ppal='sugi', noren=None, head=2.5)
    a, dd, n = V(-w / 2, 0, z), V(1, 0, 0), V(0, 0, 1); panel(m, a, dd, n, 0, w, fl + 2.5, fl + h, 0, 'shikkui', sub=(max(1, nb // (q + 1)), 1)); bar(m, a, dd, n, 0, w, fl + 2.44, fl + 2.62, .06, 'beam', 'sugi'); bar(m, a, dd, n, 0, w, fl + h - .2, fl + h, .06, 'beam', 'sugi')
    for i in range(nb):
        u0, u1 = i * KEN, (i + 1) * KEN; c = abs(X[i] + KEN / 2) < mid * KEN / 2
        if q == 2: panel(m, a, dd, n, u0, u1, fl, fl + 2.5, -.05, 'koshi' if not c else 'shoji', 'dark' if not c else 'cream', uv=(0, 0, 1, 1)); continue
        panel(m, a, dd, n, u0, u1, fl, fl + 2.5, -1.05, 'shoji', 'cream', uv=(0, 0, 1, 1), reveal=True, rl='planks'); blind(m, q, X[i] + .09, X[i + 1] - .09, fl + (2.02 if c else 1.18), fl + 2.46, z - .05)
        if not c:
            panel(m, a, dd, n, u0 + .06, u1 - .06, fl + .03, fl + .98, .03, 'koshi', 'black', uv=(.03, .02, .97, .52)); y, o = fl + 2.42, 1.02
            for s in (1, -1): quad(m, (X[i] + .1, y - .04 * s * .3, z + .10), (X[i + 1] - .1, y - .04 * s * .3, z + .10), (X[i + 1] - .1, y - .10 - .04 * s * .3, z + .10 + o), (X[i] + .1, y - .10 - .04 * s * .3, z + .10 + o), 'koshi', 'black', uv=(.03, .02, .97, .52), n=V(0, s, 0))
            if q == 0: [cyl(m, (x, y - .10, z + o), (x, fl + h + .2, z + o + .2), .012, None, 5, 'metal', 'iron', False) for x in (X[i] + .4, X[i + 1] - .4)]
    if q < 2: [cyl(m, (x, fl, z), (x, fl + h, z), .15, None, 12 if q == 0 else 5, 'beam', 'sugi', False) for x in X]
    P = [(-1.75, z + g - .1), (-w / 2 - g + .1, z + g - .1), (-w / 2 - g + .1, -z - g + .1), (w / 2 + g - .1, -z - g + .1), (w / 2 + g - .1, z + g - .1), (1.75, z + g - .1)]
    if q < 2: rail(m, q, P, fl, .62, 'sugi', sp=1.9)
    if q == 0: [F.blob(m, (x, fl + .80, z + g - .1), (.06, .085, .06), 'gold', n=10) for x in (-1.75, 1.75)]
    steps(m, q, 3.3, 5, z + g, fl / 5, .30, 'planks')
    rf, r = roof(q, w + 2 * ov, d + 2 * ov, .54, 'irimoya', 'thatch', ov=ov, ovx=.9, c=.40, lift=.50, th=.34, rw=.62, rh=.52, hafu='dark', gable='koshi', rafter=.42, upal='sugi', t0=ov + .9); ey = fl + h - float(r.H(ov)) + .10; m.put(rf, 0, ey, 0)
    if canopy:                                                                       # a porch over the steps, hung from the eave
        pp = np.array([(0, ey + .52, z + ov - .9), (0, ey + .06, z + ov + .3), (0, ey - .22, z + ov + 1.5)]); sweep(m, pp, [(-2.35, -.12), (-2.35, .16), (2.35, .16), (2.35, -.12)], 'thatch', caps=True); [cyl(m, (s * 1.95, -.4, z + ov + 1.1), (s * 1.95, ey - .2, z + ov + 1.1), .13, None, 10 if q == 0 else 4, 'beam', 'sugi') for s in (-1, 1)]; box(m, -2.15, ey - .42, z + ov + 1.02, 2.15, ey - .22, z + ov + 1.18, 'beam', 'sugi')
    return m
@model('kuge_a', (23, 21), [(-4, 2.6, 6.4, .8), (4, 2.6, 6.4, .8), (0, 2.6, 6.6, .8)], hero=1)
def kuge_a(q): return hall(q, 8, 10.4)
@model('kuge_b', (15, 13), [(0, 2.6, 5, .7)], hero=1)
def kuge_b(q): return hall(q, 5, 7.2, h=2.95, mid=1, canopy=False, ov=2.1)
@model('watadono', (3.64, 4.2))
def watadono(q):
    """a length of roofed passage between halls, running along x"""
    m = Mesh(); L, fl = 1.82, 1.05; box(m, -L, fl - .13, -1.1, L, fl, 1.1, 'planks', 'sugi', faces='zZYy'); [cyl(m, (x, -.6, s * 1.02), (x, 3.35, s * 1.02), .10, None, (10, 5, 4)[q], 'beam', 'sugi', False) for x in (-L + .05, 0) for s in (-1, 1)]
    for s in (-1, 1): box(m, -L, 3.12, s * 1.02 - .07, L, 3.32, s * 1.02 + .07, 'beam', 'sugi', faces='zZyY'); q < 2 and [box(m, -L, fl + y, s * 1.02 - .03, L, fl + y + .07, s * 1.02 + .03, 'beam', 'sugi', faces='zZyY') for y in (.24, .58)]
    if q < 2: blind(m, q, -L + .15, -.10, fl + 1.35, 3.1, 1.02, True); blind(m, q, .10, L - .12, fl + 1.35, 3.1, 1.02, True)
    sweep(m, [(-L - .01, 3.28, 0), (0, 3.28, 0), (L + .01, 3.28, 0)], [(-2.05, -.02), (-2.05, .22), (-1.0, .66), (0, 1.30), (1.0, .66), (2.05, .22), (2.05, -.02), (1.0, .42), (0, .98), (-1.0, .42)], 'thatch', closed=True, caps=False); ridge(m, np.array([(-L, 4.55, 0), (L, 4.55, 0)]), .42, .22, max(q, 1), cap=False); return m
@model('tsuridono', (7, 7), [(0, 2.8, 0, .7)])
def tsuridono(q):
    """an open pavilion over the water, for fishing, flutes and the moon"""
    m = Mesh(); fl, a = 1.05, 2.2; box(m, -a - .5, fl - .14, -a - .5, a + .5, fl, a + .5, 'planks', 'sugi', faces='xXzZYy'); [cyl(m, (x, -1.8, z), (x, 3.55, z), .12, None, (10, 6, 4)[q], 'beam', 'sugi', False) for x in (-a, a) for z in (-a, a)]
    for s in (-1, 1): box(m, -a, 3.3, s * a - .08, a, 3.55, s * a + .08, 'beam', 'sugi', faces='zZyY'); box(m, s * a - .08, 3.3, -a, s * a + .08, 3.55, a, 'beam', 'sugi', faces='xXyY')
    if q < 2: rail(m, q, [(-1.0, a + .4), (-a - .4, a + .4), (-a - .4, -a - .4), (a + .4, -a - .4), (a + .4, a + .4), (1.0, a + .4)], fl, .60, 'sugi', sp=1.6); blind(m, q, -a + .15, a - .15, fl + 1.5, 3.28, -a, True)
    rf, _ = roof(q, 7.2, 7.2, .60, 'yose', 'thatch', ov=1.4, c=.40, lift=.34, th=.28, rw=.4, rh=.34, rafter=.42, upal='sugi'); m.put(rf, 0, 3.18, 0); q < 2 and F.blob(m, (0, 5.62, 0), (.14, .22, .14), 'gold', n=10); return m
@model('tsuiji', (3.64, 1.1))
def tsuiji(q, H=2.05):
    """the wall of a great house: rammed earth, leaning in, with the five white lines that tell of its rank"""
    m = Mesh(); L = 1.82; b, t = .46, .34; box(m, -L, -1.2, -.56, L, .30, .56, 'kiriishi', faces='zZY'); s_ = lambda y: b + (t - b) * y / H
    for s in (1, -1):
        quad(m, (-L * s, .30, b * s), (L * s, .30, b * s), (L * s, .30 + H, t * s), (-L * s, .30 + H, t * s), 'tsuchikabe', 'none', n=V(0, .06, s), sub=(2, 2) if q == 0 else (1, 1))
        for i in range(5): y = .30 + H * (.14 + .175 * i); quad(m, (-L * s, y, (s_(y - .30) + .012) * s), (L * s, y, (s_(y - .30) + .012) * s), (L * s, y + .085, (s_(y - .215) + .012) * s), (-L * s, y + .085, (s_(y - .215) + .012) * s), 'shikkui', 'white', n=V(0, .06, s))
    if q == 0: [box(m, x - .075, .3, -b - .05, x + .075, .30 + H, b + .05, 'beam', 'dark', faces='zZxX', grain='y', taper=.0) for x in (0,)]
    r = Roof(2 * L, 1.75, .58, 'kiri', c=.10); y = .30 + H
    for sd in 'Zz': slope(m, r, sd, max(q, 0), 'sangawara', off=y + .10)
    for s in (1, -1): quad(m, (-L, y - .02, .87 * s), (L, y - .02, .87 * s), (L, y + .10, .87 * s), (-L, y + .10, .87 * s), 'noshi', n=V(0, 0, s)); quad(m, (-L, y - .02, .3 * s), (L, y - .02, .3 * s), (L, y - .02, .87 * s), (-L, y - .02, .87 * s), 'planks', 'dark', n=V(0, -1, 0))
    ridge(m, np.array([(-L, y + .06 + r.rise, 0), (L, y + .06 + r.rise, 0)]), .34, .34, max(q, 1), cap=False); return m
@model('yotsuashi', (7, 6), [(0, 2.6, 1.6, .6)], hero=1)
def yotsuashi(q):
    """the four-legged gate that only the highest houses may build"""
    m = Mesh(); box(m, -2.6, -1.2, -2.0, 2.6, .16, 2.0, 'kiriishi', faces='xXzZY'); n = (14, 7, 4)[q]; [cyl(m, (s * 1.75, .1, 0), (s * 1.75, 4.0, 0), .20, None, n, 'beam', 'sugi') for s in (-1, 1)]; [box(m, s * 1.75 - .13, .1, z - .13, s * 1.75 + .13, 3.1, z + .13, 'beam', 'sugi', faces='xXzZ', grain='y') for s in (-1, 1) for z in (-1.45, 1.45)]
    box(m, -2.45, 3.30, -.16, 2.45, 3.66, .16, 'beam', 'sugi'); [box(m, s * 1.75 - .10, 2.7, -1.75, s * 1.75 + .10, 2.98, 1.75, 'beam', 'sugi') for s in (-1, 1)]; [box(m, -2.3, 3.02, z - .11, 2.3, 3.26, z + .11, 'beam', 'sugi') for z in (-1.45, 1.45)]
    for s in (-1, 1):                                                                # both leaves stand open
        t = Mesh(); box(t, 0, .22, -.05, 1.5, 3.2, .05, 'planks', 'sugi', faces='xXzZy', grain='y')
        if q < 2: [box(t, .04, y, -.075, 1.46, y + .14, .075, 'beam', 'sugi', faces='zZyY') for y in (.40, 1.65, 2.90)]; [F.blob(t, (x, y + .07, sz * .085), (.05, .05, .025), 'gold', n=8) for y in (.40, 1.65, 2.90) for x in (.2, .75, 1.3) for sz in (-1, 1)] if q == 0 else None
        m.put(t, s * 1.55, 0, 0, np.pi / 2 + s * .12)
    if q < 2: [box(m, x - .16, 3.66, -.10, x + .16, 4.3, .10, 'beam', 'sugi', faces='xXzZ') for x in (-1.0, 0, 1.0)]; F.blob(m, (0, 3.48, .18), (.17, .17, .03), 'gold', n=16)
    rf, r = roof(q, 6.6, 5.8, .62, 'kiri', 'thatch', ov=1.5, ovx=1.1, c=.42, lift=.22, th=.32, rw=.56, rh=.46, hafu='dark', gable='planks', gpal='sugi', rafter=.36, upal='sugi', rpal='ashi'); m.put(rf, 0, 3.10, 0); return m
@model('gissha', (2.6, 5.4))
def gissha(q):
    """the lacquered carriage of a noble, unyoked, its shafts resting on a stand"""
    m = Mesh(); R = 1.0; n = (32, 14, 8)[q]
    for s in (-1, 1):
        t = Mesh(); lathe(t, [(R - .12, -.05), (R, -.05), (R, .05), (R - .12, .05), (R - .12, -.05)], n, layer='beam', pal='black'); lathe(t, [(.01, -.16), (.17, -.15), (.19, 0), (.17, .15), (.01, .16)], 12 if q == 0 else 6, layer='beam', pal='black')
        for i in range((21, 10, 0)[q]): a = i * TAU / (21, 10, 1)[q]; cyl(t, (np.cos(a) * .15, 0, np.sin(a) * .15), (np.cos(a) * (R - .1), 0, np.sin(a) * (R - .1)), .026, None, 5 if q == 0 else 3, 'beam', 'black', False)
        t.xf((np.array([[0, 1, 0], [1, 0, 0], [0, 0, 1]], float), V(s * 1.05, R, -.15))); m.put(t)
    cyl(m, (-1.2, R, -.15), (1.2, R, -.15), .07, None, 8, 'beam', 'black'); [sweep(m, [(s * .72, 1.0, -1.5), (s * .72, 1.02, 1.2), (s * .70, .98, 2.6), (s * .66, .92, 4.0)], [(-.05, -.05), (-.05, .05), (.05, .05), (.05, -.05)], 'beam', 'black', closed=True) for s in (-1, 1)]; box(m, -.8, .88, 3.86, .8, .98, 3.98, 'beam', 'black'); box(m, -.45, 0, 3.6, .45, .08, 4.1, 'planks', 'black'); [box(m, s * .38 - .04, 0, 3.8, s * .38 + .04, .9, 3.9, 'beam', 'black') for s in (-1, 1)]
    y0, y1, a, b = 1.16, 2.35, .80, 1.25; box(m, -a - .06, y0 - .12, -b - .06, a + .06, y0, b + .06, 'planks', 'black')
    for s in (1, -1): quad(m, (s * a, y0, b * s), (s * a, y0, -b * s), (s * a, y1, -b * s), (s * a, y1, b * s), 'paint', 'plum', n=V(s, 0, 0)); q < 2 and quad(m, (s * (a + .012), y0 + .42, .62 * s), (s * (a + .012), y0 + .42, -.62 * s), (s * (a + .012), y1 - .22, -.62 * s), (s * (a + .012), y1 - .22, .62 * s), 'bamboo', 'leafy', uv=(0, 0, .6, 2.4), n=V(s, 0, 0)); q == 0 and [F.blob(m, (s * (a + .014), yy, zz), (.012, .085, .085), 'gold', n=12) for yy in (y0 + .21,) for zz in (-.9, -.3, .3, .9)]
    for s in (1, -1): blind(m, q, -a + .05, a - .05, y0 + .05, y1 + .1, s * b, True) if s > 0 else quad(m, (a, y0, -b), (-a, y0, -b), (-a, y1 + .1, -b), (a, y1 + .1, -b), 'bamboo', 'leafy', uv=(0, 0, .8, 2.), n=V(0, 0, -1))
    if q < 2: [box(m, x - .05, y0, z - .05, x + .05, y1 + .1, z + .05, 'beam', 'black', faces='xXzZ', grain='y') for x in (-a, a) for z in (-b, b)]
    t = np.linspace(-1, 1, (13, 7, 5)[q]); x = t * 1.06; y = y1 + .34 * np.cos(np.clip(np.abs(t) / .85, 0, 1) * np.pi / 2) + .10 * np.clip((np.abs(t) - .8) / .2, 0, 1); Z = np.array([-b - .35, b + .45])
    for o, s in ((.09, 1), (0, -1)): P = np.stack([np.stack([x, y + o, 0 * x + z], -1) for z in Z]); N = np.stack([-np.gradient(y, x), 0 * x + 1, 0 * x], -1) * s; grid(m, P, np.stack([N, N]), P[..., [0, 2]], 'paint', 'black' if s > 0 else 'deepred')
    for z, s in ((Z[1], 1), (Z[0], -1)): grid(m, np.stack([np.stack([x, y - .02, 0 * x + z], -1), np.stack([x, y + .11, 0 * x + z], -1)]), V(0, 0, s), np.zeros((2, len(x), 2)), 'metal', 'gold')
    return m

# ---------------------------------------------------------------- the gaming house
@model('toba', (7.4, 9.4), [(-2.4, 2.2, 5.2, 1.3), (2.4, 2.2, 5.2, 1.3), (0, 2.2, 5.2, 1.)])
def toba(q):
    m = machiya(q, 4, 8.4, True, 'bdkb', 'kmmk', wall='tsuchikabe', wpal='tea', side='b', h1=2.8, h2=2.0, pitch=.42, lamp=0); z = 4.2
    if q < 2:
        for s in (-1, 1):                                                            # two great red lanterns either side, the sign of the even number on each
            x = s * 2.75; chochin(m, q, x, 1.95, z + .78, .40, 'red', 1.25); q < 2 and inked(m, q, x, 1.95, z + .78, .40, 1.0, .46, (0, 3))
        cyl(m, (-3.6, 2.62, z + 1.02), (3.6, 2.62, z + 1.02), .012, None, 4, 'cloth', 'soot', False); [chochin(m, q, x, 2.34, z + 1.02, .135, ('daikon', 'red')[i % 2], 1.3) for i, x in enumerate(np.linspace(-1.9, 1.9, 7))]
        box(m, 1.9, .30, z + .25, 3.4, .38, z + .72, 'planks', 'tea'); [box(m, x - .04, 0, zz - .04, x + .04, .3, zz + .04, 'beam', 'dark', faces='xXzZ') for x in (2.0, 3.3) for zz in (z + .32, z + .65)]; barrel(m, -3.1, z + .55, .33, .60, 0, q); barrel(m, 3.95, z - .4, .33, .60, 0, q)
    return m

# ---------------------------------------------------------------- the great merchants
def shade(m, q, x0, x1, ya, yb, za, zb, pal, cell, mark='white'):
    """a sun cloth stretched from the eave down to the street, the mark of the house on it"""
    n = V(0, zb - za, ya - yb); n = n / np.linalg.norm(n)
    for s in (1, -1): e = n * .012 * (s < 0); quad(m, V(x0, yb, zb) - e, V(x1, yb, zb) - e, V(x1, ya, za) - e, V(x0, ya, za) - e, 'cloth', pal, n=n * s, flag=5, sub=(3, 5) if q == 0 else (1, 1))
    if q < 2:
        c = V((x0 + x1) / 2, ya + (yb - ya) * .46, za + (zb - za) * .46); u = unit(V(0, ya - yb, za - zb)); R = min(.74, (x1 - x0) * .36); a = np.linspace(0, TAU, 33 if q == 0 else 13); C = lambda r, o: np.stack([c + V(np.cos(t) * r, 0, 0) + u * np.sin(t) * r + n * o for t in a]); grid(m, np.stack([C(R, .014), C(R * .86, .014)]), n, np.zeros((2, len(a), 2)), 'cloth', mark); label(m, *(c + n * .015), R * 1.34, cell, mark, n, u)
        cyl(m, (x0, yb, zb), (x1, yb, zb), .03, None, 5, 'bamboo'); [cyl(m, (x, yb, zb), (x, 0, zb + .10), .012, None, 3, 'cloth', 'soot', False) for x in (x0 + .05, x1 - .05)]
def board(m, q, x, y, z, cells, pal='soot', ink='gold', s=.86):
    """a sign with its own little roof, standing on the eaves"""
    if q > 1: return
    w = s * len(cells) + .36; box(m, x - w / 2, y, z - .07, x + w / 2, y + s + .26, z + .07, 'beam', pal); [bar(m, V(x - w / 2, 0, z + .07), V(1, 0, 0), V(0, 0, 1), a, b, y + c, y + d, .03, 'metal', 'gold') for a, b, c, d in ((0, w, 0, .05), (0, w, s + .21, s + .26), (0, .05, 0, s + .26), (w - .05, w, 0, s + .26))]
    [label(m, x + (i - (len(cells) - 1) / 2) * s, y + s / 2 + .13, z + e * .078, s * .92, c, ink, V(0, 0, e)) for e in (1, -1) for i, c in enumerate(cells if e > 0 else cells[::-1])]; t, _ = roof(max(q, 1), w + .5, .9, .5, 'kiri', 'sangawara', ov=.3, ovx=.15, rw=.18, rh=.18, hafu=None, deco=False); m.put(t, x, y + s + .24, z); [box(m, x + k * (w / 2 - .1) - .05, y - .7, z - .05, x + k * (w / 2 - .1) + .05, y, z + .05, 'beam', 'soot') for k in (-1, 1)]
@model('oodana', (14.8, 14), [(-5, 2.3, 7, 1.1), (0, 2.3, 7, 1.2), (5, 2.3, 7, 1.1)], hero=1)
def oodana(q):
    """a great draper's: sixteen metres of open front, sun cloths to the street, its name on the roof"""
    m = machiya(q, 8, 11.2, True, 'ooododoo', 'mmmhhmmm', wall='shikkui', h1=3.25, h2=2.7, pitch=.52, heavy=True, udatsu=True, lamp=0, side='w', c=.18); y = .32 + 3.25 - .45
    for x0, x1 in ((-7.1, -4.9), (-4.6, -2.4), (2.4, 4.6), (4.9, 7.1)): shade(m, q, x0, x1, y, .55, 6.86, 7.72, 'navy', (1, 0))
    board(m, q, 0, 4.0, 6.35, [(0, 0), (1, 0)]); [chochin(m, q, s * 1.75, 2.45, 6.95, .30, 'daikon') for s in (-1, 1)]; return m
@model('oodana_b', (14.8, 14), [(-5, 2.3, 7, 1.1), (0, 2.3, 7, 1.2), (5, 2.3, 7, 1.1)], hero=1)
def oodana_b(q):
    """a shipper and money changer: black plaster walls a foot thick, bales and casks stacked before the door"""
    m = machiya(q, 8, 11.2, True, 'kkoddokk', 'wwwwwwww', wall='shikkui', wpal='soot', h1=3.25, h2=2.9, pitch=.56, heavy=True, udatsu=False, lamp=0, side='w', c=.20); z = 5.6; y = .32 + 3.25
    if q < 2:
        for x in (-5.0, -1.7, 1.7, 5.0):                                             # thick shutters, folded back like the doors of a safe
            box(m, x - .62, y + .85, z, x + .62, y + 2.25, z + .10, 'shikkui', 'soot'); panel(m, V(x, 0, z), V(1, 0, 0), V(0, 0, 1), -.42, .42, y + 1.0, y + 2.1, .115, 'koshi', 'dark', uv=(.1, .1, .7, .8))
            for s in (-1, 1): t = Mesh(); box(t, 0, 0, 0, .52, 1.30, .17, 'shikkui', 'soot'); box(t, .05, .05, .17, .47, 1.25, .22, 'shikkui', 'soot'); m.put(t, x + s * .60 + (-.12 if s < 0 else 0), y + .90, z + .10 if s > 0 else z + .10, -.55 if s > 0 else np.pi + .55)
        chochin(m, q, -2.0, 2.45, 6.95, .30, 'daikon'); chochin(m, q, 2.0, 2.45, 6.95, .30, 'daikon'); board(m, q, 0, 4.05, 6.35, [(0, 2), (1, 2)], 'black')
        h = np.linspace(0, 1, 25 if q == 0 else 9); wd = .15 + .24 * np.abs(np.cos(h * np.pi)) ** .8 * (1 - .45 * np.abs(2 * h - 1) ** 6); yy = 2.72 - h * 1.05      # the weight of the changers, waisted like a cocoon
        for x in (-6.6, 6.6):
            for s in (1, -1): grid(m, np.stack([np.stack([x - wd * s, yy, 0 * h + 6.98 + .06 * s], -1), np.stack([x + wd * s, yy, 0 * h + 6.98 + .06 * s], -1)]), V(0, 0, s), np.stack([np.stack([-wd, yy], -1), np.stack([wd, yy], -1)]), 'beam', 'black'); grid(m, np.stack([np.stack([x + s * wd, yy, 0 * h + 7.04], -1), np.stack([x + s * wd, yy, 0 * h + 6.92], -1)]), V(s, 0, 0), np.zeros((2, len(h), 2)), 'metal', 'gold')
            cyl(m, (x, 2.70, 6.98), (x, 3.1, 6.98), .015, None, 4, 'metal', 'iron'); q == 0 and label(m, x, 2.20, 7.047, .40, (0, 2), 'gold')
        tawara(m, -5.2, z + .75, 0, 0, q, 5, 3); goods(m, q, 3.9, z + .72, 'sake', 3)
    return m
@model('tensuioke', (1.7, 1.2))
def tensuioke(q):
    """rain water kept for a fire: one great tub, a pyramid of pails, a small roof"""
    m = Mesh(); barrel(m, 0, 0, .58, .95, 0, q, 'tea'); [barrel(m, x, 0, .17, .26, y, max(q, 0) if q < 2 else 2, 'sugi') for y, X in ((.97, (-.38, 0, .38)), (1.24, (-.19, .19)), (1.51, (0,))) for x in X] if q < 2 else box(m, -.4, .95, -.17, .4, 1.6, .17, 'planks', 'sugi', taper=.1)
    t, _ = roof(max(q, 1), 1.7, 1.2, .5, 'kiri', 'itabuki', ov=.3, ovx=.15, rw=.12, rh=.12, hafu=None, deco=False); m.put(t, 0, 1.84, 0); [box(m, s * .66 - .035, 0, -.035, s * .66 + .035, 1.95, .035, 'beam', 'dark', faces='xXzZ', grain='y') for s in (-1, 1)]; return m

# ---------------------------------------------------------------- the pastures
@model('umasaku', (3.64, .4))
def umasaku(q):
    """a length of paddock fence: peeled poles tied to posts"""
    m = Mesh(); L = 1.82; n = (9, 5, 3)[q]; g = np.random.default_rng(5); [cyl(m, (x, -.5, 0), (x + g.normal(0, .015), 1.42, g.normal(0, .015)), .085, .070, n, 'beam', 'tea') for x in (-L, 0)]; [cyl(m, (-L - .06, y + g.normal(0, .02), .10 * s), (L + .06, y + g.normal(0, .02), .10 * s), .052, None, n, 'beam', p, q == 0) for y, s, p in ((.48, 1, 'ochre'), (.86, 1, 'tea'), (1.24, 1, 'ochre'))]
    if q == 0: [lathe(m, [(.100, -.05), (.118, 0), (.100, .05)], 9, (x, y, .02), 'straw', 'tea') for x in (-L, 0) for y in (.48, .86, 1.24)]
    return m
@model('hoshikusa', (2.8, 2.8))
def hoshikusa(q):
    """a rick of hay round its pole"""
    m = Mesh(); n = (26, 12, 7)[q]; a = np.linspace(0, TAU, n + 1); g = np.random.default_rng(8); w = 1 + .07 * np.cos(a * 3 + 1) + .04 * np.cos(a * 7 + 2); pr = [(1.12, -.1), (1.26, .35), (1.24, .95), (1.02, 1.55), (.66, 2.05), (.26, 2.45), (.07, 2.62)] if q < 2 else [(1.1, -.1), (1.25, .8), (.9, 1.7), (.07, 2.62)]
    P = np.stack([np.stack([np.cos(a) * r * w, 0 * a + y + .05 * np.cos(a * 5 + y * 3), np.sin(a) * r * w], -1) for r, y in pr]); d = np.gradient(np.array(pr), axis=0); N = np.stack([np.stack([np.cos(a) * e[1], 0 * a - e[0], np.sin(a) * e[1]], -1) for e in d]); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(np.array(pr), axis=0).T))]); grid(m, P, unit(N), np.stack([np.stack([a * 1.1, 0 * a - l], -1) for l in L]), 'thatch', 'straw')
    cyl(m, (0, 2.3, 0), (.04, 3.15, 0), .05, .04, 6, 'beam', 'tea'); q < 2 and [lathe(m, [(r + .02, -.05), (r + .06, 0), (r + .02, .05)], n, (0, y, 0), 'straw', 'tea') for r, y in ((.34, 2.38),)]; return m
@model('mizubune', (2.6, .9))
def mizubune(q):
    """a drinking trough cut from one log"""
    m = Mesh(); box(m, -1.2, .12, -.32, 1.2, .62, .32, 'planks', 'tea', faces='xXzZ'); [quad(m, *p, 'planks', 'soot', n=nn) for p, nn in ((((-1.12, .3, -.24), (1.12, .3, -.24), (1.12, .62, -.24), (-1.12, .62, -.24)), V(0, 0, 1)), (((1.12, .3, .24), (-1.12, .3, .24), (-1.12, .62, .24), (1.12, .62, .24)), V(0, 0, -1)))]
    [quad(m, (-1.2, .62, z0), (1.2, .62, z0), (1.2, .62, z1), (-1.2, .62, z1), 'planks', 'tea', n=UP) for z0, z1 in ((.32, .24), (-.24, -.32))]; [quad(m, (x0, .62, .24), (x1, .62, .24), (x1, .62, -.24), (x0, .62, -.24), 'planks', 'tea', n=UP) for x0, x1 in ((-1.2, -1.12), (1.12, 1.2))]; quad(m, (-1.12, .52, .24), (1.12, .52, .24), (1.12, .52, -.24), (-1.12, .52, -.24), 'paint', 'water', n=UP, flag=110); [box(m, x - .1, -.1, -.38, x + .1, .14, .38, 'beam', 'dark') for x in (-.8, .8)]; return m
@model('yabumato', (1, .8))
def yabumato(q):
    """the target of the mounted archers: a square board set on its corner, ringed in colours, with a paper streamer"""
    m = Mesh(); cyl(m, (0, -.5, -.05), (0, 2.35, -.05), .05, None, 8 if q == 0 else 4, 'bamboo'); s = .40
    for e in (1, -1): quad(m, (0, 1.95 - s * 1.41, e * .012), (s * 1.41 * e, 1.95, e * .012), (0, 1.95 + s * 1.41, e * .012), (-s * 1.41 * e, 1.95, e * .012), 'planks', 'daikon', n=V(0, 0, e))
    n = 24 if q == 0 else 10
    for i, (r, p) in enumerate(((.36, 'deepred'), (.29, 'daikon'), (.22, 'gold'), (.15, 'indigo'), (.075, 'white'))): a = np.arange(n) * TAU / n; m.add(np.vstack([[0, 1.95, .016 + i * .004], np.stack([np.cos(a) * r, 1.95 + np.sin(a) * r, 0 * a + .016 + i * .004], -1)]), V(0, 0, 1), np.zeros((n + 1, 2)), [(0, j + 1, (j + 1) % n + 1) for j in range(n)], 'paint', p)
    if q < 2: [quad(m, (x - .05, .95, .03), (x + .05, .95, .03), (x + .05, 1.42, .02), (x - .05, 1.42, .02), 'cloth', 'white', n=V(0, 0, 1), flag=40) for x in (-.09, .09)]
    return m
