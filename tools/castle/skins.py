"""The skins of the people, for heads.py: photographs laid out anew so that a face gets most of the picture, brought to the colours of the town, with the fine relief the photograph shows; the painted faces of the stage; brows and lashes."""
import numpy as np
from texlib import lin, srgb, sat, rgb, blur, noise, normal, save, load, write_png
from jp import PAL
import heads as Hd
from heads import place, unplace, raster, spread, soft, look, read, sst, bell, unit, SIZE, MOUTH, RIM, put, obj, clo
from people import SKINS, BROWS
S = SIZE * 2                                                                                      # painted twice as fine as it is kept
PHOTO = dict(face_m='young_asian_male/young_lightskinned_male_diffuse3', face_n='middleage_asian_male/middleage_lightskinned_male_diffuse2', face_o='old_asian_male/old_lightskinned_male_diffuse2', face_f='young_asian_female/young_lightskinned_female_diffuse3', face_g='middleage_asian_female/middleage_lightskinned_female_diffuse2', face_h='old_asian_female/old_lightskinned_female_diffuse2', face_k='young_asian_female/young_lightskinned_female_diffuse3')
KIND = dict(face_m='m', face_n='m', face_o='m', face_a='m', face_b='m', face_f='f', face_g='f', face_h='f', face_c='f', face_k='k')
def lum(c): return c[..., 0] * .2126 + c[..., 1] * .7152 + c[..., 2] * .0722
class Sheet:
    """where on the plain head of a kind every pixel of the picture lies: Q in metres, on where the skin of the head is, eye and ring how far the opening of the eyes and the edge at the neck are"""
    def __init__(s, H, K):
        i = H.part[H.quads[:, 0]] == 0; T = np.concatenate([H.quads[i][:, [0, 1, 2]], H.quads[i][:, [0, 2, 3]]]); P, N = H.limit(K.A); A, s.on = raster(H.uv, T, np.concatenate([P[H.vert], N[H.vert]], 1), S); A = spread(A, s.on, 60); s.Q, s.N = A[..., :3], unit(A[..., 3:]); near = lambda E: np.sqrt(np.minimum.reduce([((s.Q[..., None, :] - e) ** 2).sum(-1).min(-1) for e in np.array_split(E, max(1, len(E) // 24))]))
        e = np.sort(np.concatenate([H.Q[H.isl][:, [a, (a + 1) % 4]] for a in range(4)]), 1); e, n = np.unique(e, axis=0, return_counts=True); lone = e[n == 1]; along = lambda L: np.concatenate([P[L[:, 0]] * (1 - t) + P[L[:, 1]] * t for t in np.linspace(0, 1, 6)[:-1]]).astype(np.float32); s.eye = near(along(lone[np.isin(lone, H.Q[H.sock]).all(1)])); s.ring = near(along(lone[np.isin(lone, H.ring).all(1)])); s.lips = near(along(lone[np.isin(lone, H.Q[H.mouth]).all(1)]))
        s.X, s.Y, s.Z = np.moveaxis(s.Q, -1, 0); s.x = np.abs(s.X); s.corner = np.abs(P[Hd.CORNER, :2]); s.ear = np.sqrt(np.minimum.reduce([((s.Q[..., None, :] - e) ** 2).sum(-1).min(-1) for e in np.array_split(P[np.concatenate(H.ear)][::3].astype(np.float32), 12)]))
        e = K.eye[:, 0].mean(0) * 0 + np.abs(K.eye[:, 0]).mean(0); r = unit(np.stack([s.x, s.Y, s.Z], -1) - e); s.turn = (np.stack([s.N[..., 0] * np.sign(s.X), s.N[..., 1], s.N[..., 2]], -1) * r).sum(-1)      # 1 on a lid that faces away from the ball, 0 on its edge, below that on its inner side
        rim = P[np.intersect1d(H.Q[H.isl], H.Q[H.sock])]; rim = rim[rim[:, 0] > 0]; a, b = rim[rim[:, 0].argmin()], rim[rim[:, 0].argmax()]; s.lidline = a[1] + (b[1] - a[1]) * np.clip((s.x - a[0]) / (b[0] - a[0]), -.3, 1.3)      # from corner to corner of the eye
        # how many metres a pixel spans, across and up the picture
        s.dx = np.linalg.norm(np.gradient(s.Q, axis=1), axis=-1); s.dy = np.linalg.norm(np.gradient(s.Q, axis=0), axis=-1)
def laid(path, vc, sub=4):
    """a photograph on the layout, in linear light: every pixel the mean of what it covers"""
    A = read(path)[..., :3]; A = lin(A); i, j = np.meshgrid(np.arange(S), np.arange(S)); out = np.zeros((S, S, 3), np.float32)
    a = np.array(MOUTH); lo, hi = (.758, .012), (.924, .136)
    for u in (np.arange(sub) + .5) / sub:
        for v in (np.arange(sub) + .5) / sub:
            p = np.stack([(i + u) / S, 1 - (j + v) / S], -1); t = unplace(p, vc); k = (p[..., 0] > a[0, 0] - .004) & (p[..., 1] > a[0, 1] - .004); t[k] = lo + (p[k] - a[0]) / (a[1] - a[0]) * (np.array(hi) - lo); out += look(A, np.clip(t, 0, 1)) / sub ** 2
    return out
def pieces(name, H, sh, vc):
    f = KIND[name] == 'f'; c = laid(f'{Hd.EX}/skin/{PHOTO[name]}.png', vc); plain = lin(rgb(*PAL['skinf' if KIND[name] != 'm' else 'skin'])); mouth = np.zeros((S, S), bool); mouth[:int((1 - MOUTH[0][1]) * S) + 6, int(MOUTH[0][0] * S) - 6:] = True
    return c, plain, mouth
def skin(name, H, sh, out):
    """one skin -> its two pictures"""
    f = KIND[name] == 'f'; kid = name == 'face_k'; old = dict(face_n=.45, face_g=.45, face_o=1., face_h=1.).get(name, 0.); x, X, Y, Z = sh.x, sh.X, sh.Y, sh.Z; c, plain, mouth = pieces(name, H, sh, H.vc); raw = c.copy()
    front = sst(-.010, .030, Z) * sst(.062, .046, Y) * sh.on; lip = lips(raw, sh); w = front * (1 - lip) * sst(.004, .010, sh.eye) * sst(.010, .020, sh.ring); c = c * (plain / ((c * w[..., None]).sum((0, 1)) / w.sum()))
    # the broad light and shade of the photograph give way, for the most part, to those of the town; what is redder or yellower than the rest of the face stays
    keep = (sh.on & ~mouth).astype(np.float32); low = blur(c * keep[..., None], 34) / np.maximum(blur(keep, 34), 1e-3)[..., None]; g = lum(plain) / np.maximum(lum(low), 1e-3); c = c * (g ** (.45 if not old else .30))[..., None]; hue = (plain / lum(plain)) / np.maximum(low / np.maximum(lum(low), 1e-3)[..., None], 1e-3); round_ = blur((1 - lip) * sst(.0060, .0090, sh.lips), 2.) * sst(.024, .013, sh.lips) * sst(.0040, .0100, np.hypot(x - sh.corner[0], Y - sh.corner[1])) * front; own = np.maximum(np.maximum(bell(np.hypot(x, Y + .026), .020), .7 * bell(np.hypot(x - .042, Y + .024), .018)) * (1 - round_), np.maximum(lip, H_ear(H, sh))); near = np.stack([blur(c[..., i] * keep, 9) for i in range(3)], -1) / np.maximum(blur(keep, 9), 1e-3)[..., None]; c = Mix(c * hue ** (.80 - .55 * own)[..., None], c * plain / np.maximum(near, 1e-3), round_ * .70)      # the shade a beard leaves round the mouth, shaved or not, is for whoever has one
    # where the hair begins it was shaved off for the photograph: closer to the skin of the brow
    crown = np.maximum(sst(.064, .084, Y), sst(.012, -.030, Z) * sst(-.050, -.020, Y)) * (1 - H_ear(H, sh)); fine = c / np.maximum(low * g[..., None], 1e-3); c = Mix(c, plain * np.array([.86, .88, .90]) * np.clip(fine, .55, 1.5) ** .75, crown * .75)
    # lips: a little of their colour, and none of the paint
    lm = lum(c)[..., None]; want = np.array([.74, .415, .395]) if f else np.array([.80, .58, .54]) if kid else np.array([.66, .515, .47]) if not old else np.array([.70, .54, .50]); lc = plain * want; soft_ = np.stack([blur(c[..., i] * lip, 6.) for i in range(3)], -1) / np.maximum(blur(lip, 6.), 1e-3)[..., None]; c = Mix(c, soft_, sst(.0052, .0016, sh.lips) * lip); ref = (c * lip[..., None] ** 2).sum((0, 1)) / (lip ** 2).sum(); c = Mix(c, c * (lc / ref) ** (.70 if f or kid else .92), lip)
    # the line of the lashes and the wet edge of the lids; what lies behind the ball is never seen, but what is seen small takes some of it
    up = sst(-.0010, .0010, Y - sh.lidline); by = sst(.0085, .0050, sh.eye); edge = sst(.62, .22, sh.turn) * by; c = Mix(c, np.where(up[..., None] > .5, plain * np.array([.17, .105, .085]), plain * np.array([.66, .42, .37])), edge * (.94 if f else .88)); line = np.exp(-(np.maximum(sh.turn - .45, 0) / .20) ** 2) * by; c = c * (1 - (line * (.10 + (.62 if f and not kid else .40) * up) * (1 - edge))[..., None] * np.array([.86, .96, 1.])); q = sst(.80, .62, lum(c) / np.maximum(lum(low * g[..., None]), 1e-3)) * sst(.0170, .0130, x) * sst(-.052, -.048, Y) * sst(-.032, -.036, Y); c = Mix(c, plain * np.array([.17, .11, .095]), blur(q, 1.) * .9)      # the openings of the nose
    if not f and not kid: c = c * (1 - (sst(-.030, .060, Y) * .06 + .05 * bell(np.hypot(x - .046, Y + .018), .024))[..., None] * np.array([.55, 1., 1.35]))      # weather: brow and cheekbones are the browner for it
    nk = sst(.030, .003, sh.ring); c = Mix(c, np.broadcast_to(plain, c.shape), nk); c[~sh.on & ~mouth] = 0; c = np.where(mouth[..., None], raw * np.array([.62, .50, .50]), spread(c, sh.on & ~mouth, 40)); c = np.where((c.sum(-1) == 0)[..., None], plain, c)
    rim = np.hypot(*[a - b for a, b in zip(np.meshgrid(np.arange(S), np.arange(S)), (RIM[0] * S, (1 - RIM[1]) * S))]) < 34; c[rim] = plain * np.array([.62, .36, .33])
    # the relief: what is darker than what is round it lies deeper, a pore or a wrinkle
    l = np.log(np.maximum(lum(raw), 1e-3)); shut = by * sst(.75, .45, sh.turn); h = np.where(sh.on, l - blur(l, 5.), 0); h = blur(h, .55) * (1 - .8 * lip) * (1 - shut) * (1 - .6 * crown) * (1 - nk) * (.00030 + .00022 * old - .00012 * (f or kid) * (1 - old)); wide = np.where(sh.on, blur(l, 3.) - blur(l, 11.), 0); h = h + wide * (.00016 + .00055 * old) * front * sst(.004, .009, sh.eye) * (1 - lip) * (1 - nk)
    hy, hx = np.gradient(h.astype(np.float32)); nx, ny = -hx / np.maximum(sh.dx, 5e-5), hy / np.maximum(sh.dy, 5e-5); k = np.minimum(1, .8 / np.maximum(np.hypot(nx, ny), 1e-6)) * ~(mouth | rim)
    zone = bell(np.hypot(x / 1.1, Y + .020), .022) + .7 * bell(np.hypot(X / 1.9, Y - .046), .018); rough = .56 - .08 * sat(zone) - (.13 if f else .06) * lip + .05 * bell(np.hypot(x - .050, Y + .050), .025) + .04 * old; rough = np.where(mouth, .36, rough); rough[rim] = .34
    save(out, name, np.clip(srgb(c), 0, 1).astype(np.float32), np.stack([nx * k, ny * k], -1).astype(np.float32), rough.astype(np.float32)); return c
def lips(raw, sh):
    """what is lips on a photograph: redder than the skin round it"""
    r = np.log(np.maximum(raw[..., 0], 1e-3) / np.maximum(raw[..., 1], 1e-3)); by = sst(.0125, .0100, sh.lips) * sst(.0290, .0255, sh.x) * sh.on; ring = sst(.012, .015, sh.lips) * sst(.030, .024, sh.lips) * sh.on; base = (r * ring).sum() / ring.sum(); return blur(np.maximum(sst(.09, .24, r - base), np.exp(-(sh.lips / .0028) ** 2)) * by, 1.6)
def H_ear(H, sh): return np.exp(-(np.maximum(sh.ear - .002, 0) / .006) ** 2)
def Mix(a, b, t): return a * (1 - t[..., None]) + b * t[..., None]
def painted(name, H, sh, out):
    """a face of the stage: white all over, and the lines that say who it is, a hard edge on one side, melting away on the other"""
    x, X, Y, Z = sh.x, sh.X, sh.Y, sh.Z; m1, m2 = noise(301, 3, 40, 1.5, S), noise(302, 60, 400, .9, S); front = sst(-.030, .000, Z); lip = np.exp(-(sh.lips / .0050) ** 2) * sst(.0265, .0225, x); by = sst(.0085, .0050, sh.eye); edge = sst(.62, .22, sh.turn) * by; up = sst(-.0010, .0010, Y - sh.lidline); W = rgb(243, 236, 226); c = W * (.955 + .05 * m1 + .025 * m2)[..., None]; ink = rgb(26, 22, 24); mix_ = lambda a, b, t: a * (1 - t[..., None]) + b * t[..., None]; E = sh.at
    raw = lum(laid(f'{Hd.EX}/skin/{PHOTO["face_f" if name == "face_c" else "face_m"]}.png', H.vc)); l = np.log(np.maximum(raw, 1e-3)); fine = np.where(sh.on, blur(l, 1.) - blur(l, 14.), 0); c = c * np.exp(np.clip(fine, -.25, .1) * .8 * (1 - lip) * (1 - edge))[..., None]
    lc = rgb(172, 20, 24) if name != 'face_b' else rgb(40, 34, 58); c = mix_(c, lc * (.93 + .12 * m2)[..., None], sst(.0056 if name != 'face_c' else .0044, .0040 if name != 'face_c' else .0030, sh.lips) * sst(.026, .022, x) * .94)
    def stroke(pts, w, col, k=.96, melt=1., flip=1):
        nonlocal c; p = np.array(pts, float); p[:, 0] *= E[0]; p[:, 1] = np.interp(p[:, 1], (-.116, -.067, -.040, .003, .08), (E[1], E[2], E[3], E[4], .083)); q = np.linspace(0, len(p) - 1, 60); L = np.stack([np.interp(q, np.arange(len(p)), p[:, i]) for i in (0, 1)], 1); W_ = np.interp(q, np.linspace(0, len(p) - 1, len(w)), w)
        for _ in range(70): L[1:-1] = (L[:-2] + 2 * L[1:-1] + L[2:]) / 4
        d = np.gradient(L, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); best = np.full(x.shape, 9., np.float32); side = np.zeros_like(best); wd = np.zeros_like(best)
        for (a, b), (dx, dy), ww in zip(L, d, W_): e = np.hypot(x - a, Y - b); g = e < best; best[g] = e[g]; side[g] = (flip * (dx * (Y - b) - dy * (x - a)))[g]; wd[g] = ww
        r = side / wd; m_ = sst(-.55, -.42, r) * (1 - sst(.05, .5 + .6 * melt, r)) * (best < wd * 1.3) * sst(1.28, .7, best / wd) * front; c = mix_(c, col * (.93 + .1 * m2)[..., None], sat(m_ * k * 1.1))
    eye = np.hypot((x - .0298) / 2.15, Y - .0066) + (1 - front)
    if name == 'face_a':
        R = rgb(188, 22, 26); stroke([(.0070, .0050), (.0095, .0250), (.0210, .0470), (.0420, .0610), (.0690, .0700)], [.0034, .0064, .0092, .0100, .0045], R); stroke([(.0145, -.0100), (.0300, -.0170), (.0480, -.0130), (.0650, .0060), (.0820, .0340)], [.0030, .0064, .0092, .0104, .0045], R, flip=-1); stroke([(.0135, -.0350), (.0270, -.0440), (.0460, -.0420), (.0650, -.0260), (.0850, .0040)], [.0036, .0076, .0096, .0104, .0045], R, flip=-1); stroke([(.0265, -.0760), (.0390, -.0860), (.0570, -.0760), (.0750, -.0520)], [.0028, .0070, .0076, .0035], R, flip=-1); stroke([(.0, -.0880), (.0085, -.0955), (.0120, -.1040)], [.0040, .0050, .0025], R, flip=-1)
        stroke([(.0110, .0150), (.0210, .0255), (.0360, .0340), (.0560, .0430)], [.0030, .0072, .0074, .0022], ink, .98, .1); c = mix_(c, ink, sst(.0090, .0076, eye) * .94); stroke([(.0400, .0050), (.0500, .0100), (.0600, .0190)], [.0050, .0044, .0014], ink, .98, .1); stroke([(.0215, -.0674), (.0260, -.0720), (.0310, -.0790)], [.0032, .0040, .0016], ink, .98, .1)
    if name == 'face_b':
        R = rgb(30, 58, 118); stroke([(.0065, .0080), (.0090, .0300), (.0230, .0460), (.0480, .0520), (.0700, .0480)], [.0030, .0058, .0080, .0076, .0035], R); stroke([(.0155, -.0120), (.0320, -.0205), (.0520, -.0150), (.0720, .0080)], [.0030, .0066, .0086, .0040], R, flip=-1); stroke([(.0140, -.0370), (.0285, -.0500), (.0410, -.0690), (.0440, -.0930)], [.0034, .0070, .0084, .0040], R, flip=-1); stroke([(.0, -.0860), (.0100, -.0940), (.0160, -.1040)], [.0036, .0050, .0024], R, flip=-1)
        c = mix_(c, ink, sat(1.2 * np.exp(-(np.hypot((x - .0290) / 2.3, Y - .0560) / .0055) ** 2)) * .85 * front); stroke([(.0120, .0160), (.0230, .0215), (.0380, .0250), (.0530, .0320)], [.0022, .0046, .0046, .0014], ink, .96, .1); c = mix_(c, ink, sst(.0084, .0070, eye) * .90)
    if name == 'face_c':
        pk = rgb(226, 104, 108); c = mix_(c, pk, .38 * bell(np.hypot((x - .0370) / 1.7, Y - .0130), .0100) * front); c = mix_(c, pk, .14 * bell(np.hypot(x - .046, Y + .020), .019) * front); stroke([(.0420, .0030), (.0500, .0062), (.0570, .0110)], [.0030, .0030, .0010], rgb(196, 30, 36), .9, .4); c = mix_(c, ink, sst(.0085, .0066, eye) * .60 * up); stroke([(.0130, .0240), (.0280, .0325), (.0440, .0325), (.0560, .0265)], [.0024, .0040, .0036, .0010], rgb(52, 38, 36), .88, .3)
    c = mix_(c, np.where(up[..., None] > .5, ink, rgb(150, 74, 70)), edge * .92); red = lum(laid(f'{Hd.EX}/skin/{PHOTO["face_m"]}.png', H.vc)); _, _, mouth = pieces('face_m', H, sh, H.vc); c = np.where(mouth[..., None], rgb(120, 40, 38), c); rim = np.hypot(*[a - b for a, b in zip(np.meshgrid(np.arange(S), np.arange(S)), (RIM[0] * S, (1 - RIM[1]) * S))]) < 34; c[rim] = rgb(150, 74, 70)
    q = sst(-.052, -.048, Y) * sst(-.032, -.036, Y) * sst(.0170, .0130, x) * sst(.80, .62, raw / np.maximum(blur(raw, 34), 1e-3)); c = mix_(c, rgb(60, 34, 32), blur(q, 1.) * .9)
    h = np.where(sh.on, fine, 0) * .00022 * (1 - lip) * (1 - edge) * sst(.0, .02, sh.ring); hy, hx = np.gradient(h.astype(np.float32)); nx, ny = -hx / np.maximum(sh.dx, 5e-5), hy / np.maximum(sh.dy, 5e-5); k = np.minimum(1, .8 / np.maximum(np.hypot(nx, ny), 1e-6)) * ~(mouth | rim); save(out, name, sat(c).astype(np.float32), np.stack([nx * k, ny * k], -1).astype(np.float32), (.58 - .10 * lip + .06 * m1).astype(np.float32))
def grain(out):
    """the grain of skin, which photographs of a whole face do not hold: nine centimetres of it, that repeat. Furrows cross each other, and where they meet there is a pore. Its first picture holds where blood shows (red) and where the sun has been (blue), the third strip of its second how light it is"""
    c = (np.arange(S) + .5) / S; X, Y = np.meshgrid(c, c); mm = S / 90.
    def cells(k, seed, bend=.0):
        """points a k-th of the picture apart, none quite in its place: how far the nearest of them is and the next, and a number of its own for each"""
        r = np.random.default_rng(seed); P, own = r.uniform(.08, .92, (k, k, 2)), r.random((k, k)); x, y = (X + bend * (noise(seed + 1, 6, 30, 1.2, S) - .5)) * k, (Y + bend * (noise(seed + 2, 6, 30, 1.2, S) - .5)) * k; i, j = np.floor(x).astype(int), np.floor(y).astype(int); a = np.full((S, S), 9.); b = a.copy(); o = np.zeros((S, S))
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1): u, v = (i + di) % k, (j + dj) % k; d = np.hypot(P[v, u, 0] + i + di - x, P[v, u, 1] + j + dj - y); g = d < a; b = np.where(g, a, np.minimum(b, d)); o = np.where(g, own[v, u], o); a = np.where(g, d, a)
        return a, b, o
    a, b, _ = cells(56, 71, .03); a2, b2, _ = cells(130, 72, .02); p, _, o = cells(46, 73); furrow, thin, pore = np.exp(-((b - a) / .16) ** 2), np.exp(-((b2 - a2) / .22) ** 2), np.exp(-(p / (.10 + .07 * o)) ** 2) * o ** 1.5
    h = (-.030 * furrow - .014 * thin - .085 * pore + .10 * (noise(74, 4, 14, .6, S) - .5) + .035 * (noise(75, 24, 90, .6, S) - .5)).astype(np.float32); n = normal(h / 1e3, S / .090)
    f, _, fo = cells(26, 76, .05); spot = np.exp(-(f / (.10 + .26 * fo)) ** 2) * (fo > .66) * fo; light = 1 - .30 * pore - .07 * furrow - .04 * thin + .16 * (noise(77, 10, 160, .5, S) - .5); blood = np.clip(.5 + 1.1 * (noise(78, 3, 40, .9, S) - .5) + .5 * (noise(79, 40, 200, .4, S) - .5) + .10 * pore, 0, 1); sun = np.clip(.62 * spot + 1.3 * (noise(80, 5, 60, .9, S) - .55), 0, 1)
    print('grain: slope %.3f' % n.std()); save(out, 'hada', srgb(np.stack([blood, (blood + sun) / 2, sun], -1).astype(np.float32)), np.clip(n * 1.6, -.97, .97).astype(np.float32), np.clip(light * .70, 0, .9).astype(np.float32))
# ------------------------------------------------------------------------------------------------ brows and lashes
def hairs(H, out):
    """twelve pairs of brows, each in a cell of its own, and the lashes: how much of a pixel is hair, in the strips of mayu_n (brows 1 to 8, brows 9 to 12, lashes of men) and mayu_a (lashes of women). gives where on the face a cell lies"""
    B = []; box = []; n = 1024
    for b in range(1, BROWS + 1):
        p = f'{Hd.EX}/brows/eyebrow{b:03d}'; I, W, D, _ = clo(p + '.mhclo'); V, T, F, FT, _ = obj(p + '.obj'); uv = np.full((len(H.V), 2), np.nan); isl = H.part == 0; uv[H.vert[isl]] = H.uv[isl]; P = (uv[I] * W[..., None]).sum(1); A = read(p + '.png')[..., 3]; tri = np.concatenate([[(f[0], f[1], f[2]), (f[0], f[2], f[3])] for f in F]); tt = np.concatenate([[(f[0], f[1], f[2]), (f[0], f[2], f[3])] for f in FT]); left = P[tri][:, :, 1].mean(1) > .5; tri, tt = tri[left], tt[left]; B.append((P[tri].reshape(-1, 2), T[tt].reshape(-1, 2), A)); q = P[tri].reshape(-1, 2); a = look(A[..., None], T[tt].reshape(-1, 2))[..., 0]; box.append((q.min(0), q.max(0)))
    lo, hi = np.min([b[0] for b in box], 0) - .004, np.max([b[1] for b in box], 0) + .004; lo[1] = .5; strip = np.zeros((2, n, n), np.float32)
    for i, (P, T, A) in enumerate(B):                                                             # across a cell: from the middle of the face outwards; down it: from brow to eye
        m = 3; w, h = n // 2, n // 4; uv = np.stack([(P[:, 1] - lo[1]) / (hi[1] - lo[1]) * w / n, 1 - (P[:, 0] - lo[0]) / (hi[0] - lo[0]) * h / n], 1); a, hit = raster(uv, np.arange(len(P)).reshape(-1, 3), T, n); v = look(A[..., None], a)[..., 0] * hit; r, c = (i % 8) // 2, i % 2; strip[i // 8][r * h:(r + 1) * h, c * w:(c + 1) * w] = v[:h, :w]
    r, q = np.meshgrid(np.arange(n) / n, np.arange(n) / n, indexing='ij'); lash = [np.where(r > np.where(q < .68, .595, .52), .55, 1.) * load(f'{Hd.EX}/brows/eyelashes0{k}.png', n, 4)[..., 3] for k in (1, 2)]
    write_png(f'{out}/mayu_n.png', np.vstack([strip[0], strip[1], lash[0]]) * .90); write_png(f'{out}/mayu_a.png', np.repeat(lash[1][..., None], 3, 2)); return dict(lo=lo.tolist(), hi=hi.tolist())
# ------------------------------------------------------------------------------------------------ what a man lets grow
HIGE = dict(lip=(.575, .765, .72), chin=(.655, .990, .76), jaw=(.385, .990, .95))      # the patches of the face that the pictures of the beard hold: from where to where down the face, and how far out from its middle
def whiskers(sh, out):
    """a beard, hair by hair, on half a face: in the strips of hige_n what grows on the lip, on the chin and along the jaw, in hige_a a few days of nothing. gives where on the face each lies"""
    S, n = sh.Q.shape[0], 1024; r = np.random.default_rng(97); x, Y, Z = sh.x, sh.Y, sh.Z; gu, gv = np.gradient(sh.Q, axis=1), np.gradient(sh.Q, axis=0); gu[..., 0] *= np.sign(sh.X); gv[..., 0] *= np.sign(sh.X); half = sh.on & (np.arange(S)[:, None] < S / 2); area = np.linalg.norm(np.cross(gu, gv), axis=-1) * half; turn = np.arctan2(x, Z + .010); near_ = sst(.004, .010, sh.ear) * sst(.004, .010, sh.ring)
    def look_(A, p): i, j = np.clip(p[:, 0], 0, S - 1.01), np.clip(p[:, 1], 0, S - 1.01); a, b = i.astype(int), j.astype(int); f, g = (i - a)[:, None], (j - b)[:, None]; return (A[b, a] * (1 - f) + A[b, a + 1] * f) * (1 - g) + (A[b + 1, a] * (1 - f) + A[b + 1, a + 1] * f) * g
    def grown(box, where, N, way, L, dark, bend=.35, K=12):
        """N hairs, thickest where 'where' is, each lying the way its place says and curving on; way(x, Y, Z) -> how it leaves the skin and how it ends"""
        p = (where * area).ravel(); q = r.choice(S * S, N, p=p / p.sum()); P = np.stack([q % S + r.random(N) - .5, q // S + r.random(N) - .5], 1); at = look_(sh.Q, P); a, b = way(np.abs(at[:, 0]), at[:, 1], at[:, 2]); own = r.normal(0, bend, (N, 3)); a, b = unit(a + own * .7), unit(b + own * r.uniform(-.4, 1.3, (N, 1))); L = r.uniform(L[0], L[1], N); path = [P]
        for k in range(K):                                   # over the skin, a step at a time
            t = (k + .5) / K; d = unit(a * (1 - t) + b * t); u, v = look_(gu, P), look_(gv, P); uu, uv, vv = (u * u).sum(-1), (u * v).sum(-1), (v * v).sum(-1); du, dv = (u * d).sum(-1), (v * d).sum(-1); det = np.maximum(uu * vv - uv * uv, 1e-16); s = np.stack([(vv * du - uv * dv) / det, (uu * dv - uv * du) / det], 1); P = P + np.clip(s * (L / K)[:, None], -20, 20); path.append(P)
        path = np.stack(path, 1); M = 5 * K; t = np.linspace(0, K, M + 1); i = np.minimum(t.astype(int), K - 1); f = (t - i)[None, :, None]; X = path[:, i] * (1 - f) + path[:, i + 1] * f; u0, u1, v1 = box
        c, w = np.abs((S / 2 - X[..., 1]) / S) / (v1 - .5) * n, (X[..., 0] / S - u0) / (u1 - u0) * n; tip = np.interp(t / K, [0, .08, .55, 1], [.55, 1, .85, .10]) * r.uniform(.65, 1.25, N)[:, None]; step = np.hypot(np.gradient(c, axis=1), np.gradient(w, axis=1)); A = np.zeros((n + 2, n + 2)); e = -np.log(1 - np.clip(tip * dark, 0, .97)) * step
        i, j = c - .5, w - .5; a, b = np.floor(i).astype(int), np.floor(j).astype(int); f, g = i - a, j - b
        for da, db, q in ((0, 0, (1 - f) * (1 - g)), (1, 0, f * (1 - g)), (0, 1, (1 - f) * g), (1, 1, f * g)): I, J = a + da, b + db; ok = (I >= 0) & (I < n) & (J >= 0) & (J < n); np.add.at(A, (J[ok], I[ok]), (e * q)[ok])      # laid down as so much ink along the way
        return 1 - np.exp(-A[:n, :n])
    V = lambda a, b, c: np.stack(np.broadcast_arrays(a, b, c), -1).astype(float); up = Y > -.0676
    # on the lip: from beside its groove outwards along the edge of the red and down past the corner of the mouth
    px, py = (0, .006, .012, .018, .0225, .0265, .0300), (-.0562, -.0557, -.0566, -.0592, -.0635, -.0700, -.0775); mid = np.interp(x, px, py); slope = np.interp(x, px, np.gradient(py, px)); w = np.interp(x, (0, .005, .014, .021, .027, .031), (.0026, .0033, .0030, .0024, .0015, .0006)); lip = np.exp(-(np.abs(Y - mid) * np.cos(np.arctan(slope)) / w) ** 2.6) * sst(.0002, .0034, x) * sst(.0320, .0285, x) * (Z > .05)
    along = lambda X_: np.interp(X_, px, np.gradient(py, px)); side = lambda X_, Y_, Z_: (V(1, along(X_) - np.interp(X_, (0, .010, .022), (1.05, .60, .25)), -.35), V(.80, along(X_) - np.interp(X_, (0, .010, .022), (1.0, .85, 1.0)), -.5))
    A = grown(HIGE['lip'], lip, 1500, side, (.0045, .0095), .50, .20); A = 1 - (1 - A) * (1 - grown(HIGE['lip'], lip ** .6, 260, side, (.0060, .0120), .45, .34))
    # under the lip, and on the chin
    soul = np.exp(-(x / np.interp(Y, (-.089, -.081), (.0022, .0052))) ** 2.4) * sst(-.0900, -.0862, Y) * sst(-.0795, -.0815, Y) * (Z > .05); chin = np.exp(-(x / np.interp(Y, (-.112, -.101, -.094), (.0140, .0125, .0070))) ** 3) * sst(-.0915, -.0965, Y) * (Z > .030); down_ = lambda X_, Y_, Z_: (V(-9 * X_ - .06, -1, .25 + 2.2 * sst(-.100, -.110, Y_)), V(-22 * X_, -1, -.10 + 2.2 * sst(-.104, -.112, Y_)))
    B = grown(HIGE['chin'], chin, 2300, down_, (.0070, .0150), .48, .20); B = 1 - (1 - B) * (1 - grown(HIGE['chin'], soul, 260, down_, (.0035, .0070), .48, .22))
    # along the jaw, from before the ear to the chin
    top = np.interp(turn, (0, .12, .30, .50, .70, .86, .98, 1.06, 1.14, 1.3), (-.0925, -.0935, -.0905, -.0815, -.0680, -.0510, -.0270, .0020, .0240, .0240)); low = np.interp(turn, (0, .5, .8, 1.0, 1.15, 1.35), (-.140, -.132, -.112, -.086, -.066, -.050)); jaw = sst(top + .0050, top - .0100, Y) * sst(low, low + .012, Y) * near_ * sst(1.42, 1.34, turn); under = lambda X_, Y_, Z_: (V(-.10 - 3 * X_ * (Y_ < -.07), -1, .28 + 1.6 * sst(-.102, -.112, Y_)), V(-.35 * (Y_ < -.06), -1, .05 + 1.6 * sst(-.102, -.112, Y_)))
    C = grown(HIGE['jaw'], jaw, 9000, under, (.0050, .0105), .46, .22)
    # and what a man looks like who has not shaved since the day before yesterday
    days = np.maximum(np.maximum(np.exp(-(np.abs(Y - mid) / (w + .0022)) ** 3) * sst(.0320, .0270, x) * (Z > .05) * sst(-.0002, .0022, x + .001), np.maximum(chin, soul)), jaw * .85); D = grown(HIGE['jaw'], np.maximum(days, 1e-6 * half) ** 1.2, 15000, under, (.0010, .0022), .55, .5, 4)
    print('beard: %.2f %.2f %.2f %.2f' % tuple(np.percentile(q, 99.5) for q in (A, B, C, D))); write_png(f'{out}/hige_n.png', np.vstack([A, B, C]) * .94); write_png(f'{out}/hige_a.png', np.repeat(srgb(D * .94)[..., None], 3, 2)); return {k: list(v) for k, v in HIGE.items()}
def main(H, K, out, names=()):
    sh = {}
    if not names or 'hada' in names: grain(out)
    if not names or 'hige' in names: whiskers(Sheet(H, K['m']), out)
    for n in [*dict.fromkeys([*PHOTO, 'face_a', 'face_b', 'face_c'])]:
        if names and n not in names: continue
        k = KIND[n]
        if k not in sh: P, _ = H.limit(K[k].A); sh[k] = Sheet(H, K[k]); sh[k].at = (1., P[780, 1], P[540, 1], P[294, 1] - .0075, K[k].eye[0, 0, 1])
        (painted if n in ('face_a', 'face_b', 'face_c') else skin)(n, H, sh[k], out); print(n, flush=True)
