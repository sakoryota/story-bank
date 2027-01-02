"""Town, samurai, temple, farm, harbour and foreign-quarter buildings. Every function takes q (0 near, 1 street, 2 far)."""
from jp import *
import figures as F
from plants import card, clump, rosette, hedge
from models_wares import label, inked
TAU = 2 * np.pi
MODELS = {}
def model(name, foot, lights=(), **meta):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, lights=[list(map(float, l)) for l in lights], **meta); return f
    return deco
EM = 220      # flag: glows after dark
KEN = 1.82

# ---------------------------------------------------------------- small props
def chochin(m, q, x, y, z, s=.23, pal='daikon', long=1.35):
    if q > 1: return m
    n = 18 if q == 0 else 6; pr = [(s * .45, -s * long), (s * .8, -s * long * .7), (s, 0), (s * .8, s * long * .7), (s * .45, s * long)]
    if q == 0: pr = hoops(s, 2 * s * long, y=-s * long)
    lathe(m, pr, n, (x, y, z), 'cloth', pal, flag=EM)
    for k in (-1, 1): cyl(m, (x, y + k * s * long, z), (x, y + k * (s * long + .06), z), s * .5, None, 6, 'paint', 'black')
    return m
def barrel(m, x, z, r=.34, h=.62, y=0, q=0, pal='tea', lie=None):
    t = Mesh(); lathe(t, [(r * .86, 0), (r, h * .5), (r * .9, h)], 12 if q == 0 else 6, layer='planks', pal=pal); cyl(t, (0, h - .03, 0), (0, h - .02, 0), r * .86, None, 12 if q == 0 else 6, 'planks', pal)
    if q == 0:
        for k in (.18, .82): lathe(t, [(r * .95, h * k - .03), (r * 1.0, h * k), (r * .95, h * k + .03)], 12, layer='straw')
    if lie is not None: t.xf((np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float), V(0, r, 0)))
    return m.put(t, x, y, z, lie or 0)
def tawara(m, x, z, y=0, rot=0, q=0, n=1, rows=1):
    t = Mesh()
    if q > 1:
        a = np.arange(6) * np.pi / 3; C_, S_ = .234 * np.cos(a), .226 * np.sin(a)      # from afar: every bale still a bale, its round end and the light along its back
        for j in range(rows):
            box(t, -(n - j) * .23 + .10, j * .38 + .02, -.34, (n - j) * .23 - .10, .34 + j * .38, .34, 'straw', 'tea', faces='zZ')
            for i in range(n - j):
                R = np.stack([(i - (n - j - 1) / 2) * .46 + C_, .22 + j * .38 + S_, 0 * a], -1)
                for s in (-1, 1): t.add(R + V(0, 0, .38 * s), V(0, 0, s), np.stack([C_, S_], -1), [(0, k, k + 1) for k in range(1, 5)], 'straw', ('cream', 'cream', 'straw')[(i * 5 + j * 3) % 3])
                for k in range(3): quad(t, R[k] + V(0, 0, .38), R[k + 1] + V(0, 0, .38), R[k + 1] - V(0, 0, .38), R[k] - V(0, 0, .38), 'straw', 'cream', n=unit(V(np.cos(a[k] + np.pi / 6), np.sin(a[k] + np.pi / 6), 0)))
        return m.put(t, x, y, z, rot)
    for j in range(rows):
        for i in range(n - j):
            c = V((i - (n - j - 1) / 2) * .46, .22 + j * .38, 0); pr = [(.02, -.355), (.13, -.360), (.175, -.385), (.205, -.375), (.224, -.30), (.233, -.14), (.236, 0), (.233, .14), (.224, .30), (.205, .375), (.175, .385), (.13, .360), (.02, .355)] if q == 0 else [(.02, -.38), (.19, -.38), (.235, -.2), (.235, .2), (.19, .38), (.02, .38)]
            u = Mesh(); lathe(u, pr, 15 if q == 0 else 7, layer='straw', pal='cream')
            if q == 0: [lathe(u, [(r - .004, k - .017), (r + .014, k), (r - .004, k + .017)], 15, layer='straw', pal='tea') for k, r in ((-.27, .226), (-.09, .234), (.09, .234), (.27, .226))]; k = np.random.RandomState(i * 7 + j * 31 + n); u.xf((np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]) @ np.diag([1 + .03 * k.rand(), .96 + .03 * k.rand(), .97 + .06 * k.rand()]), V(0, 0, .05 * (k.rand() - .5)))) if (a := k.rand() * 6) or True else 0
            u.xf((np.array([[1, 0, 0], [0, 0, 1], [0, 1, 0]], float), c)); t.put(u)
    return m.put(t, x, y, z, rot)
def tied(t, w, h, d, r=.013, turns=(0.,), across=(0.,)):
    """straw rope round a load w wide, h high and d deep, standing at the middle: once over it for every x in turns, once for every z in across, and knotted on top"""
    for k in turns: [box(t, k - r, a, b, k + r, c, e, 'straw', 'tea') for a, b, c, e in ((h, -d / 2 - r, h + r * 1.6, d / 2 + r), (0, d / 2, h, d / 2 + r * 1.6), (0, -d / 2 - r * 1.6, h, -d / 2))]
    for k in across: [box(t, a, b, k - r, c, e, k + r, 'straw', 'tea') for a, b, c, e in ((-w / 2 - r, h, w / 2 + r, h + r * 1.6), (w / 2, 0, w / 2 + r * 1.6, h), (-w / 2 - r * 1.6, 0, -w / 2, h))]
    if turns and across: cyl(t, (turns[0] - .035, h + .020, across[0] - .02), (turns[0] + .035, h + .026, across[0] + .02), .021, .017, 7, 'straw', 'tea'); [cyl(t, (turns[0], h + .02, across[0]), (turns[0] + .05 * s, h + .012, across[0] + .085), .008, .012, 5, 'straw', 'tea') for s in (-1, 1)]
def crate(m, x, z, s=.7, y=0, rot=0, pal='tea', h=None, q=0, mark=None):
    """a merchant's box of cedar boards: a lid that laps over, battens at its corners, roped both ways, the ware brushed on its front"""
    t = Mesh(); w, d, h = s / 2, s * .40, h or s * .66
    if q > 1: box(t, -w, 0, -d, w, h, d, 'planks', pal, faces='xXzZY'); return m.put(t, x, y, z, rot)
    box(t, -w, 0, -d, w, h - .045, d, 'planks', pal, faces='xXzZ'); box(t, -w - .016, h - .05, -d - .016, w + .016, h, d + .016, 'planks', pal, faces='xXzZYy')
    if q == 0: [box(t, a * w - (.055 if a > 0 else 0), 0, b * d - (.0 if b > 0 else .014), a * w + (.055 if a < 0 else 0), h - .05, b * d + (.014 if b > 0 else 0), 'beam', 'sugi', faces='xXzZ', grain='y') for a in (-1, 1) for b in (-1, 1)]; tied(t, 2 * w + .03, h, 2 * d + .03, .012, (-w * .42, w * .42), ())
    if mark: label(t, 0, h * .46, d + .004, h * .46, mark)
    return m.put(t, x, y, z, rot)
def kouri(m, x, z, w=.78, d=.50, h=.36, y=0, rot=0, q=0):
    """a travelling trunk of woven willow: two shells with round corners, the upper one slipped over the lower, tied with rope"""
    t = Mesh(); n = (28, 12, 8)[q]; sh = lambda k, a, b: lathe(t, [(k, a), (k * 1.02, (a + b) / 2), (k, b - .03), (k * .93, b), (.01, b + .006)], n, layer='straw', pal='ochre', sq=7)
    lathe(t, [(.95, 0), (.97, h * .3), (.97, h * .55)], n, layer='straw', pal='tea', sq=7); sh(1., h * .40, h); q == 0 and lathe(t, [(1.004, h * .40), (1.026, h * .43), (1.004, h * .46)], n, layer='straw', pal='tea', sq=7)
    t.xf((np.diag([w / 2, 1, d / 2]), V(0, 0, 0))); q == 0 and tied(t, w * 1.03, h + .004, d * 1.03, .012); return m.put(t, x, y, z, rot)
def produce(m, fill, x, y, z, r, seed=0):
    """what a basket is heaped with, piece by piece"""
    g = np.random.default_rng(seed); ring = lambda n, k, h: [(x + np.cos(a) * r * k, y + h, z + np.sin(a) * r * k) for a in np.arange(n) * 6.2832 / n + g.random()]
    if fill == 'daikon':
        for i in range(7): a = (i - 3) * r * .25; k = .035 + .030 * (i % 2); cyl(m, (x + a, y + k, z - r * .50), (x + a * .85, y + k + .01, z + r * .80), .033, .006, 7, 'paint', 'white', False); [cyl(m, (x + a, y + k, z - r * .48), (x + a + e * .05, y + k + .04, z - r * (.98 + .1 * abs(e))), .010, .020, 4, 'paint', 'leafy', False) for e in (-1, 0, 1)]
    elif fill in ('persim', 'plum', 'pink'):
        for p in ring(8, .66, .035) + ring(5, .34, .070) + ring(3, .16, .125): F.blob(m, p, (.054, .046, .054) if fill != 'plum' else (.040, .040, .066), 'nasu' if fill == 'plum' else fill, n=8, rot=F.rx(g.random()) if fill == 'plum' else None); F.blob(m, V(*p) + V(0, .042, 0), (.020, .008, .020), 'leafy', n=6)
    elif fill == 'fish':
        for i in range(7): a = (i - 3) * r * .26; k = .04 + .022 * (i % 2); F.blob(m, (x + a, y + k, z), (.030, .024, .150), 'fish', n=8); quad(m, (x + a - .004, y + k, z - .14), (x + a + .004, y + k, z - .14), (x + a + .040, y + k + .02, z - .215), (x + a - .040, y + k + .02, z - .215), 'paint', 'iron', n=UP)
    elif fill == 'leafy':
        for p in ring(6, .58, .05) + ring(2, .20, .12): F.blob(m, p, (.090, .075, .090), 'leafy', n=9); [quad(m, V(*p) + V(np.cos(a - .5) * .06, .0, np.sin(a - .5) * .06), V(*p) + V(np.cos(a + .5) * .06, .0, np.sin(a + .5) * .06), V(*p) + V(np.cos(a + .4) * .135, .055, np.sin(a + .4) * .135), V(*p) + V(np.cos(a - .4) * .135, .055, np.sin(a - .4) * .135), 'paint', 'green', n=V(np.cos(a) * .5, 1, np.sin(a) * .5)) for a in np.arange(6) * 1.047]
    else: lathe(m, [(r * .93, -.01), (r * .70, .070), (r * .40, .128), (r * .15, .155), (.004, .160)], 18, (x, y, z), 'paint', fill)
def basket(m, x, z, r=.34, h=.24, y=0, fill='persim', q=0):
    if q: lathe(m, [(r * .7, 0), (r, h)], 6, (x, y, z), 'straw', 'tea'); lathe(m, [(r * .96, h * .9), (r * .6, h * 1.35), (.01, h * 1.5)], 6, (x, y, z), 'paint', 'nasu' if fill == 'plum' else fill); return m
    lathe(m, [(r * .70, 0), (r * .80, h * .25), (r * .93, h * .70), (r, h * .97), (r * 1.035, h), (r * .97, h * 1.01), (r * .90, h * .75)], 20, (x, y, z), 'straw', 'tea'); lathe(m, [(r * .92, h * .78), (.004, h * .80)], 20, (x, y, z), 'straw', 'soot'); produce(m, fill, x, y + h * .80, z, r * .92, int(abs(x * 31 + z * 17))); return m
def sign(m, q, x, y, z, w=.58, rot=0., cells=(), wood='sugi', ink='black'):
    """a shop sign hung out over the street: pale wood, the trade brushed on it on both sides, a small roof against the rain"""
    if q > 1: return m
    t = Mesh(); k = max(1, len(cells)); h = w * .96 * k + .12; box(t, -w / 2, -h / 2, -.032, w / 2, h / 2, .032, 'planks' if wood == 'sugi' else 'paint', wood, grain='y'); [box(t, *c, 'beam', 'grey') for c in ((-w / 2 - .04, -h / 2 - .04, -.045, -w / 2 + .012, h / 2 + .04, .045), (w / 2 - .012, -h / 2 - .04, -.045, w / 2 + .04, h / 2 + .04, .045), (-w / 2, -h / 2 - .04, -.045, w / 2, -h / 2 + .012, .045), (-w / 2, h / 2 - .012, -.045, w / 2, h / 2 + .04, .045))]
    for e in (-1, 1): quad(t, (-w / 2 - .12, h / 2 + .06, e * .17), (w / 2 + .12, h / 2 + .06, e * .17), (w / 2 + .12, h / 2 + .19, 0), (-w / 2 - .12, h / 2 + .19, 0), 'planks', 'grey', n=V(0, 1, e * .7)); quad(t, (-w / 2 - .12, h / 2 + .04, e * .17), (w / 2 + .12, h / 2 + .04, e * .17), (w / 2 + .12, h / 2 + .17, 0), (-w / 2 - .12, h / 2 + .17, 0), 'planks', 'dark', n=V(0, -1, -e * .7))
    [label(t, 0, h / 2 - .06 - w * .96 * (i + .5), e * .0345, w * .88, c, ink, V(0, 0, e)) for e in (-1, 1) for i, c in enumerate(cells)]; return m.put(t, x, y, z, rot)
def stones(m, q, r, W, D, y, seed=1):
    if q: return m
    g = np.random.default_rng(seed)
    for z in (-.62, .62):
        for x in np.arange(-W / 2 + .5, W / 2 - .3, .95):
            xx, zz = x + g.uniform(-.2, .2), z * D / 2 * g.uniform(.86, 1.05); yy = float(r.yat(xx, zz)); s = g.uniform(.11, .19); lathe(m, [(.01, -.05), (s, .02), (s * .8, s * .75), (.01, s)], 6, (xx, y + yy, zz), 'kiriishi', 'stone')
    for z in (-.62, .62): yy = float(r.yat(0, z * D / 2)); cyl(m, (-W / 2, y + yy + .05, z * D / 2 * .93), (W / 2, y + yy + .05, z * D / 2 * .93), .05, None, 5, 'bamboo')
    return m

# ---------------------------------------------------------------- townhouses
def machiya(q, n=4, depth=11., two=True, spec='kKdo', up='mmwm', tile='sangawara', wall='tsuchikabe', wpal='none', h1=2.75, h2=2.15, pitch=.42, udatsu=False, heavy=False, side='g', rail2=False, lamp=1, sg=(), c=.10, back='wsdw', mark=None):
    m = Mesh(); w = n * KEN; y0 = .32; plinth(m, w + .3, depth + .3, y0, q); H1 = y0 + h1; k = dict(wall=wall, wpal=wpal)
    cover, char = dict(g=(.55, False), b=(.60, True), w=(.30, False))[side]; F, B = depth / 2, -depth / 2
    ye = H1 + (h2 if two else 0); body(m, q, w, depth, y0, H1, S=spec, N=None, E=None, W=None, head=2.25, post=.115, ppal='grey', mark=mark, **k); body(m, q, w, depth, y0, H1, S=None, N=(back * 3)[:n], E=None, W=None, head=2.25, post=.095, ppal='stone', **k); [flank(m, q, a_, b_, y0, ye, cover if two else min(.9, cover * 1.45), wall, wpal, char, .06) for a_, b_ in (((w / 2, 0, F), (w / 2, 0, B)), ((-w / 2, 0, B), (-w / 2, 0, F)))]
    if two:
        body(m, q, w, depth, H1, ye, S=(up * 3)[:n], N=None, E=None, W=None, noren=None, sill=.06, post=.10, ppal='grey', **k); flank(m, q, (w / 2, 0, B), (-w / 2, 0, B), H1, ye, .42, wall, wpal, char)
        pent(m, q, w + .5, depth / 2, H1 - .42, 1.15, tile, posts=0)
        if rail2: rail(m, q, [(-w / 2 + .1, depth / 2 + .35), (w / 2 - .1, depth / 2 + .35)], H1 + .12, .8)
    ov, ovx = (1.0 if not two else .85), .45; rf, r = roof(q, w + 2 * ovx, depth + 2 * ov, pitch, 'kiri', tile, c=c, lift=.10 if 'gawara' in tile else 0, th=.13, ov=ov, ovx=ovx, rw=.42 if heavy else .30, rh=.62 if heavy else .34, gable=wall, gpal=wpal, hafu='white' if heavy else 'dark', rafter=.46, deco=True)
    ey = ye - float(r.H(ov)) + .12; m.put(rf, 0, ey, 0)
    if tile == 'itabuki': stones(m, q, r, w, depth, ey + .02, n)
    if udatsu:
        for s in (-1, 1): box(m, s * w / 2 - .14, H1 - .6, depth / 2 - .1, s * w / 2 + .14, ye + .5, depth / 2 + .95, 'shikkui', faces='xXzZ'); t, _ = roof(max(q, 1), .7, 1.5, .5, 'kiri', 'sangawara', ov=.2, ovx=.1, rw=.2, rh=.2, deco=False, hafu=None); m.put(t, s * w / 2, ye + .48, depth / 2 + .45, np.pi / 2)
    if lamp: [chochin(m, q, x, H1 - .90, depth / 2 + .78, .20, long=1.25) for x in np.linspace(-w / 2 + .5, w / 2 - .5, lamp + 1)[:lamp]]
    if sg: sign(m, q, w / 2 - .5, H1 + .82, depth / 2 + .62, rot=np.pi / 2, cells=sg)
    return m
def goods(m, q, x, z, kind, seed=0):
    if q > 1: return m
    g = np.random.default_rng(seed)
    if kind == 'food':
        for i in range(4): basket(m, x + i * .72, z + g.uniform(-.06, .06), .31, .20, .0, ('persim', 'daikon', 'leafy', 'fish', 'plum', 'ochre')[(i * (1 + seed % 2) + seed * 2) % 6], q)
    elif kind == 'rice': tawara(m, x + .9, z, 0, 0, q, 4, 3)
    elif kind == 'sake':
        for i in range(3): barrel(m, x + i * .76, z, .36, .66, 0, q, 'straw')
        for i in range(2): barrel(m, x + .38 + i * .76, z, .36, .66, .66, q, 'straw')
    elif kind == 'cloth':
        P = ('indigo', 'bronze', 'kinu', 'navy', 'susu', 'grey', 'deepred', 'cream', 'tea'); box(m, x - .1, 0, z - .3, x + 1.9, .35, z + .3, 'planks', 'tea')
        if q: [box(m, x + i * .36, .35, z - .25, x + i * .36 + .3, .55 + .1 * (i % 3), z + .2, 'cloth', P[(i + seed) % 9]) for i in range(5)]; return m
        for k in range(3):                              # bolts of cloth, stacked, and one unrolled over the edge
            for i in range(9 - k): c = V(x + .11 + (i + k / 2) * .150, .425 + k * .130, z - .02); p = P[(i * 2 + k * 3 + seed) % 9]; cyl(m, c - V(0, 0, .19), c + V(0, 0, .19), .074, None, 12, 'cloth', p, False); [lathe(m, [(.074, 0), (.052, .004), (.050, .001), (.024, .004), (.004, .004)], 12, c, 'paint', 'cream') if False else m.add(np.vstack([c + V(0, 0, s * .190), [c + V(np.cos(a) * .072, np.sin(a) * .072, s * .190) for a in np.arange(12) * TAU / 12]]), V(0, 0, s), np.zeros((13, 2)), [(0, j + 1, (j + 1) % 12 + 1) for j in range(12)], 'paint', 'cream') for s in (-1, 1)]
        u, k = np.meshgrid(np.linspace(0, .34, 7), np.linspace(0, 1, 10)); B = np.stack([x + 1.50 + u, np.where(k < .4, .365 + .004 * np.sin(u * 40), .365 - (k - .4) * .52), z - .16 + np.where(k < .4, k / .4 * .47, .47 + .008 * np.sin(u * 30))], -1); grid(m, B, unit(np.stack([0 * u, 1 - k * .8, k * 1.2], -1)), np.stack([u, -k], -1), 'cloth', P[(seed + 2) % 9])
    elif kind == 'pots':
        S = ([(.55, 0), (.60, .02), (.86, .22), (1., .46), (.97, .64), (.78, .84), (.52, .97), (.50, 1.04), (.60, 1.12), (.56, 1.13), (.42, 1.02)], [(.42, 0), (.46, .03), (.74, .18), (.82, .40), (.66, .64), (.36, .86), (.29, 1.05), (.32, 1.26), (.44, 1.36), (.41, 1.36), (.25, 1.22)], [(.50, 0), (.52, .05), (.80, .12), (.98, .30), (1.04, .52), (1.02, .52), (.90, .30), (.4, .12)])
        for i in range(7): k = (0, 1, 2, 0, 2, 1, 0)[i]; s_ = g.uniform(.80, 1.08) * (.235, .20, .19)[k]; at = V(x + (i % 4) * .52 + (.26 if i > 3 else 0), 0, z + (i // 4) * .34 - .10); p = ('kuri', 'ashi', 'white', 'tea', 'bronze', 'soot')[(i * 5 + seed) % 6]; [lathe(m, [(a * s_, b * s_ * (1.35 if k != 2 else 1.)) for a, b in (S[k] if q == 0 else S[k][::3])], 22 if q == 0 else 6, at + V(0, e * s_ * .20, 0), 'paint', p) for e in (range(4) if k == 2 and q == 0 else (0,))]; q == 0 and k == 1 and lathe(m, [(.745 * s_, .24 * s_), (.835 * s_, .52 * s_), (.80 * s_, .64 * s_)], 22, at, 'paint', 'indigo')
    return m

def mk(name, foot, lights, goodsk=None, **k):
    @model(name, foot, lights)
    def f(q):
        m = machiya(q, **k)
        if goodsk: goods(m, q, -foot[0] / 2 + .8, foot[1] / 2 - .25, goodsk, len(name))
        return m
L = lambda w, d, *x: [(a, 2.2, d / 2 + 1., .9) for a in (x or (0,))]
mk('machi_a', (5.6, 10.5), L(5.6, 10.5), n=3, depth=9.6, spec='kKd', up='mwm', mark=(2, 3))
mk('machi_b', (7.4, 11.5), L(7.4, 11.5), 'food', n=4, depth=10.5, spec='ookd', up='hhm', wall='shikkui', side='b', sg=((3, 0),), mark=(3, 0))
mk('machi_c', (9.3, 13), L(9.3, 13, -2, 2), 'cloth', n=5, depth=12, spec='ookdK', up='mmwmm', wall='shikkui', udatsu=True, lamp=2, sg=((0, 0), (1, 0)), mark=(0, 0))
mk('machi_d', (5.6, 8.5), L(5.6, 8.5), n=3, depth=7.6, two=False, spec='kdk', tile='itabuki', pitch=.30, c=0, lamp=0, mark=(3, 3))
mk('machi_e', (7.4, 9), L(7.4, 9), 'food', n=4, depth=8.2, two=False, spec='odkw', tile='itabuki', pitch=.30, c=0, side='b', mark=(1, 1))
mk('machi_f', (11.2, 14), L(11.2, 14, -3, 0, 3), 'rice', n=6, depth=13, spec='ooodKK', up='mhmmhm', wall='shikkui', wpal='grey', h1=3.1, h2=2.6, pitch=.52, heavy=True, udatsu=False, side='w', lamp=3, sg=((3, 1),), c=.18, mark=(3, 1))
mk('machi_g', (5.6, 12), L(5.6, 12), n=3, depth=11, spec='dKk', up='kkk', side='w', h2=2.3, rail2=False, mark=(2, 0))
mk('machi_h', (7.4, 10.5), L(7.4, 10.5), 'pots', n=4, depth=9.6, spec='kdoo', up='ksks', wall='tsuchikabe', side='b', h2=2.35, mark=(3, 2))
mk('nagaya', (14.8, 6.2), L(14.8, 6.2, -4, 4), n=8, depth=5.4, two=False, spec='kdkdkdkd', tile='itabuki', pitch=.30, c=0, side='b', lamp=0, back='w')
mk('hatago', (11.2, 12), L(11.2, 12, -4, 0, 4), n=6, depth=11, spec='kddKkk', up='sksssk', h1=3., h2=2.6, side='w', rail2=True, lamp=4, mark=(1, 3))

@model('kura_a', (5.4, 7.4))
def kura_a(q, w=4.6, d=6.4, h=4.9, plain='shikkui', wp='none', clad=False):
    """a storehouse of thick plaster, tiles set in lime round its foot. clad: charred boards over the plaster between the two courses, against the rain"""
    m = Mesh(); plinth(m, w + .5, d + .5, .45, q); steps(m, q, 1.7, 2, d / 2 + .25, .15, .32)
    body(m, q, w, d, .45, 1.95, S='n' if 0 else 'w', N='w', E='w', W='w', wall='namako', posts=False); body(m, q, w, d, 1.95, .45 + h, S='w', N='w', E='w', W='w', wall=plain, wpal=wp, posts=False)
    if clad:
        y0, y1 = 2.09, .45 + h - .48
        for a, b in (((-w / 2, 0, d / 2), (w / 2, 0, d / 2)), ((w / 2, 0, -d / 2), (-w / 2, 0, -d / 2)), ((w / 2, 0, d / 2), (w / 2, 0, -d / 2)), ((-w / 2, 0, -d / 2), (-w / 2, 0, d / 2))):
            a, b, dd, nn = dirs(a, b); L = np.linalg.norm(b - a); panel(m, a, dd, nn, 0, L, y0, y1, .040, 'shitami', sub=(3, 3) if q == 0 else (1, 1)); q == 0 and [bar(m, a, dd, nn, u - .05, u + .05, y0, y1, .060, 'beam', 'soot') for u in (.045, L - .045)]
    if q < 2:
        z = d / 2; bar(m, V(-w / 2, 0, z), V(1, 0, 0), V(0, 0, 1), w / 2 - 1.0, w / 2 + 1.0, .45, 2.75, .10, plain, wp); panel(m, V(-w / 2, 0, z), V(1, 0, 0), V(0, 0, 1), w / 2 - .62, w / 2 + .62, .5, 2.5, .13, 'planks', 'soot'); pent(m, q, 2.6, z, 2.9, 1.0, brackets=False)
        for s, dz in ((1, 0), (-1, 0)): a = V(s * w / 2, 0, 0); bar(m, a, V(0, 0, -s), V(s, 0, 0), -.5, .5, 3.4, 4.35, .10, plain, wp); panel(m, a, V(0, 0, -s), V(s, 0, 0), -.3, .3, 3.52, 4.2, .12, 'koshi', 'soot', uv=(.1, .1, .6, .6))
        for y in (1.95, .45 + h - .5): [bar(m, V(*p), V(*dd), V(*nn), 0, l, y, y + .16, .07, plain, wp) for p, dd, nn, l in (((-w / 2, 0, z), (1, 0, 0), (0, 0, 1), w), ((w / 2, 0, -z), (-1, 0, 0), (0, 0, -1), w), ((w / 2, 0, z), (0, 0, -1), (1, 0, 0), d), ((-w / 2, 0, -z), (0, 0, 1), (-1, 0, 0), d))]
    rf, r = roof(q, d + 1.1, w + 1.5, .62, 'kiri', 'sangawara', ov=.75, ovx=.55, c=.12, rw=.38, rh=.5, hafu='white', gable=plain, gpal=wp, rafter=0, under=plain, upal='none', deco=False, lift=.08); m.put(rf, 0, .45 + h - float(r.H(.75)) + .14, 0, np.pi / 2); return m
@model('kura_b', (7.2, 11.5))
def kura_b(q): return kura_a(q, 6.2, 10.4, 5.6)
@model('kura_c', (5.4, 7.4))
def kura_c(q): return kura_a(q, clad=True)

@model('sakaya', (14.8, 14), [(-4, 2.2, 8, 1), (4, 2.2, 8, 1)])
def sakaya(q):
    m = machiya(q, 7, 12.5, True, 'kkooddK', 'wmmhmmw', wall='shikkui', h1=3.2, h2=2.8, pitch=.5, heavy=True, side='b', lamp=2, sg=((0, 1),), c=.15, mark=(0, 1))
    if q < 2:
        lathe(m, [(.02, -.56), (.22, -.52), (.40, -.40), (.52, -.21), (.56, 0), (.52, .21), (.40, .40), (.22, .52), (.02, .56)] if q == 0 else [(.02, -.55), (.42, -.36), (.56, 0), (.42, .36), (.02, .55)], 22 if q == 0 else 8, (2.1, 3.0, 7.4), 'thatch', 'leafy'); cyl(m, (2.1, 3.5, 7.4), (2.1, 4.3, 7.1), .02, None, 4, 'planks', 'tea'); goods(m, q, -6.6, 6.9, 'sake', 1); goods(m, q, 4.6, 7.0, 'sake', 2)
        for i in range(3): barrel(m, 8.2, -4 + i * 2.1, .95, 1.7, 0, q)
    return m
@model('kajiya', (8.4, 10), [(-1.5, 1.2, 4.6, 1.6)], smoke=(1.2, 6.6, 0))
def kajiya(q):
    m = machiya(q, 4, 8.6, False, 'oodb', tile='sangawara', wall='tsuchikabe', wpal='tea', side='b', h1=3.0, lamp=0, pitch=.48, mark=(2, 1)); pent(m, q, 5.2, 4.3, 2.75, 1.8, 'itabuki', .22, -1.2, posts=3)
    t, _ = roof(max(q, 1), 2.6, 1.9, .5, 'kiri', 'sangawara', ov=.35, ovx=.25, rw=.22, rh=.25, hafu=None, deco=False); body(m, max(q, 1), 2., 1.1, 5.0, 6.05, 'k', 'k', 'w', 'w', cx=1.2, posts=False); m.put(t, 1.2, 5.95, 0)
    if q < 2:
        box(m, -3.0, 0, 3.4, -1.4, .75, 4.6, 'tsuchikabe', 'soot'); box(m, -2.7, .74, 3.7, -1.7, .80, 4.3, 'cloth', 'persim', faces='Y', flag=EM); cyl(m, (-.6, 0, 4.7), (-.6, .55, 4.7), .24, None, 8, 'planks', 'soot'); box(m, -.78, .55, 4.6, -.42, .72, 4.8, 'metal', 'iron')
        for i in range(5): cyl(m, (.6 + i * .16, .1, 4.4), (.6 + i * .16, 1.35, 4.15), .028, None, 5, 'metal', 'iron')
    return m
@model('shibai', (15, 17), [(-4, 2.4, 9, 1.4), (0, 2.4, 9, 1.4), (4, 2.4, 9, 1.4)], hero=1)
def shibai(q):
    m = Mesh(); w, d = 13.2, 15; plinth(m, w + .4, d + .4, .4, q); steps(m, q, 8.4, 2, d / 2 + .2, .133, .38); body(m, q, w, d, .4, 3.6, 'dooooood'[:7], 'bbbb', 'bgbgb', 'bgbgb', wall='shikkui', wpal='cream', head=2.5); body(m, q, w, d, 3.6, 6.4, 'hsssssh', 'wwww', 'wwwww', 'wwwww', wall='shikkui', wpal='cream', noren=None)
    pent(m, q, w + .8, d / 2, 3.35, 1.4, 'sangawara'); rf, r = roof(q, d + 1.4, w + 2.2, .5, 'irimoya', 'sangawara', ov=1., ovx=.7, c=.2, lift=.25, rw=.42, rh=.6, hafu='soot'); m.put(rf, 0, 6.0, 0, np.pi / 2)
    body(m, q, 3.4, 2.2, 6.2, 9.0, 'www', 'w', 'w', 'w', cz=d / 2 - .9, wall='cloth', wpal='indigo'); t, _ = roof(q, 4.4, 3.6, .5, 'kiri', 'itabuki', ov=.6, ovx=.4, rw=.24, rh=.24); m.put(t, 0, 8.95, d / 2 - .9)
    if q < 2:
        for i in range(7): x = -w / 2 + .9 + i * (w - 1.8) / 6; chochin(m, q, x, 4.75, d / 2 + 1.2, .30, ('daikon', 'red')[i % 2]); box(m, x - .62, 5.35, d / 2 + .12, x + .62, 6.35, d / 2 + .2, 'cloth', ('red', 'indigo', 'gold', 'plum', 'patina', 'persim', 'navy')[i])
        for i in range(6): x = -w / 2 - 1.2 if i < 3 else w / 2 + 1.2; nobori(m, q, x, d / 2 + .5 + (i % 3) * 1.4, 6.2, ('accent', 'red', 'indigo')[i % 3])
    return m
@model('yuya', (9.6, 13), [(0, 2.4, 7.3, 1.2)], smoke=(2.6, 9.5, -4.5))
def yuya(q):
    m = Mesh(); w, d = 8.8, 11.8; plinth(m, w + .4, d + .4, .5, q); steps(m, q, 2.9, 3, d / 2 + .2, .125, .36); body(m, q, w, d, .5, 4.2, 'wkDkw', 'bbb', 'gwgw', 'gwgw', wall='shikkui', head=2.4, mark=(1, 3)); [(chochin(m, q, x, 2.12, d / 2 + 1.36, .21, 'cream', 1.3), q == 0 and inked(m, q, x, 2.12, d / 2 + 1.36, .21, .546, .27, (1, 3)), q < 2 and cyl(m, (x, 2.40, d / 2 + 1.36), (x, 2.95, d / 2 + 1.36), .005, None, 4, 'cloth', 'soot', False)) for x in (-1.5, 1.5)]; rf, r = roof(q, d + 1.4, w + 2., .56, 'irimoya', 'sangawara', ov=.95, ovx=.7, c=.25, lift=.3, rw=.4, rh=.55, hafu='soot'); m.put(rf, 0, 3.85, 0, np.pi / 2)
    m.put(karahafu(q, 4.6, 2.4, 1.1, 'sangawara', 'soot'), 0, 3.0, d / 2 + 1.9); [box(m, s * 1.9 - .1, 0, d / 2 + 1.5, s * 1.9 + .1, 3.0, d / 2 + 1.7, 'beam', 'soot', faces='xXzZ', grain='y') for s in (-1, 1)]; cyl(m, (2.6, 0, -4.5), (2.6, 9.3, -4.5), .42, .34, 8 if q < 2 else 4, 'kiriishi'); return m
@model('hinomi', (3.4, 3.4), [(0, 7.6, 0, .6)])
def hinomi(q):
    m = Mesh(); h = 8.4; p0, p1 = 1.5, .95
    for sx in (-1, 1):
        for sz in (-1, 1): cyl(m, (sx * p0, -.5, sz * p0), (sx * p1, h, sz * p1), .13, .11, 6 if q == 0 else 4, 'beam', 'soot')
    if q < 2:
        for y in (2.2, 4.4, 6.4):
            r = p0 + (p1 - p0) * y / h
            for a, b in (((-r, -r), (r, -r)), ((r, -r), (r, r)), ((r, r), (-r, r)), ((-r, r), (-r, -r))): cyl(m, (a[0], y, a[1]), (b[0], y, b[1]), .07, None, 4, 'beam', 'soot'); cyl(m, (a[0], y, a[1]), (b[0] * .93, min(y + 2, h), b[1] * .93), .045, None, 4, 'beam', 'soot')
    box(m, -1.3, h - 1.7, -1.3, 1.3, h - 1.55, 1.3, 'planks', 'dark'); body(m, q, 2.4, 2.4, h - 1.55, h - .55, 'b', 'b', 'b', 'b', posts=False); rf, _ = roof(q, 3.7, 3.7, .62, 'yose', 'sangawara', c=.25, lift=.12, ov=.7, rw=.22, rh=.22, rafter=.5); m.put(rf, 0, h + .05, 0)
    if q < 2: lathe(m, [(.20, -.5), (.18, -.2), (.13, -.04), (.02, 0)], 8, (0, h, 0), 'metal', 'bronze'); n = 6 if q == 0 else 3; cyl(m, (0, h - .42, .17), (0, h - .50, 1.34), .016, None, n, 'straw', 'straw', False); cyl(m, (0, h - .50, 1.34), (0, 1.34, 1.78), .020, None, n, 'straw', 'straw', False); lathe(m, [(.008, -.34), (.052, -.26), (.044, -.06), (.060, -.03), (.056, .02), (.018, .05)], n + 2, (0, 1.34, 1.78), 'straw', 'straw')   # the rope, led over the rail and down to where a hand can take it
    return m
def nobori(m, q, x, z, h=5., pal='accent', w=.62):
    if q > 1: return m
    cyl(m, (x, 0, z), (x, h, z), .045, .03, 5, 'bamboo'); cyl(m, (x, h - .1, z), (x + w + .05, h - .1, z), .02, None, 4, 'bamboo')
    for s in (1, -1): quad(m, (x + .05, h - .15 - h * .62, z), (x + w, h - .15 - h * .62, z), (x + w, h - .12, z), (x + .05, h - .12, z), 'cloth', pal, sub=(2, 5), flag=-60, n=V(0, 0, s))
    return m
# ---------------------------------------------------------------- samurai quarter
@model('dobei', (3.64, .5))
def dobei(q, pal='none', wall='shikkui', h=1.75, sama=False, base=.45, boards=0.):
    m = Mesh(); L = 1.82; box(m, -L, -1.2, -.30, L, base, .30, 'kiriishi', faces='zZY'); box(m, -L, base, -.16, L, base + h, .16, wall, pal, faces='zZ')
    if q == 0 and not sama: [bar(m, V(-L, 0, .16), V(1, 0, 0), V(0, 0, 1), u - .06, u + .06, base, base + h, .03, 'beam', 'dark') for u in (.06, 1.82)]
    if sama and q < 2:
        for x, w, hh in ((-.9, .17, .52), (.9, .27, .27)):
            for s in (1, -1): y_ = base + h * boards + .24 + (.12 if hh < .4 else 0); panel(m, V(x, 0, .16 * s), V(s, 0, 0), V(0, 0, s), -w / 2 - .05, w / 2 + .05, y_ - .05, y_ + hh + .05, .012, wall, 'grey'); panel(m, V(x, 0, .16 * s), V(s, 0, 0), V(0, 0, s), -w / 2, w / 2, y_, y_ + hh, .016, 'planks', 'black')
    if boards:
        for s in (1, -1): panel(m, V(-L * s, 0, .16 * s), V(s, 0, 0), V(0, 0, s), 0, 2 * L, base, base + h * boards, .05, 'shitami', 'none'); q < 2 and bar(m, V(-L * s, 0, .16 * s), V(s, 0, 0), V(0, 0, s), 0, 2 * L, base + h * boards - .02, base + h * boards + .05, .07, 'planks', 'soot')
    wide = 1.36 if boards else 1.0; r = Roof(2 * L, wide, .62, 'kiri', c=.05); e = wide / 2
    for sd in 'Zz': slope(m, r, sd, max(q, 0 if q == 0 else 1), 'sangawara', off=base + h)
    for s in (1, -1): quad(m, (-L, base + h - .10, e * s), (L, base + h - .10, e * s), (L, base + h, e * s), (-L, base + h, e * s), 'noshi', n=V(0, 0, s)); quad(m, (-L, base + h - .1, .16 * s), (L, base + h - .1, .16 * s), (L, base + h - .1, e * s), (-L, base + h - .1, e * s), wall, pal, n=V(0, -1, 0))
    ridge(m, np.array([(-L, base + h + r.rise - .04, 0), (L, base + h + r.rise - .04, 0)]), .24, .20, max(q, 1), cap=False); return m
@model('dobei_k', (3.64, .5))
def dobei_k(q): return dobei(q, 'none', 'tsuchikabe', 1.5)
@model('dobei_s', (3.64, .5))
def dobei_s(q): return dobei(q, 'none', 'shikkui', 2.05, True, .12, .46)
@model('ikegaki', (3.64, .8))
def ikegaki(q):
    return hedge(Mesh(), 3.64, 1.36, .66, q)
@model('takegaki', (3.64, .3))
def takegaki(q):
    m = Mesh(); [quad(m, (-1.82, -.4, .03 * s), (1.82, -.4, .03 * s), (1.82, 1.35, .03 * s), (-1.82, 1.35, .03 * s), 'bamboo', n=V(0, 0, s)) for s in (1, -1)]
    if q < 2: [cyl(m, (-1.82, y, .06), (1.82, y, .06), .035, None, 4, 'bamboo', 'soot') for y in (.35, .95, 1.36)]
    return m
def wing(q, w, d, kind='irimoya', tile='sangawara', h=3.0, S=None, N=None, E=None, W=None, fl=.75, pitch=.5, eng=True, wall='shikkui', ov=1.25, lift=.12, c=.18, rw=.36, rh=.46, hafu='dark', pal='none', gable=None, **kw):
    """single-storey hall raised on posts with a veranda on the front"""
    m = Mesh(); nb = max(2, int(round(w / KEN))); db = max(2, int(round(d / KEN))); box(m, -w / 2 - .2, -1.2, -d / 2 - .2, w / 2 + .2, .22, d / 2 + .2, 'kiriishi', faces='xXzZY')
    box(m, -w / 2, .22, -d / 2, w / 2, fl, d / 2, 'planks', 'black', faces='xXzZ')
    body(m, q, w, d, fl, fl + h, S or ('sk' * nb)[:nb], N or ('wwsw' * nb)[:nb], E or ('wsw' * db)[:db], W or ('wws' * db)[:db], wall=wall, noren=None, head=2.15)
    if eng:
        box(m, -w / 2 - .1, fl - .12, d / 2, w / 2 + .1, fl, d / 2 + 1.05, 'planks', 'tea', faces='xXZYy')
        if q == 0: [box(m, x - .06, -.4, d / 2 + .85, x + .06, fl - .1, d / 2 + .97, 'beam', 'dark', faces='xXzZ') for x in np.arange(-w / 2, w / 2 + .1, KEN)]
    rf, r = roof(q, w + 2 * ov, d + 2 * ov, pitch, kind, tile, ov=ov, ovx=.7, c=c, lift=lift, rw=rw, rh=rh, hafu=hafu, gable=gable or wall, rafter=.45, **kw); m.put(rf, 0, fl + h - float(r.H(ov)) + .14, 0); return m
@model('buke_a', (20, 17), [(2, 2, 7, .8), (-6, 2, 5, .6)])
def buke_a(q):
    m = wing(q, 14.5, 9., 'irimoya', S='sssssswk'); m.put(wing(q, 7.3, 6.4, 'irimoya', S='kss', h=2.7), -6, 0, 6.2 - 13, np.pi / 2); g = Mesh(); g.put(karahafu(q, 4.2, 3.2, .95, 'sangawara', 'soot'), 0, 3.15, 2.6)
    [box(g, s * 1.6 - .11, 0, 2.1, s * 1.6 + .11, 3.15, 2.32, 'beam', 'soot', faces='xXzZ', grain='y') for s in (-1, 1)]; box(g, -1.9, 0, -.4, 1.9, .42, 2.0, 'planks', 'tea', faces='xXZY'); m.put(g, 3.6, 0, 5.0); return m
@model('buke_b', (13, 11), [(0, 2, 5, .6)])
def buke_b(q): return wing(q, 10.9, 6.6, 'yose', 'itabuki', 2.6, S='ssskkw', pitch=.42, c=0, lift=0, wall='tsuchikabe', rw=.3, rh=.3)
@model('buke_c', (13, 11), [(0, 2, 5, .6)])
def buke_c(q): return wing(q, 10.9, 7.3, 'irimoya', 'thatch', 2.5, S='kssswd', pitch=.92, c=.05, lift=0, wall='tsuchikabe', th=.42, ov=1.1)
@model('nagayamon', (16.4, 5), [(0, 2.4, 3, .8)])
def nagayamon(q):
    m = Mesh(); w, d = 15.4, 4.2; plinth(m, w + .3, d + .3, .3, q)
    for s in (-1, 1): body(m, q, 5.6, d, .3, 3.5, 'gkg', 'wwg', 'g', 'g', cx=s * 4.9, wall='shikkui')
    box(m, -2.1, 2.9, -d / 2, 2.1, 3.5, d / 2, 'beam', 'soot', faces='zZy')
    for s in (-1, 1): box(m, s * 2.1 - .2, 0, d / 2 - .4, s * 2.1 + .2, 2.95, d / 2, 'beam', 'soot', faces='xXzZ', grain='y'); t = Mesh(); box(t, 0, .1, -.06, 1.9, 2.8, .06, 'planks', 'soot', faces='xXzZ'); m.put(t, s * 1.9, 0, 0, np.pi / 2 if s > 0 else np.pi / 2 - .2)
    rf, r = roof(q, w + 1.2, d + 1.8, .5, 'irimoya', 'sangawara', ov=.9, ovx=.5, lift=.12, rw=.38, rh=.5, t0=1.3); m.put(rf, 0, 3.15, 0); return m
@model('munamon', (3.8, 2), [(0, 2, 1.2, .4)])
def munamon(q, pal='soot', tile='sangawara', s=1.):
    m = Mesh(); [box(m, x - .15, -.3, -.15, x + .15, 3.0, .15, 'beam', pal, faces='xXzZ', grain='y') for x in (-1.35, 1.35)]; [box(m, x - .09, -.3, -1.0, x + .09, 2.3, -.8, 'beam', pal, faces='xXzZ', grain='y') for x in (-1.35, 1.35)]
    box(m, -1.8, 2.6, -.14, 1.8, 2.9, .14, 'beam', pal); box(m, -1.2, -.3, -.12, 1.2, .04, .12, 'beam', pal, faces='zZY')
    for s in (-1, 1):                                    # both leaves stand open, swung in against the posts behind
        t = Mesh(); box(t, 0, .10, -.03, 1.14, 2.54, .03, 'planks', pal, faces='xXzZY', grain='y'); q < 2 and [box(t, .04, y - .055, .03 if s > 0 else -.065, 1.10, y + .055, .065 if s > 0 else -.03, 'beam', pal, faces='xXzZyY') for y in (.42, 1.30, 2.18)]; m.put(t, s * 1.17, 0, -.10, np.pi / 2 + (.10 if s > 0 else -.17))
    rf, _ = roof(q, 4.4, 2.6, .55, 'kiri', tile, ov=.9, ovx=.4, c=.2, lift=.1, rw=.26, rh=.3, rafter=.36); m.put(rf, 0, 2.78, 0); return m
@model('dojo', (17, 12), [(0, 2, 6.5, .8)])
def dojo(q): return wing(q, 14.5, 9., 'irimoya', 'sangawara', 3.6, S='kksddskk', pitch=.6, c=.22, lift=.25, rw=.45, rh=.6, hafu='white')
@model('umaya', (18, 6.5))
def umaya(q):
    m = machiya(q, 9, 5.2, False, 'oooooooob', tile='itabuki', side='b', lamp=0, pitch=.34, c=0, h1=3.0); return m

# ---------------------------------------------------------------- temples and shrines
def steps(m, q, w, n, z, h=.18, run=.34, layer='kiriishi', cx=0, y=0):
    """a flight up to a floor. In stone every tread is a dressed slab that stands a finger proud of the riser under it; its highest step lies h * n above y"""
    a, b = cx - w / 2, cx + w / 2
    if layer != 'kiriishi':
        for i in range(n): box(m, a, y - (.5 if i == 0 else 0), z, b, y + h * (n - i), z + run * (i + 1), layer, faces='xXZY')
        return m
    for i in range(n):
        t, z0, z1 = y + h * (n - i), z + run * i, z + run * (i + 1); box(m, a + .02, t - h if i < n - 1 else y - .5, z0, b - .02, t - .06, z1, 'ishi', 'ashi', faces='Z'); box(m, a + .02, y - .5, z0, b - .02, t - .06, z1, layer, faces='xX'); slabs(m, q, a, b, t - .065, t, z0 - .02, z1 + .022, i, 'xXZYy')
    return m
def kidan(m, q, W, D, top=.9):
    """a temple's platform: walls of laid stone under a course of long flat ones"""
    box(m, -W, -1.5, -D, W, top - .16, D, 'kiriishi', faces='xXzZ'); coping(m, q, W, D, top - .16, top)
@model('hondo', (24, 22), [(-4, 2.6, 10, 1), (4, 2.6, 10, 1)], hero=1)
def hondo(q, w=18.2, d=14.6, h=4.6, tile='hongawara', pal='dark', two=False):
    m = Mesh(); kidan(m, q, w / 2 + 1.6, d / 2 + 1.6); steps(m, q, 6, 4, d / 2 + 1.6); n = 7
    body(m, q, w, d, 1.3, 1.3 + h, 'kssdssk' if q else 'ksssssk', 'wwwwwww', 'swsws', 'wswsw', wall='shikkui', noren=None, head=3., post=.30, ppal=pal); box(m, -w / 2 - 1.2, 1.1, -d / 2 - 1.2, w / 2 + 1.2, 1.3, d / 2 + 1.2, 'planks', 'tea', faces='xXzZY')
    rail(m, max(q, 1), [(-2.4, d / 2 + 1.1), (-w / 2 - 1.1, d / 2 + 1.1), (-w / 2 - 1.1, -d / 2 - 1.1), (w / 2 + 1.1, -d / 2 - 1.1), (w / 2 + 1.1, d / 2 + 1.1), (2.4, d / 2 + 1.1)], 1.3, .8, pal, sp=2.4)
    if q < 2:                                                      # bracket band
        for k, o in ((0, .15), (1, .5)): body(m, 2, w + 2 * o, d + 2 * o, 1.3 + h + k * .32 - .1, 1.3 + h + k * .32 + .24, wall='beam', wpal=pal, posts=False)
    rf, r = roof(q, w + 6.4, d + 6.4, .62, 'irimoya', tile, ov=3., ovx=1., c=.36, lift=.75, th=.26, rw=.62, rh=1.0, hafu='soot', rafter=.42, upal=pal, t0=6.0, gable='koshi'); m.put(rf, 0, 1.3 + h - .55, 0)
    k = Mesh(); [box(k, s * 2.7 - .18, 0, 2.7, s * 2.7 + .18, 4.7, 3.06, 'beam', pal, faces='xXzZ', grain='y') for s in (-1, 1)]; box(k, -3.2, 4.2, 2.74, 3.2, 4.65, 3.02, 'beam', pal); k.put(karahafu(q, 7.6, 5., 1.5, tile, 'soot'), 0, 4.75, 3.9); m.put(k, 0, 1., d / 2)
    return m
def terrace(m, q, w, d, stair, pal, open_=2.4):
    """the stone base of a hall with its steps, and the gallery and rail that run round it"""
    kidan(m, q, w / 2 + 1.6, d / 2 + 1.6); steps(m, q, stair, 4, d / 2 + 1.6); box(m, -w / 2 - 1.2, 1.1, -d / 2 - 1.2, w / 2 + 1.2, 1.3, d / 2 + 1.2, 'planks', 'tea', faces='xXzZY')
    rail(m, max(q, 1), [(-open_, d / 2 + 1.1), (-w / 2 - 1.1, d / 2 + 1.1), (-w / 2 - 1.1, -d / 2 - 1.1), (w / 2 + 1.1, -d / 2 - 1.1), (w / 2 + 1.1, d / 2 + 1.1), (open_, d / 2 + 1.1)], 1.3, .8, pal, sp=2.4)
@model('hondo_b', (18, 18), [(-2.6, 2.6, 7, .9), (2.6, 2.6, 7, .9)], hero=1)
def hondo_b(q, w=10.9, h=4.1, pal='soot'):
    """a square hall of bare wood under a roof that climbs to one point, with a jewel on it"""
    m = Mesh(); terrace(m, q, w, w, 4.4, pal, 2.0); body(m, q, w, w, 1.3, 1.3 + h, 'ksdsk', 'wwwww', 'wsksw', 'wsksw', wall='planks', wpal='slab', noren=None, head=2.9, post=.28, ppal=pal)
    if q < 2: [body(m, 2, w + 2 * o, w + 2 * o, 1.2 + h + k * .32, 1.54 + h + k * .32, wall='beam', wpal=pal, posts=False) for k, o in ((0, .15), (1, .5))]
    S = w + 5.8; rf, r = roof(q, S, S, .76, 'yose', 'sangawara', ov=2.7, c=.42, lift=.60, th=.24, rw=.44, rh=.52, rafter=.42, upal=pal); m.put(rf, 0, 1.3 + h - .5, 0); y = 1.3 + h - .5 + r.rise
    box(m, -.62, y - .55, -.62, .62, y + .10, .62, 'metal', 'patina'); lathe(m, [(.50, y + .10), (.62, y + .22), (.40, y + .34), (.20, y + .46), (.30, y + .62), (.34, y + .80), (.22, y + 1.02), (.06, y + 1.22), (.001, y + 1.36)], (16, 10, 6)[q], layer='metal', pal='patina'); return m
@model('hondo_c', (23, 18), [(-4, 2.6, 7, .9), (4, 2.6, 7, .9)], hero=1)
def hondo_c(q, w=16.4, d=10., h=3.5, pal='dark'):
    """the abbot's hall of a Zen house: long and low, paper doors from end to end, under deep thatch"""
    m = Mesh(); terrace(m, q, w, d, 3.6, pal, 1.7); body(m, q, w, d, 1.3, 1.3 + h, 'wsssdsssw', 'wwwwwwwww', 'wssww', 'wwssw', wall='shikkui', noren=None, head=2.5, post=.20, ppal=pal)
    rf, r = roof(q, w + 5.2, d + 5.2, .92, 'irimoya', 'thatch', ov=2.4, ovx=.8, c=.16, lift=.22, th=.46, rw=.74, rh=.62, hafu='dark', rafter=.5, upal=pal, t0=4.5, gable='koshi'); m.put(rf, 0, 1.3 + h - .55, 0); return m
@model('pagoda', (13, 13), [(0, 2.4, 5, .8)], hero=1)
def pagoda(q):
    m = Mesh(); kidan(m, q, 5.6, 5.6, 1.); steps(m, q, 2.6, 5, 5.6); y = 1.; w = 6.4
    for i in range(5):
        h = 3.5 if i == 0 else 2.35; body(m, q, w, w, y, y + h, 'kdk' if i == 0 else 'wkw', 'wkw', 'wkw', 'wkw', wall='shikkui', wpal='none', ppal='red', noren=None, post=.24, head=h - .7)
        if i: rail(m, max(1, q), [(-w / 2 - .55, -w / 2 - .55), (w / 2 + .55, -w / 2 - .55), (w / 2 + .55, w / 2 + .55), (-w / 2 - .55, w / 2 + .55)], y + .05, .7, 'red', 'paint', 1.6, True); box(m, -w / 2 - .7, y - .15, -w / 2 - .7, w / 2 + .7, y + .05, w / 2 + .7, 'paint', 'red')
        if q < 2: [body(m, 2, w + 2 * o, w + 2 * o, y + h - .35 + k * .28, y + h - .07 + k * .28, wall='paint', wpal='red', posts=False) for k, o in ((0, .12), (1, .5))]
        W = w + 5.0; rf, r = roof(q, W, W, .52 if i < 4 else .72, 'yose', 'hongawara', ov=2.4, c=.35, lift=.55, th=.2, rw=.42, rh=.5, rafter=.40, upal='red'); m.put(rf, 0, y + h - .30, 0); y += h + (1.15 if i < 4 else 0); w -= .52
    y += .72 * (w + 5.5) / 2 - .5; box(m, -.55, y - .3, -.55, .55, y + .35, .55, 'metal', 'patina'); cyl(m, (0, y, 0), (0, y + 8.6, 0), .13, .05, 6, 'metal', 'patina')
    if q < 2: [lathe(m, [(.62 - i * .035, -.05), (.72 - i * .04, 0), (.62 - i * .035, .05)], 12 if q == 0 else 7, (0, y + 1.3 + i * .6, 0), 'metal', 'patina') for i in range(9)]; lathe(m, [(.01, 0), (.2, .16), (.16, .36), (.01, .6)], 8, (0, y + 8.5, 0), 'metal', 'gold')
    return m
def bell(m, q, y):
    """a temple bell of old bronze: bands crossing over its body, four fields of bosses at the shoulder, a lotus where the log strikes, and the dragon it hangs by"""
    pr = [(.600, 0), (.628, .015), (.632, .045), (.618, .095), (.600, .105), (.603, .118), (.614, .128), (.607, .225), (.596, .235), (.579, .500), (.590, .510), (.585, .600), (.573, .610), (.552, .840), (.561, .850), (.559, .885), (.549, .895), (.531, 1.090), (.541, 1.100), (.538, 1.150), (.526, 1.160), (.500, 1.225), (.430, 1.290), (.300, 1.335), (.140, 1.355), (.001, 1.360)] if q == 0 else [(.61, 0), (.62, .08), (.575, .52), (.53, 1.12), (.42, 1.29), (.001, 1.36)]
    t = Mesh(); lathe(t, pr, (32, 12, 7)[q], layer='metal', pal='kane')
    if q == 0:
        r = lambda h: np.interp(h, [p[1] for p in pr], [p[0] for p in pr]); at = lambda a, h, d=0.: V(np.cos(a) * (r(h) + d), h, np.sin(a) * (r(h) + d)); lathe(t, [(.02, 1.20), (.47, 1.15), (.54, .5), (.600, 0)], 24, layer='metal', pal='black'); H = np.linspace(.236, 1.089, 7)
        for k in range(4):
            c = k * np.pi / 2; P = np.array([[at(c + u, h, d) for u, d in ((-.100, 0), (-.086, .012), (.086, .012), (.100, 0))] for h in H]); N = np.array([[(np.cos(c + u), 0, np.sin(c + u)) for u in (-.9, -.05, .05, .9)] for h in H]); grid(t, P, N, P[..., [0, 1]] * .5, 'metal', 'kane')
            for i in range(4):
                for h in (.930, .992, 1.054): a = c + np.pi / 4 + (i - 1.5) * .27; cyl(t, tuple(at(a, h, -.004)), tuple(at(a, h, .034)), .023, .013, 6, 'metal', 'kane')
        for c in (np.pi / 2, -np.pi / 2): cyl(t, tuple(at(c, .37, .008)), tuple(at(c, .37, .026)), .092, .082, 14, 'metal', 'kane'); cyl(t, tuple(at(c, .37, .024)), tuple(at(c, .37, .036)), .040, .034, 10, 'metal', 'bronze')
        k = np.linspace(0, TAU, 9)[:-1]; sweep(t, [(-.15, 1.335, 0), (-.185, 1.41, 0), (-.13, 1.50, 0), (0, 1.545, 0), (.13, 1.50, 0), (.185, 1.41, 0), (.15, 1.335, 0)], np.stack([np.cos(k), np.sin(k)], 1) * .040, 'metal', 'kane', closed=True, smooth=True, up=V(0, 0, 1)); cyl(t, (0, 1.50, 0), (0, 1.80, 0), .024, None, 6, 'metal', 'iron')
    m.put(t, 0, y, 0)
@model('shoro', (6.4, 6.4), [(0, 2, 0, .4)])
def shoro(q):
    """the bell tower: a platform of fitted stone, four leaning posts, and under the roof the great bell with the log that strikes it"""
    m = Mesh(); box(m, -2.9, -1.2, -2.9, 2.9, .77, 2.9, 'ishigaki', taper=.22, faces='xXzZ'); coping(m, q, 2.70, 2.70, .76, .90, .5, .04); [lathe(m, [(.30, .88), (.29, .97), (.24, 1.00)], 10 if q == 0 else 5, (sx * 1.7, 0, sz * 1.7), 'ishi', 'ashi') for sx in (-1, 1) for sz in (-1, 1) if q < 2]; [cyl(m, (sx * 1.7, .9, sz * 1.7), (sx * 1.45, 4.3, sz * 1.45), .17, None, 8 if q == 0 else 4, 'beam', 'dark') for sx in (-1, 1) for sz in (-1, 1)]; box(m, -1.8, 3.7, -1.8, 1.8, 4.2, 1.8, 'beam', 'dark', faces='xXzZy')
    bell(m, q, 1.92); t = Mesh(); steps(t, q, 1.3, 4, 2.68, .18, .30); m.put(t, 0, 0, 0, np.pi / 2)
    cyl(m, (0, 2.30, .74), (0, 2.33, 2.50), .080, .092, (10, 6, 4)[q], 'beam', 'tsuki'); q < 2 and [cyl(m, (0, 2.36, z), (0, 3.74, z * .96), .013, None, 5 if q == 0 else 3, 'straw', 'ashi', False) for z in (.98, 1.72)]
    if q == 0: [cyl(m, (0, 2.315, z - .035), (0, 2.315, z + .035), .098, None, 10, 'straw', 'straw') for z in (.98, 1.72, 2.36)]; cyl(m, (0, 2.24, 2.36), (.05, 1.34, 2.43), .015, None, 5, 'straw', 'straw', False); lathe(m, [(.006, -.10), (.034, -.03), (.030, .03), (.012, .07)], 6, (.05, 1.32, 2.43), 'straw', 'straw')
    rf, _ = roof(q, 6.6, 6.2, .64, 'irimoya', 'hongawara', ov=1.4, ovx=.5, c=.3, lift=.35, th=.18, rw=.36, rh=.5, hafu='soot', t0=1.7); m.put(rf, 0, 3.95, 0); return m
@model('sanmon', (13, 8), [(-3, 2.4, 4, .8), (3, 2.4, 4, .8)], hero=1)
def sanmon(q, pal='dark'):
    m = Mesh(); box(m, -5.6, -1.2, -3.2, 5.6, .45, 3.2, 'kiriishi'); [cyl(m, (x, .45, z), (x, 4.7, z), .24, None, 10 if q == 0 else 5, 'beam', pal) for x in (-4.4, -1.6, 1.6, 4.4) for z in (-2., 0, 2.)]
    [body(m, q, 2.6, .3, .45, 3.4, 'w', 'w', None, None, cx=s * 3., wall='shikkui', posts=False) for s in (-1, 1)]; body(m, 2, 9.4, 4.6, 3.6, 4.3, wall='beam', wpal=pal, posts=False); box(m, -5.6, 4.6, -3., 5.6, 4.85, 3., 'planks', pal); rail(m, max(q, 1), [(-5.5, -2.9), (5.5, -2.9), (5.5, 2.9), (-5.5, 2.9)], 4.85, .75, pal, closed=True)
    body(m, q, 9., 4., 4.85, 7.3, 'wkskw', 'wkskw', 'ww', 'ww', wall='shikkui', noren=None, post=.2, ppal=pal); rf, _ = roof(q, 13., 8., .6, 'irimoya', 'hongawara', ov=1.9, ovx=.7, c=.32, lift=.5, th=.22, rw=.5, rh=.8, hafu='soot', upal=pal, t0=2.3); m.put(rf, 0, 6.9, 0); return m
@model('kuri', (14, 13), [(0, 2, 6.5, .7)])
def kuri(q): return wing(q, 10.9, 9., 'kiri', 'sangawara', 3.4, S='wkddkw', pitch=.66, c=.12, wall='shikkui', rw=.42, rh=.6, hafu='dark', eng=False, fl=.4)
@model('haiden', (13, 11), [(-3, 2.2, 6, .8), (3, 2.2, 6, .8)], hero=1)
def haiden(q):
    m = wing(q, 9.1, 5.5, 'irimoya', 'thatch', 3.1, S='sssss', wall='paint', pitch=.66, c=.34, lift=.4, th=.30, ov=1.7, hafu='dark', fl=1.1, gable='planks', gpal='red'); steps(m, q, 3.2, 5, 3.9, .2); return m
@model('honden', (7, 8), [(0, 2, 4, .4)])
def honden(q):
    m = Mesh(); box(m, -2.6, -1.2, -2.4, 2.6, .8, 2.4, 'kiriishi'); body(m, q, 3.7, 3.4, 1.7, 4.4, 'wsw', 'www', 'ww', 'ww', cz=-.4, wall='paint', wpal='white', ppal='red', noren=None); box(m, -2.4, 1.5, -2.6, 2.4, 1.7, 2.3, 'paint', 'red'); steps(m, q, 1.8, 6, 2.3, .26, .24, 'planks'); rail(m, max(1, q), [(-1., 2.2), (-2.3, 2.2), (-2.3, -2.5), (2.3, -2.5), (2.3, 2.2), (1., 2.2)], 1.7, .6, 'red', 'paint')
    r = Roof(6.2, 6.0, .78, 'kiri', c=.3); rf, _ = roof(q, 6.2, 6.0, .78, 'kiri', 'thatch', ov=1.2, ovx=1.0, c=.34, lift=.12, th=.26, hafu='red', gable='paint', gpal='white', deco=False); m.put(rf, 0, 3.75, -.4)
    pp = np.array([(0, 0, 0), (0, .55, -1.2), (0, 1.3, -2.3)]) + [0, 2.9, 4.4]; sweep(m, pp, [(-3.0, -.1), (-3.0, .14), (3.0, .14), (3.0, -.1)], 'thatch', caps=True); [cyl(m, (s * 1.3, .3, 4.), (s * 1.3, 3., 4.), .12, None, 6, 'paint', 'red') for s in (-1, 1)]
    if q < 2: [cyl(m, (s * 3.0 - .5 * k, 6.1, -.4 - .62 * k), (s * 3.0 + .05 * k, 7.7, -.4 + .62 * k), .07, .05, 4, 'metal', 'gold') for s in (-1, 1) for k in (-1, 1)]; [cyl(m, (x, 6.55, -1.1), (x, 6.55, .3), .14, None, 7, 'beam', 'dark') for x in (-1.8, -.6, .6, 1.8)]
    return m
@model('torii', (8, 1.6), hero=1)
def torii(q, s=1., pal='shu', W='shikkui'):
    """pillars that lean together, painted in cinnabar that the weather has dulled, a rope of rice straw between them with folded paper hanging from it"""
    m = Mesh(); n = 18 if q == 0 else 8
    for k in (-1, 1):
        cyl(m, (k * 3.05, -.8, 0), (k * 2.7, 6.2, 0), .31, .25, n, W, pal); cyl(m, (k * 3.05, -.8, 0), (k * 3.018, .62, 0), .345, .335, n, W, 'soot'); lathe(m, [(.62, -.3), (.62, .03), (.54, .12), (.36, .16)], n, (k * 3.045, 0, 0), 'ishi', 'none')
        if q == 0: [box(m, k * 2.755 + e * .335 - .055, 5.10, -.09, k * 2.755 + e * .335 + .055, 5.235, .09, W, 'soot', taper=.012) for e in (-1, 1)]; [box(m, k * 2.755 + e * .33 - .05, 4.70, -.07, k * 2.755 + e * .33 + .05, 4.77, .07, W, 'soot') for e in (-1, 1)]
    t = np.linspace(-1, 1, 9 if q == 0 else 5); P = np.stack([t * 4.5, 6.15 + .42 * np.abs(t) ** 2.4, 0 * t], -1); sweep(m, P, [(-.24, 0), (-.24, .34), (.24, .34), (.24, 0)], W, pal, closed=True); sweep(m, P * [1.03, 1, 1] + [0, .34, 0], [(-.35, 0), (-.33, .10), (-.05, .24), (.05, .24), (.33, .10), (.35, 0)], W, 'soot', closed=True)
    box(m, -3.7, 4.77, -.13, 3.7, 5.10, .13, W, pal); box(m, -.17, 5.10, -.1, .17, 6.2, .1, W, pal)
    if q < 2:                                                             # the tablet leans forward a little, so that it can be read from below
        t = Mesh(); box(t, -.40, 0, -.03, .40, .96, .03, 'beam', 'soot'); box(t, -.30, .10, .03, .30, .86, .045, 'planks', 'sugi', faces='xXyYZ'); t.xf((np.array([[1, 0, 0], [0, np.cos(.16), -np.sin(.16)], [0, np.sin(.16), np.cos(.16)]]), V(0, 0, 0))); m.put(t, 0, 5.16, .12)
        k = np.linspace(-1, 1, (41, 9)[q]); C = np.stack([k * 2.70, 4.60 - .46 * (1 - k * k), 0 * k + .06], -1); r = .040 + .078 * (1 - k * k) ** .8; d = unit(np.gradient(C, axis=0)); a = unit(np.cross(d, V(0, 0, 1))); b = np.cross(d, a); u = np.linspace(0, TAU, (9, 6)[q])
        for i in range((3, 1)[q]):                                          # three strands laid up into one rope, thick in the middle
            w = k * 11 + i * TAU / 3; c = C + (a * np.cos(w)[:, None] + b * np.sin(w)[:, None]) * (r * (.55, 0)[q])[:, None]; N = a[:, None] * np.cos(u)[None, :, None] + b[:, None] * np.sin(u)[None, :, None]; grid(m, c[:, None] + N * (r * (.60, 1.)[q])[:, None, None], N, np.stack([np.repeat(k[:, None] * 2.8, len(u), 1), np.repeat(u[None] * .09, len(k), 0)], -1), 'straw', 'cream')
        for x in (-1.75, -.60, .60, 1.75):
            y = 4.60 - .46 * (1 - (x / 2.7) ** 2) - .05; s_ = 1 if x > 0 else -1
            for i in range((4, 1)[q]): e = ((i % 2) * .085 - .04) * s_; y0, y1 = y - i * .125, y - (i + 1) * .125 - .025; z = .075 + .012 * (i % 2); quad(m, (x + e - .06, y1 - .03 * s_, z), (x + e + .06, y1 + .03 * s_, z), (x + e + .06, y0 + .03 * s_, z - .006), (x + e - .06, y0 - .03 * s_, z - .006), 'shikkui', 'white', n=V(0, .05, 1)) if q == 0 else quad(m, (x - .07, y - .50, .08), (x + .07, y - .50, .08), (x + .07, y, .08), (x - .07, y, .08), 'shikkui', 'white', n=V(0, 0, 1))
        for x in (-1.18, 0, 1.18): y = 4.60 - .46 * (1 - (x / 2.7) ** 2) - .06; cyl(m, (x, y, .06), (x, y - .34, .06), .022, .072, (9, 5)[q], 'straw', 'cream')
    return m
@model('ishitoro', (1.2, 1.2), [(0, 1.6, 0, .5)])
def ishitoro(q):
    m = Mesh(); n = 6; lathe(m, [(.46, -.2), (.46, .16), (.30, .26), (.15, .34), (.13, 1.15), (.32, 1.32), (.34, 1.42), (.20, 1.43)], n if q else 10, layer='kiriishi'); hibukuro(m, q, 1.42, 1.80, .235); lathe(m, [(.52, 1.78), (.50, 1.86), (.16, 2.08), (.07, 2.12), (.12, 2.24), (.01, 2.38)], n, layer='kiriishi'); return m

# ---------------------------------------------------------------- farms
@model('minka_a', (15, 11), [(0, 1.8, 5, .7)], smoke=(0, 8.2, 0))
def minka_a(q, w=12.7, d=7.6, kind='irimoya', S='wsskkdb'):
    m = Mesh(); plinth(m, w + .4, d + .4, .3, q); body(m, q, w, d, .3, 2.9, S, 'bwbwbwb', 'bwb', 'bwb', wall='tsuchikabe', head=2.0, noren=None); box(m, -w / 2 + 1.8, .55, d / 2, w / 2 - 3.8, .68, d / 2 + .9, 'planks', 'tea', faces='xXZYy')
    rf, _ = roof(q, w + 2.6, d + 2.6, .98, kind, 'thatch', ov=1.2, ovx=.5, c=.02, th=.55, t0=(d + 2.6) / 2 * .72, gable='tsuchikabe', hafu=None, rafter=0, under='bamboo'); m.put(rf, 0, 2.35, 0); return m
@model('minka_b', (12, 10), [(0, 1.8, 4, .6)], smoke=(0, 7.4, 0))
def minka_b(q): return minka_a(q, 9.1, 6.4, 'yose', 'wssdb')
@model('naya', (7, 5.4))
def naya(q):
    m = machiya(q, 3, 4.6, False, 'obb', tile='thatch', pitch=.8, c=0, side='b', lamp=0, h1=2.3); (tawara(m, -1.8, 2.7, 0, 0, q, 3, 2) if q < 2 else 0); return m
@model('suisha', (9, 8), [(0, 1.8, 3.4, .5)])
def suisha(q):
    """a mill among the fields: the house where the pestles fall, a stone leat along its side, and in the leat the wheel, which the picture turns (mark 117, `rolled` in js/castle/models.js, where the height of the axle is written too)"""
    X, Y, R, B, FL = 5.76, 2.05, 2.0, .43, 117; m = minka_a(q, 7.3, 5.4, 'yose', 'wskd'); t = Mesh(); k = (48, 24, 12)[q]; n = (24, 16, 10)[q]
    for z in (-B - .06, B): lathe(t, [(R - .34, z), (R, z), (R, z + .06), (R - .34, z + .06), (R - .34, z)], k, layer='planks', pal='dark', flag=FL)          # built with its axle upright, and laid over below
    for i in range(n): b = Mesh(); box(b, R - .46, -B, -.020, R + .05, B, .020, 'planks', 'dark' if i % 3 else 'soot', grain='y', flag=FL); t.put(b, 0, 0, 0, i * TAU / n)
    for z in (-B + .05, B - .13):
        for i in range(4 if q < 2 else 2): b = Mesh(); box(b, -R + .20, z + .004 * i, -.055, R - .20, z + .08 + .004 * i, .055, 'beam', 'dark', grain='x', flag=FL); t.put(b, 0, 0, 0, i * TAU / 2 / (4 if q < 2 else 2))
    cyl(t, (0, 3.58 - X, 0), (0, 1.06, 0), .135, None, (12, 8, 5)[q], 'beam', 'soot', flag=FL); q < 2 and [cyl(t, (0, z - .035, 0), (0, z + .035, 0), .150, None, (12, 8, 5)[q], 'metal', 'black', False, flag=FL) for z in (-1.35, -.62, .62)]
    t.xf((np.array([[0, 1, 0], [1, 0, 0], [0, 0, 1]], float), V(X, Y, 0))); m.put(t)
    for s in (-1, 1): x = X + s * (B + .24); box(m, x - .11, -.5, -4.3, x + .11, .58, 4.3, 'kiriishi', 'grey', faces='xXzZY', grain='z')
    box(m, X - B - .14, .40, -4.3, X + B + .14, .43, 4.3, 'paint', 'water', faces='Y', flag=110)
    for s in (-1, 1): box(m, X - .80, -.5, s * 4.65 - .36, X + .80, .66, s * 4.65 + .36, 'kiriishi', 'grey', faces='xXzZY')                       # under a slab at either end it goes on to the fields
    [box(m, X + s * .62 - .06, .5, 4.08, X + s * .62 + .06, 1.62, 4.20, 'beam', 'dark', grain='y') for s in (-1, 1)]; box(m, X - .74, 1.50, 4.07, X + .74, 1.62, 4.21, 'beam', 'dark', grain='x'); box(m, X - .56, .62, 4.11, X + .56, 1.20, 4.17, 'planks', 'tea'); q < 2 and box(m, X - .05, 1.1, 4.10, X + .05, 1.86, 4.18, 'beam', 'tea', grain='y')     # the board that lets the water in
    [cyl(m, (X + .98, -.4, s * .66), (X + .98, Y - .02, s * .07), .085, None, (8, 5, 4)[q], 'beam', 'dark') for s in (-1, 1)]; box(m, X + .86, Y - .24, -.19, X + 1.10, Y - .12, .19, 'beam', 'soot'); return m
@model('hazakake', (7, 1.4))
def hazakake(q):
    """sheaves of cut rice hung over a rail to dry, ears down"""
    m = Mesh(); [cyl(m, (x + s * .5, -.2, s * .55), (x - s * .06, 1.78, -s * .06), .042, .034, 7 if q == 0 else 4, 'bamboo') for x in (-3.2, 0, 3.2) for s in (-1, 1)]; cyl(m, (-3.55, 1.6, 0), (3.55, 1.6, 0), .045, None, 7 if q == 0 else 4, 'bamboo'); g = np.random.default_rng(9)
    if q == 2: [quad(m, (-3.4, .55, .30 * s), (3.4, .55, .30 * s), (3.4, 1.72, .03 * s), (-3.4, 1.72, .03 * s), 'thatch', 'straw', n=V(0, .3, s)) for s in (-1, 1)]; return m
    n, c = ((30, 7), (13, 4))[q]
    for i in range(n):
        x = -3.35 + 6.7 * (i + .5) / n; w = 6.7 / n
        for s in (-1, 1):
            u = np.linspace(-1, 1, c); L = (1.02 + .10 * g.random()) * (1 - .10 * u ** 2) + .06 * g.random(c); k = np.array([0, .18, .5, 1.])[:, None]; tilt = (g.random() - .5) * .10; X = x + u[None] * w * (.30 + .50 * k ** .7) + tilt * k; Y = 1.70 - k * L[None]; Z = s * (.035 + .16 * k ** .8 + .075 * np.sqrt(np.clip(1 - u[None] ** 2, 0, 1)) * (.55 + .7 * k)); P = np.stack([X, Y, Z], -1)
            N = np.stack([np.repeat(u[None] * .8, 4, 0), 0 * X + .22, 0 * X + s], -1); grid(m, P, N, np.stack([1.7 - Y, .13 + .07 * (u[None] + 1) + 0 * X], -1), 'straw', ('cream', 'straw', 'cream')[int(g.integers(0, 3))]); q == 0 and grid(m, P[:, ::-1] - V(0, 0, s * .012), -N, np.stack([1.7 - Y, .13 + .07 * (u[None] + 1) + 0 * X], -1), 'straw', 'straw')
        q == 0 and box(m, x - w * .30, 1.50, -.115, x + w * .30, 1.545, .115, 'straw', 'tea')
    return m
@model('niwaki_dai', (2, 2))
def well(q):
    m = Mesh(); lathe(m, [(.75, -.4), (.75, .7), (.6, .7), (.6, .1)], 10 if q == 0 else 6, layer='kiriishi'); [box(m, s * .95 - .06, 0, -.06, s * .95 + .06, 2.4, .06, 'beam', 'dark', faces='xXzZ', grain='y') for s in (-1, 1)]; rf, _ = roof(max(q, 1), 2.8, 1.9, .45, 'kiri', 'itabuki', ov=.6, ovx=.3, rw=.16, rh=.12, hafu=None, deco=False); m.put(rf, 0, 2.35, 0); return m

# ---------------------------------------------------------------- harbour
@model('funaya', (7, 12), [(0, 2, 6, .5)])
def funaya(q):
    m = Mesh(); w, d = 6., 10.8; [box(m, s * w / 2 - .14, -2.5, z - .14, s * w / 2 + .14, 3.2, z + .14, 'beam', 'dark', faces='xXzZ', grain='y') for s in (-1, 1) for z in np.linspace(-d / 2, d / 2, 5)]; [bays(m, q, a, b, .6, 3.2, 'bbbbb', posts=False) for a, b in (((w / 2, 0, d / 2), (w / 2, 0, -d / 2)), ((-w / 2, 0, -d / 2), (-w / 2, 0, d / 2)))]; bays(m, q, (w / 2, 0, -d / 2), (-w / 2, 0, -d / 2), .3, 3.2, 'bbb', posts=False)
    body(m, q, w, d, 3.2, 5.0, 'wsw', 'www', 'wwww', 'wwww', wall='tsuchikabe'); rf, _ = roof(q, d + 1, w + 1.8, .5, 'kiri', 'sangawara', ov=.8, ovx=.5, rw=.32, rh=.38, gable='shitami'); m.put(rf, 0, 4.7, 0, np.pi / 2); return m
@model('todai', (6, 6), [(0, 8.6, 0, 2.4)], hero=1)
def todai(q):
    m = Mesh(); lathe(m, [(4.0, -2.), (3.2, 1.2), (2.9, 3.0), (2.8, 3.02), (.1, 3.03)], 4 if q == 2 else 8, layer='ishigaki'); body(m, q, 3.0, 3.0, 3.0, 6.2, 'bkb', 'bbb', 'bbb', 'bbb', ppal='soot'); box(m, -2.1, 6.1, -2.1, 2.1, 6.3, 2.1, 'planks', 'dark'); rail(m, max(q, 1), [(-2, -2), (2, -2), (2, 2), (-2, 2)], 6.3, .7, 'dark', closed=True)
    box(m, -1., 6.3, -1., 1., 8.2, 1., 'cloth', 'cream', faces='xXzZ', flag=EM); rf, _ = roof(q, 4.2, 4.2, .6, 'yose', 'sangawara', ov=1., c=.3, lift=.3, rw=.26, rh=.3); m.put(rf, 0, 8.0, 0); return m
@model('sanbashi', (4, 8))
def sanbashi(q):
    m = Mesh(); box(m, -1.9, 1.35, -4, 1.9, 1.52, 4, 'planks', 'grey', faces='xXzZYy'); [cyl(m, (x, -4.5, z), (x, 2.0, z), .15, None, 7 if q == 0 else 4, 'beam', 'dark') for x in (-1.75, 1.75) for z in (-3, 0, 3)]
    if q < 2: [box(m, -1.95, 1.12, z - .12, 1.95, 1.36, z + .12, 'beam', 'dark', faces='zZy') for z in (-3, 0, 3)]
    return m
@model('bansho', (15, 11), [(0, 2.2, 6, .8)])
def bansho(q): return wing(q, 12.7, 7.3, 'irimoya', 'sangawara', 3.2, S='kksddsk', wall='shikkui', pitch=.55, c=.2, lift=.2, rw=.42, rh=.55, hafu='white')
@model('amiboshi', (7, 1.6))
def amiboshi(q):
    """a fishing net hung out in the wind, brown with persimmon tan: you see the sea through it"""
    m = Mesh(); [cyl(m, (x, -.3, 0), (x + .02, 2.42, 0), .048, .036, 7 if q == 0 else 4, 'bamboo') for x in (-3.2, 0, 3.2)]; cyl(m, (-3.45, 2.2, .02), (3.45, 2.2, .02), .034, None, 7 if q == 0 else 4, 'bamboo'); W, H, a = 3.12, 1.62, (.155, .30, .62)[q]; r = (.0055, .012, .030)[q]
    def at(u, v): u = np.clip(u, -W, W); return np.stack([u * (1 - .035 * v / H), 2.17 - v * (1 + .035 * np.sin(u * 2.1 + .6)) - .055 * np.abs(np.sin(u * 2.52)) * (1 - v / H), .10 + .20 * np.sin(u * 1.35 + 1.) * (v / H) + .10 * np.sin(u * 3.1 + v * 1.7) * (v / H)], -1)
    def cord(u, v, r, pal='tea', layer='straw'):
        p = at(u, v); d = unit(np.gradient(p, axis=0)); b = unit(np.cross(d, V(0, 0, 1))); 
        for s in (-1, 1): grid(m, np.stack([p - b * r * s, p + V(0, 0, r * .9 * s), p + b * r * s], 1), np.stack([-b * s + V(0, 0, .4 * s), 0 * b + V(0, 0, s), b * s + V(0, 0, .4 * s)], 1), np.zeros((len(p), 3, 2)), layer, pal)
    e = (9, 5, 2)[q]; k = np.arange(-W - H, W, a)
    for c in k:
        for s in (-1, 1): t0, t1 = max(0, -W - c), min(H, W - c); t = np.linspace(t0, t1, e); t1 - t0 > .05 and cord((c + t) * s, t, r)
    u = np.linspace(-W, W, (41, 13, 4)[q]); cord(u, 0 * u, r * 2.6, 'ochre'); cord(u, 0 * u + H, r * 3.0, 'ochre'); [cord(np.full(5, s * W), np.linspace(0, H, 5), r * 2.2, 'ochre') for s in (-1, 1)]
    if q == 0:
        for x in np.linspace(-W + .1, W - .1, 19): p = at(np.array([x]), np.array([H]))[0]; box(m, p[0] - .045, p[1] - .055, p[2] - .018, p[0] + .045, p[1] + .005, p[2] + .018, 'beam', 'ochre')
        for x in np.linspace(-W + .05, W - .05, 14): cyl(m, at(np.array([x]), np.array([0.]))[0], (x, 2.235, .02), .007, None, 3, 'straw', 'ochre', False)
    return m
@model('cargo_a', (3.2, 2.2))
def cargo_a(q): m = Mesh(); tawara(m, 0, -.3, 0, 0, q, 6, 3); tawara(m, 0, .6, 0, 0, q, 5, 2); return m
@model('cargo_b', (3.2, 2.2))
def cargo_b(q):
    m = Mesh(); [crate(m, x, z, s, y, r, p, None, q, k) for x, z, s, y, r, p, k in ((-1.02, -.30, .92, 0, .06, 'sugi', (3, 0)), (-.04, -.34, .86, 0, -.05, 'cream', (3, 3)), (-.62, -.30, .76, .61, .12, 'cream', (2, 0)))]; [kouri(m, .96, -.22 + .02 * i, .80, .52, .36, .372 * i, .10 - .16 * i, q) for i in range(2)]
    [barrel(m, -.95 + i * .68, .62, .27, .50, 0, q, 'sugi') for i in range(2)]; crate(m, .72, .60, .62, 0, .5, 'sugi', None, q); return m
@model('cargo_c', (3.2, 2.2))
def cargo_c(q):
    m = Mesh(); goods(m, q if q < 2 else 1, -1.2, -.5, 'sake', 0); goods(m, q if q < 2 else 1, -.9, .5, 'pots', 1); return m
@model('cart', (1.6, 3))
def cart(q):
    m = Mesh(); box(m, -.6, .62, -1.2, .6, .72, 1.1, 'planks', 'tea'); [sweep(m, [(s * .5, .66, 1.1), (s * .42, .85, 2.3)], [(-.04, .04), (-.04, -.04), (.04, -.04), (.04, .04)], 'beam', 'tea', closed=True) for s in (-1, 1)]
    for s in (-1, 1): t = Mesh(); lathe(t, [(.48, 0), (.58, 0), (.58, .08), (.48, .08), (.48, 0)], 14 if q == 0 else 8, layer='planks', pal='dark') if q < 2 else lathe(t, [(.02, .04), (.58, .04)], 7, layer='planks', pal='dark'); [cyl(t, (0, .04, 0), (.5 * np.cos(a), .04, .5 * np.sin(a)), .035, None, 4, 'beam', 'dark') for a in (np.linspace(0, 2 * np.pi, 9)[:-1] if q < 2 else [])]; t.xf((np.array([[0, 1, 0], [1, 0, 0], [0, 0, 1]], float), V(s * .68, .58, -.2))); m.put(t)
    tawara(m, 0, -.6, .72, np.pi / 2, q, 3, 2); return m

# ---------------------------------------------------------------- bridges
GIBOSHI = [(.150, 0), (.150, .022), (.143, .026), (.143, .070), (.150, .074), (.150, .092), (.143, .096), (.143, .150), (.152, .156), (.154, .176), (.140, .186), (.098, .194), (.082, .206), (.080, .222), (.090, .234), (.112, .240), (.114, .254), (.098, .260), (.112, .278), (.142, .306), (.158, .342), (.158, .378), (.144, .412), (.118, .442), (.084, .466), (.050, .486), (.026, .506), (.012, .530), (.001, .552)]
def giboshi(m, q, x, y, z):
    """the bronze cap of a bridge post, long gone green: a banded sleeve, a narrow neck and a bud that runs out to a point"""
    return lathe(m, GIBOSHI if q == 0 else [GIBOSHI[i] for i in (0, 9, 12, 16, 19, 21, 23, 26, 28)], 24 if q == 0 else 9, (x, y, z), 'metal', 'patina')
@model('taikobashi', (6.4, 34), hero=1)
def taikobashi(q, L=34., w=6., rise=2.6, pal='red', piers=5, deep=7., end=5.):
    m = Mesh(); wood, deck = (('paint', pal), 'tea') if pal == 'red' else (('beam', 'slab3'), 'ashi'); n = {0: 25, 1: 13, 2: 7}[q] if L < 50 else {0: 49, 1: 25, 2: 13}[q]; posts = int(round(L / 4.86)) * 2 + 1; z = np.linspace(-L / 2, L / 2, n); y = rise * (1 - (2 * z / L) ** 2); P = np.stack([0 * z, y, z], -1); sweep(m, P, [(w / 2, 0), (-w / 2, 0)], 'planks', deck, caps=False); sweep(m, P - [0, .16, 0], [(-w / 2, 0), (w / 2, 0)], 'planks', 'dark', caps=False)
    for s in (-1, 1):
        sweep(m, P + [s * (w / 2 - .05), -.42, 0], [(-.12, 0), (-.12, .5), (.12, .5), (.12, 0)], *wood, closed=True)
        for h, r in ((1.02, .085), (.62, .05)): sweep(m, P + [s * (w / 2 - .12), h, 0], [(-r, -r), (-r, r), (r, r), (r, -r)], *wood, closed=True)
        for i, zz in enumerate(np.linspace(-L / 2 + .2, L / 2 - .2, posts if q < 2 else 5)):
            yy = rise * (1 - (2 * zz / L) ** 2); x = s * (w / 2 - .12)
            if i % 7 or q > 1: box(m, x - .1, yy - .1, zz - .1, x + .1, yy + (1.0 if i % 7 else 1.4), zz + .1, *wood, faces='xXzZY', grain='y')
            else: cyl(m, (x, yy - .1, zz), (x, yy + 1.22, zz), .135, None, 16 if q == 0 else 8, *wood, False); giboshi(m, q, x, yy + 1.18, zz)
    legs = 'dark' if pal == 'red' else 'grey'
    for zz in np.linspace(-L / 2 + end, L / 2 - end, piers): yy = rise * (1 - (2 * zz / L) ** 2); [cyl(m, (x, -deep, zz), (x, yy - .3, zz), .22, None, 8 if q == 0 else 4, 'beam', legs) for x in (-w / 2 + .5, 0, w / 2 - .5)]; box(m, -w / 2 - .2, yy - .75, zz - .16, w / 2 + .2, yy - .38, zz + .16, 'beam', legs); deep > 8 and q < 2 and [box(m, -w / 2 - .1, y0, zz - .09, w / 2 + .1, y0 + .30, zz + .09, 'beam', legs) for y0 in (yy - 2.7, yy - 5.2)]
    return m
@model('itabashi', (6.4, 34))
def itabashi(q): return taikobashi(q, 34., 5.4, .7, 'dark')
@model('nagabashi', (7.6, 91), hero=1)
def nagabashi(q): return taikobashi(q, 91., 6.8, 2.5, 'dark', 13, 11., 6.5)
@model('bashi_s', (3.4, 12))
def bashi_s(q): return taikobashi(q, 12., 3., .55, 'dark')

# ---------------------------------------------------------------- foreign quarters
@model('nanbanji', (14, 18), [(-3, 2.4, 9, 1), (3, 2.4, 9, 1)], hero=1)
def nanbanji(q):
    m = Mesh(); y = .6; plinth(m, 12.4, 15.4, .6, q); steps(m, q, 4.8, 3, 7.7, .15, .36)
    for i, (w, d, h) in enumerate(((11.6, 14.4, 3.7), (9.2, 11.6, 3.0), (6.4, 8.0, 3.0))):
        body(m, q, w, d, y, y + h, ('wkddkw', 'wsssw', 'wssw')[i], 'wwwww'[:5 - i], 'wsws'[:4 - i // 2], 'wsws'[:4 - i // 2], wall='shikkui', noren=None, head=2.5, ppal='soot'); W, D = w + 2.6, d + 2.6
        if i < 2: rf, r = roof(q, D, W, .5, 'irimoya', 'sangawara', ov=1.3, ovx=.4, c=.2, lift=.25, t0=2.4, rw=.3, rh=.36, hafu='white'); m.put(rf, 0, y + h - .45, 0, np.pi / 2)
        else: rf, r = roof(q, D, W, .66, 'irimoya', 'sangawara', ov=1.3, ovx=.6, c=.28, lift=.35, rw=.42, rh=.6, hafu='white'); m.put(rf, 0, y + h - .45, 0, np.pi / 2); y1 = y + h - .45 + r.rise
        y += h + .95
    box(m, -.09, y1, -.09, .09, y1 + 2.6, .09, 'metal', 'gold'); box(m, -.72, y1 + 1.55, -.08, .72, y1 + 1.75, .08, 'metal', 'gold'); return m
@model('shokan', (17, 12), [(-5, 2.6, 6.5, 1), (0, 2.6, 6.5, 1), (5, 2.6, 6.5, 1)], hero=1)
def shokan(q):
    m = Mesh(); w, d = 15, 9.4; plinth(m, w + .6, d + .6, .7, q); steps(m, q, 5.2, 4, d / 2 + .3, .14, .34); n = 8
    for f, (y0, y1) in enumerate(((.7, 4.1), (4.1, 7.4))):
        for a, b, k in (((-w / 2, 0, d / 2), (w / 2, 0, d / 2), n), ((w / 2, 0, -d / 2), (-w / 2, 0, -d / 2), n), ((w / 2, 0, d / 2), (w / 2, 0, -d / 2), 4), ((-w / 2, 0, -d / 2), (-w / 2, 0, d / 2), 4)):
            A, B, dd, nn = dirs(a, b); L_ = np.linalg.norm(B - A); u = L_ / k; panel(m, A, dd, nn, 0, L_, y0, y1, 0, 'shikkui', 'white', sub=(k if q < 2 else 1, 2 if q < 2 else 1))
            for i in range(k):
                c = (i + .5) * u; door = f == 0 and k == n and i in (3, 4) and a[2] > 0; b0, b1 = (y0, y0 + 2.6) if door else (y0 + .9, y0 + 2.6)
                panel(m, A, dd, nn, c - .45, c + .45, b0, b1, .03, 'shoji', 'sky' if not door else 'tea', uv=(.02, .02, .48, .72))
                if q < 2: [bar(m, A, dd, nn, c + s * .72 - .23, c + s * .72 + .23, b0, b1, .06, 'planks', 'green') for s in (-1, 1)]; bar(m, A, dd, nn, c - .55, c + .55, b1, b1 + .14, .09, 'paint', 'white'); bar(m, A, dd, nn, c - .55, c + .55, b0 - .1, b0, .09, 'paint', 'white')
    box(m, -w / 2 - .1, 3.95, d / 2, w / 2 + .1, 4.12, d / 2 + 1.9, 'planks', 'white'); rail(m, q, [(-w / 2, d / 2 + .1), (-w / 2, d / 2 + 1.8), (w / 2, d / 2 + 1.8), (w / 2, d / 2 + .1)], 4.12, .95, 'white', 'paint'); [cyl(m, (x, 0, d / 2 + 1.75), (x, 7.2, d / 2 + 1.75), .11, .10, 8 if q == 0 else 4, 'paint', 'white') for x in np.linspace(-w / 2 + .1, w / 2 - .1, 6)]
    rf, _ = roof(q, w + 1.6, d + 5.0, .5, 'yose', 'sangawara', ov=.9, c=.0, lift=0, rw=.3, rh=.3, rpal='brick', orn='brick'); m.put(rf, 0, 7.1, .4); cyl(m, (w / 2 + 1.4, 0, d / 2 + 2.2), (w / 2 + 1.4, 12, d / 2 + 2.2), .1, .05, 6, 'paint', 'white')
    if q < 2: [quad(m, (w / 2 + 1.45, 9.9 + i * .6, d / 2 + 2.2), (w / 2 + 4.0, 9.9 + i * .6, d / 2 + 2.2), (w / 2 + 4.0, 10.5 + i * .6, d / 2 + 2.2), (w / 2 + 1.45, 10.5 + i * .6, d / 2 + 2.2), 'cloth', p, sub=(6, 1), flag=-100, n=V(0, 0, s)) for i, p in enumerate(('navy', 'white', 'red')) for s in (1, -1)]
    return m
@model('nanban_shop', (8, 10), [(0, 2.4, 5.6, .9)])
def nanban_shop(q):
    m = machiya(q, 4, 8.6, True, 'odoK', 'ssss', wall='shikkui', wpal='white', side='w', h1=3., h2=2.6, pitch=.46, lamp=2, sg=((2, 0),)); (goods(m, q, -3., 4.9, 'pots', 3), nobori(m, q, 3.9, 5.2, 5.2, 'red'))[0]; return m
def cn_roof(q, W, D, pitch, tile='hongawara', pal='ochre', lift=1.1, **k): return roof(q, W, D, pitch, tile=tile, c=.42, lift=lift, p=7, rw=.36, rh=.5, rpal=pal, orn='patina', hafu='red', upal='red', **k)
@model('paifang', (13, 3), [(-3, 3, 1, .7), (3, 3, 1, .7)], hero=1)
def paifang(q):
    m = Mesh()
    for x, h in ((-5.4, 6.0), (-2.2, 7.6), (2.2, 7.6), (5.4, 6.0)): box(m, x - .55, -.6, -.9, x + .55, .9, .9, 'kiriishi', taper=.08); cyl(m, (x, .9, 0), (x, h, 0), .28, .26, 10 if q == 0 else 5, 'paint', 'red')
    for x0, x1, y in ((-5.6, -2.2, 4.7), (2.2, 5.6, 4.7), (-2.4, 2.4, 6.0)): box(m, x0, y, -.2, x1, y + .5, .2, 'paint', 'patina'); box(m, x0, y + .5, -.12, x1, y + 1.2, .12, 'paint', 'deepred'); box(m, x0, y + 1.2, -.24, x1, y + 1.5, .24, 'paint', 'sky')
    if q < 2: box(m, -1.5, 6.55, .13, 1.5, 7.3, .2, 'metal', 'gold')
    for x, y, w in ((-3.9, 6.15, 4.6), (3.9, 6.15, 4.6), (0, 7.5, 6.6)): rf, _ = cn_roof(q, w, 2.6, .62, kind='kiri', ov=1., ovx=.4, lift=.7, rafter=.36, pal='green', deco=False); m.put(rf, x, y, 0)
    [chochin(m, q, x, 4.0, .5, .42, 'red', 1.1) for x in (-3.8, 3.8, -1, 1)]; return m
@model('tang_hall', (19, 17), [(-4, 3, 8, 1.1), (4, 3, 8, 1.1)], hero=1)
def tang_hall(q):
    m = Mesh(); w, d = 13.6, 9.6; box(m, -w / 2 - 2.2, -1.4, -d / 2 - 2.2, w / 2 + 2.2, 1.2, d / 2 + 2.2, 'kiriishi'); steps(m, q, 5, 6, d / 2 + 2.2, .2); body(m, q, w, d, 1.2, 5.4, 'skdks', 'wwwww', 'wsw', 'wsw', wall='paint', wpal='cream', ppal='red', noren=None, post=.3, head=3.2)
    [cyl(m, (x, 1.2, z), (x, 5.6, z), .24, None, 10 if q == 0 else 5, 'paint', 'red') for x in np.linspace(-w / 2 - 1.4, w / 2 + 1.4, 6) for z in (d / 2 + 1.5, -d / 2 - 1.5)]; body(m, 2, w + 3, d + 3.2, 5.1, 5.8, wall='paint', wpal='patina', posts=False)
    rf, r = cn_roof(q, w + 6.4, d + 6.4, .5, kind='yose', ov=2.6, th=.24, rafter=.42); m.put(rf, 0, 5.4, 0); body(m, q, w - 2.4, d - 3., 7.6, 9.6, 'kskks', 'wwwww', 'ww', 'ww', wall='paint', wpal='cream', ppal='red', noren=None); rf, r = cn_roof(q, w + 2.2, d + 1.6, .62, kind='irimoya', ov=2., ovx=.6, th=.24, t0=3., rafter=.42); m.put(rf, 0, 9.3, 0); [chochin(m, q, x, 4.3, d / 2 + 1.5, .46, 'red', 1.05) for x in np.linspace(-6, 6, 6)]; return m
@model('tang_shop', (8.4, 10.5), [(-2, 2.6, 6, 1), (2, 2.6, 6, 1)])
def tang_shop(q, wp='cream', rp='green'):
    m = Mesh(); w, d = 7.4, 8.8; plinth(m, w + .4, d + .4, .4, q); steps(m, q, 5.4, 2, d / 2 + .2, .133, .34); body(m, q, w, d, .4, 3.5, 'odok', 'wbw', 'www', 'www', wall='shikkui', wpal=wp, ppal='red', head=2.5, noren='red'); body(m, q, w, d, 3.5, 6.3, 'ssss', 'www', 'www', 'www', wall='shikkui', wpal=wp, ppal='red', noren=None); pent(m, q, w + .8, d / 2, 3.2, 1.5, 'sangawara', posts=5, pal=rp); rail(m, q, [(-w / 2, d / 2 + .5), (w / 2, d / 2 + .5)], 3.7, .8, 'red', 'paint')
    rf, _ = cn_roof(q, w + 1.6, d + 2.4, .5, 'sangawara', rp, .6, kind='kiri', ov=1.1, ovx=.6, rafter=.4, gable='shikkui', gpal=wp, deco=False); m.put(rf, 0, 6.12, 0); [chochin(m, q, x, 2.35, d / 2 + 1.3, .34, 'red', 1.05) for x in (-3, -1, 1, 3)]; (sign(m, q, -w / 2 + .3, 4.6, d / 2 + .7, .58, np.pi / 2, ((3, 0), (2, 0)), 'red', 'gold'), goods(m, q, -3, d / 2 + .4, 'food', 2))[0]; return m
@model('tang_shop2', (8.4, 10.5), [(-2, 2.6, 6, 1), (2, 2.6, 6, 1)])
def tang_shop2(q): return tang_shop(q, 'brick', 'none')
def hanok_wing(q, w, d, S, lift=.55, h=2.7, base=.8):
    m = Mesh(); box(m, -w / 2 - .7, -1.2, -d / 2 - .7, w / 2 + .7, base, d / 2 + .9, 'kiriishi', 'stone'); n = len(S); body(m, q, w, d, base, base + h, S, 'w' * n, 'ww', 'ww', wall='shikkui', wpal='cream', ppal='tea', noren=None, head=2.1, post=.2); rf, _ = roof(q, w + 3., d + 3., .52, 'irimoya', 'hongawara', ov=1.45, ovx=.5, c=.46, lift=lift, p=3.2, th=.2, t0=1.9, rw=.42, rh=.62, hafu='dark', rafter=.34, upal='tea', gable='tsuchikabe', rpal='dark'); m.put(rf, 0, base + h - .5, 0); return m
@model('hanok_a', (15, 13), [(-3, 2, 5, .7), (3, 2, 5, .7)], hero=1)
def hanok_a(q): m = hanok_wing(q, 11., 5.4, 'sskkss'); m.put(hanok_wing(q, 6.4, 4., 'sks'), -5.2, 0, 3.8, np.pi / 2); return m
@model('hanok_b', (11, 8), [(0, 2, 4, .6)])
def hanok_b(q): return hanok_wing(q, 7.6, 4.4, 'skss', .45, 2.5, .6)
@model('noborigama', (6, 17), [(0, 1, 8, 1.4)], smoke=(0, 5.4, -7.5))
def noborigama(q):
    m = Mesh(); n = 5 if q < 2 else 3; a = np.linspace(0, np.pi, 9 if q == 0 else 5)
    for i in range(n): z0, z1 = 7.5 - i * 15 / n, 7.5 - (i + 1) * 15 / n; y = i * 2.6 / n; P = np.stack([np.stack([2.1 * np.cos(a), y - .8 + 2.7 * np.sin(a), 0 * a + z], -1) for z in (z0, z1 + .25)]); N = np.stack([np.cos(a), np.sin(a), 0 * a], -1); grid(m, P, np.stack([N, N]), np.stack([np.stack([a * 2.2, 0 * a + z], -1) for z in (z0, z1)]), 'tsuchikabe', 'clay'); m.add(np.vstack([[0, y - .5, z0], P[0]]), V(0, 0, 1), np.zeros((len(a) + 1, 2)), [(0, j + 1, j + 2) for j in range(len(a) - 1)], 'tsuchikabe', 'clay'); (box(m, -.5, y - .2, z0 - .02, .5, y + .75, z0 + .03, 'cloth', 'persim', faces='Z', flag=EM) if i == 0 else 0)
    [box(m, x - .13, -.5, z - .13, x + .13, 3.4 + (7.5 - z) * .17, z + .13, 'beam', 'dark', faces='xXzZ') for x in (-2.9, 2.9) for z in (7, 2.5, -2.5, -7)]
    P = np.array([[(-3.6, 3.0, 8.2), (0, 4.6, 8.2), (3.6, 3.0, 8.2)], [(-3.6, 5.7, -8.2), (0, 7.3, -8.2), (3.6, 5.7, -8.2)]]); [grid(m, P[:, i:i + 2], V(s, 2.2, .3), np.stack([P[:, i:i + 2, 2], np.abs(P[:, i:i + 2, 0])], -1), 'itabuki') for i, s in ((0, -1), (1, 1))]; [grid(m, P[:, i:i + 2] - [0, .12, 0], V(-s, -2.2, 0), np.stack([P[:, i:i + 2, 2], P[:, i:i + 2, 0]], -1), 'planks', 'dark') for i, s in ((0, -1), (1, 1))]; return m
