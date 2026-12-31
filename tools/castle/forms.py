"""Smooth solids to build people from: lofts, sleeves, tubes and lobes. Used by figures.py (bodies) and hair.py."""
from jp import *
TAU = 2 * np.pi
def sst(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def bell(x, s): return np.exp(-(np.asarray(x, float) / s) ** 2)
def crease(x): return (.5 + .5 * np.cos(x)) ** 1.7 - .36
def paper(m, pr, pal, n=96, flag=0, at=(0, 0, 0), thick=.004, bones=48, runner=None, stick='tea'):
    """oiled paper stretched over 48 split bamboo ribs round the y axis. pr: its outline, (radius, height) from the rim inwards; pal: the colour of each stretch of it, or two that take turns over eight gores; runner: how low the struts meet the shaft.
    U says which rib and how far from the middle: the shader draws the ribs and lets the sun through (js/castle/glsl.js, oiled)"""
    th = np.linspace(0, TAU, n + 1); pr = np.asarray(pr, float); R = pr[0, 0]; q = pr[:, :1]; sag = (.5 - .5 * np.cos(48 * th)) if n >= 96 else 0 * th; C, S = np.cos(th), np.sin(th); r = q * (1 - .012 * sag * (q / R) ** 3); X = np.stack([r * C, pr[:, 1:] - .005 * sag * q / R, r * S], -1) + np.asarray(at, float)
    d = np.gradient(pr[:, 1]) / np.gradient(pr[:, 0]); N = unit(np.stack([-d[:, None] * C, np.ones((len(pr), n + 1)), -d[:, None] * S], -1)); U = np.stack([np.broadcast_to(8 + th / TAU * 48, r.shape), r], -1) * 1.5
    for i, p in enumerate(pal):
        for g in range(1 if isinstance(p, str) else 8): j = slice(None) if isinstance(p, str) else slice(g * n // 8, (g + 1) * n // 8 + 1); [grid(m, X[i:i + 2, j] - V(0, thick if e < 0 else 0, 0), N[i:i + 2, j] * e, U[i:i + 2, j], 'paint', p if isinstance(p, str) else p[g % 2], flag) for e in ((1, -1) if thick else (1,))]
    if thick: grid(m, np.stack([X[0] - V(0, thick, 0), X[0]]), np.stack([C, 0 * C, S], -1), U[[0, 0]], 'paint', pal[0] if isinstance(pal[0], str) else pal[0][0], flag)
    k = [0, len(pr) // 2, len(pr) - 1]
    for b in range(bones):
        a = TAU * b / bones; P = [V(pr[i, 0] * (.992 if i == 0 else 1) * np.cos(a), pr[i, 1] - thick - .0022, pr[i, 0] * (.992 if i == 0 else 1) * np.sin(a)) + at for i in k]; [cyl(m, P[i], P[i + 1], .0024, None, 3, 'bamboo', 'none', False, flag) for i in (0, 1)]
        if runner is not None and b % 2 == 0: cyl(m, V(R * .47 * np.cos(a), np.interp(R * .47, pr[::-1, 0], pr[::-1, 1]) - thick - .005, R * .47 * np.sin(a)) + at, V(.016 * np.cos(a), runner, .016 * np.sin(a)) + at, .0022, None, 3, 'bamboo', stick, False, flag)
class Loft:
    """a closed skin over rows of (y, cx, cz, rx, rz, squareness), smoothly interpolated, with optional folds(theta, y)"""
    def __init__(s, rows, fold=None):
        r = np.array(sorted(rows), float); y = r[:, 0]; k = np.linspace(y[0], y[-1], 90); s.y = k; s.r = []
        for c in range(1, r.shape[1]):                      # monotone cubic, so a waist never overshoots
            v = r[:, c]; h = np.diff(y); d = np.diff(v) / h; t = np.zeros_like(v); t[0], t[-1] = d[0], d[-1]
            for i in range(1, len(v) - 1): t[i] = 0 if d[i - 1] * d[i] <= 0 else 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i])
            j = np.clip(np.searchsorted(y, k, side='right') - 1, 0, len(h) - 1); u = (k - y[j]) / h[j]; s.r.append((2 * u ** 3 - 3 * u ** 2 + 1) * v[j] + (u ** 3 - 2 * u ** 2 + u) * h[j] * t[j] + (-2 * u ** 3 + 3 * u ** 2) * v[j + 1] + (u ** 3 - u ** 2) * h[j] * t[j + 1])
        s.fold = fold
    def pos(s, th, y, off=0.):
        th, y = np.broadcast_arrays(np.asarray(th, float), np.asarray(y, float)); cx, cz, rx, rz, p = (np.interp(y, s.y, v) for v in s.r); S, C = np.sin(th), np.cos(th); k = (np.abs(S) ** p + np.abs(C) ** p) ** (-1 / p); f = off + (s.fold(th, y) if s.fold else 0); return np.stack([cx + (rx * k + f) * S, y, cz + (rz * k + f) * C], -1)
    def nrm(s, th, y, off=0.):
        e = 2e-3; a = s.pos(th + e * 6, y, off) - s.pos(np.asarray(th) - e * 6, y, off); b = s.pos(th, y + e, off) - s.pos(th, y - e, off); return unit(np.cross(a, b))
    def over(s, X):
        """how far points are outside the skin, and the way out there"""
        X = np.asarray(X, float); y = X[..., 1]; cx, cz, rx, rz, p = (np.interp(y, s.y, v) for v in s.r); th = np.arctan2((X[..., 0] - cx) / rx, (X[..., 2] - cz) / rz)
        for _ in range(4): S, C = np.sin(th), np.cos(th); k = (np.abs(S) ** p + np.abs(C) ** p) ** (-1 / p); f = s.fold(th, y) if s.fold else 0; q = s.pos(th, y); d = np.maximum(np.hypot(X[..., 0] - cx, X[..., 2] - cz) - np.hypot(q[..., 0] - cx, q[..., 2] - cz), -.03) + f; th = np.arctan2((X[..., 0] - cx) / (rx * k + d), (X[..., 2] - cz) / (rz * k + d))
        N = s.nrm(th, y); return np.where((y < s.y[0]) | (y > s.y[-1]), 9., ((X - s.pos(th, y)) * N).sum(-1)), N
    def skin(s, m, ys, pal, flag=0, th=None, off=0., n=40, layer='paint'):
        th = np.linspace(0, TAU, n + 1) if th is None else np.asarray(th, float); ys = np.asarray(ys, float); T, Y = np.meshgrid(th, ys); w = np.mean(s.r[2]) + np.mean(s.r[3]); return grid(m, s.pos(T, Y, off), s.nrm(T, Y, off), np.stack([T * w / 2, -Y], -1), layer, pal, flag)
    def band(s, m, path, w, pal, off=.008, flag=0, n=26, prof=None, flat=False, clear=None):
        """a raised ribbon that follows (theta, y) points on the skin. flat: a strip of cloth; clear=(another skin, how far it keeps outside that one)"""
        P = np.array(path, float); k = np.linspace(0, len(P) - 1, n); q = np.stack([np.interp(k, np.arange(len(P)), P[:, i]) for i in (0, 1)], 1); [q.__setitem__(slice(1, -1), (q[:-2] + 2 * q[1:-1] + q[2:]) / 4) for _ in range(5 if flat else 2)]
        off = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(off)), np.atleast_1d(off))[:, None]; far = off; N = s.nrm(q[:, 0], q[:, 1]); c = s.pos(q[:, 0], q[:, 1], 0.) + N * off; off = np.full_like(off, .0085) if flat else off; t = unit(np.gradient(c, axis=0)); b = unit(np.cross(N, t)); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])
        P5 = [(-.5, -.9), (-.46, .1), (0, .25), (.46, .1), (.5, -.9)]; prof = prof or P5; K = len(prof); wd = np.broadcast_to(np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(w)), np.atleast_1d(w)), (n,))[:, None]; X = np.stack([c + b * (a * wd) + N * (h * off) for a, h in prof], 1)
        if flat:                                               # in a hollow, as beside the neck, the strip gives way to the body
            for _ in range(2):
                for o_, f_ in ((s, far * .78),) + (((clear[0], np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(clear[1])), np.atleast_1d(clear[1]))[:, None]),) if clear else ()): d, g = o_.over(X); X = X + g * np.maximum(f_ * np.where(np.array([p[1] for p in prof]) > -.1, 1., .30) - d, 0)[..., None]
        NN = np.stack([unit(N + b * v) for v in (np.interp([2 * p[0] for p in prof], [-1, -.93, 0, .93, 1], [-1.4, -.20, 0, .20, 1.4]) if flat else np.interp(np.linspace(-1, 1, K), [-1, -.5, 0, .5, 1], [-1.4, -.5, 0, .5, 1.4]))], 1); return grid(m, X, NN, np.stack([np.repeat(np.array([p[0] * np.mean(w) for p in prof])[None], n, 0), np.repeat(L[:, None], K, 1)], -1), 'paint', pal, flag)
def tube(m, path, a, b, pal, flag=0, n=16, shift=None, close=True, rows=None, strand=False):
    """a sleeve or limb: ellipse of half-widths a (sideways) and b (fore and aft) carried along a path"""
    P = np.asarray(path, float); R = rows or 14; k = np.linspace(0, len(P) - 1, R); I = lambda v: np.interp(k, np.linspace(0, len(P) - 1, len(v)), v); C = np.stack([I(P[:, i]) for i in range(3)], 1)
    for _ in range(2): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
    A, B = I(a), I(b); d = unit(np.gradient(C, axis=0)); z = unit(V(0, 0, 1) - d * d[:, 2:])
    if len(z) > 1 and (z[1:] * z[:-1]).sum(-1).min() < .8:     # where a path runs straight fore or aft that axis is lost and turns over, wringing the tube: carry the first one along instead
        for i in range(1, len(d)): z[i] = unit(z[i - 1] - d[i] * (z[i - 1] @ d[i]))
    x = np.cross(d, z); C = C + (0 if shift is None else z * I(shift)[:, None]); th = np.linspace(0, TAU, n + 1); w = 1 + (.075 * np.sin(np.linspace(0, 15, R)[:, None] + 1.7 * np.sin(th + 1.)) * np.sin(np.linspace(0, np.pi, R))[:, None] * (np.sin(th * 1.) * .4 + .6) if n >= 20 else 0); X = C[:, None] + x[:, None] * (np.cos(th) * A[:, None] * w)[..., None] + z[:, None] * (np.sin(th) * B[:, None] * w)[..., None]
    du = np.gradient(X, axis=1); du[:, 0] = du[:, -1] = X[:, 1] - X[:, -2]; N = unit(np.cross(du, np.gradient(X, axis=0))); N = np.where(((X - C[:, None]) * N).sum(-1, keepdims=True).mean() < 0, -N, N); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); grid(m, X, N, np.stack([np.broadcast_to(th * (A.mean() + B.mean()) / 2, X.shape[:2]), np.repeat(L[:, None], n + 1, 1)], -1), 'paint', pal, flag)
    if close: c = X[-1].mean(0) - d[-1] * .018; m.add(np.vstack([c, X[-1][:-1]]), d[-1], np.zeros((n + 1, 2)), [(0, i + 1, (i + 1) % n + 1) for i in range(n)], 'paint', 'hair', flag)
    return C, A, B
def blob(m, at, r, pal, flag=0, n=10, rot=None, p=2.):
    a = np.linspace(-np.pi / 2, np.pi / 2, max(5, n // 2 + 2)); th = np.linspace(0, TAU, n + 1); T, A = np.meshgrid(th, a); f = lambda v: np.sign(v) * np.abs(v) ** (2 / p); X = np.stack([f(np.cos(A)) * f(np.sin(T)), f(np.sin(A)), f(np.cos(A)) * f(np.cos(T))], -1) * np.asarray(r); N = unit(np.stack([np.cos(A) * np.sin(T), np.sin(A), np.cos(A) * np.cos(T)], -1) / np.asarray(r))
    if rot is not None: X, N = X @ np.asarray(rot).T, N @ np.asarray(rot).T
    return grid(m, X + V(*at), N, np.stack([T * .1, A * .1], -1), 'paint', pal, flag)
def rx(a): c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def rz(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def pipe(m, C, X, Y, A, B, pal, flag=0, n=10, p=2., tip=True, layer='paint'):
    """a closed skin round a line of centres C with explicit side axes X, Y and half-widths A, B"""
    C, X, Y = (np.asarray(v, float) for v in (C, X, Y)); th = np.linspace(0, TAU, n + 1); f = lambda v: np.sign(v) * np.abs(v) ** (2 / p); P = C[:, None] + X[:, None] * (f(np.cos(th))[None] * np.asarray(A)[:, None])[..., None] + Y[:, None] * (f(np.sin(th))[None] * np.asarray(B)[:, None])[..., None]; du = np.gradient(P, axis=1); du[:, 0] = du[:, -1] = P[:, 1] - P[:, -2]; N = unit(np.cross(du, np.gradient(P, axis=0))); N = np.where(((P - C[:, None]) * N).sum(-1).mean() < 0, -N, N); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); grid(m, P, N, np.stack([np.broadcast_to(th * np.mean(A), P.shape[:2]), np.repeat(L[:, None], n + 1, 1)], -1), layer, pal, flag)
    if tip: d = unit(C[-1] - C[-2]); m.add(np.vstack([C[-1] + d * min(A[-1], B[-1]) * .5, P[-1][:-1]]), np.vstack([d, unit(N[-1][:-1] + d)]), np.zeros((n + 1, 2)), [(0, i + 1, (i + 1) % n + 1) for i in range(n)], layer, pal, flag)
HC = V(0, 1.522, .012); UP = .018; HS = dict(m=.92, f=.90, k=1.64)                       # heads are built round HC and then lifted by UP, clear of the collar
def on_neck(m, hs=HS['m']):
    """what was built round HC, brought to the size of a head and set on the neck: a grown figure stands seven and a half heads tall"""
    m.xf((np.eye(3) * hs, V(0, 1.44 * (1 - hs) + UP, 0))); return m
