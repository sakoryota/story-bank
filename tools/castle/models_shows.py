"""Street life: dogs, cats and hens, the people who perform at the crossings, and the stalls that feed whoever stops to look. Feet at y = 0, facing +z.
Flags the walk shader (js/castle/folk.js) knows, with their pivots written there too: 110 a tail that wags, 111 a hen's neck; 116/117 the right and left arm of somebody who strikes or throws;
118 the lion's head, 119 its jaw, 101-104 the four legs under its cloth, 120 the two who wear it; 121 the umbrella that spins, 122 the box that rolls on it; 123 a thrown ball, its first texture coordinate says which; 124 the lion's cloth."""
import functools
from jp import *
import figures as F, horses as H, beasts
from models_people import body, limb, robe, ball
from models_town import chochin
from models_wares import brushed, inked, label, sheet
MODELS = {}
EM, TAU = 220, 2 * np.pi
WAG, PECK, RHAND, LHAND, LION, JAW, GUY, SPIN, ROLL, THROW, VINE = 110, 111, 116, 117, 118, 119, 120, 121, 122, 123, 124
def someone(name, near, far=None, foot=(.7, .7), **k):
    MODELS[name] = dict(fn=far or (lambda q: near(q)), near=(lambda: near(-1)) if far is None else near, foot=foot, aosc=.12, person=1, **k)
def flagged(t, f):
    for M in t.M: M[:, 3] = f
    return t

# ---------------------------------------------------------------- beasts. Those that walk are drawn in a horse's measure (withers at 1.2), because the joints of the horse in the shader move them too
COAT, PALE = 'accent3', 'accent4'
def ruff(m, q, spots, pal=COAT, flag=0, L=.11, w=.034, seed=3):
    """tufts that break the outline. spots: (middle, radii, the way the hair lies, how many)"""
    if q > 0: return
    r = np.random.RandomState(seed)
    for c, R, d, k in spots:
        for i in range(k if q < 0 else k // 3):
            v = unit(r.normal(size=3)); v[1] = v[1] * .8; p = V(*c) + v * V(*R) * .96; o = unit(V(*d) * 1.25 + v * .85); l = L * (.7 + .6 * r.rand()); F.tube(m, [p - o * l * .25, p + o * l * .45, p + o * l], [w * .9, w * .75, w * .10], [w * .55, w * .45, w * .08], pal, flag, n=5, rows=5)
def hen(q):
    """drawn four times its size; it pecks. Its legs carry flag 125, so that the body can tip over them"""
    m = Mesh(); n, k = {-1: (22, 16), 0: (10, 8), 1: (6, 5), 2: (4, 4)}[q]; f = max(4, n // 2); T = lambda *a, **kw: F.tube(m, *a, **kw)
    H.trunk(m, [(-.60, 0, 1.08, .002, .002, .002), (-.54, 0, 1.05, .12, .13, .13), (-.36, 0, .93, .245, .220, .245), (-.10, 0, .86, .310, .260, .310), (.12, 0, .88, .300, .260, .310), (.28, 0, .95, .235, .235, .260), (.39, 0, 1.03, .130, .150, .170), (.44, 0, 1.06, .002, .002, .002)], COAT, n, k)
    for s in (-1, 1):                                              # folded wings, three rows of feathers
        F.blob(m, (s * .270, .945, -.10), (.062, .165, .300), COAT, n=max(5, n), rot=F.rx(-.20))
        if q <= 0: [T([(s * (.300 - .012 * r), 1.03 - .085 * r, .10 - .10 * j - .05 * r), (s * (.326 - .014 * r), .985 - .085 * r, -.02 - .10 * j - .05 * r), (s * (.300 - .016 * r), .940 - .085 * r, -.17 - .10 * j - .05 * r)], [.046, .050, .012], [.020, .020, .008], PALE if r == 2 else COAT, n=6, rows=6) for r in range(3) for j in range(4 if q < 0 else 2)]
    for i in range(9 if q < 0 else 5 if q == 0 else 2):            # the tail stands up like a fan
        u = (i / (8 if q < 0 else 4 if q == 0 else 1) - .5) * 2; T([(u * .05, 1.02, -.44), (u * .10, 1.30, -.60), (u * .16, 1.50 - .10 * abs(u), -.80 + .06 * abs(u)), (u * .20, 1.45 - .12 * abs(u), -.98 + .10 * abs(u))], [.040, .062, .058, .014], [.070, .092, .070, .014], PALE, n=f, rows=8)
    H.pipe(m, [(0, .96, .18), (0, 1.14, .32), (0, 1.32, .39), (0, 1.42, .41)], [.190, .150, .100, .074], [.200, .160, .106, .078], COAT, PECK, n, max(4, k // 2)); F.blob(m, (0, 1.455, .425), (.078, .082, .090), COAT, PECK, n=max(5, n)); cyl(m, (0, 1.445, .495), (0, 1.415, .600), .030, .003, max(4, f), 'paint', 'ochre', False, PECK)
    ruff(m, q, [((0, 1.18, .33), (.125, .19, .13), (0, -1, -.1), 60)], COAT, PECK, L=.12, w=.026)
    if q <= 0: [F.blob(m, (0, 1.552 - .026 * abs(i), .432 - .040 * i), (.014, .050, .028), 'red', PECK, n=8) for i in (-1.5, -.5, .5, 1.5)]; [F.blob(m, (s * .022, 1.365, .505), (.016, .046, .020), 'red', PECK, n=7) for s in (-1, 1)]; [F.blob(m, (s * .068, 1.472, .465), (.011, .013, .013), 'black', PECK, n=6) for s in (-1, 1)]
    for s in (-1, 1): F.blob(m, (s * .11, .62, .0), (.075, .12, .085), COAT, n=max(5, f)); cyl(m, (s * .11, .56, .0), (s * .11, .03, .02), .024, .018, max(3, f // 2), 'paint', 'ochre', False, 125); q <= 0 and [cyl(m, (s * .11, .02, .02), (s * .11 + dx, .012, .02 + dz), .015, .005, 4, 'paint', 'ochre', False, 125) for dx, dz in ((0, .17), (.09, .12), (-.09, .12), (0, -.09))]
    return m
beast = lambda name, f, **k: someone(name, f, horse=1.2, **{a: b for a, b in k.items() if a != 'horse'})   # 1.2: moves on four legs, wears fur
# neck: the root of the tail (y, z); hip: how fast it goes, 99 for somebody who pecks
for k, kind, more in (('q_inu', 'dog', dict(foot=(.8, 1.8), gait=(.34, 1), hip=11)), ('q_inu_s', 'dog_sit', dict(foot=(.8, 1.4), hip=9)), ('q_neko', 'cat', dict(foot=(.6, 1.8), gait=(.24, 1), hip=1.6)), ('q_neko_s', 'cat_sit', dict(foot=(.8, 1.2), hip=1.6)), ('q_neko_n', 'cat_loaf', dict(foot=(.8, 1.4), hip=1.6))): beast(k, functools.partial(beasts.beast, kind), fur=kind, neck=beasts.KIND[kind][4] or (0, 0), poll=beasts.KIND[kind][3], **more)
beast('q_tori', hen, foot=(.6, 1.2), horse=1, hip=99)
someone('p_saru', beasts.monkey, fur='monkey', foot=(.4, .4), gait=(.47, .9), row=6, neck=(.665, -.004), hip=.42)

# ---------------------------------------------------------------- performers
def far_arms(m, q, hold, pal, extra=None):
    if q > 1: return
    for s, f in ((-1, RHAND), (1, LHAND)): h = hold[max(s, 0)]; h = V(*(h if np.ndim(h[0]) == 0 else h[0])); S = V(s * .165, 1.32, 0); E = F.elbow(S, h, s); t = Mesh(); limb(t, S, E, .060, .062, 6 if q == 0 else 4, pal, 0); limb(t, E, h, .052, .040, 6 if q == 0 else 4, pal if q else 'skin', 0); extra and extra(t, s); m.put(flagged(t, f))
def shimedaiko(m, q, at, r=.185, h=.15, tip=.42):
    """a corded drum hung at the waist, its skin tilted to the player"""
    n = {-1: 32, 0: 16, 1: 8, 2: 5}[q]; t = Mesh(); lathe(t, [(.02, -h / 2), (r * 1.06, -h / 2), (r * 1.09, -h * .40), (r * .86, -h * .22), (r * .82, 0), (r * .86, h * .22), (r * 1.09, h * .40), (r * 1.06, h / 2)], n, layer='paint', pal='hulldark'); [lathe(t, [(.001, s * (h / 2 + .004)), (r * 1.07, s * (h / 2 + .002)), (r * 1.09, s * h * .42)][::-s], n, layer='paint', pal='cream') for s in (-1, 1)]
    if q <= 0: [cyl(t, (r * 1.10 * np.cos(a), -h * .44, r * 1.10 * np.sin(a)), (r * 1.10 * np.cos(a + (TAU / 24) * (1 if i % 2 else -1)), h * .44, r * 1.10 * np.sin(a + (TAU / 24) * (1 if i % 2 else -1))), .0055, None, 4, 'paint', 'red', False) for i, a in enumerate(np.linspace(0, TAU, 25)[:-1])]
    t.xf((F.rx(-tip), V(*at))); m.put(t)
DR = ((-.200, 1.075, .270), (.200, 1.075, .270))
def stick(t, s): cyl(t, (s * .205, 1.070, .245), (s * .062, 1.105, .475), .0105, .0085, 7, 'beam', 'cream')
def drummer(q):
    at = (0, .985, .400)
    if q < 0: m = F.person(obi='white', hem=.52, legs='navy', style='work', bandana='red', seed=51, hold=DR, beat=True); [(lambda t: (stick(t, s), m.put(flagged(t, f))))(Mesh()) for s, f in ((-1, RHAND), (1, LHAND))]; [F.tube(m, [(s * .165, 1.02, .39), (s * .150, 1.24, .19), (s * .105, 1.415, .02), (0, 1.40, -.085)], [.016] * 4, [.007] * 4, 'red', n=8, rows=16, close=False) for s in (-1, 1)]
    else: m = body(q, hem=.52, obi='white', legs='navy', arms=False); far_arms(m, q, DR, 'accent', stick if q == 0 else None)
    shimedaiko(m, q, at); return m
FA, FB = V(.045, 1.4665, .1085), V(-.425, 1.438, .152); fl_ = lambda x: FA + (FB - FA) * (x - FA[0]) / (FB[0] - FA[0]); FU = ((*F.grip(fl_(-.250), FA - FB, (0, .92, .40), -1, .0105, .95), (-.75, -1, -.10)), (*F.grip(fl_(-.105), FA - FB, (.10, .92, -.38), 1, .0105, .95), (.45, -1, .05)))
def fluter(q):
    m = F.person(obi='white', hem=.50, legs='navy', style='work', bandana='red', seed=52, hold=FU) if q < 0 else body(q, hem=.50, obi='white', legs='navy', arms=False)
    if q >= 0 and q < 2: [limb(m, V(s * .165, 1.32, 0), F.elbow(V(s * .165, 1.32, 0), V(*h[0]), s, pole=h[4]), .06, .06, 6 if q == 0 else 4, 'accent', 0) or limb(m, F.elbow(V(s * .165, 1.32, 0), V(*h[0]), s, pole=h[4]), h[0], .05, .04, 6 if q == 0 else 4, 'skin', 0) for s, h in zip((-1, 1), FU)]
    if q < 2: cyl(m, FA, FB, .0105, None, 12 if q < 0 else 8 if q < 1 else 4, 'bamboo', 'hulldark')
    return m
someone('p_taiko', drummer, row=2, gait=(1, .95)); someone('p_fue', fluter, row=2, gait=(1, .95))
# an umbrella spun overhead with a rice measure rolling round it. KA: the lower end of the shaft; KD: the way it leans; BX: the middle of the box
KA, KD = V(-.130, 1.15, .325), unit(V(.13, 1., .11)); KR, KH = .60, 1.36
def umbrella(m, q):
    t = Mesh(); cyl(t, (0, -.06, 0), (0, KH + .03, 0), .0125, None, 8 if q < 1 else 4, 'bamboo', 'straw', False); r = np.array([KR, .42, .20, .02]); F.paper(t, np.stack([r, KH - .205 * (r / KR) ** 1.12], 1), [('accent2', 'white')] * 3, {-1: 96, 0: 48, 1: 16, 2: 8}[q], thick=.004 if q < 2 else 0, bones={-1: 48, 0: 24}.get(q, 0), runner=KH - .32 if q <= 0 else None)
    if q <= 0: cyl(t, (0, KH - .02, 0), (0, KH + .06, 0), .024, .012, 8, 'paint', 'black')
    x = unit(np.cross(KD, V(0, 0, 1))); flagged(t, SPIN).xf((np.stack([x, KD, np.cross(x, KD)], 1), KA)); m.put(t)
    b = Mesh(); w, h, d = .080, .058, .010; c = KA + x * KR * .66 + KD * (KH - .205 * .66 ** 1.12 + w + .012)
    for lo, hi in (((-h, -w, -w), (-h + d, w, w)), ((-h, -w, -w), (h, -w + d, w)), ((-h, w - d, -w), (h, w, w)), ((-h, -w, -w), (h, w, -w + d)), ((-h, -w, w - d), (h, w, w))): box(b, *lo, *hi, 'paint' if q > 0 else 'shiraki', 'ochre' if q > 0 else 'none')
    if q <= 0:                                                                                              # an iron rim round its mouth and at its foot, and the maker's mark
        for a in (-h - .001, h - .011):
            for lo, hi in (((a, -w - .002, -w - .002), (a + .012, -w + .003, w + .002)), ((a, w - .003, -w - .002), (a + .012, w + .002, w + .002)), ((a, -w - .002, -w - .002), (a + .012, w + .002, -w + .003)), ((a, -w - .002, w - .003), (a + .012, w + .002, w + .002))): box(b, *lo, *hi, 'paint', 'susu')
        for s in (-1, 1): box(b, -.020, -.006, s * w - .001, .020, .006, s * w + .001, 'paint', 'susu'); box(b, -.006, -.020, s * w - .001, .006, .020, s * w + .001, 'paint', 'susu'); box(b, -.006, s * w - .001, -.020, .006, s * w + .001, .020, 'paint', 'susu'); box(b, -.020, s * w - .001, -.006, .020, s * w + .001, .006, 'paint', 'susu')
    flagged(b, ROLL).xf((np.eye(3), c)); m.put(b); return c
BX = KA + unit(np.cross(KD, V(0, 0, 1))) * KR * .66 + KD * (KH - .205 * .66 ** 1.12 + .080 + .012)
def spinner(q):
    h = ((-.165, 1.300, .330), (-.060, 1.150, .320)); m = F.person(top='accent', hakama='accent2', obi='white', style='work', bandana='white', tabi='white', sleeve=.6, seed=53, hold=(((-.165, 1.300, .312), (.55, .55, .5), (-.6, .2, .6), 1.15), ((-.060, 1.150, .300), (-.55, .55, .5), (.6, .2, .6), 1.15))) if q < 0 else body(q, hakama='accent2', obi='white', arms=False)
    if 0 <= q < 2: [limb(m, V(s * .165, 1.32, 0), F.elbow(V(s * .165, 1.32, 0), V(*p), s), .06, .06, 6 if q == 0 else 4, 'accent', 0) or limb(m, F.elbow(V(s * .165, 1.32, 0), V(*p), s), p, .05, .04, 6 if q == 0 else 4, 'skin', 0) for s, p in zip((-1, 1), h)]
    if q < 0: F.wings(m, 'accent2')
    umbrella(m, q); return m
someone('p_kasamawashi', spinner, foot=(1.2, 1.2), row=4)
def juggler(q):
    h = ((-.190, 1.060, .310), (.190, 1.060, .310)); up = lambda s: ((s * .190, 1.060, .285), (s * .02, .22, 1.), (0, -1., .15), .32)
    if q < 0: m = F.person(top='accent', hakama='accent2', obi='white', style='work', bandana='white', tabi='white', seed=54, hold=(up(-1), up(1)), beat=True)
    else: m = body(q, hakama='accent2', obi='white', arms=False); far_arms(m, q, h, 'accent')
    for i in range(5):
        b = Mesh(); ball_ = F.blob(b, (0, 0, 0), (.052, .052, .052), ('red', 'gold', 'white', 'indigo', 'green')[i], THROW, n={-1: 16, 0: 9, 1: 6, 2: 4}[q])
        if q < 0: [F.tube(b, [(.053 * np.cos(a) * np.cos(t), .053 * np.sin(a), .053 * np.cos(a) * np.sin(t)) for a in np.linspace(0, TAU, 21)], [.0045] * 21, [.0025] * 21, ('white', 'red', 'indigo', 'gold', 'white')[i], n=5, rows=30, close=False) for t in (0, 1.05, 2.09)]
        flagged(b, THROW)
        for U in b.U: U[:] = (i + .5, 0)
        m.put(b)
    return m
someone('p_houka', juggler, foot=(.9, .9), row=5)

# ---------------------------------------------------------------- the lion: two under one cloth. LH: what the head turns about; LB: how far behind the second one walks
LH, LB = V(0, 1.36, .30), -1.06
def lion_head(q):
    """a lacquered head, all brows and gold teeth, looking down +z from the origin"""
    n = {-1: 30, 0: 14, 1: 8, 2: 5}[q]; m, j = Mesh(), Mesh(); B = F.blob
    B(m, (0, .055, .000), (.182, .118, .190), 'red', n=n, p=3.0); B(m, (0, -.006, .165), (.160, .064, .120), 'red', n=n, p=3.2); B(j, (0, -.108, .125), (.146, .030, .138), 'red', n=n, p=3.2); B(m, (0, -.050, .020), (.140, .046, .120), 'black', n=n, p=2.6)
    if q < 2: [B(m, (s * .088, .092, .150), (.044, .038, .036), 'gold', n=n) for s in (-1, 1)]; [B(m, (s * .090, .092, .180), (.019, .021, .014), 'black', n=max(6, n // 2)) for s in (-1, 1)]; B(m, (0, .052, .255), (.066, .040, .044), 'red', n=n); B(m, (0, .190, .030), (.034, .036, .034), 'gold', n=max(6, n // 2))
    if q <= 0:
        for s in (-1, 1):
            B(m, (s * .034, .046, .292), (.019, .016, .012), 'black', n=10); F.tube(m, [(s * .030, .118, .185), (s * .070, .150, .178), (s * .120, .162, .150), (s * .165, .150, .105), (s * .178, .118, .085), (s * .160, .100, .100)], [.020, .027, .029, .026, .018, .008], [.020, .026, .028, .026, .018, .008], 'black', n=10, rows=20); F.tube(m, [(s * .030, .134, .196), (s * .072, .168, .188), (s * .124, .180, .158), (s * .172, .164, .108)], [.0065] * 4, [.0065] * 4, 'gold', n=6, rows=16, close=False)
            B(m, (s * .192, .105, -.050), (.022, .068, .054), 'red', n=n // 2 + 2, rot=F.rz(-s * .25)); B(m, (s * .203, .103, -.040), (.014, .048, .036), 'gold', n=n // 2, rot=F.rz(-s * .25)); F.tube(m, [(s * .150, .030, .185), (s * .172, .020, .110), (s * .176, .035, .030)], [.010, .012, .006], [.010, .012, .006], 'gold', n=7, rows=12)
        for y, k, t in ((-.056, .136, m), (-.082, .128, j)): [B(t, (k * np.sin(a) * 1.03, y, .125 + .128 * np.cos(a)), (.0135, .0175, .0105), 'gold', n=7, p=3.2, rot=None) for a in np.linspace(-1.45, 1.45, 13)]
        B(j, (0, -.080, .110), (.070, .012, .110), 'deepred', n=14); rp = np.random.RandomState(5)
        for i in range(46 if q < 0 else 16):                       # the mane: hair and paper streamers off the crown and down the back of the neck
            a = -1.25 + 2.5 * rp.rand(); z = -.16 + .20 * rp.rand(); p = V(np.sin(a) * .180, .055 + np.cos(a) * .125, z); L = .20 + .16 * rp.rand(); w = 'white' if i % 5 == 0 else 'hair'; F.tube(m, [p, p + V(np.sin(a) * .05, .050, -.07), p + V(np.sin(a) * .11, .020 - L * .20, -L * .55), p + V(np.sin(a) * .13, -L * .62, -L * .78)], [.012, .017, .013, .003], [.006, .008, .006, .002] if w == 'white' else [.011, .015, .011, .003], w, n=6, rows=9)
    elif q == 1: B(m, (0, .10, -.12), (.20, .16, .16), 'hair', n=6)
    return m, j
def headless(m):
    """somebody without the head, which is inside another"""
    P, N, U, M, T = m.arrays(); T = T[(M[T, 3] != F.HEAD).all(1)]; i, T = np.unique(T, return_inverse=True); t = Mesh(); t.P, t.N, t.U, t.M, t.T, t.k = [P[i]], [N[i]], [U[i]], [M[i]], [T.reshape(-1, 3)], len(i); return t
def dancer(m, q, z, lean, holds):
    """who is under the cloth: a white coat with a red sash over dark trousers, which are made apart (they step). holds: with both hands, the head; the other one is all but hidden"""
    at = ((np.eye(3), V(0, -.87, 0)), (F.rx(lean), V(0, .87, z)))
    if holds and q < 0: t = headless(F.person(top='white', obi='red', hem=.74, legs=None, hair=None, style='work', wide=1.06, seed=61, collar='accent2', lining='white', hold=tuple(((s * .098, 1.262, .375), (-s * .15, .75, .65), (s * .55, .25, .80), 1.0, (s * .75, -1., -.10)) for s in (-1, 1))))
    else: t = Mesh(); n = {-1: 30, 0: 12, 1: 7, 2: 5}[q]; C = F.Loft([(.74, 0, 0, .222, .166, 2.3), (.86, 0, 0, .206, .146, 2.3), (.97, 0, 0, .178, .126, 2.3), (1.10, 0, .002, .184, .130, 2.4), (1.31, 0, -.001, .194, .122, 2.5), (1.385, 0, -.010, .140, .086, 2.2), (1.43, 0, -.012, .060, .060, 2.)]); C.skin(t, np.linspace(.74, 1.43, {-1: 14, 0: 6, 1: 4, 2: 3}[q]), 'white', n=n); q < 1 and F.Loft([(.93, 0, 0, .194, .142, 2.3), (1.01, 0, 0, .188, .136, 2.3)]).skin(t, (.935, 1.005), 'red', n=n); holds and q < 2 and [limb(t, V(s * .165, 1.32, 0), F.elbow(V(s * .165, 1.32, 0), V(s * .098, 1.262, .375), s), .062, .056, n // 2, 'white', 0) or limb(t, F.elbow(V(s * .165, 1.32, 0), V(s * .098, 1.262, .375), s), V(s * .098, 1.262, .375), .050, .036, n // 2, 'skin', 0) for s in (-1, 1)]
    for P in t.P: k = F.sst(.93, .78, P[:, 1]); P[:, 0] *= 1 + .24 * k; P[:, 2] = P[:, 2] * (1 + .26 * k) + .010 * k      # below the sash the coat stands clear of the breeches
    for f in at: t.xf(f)
    m.put(flagged(t, GUY))
def lion(q):
    m = Mesh(); h, j = lion_head(q); R = F.rx(.16); [(flagged(t, f), t.xf((R, LH + V(0, .02, .19))), m.put(t)) for t, f in ((h, LION), (j, JAW))]
    k, n = {-1: (30, 48), 0: (15, 22), 1: (8, 10), 2: (5, 7)}[q]; z = np.linspace(.36, -1.66, k); I = lambda *P: H.pchip(z, np.array([p[0] for p in P][::-1], float), np.array([p[1] for p in P][::-1], float)); Y = I((.36, 1.50), (.22, 1.55), (.02, 1.64), (-.22, 1.52), (-.55, 1.36), (-.95, 1.33), (-1.25, 1.27), (-1.50, 1.12), (-1.66, .86)); W = I((.36, .165), (.22, .26), (.02, .36), (-.22, .36), (-.55, .34), (-.95, .36), (-1.25, .33), (-1.50, .22), (-1.66, .03)); B = I((.36, 1.24), (.22, .96), (.02, .62), (-.22, .54), (-.55, .52), (-.95, .50), (-1.25, .54), (-1.50, .66), (-1.66, .80))
    p = np.linspace(0, np.pi, n); c, s = np.cos(p), np.sin(p); C, S = np.sign(c) * np.abs(c) ** (2 / 2.7), np.abs(s) ** (2 / 2.5); low = (1 - s) ** 1.4; rp = np.random.RandomState(8); f = (.030 * np.sin(z[:, None] * 13 + 1.3 * np.sign(c) + .7 * np.sin(z[:, None] * 5)) + .016 * np.sin(z[:, None] * 27 + 2 * np.sign(c))) * low * np.minimum(1, W[:, None] * 4)
    X = np.stack([(W[:, None] + f) * C, B[:, None] + (Y - B)[:, None] * S + .012 * np.sin(z[:, None] * 9 + 3 * c) * s, np.repeat(z[:, None], n, 1)], -1); N = unit(np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0))); ctr = np.stack([0 * z, (Y + B) / 2 - .1, z], 1)[:, None]; N = np.where(((X - ctr) * N).sum(-1).mean() < 0, -N, N); L = np.concatenate([np.zeros((k, 1)), np.cumsum(np.linalg.norm(np.diff(X, axis=1), axis=2), 1)], 1); L = L - L[:, n // 2:n // 2 + 1]; grid(m, X, N, np.stack([L, np.repeat(z[:, None], n, 1)], -1), 'paint', 'accent', VINE)
    for e in (0, -1): E = np.stack([X[:, e], X[:, e] + V(0, .055, 0)], 0) + V(.004 if e == 0 else -.004, 0, 0) * 0 + N[:, e][None] * .005; grid(m, E, np.stack([N[:, e]] * 2), E[..., [2, 1]], 'paint', 'accent2')
    if q <= 0: F.tube(m, [(0, .98, -1.62), (0, 1.16, -1.74), (0, 1.34, -1.72), (0, 1.40, -1.60)], [.030, .052, .046, .008], [.030, .052, .046, .008], 'white', n=9, rows=12)
    for s, a, b in ((-1, 101, 103), (1, 102, 104)):
        for zz, f, o in ((.04, a, -s * .0), (LB, b, 0)):
            t = Mesh()
            if q < 0: F.leg(t, s, 'accent2', .55, 0, 1.02); F.foot(t, s, 'white', 'straw', 0, top=.088, over=.0045); F.tube(t, [(s * x, y, z_) for x, y, z_ in ((.079, .405, -.004), (.079, .43, -.002), (.079, .48, .002), (.077, .56, .006), (.072, .66, .006), (.064, .76, .002), (.056, .85, 0), (.052, .92, 0))], [.055, .066, .081, .092, .095, .088, .066, .040], [.058, .069, .085, .097, .102, .096, .072, .044], 'accent2', n=22, rows=24, close=False)      # breeches: full in the thigh, gathered under the knee
            else: limb(t, (s * .080, .82, 0), (s * .080, .05, 0), .075, .046, 6 if q == 0 else 4, 'accent2', 0); box(t, s * .080 - .04, 0, -.07, s * .080 + .04, .06, .14, 'paint', 'white')
            flagged(t, f).xf((np.eye(3), V(s * .045, 0, zz))); m.put(t)
    dancer(m, q, .02, .10, True); q < 1 and dancer(m, q, LB - .02, .86, False)
    return m
someone('p_shishi', lion, foot=(1.2, 2.6), row=3)

# ---------------------------------------------------------------- people who sell, tell and play
def sheaf(m, c, d, q):
    """a stack of printed sheets that lies over a hand and droops on both sides of it; d: which way the long side runs. The top one is the news, column by column"""
    d = unit(V(d[0], 0, d[2])); e = np.cross(V(0, 1, 0), d); r = np.random.RandomState(5); fall = lambda u, v: -.024 * v ** 2 - .034 * np.maximum(np.abs(u) - .30, 0) ** 1.5; at = lambda u, v, y: V(*c) + d * (u * .150)[..., None] + e * (v * .1025)[..., None] + V(0, 1, 0) * (y + fall(u, v))[..., None]
    if q >= 0: box(m, c[0] - .10, c[1] - .012, c[2] - .11, c[0] + .10, c[1] + .012, c[2] + .11, 'paint', 'cream'); return
    n = 7
    for i in range(n):
        U_, V_ = np.meshgrid(np.linspace(-1, 1, 9), np.linspace(-1, 1, 7)); a, (x, z) = r.normal(0, .035) * (i < n - 1), r.normal(0, .022, 2) * (i < n - 1); X = at(U_ * np.cos(a) - V_ * np.sin(a) * .68 + x, V_ * np.cos(a) + U_ * np.sin(a) * 1.46 + z, .0030 * i); N = unit(np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1))); N = N * np.sign(N[..., 1:2].mean()); [grid(m, X - N * o, N * s, np.stack([U_, V_], -1) * .1, 'paint', 'cream' if i % 2 else 'kinu') for o, s in ((0, 1), (.0012, -1))]
    line = lambda u0, u1, v, w, pal='soot': (lambda U_, V_: (lambda X: grid(m, X, V(0, 1, 0), X[..., [0, 2]], 'paint', pal))(at(U_, V_, .0030 * (n - 1) + .0012)))(*np.meshgrid(np.linspace(u0, u1, 3), np.array([v - w, v + w])))
    for k in range(9):
        u = -.86
        while u < .84: l = r.uniform(.05, .17); line(u, min(u + l, .88), -.84 + k * .15, .030 * r.uniform(.6, 1)); u += l + .035
    [line(-.84, .30, .62 + i * .10, .042, p) for i, p in enumerate(('red', 'soot'))]
def yomiuri(q):
    """a news seller: a deep hat, a sheaf of sheets on the arm, one held high"""
    h = (((-.300, 1.560, .270), (-.05, .9, .45), (.1, -.3, 1.), 1.05), ((.150, 1.080, .240), (-.75, .05, .65), (.15, -.96, .2), .34)); m = F.person(hem=.22, hat='kasa', obi='accent2', seed=55, hold=h) if q < 0 else body(q, hem=.22, hat='kasa', arms=False)
    if 0 <= q < 2: [limb(m, V(s * .165, 1.32, 0), F.elbow(V(s * .165, 1.32, 0), V(*p[0]), s), .06, .06, 5, 'accent', 0) or limb(m, F.elbow(V(s * .165, 1.32, 0), V(*p[0]), s), p[0], .05, .04, 5, 'skin', 0) for s, p in zip((-1, 1), h)]
    if q < 2:
        if q < 0: sheet(m, -.305, 1.590, .306, .205, .300, (2, 0), back=.06)
        quad(m, V(-.408, 1.590, .303), V(-.202, 1.590, .303), V(-.202, 1.890, .243), V(-.408, 1.890, .243), 'paint', 'cream', n=V(0, -.2, -1) if q < 0 else V(0, .2, 1))
        sheaf(m, (.092, 1.1115, .290), (-.75, 0, .65), q)
    return m
someone('p_yomiuri', yomiuri, foot=(.9, .8), gait=(1, .8), stiff=1)
def crane(t, at, k=1., pal='white'):
    """a crane blown and pinched out of soft candy, on a stick"""
    p = V(*at); cyl(t, p + V(0, -.13, 0) * k, p, .0030, None, 5, 'bamboo', 'kinu', False); F.blob(t, p + V(0, .018, 0) * k, V(.017, .018, .028) * k, pal, n=9); F.tube(t, [p + V(0, .026, .018) * k, p + V(0, .050, .030) * k, p + V(0, .066, .026) * k, p + V(0, .064, .046) * k], [.0055 * k, .0040 * k, .0042 * k, .0012 * k], [.0055 * k, .0040 * k, .0042 * k, .0012 * k], pal, n=6, rows=9); F.blob(t, p + V(0, .070, .028) * k, V(.0036, .0026, .0040) * k, 'red', n=6); [quad(t, p + V(s * .010, .026, .014) * k, p + V(s * .010, .026, -.020) * k, p + V(s * .058, .056, -.038) * k, p + V(s * .050, .058, -.006) * k, 'paint', pal, n=V(-s * .4 * o, o, 0)) for s in (-1, 1) for o in (-1, 1)]
def fishy(t, at, k=1.): p = V(*at); cyl(t, p + V(0, -.13, 0) * k, p, .0022, None, 4, 'bamboo', 'straw', False); F.blob(t, p + V(0, .020, 0) * k, V(.016, .022, .034) * k, 'red', n=9); [quad(t, p + V(0, .020, -.028) * k, p + V(s * .004, .012, -.032) * k, p + V(s * .020, .036, -.066) * k, p + V(s * .004, .050, -.060) * k, 'paint', 'persim', n=V(s, .3, 0)) for s in (-1, 1)]
def bunny(t, at, k=1.): p = V(*at); cyl(t, p + V(0, -.13, 0) * k, p, .0022, None, 4, 'bamboo', 'straw', False); F.blob(t, p + V(0, .018, 0) * k, V(.019, .018, .026) * k, 'pink', n=9); F.blob(t, p + V(0, .040, .018) * k, V(.013, .013, .014) * k, 'pink', n=9); [F.blob(t, p + V(s * .006, .064, .010) * k, V(.0042, .018, .0052) * k, 'pink', n=7) for s in (-1, 1)]
def candyman(q):
    h = (F.grip((-.012, 1.140, .392), (.05, 1, 0), (.86, .04, .50), -1, .004, 1.45), ((.178, 1.222, .262), (-.66, .44, .60), (.45, .80, .38), .95)); m = F.person(hem=.36, obi='white', legs='navy', style='work', bandana='red', seed=56, hold=h) if q < 0 else body(q, hem=.36, obi='white', legs='navy', arms=False)
    if 0 <= q < 2: [limb(m, V(s * .165, 1.32, 0), F.elbow(V(s * .165, 1.32, 0), V(*p[0]), s), .06, .06, 5, 'accent', 0) or limb(m, F.elbow(V(s * .165, 1.32, 0), V(*p[0]), s), p[0], .05, .04, 5, 'skin', 0) for s, p in zip((-1, 1), h)]
    q <= 0 and crane(m, (-.008, 1.248, .392), 1.35); return m
someone('p_ameya', candyman, gait=(1, .9), stiff=1)
LUTE = F.rz(.62), V(.030, .350, .306)                        # how it lies across the lap: x along the strings, z out of its face
def lute_side(x):
    """half its width: a pear that runs out into a neck"""
    k = np.array([(-.250, 0), (-.247, .034), (-.232, .078), (-.200, .117), (-.150, .143), (-.095, .151), (-.035, .144), (.030, .122), (.090, .094), (.150, .066), (.205, .044), (.255, .0315), (.320, .0265), (.420, .0235), (.560, .0200)]); return np.interp(x, *k.T)
def biwa(m):
    """a lute of mulberry wood: the band of lacquer where the plectrum strikes, two crescents to let the sound out, tall frets on a short neck, the box of pegs bent back"""
    t = Mesh(); x = np.concatenate([-.250 + .060 * np.linspace(0, 1, 9)[:-1] ** 2, np.linspace(-.190, .260, 28)[:-1], np.linspace(.260, .560, 7)]); w = lute_side(x); w[2:-2] = np.convolve(np.concatenate([w[:1], w, w[-1:]]), [.25, .5, .25], 'valid')[2:-2]; s_ = np.linspace(-1, 1, 15); front = lambda x_, w_, y: .007 + .009 * np.clip(w_ / .12, 0, 1) * (1 - (y / np.maximum(w_, 1e-5)) ** 2)
    def face(x_, w_, s, up, layer, pal): y = w_[:, None] * s; X = np.stack([np.repeat(x_[:, None], len(s), 1), y, front(x_[:, None], w_[:, None], y) + up], -1); N = unit(np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1)) + V(0, 0, 1e-9)); grid(t, X[:, ::-1], N[:, ::-1], X[:, ::-1, :2], layer, pal)
    face(x, w, s_, 0, 'planks', 'tea'); c = np.linspace(0, np.pi, 17); deep = np.interp(x, [-.25, -.235, -.17, -.05, .12, .25, .56], [.004, .024, .046, .052, .040, .026, .020]); X = np.stack([np.repeat(x[:, None], 17, 1), w[:, None] * np.cos(c), .007 - deep[:, None] * np.sin(c) ** .8], -1); N = unit(np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0))); N = N * np.sign((N * (X - np.stack([x, 0 * x, 0 * x + .007], 1)[:, None] - V(0, 0, 1e-6))).sum(-1).mean()); grid(t, X, N, np.stack([X[..., 0], w[:, None] * c], -1), 'beam', 'kuri')
    for lo, hi, up, pal in ((-.140, -.040, .0012, 'black'), (-.144, -.139, .0016, 'gold'), (-.041, -.036, .0016, 'gold')): e = np.linspace(lo, hi, 7 if pal == 'black' else 2); face(e, np.interp(e, x, w) * .998, s_, up, 'paint', pal)
    for s in (-1, 1): a = np.linspace(-1.25, 1.25, 13)[:, None]; o = np.stack([.034 * np.sin(a), .020 * np.cos(a)], -1)[:, 0]; i = np.stack([.034 * np.sin(a), .006 * np.cos(a) + .005], -1)[:, 0]; Q = np.stack([i, o], 1) + V(.045, .050); Q = np.concatenate([Q, front(0, .115, Q[..., 1:]) + .0010], -1) * V(1, s, 1); grid(t, Q if s < 0 else Q[:, ::-1], V(0, 0, 1), Q[..., :2], 'paint', 'black')
    box(t, -.192, -.050, .006, -.164, .050, .0255, 'beam', 'susu', taper=.003); wire = lambda x_: np.interp(x_, [-.168, .548], [.0265, .0400])
    for e in (.262, .313, .359, .402): v = np.interp(e, x, w) * .90; box(t, e - .0050, -v, .004, e + .0050, v, wire(e) - .0030, 'paint', 'ochre')
    box(t, .540, -.0215, 0, .551, .0215, .0392, 'paint', 'cream'); [cyl(t, (-.168, -.027 + .018 * i, .0265), (.548, -.0120 + .008 * i, .0400), .0009, None, 4, 'paint', 'cream', False) for i in range(4)]; box(t, .551, -.0215, -.128, .597, .0215, .024, 'beam', 'susu')
    for i, s in enumerate((1, -1, 1, -1)): z = -.016 - .028 * i; cyl(t, (.574, s * .018, z), (.574, s * .040, z), .0055, .0045, 7, 'paint', 'soot'); F.blob(t, (.574, s * .070, z), (.0110, .0330, .0058), 'soot', n=8)
    t.xf(LUTE); m.put(t)
def plectrum(t):
    """a fan of boxwood as broad as the hand that strikes with it"""
    p, d = V(-.146, .376, .366), unit(V(.090, -.070, -.018)); s = unit(np.cross(d, V(0, 0, 1))); n = np.cross(s, d); L, w0, w1, h = .152, .013, .058, .0035; A = [p - s * w0, p + s * w0, p + d * L + s * w1, p + d * L - s * w1]
    for e in (1, -1): Q = [v + n * h * e for v in A]; quad(t, *(Q if e > 0 else Q[::-1]), 'paint', 'cream', n=n * e)
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 0)): k = unit(np.cross(A[b] - A[a], n)); k = k * (1 if k @ ((A[a] + A[b]) / 2 - sum(A) / 4) > 0 else -1); quad(t, A[a] - n * h, A[b] - n * h, A[b] + n * h, A[a] + n * h, 'paint', 'cream', n=k)
def biwa_man(q):
    if q < 0: R, o = LUTE; P = o + R @ V(.336, 0, .002); m = F.kneeling(top='black', obi='ochre', hair=None, sleeve=1.6, seed=57, beat=True, hold=(((-.150, .380, .355), (.6, -.5, .55), (-.4, .4, .8), .9), (*F.grip(P, R @ V(1, 0, 0), R @ V(0, .42, .91), 1, .0215, 1.0), (.75, -.60, -.10)))); biwa(m); t = Mesh(); plectrum(t); m.put(flagged(t, RHAND)); return m
    from models_people import sit
    return sit(q, 'black', 'skin')
MODELS['k_biwa'] = dict(fn=lambda q: biwa_man(q), near=lambda: biwa_man(-1), foot=(1.1, .9), aosc=.12, person=1, neck=(.788, .036), hip=.28, seat=1, row=2)
def deerskin(q):
    """the white leather ball of the court: two halves drawn together with a waist"""
    m = Mesh(); n = {-1: 28, 0: 14, 1: 8, 2: 5}[q]; a = np.linspace(-np.pi / 2, np.pi / 2, n // 2 + 3); r = .098 * np.cos(a) ** .82 * (1 - .10 * np.exp(-(a / .16) ** 2)); lathe(m, np.stack([r + 1e-4, .088 * np.sin(a)], 1), n, layer='paint', pal='cream'); q <= 0 and lathe(m, [(.0895, -.008), (.0915, 0), (.0895, .008)], n, layer='paint', pal='tea'); return m
someone('sh_mari', deerskin, foot=(.2, .2), horse=1)

# ---------------------------------------------------------------- stalls that stay open while there is anybody in the street
def model(name, foot=(2, 2), lights=(), **k):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, lights=list(lights), **k); return f
    return deco
def lid(m, q, W, D, y, pitch=.34):
    """a small roof of long boards laid down the slope, a batten over every joint and a pole over the top; its under side at y along the eaves"""
    L = np.hypot(D / 2, D / 2 * pitch); a = np.arctan(pitch)
    for s in (0, np.pi):
        t = Mesh(); box(t, -W / 2, 0, 0, W / 2, .020, L, 'planks', 'slab3', faces='yxXZ'); X = np.linspace(-W / 2, W / 2, 10)
        for i, (b, c) in enumerate(zip(X[:-1], X[1:])): g = i * .61; grid(t, np.array([[(b, .020, L), (c, .020, L)], [(b, .020, 0), (c, .020, 0)]]), UP, [[(L, g), (L, g + c - b)], [(0, g), (0, g + c - b)]], 'planks', ('slab3', 'slab', 'slab2')[i * 7 % 3])
        if q < 2: [box(t, x - .019, .020, 0, x + .019, .034, L + .012, 'beam', 'grey', faces='xXYZ') for x in np.linspace(-W / 2 + .02, W / 2 - .02, 10)]; box(t, -W / 2 - .012, -.050, L - .016, W / 2 + .012, .026, L + .004, 'beam', 'soot'); [box(t, e * W / 2 - .018, -.055, 0, e * W / 2 + .018, .030, L, 'beam', 'soot', faces='xXyZ') for e in (-1, 1)]
        m.put(t.xf((F.rx(a), V(0, D / 2 * pitch, 0))), 0, y, 0, s)
    cyl(m, (-W / 2 - .05, y + D / 2 * pitch + .036, 0), (W / 2 + .05, y + D / 2 * pitch + .036, 0), .036, None, 8 if q == 0 else 4, 'beam', 'grey'); return m
def noren(m, q, w, y, h, z, pal, cells, ink='white', ply=.004):
    """a short curtain in widths, w either side of the middle, on a rod at y. Its letters lie on the cloth itself, point for point, and sway with it"""
    n = 25 if q == 0 else 4; u = np.arange(-n, n + 1) * w / n; f = np.linspace(0, 1, 9 if q == 0 else 2); X = np.stack([np.repeat(u[None], len(f), 0), y - f[:, None] * h * np.ones_like(u)[None], z + f[:, None] * .020 * np.sin(u * 15)[None]], -1); k = np.repeat((f * 12).astype(int), len(u))
    [grid(m, X + V(0, 0, ply * s), V(0, 0, s), np.stack([X[..., 0], -X[..., 1]], -1), 'cloth', pal, flag=k) for s in (1, -1)]; cyl(m, (-w - .05, y + .012, z), (w + .05, y + .012, z), .014, None, 6, 'bamboo', 'straw')
    if q: return m
    for i, c in enumerate(cells): j = n + int(round((i - (len(cells) - 1) / 2) * .60 * n / w)); G = X[1:8, j - 3:j + 4][::-1]; brushed(m, G + V(0, 0, ply + .0035), V(0, 0, 1), c, ink, np.repeat((f[1:8][::-1] * 12).astype(int), 7))
    return m
def stand(q, pal, glyph, up):
    """a cart that stays put: a counter to stand at, a boarded roof on four posts, a short curtain, lanterns. up(m, q): what is cooking, from the counter top"""
    m = Mesh(); w, d = 1.18, .62; H0, H1 = .86, 2.12
    for x in (-w, w): [box(m, x - .035, 0, z - .035, x + .035, H1 + .17, z + .035, 'beam', 'soot') for z in (-d, d)]
    box(m, -w, .10, d - .055, w, H0 - .05, d - .020, 'planks', 'tea'); box(m, -w, .10, -d + .02, -w + .03, H0 - .05, d - .02, 'planks', 'tea', faces='xX'); box(m, w - .03, .10, -d + .02, w, H0 - .05, d - .02, 'planks', 'tea', faces='xX'); box(m, -w - .06, H0 - .05, -.14, w + .06, H0, d + .20, 'shiraki' if False else 'planks', 'none', grain='x'); q == 0 and box(m, -w, .26, -d + .06, w, .30, d - .06, 'planks', 'tea')
    lid(m, q, 2 * w + .46, 1.64, H1 + .108); [box(m, -w - .16, H1 + .098, z - .032, w + .16, H1 + .168, z + .032, 'beam', 'soot') for z in (-d, d)]; [box(m, x - a, H1 + b, -c, x + a, H1 + e, c, 'beam', 'soot') for x in (-w, w) for a, b, c, e in ((.028, .04, d, .10), (.026, .10, .026, .37)) if q < 2]
    if q < 2:
        noren(m, q, w - .03, H1 + .02, .36, d + .055, pal, (glyph,) * 3)
        for s in (-1, 1): x, z = s * (w + .16), d + .12; chochin(m, q, x, H1 - .42, z, .17, 'red' if s < 0 else 'cream', 1.32); inked(m, q, x, H1 - .42, z, .17, .449, .22, glyph); box(m, x - .012, H1 + .10, z - .16, x + .012, H1 + .125, z + .02, 'beam', 'soot'); cyl(m, (x, H1 - .15, z), (x, H1 + .11, z), .004, None, 4, 'cloth', 'soot', False)
    q < 2 and up(m, q, H0); return m
def bowls(m, x0, x1, z, y, n, pal=('deepred', 'black'), fill='straw'):
    for i, x in enumerate(np.linspace(x0, x1, n)): lathe(m, [(.030, 0), (.034, .008), (.058, .040), (.064, .058), (.060, .058), (.050, .040), (.002, .036)], 14, at=(x, y, z + .02 * np.sin(i * 2.4)), layer='paint', pal=pal[i % 2]); F.blob(m, (x, y + .044, z + .02 * np.sin(i * 2.4)), (.050, .012, .050), fill, n=8)
def grill(m, q, y):
    """skewers over a trough of charcoal"""
    box(m, -.72, y, -.02, .12, y + .15, .26, 'paint', 'dark'); box(m, -.69, y + .135, .01, .09, y + .152, .23, 'paint', 'glow', flag=115)
    for i in range(12 if q == 0 else 5):
        x = -.65 + .72 * i / (11 if q == 0 else 4); cyl(m, (x, y + .178, -.10), (x, y + .178, .36), .0035, None, 4 if q == 0 else 3, 'bamboo', 'straw', False)
        for j in range(4): F.blob(m, (x, y + .180, .030 + .055 * j), (.026, .024, .025) if i % 3 else (.020, .017, .030), ('ochre', 'tea', 'clay')[(i + j) % 3] if i % 3 else 'hulldark', n=8 if q == 0 else 5)
    if q == 0: bowls(m, .32, .98, .38, y, 4, ('indigo', 'white'), 'clay'); box(m, .24, y, .02, .50, y + .11, .22, 'paint', 'hulldark'); [cyl(m, (.30 + .02 * i, y + .05, .08 + .014 * i), (.27 + .03 * i, y + .31, .05 + .022 * i), .004, None, 4, 'bamboo', 'straw', False) for i in range(6)]
def sweets(m, q, y):
    """a kettle on the boil, dumplings on sticks, tea bowls"""
    lathe(m, [(.20, 0), (.21, .02), (.20, .20), (.17, .22), (.002, .22)], 18 if q == 0 else 7, at=(-.72, y, .10), layer='paint', pal='dark'); lathe(m, [(.12, .22), (.155, .27), (.160, .33), (.120, .39), (.050, .41), (.002, .43)], 20 if q == 0 else 7, at=(-.72, y, .10), layer='metal', pal='iron'); q == 0 and F.tube(m, [(-.86, y + .36, .10), (-.86, y + .54, .10), (-.72, y + .60, .10), (-.58, y + .54, .10), (-.58, y + .36, .10)], [.008] * 5, [.008] * 5, 'iron', n=6, rows=16, close=False)
    for t in range(2 if q == 0 else 1):
        x0 = -.30 + .52 * t; box(m, x0 - .22, y, .12, x0 + .22, y + .025, .42, 'paint', 'deepred')
        for i in range(7 if q == 0 else 3):
            x = x0 - .17 + .34 * i / (6 if q == 0 else 2); cyl(m, (x, y + .050, .10), (x, y + .050, .44), .0032, None, 3, 'bamboo', 'straw', False); [F.blob(m, (x, y + .050, .17 + .056 * j), (.026, .024, .026), (('pink', 'white', 'leafy') if t else ('ochre', 'tea', 'ochre'))[j], n=8 if q == 0 else 5) for j in range(3)]
    if q == 0: bowls(m, .58, 1.02, .30, y, 3, ('white', 'clay'), 'moss')
def drinks(m, q, y):
    """a stew pot, sake flasks in warm water, cups"""
    lathe(m, [(.24, 0), (.26, .10), (.27, .24), (.25, .25), (.22, .20), (.002, .19)], 20 if q == 0 else 8, at=(-.60, y, .12), layer='metal', pal='iron'); r = np.random.RandomState(2); [F.blob(m, (-.60 + .15 * np.cos(a) * k, y + .205, .12 + .15 * np.sin(a) * k), (.045, .028, .045), p, n=8 if q == 0 else 5) for a, k, p in [(r.rand() * 6.28, .3 + .7 * r.rand(), ('ochre', 'daikon', 'clay', 'cream')[i % 4]) for i in range(11 if q == 0 else 4)]]
    box(m, -.12, y, .00, .34, y + .16, .28, 'planks', 'tea'); [lathe(m, [(.030, .06), (.040, .10), (.042, .20), (.018, .27), (.022, .30), (.016, .30), (.002, .27)], 10 if q == 0 else 5, at=(-.03 + .14 * (i % 3), y, .08 + .13 * (i // 3)), layer='paint', pal='white' if i % 2 else 'clay') for i in range(6 if q == 0 else 3)]
    if q == 0: bowls(m, .46, 1.02, .36, y, 5, ('white', 'clay'), 'cream'); [lathe(m, [(.10, 0), (.125, .06), (.125, .22), (.085, .30), (.04, .34), (.045, .38), (.002, .38)], 14, at=(.62 + .30 * i, y, .04), layer='paint', pal=('hulldark', 'cream')[i]) for i in range(2)]
ST = dict(foot=(3.0, 2.0), lights=[(0, 1.75, .9, .8)])
@model('yatai_a', smoke=(-.30, 1.25, .12), **ST)
def yatai_a(q): return stand(q, 'accent', (3, 2), grill)
@model('yatai_b', **ST)
def yatai_b(q): return stand(q, 'accent', (3, 0), sweets)
@model('yatai_c', **ST)
def yatai_c(q): return stand(q, 'accent', (0, 1), drinks)
@model('mushiro', (1.8, 1.0))
def mushiro(q):
    """a straw mat with cloth along its long sides, and a bowl for coins"""
    m = Mesh(); box(m, -.92, 0, -.48, .92, .022, .48, 'straw' if q < 2 else 'paint', 'straw'); [box(m, -.925, -.001, s * .48 - .03, .925, .025, s * .48 + .03, 'cloth', 'indigo') for s in (-1, 1)]
    if q < 2: lathe(m, [(.045, .022), (.05, .03), (.095, .075), (.090, .078), (.048, .038), (.002, .036)], 16 if q == 0 else 7, at=(.30, 0, .72), layer='paint', pal='hulldark')
    return m
@model('ameya', (2.2, 2.2))
def ameya(q):
    """a candy maker's pitch: a great red parasol, a box of drawers, and a straw bolster stuck full of birds and fish"""
    m = Mesh(); cyl(m, (.62, 0, -.10), (.50, 2.36, .02), .022, None, 6 if q < 2 else 4, 'bamboo', 'straw', False); r = np.array([1.22, .78, .35, .02]); F.paper(m, np.stack([r, 2.34 - .36 * (r / 1.22) ** 1.15], 1), ('red', 'white', 'red'), (96, 24, 8)[q], at=(.50, 0, .02), thick=.006 if q < 2 else 0, bones=(48, 0, 0)[q], runner=None if q else 1.98)
    box(m, -.62, 0, .02, .34, .70, .46, 'planks', 'tea'); box(m, -.66, .70, -.02, .38, .735, .50, 'planks', 'none')
    if q == 0: [(box(m, x0, y0, .455, x0 + .44, y0 + .19, .478, 'planks', 'ochre'), cyl(m, (x0 + .22, y0 + .095, .478), (x0 + .22, y0 + .095, .498), .012, None, 6, 'metal', 'iron')) for x0 in (-.59, -.12) for y0 in (.04, .26, .48)]
    if q < 2:
        lathe(m, [(.05, .735), (.105, .76), (.110, .98), (.095, 1.20), (.03, 1.24)], 12 if q == 0 else 6, at=(-.30, 0, .24), layer='straw', pal='straw'); K = (crane, fishy, bunny)
        for i in range(21 if q == 0 else 6):
            b = i * 2.399; y = .84 + .37 * ((i * .618) % 1.); d = V(np.cos(b), .55, np.sin(b)); t = Mesh(); (K[i % 3])(t, (0, .13, 0), 1.25); z = unit(d); x = unit(np.cross(z, V(np.sin(b), 0, -np.cos(b)))); t.xf((np.stack([np.cross(z, x), z, x], 1) if False else F.rz(0) @ np.stack([unit(np.cross(z, V(0, 1, 0))), z, np.cross(unit(np.cross(z, V(0, 1, 0))), z)], 1), V(-.30, y, .24) + d * V(.10, 0, .10))); m.put(t)
        lathe(m, [(.10, .735), (.12, .75), (.12, .85), (.10, .86), (.002, .85)], 12 if q == 0 else 6, at=(.16, 0, .16), layer='metal', pal='bronze'); q == 0 and (F.blob(m, (.16, .862, .16), (.085, .020, .085), 'cream', n=12), [crane(m, (.02 + .085 * i, .865, .40), 1.1, ('white', 'pink', 'leafy')[i % 3]) for i in range(4)])
    return m
