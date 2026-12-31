"""Hair. It is combed from the hairline to the place where it is tied, or let fall from a parting, one skin of strands at a time:
every column of such a skin is the way of one lock, so the light runs along the hair and nothing ends in a straight cut.
Directions are (azimuth from the front, elevation) seen from the middle of the head; lengths are metres on a head of natural size (figures.py, on_neck)."""
from forms import *
import faces as Fa
HEAD, FALL, LEFT, RIGHT = 113, 125, 126, 127                  # turns with the head; hangs from it; the two edges of a single hair on it: js/castle/folk.js
# the hairline of one side, from the middle of the brow round the ear to the nape
AROUND = [(1.10, .385), (1.185, .285), (1.27, .155), (1.345, .035), (1.405, -.055), (1.46, -.085), (1.515, -.045), (1.56, .05), (1.60, .18), (1.66, .305), (1.74, .335), (1.82, .315), (1.89, .20), (1.94, .02), (2.02, -.14), (2.18, -.31), (2.40, -.43), (2.66, -.50), (2.90, -.49), (3.05, -.46), (np.pi, -.455)]
MAN = [(0, .715), (.12, .735), (.34, .800), (.52, .812), (.66, .760), (.78, .665), (.90, .555), (1.00, .462)] + AROUND
WOMAN = [(0, .700), (.07, .718), (.20, .752), (.38, .765), (.54, .722), (.68, .648), (.80, .570), (.92, .490), (1.02, .426)] + AROUND
# hair that is drawn straight back passes above the ear; what grows before it is short and lies by itself (temple)
CLEAR = [(1.09, .400), (1.17, .352), (1.27, .330), (1.40, .345), (1.53, .378), (1.65, .398), (1.76, .378), (1.845, .305), (1.905, .185), (1.955, .02), (2.03, -.14), (2.18, -.31), (2.40, -.43), (2.66, -.50), (2.90, -.49), (3.05, -.46), (np.pi, -.455)]
MAN_, WOMAN_ = MAN[:8] + CLEAR, WOMAN[:9] + CLEAR
SIDE = [(1.20, 1.075), (1.04, 1.035), (.930, .975), (.862, .900), (.828, .815), (.826, .725), (.858, .635), (.920, .545), (1.005, .462)] + AROUND      # what is left when the crown is shaved: a round corner over the temple
C = HC + Fa.C0
def arc(line, n=500):
    """a hairline as evenly spaced points: azimuth, elevation, and how far along it they lie"""
    a = np.array(line, float); k = np.linspace(0, len(a) - 1, n * 2); q = np.stack([np.interp(k, np.arange(len(a)), a[:, i]) for i in (0, 1)], 1)
    for _ in range(12): q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4
    L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(q[:, 0]) * np.cos((q[1:, 1] + q[:-1, 1]) / 2), np.diff(q[:, 1])))]) * .1; s = np.linspace(0, L[-1], n); return np.interp(s, L, q[:, 0]), np.interp(s, L, q[:, 1]), s
def scalp(D, who, fill=0.):
    """how far from the middle of the head the skin lies that hair grows on, skull and nape. fill: how far the hair bridges the hollow between the two"""
    D = np.asarray(D, float); return Fa.cast(D, Fa.WHO[who], True) + fill * (.010 if who == 'f' else .0045) * bell(np.arcsin(np.clip(D[..., 1], -1, 1)) + .62, .28) * sst(.10, -.50, D[..., 2])
def between(a, b, t):
    """along the great circle from a to b"""
    o = np.arccos(np.clip((a * b).sum(-1, keepdims=True), -.9999, .9999)); return (np.sin((1 - t) * o) * a + np.sin(t * o) * b) / np.sin(o)
def way(D0, R, t, sag=0.):
    """where a hair rooted at D0 has got to on its way to the tie R; sag lets it hang below the shortest way"""
    S = between(D0, R, t); down = S * S[..., 1:2] - V(0, 1, 0); return unit(S + unit(down) * sag * np.sin(np.pi * np.clip(t, 0, 1)))
def level(S, D0, root, t, s):
    """round a shaved crown the topmost hairs run level to the tie, not over the top; s: how far from the upper edge each is rooted"""
    th, ph = np.arctan2(D0[..., 0], D0[..., 2]), np.arcsin(D0[..., 1]); k = np.exp(-(s / .034) ** 2)[..., None]; g = np.sign(th); t = np.clip(t, 0, 1); q = th + (g * np.pi - th) * t; e = ph + (root - ph) * t ** 1.3 + .035 * np.sin(np.pi * t); return unit(S * (1 - k) + Fa.aim(q, e) * k)
def combed(u): return .5 * np.sin(u * 640 + 1.6 * np.sin(u * 170)) + .32 * np.sin(u * 1010 + 2) + .45 * np.sin(u * 300 + 1)      # the teeth of the comb
def skin(m, pal, P, U, E, wrap=False, layer='paint', loose_=None, cut=0):
    """a grid of points as hair. loose_: from the row 'cut' on it has left the head, and is put there instead. E: how surely there is hair at each, 0 at the very edge; the shader lets it run out hair by hair"""
    n = unit(np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))); o = unit(P - HC - V(0, -.012, -.010)); n = np.where((n * o).sum(-1, keepdims=True) < 0, -n, n); n = unit(n + o * .22)
    if wrap: n[:, 0] = n[:, -1] = unit(n[:, 0] + n[:, -1])
    if loose_ is not None: [(grid(M_, P[q], n[q], np.asarray(U)[q] * TILE[layer] / TILE['paint'], layer, pal), M_.M[-1].__setitem__((slice(None), 2), np.round(254 * np.clip(np.asarray(E)[q], 0, 1)).ravel())) for M_, q in ((m, slice(0, cut + 1)), (loose_, slice(cut, None)))]; return
    grid(m, P, n, np.asarray(U) * TILE[layer] / TILE['paint'], layer, pal)      # on the layer 'cloth' a white cloth is a printed cotton towel: js/castle/folk.js, dyed
    if pal == 'hair': m.M[-1][:, 2] = np.round(254 * np.clip(E, 0, 1)).ravel()
def drawn(m, pal, who, line, root, T=.0085, sag=0., puff=None, rows=20, n=78, soft=.0105, comb=.0007, rise=.0075, end=.007, whole=True, side=False):
    """hair drawn tight over the skull to a tie at the back (root: its elevation there). puff(azimuth, how far on its way): what is let stand off more than T"""
    w = Fa.WHO[who]; th, ph, s = arc(line, n); th, ph, u = np.concatenate([th, (TAU - th)[::-1][1:]]), np.concatenate([ph, ph[::-1][1:]]), np.concatenate([s, (2 * s[-1] - s)[::-1][1:]]); D0 = Fa.aim(th, ph); R = Fa.aim(np.pi, root); t = np.linspace(0, 1, rows)[:, None] ** 1.45; far = np.arccos(np.clip(D0 @ R, -1, 1)); sg = sag(np.minimum(u, 2 * s[-1] - u)) if callable(sag) else np.full(len(u), sag); S = way(D0[None], R, t[..., None], sg[None, :, None]); d = t * far * .1; a = np.minimum(th, TAU - th)
    if not whole: S = level(S, D0, root, t, np.minimum(u, 2 * s[-1] - u))
    nape_, brow_ = bell(np.pi - a, .80), bell(a, .95); lap = rise * (1 + 1.9 * nape_ + 1.6 * brow_ + .9 * bell(a - .90, .20) + (2.6 * bell(a - 1.30, .30) if side else 0)); soft = (soft * (1 + 1.1 * nape_ + .55 * brow_))[None]      # over the brow, at the nape and over the temple it begins thin and flat, one hair at a time, and only then grows thick: a rounded edge there is that of a wig
    h = T * (1 + (puff(a[None], t) if puff else 0)) * (1 - np.exp(-d / lap[None])) * (1 - .35 * sst(.72, 1, t)) + end * sst(.86, 1., t) ** 1.5; E = d / soft
    if not whole: q = np.arccos(np.clip((S * S[:, :1]).sum(-1), -1, 1)), np.arccos(np.clip((S * S[:, -1:]).sum(-1), -1, 1)); q = np.minimum(*q) * .1; h = h * (.10 + .90 * (1 - np.exp(-(q / .0150) ** 1.3))); E = np.minimum(E, q / .0080 + .02) + sst(.8, 1, t)
    joint = 1 - np.exp(-(np.minimum(u, 2 * s[-1] - u) / .007) ** 2) if whole else 1.
    ridge = joint * comb * combed(u)[None] * sst(.0, .012, d) * (1 - .8 * sst(.6, 1, t)) + joint * .0006 * (np.sin(u * 71 + 1.9 * np.sin(u * 33) + 1.1 * np.sin(u * 129))[None] * sst(.004, .03, d) * (1 - sst(.7, 1, t))); P = C + S * (scalp(S, who, 1 - np.exp(-d / .010)) + h + ridge)[..., None]; P[0] = C + S[0] * (scalp(S[0], who) - .0018)[:, None]
    m.hood = S.reshape(-1, 3), (h + ridge).ravel(), line; skin(m, pal, P, np.stack([np.repeat(u[None], rows, 0), np.repeat(d.max(1, keepdims=True), len(u), 1) * .4 + d * .6], -1), E, whole and line[0][0] < .01); return R
def thick_(m, D):
    """how far the combed hair on m stands off the skull in the directions D, 0 where there is none"""
    S, h, _ = m.hood; c = np.asarray(D) @ S.T; w = np.exp((c - 1) / .0009); return (w * h).sum(-1) / np.maximum(w.sum(-1), 1e-12) * (c.max(-1) > .9982)
def strips(m, pal, X, half, E, O):
    """single hairs: X[hair, point], how thick each is there, how sure, and which way is out. Only the line is kept; the shader opens it to the breadth of a hair, or of a pixel if that is more (folk.js, flags 126 and 127)"""
    E = E * np.clip(half / .00030, 0, 1.3); Q = np.stack([X, X], 2); n, k = X.shape[:2]; at = m.k; L = np.concatenate([np.zeros((n, 1)), np.cumsum(np.linalg.norm(np.diff(X, axis=1), axis=-1), 1)], 1); q = np.arange(n)[:, None, None] * k * 2 + np.arange(k - 1)[None, :, None] * 2; T = np.concatenate([q + V(0, 1, 3).astype(int), q + V(0, 3, 2).astype(int)], -1).reshape(-1, 3)
    m.add(Q.reshape(-1, 3), np.repeat(O[:, :, None], 2, 2).reshape(-1, 3), np.stack([np.repeat((np.arange(n) * .0137)[:, None, None], k, 1).repeat(2, 2) + np.array([-.001, .001]), np.repeat(L[..., None], 2, 2)], -1).reshape(-1, 2), T[:0], 'paint', pal); m.T[-1] = T + at
    m.M[-1][:, 2] = np.round(254 * np.clip(np.repeat(E[..., None], 2, 2), 0, 1)).ravel(); m.M[-1][:, 3] = np.tile([LEFT, RIGHT], n * k)
def down(m, pal, who, line, root, T=.0085, sag=0., n=520, seed=1, reach=(.004, .017), over=.0034, stray=0, whole=True):
    """the fine hairs of the hairline: they start a little outside it, thin, and are lost under the comb"""
    r = np.random.RandomState(seed); w = Fa.WHO[who]; th, ph, s = arc(line); k = np.linspace(0, s[-1], 300); q = np.cumsum(1 + 1.8 * bell(np.interp(k, s, th), .95)); q = np.interp(r.rand(n) * q[-1], q, k); a, b = np.interp(q, s, th), np.interp(q, s, ph); g = np.where(r.rand(n) < .5, -1, 1); D0 = Fa.aim(a * g, b); R = Fa.aim(np.pi, root); far = np.arccos(np.clip(D0 @ R, -1, 1)) * .1; L = (reach[0] + (reach[1] - reach[0]) * r.rand(n) ** 1.6) * (1 + .7 * bell(np.pi - a, .8)); k = np.linspace(0, 1, 5); d = (-over * r.rand(n) ** 1.2)[:, None] + L[:, None] * k; sg = (sag(q) if callable(sag) else np.full(n, sag))[:, None, None]
    S = way(D0[:, None], R, (d / far[:, None])[..., None], sg); S = S if whole else level(S, D0[:, None], root, d / far[:, None], q[:, None]); go = unit(np.gradient(S, axis=1)); side = np.cross(S, go); S = unit(S + side * (r.normal(0, .020, n)[:, None] * k ** 2 + r.normal(.010, .019, n)[:, None] * k)[..., None]); h = np.array([.0002, .0008, .0017, .0030, .0042]) * (T / .0085) * (L / .012)[:, None].clip(.35, 1.2) * r.uniform(.8, 1.15, n)[:, None]; strips(m, pal, C + S * (scalp(S, who) + h)[..., None], np.array([.00008, .00014, .00017, .00016, .00008]) * r.uniform(.7, 1.3, n)[:, None], np.array([.18, .34, .48, .56, .34]) * r.uniform(.6, 1.1, n)[:, None], S)
    if stray:                                                 # and a few that got away over the rest
        q = r.rand(stray) * s[-1]; D0 = Fa.aim(np.interp(q, s, th) * np.where(r.rand(stray) < .5, -1, 1), np.interp(q, s, ph)); t = r.uniform(.05, .45, stray)[:, None] + np.linspace(0, 1, 8) * r.uniform(.18, .42, stray)[:, None]; S = way(D0[:, None], R, t[..., None], (sag(q) if callable(sag) else np.full(stray, sag))[:, None, None]); S = S if whole else level(S, D0[:, None], root, t, q[:, None]); go = unit(np.gradient(S, axis=1)); side = np.cross(S, go); k = np.linspace(0, 1, 8); S = unit(S + side * (r.normal(0, .05, stray)[:, None] * np.sin(k * np.pi * r.uniform(.5, 1.6, stray)[:, None]))[..., None])
        h = T * 1.02 + (.0010 + .0042 * r.rand(stray)[:, None] ** 2) * np.sin(np.pi * (.12 + .88 * k)); strips(m, pal, C + S * (scalp(S, who, 1.) + h)[..., None], .00014 * np.ones((stray, 1)) * np.array([.6, 1, 1, 1, 1, 1, .8, .4]), np.full((stray, 8), .38), S)
def frayed(m, pal='hair', over=.40, root=None):
    """the skin just added runs out hair by hair towards its last row; root: between which parts of its length it comes out of the hair it grows from"""
    if pal == 'hair': M = m.M[-1]; P = m.U[-1][:, 1]; k = (P - P.min()) / max(np.ptp(P), 1e-6); M[:, 2] = np.round(254 * np.clip(np.minimum((1.02 - k) / over, 9. if root is None else (k - root[0]) / (root[1] - root[0])), 0, 1))
def lock(m, pts, w, pal='hair', thick=.45, n=7, rows=11, out=None, over=.40, root=None):
    """one lock of hair along a path given from the middle of the head; w = half its breadth from root to tip. It lies flat against the head (or against whatever 'out' points away from)"""
    P = np.array([V(*q) for q in pts]); k = np.linspace(0, len(P) - 1, rows); c = np.stack([np.interp(k, np.arange(len(P)), P[:, i]) for i in range(3)], 1)
    for _ in range(3): c[1:-1] = (c[:-2] + 2 * c[1:-1] + c[2:]) / 4
    d = unit(np.gradient(c, axis=0)); y = unit(c - V(0, -.030, -.012)) if out is None else np.repeat(unit(V(*out))[None], rows, 0); y = unit(y - d * (y * d).sum(-1, keepdims=True)); x = np.cross(d, y); a = np.interp(np.linspace(0, 1, rows), np.linspace(0, 1, len(w)), np.asarray(w, float)); pipe(m, HC + c, x, y, a, np.maximum(a * thick, .0002), pal, 0, n, 2., tip=False); frayed(m, pal, over, root)
def lobe(m, at, r, pal='hair', rot=None, n=18, p=2.2, dir=(0, 0, 1)):
    """a roll of dressed hair: strands run along dir"""
    k = Mesh(); blob(k, (0, 0, 0), r, pal, n=n, p=p); d = unit(V(*dir)); s = unit(np.cross(V(0, 1, 0), d) if abs(d[1]) < .9 else V(1, 0, 0)); u = np.cross(d, s)
    for P, N, U in zip(k.P, k.N, k.U): U[:, 0] = (np.arctan2(P @ s, P @ u) * .055) / TILE['paint']; U[:, 1] = (P @ d) / TILE['paint']
    k.xf((np.eye(3) if rot is None else np.asarray(rot), HC + V(*at))); m.put(k)
def wound(m, ring, pal, turns, thin):
    """a cord wound turn by turn, as one ridged skin (single turns would fall to bits when a figure is thinned for a few steps away). ring(s, up) = the closed line round the lock at s along it, up above the hair"""
    q = np.concatenate([[-1.], *[i * 2 + np.array([-.80, -.38, 0, .38, .80]) for i in range(turns)], [2 * turns - 1.]]); up = np.concatenate([[-1.2], np.tile([.50, .92, 1.02, .92, .50], turns), [-1.2]]) * thin; X = np.array([ring((v - (turns - 1)) * thin * .95, u) for v, u in zip(q, up)]); du = np.gradient(X, axis=1); du[:, 0] = du[:, -1] = X[:, 1] - X[:, -2]; N = unit(np.cross(du, np.gradient(X, axis=0))); mid_ = X[:, :-1].mean((0, 1)); N = np.where(((X - mid_) * N).sum(-1).mean() < 0, -N, N); w = np.linspace(0, .06, X.shape[1]); grid(m, X, N, np.stack([np.broadcast_to(w, X.shape[:2]), np.repeat(q[:, None] * thin, X.shape[1], 1)], -1), 'paint', pal)
def cord(m, at, d, r, pal='white', turns=5, thin=.00125, flat=1.):
    """a paper cord wound round a tied lock"""
    d = unit(V(*d)); x = unit(np.cross(d, V(1, 0, .01) if abs(d[0]) < .9 else V(0, 1, 0))); y = np.cross(d, x); a = np.linspace(0, TAU, 19)
    wound(m, lambda s, up: HC + V(*at) + d * s + x * (np.cos(a) * (r + up))[:, None] + y * (np.sin(a) * (r * flat + up))[:, None], pal, turns, thin)
def bind(m, laid, at, pal='white', turns=5, thin=.0012, give=1.09):
    """a paper cord wound close round a lock: laid = what tube() gave back for it, at = the place, from the middle of the head"""
    C_, A_, B_ = laid; s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C_, axis=0), axis=1))]); s0 = s[int(np.argmin(np.linalg.norm(C_ - HC - V(*at), axis=1)))]; I = lambda q, v: np.stack([np.interp(q, s, v[:, i]) for i in range(3)]) if v.ndim > 1 else np.interp(q, s, v); D_ = unit(np.gradient(C_, axis=0)); a = np.linspace(0, TAU, 21)
    def ring(s_, up): q = s0 + s_; d = unit(I(q, D_)); x = unit(V(1, 0, 0) - d * d[0]); z = np.cross(x, d); return I(q, C_) + x * (np.cos(a) * (I(q, A_) * give + thin * .5 + up))[:, None] + z * (np.sin(a) * (I(q, B_) * give + thin * .5 + up))[:, None]
    wound(m, ring, pal, turns, thin)
def brush(m, laid, pal, n=16, back=.012, seed=3):
    """the cut end of a bound lock: one face of hair ends, a little uneven, and round its rim a few hairs that stand out from the rest"""
    C_, A_, B_ = laid; r = np.random.RandomState(seed); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C_, axis=0), axis=1))]); at = lambda q: np.stack([np.interp(q, s, C_[:, i]) for i in range(3)]) - HC; e = at(s[-1]); f = unit(e - at(s[-1] - .004)); x = unit(np.cross(f, V(1, 0, 0))); x, y = unit(np.cross(x, f)), x
    a = np.linspace(0, TAU, 29); q = np.array([1.01, .97, .84, .62, .34, .02])[:, None]; wob = 1 + (.022 * np.sin(5 * a + .7) + .016 * np.sin(11 * a + 2.)) * q; h = .0011 * (1 - q ** 4) + .00035 * np.sin(4 * a + 9 * q) * (1 - q) * q * 4 - .0010 * (q > 1); ox, oy = np.cos(a) * A_[-1] * q * wob, np.sin(a) * B_[-1] * q * wob
    X = HC + e + f * h[..., None] + x * ox[..., None] + y * oy[..., None]; N = unit(f + (x * np.cos(a)[None, :, None] + y * np.sin(a)[None, :, None]) * (.75 * q ** 5)[..., None]); grid(m, X, N, np.stack([ox + .03, oy * 40], -1), 'paint', pal)
    for i in range(n): a_ = (i + r.uniform(-.3, .3)) * TAU / n; o = x * np.cos(a_) * A_[-1] + y * np.sin(a_) * B_[-1]; L = r.uniform(.0006, .0030); lock(m, [at(s[-1] - back) + o * .97, at(s[-1] - back * .5) + o * .99, e + o * 1. - f * .0004, e + o * r.uniform(.98, 1.05) + f * L], (.0010, .0017, .0014, .0003), pal, thick=.6, n=5, rows=5, out=y * (1 if np.sin(a_) >= 0 else -1), over=.05)
def seat(who, root, up=0.):
    """the place of a tie, from the middle of the head, and the way straight out of the skull there"""
    D = Fa.aim(np.pi, root); return Fa.C0 + D * (float(Fa.cast(D[None], Fa.WHO[who], True)[0]) + up), D

# ---------------------------------------------------------------- how men wear it
OVER = lambda a, t: .38 * bell(a - 1.70, .55) * bell(t - .30, .35)      # a little fuller over the ears
TOP = lambda a, t: OVER(a, t) - .32 * bell(a, .95) * bell(t - .06, .20) + .20 * bell(t - .50, .3)      # close to the skull from the brow back
FLAT = lambda a, t: -.30 * bell(a - 1.65, .60) * bell(t - .25, .40) - .30 * bell(a, .95) * bell(t - .06, .20) - .34 * bell(np.pi - a, .95) * bell(t - .16, .30) + .16 * bell(t - .55, .3)      # drawn tight all round, as a man's is who ties it on the crown
HIGH_ = lambda a, t: OVER(a, t) + .80 * bell(a, .95) * bell(t - .20, .22) + .25 * bell(t - .45, .3)      # or standing up from the brow a little before it goes back
def ichomage(m, pal, who='m'):
    """the shaved crown, the sides drawn back and a knot folded forward over it: how a townsman wore his hair"""
    sag = lambda q: .08 * np.exp(-((q - .055) / .05) ** 2); drawn(m, pal, who, SIDE, 1.10, .0088, sag, OVER, whole=False, end=.004, rise=.0110); down(m, pal, who, SIDE, 1.10, .0088, sag, 340, 3, stray=22, whole=False); burns(m, pal, who)
    # bound at the root, bent back on itself, bound again, and the end laid forward along the shaved crown, where it touches; there it is cut straight, two fingers wide
    b, D = seat(who, 1.10, .004); lobe(m, b + V(0, -.005, .000), (.0180, .0085, .0160), pal, n=16); on = lambda e, off: over(who, [(np.pi, e, off)])[0] if e <= np.pi / 2 else over(who, [(0., np.pi - e, off)])[0]
    A, B = b + V(0, .0050, -.0040), on(1.36, .0118); laid = tube(m, [HC + q for q in (b + V(0, -.006, .002), A, b + V(0, .0125, -.0066), on(1.10, .0182) + V(0, .001, -.001), on(1.23, .0148), B, on(1.52, .0104), on(1.74, .0096), on(1.94, .0091), on(2.10, .0086))], [.0150, .0102, .0108, .0120, .0114, .0104, .0116, .0128, .0134, .0136], [.0125, .0100, .0104, .0110, .0106, .0098, .0102, .0100, .0096, .0092], pal, n=18, rows=44, close=False, strand=True)
    e = laid[0][-1] - HC; f_ = unit(e - laid[0][-3] + HC); x_, y_ = V(1, 0, 0), unit(np.cross(f_, V(1, 0, 0))); a_ = np.linspace(0, TAU, 21); r_ = np.array([.0004, 1.])[:, None]; X = HC + e + f_ * .0008 * (1 - r_[..., None]) + (x_ * (np.cos(a_) * laid[1][-1])[:, None] + y_ * (np.sin(a_) * laid[2][-1])[:, None])[None] * r_[..., None]; grid(m, X, f_, np.stack([np.cos(a_)[None] * r_ * .010, np.sin(a_)[None] * r_ * .010], -1), 'paint', pal); m.M[-1][:, 2] = 255 if pal != 'hair' else 254; brush(m, laid, pal)
    bind(m, laid, A, turns=5); bind(m, laid, B, turns=4, thin=.0011)
def full(m, pal, who, root, T=.0090, seed=1, stray=34, sag=.06, comb=.0007, puff=TOP, line=None): line = line or (MAN if root > 1.06 else MAN_); drawn(m, pal, who, line, root, T, sag, puff, rows=24, comb=comb, rise=.0060, side=line is not MAN); down(m, pal, who, line, root, T, sag, 620, seed, stray=stray); (burns if line is MAN else temple)(m, pal, who)
def over(who, A):
    """places over the skull, given as (azimuth, elevation, how far off it), from the middle of the head"""
    A = np.asarray(A, float); D = Fa.aim(A[..., 0], A[..., 1]); return Fa.C0 + D * (Fa.cast(D, Fa.WHO[who], True) + A[..., 2])[..., None]
def fall(who, az, el, off, L, tuck=.008, lean=0., n=6):
    """a lock that comes out from under the combed hair at (az, el) and hangs free, its end turned in a little"""
    P = over(who, [(az - .12, el + .44, off * .35), (az - .04, el + .20, off * .75), (az, el, off)]); q = np.linspace(0, 1, n + 1)[1:, None]; out = unit(P[-1] * V(1, 0, 1)); return np.concatenate([P, P[-1] + out * (.0030 * np.sin(np.pi * q) - tuck * q ** 2) - V(0, L, 0) * q + V(0, 0, lean) * q ** 2])
def temple(m, pal, who, low=-.03, seed=5, n=330):
    """before the ear the hair of the head runs on downward, as black as the rest, narrower and narrower; only its last finger's breadth thins out into single short hairs on the skin"""
    man = who in 'moab'; foot_ = -.03 if man else .08; v, w = np.meshgrid(np.linspace(0, 1, 18), np.linspace(0, 1, 17), indexing='ij'); f = np.interp(v, [0, .30, .55, .80, 1.], [1.02, 1.15, 1.262, 1.360, 1.432] if man else [1.06, 1.20, 1.315, 1.400, 1.450]); b = np.interp(v, [0, .35, .7, 1.], [1.68, 1.610, 1.560, 1.492]); a = f + (b - f) * w; e = .52 - (.52 - foot_) * v; W = (b - f) * .084; ends = 1.02 - .34 * np.abs(2 * w - 1.12) ** 1.5 + np.random.RandomState(seed + 9).uniform(-.17, .10, 17)[None]; edge = np.minimum(np.minimum(w * W / .0042, (1 - w) * W / .0030), (ends - v) / .34); D = Fa.aim(a, e); X = C + D * (Fa.cast(D, Fa.WHO[who], False) + .0003 + .0013 * np.clip(edge, 0, 1) + .00022 * combed(a * .084))[..., None]
    for g_ in (-1, 1) if man else (): skin(m, pal, (X - C) * V(g_, 1, 1) + C, np.stack([a * .084 + (.4 if g_ < 0 else 0), v * .5 * .084], -1), edge)
    r = np.random.RandomState(seed); N = 2 * n; g = np.where(np.arange(N) < n, -1, 1); v = r.rand(N) ** 1.35; u = r.beta(1.5, 1.2, N); a = (1.10 + .26 * v ** .8) * (1 - u) + (1.545 - .045 * v) * u; e = .43 - (.43 - low) * v; q = np.linspace(0, 1, 4); l = r.uniform(.009, .020, N) * (1 - .45 * v); az = a[:, None] + (r.normal(.10, .05, N) * l / .015)[:, None] * q; D = Fa.aim(az, e[:, None] - l[:, None] / .084 * q); X = C + D * (Fa.cast(D, Fa.WHO[who], False) + .0004 + .0016 * np.sin(np.pi * q * .8))[..., None]
    X, D = ((x - o) * np.stack([g, np.ones(N), np.ones(N)], -1)[:, None] + o for x, o in ((X, C), (D, 0.))); strips(m, pal, X, .00021 * np.array([.8, 1, .9, .4]) * r.uniform(.75, 1.2, N)[:, None], np.array([.90, .86, .66, .16]) * (r.uniform(.6, 1., N) * (1 - .45 * v))[:, None], D)
def burns(m, pal, who, n=95, L=(.006, .017), seed=12, thick=.00015):
    """before the ear the hair thins out, short and downward: no edge anywhere"""
    r = np.random.RandomState(seed); g = np.where(np.arange(2 * n) < n, -1, 1); a, e, l = r.uniform(1.335, 1.545, 2 * n), .13 - .20 * r.rand(2 * n), r.uniform(*L, 2 * n); q = np.linspace(0, 1, 5); az = a[:, None] + r.normal(.05, .035, 2 * n)[:, None] * q; D = Fa.aim(az, e[:, None] - l[:, None] / .080 * q); X = C + D * (Fa.cast(D, Fa.WHO[who], False) + .0008 + .0013 * np.sin(np.pi * q * .8))[..., None]; X, D = ((v - o) * np.stack([g, np.ones(2 * n), np.ones(2 * n)], -1)[:, None] + o for v, o in ((X, C), (D, 0.))); strips(m, pal, X, thick * np.array([.8, 1, 1, .8, .3]) * np.ones((2 * n, 1)), np.array([.70, .62, .52, .36, .12]) * r.uniform(.5, 1., 2 * n)[:, None], D)
def loose(m, pal, paths, seed, j=.0016, thick=.00018, rows=12):
    """single hairs that keep company with a lock"""
    r = np.random.RandomState(seed); k = np.linspace(0, 1, rows); X = []
    for P in paths: c = np.stack([np.interp(k, np.linspace(0, 1, len(P)), P[:, i]) for i in range(3)], 1); [c.__setitem__(slice(1, -1), (c[:-2] + 2 * c[1:-1] + c[2:]) / 4) for _ in range(2)]; X.append(c + r.normal(0, j, 3) * (.3 + 2.2 * k[:, None] ** 1.5))
    X = np.array(X); strips(m, pal, HC + X, thick * np.interp(k, [0, .2, .7, 1], [.6, 1, .9, .3]) * np.ones((len(X), 1)), np.full((len(X), rows), .55), unit(X - V(0, -.02, -.01)))
def strand(m, who, line, az, L, off, lean):
    """the way of a lock that has slipped out of the combed hair on m: it starts well inside it, comes out from under its edge at the azimuth az, and hangs L down the cheek, half straight, half following the face; off: how far it keeps from the skin"""
    a_, e_, _ = arc(line); e0 = np.interp(az, a_, e_); q = np.array([(-.17, .56), (-.11, .36), (-.055, .19), (-.018, .07)]); A, E = az + q[:, 0], e0 + q[:, 1]; D = Fa.aim(A, E); top = Fa.C0 + D * (Fa.cast(D, Fa.WHO[who], True) + np.maximum(thick_(m, D) - np.array([.0046, .0038, .0026, .0010]), .0012))[:, None]
    D = Fa.aim(az, e0 - .04); P0 = Fa.C0 + D * (Fa.cast(D[None], Fa.WHO[who], False)[0] + off * .9); u = np.linspace(0, 1, 8)[1:]; y = P0[1] - L * u; az_ = az - lean / .08 * u ** 1.5; e = np.full(7, e0)
    for _ in range(5): D = Fa.aim(az_, e); R = Fa.cast(D, Fa.WHO[who], False) + off; e = e + np.clip((y - (Fa.C0 + D * R[:, None])[:, 1]) / .085, -.3, .3)
    near_ = Fa.C0 + Fa.aim(az_, e) * (Fa.cast(Fa.aim(az_, e), Fa.WHO[who], False) + off)[:, None]; free_ = np.stack([np.full(7, P0[0]), y, P0[2] + lean * u ** 1.5], 1); free_ += unit(P0 * V(1, 0, 1)) * (.0022 * np.sin(np.pi * u))[:, None]; h = np.maximum(.62 * u, 0)[:, None]; hang = free_ * (1 - h) + near_ * h; hang[:, 1] = y; return np.concatenate([top, P0[None], hang])
def sidelocks(m, pal, who, n=3, L=(.050, .085), w=.0030, seed=2, span=(1.13, 1.30), hairs=9, even=False):
    """what hangs before the ears. even: cut to one length, as a girl's is; otherwise every lock runs out to a point"""
    r = np.random.RandomState(seed); w_, line = Fa.WHO[who], np.array(m.hood[2])
    for s in (-1, 1):
        k = r.uniform(.88, 1.10); F = [(i + .5) / n for i in range(n)]; mk = lambda f, j=1., l=None: strand(m, who, line, span[0] + (span[1] - span[0]) * f + r.normal(0, .012) * j, (r.uniform(*L) if l is None else l) * k, r.uniform(.0030, .0052) + .0008 * j, r.normal(.002, .004) * j) * V(s, 1, 1)
        if even:                                              # one lock that hangs as a whole and only parts towards its ends: slender tresses that start side by side, each a little longer or shorter than the next and bent its own way
            for f, L_, b_ in ((.28, .80, .0068), (.37, .97, .0036), (.45, .88, .0014), (.53, 1., -.0010), (.61, .90, -.0036), (.69, .74, -.0062)):
                for i in range(n // 2): q = r.uniform(.62, 1.) * w; P_ = mk(f + r.normal(0, .026), .5, L[1] * L_ * r.uniform(.88, 1.)); P_ = P_ + V(0, 0, b_ + r.normal(0, .0012)) * np.linspace(0, 1, len(P_))[:, None] ** 1.9; lock(m, P_, (q * .60, q, q * 1.02, q * .84, q * .52, q * .22, .0002), pal, thick=.62, n=6, rows=24, over=.46)
            loose(m, pal, [(lambda P_: P_ + V(0, 0, r.normal(0, .0060)) * np.linspace(0, 1, len(P_))[:, None] ** 1.8)(mk(r.uniform(.24, .74), .7, L[1] * r.uniform(.70, 1.08))) for _ in range(hairs)], seed + 40 + s, .0008)
        for f in () if even else F:
            for _ in range(3): q = r.uniform(.42, .78) * w; lock(m, mk(f + r.normal(0, .15), 1.25), (q * .55, q * .85, q, q * .80, q * .42, .0003), pal, thick=.55, n=6, rows=24, over=.34)
        if not even: loose(m, pal, [mk(r.uniform(0, 1.), 1.1) for _ in range(hairs)], seed + s, .0009)
def fringe(m, pal, who, seed, part=0., sides=((-1, 5), (1, 5)), reach=(.40, .95), tip=(.12, .36), w=.0046, lift=.0155, top=1.30, hairs=16):
    """the front hair falls from the parting to either side of the brow, lock by lock, the skin showing between"""
    r = np.random.RandomState(seed); q = np.linspace(0, 1, 9)
    def path(s, f, j=1.): a1 = reach[0] + (reach[1] - reach[0]) * f + r.normal(0, .05) * j; e1 = tip[1] + (tip[0] - tip[1]) * f + r.normal(0, .045) * j; return over(who, np.stack([part + s * (.02 + a1 * q ** r.uniform(1.00, 1.60)) + r.normal(0, .055) * j * np.sin(np.pi * q ** 1.6), top + (e1 - top) * q ** r.uniform(.86, 1.06), np.interp(q, [0, .25, .5, .8, 1], [.004, .0115, lift, lift * .82, .0048]) * r.uniform(.90, 1.15)], -1))
    for s, n in sides:
        for i in range(n):
            for z, j in ((r.uniform(.70, 1.30), 1.), (r.uniform(.28, .50), 1.9)): k = z * w; lock(m, path(s, (i + r.uniform(.2, .8)) / n, j), (k * .5, k, k * .96, k * .66, k * .32, .0003), pal, thick=.26, n=6, rows=16, over=.30)
        loose(m, pal, [path(s, r.uniform(-.1, 1.1), 1.8) for _ in range(hairs * n // 5)], seed + 7 * s + 20)
def wisps(m, pal, k=1., seed=2, who='m'): sidelocks(m, pal, who, 2, (.038 * k, .070 * k), .0021, seed, hairs=7)
def forelocks(m, pal, who, seed, sides=((1, 3), (-1, 2)), end=(.30, .52), w=.0019, part=.10):
    """what has slipped out over the brow: a few thin locks that come from under the combed hair, bow out a little and fall to one side and the other, each to a length of its own"""
    r = np.random.RandomState(seed); q = np.linspace(0, 1, 11); a_, e_, _ = arc(np.array(m.hood[2]))
    def path(s, i, j=1.):
        az0 = part + s * (.035 + .085 * i + r.normal(0, .025)); e0 = np.interp(abs(az0), a_, e_); e1 = r.uniform(*end) - .05 * i; go = s * (.26 + .10 * i + r.normal(0, .07) * j); E = e0 + .30 + (e1 - e0 - .30) * q; A = az0 + go * np.clip((q - .22) / .78, 0, 1) ** 1.25 + s * r.normal(.03, .02) * np.sin(np.pi * q); D = Fa.aim(A, E); return Fa.C0 + D * (Fa.cast(D, Fa.WHO[who], True) + np.interp(q, [0, .16, .30, .55, .80, 1], [.0030, .0085, .0128, .0120, .0078, .0050]) * r.uniform(.9, 1.12))[:, None]
    for s, n in sides:
        for i in range(n):
            P = path(s, i)
            for z in (1., .62, .45): k = w * z * r.uniform(.8, 1.2); lock(m, P + r.normal(0, .0011, 3) * q[:, None] + V(r.normal(0, .0028), 0, 0) * q[:, None] ** 2, (k * .5, k, k, k * .74, k * .36, .0002), pal, thick=.40, n=6, rows=20, over=.32)
            loose(m, pal, [P + r.normal(0, .0016, 3) + V(r.normal(0, .0045), 0, 0) * q[:, None] ** 1.5 for _ in range(5)], seed + 31 * i + 7 * s, .0009, .00015)
def nape(m, pal, who, n=420, seed=17):
    """what is too short to be combed up behind: it lies on the neck and thins out downward, each hair its own way"""
    r = np.random.RandomState(seed); lo = MAN; g = np.where(r.rand(n) < .5, -1, 1); a = np.pi - 1.25 * r.rand(n) ** .9; e = np.interp(a, *zip(*lo)) + r.uniform(-.01, .10, n); L = r.uniform(.008, .026, n) * (1 - .45 * ((np.pi - a) / 1.25) ** 2); q = np.linspace(0, 1, 6); az = a[:, None] + (r.normal(-.02, .07, n)[:, None] * q + r.normal(0, .045, n)[:, None] * np.sin(q * 3.)); D = Fa.aim(az, e[:, None] - L[:, None] / .085 * q); X = C + D * (Fa.cast(D, Fa.WHO[who], False) + .0006 + .0030 * (1 - q) + .0012 * np.sin(np.pi * q))[..., None]
    X, D = ((v - o) * np.stack([g, np.ones(n), np.ones(n)], -1)[:, None] + o for v, o in ((X, C), (D, 0.))); strips(m, pal, X, .00026 * np.array([1, 1, 1, .9, .7, .3]) * r.uniform(.7, 1.3, n)[:, None], np.array([.9, .9, .82, .66, .42, .14]) * r.uniform(.6, 1., n)[:, None], D)
def chasen(m, pal, who='m', tie='deepred'):
    """all the hair combed back off the brow and bound on the crown, the cord wound up and up, its end standing like a tea whisk above the head: a man of the sword"""
    root = 1.20; full(m, pal, who, root, .0078, 2, 34, .02, .0008, FLAT, MAN_); forelocks(m, pal, who, 61); wisps(m, pal, .8, 14, who); b, D = seat(who, root, .004); d = unit(V(0, .95, -.30)); x = V(1, 0, 0); y = np.cross(d, x); b = b - d * .0060; lobe(m, b - d * .001, (.0215, .0130, .0205), pal, n=18); [cord(m, b + d * q, d, .0106 - .010 * (q - .015), tie, 7) for q in (.0150, .0238, .0326)]; tube(m, [HC + b + d * q for q in (-.004, .006, .020, .036, .050)], [.0125, .0098, .0094, .0094, .0112], [.0125, .0098, .0094, .0094, .0112], pal, n=14, rows=12, close=False, strand=True)
    for i in range(30): a = i * 2.39996; q = .10 + .90 * np.sqrt(i / 29); o = (x * np.cos(a) + y * np.sin(a)) * q; L = .050 + .011 * np.sin(i * 7.) - .010 * q; lock(m, [b + d * .036 + o * .006, b + d * .048 + o * .0085, b + d * (.044 + L * .55) + o * .015, b + d * (.042 + L) + o * .024 + V(0, .002, -.008)], (.0036, .0044, .0044, .0012), pal, thick=.7, n=6, rows=8, over=.30)
def tabusa(m, pal, who='m', tie='red', rough=False):
    """bound high and let fall behind: a young man, or one who bows to nobody. The knot stands up where everybody sees it"""
    root = 1.18; full(m, pal, who, root, .0084 if rough else .0078, 4, 70 if rough else 40, .02, .0011 if rough else .0008, FLAT, MAN_); b, _ = seat(who, root, .005); d = unit(V(0, .95, -.32)); lobe(m, b - d * .003, (.0205, .0150, .0170), pal, n=16); cord(m, b + d * .0110, d, .0120, tie, 8)
    if rough: sidelocks(m, pal, who, 2, (.022, .040), .0018, 8, hairs=8); forelocks(m, pal, who, 77, ((1, 2), (-1, 4)), (.24, .50), .0023, -.12)
    e = .56 if rough else 1.; T = lambda x, z: [b + V(x * .2, 0, 0), b + d * .020 + V(x * .45, 0, z * .3), b + d * .034 + V(x * .6, .001, z * .5), V(x * .60, b[1] + .036, b[2] - .042 + z * .7), V(x * .55, b[1] + .008, b[2] - .076 + z * .6), V(x * 1.05, b[1] - .062 * e, b[2] - .094 + z), V(x * .90, b[1] - .155 * e, b[2] - .094 + z), V(x * .35, b[1] - .245 * e - abs(x), b[2] - .080 + z * .6)]
    laid = tube(m, [HC + q for q in T(0, 0)], [.0118, .0120, .0150, .0162, .0138, .0182, .0122, .0016], [.0118, .0116, .0126, .0130, .0118, .0128, .0085, .0014], pal, n=20, rows=36, close=False, strand=True); frayed(m, pal, .34); r = np.random.RandomState(9); bind(m, laid, V(0, b[1] + .016, b[2] - .074), tie, 9 if not rough else 6, .00125, 1.22)      # and wound once more where it turns down, for whoever walks behind him
    for i in range(16): x, z = r.normal(0, .0125), r.uniform(-.015, .010); lock(m, T(x, z), (.0040, .0050, .0060, .0062, .0056, .0066, .0042, .0004), pal, thick=.50, n=6, rows=19, over=.36)
def rough(m, pal, who='m', tie='tea'):
    """tied out of the way in a hurry"""
    tabusa(m, pal, who, tie, True)
def court(m, pal, who='m'): full(m, pal, who, 1.05, .0072, 6, 8)
def tucked(m, pal, who='m'):
    """under a hat: drawn back flat, nothing before the face"""
    full(m, pal, who, .62, .0060, 7, 10, .02)
def tufts(m, pal, who, lo, n, seed, off, sweep, w=.0062, cut=(.0, .08), top=1.42, stop=0., curl=0.):
    """locks laid one over the other from the crown down to the edge lo; sweep = how far they are combed round to one side"""
    r = np.random.RandomState(seed); W = Fa.WHO[who]; q = np.linspace(0, 1, 7)
    for i in range(n):
        a = i * 2.39996 % TAU; d = min(a, TAU - a); g = np.sign(np.pi - a) or 1.; e1 = float(np.interp(d, *zip(*lo))) - r.uniform(*cut); e0 = min(top, e1 + r.uniform(.55, .95)); s = sweep * np.exp(-(d / .9) ** 2) + r.normal(0, .05); T = a + s * q ** 1.4 - g * .10 * (1 - q) + curl * np.sin(q * 5.2 + i); E = e0 + (e1 - e0) * q; h = off * np.array([.80, 1.05, 1.18, 1.18, 1.06, .85, .60 + stop]) * r.uniform(.92, 1.16); D = Fa.aim(T, E); P = Fa.C0 + D * (scalp(D, who) + h)[:, None]; k = r.uniform(.75, 1.25); lock(m, P, (w * .55 * k, w * k, w * 1.05 * k, w * .72 * k, .0006), pal, thick=.24, n=5, rows=9, over=.45)
def waves(m, pal, who='m'):
    """a foreigner's hair: brushed back, waved, down to the collar"""
    drawn(m, pal, who, MAN, -.10, .0125, .02, lambda a, t: .5 * bell(a - 1.6, .8), comb=.0016, soft=.012); down(m, pal, who, MAN, -.10, .0125, .02, 380, 8, stray=70); lo = [(d, e - (.30 * sst(.9, 1.3, d) * (1 - .70 * sst(1.9, 2.5, d)) + .02)) for d, e in MAN]; tufts(m, pal, who, [(d, e if d > 1.0 else 1.25) for d, e in lo], 120, 8, .0165, .0, .0070, (.0, .10), curl=.10)

# ---------------------------------------------------------------- how women and children wear it
def swept(m, big=1., who='f'):
    """a woman's hair dressed up off the neck: a soft roll at the brow, full at the sides, a pouch at the nape"""
    puff = lambda a, t: 1.15 * big * bell(a - 1.45, .55) * bell(t - .36, .30) + .75 * big * bell(a, .60) * bell(t - .30, .24) + .95 * big * bell(a - np.pi, .62) * bell(t - .24, .20); drawn(m, 'hair', who, WOMAN, 1.12, .0098, .03, puff, rows=22, n=84); down(m, 'hair', who, WOMAN, 1.12, .0098, .03, 480, 5, (.004, .017), stray=22); burns(m, 'hair', who, 60, (.005, .014), 14, .00012); big > .5 and sidelocks(m, 'hair', who, 1, (.030, .055), .0014, 6, (1.16, 1.24), 5)
def comb_(m, X, n, pal, thick=.0040):
    """a comb, from its front face X[row, along]: a back, and a rounded rim between the two"""
    n = unit(V(*n)); X = np.asarray(X, float); grid(m, X, n, X[..., :2], 'paint', pal); grid(m, X - n * thick, -n, X[..., :2], 'paint', pal); e = np.concatenate([X[0, :1], X[-1], X[0, -1:]]); o = unit(e - X.mean((0, 1))); q = np.array([(0., 0.), (.0011, .28), (.0011, .72), (0., 1.)]); R = np.stack([e + o * a - n * thick * b for a, b in q]); grid(m, R, np.stack([unit(o + n * (.5 - b) * 1.6) for _, b in q]), np.stack([np.broadcast_to(np.arange(len(e)) * .004, R.shape[:2]), np.broadcast_to(q[:, 1:] * thick, R.shape[:2])], -1), 'paint', pal)
def pins(m, pin, comb):
    th = np.linspace(-1.2, 1.2, 15); comb_(m, np.stack([HC + V(0, .1165, .008) + np.stack([np.sin(th) * .033, np.cos(th) * .021 * k, np.full(15, -.009 * k)], -1) for k in (.35, 1.)]), (0, .3, 1), comb)
    if pin: cyl(m, HC + V(-.070, .127, -.040), HC + V(.074, .136, -.040), .0020, None, 6, 'metal', pin); blob(m, HC + V(.076, .1363, -.040), (.0052, .0052, .0052), 'red', n=10)
def nihongami(m, pin='gold', comb='deepred', plain=False):
    """the Shimada: a broad loop of hair laid front to back over the crown and tied in at the waist"""
    swept(m); P = [HC + V(0, y, z) for y, z in ((.103, -.052), (.111, -.030), (.119, -.011), (.133, .001), (.147, -.007), (.148, -.028), (.1330, -.050), (.149, -.071), (.152, -.092), (.140, -.110), (.122, -.107), (.111, -.086), (.103, -.060))]; tube(m, P, [.016, .028, .036, .040, .039, .033, .0215, .034, .041, .043, .037, .027, .016], [.010, .0098, .0098, .0108, .0120, .0125, .0100, .0125, .0120, .0108, .0098, .0098, .010], 'hair', n=22, rows=58, close=False, strand=True)
    blob(m, HC + V(0, .1235, -.050), (.0262, .0232, .0078), 'red', n=20, p=2.5); lobe(m, (0, .104, -.052), (.027, .016, .028), n=14)          # the scrap of silk that draws the loop in
    if not plain: pins(m, pin, comb)
def marumage(m, comb='ochre'):
    """a married woman's round knot, set low on the crown over a bright scrap of silk"""
    swept(m, .7); lobe(m, (0, .105, -.056), (.028, .018, .028), n=14); lobe(m, (0, .124, -.066), (.0400, .0185, .0345), rot=rx(-.42), dir=(1, 0, 0), n=26, p=2.3); blob(m, HC + V(0, .116, -.054), (.0360, .0095, .0300), 'red', n=20, rot=rx(-.42)); pins(m, None, comb)
def kushimaki(m, comb='ochre'):
    """twisted up into a coil on the crown and held with a comb: at work, or just out of the bath"""
    swept(m, .80); b, D = seat('f', 1.20, .006); x = V(1, 0, 0); y = np.cross(D, x); a = np.linspace(-.6, TAU * 2.1, 58); k = np.linspace(1, .20, 58); P = HC + b + D * (.004 + .030 * (1 - k))[:, None] + (x * (np.cos(a) * .0330 * k)[:, None] + y * (np.sin(a) * .0285 * k)[:, None]); lobe(m, b - D * .002, (.040, .012, .036), n=16)
    tube(m, P, np.interp(np.linspace(0, 1, 9), [0, .1, .6, 1], [.010, .0170, .0158, .006]), np.interp(np.linspace(0, 1, 9), [0, .1, .6, 1], [.009, .0150, .0142, .006]), 'hair', n=14, rows=76, close=False, strand=True); pins(m, None, comb)
EDGE = [(0., .775), (.16, .795), (.36, .785), (.54, .710), (.70, .598), (.86, .465), (1.02, .355), (1.18, .290), (1.34, .285), (1.52, .345), (1.65, .385), (1.77, .355), (1.86, .245), (1.93, .07), (2.02, -.12), (2.17, -.29), (2.40, -.41), (2.66, -.475), (2.90, -.470), (3.04, -.445)]      # the foremost strand, tucked behind the ear
VEIL = [(0., .820), (.16, .838), (.36, .812), (.54, .725), (.70, .618), (.86, .502), (1.00, .390), (1.14, .260), (1.28, .110), (1.40, -.05), (1.50, -.20)]      # the same let fall over the ear
def parted(m, who='f', veil=False, T=.0120):
    """parted in the middle and let fall to the nape, in one fall from the parting to where it is caught"""
    w = Fa.WHO[who]; line = np.array(VEIL if veil else EDGE); back = np.array([(np.pi, e) for e in np.linspace(1.32, .04 if veil else -.435, len(line))]); k = np.linspace(0, len(line) - 1, 40); f = lambda a: (lambda q: ([q.__setitem__(slice(1, -1), (q[:-2] + 2 * q[1:-1] + q[2:]) / 4) for _ in range(4)], q)[1])(np.stack([np.interp(k, np.arange(len(a)), a[:, i]) for i in (0, 1)], 1)); A, B = Fa.aim(*f(line).T), Fa.aim(*f(back).T); u = np.linspace(0, 1, 58) ** 1.35
    S = between(A[:, None], B[:, None], u[None, :, None]); S[0, :, 0] = 0; S = unit(S); th, ph = np.abs(np.arctan2(S[..., 0], S[..., 2])), np.arcsin(S[..., 1]); d = np.concatenate([np.zeros((1, 58)), np.cumsum(np.linalg.norm(np.diff(S, axis=0), axis=-1), 0)]) * .1; e = u[None] * np.arccos(np.clip((A * B).sum(-1), -1, 1))[:, None] * .1; t = np.linspace(0, 1, 40)[:, None]
    ear = 1.05 * bell(th - 1.74, .40) * bell(ph + .02, .46) if veil else 0; h = T * (.22 + .78 * (1 - np.exp(-d / .013))) * (1 + ear + .22 * bell(th - 1.5, .7) * bell(ph - .3, .5)) * (1 - np.exp(-e / (.0050 if not veil else .0035))) * (1 - .30 * sst(.80, 1, t)); a = u * .125
    if veil: h = h / (1 - .30 * sst(.80, 1, t))
    ridge = .0008 * combed(a)[None] * sst(.0, .012, d) + .0010 * np.sin(a * 110 + 1.2 * np.sin(a * 47))[None] * sst(.004, .03, d); D = scalp(S, who, 1 - np.exp(-e / .010)); P = C + S * (D + h + ridge * (1 - np.exp(-e / .006)))[..., None]
    if veil:                                                  # from where the head is widest it hangs: it does not follow the skull in again
        free = sst(1.05, 1.35, th) * sst(.45, .1, ph) * sst(2.4, 1.9, th); P = P + S * V(1, 0, 1) * (.0060 * free)[..., None]; q_ = (P - C) * V(1, 0, 1); r_ = np.linalg.norm(q_, axis=-1); top_ = np.maximum.accumulate(r_, 0); hang = top_ - r_
        for _ in range(6): hang[1:-1] = (hang[:-2] + 2 * hang[1:-1] + hang[2:]) / 4
        P = P + q_ / np.maximum(r_, .01)[..., None] * (.92 * hang)[..., None]
    else: P[:, 0] = C + S[:, 0] * (D[:, 0] - .0018)[:, None]
    if veil:                                                  # down past the neck, outside the collar, to the paper that ties it
        Q0, T0 = P[-1], unit(P[-1] - P[-3]); o_ = unit(Q0 * V(1, 0, 1)); T0 = unit(T0 - o_ * np.minimum((T0 * o_).sum(-1), 0)[:, None] + V(0, -.35, 0)); g_ = np.clip((np.arctan2(np.abs(Q0[:, 0]), Q0[:, 2]) - 1.45) / (np.pi - 1.45), 0, 1); f1, f2 = np.radians(122 + 58 * g_), np.radians(62 + 118 * g_); y1, y2 = (1.428 - .162) / .9, (1.356 - .162) / .9; M1 = np.stack([.0905 * np.sin(f1), np.full(58, y1), -.058 + .0735 * np.cos(f1)], 1); M2 = np.stack([.0195 * np.sin(f2), np.full(58, y2), -.1330 + .0185 * np.cos(f2)], 1); z_ = np.linspace(0, 1, 27)[1:, None, None]; L1 = np.linalg.norm(M1 - Q0, axis=1)[:, None]; L2 = np.linalg.norm(M2 - M1, axis=1)[:, None]; T1 = unit((M2 - Q0) * V(.75, 1, .75)); her = lambda p, q, u_, v_, w_: p * (1 - 3 * w_ ** 2 + 2 * w_ ** 3) + q * (3 * w_ ** 2 - 2 * w_ ** 3) + u_ * (w_ - 2 * w_ ** 2 + w_ ** 3) + v_ * (w_ ** 3 - w_ ** 2); W1, W2 = np.clip(z_ / .55, 0, 1), np.clip((z_ - .55) / .45, 0, 1); G = np.where(z_ <= .55, her(Q0, M1, T0 * L1, T1 * L1, W1), her(M1, M2, T1 * L2, V(0, -1, 0) * L2 * .8, W2)); un = unit(np.cross(np.gradient(G, axis=1), np.gradient(G, axis=0))); G = G + un * ((.0007 * combed(a)[None] + .0014 * np.sin(a * 110 + 1.2 * np.sin(a * 47))[None]) * (1 - .6 * z_[:, 0]))[..., None] * np.sign((un * (G - HC - V(0, -.05, 0))).sum(-1).mean()); P = np.concatenate([P, G]); [P.__setitem__(slice(32, 52), (P[31:51] + 2 * P[32:52] + P[33:53]) / 4) for _ in range(10)]; P[:, -1, 0] = -.0006; d = np.concatenate([d, d[-1:] + np.concatenate([np.zeros((1, 58)), np.cumsum(np.linalg.norm(np.diff(G, axis=0), axis=-1), 0)]) + .004]); e = np.concatenate([e, np.repeat(e[-1:], 26, 0)]); m.fall = Mesh()
    m.hood = np.concatenate([S.reshape(-1, 3), S.reshape(-1, 3) * V(-1, 1, 1)]), np.tile(h.ravel(), 2), line
    for s in (1, -1): U_ = np.stack([np.repeat(a[None], len(P), 0) + (.5 if s < 0 else 0), d], -1); skin(m, 'hair', P * V(s, 1, 1), U_, e / .0065 + .02 if not veil else sst(-.0005, .0045, e) + .30, loose_=m.fall if veil else None, cut=39)
    r = np.random.RandomState(7); n = 380; q = r.rand(n) ** .9 * (.62 if not veil else .40) * (len(line) - 1); g = np.where(r.rand(n) < .5, -1, 1); at = lambda v: unit(np.stack([np.interp(v, np.linspace(0, len(line) - 1, 40), A[:, i]) for i in range(3)], -1)); L = r.uniform(.012, .034, n); z = np.linspace(0, 1, 5); X = at(q[:, None] + L[:, None] * z / .0095); go = unit(np.gradient(X, axis=1)); side = np.cross(X, go); inw = np.sign((side * V(0, 0, -1)).sum(-1).mean()) or 1.; off = -.0040 * r.rand(n) ** 1.3; X = unit(X + side * inw * ((off[:, None] + (.0065 * r.uniform(.6, 1.4, n))[:, None] * z) / .1)[..., None]); hh = np.array([.0002, .0010, .0024, .0040, .0050]) * r.uniform(.8, 1.2, n)[:, None]; Y = C + X * (Fa.cast(X, w, True) + hh)[..., None]; strips(m, 'hair', Y * np.stack([g, np.ones(n), np.ones(n)], -1)[:, None], np.array([.00008, .00014, .00017, .00016, .00008]) * r.uniform(.7, 1.3, n)[:, None], np.array([.18, .34, .48, .56, .34]) * r.uniform(.6, 1.1, n)[:, None], X * np.stack([g, np.ones(n), np.ones(n)], -1)[:, None])
def taregami(m, who='f', locks=True): parted(m, who); locks and sidelocks(m, 'hair', who, 3, (.060, .095), .0024, 21, (1.10, 1.25), 9)
def princess(m, who='f'):
    """over the ears and down behind the neck to where it is tied; and beside the face the short locks that a girl of rank has cut when she comes of age"""
    parted(m, who, True); r = np.random.RandomState(4)
    for s in (-1, 1):
        for i in range(12): f = i / 11; j = r.normal(0, 1, 4); x, z, l = .0660 + .0120 * f, .0385 - .0235 * f, -.052 - .040 * f + .0060 * j[0]; w = .0032 * r.uniform(.75, 1.25); lock(m, [(s * (x - .013), .060, z + .010), (s * (x - .003), .032, z + .005), (s * (x + .0015 + .0008 * j[1]), .000, z + .002 + .001 * j[2]), (s * (x - .0005), l * .45, z + .002), (s * (x - .0050), l * .80, z + .003), (s * (x - .0080 + .0014 * j[3]), l, z + .005)], (w * .45, w * .9, w, w * .85, w * .50, .0004), thick=.42, n=6, rows=16, over=.42)
def tail(m, to=.96, wide=.036, tie=1.352, pal='hair', bow=False, wound=False, full=0., lie=None):
    """what hangs down the back of parted hair: it leaves the skull as one broad fall, closes round the neck, is caught below it and falls apart into a few tresses of their own lengths; full: there is hair round the neck already (parted, veil), and this begins at the tie"""
    y = np.concatenate([np.linspace(1.562 if not full else tie + .006, 1.30, 25), np.linspace(1.28, to, 34)]); at = lambda ys, vs, q=y: np.interp(q, *zip(*sorted(zip(ys, vs)))); mid_ = lambda q: at([to, .95, 1.08, 1.15, 1.22, 1.32, 1.395, 1.435, 1.470, 1.492, 1.515, 1.535, 1.562], [-.188, -.190, -.184, -.164, -.143, -.128, -.117, -.106, -.0925, -.0865, -.0840, -.0835, -.0820], q); free_ = mid_; mid_ = mid_ if lie is None else lambda q: free_(q) * sst(1.26, 1.345, q) + (1 - sst(1.26, 1.345, q)) * np.minimum(-.1215, lie(q) - .0165); fat = 1. if lie is None else 1.30; c = mid_(y); L = (tie - to) / .75
    a = at([to, to + .10 * L, tie - .16, tie - .10, tie - .03, tie, tie + .03, 1.44, 1.47, 1.492, 1.512, 1.534, 1.562], [wide * .10, wide * .55, wide * .74, wide * .66, .0185, .0135, .0172, .0305, .0395, .0470, .0525, .0555, .0560])
    b = at([to, to + .10 * L, tie - .16, tie - .02, tie, tie + .03, 1.44, 1.47, 1.492, 1.515, 1.540, 1.562], [.002, .009, .0125 * fat, .0145, .0130, .0145, .0165, .0160, .0155, .0150, .0120, .0070])
    for v in (a, b, c):
        for _ in range(2): v[1:-1] = (v[:-2] + 2 * v[1:-1] + v[2:]) / 4
    n = len(y); K = np.stack([0 * y, y, c], 1); X, Y = np.repeat(V(1, 0, 0)[None], n, 0), np.repeat(V(0, 0, 1)[None], n, 0); first = len(m.P); pipe(m, K, X, Y, a, b, pal, 0, 26, 2., tip=False); frayed(m, pal, .30, None if full else (.004, .115)); r = np.random.RandomState(3); top_ = y >= tie - .02
    if not full:
        r_ = np.random.RandomState(9)                         # no two strands as broad as each other or parted from the head at the same height: evenly laid they are the ribs of a fan
        for i in range(40): u = np.clip((i / 39 * 2 - 1) * .95 + r_.normal(0, .022), -.96, .96); k = r_.uniform(.40, 1.75); f = np.interp(y, [tie, tie + .03, 1.45, 1.54, 1.562], [.55, .6, .7, .8, .8]) * k; from_ = top_ & (np.arange(n) >= r_.randint(0, 9)); drift = .06 * r_.normal() * np.sin((y - tie) / .21 * np.pi); pipe(m, (K + X * ((u + drift) * a)[:, None] + Y * (-b * np.sqrt(max(1 - u * u, .05)) * (.84 + .10 * r_.rand()))[:, None])[from_], X[from_], Y[from_], (a * .062 * f + .0005)[from_], (b * .24 * f + .0005)[from_], pal, 0, 6, 2., tip=False); frayed(m, pal, .02, (0, r_.uniform(.14, .42)))
    N_ = max(3, int(round(wide / .0125)))
    for i in range(N_):                                       # the tresses: rounded, each a little before or behind the next, its last third growing thin
        f = (i - (N_ - 1) / 2) / ((N_ - 1) / 2); end = to - .012 * L + L * (.115 * r.rand() ** 1.2 + .030 * abs(f)); q = np.linspace(0, 1, 40); ys = tie - .002 - (tie - .002 - end) * q; W = np.interp(q, [0, .03, .13, .22, .60, 1], [.0135, .016, wide * .84, wide, wide * .98, wide * (.80 if lie is None else .46)]); sway = L * (.0060 * np.sin(q * 5.2 + i * 2.1) + .0035 * np.sin(q * 11 + i * 1.3)) * sst(.12, .40, q); x = f * W * .70 + sway; z_ = mid_(ys) - np.interp(q, [0, .05, .2, 1], [.004, .006, .0065, .004]) * (1 - .30 * f * f) - .0030 * (i % 2) * sst(.05, .2, q); w = np.interp(q, [0, .04, .16, .38, .62, .86, 1], [.0060, .0075, 1.25 * wide / N_, 1.32 * wide / N_, 1.12 * wide / N_, .52 * wide / N_, .0012]); d = np.minimum(np.interp(q, [0, .10, .3, .65, 1], [.0085, .0105, .0115 * fat, .0090 * fat, .0010]), w * 1.1)
        P_ = np.stack([x, ys, z_], 1); pipe(m, P_, np.repeat(X[:1], 40, 0), np.repeat(Y[:1], 40, 0), w, d, pal, 0, 16, 2., tip=False); frayed(m, pal, .30)
        for g in range(4): u = (g - 1.5) / 1.5 * .72; e_ = r.uniform(-.045, .035) * L; k_ = sst(.55, 1, q); C_ = P_ + X[:1] * (u * w * (1 + .9 * k_))[:, None] - Y[:1] * (d * np.sqrt(1 - u * u) * .92)[:, None] - V(0, 1, 0) * (e_ * k_)[:, None]; pipe(m, C_, np.repeat(X[:1], 40, 0), np.repeat(Y[:1], 40, 0), np.interp(q, [0, .1, .6, 1], [.0010, .0022, .0020, .0004]), np.interp(q, [0, .1, .6, 1], [.0006, .0012, .0011, .0003]), pal, 0, 6, 2., tip=False); frayed(m, pal, .22)
        if pal == 'hair': loose(m, pal, [np.array([(x[j_] + o_, ys[j_] - 1.522, z_[j_] - .022 - .4 * abs(o_)) for j_, o_ in zip((8, 16, 24, 32, 39), np.cumsum(r.normal(0, .0035, 5)))]) for _ in range(4)], 30 + i, .0010, .00016)
    for P in m.P[first:]: P[:, 2] += 7. * P[:, 0] ** 2 * sst(1.26, 1.42, P[:, 1]) + 1.5 * P[:, 0] ** 2
    z = float(np.interp(tie, y[::-1], c[::-1])); A, B = float(np.interp(tie, y[::-1], a[::-1])), float(np.interp(tie, y[::-1], b[::-1])); A, B = (A, B) if not full else (.0172, .0150); q = np.linspace(0, TAU, 25)
    n_ = 6 if not bow else 9; h = tie + (np.array([-.5, n_ - .5]) - 3)[:, None] * .0026; X = np.stack([np.cos(q) * (A + .0014) + 0 * h, h + 0 * q, z + np.sin(q) * (B + .0014) + 1.5 * (np.cos(q) * (A + .0014)) ** 2 + 0 * h], -1); grid(m, X, np.broadcast_to(np.stack([np.cos(q), 0 * q, np.sin(q)], -1), X.shape), X[..., :2], 'paint', 'white', 125)      # a sleeve under the turns of paper cord: folded down for a few steps away they sink into the hair here and there, and what is left would be a row of dashes
    for i in range(n_): h = tie + (i - 3) * .0026; p = np.stack([np.cos(q) * (A + .0012), np.full(25, h), z + np.sin(q) * (B + .0012)], -1); p[:, 2] += 1.5 * p[:, 0] ** 2; tube(m, p, [.0015] * 25, [.0015] * 25, 'white', n=6, rows=25, close=False)
    if bow:                                                   # a folded sheet of paper under the cord, its ends hanging
        for s in (-1, 1): v = np.linspace(0, 1, 8); g = np.linspace(-1, 1, 5); G, W = np.meshgrid(g, v); Q = np.stack([s * (.004 + .052 * np.sin(W * 1.35)) + G * .0125 * (1 - .15 * W), tie + .010 * np.sin(W * 3.1) - .062 * W ** 1.7 + s * G * .004, z - B - .0045 - .0050 * np.sin(W * 2.8) - .0022 * np.cos(G * 1.5 + W * 2)], -1); N = unit(np.cross(np.gradient(Q, axis=1), np.gradient(Q, axis=0))); N = np.where(N[..., 2:] > 0, -N, N); [(grid(m, Q_, N, Q[..., :2], 'paint', 'white'), grid(m, Q_ - N * .0016, -N, Q[..., :2], 'paint', 'white')) for Q_ in (Q, Q * V(1, 1, 1) + N * .0024 + V(-s * .004, -.006, 0) * W[..., None])]
def bowl(m, pal, who, cut, a0=0., a1=np.pi, T=.0135, n=170, rows=22, crown=1.25, seed=3, rag=.030, furrow=.0013, flare=.62):
    """cut round below the crown: every hair falls from the crown of the head to the edge cut (elevation by azimuth)"""
    w = Fa.WHO[who]; r = np.random.RandomState(seed); th = np.linspace(a0, a1, n) if a0 > 0 or a1 < np.pi else np.linspace(-np.pi, np.pi, n); a = np.abs(th); k = np.interp(np.arange(n), np.arange(0, n + 7, 7), r.uniform(-1, 1, (n + 13) // 7)); shut = a0 > 0 or a1 < np.pi; k = k if shut else k + (k[0] - k) * sst(n - 9, n - 1, np.arange(n)); near = 1. if shut else 1 - np.exp(-((np.pi - a) * .1 / .005) ** 2); e = np.interp(a, *zip(*cut)) + rag * k; D1 = Fa.aim(th, e); W = Fa.aim(np.pi, crown); t = np.linspace(0, 1, rows)[:, None]; S = between(W + 0 * D1, D1, t[..., None]) if False else between(np.broadcast_to(W, D1.shape)[None], D1[None], t[..., None]); far = np.arccos(np.clip(D1 @ W, -1, 1)); d = t * far * .1; h = T * (.45 + .55 * (1 - np.exp(-d / .02))); P = C + S * (Fa.cast(S, w, True) + h)[..., None]
    q = P - C; R = np.hypot(q[..., 0], q[..., 2]); M = np.maximum.accumulate(R, 0); g = np.where(R > 1e-6, 1 + flare * sst(.62, .20, S[..., 1]) * (M - R) / np.maximum(R, 1e-6), 1.); P = C + q * np.stack([g, np.ones_like(g), g], -1); u = th * .085; P = P + S * (.0009 * near * combed(u)[None] * sst(0, .03, d) + near * furrow * np.sin(u * 120 + 1.4 * np.sin(u * 50))[None] * sst(.01, .05, d))[..., None]; E = sst(0, .010, far * .1 - d) + .04
    if a0 > 0 or a1 < np.pi: E = np.minimum(E, np.minimum(np.arange(n), np.arange(n)[::-1])[None] * (a1 - a0) / n * .09 / .005 + .05)
    skin(m, pal, P, np.stack([np.repeat(u[None], rows, 0), d], -1), E, not (a0 > 0 or a1 < np.pi)); return P
def ends(m, pal, who, lo, off, n=520, seed=5):
    """the last of the hair along a cut edge, each a little longer or shorter than its neighbour"""
    r = np.random.RandomState(seed); w = Fa.WHO[who]; a = r.uniform(-np.pi, np.pi, n); q = np.linspace(0, 1, 6); e1 = np.interp(np.abs(a), *zip(*lo)) - r.uniform(.02, .14, n); E = e1[:, None] + .42 * (1 - q); T = a[:, None] + r.normal(0, .05, n)[:, None] * q ** 2; D = Fa.aim(T, E); P = D * (Fa.cast(D, w, True) + off * (1.02 + .10 * r.rand(n))[:, None] * np.array([.9, 1.02, 1.08, 1.08, 1.02, .94]))[..., None]; strips(m, pal, C + P, .00034 * np.ones((n, 6)), np.array([.3, .8, .9, .9, .7, .3]) * np.ones((n, 1)), D)
def kappa(m, pal, who='k'):
    """a child's bob: cut straight above the brows and level with the ears"""
    bowl(m, pal, who, [(0, .43), (.62, .43), (.78, .36), (.92, .02), (1.06, -.32), (1.5, -.50), (2.1, -.66), (np.pi, -.74)], T=.0142, n=260, rag=.045, furrow=.0021, flare=.74); lo = [(0, .47), (.62, .47), (.80, .36), (.94, -.02), (1.08, -.32), (1.5, -.48), (2.1, -.64), (np.pi, -.72)]; ends(m, pal, who, lo, .0142)
def wakashu(m, pal, who='k', tie='indigo'):
    """a boy's: all of it combed up to a short brush on the crown, the forelock left to fall, as he will wear it until he comes of age"""
    root = 1.12; full(m, pal, who, root, .0105, 2, 40, .03, .0008, lambda a, t: HIGH_(a, t) + .55 * bell(a - np.pi, 1.0) * bell(t - .72, .22) - .55 * bell(a - np.pi, 1.25) * bell(t, .36)); nape(m, pal, who); b, _ = seat(who, root, .004); d = unit(V(0, .93, -.36)); x = V(1, 0, 0); y = np.cross(d, x); lobe(m, b - d * .002, (.0200, .0120, .0190), pal, n=16); cord(m, b + d * .0120, d, .0100, tie, 5); tube(m, [HC + b + d * q for q in (-.004, .006, .016, .028)], [.0122, .0094, .0092, .0125], [.0122, .0094, .0092, .0125], pal, n=14, rows=10, close=False, strand=True)
    for i in range(26): a = i * 2.39996; q = .12 + .88 * np.sqrt(i / 25); o = (x * np.cos(a) + y * np.sin(a)) * q; L = .036 + .007 * np.sin(i * 7.) - .006 * q; lock(m, [b + d * .016 + o * .007, b + d * .026 + o * .010, b + d * (.022 + L * .55) + o * .017 + V(0, 0, -.004), b + d * (.018 + L) + o * .026 + V(0, -.004, -.012)], (.0042, .0052, .0050, .0010), pal, thick=.7, n=6, rows=9, over=.32)
    fringe(m, pal, who, 23, .04, ((-1, 11), (1, 11)), (.04, .82), (.34, .50), .0042, .0115, 1.18, hairs=34); sidelocks(m, pal, who, 3, (.026, .044), .0020, 9, hairs=12)
def chonko(m, pal, who='k', tie='red'):
    """a little girl's: cut level with the jaw, and a sprig of it bound on the crown with a bright cord"""
    cut_ = [(0, .40), (.62, .40), (.76, .32), (.90, -.16), (1.04, -.52), (1.5, -.68), (2.1, -.80), (np.pi, -.88)]; bowl(m, pal, who, cut_, T=.0142, n=260, rag=.040, furrow=.0021, flare=.74); ends(m, pal, who, [(a, e + .03) for a, e in cut_], .0142)
    b, _ = seat(who, 1.36, .0125); d = unit(V(0, 1., -.05)); x, y = V(1, 0, 0), np.cross(d, V(1, 0, 0)); lobe(m, b - d * .001, (.0210, .0085, .0200), pal, n=14); cord(m, b + d * .0088, d, .0104, tie, 3, .0017); tube(m, [HC + b + d * q for q in (-.004, .004, .011, .019)], [.0125, .0098, .0098, .0130], [.0125, .0098, .0098, .0130], pal, n=14, rows=10, close=False, strand=True)
    for i in range(34): a = i * 2.39996; q = .10 + .90 * np.sqrt(i / 33); o = (x * np.cos(a) + y * np.sin(a)) * q; r_ = 1 + .16 * np.sin(i * 7.); lock(m, [b + d * .010 + o * .008, b + d * .019 + o * .012, b + d * (.027 + .004 * (1 - q)) + o * .021 * r_, b + d * (.027 + .009 * (1 - q)) + o * .031 * r_, b + d * (.018 + .018 * (1 - q)) + o * .039 * r_], (.0042, .0054, .0060, .0050, .0010), pal, thick=.62, n=6, rows=11, over=.32)
def patch(m, pal, who, az, el, end, n, seed, w=.0060, off=.0105, spread=1.08, rag=.022):
    """hair that all lies one way and is cut level: rooted between the azimuths az and the elevations el, it falls to the elevation end"""
    r = np.random.RandomState(seed); q = np.linspace(0, 1, 8); lift = np.interp(q, [0, .18, .5, .82, 1], [.0015, .62 * off, off, .92 * off, .52 * off])
    for i in range(n):
        u = (i + r.uniform(.15, .85)) / n; a0 = az[0] + (az[1] - az[0]) * u; e0 = r.uniform(*el); e1 = end + r.normal(0, rag); m0 = (az[0] + az[1]) / 2; a1 = m0 + (a0 - m0) * spread + r.normal(0, .02); k = w * r.uniform(.8, 1.2)
        lock(m, over(who, np.stack([a0 + (a1 - a0) * q, e0 + (e1 - e0) * q ** .92, lift * r.uniform(.84, 1.12)], -1)), (k * .6, k, k * 1.02, k * .92, k * .72, k * .34), pal, thick=.34, n=6, rows=14, over=.30)
def momoware(m, pal, who='k', tie='red'):
    """a girl's on a feast day: the hair drawn up to the crown and parted there into two rings like a split peach, a bright cloth between them, the front hair cut straight above the brows"""
    root = 1.16; full(m, pal, who, root, .0092, 2, 34, .03, .0008, lambda a, t: OVER(a, t) - .30 * bell(a, .95) * bell(t - .06, .20) + .30 * bell(a - np.pi, 1.0) * bell(t - .62, .24)); nape(m, pal, who); b, _ = seat(who, root, .003); d = unit(V(0, .95, -.32)); x = V(1, 0, 0); y = np.cross(d, x); lobe(m, b - d * .002, (.0205, .0110, .0180), pal, n=16); cord(m, b + d * .0105, d, .0108, tie, 5, .0015)
    for s in (-1, 1):
        o = unit(x * s * .80 + d * .60); R = .0215; f = np.linspace(-.12, 2 * np.pi + .12, 30); c = b + d * .0150 + o * (R * .92); tube(m, [HC + c - o * (R * np.cos(v)) + y * (R * .92 * np.sin(v)) + d * (.004 * np.sin(v / 2)) for v in f], [.0062 + .0030 * np.sin(v / 2) for v in f], [.0082 + .0034 * np.sin(v / 2) for v in f], pal, n=14, rows=40, close=False, strand=True)
    blob_ = Mesh(); blob(blob_, (0, 0, 0), (.0100, .0085, .0165), tie, n=16); blob_.xf((np.eye(3), HC + b + d * .0215)); m.put(blob_)
    patch(m, pal, who, (-.60, .60), (.86, 1.16), .455, 40, 41, .0068, .0098, 1.04, .014); patch(m, pal, who, (-.54, .54), (.95, 1.14), .49, 20, 42, .0060, .0128, 1.04, .016); sidelocks(m, pal, who, 3, (.036, .052), .0030, 9, hairs=9)
def girl(m, who='f'):
    """a girl not yet married: the front hair swept across the brow, the side locks cut level with the jaw"""
    taregami(m, who, False); fringe(m, 'hair', who, 41, -.24, ((-1, 4), (1, 9)), (.26, 1.16), (.16, .46), .0042, .0150, 1.34); sidelocks(m, 'hair', who, 4, (.076, .102), .0029, 23, (1.055, 1.365), 26, True)
def anesan(m, cloth='white'):
    """a working woman's cotton towel, laid over the brow and knotted at the nape"""
    swept(m, .30); w = Fa.WHO['f']; lo = [(0, 1.08), (.30, 1.07), (.60, .97), (.90, .80), (1.20, .64), (1.50, .53), (1.80, .43), (2.10, .28), (2.40, .06), (2.70, -.18), (2.95, -.31), (np.pi, -.34)]; root = -.30; th, ph, s = arc(lo, 150); [ph.__setitem__(slice(1, -1), (ph[:-2] + 2 * ph[1:-1] + ph[2:]) / 4) for _ in range(40)]; th, ph, u = np.concatenate([th, (TAU - th)[::-1][1:]]), np.concatenate([ph, ph[::-1][1:]]), np.concatenate([s, (2 * s[-1] - s)[::-1][1:]]); D0 = Fa.aim(th, ph); R = Fa.aim(np.pi, root); far = np.arccos(np.clip(D0 @ R, -1, 1)); t = np.linspace(0, 1, 34)[:, None]; S = way(D0[None], R, t[..., None]); a = np.minimum(th, TAU - th)
    U1 = 2 * s[-1]; joint = 1 - np.exp(-(np.minimum(u, U1 - u) / .012) ** 2); k_ = u[None] * 150 + 2.4 * np.sin(u * 27 + 1.)[None] + 1.5 * np.sin(u * 61 + 2.)[None] + 1.1 * np.sin(t * 4.4 + u[None] * 23); pleat = 1.50 * np.abs(np.sin(k_ / 2)) ** .50 - 1.; big = np.sin(u[None] * 47 + 1.5 * np.sin(u[None] * 19) + t * 2.2); side_ = bell(a[None] - 1.55, .95); d_ = t * far[None] * .1
    h = .0160 + .0070 * bell(a[None] - 1.45, .8) * bell(t - .25, .3) + .0055 * bell(a[None], .8) * bell(t - .32, .3) + joint[None] * (pleat * (.0008 + (.0024 + .0038 * side_) * sst(.03, .30, t) + .0022 * sst(.45, .85, t)) + .0034 * big * sst(.02, .25, t)) + .0034 * (1 - sst(.0330, .0352, d_ + .0022 * np.sin(u[None] * 31 + .6) + .0012 * np.sin(u[None] * 83))) + joint[None] * side_ * .0042 * (np.abs(np.sin(t * 7.5 + u[None] * 58 + 1.3 * np.sin(u[None] * 33))) ** .6 - .6) * sst(.10, .30, t) * sst(1., .62, t); h = .0146 + np.logaddexp(0, (h - .0146) / .0012) * .0012; h = h * (1 - .30 * sst(.80, 1, t)) + .0075 * sst(1.9, 2.5, a)[None] * bell(t - .62, .45); h[0] -= .0022; P = C + S * (Fa.cast(S, w, True) + h)[..., None]; knot = V(0, -.0400, -.0960); off = (HC + knot - P[-1].mean(0)) * np.maximum(sst(.30, .97, t), sst(2.25, 2.95, a)[None])[..., None]; P = P + off; skin(m, cloth, P, np.stack([np.repeat(u[None], 34, 0), t * far * .1], -1), np.ones(P.shape[:2]), True, 'cloth'); hem_ = P[0] + (P[0] - P[1]) * .10; tube(m, hem_, [.0017] * len(hem_), [.0017] * len(hem_), cloth, n=6, rows=len(hem_), close=False); inner = C + S[:2] * (Fa.cast(S[:2], w, True) + h[:2] - .0040)[..., None] + off[:2]; skin(m, cloth, np.stack([P[0], inner[0], inner[1]]), np.stack([np.repeat(u[None], 3, 0), np.zeros((3, len(u)))], -1), np.ones((3, len(u))), True)
    b = knot + V(0, -.001, -.004); blob(m, HC + b, (.0165, .0125, .0110), cloth, n=16, rot=rz(.3)); [blob(m, HC + b + V(s_ * .013, -.004, -.001), (.0085, .0060, .0075), cloth, n=12, rot=rz(-s_ * .7)) for s_ in (-1, 1)]; r = np.random.RandomState(2)
    for s_ in (-1, 1): v = np.linspace(0, 1, 10); g = np.linspace(-1, 1, 7); G, K = np.meshgrid(g, v); Q = HC + b + np.stack([s_ * (.010 + .026 * np.sin(K * 1.5)) + G * (.0045 + .0145 * K ** .7), -.004 - .092 * K + .004 * G * s_, -.002 - .010 * np.sin(K * 2.6) - .024 * K - (.0010 + .0024 * K) * np.cos(G * 4.4 + s_)], -1); N = unit(np.cross(np.gradient(Q, axis=1), np.gradient(Q, axis=0))); N = np.where(N[..., 2:] > 0, -N, N); [grid(m, Q - N * o_, N * f_, np.stack([G * .02, K * .09], -1) * TILE['cloth'] / TILE['paint'], 'cloth', cloth) for o_, f_ in ((0, 1), (.0014, -1))]
def headband(m, who, pal, bare=False):
    """a cotton towel folded narrow and tied round the head: across the brow, over the ears, a little lower behind, where it is knotted"""
    a = np.linspace(-np.pi, np.pi, 73); el = np.interp(np.abs(a), [0, .6, 1.2, 1.8, 2.5, np.pi], [.50, .50, .44, .34, .20, .14]); hair = 0 if bare else 1; lie = np.interp(np.abs(a), [0, .62, .95, 1.6, np.pi], [.0024, .0030, .0034 + .0072 * hair, .0034 + .0112 * hair, .0034 + .0122 * hair]); w = .155; v = np.array([-1.02, -1., -.6, 0, .6, 1., 1.02]); h = np.array([-.003, .0010, .0026, .0030, .0026, .0010, -.003])
    X = np.stack([over(who, np.stack([a, el + w * q, lie + g + .0009 * np.sin(a * 9 + q * 3)], -1)) for q, g in zip(v, h)]); N = unit(X - V(0, .03, -.01)); N[0], N[-1] = unit(N[0] - V(0, .9, 0)), unit(N[-1] + V(0, .9, 0)); grid(m, HC + X, N, np.stack([np.repeat(a[None] * .09, 7, 0), np.repeat(v[:, None] * .014, 73, 1)], -1) * TILE['cloth'] / TILE['paint'], 'cloth', pal)
    b = over(who, [(np.pi, .14, .0225)])[0]; blob(m, HC + b, (.017, .013, .010), pal, n=12, rot=rz(.25))
    for s in (-1, 1): k = np.linspace(0, 1, 9); g = np.linspace(-1, 1, 5); G, K = np.meshgrid(g, k); Q = HC + b + np.stack([s * (.006 + .034 * np.sin(K * 1.4)) + G * (.005 + .009 * K ** .6), -.002 - .062 * K + .003 * G * s, .002 - .012 * np.sin(K * 2.4) - .0020 * np.cos(G * 4 + s)], -1); n_ = unit(np.cross(np.gradient(Q, axis=1), np.gradient(Q, axis=0))); n_ = np.where(n_[..., 2:] > 0, -n_, n_); [grid(m, Q - n_ * o, n_ * f_, np.stack([G * .014, K * .07], -1) * TILE['cloth'] / TILE['paint'], 'cloth', pal) for o, f_ in ((0, 1), (.0014, -1))]
def beard(m, pal='hair', full=False, who='m'):
    """what stands off the skin of a long beard; what lies on it is painted there (skins.py, whiskers). full: all round the jaw, as a man from Portugal wears it; otherwise a scholar's, a few long hairs from the chin"""
    w = Fa.WHO[who]; r = np.random.RandomState(6)
    if full:
        T, K = np.meshgrid(np.linspace(-1.36, 1.36, 41), np.linspace(0, 1, 9)); top = -.700 - .035 * sst(.03, .13, np.abs(T)) + .055 * bell(np.abs(T) - .40, .10) + .66 * sst(.52, 1.36, np.abs(T)) + .012 * np.sin(T * 23); F = top + (-1.25 - top) * K; D = Fa.aim(T, F); P = HC + Fa.C0 + D * (Fa.cast(D, w) + .0085 * np.minimum(sst(0, .30, K), sst(1.36, 1.1, np.abs(T))) - .0008)[..., None]; P[..., 1] -= .026 * sst(.35, 1, K) * bell(T, .55); P[..., 2] += .008 * sst(.35, 1, K) * bell(T, .5); n = unit(np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))); n = np.where((n * D).sum(-1, keepdims=True) < 0, -n, n); grid(m, P, n, np.stack([T * .08, K * .06], -1), 'paint', pal)
        if pal == 'hair': m.M[-1][:, 2] = np.round(254 * np.clip(np.minimum(K / .60 + .02, (1.02 - K) / .50), 0, 1)).ravel()
    def hang(a, e, L, off, forth, close, seed, half=.00020, sure=.92):
        """single hairs rooted at the azimuths a and the elevations e: they leave the skin, turn down, and draw together"""
        r = np.random.RandomState(seed); n = len(a); q = np.linspace(0, 1, 11); D = Fa.aim(a, e); R = D * Fa.cast(D, w)[:, None]; X = R[:, None] + D[:, None] * (off * np.sin(np.pi * np.minimum(q * .9, .5)))[None, :, None]; X[..., 1] -= L[:, None] * (.25 * q + .75 * q ** 1.4); X[..., 2] += forth * L[:, None] * np.sin(q * 2.1); X[..., 0] = X[..., 0] * (1 - close * q) + (r.normal(0, .0012, n)[:, None] * np.sin(q * r.uniform(2, 5, n)[:, None] + r.uniform(0, 6, n)[:, None]) + r.normal(0, .0016, n)[:, None] * q) * (.3 + q)
        strips(m, pal, HC + Fa.C0 + X, half * np.interp(q, [0, .1, .6, 1], [.7, 1, .9, .3]) * r.uniform(.75, 1.25, n)[:, None], sure * np.interp(q, [0, .1, .6, 1], [.8, 1, .85, .25]) * r.uniform(.7, 1, n)[:, None], np.repeat(D[:, None], 11, 1))
    if full:
        a = r.uniform(-1.15, 1.15, 620); hang(a, -1.14 + .55 * sst(.45, 1.2, np.abs(a)) + r.uniform(-.10, .20, 620), r.uniform(.012, .034, 620) * (1 - .55 * sst(.3, 1.1, np.abs(a))), .0080, .18, .22, 7)
    else: a = np.clip(r.normal(0, .075, 190), -.19, .19); hang(a, r.uniform(-1.15, -.95, 190), r.uniform(.024, .052, 190) * (1 - 2.4 * np.abs(a)), .0030, .12, .62, 8)
def long_hair(m, to=.60, wide=.052, veil=True, under=None):
    """a lady's hair, to below the waist. veil: it goes on from what falls round her neck (princess). It lies on her back and hangs straight from wherever that stands out most; under: the points it may rest on, by default all that the mesh holds already"""
    if under is None: under = np.concatenate([P[M[:, 1] != list(PAL).index('hair')] for P, M in zip(m.P, m.M)])
    B = under[(np.abs(under[:, 0]) < .055) & (under[:, 2] < 0)]; ys = np.linspace(1.33, to - .05, 64); z = np.array([(lambda q: q.min() if len(q) else 0.)(B[np.abs(B[:, 1] - y) < .016, 2]) for y in ys]); z = np.minimum.accumulate(z)
    for _ in range(5): z[1:-1] = (z[:-2] + 2 * z[1:-1] + z[2:]) / 4
    t = Mesh(); tail(t, to, wide, 1.352, bow=True, full=.020 if veil else 0., lie=lambda q: np.interp(q, ys[::-1], z[::-1]))
    for M in t.M: M[:, 3] = FALL
    m.put(t)
