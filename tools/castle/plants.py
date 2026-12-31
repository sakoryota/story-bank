"""Plants out of cut-out leaves (leaves.py). A leaf or a spray is a bent card with its picture on it, lit as a part of the round thing it grows on, dark where it leaves the ground."""
from jp import *
from leaves import HA
X_ = np.array([1., 0, 0])
def sst(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def card(m, name, at, up, side, h, n=None, w=None, bend=0., pal='none', flag=0, rows=2, foot=.42, flip=False, round_=.35):
    """the picture `name` standing on `at` (the middle of its lower edge): h metres along `up`, leaning over towards n as it rises. foot: how dark it is at the bottom"""
    x, y, cw, ch = HA[name]; w = h * cw / ch if w is None else w; up, side = unit(np.asarray(up, float)), unit(np.asarray(side, float)); n = unit(np.cross(side, up)) if n is None else unit(np.asarray(n, float)); at = np.asarray(at, float)
    t = np.linspace(0, 1, rows + 1); s = np.array([-.5, .5]); P = at + side * (s[None, :, None] * w) + up * (t[:, None, None] * h) + n * (bend * h * t ** 2)[:, None, None] - up * (.42 * abs(bend) * h * t ** 2)[:, None, None]
    T = np.gradient(P[:, 0], axis=0); F = unit(np.cross(side, T)); F = np.where((F * n).sum(1, keepdims=True) < 0, -F, F); N = unit(F[:, None] + side * (s[None, :, None] * 2 * round_) + np.array([0, .35, 0]))
    e = .006; u = (x + (e + (1 - 2 * e) * (s + .5)) * cw) / 8; u = u[::-1] if flip else u; v = (y + (1 - e - (1 - 2 * e) * t) * ch) / 8; grid(m, P, N, np.stack(np.broadcast_arrays(u[None], v[:, None]), -1), 'ha', pal, flag); m.M[-1][:, 2] = np.repeat(255 * (foot + (1 - foot) * np.minimum(1, t * 1.6)), 2); return m
def reed(m, x, z, h, g, y=0., dry=False, flag=7):
    """one cane of a reed bed for whoever stands beside it: joints, a leaf to this side and then to that, each arching over to a point"""
    lay, pal = ('straw', 'slab3') if dry else ('ha', 'kusa'); a = g.random() * 6.28; lean = g.normal(0, .055, 2); bow = g.normal(0, .06, 2); n = 4; t = np.linspace(0, 1, n + 1); at = lambda k: np.array([x + (lean[0] * k + bow[0] * k * k) * h, y + h * k, z + (lean[1] * k + bow[1] * k * k) * h]); r = .0062 * (.8 + .5 * g.random())
    def lay_on(P, N, s, foot):      # a strip of the plain green on the sheet of leaves, or of straw
        k = len(P); U = np.stack([np.where(np.arange(2)[None] > 0, 233.4, 228.6) / 512 + np.zeros((k, 1)), (276 + 46 * (np.asarray(s)[:, None] + np.zeros((1, 2)))) / 512], -1) if not dry else np.stack([np.arange(2)[None] * .03 + np.zeros((k, 1)), np.asarray(s)[:, None] * .5 + np.zeros((1, 2))], -1); grid(m, P, N, U, lay, pal, flag); m.M[-1][:, 2] = np.repeat(255 * np.asarray(foot), 2)
    C = np.stack([at(k) for k in t]); f = np.minimum(1, .30 + t * 1.15)
    for j in range(3): b, c = a + j * 2.0944, a + (j + 1) * 2.0944; q = r * (1 - .55 * t)[:, None]; o = lambda e: np.array([np.cos(e), 0, np.sin(e)]); lay_on(np.stack([C + o(c) * q, C + o(b) * q], 1), np.stack([np.tile(unit(o(c) + np.array([0, .25, 0])), (n + 1, 1)), np.tile(unit(o(b) + np.array([0, .25, 0])), (n + 1, 1))], 1), t, f)
    k, i = .20 + .10 * g.random(), 0
    while k < .985:
        e = a + (i % 2) * np.pi + g.normal(0, .38); o = np.array([np.cos(e), 0, np.sin(e)]); s = np.array([-o[2], 0, o[0]]); L = g.uniform(.36, .62) * (1.15 - .62 * abs(k - .48) * 2) * (h / 2.2) ** .5; w = .0165 * (L / .4) ** .5; up = g.uniform(.55, .95) * (.75 + .5 * k); sag = g.uniform(.55, 1.15) * (1.3 - .7 * k); b = at(k); u = np.array([0, .34, .70, 1.]); M = b + o * (L * u * (1 - .10 * u))[:, None] + np.array([0, 1, 0]) * (L * (up * u - sag * u * u))[:, None]; wd = w * np.array([.55, 1., .74, .04]); T = np.gradient(M, axis=0); F = unit(np.cross(s, T)); F = F * np.sign(F[:, 1:2] + 1e-6); N = unit(F + np.array([0, .5, 0]) + o * .25)
        lay_on(np.stack([M - s * wd[:, None], M + s * wd[:, None]], 1), np.stack([N, N], 1), .1 + .8 * u, np.minimum(1, .34 + k * .85 + .1 * u)); k += g.uniform(.066, .110) * (1.7 if dry else 1); i += 1
    return m
def clump(m, name, x, z, h, g, n=3, y=0., pal='none', flag=0, lean=.12, foot=.42, rows=2):
    """crossed pictures of a tuft that grows in one place"""
    a0 = g.random() * 3.14
    for i in range(n): a = a0 + i * np.pi / n + g.normal(0, .15); s = np.array([np.cos(a), 0, np.sin(a)]); card(m, name, (x, y - .01, z), (0, 1, 0), s, h * g.uniform(.88, 1.1), bend=g.normal(0, lean), pal=pal, flag=flag, rows=rows, foot=foot, flip=g.random() < .5)
    return m
def rosette(m, name, x, z, n, L, g, y=0., tilt=(.35, 1.1), bend=-.35, pal='none', flag=0, rows=3, foot=.40):
    """leaves out of one crown, the young ones upright in the middle and the old ones lying outwards"""
    a0 = g.random() * 6.28
    for i in range(n):
        f = (i + .5) / n; a = a0 + i * 2.39996; o = np.array([np.cos(a), 0, np.sin(a)]); q = tilt[0] + (tilt[1] - tilt[0]) * f; up = np.array([0, np.cos(q), 0]) + o * np.sin(q); s = np.array([-o[2], 0, o[0]]); n_ = np.array([0, np.sin(q), 0]) - o * np.cos(q); card(m, name, np.array([x, y, z]) + o * .02 * f, up, s, L * g.uniform(.82, 1.12) * (.72 + .28 * f), n=n_, bend=bend * (.5 + .6 * f), pal=pal, flag=flag, rows=rows, foot=foot, flip=g.random() < .5, round_=.15)
    return m
HEART = np.array([(0, -.03), (.055, -.13), (.13, -.215), (.215, -.245), (.30, -.215), (.365, -.13), (.40, -.02), (.405, .10), (.38, .22), (.33, .34), (.26, .46), (.175, .57), (.09, .67), (.035, .73), (0, .775)])
def taro(m, x, z, y, n, L, g, q=0):
    """a stool of taro: every leaf is a heart hung by its middle from the end of a long stalk, tip out and down, its edges a little wavy. L: how long a blade is"""
    k = np.linspace(0, len(HEART) - 1, (13, 11)[q]); H = np.stack([np.interp(k, np.arange(len(HEART)), HEART[:, i]) for i in (0, 1)], -1); O = np.vstack([H, H[-2:0:-1] * [-1, 1]]); O = np.vstack([O, O[:1]]); R = np.array((0, .30, .68, 1.) if q == 0 else (0, 1.)); a0 = g.random() * 6.28
    for i in range(n):
        f = (i + .5) / n; a = a0 + i * 2.39996; o = np.array([np.cos(a), 0, np.sin(a)]); s_ = np.array([-o[2], 0, o[0]]); l = L * (.62 + .46 * f) * g.uniform(.88, 1.1); h = l * g.uniform(1.15, 1.45) * (1.12 - .30 * f); out = l * (.10 + .52 * f); c = np.array([x, y, z]); top = c + o * out + UP * h
        path = [c + o * out * t ** 1.6 + UP * h * t for t in np.linspace(0, 1, (5, 3)[q])]
        for u, v, r in zip(path, path[1:], np.linspace(.017, .009, len(path) - 1)): cyl(m, u, v, r * l * 1.6, r * l * 1.45, (5, 3)[q], 'paint', 'leafy', False)
        dip = g.uniform(.45, .85) + .35 * f; w = np.cos(dip) * o - np.sin(dip) * UP; nn = np.sin(dip) * o + np.cos(dip) * UP; tw = g.normal(0, .18); side = s_ * np.cos(tw) + nn * np.sin(tw); nn = unit(np.cross(w, side)); nn = nn if nn[1] > 0 else -nn
        S, T = O[None, :, 0] * R[:, None], O[None, :, 1] * R[:, None]; ph = g.random() * 6.28; e = np.arange(O.shape[0]) / (O.shape[0] - 1) * 6.283; lift = .16 * np.abs(S) - .34 * S ** 2 - .30 * np.maximum(T, 0) ** 2 - .10 * np.maximum(-T, 0) + .020 * R[:, None] ** 3 * np.sin(5 * e + ph)[None]
        P = top + l * (S[..., None] * side + T[..., None] * w + lift[..., None] * nn); dS, dT = .16 * np.sign(S) - .68 * S, -.60 * np.maximum(T, 0) + .10 * (T < 0); N = unit(nn - dS[..., None] * side * .8 - dT[..., None] * w * .8 + .15 * UP); U = np.stack([(5.5 + S * .82) / 8, (2.765 - T * .66) / 8], -1); grid(m, P, N, U, 'ha', ('none', 'cream', 'none', 'straw')[int(g.integers(0, 4))]); m.M[-1][:, 2] = np.clip(255 * (.62 + .38 * f) * (.86 + .14 * np.repeat(R, O.shape[0])), 0, 255)
    return m
def hedge(m, L, H, D, q, seed=1, pal='none', sprays=260):
    """a hedge cut by hand: one bush beside the next, none quite as high or as thick as its neighbour, shoots standing out of the face, stems showing underneath. A length is rounded off at both ends and reaches a hand further than L, so that one grows into the next"""
    g = np.random.default_rng(seed); nx = (34, 16, 9)[q]; K = np.array([(.78, .06), (.92, .13), (.985, .30), (1., .54), (.985, .77), (.945, .90), (.85, .975), (.60, 1.), (.28, 1.004)]); K = K[[0, 2, 4, 6, 8]] if q else K; K = np.vstack([K, (K * [-1, 1])[::-1]])
    X = np.linspace(-L / 2, L / 2, nx + 1); ph = g.random(8) * 6.283; Y0 = K[:, 1] * H; Z0 = K[:, 0] * D / 2; arc = np.concatenate([[0], np.cumsum(np.hypot(np.diff(Y0), np.diff(Z0)))]); w = 2 * np.pi / L; A, S = np.meshgrid(X, arc, indexing='ij')
    d = .026 * np.sin(w * 2 * A + ph[0] + S * 2.1) + .020 * np.sin(w * 5 * A + ph[1] - S * 4.3) + .015 * np.sin(w * 9 * A + ph[2] + S * 8.) + .011 * np.sin(w * 15 * A + ph[3] - S * 13.); T = np.stack([np.gradient(Y0), np.gradient(Z0)], -1); T = unit(T); O = np.stack([0 * Y0, -T[:, 1], T[:, 0]], -1); O = np.where((O * np.stack([0 * Y0, Y0 - H * .5, Z0], -1)).sum(1, keepdims=True) < 0, -O, O)
    k = H / 1.36; win = 1 - np.exp(-((L / 2 - np.abs(A)) / (.42 * k)) ** 2); d = d * win; up = win * (.050 * np.sin(w * 3 * A + ph[4]) + .042 * np.sin(w * 5 * A + ph[5]) + .022 * np.sin(w * 8 * A + ph[6])); fat = 1 + win * (.13 * np.sin(w * 2 * A + ph[7]) + .11 * np.sin(w * 5 * A + ph[0] + np.sign(Z0)[None] * 1.7))
    P = np.stack([A, Y0[None] * (1 + up), Z0[None] * fat], -1) + O[None] * d[..., None]; dx = np.gradient(P, axis=0); dx[0] = dx[-1] = (P[1] - P[0] + P[-1] - P[-2]) / 2; N = unit(np.cross(dx, np.gradient(P, axis=1))); N = np.where((N * O[None]).sum(-1, keepdims=True) < 0, -N, N); grid(m, P, N, np.stack([A / L * 1.2 * round(L / 1.2), S], -1), 'kariha', pal)
    for s, r in ((-1, 0), (1, -1)):                          # the end of a length
        C = np.array([0, H * .52, 0]); R = np.stack([(P[r] - C * [0, 1, 0]) * [1, k, k] + C * [0, 1, 0] + [s * o * H, 0, 0] for o, k in ((0, 1.), (.045, .95), (.082, .80), (.100, .52), (.106, 0.))]); n = unit(np.cross(np.gradient(R, axis=0), np.gradient(R, axis=1)) + 1e-9); n = np.where((n * (R - R[0].mean(0) + [s * .3, 0, 0])).sum(-1, keepdims=True) < 0, -n, n); n[-1] = [s, 0, 0]; far = np.concatenate([0 * S[:1], np.cumsum(np.linalg.norm(np.diff(R[:3], axis=0), axis=-1), 0)]); grid(m, R[:3], n[:3], np.stack([A[r] / L * 1.2 * round(L / 1.2) + s * far, np.repeat(S[:1], 3, 0)], -1), 'kariha', pal); grid(m, R[2:], n[2:], R[2:, :, [2, 1]], 'kariha', pal)      # the leaves of the face run on round the corner
    if q < 2: [cyl(m, (x + g.normal(0, .05), -.25, g.normal(0, .05)), (x, H * .16, 0), .017, None, 4, 'beam', 'dark', False) for x in np.arange(-L / 2 + .2, L / 2, .42 if q == 0 else .84)]
    for i in range((sprays, sprays // 3, 0)[q]):
        s = g.random() ** .85 * arc[-1] if i % 3 else g.uniform(.30, .70) * arc[-1]; x = g.uniform(-L / 2 + .03, L / 2 - .03); f = np.interp(s, arc, np.arange(len(K))); j = min(int(f), len(K) - 2); k = f - j; i0 = int((x + L / 2) / L * nx); p = P[i0, j] * (1 - k) + P[i0, j + 1] * k; p[0] = x; n = unit(N[i0, j] * (1 - k) + N[i0, j + 1] * k); u = unit(np.array([0, 1., 0]) - n * n[1] + 1e-3 * X_); r = g.normal(0, .7); up = unit(u * np.cos(r) + X_ * np.sin(r) + n * g.uniform(.25, .95)); side = np.cross(up, n); h = g.uniform(.17, .30) * (1 if q == 0 else 1.7)
        card(m, 'young' if g.random() < .16 else 'sprig', p - n * .035 - up * h * .20, up, side, h, n=n, bend=g.uniform(-.1, .15), pal=pal, flag=2, rows=1, foot=.62, flip=g.random() < .5, round_=.2)
    if q == 0:
        for i in range(12): x, z = g.uniform(-L / 2 + .1, L / 2 - .1), (D / 2 - .10 + .07 * g.random()) * (1 if i % 2 else -1); clump(m, 'kusa', x, z, g.uniform(.09, .17), g, 2, pal='kusa', flag=4, rows=1, foot=.75)      # weeds where no broom gets in
    return m
def soil(m, q, W, D, rows, seed=1, high=.21, pal='fish'):
    """hoed earth: ridges along x, clods on them, the border run out under the grass. Returns how high it is at (x, z)"""
    g = np.random.default_rng(seed); p = g.random(12) * 6.283; pitch = D / rows
    def top(x, z):
        z = z + .045 * np.sin(x * 1.1 + p[0]) + .022 * np.sin(x * 2.7 + p[1]); k = .5 - .5 * np.cos(2 * np.pi * (z + D / 2) / pitch); w = 1 - sst(D / 2 - .10, D / 2 + .22, np.abs(z)); e = 1 - sst(W / 2 - .75, W / 2 - .15, np.abs(x) + .10 * np.sin(np.floor((z + D / 2) / pitch) * 2.4 + p[2])); return (high * sst(.06, .86, k) * e * (.90 + .10 * np.sin(x * .9 + p[3])) + .035) * w - .05 * (1 - w)
    rough = lambda x, z: .011 * np.sin(x * 17 + p[4] + 2 * np.sin(z * 9)) * np.sin(z * 23 + p[5]) + .009 * np.sin(x * 31 + z * 13 + p[6]) + .007 * np.sin(z * 47 - x * 22 + p[7])
    nx, nz = ((70, 10 * rows), (14, 4 * rows), (3, 2 * rows))[q]; X, Z = np.meshgrid(np.linspace(-W / 2 - .15, W / 2 + .15, nx + 1), np.linspace(-D / 2 - .25, D / 2 + .25, nz + 1), indexing='ij'); Y = top(X, Z) + (rough(X, Z) if q == 0 else 0); R = np.stack([X, Y, Z], -1); N = unit(np.cross(np.gradient(R, axis=1), np.gradient(R, axis=0))); grid(m, R, np.where(N[..., 1:2] < 0, -N, N), np.stack([X, Z], -1), 'doma', pal)
    if q == 0:
        for i in range(90):                                    # clods the hoe has turned up
            x, z, r = g.uniform(-W / 2, W / 2), g.uniform(-D / 2, D / 2), .022 + .040 * g.random() ** 2; a = np.linspace(0, 2 * np.pi, 6)[:-1] + g.random(5) * .7; K = np.array([[np.cos(b) * r * g.uniform(.8, 1.25), 0, np.sin(b) * r * g.uniform(.8, 1.2)] for b in a]); c = np.array([x, top(x, z) - .005, z]); tip = c + np.array([g.normal(0, .3) * r, r * g.uniform(.6, 1.1), g.normal(0, .3) * r]); V_ = np.vstack([c + K, tip[None]]); m.add(V_, unit(V_ - c + np.array([0, .3 * r, 0])), V_[:, [0, 2]], [(j, (j + 1) % 5, 5) for j in range(5)], 'doma', pal)
    return top
CROP = dict(daikon=(.42, 9, .36, (.30, 1.18)), kabu=(.34, 7, .28, (.25, 1.05)), aona=(.36, 9, .27, (.20, 1.15)), negi=(.17, 3, .56, .10), satoimo=(.74, 6, .40, (.10, .62)), nanohana=(.22, 3, .72, .12))      # how far apart, how many leaves, how long, how far they lean
def field(m, q, W, D, crops, seed=1):
    """a kitchen garden: one crop to a ridge"""
    g = np.random.default_rng(seed); n = len(crops); top = soil(m, q, W, D, n, seed)
    for j, c in enumerate(crops):
        z0 = -D / 2 + (j + .5) * D / n; step, k, L, lean = CROP[c]
        if q == 2: box(m, -W / 2 + .5, .12, z0 - .20, W / 2 - .5, .14 + L * .62, z0 + .20, 'kariha', 'none', faces='xXzZY', taper=.05); continue
        for i, x in enumerate(np.arange(-W / 2 + .62, W / 2 - .55, step)):
            g = np.random.default_rng((seed, j, i))                          # every plant its own dice, so that it stands in the same place and the same way however far off it is drawn: from there come the shadows too
            if g.random() < .05: continue
            x += g.normal(0, .06) * step; z = z0 - .045 * np.sin(x * 1.1) + g.normal(0, .025); y = float(top(x, z)) - .015; s = g.uniform(.74, 1.14) * (1 if q == 0 or c == 'satoimo' else 1.10)
            if c == 'satoimo': taro(m, x, z, y, k - int(g.integers(0, 2)), L * s, g, q)
            elif isinstance(lean, tuple): rosette(m, c, x, z, k if q == 0 else max(3, k // 2), L * s, g, y, lean, -.35 if c != 'satoimo' else .30, rows=3 if q == 0 and L > .3 else 2 if q == 0 else 1, foot=.36, flag=3)
            else: clump(m, c, x, z, L * s, g, k if q == 0 else 2, y, flag=5, lean=lean, rows=2 if q == 0 else 1, foot=.40)
            if q == 0 and c == 'daikon': lathe(m, [(.036, -.04), (.043, .045), (.030, .070)], 7, (x, y, z), 'paint', 'daikon')
            if q == 0 and c == 'kabu': lathe(m, [(.040, -.02), (.062, .030), (.045, .065), (.012, .075)], 8, (x, y, z), 'paint', 'daikon')
    g = np.random.default_rng(seed + 77)
    if q == 0:
        for i in range(34): x, z = g.uniform(-W / 2, W / 2), -D / 2 + (g.integers(0, n + 1)) * D / n + g.normal(0, .06); clump(m, 'zasso' if i % 3 else 'kusa', x, z, g.uniform(.08, .17), g, 2, float(top(x, z)), pal='kusa', flag=3, rows=1)
        for i in range(46): e = g.random() < .5; x, z = (g.uniform(-W / 2, W / 2), (D / 2 + .16 + .16 * g.random()) * (1 if i % 2 else -1)) if e else ((W / 2 + .10 + .16 * g.random()) * (1 if i % 2 else -1), g.uniform(-D / 2, D / 2)); clump(m, 'kusa' if i % 4 else 'zasso', x, z, g.uniform(.14, .30), g, 2, .0, pal='kusa', flag=5, rows=1)
    return m
