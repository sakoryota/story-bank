"""Boats and ships. Waterline y = 0, bow = +z."""
from jp import *
from models_people import body, swords
from models_town import tawara
MODELS = {}; TAU = 2 * np.pi
def model(name, foot, **k):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, ground=False, ship=1, **k); return f
    return deco
def rf(m, q, w, d, y, ov): m.put(roof(max(q, 1), d, w, .55, 'irimoya', ov=ov, ovx=ov * .7, rafter=.8)[0], 0, y, 0, np.pi / 2)
def hull(m, q, L, B, D, F, bow=1.2, stern=1.2, pal='hull', sheerb=1.6, sheers=1.0, flat=.35, layer='planks', wale='hulldark', rake=.10, transom=.55, deck=.62, deckpal='tea', boot=.14, under='hulldark', stem=0., floor=False):
    """L length, B half beam, D draught, F freeboard amidships; sheerb/sheers = extra height at bow/stern; `boot` is how high the tarred bottom shows above the water; `stem` how far the stem post stands above the bow; `floor` lays the plank along her keel, which nobody sees unless she is out of the water.
    Returns g(u) = half beam, height of the gunwale, z and height of the deck at u of the length; g.skin(u, s) is a point on the port side, s from keel to gunwale"""
    n, lo, up = {0: (30, 4, 8), 1: (13, 2, 4), 2: (7, 2, 2)}[q]; t = 1 - (1 - np.linspace(0, 1, n)) ** 1.35
    bm = lambda t: B * np.where(t < .45, transom + (1 - transom) * np.sin(np.clip(t / .45, 0, 1) * np.pi / 2) ** .8, np.clip(1 - np.clip((t - .45) / .55, 0, 1) ** (2.4 * bow), 0, 1) ** .72); top = lambda t: F + sheers * np.clip(1 - t / .40, 0, 1) ** 1.8 + sheerb * np.clip((t - .55) / .45, 0, 1) ** 1.9; bot = lambda t: -D * (1 - .55 * np.clip((t - .72) / .28, 0, 1) ** 2 - .35 * np.clip(1 - t / .2, 0, 1) ** 2); zz = lambda t, y: (t - .5) * L + np.clip(y / max(F, .5), -1, 3) * rake * L * .22 * np.clip((t - .5) * 2, -1, 1)
    full = lambda s: (flat + (1 - flat) * s ** .55) * (.18 + .82 * s ** .35)
    def skin(t, s): t, s = np.asarray(t, float), np.asarray(s, float); y = bot(t) + (top(t) - bot(t)) * s; return np.stack(np.broadcast_arrays(bm(t) * full(s), y, zz(t, y)), -1)
    w = np.clip((boot - bot(t)) / (top(t) - bot(t)), .06, .9)[:, None]; S = np.concatenate([w * np.linspace(0, 1, lo)[None], w + (1 - w) * np.linspace(0, 1, up)[None]], 1); Q = skin(t[:, None], S); sf = np.linspace(0, 1, 60); mid = skin(.5, sf); G = np.interp(S, sf, np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(mid, axis=0), axis=1))]))
    Qn = np.concatenate([Q[:, :lo], Q[:, lo + 1:]], 1); N = np.cross(np.gradient(Qn, axis=0), np.gradient(Qn, axis=1)); N = unit(N * np.sign(N[..., 0].mean() or 1)); N = np.concatenate([N[:, :lo], N[:, lo - 1:]], 1)      # one smooth side, though it is painted in two
    k = min(1., .40 + .35 * B); wood = lambda *p: [(x * k, y * k) for x, y in p]                # a skiff is not trimmed with the timbers of a trader
    for sg in (-1, 1):
        flip = np.array([sg, 1, 1]); [grid(m, Q[:, r] * flip, N[:, r] * flip, np.stack([G[:, r] * .62, Q[:, r, 2] + .7 * sg], -1), layer, p) for r, p in ((slice(0, lo), under), (slice(lo, lo + up), pal))]      # the strakes run from stem to stern
        rim = skin(t, 1.) * flip * [1.015, 1, 1]; q < 2 and sweep(m, rim, wood((-.09, .10), (-.09, -.16), (.09, -.16), (.09, .10)), 'beam', wale, closed=True)
        if q == 0: W = skin(t, .62) * flip + [.03 * sg, 0, 0]; sweep(m, W, wood((-.06, .09), (-.06, -.09), (.06, -.09), (.06, .09)), 'beam', wale, closed=True); sweep(m, skin(0., np.linspace(0, 1, 9)) * flip, wood((-.07, .08), (-.07, -.05), (.07, -.05), (.07, .08)), 'beam', wale, closed=True, up=V(0, 0, 1))
    if floor: K = Q[:, 0]; W = np.stack([K * [-1, 1, 1], K], 1); grid(m, W, V(0, -1, 0), np.stack([W[..., 0], W[..., 2]], -1), layer, under); sweep(m, K * [0, 1, 1] + [0, -.02, 0], [(-.05, .03), (-.05, -.045), (.05, -.045), (.05, .03)], 'beam', wale, closed=True)
    A = Q[0]; P = np.stack([A * [-1, 1, 1], A], 1); [grid(m, P[r], V(0, -.2, -1), np.stack([P[r][..., 1], P[r][..., 0]], -1), layer, p) for r, p in ((slice(0, lo), under), (slice(lo, lo + up), pal))]
    if q < 2: y = np.linspace(boot - .5, float(top(1.)), 5); path = [(0, v, float(zz(1., v)) + .03) for v in y] + ([(0, y[-1] + stem * k, float(zz(1., y[-1])) + .03 + stem * (.30 * k + .22 * k * k)) for k in (.35, .7, 1.)] if stem else []); r = B * .034 + .03; sweep(m, path, [(-r, r * 1.5), (-r, -r * 1.5), (r, -r * 1.5), (r, r * 1.5)], 'beam', wale, closed=True, up=V(0, 0, 1))
    dy = lambda t: bot(t) + (top(t) - bot(t)) * deck; td = np.linspace(.02, .93, n); xd = bm(td) * full(deck); P = np.stack([np.stack([-xd, dy(td), zz(td, dy(td))], -1), np.stack([xd, dy(td), zz(td, dy(td))], -1)], 1); grid(m, P, UP, P[..., [0, 2]], 'planks', deckpal)
    g = lambda u: (float(bm(np.array(u))), float(top(np.array(u))), float((u - .5) * L), float(dy(np.array(u)))); g.skin = skin; g.L = L; return g
def slab(m, pts, th, layer, pal, x=0.):
    """a board cut to shape and set on edge along the ship: pts are (z, y) round a convex outline; its planks run fore and aft"""
    p = np.asarray(pts, float); k = len(p); c = p.mean(0)
    for sg in (-1, 1): m.add(np.stack([np.full(k, x + sg * th / 2), p[:, 1], p[:, 0]], -1), V(sg, 0, 0), p[:, ::-1], [(0, i, i + 1) for i in range(1, k - 1)], layer, pal)
    for i in range(k): (a, b), (d, e) = p[i], p[(i + 1) % k]; o = np.array([(a + d) / 2, (b + e) / 2]) - c; quad(m, (x - th / 2, b, a), (x + th / 2, b, a), (x + th / 2, e, d), (x - th / 2, e, d), 'beam', pal, n=V(0, o[1], o[0]))
def rudder(m, q, g, w, y0, y1, head, pal='hulldark', off=.26):
    """a stock that lies along the transom, and hung on it a blade that is broad under water; iron straps hold its planks"""
    a, b = g.skin(0., .02), g.skin(0., 1.); s = (b[2] - a[2]) / (b[1] - a[1]); at = lambda y: a[2] - off + (y - a[1]) * s; cyl(m, (0, y0, at(y0)), (0, head, at(head)), .16, .12, 9 if q == 0 else 5, 'beam', pal)
    if q == 2: slab(m, [(at(y1), y1), (at(y0), y0), (at(y0) - w, y0), (at(0) - w, 0)], .12, 'planks', pal); return at
    slab(m, [(at(y1) - .08, y1), (at(y0) - .08, y0), (at(y0) - w * .86, y0 + .06), (at(y0) - w * 1.06, y0 + (y1 - y0) * .36), (at(y1) - w * .62, y0 + (y1 - y0) * .80), (at(y1) - w * .30, y1 - .02)], .13, 'planks', pal); [box(m, -.085, y, at(y) - w * k, .085, y + .10, at(y) + .17, 'metal', 'black') for y, k in ((y0 + (y1 - y0) * .18, .90), (y0 + (y1 - y0) * .50, .92), (y0 + (y1 - y0) * .80, .60)) if q == 0]; return at
def works(m, q, st, layer, pal, trim='hulldark', post=0., bands=(0., 1.), floor='tea', feet=(None, None), under=False):
    """upper works lofted from stern to bow instead of set on as a box. st: stations (z, half beam, height) of the foot of the wall followed by the same three for its head. Posts and rails stand proud of the wall; feet = (half beam, height) to which the end walls reach down inside the hull.
    Returns at(z, k) -> x, y, and the way outwards, k of the height up the wall"""
    S = np.asarray(st, float); A, B = S[:, [1, 2, 0]], S[:, [4, 5, 3]]; n = len(S); H = np.linalg.norm(B - A, axis=1); W = np.stack([A, B], 1); N = np.cross(np.gradient(W, axis=0), (B - A)[:, None]); N = unit(N * np.sign(N[..., 0].mean() or 1))
    def at(z, k): z = np.clip(z, A[0, 2], A[-1, 2]); f = [np.interp(z, A[:, 2], v) for v in (A[:, 0], A[:, 1], B[:, 0], B[:, 1], N[:, 0, 0], N[:, 0, 2])]; return f[0] + (f[2] - f[0]) * k, f[1] + (f[3] - f[1]) * k, np.array([f[4], 0, f[5]])
    for sg in (-1, 1):
        flip = np.array([sg, 1, 1]); grid(m, W * flip, N * flip, np.stack([np.stack([0 * H, A[:, 2]], -1), np.stack([H, B[:, 2]], -1)], 1), layer, pal)
        if q < 2: [sweep(m, (A + (B - A) * k + N[:, 0] * .02) * flip, [(-.07, .08), (-.07, -.08), (.07, -.08), (.07, .08)], 'beam', trim, closed=True) for k in bands]
        for z in (np.arange(A[0, 2] + post * .5, A[-1, 2] - .1, post) if post and q == 0 else ()): (x, y, o), (x2, y2, _) = at(z, 0), at(z, 1); sweep(m, [((x + o[0] * .02) * sg, y, z), ((x2 + o[0] * .02) * sg, y2, z)], [(-.055, .06), (-.055, -.06), (.055, -.06), (.055, .06)], 'beam', trim, closed=True, up=V(0, 0, 1))
    for i, s, f in ((0, -1, feet[0]), (-1, 1, feet[1])): R = np.array(([(f[0], f[1], A[i, 2])] if f else []) + [tuple(A[i]), tuple(B[i])]); W2 = np.stack([R * [-1, 1, 1], R], 1); grid(m, W2, V(0, 0, s), np.stack([W2[..., 1], W2[..., 0]], -1), layer, pal); q < 2 and [sweep(m, [(-p[0], p[1], p[2] + s * .02), (p[0], p[1], p[2] + s * .02)], [(-.07, .08), (-.07, -.08), (.07, -.08), (.07, .08)], 'beam', trim, closed=True) for p in (A[i], B[i])]
    D = np.stack([B * [-1, 1, 1], B], 1); grid(m, D, UP, D[..., [0, 2]], 'planks', floor); under and grid(m, np.stack([A * [-1, 1, 1], A], 1), V(0, -1, 0), np.stack([A * [-1, 1, 1], A], 1)[..., [0, 2]], 'planks', floor); return at
def railing(m, q, path, h, pal, step=.9, k=.045):
    """posts and a hand rail along a line that may rise and bend"""
    if q == 2: return
    P = np.asarray(path, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); [sweep(m, P + [0, v, 0], [(-k * w, k * .8), (-k * w, -k * .8), (k * w, -k * .8), (k * w, k * .8)], 'beam', pal, closed=True) for v, w in ((h, 1.4), (h * .5, .8))[:2 if q == 0 else 1]]
    for l in np.linspace(0, L[-1], max(2, int(L[-1] / (step if q == 0 else step * 2.4)) + 1)): x, y, z = (np.interp(l, L, P[:, i]) for i in range(3)); box(m, x - k, y - .04, z - k, x + k, y + h, z + k, 'beam', pal, grain='y')
def boardroof(m, q, w, z0, z1, y, rise, over=.0):
    """two slopes of boards with a real thickness, a ridge beam, barge boards, and canes laid along them against the wind"""
    for sg in (-1, 1):
        a, b = (sg * w, y), (0, y + rise); quad(m, (a[0], a[1], z0), (a[0], a[1], z1), (b[0], b[1], z1), (b[0], b[1], z0), 'itabuki', n=V(sg * rise, w, 0)); q < 2 and quad(m, (a[0], a[1] - .08, z0), (a[0], a[1] - .08, z1), (b[0], b[1] - .08, z1), (b[0], b[1] - .08, z0), 'planks', 'tea', n=V(-sg * rise, -w, 0)); q < 2 and quad(m, (a[0], a[1] - .08, z0), (a[0], a[1] - .08, z1), (a[0], a[1], z1), (a[0], a[1], z0), 'beam', 'tea', n=V(sg, 0, 0))
        if q < 2: [sweep(m, [(sg * (w + .03), y - .07, z), (0, y + rise - .05, z)], [(-.03, .09), (-.03, -.09), (.03, -.09), (.03, .09)], 'beam', 'tea', closed=True) for z in (z0, z1)]
        if q == 0: [cyl(m, (sg * w * (1 - k), y + rise * k + .035, z0 + .05), (sg * w * (1 - k), y + rise * k + .035, z1 - .05), .035, None, 6, 'bamboo', 'straw') for k in (.10, .42, .74)]
    q < 2 and box(m, -.11, y + rise - .05, z0 - .06, .11, y + rise + .09, z1 + .06, 'beam', 'tea')
def sail(m, q, x, y0, z, w, h, pal='sail', belly=1.0, taper=.94, rot=0., batten=0, panels=6, stripe=None, layer='cloth', mark=None, seams=False):
    n = {0: 9, 1: 5, 2: 2}[q]; u, v = np.meshgrid(np.linspace(-1, 1, n + 1), np.linspace(0, 1, n + 1)); W = w / 2 * (1 + (taper - 1) * v); b = belly * (1 - u * u) * np.sin(np.clip(v * .92 + .06, 0, 1) * np.pi) ** .8; P = np.stack([u * W, y0 + v * h, b], -1); N = unit(np.stack([.9 * belly * u / (w / 2), -.6 * belly * np.cos(v * np.pi) / h * 2, np.ones_like(u)], -1)); t = Mesh(); U = np.stack([(u + 1) * panels / 2, v * h * .4], -1)
    if stripe and q < 2:
        for i in range(n): sl = slice(i, i + 2); grid(t, P[:, sl], N[:, sl], U[:, sl], layer, stripe if (i % 3) == 1 else pal, 0)
    else: grid(t, P, N, U, layer, pal, 0)
    if seams and q == 0:                                                         # the widths of cloth are laced together, and the lacing shows on both sides
        for i in range(1, n): e = -1 + 2 * i / n; V_ = np.linspace(0, 1, n + 1); c = belly * (1 - e * e) * np.sin(np.clip(V_ * .92 + .06, 0, 1) * np.pi) ** .8; sweep(t, np.stack([e * w / 2 * (1 + (taper - 1) * V_), y0 + V_ * h, c], -1), [(-.03, .03), (-.03, -.03), (.03, -.03), (.03, .03)], 'straw', 'tea', closed=True, caps=False, up=V(0, 0, 1))
    if mark and q < 2:                                                          # painted device lying on the belly of the sail
        S = lambda uu, vv: np.stack([uu * w / 2 * (1 + (taper - 1) * vv), y0 + vv * h, belly * (1 - uu * uu) * np.sin(np.clip(vv * .92 + .06, 0, 1) * np.pi) ** .8 + .07], -1)
        if mark[0] == 'cross': R = [(-.10, .10, .20, .80), (-.42, .42, .46, .58)]; [grid(t, S(*np.meshgrid(np.linspace(a, b, 5), np.linspace(c, d, 7))), V(0, 0, 1), np.zeros((7, 5, 2)), 'cloth', mark[1]) for a, b, c, d in R]
        else:
            for r0, r1 in ((.40, .48), (0, .26)): a, r = np.meshgrid(np.linspace(0, 2 * np.pi, 25), np.array([r0, r1])); grid(t, S(np.cos(a) * r * h / w * 1.1, .52 + np.sin(a) * r * .55), V(0, 0, 1), np.zeros((2, 25, 2)), 'cloth', mark[1])
    if q < 2: sweep(t, [(-w / 2 * taper - .3, y0 + h, 0), (w / 2 * taper + .3, y0 + h, 0)], [(-.09, .09), (-.09, -.09), (.09, -.09), (.09, .09)], 'beam', 'hulldark', closed=True); sweep(t, [(-w / 2 - .2, y0, 0), (w / 2 + .2, y0, 0)], [(-.07, .07), (-.07, -.07), (.07, -.07), (.07, .07)], 'beam', 'hulldark', closed=True)
    for i in range(1, batten if q < 2 else 0): v0 = i / batten; X = np.linspace(-1, 1, n + 1); ww = w / 2 * (1 + (taper - 1) * v0); sweep(t, np.stack([X * ww, np.full(n + 1, y0 + v0 * h), belly * (1 - X * X) * np.sin(v0 * .92 * np.pi + .19) ** .8 + .04], -1), [(-.05, .05), (-.05, -.05), (.05, -.05), (.05, .05)], 'bamboo', 'straw', closed=True)
    m.put(t, x, 0, z, rot)
def flag(m, x, y, z, w, h, pal, pole=0., rot=0.):
    t = Mesh(); quad(t, (0, 0, 0), (w, 0, 0), (w, h, 0), (0, h, 0), 'cloth', pal, sub=(4, 2), flag=-60); pole and cyl(t, (0, -pole, 0), (0, h + .1, 0), .035, None, 4, 'beam', 'tea', False); m.put(t, x, y, z, rot)
def nobori(m, x, y, z, h, pal, w=.6): cyl(m, (x, y, z), (x, y + h, z), .035, .02, 4, 'beam', 'tea', False); t = Mesh(); quad(t, (0, 0, 0), (w, 0, 0), (w, h * .72, 0), (0, h * .72, 0), 'cloth', pal, sub=(2, 4), flag=-28); m.put(t, x, y + h * .26, z, .5)
def banner(m, q, x, y, z, h, pal, w=.62):
    """a ship's own colours at the stern: a tall cloth laced to its pole and to a short arm, two white bars across it"""
    cyl(m, (x, y, z), (x, y + h, z), .035, .022, 6 if q == 0 else 4, 'bamboo', 'straw', False); cyl(m, (x - .04, y + h - .12, z), (x + w + .05, y + h - .12, z), .018, None, 5, 'bamboo', 'straw', False); t = Mesh(); H = h * .70
    for a, b, p in ((0, .70, pal), (.70, .76, 'white'), (.76, .80, pal), (.80, .86, 'white'), (.86, 1., pal)): quad(t, (0, a * H, 0), (w, a * H, 0), (w, b * H, 0), (0, b * H, 0), 'cloth', p, sub=(2, max(1, int((b - a) * 6))), flag=-28)
    m.put(t, x + .03, y + h - .15 - H, z)
def crew(m, q, pts, **k):
    if q == 2: return
    for i, (x, y, z, r) in enumerate(pts): a = body(q, walk=False, hem=.5, top=('indigo', 'tea', 'navy', 'persim', 'cream')[i % 5], obi='white', hat='kasa' if i % 3 == 0 else None, **k); m.put(a, x, y, z, r)
def lantern(m, q, x, y, z, s=.17):
    if q < 2: lathe(m, [(s * .45, -s * 1.35), (s * .85, -s * .9), (s, 0), (s * .85, s * .9), (s * .45, s * 1.35)], 16 if q == 0 else 6, (x, y, z), 'cloth', 'daikon', flag=230); [cyl(m, (x, y + k * s * 1.35, z), (x, y + k * (s * 1.35 + .05), z), s * .5, None, 10 if q == 0 else 5, 'paint', 'black') for k in (-1, 1)]
@model('goza', (3.6, 13))
def goza(q):
    """the lord's own boat: lacquered hull, a roofed cabin open on both sides, curtains with the house colours"""
    m = Mesh(); g = hull(m, q, 13, 1.72, .42, .74, 1.15, 1., 'hulldark', 1.05, .55, .50, 'planks', 'black', rake=.45, transom=.74, deck=.62); D = float(g(.4)[3]); z0, z1, w = -3.3, 1.5, 1.22; box(m, -w - .1, D, z0 - .1, w + .1, D + .16, z1 + .1, 'planks', 'red'); quad(m, (-w, D + .165, z1), (w, D + .165, z1), (w, D + .165, z0), (-w, D + .165, z0), 'straw', 'straw', sub=(2, 4), n=UP); H = D + 2.32
    for z in (np.linspace(z0, z1, 4) if q < 2 else (z0, z1)): [box(m, s * w - .055, D, z - .055, s * w + .055, H, z + .055, 'beam', 'red', faces='xXzZ', grain='y') for s in (-1, 1)]
    [box(m, s * w - .06, H - .16, z0 - .3, s * w + .06, H, z1 + .3, 'beam', 'red') for s in (-1, 1)]; [box(m, -w - .3, H - .16, z - .06, w + .3, H, z + .06, 'beam', 'red') for z in (z0, z1)]
    m.put(roof(q, z1 - z0 + 1.7, 2 * w + 1.5, .34, 'irimoya', 'itabuki', c=.10, lift=.12, th=.08, ov=.62, ovx=.7, rw=.20, rh=.20, hafu='red', rafter=.40, deco=q == 0)[0], 0, H - .02, (z0 + z1) / 2, np.pi / 2)
    if q < 2:
        for s in (-1, 1):
            for i in range(6 if q == 0 else 3): n = 6 if q == 0 else 3; a, b = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n; quad(m, (s * (w + .08), H - .62, a + .01), (s * (w + .08), H - .62, b - .01), (s * (w + .08), H - .15, b - .01), (s * (w + .08), H - .15, a + .01), 'cloth', 'accent' if i % 2 else 'accent2', sub=(2, 2), flag=26)
            rail(m, q, [(s * (w + .02), z0), (s * (w + .02), z1)], D + .16, .46, 'red', sp=1.2); lantern(m, q, s * (w + .16), H - .42, z1 + .42); lantern(m, q, s * (w + .16), H - .42, z0 - .42)
        b, t, z, d = g(.93); cyl(m, (0, d, z - .4), (0, t + 1.55, z - .15), .035, .028, 8, 'beam', 'black'); lantern(m, q, 0, t + 1.25, z + .10, .20); cyl(m, (0, t + 1.52, z - .16), (0, t + 1.54, z + .16), .014, None, 6, 'beam', 'black')
        for s, p in ((-1, 'accent'), (1, 'accent2')): nobori(m, s * 1.05, D, -5.1, 3.3, p, .55)
        for z in (3.1, 4.3): bb = float(g(.5 + z / 13)[0]); box(m, -bb + .06, D + .30, z - .11, bb - .06, D + .36, z + .11, 'planks', 'red')
        lathe(m, [(.02, 0), (.20, .0), (.23, .10), (.19, .26), (.11, .32)], 16 if q == 0 else 6, (.75, D + .16, .9), 'paint', 'black'); box(m, -.85, D + .165, -1.6, -.25, D + .215, -1.0, 'cloth', 'plum'); box(m, .25, D + .165, -1.6, .85, D + .215, -1.0, 'cloth', 'plum')
    return m
@model('tenma', (1.9, 7.5))
def tenma(q):
    """the plain harbour skiff one starts with"""
    m = Mesh(); g = hull(m, q, 7.6, .92, .28, .62, 1.1, 1, 'hull', .46, .20, .55, transom=.72, deck=.59); D = float(g(.4)[3])
    if q < 2: [box(m, -float(g(.5 + z / 7.6)[0]) + .05, D + .26, z - .12, float(g(.5 + z / 7.6)[0]) - .05, D + .31, z + .12, 'planks', 'tea') for z in (-1.0, .6, 2.0)]; box(m, -.30, D, -.65, .30, D + .34, .05, 'bamboo', 'straw'); lantern(m, q, 0, .98, 3.35, .15); cyl(m, (0, .3, 3.2), (0, 1.30, 3.3), .022, None, 6, 'beam', 'tea')
    return m
def rope(m, q, a, b, r=.022): q == 0 and cyl(m, a, b, r, None, 3, 'straw', 'tea', False)
def furled(m, q, y, z, w, head, r=.34, pal='sail', ties=9, tilt=.03):
    """a yard let down with the sail rolled up under it: the cloth swells between its lashings and thins towards the ends, and a halyard and two lifts hold it from the masthead"""
    n, k = {0: (ties * 4 + 1, 14), 1: (ties * 2 + 1, 7), 2: (5, 5)}[q]; Y = lambda x: y + x * tilt; u = np.linspace(-1, 1, n); full = np.abs(np.sin((u + 1) / 2 * ties * np.pi)); R = r * (1 - .40 * np.abs(u) ** 3) * (.66 + .34 * full ** .6); R[[0, -1]] = .03
    a = np.linspace(0, 2 * np.pi, k + 1); f = 1 + (.09 * np.sin(3 * a + 9 * u[:, None]) + .06 * np.sin(5 * a - 14 * u[:, None])) * full[:, None]; X = np.repeat(u[:, None] * w / 2, k + 1, 1); P = np.stack([X, Y(X) - R[:, None] * (.75 - 1.15 * f * np.sin(a)), z + .92 * R[:, None] * f * np.cos(a)], -1); mid = np.stack([X, Y(X) - R[:, None] * .75, np.full_like(X, z)], -1)
    N = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); N[:, -1] = N[:, 0] = N[:, 0] + N[:, -1]; N = unit(N * np.sign((N * (P - mid)).sum(-1).mean())); grid(m, P, N, np.stack([X * .5, np.repeat(a[None], n, 0) * r], -1), 'cloth', pal)
    for sg in (-1, 1): cyl(m, (0, Y(0), z), (sg * (w / 2 + .6), Y(sg * (w / 2 + .6)), z), .15, .09, 8 if q == 0 else 4, 'beam', 'hulldark'); rope(m, q, head, (sg * (w / 2 + .3), Y(sg * (w / 2 + .3)) + .08, z))
    if q: return
    rope(m, q, head, (0, y + .1, z), .035); t = np.linspace(0, 2 * np.pi, 11)
    for i in range(1, ties): x = -w / 2 + w * i / ties; e = r * (1 - .40 * abs(2 * i / ties - 1) ** 3) * .66; sweep(m, [(x, Y(x) - e * .30 + (e * .95 + .10) * np.sin(b), z + (e * .92 + .03) * np.cos(b)) for b in t], [(-.03, .02), (-.03, -.02), (.03, -.02), (.03, .02)], 'straw', 'tea', closed=True, caps=False, up=V(1, 0, 0))
def oars(m, q, g, n, y, L0=.18, L1=.80, out=2.6, dy=-.55):
    if q == 2: return
    for i in range(n if q == 0 else n // 2):
        u = L0 + (L1 - L0) * (i + .5) / (n if q == 0 else n // 2); b, t, z, d = g(u)
        for sg in (-1, 1): cyl(m, (sg * (b - .2), y, z), (sg * (b + out), dy, z - .7), .045, .03, 4, 'beam', 'tea', False); q == 0 and box(m, sg * (b + out) - .10, dy - .5, z - .85, sg * (b + out) + .10, dy + .12, z - .79, 'planks', 'tea')
@model('kobune', (1.8, 7.5))
def kobune(q):
    m = Mesh(); hull(m, q, 7.2, .78, .28, .58, 1.1, 1, 'hull', .42, .18, .55, transom=.7, deck=.60); crew(m, q, [(0, .24, -2.3, 0)]); q < 2 and cyl(m, (.4, 1.0, -2.2), (.9, -.7, -4.4), .035, None, 4, 'beam', 'tea'); q < 2 and box(m, -.35, .05, .4, .35, .45, 1.2, 'bamboo', 'straw'); return m
def gear(m, q, g, L):
    """what lies in a boat while she is ashore: the long sweep across the thwarts, the pole, and the cable flaked down forward"""
    if q > 1: return
    y = float(g(.5)[1]) + .02; n = 9 if q == 0 else 4; k = np.linspace(0, 1, n); path = np.stack([-.16 + .34 * k, y + .10 * k, (-.41 + .72 * k) * L], -1); sweep(m, path, [(-.05, .012), (-.05, -.012), (.05, -.012), (.05, .012)], 'beam', 'tea', closed=True, scale=np.interp(k, [0, .30, .42, 1], [1.5, 1.35, .62, .55])); cyl(m, (.34, y + .03, -.40 * L), (.20, y + .13, .34 * L), .022, .017, 7 if q == 0 else 4, 'bamboo', 'straw')
    if q == 0: d = float(g(.74)[3]); [sweep(m, [(r * np.cos(a), d + .03 + .035 * j, .235 * L + r * np.sin(a)) for a in np.linspace(0, TAU, 19)], [(.022 * np.cos(a), .022 * np.sin(a)) for a in np.linspace(0, TAU, 7)[:-1]], 'straw', 'ashi', closed=True, smooth=False) for j, r in enumerate((.25, .19, .22, .15))]
@model('agebune', (2.6, 7.6))
def agebune(q):
    """a fishing boat hauled out: she stands on two squared logs, shored up under the turn of her bilge"""
    m = Mesh(); h = Mesh(); g = hull(h, q, 7.2, .78, .28, .58, 1.1, 1, 'hull', .42, .18, .55, transom=.7, deck=.60, floor=True); gear(h, q, g, 7.2); y = .58; m.put(h, 0, y, 0)
    for z in (-1.7, 1.5):
        box(m, -.98, -.06, z - .13, .98, .31, z + .13, 'beam', 'hulldark')
        if q < 2: x, v, w = g.skin(z / 7.2 + .5, .40); [(cyl(m, (s * 1.06, 0, z + .22), (s * (float(x) + .02), y + float(v), z + .20), .045, .04, 7 if q == 0 else 4, 'beam', 'tea'), box(m, s * 1.06 - .13, -.03, z + .10, s * 1.06 + .13, .05, z + .34, 'beam', 'tea')) for s in (-1, 1)]
    return m
@model('fusebune', (2.6, 7.6))
def fusebune(q):
    """a boat turned over on trestles to have her seams caulked, with the tub of pitch, the mallet and the oakum beside her"""
    m = Mesh(); h = Mesh(); g = hull(h, q, 7.2, .78, .28, .58, 1.1, 1, 'hull', .42, .18, .55, transom=.7, deck=.60, floor=True); h.xf((np.diag([-1., -1., 1.]), V(0, 1.34, 0))); m.put(h)
    for z in (-1.6, 1.45):
        top = 1.34 - float(g(z / 7.2 + .5)[1]) - .10; box(m, -1.02, top - .13, z - .07, 1.02, top, z + .07, 'beam', 'tea')
        if q < 2: [cyl(m, (s * .84, top - .08, z), (s * 1.02, -.03, z + e * .34), .045, .05, 7 if q == 0 else 4, 'beam', 'tea') for s in (-1, 1) for e in (-1, 1)]
    if q < 2:
        lathe(m, [(.001, .0), (.17, .0), (.205, .27), (.18, .27), (.155, .19), (.001, .185)], 16 if q == 0 else 7, (1.46, 0, .5), 'planks', 'tea'); lathe(m, [(.001, .20), (.165, .20)], 16 if q == 0 else 7, (1.46, 0, .5), 'paint', 'soot')
        if q == 0: [lathe(m, [(.20 - .02 * (1 - v), y - .012), (.215 - .02 * (1 - v), y), (.20 - .02 * (1 - v), y + .012)], 16, (1.46, 0, .5), 'bamboo', 'straw') for y, v in ((.06, .2), (.21, .8))]; box(m, 1.30, .0, -.30, 1.42, .11, -.08, 'beam', 'tea'); cyl(m, (1.36, .055, -.10), (1.52, .055, .10), .017, None, 7, 'beam', 'hull'); lathe(m, [(.001, 0), (.24, .0), (.21, .09), (.12, .15), (.001, .17)], 13, (1.40, 0, -.75), 'straw', 'ashi')
    return m
@model('takase', (2.6, 14))
def takase(q):
    m = Mesh(); g = hull(m, q, 13.5, 1.15, .32, .55, 1.0, 1, 'hull', .75, .35, .6, transom=.72, deck=.62); cyl(m, (0, .1, 1.2), (0, 6.4, 1.2), .09, .06, 5, 'beam', 'tea', False); sail(m, q, 0, 1.5, 1.35, 3.3, 4.6, 'sail', .55, .96, 0, 0, 4); crew(m, q, [(0, .3, -5.2, 0), (.3, .3, 4.6, 3)]); [tawara(m, 0, z, .12, 0, q, 3, 2) for z in (-3.1, -2.35, -1.6, -.85)]; return m
def anchor(m, x, y, z, rot, s=1.):
    """a grapnel of forged iron with four flukes, laid down on its side"""
    t = Mesh(); cyl(t, (0, .16, 0), (0, .16, 1.7), .045, .035, 7, 'metal', 'black'); lathe(t, [(.085, -.02), (.11, 0), (.085, .02)], 9, layer='metal', pal='black')
    for k in range(4): a = k * np.pi / 2 + np.pi / 4; c, d = np.cos(a), np.sin(a); f = np.linspace(0, 1.25, 6); sweep(t, [(c * .52 * np.sin(v), .16 + d * .52 * np.sin(v), .52 - .52 * np.cos(v)) for v in f], [(-.03, .03), (-.03, -.03), (.03, -.03), (.03, .03)], 'metal', 'black', closed=True, scale=1 - .45 * f / f[-1])
    m.put(t, x, y, z, rot, s)
def load(m, q, w, h, z0, z1, y, deck):
    """bales stacked in the waist under straw mats, roped down; the ends of the stack show"""
    n = (13, 7, 5)[q]; u = np.linspace(-1, 1, n); f = lambda u: h * (1 - np.abs(u) ** 2.6 * .82); X = np.stack([u * w, y + f(u)], -1); r = (7, 4, 2)[q]; Z = np.linspace(z0, z1, r); D = .05 * np.sin(np.arange(r) * 2.4)[:, None] * (1 - u[None] ** 2)
    P = np.stack([np.repeat(X[None, :, 0], r, 0), X[None, :, 1] + D, np.repeat(Z[:, None], n, 1)], -1); N = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); N = unit(N * np.sign(N[..., 1].mean())); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(X, axis=0).T))]); grid(m, P, N, np.stack([np.repeat(Z[:, None], n, 1), np.repeat(L[None], r, 0)], -1), 'thatch', 'straw')
    for z, s in ((z0 + .10, -1), (z1 - .10, 1)):
        quad(m, *(((-w * .96, deck, z), (w * .96, deck, z), (w * .96, y + h * .4, z), (-w * .96, y + h * .4, z)) if s > 0 else ((w * .96, deck, z), (-w * .96, deck, z), (-w * .96, y + h * .4, z), (w * .96, y + h * .4, z))), 'straw', 'tea')
        if q < 2: tawara(m, 0, z + s * .24, deck, 0, max(q, 1), max(2, int(w * 2 / .47)), 3)
    for sg in (-1, 1): quad(m, *(((sg * w, deck, z1), (sg * w, deck, z0), (sg * w, y + h * .18, z0), (sg * w, y + h * .18, z1)) if sg > 0 else ((sg * w, deck, z0), (sg * w, deck, z1), (sg * w, y + h * .18, z1), (sg * w, y + h * .18, z0))), 'straw', 'tea')
    if q == 0: [sweep(m, np.stack([X[:, 0] * 1.01, X[:, 1] + .035, np.full(n, z)], -1), [(-.025, .02), (-.025, -.02), (.025, -.02), (.025, .02)], 'straw', 'tea', closed=True) for z in np.linspace(z0 + .35, z1 - .35, 4)]
def bezai(q, pal='sail', stripe=None, sail_up=True, crest='indigo'):
    """a coasting trader: a high stem with its black tassel, beam ends through the sides, a fence amidships, bales under mats, a board-roofed cabin aft and a great rudder between the stern wings; one mast, one sail"""
    m = Mesh(); L = 22; g = hull(m, q, L, 3.3, 1.3, 1.5, 1.05, 1, 'hull', 2.2, 1.9, .42, transom=.62, deck=.70, stem=1.5); h = 17.5; at = lambda z: z / L + .5; D = lambda z: g(at(z))[3]; head = g.skin(1., 1.) + [0, 1.5, .03 + 1.5 * .52]
    cyl(m, (0, .5, .8), (0, h, .8), .30, .20, 14 if q == 0 else 5, 'beam', 'hull'); q == 0 and [cyl(m, (0, y, .8), (0, y + .12, .8), r, None, 14, 'metal', 'black') for y, r in ((2.6, .305), (4.2, .295), (6.0, .285), (h - 1.1, .22))]; q < 2 and box(m, -.8, D(.8) - .05, .2, .8, D(.8) + .30, 1.4, 'beam', 'hulldark')
    if sail_up: sail(m, q, 0, 4.6, 1.3, 11.5, 11.4, pal, 1.9, .97, 0, 0, 10, stripe, seams=True)
    else: furled(m, q, 5.3, 1.32, 11.2, (0, h - .3, .95))
    # the cabin, narrower aft like the ship itself
    z0, z1, w1, y = -8.9, -3.2, 2.3, 3.25; w0 = g.skin(at(z0), .70)[0] - .16; b0, b1 = D(z0) - .1, D(z1) - .1; K = lambda s, f: (s * (w1 if f else w0), z1 if f else z0, b1 if f else b0)
    for s in (-1, 1): (x, z, b), (x2, z2, b2) = K(s, 1), K(s, 0); N = V(s * (z1 - z0), 0, -(w1 - w0)); quad(m, (x, b, z), (x2, b2, z2), (x2, y, z2), (x, y, z), 'planks', 'hull', n=unit(N), uv=None); q < 2 and [quad(m, *[(lambda k, v: (x + (x2 - x) * k + s * .03, v, z + (z2 - z) * k))(k, v) for k, v in ((a, 2.05), (c, 2.05), (c, 2.95), (a, 2.95))], 'koshi', 'tea', n=unit(N)) for a, c in ((.10, .42), (.55, .87))]
    for (f, s) in ((1, 1), (0, -1)): w, z, b = K(1, f); quad(m, *(((-w, b, z), (w, b, z), (w, y, z), (-w, y, z)) if s > 0 else ((w, b, z), (-w, b, z), (-w, y, z), (w, y, z))), 'planks', 'hull', uv=None); m.add([(-w, y, z), (w, y, z), (0, y + .62, z)], V(0, 0, s), [(0, 0), (2 * w, 0), (w, .7)], [(0, 1, 2)], 'planks', 'hull')
    if q < 2: [box(m, x - .07, b, z - .07, x + .07, y, z + .07, 'beam', 'hulldark', grain='y') for x, z, b in (K(s, f) for s in (-1, 1) for f in (0, 1))]; box(m, -.62, b1, z1 + .01, .62, b1 + 1.75, z1 + .06, 'koshi', 'tea'); box(m, -.72, b1 + 1.75, z1, .72, b1 + 1.87, z1 + .09, 'beam', 'hulldark')
    boardroof(m, q, 2.62, z0 - .35, z1 + .45, y, .66)
    if q < 2:                                                                    # beam ends, the fence amidships, the stern wings
        for z in np.linspace(-8.2, 7.6, 8 if q == 0 else 4):
            x, yy, zz = g.skin(at(z), .80); [box(m, s * x - .15, yy - .15, zz - .12, s * x + .15, yy + .15, zz + .12, 'beam', 'black') for s in (-1, 1)]
        for s in (-1, 1):
            E = lambda z, k: (s * g(at(z))[0], g(at(z))[1] + k, z); Z = np.linspace(-1.8, 6.4, 9); [sweep(m, [E(z, k) for z in Z], [(-r, .05), (-r, -.05), (r, -.05), (r, .05)], 'beam', 'hulldark', closed=True) for k, r in ((.82, .09), (.42, .05))]
            if q == 0: [box(m, E(z, 0)[0] - .045, E(z, 0)[1] - .05, z - .045, E(z, 0)[0] + .045, E(z, .80)[1], z + .045, 'beam', 'tea', grain='y') for z in np.arange(-1.7, 6.5, .41)]
            c = g.skin(0., 1.) * [s, 1, 1]; sweep(m, [c + [0, -.10, .3], c + [-.04 * s, .42, -.75], c + [-.26 * s, 1.15, -1.75]], [(-.05, .26), (-.05, -.26), (.05, -.26), (.05, .26)], 'beam', 'hull', closed=True)
        c = g.skin(0., 1.); [cyl(m, (-c[0] + o, c[1] + k, c[2] - d), (c[0] - o, c[1] + k, c[2] - d), .10, None, 8 if q == 0 else 5, 'beam', 'hulldark') for k, d, o in ((.30, .62, .02), (.98, 1.52, .20))]
        lathe(m, [(.04, -1.27), (.21, -1.25), (.19, -.75), (.13, -.05), (.09, .12), (.02, .16)], 12 if q == 0 else 6, head + [0, -.12, .14], 'thatch', 'black')
    r = rudder(m, q, g, 1.75, -1.35, 2.2, 3.95); q < 2 and cyl(m, (0, 3.72, r(3.72)), (0, 3.45, z0 + .1), .10, .075, 8 if q == 0 else 5, 'beam', 'tea')
    load(m, q, 1.75, 1.35, 2.3, 6.3, D(4.2) + .75, D(4.2))
    if q == 0:
        for s in (-1, 1):
            rope(m, q, (0, h - .4, .8), (s * 3.05, g(at(-2.4))[1], -2.4)); rope(m, q, (0, h - .4, .8), (s * 1.9, c[1], c[2] + .4))
            if sail_up: rope(m, q, (s * 5.9, 4.6, 1.3), (s * 2.95, g(at(-3.4))[1], -3.4)); rope(m, q, (s * 5.85, 16., 1.3), (s * 2.0, c[1] + .1, c[2])); rope(m, q, (s * 5.7, 9.6, 1.5), (s * .8, g(at(9.6))[1], 9.6))
        rope(m, q, (0, h - .3, .8), head + [0, -.2, 0], .05); anchor(m, .85, D(7.6) + .04, 7.3, .25); anchor(m, -.75, D(7.6) + .04, 7.0, -.35)
    if q < 2: z = -10.6; cyl(m, (1.55, D(z), z), (1.55, D(z) + 3.3, z), .05, .04, 7, 'beam', 'tea'); cyl(m, (1.55, D(z) + 3.15, z), (1.15, D(z) + 3.15, z), .03, None, 6, 'beam', 'tea'); lantern(m, q, 1.15, D(z) + 2.80, z, .19); banner(m, q, -1.6, D(z), z, 4.4, crest)
    crew(m, q, [(-1.9, D(7.4), 7.6, 0), (1.9, D(.2), .2, 2), (.8, D(-10.2), -10.2, 0), (-2.0, D(-1.6), -1.6, 1)]); return m
@model('bezai_a', (7, 24), hero=1)
def bezai_a(q): return bezai(q, 'sail', 'indigo')
@model('bezai_b', (7, 24), hero=1)
def bezai_b(q): return bezai(q, 'sail', 'accent', crest='accent')
@model('bezai_c', (7, 24))
def bezai_c(q): return bezai(q, sail_up=False, crest='deepred')
def yaguraship(q, L, B, H, pal, storeys=1, iron=False, no=16, crest='accent', wall=('planks', 'tea')):
    """a warship: over the rowers a long house of boards that narrows with the hull and rises towards its ends, loopholes between its posts, and on its roof a breastwork of shields with the crest"""
    m = Mesh(); g = hull(m, q, L, B, 1.3, 1.2, 1.2, 1, pal, 1.9, .8, .5, transom=.80, deck=.72, layer='metal' if iron else 'planks', stem=.5); z0, z1 = -L * .43, L * .30; w = B + .35; lay, wp = ('metal', 'iron') if iron else wall; oars(m, q, g, no, .8, .12, .76, 2.8)
    f = np.linspace(0, 1, (15, 8, 4)[q]); z = z0 + (z1 - z0) * f; x = w * (1 - .24 * np.clip((f - .58) / .42, 0, 1) ** 2 - .12 * np.clip((.25 - f) / .25, 0, 1) ** 2); y = 1.05 + .42 * ((f - .42) / .58) ** 2; at = works(m, q, np.stack([z, x, y, z, x * 1.035, y + H], -1), lay, wp, 'soot' if iron else 'hulldark', 1.5, (0., .36, 1.)); top = lambda v: float(at(v, 1)[1]); rudder(m, q, g, .055 * L, -1.3, 1.5, 2.4)
    if q < 2:
        for sg in (-1, 1):
            for i, v in enumerate(np.arange(z0 + 1.5, z1 - .6, .75 if q == 0 else 3.0)): a, c = (.055, .30) if i & 1 else (.17, .17); px, py, o = at(v, .68); box(m, sg * (px + .02) - .045, py - c, v - a, sg * (px + .02) + .045, py + c, v + a, 'paint', 'black')
            for i, v in enumerate(np.arange(z0 + .55, z1 - .3, 1.12 if q == 0 else 2.24)):
                (px, py, o), (p2, y2, _) = at(v, 1), at(v + (1.0 if q == 0 else 2.1), 1); s = Mesh(); quad(s, (px, py - .02, v + (1.0 if q == 0 else 2.1)), (px, py - .02, v), (px, py + 1.0, v), (px, py + 1.0, v + (1.0 if q == 0 else 2.1)), 'planks', 'iron' if iron else 'tea', uv=None, n=V(1, 0, 0)); quad(s, (px - .06, py - .02, v), (px - .06, py - .02, v + (1.0 if q == 0 else 2.1)), (px - .06, py + 1.0, v + (1.0 if q == 0 else 2.1)), (px - .06, py + 1.0, v), 'planks', 'iron' if iron else 'tea', n=V(-1, 0, 0)); quad(s, (px - .06, py + 1.0, v), (px - .06, py + 1.0, v + (1.0 if q == 0 else 2.1)), (px, py + 1.0, v + (1.0 if q == 0 else 2.1)), (px, py + 1.0, v), 'beam', 'soot', n=UP)
                if q == 0: [quad(s, (px, py, e), (px - .06, py, e), (px - .06, py + 1., e), (px, py + 1., e), 'beam', 'soot', n=V(0, 0, d)) for e, d in ((v, -1), (v + 1.0, 1))]; i & 1 or [cyl(s, (px + .005, py + .54, v + .5), (px + r, py + .54, v + .5), k, None, 18, 'paint', p) for k, r, p in ((.29, .012, 'white'), (.20, .020, crest), (.09, .026, 'white'))]
                m.put(s, flipx=sg < 0)
            railing(m, q, [(sg * (at(v, 1)[0] - .30), top(v), v) for v in np.linspace(z0 + .3, z1 - .3, 9)], .62, 'hulldark', 1.5)
            for v in (np.arange(z0 + .9, z1 - .4, 1.5) if q == 0 else ()): px, py, _ = at(v, 0); box(m, sg * (px + .06) - .16, py - .20, v - .10, sg * (px + .06) + .16, py - .04, v + .10, 'beam', 'black' if iron else 'hulldark')
        for e, s in ((z1, 1), (z0, -1)):
            hx = float(at(e, 1)[0]); [box(m, u, top(e) - .02, e + s * .02 - .03, u + .82, top(e) + .98, e + s * .02 + .03, 'planks', 'iron' if iron else 'tea') for u in np.arange(-hx + .08, hx - .7, .92)]
        for i, v in enumerate(np.linspace(z0 + 1.0, z1 - 1.0, 8 if q == 0 else 4)): [banner(m, q, sg * (float(at(v, 1)[0]) - .18) - .31, top(v), v, 3.3, crest if i & 1 else 'white', .5) for sg in (-1, 1)]
    if storeys > 1:
        r = Mesh(); a, b = 2.7, 3.4; box(r, -a, 0, -b, a, 2.3, b, 'shikkui', taper=.10); box(r, -a - .02, 0, -b - .02, a + .02, 1.0, b + .02, 'shitami', 'black', taper=.05); rf(r, q, 2 * a, 2 * b, 2.25, .8); box(r, -1.7, 3.3, -2.0, 1.7, 4.9, 2.0, 'shikkui', taper=.08); rf(r, q, 3.4, 4.0, 4.85, .7)
        if q < 2: [box(r, sg * a - .05, 1.32, v - .34, sg * a + .05, 1.95, v + .34, 'koshi', 'dark') for sg in (-1, 1) for v in (-2.2, -.75, .75, 2.2)]; [box(r, u - .34, 1.32, sg * b - .05, u + .34, 1.95, sg * b + .05, 'koshi', 'dark') for sg in (-1, 1) for u in (-1.5, 0, 1.5)]; [box(r, sg * 1.7 - .05, 3.85, v - .30, sg * 1.7 + .05, 4.45, v + .30, 'koshi', 'dark') for sg in (-1, 1) for v in (-.9, .9)]; [box(r, -.62, 3.85, sg * 2.0 - .05, .62, 4.45, sg * 2.0 + .05, 'koshi', 'dark') for sg in (-1, 1)]
        m.put(r, 0, top(-L * .10), -L * .10)
    y = top(L * .20); cyl(m, (0, 1, L * .20), (0, y + 9.5, L * .20), .22, .14, 10 if q == 0 else 5, 'beam', 'hull', False); sail(m, q, 0, y + 2.6, L * .20 + .3, B * 2.3, 6.2, 'sail', 1.0, .96, 0, 0, 7, None, 'cloth', ('kamon', crest), seams=True) if storeys < 2 else flag(m, 0, y + 7.6, L * .20, 3.2, 1.6, crest); crew(m, q, [(1.2, top(L * .24), L * .24, 0), (-1.4, top(L * .16), L * .16, 0), (0, top(z0 + 1.4), z0 + 1.4, 0), (1.6, top(-L * .28), -L * .28, 1)]); return m
@model('sekibune', (6, 24), hero=1)
def sekibune(q): return yaguraship(q, 22, 2.2, 1.5, 'hull', 1, no=16)
@model('atake', (9, 36), hero=1)
def atake(q): return yaguraship(q, 34, 3.7, 2.7, 'hull', 2, no=24, wall=('shitami', 'dark'))
@model('tekko', (9, 38), hero=1)
def tekko(q): return yaguraship(q, 36, 4.0, 2.9, 'iron', 2, True, 24, 'persim')
def junk(q, pal='hull', trim='deepred', sails='brick', gallery=False, west=False, L=30, B=3.9):
    m = Mesh(); g = hull(m, q, L, B, 1.9, 2.1, 1.0, 1, pal, 2.3, 3.0, .40, transom=.74, deck=.70, wale=trim); s = L / 30
    u = np.linspace(.0, .27, (9, 5, 3)[q]); E = np.array([g.skin(v, 1.) for v in u]); rise = lambda v: 5.55 + .75 * (1 - v / .27) ** 1.6; at = works(m, q, [(z - .1, x * .96, y - .12, z - .1 - .35 * (1 - v / .27), x * .92, rise(v)) for v, (x, y, z) in zip(u, E)], 'planks', pal, trim, 1.4, (.03, 1.), feet=(None, (g.skin(.27, .7)[0] - .08, g(.27)[3])))
    if q < 2:
        H = [(at(v, 1)[0] - .06, at(v, 1)[1], v) for v in np.linspace(E[0, 2] - .1, E[-1, 2] - .1, 7)]; [railing(m, q, [(sg * x, y, z) for x, y, z in H], .85, trim) for sg in (-1, 1)]; [railing(m, q, [(-x, y, z), (x, y, z)], .85, trim) for x, y, z in (H[0], H[-1])]
        for sg in (-1, 1):
            for v in np.linspace(E[1, 2] + .6, E[-1, 2] - 1.0, 3): x, y, o = at(v, .55); box(m, sg * x - .05, y - .36, v - .42, sg * x + .05, y + .36, v + .42, 'koshi', trim); [box(m, sg * x - .08, y + k - .04, v - .50, sg * x + .08, y + k + .04, v + .50, 'beam', trim) for k in (-.40, .40)]
    if gallery: r = Mesh(); box(r, -2.0, 0, -2.2, 2.0, 1.9, 2.2, 'koshi', 'red'); rf(r, q, 4.0, 4.4, 1.85, .6); m.put(r, 0, 5.75, -L * .35)
    if q < 2: [m.put(_eye(), sg * 1.0, 3.2, L * .475, sg * .95) for sg in (-1, 1)]
    for z, h, w, sh, b in ((L * .06, 19.5, 9.6, 12.8, 9), (L * .33, 13.5, 6.2, 8.0, 7), (-L * .36, 14.5, 5.0, 6.2, 6)):
        cyl(m, (0, 1.5, z), (0, h * s, z), .28, .15, 7 if q == 0 else 4, 'beam', 'tea', False); y0 = 4.6 if z > 0 else 7.8
        if west and z > L * .2: sail(m, q, 0, y0, z + .4, w * 1.1, sh * .9, 'sail', 1.2, .9, 0, 0, 7)
        else: sail(m, q, w * .10, y0, z + .35, w, sh, sails, .9, .82, .12, b, 6, None, 'bamboo' if sails == 'straw' else 'cloth')
        flag(m, 0, h * s - .7, z, 2.6, .7, trim)
    rudder(m, q, g, 1.7 * s, -1.9, 2.4, 4.6); [box(m, x - .6, 2.3, zz, x + .6, 3.3, zz + 1.1, 'planks', 'tea') for zz in (L * .14, L * .20) for x in (-1.2, .3)]; [rope(m, q, (0, 18.8 * s, L * .06), p) for p in ((0, 4.6, L * .5), (B * .9, 2.8, -L * .08), (-B * .9, 2.8, -L * .08))]; crew(m, q, [(1.6, 2.4, 0, 1), (-1.4, 2.4, L * .26, 0), (0, 5.8, -L * .45, 0), (1.9, 2.4, -L * .14, 2)]); return m
def _eye(): e = Mesh(); cyl(e, (0, 0, 0), (0, 0, .10), .46, None, 10, 'paint', 'white'); cyl(e, (0, 0, .08), (0, 0, .14), .22, None, 8, 'paint', 'black'); return e
@model('junk', (8, 32), hero=1)
def junk_m(q): return junk(q, 'hull', 'deepred', 'shibu')
@model('ryukyu', (8, 30), hero=1)
def ryukyu(q): return junk(q, 'deepred', 'gold', 'cream', True, L=27, B=3.6)
@model('shuin', (9, 36), hero=1)
def shuin(q): return junk(q, 'hulldark', 'red', 'cream', True, True, 34, 4.3)
@model('chosen', (8, 30), hero=1)
def chosen(q):
    m = Mesh(); L = 28; g = hull(m, q, L, 3.8, 1.2, 1.9, .9, 1, 'hull', 1.6, 1.5, .62, transom=.86, deck=.72, wale='patina'); r = Mesh(); [cyl(r, (x, 0, z), (x, 2.4, z), .13, None, 6 if q == 0 else 4, 'paint', 'red', False) for x in (-2.3, 2.3) for z in (-3, -1, 1, 3)]; box(r, -2.6, -.15, -3.3, 2.6, .05, 3.3, 'planks', 'tea'); box(r, -2.4, .1, -2.9, 2.4, .8, 2.9, 'koshi', 'patina'); rf(r, q, 4.8, 6.2, 2.4, .9); m.put(r, 0, 3.6, -L * .14); Z = np.linspace(-L * .42, L * .07, (9, 5, 3)[q]); X = np.array([min(3.05, g(v / L + .5)[0] * .84) for v in Z]); works(m, q, np.stack([Z, X, 0 * Z + 1.9, Z, X * .985, 0 * Z + 3.5], -1), 'planks', 'hull', 'patina', 1.45, (.50, 1.))
    if q < 2: [box(m, sg * float(np.interp(v, Z, X)) - .05, 2.86, v - .40, sg * float(np.interp(v, Z, X)) + .05, 3.32, v + .40, 'koshi', 'red') for sg in (-1, 1) for v in np.arange(-L * .38, L * .05, 1.45)]; [railing(m, q, [(sg * (float(np.interp(v, Z, X)) - .08), 3.5, v) for v in Z], .62, 'red', 1.1) for sg in (-1, 1)]
    rudder(m, q, g, 1.6, -1.2, 1.9, 3.7)
    for z, h, w, sh in ((L * .14, 16, 8.0, 9.4), (L * .36, 12, 5.6, 6.8)): cyl(m, (0, 1.5, z), (0, h, z), .24, .15, 6 if q == 0 else 4, 'beam', 'tea', False); sail(m, q, 0, 5.0, z + .4, w, sh, 'straw', 1.0, .95, 0, 8, 6, None, 'bamboo'); flag(m, 0, h - .8, z, 2.4, .8, 'sky')
    if q < 2: [nobori(m, sg * 3.0, 3.2, z, 3.6, p) for sg in (-1, 1) for z, p in ((-L * .42, 'red'), (-L * .3, 'sky'), (0, 'ochre'), (L * .1, 'patina'))]
    oars(m, q, g, 10, 1.6, .2, .7, 2.8); crew(m, q, [(1.6, 2.2, L * .24, 0), (-1.6, 2.2, L * .2, 1), (0, 3.6, -L * .36, 0)]); return m
def gunport(m, q, g, y, z):
    """a hole in the side, its lid hung up on two hinges with the red inside showing, and the muzzle run out"""
    b, top, _, _ = g(z / g.L + .5); bot = g.skin(z / g.L + .5, 0.)[1]; x = float(g.skin(z / g.L + .5, (y - bot) / (top - bot))[0])
    for s in (-1, 1):
        box(m, s * x - .05, y - .36, z - .36, s * x + .05, y + .36, z + .36, 'paint', 'black'); cyl(m, (s * (x - .2), y, z), (s * (x + .72), y + .04, z), .17, .125, 10 if q == 0 else 5, 'metal', 'iron')
        if q == 0: cyl(m, (s * (x + .66), y + .036, z), (s * (x + .74), y + .04, z), .155, None, 10, 'metal', 'iron'); [box(m, s * x - .07, y + a - .04, z + c - e, s * x + .07, y + a + .04, z + c + e, 'beam', 'tea') for a, c, e in ((-.40, 0, .44), (.40, 0, .44))]
        A, B = (s * (x + .06), y + .42), (s * (x + .62), y + .80); n = V(-s * .56, .38, 0)[[1, 0, 2]] * [s, 1, 0]; o = unit(V(-.38 * s, .56, 0)); [quad(m, (A[0] + o[0] * e, A[1] + o[1] * e, z - .38), (A[0] + o[0] * e, A[1] + o[1] * e, z + .38), (B[0] + o[0] * e, B[1] + o[1] * e, z + .38), (B[0] + o[0] * e, B[1] + o[1] * e, z - .38), 'planks', p, n=o * k) for e, k, p in ((.05, 1, 'black'), (0, -1, 'red'))]
@model('kurofune', (11, 46), hero=1)
def kurofune(q):
    """the ship from the south: castles that lean in and rise aft in two steps, a beaked forecastle, guns, shrouds with their ratlines, three lanterns at the stern"""
    m = Mesh(); L = 38; B = 5.0; T = 'hull'; g = hull(m, q, L, B, 2.6, 3.2, 1.05, 1, 'black', 1.6, 2.2, .34, transom=.74, deck=.74, wale=T, stem=.6); n = (11, 6, 3)[q]; in_ = lambda v: (g.skin(v, .74)[0] - .1, g(v)[3]); rudder(m, q, g, 1.6, -2.5, 2.9, 5.0, 'black')
    u = np.linspace(0, .30, n); E = np.array([g.skin(v, 1.) for v in u]); h1 = lambda v: 7.0 + 1.2 * (1 - v / .30) ** 1.6; lean = lambda v: E[0, 2] * 0 - .55 * (1 - v / .30); X1 = E[:, 0] * .97
    q1 = works(m, q, [(z, x, y - .1, z + lean(v), x * .90, h1(v)) for v, x, y, z in zip(u, X1, E[:, 1], E[:, 2])], 'planks', 'hulldark', T, 1.7, (.04, .46, 1.), feet=(None, in_(.30)))
    v2 = np.linspace(0, .165, n); Z2 = np.interp(v2, u, E[:, 2] + np.array([lean(v) for v in u])); X2 = np.interp(v2, u, X1 * .90) * .97; h2 = lambda v: 9.7 + 1.3 * (1 - v / .165) ** 1.4; q2 = works(m, q, [(z, x, h1(v) - .05, z - .45 * (1 - v / .165), x * .90, h2(v)) for v, x, z in zip(v2, X2, Z2)], 'planks', 'hulldark', T, 1.7, (.06, 1.))
    k = np.linspace(0, 1, n); F = np.array([g.skin(.73 + .27 * e, 1.) for e in k]); XF = np.maximum(F[:, 0] * .97, 2.7 - 1.75 * k ** 2); q3 = works(m, q, [(z + 1.5 * e ** 3, x, y - .1, z + 1.5 * e ** 3 + .5 * e, x * .93, 6.6 + .7 * e ** 1.5) for e, x, y, z in zip(k, XF, F[:, 1], F[:, 2])], 'planks', 'hulldark', T, 1.7, (.04, 1.), feet=(in_(.73), None), under=True)
    if q < 2:
        for at, z0, z1 in ((q1, Z2[-1] + .3, E[-1, 2]), (q2, Z2[0] - .4, Z2[-1]), (q3, F[0, 2], F[-1, 2] + 1.9)):
            H = [(float(at(v, 1)[0]) - .06, float(at(v, 1)[1]), v) for v in np.linspace(z0, z1, 6)]; [railing(m, q, [(sg * x, y, z) for x, y, z in H], .92, T) for sg in (-1, 1)]; [railing(m, q, [(-x, y, z), (x, y, z)], .92, T) for x, y, z in (H[0], H[-1])]
        za, zb = E[0, 2], Z2[0]                                                  # the lights of the great cabin, and those over them
        for y, xs, zz in ((6.35, (-2.5, -1.5, -.5, .5, 1.5, 2.5), za - .55 * (6.35 - 5.3) / 2.9), (8.95, (-1.8, -.6, .6, 1.8), zb - .45 * .3)): [box(m, x - .34, y - .48, zz - .06, x + .34, y + .48, zz + .02, 'shoji', 'glow', flag=220) for x in xs]; [box(m, xs[0] - .55, y + e - .06, zz - .12, xs[-1] + .55, y + e + .06, zz + .02, 'beam', T) for e in (-.56, .56)]; [box(m, x - .05, y - .5, zz - .10, x + .05, y + .5, zz + .02, 'beam', T, grain='y') for x in [xs[0] - .5] + [x + .5 for x in xs]]
        for sg in (-1, 1): [box(m, sg * float(at(v, .70)[0]) - .05, float(at(v, .70)[1]) - .34, v - .30, sg * float(at(v, .70)[0]) + .05, float(at(v, .70)[1]) + .34, v + .30, 'koshi', T) for at, vs in ((q1, (-16.4, -13.0, -9.6)), (q3, (11.6, 14.6))) for v in vs]
        [gunport(m, q, g, 2.0, z) for z in (-9, -6, -3, 0, 3, 6, 9)]; Y = float(q2(zb, 1)[1]); [(cyl(m, (x, Y, zb - .5), (x, Y + 1.75, zb - .85), .05, .04, 6, 'metal', 'black'), lantern(m, q, x, Y + 2.1, zb - .85, s)) for x, s in ((0, .34), (-2.0, .25), (2.0, .25))]
        for z in (2.6, 5.0): box(m, -1.5, g(z / L + .5)[3] + .02, z, 1.5, g(z / L + .5)[3] + .42, z + 1.7, 'planks', 'tea')
    for z, h, W in ((L * .03, 32, 13.5), (L * .33, 26, 11), (-L * .33, 22, 8)):
        cyl(m, (0, 2, z), (0, h, z), .42, .18, 12 if q == 0 else 5, 'beam', 'tea', False); lathe(m, [(.4, h * .62), (1.2, h * .62 + .3), (1.2, h * .62 + 1.1), (1.1, h * .62 + 1.1)], 14 if q == 0 else 5, at=(0, 0, z), layer='planks', pal='tea'); low = 9.4 if z > 0 or z < -5 else 6.8; low = max(low, 10.9) if z < -5 else low; sail(m, q, 0, low, z + .7, W, h * .62 - low - .4, 'cream', 2.2 if W > 9 else 1.4, .92, 0, 0, 8, None, 'cloth', ('cross', 'red') if W > 13 else None, seams=True); sail(m, q, 0, h * .62 + 1.5, z + .6, W * .72, h * .24, 'cream', 1.3, .8, 0, 0, 6, seams=True); flag(m, 0, h - .3, z, 4.2, 1.3, 'red' if z > 5 else 'white')
        for sg in (-1, 1):
            top = np.array([0, h * .62, z]); foot = [np.array([sg * (float(q1(z - 1.6 - i * .75, 1)[0]) if z < -5 else float(q3(z - 1.6 - i * .75, 1)[0]) if z > 5 else g((z - 1.6 - i * .75) / L + .5)[0] * .98), (float(q1(z, 1)[1]) if z < -5 else float(q3(z, 1)[1]) if z > 5 else g(z / L + .5)[1]) + .05, z - 1.6 - i * .75]) for i in range(4)]; [rope(m, q, top, f, .03) for f in foot]
            if q == 0: [cyl(m, top + (foot[0] - top) * e, top + (foot[3] - top) * e, .016, None, 3, 'straw', 'tea', False) for e in np.linspace(.14, .97, int(h * .62 * .75))]
    cyl(m, (0, 6.1, L * .47), (0, 11.0, L * .73), .30, .14, 10 if q == 0 else 5, 'beam', 'tea', False); rope(m, q, (0, 25.4, L * .33), (0, 10.9, L * .725), .04); rope(m, q, (0, 31.0, L * .03), (0, 25.0, L * .33), .04); D = lambda z: g(z / L + .5)[3]; crew(m, q, [(1.6, D(1.2), 1.2, 1), (-1.8, D(7.4), 7.4, 0), (0, float(q1(-9.4, 1)[1]), -9.4, 0), (1.4, D(-4), -4, 2)]); return m
def gull(q):
    """a gull asleep on the swell: a full breast, the head drawn in, grey wings folded with their black tips crossed over the tail"""
    m = Mesh(); n = {0: 9, 1: 5, 2: 3}[q]; ring = lambda rx, ry: [(rx * np.cos(a), ry * np.sin(a)) for a in np.linspace(0, TAU, n + 1)[:-1]]
    B = np.array([(-.27, .115, .006), (-.18, .088, .040), (-.07, .062, .078), (.03, .058, .088), (.10, .080, .070), (.135, .118, .047), (.150, .152, .039), (.168, .176, .042), (.195, .184, .031), (.212, .180, .008)])[slice(None) if q == 0 else slice(None, None, 3)]; sweep(m, np.stack([0 * B[:, 0], B[:, 1], B[:, 0]], -1), ring(1, 1), 'paint', 'white', closed=True, up=V(0, 1, .01), scale=B[:, 2])
    if q < 2:
        cyl(m, (0, .180, .205), (0, .168, .252), .012, .003, 5, 'paint', 'ochre')
        for s in (-1, 1): W = np.array([(.045, .085, .09, .45), (.070, .108, .02, 1.), (.066, .122, -.08, 1.), (.040, .128, -.19, .72), (.012, .136, -.29, .30), (-.012, .146, -.36, .06)]) * [s, 1, 1, 1]; sweep(m, W[:4, :3], ring(.022, .050), 'paint', 'ashi', closed=True, scale=W[:4, 3]); sweep(m, W[3:, :3], ring(.020, .046), 'paint', 'black', closed=True, scale=W[3:, 3])
        if q == 0: [box(m, s * .034 - .006, .180, .172, s * .034 + .006, .191, .184, 'paint', 'black') for s in (-1, 1)]
    return m
@model('umi_tori', (9, 9))
def tori(q):
    """gulls resting on the sea, a loose flock with their heads more or less to the wind"""
    m = Mesh(); b = gull(q); r = np.random.default_rng(7); P = [(0, 0)]
    while len(P) < 11: x, z = r.uniform(-4.4, 4.4, 2); all(np.hypot(x - a, z - c) > .9 for a, c in P) and P.append((x, z))
    [m.put(b, x, -.035, z, r.normal(0, .55), r.uniform(.94, 1.14)) for x, z in P]; return m
