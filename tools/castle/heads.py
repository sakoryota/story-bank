"""The heads of the people. They are not sculpted here: they are MakeHuman's base head and its shapes, measured on living people and given away under CC0 (assets/castle/CREDITS.md), with its photographs of skin.
Every face of the town is one of PEOPLE, a short list of traits. All of them are the same mesh, so that a face is nothing but how far each point lies from where the plain head of its kind has it:
  heads.npz               the plain heads of a man, a woman and a child: what the figures are built with (faces.py). With this file nobody needs MakeHuman to build a model
  assets/castle/kao.bin.gz  every person's own face, and what blinking, speaking and smiling do to a head, as a picture of numbers the shader reads (js/castle/folk.js)
  face_*, mayu, hige      pictures: skins on one layout, and brows, lashes and beards hair by hair
usage: heads.py <makehuman/data> <folder with brows/ and skin/> <folder for the png>        then encode_tex.sh <folder for the png> ../../assets/castle/tex 512
Local frame: metres, origin at the middle of the head, +z is the face, the wearer's left is +x. MakeHuman's own unit is a decimetre, y up, z forward."""
import sys, os, gzip, json, functools, numpy as np
from people import PEOPLE, KINDS, SKINS, BROWS, CLASSES, mix
HERE = os.path.dirname(os.path.abspath(__file__))
def unit(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
def sst(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
bell = lambda x, s: np.exp(-(x / s) ** 2)
# ------------------------------------------------------------------------------------------------ reading MakeHuman's files
def obj(p):
    V, T, F, FT, G = [], [], [], [], []; g = ''
    for l in open(p, encoding='utf8', errors='replace'):
        w = l.split()
        if not w: continue
        if w[0] == 'v': V.append([float(x) for x in w[1:4]])
        elif w[0] == 'vt': T.append([float(x) for x in w[1:3]])
        elif w[0] == 'g': g = w[1] if len(w) > 1 else ''
        elif w[0] == 'f': q = [[int(y) if y else 0 for y in x.split('/')] for x in w[1:]]; F.append([x[0] - 1 for x in q]); FT.append([x[1] - 1 for x in q]); G.append(g)
    return np.array(V), np.array(T), F, FT, np.array(G)
@functools.lru_cache(None)
def target(name): L = [w for w in (l.split() for l in open(f'{MH}/targets/{name}.target', encoding='utf8', errors='replace')) if len(w) == 4 and w[0][0] != '#']; return np.array([int(w[0]) for w in L], int), np.array([[float(x) for x in w[1:]] for w in L]).reshape(-1, 3)
def shape(V, how):
    V = V.copy()
    for n, k in how.items(): i, d = target(n); np.add.at(V, i, d * k)
    return V
@functools.lru_cache(None)
def clo(p):
    """what is worn: every point is held by three points of the body, and stands off from them by a little that grows with the body"""
    H, S, on = [], {}, False
    for l in open(p, encoding='utf8', errors='replace'):
        w = l.split()
        if not w or w[0][0] == '#': continue
        if w[0] in ('x_scale', 'y_scale', 'z_scale'): S['xyz'.index(w[0][0])] = int(w[1]), int(w[2]), float(w[3])
        elif w[0] == 'verts': on = True
        elif on and w[0].isdigit() and len(w) in (1, 9): H.append([int(w[0])] * 3 + [1., 0, 0, 0, 0, 0] if len(w) == 1 else [float(x) for x in w])
        elif not w[0].isdigit(): on = False
    H = np.array(H, float); return H[:, :3].astype(int), H[:, 3:6], H[:, 6:9], S
def put(p, V): I, W, D, S = clo(p); s = np.array([abs(V[S[k][0], k] - V[S[k][1], k]) / S[k][2] if k in S else 1. for k in range(3)]); return (V[I] * W[..., None]).sum(1) + D * s
# ------------------------------------------------------------------------------------------------ one smooth skin
class Limit:
    """where the points of a net of quads end up when it is made finer without end (Catmull and Clark), and which way the surface faces there (Halstead, Kass and DeRose)"""
    def __init__(s, Q, on):
        at = {}
        for q in Q:
            for i in range(4): at.setdefault(q[i], []).append((q[(i + 1) % 4], q[(i + 2) % 4], q[(i + 3) % 4]))
        s.by = {}; s.open = []
        for v in on:
            a = at[v]; nxt = {x[0]: x for x in a}; e, f, c = [], [], a[0]
            while c is not None and len(e) < len(a): e.append(c[0]); f.append(c[1]); c = nxt.get(c[2])
            if c is a[0] and len(e) == len(a): s.by.setdefault(len(a), []).append((v, e, f))
            else: s.open.append(v)
        s.by = {n: (np.array([x[0] for x in L]), np.array([x[1] for x in L]), np.array([x[2] for x in L])) for n, L in s.by.items()}
    def __call__(s, V):
        P, N = V.copy(), np.zeros_like(V)
        for n, (v, e, f) in s.by.items():
            E, F = V[e], V[f]; P[v] = (n * n * V[v] + 4 * E.sum(1) + F.sum(1)) / (n * (n + 5)); a = 2 * np.pi * np.arange(n) / n; A = 1 + np.cos(2 * np.pi / n) + np.cos(np.pi / n) * np.sqrt(2 * (9 + np.cos(2 * np.pi / n)))
            t = [(E * (A * g(a))[None, :, None]).sum(1) + (F * (g(a) + g(a + 2 * np.pi / n))[None, :, None]).sum(1) for g in (np.cos, np.sin)]; N[v] = unit(np.cross(*t))
        return P, N
# ------------------------------------------------------------------------------------------------ the layout of the skin
SIZE = 512
def warp(knots, x):
    """a smooth stretching of a line: knots are (from, how many pixels of the picture a pixel of the photograph gets from there on)"""
    q = np.arange(knots[0][0], knots[-1][0] + 1.); k = np.array(knots, float); s = k[np.clip(np.searchsorted(k[:, 0], q, side='right') - 1, 0, len(k) - 2), 1]; g = np.exp(-(np.arange(-45, 46) / 18.) ** 2 / 2); s = np.convolve(np.pad(s, 45, mode='edge'), g / g.sum(), 'valid'); c = np.concatenate([[0], np.cumsum((s[1:] + s[:-1]) / 2)]); return np.interp(x, q, c) if x is not None else (q, c)
ALONG = (1300, .10), (1462, .46), (1552, .96), (1975, .78), (2048, 0)                          # from the crown over brow and mouth down to the throat, in pixels of the photograph
ASIDE = (0, .81), (225, .46), (335, .068), (700, 0)                                            # from the middle of the face round to the back
def place(t, vc):
    """photograph (u, v) -> picture, both 0..1, v upwards. What makes the front of a face takes most of it"""
    x = warp(ALONG, t[:, 0] * 2048) + 3.; w = (t[:, 1] - vc) * 2048; return np.stack([x / SIZE, .5 + np.sign(w) * warp(ASIDE, np.abs(w)) / SIZE], 1)
def unplace(p, vc):
    q, c = warp(ALONG, None); w = (p[..., 1] - .5) * SIZE; r, d = warp(ASIDE, None); return np.stack([np.interp(p[..., 0] * SIZE - 3., c, q) / 2048, vc + np.sign(w) * np.interp(np.abs(w), d, r) / 2048], -1)
MOUTH = (461 / SIZE, 410 / SIZE), (508 / SIZE, 506 / SIZE); RIM = (484 / SIZE, 54 / SIZE)       # the inside of the mouth, and the wet edge of the lids, in the corners that are left over
# ------------------------------------------------------------------------------------------------ the mesh
class Head:
    """which parts of the body make a head, how its corners are numbered, and where they lie on the picture. id: the point a corner belongs to; every point has one row in kao.bin.gz"""
    def __init__(s):
        s.V, T, F, FT, G = obj(MH + '/3dobjs/base.obj'); body = [k for k in range(len(F)) if G[k] == 'body']; s.balls = [np.unique([F[k] for k in np.flatnonzero(G == f'helper-{g}-eye')]) for g in 'lr']; s.Q = np.array([F[k] for k in body]); s.QT = np.array([FT[k] for k in body]); c, m = T[s.QT].mean(1), s.V[s.Q].mean(1); up = (m[:, 1] > 5.6) & (np.abs(m[:, 0]) < 1.6)
        isl = up & (c[:, 0] > .62) & (c[:, 1] > .145); mouth = up & (c[:, 0] > .73) & (c[:, 1] < .14); sock = up & (c[:, 0] < .17) & (c[:, 1] > .53) & (c[:, 1] < .65); s.vc = np.median(T[np.unique(s.QT[isl][np.abs(s.V[s.Q[isl]][..., 0]) < 1e-4]), 1])
        # of the sockets only the wet edge of the lids is kept, of the mouth all but its depth
        near = lambda f, seed, n: functools.reduce(lambda on, _: np.isin(np.arange(len(s.V)), s.Q[f & on[s.Q].any(1)]) | on, range(n), np.isin(np.arange(len(s.V)), np.unique(s.Q[seed]))); lid = near(sock, isl, 2); lips = near(mouth, isl, 9); sock &= lid[s.Q].all(1); mouth &= lips[s.Q].all(1)
        s.neck = up & ~isl & ~mouth & ~sock & (c[:, 0] < .62) & (c[:, 1] > .8); s.isl, s.mouth, s.sock = isl, mouth, sock; global BODY; BODY = np.unique(s.Q[isl]); f = np.concatenate([np.flatnonzero(k) for k in (isl, mouth, sock)]); part = np.concatenate([np.full(k.sum(), i) for i, k in enumerate((isl, mouth, sock))])
        s.on = np.unique(s.Q[f]); s.limit = Limit(s.Q, np.unique(s.Q[np.isin(s.Q, s.on).any(1)])); key = np.stack([s.Q[f].ravel(), s.QT[f].ravel(), np.repeat(part, 4)], 1); u, inv = np.unique(key, axis=0, return_inverse=True); q = inv.reshape(-1, 4)
        uv = place(T[u[:, 1]], s.vc); t = T[u[:, 1]]; a = T[np.unique(s.QT[mouth])]; lo, hi = a.min(0), a.max(0); uv[u[:, 2] == 1] = (np.array(MOUTH[0]) + (t - lo) / (hi - lo) * (np.array(MOUTH[1]) - MOUTH[0]))[u[:, 2] == 1]; uv[u[:, 2] == 2] = RIM; s.part = u[:, 2]
        s.vert = u[:, 0]; s.uv = uv; s.quads = q; s.sizes = [len(s.on)]
        # the mouth is closed at the back, where the light does not get to
        e = np.sort(np.concatenate([s.Q[mouth][:, [i, (i + 1) % 4]] for i in range(4)]), 1); e, n = np.unique(np.concatenate([e, np.sort(np.concatenate([s.Q[isl][:, [i, (i + 1) % 4]] for i in range(4)]), 1)]), axis=0, return_counts=True); m_ = np.unique(s.Q[mouth]); s.back = e[(n == 1) & np.isin(e, m_).all(1)]
        s.ear = [np.unique(s.Q[isl & (np.hypot(c[:, 0] - .8446, c[:, 1] - (s.vc + g * .1419)) < .0262)]) for g in (1, -1)]
        e = np.sort(np.concatenate([s.Q[isl][:, [i, (i + 1) % 4]] for i in range(4)]), 1); e, n = np.unique(e, axis=0, return_counts=True); lone = e[n == 1]; far = lone[~np.isin(lone, s.Q[mouth | sock]).any(1)]; s.ring = np.unique(far)
BALL = [(0., 1)] + [(a, 18) for a in (13., 27., 42., 58., 76.)]                                    # the rings of an eyeball, in degrees from its middle, and how many points each has
def ball():
    """directions and triangles of the part of an eyeball that can be seen"""
    D, T, k = [(0, 0, 1)], [], 1
    for (a, n), (b, _) in zip(BALL[1:], BALL): h = 2 * np.pi * np.arange(n) / n; a = np.radians(a); D += list(np.stack([np.sin(a) * np.cos(h), np.sin(a) * np.sin(h), np.cos(a) * np.ones(n)], 1)); T += [(0, k + i, k + (i + 1) % n) for i in range(n)] if b == 0 else [t for i in range(n) for t in ((k - n + i, k + i, k + (i + 1) % n), (k - n + i, k + (i + 1) % n, k - n + (i + 1) % n))]; k += n
    return np.array(D, float), np.array(T)
TOOTH = 13, 4                                                                                     # the upper row: corners along it and down it
SEAT = dict(m=(-.1118, .1160, -.0160, .945), f=(-.1015, .1150, -.0159, .950), k=(-.0915, .1150, -.0108, .985))      # where chin and crown lie, the middle between brow and nape, z, and how much narrower than the measured heads these are: under so much hair a skull of true breadth looks squat
def seat(kind, V, by=None):
    """from MakeHuman's decimetres to a head of the game. by: the plain head, whose size and place everybody of that kind is given"""
    by = V if by is None else by; chin, top, mid, slim = SEAT[kind]; y = by[780, 1]; P = by[BODY[by[BODY, 1] > y + 1e-6]]; s = (top - chin) / (P[:, 1].max() - y); skull = P[P[:, 1] > by[3750, 1] - .2]; z = mid - (by[3750, 2] + skull[:, 2].min()) / 2 * s; return V * s * [slim, 1, 1] + [0, chin - y * s, z], s
LIFT = .006                                                                                       # the hair of the town is drawn round ears that sit so much higher than these
def lipped(H, V):
    """the lips of the photographed heads stand a little apart: closed, the two meet in one line. what lies next to it follows half way"""
    L = np.unique(np.intersect1d(H.Q[H.isl], H.Q[H.mouth])); f = H.isl | H.mouth; E = np.concatenate([H.Q[f][:, [i, (i + 1) % 4]] for i in range(4)]); mid = V[L, 1].mean(); x = V[L, 0]; o = np.argsort(x); m = np.polyval(np.polyfit(x[o], V[L[o], 1], 6), x); up = V[L, 1] > m; line = (np.interp(x, x[up][np.argsort(x[up])], V[L[up], 1][np.argsort(x[up])]) + np.interp(x, x[~up][np.argsort(x[~up])], V[L[~up], 1][np.argsort(x[~up])])) / 2; D = np.zeros(len(V)); D[L] = line - V[L, 1]; n = np.zeros(len(V)); s = np.zeros(len(V)); on = np.zeros(len(V), bool); on[L] = True
    k = on[E[:, 0]] & ~on[E[:, 1]]; np.add.at(s, E[k, 1], D[E[k, 0]]); np.add.at(n, E[k, 1], 1); k = on[E[:, 1]] & ~on[E[:, 0]]; np.add.at(s, E[k, 0], D[E[k, 1]]); np.add.at(n, E[k, 0], 1); D = np.where(n > 0, .55 * s / np.maximum(n, 1), D); return V + D[:, None] * [0, 1, 0]
def own(P, ring):
    """how much of a face is its own: all of it from the brow to the chin; nothing of the skull, which every head has in common so that hair and hats fit it, of the ears, and of the edge where the neck begins"""
    x, y, z = P.T; q = np.sqrt(((P[:, None] - P[ring][None]) ** 2).sum(-1)).min(1) if len(ring) else np.full(len(P), 1.); z0 = np.interp(y, [-.090, -.045, -.010], [-.016, -.006, .014]); return sst(.080, .046, y) * sst(z0 - .016, z0 + .022, z) * sst(.004, .034, q)
def moved(A, B, w):
    """the turn, size and shift that bring A onto B, as far as the points of weight w go"""
    w = w / w.sum(); a, b = (w[:, None] * A).sum(0), (w[:, None] * B).sum(0); U, S, Vt = np.linalg.svd((w[:, None] * (A - a)).T @ (B - b)); d = np.array([1, 1, np.sign(np.linalg.det(U @ Vt))]); R = (U * d) @ Vt; s = (S * d).sum() / (w[:, None] * (A - a) ** 2).sum(); return lambda X: (X - a) @ R * s + b
EXPRESS = dict(shut={'eye-left-closure': 1, 'eye-right-closure': 1}, open={'mouth-open': .38, 'mouth-parling': .34}, smile={'mouth-corner-puller': .75, 'mouth-elevation': .10}, up={'eyebrows-left-up': .8, 'eyebrows-right-up': .8, 'eyebrows-left-inner-up': .3, 'eyebrows-right-inner-up': .3}, frown={'eyebrows-left-down': .9, 'eyebrows-right-down': .9})
class Kind:
    """the plain head of a man, a woman or a child, and how far everybody of that kind is from it"""
    def __init__(s, H, k):
        s.H, s.k = H, k; on = H.on; q = np.unique(H.Q[H.isl]); w = np.zeros(len(H.V)); w[q] = 1; by = shape(H.V, mix(**KINDS[k])); V0, s.size = seat(k, by); V0 = lipped(H, V0); s.mask = np.zeros(len(V0)); s.mask[on] = own(V0[on], np.searchsorted(on, H.ring))
        w[q] = np.where((s.mask[q] < .6) & (V0[q, 1] > -.030), 1., .3); w[np.concatenate(H.ear)] = 0; near = q[np.abs(V0[q, 0]) > .03]; up = np.zeros((len(V0), 3)); d = np.sqrt(((V0[near][:, None] - V0[np.concatenate(H.ear)][None]) ** 2).sum(-1)).min(1); up[near, 1] = LIFT * np.exp(-(d / .013) ** 2)
        s.C, s.eyes, s.lash = {}, {}, {}
        for n, p in PEOPLE.items():
            if p['kind'] != k: continue
            V = shape(H.V, mix(**p['who'])); V, _ = seat(k, V, by); X = lipped(H, moved(V, V0, w)(V)); s.C[n] = V0 + s.mask[:, None] * (X - V0) + up; s.eyes[n] = s.balls(X); s.lash[n] = put(LASH, X)
        m = lambda d: sum(d.values()) / len(d); s.A = m(s.C); s.eye, s.las = m(s.eyes), m(s.lash); s.base = s.points(s.A, s.eye, s.las)
    def balls(s, X): return np.array([((X[b].max(0) + X[b].min(0)) / 2, (X[b].max(0) - X[b].min(0)) / 2) for b in s.H.balls])                          # middle and half-axes, left and right
    def points(s, V, eye, lash):
        """every point of a head in the order of kao.bin.gz: skin, the back of the mouth, eyeballs, lashes, teeth"""
        H = s.H; P, N = H.limit(V); D, _ = ball(); E = np.concatenate([c + r * D for c, r in eye]); EN = np.concatenate([unit(D / r) for c, r in eye]); L = lash; LN = unit(L - np.where(L[:, :1] > 0, eye[0, 0], eye[1, 0])); b = np.unique(H.back); m = P[b].mean(0) - [0, 0, .024]      # deep enough for the teeth to stand before it
        a, h = np.meshgrid(np.linspace(-1.12, 1.12, TOOTH[0]), np.linspace(0, 1, TOOTH[1])); up, w = P[BRIM], abs(P[CORNER, 0]) * .86; z = up[2] - .0042 - (1 - np.cos(a)) * w * 1.05; T = np.stack([np.sin(a) * w, up[1] + .0060 - .0098 * h + .0012 * a ** 2, z + .0010 * np.sin(np.pi * h)], -1).reshape(-1, 3); TN = unit(np.stack([np.sin(a), 0 * a, np.cos(a)], -1)).reshape(-1, 3)
        return np.concatenate([P[H.on], m[None], E, L, T]), np.concatenate([N[H.on], [[0, 0, 1.]], EN, LN, TN])
    def person(s, n): return s.points(s.C[n], s.eyes[n], s.lash[n])
    def express(s, how):
        """what a stir of the face does to the plain head: a shape made for this age and sex if there is one"""
        V = s.A.copy(); k = s.size
        for n, w in how.items(): i, d = target('expression/units/asian/' + n); np.add.at(V, i, d * w * k)
        return s.points(V, s.eye, put(LASH, V) + s.las - put(LASH, s.A))
UPPER, LOWER, BRIM, CORNER = 466, 495, 520, 0                                                                # the middle of the upper lip and of the lower one, and where the upper one ends: teeth stand behind that brim and reach 4 mm below it, which shows when a mouth opens; the corner of the mouth is looked for in main
def frame(n): x = np.stack([n[:, 2], 0 * n[:, 0], -n[:, 0]], 1); l = np.linalg.norm(x, axis=1, keepdims=True); x = np.where(l > 1e-3, x / np.maximum(l, 1e-3), [[1., 0, 0]]); return x, np.cross(n, x)
def told(P, N, P0, N0):
    """the numbers for one row: how far each point lies from the plain head, in steps of 2 micrometres, and how its normal leans, as two signed bytes, finest near 0. The normal of the plain head is the one the graphics card has (pack.py keeps it in signed bytes)"""
    n = unit(np.round(N0 * 127) / 127); x, y = frame(n); d = unit(N); c = np.maximum((d * n).sum(1), .2); a = np.stack([(d * x).sum(1), (d * y).sum(1)], 1) / c[:, None]; b = np.round(np.sign(a) * np.sqrt(np.clip(np.abs(a) / 1.5, 0, 1)) * 127).astype(int); return np.concatenate([np.clip(np.round((P - P0) / 2e-6), -32767, 32767).astype(np.int16), ((b[:, 0] & 255) | (b[:, 1] & 255) << 8).astype(np.uint16).view(np.int16)[:, None]], 1)
# ------------------------------------------------------------------------------------------------ pictures
def read(p):
    import OpenImageIO as oiio; return np.asarray(oiio.ImageBuf(p).get_pixels(oiio.FLOAT), np.float32)
def raster(uv, T, A, S):
    """what the corners carry (A), spread over a picture of S x S pixels. uv: 0..1, v upwards. gives the picture and where there is something"""
    out = np.zeros((S, S, A.shape[1]), np.float32); hit = np.zeros((S, S), bool); q = np.stack([uv[:, 0] * S - .5, (1 - uv[:, 1]) * S - .5], 1)
    for t in T:
        p = q[t]; lo, hi = np.maximum(np.floor(p.min(0) - .01).astype(int), 0), np.minimum(np.ceil(p.max(0) + .01).astype(int), S - 1); d = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
        if abs(d) < 1e-9 or (hi < lo).any(): continue
        x, y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); b = ((x - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (y - p[0, 1])) / d; c = ((p[1, 0] - p[0, 0]) * (y - p[0, 1]) - (x - p[0, 0]) * (p[1, 1] - p[0, 1])) / d; a = 1 - b - c; k = (a > -.02) & (b > -.02) & (c > -.02)
        if k.any(): out[y[k], x[k]] = a[k][:, None] * A[t[0]] + b[k][:, None] * A[t[1]] + c[k][:, None] * A[t[2]]; hit[y[k], x[k]] = True
    return out, hit
def spread(a, hit, n=400):
    """what lies beside the pieces takes the colour of the nearest of them, so that no edge shows when the picture is seen small"""
    a, hit = a.copy(), hit.copy()
    for _ in range(n):
        if hit.all(): break
        s, k = np.zeros_like(a), np.zeros(hit.shape, np.float32)
        for d in ((0, 1), (0, -1), (1, 0), (-1, 0)): h = np.roll(hit, d, (0, 1)); s += np.where(h[..., None], np.roll(a, d, (0, 1)), 0); k += h
        new = ~hit & (k > 0); a[new] = s[new] / k[new][:, None]; hit |= new
    return a
def soft(a, s):
    """a gaussian blur that does not reach round the edges"""
    n = int(3 * s + 1); g = np.exp(-(np.arange(-n, n + 1) / s) ** 2 / 2); g /= g.sum(); b = a if a.ndim == 3 else a[..., None]
    for ax in (0, 1): b = np.stack([np.apply_along_axis(lambda v: np.convolve(np.pad(v, n, mode='edge'), g, 'valid'), ax, b[..., i]) for i in range(b.shape[2])], -1)
    return b.reshape(a.shape).astype(np.float32)
def look(img, uv):
    """the photograph at uv, between its pixels"""
    h, w = img.shape[:2]; x, y = np.clip(uv[..., 0] * w - .5, 0, w - 1.001), np.clip((1 - uv[..., 1]) * h - .5, 0, h - 1.001); i, j = x.astype(int), y.astype(int); a, b = (x - i)[..., None], (y - j)[..., None]; return (img[j, i] * (1 - a) + img[j, i + 1] * a) * (1 - b) + (img[j + 1, i] * (1 - a) + img[j + 1, i + 1] * a) * b
# ------------------------------------------------------------------------------------------------ what the figures are built with, and what the shader reads
def rays(A, T, O, D, cells):
    """how far from O along D the outermost of the triangles T lies, 0 where there is none. O, D: rows x columns x 3; cells: a triangle's corners -> which rows and columns its rays lie between (some twice, where columns go round)"""
    out = np.zeros(D.shape[:2]); X = A[T]
    for t, (r0, r1, c0, c1) in ((X[i], q) for i, L in enumerate(map(cells, X)) for q in L):
        if r1 < r0 or c1 < c0: continue
        o, d = O[r0:r1 + 1, c0:c1 + 1], D[r0:r1 + 1, c0:c1 + 1]; e, f = t[1] - t[0], t[2] - t[0]; h = np.cross(d, f); a = h @ e; a = np.where(np.abs(a) < 1e-14, 1e-14, a); w = o - t[0]; u = (w * h).sum(-1) / a; q = np.cross(w, e); v = (d * q).sum(-1) / a; l = (q @ f) / a; k = (u > -1e-4) & (v > -1e-4) & (u + v < 1.0001) & (l > 0); s = out[r0:r1 + 1, c0:c1 + 1]; s[k] = np.maximum(s[k], l[k])
    return out
def round_(a, n, w, pad=1):
    """columns between which angles a lie, of n that go once round from -pi"""
    a = np.unwrap(a); q = (a + np.pi) / (2 * np.pi) * n; lo, hi = int(np.floor(q.min())) - pad, int(np.ceil(q.max())) + pad; return [(max(lo + k * n, 0), min(hi + k * n, w - 1)) for k in (-1, 0, 1)]
def mended(R):
    """the holes of a table, one all round and one at its ends, closed by what is round them"""
    k = R > 0; R = R.copy(); R[~k] = R[k].mean()
    for _ in range(3000): q = np.pad(R, ((1, 1), (0, 0)), mode='edge'); m = (q[:-2] + q[2:] + np.concatenate([R[:, -2:-1], R[:, :-1]], 1) + np.concatenate([R[:, 1:], R[:, 1:2]], 1)) / 4; R[~k] = m[~k]
    return R
C0 = np.array([0, -.006, .004]); NT, NF = 360, 180                                                # from where hair and hats look for the head (faces.py), and how finely
AXIS = -.025; LOW = np.linspace(-.150, -.050, 51)                                                 # the neck, measured from a line through its middle: z of that line, and at which heights
def told_apart(H):
    """the corners of a head as figures.py puts it on a neck: which point each is, where on the picture, what it is (0 skin, 252 lash, 253 tooth, 254 and 255 left and right eye), and the triangles"""
    D, B = ball(); n = len(H.on); at = np.searchsorted(H.on, H.vert); I, U, F, T = [at], [H.uv * [1, -1] + [0, 1]], [np.zeros(len(at), int)], [H.quads[:, [0, 1, 2]], H.quads[:, [0, 2, 3]]]; k = len(at); mouth = np.array([RIM]) * 0 + [[(MOUTH[0][0] + MOUTH[1][0]) / 2, 1 - (MOUTH[0][1] + MOUTH[1][1]) / 2]]
    e = np.searchsorted(H.on, H.back); I += [e.ravel(), [n]]; U += [np.repeat(mouth, e.size + 1, 0)]; F += [np.zeros(e.size + 1, int)]; T += [np.stack([k + np.arange(len(e)) * 2, k + np.arange(len(e)) * 2 + 1, np.full(len(e), k + e.size)], 1)]; k += e.size + 1
    for s in (0, 1): I += [n + 1 + s * len(D) + np.arange(len(D))]; U += [D[:, :2]]; F += [np.full(len(D), 254 + s)]; T += [B + k]; k += len(D)
    p = LASH.replace('.mhclo', ''); _, LT, LF, LFT, _ = obj(p + '.obj'); key = np.array([(a, b) for f, g in zip(LF, LFT) for a, b in zip(f, g)]); u, inv = np.unique(key, axis=0, return_inverse=True); q = inv.reshape(-1, 4); m = n + 1 + 2 * len(D); I += [m + u[:, 0]]; U += [LT[u[:, 1]] * [1, -1] + [0, 1]]; F += [np.full(len(u), 252)]; T += [q[:, [0, 1, 2]] + k, q[:, [0, 2, 3]] + k]; k += len(u)
    m += len(clo(LASH)[0]); w, h = TOOTH; g = np.arange(w * h).reshape(h, w); a, b = np.meshgrid(np.arange(w), np.arange(h)); I += [m + g.ravel()]; U += [np.stack([a, b], -1).reshape(-1, 2) / [w - 1, h - 1]]; F += [np.full(w * h, 253)]; T += [np.stack([g[:-1, :-1], g[:-1, 1:], g[1:, 1:]], -1).reshape(-1, 3) + k, np.stack([g[:-1, :-1], g[1:, 1:], g[1:, :-1]], -1).reshape(-1, 3) + k]
    return tuple(np.concatenate(x) for x in (I, U, F, T))
def kept(H, K):
    """heads.npz"""
    I, U, F, T = told_apart(H); ear = np.concatenate(H.ear); out = dict(i=I.astype(np.int16), u=U.astype(np.float32), f=F.astype(np.uint8), t=T.astype(np.int16)); tri = lambda q: np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); full, bald = tri(H.Q[H.isl | H.neck]), tri(H.Q[(H.isl | H.neck) & ~np.isin(H.Q, ear).any(1)])
    th, ph = np.linspace(-np.pi, np.pi, NT + 1), np.linspace(-np.pi / 2, np.pi / 2, NF + 1); a, b = np.meshgrid(th, ph); D = np.stack([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)], -1); y, c = np.meshgrid(LOW, th, indexing='ij'); O, D2 = np.stack([0 * y, y, 0 * y + AXIS], -1), np.stack([np.sin(c), 0 * c, np.cos(c)], -1)
    def up(t): d = t - C0; f = np.arcsin(d[:, 1] / np.linalg.norm(d, axis=1)) / np.pi * NF + NF / 2; r = max(int(np.floor(f.min())) - 1, 0), min(int(np.ceil(f.max())) + 1, NF); s = np.hypot(d[:, 0], d[:, 2]).min() < .012; return [(*r, 0, NT)] if s else [(*r, *c) for c in round_(np.arctan2(d[:, 0], d[:, 2]), NT, NT + 1)]
    def side(t): f = np.searchsorted(LOW, [t[:, 1].min(), t[:, 1].max()]); return [(max(f[0] - 1, 0), min(f[1], len(LOW) - 1), *c) for c in round_(np.arctan2(t[:, 0], t[:, 2] - AXIS), NT, NT + 1)]
    for k, s in K.items():
        A, _ = H.limit(s.A); P, N = s.base; out['P' + k], out['N' + k] = P.astype(np.float32), N.astype(np.float32); out['cast' + k] = mended(rays(A, bald, np.broadcast_to(C0, D.shape), D, up)).astype(np.float32); out['neck' + k] = mended(rays(A, full, O, D2, side)).astype(np.float32); r = A[H.ring]; o = np.argsort(np.arctan2(r[:, 0], r[:, 2] - AXIS)); out['ring' + k] = r[o].astype(np.float32); q = np.sqrt(((P[:len(H.on), None] - r[None]) ** 2).sum(-1)).min(1); out['far' + k] = np.concatenate([q, np.full(len(P) - len(q), 1.)]).astype(np.float32)
    np.savez_compressed(HERE + '/heads.npz', **out); print('heads.npz %.0f kB, %d points, %d corners, %d triangles' % (os.path.getsize(HERE + '/heads.npz') / 1e3, len(P), len(I), len(T)))
def sent(H, K, brow, beard, out):
    """kao.bin.gz: a line of notes, then rows of numbers, four to a point. notes: how many points to a row, whose rows are where, which skin and brows are whose, where the brows lie on the picture"""
    rows, folk, first, stir = [], [], {}, {}
    for c in CLASSES:
        first[c] = [len(folk), 0]
        for n, p in PEOPLE.items():
            if p['cls'] == c: s = K[p['kind']]; folk.append([n, len(rows), int(FACES[p['skin']]), p['brow'], round(p['thick'], 2)]); rows.append(told(*s.person(n), *s.base)); first[c][1] += 1
    for k, s in K.items():
        for e, how in EXPRESS.items(): stir.setdefault(k, {})[e] = len(rows); rows.append(told(*s.express(how), *s.base))
    A = np.stack(rows); note = json.dumps(dict(points=A.shape[1], rows=len(rows), folk=folk, first=first, stir=stir, brow=brow, beard=beard), separators=(',', ':')).encode(); note += b' ' * (-(len(note) + 1) % 8) + b'\n'; B = np.ascontiguousarray(np.moveaxis(A, -1, 1)); flat = np.diff(B.astype(np.int32), axis=-1, prepend=0).astype(np.int16)
    raw = note + np.stack([flat.view(np.uint8)[..., 0::2], flat.view(np.uint8)[..., 1::2]]).tobytes(); open(out, 'wb').write(gzip.compress(raw, 9, mtime=0)); print('%s: %d rows, %.0f kB, farthest %.1f mm' % (os.path.basename(out), len(rows), os.path.getsize(out) / 1e3, np.abs(A[..., :3]).max() * 2e-3))
def built():
    """the base head and its three kinds"""
    global CORNER; H = Head(); lip = np.unique(np.intersect1d(H.Q[H.isl], H.Q[H.mouth])); CORNER = lip[np.argmax(H.V[lip, 0])]; return H, {k: Kind(H, k) for k in KINDS}
if __name__ == '__main__':
    import heads as Me, skins; from jp import LAYER as FACES; Me.FACES = FACES; Me.MH, Me.EX, out = (a.rstrip('/') for a in sys.argv[1:4]); Me.LASH = Me.EX + '/brows/eyelashes01.mhclo'; names = sys.argv[4:]; H, K = Me.built()
    if not names or 'data' in names: Me.kept(H, K); Me.sent(H, K, skins.hairs(H, out), skins.HIGE, HERE + '/../../assets/castle/kao.bin.gz')
    if names != ['data']: skins.main(H, K, out, names)
