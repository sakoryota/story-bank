"""Heads for people met at arm's length: sculpted as smooth solids, skinned by casting rays outwards, with painted skin.
Local frame: metres, origin at the middle of the head, chin at y -.116, crown at +.116, +z is the face, the wearer's left is +x.
The painted skin is laid on from the front: u runs over |x| + depth behind the cheekbones, v over height, both finest in the middle of the face."""
import numpy as np
UW, Z0 = .20, .034
def V(*a): return np.array(a, float)
def unit(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
def sst(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ell(p, c, r): q = (p - V(*c)) / V(*r); a = np.linalg.norm(q, axis=-1); b = np.linalg.norm(q / V(*r), axis=-1); return a * (a - 1) / np.maximum(b, 1e-6)
def cone(p, a, b, ra, rb): a, b = V(*a), V(*b); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def spline(ys, vs, at, end=None):
    """a smooth curve through the points that never overshoots them"""
    y, v = np.array(ys, float), np.array(vs, float); h = np.diff(y); d = np.diff(v) / h; t = np.zeros_like(v); t[0], t[-1] = d[0], d[-1] if end is None else end
    for i in range(1, len(v) - 1): t[i] = 0 if d[i - 1] * d[i] <= 0 else 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i])
    j = np.clip(np.searchsorted(y, at, side='right') - 1, 0, len(h) - 1); u = np.clip((at - y[j]) / h[j], 0, 1); return (2 * u ** 3 - 3 * u ** 2 + 1) * v[j] + (u ** 3 - 2 * u ** 2 + u) * h[j] * t[j] + (3 * u ** 2 - 2 * u ** 3) * v[j + 1] + (u ** 3 - u ** 2) * h[j] * t[j + 1]
EYE = V(.0312, .0030, .0540); TOP = .029; LOW = -.140; HIGH = .076
# the head without its features, cut level by level: half of every cut as (x, z) from the middle of the face round to the nape. A grown man of these islands: broad over the cheekbones, a jaw that keeps its width almost to the chin; the other heads are told by how they differ (wx: how wide, fz: how far forward, one number a level)
CUTS = (
    (-.1045, ((0, .0700), (.0100, .0688), (.0185, .0630), (.0250, .0520), (.0300, .0360), (.0325, .0170), (.0310, -.0060), (0, -.0480))),
    (-.0995, ((0, .0772), (.0115, .0758), (.0212, .0692), (.0296, .0568), (.0362, .0400), (.0405, .0205), (.0412, -.0020), (0, -.0540))),
    (-.0920, ((0, .0805), (.0125, .0789), (.0232, .0720), (.0328, .0596), (.0408, .0430), (.0466, .0238), (.0492, .0025), (.0440, -.0290), (0, -.0610))),
    (-.0780, ((0, .0790), (.0130, .0772), (.0242, .0706), (.0350, .0588), (.0446, .0430), (.0520, .0246), (.0556, .0040), (.0536, -.0270), (0, -.0715))),
    (-.0606, ((0, .0846), (.0130, .0824), (.0240, .0750), (.0352, .0634), (.0460, .0480), (.0545, .0292), (.0594, .0080), (.0596, -.0240), (.0420, -.0600), (0, -.0800))),
    (-.0430, ((0, .0840), (.0130, .0816), (.0240, .0754), (.0358, .0658), (.0478, .0520), (.0574, .0336), (.0634, .0110), (.0654, -.0170), (.0500, -.0620), (0, -.0850))),
    (-.0280, ((0, .0815), (.0125, .0782), (.0235, .0736), (.0358, .0670), (.0492, .0556), (.0600, .0376), (.0668, .0140), (.0698, -.0170), (.0560, -.0690), (0, -.0965))),
    (-.0120, ((0, .0775), (.0120, .0732), (.0225, .0700), (.0350, .0664), (.0494, .0570), (.0612, .0394), (.0688, .0150), (.0722, -.0170), (.0600, -.0735), (0, -.1048))),
    (.0040, ((0, .0742), (.0120, .0705), (.0205, .0664), (.0312, .0644), (.0425, .0616), (.0532, .0530), (.0626, .0362), (.0694, .0130), (.0742, -.0195), (.0620, -.0750), (0, -.1096))),
    (.0190, ((0, .0790), (.0120, .0781), (.0235, .0750), (.0350, .0696), (.0465, .0608), (.0570, .0466), (.0662, .0244), (.0732, -.0010), (.0770, -.0250), (.0632, -.0762), (0, -.1114))),
    (.0310, ((0, .0802), (.0120, .0793), (.0240, .0762), (.0360, .0706), (.0475, .0614), (.0578, .0472), (.0674, .0254), (.0744, .0000), (.0784, -.0250), (.0642, -.0766), (0, -.1112))),
    (.0430, ((0, .0799), (.0120, .0788), (.0245, .0755), (.0368, .0694), (.0485, .0598), (.0590, .0453), (.0684, .0234), (.0750, -.0020), (.0784, -.0250), (.0642, -.0756), (0, -.1096))))
# nose: how high its foot is, seam: the line of the lips. nw: width of the nose, bridge: height of its ridge, tip: how far it reaches. fold: from the wing of the nose to the corner of the mouth; full: the flesh between brow and lid; turn: the corners of the mouth, up or down; square: the corners of the chin; low: how steeply the edge of the jaw climbs
def who(**k): return dict(dict(chin=-.1118, seam=-.0648, nose=-.0435, mouth=.0278, skull=(.0796, .0875, .0958), wx=(1.,) * 12, fz=(0.,) * 12, nw=1., bridge=1., tip=1., lip=1., brow=.75, socket=.50, cheek=1., hollow=.25, fat=.20, jaw=1., age=.12, fold=.78, full=.6, turn=-.0001, square=1., low=1.), **k)
WHO = {
    'm': who(),
    'f': who(chin=-.1015, seam=-.0595, nose=-.0395, mouth=.0236, skull=(.0764, .0866, .0940), wx=(.74, .765, .806, .850, .886, .912, .930, .942, .950, .954, .957, .958), fz=(-.0030, -.0034, -.0034, -.0026, -.0024, -.0022, -.0018, -.0012, -.0010, -.0010, -.0006, -.0004), nw=.88, bridge=.72, tip=.84, lip=.98, brow=.06, socket=.14, cheek=.7, hollow=.0, fat=.50, jaw=.15, age=0., fold=.38, full=.8, turn=.0001, square=.1, low=1.12),
    'k': who(chin=-.0915, seam=-.0540, nose=-.0350, mouth=.0188, skull=(.0768, .0870, .0890), wx=(.79, .83, .868, .902, .932, .955, .965, .970, .970, .980, .985, .985), fz=(-.0050, -.0058, -.0062, -.0052, -.0050, -.0044, -.0036, -.0026, -.0018, -.0010, -.0006, -.0006), nw=.84, bridge=.40, tip=.58, lip=1.02, brow=0., socket=.04, cheek=.4, hollow=0., fat=1.25, jaw=0., age=0., fold=.25, full=1., turn=.0013, square=0., low=1.15),
    'o': who(wx=(.99, .97, .950, .930, .925, .945, .970, .99, 1., 1., 1., 1.), fz=(.0012, .0014, .0012, .0000, -.0018, -.0014, -.0006, 0., 0., 0., 0., 0.), nw=1.08, bridge=1.04, tip=1.08, lip=.70, brow=.95, socket=1.1, cheek=1.2, hollow=1.2, age=1., fold=1.3, full=0., turn=-.0012, square=.8),
    # on the stage: the hero striped in red, the wicked noble in blue, the princess
    'a': who(wx=(1.04, 1.04, 1.03, 1.03, 1.02, 1.01, 1.01, 1., 1., 1., 1., 1.), brow=1.2, lip=1.05, fat=.2),
    'b': who(wx=(.90, .90, .91, .92, .94, .95, .97, .99, 1., 1., 1., 1.), brow=1., lip=.85, cheek=1.2, hollow=1.3, age=.4, square=.4),
}
WHO['c'] = {**WHO['f'], 'lip': 1.05, 'fat': .42}
NY, NT = 900, 720; AT = np.linspace(LOW, HIGH, NY); TH = np.linspace(0, np.pi, NT)
def tables(w):
    """how far the plain head reaches from the upright axis at every height and angle, and how far from upright its surface leans there"""
    if '_t' not in w:
        k = w['chin'] / -.1045; ys, R = [], []
        def ring(P):
            P = np.array(P, float); a = np.arctan2(P[:, 0], P[:, 1]); a[-1] = np.pi; return spline(np.concatenate([[-a[1]], a, [TAU_ - a[-2]]]), (lambda r: np.concatenate([[r[1]], r, [r[-2]]]))(np.hypot(P[:, 0], P[:, 1])), TH)
        for (y, P), wx, fz in zip(CUTS, w['wx'], w['fz']): ys.append(y * k if y < 0 else y); R.append(ring([(x * wx, z + fz * sst(-.02, .05, z)) for x, z in P]))
        for y in (.055, .062, .069, HIGH): s = np.sqrt(1 - ((y - TOP) / w['skull'][1]) ** 2); q = np.linspace(0, np.pi, 40); ys.append(y); R.append(ring([(w['skull'][0] * s * np.sin(v), -.013 + w['skull'][2] * s * np.cos(v)) for v in q]))
        ys, R = np.array([LOW] + ys), np.array([R[0] * .45] + R); g = np.stack([spline(ys, R[:, i], AT) for i in range(0, NT, 6)], 1); g = np.stack([np.interp(np.arange(NT), np.arange(0, NT, 6), r) for r in g])
        for ax, sg in ((0, .0046 / (AT[1] - AT[0])), (1, .040 / (TH[1] - TH[0]))): n = int(sg * 3); c = np.exp(-(np.arange(-n, n + 1) / sg) ** 2 / 2); c /= c.sum(); G = np.pad(g, [(n, n) if ax == 0 else (0, 0), (n, n) if ax == 1 else (0, 0)], mode='edge' if ax == 0 else 'reflect'); g = np.apply_along_axis(lambda v: np.convolve(v, c, 'valid'), ax, G)
        dy, dt = np.gradient(g, AT, TH); w['_t'] = g, 1 / np.sqrt(1 + (dt / g) ** 2 + dy ** 2)
    return w['_t']
TAU_ = 2 * np.pi
def shorn(x, y, z):
    """how far a shaven skull rises above the plain one behind the ears: one long curve from the crown down, a knob low in the middle, and below it the hollow into which the cords of the neck run up. Lower still the neck takes over (figures.py, bust)"""
    g = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2)
    return -sst(.006, -.030, z) * (.0014 + .0020 * sst(.0, .045, x) * (1 - .3 * sst(.060, .080, x))) * np.exp(-((y - .0385) / .0138) ** 2) + sst(-.008, -.040, z) * (.0021 * g(0, -.004, .018, .011) - .0028 * g(0, -.027, .0095, .012) + .0016 * g(.026, -.020, .012, .012) - .0014 * g(.049, -.016, .010, .014) - .0060 * sst(-.029, -.044, y))
def solid(p, w, bare=False):
    """signed distance to the head. bare: skull and jaw only, the surface hair lies on"""
    x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]; q = np.stack([x, y, z], -1); R, C = tables(w); k = w['chin'] / -.1045
    i = np.clip((y - LOW) / (HIGH - LOW), 0, 1) * (NY - 1.001); j = np.arctan2(x, z) / np.pi * (NT - 1.001); a, b = i.astype(int), j.astype(int); i, j = i - a, j - b; at = lambda M: (M[a, b] * (1 - j) + M[a, b + 1] * j) * (1 - i) + (M[a + 1, b] * (1 - j) + M[a + 1, b + 1] * j) * i
    edge = w['chin'] + w['low'] * np.interp(z, (-.110, -.070, -.030, -.016, -.007, .002, .012, .024, .036, .048, .060, .075, .090), (.098, .076, .0690, .0580, .0440, .0350, .0268, .0190, .0124, .0074, .0034, .0, -.002))
    d = (np.hypot(x, z) - at(R)) * at(C); d = smax(d, (edge - y) * .88, .015); t = sst(.050, .068, y); d = np.where(t > 0, d * (1 - t) + ell(q, (0, TOP, -.013), w['skull']) * t, d)
    if w.get('shorn'): d = d - shorn(x, y, z)
    if bare: return d
    f = sst(-.005, .030, z); G = lambda cx, cy, sx, sy: np.exp(-((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2) * f; m, n, h, a = w['seam'], w['nose'], w['mouth'], w['age']
    # the brow, the hollow under it, the flesh that fills that hollow
    yb = .0182 + .0036 * sst(.006, .034, x) - .0050 * sst(.036, .058, x); d = d - .0032 * w['brow'] * np.exp(-((y - yb) / .0062) ** 2) * sst(.066, .046, x) * (.62 + .38 * sst(.003, .014, x)) * f
    d = d + w['socket'] * (.0036 * G(.0215, .0118, .0110, .0056) + .0020 * G(.0430, .0098, .0110, .0056) + .0010 * G(.0150, .0020, .0050, .0080)) - .0013 * w['full'] * G(.0345, .0134, .0125, .0046) - .0024 * (w['full'] - .4) * G(.0205, .0090, .0095, .0075)
    d = smin(d, np.linalg.norm((q - EYE) * V(.94, 1., 1.), axis=-1) - .0136, .0095)                                                                                # the ball under its lids
    # below the eye: a furrow that runs from its inner corner over the cheek
    t = np.clip(((x - .0165) * .0170 + (y + .0050) * -.0110) / (.0170 ** 2 + .0110 ** 2), 0, 1); d = d + (.0006 * w['fold'] + .0007 * a) * np.exp(-(np.hypot(x - .0165 - .0170 * t, y + .0050 + .0110 * t) / .0030) ** 2) * (1 - .8 * t) * f
    # cheekbone and what lies below it, the muscle of the jaw
    d = d - .0017 * w['cheek'] * G(.0465, -.0165, .0185, .0150) + .0015 * w['hollow'] * G(.0480, -.0480, .0160, .0190) - .0034 * w['fat'] * G(.0385, m + .0230, .0200, .0190) - .0018 * w['jaw'] * np.exp(-((z - .008) / .018) ** 2 - ((y + .061) / .018) ** 2) * sst(.03, .045, x)
    # the cheek ends in a fold beside the mouth: a round edge without, a shallow furrow within
    A, B = (.0178, n + .0100), (h + .0085, m + .0015); D = (B[0] - A[0], B[1] - A[1]); L = D[0] ** 2 + D[1] ** 2; t = ((x - A[0]) * D[0] + (y - A[1]) * D[1]) / L; s = ((x - A[0]) * -D[1] + (y - A[1]) * D[0]) / L ** .5; g = sst(-.25, .20, t) * sst(1.35, .75, t) * f; d = d + w['fold'] * ((.0006 + .0009 * a) * np.exp(-(s / (.0034 - .0008 * a)) ** 2) - (.0010 + .0008 * a) * np.exp(-((s - .0075) / .0062) ** 2)) * g
    if a > .5: d = smin(d, ell(q, (EYE[0], EYE[1] - .0145, EYE[2] + .0100), (.0125, .0040, .0060)), .0060)                                                         # bags
    # the nose: a ridge that rises out of the face between the eyes on long soft sides, a round end, a wing on either side, and the openings
    u, zt = w['nw'], .0826 + .0164 * w['tip']; ys = (n + .0015, n + .0070, n + .0150, n + .0235, max(-.0120, n + .0290), max(-.0030, n + .0345), .0050, .0118, .0200); H = spline(ys, np.array((0., .0120, .0150, .0128, .0094, .0055, .0026, .0009, 0.)) * w['bridge'], y, 0.); wd = spline(ys, (.0150, .0150, .0150, .0144, .0133, .0121, .0110, .0106, .0112), y) * (.5 + .5 * u); d = d - H * np.maximum(1 - (x / wd) ** 2, 0) ** 1.6 * f
    b = ell(q, (0, n + .0092, zt - .0102), (.0100 * (.6 + .4 * u), .0086, .0102)); b = smin(b, cone(q, (0, n + .0048, zt - .0045), (0, n + .0004, zt - .0150), .0033, .0042), .0045); b = smin(b, ell(q, (.0120 * u, n + .0062, zt - .0164), (.0064, .0064, .0100)), .0070)
    d = smin(d, b, .0095); d = d + .0007 * np.exp(-((np.hypot(x - .0112 * u, y - n - .0062) - .0084) / .0018) ** 2) * sst(.0125 * u, .0175 * u, x) * sst(-.004, .004, y - n - .0030) * f; d = smax(d, -ell(q, (.0064 * u, n + .0003, zt - .0128), (.0037, .0021, .0052)), .0030)
    # the lips lie on the round of the teeth; the corners are drawn in, a groove runs up to the nose and another parts them from the chin
    s, up, lo, on = mouth(x, w); s = y - s; g = sst(.03, .06, z); U, L = np.maximum(s, 0) / up, np.maximum(-s, 0) / lo; full = w['lip'] ** .5
    d = d - g * on * full * np.where(s >= 0, np.interp(U, LIPX, LIPU), np.interp(L, LIPX, LIPL)) + g * (.0006 * np.exp(-(s / .0010) ** 2) * sst(1.04, .74, x / h) + .0010 * np.exp(-((x - h - .0010) / .0040) ** 2 - (s / .0046) ** 2))
    c = w['chin']; d = d + .0009 * G(0, m + .0128, .0026, .0056) - .0005 * G(.0054, m + .0120, .0024, .0060) + .0017 * G(0, m - .0172, .0170, .0048) - .0014 * G(0, c + .0140, .0170, .0100) - .0009 * w['square'] * G(.0165, c + .0115, .0095, .0080)
    return d
LIPX = np.linspace(0, 1.8, 400); LIPU = spline((0, .12, .34, .62, 1., 1.5, 1.8), (.0006, .0016, .0026, .0026, .0014, .0003, 0), LIPX, 0.); LIPL = spline((0, .12, .40, .72, 1., 1.4, 1.8), (.0006, .0018, .0035, .0036, .0023, .0008, 0), LIPX, 0.)      # how far the lips stand out, from the line between them to their edge at 1 and a little past it
def mouth(x, w):
    """the line where the lips meet, how far each lip reaches from it, and how full they are there. The line waves; the edge of the lower lip is one clean bow, that of the upper lip dips in the middle"""
    t = np.abs(x) / w['mouth']; line = w['seam'] - .0006 * np.exp(-(x / .0042) ** 2) + .0006 * np.exp(-((np.abs(x) - .0092) / .0062) ** 2) + w['turn'] * np.minimum(t, 1.3) ** 3
    top = w['seam'] + .0074 * w['lip'] * np.maximum(1 - t ** 1.8, 0) ** .82 - .0015 * np.exp(-(x / .0028) ** 2); low = w['seam'] - .0094 * w['lip'] * np.maximum(1 - (t / .97) ** 2.1, 0) ** .74
    return line, np.maximum(top - line, .0004), np.maximum(line - low, .0004), np.maximum(1 - t ** 2.2, 0) ** .85
C0 = V(0, -.006, .004)
def cast(dr, w, bare=False, far=.150):
    """distance from the middle of the head to its outermost surface along each direction"""
    s = dr.shape[:-1]; D = dr.reshape(-1, 3); r = np.full(len(D), far); live = np.ones(len(D), bool)
    for _ in range(130):
        d = solid(C0 + D[live] * r[live, None], w, bare); r[live] -= np.clip(d, -.001, .01) * .7; i = np.where(live)[0]; live[i[np.abs(d) < 2e-5]] = False
        if not live.any(): break
    return r.reshape(s)
def aim(th, ph): return np.stack([np.sin(th) * np.cos(ph), np.sin(ph), np.cos(th) * np.cos(ph)], -1)
def normal(P, w, bare=False, e=6e-4):
    g = [solid(P + V(*o) * e, w, bare) - solid(P - V(*o) * e, w, bare) for o in ((1, 0, 0), (0, 1, 0), (0, 0, 1))]; return unit(np.stack(g, -1))
TX = np.linspace(-1, 1, 4097); across = lambda t: t * (.10 + .10 * t ** 4); upward = lambda t: -.025 + t * (.085 + .027 * t ** 3 + .039 * t ** 4)      # texture to metres; js/castle/folk.js does the same
def lay(P): s = np.minimum(np.abs(P[..., 0]) + np.maximum(0, Z0 - P[..., 2]), .1985); return np.stack([.5 + .5 * np.sign(P[..., 0]) * np.interp(s, across(TX), TX), .5 - .5 * np.interp(P[..., 1], upward(TX), TX)], -1)
def mesh(w, cols=(0., .66, 1.10, np.pi), nc=(28, 10, 11), rows=((-1.52, -1.02, 6), (-1.02, .36, 50), (.36, 1.52, 11))):
    """P, N, U over a grid of directions that is finest over the features"""
    h = np.concatenate([np.linspace(cols[i], cols[i + 1], nc[i], endpoint=i == 2) for i in range(3)]); th = np.concatenate([-h[:0:-1], h]); ph = np.concatenate([np.linspace(a, b, n, endpoint=i == 2) for i, (a, b, n) in enumerate(rows)]); w['_g'] = th, ph
    T, F = np.meshgrid(th, ph); D = aim(T, F); P = C0 + D * cast(D, w)[..., None]; N = normal(P, w); U = lay(P); U[:, 0, 0], U[:, -1, 0] = .002, .998; return P, N, U

# ------------------------------------------------------------------------------------------------ painted skin
def under(X, Y, w):
    """the skin beneath every point of the texture that shows from the front: place, normal, and how much of each belongs to the front"""
    P = np.stack([X, Y, np.full_like(X, .122)], -1).reshape(-1, 3).astype(float); live = np.flatnonzero((np.abs(P[:, 0]) < .079) & (P[:, 1] > w['chin'] - .002) & (P[:, 1] < .112)); hit = np.zeros(len(P), bool)
    for _ in range(170):
        d = solid(P[live], w); P[live, 2] -= np.clip(d, -.002, .012) * .72; hit[live[np.abs(d) < 3e-5]] = True; live = live[(np.abs(d) >= 3e-5) & (P[live, 2] > Z0 - .003)]
        if not len(live): break
    k = np.where(hit, sst(Z0 + .002, Z0 + .014, P[:, 2]), 0.); N = np.zeros_like(P); N[:, 2] = 1; ok = k > 0; N[ok] = normal(P[ok], w, e=3e-4); ao = np.ones(len(P)); ao[ok] = np.clip(1 - sum(g * np.maximum(0, h - solid(P[ok] + N[ok] * h, w)) / h for h, g in ((.0018, .26), (.0045, .30), (.0090, .20))), 0, 1); ao = 1 - (1 - ao) * k
    return P.reshape(X.shape + (3,)), N.reshape(X.shape + (3,)), ao.reshape(X.shape), k.reshape(X.shape)
def coarse(P, w):
    """the normal the mesh itself has at P"""
    M, N, _ = mesh(w); th, ph = w['_g']; D = unit(P - C0); a = np.interp(np.arctan2(D[..., 0], D[..., 2]), th, np.arange(len(th))); b = np.interp(np.arcsin(np.clip(D[..., 1], -1, 1)), ph, np.arange(len(ph))); i, j = np.minimum(a.astype(int), len(th) - 2), np.minimum(b.astype(int), len(ph) - 2); a, b = (a - i)[..., None], (b - j)[..., None]; return unit((N[j, i] * (1 - a) + N[j, i + 1] * a) * (1 - b) + (N[j + 1, i] * (1 - a) + N[j + 1, i + 1] * a) * b)
def paint(kind, out):
    """the skin of one kind of face. Eyes and brows belong to the person, not the kind: js/castle/folk.js draws them"""
    from texlib import N as S, grid as G, noise, blur, mix, smooth, rgb, save, sat
    w = WHO[kind]; u, v = G(); X = across(2. * u - 1); Y = upward(1 - 2. * v); x = np.abs(X); f = kind in 'fkc'; kid = kind == 'k'; stage = kind in 'abc'; old = w['age'] > .5; bell = lambda a, s: np.exp(-(a / s) ** 2); Q, Nf, ao, face = under(X, Y, w); seam, nose, chin = w['seam'], w['nose'], w['chin']; dx, dy = (np.abs(np.gradient(q, axis=i)) for i, q in ((1, X), (0, Y)))
    from jp import PAL
    def laid(n):                                              # a pattern of the skin, as even on the cheek as on the nose: the painting itself is drawn out towards its edges
        p = dx.min(); a, b = (-over_[0] / p) % S, (over_[1] / p) % S; i, j = a.astype(int) % S, b.astype(int) % S; s, t = a - np.floor(a), b - np.floor(b); k, l = (i + 1) % S, (j + 1) % S; return ((n[i, j] * (1 - t) + n[i, l] * t) * (1 - s) + (n[k, j] * (1 - t) + n[k, l] * t) * s).astype(np.float32)
    over_ = [np.cumsum(np.linalg.norm(np.diff(Q, axis=i, prepend=Q[tuple([slice(None)] * i + [slice(0, 1)])]), axis=-1), axis=i) for i in (0, 1)]; over_ = [over_[0].max(0) * 0 - over_[0] + over_[0][S // 2][None], over_[1] - over_[1][:, S // 2][:, None]]      # how far along the skin itself
    plain = rgb(*PAL['skinf' if f else 'skin']); c = np.ones((S, S, 3), np.float32) * plain; m1, m2, m3 = noise(301, 3, 40, 1.5), laid(noise(302, 30, 300, .9)), noise(303, 6, 90, 1.2)
    blot = noise(304, 9, 70, 1.1); even = np.clip(1.7 - .7 * dx / dx.min(), 0, 1); m1, m2 = .5 + (m1 - .5) * even, .5 + (m2 - .5) * even; c = c * (.955 + .09 * m1)[..., None] * (.965 + .07 * m2)[..., None]; red = (.16 if f else .20) * bell(np.hypot(x - .040, (Y - nose - .016) * 1.1), .020) + .22 * bell(np.hypot(X, Y - nose - .009), .011) + .10 * bell(np.hypot(X, Y - chin - .012), .015) + (.05 if f else .10) * smooth(.55, .85, blot); c = mix(c, c * rgb(255, 196, 184) * 1.02, sat(red * (.6 + .8 * m3)))
    lids = bell(np.hypot((x - EYE[0]) / 1.55, Y - EYE[1] - .0045), .0100); c = mix(c, c * (rgb(238, 223, 214) if f else rgb(222, 203, 190)), lids * (.45 if f else .62)); c = c * (1 - .10 * bell(np.hypot((x - EYE[0] + .002) / 1.35, Y - EYE[1] + .0125), .0050) * (.4 + w['age']))[..., None]; h = (m2 - .5) * .00016
    # the shade a painter lays in: the corner between eye and nose, the side of the nose, under the lower lip, the hollow of the cheek; brown and warm, melting away on every side
    if not stage:
        kk = .45 if kid else .55 if f else 1.; line0 = lambda a, b: (lambda t: np.hypot(x - a[0] - (b[0] - a[0]) * t, Y - a[1] - (b[1] - a[1]) * t))(np.clip(((x - a[0]) * (b[0] - a[0]) + (Y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2), 0, 1))
        sh = .34 * bell(line0((.0150, .0110), (.0128, .0020)), .0052) + .20 * bell(line0((.0118, .0020), (.0135, nose + .0140)), .0046) + .22 * bell(np.hypot((x - .0300) / 2.2, Y - .0118), .0048) + .30 * bell(np.hypot(X / 2.2, Y - seam + .0128), .0040) + .14 * bell(line0((.0205, nose + .0040), (w['mouth'] + .0060, seam + .0020)), .0036) + .14 * bell(np.hypot((x - .0500) / 1.3, (Y - seam - .0060) / 1.6), .0110) + .12 * bell(np.hypot((x - .0290) / 1.7, Y + .0120), .0050)
        c = c * (1 - np.minimum(sh * kk, .5)[..., None] * np.array([.79, .88, .94]) * .60)
        if not f: tan = sst(-.02, .05, Y) * .5 + .5 * bell(np.hypot(x - .044, Y + .016), .022); c = c * (1 - tan[..., None] * np.array([.03, .055, .085])); spots_ = smooth(.70, .92, laid(noise(306, 60, 200, .8))); c = c * (1 - (spots_ * .16 * (.3 + .7 * smooth(.4, .7, blot)))[..., None] * np.array([.7, 1., 1.1]))
        elif not kid: spots_ = smooth(.80, .95, laid(noise(306, 60, 190, .8))); c = c * (1 - (spots_ * .06)[..., None] * np.array([.7, 1., 1.1]))
    # only what is small belongs in the paint: the corner under the brow, creases. The broad light and shade of the head is left to the light, which falls on neck and ears by the same rule; painted here it would end where the painting ends
    c = c * (1 - (0. if stage else .10) * bell(np.hypot((x - .0185) / 1.1, Y - .0118), .0062))[..., None]; deep = (1 - ao)[..., None]; c = c * (1 - deep * np.array([.50, .60, .64]))
    line = lambda a, b, s, k=0: (lambda t: np.hypot(x - (a[0] + (b[0] - a[0]) * t) - k * np.sin(np.pi * t), Y - (a[1] + (b[1] - a[1]) * t)) / s)(np.clip(((x - a[0]) * (b[0] - a[0]) + (Y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2), 0, 1))
    def fold(q, dep, k): nonlocal c, h; g = np.exp(-q ** 2); c = c * (1 - k * g)[..., None]; h = h - dep * g
    if old:
        fold(line((.0185, nose - .0020), (.0305, seam - .0060), .0022, .002), .00050, .12); fold(line((.0055, .0290), (.0062, .0200), .0009), .0003, .13)
        for i, y in enumerate((.0425, .0500, .0575)): fold(np.abs(Y - y - .0018 * np.sin(X * 90 + i) - .0015 * np.cos(X * 40)) / .0015 + 40 * np.maximum(0, x - .034 + i * .004), .0006, .09)
        for i in range(3): fold(line((.0490, .0055 - i * .0042), (.0600, .0110 - i * .0085), .0012), .0004, .09)
        fold(line((.0205, -.0080), (.0400, -.0105), .0020, 0), .0005, .10); fold(line((.0245, seam - .0040), (.0280, seam - .0200), .0026), .0005, .09); spots = blur(smooth(.80, .92, noise(311, 14, 46, .8)) * sst(.03, .05, x) * sst(.13, .10, x), 1.5); c = mix(c, c * rgb(214, 180, 158), spots * .5)
    if not stage:                                                                    # evened out over the breadth of a palm, so that no part of the face stands off from the neck like a plate
        odd = 1 - sat(1.6 * bell(np.hypot(X / 2.3, (Y - seam) * 1.3), .0115) + 1.6 * bell(np.hypot(x - .0062, Y - nose), .0065) + 1.2 * bell(np.hypot((x - EYE[0]) / 1.6, Y - EYE[1]), .0120)); low = blur((c * odd[..., None]).astype(np.float32), 110) / np.maximum(blur(odd.astype(np.float32), 110), 1e-3)[..., None]; c = c * (1 + .90 * (plain / np.maximum(low, .05) - 1))
    # the shaved beard. The shaved crown is a matter of how the hair is worn: js/castle/folk.js
    stub = laid(noise(321, 180, 460, .3))
    if not f:
        beard = sat(bell(np.hypot(X / 1.7, Y - seam - .0110), .0070) + bell(np.hypot(X / 1.45, Y - chin - .013), .017) + .8 * bell(line((.030, chin + .013), (.057, chin + .062), 1.), .012)); c = mix(c, c * rgb(176, 184, 186) * (.86 + .28 * stub)[..., None], beard * .30)
    if stage: c = rgb(243, 236, 226) * (.955 + .05 * m1 + .025 * m2 - .10 * lids)[..., None] * (1 - .55 * deep); h = h * .5
    # lips: full of colour along the line, melting into the skin at the edge
    ln, up, lo, on = mouth(X, w); s = Y - ln; r_ = np.where(s > 0, s / up, -s / lo); lip = sst(1.14, .70 if f else .55, r_) * (x < w['mouth'] * 1.02) * sst(1.02, .90, x / w['mouth']); lc = rgb(172, 20, 24) if kind in 'ac' else rgb(40, 34, 58) if kind == 'b' else rgb(218, 132, 118) if kid else rgb(206, 124, 112) if f else rgb(172, 112, 92) if not old else rgb(164, 112, 96)
    fine = .5 + .5 * np.sin(X * 5200 + 3 * m1 * 6); lipc = lc * (.94 + .10 * m3 + .04 * fine)[..., None] * (1. - .24 * smooth(-.0006, .0040, s))[..., None] * (1 + .16 * bell(np.hypot(X / 2.6, s + lo * .5), .0030))[..., None]; c = mix(c, lipc, lip * (.94 if stage else .82 if f else .74)); h = h - fine * lip * .00006
    cut = np.exp(-(s / .00080) ** 2) * smooth(1.03, .80, x / w['mouth']); c = c * (1 - cut[..., None] * np.array([.50, .68, .72])); c = c * (1 - .20 * bell(np.hypot(x - w['mouth'] - .0010, (Y - ln) * 1.1), .0030))[..., None]
    nos = np.exp(-(np.hypot((x - .0062 * w['nw']) / 1.6, (Y - nose - .0004 + (x - .0062) * .22) * 1.75) / .0025) ** 2); c = mix(c, rgb(52, 30, 26), sat(nos * 1.15) * (.62 if f else .74))
    if stage:                                                                        # the painted lines of the stage: a hard edge on one side, melting away on the other
        def stroke(pts, w, col, k=.96, melt=1., flip=1):
            nonlocal c; p = np.array(pts, float); p[:, 1] = np.interp(p[:, 1], (-.116, -.067, -.040, .003, .08), (chin, seam, nose, .003, .08)); q = np.linspace(0, len(p) - 1, 60); L = np.stack([np.interp(q, np.arange(len(p)), p[:, i]) for i in (0, 1)], 1); W = np.interp(q, np.linspace(0, len(p) - 1, len(w)), w)
            for _ in range(70): L[1:-1] = (L[:-2] + 2 * L[1:-1] + L[2:]) / 4
            d = np.gradient(L, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); best = np.full(x.shape, 9., np.float32); side = np.zeros_like(best); wd = np.zeros_like(best)
            for (a, b), (dx, dy), ww in zip(L, d, W): e = np.hypot(x - a, Y - b); g = e < best; best[g] = e[g]; side[g] = (flip * (dx * (Y - b) - dy * (x - a)))[g]; wd[g] = ww
            r = side / wd; m_ = sst(-.55, -.42, r) * (1 - sst(.05, .5 + .6 * melt, r)) * (best < wd * 1.3) * sst(1.28, .7, best / wd); c = mix(c, col * (.93 + .1 * m2)[..., None], sat(m_ * k * 1.1))
        ink_ = rgb(26, 22, 24); eye = np.hypot((x - EYE[0] - .0008) / 2.15, Y - EYE[1] - .0004)
        if kind == 'a':
            R = rgb(188, 22, 26); stroke([(.0070, .0050), (.0095, .0250), (.0210, .0470), (.0420, .0610), (.0690, .0700)], [.0034, .0064, .0092, .0100, .0045], R); stroke([(.0145, -.0100), (.0300, -.0170), (.0480, -.0130), (.0650, .0060), (.0820, .0340)], [.0030, .0064, .0092, .0104, .0045], R, flip=-1); stroke([(.0135, -.0350), (.0270, -.0440), (.0460, -.0420), (.0650, -.0260), (.0850, .0040)], [.0036, .0076, .0096, .0104, .0045], R, flip=-1); stroke([(.0265, -.0760), (.0390, -.0860), (.0570, -.0760), (.0750, -.0520)], [.0028, .0070, .0076, .0035], R, flip=-1); stroke([(.0, -.0880), (.0085, -.0955), (.0120, -.1040)], [.0040, .0050, .0025], R, flip=-1)
            stroke([(.0110, .0150), (.0210, .0255), (.0360, .0340), (.0560, .0430)], [.0030, .0072, .0074, .0022], ink_, .98, .1); c = mix(c, ink_, sst(.0080, .0068, eye) * .94); stroke([(.0400, .0050), (.0500, .0100), (.0600, .0190)], [.0050, .0044, .0014], ink_, .98, .1); stroke([(.0190, -.0674), (.0250, -.0720), (.0300, -.0790)], [.0032, .0040, .0016], ink_, .98, .1)
        if kind == 'b':
            R = rgb(30, 58, 118); stroke([(.0065, .0080), (.0090, .0300), (.0230, .0460), (.0480, .0520), (.0700, .0480)], [.0030, .0058, .0080, .0076, .0035], R); stroke([(.0155, -.0120), (.0320, -.0205), (.0520, -.0150), (.0720, .0080)], [.0030, .0066, .0086, .0040], R, flip=-1); stroke([(.0140, -.0370), (.0285, -.0500), (.0410, -.0690), (.0440, -.0930)], [.0034, .0070, .0084, .0040], R, flip=-1); stroke([(.0, -.0860), (.0100, -.0940), (.0160, -.1040)], [.0036, .0050, .0024], R, flip=-1)
            c = mix(c, ink_, sat(1.2 * np.exp(-(np.hypot((x - .0290) / 2.3, Y - .0560) / .0055) ** 2)) * .85); stroke([(.0120, .0160), (.0230, .0215), (.0380, .0250), (.0530, .0320)], [.0022, .0046, .0046, .0014], ink_, .96, .1); c = mix(c, ink_, sst(.0073, .0062, eye) * .90)
        if kind == 'c':
            pk = rgb(226, 104, 108); c = mix(c, pk, .38 * bell(np.hypot((x - .0370) / 1.7, Y - .0100), .0100)); c = mix(c, pk, .14 * bell(np.hypot(x - .046, Y + .022), .019)); stroke([(.0420, .0030), (.0500, .0062), (.0570, .0110)], [.0030, .0030, .0010], rgb(196, 30, 36), .9, .4); c = mix(c, ink_, sst(.0066, .0054, eye) * .74); stroke([(.0130, .0240), (.0280, .0325), (.0440, .0325), (.0560, .0265)], [.0024, .0040, .0036, .0010], rgb(52, 38, 36), .88, .3)
    pore = laid(noise(331, 120, 420, .5)); zone = sat(bell(np.hypot(X, Y + .03), .030) + .6 * bell(np.hypot(x - .03, Y + .03), .02)); h = h - smooth(.55, .75, pore) * (.00005 if f else .00008) * (.35 + zone) * even * (0 if kid else 1) + (m2 - .5) * (.00005 if f else .00012) * (0 if kid else 1)
    rough = .56 + .10 * m3 - .07 * bell(np.hypot(X, Y - nose - .010), .010) - .04 * bell(np.hypot(X / 1.8, Y - .044), .018) - (.17 if f else .06) * lip + .06 * bell(np.hypot(x - .045, Y + .050), .025)
    g = blur(h.astype(np.float32), .9); hy, hx = np.gradient(g); nx, ny = -hx / dx, hy / dy; n0 = coarse(Q, w); T = unit(V(1, 0, 0) - n0 * n0[..., :1]); B = unit(V(0, 1, 0) - n0 * n0[..., 1:2]); D = (Nf - n0) * face[..., None]; nx, ny = nx + (D * T).sum(-1), ny + (D * B).sum(-1); l = np.maximum(np.sqrt(nx * nx + ny * ny), 1e-6); k = np.minimum(1, .95 / l)
    save(out, 'face_' + kind, sat(c).astype(np.float32), np.stack([nx * k, ny * k], -1).astype(np.float32), sat(rough).astype(np.float32))

if __name__ == '__main__':
    import sys
    if sys.argv[1] == 'paint': [paint(k, sys.argv[2]) for k in (sys.argv[3:] or WHO)]
