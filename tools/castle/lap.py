"""What lies over the legs of somebody who sits down: cloth drawn taut over thighs and knees and left to fall, to the mat or to the ankles. Used by figures.py."""
from forms import *
def flesh(limbs, k=.020):
    """how far points are outside a body made of round limbs: (from, to, radius there, radius here[, how much flatter it is along each axis])"""
    def f(P):
        D = []
        for a, b, ra, rb, *q in limbs: q = q[0] if q else 1.; v = (b - a) * q; p = (P - a) * q; u = np.clip((p @ v) / (v @ v + 1e-9), 0, 1); D.append(np.linalg.norm(p - u[..., None] * v, axis=-1) - (ra + (rb - ra) * u))
        D = np.stack(D); d = D.min(0); return d - k * np.log(np.exp(-(D - d) / k).sum(0))
    return f
def reach(f, C, d, far, lift, near=.0, step=.004):
    """from far out inwards along d: where the cloth meets the body"""
    r = np.broadcast_to(far, C.shape[:-1]).astype(float).copy(); go = np.ones(r.shape, bool)
    for _ in range(int(np.max(far) / step) + 1): h = f(C + d * r[..., None]) - lift; go &= h > 0; r = np.where(go, np.maximum(r - np.clip(h * .8, .0005, .02), near), r)
    return r
def bridged(X, r, near=.0):
    """where nothing was met, as between the shins, the cloth runs straight from one side to the other"""
    for i in range(len(X)):
        ok = np.flatnonzero(r[i] > near + 1e-6); n = X.shape[1]
        if 2 < len(ok) < n: k = np.arange(n); X[i] = np.stack([np.interp(k, np.concatenate([ok - n, ok, ok + n]), np.tile(X[i, ok, c], 3)) for c in range(3)], -1)
    return X
def taut(X, f, lift, free, times, floor=None):
    """the cloth X (rows down it, columns round it) pulls itself smooth and is kept out of the body"""
    E = np.eye(3) * 1e-3; R = len(X); up, dn = np.maximum(np.arange(R) - 1, 0), np.minimum(np.arange(R) + 1, R - 1); free = np.broadcast_to(free, X.shape[:2])[..., None]
    for _ in range(times):
        X = X + ((np.roll(X, 1, 1) + np.roll(X, -1, 1) + X[up] + X[dn]) / 4 - X) * free * .7; d = f(X); g = unit(np.stack([f(X + e) - f(X - e) for e in E], -1)); X = X + g * np.maximum(lift - d, 0)[..., None] * (free > 0)
        if floor is not None: X[..., 1] = np.maximum(X[..., 1], floor(X))
    return X
def spread(X):
    """the way out of a closed sheet, and its lengths round and down"""
    q = np.concatenate([X[:, -1:], X, X[:, :1]], 1); a = q[:, 2:] - q[:, :-2]; b = np.gradient(X, axis=0); N = unit(np.cross(b, a)); return N, a
def lay(m, X, pal, flag=0, pole=None):
    """the sheet as cloth; pole: the body under it, whose own way out is truer where the columns run together"""
    N, _ = spread(X); c = X.mean((0, 1)); N = -N if ((X - c) * N).sum(-1).mean() < 0 else N
    if pole: e = np.eye(3) * 2e-3; k = np.array([1, 1, 1, .8, .5, .2])[:, None, None]; g = unit(np.stack([pole(X[:6] + q) - pole(X[:6] - q) for q in e], -1)); N[:6] = unit(N[:6] * (1 - k) + g * k)
    q = lambda A: np.concatenate([A, A[:, :1]], 1); X_, N_ = q(X), q(N); w = np.linalg.norm(np.diff(X_, axis=1), axis=-1).max(0); u = np.concatenate([[0], np.cumsum(w)]); v = np.concatenate([np.zeros((1, X_.shape[1])), np.cumsum(np.linalg.norm(np.diff(X_, axis=0), axis=-1), 0)]); grid(m, X_, N_, np.stack([np.repeat(u[None], len(X), 0), -v], -1), 'paint', pal, flag); return N
def edge(m, X, N, a, th, rows, pal, w=.030):
    """the edge of the front that lies uppermost, running down the sheet at the angle a"""
    th = np.asarray(th); k = np.argsort(th); at = lambda A: np.stack([[np.interp(a, th[k], A[r, k, i]) for i in range(3)] for r in rows]); P, M = at(X), unit(at(N)); t = unit(np.gradient(P, axis=0)); b = unit(np.cross(t, M)); b = b * np.sign(b[:, :1] + 1e-9); u = np.array([w, w - .002, .003, .0005, 0]); h = np.array([-.0015, .0024, .0030, .0024, -.0025]); Y = P[:, None] + b[:, None] * u[None, :, None] + M[:, None] * h[None, :, None]; G = unit(M[:, None] + b[:, None] * np.array([.5, .15, -.1, -.8, -1.4])[None, :, None]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); grid(m, Y, G, np.stack([np.repeat(u[None], len(P), 0), np.repeat(-L[:, None], 5, 1)], -1), 'paint', pal)
def kneel(m, pal, ring, f=False, split=False, seed=3, inside=False, k=1.):
    """somebody sitting on the heels: from the waist out over the lap, over the knees and down to the mat. ring: points round the waist where it comes out from under the sash; split: pleated trousers"""
    kx, hx, wide = (.074, .074, .0) if f else (.114, .084, .006); g = .012 if split else 0; caps = []
    for s in (-1, 1): caps += [(V(s * hx, .176, -.02), V(s * kx, .080, .372), .086 + g, .066 + g), (V(s * kx, .056, .35), V(s * .062, .046, -.262), .052 + g, .042 + g)]
    caps.append((V(-.062, .180, -.080), V(.062, .180, -.080), .104, .104))
    if not inside: caps.append((V(0, .15, -.004), V(0, .30, -.004), .176, .168, V(1, 1, 1.32)))
    F = flesh(caps, .024); C = V(0, .10, .06); a = np.linspace(-1, 1, 97)[:-1]; th = np.pi * (a - .13 * np.sin(np.pi * a)); d = np.stack([np.sin(th), 0 * th, np.cos(th)], -1); q = ring - C; ra = np.arctan2(q[:, 0], q[:, 2]); o = np.argsort(ra); ra, rr, ry = ra[o], np.hypot(q[o, 0], q[o, 2]), ring[o, 1]; p = lambda v: np.interp(th, np.concatenate([ra - TAU, ra, ra + TAU]), np.tile(v, 3)); r0, y0 = p(rr), p(ry)
    u = np.linspace(1, -.42, 110)[:, None]; e = np.where(u > 0, np.arctan2(y0 - C[1], r0) * np.abs(u) ** 1.5, u * .52); D = d[None] * np.cos(e)[..., None] + V(0, 1, 0) * np.sin(e)[..., None]; r = reach(F, np.broadcast_to(C, D.shape), D, .62, .008 + wide); P = C + D * r[..., None]; P[0] = C * V(1, 0, 1) + d * r0[:, None] + V(0, 1, 0) * y0[:, None]; X = np.zeros((27, len(th), 3))
    for i in range(len(th)):
        rho = np.hypot(P[:, i, 0] - C[0], P[:, i, 2] - C[2]); j = int(np.argmax(rho)); rho, y = np.maximum.accumulate(rho[:j + 1]), np.maximum(P[:j + 1, i, 1], .02); w, h = rho[-1], y[-1]; rho = np.concatenate([rho, [w + .004, w + .009, w + .013]]); y = np.concatenate([y, [h * .66, h * .33, .002]]); L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(rho), np.diff(y)))]); t = np.linspace(0, L[-1], 27); X[:, i] = C * V(1, 0, 1) + d[i] * np.interp(t, L, rho)[:, None] + V(0, 1, 0) * np.interp(t, L, y)[:, None]
    fr = np.ones(X.shape[:2]); fr[0] = 0
    def ground(X): y = np.full(X.shape[:2], .002); return y
    for _ in range(3): X = taut(X, F, .008 + wide, fr, 14, ground); X[-1, :, 1] = .002
    N, _ = spread(X); N = -N if ((X - X.mean((0, 1))) * N).sum(-1).mean() < 0 else N; s = np.linspace(0, 1, 27)[:, None]; T = th[None]; r_ = np.random.RandomState(seed); q0, q1 = r_.rand(2) * 6
    if split: z = .0052 * crease(T * 17 + .5 * np.sin(T * 3 + q0)) * sst(.04, .30, s) * sst(1.75, 1.35, np.abs(T)) + .0055 * crease(T * 13 + q1) * sst(.60, 1, s)
    else: z = .0046 * crease(T * 9 + 1.1 * np.sin(T * 2.3 + q0) + s * 1.5) * sst(.62, 1, s) * sst(.35, 1.0, np.abs(T)) + .0036 * crease(s * 34 + 2.6 * np.cos(T * 1.7 + q1)) * bell(s - .22, .13) * bell(np.abs(T) - .70, .55) + .0030 * crease(s * 21 + 3.0 * np.abs(T) + q0) * bell(s - .52, .17) * bell(np.abs(T) - 1.05, .42)
    X = X + N * z[..., None]; X[..., 1] = np.maximum(X[..., 1], .001); N = lay(m, X, pal)
    if not split: edge(m, X, N, -.17, th, np.arange(1, 27), pal)
    for s in (-1, 1): blob(m, (s * .050, .040, -.338), (.036, .024, .078), 'white', n=20, rot=rx(-.16), p=2.3)
def bench(m, pal, f=False, split=False, hem=-.26, seed=3, inside=False):
    """somebody on a seat with both feet on the ground, .42 below it"""
    kx, hx = (.074, .080) if f else (.108, .086); g = .010 if split else 0; r_ = np.random.RandomState(seed)
    leg_ = lambda s: [(V(s * hx, .100, -.07), V(s * kx, .084, .395), .092 + g, .066 + g), (V(s * kx, .080, .395), V(s * (kx - .012), -.37, .425), .064 + g, .040 + g), (V(s * (kx - .004), -.06, .398), V(s * (kx - .008), -.14, .404), .056 + g, .054 + g)]
    both = leg_(-1) + leg_(1) + [(V(-.070, .104, -.100), V(.070, .104, -.100), .104, .104)]
    Q = np.array([(.098, -.226), (.098, -.19), (.095, -.10), (.092, .04), (.090, .19), (.086, .295), (.060, .372), (-.010, .414), (-.10, .420), (-.19, .418), (hem, .416)]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); t = np.concatenate([[0, .004, .012, .026], np.linspace(.045, L[-1], 38)])
    whole = t
    for e in ((-1, 1, 0) if split else (0,)):
        t = whole if e or not split else whole[whole < .47]; over = .006 if split and not e else 0; F = flesh(leg_(e) if e else both, .026); C = np.stack([0 * t + e * (hx + (kx - hx) * sst(0, .4, t)), np.interp(t, L, Q[:, 0]), np.interp(t, L, Q[:, 1])], 1)
        for _ in range(4): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
        d = unit(np.gradient(C * V(0, 1, 1), axis=0)); Y = np.stack([0 * t, d[:, 2], -d[:, 1]], 1); n = 60 if e else 84; ph = np.linspace(0, TAU, n + 1)[:-1]; A = V(1, 0, 0) * np.sin(ph)[None, :, None] + Y[:, None] * np.cos(ph)[None, :, None]; Z = np.broadcast_to(C[:, None], A.shape); inner = sst(.2, -.7, np.cos(ph))[None] * bell(t - (L[5] + L[7]) / 2, .16)[:, None]; far = np.where(np.arange(len(t))[:, None] < 1, .012, .30 - .19 * inner); r = reach(F, Z, A, far, .009 + g + over, .0); X = bridged(Z + A * r[..., None], r)
        fr = np.ones(X.shape[:2]); fr[0] = .3; seat_ = lambda X: np.where(X[..., 2] < .295, .002, -9.)
        for _ in range(3): X = taut(X, F, .009 + over, fr, 12, seat_); X[-1, :, 1] = hem if t is whole else X[-1, :, 1]
        N, _ = spread(X); N = -N if ((X - C[:, None]) * N).sum(-1).mean() < 0 else N; s = (t / whole[-1])[:, None]; T = ((ph + np.pi) % TAU - np.pi)[None]; q0, q1 = r_.rand(2) * 6; low = sst(.56, 1, s); z = .0070 * crease(T * (6 if e else 8) + 1.2 * np.sin(T * 2 + q0) + s * 2) * low * (1 + .5 * low) + (.0050 * crease(T * 12 + q1) * sst(.10, .3, s) * sst(1.9, 1.5, np.abs(T)) if split else .0036 * crease(s * 46 + 2.2 * np.cos(T * 2 + q1)) * bell(s - .34, .10) * bell(np.abs(T) - .7, .6)); X = X + N * z[..., None] + N * V(1, 0, 1) * (.010 * low)[..., None]; X[..., 1] = np.maximum(X[..., 1], seat_(X)); N = lay(m, X, pal, 0, F); c = X[0].mean(0) + V(0, 0, -.001); m.add(np.vstack([c, X[0]]), np.vstack([V(0, 0, -1), N[0]]), np.zeros((n + 1, 2)), [(0, i + 1, (i + 1) % n + 1) for i in range(n)], 'paint', pal, 0)
        if not split: edge(m, X, N, -.22, ((ph + np.pi) % TAU - np.pi), np.arange(12, len(t)), pal)
