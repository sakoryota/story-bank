"""Parametric Japanese timber architecture (numpy). Metres, y up, ridge along x, street side = +z, ground y = 0.
q is the level of detail: 0 close, 1 street, 2 far."""
import numpy as np, ctypes, os
TILE = dict(hongawara=2.4, sangawara=2.24, noshi=1., itabuki=3., thatch=2., shikkui=3., tsuchikabe=3., shitami=1.8, planks=2., beam=1.5,
            koshi=1.8, shoji=1.8, ishigaki=3.2, kiriishi=1.9, namako=1.2, cloth=1., metal=1., paint=1.5, bamboo=2., straw=1., face_m=1., face_f=1., face_o=1., face_k=1.,
            tatami=.909, doma=2.4, itanoma=1.82, kin_a=2.4, kin_b=2.4, sumi=2.4, karakami=1.2, tenjo=3.636, gaku=1.5, moji=1., shiraki=1.82, nobori=1., face_a=1., face_b=1., face_c=1., kariha=1.2, ha=1., ishi=2., face_n=1., face_g=1., face_h=1., mayu=1., hada=1., hige=1.)
LAYER = {k: i for i, k in enumerate(TILE)}
# sRGB tints. 'accent' and 'accent2' are replaced per instance (shop curtains, sails, kimono).
PAL = dict(none=(255,255,255), accent=(255,255,255), accent2=(255,255,255), dark=(120,104,92), black=(44,41,40), soot=(74,66,60), red=(178,58,38), deepred=(122,40,32),
           gold=(232,182,86), bronze=(120,104,72), patina=(116,140,126), iron=(70,70,74), indigo=(48,66,104), white=(250,247,238), cream=(236,222,190),
           moss=(110,122,70), green=(62,96,74), straw=(224,196,136), clay=(176,110,76), skin=(202,154,124), hair=(34,28,26), persim=(192,102,58), navy=(38,48,72),
           plum=(132,62,86), tea=(134,112,82), grey=(150,148,144), stone=(196,192,182), fish=(150,170,184), leafy=(92,110,72), daikon=(244,242,230), sail=(238,228,204),
           hull=(178,154,122), hulldark=(84,62,48), glow=(255,206,140), water=(70,96,104), pink=(236,176,184), brick=(170,92,70), ochre=(196,146,70), sky=(120,156,186), slab=(170,166,157), slab2=(157,154,148), slab3=(181,175,162), skinf=(226,187,162), nail=(236,196,178),
           accent3=(255,255,255), accent4=(255,255,255), kage=(98,72,54), kuri=(134,88,62), tsuki=(204,184,150), ashi=(170,166,160), aoge=(50,44,44),
           sugi=(226,190,142), susu=(176,136,100), kinu=(232,226,214), kusa=(255,255,255), shu=(166,70,50), saru=(176,108,92), michi=(284,326,379), kane=(112,106,84), nasu=(66,46,72), sasa=(98,110,84), shibu=(108,66,48))   # a horse's coat and its mane come from the instance as well
PI = {k: i for i, k in enumerate(PAL)}
UP = np.array([0., 1., 0.])
def V(*a): return np.array(a, float)
def unit(a):
    a = np.asarray(a, float); return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)

class Mesh:
    def __init__(s): s.P, s.N, s.U, s.M, s.T, s.k, s.styles = [], [], [], [], [], 0, []      # styles: further meshes, of which each wearer shows one (figures.py, person)
    def add(s, P, N, U, T, layer, pal='none', flag=0):
        P = np.asarray(P, float).reshape(-1, 3); N = np.broadcast_to(np.asarray(N, float), P.shape) if np.size(N) == 3 else np.asarray(N, float).reshape(-1, 3)
        T = np.asarray(T, int).reshape(-1, 3); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
        g = np.cross(b - a, c - a); ok = np.linalg.norm(g, axis=1) > 1e-9; T, g = T[ok], g[ok]
        f = (g * (N[T[:, 0]] + N[T[:, 1]] + N[T[:, 2]])).sum(1) < 0; T = np.where(f[:, None], T[:, ::-1], T)
        s.P.append(P); s.N.append(unit(N)); s.U.append(np.asarray(U, float).reshape(-1, 2) / TILE[layer])
        M = np.tile([LAYER[layer], PI[pal], 255, 0], (len(P), 1)); M[:, 3] = flag; s.M.append(M); s.T.append(T + s.k); s.k += len(P); return s
    def arrays(s):
        if not s.k: return np.zeros((0, 3)), np.zeros((0, 3)), np.zeros((0, 2)), np.zeros((0, 4), int), np.zeros((0, 3), int)
        return np.concatenate(s.P), np.concatenate(s.N), np.concatenate(s.U), np.concatenate(s.M), np.concatenate(s.T)
    def put(s, o, x=0, y=0, z=0, rot=0., sc=1., flipx=False):
        """merge another mesh, rotated about y (radians) then moved"""
        s.styles += [Mesh().put(t, x, y, z, rot, sc, flipx) for t in o.styles]; P, N, U, M, T = o.arrays()
        if not len(P): return s
        P, N = P * sc, N.copy()
        if flipx: P = P * [-1, 1, 1]; N = N * [-1, 1, 1]; T = T[:, ::-1]
        c, d = np.cos(rot), np.sin(rot); R = np.array([[c, 0, d], [0, 1, 0], [-d, 0, c]])
        s.P.append(P @ R.T + [x, y, z]); s.N.append(N @ R.T); s.U.append(U); s.M.append(M); s.T.append(T + s.k); s.k += len(P); return s
    def xf(s, f):
        """apply an affine 3x3 + offset to everything already in the mesh. One that mirrors (two axes swapped) also turns the triangles round, or the part would be drawn inside out"""
        A, o = f; s.P = [p @ A.T + o for p in s.P]; B = np.linalg.inv(A).T; s.N = [unit(n @ B.T) for n in s.N]; [t.xf(f) for t in s.styles]
        if np.linalg.det(A) < 0: s.T = [t[:, ::-1] for t in s.T]
        return s
    def ntri(s): return sum(len(t) for t in s.T)

def grid(m, P, N, U, layer, pal='none', flag=0):
    P = np.asarray(P, float); r, c = P.shape[:2]; i = np.arange(r * c).reshape(r, c)
    a, b, d, e = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel()
    N = np.broadcast_to(np.asarray(N, float), P.shape)
    return m.add(P, N.reshape(-1, 3), np.asarray(U).reshape(-1, 2), np.concatenate([np.stack([a, b, e], 1), np.stack([a, e, d], 1)]), layer, pal, flag)

def quad(m, a, b, c, d, layer, pal='none', uv=None, sub=(1, 1), flag=0, n=None):
    """a,b bottom left/right, c,d top right/left as seen from outside"""
    a, b, c, d = (np.asarray(p, float) for p in (a, b, c, d)); nu, nv = sub
    s, t = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1))
    P = (a * (1 - s[..., None]) + b * s[..., None]) * (1 - t[..., None]) + (d * (1 - s[..., None]) + c * s[..., None]) * t[..., None]
    if n is None: n = unit(np.cross(b - a, d - a) + np.cross(c - b, d - b) * .001)
    if uv is None:
        w, h = np.linalg.norm(b - a), np.linalg.norm(d - a); U = np.stack([s * w + a[0] * .37 + a[2] * .61, (1 - t) * h - d[1]], -1)
    else: U = np.stack([uv[0] + (uv[2] - uv[0]) * s, uv[3] + (uv[1] - uv[3]) * t], -1) * TILE[layer]
    if np.isscalar(flag) and 0 < flag <= 100: flag = (flag * (1 - t)).astype(int).ravel()       # cloth hangs from its top edge
    elif np.isscalar(flag) and flag < 0: flag = (-flag * s).astype(int).ravel()                # flag flies from its left edge
    return grid(m, P, n, U, layer, pal, flag)

def box(m, x0, y0, z0, x1, y1, z1, layer, pal='none', faces='xXyYzZ', grain=None, flag=0, taper=0.):
    """axis-aligned box. taper shrinks the top. grain='y' turns wood grain upright; timber finds its own long side"""
    k = taper; X0, X1, Z0, Z1 = x0 + k, x1 - k, z0 + k, z1 - k
    F = dict(Z=((x0, y0, z1), (x1, y0, z1), (X1, y1, Z1), (X0, y1, Z1)), z=((x1, y0, z0), (x0, y0, z0), (X0, y1, Z0), (X1, y1, Z0)),
             X=((x1, y0, z1), (x1, y0, z0), (X1, y1, Z0), (X1, y1, Z1)), x=((x0, y0, z0), (x0, y0, z1), (X0, y1, Z1), (X0, y1, Z0)),
             Y=((X0, y1, Z1), (X1, y1, Z1), (X1, y1, Z0), (X0, y1, Z0)), y=((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)))
    for f in faces:
        a, b, c, d = (V(*p) for p in F[f])
        h, w = np.linalg.norm(d - a), np.linalg.norm(b - a); up = h > w and grain is None and layer == 'beam'
        if up and f in 'yY': quad(m, b, c, d, a, layer, pal, flag=flag)
        elif (up or grain == 'y') and f not in 'yY':
            o = (x0 * 3.1 + z0 * 1.7)
            P = np.array([[a, b], [d, c]]); grid(m, P, unit(np.cross(b - a, d - a)), [[(0, o), (0, o + w)], [(h, o), (h, o + w)]], layer, pal, flag)
        else: quad(m, a, b, c, d, layer, pal, flag=flag)
    return m

CANES = (1.162, 1.408, 1.629, .102, .479, .395, .307)      # where the cleanest canes stand in the photographed bamboo wall, in metres
def cyl(m, p0, p1, r0, r1=None, n=8, layer='beam', pal='none', caps=True, flag=0):
    p0, p1 = V(*p0), V(*p1); r1 = r0 if r1 is None else r1; ax = unit(p1 - p0); L = np.linalg.norm(p1 - p0)
    t = unit(np.cross(ax, UP if abs(ax[1]) < .9 else V(1, 0, 0))); b = np.cross(ax, t)
    a = np.linspace(0, 2 * np.pi, n + 1); d = np.cos(a)[:, None] * t + np.sin(a)[:, None] * b
    P = np.stack([p0 + d * r0, p1 + d * r1]); N = d + ax * ((r0 - r1) / max(L, 1e-6)); c = a * max(r0, r1)
    if layer == 'bamboo': k = CANES[int(abs(p0 @ V(7.3, 3.1, 11.7)) * 3) % len(CANES)]; c = k + (np.abs(a / np.pi - 1) - .5) * .016; U = [np.stack([c, 0 * c + y], -1) for y in (L, 0)]         # one cane wraps the pole, joints and all
    else: U = [np.stack([0 * c + y, c], -1) for y in (0, L)]
    grid(m, P, np.stack([N, N]), np.stack(U), layer, pal, flag)
    if caps:
        for p, r, s in ((p0, r0, -1), (p1, r1, 1)):
            if r > .004: m.add(np.vstack([p, p + d[:-1] * r]), ax * s, np.vstack([[0, 0], np.stack([np.cos(a[:-1]), np.sin(a[:-1])], -1) * r]), [(0, i + 1, (i + 1) % n + 1) for i in range(n)], layer, pal, flag)
    return m

def hoops(r, h, k=15, y=0.):
    """a paper lantern on bamboo hoops, r wide and h tall, standing on y: a profile for lathe"""
    t = np.linspace(-1, 1, k); return np.stack([r * (.46 + .54 * (1 - np.abs(t) ** 3.4) ** .62) * (1 - .030 * (np.arange(k) % 2)), y + (t + 1) * h / 2], 1)
def rims(m, x, y, z, r, h, n=12):
    """the black rings that close a paper lantern above and below, for one standing on y"""
    for k in (y - .014, y + h - .020): cyl(m, (x, k, z), (x, k + .034, z), r * .50, None, n, 'paint', 'black')
def lathe(m, prof, n=12, at=(0, 0, 0), layer='paint', pal='none', flag=0, sq=None):
    """revolve [(r,y)...]"""
    pr = np.asarray(prof, float); a = np.linspace(0, 2 * np.pi, n + 1); c, s = np.cos(a), np.sin(a)
    if sq: k = (np.abs(c) ** sq + np.abs(s) ** sq) ** (-1 / sq); c, s = c * k, s * k
    P = np.stack([pr[:, :1] * c, np.repeat(pr[:, 1:], n + 1, 1), pr[:, :1] * s], -1) + V(*at)
    d = np.gradient(pr, axis=0); N = np.stack([d[:, 1:] * c, np.repeat(-d[:, :1], n + 1, 1), d[:, 1:] * s], -1)
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))])
    U = np.stack([np.broadcast_to(a * pr[:, 0].max(), P.shape[:2]), np.repeat(-L[:, None], n + 1, 1)], -1)
    return grid(m, P, N, U, layer, pal, flag)

def sweep(m, path, prof, layer, pal='none', closed=False, caps=True, up=UP, scale=None, flag=0, smooth=False):
    """sweep profile [(side, up)...] along a 3d path"""
    P = np.asarray(path, float); d = unit(np.gradient(P, axis=0)); s = unit(np.cross(d, up)); u = np.cross(s, d)
    pr = np.asarray(prof, float); pr = np.vstack([pr, pr[:1]]) if closed else pr
    sc = np.ones(len(P)) if scale is None else np.asarray(scale, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    ce = pr.mean(0)
    for j in ([None] if smooth else range(len(pr) - 1)):
        q = pr if smooth else pr[j:j + 2]
        X = P[:, None] + s[:, None] * (q[None, :, :1] * sc[:, None, None]) + u[:, None] * (q[None, :, 1:] * sc[:, None, None])
        if smooth: o = np.gradient(q, axis=0); n2 = np.stack([o[:, 1], -o[:, 0]], 1); n2 = np.where(((q - ce) * n2).sum(1, keepdims=True) < 0, -n2, n2)
        else: e = q[1] - q[0]; n2 = np.array([e[1], -e[0]]); n2 = n2 if (q.mean(0) - ce) @ n2 >= 0 else -n2; n2 = np.stack([n2, n2])
        N = s[:, None] * n2[None, :, :1] + u[:, None] * n2[None, :, 1:]
        g = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]) + (0 if smooth else q[0, 1])
        grid(m, X, N, np.stack([np.repeat(L[:, None], len(q), 1), np.repeat(-g[None], len(L), 0)], -1), layer, pal, flag)
    if caps:
        k = len(pr) - 1 if closed else len(pr)
        for i, sg in ((0, -1), (-1, 1)):
            X = P[i] + s[i] * (pr[:k, :1] * sc[i]) + u[i] * (pr[:k, 1:] * sc[i])
            m.add(np.vstack([X.mean(0), X]), d[i] * sg, np.vstack([ce, pr[:k]]), [(0, a + 1, (a + 1) % k + 1) for a in range(k)], layer, pal, flag)
    return m

# ---------------------------------------------------------------- roofs
class Roof:
    """Curved roof over an eave-to-eave rectangle W (along the ridge) x D. Eave line sits at y=0; use .put(..., y=eaves)."""
    def __init__(s, W, D, pitch=.5, kind='kiri', t0=None, c=.2, lift=.0, p=5, asym=0):
        s.W, s.D, s.kind, s.R = W, D, kind, D / 2; s.rise = s.R * pitch; s.c, s.lift, s.p = c, lift, p
        s.t0 = {'kiri': 0., 'yose': min(s.R, W / 2)}.get(kind, t0 if t0 is not None else s.R * .5); s.Xg = W / 2 - s.t0
    def H(s, t): t = np.asarray(t, float) / s.R; return s.rise * ((1 - s.c) * t + s.c * t * t)
    def dH(s, t): return s.rise / s.R * ((1 - s.c) + 2 * s.c * np.asarray(t, float) / s.R)
    def lif(s, x, z):
        a, b = np.abs(x) / (s.W / 2), np.abs(z) / (s.D / 2)
        return s.lift * a ** 3 * (.55 + .45 * b) if s.kind == 'kiri' else s.lift * (np.maximum(a, 1e-6) * np.maximum(b, 1e-6)) ** s.p
    def yat(s, x, z):
        t = s.R - np.abs(z)
        if s.kind != 'kiri': t = np.where(np.abs(x) > s.Xg, np.minimum(t, s.W / 2 - np.abs(x)), t)
        return s.H(np.maximum(t, 0)) + s.lif(x, z)

def _cols(half, tile, q, extra=()):
    if q == 0 and tile in ('hongawara', 'sangawara'):
        p = .30 if tile == 'hongawara' else .28; k = np.arange(np.floor(-half / p) - 1, np.ceil(half / p) + 1)
        f, d = ((0, .27, .5, .73), (-.03, .025, .085, .025)) if tile == 'hongawara' else ((.16, .42, .70), (.044, .0, -.026))
        x = (k[:, None] + np.array(f)).ravel() * p; h = np.tile(d, len(k)); o = np.abs(x) < half - .02; x, h = x[o], h[o]
    else:
        n = {0: 1.0, 1: 2.2, 2: 6.}[q]; x = np.linspace(-half, half, max(2, int(np.ceil(2 * half / n))) + 1)[1:-1]; h = np.zeros_like(x)
    X = np.concatenate([[-half], x, [half]]); h = np.concatenate([[0], h, [0]])
    for e in extra:
        for g in (-e, e): X = np.append(X, [g - 1e-4, g + 1e-4]); h = np.append(h, [0, 0])
    o = np.argsort(X, kind='stable'); return X[o], h[o]

def slope(m, r, side, q, tile, tmax=None, off=0., under=False, pal='none', tmin=0.):
    """one roof plane. side: 'Z','z' long slopes, 'X','x' hips"""
    long = side in 'Zz'; sg = 1 if side in 'ZX' else -1
    half = r.W / 2 if long else r.D / 2; other = r.D / 2 if long else r.W / 2
    ex = (r.Xg,) if long and r.kind == 'irimoya' else ()
    x, h = _cols(half, tile if not under else '', max(q, 1) if under else q, ex)
    a = np.abs(x)
    if long: tm = np.where(a > r.Xg, half - a, r.R) if r.kind != 'kiri' else np.full_like(x, r.R)
    else: tm = np.minimum(half - a, r.t0 + (.6 if r.kind == 'irimoya' else 0))
    if tmax is not None: tm = np.minimum(tm, tmax)
    tm = np.maximum(tm, 0); nr = {0: 6, 1: 4, 2: 2}[q] if not under else (2 if q < 2 else 1); f = np.linspace(0, 1, nr + 1)[:, None]; f = f ** 1.7 if r.lift > .3 and q < 2 else f
    t = tmin + (tm - tmin) * f if tmin else tm * f
    X = np.broadcast_to(x, t.shape); Zp = other - t; y = r.H(t) + r.lif(X if long else Zp, Zp if long else X) + off
    g = r.dH(t); n = np.stack([np.zeros_like(t), np.ones_like(t), g], -1)
    if h.any(): y = y + h * np.minimum(1, (tm - t) / .05 + (t < 1e-6))
    P = np.stack([X, y, Zp * sg] if long else [Zp * sg, y, X], -1)
    n = n * [1, 1, sg] if long else np.stack([n[..., 2] * sg, n[..., 1], n[..., 0]], -1)
    s = t * np.sqrt(1 + g * g * .9)
    U = np.stack([X * (1 if long else 1), -s], -1)
    return grid(m, P, -n if under else n, U if not under else np.stack([s, X], -1), tile, pal), x, tm, h

RIDGE = lambda w, h: [(-w / 2, 0), (-w / 2, h * .22), (-w * .36, h * .24), (-w * .36, h * .72), (-w * .46, h * .74), (-w * .30, h * .93), (0, h), (w * .30, h * .93), (w * .46, h * .74), (w * .36, h * .72), (w * .36, h * .24), (w / 2, h * .22), (w / 2, 0)]
BOARDS = lambda w, h: [(-w * .40, 0), (-w * .40, h * .60), (-w * .58, h * .56), (-w * .58, h * .70), (0, h), (w * .58, h * .70), (w * .58, h * .56), (w * .40, h * .60), (w * .40, 0)]
def ridge(m, path, w, h, q, pal='none', cap=True, wood=False):
    if wood: return sweep(m, path, BOARDS(w, h) if q < 2 else [(-w / 2, 0), (0, h), (w / 2, 0)], 'planks', 'slab3', caps=cap)      # a board roof is closed with boards: two cheeks and a little roof of their own
    pr = RIDGE(w, h) if q == 0 else ([(-w / 2, 0), (-w * .40, h * .8), (0, h), (w * .40, h * .8), (w / 2, 0)] if q == 1 else [(-w / 2, 0), (0, h), (w / 2, 0)])
    return sweep(m, path, pr, 'noshi', pal, caps=cap)

def oni(m, at, d, s, q, pal='none'):
    """ridge-end tile facing direction d (unit xz)"""
    if q > 1: return m
    x, y, z = at; t = V(d[2], 0, -d[0]); n = V(*d)
    o = np.array([(-.5, 0), (-.62, .25), (-.42, .45), (-.5, .75), (-.28, .82), (-.16, 1.12), (0, 1.22), (.16, 1.12), (.28, .82), (.5, .75), (.42, .45), (.62, .25), (.5, 0)]) * s
    c = V(x, y, z); a = c + t * o[:, :1] + UP * o[:, 1:]; b = a + n * .16 * s
    k = len(o); m.add(np.vstack([b.mean(0) + n * .06 * s, b]), n, np.vstack([[0, 0], o]), [(0, i + 1, (i + 1) % k + 1) for i in range(k)], 'noshi', pal)
    for i in range(k): quad(m, a[i], b[i], b[(i + 1) % k], a[(i + 1) % k], 'noshi', pal, n=unit((a[i] + a[(i + 1) % k]) / 2 - a.mean(0)))
    return m

def roof(q, W, D, pitch=.5, kind='kiri', tile='sangawara', t0=None, c=.2, lift=0., th=.15, ov=.9, ovx=.6, rw=.34, rh=.36, hafu='grey', rafter=.42, under='planks', upal='dark',
         gable='shikkui', gpal='none', verge=True, orn=None, rpal='none', deco=True, p=5, hips=True, kin=False):
    """complete roof: tiles, eaves, soffit, rafters, ridges, gables. Eaves at y=0, centre at origin. Thatch with a colour of its own (rpal) is cypress bark: tiles along the ridge, and nothing of a farmhouse on it. kin: the ends of the tiles along the eaves are gilded"""
    m = Mesh(); r = Roof(W, D, pitch, kind, t0, c, lift, p); thatch = tile == 'thatch'; bark = thatch and rpal != 'none'; wood = tile == 'itabuki'; rib = 8 if wood else 1      # rib: the split boards seen end on, one course on the next
    for sd in ('Zz' if kind == 'kiri' else 'ZzXx'):
        _, x, tm, h = slope(m, r, sd, q, tile, pal=rpal)
        long = sd in 'Zz'; sg = 1 if sd in 'ZX' else -1; o = D / 2 if long else W / 2; oz = np.full_like(x, o)
        y = r.lif(x if long else oz, oz if long else x); top = y + h; bot = y - th
        a = np.stack([x, bot, oz * sg] if long else [oz * sg, bot, x], -1); b = np.stack([x, top, oz * sg] if long else [oz * sg, top, x], -1)
        n = V(0, 0, sg) if long else V(sg, 0, 0); edge = 'metal' if kin else tile if thatch or wood else 'noshi'; epal = 'gold' if kin else rpal
        grid(m, np.stack([a, b]), n, np.stack([np.stack([x, -a[:, 1] * rib], -1), np.stack([x, -b[:, 1] * rib], -1)]), edge, epal)
        if q == 0 and tile == 'hongawara':               # round eave-end tiles
            pc = np.arange(np.floor(-x[-1] / .3), np.ceil(x[-1] / .3)) * .3 + .15; pc = pc[np.abs(pc) < x[-1] - .15]; an = np.linspace(0, 2 * np.pi, 9)[:-1]
            for u in pc:
                yy = float(r.lif(u if long else o, o if long else u)); dsk = np.stack([u + .1 * np.cos(an), yy - .005 + .1 * np.sin(an)], -1)
                Pd = np.stack([dsk[:, 0], dsk[:, 1], np.full(8, (o + .03) * sg)] if long else [np.full(8, (o + .03) * sg), dsk[:, 1], dsk[:, 0]], -1)
                m.add(Pd, n, dsk, [(0, i, i + 1) for i in range(1, 7)], edge if kin else 'noshi', epal)
        if q < 2: slope(m, r, sd, q, under, tmax=ov + .2, off=-th, under=True, pal=upal)
        if q == 0 and rafter:
            for u in np.arange(-x[-1] + rafter * .6, x[-1] - rafter * .4, rafter):
                t1 = ov + .1
                if kind != 'kiri' and abs(u) > x[-1] - ov: t1 = max(.12, x[-1] - abs(u))
                if kind == 'kiri' and abs(u) > x[-1] - .15: continue
                tt = np.array([.07, t1]); yy = r.H(tt) + r.lif(u if long else o - tt, o - tt if long else u) - th - .06 - (.05 if abs(u) > x[-1] - 2 * ov else 0)
                pth = np.stack([np.full(2, u), yy, (o - tt) * sg] if long else [(o - tt) * sg, yy, np.full(2, u)], -1)
                sweep(m, pth, [(-.04, .05), (-.04, -.05), (.04, -.05), (.04, .05)], 'beam', upal)
    nR = {0: 9, 1: 5, 2: 2}[q]; Xr = {'kiri': W / 2, 'yose': r.Xg}.get(kind, r.Xg); xs = np.linspace(-Xr, Xr, {0: 9, 1: 5, 2: 2}[q])
    ry = r.rise + r.lif(xs, np.zeros_like(xs))
    if thatch and not bark:
        if q < 2: sweep(m, np.stack([xs * 1.02, ry - .22, xs * 0], -1), [(-.62, -.1), (-.5, .30), (-.2, .52), (.2, .52), (.5, .30), (.62, -.1)], 'thatch', 'dark'); 
        if q == 0:
            for u in np.linspace(-Xr * .86, Xr * .86, max(3, int(Xr * 1.3))):
                for s in (-1, 1): cyl(m, (u - .12 * s, r.rise + .42, -.12 * s), (u + .30 * s, r.rise - .28, .72 * s), .055, .05, 5, 'beam', 'soot')
            for s in (-1, 1): cyl(m, (-Xr, r.rise + .22, .55 * s), (Xr, r.rise + .22, .55 * s), .045, None, 5, 'bamboo')
    else:
        ridge(m, np.stack([xs, ry - .08, xs * 0], -1), rw, rh * (.72 if wood else 1) + .08, q, 'none' if bark else rpal, wood=wood)
        for s in () if wood else (-1, 1): oni(m, (s * Xr, r.rise + float(r.lif(Xr, 0)) - .12, 0), (s, 0, 0), rw * 1.35 + rh * .35, q, orn or ('none' if bark else rpal))
    if kind != 'kiri' and hips and not thatch and q < 2:
        for sx in (-1, 1):
            for sz in (-1, 1):
                t = np.linspace(.12, r.t0, nR); pth = np.stack([(W / 2 - t) * sx, r.H(t) + r.lif(W / 2 - t, D / 2 - t) - .04, (D / 2 - t) * sz], -1)
                ridge(m, pth, rw * .72, rh * .62, q, rpal, wood=wood); wood or oni(m, tuple(pth[0] + [0, -.02, 0]), tuple(unit(V(sx, 0, sz))), rw * .8, q, orn or rpal)
    if kind != 'yose':
        t1 = 0. if kind == 'kiri' else r.t0; tt = np.linspace(t1, r.R, nR + 2)
        for sx in (-1, 1):
            xe = sx * Xr; L = r.lif(np.full_like(tt, Xr), D / 2 - tt) if kind == 'kiri' else 0 * tt
            for sz in (-1, 1):
                zz = (D / 2 - tt) * sz; yy = r.H(tt) + L
                grid(m, np.stack([np.stack([0 * tt + xe, yy - th, zz], -1), np.stack([0 * tt + xe, yy + .02, zz], -1)]), V(sx, 0, 0), np.stack([np.stack([tt, 0 * tt], -1), np.stack([tt, 0 * tt - th * rib], -1)]), tile if thatch or wood else 'noshi', 'none' if thatch and not bark else rpal)
                if hafu and q < 2:
                    bw = .20 + .035 * D ** .7; w = np.stack([yy - th - bw, yy - th + .02])
                    for k in (0., -.06): grid(m, np.stack([np.stack([0 * tt + xe - sx * .05 + sx * k, w[j], zz], -1) for j in (0, 1)]), V(sx if k == 0 else -sx, 0, 0), np.stack([np.stack([tt, 0 * tt + bw * (1 - j)], -1) for j in (0, 1)]), 'shikkui' if hafu == 'white' else 'beam', 'none' if hafu == 'white' else hafu)
                    grid(m, np.stack([np.stack([0 * tt + xe - sx * .05, w[0], zz], -1), np.stack([0 * tt + xe - sx * .11, w[0], zz], -1)]), V(0, -1, 0), np.zeros((2, len(tt), 2)), 'beam', 'dark')
                if q < 2 and not thatch and not wood and verge:
                    e = tt[tt >= t1]; pth = np.stack([0 * e + xe - sx * .16, r.H(e) + (L[-len(e):] if kind == 'kiri' else 0) + .0, (D / 2 - e) * sz], -1); ridge(m, pth, .24, .15 if kind == 'kiri' else rh * .55, max(q, 1), rpal)
                    if kind == 'irimoya': oni(m, tuple(pth[0]), (0, 0, sz), rw * .7, q, rpal)
                # underside of the verge
                if q < 2: grid(m, np.stack([np.stack([0 * tt + xe, yy - th, zz], -1), np.stack([0 * tt + xe - sx * ovx, yy - th, zz], -1)]), V(0, -1, 0), np.stack([np.stack([tt, 0 * tt], -1), np.stack([tt, 0 * tt + ovx], -1)]), under, upal)
            # gable wall
            xw = sx * (Xr - ovx); zi = ov if kind == 'kiri' else r.t0; zz = np.linspace(-(D / 2 - zi), D / 2 - zi, {0: 13, 1: 7, 2: 3}[q]); yt = r.H(r.R - np.abs(zz)) - th + .03; yb = np.full_like(zz, float(r.H(zi)) - th - .25 if kind == 'kiri' else float(r.H(r.t0)) - .1)
            nv = 1 if q else 3; P = np.stack([np.stack([0 * zz + xw, yb + (np.maximum(yt, yb) - yb) * k / nv, zz], -1) for k in range(nv + 1)])
            grid(m, P, V(sx, 0, 0), np.stack([P[..., 2], -P[..., 1]], -1), gable, gpal)
            plain = kind == 'kiri' and gable == 'shikkui'; hw, pj, bp = (.045, .025, 'stone') if kind == 'kiri' else (.11, .07, 'dark')
            if deco and q == 0 and D > 5 and not plain:
                for hh in ((.30, .60) if kind == 'kiri' else (.25,)):
                    y0 = yb[0] + (r.rise - yb[0]) * hh; z0 = np.interp(-y0, -yt[:len(zz) // 2 + 1], np.abs(zz[:len(zz) // 2 + 1])) - .15
                    box(m, min(xw, xw + sx * pj), y0 - hw, -abs(z0), max(xw, xw + sx * pj), y0 + hw, abs(z0), 'beam', bp)
                box(m, min(xw, xw + sx * pj), yb[0], -hw * .85, max(xw, xw + sx * pj), r.rise - th, hw * .85, 'beam', bp, grain='y')
            if deco and q < 2 and D > 7 and plain: y0 = yb[0] + (r.rise - yb[0]) * .40; box(m, min(xw, xw + sx * .07), y0 - .34, -.36, max(xw, xw + sx * .07), y0 + .34, .36, 'shikkui', gpal); [quad(m, (xw + sx * .074, y0 - .26, sx * .28), (xw + sx * .074, y0 - .26, -sx * .28), (xw + sx * .074, y0 + .26, -sx * .28), (xw + sx * .074, y0 + .26, sx * .28), 'koshi', 'dark', uv=(.1, .1, .5, .5), n=V(sx, 0, 0))]
            if deco and q < 2 and kind == 'irimoya' or (deco and q == 0 and hafu == 'white'):     # gegyo pendant
                o = np.array([(0, .12), (.30, -.02), (.42, -.28), (.22, -.36), (.14, -.62), (0, -.80), (-.14, -.62), (-.22, -.36), (-.42, -.28), (-.30, -.02)]) * (.5 + D * .045)
                pts = np.stack([np.full(len(o), xe + sx * .02), o[:, 1] + r.rise - th - .12, o[:, 0]], -1); m.add(np.vstack([pts.mean(0), pts]), V(sx, 0, 0), np.vstack([[0, 0], o]), [(0, i + 1, (i + 1) % len(o) + 1) for i in range(len(o))], 'beam', 'soot' if hafu != 'white' else 'dark')
    return m, r

def skirt(q, w, d, run, ov, pitch=.5, tile='hongawara', c=.2, lift=.35, th=.2, under='shikkui', upal='none', rafter=.5, rw=.34, rh=.36, p=6, kin=False):
    """one storey's roof skirt around a w x d body, climbing `run` metres inwards from the eave. returns mesh and height gained"""
    m = Mesh(); E = ('metal', 'gold') if kin else ('noshi', 'none'); W, D = w + 2 * ov, d + 2 * ov; r = Roof(W, D, pitch, 'yose', None, c, lift, p)
    for sd in 'ZzXx':
        _, x, tm, h = slope(m, r, sd, q, tile, tmax=run); long = sd in 'Zz'; sg = 1 if sd in 'ZX' else -1; o = D / 2 if long else W / 2; oz = np.full_like(x, o); y = r.lif(x if long else oz, oz if long else x)
        P = lambda yy, e=0.: np.stack([x, yy, (oz + e) * sg] if long else [(oz + e) * sg, yy, x], -1); n = V(0, 0, sg) if long else V(sg, 0, 0)
        grid(m, np.stack([P(y - .11), P(y + h)]), n, np.stack([np.stack([x, 0 * x + .1], -1), np.stack([x, -h], -1)]), *E); grid(m, np.stack([P(y - th - .06, -.10), P(y - .1, -.04)]), n, np.stack([np.stack([x, 0 * x + .1], -1), np.stack([x, 0 * x], -1)]), under, upal)
        if q == 0 and tile == 'hongawara':
            pc = np.arange(np.floor(-x[-1] / .3), np.ceil(x[-1] / .3)) * .3 + .15; pc = pc[np.abs(pc) < x[-1] - .15]; an = np.linspace(0, 2 * np.pi, 8)[:-1]
            for u in pc: yy = float(r.lif(u if long else o, o if long else u)); k = np.stack([u + .1 * np.cos(an), yy - .005 + .1 * np.sin(an)], -1); m.add(np.stack([k[:, 0], k[:, 1], np.full(7, (o + .03) * sg)] if long else [np.full(7, (o + .03) * sg), k[:, 1], k[:, 0]], -1), n, k, [(0, i, i + 1) for i in range(1, 6)], *E)
        if q < 2: slope(m, r, sd, q, under, tmax=min(run, ov + .3), off=-th, under=True, pal=upal)
        if q == 0 and rafter:
            for u in np.arange(-x[-1] + rafter, x[-1] - rafter * .5, rafter):
                t1 = min(ov + .1, max(.2, x[-1] - abs(u))); tt = np.array([.16, t1]); yy = r.H(tt) + r.lif(u if long else o - tt, o - tt if long else u) - th - .10; sweep(m, np.stack([np.full(2, u), yy, (o - tt) * sg] if long else [(o - tt) * sg, yy, np.full(2, u)], -1), [(-.10, .1), (-.07, -.07), (.07, -.07), (.10, .1)], under, upal)
    if q < 2:
        for sx in (-1, 1):
            for sz in (-1, 1): t = np.linspace(.12, run, {0: 7, 1: 4}[q]); pth = np.stack([(W / 2 - t) * sx, r.H(t) + r.lif(W / 2 - t, D / 2 - t) - .04, (D / 2 - t) * sz], -1); ridge(m, pth, rw, rh, q); oni(m, tuple(pth[0] + [0, -.02, 0]), tuple(unit(V(sx, 0, sz))), rw * 1.1, q)
        z = run - .16; y = float(r.H(run)) + .02; [ridge(m, np.array(k), .3, .26, 1, cap=False) for k in (((-W / 2 + z, y, D / 2 - z), (W / 2 - z, y, D / 2 - z)), ((-W / 2 + z, y, -D / 2 + z), (W / 2 - z, y, -D / 2 + z)), ((W / 2 - z, y, -D / 2 + z), (W / 2 - z, y, D / 2 - z)), ((-W / 2 + z, y, -D / 2 + z), (-W / 2 + z, y, D / 2 - z)))]
    return m, float(r.H(run)), r

def chidori(q, w, depth, pitch=.72, gold=False):
    """triangular dormer gable facing +z; front verge at z=0, running back `depth`"""
    m = Mesh(); rf, r = roof(q, depth, w, pitch, 'kiri', 'hongawara', c=.30, lift=.05, th=.18, ov=.35, ovx=.55, rw=.32, rh=.42, hafu='white', gable='shikkui', under='shikkui', upal='none', rafter=0, deco=q < 2)
    m.put(rf, 0, 0, -depth / 2, -np.pi / 2)
    if q < 2: box(m, -w * .10, r.rise * .22, -.56, w * .10, r.rise * .46, -.50, 'koshi', 'soot', faces='Z')
    if gold and q < 2: o = np.array([(0, .16), (.42, -.1), (.3, -.34), (0, -.62), (-.3, -.34), (-.42, -.1)]) * w * .13; P = np.stack([o[:, 0], o[:, 1] + r.rise - .55, np.full(len(o), .02)], -1); m.add(np.vstack([P.mean(0), P]), V(0, 0, 1), np.zeros((len(o) + 1, 2)), [(0, i + 1, (i + 1) % len(o) + 1) for i in range(len(o))], 'metal', 'gold')
    return m

def slabs(m, q, x0, x1, y0, y1, z0, z1, k=0, faces='xXzZYy', along='x', long=1.75):
    """dressed stones laid end to end, a hair's breadth between them, none the tint of its neighbour; k shifts the joints from one course to the next"""
    a0, a1 = (x0, x1) if along == 'x' else (z0, z1); n = 1 if q else max(1, int(round((a1 - a0) / long))); d = (a1 - a0) / n; e = a0 + d * np.arange(n + 1) if k % 2 == 0 or n < 2 else np.concatenate([[a0], a0 + d * (np.arange(n) + .5), [a1]])
    for i, (a, b) in enumerate(zip(e, e[1:])):
        a, b = a + .004 * (i > 0), b - .004 * (i < len(e) - 2); P = ('none', 'slab3', 'white', 'ashi', 'none', 'kinu')[(i * 5 + k * 3) % 6]
        box(m, a, y0, z0, b, y1, z1, 'ishi', P, faces) if along == 'x' else box(m, x0, y0, a, x1, y1, b, 'ishi', P, faces)
def coping(m, q, W, D, y0, y1, b=.60, out=.055):
    """the long flat stones that finish the top of a platform and stand a little proud of its face; half sizes W x D"""
    if q == 2: box(m, -W, y0, -D, W, y1, D, 'ishi', faces='xXzZY'); return
    slabs(m, q, -W - out, W + out, y0, y1, D - b, D + out, 0, 'xXZYy'); slabs(m, q, -W - out, W + out, y0, y1, -D - out, b - D, 1, 'xXzYy')
    slabs(m, q, -W - out, b - W, y0, y1, b - D, D - b, 1, 'xYy', 'z'); slabs(m, q, W - b, W + out, y0, y1, b - D, D - b, 0, 'XYy', 'z'); box(m, b - W, y0, b - D, W - b, y1 - .010, D - b, 'ishi', 'ashi', faces='Y')
def hibukuro(m, q, y0, y1, r, flag=220):
    """the fire box of a stone lantern: six stone posts, and paper behind a lattice between them"""
    if q: lathe(m, [(r, y0), (r, y1)], 6, layer='cloth', pal='ashi', flag=flag); return
    at = lambda a, k, y: V(np.cos(a) * r * k, y, np.sin(a) * r * k)
    for i in range(6):
        a = np.pi / 3 * i; A, B = at(a, 1, 0), at(a + np.pi / 3, 1, 0); n = unit(at(a + np.pi / 6, 1, 0)); p = lambda u, y, d=0.: A + (B - A) * u + n * d + V(0, y, 0); u0, u1, h0, h1 = .15, .85, y0 + .035, y1 - .030
        for c in ((p(1, y0), p(0, y0), p(0, h0), p(1, h0)), (p(1, h1), p(0, h1), p(0, y1), p(1, y1)), (p(1, h0), p(u1, h0), p(u1, h1), p(1, h1)), (p(u0, h0), p(0, h0), p(0, h1), p(u0, h1))): quad(m, *c, 'ishi', 'white', n=n)
        for c in ((p(u1, h0), p(u0, h0), p(u0, h0, -.028), p(u1, h0, -.028)), (p(u1, h1, -.028), p(u0, h1, -.028), p(u0, h1), p(u1, h1)), (p(u1, h0, -.028), p(u1, h1, -.028), p(u1, h1), p(u1, h0)), (p(u0, h0), p(u0, h1), p(u0, h1, -.028), p(u0, h0, -.028))): quad(m, *c, 'ishi', 'ashi')
        quad(m, p(u1, h0, -.026), p(u0, h0, -.026), p(u0, h1, -.026), p(u1, h1, -.026), 'cloth', 'white', n=n, flag=flag); y = (h0 + h1) / 2
        for c in ((p(.525, h0, -.020), p(.475, h0, -.020), p(.475, h1, -.020), p(.525, h1, -.020)), (p(u1, y - .005, -.020), p(u0, y - .005, -.020), p(u0, y + .005, -.020), p(u1, y + .005, -.020))): quad(m, *c, 'beam', 'dark', n=n)

def stonebase(m, w, d, h, q, y0=0., batter=.30, curve=.012, layer='ishigaki', cx=0, cz=0, corner=True, deep=1.):
    """battered stone platform whose top is w x d at y0+h, foot flares out along a fan curve"""
    n = {0: 9, 1: 5, 2: 3}[q]; y = np.linspace(-deep, h, n); s = h - y; off = batter * s + curve * s * s
    for (ax, sg) in (('z', 1), ('z', -1), ('x', 1), ('x', -1)):
        half, dep = (w / 2, d / 2) if ax == 'z' else (d / 2, w / 2); nu = max(2, int(2 * half / (3. if q == 0 else 6 if q == 1 else 14))) + 1; u = np.linspace(-1, 1, nu); A = u[None] * (half + off[:, None]); B = np.repeat((dep + off)[:, None], nu, 1) * sg; Y = np.repeat(y[:, None], nu, 1)
        P = np.stack([A + cx, Y + y0, B + cz] if ax == 'z' else [B + cx, Y + y0, A + cz], -1); g = batter + 2 * curve * s; N = np.stack([0 * A, np.repeat(g[:, None], nu, 1), 0 * A + sg] if ax == 'z' else [0 * A + sg, np.repeat(g[:, None], nu, 1), 0 * A], -1); L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(y), np.diff(off)))])
        grid(m, P, N, np.stack([A + dep * 1.7 * sg, -np.repeat(L[:, None], nu, 1)], -1), layer)
    quad(m, (cx - w / 2, y0 + h, cz + d / 2), (cx + w / 2, y0 + h, cz + d / 2), (cx + w / 2, y0 + h, cz - d / 2), (cx - w / 2, y0 + h, cz - d / 2), 'kiriishi', n=UP)
    if corner and q < 2:
        k = 0; yy = -deep
        while yy < h - .1:
            hh = min(.82, h - yy); f = lambda t: batter * (h - t) + curve * (h - t) ** 2; o0, o1 = f(yy), f(yy + hh); la, lb = (1.9, .95) if k % 2 else (.95, 1.9)
            for sx in (-1, 1):
                for sz in (-1, 1):
                    c0 = V(cx + sx * (w / 2 + o0 + .05), y0 + yy, cz + sz * (d / 2 + o0 + .05)); c1 = V(cx + sx * (w / 2 + o1 + .05), y0 + yy + hh - .03, cz + sz * (d / 2 + o1 + .05)); X, Z = V(-sx, 0, 0), V(0, 0, -sz); uv = lambda l: (k * .37 % 1, 0, k * .37 % 1 + l / 1.9 * .5, .42)
                    quad(m, c0 + X * la, c0, c1, c1 + X * la, 'kiriishi', n=V(0, .25, sz), uv=uv(la)); quad(m, c0 + Z * lb, c0, c1, c1 + Z * lb, 'kiriishi', n=V(sx, .25, 0), uv=uv(lb))
            yy += hh; k += 1
    return m

def karahafu(q, w, d, h, tile='hongawara', hafu='white', gold=True, rw=.4):
    """cusped gable projecting toward +z. origin: centre of the eave line at the front, body runs back d metres"""
    m = Mesh(); n = {0: 33, 1: 17, 2: 9}[q]; s = np.linspace(-1, 1, n); x = s * w / 2
    f = h * (np.cos(np.clip(np.abs(s) / .74, 0, 1) * np.pi) * .5 + .5) ** .85 + h * .16 * np.clip((np.abs(s) - .72) / .28, 0, 1) ** 1.6
    nx = -np.gradient(f, x); N = np.stack([nx, np.ones(n), 0 * x], -1); L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(f)))]); zz = np.linspace(.0, -d, 3)
    grid(m, np.stack([np.stack([x, f + .16, 0 * x + z], -1) for z in zz]), np.stack([N] * 3), np.stack([np.stack([0 * L - z, L], -1) for z in zz]), 'sangawara' if tile != 'hongawara' else tile)
    grid(m, np.stack([np.stack([x, f - .1, 0 * x + z], -1) for z in zz]), -np.stack([N] * 3), np.stack([np.stack([L, 0 * L + z], -1) for z in zz]), 'shikkui' if hafu == 'white' else 'planks')
    bw = .22 + .05 * h
    grid(m, np.stack([np.stack([x, f - bw, 0 * x + .02], -1), np.stack([x, f + .05, 0 * x + .02], -1)]), V(0, 0, 1), np.stack([np.stack([L, 0 * L + bw], -1), np.stack([L, 0 * L], -1)]), 'shikkui' if hafu == 'white' else 'beam', 'none' if hafu == 'white' else 'soot')
    grid(m, np.stack([np.stack([x, f + .05, 0 * x + .05], -1), np.stack([x, f + .18, 0 * x + .05], -1)]), V(0, 0, 1), np.stack([np.stack([L, 0 * L + .1], -1), np.stack([L, 0 * L], -1)]), 'noshi')
    grid(m, np.stack([np.stack([x * .94, np.minimum(f - .1, 0 * f), 0 * x - .5], -1), np.stack([x * .94, f - .08, 0 * x - .5], -1)]), V(0, 0, 1), np.stack([np.stack([x, 0 * x], -1), np.stack([x, -f], -1)]), 'shikkui' if hafu == 'white' else 'beam', 'none' if hafu == 'white' else 'dark')
    if q < 2: ridge(m, np.array([(0, h + .12, .08), (0, h + .12, -d)]), rw, rw * .9, q); oni(m, (0, h + .05, .06), (0, 0, 1), rw * 1.5, q, 'none')
    if gold and q < 2:
        o = np.array([(0, .1), (.5, -.1), (.8, -.42), (.3, -.40), (0, -.72), (-.3, -.40), (-.8, -.42), (-.5, -.1)]) * h * .55; pts = np.stack([o[:, 0], o[:, 1] + h - bw - .02, np.full(len(o), .06)], -1)
        m.add(np.vstack([pts.mean(0), pts]), V(0, 0, 1), np.vstack([[0, 0], o]), [(0, i + 1, (i + 1) % len(o) + 1) for i in range(len(o))], 'metal', 'gold')
    return m

def shachi(q, s=1., pal='gold'):
    """dolphin-fish roof finial, head down at the origin, tail up"""
    m = Mesh(); t = np.linspace(0, 1, {0: 14, 1: 8, 2: 4}[q]); x = -.42 * np.sin(t * 2.2) + .16 * t * t; y = 1.55 * t ** .85; r = .30 * np.sin(np.clip(t * .86 + .16, 0, 1) * np.pi) ** .8 + .02
    a = np.linspace(0, 2 * np.pi, {0: 9, 1: 7, 2: 5}[q])[:-1]; pr = np.stack([np.cos(a) * .62, np.sin(a)], -1); lay = 'metal' if pal == 'gold' else 'noshi'
    sweep(m, np.stack([x, y, 0 * t], -1), pr, lay, pal, closed=True, up=V(0, 0, 1), scale=r, smooth=True)
    if q < 2:
        for k, (dx, dy) in enumerate(((-.40, .40), (-.12, .56), (.24, .50), (.44, .24))):
            b = V(x[-1], y[-1], 0); e = b + V(dx, dy, 0); w = unit(V(-dy, dx, 0)) * .10; m.add([b - w * .5, b + w * .5, e, (b + e) / 2 + w * 1.2, (b + e) / 2 - w * 1.2], V(0, 0, 1), np.zeros((5, 2)), [(0, 1, 3), (0, 3, 4), (4, 3, 2)], lay, pal); m.add([b - w * .5, b + w * .5, e, (b + e) / 2 + w * 1.2, (b + e) / 2 - w * 1.2], V(0, 0, -1), np.zeros((5, 2)), [(0, 1, 3), (0, 3, 4), (4, 3, 2)], lay, pal)
        for z in (-1, 1): m.add([(.02, .35, .16 * z), (-.2, .55, .18 * z), (.42, .78, .52 * z), (.30, .40, .42 * z)], V(0, .3, z), np.zeros((4, 2)), [(0, 1, 2), (0, 2, 3)], lay, pal)
    return Mesh().put(m, sc=s)

# ---------------------------------------------------------------- walls
def dirs(a, b):
    a, b = np.asarray(a, float), np.asarray(b, float); d = unit(b - a); return a, b, d, unit(np.cross(d, UP)) * 1.

def panel(m, a, d, n, u0, u1, y0, y1, dep, layer, pal='none', uv=None, flag=0, sub=(1, 1), reveal=None, rl='beam', rp='dark'):
    """rectangle on a wall plane at depth dep (positive = outward)"""
    o = a + n * dep; P = lambda u, y: V(o[0] + d[0] * u, y, o[2] + d[2] * u)
    quad(m, P(u0, y0), P(u1, y0), P(u1, y1), P(u0, y1), layer, pal, uv=uv, sub=sub, flag=flag, n=n)
    if reveal:
        i = a; Q = lambda u, y: V(i[0] + d[0] * u, y, i[2] + d[2] * u) + n * (reveal if reveal is not True else 0.)
        quad(m, Q(u0, y0), P(u0, y0), P(u0, y1), Q(u0, y1), rl, rp, n=d); quad(m, P(u1, y0), Q(u1, y0), Q(u1, y1), P(u1, y1), rl, rp, n=-d)
        quad(m, Q(u0, y0), Q(u1, y0), P(u1, y0), P(u0, y0), rl, rp, n=UP); quad(m, P(u0, y1), P(u1, y1), Q(u1, y1), Q(u0, y1), rl, rp, n=-UP)
    return m

def bar(m, a, d, n, u0, u1, y0, y1, out, layer='beam', pal='dark', back=0., grain=None):
    """box lying on a wall plane, sticking out by `out`"""
    P = lambda u, y, k: a + d * u + V(0, y - a[1], 0) + n * k; q = lambda *p, nn: quad(m, *p, layer, pal, n=nn)
    up = (y1 - y0) > (u1 - u0) if grain is None else grain == 'y'
    c = [P(u0, y0, out), P(u1, y0, out), P(u1, y1, out), P(u0, y1, out), P(u0, y0, back), P(u1, y0, back), P(u1, y1, back), P(u0, y1, back)]
    if up: grid(m, np.array([[c[0], c[1]], [c[3], c[2]]]), n, [[(0, u0), (0, u1)], [(y1 - y0, u0), (y1 - y0, u1)]], layer, pal)
    else: q(c[0], c[1], c[2], c[3], nn=n)
    for s in ((c[4], c[0], c[3], c[7], -d), (c[1], c[5], c[6], c[2], d)): q(*(s[1:4] + s[:1] if up else s[:4]), nn=s[4])
    q(c[3], c[2], c[6], c[7], nn=UP); q(c[4], c[5], c[1], c[0], nn=-UP); return m

def boards(m, q, a, b, y0, y1, pal='ashi', out=.03, batten=.46):
    """upright weather boards under battens, from a to b"""
    a, b, d, n = dirs(a, b); L = np.linalg.norm((b - a)[[0, 2]]); o = a[0] * .71 + a[2] * .37; nu, nv = (max(1, int(round(L / 1.6))), 3) if q == 0 else (1, 1); s, t = np.linspace(0, L, nu + 1), np.linspace(y0, y1, nv + 1); a = V(a[0], y0, a[2])
    grid(m, a + n * out + d * s[None, :, None] + UP * (t - y0)[:, None, None], n, np.stack(np.broadcast_arrays((y1 - t)[:, None] + o, s[None] + o), -1), 'planks', pal)
    if q == 0 and batten: k = max(1, int(round(L / batten))); [bar(m, a, d, n, L * i / k - .018, L * i / k + .018, y0, y1, out + .020, 'planks', pal) for i in range(k + 1)]
    return m
def flank(m, q, a, b, y0, y1, cover=.5, wall='tsuchikabe', wpal='none', char=False, off=0.):
    """the side of a house, towards its neighbour: boards low down, bare wall over them, a few thin grey posts. off: how far out it stands, clear of the room inside"""
    a, b, d, n = dirs(a, b); a, b = V(a[0], y0, a[2]) + n * off, V(b[0], y0, b[2]) + n * off; L = np.linalg.norm(b - a); yb = y0 + (y1 - y0) * cover; su, sv = (max(1, int(round(L / 1.6))), max(1, int(round((y1 - yb) / 1.1)))) if q == 0 else (1, 1)
    if cover > 0: panel(m, a, d, n, 0, L, y0, yb, .03, 'shitami', sub=(su, 3 if q == 0 else 1)) if char else boards(m, q, a, b, y0, yb)
    if cover < 1:
        panel(m, a, d, n, 0, L, yb, y1, 0, wall, wpal, sub=(su, sv))
        if q < 2 and cover > 0: bar(m, a, d, n, 0, L, yb - .025, yb + .045, .075, 'planks', 'grey')
        if q == 0 and wall != 'shikkui': k = max(1, int(round(L / 1.9))); [bar(m, a, d, n, L * i / k - .038, L * i / k + .038, yb, y1, .012, 'beam', 'stone') for i in range(1, k)]; h = yb + (y1 - yb) * .52; bar(m, a, d, n, 0, L, h - .03, h + .03, .008, 'beam', 'stone')
    if q < 2: [bar(m, a, d, n, u - .055, u + .055, y0, y1, .045, 'beam', 'stone') for u in (.055, L - .055)]; off and bar(m, a, d, n, 0, L, y1 - .10, y1 + .02, .02, 'beam', 'stone', back=-off - .02)
    return m

def bays(m, q, a, b, y0, y1, spec, wall='tsuchikabe', wpal='none', post=.13, ppal='dark', dado=None, noren='accent', sill=.12, head=None, posts=True, lintel=True, mark=None, slats=None):
    """timber-framed wall from a to b (left to right seen from outside). one letter per bay:
    w plaster, b boards, k lattice, K projecting lattice, s paper screens, d doorway, D the sliding doors of a house of trade, boards low down and paper over them, o open shop, m slotted plaster window, h high window (slats: the thick plastered bars of a castle, (layer, palette)), n sea-cucumber dado, g boards over plaster, . nothing"""
    a, b, d, n = dirs(a, b); a = V(a[0], y0, a[2]); L = np.linalg.norm(b[[0, 2]] - a[[0, 2]]); w = L / len(spec); h = y1 - y0; hd = y1 if head is None else min(y1, y0 + head)
    for i, k in enumerate(spec):
        u0, u1 = i * w, (i + 1) * w; sv = max(1, int(round(h / 1.1))) if q == 0 else 1; su = max(1, int(round(w / 1.6))) if q < 2 else 1; W = lambda p0, p1, yy0=y0, yy1=y1, l=wall, pl=wpal, dp=0.: panel(m, a, d, n, p0, p1, yy0, yy1, dp, l, pl, sub=(su, sv))
        if k == '.': continue
        if k in 'wbng':
            if k == 'w': W(u0, u1)
            elif k == 'b': W(u0, u1, l='shitami', pl='none')
            elif k == 'n': W(u0, u1, y0, y0 + h * .52, 'namako', 'none', .03); W(u0, u1, y0 + h * .52, y1)
            else: W(u0, u1, y0, y0 + h * .55, 'shitami', 'none', .03); W(u0, u1, y0 + h * .55, y1)
            if k == 'w' and dado and q < 2: panel(m, a, d, n, u0, u1, y0, y0 + dado, .035, 'planks', 'dark', sub=(1, 1))
            continue
        if hd < y1 - .05: W(u0, u1, hd, y1)
        e = .02
        if k in 'ks': panel(m, a, d, n, u0, u1, y0, hd, -.06 if k == 's' else .01, 'koshi' if k == 'k' else 'shoji', uv=(e, 0, 1 - e, 1))
        elif k == 'K':
            p = .30 if q < 2 else .02; panel(m, a, d, n, u0, u1, y0 + .25, hd - .1, p, 'koshi', uv=(0, 0, 1, 1))
            if q < 2: P = lambda u, y, o: V(*(a + d * u + n * o)[[0]], y, (a + d * u + n * o)[2]); quad(m, P(u0, hd - .1, p), P(u1, hd - .1, p), P(u1, hd - .1, 0), P(u0, hd - .1, 0), 'planks', 'dark', n=UP); quad(m, P(u0, y0 + .25, 0), P(u1, y0 + .25, 0), P(u1, y0 + .25, p), P(u0, y0 + .25, p), 'planks', 'dark', n=-UP); [quad(m, P(u, y0 + .25, s0), P(u, y0 + .25, s1), P(u, hd - .1, s1), P(u, hd - .1, s0), 'koshi', uv=(.02, 0, .2, 1), n=d * sg) for u, sg, s0, s1 in ((u0, -1, 0, p), (u1, 1, p, 0))]; W(u0, u1, y0, y0 + .25)
        elif k == 'd':
            if q < 2: panel(m, a, d, n, u0, u1, y0, hd, -.55, 'koshi', 'dark', uv=(.05, .1, .95, 1), reveal=True, rl='planks')
            else: panel(m, a, d, n, u0, u1, y0, hd, -.02, 'koshi', 'dark', uv=(0, 0, 1, 1))
        elif k == 'D':
            if q < 2:
                panel(m, a, d, n, u0, u1, y0, hd, -.36, 'shoji', uv=(e, 0, 1 - e, 1), reveal=True, rl='planks'); um = (u0 + u1) / 2; yb = y0 + (hd - y0) * .30
                bar(m, a, d, n, u0, u1, y0, yb, -.335, 'planks', 'slab3', back=-.37, grain='y'); [bar(m, a, d, n, u0, u1, y - .03, y + .03, -.322, 'beam', 'tea', back=-.37) for y in (yb, hd - .09)]; [bar(m, a, d, n, u - .035, u + .035, y0, hd, -.318, 'beam', 'tea', back=-.37) for u in (u0 + .10, um, u1 - .10)]
            else: panel(m, a, d, n, u0, u1, y0, hd, -.02, 'shoji', uv=(e, 0, 1 - e, 1))
        elif k == 'o':
            if q < 2:
                panel(m, a, d, n, u0, u1, y0, hd, -1.7, 'shoji', 'tea', uv=(0, .03, 1, .72), reveal=True, rl='planks')
                bar(m, a - n * .2, d, n, u0, u1, y0, y0 + .42, 0., 'planks', 'tea', back=-1.4)
            else: panel(m, a, d, n, u0, u1, y0, hd, -.02, 'koshi', 'tea', uv=(0, 0, 1, .7))
        elif k in 'mh':
            y2, y3 = y0 + h * (.30 if k == 'm' else .45), y0 + h * (.80 if k == 'm' else .85); s0, s1 = u0 + w * .14, u1 - w * .14
            if q == 2: W(u0, u1); panel(m, a, d, n, s0, s1, y2, y3, .02, *(('koshi', 'dark') if not slats else (slats[0], 'dark')), uv=(.1, .1, .9, .7)); continue
            if slats:
                W(u0, s0); W(s1, u1); W(s0, s1, y0, y2); W(s0, s1, y3, y1); panel(m, a, d, n, s0, s1, y2, y3, -.26, 'planks', 'black' if q == 0 else 'soot', reveal=True, rl=slats[0], rp=slats[1]); nb = max(2, int(round((s1 - s0) / .27)))
                for j in range(nb if q < 2 else 0): u = s0 + (s1 - s0) * (j + .5) / nb; bar(m, a, d, n, u - .062, u + .062, y2, y3, .0, slats[0], slats[1], back=-.20 if q == 0 else -.02)
                if q == 0: bar(m, a, d, n, s0 - .05, s1 + .05, y2 - .07, y2, .06, 'planks', 'soot', back=-.05)
                continue
            W(u0, s0); W(s1, u1); W(s0, s1, y0, y2); W(s0, s1, y3, y1); panel(m, a, d, n, s0, s1, y2, y3, -.10, 'koshi', 'dark', uv=(.1, .1, .9, .7), reveal=True, rl=wall, rp=wpal)
            if q == 0:
                nb = max(3, int((s1 - s0) / .17))
                for j in range(1, nb): u = s0 + (s1 - s0) * j / nb; bar(m, a, d, n, u - .035, u + .035, y2, y3, .012, wall if k == 'm' else 'beam', wpal if k == 'm' else 'dark', back=-.09)
        if noren and k in 'dDo' and q < 2:
            nh = .62 if k in 'dD' else .48; c = 3 if q == 0 else 1
            for j in range(c):
                p0, p1 = u0 + .06 + (w - .12) * j / c + .012, u0 + .06 + (w - .12) * (j + 1) / c - .012
                for sg in (1, -1): panel(m, a, d, n * sg, p0, p1, hd - .06 - nh, hd - .06, .06 * sg, 'cloth', noren, flag=60)
                if mark and c == 3 and j == 1:                       # the sign of the house, left white in the dye
                    s_ = min(nh * .62, (p1 - p0) * .80); um, y_ = (p0 + p1) / 2, hd - .06 - nh * .54; f_ = [int(60 * (1 - (y_ + e * s_ / 2 - (hd - .06 - nh)) / nh)) for e in (-1, 1)]
                    for sg in (1, -1): P = lambda u, y: a + d * u + V(0, y - a[1], 0) + n * (.060 * sg + .030 * sg); r_ = sg * s_ / 2; quad(m, P(um - r_, y_ - s_ / 2), P(um + r_, y_ - s_ / 2), P(um + r_, y_ + s_ / 2), P(um - r_, y_ + s_ / 2), 'moji', 'daikon', uv=(mark[0] / 4 + .004, mark[1] / 4 + .004, (mark[0] + 1) / 4 - .004, (mark[1] + 1) / 4 - .004), flag=np.array([f_[0], f_[0], f_[1], f_[1]]), n=n * sg)
    if posts and q < 2:
        for i in range(len(spec) + 1): u = i * w; bar(m, a, d, n, u - post / 2, u + post / 2, y0, y1, .035 + (i in (0, len(spec))) * .01, 'beam', ppal)
        if lintel: bar(m, a, d, n, 0, L, y1 - .16, y1, .045, 'beam', ppal); (bar(m, a, d, n, 0, L, hd - .05, hd + .08, .05, 'beam', ppal) if hd < y1 - .3 else 0); bar(m, a, d, n, 0, L, y0, y0 + sill, .05, 'beam', ppal)
    return m

def body(m, q, w, d, y0, y1, S='w', N='w', E='w', W='w', cx=0, cz=0, **k):
    x0, x1, z0, z1 = cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2
    for sp, a, b in ((S, (x0, 0, z1), (x1, 0, z1)), (N, (x1, 0, z0), (x0, 0, z0)), (E, (x1, 0, z1), (x1, 0, z0)), (W, (x0, 0, z0), (x0, 0, z1))):
        if sp: bays(m, q, a, b, y0, y1, sp, **k)
    return m

def plinth(m, w, d, h, q, cx=0, cz=0, layer='kiriishi', deep=1.6, pal='none', taper=.0):
    return box(m, cx - w / 2, -deep, cz - d / 2, cx + w / 2, h, cz + d / 2, layer, pal, faces='xXzZY', taper=taper)

def pent(m, q, w, z, y, dep=1.0, tile='sangawara', pitch=.36, cx=0, posts=0, rot=0., pal='none', brackets=True):
    """lean-to eave (hisashi) hung on the wall plane z (front), eave dep metres out"""
    t = Mesh(); r = Roof(w, 2 * (dep + .02), pitch, 'kiri', c=.05); slope(t, r, 'Z', q, tile, pal=pal); th = .10; x = np.array([-w / 2, w / 2]); Z = dep + .02
    quad(t, (x[0], -th, Z), (x[1], -th, Z), (x[1], .03, Z), (x[0], .03, Z), 'noshi' if 'gawara' in tile else 'planks', pal)
    if q < 2:
        quad(t, (x[0], r.rise - th, 0), (x[1], r.rise - th, 0), (x[1], -th, Z), (x[0], -th, Z), 'planks', 'dark', n=V(0, -1, 0))
        for s in (-1, 1): t.add([(s * w / 2, -th, Z), (s * w / 2, .03, Z), (s * w / 2, r.rise + .03, 0), (s * w / 2, r.rise - th, 0)], V(s, 0, 0), np.zeros((4, 2)), [(0, 1, 2), (0, 2, 3)], 'planks', 'dark')
        if brackets and q == 0:
            for u in np.arange(-w / 2 + .25, w / 2, .91): sweep(t, [(u, r.rise - th - .05, .0), (u, -th - .04, Z - .08)], [(-.035, .05), (-.035, -.04), (.035, -.04), (.035, .05)], 'beam', 'dark')
        if posts:
            for u in np.linspace(-w / 2 + .15, w / 2 - .15, posts): box(t, u - .07, -y, Z - .28, u + .07, -th, Z - .14, 'beam', 'dark', faces='xXzZ', grain='y')
            box(t, -w / 2 + .05, -th - .16, Z - .27, w / 2 - .05, -th, Z - .15, 'beam', 'dark')
    return m.put(t, cx, y, z, rot)

def rail(m, q, pts, y, h=.85, pal='dark', layer='beam', sp=1.5, closed=False):
    """koran railing along points [(x,z)..]"""
    pts = [V(p[0], y, p[1]) for p in pts]; pts = pts + pts[:1] if closed else pts
    for a, b in zip(pts[:-1], pts[1:]):
        L = np.linalg.norm(b - a); d = unit(b - a)
        for hh, r in (((h, .06), (h * .62, .04), (h * .18, .05)) if q == 0 else ((h, .06), (h * .3, .05))): sweep(m, [a - d * (.18 if hh == h else 0) + UP * hh, b + d * (.18 if hh == h else 0) + UP * hh], [(-r, r), (-r, -r), (r, -r), (r, r)], layer, pal, closed=True)
        if q < 2:
            for u in np.linspace(0, L, max(2, int(round(L / sp)) + 1)): p = a + d * u; box(m, p[0] - .05, y, p[2] - .05, p[0] + .05, y + h + (.1 if u in (0, L) else 0), p[2] + .05, layer, pal, faces='xXzZY', grain='y')
    return m

_ao = None
def bake_ao(mesh_lods, dylib, rays=48, md=6., ground=True, occl=None):
    """writes AO into the material channel of every LOD, using the coarsest useful mesh as occluder"""
    global _ao
    if _ao is None: _ao = ctypes.CDLL(dylib).ao
    f = lambda a: np.ascontiguousarray(a, np.float32).ctypes.data_as(ctypes.POINTER(ctypes.c_float)); out = []
    for m in mesh_lods:
        P, N, U, M, T = m.arrays(); M = M.copy()
        if len(P):
            leaf = M[:, 0] == LAYER['ha']; oP, oT = (P, T[~leaf[T[:, 0]]]) if occl is None else occl                                  # a cut-out leaf shades nothing, or its whole card would
            r = np.zeros(len(P), np.float32); T32 = np.ascontiguousarray(oT, np.int32)
            _ao(f(oP), len(oP), T32.ctypes.data_as(ctypes.POINTER(ctypes.c_int)), len(oT), f(P), f(N), len(P), rays, ctypes.c_float(md), int(ground), r.ctypes.data_as(ctypes.POINTER(ctypes.c_float)))
            M[:, 2] = np.clip(r * np.where(leaf, M[:, 2], 255), 0, 255)
        out.append((P, N, U, M, T))
    return out
