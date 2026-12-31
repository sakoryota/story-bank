"""Close-up people: lofted robes with folds, collars, sleeves, hands, and heads with faces and period hair.
Feet at y = 0, facing +z, the wearer's left hand at +x. Angles run from the front (0) towards +x. Used by models_people.py for the nearest level of detail."""
from forms import *
from hair import *
import functools, arms, faces as Fa, feet as Ft, robe as Ro, lap as La
LL, RL, LA, RA, HELD = 101, 102, 103, 104, 105
HEAD = 113; STYLE = 130
# ---------------------------------------------------------------- heads
def head(m, who='m', skin='skin', neck=None, hs=1., shorn=False):
    """a sculpted head with its painted face; the eyes and the opening of the mouth are drawn by the shader. neck: the skin it stands on (bust), which at the back it runs into: near it both are lit as one"""
    P, N, U = Fa.mesh({**Fa.WHO[who], 'shorn': 1}, nc=(28, 10, 32), rows=((-1.52, -1.02, 6), (-1.02, .36, 50), (.36, 1.5700, 28))) if shorn else Fa.mesh(Fa.WHO[who]); k = sst(-.006, -.040, P[..., 2]) * sst(.028, -.014, P[..., 1]); N = unit(N * np.stack([1 + 0 * k, 1 - .97 * k * (N[..., 1] < 0), 1 + 0 * k], -1))      # behind the ears the skull runs into the neck: no shelf of shadow there
    if neck: Q = (HC + P) * hs + V(0, 1.44 * (1 - hs) + UP, 0); top = neck.y[-1]; e = top + .038 if hs < 1.2 else top; d, M = neck.over(np.minimum(Q, V(9, top - .004, 9))); N = unit(N + (M - N) * (sst(.022, .001, d) * sst(e, e - .040, Q[..., 1]) * sst(-.004, -.034, P[..., 2]))[..., None])
    grid(m, HC + P, N, U, 'face_' + who, skin); x = beside(who, -.0085, -.0110) + .0022; [ear(m, s, skin, 1. if who in 'moab' else .90, x) for s in (-1, 1)]
def beside(who, y, z):
    """how far out the side of the head lies there"""
    a, b = .04, .11
    for _ in range(26): c = (a + b) / 2; a, b = (c, b) if Fa.solid(V(c, y, z)[None], Fa.WHO[who])[0] < 0 else (a, c)
    return a
def ear(m, s, pal, k=1., x0=.0722):
    """an ear: the rolled rim, the fold inside it, the bowl with its lip in front, and the lobe. Local axes: x forward, y up, h out from the head; it stands off behind by a quarter turn of the clock's hour"""
    O = np.array([(.0120, -.0060), (.0122, .0060), (.0108, .0190), (.0040, .0292), (-.0070, .0296), (-.0150, .0220), (-.0186, .0100), (-.0172, -.0030), (-.0124, -.0150), (-.0066, -.0240), (.0010, -.0292), (.0082, -.0268), (.0106, -.0170)]); c0 = V(.0020, -.0020); q = O - c0; al = np.unwrap(np.arctan2(q[:, 1], q[:, 0])); rh = np.hypot(q[:, 0], q[:, 1]); A = np.linspace(0, TAU, 45); per = lambda v: Fa.spline(np.concatenate([al - TAU, al, al + TAU]), np.concatenate([v] * 3), A + (TAU if al[0] > 0 else 0) - (TAU if al[0] > 0 else 0)); rho = per(rh)
    R = np.array([0, .16, .32, .46, .58, .68, .77, .85, .915, .965, 1., .985, .90, .70]); back = np.array([0.] * 11 + [.0030, .0062, .0100]); r = np.minimum(R, 1)[:, None] * rho[None]; x, y = c0[0] + r * np.cos(A), c0[1] + r * np.sin(A); d = (1 - R[:, None]) * rho[None]; d[11:] = 0; g = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2); deg = np.degrees((A + np.pi / 2) % TAU) - 90.      # from straight down round the front and top to the back
    rim = np.interp(deg, [-90, -40, 0, 25, 60, 180, 225, 250, 270], [.10, .0, .35, .85, 1., 1., .75, .30, .10])[None]; arch = np.interp(deg, [-90, 60, 105, 140, 215, 245, 270], [0, 0, .7, 1., 1., .6, 0])[None]
    h = .0042 * rim * np.exp(-((d - .0021) / .0019) ** 2) - .0014 * rim * np.exp(-((d - .0062) / .0018) ** 2) + .0036 * arch * np.exp(-((d - .0100) / .0023) ** 2) - .0085 * g(.0034, -.0030, .0062, .0078) + .0046 * g(.0108, -.0052, .0032, .0046) + .0024 * g(.0030, -.0156, .0040, .0028) + .0020 * np.exp(-((y - .0052 - .25 * (x - .004)) / .0017) ** 2) * sst(-.001, .004, x) + .0022 * g(.0004, -.0224, .0070, .0060)
    h = h + .0062 - .0026 * sst(.955, 1., np.minimum(R, 1))[:, None] * (1 - .4 * rim) - back[:, None]; W = (x * k)[..., None] * V(s * -.40, 0, .917) + (y * k)[..., None] * V(s * .07, .978, -.196) + (h * k)[..., None] * V(s * .915, -.03, .40)
    P = HC + V(s * x0, -.0085, -.0110) + W; n = unit(np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))); n = n * np.sign((n[3:7] * V(s, 0, .3)).sum(-1).mean()); n[0] = unit(n[1].mean(0)); n[:, 0] = n[:, -1] = unit(n[:, 0] + n[:, -1]); grid(m, P, n, np.stack([np.repeat(A[None], len(R), 0) * .01, np.repeat(R[:, None], 45, 1) * .02], -1), 'paint', pal)
# ---------------------------------------------------------------- bodies
def foot(m, s, pal, sole, flag, tied=False, teeth=False, top=.150, dz=0., over=0., shoe=False):
    """a foot (feet.py) on a straw sandal, on one bound round the ankle, or on two teeth of wood, or in a shoe; top: how high its skin or sock reaches; dz: how far forward; over: how far trousers stand off the ankle"""
    x0 = s * .078; up = .044 if teeth else .022 if shoe else .017; bare = pal in ('skin', 'skinf'); kind = 'shoe' if shoe else not bare; f = _foot(kind); P, N, U, T = Ft.foot(kind, top + .006 * bool(shoe)); P = np.minimum(P, [9, top, 9]) if shoe else P; q = V(s, 1, 1); put = lambda X, way=False: X * q + (0 if way else V(x0, up - Ft.SINK, dz)); wood = lambda X, way=False: X * q + (0 if way else V(x0, 0, dz)); T = T if s > 0 else T[:, ::-1]
    m.add(put(P), N * q, (np.stack([3 + U[:, 0], U[:, 1]], 1) if bare else P[:, [0, 2]]) * 1.5, T, 'paint', pal, flag)
    if shoe: board_(m, Ft.edge(40, .0025)[0], up, sole, flag, wood, up - .001); Ft.rim(m, f, top - .002, pal, flag, put); return
    if teeth: E, _ = Ft.edge(36); board_(m, E, up, sole, flag, wood); [box(m, x0 - .042, 0, c + dz - .009, x0 + .042, up - .012, c + dz + .009, 'paint', sole, flag=flag) for c in (-.030, .090)]
    else: Ft.sandal(m, up, 'cream' if sole == 'straw' else sole, flag, wood)
    c, w, h = ('straw', .0036, .0030) if tied else ('deepred' if teeth else 'black', .0054, .0031); g = V(-.0147, 0, .1115)      # the cord comes up between the toes, parts, and goes down on either side
    pipe(m, put(np.stack([g + V(0, y, z) for y, z in ((.000, .002), (.012, .001), (.024, -.002))])), np.tile(V(1, 0, 0), (3, 1)), np.tile(V(0, 0, 1), (3, 1)), np.full(3, .0030), np.full(3, .0034), c, flag, 6, 2., tip=False)
    for side in (((-.0147, .026, .108), (-.022, .040, .088), (-.034, .042, .058), (-.0385, .018, .036), (-.0365, .001, .030)), ((-.0147, .026, .108), (-.004, .042, .086), (.018, .044, .056), (.0360, .020, .030), (.0385, .001, .022))): Ft.cord(m, f, side, w, h, c, flag, rows=27, put=put)
    if tied:
        a = np.linspace(0, TAU, 21); off = lambda y: .0030 + over * sst(.070, .080, y)
        for y, k in ((.094, 0.), (.1035, .5)): Ft.cord(m, f, np.stack([.040 * np.sin(a), y + .0035 * np.sin(a + k), -.012 - .044 * np.cos(a)], -1), .0036, .0030, c, flag, rows=21, put=put, lift=off)
        for e in (-1, 1): Ft.cord(m, f, [(e * .038, .004, .026), (e * .036, .030, -.012), (e * .030, .052, -.050), (e * .010, .064, -.066), (0, .066, -.068)], .0034, .0030, c, flag, rows=14, put=put); Ft.cord(m, f, [(e * .037, .010, .026), (e * .030, .050, .030), (0, .075, .036), (-e * .030, .092, .006), (-e * .036, .096, -.012)], .0034, .0030, c, flag, rows=14, put=put, lift=off)
@functools.lru_cache(None)
def _foot(sock): return Ft.Foot(sock)
def board_(m, E, y, pal, flag, put, h=.012):
    """the wooden sole on the outline E, its top at y"""
    n = len(E) // 2; A, B = E[:n + 1], E[::-1][:n + 1]; t = np.linspace(0, 1, 3)[:, None, None]; Q = A[None] * (1 - t) + B[None] * t; at = lambda Q, y: put(np.stack([Q[..., 0], np.full(Q.shape[:-1], y), Q[..., 1]], -1).reshape(-1, 3)).reshape(*Q.shape[:-1], 3)
    grid(m, at(Q, y - .0005), V(0, 1, 0), Q, 'paint', pal, flag); d = np.gradient(E, axis=0); w = unit(put(np.stack([d[:, 1], 0 * d[:, 0], -d[:, 0]], 1), way=True)); grid(m, np.stack([at(E, y - .0005), at(E, y - h)]), np.stack([w, w]), np.stack([np.stack([np.arange(len(E)) * .012, np.full(len(E), v)], 1) for v in (0, h)]), 'paint', pal, flag)
def leg(m, s, pal, top, flag, calf=1., foot='skin', dz=0., shoe=False):
    """from the knee down to the foot, or to the edge of the sock or of the trousers over it"""
    bare = pal in ('skin', 'skinf'); y0 = .088 if not bare else .142 if foot in ('skin', 'skinf') else .118; L = Ft.shank(calf, bare, s); e = Mesh(); L.skin(e, np.linspace(y0, min(top, .60), 34 if bare else 14), pal, flag, n=32 if bare else 20, off=0. if bare else .0008 if shoe else .0045); m.put(e, s * .078, 0, dz)
def grip(P, axis, d, s, r=.014, c=1.12):
    """how the hand on side s holds a shaft of radius r at P: the thumb toward axis, the fingers setting out along d and closing round it"""
    t = unit(V(*axis)); d = unit(V(*d) - t * (V(*d) @ t)); n = np.cross(t, d) * s; return V(*P) - d * .0905 + n * (.0135 + r), d, n, c
def elbow(S, H, s, a=.272, b=.245, pole=None):
    """where the elbow of an arm from S to a wrist at H falls"""
    v = H - S; D = min(np.linalg.norm(v), (a + b) * .998); v = unit(v); x = (a * a - b * b + D * D) / (2 * D); q = V(s * .80, -.60, -.22) if pole is None else V(*pole); return S + v * x + unit(q - v * (q @ v)) * np.sqrt(max(a * a - x * x, 0))
def trunk(f=False, w=1., who='m'):
    """a body from the hips to the jaw, unclothed: what clothes hang on (robe.py)"""
    g = .78 if f or who == 'k' else .93
    R = [(.78, 0, 0, .160, .112, 2.3), (.90, 0, 0, .162, .112, 2.3), (1.00, 0, 0, .146, .104, 2.3), (1.12, 0, .002, .158, .108, 2.4), (1.24, 0, .002, .170, .112, 2.5), (1.31, 0, -.001, .176, .106, 2.5), (1.355, 0, -.006, .168, .092, 2.4), (1.385, 0, -.010, .140, .078, 2.2), (1.408, 0, -.012, .098, .066, 2.1), (1.432, 0, -.012, .060, .058, 2.)] if not f else [(.78, 0, -.002, .160, .116, 2.2), (.90, 0, -.004, .158, .116, 2.2), (1.03, 0, 0, .128, .098, 2.2), (1.12, 0, .006, .132, .102, 2.3), (1.20, 0, .012, .142, .112, 2.3), (1.27, 0, .004, .146, .100, 2.4), (1.315, 0, -.002, .144, .086, 2.4), (1.355, 0, -.008, .122, .074, 2.2), (1.385, 0, -.012, .090, .064, 2.1), (1.412, 0, -.012, .058, .054, 2.), (1.434, 0, -.011, .044, .050, 2.)]
    if who == 'k': R = R[:-1] + [(1.432, 0, -.011, .0735, .0655, 2.)]; g = 0
    return Loft([(y, x, z, a * w, b * (1 + (w - 1) * .6), p) for y, x, z, a, b, p in R] + ([(1.458, 0, -.0100, .0650, .0640, 2.), (1.486, 0, -.0090, .0630, .0650, 2.), (1.520, 0, -.0080, .0635, .0670, 2.), (1.560, 0, -.0060, .0640, .0690, 2.), (1.600, 0, -.0030, .0600, .0660, 2.)] if not g else [(1.460, 0, -.0118, .0476, .0564, 2.), (1.486, 0, -.0130, .0498, .0595, 2.1), (1.506, 0, -.0150, .0535, .0630, 2.1), (1.522, 0, -.0165, .0565, .0620, 2.2)] if g > .8 else [(1.460, 0, -.0120, .0390, .0480, 2.), (1.486, 0, -.0130, .0410, .0514, 2.1), (1.506, 0, -.0145, .0440, .0548, 2.1), (1.522, 0, -.0155, .0465, .0545, 2.2)]))
def bust(m, T, skin, man=True, low=1.27, under=None, shorn=False):
    """the bare neck and what an open collar shows of the chest, all one skin: the cords of the neck, the collarbones, the hollow between them. under: the head it carries (whose, how big), if the neck is to widen into it as it nears the skull. shorn: no hair hides the nape, with its hollow between two cords and the folds that lie across it"""
    def flesh(th, y):
        d = np.abs((th + np.pi) % TAU - np.pi); k = 1. if man else .55
        return (nape_(th, d, y) if shorn else 0) + k * (.0032 * bell(d - np.interp(y, [1.38, 1.50], [.20, 1.60]), .20) * sst(1.375, 1.40, y) + .0026 * bell(y - 1.386 - .012 * d, .0075) * sst(.10, .26, d) * sst(1.5, 1.1, d) - .0040 * bell(d, .13) * bell(y - 1.392, .011)) + (.0050 * bell(d, .15) * bell(y - 1.447, .011) if man else 0) + (.0190 * np.clip(1 - np.maximum(Fa.solid((T.pos(th, y) - V(0, 1.44 * (1 - under[1]) + UP, 0)) / under[1] - HC, Fa.WHO[under[0]]) * under[1], 0) / .080, 0, 1) ** 2 * sst(1.44, 1.50, y) if under else 0)
    def nape_(th, d, y):
        u, s = np.pi - d, np.where(np.mod(th, TAU) > np.pi, -1., 1.); f = -.0040 * bell(u, .19) * bell(y - 1.500, .026) - .0016 * bell(u, .15) * sst(1.425, 1.450, y) - .0030 * sst(1.508, 1.521, y) * sst(.9, 1.4, d) + .0030 * bell(u - .47, .24) * sst(1.43, 1.455, y) * sst(1.530, 1.500, y)
        for c, e, g, a in ((1.4730, .0050, .0017, 1.30), (1.4530, .0030, .0014, 1.05), (1.4895, .0070, .0007, .80)): l = y - c - e * u * u - .0016 * np.sin(u * s * 2.3 + c * 90.); f = f + sst(a, a - .75, u) * (.62 * g * (bell(l - .0070, .0056) + bell(l + .0075, .0060)) - g * bell(l, .0023))
        return f
    top = T.y[-1]; B = Loft([(y, *[np.interp(y, T.y, v) for v in T.r]) for y in np.linspace(low - .02, top, 42)], flesh); B.skin(m, np.concatenate([np.linspace(low, 1.36, 5), np.linspace(1.37, 1.436, 12), np.linspace(1.4375, 1.4900, 42), np.linspace(1.4925, top, 12)] if shorn else [np.linspace(low, 1.36, 5), np.linspace(1.37, top, 26)]), skin, n=80 if shorn else 48); return B
class Limbs:
    """where the arms are: hanging, or with the wrists where a pose puts them (a point, or (point, direction of the fingers, back of the hand, how far they are curled, which way the elbow goes))"""
    def __init__(s, f=False, w=1., hold=(None, None)):
        s.at = {}; s.pose = {}; s.held = tuple(h is not None for h in hold); R = (.050, .043, .027) if not f else (.042, .036, .023)
        for g, h in ((-1, hold[0]), (1, hold[1])):
            S = V(g * (.165 if not f else .142) * w, 1.335 if not f else 1.318, -.010)
            if h is None: E, W = (V(g * .226 * w, 1.066, -.032), V(g * .252 * w, .832, .046)) if not f else (V(g * .192 * w, 1.066, -.028), V(g * .212 * w, .836, .034)); d, n, c = unit(W - E) + V(-g * .10, -.30, -.06), V(g, 0, .12), .42
            else: h = h if np.ndim(h[0]) else (h,); W = V(*h[0]); E = elbow(S, W, g, *((.277, .248) if not f else (.258, .232)), pole=h[4] if len(h) > 4 else None); W = E + unit(W - E) * min(np.linalg.norm(W - E), .248 if not f else .232); d = V(*h[1]) if len(h) > 1 else unit(W - E); n = V(*h[2]) if len(h) > 2 else V(g * .8, .5, .3); c = h[3] if len(h) > 3 else 1.05
            s.at[g] = (S, E, W, R); s.pose[g] = (d, n, c)
    def flag(s, g): return HELD if s.held[g > 0] else LA if g < 0 else RA
    def skin(s, m, pal, k=1., bare=.05, beat=False):
        """forearms and hands; bare: how far down the forearm the sleeve ends"""
        for g, (S, E, W, R) in s.at.items():
            v = unit(W - E); q = unit(np.cross(v, V(0, 0, 1)) if abs(v[2]) < .9 else V(1, 0, 0)); y = np.cross(q, v); u = np.array([bare, .20, .38, .55, .70, .82, .92, .97, 1.]); fl = (116 if g < 0 else 117) if beat else s.flag(g); r = R[2] / .027; kh = k * (.92 if r < .9 else 1)
            d, n, c = s.pose[g]; dh = unit(V(*d)); nh = unit(V(*n) - dh * (V(*n) @ dh)); xh = unit(np.cross(dh, nh) - v * (np.cross(dh, nh) @ v)); a0 = np.arctan2(xh @ y, xh @ q); a0 = (a0 + np.pi / 2) % np.pi - np.pi / 2; an = a0 * sst(.25, .98, u); Q_ = q * np.cos(an)[:, None] + y * np.sin(an)[:, None]; Y_ = np.cross(Q_, v); C_ = E + (W - E) * u[:, None]; X1 = unit(np.cross(dh, nh)); X1 = X1 * (1 if X1 @ Q_[-1] >= 0 else -1); turn_ = [.25, .55, .85, 1., 1.]; D_ = [unit(v * (1 - t_) + dh * t_) for t_ in turn_]; Q1 = np.array([unit((Q_[-1] * (1 - t_) + X1 * t_) - o_ * ((Q_[-1] * (1 - t_) + X1 * t_) @ o_)) for t_, o_ in zip(turn_, D_)]); C1 = np.array([W - v * .010, W - v * .003 + dh * .001, W + dh * .006, W + dh * .014 * kh, W + dh * .024 * kh]); C_ = np.concatenate([C_[:-2], C1]); Q_ = np.concatenate([Q_[:-2], Q1]); Y_ = np.concatenate([Y_[:-2], np.cross(Q1, np.array(D_))])
            A_, B_ = (np.concatenate([np.interp(u[:-2], [0, .25, .55, .80, .93, 1], x) * r, np.array(e) * kh]) for x, e in (([.040, .041, .035, .0285, .0246, .0240 * kh / r], [.0238, .0236, .0230, .0215, .0180]), ([.039, .040, .032, .0235, .0186, .0170 * kh / r], [.0174, .0170, .0160, .0140, .0110])))
            P, N, U, T = arms.arm(W, dh, nh, g, kh, .92 if r < .9 else 1., c, .40, .35 if c < .8 else .95, arms.Limb(C_, Q_, A_, B_), bare=(C_[0], v)); m.add(P, N, np.stack([3 + U[:, 0], U[:, 1]], 1) * 1.5, T, 'paint', pal, fl)
# where a collar runs: from the nape round the neck and down across the breast to the sash, as (angle, height) on the trunk
def crossed(f, e): return lambda s: [(s * np.pi, 1.436), (s * 2.2, 1.434), (s * 1.50, 1.429), (s * .92, 1.415), (s * .50, 1.395), (s * .18, 1.369), (-s * .10, 1.323), (-s * .38, 1.222), (-s * .62, e)] if not f else [(s * np.pi, 1.410), (s * 2.2, 1.410), (s * 1.50, 1.407), (s * .92, 1.400), (s * .50, 1.388), (s * .18, 1.370), (-s * .10, 1.334), (-s * .38, 1.240), (-s * .62, e)]
STRIP = [(-.5, -.50), (-.478, -.02), (-.44, .05), (0, .07), (.44, .05), (.478, -.02), (.5, -.50)]      # a doubled strip of cloth, seen across
def round_(f, e): return lambda s: [(np.pi, 1.438), (2.2, 1.437), (1.50, 1.434), (.92, 1.424), (.46, 1.413), (0, 1.409), (-.46, 1.411), (-.96, 1.414), (-1.14, 1.385), (-1.10, 1.28), (-.98, 1.16), (-.88, e)] if s > 0 else [(-np.pi, 1.438), (-2.2, 1.437), (-1.50, 1.434), (-.92, 1.424), (-.62, 1.414), (-.54, 1.37), (-.50, 1.24), (-.48, e)]
ROUND = lambda s: ([0, .025, .050, .068, .078, .088, .105, 2], [.066, .060, .040, .010, -.040, -.090, -.128, -.150]) if s > 0 else ([0, .030, .060, .080, 2], [.066, .062, .056, .052, .050])
LAST = {}                                                      # the body somebody was last built on, for what goes over the robe
def person(sex='m', top='accent', obi='accent2', hem=.30, legs='skin', hat=None, hair='hair', sleeve=1., wide=1., hakama=None, skin='skin', arms=True, seed=3, who=None, tabi=None, sole='straw', bandana=None, lining='white', style=None, hs=None, hold=(None, None), neck='cross', styles=None, press=None, over=False, sash=True, collar=None, robe=True, beat=False, jacket=None, drop=None, vest=False):
    """somebody in a robe, built for a camera a few steps away. sleeve: how deep the sleeves are; neck: how the robe closes, 'cross' or 'round'; over: it is worn outside the trousers; press: see robe.pressed; style 'work': short straight sleeves; jacket: how low the jacket reaches that will cover it, vest: and it has no sleeves; robe False: none at all, see coat; beat: the arms swing to a drum or a throw; drop: how wide sleeves come to hang (steps, crisp, lead, pull: see robe.kosode)"""
    who = who or sex; f = sex == 'f'; skin = 'white' if who in 'abc' else 'skinf' if who in 'fk' and skin == 'skin' else skin; m = Mesh(); hs = hs or HS['f' if f else 'm']; T = trunk(f, wide, who); L = Limbs(f, wide, hold); work = style == 'work'; LAST.update(T=T, L=L, f=f, w=wide, seed=seed, P=None, hs=hs, B=None); lo, hi = (.925, 1.015) if not f else (.975, 1.118); tilt = .17 if not f else 0.
    if hakama and not over: hem = .76; lo, hi = .985, 1.050; tilt = 0.
    depth = .20 if work else .15 + .125 * sleeve; mid = (lo + hi) / 2; S, E, W, _ = L.at[1]; reach = np.hypot(S[0], 1.432 - S[1]) + np.linalg.norm(E - S) + (.40 if work else .94 if sleeve < 2 or f else 1.10) * np.linalg.norm(W - E); way = (crossed if neck == 'cross' else round_)(f, mid); rim = lambda s: [(a + s * .05, y - .008) for a, y in way(s)] if neck == 'cross' else [(a, y - .003) for a, y in way(s)]
    H = Ro.hakama(T, seed=seed, thick=.014, full=1.18 * wide) if hakama else None; LAST['H'] = H; flat_ = press
    if hakama and not over: press = lambda th, y: np.minimum(.0115 + .20 * sst(1.02, 1.09, y), flat_(th, y) if flat_ else 9.)
    if robe: P, how = Ro.kosode(T, L.at, rim, hem, side=(.285 if not f else .270) * wide, neck=.066 if not f else .058, sleeve=depth, opening=min(.20, depth - .02) if not work else .17, reach=reach, sash=(lo, hi), seed=seed, tilt=tilt, thick=.016 if over else 0., press=press, cut=None if neck == 'cross' else ROUND, taper=.13 if f else 0., **(drop or {}))
    if robe and over and H: P = Ro.drawn_out(P, Ro.cloud(H), how, .0115)
    LAST['A'] = np.concatenate([Ro.cloud(P, how)] + ([Ro.cloud(H)] if H else []) + [T.pos(*np.meshgrid(np.linspace(0, TAU, 97), np.linspace(lo, hi, 9)), .0215 + (.0160 if over else 0) + .0065).reshape(-1, 3)]) if robe else None
    def seen(name, X, F):
        ok = np.ones(X.shape[:2], bool)
        if jacket: ok &= (vest and name[0] == 's') | (X[..., 1] < jacket + .05) | ((X[..., 1] > 1.385) if name == 'back' else ((np.abs(X[..., 0]) < .150 * wide) & (X[..., 2] > .02))) | (vest and (np.abs(X[..., 0]) > .196 * wide) & (X[..., 1] > 1.08))
        if hakama and not over: ok &= (X[..., 1] > .972) | (name[0] == 's') | (np.abs(np.abs(np.arctan2(X[..., 0], X[..., 2])) - 1.45) < .42)      # what shows in the open sides of the trousers
        return ok
    if robe: Ro.put(m, P, how, top, L.held if not beat else (False, False), skip=() if not jacket or vest else ('sfl', 'sbl', 'sfr', 'sbr'), seen=seen if jacket or hakama else None, keep=.075 if neck == 'cross' else 0); LAST['P'] = P
    bald = not hair and not hat; B = LAST['B'] = bust(m, T, skin, not f and who != 'k', under=(who, hs) if who == 'k' else None, shorn=bald); th = .016 if over else 0.
    # the collar of the shift beneath, then the two collars of the robe, left over right
    nape = lambda a: .010 * sst(1.6, 2.6, np.abs(a)); col = collar or top; lie = lambda s, q, r, l: [(l if s > 0 else r + (l - r) * sst(1.2, 2.3, np.abs(a)) - .0005 * sst(2.4, 3.0, np.abs(a))) + nape(a) for a, _ in q]; meet = lambda q: [(np.clip(a, -np.pi - .03, np.pi + .03), y) for a, y in q]      # behind the neck the two halves are one strip
    if not robe: pass
    elif neck == 'cross':
        for s in (-1, 1): q = meet([(a + s * .02, y + .004) for a, y in way(s)[:6]]) + ([(-.10, 1.352 if not f else 1.361)] if s < 0 else [(.05, 1.349 if not f else 1.358), (-.10, 1.326 if not f else 1.338)]); B.band(m, q, [.026] * 5 + ([.016, .003] if s < 0 else [.024, .022, .018]), lining, lie(s, q, .0042, .0058), n=44, prof=STRIP, flat=True)
        # a woman shows the edge of a second robe under the first
        for s in (-1, 1): q = meet([(a + s * .085, y - .014) for a, y in way(s)]); q = q if s > 0 else q[:6] + [(.13, 1.312), (.08, 1.285)]; w_ = .044 if f else .047; off_ = lie(s, q, .0068 + th, .0112 + th); w_ = [w_] * len(q) if s > 0 else [w_] * 6 + [w_ * .8, w_ * .35]; e_ = len(q) if s > 0 else 7; f and T.band(m, meet([(a - s * .045 * (i > 0), y + .0075) for i, (a, y) in enumerate(q[:e_])]), [v * .8 for v in w_[:e_]], 'accent2', [v - .0018 for v in off_[:e_]], PRESSED, n=54, prof=STRIP, flat=True, clear=(B, lie(s, q[:e_], .0066 + th, .0098 + th))); T.band(m, q, w_, col, off_, n=56, prof=STRIP, flat=True, clear=(B, [v * (1. if s > 0 or i < 6 else .5) for i, v in enumerate(lie(s, q, .0084 + th, .0118 + th))]))
        if not hakama or over: collar_tail(m, P, how, col, lo - tilt * .1, 13 if col == top else 99)
    else:
        q = way(1)[:7]; q = [(a - .02 * (i == 0), y) for i, (a, y) in enumerate(q)] + [(-1.50, 1.4335), (-2.2, 1.437), (-np.pi - .06, 1.438)]; B.band(m, [(a, y + .012) for a, y in q], .024, lining, [.0060 + nape(a) for a, _ in q], n=72, prof=STRIP, flat=True); T.band(m, [(a, y - .003) for a, y in q], .034, col, [.0128 + th + nape(a) for a, _ in q], n=84, prof=STRIP, flat=True, clear=(B, [.0110 + th + nape(a) for a, _ in q]))
        p = T.pos(-.985, 1.4122, .0190 + th); blob(m, p, (.0095, .0085, .0085), col, n=12); tube(m, [p + V(.014, .004, -.004), p + V(.004, .009, .004), p + V(-.010, .003, -.002), p + V(-.004, -.009, .003), p + V(.012, -.006, -.002)], [.0032] * 5, [.0032] * 5, col, n=6, rows=16, close=False)
    if robe and sash and (not hakama or over): girdle(m, T, f, obi, lo, hi, tilt, .0195 + th, style, knot=not jacket)
    if hakama:
        Ro.sheets(m, H, hakama)
        for a0, a1, y, o, w_ in ((-1.55, 1.55, 1.040, .0215, .034), (1.38, TAU - 1.38, 1.046, .0195, .030)): T.band(m, [(a, y) for a in np.linspace(a0, a1, 13)], w_, hakama, o, n=40, prof=STRIP, flat=True)
        if not over and not jacket: board(m, T, hakama); [T.band(m, [(s * .30, 1.052), (s * .12, 1.036), (-s * .10, 1.022), (-s * .16, .985)], .020, hakama, .0265, n=10, prof=STRIP, flat=True) for s in (-1, 1)]
    dz = .020 if hem < .10 else 0.                             # under a long robe the heels stay inside the hem
    for s, fl in ((-1, LL), (1, RL)) if legs else (): leg(m, s, skin if legs == 'skin' else legs, min(.60, max(hem, .10) + (.30 if not robe else .12 if hem > .3 else .045)) if not hakama else .22, fl, foot=tabi or skin, dz=dz, shoe=style in ('western', 'scholar')); foot(m, s, tabi or skin, sole, fl, tied=work and sole == 'straw', teeth=sole == 'hulldark', top=.150 if legs == 'skin' and not tabi else .126 if legs == 'skin' else .088, dz=dz, over=0. if legs == 'skin' else .0068, shoe=style in ('western', 'scholar'))
    if arms: L.skin(m, skin, bare=.05, beat=beat)
    body_, m = m, Mesh(); head(m, who, skin, B, hs, bald)
    if hair: hair = 'hair'                                     # grey is a matter of years: MODELS[..]['grey'] and the wearer's seed
    if hair and hat: tucked(m, hair, who)
    elif hair and style == 'kappa': kappa(m, hair, who)
    elif hair and style == 'western': waves(m, hair, who); beard(m, hair, True, who)
    elif hair and style == 'scholar': court(m, hair, who); beard(m, hair, False, who)
    elif hair and style == 'long': princess(m, who)
    elif hair and style == 'court': court(m, hair, who)
    elif styles:                                              # several ways to wear it, of which a seed shows one: js/castle/folk.js, STYLE
        for i, s in enumerate(styles):
            k = Mesh(); (s(k) if f else s(k, hair, who)); turns(k); on_neck(k, hs)
            if s in (taregami, girl): t = Mesh(); tail(t); hangs(t); k.put(t)
            body_.put(k) if len(styles) == 1 else body_.styles.append(k)
    elif hair and f: nihongami(m)
    elif hair: (full(m, hair, who, .95) if style == 'wild' else rough(m, hair, who) if style == 'work' else ichomage(m, hair, who)); body_.shaved = style is None
    if bandana: headband(m, who, bandana, not hair)
    if hat == 'kasa': straw_hat(m)
    if hat == 'jingasa': lathe(m, [(.262, 1.572), (.258, 1.580), (.215, 1.610), (.140, 1.655), (.060, 1.685), (.004, 1.694)], 32, layer='paint', pal='black'); lathe(m, [(.004, 1.660), (.140, 1.635), (.258, 1.571)], 32, layer='paint', pal='deepred'); blob(m, (0, 1.632, .176), (.030, .030, .008), 'gold', n=14, rot=rx(.75)); [tube(m, [(s * .092, 1.606, .006), (s * .083, 1.480, .030), (0, 1.396, .072)], [.0046] * 3, [.0046] * 3, 'white', n=7, rows=11, close=False) for s in (-1, 1)]
    on_neck(m, hs); turns(m); fall_ = getattr(m, 'fall', None); fall_ and (on_neck(fall_, hs), hangs(fall_), body_.put(fall_)); return body_.put(m)
def board(m, T, pal, o=.024):
    """the stiff board of the trousers at the small of the back, broad below and narrower above, its cords running round the hips"""
    a, y = np.meshgrid(np.linspace(-1, 1, 13), np.array([1.016, 1.018, 1.030, 1.060, 1.090, 1.112, 1.116, 1.116])); k = (y - 1.016) / .100; X = T.pos(np.pi + a * (.74 - .24 * k), y, o + .0035 * np.array([0, 1, 1, 1, 1, 1, .7, -1.])[:, None] * np.ones_like(a) - .003 * (np.abs(a) > .99)); N = T.nrm(np.pi + a * .7, y); N[-2:] = unit(N[-2:] + V(0, 1.2, 0)); grid(m, X, N, np.stack([a * .11, -y], -1), 'paint', pal)
    for s in (-1, 1): T.band(m, [(np.pi + s * q, 1.030 + .018 * sst(.7, 2.6, q)) for q in np.linspace(.60, np.pi, 14)], .022, pal, o + .0010, n=26, prof=STRIP, flat=True)
def collar_tail(m, P, how, pal, y0, rows=13):
    """below the sash the collar runs on for a hand's breadth or two down the edge of the front, lying on the cloth"""
    X, N, _ = P['left']; j = np.flatnonzero(X[:, 0, 1] < y0 + .01)
    if len(j) < 8: return
    j = np.arange(j[0], min(len(X), j[0] + rows)); D = np.concatenate([np.zeros((len(j), 1)), np.linalg.norm(np.diff(X[j, :5], axis=1), axis=-1).cumsum(1)], 1); v = np.array([-.003, -.002, .010, .024, .035, .036]); h = np.array([-.001, .0035, .0045, .0045, .0035, -.001]); at = lambda A: np.stack([np.stack([np.interp(np.maximum(v, 0), D[i], A[k, :5, c]) for c in range(3)], -1) for i, k in enumerate(j)]); Y, M = at(X), unit(at(N)); e = unit(X[j, 0] - X[j, 1]); Y = Y + e[:, None] * np.maximum(-v, 0)[None, :, None] + M * h[None, :, None]; grid(m, Y, M, np.stack([np.repeat(v[None], len(j), 0), np.repeat(X[j, 0, 1][:, None], 6, 1)], -1), 'paint', pal)
def girdle(m, T, f, pal, lo, hi, tilt, o, style=None, knot=True):
    """the sash and its knot"""
    K = np.linspace(0, 1, 7); A = np.linspace(0, TAU, 57); T_, K_ = np.meshgrid(A, K); z = lambda a: .110 * np.cos(a); y = lo + (hi - lo) * K_ - tilt * z(T_); r = np.sin(np.pi * K_); d = o + (.0045 if not f else .0080) * r ** .5 + .0016 * np.sin(K_ * 19 + 2.1 * np.sin(T_ * 2 + 1)) * r; X = T.pos(T_, y, d); N = unit(np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1))); N = np.where((N * T.nrm(T_, y)).sum(-1).mean() < 0, -N, N); grid(m, X, N, np.stack([T_ * .15, -y], -1), 'paint', pal)
    for q, n in ((0, -1), (-1, 1)): R = np.stack([X[q], T.pos(A, y[q], .004)]); grid(m, R, V(0, n, 0), R[..., ::2], 'paint', pal)
    y0 = (lo + hi) / 2 + .110 * tilt; back = lambda a, y, d: T.pos(np.pi + a, y, o + d)
    if not knot: return
    if f and style == 'long': T.band(m, [(np.pi + a, y0) for a in np.linspace(-.62, .62, 9)], .118, pal, o + .012, n=24, prof=STRIP, flat=True)
    elif f:                                                    # tied behind in a bow: two wings that droop, the knot, two ends hanging down
        T.band(m, [(a, y0 - .012) for a in np.linspace(0, TAU, 21)], .015, 'red', o + .0125, n=60); blob(m, T.pos(0, y0 - .012, o + .0150), (.011, .009, .006), 'red', n=12); c = back(0, y0 + .012, .022)
        for s in (-1, 1):
            u = np.linspace(0, 1, 15); ph = np.linspace(0, TAU, 33); U_, F_ = np.meshgrid(u, ph, indexing='ij'); shut = np.sqrt(np.clip(1 - np.clip((U_ - .86) / .14, 0, 1) ** 2, 0, 1)); a_ = (.024 + .040 * sst(0, .8, U_)) * (.30 + .70 * shut); b_ = (.012 + .013 * np.sin(np.pi * U_ ** .8)) * shut; v_ = np.sign(np.cos(F_)) * np.abs(np.cos(F_)) ** .85; b_ = b_ * (1 + .20 * np.cos(v_ * 8.5 + s)) + .0006; X = c + np.stack([s * (.012 + .128 * U_), v_ * a_ - .046 * U_ ** 1.8, .034 * U_ ** 2 - np.sin(F_) * b_ - .010 * np.sin(np.pi * U_)], -1); du = np.gradient(X, axis=1); du[:, 0] = du[:, -1] = X[:, 1] - X[:, -2]; N = unit(np.cross(du, np.gradient(X, axis=0))); mid_ = X[:, :-1].mean(1, keepdims=True); N = np.where(((X - mid_) * N).sum(-1).mean() < 0, -N, N); grid(m, X, N, np.stack([U_ * .13, F_ * .03], -1), 'paint', pal)
            q = np.linspace(0, 1, 13); Z, Q = np.meshgrid(np.linspace(0, TAU, 21), q); G = np.sign(np.cos(Z)) * np.abs(np.cos(Z)) ** .7; thick = .0056 * np.sign(np.sin(Z)) * np.abs(np.sin(Z)) ** .55 * (1 + .25 * np.cos(G * 5 + s)); X, _ = wrapped(np.pi + s * (.10 + .10 * Q) + G * (.10 + .10 * Q), y0 - .020 - (.215 + .03 * s) * Q, .0125 + .010 * (1 - Q)); X = X + V(0, 0, -.006) * (1 - Q[..., None]) - V(0, 0, 1) * (thick + .0030 * np.cos(G * 5 + s))[..., None]      # a doubled width of silk, soft and as thick as a finger
            du = np.gradient(X, axis=1); du[:, 0] = du[:, -1] = X[:, 1] - X[:, -2]; N = unit(np.cross(du, np.gradient(X, axis=0))); mid_ = X[:, :-1].mean(1, keepdims=True); N = np.where(((X - mid_) * N).sum(-1).mean() < 0, -N, N); grid(m, X, N, np.stack([G * .04 + (thick < 0) * .1, Q * .22], -1), 'paint', pal); cap = np.stack([X[-1], (X[-1] + X[-1][::-1]) / 2]); grid(m, cap, V(0, -1, 0), cap[..., ::2], 'paint', pal)
        blob(m, c + V(0, -.004, -.004), (.027, .036, .022), pal, n=18, p=2.5)
    else:                                                      # a flat knot, one end up and one down
        for p, w_, d in (([(-.34, y0 - .010), (-.05, y0 - .004), (.20, y0 + .022)], .036, .0085), ([(.02, y0 - .062), (.03, y0 - .010), (.07, y0 + .044)], .034, .0125), ([(-.16, y0 + .034), (-.03, y0 + .004), (.10, y0 - .026)], .030, .0165)): T.band(m, [(np.pi + a_, y) for a_, y in p], w_, pal, o + d, n=12, prof=STRIP, flat=True)
def turns(m):
    """all of it goes where the head goes"""
    for M in m.M: M[:, 3] = np.where((M[:, 3] == LEFT) | (M[:, 3] == RIGHT), M[:, 3], HEAD)
def hangs(m):
    """and this only near the neck"""
    for M in m.M: M[:, 3] = FALL
def still(m, beat=False):
    """one of a scene, not of the walking crowd: no limb is swung. beat: but the arms still play, see person"""
    for t in (m, *m.styles):
        for M in t.M: f = M[:, 3]; M[:, 3] = np.where((f >= HEAD) & (f <= RIGHT) | beat & ((f >= 116) & (f <= 117) | (f >= 140) & (f < 200)), f, 0)
    return m
FACES = [LAYER[k] for k in ('face_m', 'face_f', 'face_o', 'face_k')]
def scene(m, i):
    """figure number i of a set piece: its face is told apart by a flag (js/castle/models.js), the rest is as still as wood"""
    for M in m.M: M[:, 3] = np.where(np.isin(M[:, 0], FACES), 130 + i % 60, 0)
    return m
def lifted(hold, D): return tuple((V(*h) + V(0, D, 0),) if not np.ndim(h[0]) else (V(*h[0]) + V(0, D, 0), *h[1:]) for h in hold)
def waist(lean, D, jacket=None, f=False):
    """where the cloth over the lap comes out from under the sash, or from inside a jacket"""
    a = np.linspace(-np.pi, np.pi, 73)[:-1]; y = (.932 if not f else .982) - (.17 * .110 * np.cos(a) if not f else 0); return LAST['T'].pos(a, y, .0165 if not jacket else .0135) @ rx(lean).T - V(0, D, 0)
RESTING = dict(m=(((-.112, .268, .118), (.10, -.26, .96), (-.12, .94, .26), .26), ((.112, .268, .118), (-.10, -.26, .96), (.12, .94, .26), .26)), f=(((-.082, .294, .150), (.60, -.44, .67), (-.10, .84, .53), .26), ((.074, .308, .166), (-.66, -.44, .60), (.10, .84, .53), .26)))
def kneeling(sex='m', top='accent', obi='accent2', hold=None, lean=.06, seed=3, lap=None, **k):
    """sitting on the heels, as on a mat: the mat is y = 0. hold = right and left hand, measured from it; lap: the colour of trousers, if they are worn"""
    D = .655; f = sex == 'f'; m = still(person(sex, top, obi, hem=.84, legs=None, hold=lifted(hold or RESTING[sex], D), seed=seed, **k), k.get('beat', False)); m.xf((rx(lean), V(0, -D, 0) @ rx(lean).T)); La.kneel(m, lap or top, waist(lean, D, k.get('jacket'), f), f, bool(lap), seed, bool(k.get('jacket'))); return m
RESTED = dict(m=(((-.106, .226, .128), (.08, -.12, .98), (-.10, .97, .14), .26), ((.106, .226, .128), (-.08, -.12, .98), (.10, .97, .14), .26)), f=(((-.080, .238, .150), (.62, -.26, .74), (-.10, .93, .35), .26), ((.072, .252, .166), (-.68, -.26, .68), (.10, .93, .35), .26)))
def perched(sex='m', top='accent', obi='accent2', hold=None, lean=.035, seed=3, lap=None, split=False, hem=-.26, legs='skin', sole='straw', tabi=None, **k):
    """sitting on a bench or the edge of a raised floor with both feet on the ground: the seat is y = 0, the ground .42 below"""
    D = .770; f = sex == 'f'; m = still(person(sex, top, obi, hem=.84, legs=None, hold=lifted(hold or RESTED[sex], D), seed=seed, **k)); m.xf((rx(lean), V(0, -D, 0) @ rx(lean).T)); La.bench(m, lap or top, f, split, hem, seed, bool(k.get('jacket')))
    e = Mesh(); [(leg(e, q, legs, .30, 0, foot=tabi or legs), foot(e, q, tabi or legs, sole, 0, top=.150 if not tabi else .126)) for q in (-1, 1)]; m.put(still(e), 0, -.42, .418); return m
def straw_hat(m):
    a, s = np.meshgrid(np.linspace(0, 2 * np.pi, 61), np.linspace(0, 1, 49)); r = .004 + .250 * s; y = 1.712 - .150 * s ** 1.18 + .0030 * np.abs(np.sin(s * np.pi * 12.5)) ** .6 + .0012 * np.cos(a * 30) * s; X = np.stack([r * np.sin(a), y, r * np.cos(a)], -1); e = np.gradient(X, axis=0); n = unit(np.cross(e, np.stack([np.cos(a), 0 * a, -np.sin(a)], -1))); n = np.where(n[..., 1:2] < 0, -n, n); grid(m, X, n, np.stack([a * .26, s * .29], -1), 'straw', 'cream')     # sedge sewn round and round, a stitch every two centimetres
    lathe(m, [(.254, 1.5630), (.250, 1.555), (.150, 1.622), (.006, 1.678)][::-1], 40, layer='bamboo', pal='tea'); [tube(m, [(s * .085, 1.600, .010), (s * .080, 1.480, .030), (0, 1.398, .070)], [.004] * 3, [.004] * 3, 'white', n=6, rows=9, close=False) for s in (-1, 1)]
PRESSED = 2                                                                                                 # ironed pleats, the narrow edge of a second collar: pack.py keeps their edges when it thins the mesh
def wings(m, pal='accent2'):
    """the stiff sleeveless jacket of a samurai: ironed in pleats beside the neck, wide and falling a little at the shoulders, narrowing into the belt before and behind; the back is all one, sewn down the middle from the nape; a crest on either breast and one below the nape"""
    P = np.array([[.020, 1.035, .134, .086, 1.035, .124], [.036, 1.13, .142, .122, 1.13, .130], [.056, 1.24, .150, .170, 1.236, .132], [.069, 1.335, .126, .246, 1.322, .102], [.074, 1.404, .070, .290, 1.372, .052], [.074, 1.434, .000, .306, 1.384, .000], [.066, 1.434, -.048, .303, 1.374, -.032], [.042, 1.424, -.088, .292, 1.356, -.060], [.000, 1.410, -.104, .272, 1.326, -.088], [.000, 1.318, -.122, .236, 1.284, -.108], [.000, 1.200, -.138, .172, 1.196, -.126], [.000, 1.035, -.131, .112, 1.035, -.120]]); n_k = 46
    for s in (-1, 1):
        k = np.linspace(0, 11, n_k); q = np.stack([np.interp(k, np.arange(12), P[:, i]) for i in range(6)], 1); front = 1 - sst(5.2, 6.8, k)
        for _ in range(2): q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4
        L_ = np.array([0, .13, .255, .265, .39, .515, .525, .65, .765, .775, .88, 1.]); v = L_; h = np.array([.0062, .0030, .0000, .0062, .0030, .0000, .0062, .0030, .0000, .0048, .0040, .0036]); X = q[:, None, :3] * (1 - v[:, None]) + q[:, None, 3:] * v[:, None]; mid_ = sst(1.6, 4, k) * (1 - sst(6.6, 9.6, k)); X[..., 1] += .010 * np.sin(np.pi * v) * mid_[:, None]; X[..., 0] *= s; N = unit(np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1))); N = np.where(((X - V(0, 1.2, 0)) * N).sum(-1, keepdims=True) < 0, -N, N); N[k >= 8, 0] = unit(N[k >= 8, 0] * V(0, 1, 1)); h_ = h[None] * front[:, None] + (.0040 - .0016 * (v < .01))[None] * (1 - front)[:, None]; X = X + N * (h_ + (.009 * sst(.2, 1.4, k) * sst(11., 9.8, k) + .007 * bell(k - 4.2, 2.4))[:, None] * (1 - .6 * v[None] ** 4))[..., None]; X[k >= 7.9, 0, 0] = 0; n_ = unit(N + unit(X[:, -1:] - X[:, :1]) * (np.array([-.9, -.1, -.05, .9, .1, -.05, .9, .1, -.05, .9, .05, .9]) * .35)[None, :, None] * front[:, None, None]); U_ = np.stack([np.repeat(v[None] * .2, n_k, 0), np.repeat((k * .09)[:, None], 12, 1)], -1)
        Y = X - N * .0042; grid(m, X, n_, U_, 'paint', pal, PRESSED); grid(m, Y, -N, U_, 'paint', pal, PRESSED); [grid(m, np.stack([X[:, e], Y[:, e]], 1), unit(X[:, e] - X[:, e2])[:, None], np.stack([np.repeat(np.array([[0, .004]]), n_k, 0), np.repeat((k * .09)[:, None], 2, 1)], -1), 'paint', pal, PRESSED) for e, e2 in ((0, 2), (-1, -3))]
        i = int(np.argmin(np.abs(q[:17, 1] - 1.262))); crest(m, X[i, 7] + N[i, 7] * .001, N[i, 7], .019)
    j = n_k // 2 + int(np.argmin(np.abs(q[n_k // 2:, 1] - 1.322))); crest(m, X[j, 0] + N[j, 0] * .0030, N[j, 0], .029); board(m, LAST['T'], pal, .046)
def coat(m, pal, hem=.86, cuff='white', puff=1.):
    """a close-fitting jacket, cut and stuffed as they are in the south: buttoned to the neck, sleeves full above and tight below"""
    T, L = LAST['T'], LAST['L']; r = lambda th, y: .0030 * crease(9 * th + 30 * y) * sst(1.02, 1.10, y) * sst(1.30, 1.2, y); C = Loft([(y, *[np.interp(y, T.y, v) for v in T.r]) for y in np.linspace(max(hem, .78), 1.448, 40)], r); C.skin(m, np.linspace(max(hem, .78), 1.446, 34), pal, off=.012, n=60)
    for g, (S, E, W, R) in L.at.items(): e = E + (W - E) * .90; tube(m, [S + V(-g * .060, .030, 0), S + V(g * .008, .004, 0), S + (E - S) * .45, E, E + (W - E) * .45, e], np.array([.046, .066, .068 * puff, .055, .046, .036]), np.array([.050, .068, .070 * puff, .056, .046, .034]), pal, L.flag(g), n=24, rows=30); d = unit(W - E); n = unit(np.cross(d, V(0, 0, 1))); cyl(m, e - d * .012, e + d * .022, .040, .043, 20, 'paint', cuff, flag=L.flag(g))
def wrapped(th, y, lift=.006, blur=2, P=None):
    """points over whatever the robe has become, at these angles and heights: for an apron, or anything tied on over it"""
    P = P or LAST['P']; A = np.concatenate([P[k][0].reshape(-1, 3) for k in ('back', 'left', 'right')]); a, r = np.arctan2(A[:, 0], A[:, 2]), np.hypot(A[:, 0], A[:, 2]); th, y = np.broadcast_arrays(th, y); y = np.maximum(y, A[:, 1].min() + .02) * 0 + y; y_ = np.maximum(y, A[:, 1].min() + .022); q = np.abs((a - th[..., None] + np.pi) % TAU - np.pi) < .11; h = np.abs(A[:, 1] - y_[..., None]) < .022; ok = q & h; R = np.where(ok, r, 0); top_ = R.max(-1); R = np.where(ok & (r > top_[..., None] - .016), r, np.nan); n = np.isfinite(R).sum(-1); R = np.where(n > 0, np.nansum(R, -1) / np.maximum(n, 1), 0); R = np.where(R > 0, R, np.median(R[R > 0])); R = np.maximum(R, top_ - .006)
    for _ in range(blur): R[1:-1] = (R[:-2] + 2 * R[1:-1] + R[2:]) / 4; R[:, 1:-1] = (R[:, :-2] + 2 * R[:, 1:-1] + R[:, 2:]) / 4
    X = np.stack([np.sin(th) * (R + lift), y, np.cos(th) * (R + lift)], -1); N = unit(np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0))); return X, np.where((N * X * [1, 0, 1]).sum(-1).mean() < 0, -N, N)
def stole(m, pal, line, c=(-.030, 1.205, 0), up=(.521, .853, 0), half=.066, lift=.012, n=88):
    """a broad band worn over the left shoulder and under the right arm, lying on whatever the robe has become; line: the colour of its seams, for it is sewn together from pieces like the fields of a village"""
    A = LAST['A']; A = A[np.abs(A[:, 0]) < .205]; c, u, z = V(*c), unit(V(*up)), V(0, 0, 1); e = unit(np.cross(z, u)); e = e if e[0] > 0 else -e; t = np.linspace(0, TAU, n + 1)[:-1]; s = np.linspace(-1, 1, 13); D = np.cos(t)[:, None] * u + np.sin(t)[:, None] * z; R = np.zeros((n, 13))
    for j, k in enumerate(s): Q = A - c - e * k * half; a = Q @ D.T; p = np.sqrt(np.maximum((Q ** 2).sum(1)[:, None] - a ** 2, 0)); a = np.where((p < .020) & (a > 0), a, 0); R[:, j] = a.max(0)
    hole = R < .06; R = np.where(hole, np.nan, R); R = np.where(np.isfinite(R), R, np.nanmedian(R, 1, keepdims=True))
    for _ in range(5): R = np.maximum(R, (np.roll(R, 1, 0) + np.roll(R, -1, 0)) / 2 - .004); R = (np.roll(R, 1, 0) + 2 * R + np.roll(R, -1, 0)) / 4; R[:, 1:-1] = (R[:, :-2] + 2 * R[:, 1:-1] + R[:, 2:]) / 4
    R = R + lift + .009 * bell((t - .0 + np.pi) % TAU - np.pi, .75)[:, None] + .0022 * np.sin(s * 5.2 + np.sin(t * 2)[:, None] * 1.3); at = lambda T, S, o=0.: (lambda i, f, j, g: (lambda r: c + e * (np.asarray(S)[..., None] * half) + (np.cos(T)[..., None] * u + np.sin(T)[..., None] * z) * (r + o)[..., None])((R[i % n, j] * (1 - g) + R[i % n, j + 1] * g) * (1 - f) + (R[(i + 1) % n, j] * (1 - g) + R[(i + 1) % n, j + 1] * g) * f))(np.floor(T / TAU * n).astype(int), T / TAU * n % 1., np.clip(np.floor((S + 1) * 6).astype(int), 0, 11), np.clip((S + 1) * 6 - np.clip(np.floor((S + 1) * 6), 0, 11), 0, 1))
    def lay(T, S, o, p):
        X = at(T, S, o); N = unit(np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1))); N = N * np.sign((N * (X - c)).sum(-1).mean()); grid(m, X, N, np.stack([S * half, T * .20], -1), 'paint', p)
    T, S = np.meshgrid(np.linspace(0, TAU, 2 * n + 1), np.array([-1.0, -1.0, -.94, -.6, -.3, 0, .3, .6, .94, 1.0, 1.0]), indexing='ij'); lay(T, S, np.array([-.010, -.002, 0, 0, 0, 0, 0, 0, 0, -.002, -.010])[None] + 0 * T, pal)
    for k, w in ((-.80, .030), (-.27, .024), (.27, .024), (.80, .030)): T, S = np.meshgrid(np.linspace(0, TAU, 2 * n + 1), np.array([k - w, k, k + w]), indexing='ij'); lay(T, S, np.array([.0004, .0012, .0004])[None] + 0 * T, line)
    for k, (a, b) in enumerate(((-.80, -.27), (-.27, .27), (.27, .80))):
        for i in range(9): q = (i + .33 * k) / 9 * TAU; T, S = np.meshgrid(np.array([q - .010, q, q + .010]), np.linspace(a, b, 5), indexing='ij'); lay(T % TAU, S, np.array([.0004, .0012, .0004])[:, None] + 0 * S, line)
    return at
def apron(m, pal, hem, half=.92, top=.985, under=None):
    """it is held by the sash, its upper edge out of sight; under: the lower edge of the sash, as a function of the angle, above which it lies close to the body"""
    th, y = np.meshgrid(np.linspace(-half, half, 31), np.concatenate([np.linspace(top, .90, 7)[:-1], np.linspace(.90, hem, 17)])); a_ = th * (1 - .14 * sst(top - .1, hem, y)); X, N = wrapped(a_, y, .0085 + .011 * sst(hem + .22, hem + .06, y), 3); C_ = LAST['T'].pos(a_, y, .0165 if under is None else .0100); k_ = np.minimum(1, np.hypot(C_[..., 0], C_[..., 2]) / np.hypot(X[..., 0], X[..., 2])); k_ = 1 + (k_ - 1) * (sst(.860, .902, y) if under is None else sst(-.030, .002, y - under(a_))); X = X * np.stack([k_, 1 + 0 * k_, k_], -1); X = X + N * (.0032 * np.sin(th * 9 + 1.3) * sst(top - .05, hem, y))[..., None]; N = unit(np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0))); N = np.where((N * X * [1, 0, 1]).sum(-1).mean() < 0, -N, N); grid(m, X, N, np.stack([th * .18, -y], -1), 'paint', pal); grid(m, X - N * .002, -N, np.stack([th * .18, -y], -1), 'paint', pal); return X, N
def crest(m, p, n, r=.026, pal='white', on=None):
    """a family crest: a ring round three leaves. on: the points of the cloth it is dyed on, whose curve it follows"""
    p, n = V(*p), unit(V(*n)); x = unit(np.cross(V(0, 1, 0), n)); y = np.cross(n, x); a = np.linspace(0, TAU, 25)
    def lay(Q):
        if on is None: return Q
        A = np.asarray(on).reshape(-1, 3); A = A[np.abs((A - p) @ n) < r * 1.2]; d = A - Q.reshape(-1, 1, 3); h = (d * n).sum(-1); w = np.exp(-(((d ** 2).sum(-1) - h ** 2) / .010 ** 2)); return Q + ((w * h).sum(-1) / np.maximum(w.sum(-1), 1e-9)).reshape(*Q.shape[:-1], 1) * n + n * .0030
    ring = lambda r0, r1, c, k=25: grid(m, lay(np.stack([p + c[0] * x + c[1] * y + n * .0012 + (np.cos(a)[:, None] * x + np.sin(a)[:, None] * y) * q for q in np.linspace(r0, r1, 4)])), n, np.zeros((4, 25, 2)), 'paint', pal, 4); ring(r * .80, r, (0, 0)); [ring(.0004, r * .30, (r * .40 * np.sin(q), r * .40 * np.cos(q))) for q in (0, 2.094, 4.189)]
def smooth_(P, k=3):
    """the same line with k times the points, going round where it only turned"""
    n = len(P); t = np.linspace(0, n - 1, (n - 1) * k + 1); i = np.minimum(t.astype(int), n - 2); u = (t - i)[:, None]; a, b, c, d = (P[np.clip(i + j, 0, n - 1)] for j in (-1, 0, 1, 2)); return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)
def edging(m, A, Z, D, v, h, pal):
    """a doubled strip along the edge A of a cloth: Z out of it, D into it; v: how far in, h: how high, across the strip"""
    for _ in range(3): Z[1:-1] = unit(Z[:-2] + 2 * Z[1:-1] + Z[2:]); D[1:-1] = unit(D[:-2] + 2 * D[1:-1] + D[2:])
    A, Z, D = (smooth_(q) for q in (A, Z, D)); Z, D = unit(Z), unit(D); v, h = np.array(v), np.array(h)
    Y = A[:, None] + D[:, None] * v[None, :, None] + Z[:, None] * h[None, :, None]; G = unit(np.cross(np.gradient(Y, axis=0), np.gradient(Y, axis=1))); G = np.where((G * Z[:, None]).sum(-1).mean() < 0, -G, G); grid(m, Y, G, np.stack([np.repeat(v[None], len(A), 0), np.repeat(-A[:, 1:2], len(v), 1)], -1), 'paint', pal)
def haori(m, pal, hem=.60, line='black', marks=True, seed=2, sleeve=1.25, armed=False, vest=False):
    """an open jacket over the robe, falling to the thighs, held by a cord across the breast; armed: a sword is worn beneath it; vest: without sleeves, as an old man wears it indoors"""
    T, L, f, w = (LAST[k] for k in ('T', 'L', 'f', 'w')); way = lambda s: [(s * np.pi, 1.436), (s * 2.2, 1.432), (s * 1.50, 1.424), (s * 1.05, 1.410), (s * .80, 1.390), (s * .64, 1.360), (s * .52, 1.310)]; S, E, W, _ = L.at[1]; side_ = all((W_ - E_)[1] / np.linalg.norm(W_ - E_) < -.8 for _, E_, W_, _ in L.at.values()); reach = np.hypot(S[0], 1.432 - S[1]) + np.linalg.norm(E - S) + (.96 if side_ else 1.10) * np.linalg.norm(W - E); fall = dict(grip=.05, pull=(0, -9, 0, 170), fore=True) if side_ else {}      # beside the body a wide sleeve slides down to the wrist, and its bag hangs behind
    P, how = Ro.kosode(T, L.at, way, hem, side=.300 * w, neck=.072, sleeve=.15 + .125 * sleeve, reach=reach, thick=.016, seed=seed, wrap=(.058, .070), open_=True, tie=(1.075, .105), nape=.012, laid=1.05 if vest else .95, **fall); P = Ro.drawn_out(P, np.concatenate([LAST['A'], tent(LAST['A'], hem)]) if armed else LAST['A'], how, .0085, 1.33); P = Ro.eased(P); C = Ro.armholes(P, how, .200 * w) if vest else P; Ro.put(m, C, how, pal, L.held, skip=() if not vest else ('sfl', 'sbl', 'sfr', 'sbr'))
    for k, s in (('left', 1), ('right', -1)):                  # the collar: a doubled strip along the whole edge, turned back a little at the neck
        X, N, _ = P[k]; Xb, Nb, _ = P['back']; c = Xb.shape[1] // 2; Q, M, b = X[:, 0], N[:, 0], unit(X[:, 2] - X[:, 0]); q = np.arange(0, 4); A = np.concatenate([Xb[0, c + s * q], Q]); Z = np.concatenate([Nb[0, c + s * q], M]); D = np.concatenate([unit(Xb[2, c + s * q] - Xb[0, c + s * q]), b]); D[4:9] = unit(D[4:9] * np.linspace(.2, 1, 5)[:, None] + D[3] * np.linspace(.8, 0, 5)[:, None])
        edging(m, A, Z, D, [-.014, -.014, -.004, .012, .026, .031, .031], [.000, .0065, .0085, .0085, .0070, .0055, -.001], pal)
        if vest: X, N, _ = C[k]; Xb, Nb, _ = C['back']; i = np.arange(12, -1, -1); e = -1 if s > 0 else 0; q = -3 if s > 0 else 2; edging(m, np.concatenate([X[i, -1], Xb[i[::-1][1:], e]]), np.concatenate([N[i, -1], Nb[i[::-1][1:], e]]), unit(np.concatenate([X[i, -3] - X[i, -1], Xb[i[::-1][1:], q] - Xb[i[::-1][1:], e]])), [-.0045, -.0045, .000, .008, .0125, .0125], [-.002, .0035, .0050, .0050, .0035, -.001], pal)      # the armhole is bound with a narrow fold of the same cloth
    j = int(np.argmin(np.abs(P['left'][0][:, 0, 1] - 1.070))); a, b = P['left'][0][j, 0], P['right'][0][j, 0]; c = (a + b) / 2 + V(0, -.018, .014); [tube(m, [p + V(0, 0, .008), (p + c) / 2 + V(0, -.004, .010), c], [.0055] * 3, [.0055] * 3, 'white', n=7, rows=8, close=False) for p in (a, b)]; blob(m, c + V(0, 0, .002), (.013, .012, .011), 'white', n=10); [tube(m, [c, c + V(s * .030, -.060, .004), c + V(s * .036, -.115, .000)], [.007, .008, .010], [.006, .007, .008], 'white', n=7, rows=8, close=False) for s in (-1, 1)]
    if marks:
        X, N, _ = P['back']; c = X.shape[1] // 2; i = int(np.argmin(np.abs(X[:, c, 1] - 1.300))); crest(m, X[i, c] + N[i, c] * .002, N[i, c], .030, on=X)
        for k in ('left', 'right'): X, N, _ = P[k]; i = int(np.argmin(np.abs(X[:, 6, 1] - 1.275))); crest(m, X[i, 6] + N[i, 6] * .002, N[i, 6], .021, on=X)
    return P
def on_head(f, hs=HS['m']):
    """what f builds sits on the head and turns with it"""
    def g(m, *a, **k):
        t = Mesh(); f(t, *a, **k); on_neck(t, hs)
        for M in t.M: M[:, 3] = HEAD
        m.put(t)
    return g
@on_head
def wild(m):
    """the great wig of a hero: locks standing out from the temples like the legs of a crab, and wings of white paper at the crown"""
    for s in (-1, 1):
        for i, (a, l) in enumerate(((1.02, .150), (.62, .178), (.22, .190), (-.18, .178), (-.56, .150))): d = V(s * np.cos(a), np.sin(a), 0); p = HC + V(s * .062, .030 + .040 * np.sin(a), -.004 - .008 * i); tube(m, [p, p + d * l * .45 + V(0, .004, -.012), p + d * l * .82 + V(0, .018, -.020), p + d * l + V(0, .044, -.014)], [.020, .019, .015, .003], [.0125, .0115, .0085, .002], 'hair', n=14, rows=12, close=False, strand=True)
        u, v = np.meshgrid(np.linspace(0, 1, 7), np.linspace(-1, 1, 3)); X = HC + np.stack([s * (.018 + .185 * u), .128 + .088 * u - .020 * u * u, -.052 + .034 * v * (1 - .12 * u)], -1); N = unit(V(-s * .42, 1, 0)); grid(m, X, N, np.stack([u, v], -1) * .1, 'paint', 'white'); grid(m, X - N * .003, -N, np.stack([u, v], -1) * .1, 'paint', 'white')
    tube(m, [HC + V(0, .085, -.055), HC + V(0, .150, -.060), HC + V(0, .205, -.040), HC + V(0, .222, .010)], [.020, .017, .021, .012], [.018, .015, .014, .006], 'hair', n=14, rows=14, close=False, strand=True); blob(m, HC + V(0, .132, -.058), (.024, .013, .022), 'red', n=14)
def flowers(m):
    """the silver flowers a princess of the stage wears, three rows over the brow, with strings of beads at the temples"""
    for r, (y, z, a, k) in enumerate(((.094, .072, .092, 13), (.122, .052, .092, 13), (.146, .024, .084, 11))):
        for i, t in enumerate(np.linspace(-1.16, 1.16, k)): p = HC + V(np.sin(t) * a, y - .030 * (1 - np.cos(t)), z * np.cos(t) - .030 * (1 - np.cos(t))); blob(m, p, (.0098, .0098, .0052), 'white', n=8); blob(m, p + unit(V(np.sin(t), .25, np.cos(t))) * .006, (.0036, .0036, .0034), ('pink', 'gold')[(i + r) % 2], n=6)
    for s in (-1, 1):
        for i in range(5): [blob(m, HC + V(s * (.094 + .003 * i), .052 - j * .0125, .030 - i * .011), (.0036, .0052, .0036), ('white', 'pink', 'white', 'gold')[(i + j) % 4], n=6) for j in range(7)]
flowers = on_head(flowers, HS['f'])
@on_head
def crown(m):
    """the gilded crown of the one who would be emperor, on hair combed straight back"""
    lathe(m, [(.0880, 1.594), (.0920, 1.612), (.0850, 1.640), (.0780, 1.644)], 34, at=(0, 0, .004), layer='metal', pal='gold'); lathe(m, [(.0580, 1.628), (.0600, 1.690), (.0420, 1.712), (.004, 1.716)], 26, at=(0, 0, -.012), layer='paint', pal='black'); [blob(m, (np.sin(t) * .089, 1.652 + .012 * np.cos(t * 3), .004 + np.cos(t) * .089), (.0075, .022, .0050), 'gold', n=8) for t in np.linspace(-1.4, 1.4, 9)]; tube(m, [(0, 1.690, -.052), (0, 1.800, -.066), (0, 1.885, -.110), (0, 1.900, -.185), (0, 1.850, -.245)], [.024, .030, .034, .036, .030], [.003] * 5, 'black', n=10, rows=22, close=False)
def rope(m, pts, r=.020, pals=('plum', 'white'), rows=70, turns=16):
    """two cords twisted into a rope"""
    p = np.array(pts, float); k = np.linspace(0, len(p) - 1, rows); C = np.stack([np.interp(k, np.arange(len(p)), p[:, i]) for i in range(3)], 1)
    for _ in range(5): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
    d = unit(np.gradient(C, axis=0)); a = unit(np.cross(d, V(.13, .2, 1))); b = np.cross(d, a); t = np.linspace(0, turns * np.pi, rows)
    for i, pal in enumerate(pals): q = t + i * np.pi; tube(m, C + (a * np.cos(q)[:, None] + b * np.sin(q)[:, None]) * r * .48, [r * .62] * 2, [r * .62] * 2, pal, n=8, rows=rows, close=False)
def eboshi(m_, tall=True):
    """the black lacquered cap of a courtier; it turns with the head"""
    m = Mesh()
    h = .205 if tall else .10; P = [(1.560, .0, .087, .108), (1.600, -.004, .086, .106), (1.60 + h * .45, -.012, .078, .096), (1.60 + h * .80, -.026, .064, .076), (1.60 + h * .95, -.034, .042, .050), (1.60 + h, -.038, .004, .005)] if tall else [(1.560, .0, .087, .108), (1.600, -.004, .086, .106), (1.60 + h * .45, -.012, .072, .088), (1.60 + h * .85, -.030, .046, .054), (1.60 + h, -.044, .016, .022)]; L = Loft([(y, 0, z, a, b, 2.2) for y, z, a, b in P], lambda a, y: ((-.024 * bell(((a + np.pi) % (2 * np.pi)) - np.pi, .34) * bell(y - 1.60 - h * .62, h * .17) + .0026 * (np.abs(np.sin(a * 3.5 + y * 9. + np.sin(a * 2.) * .6)) ** .6 - .7) * sst(1.60, 1.60 + h * .30, y) * sst(1.60 + h, 1.60 + h * .8, y)) if tall else 0 * a)); L.skin(m, np.linspace(1.560, (1.5998 if tall else 1.598) + h, 40 if tall else 14), 'black', n=64 if tall else 34, off=0.); L.skin(m, [1.560, 1.566, 1.578, 1.584], 'black', off=.004, n=34); [tube(m, [(s * .082, 1.575, .02), (s * .078, 1.47, .050), (0, 1.398, .078)], [.003] * 3, [.003] * 3, 'white', n=6, rows=9, close=False) for s in (-1, 1)]; [blob(m, (0, 1.545 + i * .0, -.104), (.012, .034, .006), 'black', n=8) for i in range(1)]
    on_neck(m)
    for M, U in zip(m.M, m.U):
        k = M[:, 0] == LAYER['paint']; M[k & (M[:, 1] == PI['black']), 0] = LAYER['cloth']; M[:, 3] = HEAD
    m_.put(m)
WORN = {False: (((.115, 1.035, .185), (.265, .800, -.600), .0165, 'black'), ((.100, .995, .170), (.205, .880, -.235), .0145, 'deepred')), True: (((.066, 1.062, .200), (.197, .452, -.284), .0165, 'black'), ((.030, 1.006, .186), (.128, .740, -.110), .0145, 'deepred'))}      # guard and tip of the long and the short sword; True: under a jacket
def saya(a, b, coat):
    """the line of a sheath from the guard to its end: it has the curve of the blade"""
    a, b = V(*a), V(*b); k = np.linspace(0, 1, 15)[:, None]; return a + (b - a) * k + V(0, .035 if not coat else .012, 0) * 4 * k * (1 - k)
def tent(A, y0, lift=.030):
    """what the long sword does to a jacket worn over it: points on the cloth between the body (its points: A) and the sheath that holds it off, down to the hem y0"""
    C = saya(*WORN[True][0][:2], True); th = np.linspace(-np.pi, np.pi, 121)[:-1]; out = []; ang, rad = np.arctan2(A[:, 0], A[:, 2]), np.hypot(A[:, 0], A[:, 2])
    for y in np.arange(y0 - .03, C[0, 1] - .12, .012):
        p = np.array([np.interp(-y, -C[:, 1], C[:, i]) for i in range(3)]); t0, r0 = np.arctan2(p[0], p[2]), np.hypot(p[0], p[2]) + lift; k = np.abs(A[:, 1] - y) < .02; r = np.zeros(120); np.maximum.at(r, np.clip(((ang[k] + np.pi) / TAU * 120).astype(int), 0, 119), rad[k]); r = np.maximum(r, (np.roll(r, 1) + np.roll(r, -1)) / 2); i = int(round((t0 + np.pi) / TAU * 120)) % 120
        if r0 <= r[i]: continue
        r[i] = r0; d = (th - t0 + np.pi) % TAU - np.pi; out += [(np.sin(t0 + e) * (r0 + .004) , y, np.cos(t0 + e) * (r0 + .004)) for e in (-.13, -.065, 0, .065, .13)]      # broad enough for the weave of points that has to follow it
        for q in np.flatnonzero((np.abs(d) < 1.05) & (np.abs(d) > .02)):      # the furthest out that a straight line from the sheath to the body gets at this angle
            f = np.flatnonzero((np.sign(d) == np.sign(d[q])) & (np.abs(d) > np.abs(d[q])) & (np.abs(d) < 1.35) & (r > 0)); w = np.abs(d[f]); c = r0 * r[f] * np.sin(w) / np.maximum(r0 * np.sin(abs(d[q])) + r[f] * np.sin(w - abs(d[q])), 1e-4); R = max(r[q], .82 * c.max(initial=0) + .18 * r[q]); out.append((np.sin(th[q]) * R, y, np.cos(th[q]) * R))
    return np.array(out)
def blades(m, coat=False):
    """long and short sword through the sash on the left; under an open jacket the hilts come out between its two fronts"""
    n0 = len(m.M)
    for a, b, r, pal in WORN[coat]:
        C = saya(a, b, coat); a, b = C[0], C[-1]; d = unit(C[0] - C[1]); tube(m, C[::-1], np.interp(np.arange(15), [0, 7, 14], [r * .72, r, r]), np.interp(np.arange(15), [0, 7, 14], [r * .85, r * 1.15, r * 1.15]), pal, n=10, rows=15, close=False); blob(m, b, (r * .8, r * .8, r * .8), pal, n=8); cyl(m, a - d * .003, a + d * .006, .034, None, 14, 'metal', 'iron'); L = .20 if pal == 'black' else .125; tube(m, [a, a + d * L], [r * .95] * 2, [r * 1.05] * 2, 'white', n=8, rows=2, close=False); [cyl(m, a + d * (.018 + i * .024), a + d * (.031 + i * .024), r * 1.12, None, 8, 'paint', 'navy' if pal == 'black' else 'black') for i in range(int(L / .026))]; blob(m, a + d * L, (r * 1.1, r * 1.1, r * 1.1), 'gold', n=8)
    for M in m.M[n0:]: M[:, 3] = 100                           # sways with the step, but is not cloth: js/castle/folk.js, walk
