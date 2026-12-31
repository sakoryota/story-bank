"""What the shops sell: a set of shelves and a stand by the street for every trade, and the board over the door."""
from models_goods import *
SILK = 'indigo navy deepred plum persim moss ochre white cream pink tea red green sky'.split(); GLAZE = 'white indigo clay tea moss daikon grey brick'.split()
RG = np.random.default_rng
def case(m, w=1.55, h=1.72, d=.42, rows=4, wood='susu', kick=.07):
    """open shelves; gives back the clear space over every board"""
    for x in (-w / 2 + .014, w / 2 - .014): bx(m, x, 0, 0, .028, h, d, 'planks', wood)
    ys = np.linspace(kick, h - .026, rows + 1); [box(m, -w / 2, y, -d / 2, w / 2, y + .024, d / 2, 'planks', wood) for y in ys]; quad(m, (-w / 2, 0, -d / 2 + .006), (w / 2, 0, -d / 2 + .006), (w / 2, h, -d / 2 + .006), (-w / 2, h, -d / 2 + .006), 'planks', wood, n=V(0, 0, 1)); return [(a + .024, b) for a, b in zip(ys[:-1], ys[1:])]
def stand(m, w=1.55, d=.62, lo=.16, hi=.32, wood='susu'):
    """a sloping stand; gives back a function from (x, depth 0 front .. 1 back) to a point on it"""
    for x in (-w / 2 + .02, 0, w / 2 - .02): sweep(m, [V(x, 0, d / 2), V(x, 0, -d / 2)], [(-.02, lo - .02), (-.02, 0), (.02, 0), (.02, lo - .02)], 'beam', wood, closed=True)
    quad(m, (-w / 2, lo, d / 2), (w / 2, lo, d / 2), (w / 2, hi, -d / 2), (-w / 2, hi, -d / 2), 'planks', wood, n=V(0, 1, .2), sub=(4, 2)); quad(m, (-w / 2, lo - .05, d / 2), (w / 2, lo - .05, d / 2), (w / 2, lo + .02, d / 2), (-w / 2, lo + .02, d / 2), 'planks', wood, n=V(0, 0, 1)); quad(m, (w / 2, 0, -d / 2), (-w / 2, 0, -d / 2), (-w / 2, hi, -d / 2), (w / 2, hi, -d / 2), 'planks', wood, n=V(0, 0, -1))
    for s in (-1, 1): quad(m, (s * w / 2, 0, d / 2), (s * w / 2, 0, -d / 2), (s * w / 2, hi, -d / 2), (s * w / 2, lo, d / 2), 'planks', wood, n=V(s, 0, 0))
    return lambda x, t: V(x, lo + (hi - lo) * t, d / 2 - d * t)
def tray(m, x, y, z, w, d, pal='black', rim=.03, tilt=0.):
    T = Mesh(); box(T, -w / 2, 0, -d / 2, w / 2, .008, d / 2, 'paint', pal, faces='xXzZY'); [box(T, *b, 'paint', pal) for b in ((-w / 2, 0, -d / 2, w / 2, rim, -d / 2 + .01), (-w / 2, 0, d / 2 - .01, w / 2, rim, d / 2), (-w / 2, 0, -d / 2, -w / 2 + .01, rim, d / 2), (w / 2 - .01, 0, -d / 2, w / 2, rim, d / 2))]; return T
def tilted(m, T, p, a): c, s = np.cos(a), np.sin(a); T.xf((np.array([[1, 0, 0], [0, c, -s], [0, s, c]], float), p)); m.put(T)
BOWL = [(.001, 0), (.026, 0), (.028, .008), (.052, .03), (.062, .056), (.058, .056), (.046, .03), (.001, .016)]; PLATE = [(.001, 0), (.05, 0), (.052, .008), (.10, .022), (.098, .025), (.05, .013), (.001, .012)]; CUP = [(.001, 0), (.026, 0), (.03, .01), (.033, .075), (.029, .075), (.026, .012), (.001, .012)]
BOTTLE = [(.03, 0), (.042, .012), (.048, .06), (.037, .115), (.015, .15), (.013, .18), (.021, .196), (.016, .196), (.009, .18), (.001, .15)]; JAR = [(.055, 0), (.085, .04), (.112, .14), (.098, .22), (.058, .262), (.066, .285), (.056, .285), (.048, .255), (.001, .21)]
def chatsubo(m, x, y, z, s, glaze, cover, cord, turn=0.):
    """a jar of leaf tea: bare clay below, the glaze run down over it, four ears on the shoulder, the mouth tied up in cloth or paper"""
    T = Mesh(); n = 32; a = np.linspace(0, 2 * np.pi, n + 1); body = soft([(.060, 0), (.076, .030), (.096, .085), (.113, .150), (.118, .196), (.108, .238), (.082, .268), (.060, .282), (.056, .300)], 4)
    lathe(T, body[:22], n, layer='paint', pal='tsuki'); run = .062 + .012 * np.sin(3 * a + .6) + .008 * np.sin(7 * a + 2.1) + .005 * np.sin(11 * a); t = np.linspace(0, 1, 26)[:, None]; Y = run + (.300 - run) * t; X = np.interp(Y, body[:, 1], body[:, 0]) + .0022 * np.minimum(1, t * 9)
    dr = np.gradient(X, axis=0) / np.gradient(Y, axis=0); N = unit(np.stack([np.cos(a) + 0 * Y, -dr, np.sin(a) + 0 * Y], -1)); grid(T, np.stack([X * np.cos(a), Y, X * np.sin(a)], -1), N, np.stack([a * .12 + 0 * Y, -Y], -1), 'paint', glaze)
    for q in np.linspace(0, 2 * np.pi, 5)[:-1] + .5: c, o = V(np.cos(q), 0, np.sin(q)), V(-np.sin(q), 0, np.cos(q)); sweep(T, [c * r + V(0, h, 0) + o * w for r, h, w in ((.096, .254, -.022), (.108, .266, -.017), (.112, .272, 0), (.108, .266, .017), (.096, .254, .022))], [(np.cos(p) * .0065, np.sin(p) * .0065) for p in np.linspace(0, 2 * np.pi, 7)[:-1]], 'paint', glaze, closed=True, smooth=True)
    f = 1 + .05 * np.sin(13 * a) + .03 * np.sin(8 * a + 1.); R = np.array([.001, .030, .052, .0605, .0600, .0605, .072, .083])[:, None]; H = np.array([.334, .332, .324, .310, .300, .294, .284, .268])[:, None]; k = np.array([0, 0, 0, 0, 0, .3, .8, 1.])[:, None]; r = R * (1 + (f - 1) * k * 1.6); h = H + 0 * a; e = np.gradient(R[:, 0]), np.gradient(H[:, 0]); L = np.hypot(*e) + 1e-9
    grid(T, np.stack([r * np.cos(a), h, r * np.sin(a)], -1), np.stack([-(e[1] / L)[:, None] * np.cos(a), (e[0] / L)[:, None] + 0 * a, -(e[1] / L)[:, None] * np.sin(a)], -1), np.stack([r * np.cos(a), r * np.sin(a)], -1), 'cloth' if cover != 'daikon' else 'paint', cover)
    [lathe(T, [(.0605, v - .0035), (.0650, v), (.0605, v + .0035)], 20, layer='cloth', pal=cord) for v in (.2985, .3045)]; [bars(T, [(.063, .300, 0), (.074, .288, w), (.080, .262, w * 1.8)], .0022, 'cloth', cord) for w in (-.008, .010)]; m.put(T, x, y, z, turn, s)
def label(m, x, y, z, s, cell, pal='black', n=V(0, 0, 1), up=UP):
    """one brushed character"""
    r = np.cross(up, n); c = V(x, y, z); i, j = cell; return quad(m, c - r * s / 2 - up * s / 2, c + r * s / 2 - up * s / 2, c + r * s / 2 + up * s / 2, c - r * s / 2 + up * s / 2, 'moji', pal, uv=(i / 4 + .004, j / 4 + .004, (i + 1) / 4 - .004, (j + 1) / 4 - .004), n=n)
def brushed(m, P, N, cell, pal='black', flag=0):
    """one character on what is not flat, paper on hoops or hanging cloth. P: points from left to right, row by row from the bottom up, with the normals there"""
    i, j = cell; r, c = np.shape(P)[:2]; s, t = np.meshgrid(np.linspace(0, 1, c), np.linspace(0, 1, r)); return grid(m, P, N, np.stack([(i + .016 + .968 * s) / 4, (j + .984 - .968 * t) / 4], -1) * TILE['moji'], 'moji', pal, flag)
def inked(m, q, x, y, z, r, h, s, cell, pal='black'):
    """one character s high round the front of a paper lantern r wide and h tall (jp.hoops), its middle at x, y, z"""
    a = np.linspace(-.5, .5, 9 if q == 0 else 3) * s / r; t = np.linspace(-.5, .5, 7 if q == 0 else 3) * s * 2 / h; R = (r * (.46 + .54 * (1 - np.abs(t) ** 3.4) ** .62) * 1.004 + .0015)[:, None]; n = np.stack([np.sin(a), 0 * a, np.cos(a)], -1)
    return brushed(m, V(x, y, z) + R[..., None] * n[None] + np.stack([0 * t, t * h / 2, 0 * t], -1)[:, None], n[None], cell, pal)
def book(m, x, y, z, k, pals, r, w=.13, d=.185):
    for i in range(k): a = x + r.normal(0, .004); h = .010 + .006 * r.random(); bx(m, a, y, z, w, h, d, 'paint', pals[r.integers(len(pals))]); quad(m, (a - w / 2 + .012, y + h + .0006, z + .06), (a - w / 2 + .04, y + h + .0006, z + .06), (a - w / 2 + .04, y + h + .0006, z - .07), (a - w / 2 + .012, y + h + .0006, z - .07), 'paint', 'daikon', n=UP); y += h + .0008
    return y
def sheet(m, x, y, z, w, h, cell, back=.0, crop=(0, 0, 1, 1)): i, j = cell; a, b, c, d = crop; quad(m, (x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y + h, z - back), (x - w / 2, y + h, z - back), 'gaku', uv=((i + .02 + a * .96) / 3, (j + .02 + b * .96) / 2, (i + .02 + c * .96) / 3, (j + .02 + d * .96) / 2), n=V(0, back, h), sub=(2, 2))
def bale(m, x, y, z, rot=0., s=1., r=.20, L=.66):
    T = Mesh(); cyl(T, (-L / 2, r, 0), (L / 2, r, 0), r, None, 14, 'straw', 'straw'); [cyl(T, (u - .012, r, 0), (u + .012, r, 0), r * 1.035, None, 14, 'cloth', 'ochre', False) for u in (-.24, -.12, 0, .12, .24)]
    for e in (-1, 1): lathe_x(T, e * L / 2, r, e, [(r * .96, 0), (r * .80, .035), (r * .3, .05), (.001, .045)], 'straw', 'straw')
    m.put(T, x, y, z, rot, s); return m
def lathe_x(m, x, y, s, prof, layer, pal, n=14):
    T = Mesh(); lathe(T, prof, n, layer=layer, pal=pal); T.xf((np.array([[0, s, 0], [-s, 0, 0], [0, 0, 1]], float), V(x, y, 0))); m.put(T); return m
def wrap(m, r, half, y0, y1, layer, pal, uv=(0, 0, 1, 1)):
    """a label round the belly of a barrel"""
    a = np.linspace(-half / r, half / r, 7); X = np.stack([np.sin(a), np.zeros(7), np.cos(a)], -1); u = np.linspace(uv[0], uv[2], 7); return grid(m, np.stack([X * r + V(0, y, 0) for y in (y0, y1)]), np.stack([X, X]), np.stack([np.stack([u, np.full(7, v)], -1) for v in (uv[3], uv[1])]) * TILE[layer], layer, pal)
def cask(m, x, y, z, s=1., cell=(0, 1), rot=0.):
    T = Mesh(); lathe(T, [(.245, 0), (.275, .06), (.29, .27), (.28, .48), (.25, .54), (.24, .545), (.001, .53)], 20, layer='straw', pal='straw'); [cyl(T, (0, h - .012, 0), (0, h + .012, 0), q, None, 20, 'cloth', 'ochre', False) for h, q in ((.08, .284), (.14, .290), (.42, .291), (.48, .287))]; wrap(T, .293, .16, .17, .40, 'paint', 'daikon'); i, j = cell; wrap(T, .296, .11, .18, .39, 'moji', 'deepred', (i / 4 + .004, j / 4 + .004, (i + 1) / 4 - .004, (j + 1) / 4 - .004)); m.put(T, x, y, z, rot, s); return m
def sword(m, x, y, z, L, saya='black', wrap='cream', cord='deepred', bow=.028, side=1):
    c = lambda t: V(x + side * (t - .5) * L, y + bow * (1 - (2 * t - 1) ** 2), z); ring = lambda a, b, k=9: [(np.cos(q) * a, np.sin(q) * b) for q in np.linspace(0, 6.283, k)[:-1]]; sweep(m, [c(t) for t in np.linspace(.27, 1, 8)], ring(.011, .019), 'paint', saya, closed=True); sweep(m, [c(t) for t in np.linspace(0, .25, 4)], ring(.0125, .018), 'cloth', wrap, closed=True); g = c(.262); cyl(m, g - V(.004, 0, 0), g + V(.004, 0, 0), .040, None, 14, 'metal', 'iron'); [cyl(m, c(t) - V(.011, 0, 0), c(t) + V(.011, 0, 0), .021, None, 8, 'cloth', cord) for t in (.36, .39)]; return m
def drawers(m, w, h, d, nx, ny, y0=0., wood='susu', z=0., paper=True):
    bx(m, 0, y0, z, w, h, d, 'planks', wood); a, b = w / nx, h / ny
    for i in range(nx):
        for j in range(ny):
            x, y = -w / 2 + (i + .5) * a, y0 + (j + .5) * b; f = z + d / 2; box(m, x - a / 2 + .006, y - b / 2 + .006, f, x + a / 2 - .006, y + b / 2 - .006, f + .008, 'planks', 'ochre' if (i * 5 + j * 3) % 7 else 'tea', faces='xXyYZ', grain='x'); cyl(m, (x, y - b * .20, f + .008), (x, y - b * .20, f + .022), .009, .012, 8, 'metal', 'iron')
            if paper: quad(m, (x - a * .22, y + b * .02, f + .0088), (x + a * .22, y + b * .02, f + .0088), (x + a * .22, y + b * .36, f + .0088), (x - a * .22, y + b * .36, f + .0088), 'paint', 'daikon', n=V(0, 0, 1))
def koban(m, x, y, z, r, rot=0.): T = Mesh(); lathe(T, [(.001, .003), (r * .9, .003), (r, .0015), (r, 0)], 12, layer='metal', pal='gold'); T.xf((np.diag([.62, 1., 1.]), V(0, 0, 0))); m.put(T, x, y, z, rot)

@fu('tana_gofuku')
def _(m):
    r = RG(1)
    for y, top in case(m, rows=5):
        for x in (-.56, -.19, .19, .56): [bolt(m, (x - .165, y + .040 + k * .077, .02), (x + .165, y + .040 + k * .077, .02), .038, SILK[r.integers(len(SILK))]) for k in range(min(4, int((top - y) / .079)) - int(r.random() < .3))]
@fu('dai_gofuku')
def _(m):
    r = RG(2); at = stand(m, lo=.12, hi=.20)
    for i, x in enumerate((-.56, -.19, .19, .56)):
        for t in (.22, .55, .85): p = at(x, t); bolt(m, p + V(-.165, .040, 0), p + V(.165, .040, 0), .038, SILK[(i * 3 + int(t * 10)) % len(SILK)])
        p = at(x, .22) + V(0, .04, 0); c = SILK[(i * 5 + 2) % len(SILK)]; Q = [p + V(0, .038, .02), p + V(0, .02, .055), p + V(0, -.06, .085), p + V(0, -.14, .092)]; [quad(m, a1 + V(-.16, 0, 0), a1 + V(.16, 0, 0), a0 + V(.16, 0, 0), a0 + V(-.16, 0, 0), 'cloth', c, n=V(0, .4, 1)) for a0, a1 in zip(Q[:-1], Q[1:])]
@fu('tana_yaki')
def _(m):
    r = RG(3)
    for j, (y, top) in enumerate(case(m, rows=4)):
        x = -.64
        while x < .66:
            g = GLAZE[r.integers(len(GLAZE))]; z = .03 + r.normal(0, .015)
            if j == 0: s = 1.05 + r.random() * .2; pot(m, x + .06, y, z, JAR, g, 16, sc=s); x += .27 * s
            elif r.random() < .38: [pot(m, x, y + k * .019, z, BOWL, g) for k in range(r.integers(2, 6))]; x += .155
            elif r.random() < .5: [pot(m, x + .03, y + k * .011, z, PLATE, g, 18) for k in range(r.integers(3, 8))]; x += .235
            else: pot(m, x - .01, y, z, BOTTLE, g, sc=1.05 + .3 * r.random()); x += .13
@fu('dai_yaki')
def _(m):
    r = RG(4); at = stand(m)
    for i in range(6):
        for t in (.2, .5, .82):
            p = at(-.64 + i * .256, t); g = GLAZE[r.integers(len(GLAZE))]; q = r.random()
            if q < .4: [pot(m, *(p + V(0, k * .019, 0)), BOWL, g, sc=1.1) for k in range(r.integers(1, 5))]
            elif q < .65: [pot(m, *(p + V(0, k * .011, 0)), PLATE, g, 18) for k in range(r.integers(1, 6))]
            elif q < .85: pot(m, *p, BOTTLE, g, sc=1.2)
            else: [pot(m, *(p + V(a, 0, b)), CUP, g) for a, b in ((-.04, .03), (.04, .02), (0, -.04))]
@fu('tana_kusuri')
def _(m):
    drawers(m, 1.55, 1.30, .40, 9, 7); bx(m, 0, 1.30, 0, 1.60, .03, .44, 'planks', 'dark'); r = RG(5)
    for i, x in enumerate((-.62, -.36, -.10, .16, .42, .66)): pot(m, x, 1.33, 0, JAR, GLAZE[(i * 3) % 7], 14, sc=.86); lathe(m, [(.052, .245), (.058, .252), (.03, .268), (.001, .27)], 12, (x, 1.33, 0), 'cloth', 'white')
@fu('dai_kusuri')
def _(m):
    at = stand(m); r = RG(6)
    for i in range(5):
        for t in (.27, .74):
            p = at(-.60 + i * .30, t); T = tray(m, 0, 0, 0, .27, .25, 'tea'); a = -np.arctan2(.16, .62)
            if (i + (t > .5)) % 3 == 0: [bx(T, x, .008, z, .058, .036, .040, 'paint', ('daikon', 'white', 'cream')[int(abs(x * 50)) % 3]) for x in (-.09, -.025, .04, .10) for z in (-.08, -.03, .02, .07)]
            elif (i + (t > .5)) % 3 == 1: [cyl(T, (x, .016, -.10), (x + r.normal(0, .008), .02, .10), .007 + .004 * r.random(), None, 5, 'beam', ('ochre', 'kuri', 'tea')[int(r.integers(3))]) for x in np.linspace(-.11, .11, 10)]
            else: lathe(T, [(.10, .008), (.07, .03), (.03, .046), (.001, .05)], 12, layer='straw', pal=('moss', 'persim', 'ochre')[i % 3])
            tilted(m, T, p, -a)
@fu('tana_cha')
def _(m):
    S = case(m, rows=3); r = RG(7)
    for i, x in enumerate((-.56, -.19, .18, .56)): chatsubo(m, x, S[0][0], .02, (1.38, 1.46, 1.33, 1.42)[i], ('kage', 'aoge', 'bronze', 'susu')[i], ('daikon', 'navy', 'daikon', 'deepred')[i], ('indigo', 'ochre', 'deepred', 'cream')[i], .3 + i * 1.1)
    for y, _t in S[1:]:
        x = -.66
        while x < .68:
            if r.random() < .3: bx(m, x + .10, y, 0, .26, .22, .24, 'planks', 'ochre'); label(m, x + .10, y + .115, .122, .13, (3, 0), 'black'); x += .31
            else: h = .13 + .05 * r.random(); p = ('black', 'deepred', 'kuri', 'indigo', 'tea')[r.integers(5)]; lathe(m, [(.040, 0), (.043, .006), (.043, h * .72), (.0445, h * .72), (.0445, h), (.040, h + .004), (.001, h + .004)], 14, (x, y, 0), 'paint', p); x += .105
@fu('dai_cha')
def _(m):
    at = stand(m)
    for i in range(4): p = at(-.56 + i * .375, .5); T = Mesh(); box(T, -.16, 0, -.22, .16, .10, .22, 'planks', 'ochre', faces='xXzZ'); g = np.linspace(-1, 1, 9); X, Z = np.meshgrid(g, g); H = .085 + .05 * np.exp(-(X ** 2 + Z ** 2) * 1.3); grid(T, np.stack([X * .15, H, Z * .21], -1), np.stack([X * .4, np.ones_like(X), Z * .4], -1) / np.sqrt(1 + .16 * (X ** 2 + Z ** 2))[..., None], np.stack([X * .15, Z * .21], -1), 'straw', ('moss', 'green', 'kuri', 'leafy')[i]); cyl(T, (.05, .11, .02), (.12, .19, .10), .009, None, 5, 'bamboo', 'none'); tilted(m, T, p, np.arctan2(.16, .62))
@fu('tana_kashi')
def _(m):
    S = case(m, rows=4, h=1.6); r = RG(8)
    for j, (y, _t) in enumerate(S):
        for i, x in enumerate((-.50, 0, .50)):
            T = tray(m, 0, 0, 0, .46, .34, 'black' if (i + j) % 2 else 'deepred'); q = (i + 2 * j) % 4
            if q == 0: [lathe(T, [(.034, .008), (.038, .02), (.028, .043), (.012, .050), (.001, .051)], 9, (a, 0, b), 'paint', ('white', 'daikon', 'tea')[j % 3]) for a in np.linspace(-.18, .18, 5) for b in (-.11, -.02, .07)]
            elif q == 1:
                for a in np.linspace(-.19, .19, 9): cyl(T, (a, .03, -.14), (a, .024, .14), .003, None, 4, 'bamboo', 'none'); [lathe(T, [(.001, -.018), (.013, -.013), (.019, 0), (.013, .013), (.001, .018)], 8, (a, .030, b), 'paint', c) for b, c in ((-.10, 'pink'), (-.055, 'daikon'), (-.01, 'leafy'))]
            elif q == 2: [bx(T, a, .008, b, .072, .038, .105, 'paint', ('deepred', 'moss', 'kuri', 'plum')[int(k) % 4]) for k, (a, b) in enumerate((a, b) for a in np.linspace(-.17, .17, 5) for b in (-.09, .04))]
            else: [lathe(T, [(.001, .008), (.02, .010), (.026, .018), (.018, .028), (.001, .032)], 7, (a + r.normal(0, .005), 0, b), 'paint', ('pink', 'sky', 'white', 'ochre', 'leafy')[r.integers(5)]) for a in np.linspace(-.19, .19, 8) for b in np.linspace(-.13, .13, 5)]
            m.put(T, x, y, .01)
@fu('dai_kashi')
def _(m):
    at = stand(m)
    for i in range(4):
        p = at(-.57 + i * .38, .5); T = tray(m, 0, 0, 0, .35, .50, 'deepred')
        if i % 2: [lathe(T, [(.036, .008), (.041, .022), (.030, .047), (.012, .055), (.001, .056)], 9, (a, 0, b), 'paint', 'white' if i > 1 else 'pink') for a in np.linspace(-.12, .12, 4) for b in np.linspace(-.19, .19, 5)]
        else:
            for a in np.linspace(-.13, .13, 7): cyl(T, (a, .03, -.10), (a, .024, .20), .003, None, 4, 'bamboo', 'none'); [lathe(T, [(.001, -.021), (.015, -.015), (.022, 0), (.015, .015), (.001, .021)], 8, (a, .032, b), 'paint', c) for b, c in ((-.16, 'pink' if i else 'tea'), (-.11, 'daikon' if i else 'tea'), (-.06, 'leafy' if i else 'tea'))]
        tilted(m, T, p, np.arctan2(.16, .62))
@fu('tana_ezoshi')
def _(m):
    S = case(m, rows=4, h=1.62); r = RG(9)
    for j, (y, top) in enumerate(S):
        if j == 2: [sheet(m, x, y + .01, .10, .235, .31, c, .10) for x, c in ((-.60, (2, 0)), (-.30, (1, 1)), (0, (2, 0)), (.30, (1, 0)), (.60, (2, 0)))]
        else:
            for x in np.arange(-.66, .70, .148): book(m, x, y, .06, r.integers(3, 15), ('indigo', 'navy', 'tea', 'moss', 'sky', 'cream'), r)
@fu('dai_ezoshi')
def _(m):
    at = stand(m); r = RG(10); f = np.arctan2(.16, .62)
    for i in range(6):
        for t, c in ((.24, ((2, 0), (1, 1), (0, 1))[i % 3]), (.74, ((1, 1), (2, 0), (1, 0))[i % 3])): p = at(-.63 + i * .252, t) + V(0, .004, 0); T = Mesh(); h = .012 + .02 * r.random(); bx(T, 0, 0, 0, .225, h, .29, 'paint', 'daikon'); h += .001; quad(T, (-.112, h, .144), (.112, h, .144), (.112, h, -.144), (-.112, h, -.144), 'gaku', uv=((c[0] + .02) / 3, (c[1] + .02) / 2, (c[0] + .98) / 3, (c[1] + .98) / 2), n=UP); tilted(m, T, p, f)
    for x in (-.74, .74): bx(m, x, .1, -.27, .03, 1.25, .03, 'bamboo', 'none')
    for y in (.86, 1.32): cyl(m, (-.76, y, -.26), (.76, y, -.26), .004, None, 4, 'cloth', 'ochre', False); [sheet(m, x, y - .40, -.255, .27, .39, c) for x, c in zip((-.57, -.28, .01, .30, .59), ((2, 0), (1, 1), (2, 0), (0, 1), (2, 0)) if y > 1 else ((1, 1), (2, 0), (1, 0), (2, 0), (1, 1)))]
@fu('tana_sake')
def _(m):
    for x in (-.60, 0, .60): cask(m, x, 0, .02, 1.02)
    for x in (-.30, .30): cask(m, x, .556, .02, 1.02)
    cask(m, 0, 1.11, .02, 1.02)
@fu('dai_sake')
def _(m):
    r = RG(11); bx(m, 0, 0, 0, 1.55, .30, .56, 'planks', 'susu'); [pot(m, x, .30, z, BOTTLE, ('tea', 'white', 'indigo', 'daikon')[(i + k) % 4], 14, sc=1.45) for i, x in enumerate(np.linspace(-.66, .20, 6)) for k, z in enumerate((-.16, .02))]; [(bx(m, x, .30, .12, .10, .07, .10, 'planks', 'ochre'), quad(m, (x - .04, .362, .16), (x + .04, .362, .16), (x + .04, .362, .08), (x - .04, .362, .08), 'paint', 'daikon', n=UP)) for x in (.34, .47, .60)]; cask(m, .50, .30, -.10, .62)
@fu('tana_kome')
def _(m):
    for k, xs in enumerate(((-.42, .42), (-.42, .42), (-.42, .42), (0,))): [bale(m, x, .345 * k, .04 - .02 * (k % 2), 0, 1.) for x in xs]
@fu('dai_kome')
def _(m):
    for i, x in enumerate((-.50, .02, .54)):
        T = Mesh(); [box(T, *b, 'planks', 'ochre') for b in ((-.23, 0, -.25, .23, .30, -.23), (-.23, 0, .23, .23, .30, .25), (-.23, 0, -.23, -.21, .30, .23), (.21, 0, -.23, .23, .30, .23))]; g = np.linspace(-1, 1, 11); X, Z = np.meshgrid(g, g); H = .235 + .10 * np.exp(-(X ** 2 + Z ** 2) * 1.6); grid(T, np.stack([X * .21, H, Z * .23], -1), unit(np.stack([X * .5, np.ones_like(X), Z * .5], -1)), np.stack([X * .21, Z * .23], -1), 'paint', ('daikon', 'white', 'ochre')[i]); m.put(T, x, 0, 0)
        bx(m, x + .06, .31, .06, .12, .075, .12, 'planks', 'ochre')
@fu('tana_katana')
def _(m):
    for x in (-.70, .70): bx(m, x, 0, 0, .05, 1.62, .30, 'paint', 'black')
    bx(m, 0, 0, 0, 1.50, .05, .34, 'paint', 'black'); bx(m, 0, 1.60, 0, 1.54, .04, .32, 'paint', 'black')
    for k, y in enumerate((.26, .50, .74, .98, 1.22, 1.44)): [sweep(m, [V(x, y - .05, -.12), V(x, y - .012, .06), V(x, y + .02, .10)], [(-.012, .014), (-.012, -.014), (.012, -.014), (.012, .014)], 'paint', 'black', closed=True) for x in (-.36, .36)]; sword(m, 0, y, .05, .98 if k % 3 else .72, ('black', 'deepred', 'kuri', 'black', 'moss', 'black')[k], ('cream', 'navy', 'black', 'tea', 'cream', 'indigo')[k], ('deepred', 'ochre', 'navy')[k % 3], side=1 if k % 2 else -1)
@fu('dai_katana')
def _(m):
    at = stand(m, lo=.18, hi=.30, wood='black'); f = np.arctan2(.12, .62)
    for t, L in ((.30, .96), (.70, .96)): p = at(-.20, t); [bx(m, p[0] + x, p[1], p[2], .03, .05, .07, 'paint', 'black') for x in (-.28, .28)]; sword(m, p[0], p[1] + .062, p[2], L, 'black' if t < .5 else 'deepred', 'cream', 'deepred', .02)
    for i in range(3):
        for j in range(3): p = at(.42 + i * .125, .22 + j * .28); T = Mesh(); lathe(T, [(.012, .004), (.036, .007), (.040, .004), (.040, 0)], 14, layer='metal', pal=('iron', 'bronze', 'patina')[(i + j) % 3]); tilted(m, T, p + V(0, .003, 0), f)
@fu('tana_ryogae')
def _(m):
    S = case(m, rows=3, h=1.45, wood='dark'); r = RG(12)
    for x in (-.50, 0, .50): chest(m, x, S[0][0], .0, .44, .24, .30)
    for y, _t in S[1:]:
        for x in np.arange(-.66, .60, .165): [bx(m, x + .06, y + k * .042, .05, .14, .040, .085, 'paint', 'daikon' if r.random() < .8 else 'cream') for k in range(r.integers(1, 6))]
def chest(m, x, y, z, w=.50, h=.26, d=.30, open_=False):
    bx(m, x, y, z, w, h, d, 'planks', 'kuri'); [bx(m, x + u, y - .001, z, .035, h + .004, d + .006, 'metal', 'iron') for u in (-w * .36, 0, w * .36)]; bx(m, x, y + h * .52, z + d / 2, .07, .085, .012, 'metal', 'iron'); return m
@fu('dai_ryogae')
def _(m):
    bx(m, 0, 0, 0, 1.50, .30, .54, 'planks', 'susu'); bx(m, -.36, .30, .02, .58, .05, .30, 'planks', 'kuri'); [bx(m, x, .35, .02, .018, .44, .018, 'paint', 'black') for x in (-.58, -.14)]; bx(m, -.36, .78, .02, .48, .018, .022, 'paint', 'black'); cyl(m, (-.36, .78, .02), (-.36, .70, .02), .003, None, 4, 'metal', 'bronze'); cyl(m, (-.52, .70, .02), (-.20, .70, .02), .006, .006, 6, 'metal', 'gold')
    for s in (-1, 1): [cyl(m, (-.36 + s * .155, .70, .02), (-.36 + s * .155 + a, .44, .02 + b), .0014, None, 3, 'cloth', 'ochre', False) for a, b in ((-.05, 0), (.03, .045), (.03, -.045))]; lathe(m, [(.001, 0), (.045, .006), (.062, .018), (.060, .019), (.04, .009), (.001, .004)], 16, (-.36 + s * .155, .43, .02), 'metal', 'gold')
    r = RG(13); [koban(m, .14 + r.random() * .5, .302 + .004 * k, -.12 + r.random() * .28, .040, r.random() * 3) for k in range(26)]; [lathe(m, [(.02 * s, 0), (.024 * s, .01 * s), (.012 * s, .022 * s), (.02 * s, .036 * s), (.001, .044 * s)], 10, (.10 + i * .075, .30, .17), 'metal', 'bronze') for i, s in enumerate((1.6, 1.3, 1.1, .9))]; chest(m, .48, .30, -.12, .36, .20, .22)
def kanban(name, cells, pal='gold', ground='black'):
    @fu('kanban_' + name)
    def _(m):
        n = len(cells); h = .34 * n + .10; box(m, -.22, -h, -.022, .22, 0, .022, 'planks', ground); [bx(m, 0, y, 0, .50, .05, .075, 'beam', 'dark') for y in (-.01, -h - .02)]; [bx(m, x, -h, 0, .026, h, .06, 'beam', 'dark') for x in (-.215, .215)]
        for s in (1, -1): [label(m, 0, -.05 - .34 * (i + .5), s * .0245, .31, c, pal, n=V(0, 0, s)) for i, c in enumerate(cells)]
        [cyl(m, (x, .03, 0), (x, .30, 0), .006, None, 5, 'metal', 'iron', False) for x in (-.15, .15)]
for a in (('gofuku', [(0, 0), (1, 0)]), ('kusuri', [(2, 0)], 'gold', 'deepred'), ('cha', [(3, 0)], 'white', 'moss'), ('sake', [(0, 1)], 'white', 'dark'), ('kashi', [(1, 1)], 'black', 'sugi'), ('katana', [(2, 1)]), ('kome', [(3, 1)], 'black', 'sugi'), ('ryogae', [(0, 2), (1, 2)]), ('ezoshi', [(2, 2)], 'white', 'indigo'), ('yaki', [(3, 2)], 'black', 'sugi'), ('yu', [(1, 3)], 'white', 'indigo'), ('kasa', [(3, 3)], 'black', 'sugi')): kanban(*a)
