"""An arm from the elbow to the fingertips as one skin: bones and flesh are soft pieces that run into one another, a fine net is drawn over them (steed.py) and thinned where it is flat.
figures.Limbs.skin says where the arm is, this says what it looks like."""
import hashlib, os, numpy as np
from steed import V, knots, sst, thin, unit

BONE = np.array([0, .10, .24, .38, .48, .58, .67, .76, .85, .93, 1.]); STOUT = np.array([1.06, 1.04, 1.00, .97, 1.03, .96, .91, .945, .92, .88, .78])      # a finger from its knuckle to the middle of its tip: joints at .48 and .76
DIGITS = (.0275, .080, .080, .0088), (.0094, .084, .087, .0090), (-.0090, .081, .081, .0085), (-.0262, .073, .064, .0075)                                 # index to little finger: beside the middle of the hand, knuckle from the wrist, length, half as wide
def smin(a, b, k): q = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - q * q * k / 4

class Limb:
    """a round piece along the points C with side axes X; half as wide as A, half as deep as B"""
    def __init__(s, C, X, A, B, cap=None):
        s.C = C = np.asarray(C, float); D = unit(np.gradient(C, axis=0)); X = np.broadcast_to(np.asarray(X, float), C.shape); s.X = X = unit(X - D * (X * D).sum(1, keepdims=True)); s.Y = np.cross(D, X); s.D = D; s.A, s.B = np.ones(len(C)) * A, np.ones(len(C)) * B; s.e = np.diff(C, axis=0); s.L = np.maximum((s.e ** 2).sum(1), 1e-12); s.cap = cap or min(s.A[-1], s.B[-1]); r = max(s.A.max(), s.B.max()); s.lo, s.hi = C.min(0) - r, C.max(0) + r
        l = np.sqrt(s.L); s.at = np.concatenate([[0], np.cumsum(l)]) / l.sum()
    def __call__(s, Q):
        """distance, how far along (0 to 1), which way round (from Y: 0, to X: a quarter)"""
        t = np.clip(((Q[:, None] - s.C[:-1]) * s.e).sum(-1) / s.L, 0, 1); q = s.C[:-1] + t[..., None] * s.e; i = ((Q[:, None] - q) ** 2).sum(-1).argmin(1); j = np.arange(len(Q)); t = t[j, i]; v = Q - q[j, i]; I = lambda M: M[i] + (M[i + 1] - M[i]) * (t if M.ndim < 2 else t[:, None]); x, y, z = (v * I(s.X)).sum(1), (v * I(s.Y)).sum(1), (v * I(s.D)).sum(1); l = np.linalg.norm(v, axis=1) + 1e-8; m = np.sqrt((x / I(s.A)) ** 2 + (y / I(s.B)) ** 2 + (z / s.cap) ** 2) + 1e-8
        return np.maximum(l * (1 - 1 / m), -np.minimum(I(s.A), I(s.B))), I(s.at), np.arctan2(np.abs(x), y) / np.pi

class Arm:
    def __init__(s, H, d, n, side, k, slim, curl, spread, thumb, fore):
        """H wrist, d the way of the fingers, n the back of the hand, side +1 for the left; k size, slim how fine the fingers are; fore: the forearm, a Limb"""
        s.H, s.d, s.n, s.k = H, d, n, k; s.t = t = np.cross(d, n) * side; at = lambda a, b, c: H + (d * a + t * b + n * c) * k; r = lambda *v: np.array(v) * k; s.palm = [(fore, .02)]; s.digits = []
        for i, (b, a0, L, w) in enumerate(DIGITS):
            s.palm.append((Limb([at(-.004, b * .46, .000), at(a0 * .50, b * .82, .0024), at(a0 - .004, b, .0008)], t, r(.0098, .0104, .0094), r(.0108, .0108, .0084)), .013)); s.palm.append((Limb([at(a0 - .005, b, .0036), at(a0 + .003, b, .0030)], t, r(.0062, .0062), r(.0054, .0052)), .009))      # the bones of the hand, and its knuckles
            q = BONE; turn = np.interp(q, [0, .10, .38, .55, .70, .82, 1.], np.array([.25, .50, .75, 1.45, 1.65, 2.10, 2.15])) * curl * (1 + .10 * i); s1 = (b * spread * 6) * (1 - curl * .6); f = unit(d[None] * np.cos(turn)[:, None] - n[None] * np.sin(turn)[:, None] + t[None] * s1); C = np.concatenate([[at(a0, b, -.001)], at(a0, b, -.001) + np.cumsum((f[:-1] + f[1:]) / 2 * np.diff(q)[:, None] * L * k, 0)]); R = w * k * STOUT * slim; D = Limb(C, -t * side, R, R * np.interp(q, [0, .30, .8, 1], [.90, .97, .92, .82]), cap=.0068 * k); D.at = q; s.digits.append(D)
        s.palm.append((Limb([at(.010, -.018, -.0035), at(.034, -.0255, -.0050), at(.062, -.0270, -.0040)], t, r(.0092, .0106, .0082), r(.0104, .0116, .0086)), .014))      # the heel of the hand on the little finger's side
        s.palm.append((Limb([at(.074, .0275, -.0042), at(.079, .004, -.0044), at(.068, -.0255, -.0040)], d, r(.0100, .0104, .0090), r(.0066, .0064, .0062)), .012))              # the pads below the fingers
        s.palm.append((Limb([at(a0 + .0145, b * .97, -.0022) for b, a0, _, _ in DIGITS], d, r(.0052, .0056, .0054, .0048), r(.0052, .0052, .0050, .0046)), .008))                 # the webs between them
        j = len(fore.C) - 6; x = fore.X[j] * (-1 if fore.X[j] @ t > 0 else 1); y = fore.Y[j] * (1 if fore.Y[j] @ n > 0 else -1); p = fore.C[j] + x * (fore.A[j] - .0050 * k) + y * .0050 * k; v = fore.D[j]; s.palm.append((Limb([p - v * .003 * k, p + v * .003 * k], t, r(.0064, .0064), r(.0064, .0064)), .016))      # the knob of the wrist
        f0 = unit(d * .74 + t * .62 - n * .22); f1 = unit(d * (.95 - thumb * .2) + t * (.28 - thumb * .5) - n * (.18 + thumb * .55)); f2 = unit(d * (.95 - thumb * .3) + t * (.05 - thumb * .75) - n * (.25 + thumb * .7)); c0 = at(.018, .0175, -.004)
        C = np.array([c0, c0 + f0 * .024 * k, c0 + f0 * .044 * k, c0 + (f0 * .046 + f1 * .014) * k, c0 + (f0 * .046 + f1 * .032) * k, c0 + (f0 * .046 + f1 * .036 + f2 * .009) * k, c0 + (f0 * .046 + f1 * .036 + f2 * .019) * k, c0 + (f0 * .046 + f1 * .036 + f2 * .023) * k]); g = unit(np.gradient(C, axis=0)); X = np.cross(unit(t * .80 + n * .60), g); s.palm.append((Limb([at(.002, .010, -.003), c0 + f0 * .016 * k - n * .002 * k, c0 + f0 * .042 * k], t, r(.0104, .0140, .0100), r(.0106, .0120, .0094)), .016))      # the ball of the thumb
        T = Limb(C, X, np.array([.0112, .0113, .0109, .0099, .0107, .0106, .0098, .0086]) * k * slim, np.array([.0108, .0104, .0100, .0092, .0095, .0084, .0070, .0058]) * k * slim, cap=.0070 * k * slim); T.at = np.array([-.35, .10, .44, .60, .77, .87, .97, 1.]); s.digits.insert(0, T)
        s.web = [.014] + [.0085] * 4; P = [p for p, _ in s.palm] + s.digits; s.lo, s.hi = np.min([p.lo for p in P], 0) - .012, np.max([p.hi for p in P], 0) + .012
    def __call__(s, Q):
        d = np.full(len(Q), .05)
        for p, k in s.palm:
            m = np.nonzero(((Q > p.lo - k - .012) & (Q < p.hi + k + .012)).all(1))[0]
            if len(m): d[m] = smin(d[m], p(Q[m])[0], k)
        for p, w in zip(s.digits, s.web):                      # a finger grows out of the hand, but does not grow onto it where it closes round something
            m = np.nonzero(((Q > p.lo - .012) & (Q < p.hi + .012)).all(1))[0]
            if len(m): e, at, _ = p(Q[m]); d[m] = smin(d[m], e, .0010 + (w * s.k - .0010) * (1 - sst(.06, .26, at)))
        return d
    def slope(s, P, e=.0007): return np.stack([s(P + e * v) - s(P - e * v) for v in np.eye(3)], 1) / (2 * e)
    def onto(s, P, n=4):
        for _ in range(n): G = s.slope(P); P = P - G / np.maximum((G * G).sum(1), .2)[:, None] * s(P)[:, None]
        return P
    def chart(s, P):
        """where on the hand a point is: along its finger (0 at the knuckle, 1 at the tip, below 0 on the hand itself), and from the back of it (0) round to the palm (1). The shader puts nails, creases and warm fingertips there"""
        E = [p(P) for p in s.digits]; e = np.stack([x[0] for x in E]); i = e.argmin(0); j = np.arange(len(P)); u, r = np.stack([x[1] for x in E])[i, j], np.stack([x[2] for x in E])[i, j]; q = (P - s.H) / s.k; a, b, c = q @ s.d, q @ s.t, q @ s.n; h = (a - .080) / .075; on = (e[i, j] < .0035) & np.where(i == 0, u > .16, u > .02); return np.where(on, u, np.clip(np.minimum(h, -.01), -1, 0)), np.where(on, r, np.arctan2(np.abs(b) * .5, c) / np.pi)

def net(f, h, c=5):
    """steed.net for something small in a large box: the grid is only looked at closely where the skin may be"""
    n = np.ceil((f.hi - f.lo) / (h * c)).astype(int); o = f.lo; B = np.stack(np.meshgrid(*[np.arange(i) for i in n], indexing='ij'), -1).reshape(-1, 3); d = f(o + (B + .5) * h * c - h / 2); near = np.abs(d) < h * c * 1.15 + h; D = np.where(d < 0, -1., 1.).reshape(n).repeat(c, 0).repeat(c, 1).repeat(c, 2); w = np.stack(np.meshgrid(*[np.arange(c)] * 3, indexing='ij'), -1).reshape(-1, 3); G = (B[near][:, None] * c + w[None]).reshape(-1, 3); D[tuple(G.T)] = np.concatenate([f(o + g * h) for g in np.array_split(G, len(G) // 60000 + 1)]); X, T = knots(D, o, h); return f.onto(X, 3), T

def kept(file, what, build):
    """arrays that take a while to make are kept beside the draped robes; made again when the file that makes them, or what it was asked for, is another"""
    from robe import STORE; key = hashlib.sha1(open(__file__, 'rb').read() + open(file, 'rb').read() + repr(what).encode()).hexdigest()[:16]; os.makedirs(STORE, exist_ok=True); at = f'{STORE}/skin-{key}.npz'
    if not os.path.exists(at): t = f'{at}.{os.getpid()}.npz'; np.savez(t, **build()); os.replace(t, at)
    return np.load(at)
def arm(*a, target=3000, bare=None):
    """points, normals, chart, triangles; bare: (point, way) of the plane behind which it is never seen"""
    def build():
        f = Arm(*a); P, T = net(f, .0014); N = unit(f.slope(P)); u, r = f.chart(P); K = N[T]; T = T[np.minimum.reduce([(K[:, i] * K[:, i - 1]).sum(1) for i in range(3)]) > -.35]      # nothing spans the gap between two fingers
        if bare: T = T[(((P - bare[0]) @ bare[1])[T] > 0).any(1)]
        T = thin(P, N, T, np.zeros(len(P), int), np.where(u > 0, 5., np.where(u > -.99, 2.2, 1.)), target); i, j = np.unique(T, return_inverse=True); return dict(P=P[i], N=N[i], U=np.stack([u, r], 1)[i], T=j.reshape(-1, 3))
    z = kept(__file__, [np.round(np.asarray(v, float), 5).tolist() for v in (*a[:9], a[9].C, a[9].X, a[9].A, a[9].B, *(bare or ()))] + [target], build); return z['P'], z['N'], z['U'], z['T']
