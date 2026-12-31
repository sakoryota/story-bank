"""Market day. Six ways of setting up shop for a morning: barked poles lashed with straw rope, a roof of whatever was at hand, the goods low down on boards and mats.
No two are of a height or a width; cloth is what a dyer sold to everybody: indigo, persimmon juice, or none at all."""
from jp import *
from models_town import barrel, basket, chochin, goods, tawara
import figures as F
MODELS = {}
def model(name, foot=(3.6, 2.6), lights=((0, 1.9, 1, .7),), **k):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, lights=[list(map(float, l)) for l in lights], **k); return f
    return deco
TAU = 2 * np.pi
def pole(m, a, b, r=.045, q=0, pal='ashi', layer='beam'): cyl(m, a, b, r, r * .88, (8, 5, 3)[q], layer, pal, q == 0)
def lash(m, p, r, q, ax=0):
    """a few turns of straw rope where two poles cross"""
    if q: return
    d = V(*np.eye(3)[ax]) * .035; p = V(*p); cyl(m, tuple(p - d), tuple(p + d), r, None, 7, 'straw', 'ashi')
class Slope:
    """the plane of a roof from its back edge (zb, hb) to its front edge (zf, hf); at(x, s, h): s metres down it, h above it"""
    def __init__(s, zb, hb, zf, hf): s.o = V(0, hb, zb); e = V(0, hf - hb, zf - zb); s.L = float(np.linalg.norm(e)); s.d = e / s.L; s.n = V(0, s.d[2], -s.d[1])
    def at(s, x, k, h=0.): return V(x, 0, 0) + s.o + s.d * k + s.n * h
def frame(m, q, W, S, r=.045, lean=.05, mid=False):
    """four poles, or six, that go on a little past the roof, and what is tied across them"""
    for x in ((-W / 2 + .10, 0, W / 2 - .10) if mid else (-W / 2 + .10, W / 2 - .10)):
        for k, e in ((.12, -1), (S.L - .16, 1)):
            if mid and x == 0 and e < 0: continue
            p = S.at(x, k, .03); pole(m, (x + lean * np.sign(x), -.3, p[2] + .03 * e), tuple(p + V(0, .07, 0)), r, q); lash(m, p - V(0, .07, 0), r * 1.32, q, 1)
    for k in (.12, S.L - .16): a = S.at(-W / 2 - .12, k, -.045); b = S.at(W / 2 + .12, k, -.045); pole(m, tuple(a), tuple(b), .034, q)
    if q < 2: [pole(m, tuple(S.at(x, -.04, -.012)), tuple(S.at(x, S.L + .05, -.012)), .026, q) for x in np.linspace(-W / 2 + .10, W / 2 - .10, 3 if W < 4 else 5)]
def boards(m, q, W, S, seed):
    """old boards laid down the slope, no two of a length, held by poles and stones"""
    g = np.random.default_rng(seed); n = max(3, int(round(W / .27))) if q == 0 else (6, 3)[q - 1]; X = np.linspace(-W / 2, W / 2, n + 1); X[1:-1] += g.uniform(-.03, .03, n - 1); P = ('slab', 'none', 'grey', 'slab3', 'stone', 'ashi', 'slab2')
    for i, (a, b) in enumerate(zip(X, X[1:])):
        k0, k1, h, p = g.uniform(-.16, -.02), S.L + g.uniform(.02, .20), .014 * (i % 2) + .006 * g.random(), P[int(g.integers(0, 7))]; a, b = a + .003, b - .003 + (.02 if i % 2 else 0); T = [S.at(x, k, h + .018) for x, k in ((a, k1), (b, k1), (b, k0), (a, k0))]; B = [S.at(x, k, h) for x, k in ((a, k1), (b, k1), (b, k0), (a, k0))]
        quad(m, *T, 'planks', p, n=S.n); quad(m, B[1], B[0], B[3], B[2], 'planks', 'tea', n=-S.n)
        if q == 0: quad(m, B[0], B[1], T[1], T[0], 'planks', p, n=S.d); quad(m, B[3], B[0], T[0], T[3], 'planks', p, n=V(-1, 0, 0)); quad(m, B[1], B[2], T[2], T[1], 'planks', p, n=V(1, 0, 0))
    for k in (S.L * .20, S.L * .80):
        pole(m, tuple(S.at(-W / 2 - .07, k, .062)), tuple(S.at(W / 2 + .07, k, .062)), .027, min(q, 1), 'michi', 'bamboo')
        if q < 2:
            for x in np.arange(-W / 2 + .35, W / 2 - .2, .72): r = g.uniform(.075, .120); c = S.at(x + g.uniform(-.14, .14), k + .11 * (1 if k < S.L / 2 else -1), .05); lathe(m, [(.01, -.05), (r * .92, -.03), (r, .02), (r * .80, .06), (r * .30, .085), (.002, .088)], 8 if q == 0 else 5, tuple(c), 'ishi', ('none', 'ashi', 'stone')[int(g.integers(0, 3))])
def sheet_(m, P, layer, pal, U, flag=0):
    """a thin thing seen from both sides"""
    N = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)); N = unit(N); N = N * np.sign(N[..., 1:2] + .3 * N[..., 2:3] + 1e-6); [grid(m, P + N * .003 * s, N * s, U, layer, pal, flag) for s in (1, -1)]
def mats(m, q, W, S, seed, hang=.24):
    """straw mats thrown over the poles side by side, sinking between them, their ends hanging over the front"""
    g = np.random.default_rng(seed); n = int(round(W / .82)); c, r = ((7, 17), (3, 6), (2, 3))[q]; w = W / n
    for i in range(n):
        u, k = np.meshgrid(np.linspace(-.5, .5, c), np.linspace(-.10 - .08 * g.random(), S.L + hang * g.uniform(.7, 1.25), r)); x = (i + .5) * w - W / 2 + u * w * 1.17 + .03 * np.sin(k * 2.3 + i) + (k - S.L / 2) * g.normal(0, .012); over = np.maximum(k - S.L, 0); on = np.minimum(k, S.L)
        h = .030 + .016 * (i % 2) - .055 * np.abs(np.sin(np.pi * on / S.L * 2)) * (k < S.L) + .012 * np.sin(x * 9 + i) * np.minimum(1, over * 6 + .3); P = S.o + S.d * on[..., None] + S.n * h[..., None]; P[..., 0] = x; P[..., 1] -= over * .97; P[..., 2] += .05 * np.minimum(1, over * 9) + over * .10
        sheet_(m, P, 'straw', ('ashi', 'slab3', 'tsuki', 'stone')[int(g.integers(0, 4))], np.stack([x + i * .37, k + i * .21], -1))
def awning(m, q, W, S, pal, sag=.20, bow=.11):
    """a cloth tied at its four corners. Nothing holds up its edges, so they hang in bows, and its middle hangs lowest"""
    c, r = ((25, 15), (9, 5), (5, 3))[q]; X, K = np.meshgrid(np.linspace(-1, 1, c), np.linspace(0, 1, r)); e = 1 - X * X; z = np.sin(np.pi * K); d = sag * z * (.35 + .65 * e) + bow * e * (.35 + .65 * K) + .010 * np.sin(X * 23 + K * 7) * (1 - e) * (q == 0); k = K * S.L + np.where(K > .5, -1, 1) * .07 * e * np.abs(2 * K - 1); x = X * W / 2 * (1 - .035 * z)
    P = S.o + S.d * k[..., None]; P = P + V(0, 1, 0) * (.06 - d[..., None]); P[..., 0] = x; f = (1 + 7 * e * z).astype(int).ravel(); sheet_(m, P, 'cloth', pal, np.stack([x, k], -1), f)
    if q == 0: [cyl(m, (s * W / 2, *(S.at(0, t * S.L, .06)[1:])), (s * (W / 2 + .10), *(S.at(0, t * S.L + (.06 if t else -.06), .07)[1:])), .007, None, 4, 'straw', 'straw', False) for s in (-1, 1) for t in (0, 1)]
def reeds(m, q, a, b, c, d, seed=0, ties=5):
    """a blind of reeds laid side by side and tied: a, b along its foot, c, d along its head, the reeds running from foot to head. Their tips are not cut even"""
    a, b, c, d = (V(*p) for p in (a, b, c, d)); w, h = np.linalg.norm(b - a), np.linalg.norm(d - a); n = unit(np.cross(b - a, d - a)); o = seed * .31
    quad(m, a, b, c, d, 'bamboo', 'michi', (o, 0, o + w / 2 * 2.7, h / 2), n=n); quad(m, b - n * .012, a - n * .012, d - n * .012, c - n * .012, 'bamboo', 'none', (o, 0, o + w / 2 * 2.7, h / 2), n=-n)
    if q: return
    g = np.random.default_rng(seed); at = lambda u, v, e=0.: (a + (b - a) * u) * (1 - v) + (d + (c - d) * u) * v + n * e
    for v in np.linspace(.07, .93, ties): [quad(m, at(0, v - .0035, s), at(1, v - .0035, s), at(1, v + .0035, s), at(0, v + .0035, s), 'straw', 'dark', n=n * np.sign(s)) for s in (.004, -.016)]
    for u in g.random(int(w * 26)):
        for v, s in ((1, 1), (0, -1)):
            if g.random() < .6: l = g.uniform(.02, .10) / h; p = at(u, v, -.006); cyl(m, tuple(p), tuple(at(u + g.normal(0, .004), v + s * l, -.006)), .0055, .004, 3, 'bamboo', 'michi', False)
def bench(m, q, x0, x1, z0, z1, y, n=3):
    """loose boards over two trestles"""
    [box(m, x - .04, 0, z0 + .06, x + .04, y - .03, z1 - .06, 'beam', 'ashi') for x in (x0 + .25, x1 - .25)]; Z = np.linspace(z0, z1, (n if q < 2 else 1) + 1)
    for i, (a, b) in enumerate(zip(Z, Z[1:])): box(m, x0 - .05 * (i % 2), y - .03, a + .004, x1 + .04 * ((i + 1) % 2), y, b - .004, 'planks', ('none', 'slab3', 'slab')[i % 3], grain='x')
def mat(m, q, x0, x1, z0, z1, pal='slab3'): box(m, x0, 0, z0, x1, .022, z1, 'straw', pal, faces='xXzZY')
def strung(m, q, x, y, z, n, pal='persim'):
    """persimmons peeled and strung up to dry"""
    if q > 1: return
    cyl(m, (x, y, z), (x, y - .10 * n - .05, z), .005, None, 3, 'straw', 'straw', False); [F.blob(m, (x + .012 * (-1) ** i, y - .10 * (i + 1), z), (.036, .046, .036), pal, n=7 if q == 0 else 4) for i in range(n)]
def fish(m, x, y, z, s, rot, pal='fish'):
    c, n = np.cos(rot), np.sin(rot); f = V(n, 0, c); r = V(c, 0, -n); p = V(x, y, z); F.blob(m, tuple(p), (.030 * s, .022 * s, .125 * s), pal, n=8, rot=np.stack([r, UP, f], 1)); F.blob(m, tuple(p - UP * .005 * s), (.026 * s, .014 * s, .115 * s), 'white', n=6, rot=np.stack([r, UP, f], 1)); t = p - f * .115 * s
    quad(m, t - r * .006 * s, t + r * .006 * s, t + r * .040 * s - f * .062 * s, t - r * .040 * s - f * .062 * s, 'paint', 'iron', n=UP)
def heap(m, q, x, z, r, h, fill): basket(m, x, z, r, h, 0, fill, q)

@model('stall_a')
def stall_a(q):
    """vegetables, under old boards"""
    m = Mesh(); S = Slope(-1.12, 2.58, 1.22, 2.06); W = 3.1; frame(m, q, W, S); boards(m, q, W + .3, S, 3); bench(m, q, -1.36, 1.30, -.06, .66, .44)
    [(quad(m, (x0 * s + .004, .02, -1.0), (x1 * s - .004, .02, -1.0), (x1 * s - .004, y, -1.0), (x0 * s + .004, y, -1.0), 'planks', p, n=V(0, 0, 1)), quad(m, (x1 * s - .004, .02, -1.02), (x0 * s + .004, .02, -1.02), (x0 * s + .004, y, -1.02), (x1 * s - .004, y, -1.02), 'planks', p, n=V(0, 0, -1))) for s in (1,) for x0, x1, y, p in ((-1.46, -1.05, 1.22, 'slab'), (-1.05, -.62, 1.30, 'grey'), (-.62, -.24, 1.20, 'none'), (-.24, .20, 1.27, 'slab3'), (.20, .60, 1.21, 'grey'), (.60, 1.02, 1.31, 'slab'), (1.02, 1.46, 1.23, 'none'))]
    if q < 2:
        for i, (x, f, r) in enumerate(((-1.02, 'daikon', .30), (-.36, 'leafy', .29), (.30, 'persim', .27), (.93, 'plum', .28))): basket(m, x, .30, r, .17, .44, f, q)
        for x, f, r in ((-1.12, 'leafy', .27), (.62, 'daikon', .26), (1.20, 'ochre', .23)): basket(m, x, 1.02, r, .19, 0, f, q)
        [strung(m, q, x, 2.0 - .02 * i, 1.03, n) for i, (x, n) in enumerate(((-1.30, 6), (-1.17, 7), (-1.03, 5)))]; chochin(m, q, 1.22, 1.66, 1.16, .17, 'cream', 1.3)
    return m
@model('stall_b')
def stall_b(q):
    """pots, under straw mats"""
    m = Mesh(); S = Slope(-1.10, 2.36, 1.10, 1.98); W = 2.8; frame(m, q, W, S, .040, -.04); mats(m, q, W + .24, S, 5); mat(m, q, -1.32, 1.32, -.30, 1.10); X, Y = np.meshgrid(np.linspace(-1.36, 1.30, (9, 4, 2)[q]), np.linspace(.12, 2.16, (7, 3, 2)[q]))
    sheet_(m, np.stack([X, Y, -1.02 + .03 * np.sin(X * 5 + Y) * (2.2 - Y)], -1), 'straw', 'slab3', np.stack([X, -Y], -1)); bench(m, q, -1.25, 1.15, -.86, -.42, .46, 2)
    if q < 2: goods(m, q, -1.0, .30, 'pots', 1); t = Mesh(); goods(t, q, -.85, .02, 'pots', 4); m.put(t, 0, .46, -.62, 0, .82); [barrel(m, x, z, .15, .30, .022, q, 'straw') for x, z in ((1.12, .85), (1.12, .48))]
    return m
@model('stall_c')
def stall_c(q):
    """cloth, under cloth"""
    m = Mesh(); S = Slope(-1.12, 2.16, 1.34, 2.50); W = 3.3; g = ('susu', 'indigo', 'kinu', 'bronze', 'grey')
    for s in (-1, 1): pole(m, (s * W / 2, -.3, -1.12), (s * W / 2, 2.30, -1.14), .038, q, 'michi', 'bamboo'); pole(m, (s * (W / 2 + .10), -.3, 1.10), (s * (W / 2 + .02), 2.72, 1.40), .038, q, 'michi', 'bamboo'); q < 2 and cyl(m, (s * (W / 2 + .02), 2.60, 1.38), (s * (W / 2 + .52), .02, 1.22), .007, None, 3, 'straw', 'straw', False)
    pole(m, (-W / 2 - .1, 2.13, -1.12), (W / 2 + .1, 2.13, -1.12), .032, q, 'michi', 'bamboo'); awning(m, q, W, S, 'accent')
    pole(m, (-1.45, 1.80, -.92), (1.45, 1.80, -.92), .020, q, 'michi', 'bamboo'); [pole(m, (s * 1.42, 0, -.92), (s * 1.42, 1.86, -.92), .026, q, 'michi', 'bamboo') for s in (-1, 1)]
    for i, p in enumerate(g):
        u, v = np.meshgrid(np.linspace(0, .46, (7, 3, 2)[q]), np.linspace(0, 1, (9, 3, 2)[q])); x = -1.32 + i * .545 + u; y = 1.83 - v * (1.22 - .14 * (i * 3 % 5) / 4); sheet_(m, np.stack([x, y, -.90 + .022 * np.sin(u * 27 + i) * v], -1), 'cloth', p, np.stack([u, v], -1), (v * 8).astype(int).ravel())
    mat(m, q, -1.42, 1.42, -.42, 1.02)
    if q < 2: goods(m, q, -1.05, .30, 'cloth', 2)
    if q == 0: [cyl(m, (1.02 + .15 * (i % 2), .075 + .10 * (i // 2), .10), (1.02 + .15 * (i % 2), .075 + .10 * (i // 2), .62), .070, None, 12, 'cloth', p) for i, p in enumerate(('navy', 'cream', 'tea'))]
    return m
@model('stall_d')
def stall_d(q):
    """fish, in the shade of reed blinds"""
    m = Mesh(); S = Slope(-1.05, 2.12, 1.20, 2.20); W = 3.5; frame(m, q, W, S, .040, .06); L = lambda x, k, h: tuple(S.at(x, k, h)); reeds(m, q, L(-W / 2 - .16, S.L + .30, .02), L(.10, S.L + .24, .02), L(.10, -.10, .02), L(-W / 2 - .16, -.12, .02), 1, 6); reeds(m, q, L(-.04, S.L + .20, .045), L(W / 2 + .18, S.L + .27, .045), L(W / 2 + .18, -.05, .045), L(-.04, -.08, .045), 2, 6)
    reeds(m, q, (-W / 2 - .38, 0, 1.0), (-W / 2 - .38, 0, -.72), (-W / 2 + .04, 1.92, -.72), (-W / 2 + .04, 1.92, 1.0), 3); reeds(m, q, (W / 2 - .05, 0, -1.02), (-.55, 0, -1.02), (-.55, 1.78, -.98), (W / 2 - .05, 1.78, -.98), 4)
    T = V(0, .60, -.02), V(0, .36, .82); up = unit(V(0, .84, .24)); A = lambda x, k, h=0.: V(x, 0, 0) + T[0] + (T[1] - T[0]) * k + up * h; quad(m, A(-1.30, 1), A(1.10, 1), A(1.10, 0), A(-1.30, 0), 'planks', 'slab', n=up); quad(m, A(-1.30, 1, -.03), A(1.10, 1, -.03), A(1.10, 1), A(-1.30, 1), 'planks', 'slab', n=V(0, 0, 1)); [box(m, x - .04, 0, .04, x + .04, .46, .60, 'beam', 'ashi') for x in (-1.1, .9)]; quad(m, A(-1.30, 0, -.03), A(1.10, 0, -.03), A(1.10, 1, -.03), A(-1.30, 1, -.03), 'planks', 'dark', n=-up)
    if q < 2:
        for i in range(4):
            x = -1.0 + i * .60; quad(m, A(x - .25, .93, .006), A(x + .25, .93, .006), A(x + .25, .08, .006), A(x - .25, .08, .006), 'paint', ('sasa', 'tea', 'sasa', 'sasa')[i], n=up)
            for j in range(5 if q == 0 else 3): p = A(x - .19 + j * (.095 if q == 0 else .18), .50 + .03 * (j % 2), .030); fish(m, *p, (1.45, 1.25, 1.6, 1.15)[i], .10 * (-1) ** j + (0, .5, 0, -.4)[i], ('fish', 'fish', 'grey', 'red')[i])
        [barrel(m, x, z, r, .30, 0, q, 'water') for x, z, r in ((1.38, .78, .24), (1.40, .22, .20))]; chochin(m, q, -1.42, 1.72, 1.12, .17, 'cream', 1.3)
        if q == 0: pole(m, (-1.2, 1.74, -.40), (1.2, 1.74, -.40), .014, 0, 'michi', 'bamboo'); [(cyl(m, (x, 1.74, -.40), (x, 1.62, -.40), .003, None, 3, 'straw', 'straw', False), F.blob(m, (x, 1.50, -.40), (.045, .125, .012), ('ochre', 'tsuki')[i % 2], n=8), quad(m, (x - .006, 1.385, -.40), (x + .006, 1.385, -.40), (x + .03, 1.335, -.40), (x - .03, 1.335, -.40), 'paint', 'tea', n=V(0, 0, 1))) for i, x in enumerate(np.linspace(-1.05, 1.05, 11))]
    return m
@model('stall_e', (3.0, 2.4), ((0, 1.6, .6, .55),))
def stall_e(q):
    """hats, sandals and baskets from the country, on a mat under one great parasol"""
    m = Mesh(); mat(m, q, -1.15, 1.10, -.55, .85); r = np.array([1.42, .95, .45, .02]); cyl(m, (.52, 0, -.42), (.26, 2.44, .02), .026, None, 6 if q < 2 else 4, 'bamboo', 'michi', False); F.paper(m, np.stack([r, 2.42 - .38 * (r / 1.42) ** 1.15], 1), ('kinu', 'susu', 'kinu'), (96, 24, 8)[q], at=(.26, 0, .02), thick=.006 if q < 2 else 0, bones=(48, 0, 0)[q], runner=None if q else 2.04)
    cone = lambda x, y, z, k: lathe(m, [(k, y), (k * .98, y + .012), (k * .52, y + .115 * k / .24), (k * .10, y + .20 * k / .24), (.002, y + .21 * k / .24)], (24, 9, 6)[q], (x, 0, z), 'straw', ('straw', 'ashi', 'tsuki')[int(abs(x * 7 + y * 31)) % 3])
    [cone(x, .022 + .045 * j, z, .24 - .004 * j) for x, z, n in ((-.82, -.25, 6), (-.30, -.30, 4), (-.86, .30, 3)) for j in range(n if q < 2 else 1)]
    if q < 2: [basket(m, x, z, k, h, y, 'soot', 1) if q else lathe(m, [(k * .7, y), (k * .9, y + h * .5), (k, y + h), (k * .94, y + h), (k * .84, y + h * .5), (.001, y + .02)], 18, (x, 0, z), 'straw', 'tea') for x, y, z, k, h in ((.30, .022, -.30, .21, .24), (.30, .20, -.30, .21, .24), (.80, .022, -.10, .18, .20))]
    if q == 0:
        for i in range(7):
            for s in (-1, 1): x, z = -.32 + i * .20 + s * .043, .56 + .015 * (i % 3); F.blob(m, (x, .034, z), (.040, .012, .115), 'straw', n=9); [cyl(m, (x + e * .034, .040, z - .01), (x, .066, z + .055), .006, None, 4, 'straw', ('red', 'indigo', 'straw')[i % 3], False) for e in (-1, 1)]
    return m
@model('stall_f', (6.0, 2.9), ((-1.5, 2, 1.1, .7), (1.5, 2, 1.1, .7)))
def stall_f(q):
    """rice and beans: twice as wide as its neighbours, with a curtain along the front"""
    m = Mesh(); S = Slope(-1.25, 2.86, 1.32, 2.20); W = 5.4; frame(m, q, W, S, .056, .03, True); boards(m, q, W + .4, S, 11); [box(m, x0, .02, -1.16, x1, 1.6 - .1 * (i % 2), -1.13, 'planks', ('slab', 'grey', 'none')[i % 3], faces='zZY') for i, (x0, x1) in enumerate(zip(np.linspace(-2.6, 2.6, 8), np.linspace(-2.6, 2.6, 8)[1:] - .01))]
    n = (49, 13, 5)[q]; u = np.linspace(-2.62, 2.62, n); f = np.linspace(0, 1, (6, 2, 2)[q]); P = np.stack([np.repeat(u[None], len(f), 0), 2.20 - f[:, None] * (.36 + .006 * np.sin(u * 9)[None]), 1.27 + f[:, None] * .022 * np.sin(u * 14)[None]], -1); sheet_(m, P, 'cloth', 'accent', np.stack([P[..., 0], -P[..., 1]], -1), np.repeat((f * 11).astype(int), n))
    if q < 2: tawara(m, -1.55, -.62, 0, 0, q, 4, 3); tawara(m, 1.80, -.68, 0, 0, q, 2, 2); [chochin(m, q, x, 1.72, 1.36, .19, 'cream', 1.3) for x in (-2.45, 2.45)]
    for i, (x, p) in enumerate(((-1.75, 'cream'), (-1.0, 'ochre'), (-.25, 'deepred'), (.50, 'soot'), (1.25, 'straw'))): barrel(m, x, .55, .31, .36, 0, q, p) if q else (lathe(m, [(.29, 0), (.31, .36), (.325, .37), (.30, .372), (.29, .33)], 22, (x, 0, .55), 'planks', 'none'), [lathe(m, [(.312, y), (.322, y + .012), (.312, y + .024)], 22, (x, 0, .55), 'bamboo', 'straw') for y in (.07, .24)], lathe(m, [(.292, .335), (.21, .395), (.11, .44), (.002, .452)], 22, (x, 0, .55), 'paint', p))
    if q == 0: box(m, -.75, .38, .62, -.62, .47, .75, 'shiraki', 'none'); [box(m, 1.75 + .20 * (i % 2), .0 + .14 * (i // 2), .42, 1.93 + .20 * (i % 2), .13 + .14 * (i // 2), .62, 'shiraki', ('none', 'slab3', 'kinu')[i % 3]) for i in range(3)]
    return m
