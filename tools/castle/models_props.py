"""Small things that make streets and yards look lived in."""
from jp import *
from models_people import body
import figures as F
from models_town import barrel, tawara, crate, basket
MODELS = {}
def model(name, foot=(2, 2), **k):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, **k); return f
    return deco
EM, TAU = 220, 2 * np.pi
def nob(m, x, z, h=4.2, pal='accent', w=.62, rot=0., q=0, col=0):
    t = Mesh(); cyl(t, (0, 0, 0), (0, h, 0), .035, .022, 4 if q else 6, 'bamboo', 'straw', False); cyl(t, (0, h - .12, 0), (w, h - .12, 0), .016, None, 3, 'bamboo', 'straw', False); quad(t, (.03, h * .28, 0), (w, h * .28, 0), (w, h - .14, 0), (.03, h - .14, 0), 'cloth', pal, sub=(2, 5) if q == 0 else (1, 2), flag=34)
    for e in (1, -1) if q < 2 else (): quad(t, (.05, h * .29, .012 * e), (w - .02, h * .29, .012 * e), (w - .02, h - .17, .012 * e), (.05, h - .17, .012 * e), 'nobori', pal, sub=(2, 5) if q == 0 else (1, 2), flag=34, uv=(col / 8 + (.002 if e > 0 else .123), .002, col / 8 + (.123 if e > 0 else .002), 736 / 1024), n=V(0, 0, e))
    m.put(t, x, 0, z, rot)
@model('nobori_a', (6, 1))
def nobori_a(q): m = Mesh(); [nob(m, x, 0, 4.2, p, .62, .15, q, i) for i, (x, p) in enumerate(((-2.6, 'accent'), (-.9, 'white'), (.8, 'accent2'), (2.4, 'white')))]; return m
@model('nobori_b', (1, 1))
def nobori_b(q): m = Mesh(); nob(m, 0, 0, 5.6, 'accent', .8, .2, q); return m
def tomoe(m, x, y, z, r, s, pal, f):
    """the lord's crest, three commas chasing each other round a ring, on the face of a hanging cloth; f(y) = how loosely the cloth hangs there"""
    a = np.linspace(0, 2 * np.pi, 25); R = np.stack([np.stack([x + s * k * r * np.cos(a), y + k * r * np.sin(a), 0 * a + z], -1) for k in (.97, 1.08)]); grid(m, R, V(0, 0, s), np.stack([np.stack([a, 0 * a + k], -1) for k in (0, .1)]), 'cloth', pal, f(R[..., 1]).ravel())
    t = np.linspace(0, 1, 11); hi = .74 + .15 * t ** .8; w = .50 * (1 - t) ** .8 + .006; ph = np.linspace(0, np.pi, 8)
    for k in range(3):
        th = k * 2.0944 + t * 2.45; Q = np.stack([np.stack([h * np.cos(th), h * np.sin(th)], -1) for h in (hi, hi - w)]); c, e = np.cos(th[0]), np.sin(th[0]); C = (hi[0] - w[0] / 2) * V(c, e); H = np.vstack([C, C + w[0] / 2 * (np.outer(np.cos(ph), (c, e)) - np.outer(np.sin(ph), (-e, c)))])
        to = lambda q: np.stack([x + s * r * q[..., 0], y + r * q[..., 1], 0 * q[..., 0] + z], -1); A, B = to(Q), to(H); grid(m, A, V(0, 0, s), Q, 'cloth', pal, f(A[..., 1]).ravel()); m.add(B, V(0, 0, s), H, [(0, i, i + 1) for i in range(1, len(ph))], 'cloth', pal, f(B[:, 1]))
@model('hata', (1, 1))
def hata(q):
    """a tall narrow banner with the lord's crest"""
    m = Mesh(); y0, y1, w = 1.55, 5.15, .84; f = lambda y: np.clip(34 * (y1 - np.asarray(y, float)) / (y1 - y0), 0, 34).astype(int); cyl(m, (0, 0, 0), (0, 5.42, 0), .040, .028, 8 if q == 0 else 4, 'bamboo', 'straw', q == 0); cyl(m, (-.10, y1 + .02, 0), (w + .05, y1 + .02, 0), .018, None, 5 if q == 0 else 3, 'paint', 'black', q == 0); q == 0 and lathe(m, [(.045, 5.38), (.05, 5.44), (.022, 5.50), (.034, 5.56), (.002, 5.64)], 8, layer='paint', pal='gold')
    def sheet(a, b, z, pal, n):
        nx, ny = ((3, n), (1, max(1, n // 4)), (1, 1))[q]; X, Y = np.meshgrid(np.linspace(.045, w, nx + 1), np.linspace(b, a, ny + 1)); grid(m, np.stack([X, Y, 0 * X + z], -1), V(0, 0, 1 if z >= 0 else -1), np.stack([X, b - Y], -1), 'cloth', pal, f(Y).ravel())
    sheet(y0, y1, 0, 'accent', 12)
    for s in (1, -1) if q < 2 else ():
        sheet(y0 + .22, y0 + .50, .007 * s, 'accent2', 2); sheet(y0 + .60, y0 + .68, .007 * s, 'accent2', 1)
        if q == 0: tomoe(m, .045 + (w - .045) / 2, 4.42, .011 * s, .315, s, 'accent2', f); [cyl(m, (0, y, 0), (.05, y, 0), .012, None, 4, 'paint', 'white', False) for y in np.linspace(y0 + .1, y1 - .1, 8)] if s > 0 else None
        else: sheet(4.13, 4.71, .009 * s, 'accent2', 4)
    return m
@model('hoshimono', (7, 4))
def hoshimono(q):
    m = Mesh()
    for j, z in enumerate((-1.3, 1.3)):
        for x in (-3, 0, 3): cyl(m, (x, 0, z), (x, 3.3, z), .05, .04, 4, 'bamboo', 'straw', False)
        cyl(m, (-3.3, 3.25, z), (3.3, 3.25, z), .035, None, 4, 'bamboo', 'straw', False)
        for i in range(5 if q < 2 else 3): x = -2.7 + i * (1.15 if q < 2 else 2.0); P = ('accent', 'indigo', 'white', 'accent2', 'sky', 'persim')[(i + j * 2) % 6]; quad(m, (x, .7 + .2 * (i % 2), z + .03), (x + .82, .7 + .2 * (i % 2), z + .03), (x + .82, 3.25, z), (x, 3.25, z), 'cloth', P, sub=(2, 5) if q == 0 else (1, 2), flag=30)
    return m
@model('nodate', (4, 4))
def nodate(q):
    """red felt benches under a great paper umbrella"""
    m = Mesh(); cyl(m, (0, 0, 0), (0, 3.05, 0), .042, .034, 9 if q == 0 else 5, 'paint', 'dark', False); lathe(m, [(.30, 0), (.27, .10), (.10, .16), (.06, .42)], 14 if q == 0 else 6, layer='paint', pal='black'); F.paper(m, [(1.78, 2.375), (1.32, 2.606), (1.18, 2.668), (.9, 2.78), (.35, 2.955), (.05, 3.03)], ('red', 'cream', 'red', 'red', 'red'), (96, 24, 10)[q], thick=.008 if q < 2 else 0, bones=0)
    lathe(m, [(.12, 2.98), (.09, 3.06), (.03, 3.12)], 12 if q == 0 else 5, layer='paint', pal='black')
    if q == 0:
        for i in range(48): c, s = np.cos(i * TAU / 48), np.sin(i * TAU / 48); cyl(m, (c * 1.765, 2.360, s * 1.765), (c * .9, 2.762, s * .9), .009, None, 4, 'bamboo', 'none', False); cyl(m, (c * .9, 2.762, s * .9), (c * .06, 3.005, s * .06), .008, None, 4, 'bamboo', 'none', False); i % 2 and cyl(m, (c * .95, 2.735, s * .95), (c * .05, 2.36, s * .05), .008, None, 4, 'bamboo', 'none', False)
        lathe(m, [(.05, 2.30), (.085, 2.34), (.085, 2.40), (.05, 2.44)], 10, layer='paint', pal='black')
    for x, z, r in ((-1.5, .9, .2), (1.5, .7, -.25), (.1, -1.6, 0)):
        t = Mesh(); box(t, -.88, .37, -.38, .88, .42, .38, 'cloth', 'red')
        for s in (-1, 1): X, Y = np.meshgrid(np.linspace(-.88, .88, 15 if q == 0 else 3), np.linspace(.15, .42, 4 if q == 0 else 2)); k = (.42 - Y) / .27; quad_ = np.stack([X * (1 + .012 * k), Y + .018 * k * np.sin(X * 9 + x), s * (.382 + .030 * k * (1 + .5 * np.sin(X * 14 + z)))], -1); grid(t, quad_, V(0, .1, s), np.stack([X, -Y], -1), 'cloth', 'red')
        [box(t, sx - .035, 0, sz - .035, sx + .035, .37, sz + .035, 'beam', 'dark') for sx in (-.76, .76) for sz in (-.30, .30)]; m.put(t, x, 0, z, r)
    if q == 0: t = Mesh(); lathe(t, [(.002, .02), (.05, .02), (.062, .075), (.055, .075), (.045, .03)], 14, layer='paint', pal='soot'); m.put(t, -1.42, .42, .95); m.put(t, .32, .42, -1.62); box(m, .02, .425, -1.72, .20, .44, -1.54, 'planks', 'black'); [F.blob(m, (.11 + e * .035, .462, -1.63 + abs(e) * .02), (.020, .020, .020), p, n=8) for e, p in ((-1, 'pink'), (0, 'white'), (1, 'green'))]
    return m
def shamisen(m):
    t = Mesh(); box(t, -.10, -.105, -.045, .10, .105, .045, 'paint', 'hulldark'); [box(t, -.092, -.097, s * .046 - .002, .092, .097, s * .046 + .002, 'paint', 'cream') for s in (-1, 1)]; cyl(t, (0, .10, 0), (0, .78, 0), .015, .013, 8, 'paint', 'black'); box(t, -.020, .78, -.012, .020, .90, .012, 'paint', 'black'); [cyl(t, (-.075, y, 0), (.075, y, 0), .006, None, 5, 'paint', 'cream') for y in (.80, .835, .87)]; [cyl(t, (x, -.09, .052), (x * .5, .80, .016), .0014, None, 3, 'paint', 'white', False) for x in (-.009, 0, .009)]
    t.xf((F.rz(-1.02), V(-.115, .405, .235))); m.put(t); return m
@model('hanami', (5, 4))
def hanami(q):
    """a party on a red mat under the blossom: boxes of food, sake, someone playing"""
    m = Mesh(); a = np.linspace(-1, 1, 13 if q == 0 else 3); X, Z = np.meshgrid(a * 2.1, a * 1.5); Y = .030 + (.010 * np.sin(X * 5 + Z * 3) * np.sin(Z * 4 - X) if q == 0 else 0 * X); grid(m, np.stack([X, Y, Z], -1), UP, np.stack([X, Z], -1), 'cloth', 'red')
    who = ((-1.35, -.70, .85, 'indigo', 'm', 'white', ((-.13, .52, .27), (.105, .29, .215))), (-.15, -1.02, .10, 'pink', 'f', 'deepred', ((-.12, .43, .27), (.27, .69, .16))), (1.22, -.62, -.95, 'persim', 'm', 'black', ((-.105, .29, .215), (.15, .46, .28))), (1.30, .72, -2.1, 'green', 'f', 'gold', ((-.07, .33, .25), (.07, .33, .25))), (-1.18, .82, 2.25, 'cream', 'f', 'accent', ((-.10, .60, .22), (.08, .56, .22))))
    if q == 0:
        for i, (x, z, r, p, s, o, h) in enumerate(who):
            b = F.kneeling(s, p, o, h, lean=(.10, .05, .14, .08, .02)[i], seed=20 + i, styles=((F.nihongami, F.marumage, F.taregami) if s == 'f' else (F.ichomage, F.chasen, F.tabusa))[i % 3:][:1], **(dict(sleeve=1.5) if s == 'f' else {})); F.scene(b, 7 * i + 3); i == 1 and shamisen(b)
            if i in (0, 2, 4): c = V(*h[1 if i == 2 else 0]) + V(0, .052, .062); lathe(b, [(.004, 0), (.022, .004), (.046, .022), (.042, .022), (.018, .008)], 14, at=c, layer='paint', pal='red')
            m.put(b, x, .035, z, r)
        t = Mesh(); [(box(t, -.17, .125 * k, -.17, .17, .125 * k + .115, .17, 'paint', 'black'), box(t, -.173, .125 * k + .095, -.173, .173, .125 * k + .103, .173, 'paint', 'gold')) for k in range(2)]; m.put(t, .10, .035, -.08, .3); o = Mesh(); box(o, -.17, 0, -.17, .17, .10, .17, 'paint', 'black'); box(o, -.158, .085, -.158, .158, .102, .158, 'paint', 'deepred'); [F.blob(o, (x * .075, .112, z * .075), (.031, .025, .031), ('white', 'pink', 'green', 'gold', 'persim')[(x + 1 + (z + 1) * 3) % 5], n=8) for x in (-1, 0, 1) for z in (-1, 0, 1)]; m.put(o, -.42, .035, .22, -.2)
        [lathe(m, [(.036, .035), (.056, .05), (.058, .13), (.030, .18), (.018, .205), (.018, .235), (.026, .25), (.020, .25)], 14, at=(x, 0, z), layer='paint', pal=p) for x, z, p in ((.52, .14, 'white'), (.64, .02, 'white'), (.36, .40, 'indigo'))]; [lathe(m, [(.004, .040), (.075, .042), (.098, .062), (.092, .062), (.07, .05)], 18, at=(x, 0, z), layer='paint', pal='cream') for x, z in ((-.62, -.30), (.72, .42), (-.30, .62))]
        barrel(m, .98, .10, .15, .27, .035, 0)
    elif q == 1:
        for x, z, r, p, s, o, h in who: b = body(1, s, p, 'white', hem=.05, walk=False); b.xf((np.diag([1.1, .56, 1.3]), V(0, .02, 0))); m.put(b, x, 0, z, r)
        box(m, -.3, .04, -.2, .3, .30, .3, 'paint', 'black')
    m.xf((np.eye(3), V(0, .068, 0))); return m
@model('kago', (1.4, 4.6))
def kago(q):
    """a palanquin on the shoulders of two bearers"""
    m = Mesh(); P = [(0, 1.405, -2.25), (0, 1.455, -1.0), (0, 1.47, 0), (0, 1.455, 1.0), (0, 1.405, 2.25)]
    sweep(m, P, [(-.038, .045), (-.038, -.045), (.038, -.045), (.038, .045)], 'paint', 'black', closed=True); [box(m, -.042, 1.355, z - .05, .042, 1.455, z + .05, 'metal', 'gold') for z in (-2.22, 2.22)]
    box(m, -.43, .30, -.60, .43, .36, .60, 'paint', 'black'); box(m, -.42, .36, -.58, .42, .74, .58, 'paint', 'hulldark'); box(m, -.435, .74, -.595, .435, .78, .595, 'paint', 'black'); box(m, -.40, .78, -.56, .40, 1.20, .56, 'bamboo', 'straw')
    [box(m, x - .028, .30, z - .028, x + .028, 1.24, z + .028, 'paint', 'black') for x in (-.41, .41) for z in (-.57, .57)]; X, Z = np.meshgrid(np.linspace(-.54, .54, 9 if q == 0 else 3), np.linspace(-.74, .74, 2)); R = 1.235 + .085 * (1 - (X / .54) ** 2); grid(m, np.stack([X, R, Z], -1), np.stack([X * .3, 0 * X + 1, 0 * X], -1), np.stack([Z, X], -1), 'paint', 'black'); grid(m, np.stack([X, R - .035, Z], -1), np.stack([-X * .3, 0 * X - 1, 0 * X], -1), np.stack([Z, X], -1), 'paint', 'dark'); [box(m, s * .54 - .012, 1.195, -.745, s * .54 + .012, 1.243, .745, 'paint', 'gold') for s in (-1, 1)]
    if q < 2:
        [cyl(m, (0, 1.30, z), (0, 1.45, z), .022, None, 6, 'paint', 'black', False) for z in (-.45, .45)]; [(box(m, s * .404 - .008, .80, -.27, s * .404 + .008, 1.17, .27, 'paint', 'black'), box(m, s * .410 - .008, .83, -.24, s * .410 + .008, 1.14, .24, 'cloth', 'deepred')) for s in (-1, 1)]; [box(m, s * .425 - .006, .50, z - .045, s * .425 + .006, .59, z + .045, 'metal', 'gold') for s in (-1, 1) for z in (-.38, .38)]
    for i, z in enumerate((-1.70, 1.62)):
        if q: q == 1 and m.put(body(1, top='indigo', hem=.6, walk=False), -.10, 0, z, 0); continue
        b = F.scene(F.person(top='indigo', obi='white', hem=.56, style='work', bandana='white', seed=31 + i, hold=((-.30, 1.02, .22), (.115, 1.31, .235))), 11 + 8 * i); cyl(b, (-.315, .01, .27), (-.300, 1.30, .245), .013, .012, 7, 'bamboo', 'straw'); m.put(b, -.115, 0, z, 0)
    return m
@model('chochin', (.8, .8), lights=[(0, 1.7, 0, .7)])
def chochin(q): m = Mesh(); cyl(m, (0, 0, 0), (0, 2.4, 0), .05, None, 5, 'paint', 'dark', False); box(m, -.38, 2.32, -.03, .06, 2.38, .03, 'beam', 'dark'); lathe(m, hoops(.23, .64, y=1.52) if q == 0 else [(.10, 1.52), (.20, 1.60), (.23, 1.84), (.20, 2.08), (.10, 2.16)], 18 if q == 0 else 6, at=(-.30, 0, 0), layer='paint', pal='red', flag=EM); q < 2 and cyl(m, (-.30, 2.15, 0), (-.30, 2.33, 0), .010, None, 4, 'paint', 'black', False); q == 0 and (rims(m, -.30, 1.52, 0, .23, .64), cyl(m, (0, 2.06, 0), (-.22, 2.33, 0), .016, None, 5, 'beam', 'dark', False)); return m
@model('ennichi', (12, 2), lights=[(-4, 2.4, 0, .9), (0, 2.4, 0, .9), (4, 2.4, 0, .9)])
def ennichi(q):
    m = Mesh(); [cyl(m, (x, 0, 0), (x, 4.6, 0), .07, None, 5, 'bamboo', 'straw', False) for x in (-6, 0, 6)]
    for r, h in enumerate((4.35, 3.55)):
        for s in (-1, 1):
            n = 7 if q < 2 else 3; X = np.linspace(0, 6, n + 2)[1:-1] * s; [lathe(m, hoops(.19, .50) if q == 0 else [(.08, 0), (.17, .07), (.19, .25), (.17, .43), (.08, .50)], 16 if q == 0 else 5, at=(x, h - .62 - .30 * np.sin(abs(x) / 6 * np.pi), 0), layer='paint', pal='red' if (i + r) % 2 else 'cream', flag=EM) for i, x in enumerate(X)]; q == 0 and [rims(m, x, h - .62 - .30 * np.sin(abs(x) / 6 * np.pi), 0, .19, .50) for x in X]; q == 0 and sweep(m, [(x, h - .1 - .30 * np.sin(abs(x) / 6 * np.pi), 0) for x in np.linspace(0, 6, 9) * s], [(-.012, 0), (0, .012), (.012, 0)], 'straw', 'tea', closed=True, caps=False)
    return m
@model('dashi', (3.4, 5), lights=[(0, 3, 2.4, 1.2), (0, 3, -2.4, 1.2)], hero=1)
def dashi(q):
    """a festival float: great wheels, a crested curtain, drum and flute under a tiled roof hung with lanterns"""
    m = Mesh(); box(m, -1.3, .9, -1.9, 1.3, 1.2, 1.9, 'beam', 'red'); n = (30, 12, 7)[q]
    for s in (-1, 1):
        for z in (-1.15, 1.15):
            t = Mesh(); lathe(t, [(.02, .10), (.17, .10), (.19, .05), (.60, .05), (.61, .085), (.76, .085), (.77, .06), (.77, -.10), (.60, -.10), (.02, -.10)], n, layer='beam', pal='black'); q < 2 and lathe(t, [(.772, .045), (.785, .04), (.785, -.08), (.772, -.085)], n, layer='metal', pal='iron'); q < 2 and lathe(t, [(.002, .165), (.055, .155), (.085, .10)], 12, layer='metal', pal='gold'); q == 0 and [(box(t, -.045 + 0, .05, .18, .045, .078, .60, 'beam', 'dark'), t.xf((F.rz(0) @ np.array([[np.cos(TAU / 8), 0, np.sin(TAU / 8)], [0, 1, 0], [-np.sin(TAU / 8), 0, np.cos(TAU / 8)]]), V(0, 0, 0)))) for _ in range(8)]
            t.xf((F.rz(-s * np.pi / 2), V(0, 0, 0))); m.put(t, s * 1.44, .77, z)
    e = (15, 5, 2)[q]
    for ax, w, d in ((0, 1.2, 1.8), (1, 1.8, 1.2)):
        for s in (-1, 1): u = np.linspace(-w, w, e if ax == 0 else e + 4 * (q == 0)); k = np.linspace(0, 1, 5 if q == 0 else 2)[:, None]; O = d + .030 * k * np.sin(u * 8.5)[None] + .035 * k; Y = 2.5 - 1.34 * k + 0 * u[None]; U = np.repeat(u[None], len(k), 0); P = np.stack([U, Y, s * O] if ax == 0 else [s * O, Y, U], -1); N = V(0, .05, s) if ax == 0 else V(s, .05, 0); grid(m, P, N, np.stack([U, -Y], -1), 'cloth', 'accent'); q < 2 and [quad(m, *[V(x, y, s * o) if ax == 0 else V(s * o, y, x) for x, y, o in ((-w - .03, y0, d + b), (w + .03, y0, d + b), (w + .03, y1, d + a), (-w - .03, y1, d + a))], 'paint', 'gold', n=N) for y0, y1, a, b in ((1.17, 1.27, .068, .076), (2.36, 2.46, .012, .018))]
    if q < 2:
        for r, a0 in (((V(0, 0, 1), V(1, 0, 0)), 1.86), ((V(0, 0, -1), V(-1, 0, 0)), 1.86), ((V(1, 0, 0), V(0, 0, -1)), 1.26), ((V(-1, 0, 0), V(0, 0, 1)), 1.26)):     # a crest on every side: a ring and three commas
            N, R = r; th = np.linspace(0, TAU, 33 if q == 0 else 13); c = N * a0 + V(0, 1.82, 0); g = lambda r0, r1, t0, t1, o: grid(m, np.stack([c + N * o + R * (np.cos(t) * k)[:, None] + V(0, 1, 0) * (np.sin(t) * k)[:, None] for t in (np.linspace(t0, t1, len(th)),) for k in (np.broadcast_to(r0, th.shape), np.broadcast_to(r1, th.shape))]), N, np.zeros((2, len(th), 2)), 'paint', 'white'); g(.355, .400, 0, TAU, .02)
            for j in range(3): t = np.linspace(0, 1, len(th)); b = .15 * np.sin(np.pi * np.clip(t, 0, 1) ** .55) ** .8 * (1 - t) ** .5; g(.195 + .11 * t - b, .195 + .11 * t + b * .72, j * TAU / 3, j * TAU / 3 + 2.7, .024)
    box(m, -1.42, 2.5, -2.05, 1.42, 2.66, 2.05, 'beam', 'gold'); [box(m, x - .055, 2.66, z - .055, x + .055, 5.2, z + .055, 'paint', 'red') for x in (-1.15, 1.15) for z in (-1.7, 0, 1.7)]; L = hoops(.176, .47) if q == 0 else [(.07, 0), (.17, .10), (.17, .37), (.07, .47)]
    if q < 2:
        for s in (-1, 1): [box(m, s * 1.36 - .025, y, -1.95, s * 1.36 + .025, y + .06, 1.95, 'paint', 'black') for y in (2.86, 3.16)]; q == 0 and [box(m, s * 1.36 - .018, 2.66, z - .018, s * 1.36 + .018, 3.16, z + .018, 'paint', 'black') for z in np.linspace(-1.9, 1.9, 9)]
        for i, x in enumerate(np.linspace(-1.1, 1.1, 5)): [lathe(m, L, 14 if q == 0 else 5, at=(x, 4.45, z), layer='paint', pal='red' if i % 2 else 'cream', flag=EM) for z in (-2.05, 2.05)]; q == 0 and [rims(m, x, 4.45, z, .176, .47) for z in (-2.05, 2.05)]
        for i, z in enumerate(np.linspace(-1.5, 1.5, 6)): [lathe(m, L, 14 if q == 0 else 5, at=(s * 1.42, 4.45, z), layer='paint', pal='red' if i % 2 else 'cream', flag=EM) for s in (-1, 1)]; q == 0 and [rims(m, s * 1.42, 4.45, z, .176, .47) for s in (-1, 1)]
    r = roof(q, 4.6, 3.2, .62, 'irimoya', ov=.5, ovx=.35, rafter=.8)[0]; m.put(r, 0, 5.15, 0, np.pi / 2); cyl(m, (0, 6.6, 0), (0, 10.2, 0), .05, .02, 7 if q == 0 else 4, 'paint', 'gold', False); q < 2 and [quad(m, (0, 7.2 + i * .9, 0), (1.5 - i * .3, 7.0 + i * .9, 0), (1.5 - i * .3, 7.6 + i * .9, 0), (0, 7.9 + i * .9, 0), 'cloth', p, sub=(5, 2) if q == 0 else (3, 1), flag=-40) for i, p in enumerate(('red', 'white', 'gold'))]
    if q == 1: [m.put(body(1, top='white', obi='red', hem=.6, walk=False), x, 2.66, z, 0) for x, z in ((-.6, 1.2), (.6, -.6))]
    if q == 0:
        d = Mesh(); lathe(d, [(.02, -.37), (.37, -.365), (.385, -.33), (.455, -.12), (.465, 0), (.455, .12), (.385, .33), (.37, .365), (.02, .37)], 30, layer='beam', pal='red'); [lathe(d, [(.002, s * .372), (.365, s * .368)], 30, layer='paint', pal='cream') for s in (-1, 1)]; [F.blob(d, (np.cos(a) * .392, s * .325, np.sin(a) * .392), (.012, .012, .012), 'black', n=6) for a in np.linspace(0, TAU, 29)[:-1] for s in (-1, 1)]; d.xf((F.rx(np.pi / 2), V(0, 0, 0))); m.put(d, 0, 3.60, .78); [box(m, s * .40 - .035, 2.66, .60, s * .40 + .035, 3.50, .96, 'paint', 'black') for s in (-1, 1)]; box(m, -.42, 3.02, .72, .42, 3.09, .84, 'paint', 'black')
        A = F.scene(F.person(top='white', obi='red', hem=.56, style='work', bandana='red', seed=41, hold=((-.26, 1.42, .26), (.16, 1.06, .34))), 5); [cyl(A, a, b, .011, .009, 7, 'beam', 'cream') for a, b in (((-.26, 1.42, .23), (-.20, 1.60, .52)), ((.17, 1.05, .31), (.10, .98, .66)))]; m.put(A, .05, 2.66, .02, .04)
        for i, (x, z, r) in enumerate(((-.72, -1.05, .35), (.70, -.98, -.30))): B = F.scene(F.person(top='indigo', obi='white', hem=.24, bandana='white', seed=43 + i, hold=((-.215, 1.475, .165), (-.045, 1.49, .175))), 22 + 9 * i); cyl(B, (.035, 1.492, .150), (-.42, 1.462, .175), .010, None, 8, 'bamboo', 'ochre'); m.put(B, x, 2.66, z, r)
    return m
def hung(seed, top, hem, amp):
    """folds that deepen from `top` down to `hem`"""
    r = np.random.RandomState(seed); k = [(q, r.rand() * TAU, .6 + .6 * r.rand()) for q in (5, 8, 13)]; return lambda th, y: amp / 1.6 * np.clip((top - y) / (top - hem), 0, 1) ** 1.2 * sum(w * np.sin(q * th + p + 1.3 * np.sin(y * 2.2 + p)) for q, p, w in k)
@model('kakashi', (1, 1))
def kakashi(q):
    """a scarecrow in somebody's old work coat, with a face drawn on its cloth head"""
    m = Mesh(); cyl(m, (0, -.1, 0), (0, 1.52, 0), .030, .024, 7 if q == 0 else 4, 'bamboo', 'straw', False); cyl(m, (-.78, 1.265, 0), (.78, 1.245, 0), .024, .020, 7 if q == 0 else 4, 'bamboo', 'straw'); lathe(m, [(.34, 1.545), (.33, 1.555), (.17, 1.665), (.012, 1.745)], 22 if q == 0 else 7, layer='bamboo', pal='straw')
    if q: quad(m, (-.30, .62, .03), (.30, .62, .03), (.24, 1.33, .03), (-.24, 1.33, .03), 'cloth', 'indigo', flag=8); [quad(m, (min(s * .20, s * .70), 1.02, .03), (max(s * .20, s * .70), 1.02, .03), (max(s * .20, s * .70), 1.30, .03), (min(s * .20, s * .70), 1.30, .03), 'cloth', 'indigo', flag=8) for s in (-1, 1)]; lathe(m, [(.02, 1.34), (.105, 1.42), (.10, 1.54), (.02, 1.60)], 6, layer='paint', pal='cream'); return m
    B = F.Loft([(.60, 0, .01, .235, .125, 2.2), (.86, 0, .0, .195, .105, 2.3), (.93, 0, 0, .165, .092, 2.3), (1.15, 0, 0, .205, .100, 2.4), (1.27, 0, 0, .205, .082, 2.4), (1.335, 0, 0, .10, .055, 2.2), (1.36, 0, 0, .05, .04, 2.)], hung(4, .95, .60, .030)); B.skin(m, np.concatenate([np.linspace(1.36, 1.02, 11), np.linspace(.98, .60, 9)]), 'indigo', n=44, layer='cloth'); B.skin(m, np.linspace(.60, .92, 5), 'soot', n=24, off=-.012, layer='cloth'); T, K = np.meshgrid(np.linspace(0, TAU, 33), np.linspace(.905, .965, 4)); grid(m, B.pos(T, K, .012), B.nrm(T, K), np.stack([T * .1, K], -1), 'straw', 'straw')
    for s in (-1, 1):
        L = [(s * 3.0, 1.352), (s * 1.6, 1.335), (s * .95, 1.30), (s * .30, 1.20), (-s * .22, 1.08), (-s * .5, .97)]; B.band(m, L, .040, 'navy', .010); F.tube(m, [(s * .13, 1.245, 0), (s * .30, 1.215, .0), (s * .50, 1.190, .0), (s * .66, 1.180, .0)], [.030, .050, .056, .058], [.075, .105, .125, .130], 'indigo', 0, n=20, rows=11, shift=[0, 0, 0, 0]); [cyl(m, (s * .74, 1.25, 0), (s * (.86 + .03 * i), 1.20 + .035 * i, .03 * (i - 1.5)), .010, .004, 4, 'straw', 'straw', False) for i in range(4)]
        for i in range(7): a = i * .9 + s; cyl(m, (np.cos(a) * .10, .66, np.sin(a) * .06), (np.cos(a) * .17, .50 - .03 * (i % 3), np.sin(a) * .10), .009, .003, 4, 'straw', 'straw', False)
    F.blob(m, (0, 1.455, .0), (.098, .122, .100), 'cream', n=20, p=2.2); F.tube(m, [(.075 * np.sin(a), 1.352, .062 * np.cos(a)) for a in np.linspace(0, TAU, 9)], [.012] * 9, [.012] * 9, 'straw', n=6, rows=18, close=False)
    ink = lambda *P: F.tube(m, [(x, 1.455 + y, .0995 * np.sqrt(max(0, 1 - (x / .100) ** 2 - (y / .128) ** 2)) + .0015) for x, y in P], [.0042] * len(P), [.0042] * len(P), 'black', n=5, rows=9, close=False)
    [(ink((s * .062, .034), (s * .040, .052), (s * .018, .036)), ink((s * .050, .014), (s * .034, .022), (s * .024, .010), (s * .036, .002), (s * .046, .010))) for s in (-1, 1)]; ink((.004, .020), (.010, -.010), (-.004, -.026), (.010, -.030)); ink((-.026, -.056), (0, -.050), (.026, -.058)); return m
@model('kakashi_f', (1, 1))
def kakashi_f(q):
    """the same one on the road where nobody gets on without a paper: it holds out a page in either hand, and has one pinned to its chest"""
    m = kakashi(q); g = np.random.default_rng(12)
    for x, y, z, w, h, a, b in ((-.70, 1.02, .065, .30, .42, .10, .16), (.68, .98, .070, .30, .42, -.14, -.22), (.01, 1.02, .135, .26, .34, .04, 0)):
        t = Mesh(); n = V(0, 0, 1); quad(t, (-w / 2, -h / 2, 0), (w / 2, -h / 2, .012), (w / 2, h / 2, 0), (-w / 2, h / 2, .006), 'cloth', 'cream', n=n); quad(t, (w / 2, -h / 2, .010), (-w / 2, -h / 2, -.002), (-w / 2, h / 2, .004), (w / 2, h / 2, -.002), 'cloth', 'cream', n=-n)
        for i in range(5 if q < 2 else 0):
            u, v = w * (.38 - .19 * i), h * .42; end = -h * (.40 - .3 * g.random() * (i == 4))
            while v > end:
                l = h * g.uniform(.045, .10) if q == 0 else h * .8; d = .010 if q == 0 else .006; quad(t, (u - d, v - l, .0135), (u + d, v - l, .0135), (u + d * g.uniform(.3, 1), v, .0135), (u - d * g.uniform(.3, 1), v, .0135), 'cloth', 'black', n=n); v -= l + h * .022
        c, s = np.cos(a), np.sin(a); cb, sb = np.cos(b), np.sin(b); t.xf((np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.]]) @ np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]]), V(x, y, z))); m.put(t)
    return m
