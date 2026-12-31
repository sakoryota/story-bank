"""The water front: where a hull is made fast, where anchors and cables wait their turn, cargo kept out of the rain, the catch hung up to dry, and the light that brings a boat home after dark."""
from jp import *
from models_town import barrel, chochin, crate, kouri, tawara
from models_market import Slope, boards, lash, pole, reeds
import figures as F
MODELS = {}
def model(name, foot=(2, 2), **k):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, **k); return f
    return deco
TAU = 2 * np.pi
def curve(pts, k=9):
    """a line that bends easily through all of these points"""
    P = np.array(pts, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); u = np.linspace(0, 1, k, endpoint=False)[:, None]
    return [*np.concatenate([.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3) for a, b, c, d in zip(P, P[1:], P[2:], P[3:])]), P[-2]]
def rope(m, pts, r, q, pal='ashi', step=.045):
    """hemp of three strands laid along these points; close by one sees them turn round each other"""
    P = np.asarray(pts, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = max(3, int(L[-1] / (step, .16, .5)[q]) + 1); s = np.linspace(0, L[-1], n); P = np.stack([np.interp(s, L, P[:, i]) for i in range(3)], -1)
    d = unit(np.gradient(P, axis=0)); up = np.where(np.abs(d[:, 1:2]) > .9, V(0, 0, 1), UP); a = unit(np.cross(d, up)); b = np.cross(a, d); k = (10, 6, 4)[q]; t = np.linspace(0, TAU, k + 1); w = r * (1 + (.15 * np.cos(3 * t[None] - s[:, None] / r * .62) if q == 0 else 0 * t[None] + 0 * s[:, None]))
    N = a[:, None] * np.cos(t)[None, :, None] + b[:, None] * np.sin(t)[None, :, None]; grid(m, P[:, None] + N * w[..., None], N, np.stack([np.repeat(s[:, None], k + 1, 1), np.repeat(t[None] * r, n, 0)], -1), 'straw', pal)
    if q < 2: [m.add(np.vstack([P[i], P[i] + N[i, :-1] * w[i, :-1, None]]), d[i] * g, np.zeros((k + 1, 2)), [(0, j + 1, (j + 1) % k + 1) if g > 0 else (0, (j + 1) % k + 1, j + 1) for j in range(k)], 'straw', 'straw') for i, g in ((0, -1), (-1, 1))]
def coil(m, x, z, R, r, rows, q, y=0., tail=None, pal='ashi', lay=3):
    """a cable flaked down in rings, the ones inside first, and as many layers of them as it is long"""
    if q > 1: lathe(m, [(R + r, 0), (R + r, rows * r * 1.9), (R - lay * r * 2, rows * r * 1.9), (R - lay * r * 2, 0)], 8, (x, y, z), 'straw', pal); return
    pts = []
    for j in range(rows):
        for i in (range(lay) if j % 2 else reversed(range(lay))): a = np.linspace(0, TAU, (24, 12)[q])[:-1] + j * .7; e = R - i * r * 2.06 + .012 * np.sin(a * 3 + j * 2); pts += [V(x + np.cos(t) * k, y + r * (1 + j * 1.86) + .006 * np.sin(t * 2 + i), z + np.sin(t) * k) for t, k in zip(a, e)]
    if tail is not None: pts += [V(*p) for p in tail]
    rope(m, pts, r, q, pal, .06)
@model('moyai', (2.0, 3.4))
def moyai(q):
    """a post to tie up to: rubbed smooth by the cable round it, which runs out over the edge of the quay (+z), the rest of it flaked down beside"""
    m = Mesh(); n = (14, 8, 5)[q]; lathe(m, [(.21, -.3), (.205, .05), (.175, .28), (.165, .46), (.18, .66), (.20, .80), (.17, .86), (.01, .875)], n, (0, 0, 0), 'beam', 'grey')
    t = np.linspace(0, TAU * 4, 80 if q == 0 else 28); h = .30 + t / TAU * .062; w = .205 + .012 * np.sin(t * 1.7); R = [V(np.sin(a) * k, y, np.cos(a) * k) for a, y, k in zip(t, h, w)]; out = [V(.10, .49, .22), V(.12, .36, .62), V(.06, .20, 1.05), V(.03, .12, 1.34), V(.02, .02, 1.50), V(.02, -.35, 1.56), V(.02, -1.6, 1.60)]
    if q < 2: rope(m, R + curve(out), .032, q)
    coil(m, -.62, .18, .36, .034, 3, q); return m
@model('ikari', (3.0, 1.8))
def ikari(q):
    """a four-clawed iron anchor lying as it was put down, on two of its flukes and its ring, with its cable"""
    t = Mesh(); n = (9, 6, 4)[q]; k = (13, 6, 4)[q]; a = np.linspace(0, 1, k)
    prof = lambda w, h: [(-w, -h), (-w, h), (w, h), (w, -h)]
    sweep(t, [(0, 0, z) for z in np.linspace(0, 1.90, 4)], prof(.050, .050), 'metal', 'iron', closed=True, scale=[1.25, 1.1, .92, .8])
    for i in range(4):
        c, s = np.cos(i * TAU / 4 + TAU / 8), np.sin(i * TAU / 4 + TAU / 8); p = [(c * (.03 + .56 * np.sin(u * 1.95) ** .9), s * (.03 + .56 * np.sin(u * 1.95) ** .9), .02 - .16 * np.sin(u * np.pi) + .60 * u ** 1.6) for u in a]; sweep(t, p, prof(.046, .030), 'metal', 'iron', closed=True, up=V(-s, c, 0), scale=1.15 - .80 * a ** 2)
    if q < 2: b = np.linspace(0, TAU, 20 if q == 0 else 9); sweep(t, [(0, .11 * np.sin(v), 1.98 + .11 * np.cos(v)) for v in b], [(np.cos(v) * .018, np.sin(v) * .018) for v in np.linspace(0, TAU, 7)], 'metal', 'iron', smooth=True, caps=False, up=V(1, 0, 0))
    e = .235; R = np.array([[1, 0, 0], [0, np.cos(e), -np.sin(e)], [0, np.sin(e), np.cos(e)]]); m = Mesh(); t.xf((R, V(0, .47, 0))); m.put(t, -1.15, 0, .15, np.pi / 2 - .25)
    if q < 2: rope(m, curve([V(.74, .11, -.16), V(.90, .05, -.34), V(1.18, .035, -.30), V(1.36, .035, .02), V(1.26, .035, .40), V(1.02, .035, .56)]), .030, q)
    coil(m, .74, .10, .47, .034, 4, q, lay=4); return m
@model('uwaya', (8.2, 5.2), lights=[(-2.4, 1.9, 1.9, .8), (2.4, 1.9, 1.9, .8)])
def uwaya(q):
    """a roof on posts and nothing else: what must not get wet waits here between the ship and the storehouse"""
    m = Mesh(); W, Z, H, R = 7.4, 2.15, 2.62, 3.62
    for x in (-3.4, 0, 3.4):
        for z in (-1.85, 1.85): lathe(m, [(.24, -.2), (.22, .10), (.15, .14)], 8 if q == 0 else 5, (x, 0, z), 'ishi', 'ashi'); box(m, x - .085, .10, z - .085, x + .085, H + .18, z + .085, 'beam', 'grey', faces='xXzZ')
        box(m, x - .075, H - .02, -2.0, x + .075, H + .17, 2.0, 'beam', 'tea', grain='z'); box(m, x - .06, H + .17, -.06, x + .06, R - .10, .06, 'beam', 'grey', faces='xXzZ')
        if q < 2: [sweep(m, [(x, H - .55, z * 1.85), (x, H - .02, z * 1.35)], [(-.04, -.04), (-.04, .04), (.04, .04), (.04, -.04)], 'beam', 'grey', closed=True) for z in (-1, 1)]
    for z, y in ((-1.85, H + .18), (1.85, H + .18), (0, R - .10)): box(m, -W / 2 - .15, y, z - .07, W / 2 + .15, y + .14, z + .07, 'beam', 'tea', grain='x')
    if q < 2: [sweep(m, [(x, R + .06, 0), (x, H + .13, s * Z * 1.12)], [(-.03, -.03), (-.03, .03), (.03, .03), (.03, -.03)], 'beam', 'grey', closed=True) for x in np.linspace(-W / 2 + .05, W / 2 - .05, 8 if q == 0 else 4) for s in (-1, 1)]
    for s, seed in ((0, 5), (1, 8)): t = Mesh(); boards(t, q, W + .5, Slope(-.04, R + .13, Z * 1.20, H + .09), seed); m.put(t, rot=np.pi * s)
    cyl(m, (-W / 2 - .36, R + .22, 0), (W / 2 + .36, R + .22, 0), .085, .075, (9, 6, 4)[q], 'bamboo', 'michi')
    box(m, -3.2, 0, -1.6, 3.2, .13, 1.35, 'planks', 'slab3', grain='x'); [tawara(m, -2.0, z, .13, 0, q, 4, 4 - (z > 0)) for z in (-1.0, -.12)]; [tawara(m, .55, z, .13, 0, q, 3, 2) for z in (-1.0, -.12)]
    if q < 2: [barrel(m, 1.95 + .72 * (i % 2), -1.05 + .74 * (i // 2), .33, .62, .13 + (.62 if i > 3 else 0), q, 'none') for i in (0, 1, 2, 3)]; crate(m, .1, .86, .78, .13, .15, 'tea', q=q); crate(m, 1.0, .92, .62, .13, -.2, 'slab3', q=q); kouri(m, 2.35, .72, y=.13, rot=.1, q=q); [chochin(m, q, x, 2.02, 1.92, .19, p) for x, p in ((-2.4, 'white'), (2.4, 'white'))]
    return m
def squid(m, x, y, z, s, yaw, q, seed):
    """split, stretched and hung over the line by its middle: a pointed hood above, arms below"""
    g = np.random.default_rng(seed); w = .088 * s; c, n = np.cos(yaw), np.sin(yaw); at = lambda u, v, d=0.: V(x + c * u + n * d, y + v, z - n * u + c * d); bend = lambda v: .03 * np.sin(v * 9 + seed)
    rows = [(.02, .19), (.62, .15), (1.42, .085), (1.30, .02), (1.0, 0.), (1.02, -.10), (.92, -.20), (.60, -.262)] if q == 0 else [(.05, .19), (1.35, .06), (.95, -.24)]; P = np.array([[at(-a * w, v * s, bend(v)), at(0, v * s, bend(v) + .012), at(a * w, v * s, bend(v))] for a, v in rows]); N = np.broadcast_to(V(n, .15, c), P.shape); U = np.stack([P[..., 0] * 2, P[..., 1] * 2], -1); [grid(m, P[:, ::d] + N * d * .002, N * d, U[:, ::d], 'paint', p) for d, p in ((1, 'tsuki'), (-1, 'sugi'))]
    if q == 0:
        for i in range(6): u = (i - 2.5) * w * .30; l = .11 + .05 * g.random(); a, b, e, f = at(u - .008, -.255 * s, bend(-.255)), at(u + .008, -.255 * s, bend(-.255)), at(u * 1.5 + .004, (-.255 - l) * s, .02 * g.normal()), at(u * 1.5 - .004, (-.255 - l) * s, .02 * g.normal()); quad(m, f, e, b, a, 'paint', 'susu', n=V(n, 0, c)); quad(m, e, f, a, b, 'paint', 'susu', n=-V(n, 0, c))
@model('himono', (5.6, 2.4))
def himono(q):
    """the catch drying in the sea wind: squid over a line, and opened fish on a slanting screen of reeds"""
    m = Mesh(); g = np.random.default_rng(4)
    for x in (-2.55, .15, 2.55): pole(m, (x - .28, -.2, -.75), (x + .05, 2.02, -.52), .035, q, 'michi', 'bamboo'); pole(m, (x + .28, -.2, -.28), (x - .05, 2.02, -.50), .035, q, 'michi', 'bamboo'); lash(m, (x, 1.86, -.51), .055, q, 1)
    for y in (1.86, 1.20): cyl(m, (-2.75, y, -.51), (2.75, y, -.51), .024, .020, (7, 5, 3)[q], 'bamboo', 'michi')
    if q < 2: [squid(m, -2.35 + i * .272 + .03 * g.normal(), y - .16, -.485, .92 + .22 * g.random(), .18 * g.normal(), q, i + int(y * 10)) for y in (1.86, 1.20) for i in range(18) if abs(-2.35 + i * .272 - .15) > .14]
    for x in (-1.35, 1.35):
        a, b, c, d = (x - 1.12, .42, .98), (x + 1.12, .42, .98), (x + 1.12, .98, .02), (x - 1.12, .98, .02); reeds(m, q, a, b, c, d, int(x * 10) + 30, 4); [pole(m, (x + s, -.1, z), (x + s, h, z), .028, q) for s in (-1.02, 1.02) for z, h in ((.92, .44), (.08, .95))]; k = unit(np.cross(V(1, 0, 0), V(0, -.56, .96))); k = k * np.sign(k[1]); f = unit(V(0, -.56, .96))
        if q > 1: continue
        for i in range(11):
            for j in range(4):
                if g.random() < .10: continue
                p = V(x - 1.0 + i * .20 + .015 * g.normal(), 0, 0) + V(0, .935, .10) + f * (j * .255 + .02 * g.normal()) + k * .012; r = np.stack([V(1, 0, 0), k, f], 1); F.blob(m, tuple(p), (.070, .008, .098), ('kinu', 'cream', 'tsuki')[int(g.integers(0, 3))], n=9 if q == 0 else 5, rot=r)
                if q == 0: quad(m, p + f * .165 - V(.036, 0, 0) + k * .004, p + f * .165 + V(.036, 0, 0) + k * .004, p + f * .088 + V(.010, 0, 0) + k * .004, p + f * .088 - V(.010, 0, 0) + k * .004, 'paint', 'susu', n=k); quad(m, p + f * .09 - V(.007, 0, 0) + k * .010, p + f * .09 + V(.007, 0, 0) + k * .010, p - f * .085 + V(.004, 0, 0) + k * .010, p - f * .085 - V(.004, 0, 0) + k * .010, 'paint', 'susu', n=k)
    return m
def pot(m, x, y, z, r, q, tip=None, turn=0.):
    t = Mesh(); lathe(t, [(r * .30, 0), (r * .62, .04 * r), (r * .98, r * .75), (r, r * 1.15), (r * .80, r * 1.75), (r * .66, r * 1.95), (r * .74, r * 2.12), (r * .60, r * 2.10), (r * .56, r * 1.8), (.004, r * 1.5)], (14, 8, 5)[q], layer='paint', pal=('clay', 'brick', 'susu')[int(abs(x * 17 + z * 31 + y * 7)) % 3])
    if q == 0: lathe(t, [(r * .70, r * 1.90), (r * .755, r * 1.95), (r * .70, r * 2.0)], 12, layer='straw', pal='ashi')
    if tip is not None: c, s = np.cos(tip), np.sin(tip); t.xf((np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), V(0, r * .98, 0)))
    m.put(t, x, y, z, turn)
@model('takotsubo', (3.4, 2.0))
def takotsubo(q):
    """octopus pots, hauled in and stacked mouth outwards; the line they hang on lies about them"""
    m = Mesh(); r = .165; g = np.random.default_rng(9)
    for j, n in enumerate((7, 6, 4)): [pot(m, (i - (n - 1) / 2) * .345 + .012 * g.normal(), j * .285, .02 * g.normal() - .20, r, q, np.pi / 2 - .06, .06 * g.normal()) for i in range(n)]
    [pot(m, x, 0, z, r, q, None if u else np.pi / 2, a) for x, z, u, a in ((-1.05, .62, 1, 0), (-.62, .74, 1, 0), (.95, .55, 0, .9), (1.42, .30, 1, 0), (.42, .78, 0, -.7))]
    if q < 2: rope(m, curve([V(-1.3, .02, .5), V(-1.0, .02, .95), V(-.5, .02, 1.02), V(-.1, .02, .70), V(.1, .02, .42), V(.45, .02, .50), V(.80, .02, .92), V(1.25, .02, .82), V(1.6, .02, .55)]), .013, q, step=.05)
    return m
@model('joyato', (3.4, 3.4), lights=[(0, 4.35, 0, 1.7)], hero=1)
def joyato(q):
    """the light at the landing, lit every evening by whoever's turn it is: a stone stack, a room of paper for the flame, a small roof with a wide brim"""
    m = Mesh(); stonebase(m, 2.9, 2.9, 1.25, q, deep=.6); coping(m, q, 2.18, 2.18, 1.25, 1.45, .5, .05); t = Mesh(); s2 = 2 ** .5
    lathe(t, [(.98 * s2, 1.44), (.98 * s2, 1.66), (.80 * s2, 1.74)], 4, layer='kiriishi'); lathe(t, [(.60 * s2, 1.70), (.52 * s2, 2.3), (.47 * s2, 3.16)], 4, layer='kiriishi'); lathe(t, [(.47 * s2, 3.10), (.80 * s2, 3.36), (.86 * s2, 3.40), (.86 * s2, 3.58), (.10, 3.60)], 4, layer='kiriishi'); T = Mesh(); T.put(t, rot=np.pi / 4); m.put(T)
    w, y0, y1 = .56, 3.58, 4.86; box(m, -w - .06, y0, -w - .06, w + .06, y0 + .10, w + .06, 'beam', 'dark'); box(m, -w - .06, y1 - .10, -w - .06, w + .06, y1, w + .06, 'beam', 'dark')
    for i in range(4):
        t = Mesh(); quad(t, (-w, y0 + .1, w - .04), (w, y0 + .1, w - .04), (w, y1 - .1, w - .04), (-w, y1 - .1, w - .04), 'cloth', 'white', n=V(0, 0, 1), flag=220)
        if q < 2: [box(t, x - r, y0 + .1, w - .035, x + r, y1 - .1, w + (.045 if r > .03 else .0), 'beam', 'dark', faces='xXZ', grain='y') for x, r in ((-w + .035, .045), (w - .035, .045), (-.19, .013), (.19, .013))]; [box(t, -w, y - r, w - .035, w, y + r, w + .005, 'beam', 'dark', faces='yYZ', grain='x') for y, r in ((y0 + .42, .013), (y0 + .74, .013))]
        m.put(t, rot=i * np.pi / 2)
    rf, _ = roof(q, 1.3, 1.3, .62, 'yose', 'sangawara', ov=.62, c=.35, lift=.16, rw=.16, rh=.18); m.put(rf, 0, y1 - .02, 0); lathe(m, [(.15, 0), (.17, .05), (.10, .12), (.08, .17), (.15, .26), (.16, .34), (.09, .46), (.01, .60)], (14, 8, 5)[q], (0, max(p[:, 1].max() for p in rf.P) + y1 - .10, 0), 'metal', 'patina'); return m
