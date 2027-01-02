"""What fills the yards of the town's facilities: ponds, gardens, wells, tubs, targets, pavilions.
Flags read by the surface shader: 110 still water, 111 raked gravel (stripes along v), 112 moss."""
from jp import *
from models_town import barrel, basket, crate, ishitoro, tawara
from plants import card, clump, field, hedge, reed, rosette, soil
import horses as H
MODELS = {}
def model(name, foot=(2, 2), lights=None, **k):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, **({'lights': lights} if lights else {}), **k); return f
    return deco
EM, WET, RAKE, MOSS = 220, 110, 111, 112
def normals(P):
    n = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); l = np.linalg.norm(n, axis=-1, keepdims=True); return np.where(l > 1e-7, n / np.maximum(l, 1e-9), UP)
def rock(m, x, z, r, h, seed, q, y=0., pal='grey', flag=0, sx=1., sz=1.):
    """a weathered stone: a dome with a few low harmonics pushed into it"""
    g = np.random.default_rng(seed); nv, nu = ((6, 12), (4, 8), (3, 6))[q]; v = np.linspace(-.25, 1, nv)[:, None]; u = np.linspace(0, 2 * np.pi, nu)[None]; p = g.random(6) * 6.28
    k = 1 + .15 * np.cos(2 * u + p[0] + v) + .10 * np.cos(3 * u + p[1] - v * 2) + .06 * np.cos(5 * u + p[2] + v * 3); R = r * k * np.clip(1 - np.abs(v) ** 2.6, 0, 1) ** .55
    P = np.stack([R * np.cos(u) * sx, np.broadcast_to(v * h, R.shape) * (1 + .16 * np.cos(u + p[3])) + .06 * h * np.cos(2 * u + p[4]) * (1 - v), R * np.sin(u) * sz], -1); P[-1] = P[-1].mean(0); N = normals(P); N[..., 1] = np.where(v > .9, np.abs(N[..., 1]), N[..., 1]); N[-1] = UP
    s = np.sign((N[1] * (P[1] - [0, P[1][:, 1].mean(), 0])).sum()) or 1; N = N * s; N[-1] = UP; grid(m, P + V(x, y, z), N, np.stack([np.broadcast_to(u * r, R.shape) + g.random() * 2, np.broadcast_to(-v * h, R.shape) + g.random() * 2], -1), 'ishi', dict(grey='ashi', stone='none').get(pal, pal), flag); return m
def blob(n, rx, rz, seed, k=.12): a = np.linspace(0, 2 * np.pi, n, endpoint=False); p = np.random.default_rng(seed).random(3) * 6.28; R = 1 + k * np.cos(2 * a + p[0]) + k * .8 * np.cos(3 * a + p[1]) + k * .45 * np.cos(5 * a + p[2]); return np.stack([rx * R * np.cos(a), rz * R * np.sin(a)], -1)
def disc(m, B, y, layer, pal, flag=0): P = np.vstack([[0, y, 0], np.stack([B[:, 0], np.full(len(B), y), B[:, 1]], -1)]); P[0, [0, 2]] = B.mean(0); return m.add(P, UP, P[:, [0, 2]], [(0, i + 1, (i + 1) % len(B) + 1) for i in range(len(B))], layer, pal, flag)
def ring(m, B, ks, ys, layer, pal, flag=0):
    C = np.vstack([B, B[:1]]); c = B.mean(0); P = np.stack([np.stack([(C[:, 0] - c[0]) * k + c[0], np.full(len(C), y), (C[:, 1] - c[1]) * k + c[1]], -1) for k, y in zip(ks, ys)]); N = normals(P); N = N * np.where(N[..., 1:2] < 0, -1, 1); return grid(m, P, N, P[..., [0, 2]], layer, pal, flag)
BLOOM = dict(plum='ayame', white='kiku', ochre='kiku', pink='tsutsuji')
def tuft(m, x, z, h, n, q, seed, pal='leafy', flower=None):
    """a stool of blades by the water, or of flowers"""
    if q > 1: return m
    g = np.random.default_rng(seed); k = BLOOM.get(flower) or ('yoshi' if seed % 3 == 0 else 'kusa')
    for i in range(max(2, n // 4)): a = g.random() * 6.28; clump(m, k, x + .13 * np.cos(a) * i, z + .13 * np.sin(a) * i, h * g.uniform(.7, 1.05), g, 3 if q == 0 else 2, pal='kusa' if k in ('kusa', 'yoshi') else 'none', flag=6, lean=.22, rows=2 if q == 0 else 1)
    return m
@model('ashihara', (5, 1.8))
def ashihara(q):
    """five metres of reeds at the water's edge: canes a hand or two apart, tall in the middle, thin and low at the ends"""
    m = Mesh(); g = np.random.default_rng(31); n = (24, 13, 6)[q]
    if q == 0:
        for i in range(9): u = (i + .5) / 9 * 2 - 1 + g.normal(0, .04); h = 1.30 * (1 - .40 * u * u) * g.uniform(.8, 1.1); a = g.normal(0, .5); card(m, 'yoshi', (2.1 * u, -.34, g.uniform(-.25, .25)), (0, 1, 0), (np.cos(a), 0, np.sin(a)), h, w=h * 1.05, bend=g.normal(0, .05), pal='kusa', flag=7, rows=2, foot=.30, flip=g.random() < .5)      # the thick of it, low down, where the light does not reach
        for i in range(136): u = (i + .5) / 136 * 2 - 1 + g.normal(0, .05); w = 1 - .55 * abs(u); reed(m, 2.35 * u, float(np.clip(g.normal(0, .40), -.9, .9)) * w, g.uniform(1.55, 2.55) * (1 - .40 * u * u), g, -.30, g.random() < .20)
        return m
    for i in range(n):
        u = (i + .5) / n * 2 - 1 + g.normal(0, .06); a = g.normal(0, .45) + (1.35 if q < 2 and i % 3 == 2 else 0); h = g.uniform(1.75, 2.6) * (1 - .36 * u * u); card(m, 'yoshi', (2.1 * u, -.40, g.uniform(-.8, .8) * (1 - .5 * abs(u))), (g.normal(0, .05), 1, g.normal(0, .05)), (np.cos(a), 0, np.sin(a)), h, w=h * g.uniform(.62, .84), bend=g.normal(0, .07), pal='kusa', flag=7, rows=(2, 1, 1)[q], foot=.42, flip=g.random() < .5)
    return m
def koi(m, x, z, a, pal, q, y=.125):
    if q: return m
    t = Mesh(); L = np.array([(.30, 0), (.18, .065), (-.05, .075), (-.22, .03), (-.34, .09), (-.31, 0), (-.34, -.09), (-.22, -.03), (-.05, -.075), (.18, -.065)]); P = np.vstack([[0, 0, 0], np.stack([L[:, 0], 0 * L[:, 0], L[:, 1]], -1)]); t.add(P, UP, P[:, [0, 2]], [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], 'paint', pal, 6); return m.put(t, x, y, z, a)
def yukimi(m, x, z, q, s=1.):
    t = Mesh(); [box(t, sx * .22 - .06, -.1, sz * .22 - .06, sx * .22 + .06, .46, sz * .22 + .06, 'kiriishi') for sx in (-1, 1) for sz in (-1, 1)] if q < 2 else box(t, -.25, -.1, -.25, .25, .46, .25, 'kiriishi'); lathe(t, [(.34, .44), (.36, .54), (.24, .56)], 6, layer='kiriishi'); hibukuro(t, q, .55, .82, .22); lathe(t, [(.62, .80), (.60, .88), (.18, 1.06), (.05, 1.10), (.08, 1.18), (.01, 1.28)], 10 if q == 0 else 6, layer='kiriishi'); return m.put(t, x, 0, z, 0, s)
def pond(q, rx, rz, seed, stones, free=()):
    m = Mesh(); B = blob((44, 24, 13)[q], rx, rz, seed); disc(m, B * 1.02, .10, 'paint', 'water', WET); ring(m, B, (.99, 1.05, 1.18, 1.40, 1.46), (.06, .24, .22, -.06, -.8), 'thatch', 'moss', MOSS); g = np.random.default_rng(seed); n = (stones, stones // 2, stones // 3)[q]
    for i in range(n): p = B[int((i + g.random() * .5) / n * len(B)) % len(B)] * (1.03 + .06 * g.random()); r = .28 + .42 * g.random() ** 2 + (.35 if i % 7 == 0 else 0); any(np.hypot(p[0] - a, p[1] - b) < 1.7 for a, b in free) or rock(m, p[0], p[1], r * (1 if q < 2 else 1.4), r * (.7 + .5 * g.random()), seed * 31 + i, min(q + (r < .5), 2), .02, sx=1.2)
    for i in range(7): p = B[int(g.random() * len(B))] * .97; any(np.hypot(p[0] - a, p[1] - b) < 1.5 for a, b in free) or tuft(m, p[0], p[1], .75, 9, q, i + seed, 'leafy', 'plum' if i % 2 else None)
    for i, c in enumerate(('persim', 'white', 'red', 'ochre', 'white', 'persim')): a = i * 1.1 + seed; koi(m, rx * .42 * np.cos(a), rz * .42 * np.sin(a), a + 1.9, c, q)
    return m
@model('ike_a', (15, 10), [(-4.2, .7, 3.6, .5)])
def ike_a(q): m = pond(q, 5.2, 3.1, 4, 26); yukimi(m, -4.0, 3.5, q); return m
def sori(m, q, L, w, rise, pal='red', deck='planks'):
    """small arched garden bridge along x"""
    n = (15, 9, 5)[q]; t = np.linspace(-1, 1, n); P = np.stack([t * L / 2, .16 + rise * (1 - t * t), 0 * t], -1); sweep(m, P, [(-w / 2, -.16), (-w / 2, .02), (w / 2, .02), (w / 2, -.16)], deck, 'tea', closed=True)
    for s in (-1, 1):
        for h, r in ((.78, .055), (.42, .035)): sweep(m, P + V(0, h, s * (w / 2 - .06)), [(-r, r), (-r, -r), (r, -r), (r, r)], 'paint', pal, closed=True)
        for i in range(0, n, 2 if q == 0 else 1 if q else 4): p = P[i]; box(m, p[0] - .055, p[1] - .1, s * (w / 2 - .06) - .055, p[0] + .055, p[1] + .9, s * (w / 2 - .06) + .055, 'paint', pal); q == 0 and lathe(m, [(.07, 0), (.08, .06), (.02, .17)], 6, (p[0], p[1] + .9, s * (w / 2 - .06)), 'paint', 'black')
    return m
@model('ike_b', (26, 17), [(-7.6, .7, 5.0, .6), (6.8, .7, -5.2, .6)])
def ike_b(q):
    m = pond(q, 10.0, 5.6, 11, 46, ((3.75, 4.65), (5.5, -6.9))); I = blob((18, 10, 7)[q], 2.0, 1.5, 3); t = Mesh(); ring(t, I, (1.05, .8, .35, .02), (.02, .34, .52, .56), 'thatch', 'moss', MOSS); [rock(t, *(I[int(i * len(I) / 7)] * 1.02), .32 + .12 * (i % 3), .4, 60 + i, min(q + 1, 2)) for i in range(7 if q < 2 else 3)]; rock(t, .2, 0, .7, 1.25, 77, q, .35); m.put(t, -3.4, .02, -.3)
    b = Mesh(); sori(b, q, 11.4, 1.7, 1.35); m.put(b, 4.51, 0, -.42, np.pi / 2 - .15); yukimi(m, -7.6, 5.0, q, 1.15); yukimi(m, 7.4, -5.4, q, .95); return m
def hoe(m, a, b, q):
    """a hoe left leaning: from the end of its handle to its blade"""
    if q: return m
    a, b = V(*a), V(*b); d = unit(b - a); w = unit(np.cross(d, UP)); n = np.cross(w, d); cyl(m, a, b, .015, .017, 7, 'planks', 'ochre'); e = b - d * .02; quad(m, e - w * .055 + n * .0, e + w * .055, e + w * .06 - n * .20 - d * .06, e - w * .06 - n * .20 - d * .06, 'metal', 'iron', flag=0); quad(m, e + w * .055 + d * .012, e - w * .055 + d * .012, e - w * .06 - n * .20 - d * .048, e + w * .06 - n * .20 - d * .048, 'metal', 'iron'); return m
@model('hatake', (9.5, 6.5))
def hatake(q):
    m = field(Mesh(), q, 9.0, 6.0, ('daikon', 'daikon', 'negi', 'aona', 'kabu', 'satoimo'), 3)
    if q < 2: basket(m, 4.95, 2.2, .3, .24, .04, 'leafy', q); basket(m, 4.95, 1.45, .28, .22, .04, 'daikon', q)
    return hoe(m, (4.35, 1.04, -1.50), (4.75, .10, -2.05), q)
@model('hatake_b', (9.5, 6.5))
def hatake_b(q):
    m = field(Mesh(), q, 9.0, 6.0, ('satoimo', 'aona', 'aona', 'daikon', 'negi', 'negi'), 8)
    if q < 2: basket(m, -4.95, -2.1, .3, .24, .04, 'leafy', q); tub(m, -4.95, -1.2, .20, .34, q)
    return m
@model('ido', (3.4, 3.4))
def ido(q):
    m = Mesh(); box(m, -1.5, -.4, -1.5, 1.5, .10, 1.5, 'kiriishi', faces='xXzZY', taper=.04)
    for sx, sz, w, d in ((0, 1, .62, .07), (0, -1, .62, .07), (1, 0, .07, .62), (-1, 0, .07, .62)): x, z = sx * .56, sz * .56; box(m, x - w, .10, z - d, x + w, .80, z + d, 'planks', 'tea')
    box(m, -.5, .30, -.5, .5, .34, .5, 'paint', 'water', faces='Y', flag=WET); [box(m, s * 1.02 - .07, .1, -.07, s * 1.02 + .07, 2.7, .07, 'beam', 'dark', grain='y') for s in (-1, 1)]; box(m, -1.25, 2.28, -.07, 1.25, 2.42, .07, 'beam', 'dark'); m.put(roof(q, 3.1, 2.3, .5, 'kiri', 'itabuki', ov=.5, ovx=.4, rafter=.5 if q == 0 else 0, rw=.18, rh=.12, hafu='dark')[0], 0, 2.62, 0)
    if q < 2: cyl(m, (0, 2.12, -.05), (0, 2.12, .05), .19, None, 10, 'planks', 'tea'); cyl(m, (.18, 2.1, 0), (.18, .95, 0), .015, None, 4, 'straw', 'straw', False); barrel(m, .18, 0, .15, .26, .72, q); barrel(m, 1.05, .95, .2, .3, .1, q); barrel(m, .62, 1.18, .17, .26, .1, q)
    return m
def tub(m, x, z, r, h, q, lie=None, tilt=0., pal='none'):
    t = Mesh(); n = (22, 12, 7)[q]; lathe(t, [(r * .88, 0), (r, h)], n, layer='planks', pal=pal); lathe(t, [(r * .95, h), (r * .84, .12), (.01, .12)], n, layer='planks', pal='slab'); lathe(t, [(r, h), (r * .95, h)], n, layer='planks', pal='white'); lathe(t, [(.01, .02), (r * .88, .02)], n, layer='planks', pal='slab')
    if q < 2: [lathe(t, [(r * (.88 + .12 * k) - .005, h * k - .05), (r * (.88 + .12 * k) + .035, h * k), (r * (.88 + .12 * k) - .005, h * k + .05)], n, layer='bamboo', pal='kinu') for k in (.12, .30, .72, .90)]
    if lie is not None: c, s = np.cos(np.pi / 2 - tilt), np.sin(np.pi / 2 - tilt); t.xf((np.array([[1, 0, 0], [0, c, -s], [0, s, c]], float), V(0, r * .96, 0)))
    return m.put(t, x, 0, z, lie or 0.)
@model('oke', (9, 5))
def oke(q):
    """great sake tubs put out to dry"""
    m = Mesh(); [tub(m, x, z, 1.05, 1.9, q, r) for x, z, r in ((-3.2, -.9, .10), (-.9, -1.0, -.06), (1.4, -.9, .05))]; tub(m, 3.6, -.4, 1.0, 1.8, q); tub(m, -2.4, 1.75, .62, .8, q); tub(m, -.8, 1.9, .55, .7, q, .5)
    if q < 2: [cyl(m, (.6 + i * .22, 0, 1.9), (.55 + i * .22, 2.3, 1.2), .03, None, 4, 'bamboo', 'straw', False) for i in range(4)]; barrel(m, 2.4, 1.8, .24, .4, 0, q); barrel(m, 3.0, 1.7, .24, .4, 0, q)
    return m
@model('mato', (10, 4))
def mato(q):
    """archery butts: a sand bank under a long roof, four targets"""
    m = Mesh(); X = np.linspace(-4.4, 4.4, 9 if q == 0 else 3); sweep(m, np.stack([X, 0 * X, 0 * X - .5], -1), [(-1.1, -.3), (-.95, 1.55), (-.55, 1.62), (.95, .05), (1.1, -.3)], 'tsuchikabe', 'ochre'); [box(m, x - .09, 0, -1.65, x + .09, 2.35, -1.47, 'beam', 'dark', grain='y') for x in np.linspace(-4.5, 4.5, 4)]; [box(m, x - .09, 0, 1.0, x + .09, 2.35, 1.18, 'beam', 'dark', grain='y') for x in (-4.5, 4.5)]
    box(m, -4.6, .3, -1.6, 4.6, 2.3, -1.54, 'shitami', 'tea'); m.put(roof(q, 10.2, 3.9, .42, 'kiri', 'sangawara', ov=.6, ovx=.5, rafter=.6 if q == 0 else 0, rw=.26, rh=.22)[0], 0, 2.35, -.24)
    for x in (-3.2, -1.05, 1.05, 3.2):
        t = Mesh(); n = 18 if q == 0 else 8; [lathe(t, [(r, h - .004), (r, h), (.005, h)], n, layer='paint', pal=p) for r, h, p in ((.42, .05, 'black'), (.37, .056, 'white'), (.29, .062, 'black'), (.22, .068, 'white'), (.12, .074, 'black'))][:5 if q < 2 else 2]; c, s = np.cos(1.12), np.sin(1.12); t.xf((np.array([[1, 0, 0], [0, c, -s], [0, s, c]], float), V(x, .86, .15))); m.put(t)
        q == 0 and [cyl(m, (x + dx, .86 + dy, .16), (x + dx * 1.3, 1.1 + dy, .92), .011, None, 4, 'bamboo', 'straw', False) for dx, dy in ((-.1, .05), (.13, .12))]
    return m
@model('kame', (5.4, 4))
def kame(q):
    """a terrace of glazed jars"""
    m = Mesh(); box(m, -2.4, -.3, -1.7, 2.4, .22, 1.7, 'ishigaki', faces='xXzZ'); box(m, -2.4, .1, -1.7, 2.4, .24, 1.7, 'kiriishi', faces='Y'); g = np.random.default_rng(8)
    for j, (n, r, h) in enumerate(((5, .40, 1.0), (6, .32, .74), (7, .24, .50))):
        for i in range(n if q < 2 else n - 2): c = n if q < 2 else n - 2; x = -2.0 + 4.0 * i / (c - 1) + .05 * g.random(); k = .9 + .2 * g.random(); R, H = r * k, h * k; lathe(m, [(R * .60, 0), (R * .92, H * .30), (R, H * .55), (R * .80, H * .86), (R * .62, H * .93), (R * .70, H), (R * .72, H * 1.02), (R * .40, H * 1.10), (.01, H * 1.13)], 13 if q == 0 else 7, (x, .24, -1.15 + j * 1.05), 'paint', ('hulldark', 'soot', 'brick')[(i + j) % 3])
    return m
@model('karesansui', (13, 8.5))
def karesansui(q):
    """raked white gravel round a few stones"""
    m = Mesh(); W, D = 12., 7.4; box(m, -W / 2 - .2, -.9, -D / 2 - .2, W / 2 + .2, .10, D / 2 + .2, 'kiriishi', 'grey', faces='xXzZY'); quad(m, (-W / 2, .115, D / 2), (W / 2, .115, D / 2), (W / 2, .115, -D / 2), (-W / 2, .115, -D / 2), 'shikkui', 'stone', n=UP, flag=RAKE, sub=(1, 1))
    for k, (x, z, R, S) in enumerate(((-3.6, .7, 1.5, ((-.3, 0, .55, 1.35), (.45, .25, .42, .7), (.1, -.5, .35, .45))), (1.0, -1.2, 1.3, ((0, 0, .75, .62), (.8, .2, .35, .32))), (4.0, 1.4, 1.15, ((0, 0, .45, .95), (-.5, .3, .34, .4))))):
        n = 30 if q == 0 else 12; a = np.linspace(0, 2 * np.pi, n + 1); rr = (R, R + .85); P = np.stack([np.stack([x + r * 1.15 * np.cos(a), np.full(n + 1, .119), z + r * np.sin(a)], -1) for r in rr]); grid(m, P, UP, np.stack([np.stack([a, 0 * a + r], -1) for r in rr]), 'shikkui', 'stone', RAKE)
        B = np.stack([R * .92 * 1.15 * np.cos(a[:-1]), R * .92 * np.sin(a[:-1])], -1); t = Mesh(); ring(t, B, (1.1, .9, .5, .02), (0, .14, .24, .27), 'thatch', 'moss', MOSS); m.put(t, x, .11, z); [rock(m, x + dx, z + dz, r, h, 90 + k * 5 + i, q, .14) for i, (dx, dz, r, h) in enumerate(S)]
    return m
@model('chozuya', (4, 3.4))
def chozuya(q):
    m = Mesh(); box(m, -1.9, -.4, -1.5, 1.9, .14, 1.5, 'kiriishi', faces='xXzZY', taper=.04); [box(m, sx * 1.35 - .1, .14, sz * .95 - .1, sx * 1.35 + .1, 2.55, sz * .95 + .1, 'beam', 'tea', grain='y') for sx in (-1, 1) for sz in (-1, 1)]; [box(m, -1.6, 2.32, s * .95 - .07, 1.6, 2.52, s * .95 + .07, 'beam', 'tea') for s in (-1, 1)]
    m.put(roof(q, 4.6, 3.7, .62, 'kiri', 'itabuki', ov=.75, ovx=.7, c=.35, rafter=.36 if q == 0 else 0, rw=.26, rh=.24)[0], 0, 2.55, 0); box(m, -.95, .14, -.5, .95, .80, .5, 'kiriishi', 'grey', faces='xXzZY'); box(m, -.80, .70, -.36, .80, .815, .36, 'paint', 'water', faces='Y', flag=WET)
    if q < 2: cyl(m, (-.9, 1.0, 0), (.9, 1.0, 0), .03, None, 5, 'bamboo', 'leafy', False); [(box(m, x - .02, .98, -.45, x + .02, 1.01, .45, 'planks', 'straw'), lathe(m, [(.055, 0), (.06, .09)], 7, (x, .98, .47), 'planks', 'straw')) for x in (-.6, -.25, .1, .45)]; [quad(m, (x, 2.0, s * 1.02), (x + .5, 2.0, s * 1.02), (x + .5, 2.32, s * 1.02), (x, 2.32, s * 1.02), 'cloth', 'white', flag=30) for x in (-1.2, -.6, 0, .6) for s in (-1, 1)]
    return m
@model('ema', (4, 1.4))
def ema(q):
    m = Mesh(); [box(m, s * 1.6 - .07, 0, -.07, s * 1.6 + .07, 2.2, .07, 'beam', 'tea', grain='y') for s in (-1, 1)]; m.put(roof(max(q, 1), 4.0, 1.2, .5, 'kiri', 'itabuki', ov=.3, ovx=.35, rafter=0, rw=.16, rh=.10)[0], 0, 2.18, 0)
    for j, y in enumerate((1.9, 1.45, 1.0)):
        box(m, -1.6, y, -.03, 1.6, y + .05, .03, 'beam', 'tea'); n = 11 if q == 0 else 4
        for i in range(n if q < 2 else 0): x = -1.42 + 2.84 * i / (n - 1); w = .11 if q == 0 else .3; [quad(m, *((V(x + s * a, y + b, s * .05) for a, b in ((-w, -.27), (w, -.27), (w, -.10), (-w, -.10)))), 'planks', ('ochre', 'cream', 'straw')[(i + j) % 3], n=V(0, 0, s)) for s in (1, -1)]; q == 0 and quad(m, (x - .05, y - .22, .056), (x + .05, y - .22, .056), (x + .05, y - .14, .056), (x - .05, y - .14, .056), 'paint', ('red', 'indigo', 'black')[(i * 2 + j) % 3], n=V(0, 0, 1))
    if q == 2: box(m, -1.5, .8, -.04, 1.5, 1.9, .04, 'planks', 'ochre')
    return m
def flag_(m, x0, z0, x1, z1, y, g, q, deep=.22):
    """one paving stone: four corners of its own, edges worn round and chipped, the top a hair out of level"""
    J = lambda k: g.uniform(-k, k); c = np.array([[x0 + J(.014), z1 + J(.014)], [x1 + J(.014), z1 + J(.014)], [x1 + J(.014), z0 + J(.014)], [x0 + J(.014), z0 + J(.014)]]); mid = c.mean(0); tilt = g.normal(0, .0055, 2); n = 4 if q == 0 else 1; O, E = [], []
    for i in range(4):
        a, b = c[i], c[(i + 1) % 4]; e = unit(np.array([b[1] - a[1], a[0] - b[0]])); e = -e if (e * ((a + b) / 2 - mid)).sum() < 0 else e
        for k in range(n): t = k / n; O.append(a + (b - a) * t - e * ((.004 + .016 * g.random() ** 3) if k else .010)); E.append(e)
    O = np.array(O); O = np.vstack([O, O[:1]]); E = np.array(E); E = np.vstack([E, E[:1]]); at = lambda k, d: np.concatenate([mid + (O - mid) * k, np.zeros((len(O), 1))], 1)[:, [0, 2, 1]] + (y - d) * UP + (((O - mid) * k * tilt).sum(1)[:, None]) * UP
    R = [at(.001, 0), at(.90, 0), at(.965, .003), at(1., .013), at(1.004, deep)] if q == 0 else [at(.001, 0), at(1., .004), at(1., deep)]; P = np.array(R); r = np.broadcast_to(np.stack([E[:, 0], 0 * E[:, 0], E[:, 1]], -1), P.shape); up = np.array([1, 1, .86, .45, .0] if q == 0 else [1, .8, 0])[:, None, None]; N_ = unit(r * (1 - up) + UP * up)
    o = g.uniform(0, 2, 2); w = g.integers(0, 4) * np.pi / 2; U = P[..., [0, 2]] @ np.array([[np.cos(w), np.sin(w)], [-np.sin(w), np.cos(w)]]) + o; U[-1] = U[-2] + E * deep; grid(m, P, N_, U, 'ishi', ('none', 'white', 'kinu', 'none', 'white', 'none', 'kinu')[int(g.integers(0, 7))])
@model('sando', (3.6, 8))
def sando(q):
    """a length of old stone approach: long kerbs, and between them courses of cut granite no two of which match, earth and moss in the joints"""
    m = Mesh(); g = np.random.default_rng(2); W, top = 1.7, .105
    if q == 2: box(m, -W, -.3, -4, W, top - .01, 4, 'ishi', 'none', faces='xXzZY'); return m
    quad(m, (-W + .05, top - .020, 4), (W - .05, top - .020, 4), (W - .05, top - .020, -4), (-W + .05, top - .020, -4), 'doma', 'michi', n=UP); gap = .008
    for s in (-1, 1):
        z = -4.
        while z < 3.99: l = min(4 - z, g.uniform(.9, 1.9)); l = 4 - z if 4 - z - l < .7 else l; w = .27 + g.uniform(-.02, .02); flag_(m, min(s * W, s * (W - w)), z + gap, max(s * W, s * (W - w)), z + l - gap, top + .010 + g.normal(0, .004), g, q); z += l
    z, e = -4., W - .29
    while z < 3.99:
        d = min(4 - z, g.uniform(.48, .86)); d = 4 - z if 4 - z - d < .42 else d; x = -e
        while x < e - .01:
            w = g.uniform(.50, 1.35); w = e - x if e - x - w < .42 else w
            if w > .95 and d > .66 and g.random() < .35: h = d * g.uniform(.4, .6); flag_(m, x + gap, z + gap, x + w - gap, z + h - gap, top + g.normal(0, .005), g, q); flag_(m, x + gap, z + h + gap, x + w - gap, z + d - gap, top + g.normal(0, .005), g, q)
            else: flag_(m, x + gap, z + gap, x + w - gap, z + d - gap, top + g.normal(0, .005), g, q)
            if q == 0 and g.random() < .30: card(m, 'kusa', V(x + gap * .5, top - .015, z + g.uniform(.05, d - .05)), unit(UP + V(*g.normal(0, .5, 3))), V(1, 0, .2), g.uniform(.035, .085), pal='kusa', flag=6)
            x += w
        z += d
    return m
@model('tobiishi', (3, 9))
def tobiishi(q): m = Mesh(); g = np.random.default_rng(5); [rock(m, .55 * np.sin(i * .9) + (.28 if i % 2 else -.28), -4 + i * .74, .36 + .08 * g.random(), .11, 200 + i, min(q + 1, 2), .0, 'stone') for i in range(12)]; return m
@model('bochi', (9.2, 6.6))
def bochi(q):
    """a temple's graves: rows of plain stones on their steps, here and there a tower of five shapes, wooden slats behind, a sprig of green before"""
    m = Mesh(); g = np.random.default_rng(23); n = (14, 7, 4)[q]; S = 'ishi'
    for x0, z0, x1, z1 in ((-4.4, 2.9, -.7, 3.08), (.7, 2.9, 4.4, 3.08), (-4.4, -3.08, 4.4, -2.9), (-4.4, -3.08, -4.22, 3.08), (4.22, -3.08, 4.4, 3.08)): box(m, x0, -.5, z0, x1, .24, z1, 'kiriishi', faces='xXzZY')
    for r, z in enumerate((-2.2, -.7, .8, 2.1)):
        for c, x in enumerate((-3.6, -2.55, -1.5, 1.4, 2.45, 3.5)):
            if g.random() < .13: continue
            t = Mesh(); k = .80 + .45 * g.random(); a, b, s = (g.random() - .5) * .05, (g.random() - .5) * .10, g.random()
            box(t, -.40, -.3, -.40, .40, .16, .40, S, 'ashi', faces='xXzZY'); q < 2 and box(t, -.29, .16, -.29, .29, .34, .29, S, faces='xXzZY')
            if s < .22:
                box(t, -.20, .34, -.20, .20, .66, .20, S, faces='xXzZY'); lathe(t, [(.02, .66), (.19, .74), (.23, .88), (.19, 1.02), (.10, 1.08)], n, layer=S); lathe(t, [(.12, 1.08), (.30, 1.10), (.28, 1.16), (.08, 1.34)], 4 if q else 8, layer=S); q < 2 and lathe(t, [(.07, 1.34), (.13, 1.42), (.12, 1.50), (.03, 1.62), (.001, 1.66)], n, layer=S)
            elif s < .60:
                h = 1.04; box(t, -.165, .34, -.15, .165, h, .15, S, faces='xXzZY')
                if q == 0: [box(t, -.012 + u, .56 + v, .150, .012 + u, .56 + v + .07, .153, S, 'dark', faces='Z') for v in (0, .12, .24) for u in (-.03, .03)]
            else:
                p = np.linspace(0, np.pi, 9 if q == 0 else 5); E = [(np.cos(a_) * .19, .86 + np.sin(a_) * .17) for a_ in p]; O = [(.19, .34)] + E + [(-.19, .34)]
                for (x0, y0), (x1, y1) in zip(O, O[1:]): quad(t, (x0, y0, .09), (x0, y0, -.09), (x1, y1, -.09), (x1, y1, .09), S)
                for sg in (1, -1):
                    for (x0, y0), (x1, y1) in zip(O, O[1:]): quad(t, (x0, y0, .09 * sg), (x1, y1, .09 * sg), (0, y1, .09 * sg), (0, y0, .09 * sg), S, n=V(0, 0, sg))
            if q < 2 and g.random() < .55: box(t, -.09, .16, .30, .09, .30, .42, S, 'ashi', faces='xXzZY')
            if q == 0 and g.random() < .5:
                for u in (-.24, .24): cyl(t, (u, .16, .34), (u, .40, .34), .030, None, 6, 'bamboo', 'none'); [quad(t, (u, .38, .34), (u + d[0] * .05 - d[1] * .03, .50, .34 + d[1] * .05 + d[0] * .03), (u + d[0] * .10, .62, .34 + d[1] * .10), (u + d[0] * .05 + d[1] * .03, .50, .34 + d[1] * .05 - d[0] * .03), 'kariha', 'leafy') for d in ((1, 0), (-.5, .8), (-.4, -.9), (.3, .5))]
            if g.random() < .42:
                for i in range(1 + int(g.random() * 3)):
                    u, y = -.16 + i * .13, 1.35 + .35 * g.random(); box(t, u - .045, 0, -.52, u + .045, y, -.50, 'shiraki', ('none', 'slab', 'slab3')[i % 3], faces='zZxX' if q == 0 else 'zZ', grain='y'); q == 0 and box(t, u - .03, y, -.52, u + .03, y + .07, -.50, 'shiraki', 'slab', faces='zZxXY')
            t.xf((np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]]) @ np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]) * k, V(x + (g.random() - .5) * .16, 0, z + (g.random() - .5) * .12))); m.put(t)
    return m
@model('jizo', (6.4, 2.4))
def jizo(q):
    """the six jizo of the wayside, side by side under one low roof, each with a red bib tied at the neck"""
    m = Mesh(); box(m, -2.95, -.5, -.78, 2.95, .22, .78, 'kiriishi', faces='xXzZY'); n = (22, 11, 6)[q]; g = np.random.default_rng(4)
    for i in range(6):
        t = Mesh(); k = .96 + .10 * g.random(); lathe(t, [(.17, .235), (.27, .22), (.30, .17), (.24, .10), (.27, .05), (.25, 0)][::-1], n, layer='ishi', pal='none')
        b = Mesh(); lathe(b, [(.19, .22), (.215, .27), (.205, .48), (.195, .70), (.190, .86), (.165, .96), (.105, 1.03), (.066, 1.06), (.066, 1.10)], n, layer='ishi', pal='none'); b.xf((np.diag([1, 1, .80]), V(0, 0, 0))); t.put(b)
        h = Mesh(); lathe(h, [(.02, -.128), (.062, -.118), (.092, -.075), (.106, -.01), (.106, .045), (.088, .092), (.050, .122), (.004, .132)], n, layer='ishi', pal='none'); h.xf((np.diag([1, 1, 1.05]), V(0, 1.19, .012))); t.put(h)
        if q == 0:
            for s in (-1, 1): e = Mesh(); lathe(e, [(.002, -.045), (.016, -.03), (.020, .01), (.012, .035), (.002, .042)], 6, layer='ishi', pal='none'); t.put(e, s * .107, 1.185, .005); a = Mesh(); lathe(a, [(.01, -.20), (.075, -.16), (.088, -.05), (.070, .10), (.02, .19)], 9, layer='ishi', pal='none'); t.put(a, s * .150, .78, .045); quad(t, (s * .040 - .021, 1.193, .1165), (s * .040 + .021, 1.193, .1165), (s * .040 + .019, 1.1985, .1165), (s * .040 - .019, 1.1985, .1165), 'paint', 'soot', n=V(0, 0, 1))
            c = Mesh(); lathe(c, [(.002, -.032), (.013, -.022), (.015, -.006), (.007, .022), (.002, .03)], 6, layer='ishi', pal='none'); t.put(c, 0, 1.180, .118); quad(t, (-.017, 1.128, .112), (.017, 1.128, .112), (.017, 1.1315, .113), (-.017, 1.1315, .113), 'paint', 'soot', n=V(0, 0, 1)); f = Mesh(); lathe(f, [(.002, -.07), (.040, -.05), (.046, .01), (.025, .06), (.002, .075)], 8, layer='ishi', pal='none'); t.put(f, 0, .80, .150)
        if q < 2:                                                           # the bib: gathered under the chin, falling in soft folds over the hands
            nu, nv = (19, 8) if q == 0 else (7, 3); A, B = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv)); a = A * (1.45 - .52 * B); r = .088 + .150 * np.clip(B * 2.6, 0, 1) ** .7 + .012 * B + .012 * B * np.cos(A * 13 + i); yy = 1.045 - .41 * B * (1 - .10 * A ** 4) - .02 * np.cos(a); P = np.stack([r * np.sin(a), yy, r * np.cos(a) * .92 + .004], -1); N = unit(np.stack([np.sin(a), 0 * a + .28, np.cos(a)], -1)); grid(t, P, N, np.stack([a * .2, B * .4], -1), 'cloth', 'red'); lathe(t, [(.088, 1.030), (.099, 1.044), (.088, 1.058)], n, layer='cloth', pal='white')
        m.put(t, -2.22 + i * .888, .22, -.06, .10 * (g.random() - .5), k)
        if q < 2: v = Mesh(); cyl(v, (0, 0, 0), (0, .17, 0), .034, .040, 8 if q == 0 else 4, 'bamboo', 'leafy'); tuft(v, 0, 0, .42, 4, q, i * 9 + 40, 'leafy', ('pink', 'white', 'ochre')[i % 3]); m.put(v, -2.22 + i * .888 + .28, .22, .46)
    for x in (-2.72, 2.72):
        for z in (-.62, .62): box(m, x - .055, .22, z - .055, x + .055, 2.18, z + .055, 'beam', 'grey', faces='xXzZ', grain='y'); box(m, x - .11, .20, z - .11, x + .11, .28, z + .11, 'ishi', 'none', faces='xXzZY')
    for z in (-.62, .62): box(m, -2.95, 2.08, z - .05, 2.95, 2.20, z + .05, 'beam', 'grey')
    q < 2 and [box(m, -2.72, y, -.655 - .004 * (i % 2), 2.72, y + .205, -.625 - .004 * (i % 2), 'planks', 'grey', faces='zZ') for i, y in enumerate(np.arange(.40, 1.9, .20))]
    m.put(roof(q, 6.5, 2.5, .46, 'kiri', 'itabuki', ov=.55, ovx=.40, c=.06, rafter=.42 if q == 0 else 0, rw=.18, rh=.12)[0], 0, 2.18, 0); return m
@model('chashitsu', (8, 7), [(0, 1.4, 2.6, .6)])
def chashitsu(q):
    """a tea house: thatch, earth walls, a round window"""
    m = Mesh(); plinth(m, 5.2, 4.2, .28, q); body(m, q, 4.8, 3.8, .34, 2.55, 'wss', 'wwh', 'ws', 'ww', wall='tsuchikabe', head=1.75, noren=None, post=.09, sill=.06); box(m, -.9, .30, 1.9, 2.5, .40, 2.75, 'planks', 'ochre', faces='xXZYy'); [box(m, x - .05, -.1, 2.6, x + .05, .3, 2.7, 'beam', 'tea') for x in (-.8, .8, 2.4)]
    if q < 2: t = Mesh(); lathe(t, [(.46, 0), (.46, .02), (.01, .021)], 18 if q == 0 else 9, layer='shoji', pal='none'); lathe(t, [(.46, -.02), (.53, .02), (.46, .05)], 18 if q == 0 else 9, layer='bamboo', pal='tea'); t.xf((np.array([[1, 0, 0], [0, 0, 1], [0, 1, 0]], float), V(-1.6, 1.45, 1.93))); m.put(t)
    m.put(roof(q, 7.4, 6.4, .80, 'irimoya', 'thatch', ov=1.25, ovx=.45, c=.10, th=.34, t0=2.3, gable='tsuchikabe', hafu=None, rafter=0, under='bamboo')[0], 0, 2.2, 0); m.put(pent(Mesh(), q, 3.6, 0, 0, 1.0, 'itabuki', .3, posts=3 if q < 2 else 0), .8, 2.05, 1.9)
    rock(m, 3.3, 2.3, .42, .52, 9, q, 0); box(m, 3.12, .50, 2.12, 3.48, .535, 2.48, 'paint', 'water', faces='Y', flag=WET); q < 2 and cyl(m, (3.9, .9, 2.3), (3.35, .72, 2.3), .03, None, 5, 'bamboo', 'leafy'); q < 2 and cyl(m, (3.9, 0, 2.3), (3.9, 1.0, 2.3), .035, None, 5, 'bamboo', 'leafy')
    [rock(m, .2 + .3 * (i % 2), 3.1 + i * .62, .32, .12, 20 + i, 2, .0, 'stone') for i in range(3)]; return m
@model('azumaya', (6, 6), [(0, 1.9, 0, .5)])
def azumaya(q):
    m = Mesh(); box(m, -2.0, -.4, -2.0, 2.0, .20, 2.0, 'kiriishi', 'stone', faces='xXzZY', taper=.05); [box(m, sx * 1.55 - .09, .2, sz * 1.55 - .09, sx * 1.55 + .09, 2.5, sz * 1.55 + .09, 'beam', 'tea', grain='y') for sx in (-1, 1) for sz in (-1, 1)]; [(box(m, -1.7, 2.24, s * 1.55 - .06, 1.7, 2.42, s * 1.55 + .06, 'beam', 'tea'), box(m, s * 1.55 - .06, 2.24, -1.7, s * 1.55 + .06, 2.42, 1.7, 'beam', 'tea')) for s in (-1, 1)]
    box(m, -1.5, .55, -1.5, 1.5, .62, -1.05, 'planks', 'ochre'); box(m, -1.5, .55, -1.05, -1.05, .62, 1.5, 'planks', 'ochre'); q < 2 and [box(m, x - .05, .2, z - .05, x + .05, .55, z + .05, 'beam', 'tea') for x, z in ((-1.4, -1.3), (0, -1.3), (1.4, -1.3), (-1.3, 1.4))]
    m.put(roof(q, 5.3, 5.3, .78, 'yose', 'thatch', ov=1.05, c=.12, th=.26, rafter=0, under='bamboo', hafu=None)[0], 0, 2.35, 0); lathe(m, [(.42, 4.20), (.30, 4.42), (.10, 4.60), (.16, 4.74), (.01, 4.95)], 10 if q == 0 else 6, layer='noshi', pal='soot'); return m
@model('taiho', (2, 4))
def taiho(q):
    m = Mesh(); n = (14, 9, 6)[q]; t = Mesh(); lathe(t, [(.02, -1.02), (.09, -.98), (.05, -.88), (.21, -.82), (.23, -.55), (.20, -.50), (.18, .3), (.185, .34), (.15, .4), (.13, 1.25), (.17, 1.32), (.17, 1.42), (.09, 1.42), (.08, 1.0)], n, layer='metal', pal='bronze'); c, s = np.cos(np.pi / 2 - .14), np.sin(np.pi / 2 - .14); t.xf((np.array([[1, 0, 0], [0, c, -s], [0, s, c]], float), V(0, .86, .1))); m.put(t)
    [box(m, s * .30 - .07, .34, -1.2, s * .30 + .07, .86, .7, 'planks', 'hull') for s in (-1, 1)]; box(m, -.3, .34, -1.1, .3, .48, .6, 'planks', 'hull'); [cyl(m, (s * .40, .30, z), (s * .54, .30, z), .30, None, n, 'planks', 'hulldark') for s in (-1, 1) for z in (-.8, .45)]
    if q < 2: [lathe(m, [(.01, y - .12), (.09, y - .08), (.12, y), (.09, y + .08), (.01, y + .12)], 8, (x, 0, z), 'metal', 'iron') for x, y, z in ((1.0, .12, -.7), (1.22, .12, -.6), (1.1, .12, -.42), (1.1, .30, -.58))]
    return m
@model('hanadan', (11, 7.5))
def hanadan(q):
    """a walled herb and flower garden in the Dutch manner"""
    m = Mesh(); g = np.random.default_rng(6)
    for sx in (-1, 1):
        for sz in (-1, 1):
            x0, x1, z0, z1 = (.7, 5.0) if sx > 0 else (-5.0, -.7), 0, (.6, 3.3) if sz > 0 else (-3.3, -.6), 0; (x0, x1), (z0, z1) = x0, z0; box(m, x0, 0, z0, x1, .10, z1, 'doma', 'tea', faces='Y'); H = .42
            for a, b, c, d in ((x0, z0, x1, z0 + .28), (x0, z1 - .28, x1, z1), (x0, z0 + .28, x0 + .28, z1 - .28), (x1 - .28, z0 + .28, x1, z1 - .28)):
                if q == 2: box(m, a, 0, b, c, H, d, 'kariha', faces='xXzZY', taper=.03); continue
                h_ = Mesh(); long = c - a > d - b; hedge(h_, max(c - a, d - b), H, .30, q, int(abs(a * 7 + b * 13)) + 2, sprays=16); m.put(h_, (a + c) / 2, 0, (b + d) / 2, 0 if long else np.pi / 2)
            P = ('kiku', 'ayame', 'tsutsuji', 'nanohana') if sx * sz > 0 else ('nanohana', 'kiku', 'ayame', 'kiku')
            if q == 2: box(m, x0 + .3, .1, z0 + .3, x1 - .3, .34, z1 - .3, 'kariha', faces='xXzZY'); continue
            nx, nz = (12, 6) if q == 0 else (6, 3)
            for i in range(nx):
                for j in range(nz): x, z = x0 + .5 + (x1 - x0 - 1.0) * (i + .3 * g.random()) / (nx - 1), z0 + .45 + (z1 - z0 - .9) * (j + .3 * g.random()) / (nz - 1); k = P[int(j / nz * 4) % 4]; clump(m, k, x, z, (.46 + .16 * g.random()) * (.7 if k == 'tsutsuji' else 1) * (1 if q == 0 else 1.2), g, 3 if q == 0 else 2, .08, flag=4, rows=1)
    lathe(m, [(.55, -.2), (.55, .16), (.42, .20), (.17, .32), (.14, .95), (.30, 1.08), (.31, 1.16), (.01, 1.17)], 12 if q == 0 else 7, layer='kiriishi', pal='stone'); q < 2 and m.add([(0, 1.17, -.18), (0, 1.17, .16), (0, 1.42, -.18)], (1, 0, 0), [(0, 0), (1, 0), (0, 1)], [(0, 1, 2)], 'metal', 'bronze'); return m
@model('zosen', (12, 28))
def zosen(q):
    """a coastal ship on the stocks"""
    from models_ships import bezai
    m = Mesh(); s = Mesh(); s.put(bezai(max(q, 1), sail_up=False)); m.put(s, 0, 2.6, 0)
    for z in np.arange(-8, 9, 2.7): [box(m, x - .16, 0, z - .16, x + .16, 1.35, z + .16, 'beam', 'tea', grain='y') for x in (-1.0, 0, 1.0)]; q < 2 and [cyl(m, (sx * 3.6, 0, z), (sx * 1.7, 2.9, z), .10, .08, 5, 'beam', 'tea', False) for sx in (-1, 1)]
    for sx in (-1, 1):
        for z in np.linspace(-9.5, 9.5, 6): cyl(m, (sx * 3.4, 0, z), (sx * 3.4, 5.4, z), .07, .06, 5 if q == 0 else 4, 'bamboo', 'straw', False)
        [cyl(m, (sx * 3.4, h, -10), (sx * 3.4, h, 10), .055, None, 4, 'bamboo', 'straw', False) for h in (2.2, 4.3)]; box(m, sx * 3.0 - .45, 2.24, -9.8, sx * 3.0 + .45, 2.30, 9.8, 'planks', 'ochre')
    if q < 2: [box(m, x, y, -3 + z, x + .34, y + .12, 5 + z, 'planks', 'ochre') for x, y, z in ((5.0, 0, 0), (5.4, 0, .3), (5.8, 0, -.2), (5.15, .13, .2), (5.6, .13, 0))]; [crate(m, 5.4, -6 - i * 1.0, .7, 0, .2 * i, q=q) for i in range(2)]
    return m
def packhorse(q, coat, points, mane, cloth):
    """a horse at rest under three bales of rice, tied by the halter. q as in horse()"""
    m = H.horse(q, coat, points, mane, tack=False, light=True); F = H.steed.field(); hd = H.steed.hd; f = 6 if q <= 0 else 4; nz, na = {-1: (11, 23), 0: (7, 15), 1: (5, 9), 2: (4, 7)}[q]; z = np.linspace(-.43, .33, nz); A = np.linspace(-1, 1, na) * (1.72 - .30 * np.abs((z + .05) / .38) ** 7)[:, None]; X = F.onto(np.stack([np.sin(A) * .30, 1.08 + np.cos(A) * .30, np.repeat(z[:, None], na, 1)], -1), .020 if q <= 0 else .032); N = unit(F.slope(X.reshape(-1, 3))).reshape(X.shape); X[0], X[-1], X[:, 0], X[:, -1] = (X[i] - N[i] * .018 for i in (0, -1, (slice(None), 0), (slice(None), -1))); grid(m, X, N, np.stack([A * .30, np.repeat(z[:, None], na, 1)], -1), 'cloth', cloth)
    if q < 2:
        for z, y in ((-.27, 1.40), (.21, 1.42)): t = np.linspace(-1.5, 1.5, 11 if q <= 0 else 7); H.pipe(m, [(np.sin(k) * .30, y - .22 + np.cos(k) * .24, z) for k in t], [.030] * len(t), [.034] * len(t), 'tea', 0, f, 16 if q < 0 else 8)
        for z in (-.24, .17): H.pipe(m, [(-.50, .865, z), (-.72, .97, z), (-.735, 1.17, z), (-.52, 1.345, z), (-.24, 1.55, z), (0, 1.835, z), (.24, 1.55, z), (.52, 1.345, z), (.735, 1.17, z), (.72, .97, z), (.50, .865, z)], [.013] * 11, [.013] * 11, 'ochre', 0, f, 40 if q < 0 else 18)
        for P in [[hd(0, .055, .30), hd(s * .050, .020, .30), hd(s * .055, -.050, .30), hd(s * .024, -.100, .285), hd(0, -.105, .285)] for s in (-1, 1)] + [[hd(s * .060, -.045, .30), hd(s * .080, -.040, .17), hd(s * .082, -.020, .05), hd(s * .050, .020, -.035), hd(0, .040, -.055)] for s in (-1, 1)]: H.rope(m, P, .0095, 'ochre', .008, F, f, 16 if q < 0 else 8, 0, 'paint')
        H.pipe(m, [hd(0, -.112, .285), (.03, 1.13, 1.38), (.02, 1.04, 1.66), (0, 1.15, 1.93)], [.010] * 4, [.012] * 4, 'ochre', 0, f, 16 if q < 0 else 8)
    for M in m.M: M[:, 3] = np.where(M[:, 3] == H.WIND, 2, 0)
    for s in (-1, 1): tawara(m, s * .50, -.03, .90, 0, max(q, 0))
    return tawara(m, 0, -.03, 1.36, 0, max(q, 0))
@model('tsunagi', (7, 4))
def tsunagi(q):
    """two pack horses at the rail, with greens to eat"""
    m = Mesh(); [box(m, x - .075, 0, 1.0, x + .075, 1.32, 1.15, 'beam', 'dark') for x in (-2.8, 0, 2.8)]; cyl(m, (-3.05, 1.12, 1.075), (3.05, 1.12, 1.075), .055, .050, 8 if q == 0 else 5, 'beam', 'dark'); k = (-1, 1, 2)[q]
    m.put(packhorse(k, 'tea', 'hair', 'hair', 'indigo'), -1.45, 0, -.82, .07); m.put(packhorse(k, 'soot', 'black', 'black', 'persim'), 1.35, 0, -.86, -.11); [basket(m, x, .72, .30, .22, 0, 'leafy', q) for x in (-1.30, 1.15)]
    return m
@model('akari', (9, 1), [(-3, 2.6, 0, .8), (0, 2.5, 0, .8), (3, 2.6, 0, .8)])
def akari(q):
    """a string of red lanterns between two painted posts"""
    m = Mesh(); [(cyl(m, (s * 4.4, 0, 0), (s * 4.4, 3.7, 0), .09, .07, 7 if q == 0 else 5, 'paint', 'red', False), lathe(m, [(.13, 3.7), (.15, 3.82), (.02, 3.98)], 7 if q == 0 else 5, (s * 4.4, 0, 0), 'paint', 'gold')) for s in (-1, 1)]; t = np.linspace(-1, 1, 11 if q == 0 else 5); P = np.stack([t * 4.4, 3.6 - .55 * (1 - t * t), 0 * t], -1); sweep(m, P, [(-.015, .015), (-.015, -.015), (.015, 0)], 'straw', 'soot', closed=True)
    for x in np.linspace(-3.5, 3.5, 6 if q < 2 else 3): y = 3.6 - .55 * (1 - (x / 4.4) ** 2); lathe(m, hoops(.27, .54, y=y - .62) if q == 0 else [(.08, y - .62), (.22, y - .55), (.27, y - .36), (.22, y - .16), (.08, y - .09)], (20, 7, 5)[q], (x, 0, 0), 'cloth', 'red', EM); q == 0 and (rims(m, x, y - .62, 0, .27, .54), lathe(m, [(.09, y - .07), (.03, y + .01)], 6, (x, 0, 0), 'paint', 'gold'), cyl(m, (x, y - .62, 0), (x, y - .92, 0), .025, .035, 4, 'cloth', 'gold', False))
    return m
