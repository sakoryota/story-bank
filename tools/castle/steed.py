"""A horse made the way a sculptor makes one: bones and muscles laid over one another and smoothed into a single skin, so that no limb looks plugged in.
Feet at y = 0, facing +z, metres. body(foal) is the shape as a field of distances, skin(foal) the net drawn tight over it (kept on disk), onto() lays harness and hair on it.
The joints are where the shader bends them (js/castle/folk.js, horse): elbow .98 .43, knee .50 .474, hip 1.06 -.50, stifle .84 -.50, hock .52 -.712."""
import ctypes, hashlib, os, numpy as np
TAU = 2 * np.pi
def V(*a): return np.array(a, float)
def unit(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
def sst(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def pchip(t, x, v):
    h = np.diff(x); d = np.diff(v) / h; s = np.zeros_like(v); s[0], s[-1] = d[0], d[-1]
    for i in range(1, len(v) - 1): s[i] = 0 if d[i - 1] * d[i] <= 0 else 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])
    j = np.clip(np.searchsorted(x, t, side='right') - 1, 0, len(h) - 1); u = (t - x[j]) / h[j]; return (2 * u ** 3 - 3 * u ** 2 + 1) * v[j] + (u ** 3 - 2 * u ** 2 + u) * h[j] * s[j] + (-2 * u ** 3 + 3 * u ** 2) * v[j + 1] + (u ** 3 - u ** 2) * h[j] * s[j + 1]

class Field:
    """soft pieces added to and cut from one another. Both sides of the body are the same: x is folded over"""
    def __init__(s): s.ops = []
    def tube(s, path, a, b, back=None, k=.03, cut=False, n=5, cap=None):
        """along a path: half as wide as a, b deep on the side to the left of its way (up, for one that runs forward; in front, for a leg), back on the other"""
        P = np.asarray(path, float); t = np.arange(len(P)); u = np.linspace(0, len(P) - 1, (len(P) - 1) * n + 1); f = lambda v: pchip(u, t, np.asarray(v, float) * np.ones(len(P))); C = np.stack([f(P[:, i]) for i in range(3)], 1); D = unit(np.gradient(C, axis=0)); X = unit(V(1, 0, 0) - D * D[:, :1]); Y = np.cross(D, X); A, B, K = f(a), f(b), f(b if back is None else back); e = np.diff(C, axis=0); L = (e * e).sum(1); r = max(A.max(), B.max(), K.max()); cap = cap or min(A[-1], B[-1])
        def g(Q):
            t = np.clip(((Q[:, None] - C[:-1]) * e).sum(-1) / L, 0, 1); q = C[:-1] + t[..., None] * e; i = ((Q[:, None] - q) ** 2).sum(-1).argmin(1); j = np.arange(len(Q)); t = t[j, i]; v = Q - q[j, i]; I = lambda M: M[i] + (M[i + 1] - M[i]) * (t if M.ndim < 2 else t[:, None]); y = (v * I(Y)).sum(1); l = np.linalg.norm(v, axis=1) + 1e-7
            m = np.sqrt(((v * I(X)).sum(1) / I(A)) ** 2 + (y / np.where(y > 0, I(B), I(K))) ** 2 + ((v * I(D)).sum(1) / cap) ** 2) + 1e-7; return np.maximum(l * (1 - 1 / m), -np.minimum(I(A), I(B)))
        s.ops.append((g, C.min(0) - r, C.max(0) + r, k, cut)); return s
    def ball(s, c, r, tilt=0., roll=0., k=.03, cut=False):
        """an egg; tilt leans its top forward, roll leans it in towards the spine"""
        c, r = V(*c), V(*r); ct, st, cr, sr = np.cos(tilt), np.sin(tilt), np.cos(roll), np.sin(roll); R = np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1.]]) @ np.array([[1, 0, 0], [0, ct, -st], [0, st, ct]])
        def g(Q): v = Q - c; l = np.linalg.norm(v, axis=1) + 1e-7; m = np.linalg.norm(v @ R / r, axis=1) + 1e-7; return np.maximum(l * (1 - 1 / m), -r.min())
        s.ops.append((g, c - r.max(), c + r.max(), k, cut)); return s
    def __call__(s, P):
        X = np.array(P, float); X[:, 0] = np.abs(X[:, 0]); d = np.full(len(X), .25)
        for g, lo, hi, k, cut in s.ops:
            m = np.nonzero(((X > lo - .05 - k) & (X < hi + .05 + k)).all(1))[0]
            for i in range(0, len(m), 60000): j = m[i:i + 60000]; e = g(X[j]); a = d[j]; q = np.maximum(k - np.abs(a - (-e if cut else e)), 0) / k; d[j] = np.maximum(a, -e) + q * q * k / 4 if cut else np.minimum(a, e) - q * q * k / 4
        return d
    def slope(s, P, e=.003):
        G = np.stack([s(P + e * v) - s(P - e * v) for v in np.eye(3)], 1) / (2 * e); G[np.abs(P[:, 0]) < 1e-6, 0] = 0; return G
    def onto(s, P, lift=0., n=4):
        """points moved to the skin, or so far off it"""
        P = np.array(P, float); sh = P.shape; P = P.reshape(-1, 3)
        for _ in range(n): G = s.slope(P); P = P - G / np.maximum((G * G).sum(1), .2)[:, None] * (s(P) - lift)[:, None]
        return P.reshape(sh)

# the head has its own measure: x to the side, f towards the front of the face, s from the poll down to the lips
SLANT = .84
def head_at(foal): return (V(0, 1.690, 1.060), 1.) if not foal else (V(0, 1.700, .860), .80)
def hd(x, f, s, foal=False): (o, k), c, n = head_at(foal), np.cos(SLANT), np.sin(SLANT); return o + k * V(x, f * c - s * n, f * n + s * c)
def body(foal=False):
    F = Field(); H = lambda *a: hd(*a, foal=foal); k = head_at(foal)[1]
    if not foal:
        F.tube([(0, 1.10, -.74), (0, 1.10, -.66), (0, 1.09, -.56), (0, 1.08, -.42), (0, 1.07, -.26), (0, 1.055, -.08), (0, 1.05, .10), (0, 1.055, .28), (0, 1.06, .42), (0, 1.06, .53), (0, 1.06, .62)], [.110, .180, .222, .240, .250, .270, .270, .238, .200, .160, .105], [.140, .208, .248, .262, .245, .238, .240, .280, .270, .215, .140], [.12, .19, .235, .245, .255, .290, .308, .318, .300, .240, .160], cap=.05)
        F.ball((0, 1.290, .21), (.050, .072, .200), -.08, k=.07).ball((.095, 1.180, -.48), (.135, .168, .235), .22, k=.07)                            # withers, croup
        F.ball((.135, 1.02, -.590), (.120, .270, .205), .14, k=.07).ball((.082, 1.075, -.715), (.080, .165, .095), .10, k=.06)                       # thigh, buttock
        F.ball((.155, 1.13, .400), (.062, .250, .125), -.55, .28, k=.06).ball((.118, .985, .555), (.080, .105, .095), k=.06)                          # shoulder blade, point of the shoulder
        F.ball((.142, .955, .390), (.072, .130, .125), .35, k=.05).ball((.060, .950, .570), (.078, .125, .085), k=.05)                                # upper arm, breast
        F.tube([(0, 1.12, .34), (0, 1.235, .56), (0, 1.385, .760), (0, 1.530, .920), (0, 1.615, 1.000)], [.165, .125, .094, .078, .070], [.245, .245, .205, .160, .120], [.300, .235, .175, .135, .115], k=.07)   # neck
        F.tube([(0, 1.355, .24), (0, 1.468, .455), (0, 1.605, .650), (0, 1.702, .835), (0, 1.727, .990)], [.040, .038, .034, .032, .032], [.030] * 5, k=.08).ball((0, 1.690, 1.035), (.046, .045, .060), k=.06)   # crest, poll
        F.tube([(.112, 1.10, .640), (.104, 1.24, .770), (.080, 1.42, .945)], [.016] * 3, [.018] * 3, k=.045, cut=True)                               # the groove of the throat
        F.ball((.290, 1.08, -.320), (.032, .120, .070), .20, k=.09, cut=True)                                                                          # hollow of the flank
        x1, x2, x3, x4 = .128, .120, .150, .126
        F.tube([(x1 + .004, .940, .405), (x1 + .004, .82, .428), (x1, .69, .446), (x1 - .004, .575, .457), (x1 - .006, .505, .464), (x1 - .007, .445, .460), (x2, .355, .455), (x2, .245, .450), (x2, .190, .450), (x2, .150, .455), (x2, .105, .478), (x2, .066, .500)], [.070, .063, .049, .042, .048, .039, .0290, .0285, .032, .038, .032, .040], [.102, .090, .064, .048, .047, .039, .030, .029, .034, .040, .035, .048], [.115, .098, .070, .051, .051, .046, .038, .037, .044, .048, .035, .038], k=.035)
        F.ball((x1 + .006, .80, .440), (.054, .135, .072), .12, k=.04).ball((x1 - .006, .500, .490), (.038, .050, .025), k=.02).tube([(x2, .435, .420), (x2, .32, .416), (x2, .19, .408)], [.0125] * 3, [.0130] * 3, k=.014).ball((x2, .138, .410), (.020, .030, .022), k=.02)
        F.ball((x3 + .002, .890, -.450), (.076, .135, .110), .25, k=.10).tube([(x3, .96, -.500), (x3 - .004, .77, -.565), (x3 - .014, .665, -.640), (x4, .580, -.700), (x4, .525, -.712), (x4, .465, -.706), (x4, .36, -.700), (x4, .235, -.690), (x4, .185, -.688), (x4, .150, -.680), (x4, .105, -.655), (x4, .066, -.633)], [.080, .082, .060, .041, .041, .037, .0300, .0295, .033, .039, .033, .041], [.110, .112, .076, .050, .046, .043, .033, .031, .036, .041, .036, .048], [.170, .130, .090, .066, .062, .054, .040, .038, .045, .049, .036, .039], k=.045)
        F.tube([(x4 + .004, .76, -.690), (x4, .67, -.745), (x4, .592, -.778)], [.020, .014, .018], [.030, .018, .020], k=.030).ball((x4, .576, -.768), (.021, .038, .026), k=.024).tube([(x4, .47, -.744), (x4, .33, -.740), (x4, .195, -.732)], [.0125] * 3, [.0130] * 3, k=.014).ball((x4, .138, -.726), (.020, .030, .022), k=.02)
    else:
        F.tube([(0, 1.10, -.69), (0, 1.11, -.62), (0, 1.11, -.52), (0, 1.10, -.38), (0, 1.095, -.22), (0, 1.09, -.04), (0, 1.09, .14), (0, 1.10, .30), (0, 1.11, .42), (0, 1.11, .51), (0, 1.11, .58)], [.080, .132, .164, .178, .180, .188, .188, .168, .144, .116, .076], [.105, .165, .200, .206, .188, .178, .182, .208, .202, .160, .108], [.09, .140, .178, .184, .184, .202, .220, .226, .214, .178, .118], cap=.04)
        F.ball((0, 1.285, .21), (.036, .056, .155), -.08, k=.06).ball((.070, 1.175, -.45), (.098, .128, .185), .22, k=.06).ball((.102, 1.02, -.560), (.086, .220, .155), .14, k=.06).ball((.062, 1.070, -.660), (.058, .125, .074), .10, k=.05)
        F.ball((.114, 1.12, .385), (.046, .195, .095), -.55, .28, k=.05).ball((.088, 1.000, .510), (.058, .080, .072), k=.05).ball((.106, .965, .385), (.052, .102, .094), .35, k=.045)
        F.tube([(0, 1.15, .32), (0, 1.275, .49), (0, 1.425, .635), (0, 1.560, .745), (0, 1.630, .800)], [.116, .088, .070, .061, .056], [.175, .160, .132, .112, .094], [.210, .160, .120, .102, .090], k=.06).tube([(0, 1.330, .24), (0, 1.445, .415), (0, 1.585, .560), (0, 1.690, .690), (0, 1.728, .800)], [.028, .026, .024, .023, .023], [.020] * 5, k=.06).ball((0, 1.700, .840), (.037, .036, .048), k=.05)
        x1, x2, x3, x4 = .102, .098, .118, .100
        F.tube([(x1 + .004, .960, .405), (x1 + .003, .84, .428), (x1, .70, .446), (x1, .575, .457), (x1, .505, .464), (x1, .445, .460), (x2, .355, .455), (x2, .245, .450), (x2, .190, .450), (x2, .150, .455), (x2, .105, .478), (x2, .066, .500)], [.047, .043, .035, .034, .043, .034, .0230, .0225, .027, .034, .027, .034], [.070, .062, .046, .040, .043, .034, .024, .023, .029, .036, .030, .042], [.080, .068, .050, .042, .046, .040, .030, .030, .037, .043, .030, .034], k=.028)
        F.ball((x1, .500, .488), (.034, .047, .024), k=.02).ball((x2, .140, .416), (.016, .024, .018), k=.02).ball((x3, .895, -.455), (.054, .100, .082), .25, k=.08)
        F.tube([(x3, .91, -.500), (x3 - .002, .77, -.565), (x3 - .008, .655, -.645), (x4, .575, -.700), (x4, .525, -.710), (x4, .465, -.706), (x4, .36, -.700), (x4, .235, -.690), (x4, .185, -.688), (x4, .150, -.680), (x4, .105, -.655), (x4, .066, -.633)], [.066, .052, .040, .033, .036, .032, .0240, .0235, .028, .035, .028, .035], [.090, .072, .050, .041, .041, .037, .027, .025, .031, .037, .031, .042], [.120, .094, .072, .062, .055, .047, .033, .031, .039, .044, .031, .035], k=.045)
        F.tube([(x4 + .003, .75, -.660), (x4, .67, -.735), (x4, .592, -.774)], [.018, .013, .016], [.028, .018, .017], k=.030).ball((x4, .578, -.764), (.018, .032, .022), k=.022).ball((x4, .140, -.720), (.016, .024, .018), k=.02)
    # the head: skull, bridge of the nose, cheeks and jaw, muzzle; then what is hollow
    r = lambda *a: tuple(k * V(*a)); j = lambda v: list(k * np.asarray(v, float)); P = lambda *q: [H(*a) for a in q]; t = -SLANT; big = 1.08 if foal else 1.
    F.tube(P((0, -.020, -.02), (0, -.006, .06), (0, .000, .14), (0, .002, .22), (0, .004, .31), (0, .000, .40), (0, -.006, .47)), j([.050, .074 * big, .080 * big, .067, .051, .045, .045]), j([.046, .066, .070, .062, .053, .046, .043]), j([.060, .085, .105, .108, .084, .062, .050]), k=.030 * k, cap=.03)
    F.ball(H(0, .030, .115), r(.066, .092, .042), t, k=.03 * k).ball(H(.072, .034, .150), r(.024, .042, .026), t, k=.028 * k)                             # forehead, brow
    F.ball(H(.044, -.068, .105), r(.032, .100, .088), t, k=.035 * k).ball(H(.060, -.050, .120), r(.024, .082, .072), t, k=.035 * k)                        # jaw and cheek
    F.tube(P((.036, -.128, .150), (.030, -.104, .240), (.023, -.078, .340), (.016, -.060, .430)), j([.020, .018, .017, .017]), j([.020, .018, .017, .017]), k=.035 * k)   # the bar of the jaw
    F.tube(P((.074, .000, .185), (.063, -.002, .250), (.048, .000, .315)), j([.009, .009, .007]), j([.009, .009, .007]), k=.022 * k)                       # the ridge below the eye
    F.tube(P((0, .056, .20), (0, .046, .33), (0, .032, .44)), j([.030, .026, .024]), j([.014, .012, .012]), k=.024 * k)
    F.ball(H(0, -.006, .474), r(.050, .060, .046), t, k=.028 * k).ball(H(.033, .014, .460), r(.022, .036, .025), t, k=.020 * k).ball(H(0, -.004, .514), r(.043, .030, .038), t, k=.022 * k)   # muzzle, nostril, upper lip
    F.ball(H(0, -.046, .490), r(.035, .038, .022), t, k=.012 * k).ball(H(0, -.064, .462), r(.028, .032, .024), t, k=.022 * k)                             # lower lip, chin
    F.ball(H(.053, .018, .474), r(.012, .022, .0095), t + .35, k=.008 * k, cut=True).tube(P((.054, -.031, .530), (.050, -.030, .480), (.045, -.028, .430)), j([.014, .012, .005]), j([.0052, .0052, .0040]), k=.007 * k, cut=True)   # the nostril opens, and the mouth
    F.tube(P((.064, .036, .215), (.050, .030, .290)), j([.006, .004]), j([.006, .004]), k=.026 * k, cut=True).ball(H(.094, .016, .155), r(.021, .021, .017), t, k=.010 * k, cut=True)   # in front of the eye; its socket
    F.tube(P((.079, .012, .128), (.0900, .0325, .146), (.0880, .0325, .167), (.076, .013, .184)), j([.0056] * 4), j([.0056] * 4), k=.009 * k).tube(P((.079, .008, .130), (.0865, -.0045, .150), (.0845, -.005, .167), (.076, .009, .183)), j([.0046] * 4), j([.0046] * 4), k=.009 * k)   # lids
    return F

def knots(D, o, h):
    """a net of triangles where D, distances on a grid of step h that starts at o, changes sign: one knot in every cell the surface goes through (surface nets)"""
    s = D < 0
    c = sum(s[a:a - 1 or None, b:b - 1 or None, d:d - 1 or None].astype(np.int8) for a in (0, 1) for b in (0, 1) for d in (0, 1)); on = (c > 0) & (c < 8); I = np.full(on.shape, -1); n = int(on.sum()); I[on] = np.arange(n); A = np.argwhere(on); X, w = np.zeros((n, 3)), np.zeros(n)
    for ax in range(3):
        e = np.eye(3, dtype=int)[ax]
        for u in (0, 1):
            for v in (0, 1): q = np.insert(np.array([u, v]), ax, 0); a, b = D[tuple((A + q).T)], D[tuple((A + q + e).T)]; k = (a < 0) != (b < 0); t = a[k] / (a[k] - b[k]); X[k] += A[k] + q + t[:, None] * e; w[k] += 1
    X = o + X / w[:, None] * h; T = []
    for ax in range(3):
        e = np.eye(3, dtype=int)[ax]; u, v = np.eye(3, dtype=int)[(ax + 1) % 3], np.eye(3, dtype=int)[(ax + 2) % 3]; a = D[tuple(slice(None, -1) if i == ax else slice(None) for i in range(3))] < 0; b = D[tuple(slice(1, None) if i == ax else slice(None) for i in range(3))] < 0; k = np.argwhere(a != b); k = k[(k[:, (ax + 1) % 3] > 0) & (k[:, (ax + 2) % 3] > 0) & (k[:, (ax + 1) % 3] < I.shape[(ax + 1) % 3]) & (k[:, (ax + 2) % 3] < I.shape[(ax + 2) % 3])]; Q = np.stack([I[tuple((k - i * u - j * v).T)] for i, j in ((1, 1), (0, 1), (0, 0), (1, 0))], 1); r = ~a[tuple(k.T)]; Q[r] = Q[r][:, ::-1]; T += [Q[:, :3], Q[:, [0, 2, 3]]]
    return X, np.concatenate(T)
def net(f, lo, hi, h):
    """the same for a field that is alike on both sides, drawn tight onto it"""
    m = int(np.ceil(hi[0] / h)); xs = (np.arange(m) + .5) * h; ys, zs = np.arange(lo[1], hi[1], h), np.arange(lo[2], hi[2], h); G = np.stack(np.meshgrid(xs, ys, zs, indexing='ij'), -1); D = f(G.reshape(-1, 3)).reshape(G.shape[:3]); D = np.concatenate([D[::-1], D]); o = V(-xs[-1], ys[0], zs[0]); X, T = knots(D, o, h); return f.onto(X, n=3), T
def thin(P, N, T, cls, K, target):
    """fewer triangles where the shape does not need them (thin.c); lines between two classes stay where they are"""
    from robe import lib; c = ctypes; fp = lambda a: np.ascontiguousarray(a, np.float32).ctypes.data_as(c.POINTER(c.c_float)); i32 = lambda a: np.ascontiguousarray(a, np.int32); ip = lambda a: a.ctypes.data_as(c.POINTER(c.c_int)); n = len(P); Q, W, O = i32(T), i32(T), i32(cls[T].min(1)); k = lib('thin').thin(n, fp(P), n, fp(N), fp(P[:, :2]), fp(np.zeros(n)), fp(K), ip(i32(np.zeros(n))), ip(i32(np.zeros(n))), len(T), ip(Q), ip(W), ip(O), target, c.c_float(1e9)); return Q[:k]
FIELD = {}
def field(foal=False): return FIELD.setdefault(bool(foal), None) or FIELD.update({bool(foal): body(foal)}) or FIELD[bool(foal)]
def skin(foal=False, target=30000):
    """points, normals, triangles"""
    from robe import STORE; os.makedirs(STORE, exist_ok=True); at = f"{STORE}/steed-{hashlib.sha1(open(__file__, 'rb').read()).hexdigest()[:12]}-{int(foal)}-{target}.npz"
    if not os.path.exists(at):
        F = field(foal); o = hd(0, 0, 0, foal); side = lambda P: (P[:, 1] + P[:, 2] - (2.40 if foal else 2.575)) * .7071; A, S = net(F, V(0, .030, -.90), V(.34, 1.80, 1.00 if foal else 1.16), .0105); B, R = net(F, V(0, 1.24, o[2] - .24), V(.14, 1.80, o[2] + .50), .0056); S = S[(side(A)[S] < .010).all(1)]; R = R[(side(B)[R] > -.010).all(1)]
        P = np.concatenate([A, B]); T = np.concatenate([S, R + len(A)]); u, i = np.unique(T, return_inverse=True); P, T = P[u], i.reshape(-1, 3); G = F.slope(P); N = unit(G); s = side(P); y = P[:, 1]
        band = np.where((y < .60) & (y > .06), (y / .024).astype(int), 0); K = np.where(s > -.01, 5., np.where(y < .62, 1.6, 1.)); T = thin(P, N, T, band, K, target); u, i = np.unique(T, return_inverse=True); t = f'{at}.{os.getpid()}.npz'; np.savez(t, P=P[u], N=N[u], T=i.reshape(-1, 3)); os.replace(t, at)
    z = np.load(at); return z['P'], z['N'], z['T']

def carried(P, foal=False):
    """how far each point goes along with the leg below it: all the way from the elbow or the stifle down, less and less up into the body"""
    x, y, z = P.T; ax = np.abs(x); k = .8 if foal else 1.; f = np.hypot((z - .43) / .235, np.maximum(.078 * k - ax, 0) / (.060 * k)); c = np.interp(y, [.55, .70, .85, 1.0], [-.715, -.62, -.56, -.54]); h = np.hypot(np.maximum(z - c, 0) / .27, np.maximum(.066 * k - ax, 0) / (.050 * k))
    return np.where(y < .62, 1., np.where(z > -.08, 1 - sst(.55, 1., f), 1 - sst(.50, 1., h)) * (1 - sst(.92, 1.22, y)))
def dressed(foal=False, target=30000):
    """the skin with what the shader wants to know. U, metres: round the body, and along the way the hair lies (legs start at 2.2 - y, so that they can be told apart); w: how far a point goes along with a leg, 1 where there is none to go with; flag; part: 0 trunk 1 neck 2 head 3 4 shanks"""
    P, N, T = skin(foal, target); w = carried(P, foal); o, k = head_at(foal); c, n = np.cos(SLANT), np.sin(SLANT); q = (P - o) / k; s, f = -n * q[:, 1] + c * q[:, 2], c * q[:, 1] + n * q[:, 2]; C = P[T].mean(1); leg = (w[T] > 0).any(1); d = C[:, 1] + C[:, 2] - (2.42 if foal else 2.60); neck = (C[:, 2] - .34) * .75 + (C[:, 1] - 1.12) * .55 > .13; part = np.where(leg & (C[:, 1] < .80), np.where(C[:, 2] > -.08, 3, 4), np.where(leg, 0, np.where((s[T].mean(1) > .015) & (d > 0), 2, np.where(neck, 1, 0))))
    key, inv = np.unique(np.stack([T.ravel(), np.repeat(part, 3), np.repeat(leg, 3)], 1), axis=0, return_inverse=True); i, p, g = key.T; T = inv.reshape(-1, 3); P, N, w, s, f = P[i], N[i], w[i], s[i], f[i]; x, y, z = P.T; ax = np.abs(x); a = V(0, 1.14, .34); e = unit((V(0, 1.63, .80) if foal else V(0, 1.62, 1.00)) - a); along = (P - a) @ e; r = (P - a) @ np.cross(e, V(1, 0, 0))
    U = np.select([p[:, None] == j for j in range(5)], [np.stack(v, 1) for v in ((np.arctan2(ax, y - 1.07) * .26, -z + .09 * np.log1p(np.exp((.98 - y) / .10))), (np.arctan2(ax, r) * .11, -along), (np.arctan2(np.abs(q[i][:, 0]), f + .02) * .07 * k, s * k), (np.arctan2(np.abs(ax - .122), z - np.interp(y, [0, .15, .5, .8], [.50, .455, .462, .43])) * .045, 2.2 - y), (np.arctan2(np.abs(ax - .130), z - np.interp(y, [0, .15, .53, .8], [-.63, -.68, -.712, -.55])) * .045, 2.2 - y))])
    return P, N, U, np.where(g == 1, w, 1.), np.where(g == 1, np.where(z > -.08, 105, 107) + (x < 0), np.where(p == 2, 113, 0)), part, T
def comb(F, A, side, L, rows, lift, back=.22, seed=1, first=2., wild=1.):
    """locks that start at the points A and lie down over the body: each step goes where its weight pulls it, and no nearer to the skin than lift"""
    r = np.random.RandomState(seed); P = [np.asarray(A, float)]; n = len(A); side = np.broadcast_to(np.asarray(side, float), n); j1, j2 = r.normal(0, .16, n) * wild, r.normal(0, .10, n) * wild; O = [unit(F.slope(P[0]))]
    for j in range(rows - 1):
        t = min(j / first, 1); pull = np.stack([side * (1 - t) + side * .10 * t, np.full(n, .15 * (1 - t) - t), -back * (.4 + .6 * t) + j1 + j2 * np.sin(j * 1.1 + j1 * 20)], 1); g = O[-1]; d = unit(pull - g * np.minimum((pull * g).sum(1, keepdims=True), 0)); q = P[-1] + d * (np.asarray(L) / (rows - 1) * np.ones(n))[:, None]; g = unit(F.slope(q)); h = lift * (.6 + .4 * min(j / 2, 1)); q = q + g * np.maximum(h - F(q), 0)[:, None]; P.append(q); O.append(g)
    return np.stack(P, 1), np.stack(O, 1)
