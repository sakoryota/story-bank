"""Dogs and cats, sculpted the way the horse is (steed.py): muscles laid over one another and smoothed into one skin, with a coat of short locks on it.
In the horse's measure, withers at 1.2, feet at y = 0, facing +z. The joints are where the shader bends them (js/castle/folk.js, prowls): shoulder .98 .36, elbow .61 .31, wrist .22 .365, hip 1.0 -.48, knee .62 -.40, hock .30 -.665.
A skin has two colours, coat and pale underside; which one lies where, and how far a point goes along with leg, tail or head, is worked out from where it is (marks) and packed into one number."""
import hashlib, os, numpy as np
from jp import Mesh, PI, TILE, V, unit
import steed
from steed import Field, sst, pchip
FL, FR, HL, HR, HEAD, WAG = 105, 106, 107, 108, 113, 110

MUZZLE = 1.05                                                  # how long a dog's muzzle is
# ---------------------------------------------------------------- heads, each drawn in its own measure: its middle is at (0, o) on the body, and it is S as large
class Own:
    def __init__(s, F, o, S): s.F, s.S, s.at = F, S, lambda p: (p[0] * S, o[0] + p[1] * S, o[1] + p[2] * S)
    def ball(s, c, r, tilt=0., roll=0., k=.03, cut=False): s.F.ball(s.at(c), tuple(v * s.S for v in r), tilt, roll, k * s.S, cut); return s
    def tube(s, path, a, b, back=None, k=.03, cut=False, cap=None): m = lambda v: None if v is None else list(np.asarray(v, float) * s.S); s.F.tube([s.at(p) for p in path], m(a), m(b), m(back), k * s.S, cut, cap=None if cap is None else cap * s.S); return s
def head_dog(F, o, S):
    G = F; F = Own(F, o, S); H = lambda x, y, z: (x, y, z if z < .095 else .095 + (z - .095) * MUZZLE)
    F.ball(H(0, 0, 0), (.149, .121, .158), k=.05).ball(H(.086, -.058, .036), (.092, .086, .112), k=.07).ball(H(0, .046, .040), (.108, .050, .086), k=.05)                    # skull, cheeks, forehead: flat between the ears
    F.tube([(0, .070, .068), (0, .060, .106), (0, .022, .134), (0, -.006, .156), (0, -.015, .184), (0, -.021, .214)], [.062, .046, .032, .027, .026, .026], [.026, .025, .024, .023, .022, .022], k=.030, cap=.02)                          # the forehead stands up from the bridge of the nose: without that step a dog looks like a fox
    F.tube([H(0, -.048, .095), H(0, -.058, .160), H(0, -.065, .215), H(0, -.067, .246)], [.102, .084, .069, .057], [.076, .064, .053, .042], [.064, .056, .048, .036], k=.045, cap=.026)      # muzzle, short and round
    F.tube([H(0, -.108, .066), H(0, -.122, .145), H(0, -.114, .204)], [.074, .054, .036], [.030, .024, .020], [.030, .022, .016], k=.022, cap=.020)                         # lower jaw
    F.tube([H(.022, -.104, .246), H(.050, -.109, .196), H(.070, -.106, .148), H(.090, -.089, .102)], [.008, .008, .008, .005], [.0040, .0050, .0050, .003], k=.008, cut=True)   # the line of the mouth, turned up at its corner
    F.ball((.062, .040, .110), (.038, .020, .032), k=.030).ball((.062, .006, .146), (.034, .027, .022), k=.010, cut=True)                                                  # brow, socket
    F.tube([(.029, -.006, .152), (.054, .031, .150), (.094, .026, .120)], [.0095] * 3, [.0080] * 3, k=.012).tube([(.029, -.010, .152), (.061, -.025, .149), (.094, .021, .120)], [.0070] * 3, [.0065] * 3, k=.012)   # lids, slanting up and out
    F.ball(H(0, -.036, .254), (.026, .020, .018), k=.012)                                                   # nose
    return G
def head_cat(F, o, S):
    G = F; F = Own(F, o, S); H = lambda x, y, z: (x, y, z)
    F.ball(H(0, 0, 0), (.166, .148, .160), k=.05).ball(H(.092, -.046, .046), (.086, .078, .092), k=.07).ball(H(0, .058, .070), (.112, .068, .072), k=.05)
    F.tube([H(0, .040, .110), H(0, .000, .152), H(0, -.030, .176)], [.044, .032, .024], [.030, .028, .020], k=.040, cap=.012)                                              # bridge of the nose
    F.ball(H(.036, -.056, .146), (.043, .036, .042), k=.022).ball(H(0, -.088, .132), (.036, .024, .030), k=.020)                                                                  # pads of the whiskers, chin
    F.tube([H(0, -.050, .194), H(0, -.071, .186)], [.0035] * 2, [.0050] * 2, k=.006, cut=True).tube([H(.004, -.074, .184), H(.026, -.083, .176), H(.052, -.076, .152)], [.0034] * 3, [.0034] * 3, k=.005, cut=True)   # lip and smile
    F.ball(H(.073, .012, .134), (.040, .037, .026), k=.014, cut=True).tube([H(.030, .006, .158), H(.052, .042, .152), H(.086, .050, .128), H(.112, .030, .098)], [.0075] * 4, [.0075] * 4, k=.014).tube([H(.030, .004, .158), H(.058, -.021, .150), H(.092, -.012, .126), H(.112, .026, .098)], [.0060] * 4, [.0060] * 4, k=.014)
    F.ball(H(0, -.030, .188), (.017, .011, .012), k=.008); return G
def legs(F, dog):
    """four of them, straight down from shoulder and hip"""
    if dog:
        F.ball((.125, .99, .33), (.072, .20, .125), -.25, k=.07).tube([(.125, .98, .34), (.124, .80, .33), (.120, .62, .305), (.116, .45, .328), (.114, .29, .350), (.114, .22, .362), (.114, .13, .388), (.114, .070, .412)], [.078, .082, .064, .053, .046, .049, .046, .052], [.13, .12, .078, .055, .047, .050, .045, .050], [.14, .13, .092, .060, .048, .049, .045, .046], k=.05)
        F.ball((.126, .86, -.46), (.088, .25, .20), .15, k=.07).tube([(.120, .98, -.48), (.130, .80, -.455), (.132, .63, -.410), (.124, .48, -.505), (.118, .365, -.612), (.116, .305, -.660), (.116, .20, -.650), (.116, .12, -.627), (.116, .070, -.605)], [.085, .097, .078, .058, .045, .043, .041, .044, .050], [.16, .17, .118, .072, .048, .043, .040, .042, .048], [.18, .16, .100, .070, .052, .048, .040, .041, .045], k=.05)
        for x, z, w in ((.114, .455, .068), (.116, -.562, .062)):
            F.ball((x, .056, z), (w, .054, .092), k=.030)
            for i in (-1.5, -.5, .5, 1.5): F.ball((x + i * w * .50, .044, z + .078 - .012 * abs(i) ** 2 * .5), (.0225, .038, .042), k=.008)
    else:
        F.ball((.085, 1.00, .345), (.056, .15, .115), -.25, k=.08).tube([(.095, .98, .36), (.095, .80, .34), (.090, .62, .312), (.084, .45, .335), (.080, .28, .358), (.080, .21, .367), (.080, .12, .382), (.080, .060, .398)], [.070, .070, .056, .048, .043, .045, .043, .046], [.11, .102, .066, .050, .044, .046, .042, .046], [.12, .11, .078, .055, .045, .046, .042, .043], k=.05)
        F.ball((.100, .84, -.48), (.080, .235, .195), .15, k=.06).tube([(.092, .98, -.50), (.100, .80, -.46), (.100, .62, -.405), (.092, .47, -.512), (.086, .35, -.625), (.084, .295, -.672), (.084, .19, -.664), (.084, .11, -.645), (.084, .060, -.622)], [.075, .082, .068, .051, .041, .040, .039, .041, .045], [.14, .14, .100, .062, .044, .042, .039, .040, .044], [.16, .13, .088, .062, .050, .047, .039, .040, .044], k=.05)
        for x, z, w in ((.080, .430, .053), (.084, -.585, .049)):
            F.ball((x, .047, z), (w, .046, .070), k=.026)
            for i in (-1.5, -.5, .5, 1.5): F.ball((x + i * w * .50, .036, z + .056 - .006 * i * i), (.0175, .031, .030), k=.007)
    return F
def dog(q=None):
    F = Field(); F.tube([(0, .96, -.665), (0, .97, -.58), (0, .98, -.44), (0, .98, -.26), (0, .96, -.06), (0, .94, .12), (0, .93, .28), (0, .94, .40), (0, .96, .50), (0, .98, .575)], [.10, .165, .185, .174, .186, .205, .207, .187, .145, .09], [.12, .19, .205, .192, .20, .22, .24, .23, .19, .12], [.12, .22, .24, .232, .268, .308, .320, .288, .22, .13], k=.05, cap=.05).ball((0, 1.115, .20), (.085, .070, .20), k=.08).ball((0, .88, .42), (.150, .20, .13), k=.08)
    F.tube([(0, 1.00, .26), (0, 1.13, .385), (0, 1.25, .475), (0, 1.36, .550)], [.205, .204, .196, .176], [.23, .212, .190, .160], [.27, .250, .220, .180], k=.09); head_dog(legs(F, True), *HEADS['dog'])
    F.tube([(0, 1.09, -.585), (0, 1.205, -.700), (0, 1.340, -.722), (0, 1.445, -.640), (0, 1.455, -.510), (0, 1.375, -.415), (0, 1.285, -.395)], [.066, .090, .106, .112, .106, .086, .046], [.066, .090, .106, .112, .106, .086, .046], k=.05, cap=.05); return F
def dog_sit():
    F = Field(); F.tube([(0, .17, -.46), (0, .38, -.40), (0, .62, -.24), (0, .86, -.06), (0, 1.04, .06), (0, 1.17, .130), (0, 1.29, .185)], [.15, .236, .236, .230, .216, .200, .172], [.13, .20, .20, .20, .19, .175, .15], [.16, .24, .265, .27, .250, .220, .172], k=.07, cap=.06).ball((0, .92, .125), (.135, .22, .11), k=.08); head_dog(F, *HEADS['dog_sit'])
    F.tube([(.125, .86, .06), (.120, .60, .105), (.115, .36, .130), (.113, .21, .145), (.113, .080, .165)], [.080, .058, .048, .046, .050], [.10, .066, .050, .048, .050], [.12, .074, .052, .048, .046], k=.05).ball((.170, .29, -.21), (.098, .235, .255), k=.07).tube([(.182, .070, -.30), (.182, .062, -.10), (.180, .054, .03)], [.050, .050, .055], [.055, .048, .046], k=.04)
    for x, z, w in ((.113, .205, .066), (.180, .070, .060)):
        F.ball((x, .055, z), (w, .053, .088), k=.030)
        for i in (-1.5, -.5, .5, 1.5): F.ball((x + i * w * .50, .043, z + .074 - .006 * i * i), (.0220, .036, .040), k=.008)
    F.tube([(0, .20, -.50), (0, .29, -.68), (0, .46, -.775), (0, .63, -.725), (0, .665, -.595), (0, .60, -.500)], [.066, .092, .106, .104, .086, .044], [.066, .092, .106, .104, .086, .044], k=.05, cap=.05); return F
def cat():
    F = Field(); F.tube([(0, 1.00, -.765), (0, .99, -.66), (0, .99, -.50), (0, .975, -.26), (0, .96, .0), (0, .955, .22), (0, .965, .40), (0, .99, .52), (0, 1.01, .605)], [.09, .158, .192, .200, .204, .198, .180, .145, .09], [.09, .148, .172, .162, .160, .176, .190, .155, .09], [.11, .21, .258, .290, .318, .314, .282, .222, .12], k=.06, cap=.04)
    F.tube([(0, 1.02, .34), (0, 1.12, .455), (0, 1.22, .545)], [.166, .168, .160], [.172, .160, .142], [.200, .184, .156], k=.08); head_cat(legs(F, False), *HEADS['cat'])
    F.tube([(0, 1.06, -.70), (0, 1.17, -.90), (0, 1.40, -1.005), (0, 1.65, -.985), (0, 1.85, -.875), (0, 1.925, -.750)], [.052, .054, .052, .050, .046, .032], [.052, .054, .052, .050, .046, .032], k=.05, cap=.03); return F
def cat_sit():
    F = Field(); F.tube([(0, .17, -.40), (0, .37, -.36), (0, .58, -.25), (0, .79, -.11), (0, .94, -.015), (0, 1.05, .045), (0, 1.15, .085)], [.16, .244, .242, .216, .188, .170, .158], [.14, .20, .20, .188, .168, .150, .138], [.16, .24, .238, .218, .194, .170, .152], k=.07, cap=.06).ball((0, .84, .040), (.138, .20, .112), k=.08); head_cat(F, *HEADS['cat_sit'])
    F.tube([(.084, .80, .03), (.076, .58, .080), (.068, .36, .120), (.065, .21, .135), (.065, .078, .150)], [.060, .046, .037, .036, .041], [.075, .052, .039, .037, .041], [.09, .058, .041, .038, .038], k=.045).ball((.160, .26, -.155), (.092, .215, .230), k=.07).tube([(.165, .055, -.24), (.165, .050, -.06), (.160, .045, .04)], [.040, .040, .045], [.045, .040, .038], k=.04)
    for x, z, w in ((.065, .180, .052), (.158, .080, .048)):
        F.ball((x, .046, z), (w, .045, .068), k=.026)
        for i in (-1.5, -.5, .5, 1.5): F.ball((x + i * w * .50, .035, z + .054 - .006 * i * i), (.0172, .030, .029), k=.007)
    return F
def cat_loaf():
    """asleep with its paws folded under it"""
    F = Field(); F.tube([(0, .24, -.66), (0, .25, -.56), (0, .27, -.38), (0, .275, -.14), (0, .285, .08), (0, .31, .26), (0, .34, .38)], [.12, .215, .262, .262, .240, .195, .12], [.13, .225, .275, .262, .250, .225, .14], [.20, .24, .26, .265, .275, .28, .20], k=.06, cap=.06).tube([(0, .40, .20), (0, .49, .30), (0, .57, .37)], [.170, .152, .136], [.15, .13, .12], [.17, .15, .13], k=.07)
    F.ball((.165, .22, -.40), (.110, .205, .225), k=.10).ball((.155, .20, .19), (.090, .175, .13), k=.10).ball((.062, .055, .375), (.056, .050, .080), k=.03); head_cat(F, *HEADS['cat_loaf']); return F
#        the middle of the head (y, z), and how large it is
HEADS = {'dog': ((1.425, .632), 1.27), 'dog_sit': ((1.348, .245), 1.27), 'cat': ((1.300, .622), 1.16), 'cat_sit': ((1.226, .122), 1.14), 'cat_loaf': ((.606, .432), 1.10)}
#           shape, box of the net, middle of the head, its joint, the tail's root and the middle of its curl
KIND = {'dog': (dog, (-.88, 1.08), HEADS['dog'][0], (1.20, .43), (1.11, -.61), (1.315, -.560)), 'dog_sit': (dog_sit, (-.92, .72), HEADS['dog_sit'][0], (1.12, .09), (.21, -.50), (.47, -.62)), 'cat': (cat, (-1.10, 1.00), HEADS['cat'][0], (1.14, .46), (1.07, -.71), None), 'cat_sit': (cat_sit, (-.62, .44), HEADS['cat_sit'][0], (1.03, .04), None, None), 'cat_loaf': (cat_loaf, (-.82, .70), HEADS['cat_loaf'][0], (.50, .28), None, None)}
FIELD = {}
def field(kind): return FIELD.setdefault(kind, None) or FIELD.update({kind: KIND[kind][0]()}) or FIELD[kind]
def skin(kind, target=9000):
    """points, normals, triangles; kept on disk"""
    from robe import STORE; os.makedirs(STORE, exist_ok=True); key = hashlib.sha1(open(__file__, 'rb').read() + open(steed.__file__, 'rb').read()).hexdigest()[:12]; at = f'{STORE}/beast-{kind}-{key}-{target}.npz'
    if not os.path.exists(at):
        F = field(kind); z0, z1 = KIND[kind][1]; o, S_ = HEADS[kind]; far = lambda P: np.hypot(P[:, 1] - o[0], P[:, 2] - o[1] - .10 * S_) / S_; A, S = steed.net(F, V(0, -.02, z0), V(.36, 2.02, z1), .0125); B, R = steed.net(F, V(0, o[0] - .30 * S_, o[1] - .20 * S_), V(.27 * S_, o[0] + .24 * S_, o[1] + .42 * S_), .0062 * S_)
        side = lambda P: (P[:, 2] - o[1] + (P[:, 1] - o[0]) * .55) / S_ + .035; S = S[(side(A)[S] < .008).all(1) | (far(A)[S] > .34).any(1)]; R = R[(side(B)[R] > -.008).all(1) & (far(B)[R] <= .345).all(1)]; P = np.concatenate([A, B]); T = np.concatenate([S, R + len(A)]); u, i = np.unique(T, return_inverse=True); P, T = P[u], i.reshape(-1, 3); G = F.slope(P); N = unit(G); K = np.where((side(P) > -.02) & (far(P) < .36), 7., np.where(P[:, 1] < .16, 2.2, 1.)); T = steed.thin(P, N, T, np.zeros(len(P), int), K, target); u, i = np.unique(T, return_inverse=True); t = f'{at}.{os.getpid()}.npz'; np.savez(t, P=P[u], N=N[u], T=i.reshape(-1, 3)); os.replace(t, at)
    z = np.load(at); return z['P'], z['N'], z['T']

# ---------------------------------------------------------------- what the shader wants to know of a point
STAND = 'dog', 'cat'
def pulls(kind, P):
    """for every flag, how far along a point goes with what the flag moves: 0 to 1"""
    x, y, z = P.T; ax = np.abs(x); _, _, o, j, root, _ = KIND[kind]; W = {}
    if kind in STAND:
        k = 1. if kind == 'dog' else .74; f = np.hypot((z - .36) / .21, np.maximum(.075 * k - ax, 0) / (.055 * k)); c = np.interp(y, [.6, .8, 1.0], [-.42, -.47, -.50]); h = np.hypot(np.maximum(z - c, 0) / .22, np.maximum(.070 * k - ax, 0) / (.050 * k)); fore = np.where(y < .58, z > -.08, (1 - sst(.55, 1., f)) * (1 - sst(.80, 1.16, y))); hind = np.where(y < .58, z <= -.08, (z < 0) * (1 - sst(.50, 1., h)) * (1 - sst(.84, 1.18, y)))
        for g, w in ((FL, fore * (x > 0)), (FR, fore * (x <= 0)), (HL, hind * (x > 0)), (HR, hind * (x <= 0))): W[g] = w
    if kind == 'dog': W[WAG] = sst(1.15, 1.27, y) * (z < -.28)
    elif kind == 'dog_sit': W[WAG] = sst(-.56, -.74, z)
    elif kind == 'cat': W[WAG] = np.maximum(sst(-.78, -.95, z), sst(1.2, 1.35, y) * (z < -.55)) * (y > .95)
    d = V(o[0] - j[0], o[1] - j[1]); l = np.linalg.norm(d); t = ((y - j[0]) * d[0] + (z - j[1]) * d[1]) / l ** 2; W[HEAD] = sst(-.30, .80, t) * (np.hypot(y - o[0], z - o[1] - .05) < .46 * HEADS[kind][1]); return W
def paleness(kind, P, N):
    """1 where the underside shows: cheeks and jaw, throat, breast, belly, inside of the legs, paws, the inner side of a curled tail"""
    x, y, z = P.T; nx, ny, nz = N.T; o, S_ = HEADS[kind]; q, f, ax = (y - o[0]) / S_, (z - o[1]) / S_, np.abs(x) / S_; head = np.hypot(q, f) < (.31 if kind.startswith('dog') else .23); out = nx * np.sign(x)
    face = np.maximum(sst(.000, -.055, q + .30 * np.maximum(f - .06, 0) - .25 * (ax - .06)) * sst(-.10, .02, f), .62 * sst(.026, .006, np.hypot((ax - .047) * .80, (q - .056) * 1.15)) * (f > .08) * kind.startswith('dog'))
    if kind.startswith('dog'): face = np.maximum(face, sst(.105, .150, f) * np.maximum(sst(.024, .046, ax + .35 * np.maximum(-.045 - q, 0)) * sst(-.018, -.040, q), sst(-.066, -.088, q)))      # the sides of the muzzle: only its bridge has the colour of the coat
    if not kind.startswith('dog'): face = np.maximum(sst(-.020, -.050, q) * sst(-.02, .08, f), sst(.034, .010, ax) * sst(.09, .0, np.maximum(q, 0)) * (f > .10) * (q < .09))
    breast = sst(.38, .72, nz * .94 - ny * .35) * (z > (.20 if kind in STAND else -.05)) * (y < o[0]); belly = sst(-.30, -.62, ny) * (y > .30); inner = sst(-.12, -.50, out) * (y < .80); paws = sst(.17, .10, y); r = np.maximum.reduce([breast, belly, inner, paws]); r = np.where(head, np.maximum(face, breast * (q < -.10)), r); c = KIND[kind][5]
    if c is not None: v = np.stack([c[0] - y, c[1] - z], 1); v = v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-6); w = pulls(kind, P)[WAG]; r = np.where(w > .25, sst(.25, .70, v[:, 0] * ny + v[:, 1] * nz), r)
    if kind == 'cat': r = r * (1 - sst(.05, .30, pulls(kind, P)[WAG]))
    if kind in CURL: k = np.linspace(0, len(CURL[kind]) - 1, 60); q = np.stack([np.interp(k, np.arange(len(CURL[kind])), c) for c in np.array(CURL[kind]).T], 1); d = np.linalg.norm(P[:, None] - q, axis=-1); r = np.where((d.min(1) < .105) & (y < .17), sst(.76, .86, d.argmin(1) / 59 + .05 * np.sin(x * 90) * np.sin(z * 70)), r)
    if kind == 'dog': r = np.maximum(r, .8 * sst(-.45, -.80, nz) * (y > .58) * (y < 1.02) * (z < -.5))
    return r
def marks(kind, p):
    """the last column of U, after the light has been worked out: eight bits for the pull, seven for the paleness. Where two parts meet nothing is pulled at all, or the skin would open there; for the trunk the eight bits say how far it is from there, since it breathes"""
    P, N, U, M, _ = p
    if kind == 'monkey': U[:, 2] = (.01 + .98 * bare(P / APE, M[:, 3])) / 256; return
    W = pulls(kind, P); w = np.select([M[:, 3] == g for g in W], list(W.values()), 1.); J = joins(kind)
    for g in np.unique(M[:, 3]):
        if g in J and len(J[g]): i = M[:, 3] == g; w[i] *= sst(.006, .10 if g else .16, np.concatenate([np.sqrt(((c[:, None] - J[g]) ** 2).sum(-1)).min(1) for c in np.array_split(P[i], len(P[i]) // 4000 + 1)]))
    U[:, 2] = (np.round(255 * np.clip(w, 0, 1)) + .01 + .98 * np.clip(paleness(kind, P, N), 0, 1)) / 256
JOINS = {}
def joins(kind):
    """for every flag, the points it shares with another"""
    if kind not in JOINS:
        P, _, T = skin(kind); own = owned(kind, P, T); JOINS[kind] = {g: P[np.intersect1d(T[own == g], T[own != g])] for g in np.unique(own)}
    return JOINS[kind]
def owned(kind, P, T): W = pulls(kind, P); K = np.stack(list(W.values()), 1)[T].sum(1); return np.where(K.max(1) > .02, np.array(list(W))[K.argmax(1)], 0)
def lies(kind, P):
    """which way the hair lies: from the nose back over the head, back along the spine, down the breast and the legs, out along the tail"""
    x, y, z = P.T; W = pulls(kind, P); o, S_ = HEADS[kind]; one = np.ones(len(P)); stand = kind in STAND; dog = kind.startswith('dog'); D = np.stack([0 * x, -.22 * one, -1. * one] if stand or kind == 'cat_loaf' else [0 * x, -1. * one, -.55 * one], 1)
    mix = lambda A, B, t: A * (1 - t)[:, None] + np.asarray(B, float) * t[:, None]; D = mix(D, np.stack([.12 * np.sign(x), -one, .05 * one], 1), sst(.26, .42, z) * (y < o[0]) if stand else sst(-.05, .06, z)); D = mix(D, V(0, -1, -.12), sst(.80, .55, y) if stand else sst(.45, .25, y) * .6); D = np.where(((z < -.50) & (y < 1.02) & (y > .5) & stand)[:, None], V(0, -1, -.55), D)
    nose = V(0, o[0] - .04 * S_, o[1] + (.24 if dog else .19) * S_); D = mix(D, steed.unit(P - nose) + V(0, -.12, -.35), sst(.55, .95, W[HEAD]) * (np.hypot(y - o[0], z - o[1]) < .36 * S_)); c = KIND[kind][5]
    if c is not None: v = P - V(0, *c); D = mix(D, np.stack([0 * x, -v[:, 2], v[:, 1]], 1) / np.maximum(np.hypot(v[:, 1], v[:, 2]), 1e-3)[:, None], sst(.05, .4, W[WAG]))
    if kind == 'cat': D = mix(D, np.stack([0 * x, np.interp(y, [1.05, 1.3, 1.6, 1.85], [.5, .9, 1., .7]), np.interp(y, [1.05, 1.3, 1.6, 1.85], [-.85, -.4, .15, .65])], 1), sst(.05, .4, W[WAG]))
    return steed.unit(D)
def runs_(kind, P, flag):
    """texture coordinates, metres: round the limb, and along the way its hair lies"""
    x, y, z = P.T; ax = np.abs(x); o = KIND[kind][2]; c = KIND[kind][5]
    if flag == HEAD: return np.stack([np.arctan2(ax, y - o[0]) * .14, 5 - z], 1)
    if flag in (FL, FR, HL, HR): x0 = .117 if kind == 'dog' else .084; zc = np.interp(y, [.1, .3, .6, 1.], [.40, .35, .31, .36] if flag < HL else [-.62, -.66, -.42, -.50]); return np.stack([np.arctan2(ax - x0, z - zc) * .06, 3 - y], 1)
    if flag == WAG and c is not None: r = np.hypot(y - c[0], z - c[1]); return np.stack([np.arctan2(x, r - .165) * .10, 8 + np.arctan2(z - c[1], y - c[0]) * .165], 1)
    if flag == WAG: return np.stack([np.arctan2(x, z + np.interp(y, [1.06, 1.17, 1.4, 1.65, 1.85, 1.92], [.72, .90, 1.0, .985, .875, .75])) * .05, 8 + y], 1)
    if kind in STAND or kind == 'cat_loaf': return np.stack([np.arctan2(ax, y - (.95 if kind != 'cat_loaf' else .27)) * .22, 2 - z], 1)
    a = steed.unit(V(0, 1., .48)); b = V(0, a[2], -a[1]); C = V(0, .62, -.16); return np.stack([np.arctan2(ax, (P - C) @ b) * .2, 2 - P @ a], 1)
def long_(kind, P):
    """how long the coat is there"""
    x, y, z = P.T; W = pulls(kind, P); o, S_ = HEADS[kind]; q, f = (y - o[0]) / S_, (z - o[1]) / S_; dog = kind.startswith('dog'); w = W[HEAD]; tail = W.get(WAG, 0 * x); a = dict(body=.085, ruff=.135, cheek=.080, crown=.042, breast=.12, breech=.125, tail=.165, leg=.036) if dog else dict(body=.060, ruff=.078, cheek=.066, crown=.034, breast=.074, breech=.070, tail=.072, leg=.026)
    L = np.full(len(P), a['body']); L = np.where((z > (.30 if kind in STAND else .02)) & (q < -.10), a['breast'], L); L = np.where((w > .05) & (w < .90), a['ruff'], L)
    if kind in STAND: L = np.where((z < -.52) & (y > .56) & (y < 1.04), a['breech'], L); L = L * np.interp(y, [.45, .72], [a['leg'] / a['body'], 1.])
    else: L = L * np.where((z > .02) & (y < .45), np.interp(y, [.30, .60], [a['leg'] / a['breast'], 1.]), 1.)
    L = np.where(w >= .90, np.where((q < -.01) & (f < .10), a['cheek'], a['crown']), L); L = np.where(tail > .25, a['tail'], L); ax = np.abs(x) / S_; bare = (w > .6) & ((np.hypot((ax - .066) * .8, q - .004) < (.046 if dog else .054)) & (f > .04) | (f > (.150 if dog else .125)) | (f > .10) & (q > -.11) & (ax < .055)) | (y < .075) & (z > -.75); return np.where(bare, 0., L)
def scatter(P, N, T, long, n, r):
    """places for n locks: closer together where the hair is short. Points, normals, lengths"""
    C = P[T].mean(1); A = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1); L = long(C); k = A * np.where(L > 0, 1 / np.maximum(L, .034) ** 1.7, 0); t = r.choice(len(T), n, p=k / k.sum()); b = r.dirichlet((1, 1, 1), n)[..., None]; p = (P[T[t]] * b).sum(1); g = steed.unit((N[T[t]] * b).sum(1)); L = long(p); ok = L > 0; return p[ok], g[ok], L[ok] * r.uniform(.72, 1.25, ok.sum())
def locks(m, F, p, g, L, d, lift, own, r, free=False, first=0):
    """short locks laid over a skin: strips that run out hair by hair (js/castle/folk.js, tuft). Texture coordinates: x counts them by twos and goes from -1 to 1 across each, y from root to tip"""
    n = len(p); free = np.broadcast_to(free, n); d = steed.unit(d + r.normal(0, .16, (n, 3))); d = steed.unit(d - g * (d * g).sum(1, keepdims=True)); w = np.clip(L * .30, .011, .034) * r.uniform(.8, 1.2, n); X, O = [p - g * .004], [g]; rows = 4
    for j in range(1, rows): u = j / (rows - 1); e = d + V(0, -.22, 0) * u * ~free[:, None]; o_ = O[-1]; e = steed.unit(e - o_ * (e * o_).sum(1, keepdims=True)); q = X[-1] + e * (L / (rows - 1))[:, None]; G = steed.unit(F.slope(q)); q = q + G * ((lift * L * (u - .30 * u * u)) - F(q))[:, None]; X.append(q); O.append(G)
    X, O = np.stack(X, 1), np.stack(O, 1); D = steed.unit(np.gradient(X, axis=1)); S = steed.unit(np.cross(D, O)); s = S * (w[:, None] * V(.85, 1.05, 1., .72))[..., None]; Q = np.stack([X - s, X + s], 2); G = steed.unit(np.repeat(O[:, :1], rows, 1) * .8 + D * .15 + O * .2); G = np.stack([G, G], 2); at = ((np.arange(n) + first) % 1000 * 2)[:, None]; U = np.stack([np.stack([at - 1, at + 1], 2).repeat(rows, 1), np.linspace(0, 1, rows)[None, :, None] * np.ones((n, rows, 2))], -1); i = (np.arange(n)[:, None, None] * rows * 2 + np.arange(rows - 1)[None, :, None] * 2 + V(0, 1)[None, None].astype(int)); q = i.reshape(-1, 2); I = np.concatenate([np.stack([q[:, 0], q[:, 1], q[:, 1] + 2], 1), np.stack([q[:, 0], q[:, 1] + 2, q[:, 0] + 2], 1)])
    m.add(Q.reshape(-1, 3), G.reshape(-1, 3), U.reshape(-1, 2) * TILE['cloth'], I, 'cloth', 'accent3', 0); m.M[-1][:, 3] = np.repeat(np.broadcast_to(own, n), rows * 2); return n
def coat(m, kind, n, seed=4):
    r = np.random.RandomState(seed); P, N, T = skin(kind); p, g, L = scatter(P, N, T, lambda C: long_(kind, C), n, r); W = pulls(kind, p); K = np.stack(list(W.values()), 1); tail = W.get(WAG, np.zeros(len(p))) > .25
    return locks(m, field(kind), p, g, L, lies(kind, p), np.where(tail, .42, .26 if kind.startswith('dog') else .20) * r.uniform(.6, 1.3, len(p)), np.where(K.max(1) > .02, np.array(list(W))[K.argmax(1)], 0), r, tail)

# the tail of a cat that is not on its feet lies on the ground round one side of it, and so has no place in a shape that is the same left and right
CURL = {'cat_sit': [(0, .10, -.52), (.15, .062, -.55), (.262, .056, -.44), (.315, .054, -.24), (.300, .052, -.03), (.235, .050, .15), (.130, .048, .275), (.035, .047, .320), (.000, .047, .326)],
        'cat_loaf': [(0, .13, -.70), (.17, .070, -.74), (.300, .058, -.62), (.362, .054, -.40), (.362, .052, -.14), (.330, .050, .10), (.270, .048, .30), (.195, .047, .41), (.165, .047, .435)]}
def curl(m, kind, q, seed=9):
    from forms import tube
    a = [.050, .054, .054, .052, .049, .046, .042, .034, .006]; C, A, _ = tube(m, CURL[kind], a, a, 'accent3', n=(14, 8, 6, 4)[q + 1], rows=(44, 16, 11, 8)[q + 1], close=False)
    if q >= 0: return
    r = np.random.RandomState(seed); n = 230; k = r.uniform(0, len(C) - 1.6, n); i = k.astype(int); f = (k - i)[:, None]; c = C[i] * (1 - f) + C[i + 1] * f; d = steed.unit(C[i + 1] - C[i]); b = steed.unit(np.cross(d, V(0, 1, 0))); th = r.uniform(-.5, np.pi + .5, n)[:, None]; g = b * np.cos(th) + V(0, 1, 0) * np.sin(th); locks(m, Field().tube(CURL[kind], a, a), c + g * A[i][:, None], g, .070 * r.uniform(.75, 1.2, n), d, .30 * r.uniform(.6, 1.3, n), 0, r, True, 300)

# ---------------------------------------------------------------- the whole animal
TRIS = {-1: 9000, 0: 2200, 1: 700, 2: 260}
def leaf(m, F, base, d, o, H_, W, q, bowl=1.):
    """an ear: a cupped leaf that stands up along d and is open towards o, coat outside, pale inside"""
    d = steed.unit(V(*d)); o = V(*o); o = steed.unit(o - d * (o @ d)); t = np.cross(d, o); a, b = np.linspace(0, 1, {-1: 9, 0: 5, 1: 3}[q]), np.linspace(-1, 1, {-1: 9, 0: 5, 1: 3}[q]); w = pchip(a, V(0, .3, .6, .85, 1), np.asarray(W, float)); A = np.interp(a, (0, .35, 1), (2.15 * bowl, 1.55 * bowl, .9))[:, None] * b; c = base + d * (a * H_)[:, None] + o * (.10 * H_ * a ** 2)[:, None]; n = t * np.sin(A)[..., None] - o * np.cos(A)[..., None]; X = c[:, None] + n * w[:, None, None] * V(1, 1, 1) + o * (w[:, None] * .45)[..., None]; u = np.stack([np.sin(A) * w[:, None], np.repeat(a[:, None] * H_, len(b), 1)], -1)
    from jp import grid; grid(m, X, steed.unit(n - d * .10), u, 'paint', 'accent3', HEAD); grid(m, X[:, ::-1] - n[:, ::-1] * .007, -n[:, ::-1], u[:, ::-1], 'paint', 'accent4', HEAD)
def rim(m, F, path, r):
    """the dark edge of an eye, lying on the lids"""
    from forms import tube; X = F.onto(np.stack(path + path[:1]), .001); tube(m, list(X), [r] * len(X), [r] * len(X), 'soot', HEAD, n=5, rows=28, close=False)
def beast(kind, q):
    """q: -1 for a few steps away, then 0, 1, 2 further and further"""
    from forms import blob, tube; from jp import cyl, grid
    m = Mesh(); F = field(kind); dog = kind.startswith('dog'); P, N, T = skin(kind, TRIS[q]); own = owned(kind, P, T); (o, S_), j = HEADS[kind], KIND[kind][3]; H = lambda x, y, z: V(x * S_, o[0] + y * S_, o[1] + z * S_); D_ = lambda x, y, z: H(x, y, z if z < .095 else .095 + (z - .095) * MUZZLE); R_ = lambda *r: tuple(v * S_ for v in r)
    for g in np.unique(own): u, i = np.unique(T[own == g], return_inverse=True); m.add(P[u], N[u], runs_(kind, P[u], g), i.reshape(-1, 3), 'paint', 'accent3', g)
    if q < 2:
        for s in (-1, 1): leaf(m, F, H(s * .092, .070, -.020), (s * .24, 1, .22), (s * .38, .05, .92), .142 * S_, R_(.058, .052, .037, .016, .001), q) if dog else leaf(m, F, H(s * .098, .070, -.012), (s * .34, 1, .08), (s * .46, .05, .88), .186 * S_, R_(.070, .060, .040, .017, .001), q)
    if q <= 0:
        n = 16 if q < 0 else 8
        if dog: [blob(m, H(s * .0620, .0045, .1300), R_(.0290, .0275, .0252), 'black', HEAD, n=n) for s in (-1, 1)]; [rim(m, F, [H(s * x, y, z) for x, y, z in ((.035, -.008, .157), (.042, .011, .157), (.055, .0235, .153), (.071, .0255, .141), (.088, .0195, .126), (.081, -.0040, .138), (.064, -.0170, .148), (.047, -.0165, .155))], .0050 * S_) for s in (-1, 1)]; blob(m, D_(0, -.033, .258), R_(.0325, .0245, .0215), 'black', HEAD, n=n); [blob(m, D_(s * .016, -.037, .2735), R_(.0070, .0060, .0050), 'soot', HEAD, n=6) for s in (-1, 1)]; tube(m, [D_(s, y, z) for s, y, z in ((-.084, -.093, .118), (-.068, -.107, .154), (-.047, -.108, .202), (0, -.100, .247), (.047, -.108, .202), (.068, -.107, .154), (.084, -.093, .118))], [.0034 * S_] * 7, [.0034 * S_] * 7, 'soot', HEAD, n=5, rows=19, close=False)
        else:
            blob(m, H(0, -.0295, .192), R_(.0165, .0105, .0105), 'pink', HEAD, n=n)
            for s in (-1, 1):
                if kind == 'cat_loaf': blob(m, H(s * .073, .010, .120), R_(.040, .035, .034), 'accent3', HEAD, n=n); X = F.onto(np.stack([H(s * x, y, z) for x, y, z in ((.036, .000, .158), (.054, -.012, .156), (.074, -.015, .148), (.094, -.008, .134), (.110, .010, .114))]), .004); tube(m, list(X), R_(.0035, .0050, .0055, .0050, .003), R_(.0035, .0050, .0055, .0050, .003), 'soot', HEAD, n=5, rows=11, close=False); continue
                rim(m, F, [H(s * x, y, z) for x, y, z in ((.026, -.004, .162), (.040, .026, .160), (.062, .044, .150), (.088, .046, .128), (.110, .032, .104), (.098, .000, .124), (.076, -.020, .144), (.048, -.020, .158))], .0058 * S_); c, r = H(s * .0700, .011, .1120), .0390 * S_; e = steed.unit(V(s * .40, .02, .91)); a = steed.unit(np.cross(V(0, 1, 0), e)); b = np.cross(e, a); u, v = np.linspace(0, 1.45, 7 if q < 0 else 4), np.linspace(0, 2 * np.pi, 2 * n + 1); D = e * np.cos(u)[:, None, None] + (a * np.cos(v)[:, None] + b * np.sin(v)[:, None]) * np.sin(u)[:, None, None]; grid(m, c + D * r, D, np.stack([D @ a, D @ b], -1) * TILE['paint'], 'paint', 'ochre', HEAD)
            if q < 0: [cyl(m, H(s * .050, -.050 + .010 * i, .166), H(s * (.205 - .02 * abs(i)), -.062 + .034 * i, .165), .0030 * S_, .0008, 3, 'paint', 'white', False, HEAD) for s in (-1, 1) for i in (-1, 0, 1)]
    if q < 0:
        d = steed.unit(V(0, o[0] - j[0], o[1] - j[1])); C = V(0, *j) + d * (.05 if dog else -.005); e = np.cross(d, V(1, 0, 0)); a = np.linspace(0, 2 * np.pi, 41); X = F.onto(C + (V(1, 0, 0) * np.sin(a)[:, None] + e * np.cos(a)[:, None]) * .17, .009); tube(m, list(X), [.0125] * 41, [.0125] * 41, 'accent', HEAD, n=7, rows=80, close=False); f = X[np.argmax(X[:, 2] - .3 * X[:, 1])]; blob(m, f + V(0, -.020, .012), (.023, .022, .022), 'gold', HEAD, n=12); coat(m, kind, 2900 if dog else 2450 if kind in CURL else 2700)
    if kind in CURL: curl(m, kind, q)
    return m

# ---------------------------------------------------------------- a monkey that has learnt to walk upright. In a man's measure, since its limbs hang from a man's joints (js/castle/folk.js, walk), and drawn APE as large
APE, LL, RL, LA, RA, MID = .47, 101, 102, 103, 104, (1.545, .045)
def ape():
    """trunk, head, arms, legs: a field for each, with the finest detail its net has to catch"""
    H = lambda x, y, z: (x, MID[0] + y, MID[1] + z); A, B, C, D = Field(), Field(), Field(), Field()
    A.tube([(0, .70, -.040), (0, .80, -.040), (0, .96, -.030), (0, 1.12, -.030), (0, 1.26, -.020), (0, 1.37, .012), (0, 1.47, .035)], [.105, .142, .164, .160, .142, .118, .104], [.10, .150, .172, .155, .128, .105, .095], [.115, .150, .172, .182, .172, .130, .105], k=.05, cap=.05).ball((.110, 1.285, -.022), (.066, .072, .080), k=.06).ball((.072, .79, -.085), (.082, .095, .078), k=.05).tube([(0, .82, -.17), (0, .85, -.225), (0, .82, -.265)], [.034, .031, .020], [.034, .031, .020], k=.03)
    B.ball(H(0, .020, -.012), (.136, .128, .142), k=.05).ball(H(.098, -.036, .014), (.064, .096, .078), k=.06).ball(H(0, .105, -.012), (.078, .050, .080), k=.06).ball(H(0, -.010, .082), (.098, .100, .056), k=.030)               # skull, whiskers, crown, the plate of the face
    B.tube([H(0, .046, .134), H(.040, .056, .132), H(.084, .036, .108)], [.018, .019, .014], [.014, .016, .011], k=.018).ball(H(.037, .015, .144), (.020, .0135, .015), k=.010, cut=True).tube([H(.018, .020, .143), H(.036, .0295, .1435), H(.057, .020, .134)], [.0070] * 3, [.0062] * 3, k=.008).tube([H(.018, .010, .145), H(.037, .0010, .1455), H(.057, .011, .136)], [.0055] * 3, [.0050] * 3, k=.008)                                              # brow, sockets
    B.ball(H(0, -.058, .112), (.064, .050, .068), k=.035).tube([H(0, .026, .126), H(0, -.008, .152), H(0, -.032, .176)], [.015, .017, .022], [.012, .013, .013], k=.018).ball(H(.0095, -.043, .186), (.0056, .0046, .009), k=.004, cut=True)   # muzzle, nose
    B.tube([H(0, -.076, .182), H(.030, -.077, .172), H(.056, -.068, .140)], [.0038] * 3, [.0038] * 3, k=.005, cut=True).ball(H(0, -.098, .102), (.042, .024, .044), k=.025).ball(H(.140, .000, -.014), (.014, .037, .031), k=.010).ball(H(.158, .000, -.004), (.011, .024, .019), k=.006, cut=True)
    C.tube([(.140, 1.305, -.015), (.196, 1.20, -.025), (.232, 1.075, -.022), (.236, .94, .025), (.230, .80, .075), (.228, .735, .098)], [.056, .054, .042, .041, .031, .028], [.060, .060, .045, .043, .031, .024], k=.04).ball((.228, .690, .110), (.031, .050, .021), .25, k=.02)
    for i in (-1.5, -.5, .5, 1.5): C.tube([(.228 + i * .015, .668, .114), (.228 + i * .017, .624, .124 - .002 * i * i), (.228 + i * .016, .586 + .005 * i * i, .114)], [.0092, .0086, .0070], [.0092, .0086, .0070], k=.008)
    C.tube([(.207, .705, .118), (.192, .672, .134), (.190, .646, .138)], [.0110, .0094, .0076], [.0110, .0094, .0076], k=.012)
    D.tube([(.090, .84, -.030), (.122, .67, .062), (.128, .52, .092), (.112, .35, .020), (.100, .17, -.030), (.098, .075, -.012)], [.090, .080, .058, .046, .036, .034], [.10, .086, .060, .044, .036, .036], [.115, .095, .062, .060, .044, .040], k=.04).tube([(.098, .040, -.040), (.100, .037, .050), (.102, .030, .112)], [.034, .042, .045], [.034, .030, .018], k=.025)
    for i in (-1.5, -.5, .5, 1.5): D.tube([(.106 + i * .021, .027, .112), (.107 + i * .024, .028, .146 - .004 * i * i), (.107 + i * .024, .017, .172 - .005 * i * i)], [.0120, .0112, .0090], [.0120, .0112, .0090], k=.010)
    D.tube([(.070, .030, .060), (.052, .028, .092), (.046, .018, .116)], [.0140, .0120, .0095], [.0140, .0120, .0095], k=.014); return (A, .0125, 0), (B, .0060, HEAD), (C, .0066, RA), (D, .0072, RL)
def bare(P, g):
    """1 where the skin shows: face, ears, hands and feet, and what a monkey sits on"""
    x, y, z = P.T; ax = np.abs(x); q, f = y - MID[0], z - MID[1]; e = np.hypot(ax / .090, (q + .012 - .10 * np.maximum(ax - .02, 0)) / .092); face = sst(1.10, .92, e) * (f > .035); ear = sst(.137, .143, ax) * (np.abs(q) < .05) * (np.abs(f) < .06); return np.select([g == HEAD, (g == LA) | (g == RA), (g == LL) | (g == RL)], [np.maximum(face, ear), sst(.755, .725, y), sst(.085, .060, y)], sst(-.150, -.165, z) * sst(.66, .72, y) * sst(.80, .76, y) * (ax < .075))
def monkey(q):
    """a red waistcoat, a small cap, and a face that knows it is being looked at"""
    from forms import blob, tube; from jp import cyl, grid; from robe import STORE
    m = Mesh(); r = np.random.RandomState(7); parts = ape(); os.makedirs(STORE, exist_ok=True); key = hashlib.sha1(open(__file__, 'rb').read() + open(steed.__file__, 'rb').read()).hexdigest()[:12]; first = 0
    for (F, h, g), share in zip(parts, (.16, .36, .26, .22)):
        target = int({-1: 10000, 0: 2300, 1: 760, 2: 280}[q] * share); at = f'{STORE}/ape-{g}-{key}-{target}.npz'
        if not os.path.exists(at): lo = np.min([o[1] for o in F.ops], 0) - .02; hi = np.max([o[2] for o in F.ops], 0) + .02; P, T = steed.net(F, V(0, *lo[1:]), hi, h); N = steed.unit(F.slope(P)); K = 1 + 3. * bare(P, np.full(len(P), g)); T = steed.thin(P, N, T, np.zeros(len(P), int), K, target); u, i = np.unique(T, return_inverse=True); t = f'{at}.{os.getpid()}.npz'; np.savez(t, P=P[u], N=N[u], T=i.reshape(-1, 3)); os.replace(t, at)
        z = np.load(at); P, N, T = z['P'], z['N'], z['T']; two = g in (RA, RL)
        for s in ((-1, 1) if two else (0,)):
            f = g - (s < 0) if two else g; S = T if not two else T[(P[T].mean(1)[:, 0] * s) > 0]; u, i = np.unique(S, return_inverse=True); X = P[u]; m.add(X, N[u], np.stack([np.arctan2(X[:, 0] - s * (.232 if g == RA else .110), X[:, 2] + .01) * .08, 3 - X[:, 1]], 1), i.reshape(-1, 3), 'paint', 'accent3', f)
            if q >= 0: continue
            long = lambda C: np.where(bare(C, np.full(len(C), f)) > .04, 0., np.select([f == HEAD, f == 0, C[:, 1] < (.86 if g == RA else .20)], [np.where(C[:, 1] > MID[0] + .05, .050, .072), np.where((C[:, 1] > .92) & (C[:, 1] < 1.37), 0., .070), .036], .066)) * ((C[:, 0] * s > 0) | (s == 0))
            n = {HEAD: 760, 0: 260, RA: 400, RL: 340}[g]; p, o, L = scatter(P, N, T, long, n, r); d = steed.unit(p - V(0, MID[0] - .02, MID[1] + .20)) + V(0, -.25, -.30) if g == HEAD else np.stack([np.sign(p[:, 0]) * .25, -1. + 0 * p[:, 0], -.20 + 0 * p[:, 0]], 1); first += locks(m, F, p, o, L, d, .22 * r.uniform(.6, 1.3, len(p)), f, r, first=first)
    for s, f in ((-1, LL), (1, RL)):                              # and short breeches, gathered at the knee: bare, standing up, its legs look like a child's
        w = Mesh(); g = {-1: (26, 22), 0: (14, 9), 1: (9, 6), 2: (6, 4)}[q]; path = [(s * .044, .950, -.030), (s * .058, .880, -.026), (s * .084, .800, -.004), (s * .120, .680, .052), (s * .128, .560, .086), (s * .127, .495, .088), (s * .124, .462, .082)]; tube(w, path, [.100, .126, .130, .124, .112, .092, .070], [.150, .170, .158, .124, .104, .088, .068], 'navy', n=g[0], rows=g[1], close=False)
        if q < 1: a_ = np.linspace(0, 2 * np.pi, 15); tube(w, [(s * .125 + .084 * np.cos(v), .476, .085 + .082 * np.sin(v)) for v in a_], [.0075] * 15, [.012] * 15, 'accent2', n=5, rows=15, close=False)
        for M in w.M: M[:, 3] = f
        m.put(w)
    F = parts[0][0]; k = {-1: 40, 0: 20, 1: 12, 2: 8}[q]; a = np.linspace(-np.pi, np.pi, k + 1); rows = {-1: 13, 0: 7, 1: 4, 2: 3}[q]; top = 1.395 - .20 * np.exp(-(a / .46) ** 2) - .02 * np.exp(-((np.abs(a) - np.pi) / .8) ** 2); t = np.linspace(0, 1, rows)[:, None]; Y = .845 + (top - .845) * t; X = np.stack([.17 * np.sin(a) * np.ones_like(Y), Y, .17 * np.cos(a) * np.ones_like(Y) - .025], -1)
    for _ in range(5): G = F.slope(X.reshape(-1, 3)).reshape(X.shape) * V(1, 0, 1); e = F(X.reshape(-1, 3)).reshape(Y.shape) - (.016 + .010 * (1 - t) ** 2 + .003 * np.sin(a * 9 + Y * 14) * (1 - t)); X = X - G / np.maximum((G * G).sum(-1), .35)[..., None] * e[..., None]
    grid(m, X, steed.unit(F.slope(X.reshape(-1, 3))).reshape(X.shape), np.stack([a * .17 * np.ones_like(Y), Y], -1), 'cloth', 'accent'); band = lambda P, w, h, c: tube(m, list(P), [w] * len(P), [h] * len(P), c, n=6 if q < 0 else 4, rows=len(P), close=False)
    if q < 1: band(X[-1] + V(0, 0, .002), .007, .012, 'accent2'); band(X[0] + V(0, .004, 0), .005, .007, 'accent2')
    i = max(1, rows // 5); band(X[i] + steed.unit(F.slope(X[i]) * V(1, 0, 1)) * .003, .007, .022, 'accent2'); H = lambda x, y, z: V(x, MID[0] + y, MID[1] + z)
    if q <= 0:
        n = 14 if q < 0 else 8
        for s in (-1, 1):
            c, R = H(s * .0372, .0145, .1290), .0162; e = steed.unit(V(s * .22, .0, .97)); a_ = steed.unit(np.cross(V(0, 1, 0), e)); b_ = np.cross(e, a_); u, v = np.linspace(0, 1.45, 7 if q < 0 else 4), np.linspace(0, 2 * np.pi, 2 * n + 1); D = e * np.cos(u)[:, None, None] + (a_ * np.cos(v)[:, None] + b_ * np.sin(v)[:, None]) * np.sin(u)[:, None, None]; grid(m, c + D * R, D, np.stack([D @ a_, D @ b_], -1) * TILE['paint'], 'paint', 'ochre', HEAD)
            rim(m, parts[1][0], [H(s * x, y, z) for x, y, z in ((.0215, .0135, .152), (.029, .0235, .152), (.040, .0260, .149), (.0530, .0170, .140), (.046, .0060, .146), (.032, .0045, .152))], .0026)
    cyl(m, H(0, .118, -.030), H(0, .218, -.050), .066, .036, 20 if q < 0 else 8, 'paint', 'soot', True, HEAD); m.xf((np.eye(3) * APE, V(0, 0, 0))); return m
