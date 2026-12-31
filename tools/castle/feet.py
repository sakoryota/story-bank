"""A foot as one skin, from above the ankle to the toes, and what is worn on it. Made like a hand (arms.py): bones and flesh are soft pieces that run into one another.
Figures.leg and figures.foot put it on; here it is the left foot, standing at the middle of its own ankle, the sole at y = 0, the great toe towards -x."""
import numpy as np
from arms import Limb, kept, net, smin
from forms import Loft, TAU, bell, pipe
from jp import box, grid
from steed import V, sst, thin, unit

TOES = (.0258, .099, .063, .0126, .0106), (.0048, .106, .052, .0085, .0086), (-.0104, .102, .046, .0080, .0083), (-.0238, .093, .041, .0077, .0080), (-.0348, .081, .038, .0076, .0076)      # great toe to little toe: towards the other foot from the middle, where it sets out, how long, half as wide, half as deep
SHANK = [(.60, .068), (.52, .059), (.47, .056), (.42, .053), (.34, .0605), (.26, .0545), (.18, .0425), (.10, .0345), (.06, .0360)]                                                        # the leg from above the knee down: height, half as wide

SINK = .0045; STAND = .017 - SINK                            # the foot presses a little into a sandal .017 high
def shank(calf=1., bare=True, s=0):
    """the leg from the thigh to the ankle; bare: with its kneecap and the hollows beside it, the edge of the shin, the two bellies of the calf and the sinews behind the knee. s: which leg, 1 the left, -1 the right"""
    def flesh(th, y):
        a = (th * (-s or 1) + np.pi) % TAU - np.pi; i = 1. if s else 0.; k = a % TAU - np.pi      # a: 0 the front, inward counts up; k: 0 the back, inward counts down
        f = .0072 * bell(a, .44) * bell(y - .487, .027) - .0034 * (bell(a - .82, .24) + bell(a + .82, .24)) * bell(y - .482, .034) - .0022 * bell(a, .30) * bell(y - .447, .011) + .0036 * bell(a, .27) * bell(y - .423, .017)
        f = f + .0028 * bell(a - .05 * i, .24) * sst(.14, .22, y) * sst(.44, .38, y) - .0024 * bell(a - .64, .36) * i * sst(.14, .22, y) * sst(.42, .36, y) + .0062 * bell(a - .85, .42) * bell(y - .545, .034) + .0044 * bell(a + .85, .42) * bell(y - .572, .040)
        return f + .0112 * bell(k + .52, .50) * bell(y - .338, .060) + .0088 * bell(k - .52, .48) * bell(y - .358, .052) - .0026 * bell(k, .17) * bell(y - .338, .050) + .0036 * (bell(k - .64, .19) + bell(k + .64, .19)) * bell(y - .492, .042) - .0050 * bell(k, .36) * bell(y - .482, .036) + .0026 * bell(k, .24) * sst(.24, .13, y)
    return Loft([(y, 0, .006 - .014 * bell(y - .32, .10) - .019 * sst(.34, .10, y), r * (calf if .2 < y < .4 else 1), r * (calf if .2 < y < .4 else 1) * 1.06, 2.) for y, r in SHANK], flesh if bare else None)

class Foot:
    def __init__(s, sock=False):
        """sock: a cloth one, the great toe apart and the others together; 'shoe': no toe apart"""
        s.sock = sock; s.shoe = sock == 'shoe'; at = lambda b, y, z: V(-b, y, z); X, Y = V(1, 0, 0), V(0, 1, 0); L = shank(bare=False); y = np.array([.215, .180, .150, .120, .100, .085, .070, .052]); g = np.maximum(y + STAND, .100); q = L.pos(0., g); a = L.pos(np.pi / 2, g)[:, 0]; c = q[:, 2] - a * 1.06; slim = sst(.140, .075, y)
        s.body = [(Limb(np.stack([0 * y, y, c - .0010 * slim], 1), X, a - .0035 * slim, a * 1.06 + .0010 * slim, cap=.020), .020)]
        s.body += [(Limb([at(.000, .0300, -.050), at(.001, .0330, -.034), at(.001, .040, -.014)], X, V(.0275, .0290, .0270), V(.0290, .0330, .034), cap=.0275), .024)]                                      # the heel
        s.body += [(Limb([at(.002, .056, -.010), at(.005, .0500, .016), at(.007, .0375, .044), at(.008, .0255, .072), at(.007, .0175, .100)], X, V(.0255, .0265, .0285, .0330, .0360), V(.0240, .0205, .0160, .0120, .0088), cap=.010), .020)]      # the instep
        s.body += [(Limb([at(-.012, .020, -.036), at(-.0215, .0170, .010), at(-.0290, .0140, .050), at(-.0330, .0115, .080)], X, V(.0150, .0140, .0125, .0100), V(.0170, .0160, .0130, .0105), cap=.010), .016)]                              # its outer edge, which bears on the ground
        s.body += [(Limb([at(.018, .034, .012), at(.0235, .0235, .056), at(.0275, .0160, .098)], X, V(.0120, .0115, .0135), V(.0130, .0120, .0132), cap=.0125), .016)]                                         # the bone of the great toe; under it the foot is hollow
        s.body += [(Limb([at(b * .90, .0290 - .3 * abs(b), z0 - .050), at(b, y0, z0)], X, V(.0070, .0072), V(.0070, .0074)), .010) for (b, z0, _, _, _), y0 in zip(TOES[1:], (.0185, .0180, .0168, .0150))]        # and of the others: their sinews show a little
        s.body += [(Limb([at(b, y_, z), at(b, y_ - .004, z)], X, V(r, r), V(r, r)), .015) for b, y_, z, r in ((.0275, .0740, -.0140, .0092), (-.0275, .0640, -.0200, .0092))]                                   # the ankle bones, the inner one higher and further forward
        s.toes = []
        for i, (b, z0, l, w, h) in enumerate(TOES):
            q = np.array([0, .2, .4, .6, .8, 1.]); big = i == 0; y = np.array([.0160, .0165, .0150, .0128, .0116, .0108]) if big else np.array([.0165, .0205, .0215, .0185, .0125, .0082]) - .0008 * (i - 1); z = z0 + l * (q if big else np.array([0, .24, .46, .67, .84, .97])); x = b + (np.array([0, .0004, .0010, .0018, .0024, .0026]) if big else (.0004 - .0005 * i) * q * 4 * .4); T = Limb(np.stack([-x, y, z], 1), X, w * (np.array([1.02, .95, .92, 1.05, 1.06, .80]) if big else np.array([1.08, .96, .98, .95, 1.06, .84])), h * (np.array([1.05, .98, .92, .92, .84, .62]) if big else np.array([1.02, .98, .98, .92, .92, .70])), cap=(.0078 if big else .0056)); T.at = q; s.toes.append(T)
        s.mitt = [Limb([at(b0, .0190, z0), at(b0 + .001, .0185, (z0 + z1) / 2), at(b1, .0120, z1)], X, V(w, w, w * .78), V(.0125, .0118, .0080), cap=.0095) for b0, b1, z0, z1, w in ((-.0010, .0010, .092, .151, .0150), (-.0235, -.0205, .080, .128, .0160))] if sock and not s.shoe else [Limb([at(-.002, .0215, .070), at(.001, .0205, .112), at(.006, .0150, .152)], X, V(.0400, .0395, .0240), V(.0170, .0150, .0100), cap=.0120)] if s.shoe else []      # in a sock the others lie together, in a shoe all five
        P = [p for p, _ in s.body] + s.toes; s.lo, s.hi = np.min([p.lo for p in P], 0) - .008, np.max([p.hi for p in P], 0) + .008; s.lo[1] = -.004; s.hi[1] = .175
    def __call__(s, Q):
        d = np.full(len(Q), .06)
        for p, k in s.body:
            m = np.nonzero(((Q > p.lo - k - .012) & (Q < p.hi + k + .012)).all(1))[0]
            if len(m): d[m] = smin(d[m], p(Q[m])[0], k)
        o = np.full(len(Q), .06)
        for p in s.toes[:0 if s.shoe else 1] if s.sock else s.toes:
            m = np.nonzero(((Q > p.lo - .014) & (Q < p.hi + .014)).all(1))[0]
            if not len(m): continue
            e, at, _ = p(Q[m]); web = .0008 + .0125 * (1 - sst(.22, .56, at))
            d[m] = smin(d[m], e, web)
        for p in s.mitt: m = np.nonzero(((Q > p.lo - .024) & (Q < p.hi + .024)).all(1))[0]; o[m] = smin(o[m], p(Q[m])[0], .026) if len(m) else o[m]
        if s.sock: d = smin(d, o, .022 if s.shoe else .012) - (.0034 if s.shoe else .0018)
        return -smin(-d, Q[:, 1] - .0006, .004)                # it stands on its sandal
    def slope(s, P, e=.0007): return np.stack([s(P + e * v) - s(P - e * v) for v in np.eye(3)], 1) / (2 * e)
    def onto(s, P, n=4):
        for _ in range(n): G = s.slope(P); P = P - G / np.maximum((G * G).sum(1), .2)[:, None] * s(P)[:, None]
        return P
    def laid(s, P, lift, n=6):
        """points brought down onto the foot, or up out of it, to this far above the skin"""
        P = np.array(P, float)
        for _ in range(n): G = s.slope(P); P = P - G / np.maximum((G * G).sum(1), .2)[:, None] * (s(P) - lift)[:, None]
        return P
    def chart(s, P):
        """along a toe (0 at its root, 1 at the tip; below 0 on the foot) and from the top of it (0) round to the sole (1): the shader of the hands puts nails and warm skin there"""
        E = [p(P) for p in s.toes]; e = np.stack([x[0] for x in E]); i = e.argmin(0); j = np.arange(len(P)); u, r = np.stack([x[1] for x in E])[i, j], np.stack([x[2] for x in E])[i, j]; up = np.where(s.slope(P)[:, 1] > 0, 0, 1); on = (e[i, j] < .003) & (u > .30); r = np.where(P[:, 1] > s.toes[0].C[0, 1] * .75, np.minimum(r, .5), r); return np.where(on, u, -.9), np.where(on, r, np.clip(.30 + .55 * sst(.022, .004, P[:, 1]) + 0 * up, 0, 1))

def foot(sock=False, high=.150, target=1500):
    """points, normals, chart and triangles of the left one, up to a height"""
    def build():
        f = Foot(sock); P, T = net(f, .0016); N = unit(f.slope(P)); u, r = f.chart(P); K = N[T]; T = T[(np.minimum.reduce([(K[:, i] * K[:, i - 1]).sum(1) for i in range(3)]) > -.35) & (P[T][..., 1] < high).any(1) & ~((N[T][..., 1] < -.75) & (P[T][..., 1] < .004)).all(1)]; return thin(P, N, T, np.zeros(len(P), int), np.where(u > .2, 4., np.where(P[:, 2] > .08, 2., 1.)), target), P, N, np.stack([u, r], 1)
    def tidy(): T, P, N, U = build(); i, j = np.unique(T, return_inverse=True); return dict(P=P[i], N=N[i], U=U[i], T=j.reshape(-1, 3))
    z = kept(__file__, ('foot', sock, high, target), tidy); return z['P'], z['N'], z['U'], z['T']

def cord(m, f, pts, a, b, pal, flag, n=6, rows=18, lift=None, put=lambda P, way=False: P, layer='paint'):
    """a cord or a strap laid over the foot along these points; a wide, b thick (half of each)"""
    P = np.array([V(*p) for p in pts]); k = np.linspace(0, len(P) - 1, rows); C = np.stack([np.interp(k, np.arange(len(P)), P[:, i]) for i in range(3)], 1)
    for _ in range(max(3, rows * rows // 90)): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
    q = f(C); C = np.where((C[:, 1] > .012)[:, None], f.laid(C, (b if lift is None else lift(C[:, 1]))), f.laid(C, b * .8) * [1, 0, 1] + C * [0, 1, 0]); C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4; Y = unit(f.slope(C)); D = unit(np.gradient(C, axis=0)); Y = unit(Y - D * (Y * D).sum(1, keepdims=True)); pipe(m, put(C), put(np.cross(D, Y), way=True), put(Y, way=True), np.full(rows, a), np.full(rows, b), pal, flag, n, 2., tip=False, layer=layer)

def rim(m, f, y, pal, flag, put, n=33, r=.0026):
    """the rolled edge of a shoe, at this height round the ankle"""
    a = np.linspace(0, TAU, n); c = f.body[0][0].C; z = np.interp(y, c[::-1, 1], c[::-1, 2]); C = np.stack([.05 * np.sin(a), 0 * a + y, z + .05 * np.cos(a)], 1)
    for _ in range(9): G = f.slope(C) * [1, 0, 1]; C = C - G / np.maximum((G * G).sum(1), .2)[:, None] * (f(C) - .0006)[:, None]
    Y = unit(f.slope(C) * [1, 0, 1]); pipe(m, put(C), put(np.tile(V(0, 1, 0), (n, 1)), way=True), put(Y, way=True), np.full(n, r * 1.3), np.full(n, r), pal, flag, 7, 2., tip=False)
def edge(n=40, grow=0.):
    """the outline of a sandal, from the heel round by the outer side"""
    z = np.array([-.082, -.079, -.066, -.040, .000, .040, .075, .105, .130, .150, .164, .1705]); o = np.array([.004, .017, .029, .0345, .0355, .0400, .0445, .0455, .0410, .0310, .0150, -.010]); i = np.array([.004, .017, .029, .0340, .0335, .0350, .0395, .0430, .0445, .0420, .0340, .012])
    L = np.concatenate([np.stack([o, z], 1), np.stack([-i, z], 1)[::-1]]); k = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.vstack([L, L[:1]]), axis=0), axis=1))]); q = np.linspace(0, k[-1], n + 1); L = np.vstack([L, L[:1]]); E = np.stack([np.interp(q, k, L[:, j]) for j in (0, 1)], 1)
    for _ in range(2): E[:-1] = (np.roll(E[:-1], 1, 0) + 2 * E[:-1] + np.roll(E[:-1], -1, 0)) / 4; E[-1] = E[0]
    d = np.roll(E[:-1], -1, 0) - np.roll(E[:-1], 1, 0); d = d / np.linalg.norm(d, axis=1, keepdims=True); N = np.stack([d[:, 1], -d[:, 0]], 1); N = np.vstack([N, N[:1]]); return E + N * grow, N
def sandal(m, up, pal, flag, put, n=40, layer='straw'):
    """a sandal of plaited straw, its rim rolled"""
    E, N = edge(n); P3 = lambda o, y: put(np.stack([E[:, 0] + N[:, 0] * o, np.full(len(E), y), E[:, 1] + N[:, 1] * o], 1)); rows = [(0., up - .0010, .35), (.0030, up - .0022, .8), (.0048, up - .0065, 1.), (.0040, up - .0115, .9), (.0012, up - .0150, .4)]; X = np.stack([P3(o, y) for o, y, _ in rows]); w = np.array([c for _, _, c in rows])[:, None, None]; Nn = unit(put(np.stack([N[:, 0], 0 * N[:, 0], N[:, 1]], 1), way=True)[None] * w + V(0, 1, 0) * np.array([1., .75, .1, -.45, -.9])[:, None, None]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(E, axis=0), axis=1))]); grid(m, X, Nn, np.stack([np.repeat(L[None], 5, 0), np.repeat(np.array([0, .004, .009, .014, .018])[:, None], len(E), 1)], -1), layer, pal, flag)
    c = np.array([(0., z) for z in np.linspace(-.070, .150, len(E))]); half = len(E) // 2; A = E[:half + 1]; B = E[::-1][:half + 1]; t = np.linspace(0, 1, 5)[:, None, None]; Q = A[None] * (1 - t) + B[None] * t; X = put(np.stack([Q[..., 0], np.full(Q.shape[:2], up - .0010), Q[..., 1]], -1).reshape(-1, 3)).reshape(5, half + 1, 3); grid(m, X, V(0, 1, 0), Q[..., ::-1], layer, pal, flag)
