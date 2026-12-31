"""What a town builds once it has everything else: the shrine of the told stories with its thousand gates, the great gate in the sea, the pagoda of seven roofs.
Every function takes q (0 near, 1 street, 2 far)."""
from jp import *
from models_town import kidan, steps, TAU, EM
MODELS = {}
def model(name, foot, lights=(), **meta):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, lights=[list(map(float, l)) for l in lights], **meta); return f
    return deco
SHU = ('shikkui', 'shu')                                                      # cinnabar that the weather has dulled, as on the other gates (models_town.py, torii)
ring = lambda n: (lambda a: np.stack([np.cos(a), np.sin(a)], 1))(np.linspace(0, TAU, n + 1)[:-1])

def bark_cusp(m, q, w, d, h, y, z, pal='dark'):
    """a cusped gable of cypress bark over a porch, its front at z, running back d metres"""
    n = (29, 15, 7)[q]; s = np.linspace(-1, 1, n); x = s * w / 2; f = h * (np.cos(np.clip(np.abs(s) / .74, 0, 1) * np.pi) * .5 + .5) ** .85 + h * .16 * np.clip((np.abs(s) - .72) / .28, 0, 1) ** 1.6
    N = np.stack([-np.gradient(f, x), np.ones(n), 0 * x], -1); L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(f)))]); P = lambda up, at: np.stack([x, y + f + up, 0 * x + at], -1); U = lambda v: np.stack([L, 0 * L + v], -1)
    grid(m, np.stack([P(.30, z), P(.30, z - d / 2), P(.30, z - d)]), np.stack([N] * 3), np.stack([U(0), U(d / 2), U(d)]), 'thatch', pal); grid(m, np.stack([P(-.06, z), P(-.06, z - d)]), -np.stack([N] * 2), np.stack([U(0), U(d)]), 'paint', 'red')
    grid(m, np.stack([P(.02, z), P(.30, z)]), V(0, 0, 1), np.stack([U(0), U(-.28 * 4)]), 'thatch', pal); grid(m, np.stack([P(-.34 - .05 * h, z - .04), P(.03, z - .04)]), V(0, 0, 1), np.stack([U(.4), U(0)]), 'paint', 'red')
    b = np.minimum(f - .1, 0); grid(m, np.stack([np.stack([x * .95, y + b, 0 * x + z - .5], -1), np.stack([x * .95, y + f - .06, 0 * x + z - .5], -1)]), V(0, 0, 1), np.stack([np.stack([x, 0 * x], -1), np.stack([x, -f], -1)]), 'paint', 'white')
    if q < 2: ridge(m, np.array([(0, y + h + .28, z + .04), (0, y + h + .28, z - d)]), .36, .30, q); o = np.array([(0, .1), (.5, -.1), (.8, -.42), (.3, -.40), (0, -.72), (-.3, -.40), (-.8, -.42), (-.5, -.1)]) * h * .5; p = np.stack([o[:, 0], o[:, 1] + y + h - .36 - .05 * h, np.full(len(o), z)], -1); m.add(np.vstack([p.mean(0), p]), V(0, 0, 1), np.vstack([[0, 0], o]), [(0, i + 1, (i + 1) % len(o) + 1) for i in range(len(o))], 'metal', 'gold')
    return m
def brackets(m, q, w, d, y, k=2, step=.34, pal='red'):
    """the bands of brackets under a deep eave, each standing out farther than the one below"""
    for i in range(k if q < 2 else 0): o = .10 + step * i; body(m, 2, w + 2 * o, d + 2 * o, y + .30 * i, y + .30 * i + .25, wall='paint', wpal=pal, posts=False)

def frame(m, q, w, d, y0, y1, nx, nz, head, r=.17, front=()):
    """painted posts at every bay of a hall w by d and the long beams nailed over them, under the lintels and at the top. front: the bays of its south side that are doors"""
    n = (12, 6, 4)[q]; X, Z = np.linspace(-w / 2, w / 2, nx + 1), np.linspace(-d / 2, d / 2, nz + 1); [cyl(m, (x, y0 - .02, z), (x, y1, z), r, None, n, 'paint', 'red', False) for x, z in {(round(float(x), 3), round(float(z), 3)) for x in X for z in (Z[0], Z[-1])} | {(round(float(x), 3), round(float(z), 3)) for x in (X[0], X[-1]) for z in Z}]
    for y, h, o in ((y0 + head, .24, .10), (y1 - .22, .24, .12), *(((y0 + .02, .20, .10),) if q < 2 else ())):
        gap = [(X[a], X[a + 1]) for a in front] if y < y0 + .1 else []; runs = [(-w / 2 - o, w / 2 + o)] if not gap else [(-w / 2 - o, gap[0][0]), (gap[-1][1], w / 2 + o)]
        for a, b in runs: box(m, a, y, d / 2 - .05, b, y + h, d / 2 + o, 'paint', 'red', faces='xXZyY')
        box(m, -w / 2 - o, y, -d / 2 - o, w / 2 + o, y + h, -d / 2 + .05, 'paint', 'red', faces='xXzyY'); [box(m, s * w / 2 - (o if s < 0 else .05), y, -d / 2, s * w / 2 + (o if s > 0 else .05), y + h, d / 2, 'paint', 'red', faces='xXyY') for s in (-1, 1)]

@model('torii_s', (4.4, .9), hero=1)
def torii_s(q):
    """one of the thousand gates: somebody told a story, and this was put up in thanks. What was wished for stands on the back of its pillars, to be read on the way down"""
    m = Mesh(); n = (12, 7, 4)[q]; W, P = SHU
    for k in (-1, 1):
        cyl(m, (k * 1.44, -.7, 0), (k * 1.36, 3.08, 0), .128, .112, n, W, P, caps=False); cyl(m, (k * 1.44, -.7, 0), (k * 1.417, .40, 0), .146, .143, n, W, 'soot', caps=q == 0)
        if q == 0: lathe(m, [(.31, -.3), (.31, .02), (.25, .06), (.14, .07)], 12, (k * 1.425, 0, 0), 'ishi', 'none'); [box(m, k * 1.374 + e * .165 - .03, 2.62, -.045, k * 1.374 + e * .165 + .03, 2.68, .045, W, 'soot', taper=.006) for e in (-1, 1)]
        if q < 2: x = k * 1.395; quad(m, (x + .085, 1.02, -.128), (x - .085, 1.02, -.128), (x - .085, 2.20, -.124), (x + .085, 2.20, -.124), 'nobori', 'white', uv=(.002, .002, .123, 736 / 1024), n=V(0, 0, -1))
    t = np.linspace(-1, 1, (9, 5, 3)[q]); B = np.stack([t * 2.06, 3.02 + .17 * np.abs(t) ** 2.3, 0 * t], -1); sweep(m, B, [(-.10, 0), (-.10, .15), (.10, .15), (.10, 0)], W, P, closed=True); sweep(m, B * [1.035, 1, 1] + [0, .15, 0], [(-.155, 0), (-.145, .045), (-.02, .105), (.02, .105), (.145, .045), (.155, 0)], W, 'soot', closed=True)
    box(m, -1.84, 2.43, -.055, 1.84, 2.61, .055, W, P); q < 2 and box(m, -.075, 2.61, -.05, .075, 3.04, .05, W, P); return m

@model('otorii', (24, 13), [(-5.4, 7, 5.4, 1.4), (5.4, 7, 5.4, 1.4), (0, 11, 1.6, 1.)], hero=2)
def otorii(q):
    """the great gate that stands in the sea, y 0 being the middle of the tide: two trunks of camphor as they grew, four props with roofs of their own, and bark over the beam to keep the rain off"""
    m = Mesh(); W, P = SHU; n = (28, 14, 8)[q]
    for s in (-1, 1):
        t = np.linspace(0, 1, (14, 7, 4)[q]); y = -6 + 19.7 * t; x = s * (5.62 - .40 * t + .07 * np.sin(t * 5.2 + s)); r = 1.36 - .50 * t + .34 * np.exp(-((y + 2.2) / 2.7) ** 2) + .05 * np.sin(t * 11 + s * 2); T = np.stack([x, y, .06 * np.sin(t * 6.1 + 2 * s)], -1)
        sweep(m, T, ring(n), W, P, closed=True, caps=False, up=V(0, 0, 1), scale=r, smooth=True); k = y < 1.6; k[np.argmax(~k)] = True; w = T[k].copy(); f = (1.15 - y[k][-2]) / (y[k][-1] - y[k][-2]); w[-1] = w[-2] + (w[-1] - w[-2]) * f; sweep(m, w, ring(n), W, 'aoge', closed=True, caps=False, up=V(0, 0, 1), scale=r[k] + .025, smooth=True)     # what the tide wets is dark with weed
        for e in (-1, 1):
            cyl(m, (s * 5.60, -6, e * 4.86), (s * 5.44, 7.55, e * 4.50), .60, .50, n, W, P); cyl(m, (s * 5.60, -6, e * 4.86), (s * 5.515, 1.0, e * 4.674), .625, .580, n, W, 'aoge', caps=False)
            z = e * 4.5; box(m, s * 5.44 - .82, 7.5, z - .62, s * 5.44 + .82, 7.86, z + .62, W, P); sweep(m, [(s * 5.44 - 1.32, 7.86, z), (s * 5.44, 7.80, z), (s * 5.44 + 1.32, 7.86, z)], [(-1.10, -.06), (-1.08, .12), (-.5, .46), (0, .74), (.5, .46), (1.08, .12), (1.10, -.06)], 'thatch', 'dark', closed=True); q < 2 and ridge(m, np.array([(s * 5.44 - 1.3, 8.52, z), (s * 5.44 + 1.3, 8.52, z)]), .30, .22, q)
        for y0, y1, L in ((3.05, 3.70, 5.75), (6.05, 6.72, 5.60)): box(m, s * 5.50 - .19, y0, -L, s * 5.50 + .19, y1, L, W, P); q < 2 and [box(m, s * 5.5 - .24, y0 + .1, e * (5.32 if y0 < 5 else 5.18) - .12, s * 5.5 + .24, y1 - .1, e * (5.32 if y0 < 5 else 5.18) + .12, W, 'soot') for e in (-1, 1)]      # ties, each held by its wedge
    box(m, -9.35, 10.15, -.40, 9.35, 11.30, .40, W, P); q < 2 and [box(m, s * 5.3 + e * 1.12 - .16, 11.30, -.30, s * 5.3 + e * 1.12 + .16, 11.62, .30, W, 'soot', taper=.05) for s in (-1, 1) for e in (-1, 1)]
    t = np.linspace(-1, 1, (19, 9, 5)[q]); lift = .92 * np.abs(t) ** 2.3; B = lambda a, y, z=0: np.stack([t * a, y + lift, 0 * t + z], -1); sweep(m, B(11.2, 13.35), [(-.64, 0), (-.64, .98), (.64, .98), (.64, 0)], W, P, closed=True); sweep(m, B(11.75, 14.33), [(-.98, 0), (-.98, .44), (.98, .44), (.98, 0)], W, P, closed=True)
    sweep(m, B(12.15, 14.77), [(-1.74, -.10), (-1.72, .22), (-.90, .72), (0, 1.24), (.90, .72), (1.72, .22), (1.74, -.10)], 'thatch', 'dark', closed=True); ridge(m, B(12.0, 15.92), .52, .42, q); [lathe(k := Mesh(), [(.001, .05), (.40, .04), (.44, 0)], (18, 10, 6)[q], layer='metal', pal='gold') and m.put(k.xf((np.array([[0, s, 0], [s, 0, 0], [0, 0, 1]], float), V(0, 0, 0))), s * 11.76, 15.44, 0) for s in (-1, 1)]    # the sun on one end of the beam and the moon on the other
    for e in (1, -1):                                                         # the tablet, read from the land and from the sea
        k = Mesh(); box(k, -1.02, 0, -.10, 1.02, 2.04, .10, 'beam', 'black'); [box(k, *b, 'metal', 'gold') for b in ((-1.08, -.05, .06, 1.08, .10, .16), (-1.08, 1.94, .06, 1.08, 2.09, .16), (-1.08, .10, .06, -.93, 1.94, .16), (.93, .10, .06, 1.08, 1.94, .16))]
        if q < 2: quad(k, (-.24, .20, .112), (.24, .20, .112), (.24, 1.86, .112), (-.24, 1.86, .112), 'nobori', 'black', uv=(.002, .002, .123, 736 / 1024), n=V(0, 0, 1))
        a = .13; k.xf((np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]), V(0, 0, 0))); m.put(k, 0, 11.30, e * .30, 0 if e > 0 else np.pi)
    return m

@model('roumon', (15, 10), [(-3.4, 2.7, 4.2, .9), (3.4, 2.7, 4.2, .9), (0, 6.6, 3.4, .5)], hero=1)
def roumon(q):
    """the two-storied gate of a great shrine: cinnabar and white under a roof of cypress bark"""
    m = Mesh(); kidan(m, q, 6.0, 3.7, .55); steps(m, q, 4.2, 3, 3.7, .18, .34); t = Mesh(); steps(t, q, 4.2, 3, 3.7, .18, .34); m.put(t, 0, 0, 0, np.pi)
    [cyl(m, (x, .55, z), (x, 5.0, z), .27, .25, (14, 7, 4)[q], 'paint', 'red', False) for x in (-4.7, -1.75, 1.75, 4.7) for z in (-2.3, 0, 2.3)]
    for s in (-1, 1): body(m, q, 2.7, 2.3, .55, 4.0, 'k', 'w', 'w', 'w', cx=s * 3.22, cz=-1.12, wall='paint', wpal='white', ppal='red', noren=None, posts=False)
    [box(m, -4.95, y, z - .10, 4.95, y + .30, z + .10, 'paint', 'red') for y in (3.35, 4.25) for z in (-2.3, 2.3)]; brackets(m, q, 9.7, 5.0, 4.45, 2, .42); box(m, -6.0, 5.02, -3.55, 6.0, 5.24, 3.55, 'paint', 'red'); rail(m, max(q, 1), [(-5.9, -3.45), (5.9, -3.45), (5.9, 3.45), (-5.9, 3.45)], 5.24, .78, 'red', 'paint', 1.9, closed=True)
    body(m, q, 9.4, 4.4, 5.24, 7.95, 'wkdkw', 'wkdkw', 'ww', 'ww', wall='paint', wpal='white', noren=None, head=2.1, post=.22, ppal='red'); frame(m, q, 9.4, 4.4, 5.24, 7.62, 5, 2, 1.86, .15, (2,)); brackets(m, q, 9.4, 4.4, 7.55, 2, .40)
    rf, _ = roof(q, 14.6, 9.6, .64, 'irimoya', 'thatch', ov=2.5, ovx=.9, c=.38, lift=.66, th=.34, rw=.52, rh=.74, hafu='dark', rafter=.40, upal='red', t0=2.9, gable='paint', gpal='white', rpal='dark'); m.put(rf, 0, 7.72, 0); return m

@model('taisha', (24, 24), [(-4.6, 3.6, 8.6, 1.), (4.6, 3.6, 8.6, 1.), (0, 4.2, 9.6, 1.1)], hero=1)
def taisha(q, w=15.2, d=10.8, h=4.5):
    """the hall of a great shrine: seven bays of cinnabar and white under bark a foot thick, with a cusped porch over the steps"""
    m = Mesh(); fl = 2.0; kidan(m, q, w / 2 + 3.0, d / 2 + 3.0, .8); steps(m, q, 6.4, 4, d / 2 + 3.0, .19, .36); body(m, 2, w - .4, d - .4, .8, fl, wall='paint', wpal='white', posts=False); box(m, -w / 2 - 1.5, fl - .22, -d / 2 - 1.5, w / 2 + 1.5, fl, d / 2 + 1.5, 'paint', 'red')
    [cyl(m, (x, .8, z), (x, fl - .1, z), .15, None, (8, 5, 4)[q], 'paint', 'red', False) for x in np.linspace(-w / 2 - 1.3, w / 2 + 1.3, 8) for z in (d / 2 + 1.3, -d / 2 - 1.3)] if q < 2 else 0
    t = Mesh(); steps(t, q, 5.2, 5, d / 2 + 1.5, .24, .30, 'planks'); m.put(t, 0, .8, 0); rail(m, max(q, 1), [(-2.7, d / 2 + 1.4), (-w / 2 - 1.4, d / 2 + 1.4), (-w / 2 - 1.4, -d / 2 - 1.4), (w / 2 + 1.4, -d / 2 - 1.4), (w / 2 + 1.4, d / 2 + 1.4), (2.7, d / 2 + 1.4)], fl, .84, 'red', 'paint', 2.3)
    body(m, q, w, d, fl, fl + h, 'kssdssk', 'wwwwwww', 'swwsw', 'wswws', wall='paint', wpal='white', noren=None, head=3.1, post=.27, ppal='red'); frame(m, q, w, d, fl, fl + h - .36, 7, 5, 3.0, .18, (3,)); q < 2 and box(m, -w / 2 - .09, fl + 3.30, -d / 2 - .09, w / 2 + .09, fl + 3.86, d / 2 + .09, 'paint', 'green', faces='xXzZ'); brackets(m, q, w, d, fl + h - .42, 3, .46)
    rf, r = roof(q, w + 7.6, d + 7.6, .72, 'irimoya', 'thatch', ov=3.6, ovx=1.2, c=.42, lift=.78, th=.46, rw=.66, rh=1.0, hafu='dark', rafter=.42, upal='red', t0=5.2, gable='paint', gpal='white', rpal='dark'); m.put(rf, 0, fl + h - .30, 0)
    if q < 2: [box(m, s * (r.Xg - 1.2) - .16, fl + h + r.rise + .1, -.16, s * (r.Xg - 1.2) + .16, fl + h + r.rise + .80, .16, 'metal', 'gold', taper=.05) for s in (-1, 1)]
    z = d / 2 + 5.3; [cyl(m, (s * 2.95, .2, z - .8), (s * 2.95, fl + 3.6, z - .8), .21, None, (12, 6, 4)[q], 'paint', 'red', False) for s in (-1, 1)]; box(m, -3.5, fl + 3.15, z - .95, 3.5, fl + 3.55, z - .65, 'paint', 'red'); [box(m, s * 2.95 - .13, fl + 3.1, d / 2, s * 2.95 + .13, fl + 3.45, z - .7, 'paint', 'red') for s in (-1, 1)]; return bark_cusp(m, q, 8.8, 7.4, 1.75, fl + 3.75, z)

@model('kairo', (3.64, 4.8), [(0, 2.3, 1.6, .35)])
def kairo(q):
    """a length of the gallery round a great shrine, running along x: open towards the yard (+z), white wall and green lattice towards the world"""
    m = Mesh(); L = 1.82; n = (10, 6, 4)[q]; box(m, -L, -2.4, -1.75, L, .32, 1.75, 'kiriishi', faces='zZY'); [cyl(m, (x, .32, z), (x, 3.05, z), .13, None, n, 'paint', 'red', False) for x in (-L + .02, 0) for z in (-1.35, 1.35)]
    box(m, -L, .32, -1.42, L, 1.25, -1.28, 'paint', 'white', faces='zZY'); box(m, -L, 1.25, -1.44, L, 1.40, -1.26, 'paint', 'red', faces='zZyY'); box(m, -L, 2.42, -1.44, L, 2.58, -1.26, 'paint', 'red', faces='zZyY'); box(m, -L, 2.58, -1.42, L, 3.0, -1.28, 'paint', 'white', faces='zZ')
    if q < 2: [box(m, x - .035, 1.40, -1.385, x + .035, 2.42, -1.315, 'paint', 'green', faces='xXzZ', grain='y') for x in np.arange(-L + .20, L, .182 if q == 0 else .364)]
    else: box(m, -L, 1.40, -1.38, L, 2.42, -1.32, 'paint', 'green', faces='zZ')
    [box(m, -L, 2.92, z - .09, L, 3.14, z + .09, 'paint', 'red', faces='zZyY') for z in (-1.35, 1.35)]; sweep(m, [(-L - .01, 3.02, 0), (0, 3.02, 0), (L + .01, 3.02, 0)], [(-2.42, .02), (-2.42, .30), (-1.25, .78), (0, 1.52), (1.25, .78), (2.42, .30), (2.42, .02), (1.25, .46), (0, 1.12), (-1.25, .46)], 'thatch', 'dark', closed=True, caps=False); ridge(m, np.array([(-L, 4.46, 0), (L, 4.46, 0)]), .42, .26, max(q, 1), cap=False); return m

def storeys(q, n, w=12.2, less=.74, h0=4.9, h=3.55, gap=1.62, ov=3.7):
    """a pagoda of n roofs. The lower ones are the same however many stand on them: it is raised storey by storey"""
    m = Mesh(); kidan(m, q, w / 2 + 3.2, w / 2 + 3.2, 1.5); t = Mesh(); steps(t, q, 4.2, 8, w / 2 + 3.2, .188, .34)
    for k in range(4): m.put(t, 0, 0, 0, k * np.pi / 2)
    y = 1.5
    for i in range(n):
        H, last = h0 if i == 0 else h, i == n - 1; a = w / 2; body(m, q, w, w, y, y + H, 'wkdkw', *(['wkwkw'] * 3), wall='paint', wpal='white', ppal='red', noren=None, post=.27, head=H - 1.0); frame(m, q, w, w, y, y + H - .46, 5, 5, H - 1.12, .16, (2,))
        if i: b = a + 1.15; box(m, -b, y - .22, -b, b, y + .02, b, 'paint', 'red'); rail(m, max(1, q), [(-b + .08, -b + .08), (b - .08, -b + .08), (b - .08, b - .08), (-b + .08, b - .08)], y + .02, .92, 'red', 'paint', 2.1, True)
        q < 2 and box(m, -a - .07, y + H - .90, -a - .07, a + .07, y + H - .66, a + .07, 'paint', 'green', faces='xXzZ'); brackets(m, q, w, w, y + H - .52, 3, .52)
        W = w + 2 * ov; rf, r = roof(q, W, W, .50 if not last else .74, 'yose', 'hongawara', ov=ov, c=.35, lift=.86, th=.26, rw=.50, rh=.62, rafter=.46, upal='red'); m.put(rf, 0, y + H - .18, 0)
        if q < 2: [cyl(m, (sx * (W / 2 - .25), y + H - .18 + .62, sz * (W / 2 - .25)), (sx * (W / 2 - .25), y + H - .18 + .10, sz * (W / 2 - .25)), .10, .19, 8 if q == 0 else 5, 'metal', 'gold') for sx in (-1, 1) for sz in (-1, 1)]     # a bell at every corner
        y += H + (gap if not last else 0); w -= less if not last else 0
    y += -.18 + r.rise; s = 1.55; box(m, -.62 * s, y - .5, -.62 * s, .62 * s, y + .62, .62 * s, 'metal', 'patina'); lathe(m, [(.95, .62), (.90, 1.05), (.55, 1.40), (.30, 1.52), (.62, 1.72), (.78, 1.98), (.30, 2.10)], (18, 10, 6)[q], (0, y, 0), 'metal', 'patina'); cyl(m, (0, y + 1.8, 0), (0, y + 14.4, 0), .20, .07, 7, 'metal', 'patina')
    [lathe(m, [(R - .10, -.09), (R + .06, 0), (R - .10, .09), (R - .22, 0)], (18, 10, 6)[q], (0, y + 3.1 + i * .92, 0), 'metal', 'gold') for i, R in ((i, 1.12 - i * .062) for i in range(9 if q < 2 else 0))]; q == 2 and cyl(m, (0, y + 2.9, 0), (0, y + 10.8, 0), .95, .55, 6, 'metal', 'gold')
    if q < 2: [m.add([(0, y + 11.4, 0), (c * .95, y + 11.9, k * .95), (c * 1.15, y + 12.9, k * 1.15), (c * .35, y + 13.4, k * .35), (0, y + 13.6, 0)], V(-k, 0, c) * e, np.zeros((5, 2)), [(0, 1, 2), (0, 2, 3), (0, 3, 4)], 'metal', 'gold') for c, k in ((1, 0), (-1, 0), (0, 1), (0, -1)) for e in (-1, 1)]
    lathe(m, [(.01, 0), (.34, .26), (.27, .60), (.01, 1.02)], (12, 8, 5)[q], (0, y + 14.2, 0), 'metal', 'gold'); return m
LAMPS = lambda n: [(0, 4.2, 8.4, 1.3), *[(s * 3.4, 8.7 + 5.17 * i, 7.6 - .37 * i, .8) for i in range(n - 1) for s in (-1, 1)]]
@model('daito_3', (20, 20), LAMPS(3), hero=2)
def daito_3(q): return storeys(q, 3)
@model('daito_5', (20, 20), LAMPS(5), hero=2)
def daito_5(q): return storeys(q, 5)
@model('daito_7', (20, 20), LAMPS(7), hero=2)
def daito_7(q): return storeys(q, 7)

# ---------------------------------------------------------------- the shrine on the beach: boards over the tide. y 0 is what one walks on
def stilts(m, q, xs, zs, top=-.30, r=.17):
    """posts that stand in the tide: cinnabar where it is dry, dark with weed below"""
    W, P = SHU; n = (9, 6, 4)[q]; [(cyl(m, (x, -1.75, z), (x, top, z), r, None, n, W, P, caps=False), cyl(m, (x, -6, z), (x, -1.75, z), r + .02, None, n, W, 'aoge', caps=False)) for x in xs for z in zs]
def tsuridoro(m, q, x, y, z, s=1.):
    """a bronze lantern hung from the beam"""
    if q > 1: return
    n = 6; cyl(m, (x, y, z), (x, y - .20 * s, z), .012, None, 4, 'metal', 'bronze', False); lathe(m, [(.02, -.18 * s), (.10 * s, -.22 * s), (.26 * s, -.34 * s), (.27 * s, -.37 * s), (.15 * s, -.37 * s)], n, (x, y, z), 'metal', 'patina'); lathe(m, [(.145 * s, -.37 * s), (.150 * s, -.68 * s)], n, (x, y, z), 'cloth', 'white', flag=EM); lathe(m, [(.15 * s, -.68 * s), (.21 * s, -.70 * s), (.19 * s, -.75 * s), (.03, -.78 * s)], n, (x, y, z), 'metal', 'patina')
    if q == 0: [cyl(m, (x + np.cos(a) * .150 * s, y - .37 * s, z + np.sin(a) * .150 * s), (x + np.cos(a) * .154 * s, y - .68 * s, z + np.sin(a) * .154 * s), .012, None, 4, 'metal', 'patina', False) for a in np.linspace(0, TAU, 7)[:-1]]
@model('kaijo', (3.64, 3.2), [(0, 1.9, 0, .55)], hero=1)
def kaijo(q):
    """a length of the gallery that runs out over the tide, along x: open on both sides, a rail at the height of the hand, a bronze lantern in every bay"""
    m = Mesh(); L = 1.82; n = (10, 6, 4)[q]; box(m, -L, -.09, -1.60, L, 0, 1.60, 'planks', 'tea', faces='zZYy', grain='z' if q == 0 else None); [box(m, -L, -.36, z - .10, L, -.09, z + .10, 'paint', 'red', faces='zZy') for z in (-1.42, 1.42)]; stilts(m, q, (-L + .02,) if q else (-L + .02, 0), (-1.35, 1.35))
    [cyl(m, (x, 0, z), (x, 2.72, z), .13, None, n, 'paint', 'red', False) for x in (-L + .02, 0) for z in (-1.35, 1.35)]
    for z in (-1.35, 1.35):
        [box(m, -L, y, z - r, L, y + 2 * r, z + r, 'paint', 'red', faces='zZyY') for y, r in ((.74, .055), *(((.42, .035), (.10, .05)) if q < 2 else ()))]; box(m, -L, 2.58, z - .09, L, 2.80, z + .09, 'paint', 'red', faces='zZyY'); q < 2 and box(m, -L, 2.28, z - .045, L, 2.40, z + .045, 'paint', 'red', faces='zZyY')
        if q == 0: [(box(m, x - .05, 0, z - .05, x + .05, .86, z + .05, 'paint', 'red', faces='xXzZY', grain='y'), box(m, x - .058, .86, z - .058, x + .058, .95, z + .058, 'metal', 'gold', taper=.03)) for x in (-.91, .91)]
    if q < 2: [box(m, x - .08, 2.60, -1.35, x + .08, 2.82, 1.35, 'paint', 'red', faces='xXyY') for x in (-L + .08, 0)]
    tsuridoro(m, q, -.91, 2.62, 0, 1.05); sweep(m, [(-L - .01, 2.68, 0), (0, 2.68, 0), (L + .01, 2.68, 0)], [(-2.42, .02), (-2.42, .30), (-1.25, .78), (0, 1.52), (1.25, .78), (2.42, .30), (2.42, .02), (1.25, .46), (0, 1.12), (-1.25, .46)], 'thatch', 'dark', closed=True, caps=False); ridge(m, np.array([(-L, 4.12, 0), (L, 4.12, 0)]), .42, .26, max(q, 1), cap=False); return m
@model('kaijo_sumi', (3.64, 3.64), [(0, 1.9, 0, .8)], hero=1)
def kaijo_sumi(q):
    """where two lengths of the sea gallery meet: a square bay under a roof that comes to a point"""
    m = Mesh(); a = 1.82; box(m, -a, -.09, -a, a, 0, a, 'planks', 'tea', faces='xXzZYy'); [box(m, *b, 'paint', 'red') for b in ((-a, -.36, -a, a, -.09, -a + .2), (-a, -.36, a - .2, a, -.09, a), (-a, -.36, -a, -a + .2, -.09, a), (a - .2, -.36, -a, a, -.09, a))]; stilts(m, q, (-a + .14, a - .14), (-a + .14, a - .14), r=.2)
    [cyl(m, (x, 0, z), (x, 3.3, z), .17, None, (12, 7, 4)[q], 'paint', 'red', False) for x in (-a + .16, a - .16) for z in (-a + .16, a - .16)]; brackets(m, q, 2 * a - .3, 2 * a - .3, 3.05, 1, .3); box(m, -a, 3.05, -a, a, 3.32, a, 'paint', 'red', faces='xXzZy')
    rf, r = roof(q, 6.7, 6.7, .62, 'yose', 'thatch', ov=1.5, c=.42, lift=.42, th=.26, rw=.42, rh=.5, rafter=.4, upal='red', rpal='dark'); m.put(rf, 0, 3.22, 0); y = 3.22 + r.rise; box(m, -.42, y - .15, -.42, .42, y + .36, .42, 'metal', 'patina'); lathe(m, [(.30, .36), (.36, .55), (.27, .78), (.08, .96), (.01, 1.12)], (14, 8, 5)[q], (0, y, 0), 'metal', 'gold'); tsuridoro(m, q, 0, 3.05, 0, 1.5); return m
@model('umiyuka', (7.28, 7.28), hero=1)
def umiyuka(q):
    """a square of the floor laid over the tide before the shrine: broad boards gone silver in the salt, with gaps between them so that no wave can lift it"""
    m = Mesh(); a = 3.64; w = .455; n = 16 if q == 0 else 4 if q == 1 else 1; d = 2 * a / n; T = ('grey', 'stone', 'tea', 'grey', 'ashi', 'stone', 'grey')
    for i in range(n): x = -a + d * i; box(m, x + .012 * (q == 0 and i > 0), -.10, -a, x + d - .012 * (q == 0 and i < n - 1), .008 * (i * 7 % 3) * (q == 0), a, 'planks', T[(i * 5) % 7] if q == 0 else 'grey', faces='xXzZYy' if q == 0 else 'zZYy' + 'x' * (i == 0) + 'X' * (i == n - 1), grain='z')
    [box(m, -a, -.42, z - .11, a, -.10, z + .11, 'beam', 'grey', faces='zZyxX') for z in (-a + .16, -1.2, 1.2, a - .16)[:: 1 if q < 2 else 3]]; stilts(m, q, (-a + .3, 0, a - .3) if q < 2 else (-a + .3, a - .3), (-a + .16, a - .16) if q else (-a + .16, -1.2, 1.2, a - .16), -.40, .19); return m
@model('takabutai', (6.4, 8.6), hero=1)
def takabutai(q):
    """the stage for the dances of the court: black lacquer and cinnabar, gold on every joint, steps before and behind"""
    m = Mesh(); a, b, h = 2.55, 3.1, .60; box(m, -a, 0, -b, a, h - .10, b, 'paint', 'black', faces='xXzZ'); box(m, -a - .10, h - .10, -b - .10, a + .10, h, b + .10, 'paint', 'red'); box(m, -a + .25, h, -b + .25, a - .25, h + .012, b - .25, 'planks', 'sugi', faces='Y'); rail(m, max(q, 0), [(-.85, b), (-a, b), (-a, -b), (-.85, -b)], h, .74, 'red', 'paint', 1.7); rail(m, max(q, 0), [(.85, b), (a, b), (a, -b), (.85, -b)], h, .74, 'red', 'paint', 1.7)
    for s in (-1, 1): t = Mesh(); steps(t, q, 1.6, 4, b + .10, h / 4, .27, 'planks'); m.put(t, 0, 0, 0, 0 if s > 0 else np.pi)
    if q < 2: [lathe(m, [(.085, 0), (.10, .05), (.075, .10), (.10, .17), (.02, .30)], 8, (x, h + .74, z), 'metal', 'gold') for x in (-a, a, -.85, .85) for z in (-b, b)]; [box(m, x - .11, h - .34, s * b - (.02 if s > 0 else .012), x + .11, h - .12, s * b + (.012 if s > 0 else .02), 'metal', 'gold') for x in (-1.9, 1.9) for s in (-1, 1)]; [box(m, s * a - (.02 if s > 0 else .012), h - .34, z - .11, s * a + (.012 if s > 0 else .02), h - .12, z + .11, 'metal', 'gold') for z in (-2.4, -.8, .8, 2.4) for s in (-1, 1)]
    return m
@model('umi_toro', (10, 10), [(-2.4, .5, 1.6, .55), (2.2, .5, -1.8, .55), (.4, .5, 3.0, .4)], ground=False, ship=1)
def umi_toro(q):
    """lanterns set adrift: a paper shade on a slip of cedar, each with somebody's words on it"""
    m = Mesh(); R = np.random.default_rng(7); P = []
    while len(P) < 9:
        p = R.uniform(-4.4, 4.4, 2)
        if all(np.hypot(*(p - o[:2])) > 1.9 for o in P): P.append((*p, R.uniform(0, 1.5), R.uniform(.86, 1.12)))
    for x, z, a, s in P if q < 2 else P[::2]:
        k = Mesh(); box(k, -.27, -.05, -.27, .27, .03, .27, 'planks', 'sugi', faces='xXzZY')
        for i in range(4): u = Mesh(); quad(u, (-.165, .05, .165), (.165, .05, .165), (.150, .50, .150), (-.150, .50, .150), 'cloth', ('white', 'cream', 'white', 'daikon')[i], n=V(0, 0, 1), flag=EM); q == 0 and [box(u, x0 - .012, .03, .150, x0 + .012, .52, .174, 'beam', 'sugi', faces='xXzZ') for x0 in (-.160, .160)]; k.put(u, 0, 0, 0, i * np.pi / 2)
        if q == 0: box(k, -.165, .50, -.165, .165, .52, .165, 'beam', 'sugi', faces='xXzZ'); quad(k, (-.13, .14, .13), (.13, .14, .13), (.13, .14, -.13), (-.13, .14, -.13), 'cloth', 'glow', n=UP, flag=EM)
        k.xf((np.eye(3) * s, V(0, 0, 0))); m.put(k, x, 0, z, a)
    return m
@model('haraiden', (15, 10), [(-3.3, 2.6, 0, .9), (3.3, 2.6, 0, .9)], hero=1)
def haraiden(q, w=13.2, d=7.6):
    """the open hall on the boards: nothing but posts, a floor and a roof of bark, so that from the shrine the great gate is seen between them"""
    m = Mesh(); fl = .34; h = 3.75; n = (12, 7, 4)[q]; X, Z = np.linspace(-w / 2, w / 2, 6), np.linspace(-d / 2, d / 2, 4); box(m, -w / 2 - .75, fl - .16, -d / 2 - .75, w / 2 + .75, fl, d / 2 + .75, 'planks', 'sugi', faces='xXzZY', grain='z'); box(m, -w / 2 - .62, -.02, -d / 2 - .62, w / 2 + .62, fl - .16, d / 2 + .62, 'paint', 'black', faces='xXzZ')
    [cyl(m, (x, fl, z), (x, fl + h, z), .19, None, n, 'paint', 'red', False) for x in X for z in (Z if x in (X[0], X[-1]) else (Z[0], Z[-1]))]
    for y, b, o in ((fl + h - .30, .30, .14), (fl + 2.72, .20, .09)):
        for s in (-1, 1): box(m, -w / 2 - o, y, s * d / 2 - o, w / 2 + o, y + b, s * d / 2 + o, 'paint', 'red', faces='xXzZyY'); box(m, s * w / 2 - o, y, -d / 2, s * w / 2 + o, y + b, d / 2, 'paint', 'red', faces='xXyY')
    if q < 2:
        for s in (-1, 1): box(m, -w / 2, fl + 2.92, s * d / 2 - .04, w / 2, fl + h - .30, s * d / 2 + .04, 'paint', 'white', faces='zZ'); box(m, s * w / 2 - .04, fl + 2.92, -d / 2, s * w / 2 + .04, fl + h - .30, d / 2, 'paint', 'white', faces='xX'); rail(m, max(q, 0), [(s * w / 2, -d / 2), (s * w / 2, d / 2)], fl, .80, 'red', 'paint', 1.9); [rail(m, max(q, 0), [(e * w / 2, s * d / 2), (e * X[-2], s * d / 2)], fl, .80, 'red', 'paint', 1.4) for e in (-1, 1)]
        for s in (-1, 1): [tsuridoro(m, q, (a + b) / 2, fl + 2.72, s * d / 2, 1.15) for a, b in zip(X, X[1:])]
        brackets(m, q, w, d, fl + h - .06, 2, .40)
    rf, r = roof(q, w + 5.6, d + 5.6, .70, 'irimoya', 'thatch', ov=2.6, ovx=.9, c=.40, lift=.68, th=.36, rw=.54, rh=.80, hafu='dark', rafter=.42, upal='red', t0=3.6, gable='paint', gpal='white', rpal='dark'); m.put(rf, 0, fl + h + .10, 0); return m
