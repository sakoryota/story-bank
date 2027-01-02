"""What waits on the quay and behind the houses: firewood, logs, sawn timber, rice, casks of sake, bales of cotton. Every load shows what it is from the air as well: straw on top, pale wood where it was cut."""
from jp import *
from models_town import cart, crate, kouri, tawara, tied
from models_wares import label
MODELS = {}
def model(name, foot=(2, 2), **k):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, **k); return f
    return deco
TAU = 2 * np.pi
def cover(m, x0, x1, z0, z1, top, sag=.05, hang=.20, q=0, pal='none', seed=1):
    """straw matting thrown over a load, sinking between whatever holds it up, and two split canes to keep the wind out of it. top(x, z): how high the load stands"""
    g = np.random.default_rng(seed); nx, nz = ((22, 14), (9, 7), (3, 4))[q]; u, v = np.linspace(0, 1, nx + 1), np.linspace(0, 1, nz + 1); X = x0 - .10 + (x1 - x0 + .20) * u[None] + .02 * np.sin(v[:, None] * 9 + 1); Z = z0 - .08 + (z1 - z0 + .16) * v[:, None] + .025 * np.sin(u[None] * 11); e = np.maximum(np.maximum(z0 - Z, Z - z1), 0) / .08
    Y = top(X, Z) + .03 - sag * np.sin(u[None] * TAU * 2.5 + 1) ** 2 * (1 - e) - hang * np.clip(e, 0, 1) - .04 * np.maximum(np.maximum(x0 - X, X - x1), 0) / .1; P = np.stack([X + 0 * Y, Y, Z + 0 * Y], -1); N = -np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9; N *= np.sign(N[..., 1:2] + 1e-6)
    U = np.stack([(Z - z0) + 0 * Y, (X - x0) + 0 * Y], -1); grid(m, P, N, U, 'straw', pal)
    if q < 2:
        for k in (.27, .74): i = int(k * nz); a, b = P[i, 0], P[i, -1]; cyl(m, a + V(-.10, .03, 0), b + V(.10, .03, 0), .020, .016, 6 if q == 0 else 4, 'bamboo', 'straw')
def split(m, x, y, z, r, L, k, g, q):
    """one split billet lying along z: bark on the round side, pale wood where the axe went"""
    a = g.random() * TAU + np.arange(k) * TAU / k + g.random(k) * .5; w = r * (.88 + .22 * g.random()); R = np.stack([x + np.cos(a) * w, y + np.sin(a) * w * .92, 0 * a + z], -1); bark = int(g.integers(0, k))
    for i in range(k): j = (i + 1) % k; t = (a[i] + (a[j] if j else a[j] + TAU)) / 2; quad(m, R[i] + V(0, 0, L), R[j] + V(0, 0, L), R[j] - V(0, 0, L), R[i] - V(0, 0, L), *(('beam', 'kuri') if i == bark else ('shiraki', ('kinu', 'slab3', 'none')[int(g.integers(0, 3))])), n=unit(V(np.cos(t), np.sin(t), 0)))
    for s in (-1, 1): m.add(R + V(0, 0, L * s), V(0, 0, s), (R[:, :2] - [x, y]), [(0, i, i + 1) for i in range(1, k - 1)], 'shiraki', ('kinu', 'none', 'none', 'slab3')[int(g.integers(0, 4))])
@model('takigi', (3.1, 1.3))
def takigi(q):
    """a cord of split firewood between stakes, matted over against the rain"""
    m = Mesh(); g = np.random.default_rng(5); H = lambda x: 1.06 + .07 * np.sin(x * 2.1 + .4) - .10 * np.abs(x / 1.4) ** 3
    if q == 2:                                                                  # from afar: the cut ends of the billets, pale and brown, with the dark between them
        box(m, -1.38, 0, -.35, 1.38, .98, .35, 'beam', 'kage', faces='xXzZ')
        for s in (-1, 1):
            for j in range(4):
                for i in range(10):
                    x, y, a, b = -1.25 + .277 * i + .06 * (j & 1) + .03 * g.normal(), .13 + .245 * j, .118 * g.uniform(.80, 1.08), .112 * g.uniform(.80, 1.05)
                    if y + b < H(x) - .06: quad(m, *(V(x + u * a, y + v * b, .37 * s) for u, v in ((-1, -.7), (.6, -1), (1, .8), (-.7, 1))), 'shiraki', ('kinu', 'none', 'slab3', 'ashi', 'kuri')[int(g.integers(0, 5))], n=V(0, 0, s))
        cover(m, -1.36, 1.36, -.40, .40, lambda x, z: H(x), 0, .22, 2); return m
    for x in (-1.44, 1.44): [cyl(m, (x, 0, s * .27), (x * 1.01, 1.42 - .1 * (s > 0), s * .29), .040, .034, 7 if q == 0 else 4, 'beam', 'ashi') for s in (-1, 1)]
    r = (.085, .15)[q]; y = r
    while y < 1.06:
        x = -1.38 + r * (1 + g.random() * .5)
        while x < 1.38 - r * .6:
            if y < H(x) - r * .3: split(m, x, y, .035 * (g.random() - .5), r, .36 + .03 * g.random(), int(g.integers(3, 6)) if q == 0 else 5, g, q)
            x += r * (1.72 + .22 * g.random())
        y += r * 1.62
    cover(m, -1.36, 1.36, -.40, .40, lambda x, z: H(x) + .02, .03, .22, q); return m
@model('makiwari', (2.6, 2.0))
def makiwari(q):
    """where wood is being split: a block with the axe left in it, billets lying as they fell"""
    m = Mesh(); g = np.random.default_rng(8); n = (16, 9, 6)[q]; cyl(m, (.55, 0, .1), (.55, .42, .1), .27, .25, n, 'thatch', 'sugi', False); cyl(m, (.55, .418, .1), (.55, .42, .1), .25, .25, n, 'shiraki', 'tsuki')
    if q < 2: cyl(m, (.62, .50, .02), (1.15, .78, .42), .017, .021, 7, 'shiraki', 'straw'); box(m, .50, .40, -.05, .64, .56, .02, 'metal', 'iron')
    for i in range((34, 14, 0)[q]): u = g.random(); a = g.random() * TAU; t = Mesh(); split(t, 0, .07, 0, (.075, .10)[q], .19, 4 if q == 0 else 3, g, q); m.put(t, -.35 + .62 * np.cos(a) * u ** .5 + .10 * (i % 3), .0 + max(0, .20 - .30 * u) * (i % 3), .05 + .62 * np.sin(a) * u ** .5, g.random() * TAU)
    if q == 2: lathe(m, [(.62, 0), (.40, .20), (.02, .26)], 7, (-.35, 0, .05), 'shiraki', 'kinu')
    return m
@model('kagari', (1.1, 1.1), lights=[[0., 1.42, 0., .85]])
def kagari(q):
    """a brazier for the night: three legs of iron that cross under a basket of iron bands, and split pine standing in it. What glows between the bands glows only where somebody has lit it"""
    m = Mesh(); g = np.random.default_rng(4); n = (7, 4, 3)[q]; H = 1.02; R = lambda y: .155 + .46 * (y - H) ** .8 if y > H else .155
    for i in range(3): a = TAU * i / 3 + .3; c, s = np.cos(a), np.sin(a); cyl(m, (c * .43, -.10, s * .43), (-c * .165, H + .02, -s * .165), .019, .016, n, 'metal', 'iron', False)
    ring = lambda y, r, t, k: [cyl(m, (r * np.cos(TAU * i / k), y, r * np.sin(TAU * i / k)), (r * np.cos(TAU * (i + 1) / k), y, r * np.sin(TAU * (i + 1) / k)), t, t, n - 2 if q == 0 else 3, 'metal', 'iron', False) for i in range(k)]
    [ring(y, R(y), .012, (18, 9, 6)[q]) for y in ((H, H + .17, H + .36) if q < 2 else (H + .36,))]; ring(.46, .125, .011, (14, 7, 5)[q])
    for i in range((11, 9, 5)[q]):
        a = TAU * i / (11, 9, 5)[q]; Y = [H, H + .09, H + .20, H + .41 + .03 * (i & 1)] if q == 0 else [H, H + .40]
        for y0, y1 in zip(Y, Y[1:]): cyl(m, (R(y0) * np.cos(a), y0, R(y0) * np.sin(a)), (R(y1) * np.cos(a), y1, R(y1) * np.sin(a)), .010, .010, 4 if q == 0 else 3, 'metal', 'iron', False)
    cyl(m, (0, H + .01, 0), (0, H + .03, 0), .155, .155, (14, 8, 5)[q], 'metal', 'soot')
    for i in range((9, 6, 3)[q]):
        a = TAU * (i * .382) + .4; r0, r1 = .05 + .05 * g.random(), .13 + .16 * g.random(); b = a + g.uniform(-.7, .7); y = H + .40 + .20 * g.random(); w = .034 + .014 * g.random()
        cyl(m, (r0 * np.cos(a), H + .03, r0 * np.sin(a)), (r1 * np.cos(b), y, r1 * np.sin(b)), w, w * .86, 5 if q == 0 else 4, 'shiraki', ('kuri', 'soot', 'tea')[i % 3])
    k = (9, 6, 4)[q]; [quad(m, (0, H + .24, 0), (.20 * np.cos(TAU * i / k), H + .17, .20 * np.sin(TAU * i / k)), (.20 * np.cos(TAU * (i + .5) / k), H + .19, .20 * np.sin(TAU * (i + .5) / k)), (.20 * np.cos(TAU * (i + 1) / k), H + .17, .20 * np.sin(TAU * (i + 1) / k)), 'cloth', 'glow', n=UP, flag=220) for i in range(k)]
    return m
def log(m, a, b, r0, r1, n, bark, g, q, pal='none'):
    """a trunk with its ends sawn off: rings and a darker heart"""
    a, b = V(*a), V(*b); ax = unit(b - a); t = unit(np.cross(ax, UP)); w = np.cross(ax, t); e = np.linspace(0, TAU, n + 1); L = np.linalg.norm(b - a); s = np.linspace(0, 1, (15, 5, 2)[q]); ph = g.random(6) * TAU
    K = np.minimum(1, np.minimum(s, 1 - s) * 14)[:, None]; r = (r0 + (r1 - r0) * s)[:, None] * (1 + K * ((.030 if bark else .010) * np.sin(3 * e[None] + ph[0] + 2.2 * s[:, None]) + (.022 if bark else .006) * np.sin(5 * e[None] - 9 * s[:, None] + ph[1]))) + (.012 * K * g.random((len(s), n + 1)) if bark and q == 0 else 0); r[:, -1] = r[:, 0]; d = np.cos(e)[:, None] * t + np.sin(e)[:, None] * w; bow = .05 * np.sin(np.pi * s) * (g.random() - .5)
    if q == 0 and not bark:                                                     # where the branches were taken off
        for k in range(5): i, j = int(g.integers(1, len(s) - 1)), int(g.integers(0, n)); r[i, j] += .012; r[i, -1] = r[i, 0]
    P = a + (ax * L) * s[:, None, None] + d[None] * r[..., None] + UP * bow[:, None, None]; N = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)); N[:, -1] = N[:, 0] = N[:, 0] + N[:, -1]; N = unit(N); N *= np.sign((N * d[None]).sum(-1, keepdims=True)); u = np.broadcast_to(e * r0, P.shape[:2]); v = np.broadcast_to(L * s[:, None], P.shape[:2]); grid(m, P, N, np.stack([u, v] if bark else [v, u], -1), 'thatch' if bark else 'shiraki', ('sugi', 'tsuki')[int(g.integers(0, 2))] if bark else pal)
    for p, r, s in ((a, r0, -1), (b, r1, 1)):
        R = np.array(((1., .87, .62, .30, .02) if q == 0 else (1., .5, .02))) * r; pals = ('kinu', 'none', 'kinu', 'tsuki') if q == 0 else ('none', 'kinu')
        for i in range(len(R) - 1): P = np.stack([p + (np.cos(e)[:, None] * t + np.sin(e)[:, None] * w) * k for k in R[i:i + 2]]); grid(m, P, np.broadcast_to(ax * s, P.shape), np.stack([np.stack([np.cos(e) * k, np.sin(e) * k], -1) for k in R[i:i + 2]]), 'shiraki', pals[i])
@model('zaimoku', (5.8, 2.6))
def zaimoku(q):
    """cedar down from the hills: logs on two bearers, some still in their bark, wedged so that they do not roll"""
    m = Mesh(); g = np.random.default_rng(3); n = (16, 8, 5)[q]; [cyl(m, (x, .07, -1.15), (x, .07, 1.15), .075, None, 6 if q < 2 else 4, 'beam', 'ashi') for x in (-1.7, 1.6)]; r = .235
    for j, k in enumerate((4, 3, 2)):
        for i in range(k): z = (i - (k - 1) / 2) * r * 2.04; y = .145 + r + j * r * 1.76; d = .24 * (g.random() - .5); s = 1 if g.random() < .5 else -1; log(m, (-2.65 * s + d, y, z), (2.55 * s + d, y, z + .03), r * 1.0, r * (.84 + .08 * g.random()), n, g.random() < .60, g, q, ('none', 'kinu', 'slab3')[(i + j) % 3])
    if q < 2: [box(m, x - .05, .14, s * .99 - .05, x + .05, .34, s * .99 + .05, 'shiraki', 'slab') for x in (-1.7, 1.6) for s in (-1, 1)]
    return m
@model('itazai', (4.4, 1.7))
def itazai(q):
    """sawn boards drying: layers kept apart by laths, the ends all at different lengths"""
    m = Mesh(); g = np.random.default_rng(6); [box(m, x - .07, 0, -.72, x + .07, .13, .72, 'beam', 'ashi') for x in (-1.4, 0, 1.4)]; y = .13
    if q == 2:
        box(m, -1.72, .13, -.66, 1.72, .70, .66, 'beam', 'kage', faces='xXzZ')
        for j in range(4): a, b = .22 * g.random(2); [box(m, -1.95 + a + .06 * k, .15 + .15 * j, -.70 + .355 * k, 1.95 - b - .05 * k, .25 + .15 * j, -.36 + .355 * k, 'shiraki', ('none', 'kinu', 'slab3', 'ashi')[(j + k) % 4], faces='xXzZY' if j == 3 else 'xXzZ') for k in (range(4) if j == 3 else (0, 3))]
        return m
    for j in range(7):
        h = .055; z = -.70
        while z < .60: w = .26 + .10 * g.random(); a, b = g.random() * .22, g.random() * .22; box(m, -1.95 + a, y, z, 1.95 - b, y + h, min(.72, z + w - .012), 'shiraki', ('none', 'kinu', 'slab3', 'kinu', 'none')[int(g.integers(0, 5))]); z += w
        y += h
        [box(m, x - .02, y, -.70, x + .02, y + .030, .70, 'shiraki', 'slab', faces='xXzZ') for x in (-1.4, 0, 1.4)]; y += .030
    if q == 0: [box(m, -1.7 + .3 * i, y, -.3 + .21 * i, 1.5 - .4 * i, y + .05, -.12 + .21 * i, 'shiraki', 'tsuki') for i in range(3)]
    return m
@model('tawarayama', (4.2, 1.9))
def tawarayama(q):
    """the year's rice as it is counted: bales in a stepped heap, a tally board stuck in front"""
    m = Mesh(); box(m, -2.0, 0, -.86, 2.0, .10, .86, 'planks', 'tea'); [tawara(m, 0, s * .41, .10, 0, q, 8, 4 - (s > 0)) for s in (-1, 1)]
    if q < 2: box(m, 1.72, .10, .90, 1.78, 1.05, .94, 'shiraki', 'none'); box(m, 1.62, .80, .935, 1.88, 1.18, .96, 'shiraki', 'none'); label(m, 1.75, 1.0, .963, .22, (3, 1))
    return m
@model('momen', (3.2, 2.2))
def momen(q):
    """cotton pressed into bales and sewn into matting, roped both ways, the house's sign brushed on"""
    m = Mesh(); g = np.random.default_rng(2); n = (28, 12, 8)[q]
    for i, (x, z, y, r) in enumerate(((-1.02, -.45, 0, .05), (.04, -.50, 0, -.04), (1.06, -.42, 0, .09), (-.50, -.45, .56, -.08), (.56, -.48, .56, .06), (-.70, .58, 0, .22), (.62, .62, 0, -.14))):
        t = Mesh(); lathe(t, [(.90, 0), (1.0, .09), (1.02, .28), (1.0, .47), (.90, .56), (.02, .575)], n, layer='straw', pal=('none', 'cream', 'cream')[i % 3], sq=6); t.xf((np.diag([.49, 1, .37]), V(0, 0, 0)))
        if q == 0: tied(t, .99, .578, .76, .015, (-.24, .24), (0.,)); [label(t, 0, .385 - .17 * j, .379, .165, (j, 0)) for j in range(2)]
        m.put(t, x, y, z, r)
    return m
@model('komodaru', (3.6, 1.2))
def komodaru(q):
    """casks of sake in their straw coats, three high on a stand, each with its maker's sign"""
    m = Mesh(); box(m, -1.75, 0, -.42, 1.75, .20, .42, 'planks', 'tea'); k = 0
    for j, n in enumerate((4, 3, 2)):
        for i in range(n):
            x = (i - (n - 1) / 2) * .82; y = .20 + j * .70; k += 1; t = Mesh()
            if q == 2: lathe(t, [(.33, 0), (.392, .30), (.33, .68), (.02, .685)], 7, layer='straw', pal=('cream', 'none')[k % 2]); box(t, -.17, .205, .30, .17, .475, .398, 'paint', ('cream', 'deepred', 'cream', 'navy')[k % 4], faces='Z'); m.put(t, x, y, 0, .08 * (k % 3 - 1)); continue
            lathe(t, [(.02, 0), (.33, 0), (.375, .06), (.392, .30), (.392, .42), (.375, .62), (.33, .68), (.02, .685)], 20 if q == 0 else 8, layer='straw', pal=('cream', 'none')[k % 2])
            if q == 0:
                for h in (.10, .16, .52, .58): lathe(t, [(.383, h - .018), (.401, h), (.383, h + .018)], 20, layer='straw', pal='tea')
                [tied(t, .79, .69, .79, .013, (d,), ()) for d in (-.235, .235)]
            a = np.linspace(-.52, .52, 7); P = np.stack([np.stack([.396 * np.sin(a), np.full(7, h), .396 * np.cos(a)], -1) for h in (.205, .475)]); grid(t, P, np.stack([np.sin(a), 0 * a, np.cos(a)], -1), np.stack([np.stack([a, 0 * a + h], -1) for h in (0, .3)]), 'paint', ('cream', 'deepred', 'cream', 'navy')[k % 4]); label(t, 0, .34, .404, .24, (0, 1), ('black', 'cream', 'deepred', 'cream')[k % 4]); m.put(t, x, y, 0, .08 * (k % 3 - 1))
    return m
