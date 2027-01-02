"""Townspeople, travellers and foreigners. Feet at y = 0, facing +z. aMat.w: 101/102 left/right leg, 103/104 left/right arm (swung by the walk shader)."""
from jp import *
import figures as F, horses as H
MODELS = {}
def model(name, foot=(.6, .6), **k):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, aosc=.12, person=1, **k); return f
    return deco
LL, RL, LA, RA = 101, 102, 103, 104
def ball(m, x, y, z, rx, ry, rz, n, pal, flag=0, a0=-np.pi / 2, a1=np.pi / 2):
    a = np.linspace(a0, a1, max(3, n // 2 + 1)); t = Mesh(); lathe(t, np.stack([np.cos(a) + 1e-4, np.sin(a)], 1), n, layer='paint', pal=pal, flag=flag); t.xf((np.diag([rx, ry, rz]).astype(float), V(x, y, z))); m.put(t)
def robe(m, prof, n, pal, sz=.74, flag=0, layer='paint'): t = Mesh(); lathe(t, prof, n, layer=layer, pal=pal, flag=flag); t.xf((np.diag([1., 1., sz]), V(0, 0, 0))); m.put(t)
def limb(m, a, b, r0, r1, n, pal, flag, layer='paint', caps=False): cyl(m, a, b, r0, r1, n, layer, pal, caps, flag)
def body(q, sex='m', top='accent', obi='accent2', hem=.30, legs='skin', hat=None, hair='hair', sleeve=1., wide=1., hakama=None, arms=True, walk=True, skin='skin'):
    m = Mesh(); n = {0: 10, 1: 6, 2: 4}[q]; F = (lambda f: f if walk else 0); w = wide
    if q == 2:
        robe(m, [(.17 * w, .06), (.16 * w, .8), (.18 * w, 1.24), (.05, 1.42)], 4, top); 
        if hakama: robe(m, [(.21, .06), (.17, .98)], 4, hakama)
        ball(m, 0, 1.53, 0, .11, .13, .11, 4, 'straw' if hat == 'kasa' else hair or skin); return m
    lo = hakama or top; hh = .10 if hakama else hem; robe(m, [((.235 if hakama else .175) * w, hh), ((.215 if hakama else .178) * w, hh + .25), (.178 * w, .86), (.150 * w, 1.0)], n, lo); robe(m, [(.150 * w, .99), (.176 * w, 1.18), (.178 * w, 1.27), (.125 * w, 1.375), (.055, 1.415)], n, top)
    robe(m, [(.156 * w, .93 if sex == 'm' else .92), (.160 * w, .97), (.158 * w, 1.03 if sex == 'm' else 1.14)], n, obi)
    if q == 0: [quad(m, (sg * .012, 1.12, .128), (sg * .035, 1.12, .131), (sg * .075, 1.385, .068), (sg * .045, 1.40, .066), 'paint', 'white', n=V(0, .3, 1)) for sg in (-1, 1)]
    if sex == 'f' and q == 0: box(m, -.085, .96, -.185, .085, 1.17, -.112, 'paint', obi)
    for sg, f in ((-1, LL), (1, RL)):
        limb(m, (sg * .075, max(hh, .12) + .28, 0), (sg * .075, .05, .0), .062, .042, 6 if q == 0 else 4, legs, F(f)); box(m, sg * .075 - .04, 0, -.075, sg * .075 + .04, .055, .13, 'straw' if q == 0 else 'paint', 'straw', flag=F(f))
    if arms:
        for sg, f in ((-1, LA), (1, RA)):
            S, H = V(sg * .160 * w, 1.33, 0), V(sg * .222 * w, .92, .07); E = S + (H - S) * .80; limb(m, S, E, .062, .098 * sleeve, 7 if q == 0 else 4, top, F(f))
            if q == 0: ball(m, *(H), .036, .045, .036, 5, skin, F(f))
    limb(m, (0, 1.38, 0), (0, 1.47, .005), .045, .043, 6 if q == 0 else 4, skin, 0); ball(m, 0, 1.53, .008, .088, .112, .098, 9 if q == 0 else 5, skin)
    if hair:
        ball(m, 0, 1.555, -.016, .098, .105, .102, 9 if q == 0 else 5, hair, 0, -.25, np.pi / 2)
        if sex == 'f': ball(m, 0, 1.60, -.075, .085, .070, .070, 7 if q == 0 else 4, hair); q == 0 and [ball(m, sg * .085, 1.55, -.02, .035, .06, .06, 5, hair) for sg in (-1, 1)] and cyl(m, (-.09, 1.63, -.07), (.09, 1.65, -.07), .006, None, 4, 'metal', 'gold')
        elif q == 0: cyl(m, (0, 1.655, -.075), (0, 1.668, .03), .018, .014, 5, 'paint', hair)
    if hat == 'kasa': lathe(m, [(.30, 1.555), (.16, 1.64), (.02, 1.70)], n + 2, layer='bamboo', pal='straw')
    if hat == 'jingasa': lathe(m, [(.25, 1.575), (.14, 1.65), (.01, 1.69)], n, layer='paint', pal='black')
    return m
def swords(m, q): 
    if q < 2: cyl(m, (.13, 1.04, .13), (.26, .84, -.58), .014, .010, 4, 'paint', 'black'); cyl(m, (.13, 1.02, .16), (.21, .92, -.22), .013, .010, 4, 'paint', 'deepred')
@model('p_chonin', gait=(1, .8))
def chonin(q): return body(q, hem=.24)
@model('p_onna', gait=(1, .52))
def onna(q): return body(q, 'f', hem=.09, sleeve=1.5)
@model('p_kasa', foot=(1, 1), gait=(1, .52))
def onna_kasa(q):
    m = body(q, 'f', hem=.09, sleeve=1.5); cyl(m, (.20, 1.10, .12), (.10, 2.02, .02), .010, None, 4, 'paint', 'tea', False); lathe(m, [(.62, 1.78), (.42, 1.89), (.02, 2.02)], 14 if q == 0 else 7 if q == 1 else 5, at=(.10, 0, .02), layer='paint', pal='accent2'); return m
# who goes out after dark carries a light: a paper lantern on a short stick, held out before the right hip
LIGHT = V(.246, .865, .235), unit(V(.02, .46, .89)); TIP = LIGHT[0] + LIGHT[1] * .40
def hand_lantern(m, q):
    x, y, z = TIP; a = LIGHT[0] - LIGHT[1] * .075; y0 = y - .345; cyl(m, a, TIP, .0085, .0065, 8 if q < 0 else 4, 'paint', 'tea'); q < 1 and cyl(m, (x, y - .055, z), TIP, .0022, None, 4, 'paint', 'black')
    lathe(m, hoops(.098, .27, 21, y0) if q < 0 else [(.05, y0), (.095, y0 + .05), (.098, y0 + .135), (.095, y0 + .22), (.05, y0 + .27)], 28 if q < 0 else 8 if q == 0 else 5, at=(x, 0, z), layer='paint', pal='glow')
    q < 1 and rims(m, x, y0, z, .098, .27, 20 if q < 0 else 6); return m
@model('p_hi_chonin', foot=(.5, .5), gait=(1, .8))
def chonin_light(q): return hand_lantern(body(q, hem=.24), q)
@model('p_hi_onna', foot=(.5, .5), gait=(1, .52))
def onna_light(q): return hand_lantern(body(q, 'f', hem=.09, sleeve=1.5), q)
@model('p_samurai', gait=(1, .70))
def samurai(q):
    m = body(q, hakama='accent2', obi='white', wide=1.05); swords(m, q)
    if q == 0: [quad(m, (sg * .05, 1.06, .135), (sg * .13, 1.10, .125), (sg * .27, 1.40, .0), (sg * .06, 1.42, .05), 'paint', 'accent2', n=V(0, .5, 1)) for sg in (-1, 1)]; [quad(m, (sg * .02, 1.05, -.13), (sg * .14, 1.10, -.12), (sg * .27, 1.40, .0), (sg * .05, 1.42, -.05), 'paint', 'accent2', n=V(0, .5, -1)) for sg in (-1, 1)]
    return m
@model('p_ashigaru', foot=(.8, .8))
def ashigaru(q):
    m = body(q, top='navy', obi='black', hem=.52, legs='navy', hat='jingasa')
    if q < 2: robe(m, [(.185, .92), (.196, 1.15), (.175, 1.33)], 8 if q == 0 else 5, 'black'); robe(m, [(.225, .68), (.180, .94)], 8 if q == 0 else 5, 'deepred')
    cyl(m, (.31, .02, .10), (.31, 3.1, .10), .014, None, 4, 'paint', 'tea', False); cyl(m, (.31, 3.1, .10), (.31, 3.36, .10), .020, .002, 4, 'metal', 'white', False); return m
@model('p_botefuri', foot=(1.8, .8))
def botefuri(q):
    m = body(q, hem=.52, hat='kasa'); sweep(m, [(.10, 1.38, -.95), (.10, 1.43, 0), (.10, 1.38, .95)], [(-.02, .015), (-.02, -.015), (.02, -.015), (.02, .015)], 'beam', 'tea', closed=True)
    for z in (-.88, .88):
        lathe(m, [(.02, .40), (.20, .40), (.25, .60), (.22, .60), (.02, .52)], 9 if q == 0 else 5, at=(.10, 0, z), layer='bamboo', pal='straw'); ball(m, .10, .60, z, .18, .10, .18, 7 if q == 0 else 4, 'leafy' if z > 0 else 'daikon'); [cyl(m, (.10 + a * .22, .58, z), (.10, 1.38, z), .006, None, 3, 'straw', 'straw', False) for a in ((-1, 1) if q == 0 else ())]
    return m
@model('p_ninsoku', foot=(.8, .8))
def ninsoku(q):
    m = body(q, hem=.62, obi='white'); box(m, -.24, 1.02, -.46, .24, 1.62, -.14, 'planks', 'tea'); q == 0 and box(m, -.20, 1.62, -.42, .20, 1.84, -.18, 'straw', 'straw'); return m
@model('p_hyakusho', foot=(.8, .8))
def hyakusho(q):
    m = body(q, top='indigo', obi='straw', hem=.58, hat='kasa'); cyl(m, (.24, .78, .42), (.20, 1.52, -.48), .015, None, 4, 'beam', 'tea', False); quad(m, (.12, 1.44, -.60), (.28, 1.44, -.60), (.28, 1.58, -.47), (.12, 1.58, -.47), 'metal', 'iron', n=V(0, .7, -.7)); return m
@model('p_so', gait=(1, .6))
def so(q):
    m = body(q, top='black', obi='ochre', hem=.10, hair=None, sleeve=1.7, wide=1.06)
    if q < 2: sweep(m, [(-.17, 1.36, .02), (-.02, 1.20, .16), (.17, .98, .10)], [(-.045, .012), (.045, .012)], 'paint', 'ochre', caps=False)
    return m
@model('p_kodomo', foot=(.4, .4), gait=(.64, .95))
def kodomo(q): m = body(q, hem=.42, wide=1.15); m.xf((np.eye(3) * .64, V(0, 0, 0))); return m
@model('p_nanban')
def nanban(q):
    m = body(q, top='black', obi='gold', hem=.62, legs='white', hair='tea', wide=1.06)
    if q < 2: robe(m, [(.12, .50), (.235, .62), (.225, .84), (.16, .97)], 10 if q == 0 else 6, 'accent'); lathe(m, [(.13, 1.42), (.155, 1.44), (.06, 1.47)], 12 if q == 0 else 6, layer='paint', pal='white'); quad(m, (-.27, .55, -.20), (.27, .55, -.20), (.15, 1.38, -.10), (-.15, 1.38, -.10), 'cloth', 'accent2', sub=(3, 3), flag=30, n=V(0, .1, -1))
    lathe(m, [(.23, 1.60), (.115, 1.615), (.105, 1.80), (.01, 1.82)], 10 if q == 0 else 5, layer='paint', pal='black'); q == 0 and cyl(m, (.13, 1.0, .1), (.22, .55, -.45), .010, .006, 4, 'metal', 'white'); return m
@model('p_bateren', gait=(1, .6))
def bateren(q):
    m = body(q, top='black', obi='soot', hem=.06, legs='black', hair='tea', wide=1.04)
    if q < 2: lathe(m, [(.062, 1.405), (.060, 1.445)], 10 if q == 0 else 5, layer='paint', pal='white'); quad(m, (-.26, .42, -.24), (.26, .42, -.24), (.15, 1.38, -.10), (-.15, 1.38, -.10), 'cloth', 'soot', sub=(3, 3), flag=30, n=V(0, .1, -1))
    lathe(m, [(.21, 1.605), (.110, 1.615), (.092, 1.675), (.01, 1.69)], 10 if q == 0 else 5, layer='paint', pal='black'); return m
@model('p_min', gait=(1, .6))
def ming(q): m = body(q, top='accent', obi='gold', hem=.07, sleeve=1.6, wide=1.04, hair='hair'); lathe(m, [(.105, 1.60), (.108, 1.70), (.085, 1.74), (.01, 1.745)], 8 if q == 0 else 5, layer='paint', pal='black', sq=5); return m
@model('p_joseon', gait=(1, .6))
def joseon(q): m = body(q, top='white', obi='accent', hem=.08, sleeve=1.6, wide=1.08); lathe(m, [(.27, 1.615), (.105, 1.625), (.085, 1.80), (.01, 1.81)], 12 if q == 0 else 6, layer='paint', pal='black'); return m
HANDS = ((-.075, 1.165, .335), (.075, 1.165, .335))
def rider(near, trousers='accent2', back=False, lean=0., **k):
    """somebody in the saddle; far away they are folded down from this one (pack.py, thinned)"""
    m = H.horse(-1, ridden=True, **k); r = near(); back and H.horo(r, -1); F.blades(r); m.put(H.mount(r, lean)); l = Mesh(); H.seat(l, trousers); m.put(H.mount(l)); [H.stirrup(m, s, V(s * .236, 1.19, .03), V(s * .326, .765, .105)) for s in (-1, 1)]; return m

# ---------------------------------------------------------------- the same people for a camera a few steps away
import figures as F
# the ways a crowd wears its hair, and how many of a hundred wear each
MEN = dict(styles=(F.ichomage, F.tabusa, F.chasen, F.rough)); SWORDS = dict(styles=(F.chasen, F.tabusa, F.ichomage)); HANDS_ = dict(styles=(F.rough, F.ichomage)); PORTERS = dict(styles=(F.tabusa, F.ichomage)); SEA = dict(styles=(F.tabusa, F.rough)); WOMEN = dict(styles=(F.taregami, F.kushimaki, F.girl, F.nihongami, F.marumage, F.anesan)); KIDS = dict(styles=(F.kappa, F.wakashu, F.chonko, F.momoware))
SHARE = {F.ichomage: (.46, .22, .14, .18), F.chasen: (.40, .24, .36), F.rough: (.56, .44), F.tabusa: (.42, .58), F.taregami: (.26, .15, .20, .15, .12, .12), F.kappa: (.20, .38, .24, .18)}
CLASPED = (((-.050, .985, .182), (.93, -.30, .10), (-.25, .42, 1.), .34), ((.052, .998, .194), (-.93, -.32, .10), (.25, .42, 1.), .34))      # one hand laid over the other, as a woman stands
DEMURE = tuple((*h, (s * .55, -.50, -.65)) for h, s in zip(CLASPED, (-1, 1)))      # the same with her elbows kept to her sides
STOLE = lambda th, y: np.min([F.Ro.under(q, w, .013)(th, y) for q, w in [([(s * .30, 1.02), (s * .52, 1.13), (s * .78, 1.25), (s * 1.02, 1.36), (s * 1.6, 1.41), (s * 2.3, 1.36), (s * 2.6, 1.22), (s * 2.85, 1.04)], .062) for s in (-1, 1)] + [([(np.pi, 1.03), (np.pi, 1.40)], .13)]], 0)        # what lies under a stiff sleeveless jacket
def mantle(m, X, N, UV, pal, lining, t=.008):
    """a cloak of one piece with its lining, and the hem that joins the two"""
    I = X - N * t; grid(m, X, N, UV, 'paint', pal); grid(m, I, -N, UV, 'paint', lining)
    for o, i, w in ((X[:, 0], I[:, 0], X[:, 0] - X[:, 1]), (X[:, -1], I[:, -1], X[:, -1] - X[:, -2]), (X[-1], I[-1], X[-1] - X[-2])): w = unit(w); q = np.stack([o, i]); f = np.cross(o[1] - o[0], i[0] - o[0]) @ w[0]; q = q if f > 0 else q[:, ::-1]; w = w if f > 0 else w[::-1]; grid(m, q, np.stack([w, w]), np.stack([q[..., 1], q[..., 0] + q[..., 2]], -1) * .4, 'paint', pal)
def hero(name):
    def deco(f): MODELS[name]['near'] = f; return f
    return deco
@hero('p_chonin')
def _(): return F.person(hem=.17, seed=4, **MEN)
@hero('p_onna')
def _(): return F.person('f', hem=.065, sleeve=1.75, wide=.92, tabi='white', seed=34, hold=DEMURE, **WOMEN)
@hero('p_kasa')
def _():
    m = F.person('f', hem=.065, sleeve=1.75, wide=.90, tabi='white', seed=5, **WOMEN, hold=(None, (*F.grip((.158, 1.130, .200), (-.06, 1, -.16), (.30, 0, .95), 1, .0085), (.42, -.60, -.62)))); a, b = V(.165, 1.02, .218), V(.100, 2.06, .050); cyl(m, a, b, .0085, None, 8, 'paint', 'tea'); d = unit(b - a); t = Mesh(); F.paper(t, [(.64, -.262), (.50, -.185), (.32, -.105), (.14, -.040), (.02, -.005)], ('accent2', 'cream', 'accent2', 'accent2'), runner=-.30)
    lathe(t, [(.010, -.325), (.021, -.318), (.021, -.284), (.010, -.278)], 12, layer='paint', pal='black'); cyl(t, (0, -.01, 0), (0, .035, 0), .020, .012, 10, 'paint', 'black'); x = unit(np.cross(d, V(0, 0, 1))); t.xf((np.stack([x, d, np.cross(x, d)], 1), b)); m.put(t); return m
def lantern_hand(elbow=(.45, -.62, -.60)): return (*F.grip(LIGHT[0], LIGHT[1], (.10, -.86, .50), 1, .0085), elbow)
@hero('p_hi_chonin')
def _(): return hand_lantern(F.person(hem=.17, seed=47, **MEN, hold=(None, lantern_hand())), -1)
@hero('p_hi_onna')
def _(): return hand_lantern(F.person('f', hem=.065, sleeve=1.75, wide=.91, tabi='white', seed=48, **WOMEN, hold=(None, lantern_hand((.42, -.60, -.62)))), -1)
@hero('p_samurai')
def _(): m = F.person(hakama='accent2', obi='white', wide=1.03, tabi='white', sleeve=1.25, seed=6, press=STOLE, **SWORDS); F.wings(m); F.blades(m); return m
@hero('p_ashigaru')
def _():
    m = F.person(top='navy', obi='black', hem=.56, legs='navy', hat='jingasa', style='work', skin='skin', seed=7, hold=(None, F.grip((.290, 1.130, .270), (0, 1, 0), (.42, 0, .90), 1, .0135)), press=lambda th, y: .009 + .2 * F.sst(1.345, 1.41, y) + .2 * F.sst(.93, .86, y) + .25 * F.sst(1.17, 1.27, y) * F.bell(np.abs((th + np.pi) % (2 * np.pi) - np.pi) - 1.57, .42)); D = F.Loft([(.93, 0, .002, .172, .134, 2.3), (1.05, 0, .006, .180, .140, 2.3), (1.18, 0, .012, .190, .150, 2.3), (1.28, 0, .010, .182, .138, 2.3), (1.36, 0, .002, .160, .108, 2.3)]); LAC = 118      # LAC: lacquer, folk.js
    # the breastplate: six plates lapped upward, cut out for the neck and the arms, its edge rolled
    th = np.linspace(0, 2 * np.pi, 73); d_ = np.abs((th + np.pi) % (2 * np.pi) - np.pi); top_ = np.interp(d_, [0, .28, .55, .85, 1.25, 1.75, 2.2, 2.55, np.pi], [1.292, 1.306, 1.345, 1.322, 1.248, 1.246, 1.318, 1.350, 1.342]); q = np.sort(np.concatenate([np.linspace(0, 1, 8), np.linspace(0, 1, 8)[1:-1] - .012, np.linspace(0, 1, 8)[:-1] + .075])); Y0 = .955 + .400 * q[:, None] - .010 * (1 - np.cos(d_))[None] * F.sst(0, .3, q)[:, None]; Y = np.minimum(Y0, top_[None]); lap = .0062 * (1 - (q * 7 + 1e-6) % 1.) ** .7; TH = np.repeat(th[None], len(q), 0); X = D.pos(TH, Y, .014 + np.where(Y0 > top_[None], .0015, lap[:, None])); N = D.nrm(TH, Y); N = unit(N + V(0, 1, 0) * (np.where((q * 7 + 1e-6) % 1. < .2, -.55, .12))[:, None, None]); grid(m, X, N, np.stack([TH * .16, -Y], -1), 'paint', 'black', LAC); F.tube(m, X[-1], [.0055] * 73, [.0055] * 73, 'black', LAC, n=8, rows=73, close=False)
    F.crest(m, D.pos(0, 1.205, .0205), V(0, .05, 1), .036, 'gold')
    for s in (-1, 1): F.LAST['T'].band(m, [(s * .58, 1.322), (s * .78, 1.360), (s * 1.12, 1.385), (s * 1.60, 1.392), (s * 2.08, 1.383), (s * 2.40, 1.352), (s * 2.55, 1.318)], .044, 'black', .0225, LAC, n=26, prof=F.STRIP, flat=True); F.blob(m, D.pos(s * .56, 1.318, .024), (.010, .010, .007), 'gold', n=10)
    F.girdle(m, D, False, 'white', .946, .988, 0., .0262)      # over the lowest plates, whose laps stand out by .0202
    # the skirt of plates hangs by cords below it
    for i in range(7):
        a = i / 7 * 2 * np.pi; h_ = .36
        for c in (-.25, -.09, .09, .25): p, r = D.pos(a + c, .955, .016), D.pos(a + c, .915, .024); cyl(m, p, r, .0042, None, 6, 'paint', 'deepred')
        for j in range(4): u = np.linspace(-h_, h_, 11) * (.90 + .035 * j); v = np.array([0, .10, .9, 1.]); y = .918 - j * .050 - v * .056; o = .020 + j * .0105 + .0060 * v + np.array([-.004, 0, 0, -.003]); X = np.stack([D.pos(a + u, .93, o_) * V(1, 0, 1) + V(0, y_, 0) for y_, o_ in zip(y, o)]); N = D.nrm(a + u, .93)[None] + V(0, 1, 0) * np.array([.7, .1, .05, -.6])[:, None, None]; grid(m, X, unit(N), np.stack([np.repeat(u[None] * .17, 4, 0), np.repeat(-y[:, None], 11, 1)], -1), 'paint', 'black' if j < 3 else 'deepred', LAC); grid(m, X - D.nrm(a + u, .93)[None] * .003, -D.nrm(a + u, .93)[None] + 0 * X, X[..., :2], 'paint', 'black')
    x_, z_ = .290, .270; cyl(m, (x_, .02, z_), (x_, 3.1, z_), .0135, None, 10, 'paint', 'tea', False); cyl(m, (x_, 2.98, z_), (x_, 3.12, z_), .018, None, 10, 'paint', 'deepred'); cyl(m, (x_, 3.12, z_), (x_, 3.38, z_), .017, .002, 6, 'metal', 'white', False); return m
POLE = lambda z: V(.190 + .062 * z, 1.408 - .050 * (z / .97) ** 2, z)      # where a carrying pole runs: over the point of the shoulder, its front end swung a little outward, clear of the face
def pole(m, z0, z1): z = np.linspace(z0, z1, 25); q = (z / max(abs(z0), abs(z1))) ** 2; F.pipe(m, np.stack([POLE(v) for v in z]), np.repeat(V(1, 0, 0)[None], 25, 0), np.repeat(V(0, 1, 0)[None], 25, 0), .027 - .009 * q, .017 - .005 * q, 'kage', n=14)
def slung(m, at, a, b, rim):
    """a load hung from a pole whose half thickness at this place is a by b: a straw cord wound twice round the pole and knotted under it, from there one cord to each point of the rim. Seen from afar the cords are drawn thicker (pack.py, bold), or they would come and go in dots"""
    t = np.linspace(0, 4 * np.pi, 27); H.rope(m, np.stack([at[0] + (a + .0050) * np.sin(t), at[1] + (b + .0050) * np.cos(t), at[2] - .0065 + .0130 * t / t[-1]], 1), .0056, 'straw', n=6, k=27); k = at - V(0, b + .019, 0); F.blob(m, k, (.0125, .0120, .0110), 'straw', H.CORD, n=9); m.bold = getattr(m, 'bold', None) or Mesh()
    for p in rim: H.rope(m, [k, k + (p - k) * .5 + V(0, -.004, 0), p], .0058, 'straw', n=6, k=5); F.blob(m, p, (.0110, .0085, .0110), 'straw', H.CORD, n=7); cyl(m.bold, p, k, .0085, .0080, 6, 'cloth', 'straw', False)
def carrier(m):
    """a frame of poles carried on the back by two plaited straps, and what is lashed to it: a basket, a rolled mat"""
    for s in (-1, 1): F.tube(m, [(s * .150, .90, -.170), (s * .140, 1.20, -.165), (s * .110, 1.60, -.175), (s * .100, 1.78, -.190)], [.013] * 4, [.013] * 4, 'tea', n=9, rows=12, close=False); cyl(m, (s * .150, .915, -.165), (s * .150, .880, -.330), .011, None, 8, 'paint', 'tea')
    for y, w in ((.95, .165), (1.16, .158), (1.40, .142), (1.60, .128)): cyl(m, (-w, y, -.172), (w, y, -.172), .009, None, 8, 'paint', 'tea')
    lathe(m, [(.004, .905), (.150, .905), (.172, 1.02), (.186, 1.20), (.190, 1.36), (.196, 1.372), (.196, 1.390), (.184, 1.392), (.176, 1.340)], 36, at=(0, 0, -.335), layer='bamboo', pal='kinu'); r = np.random.RandomState(4)
    for i in range(22): a, q = r.rand() * 6.28, .150 * np.sqrt(r.rand()); F.blob(m, (q * np.cos(a), 1.372 + .035 * r.rand() + .05 * (1 - (q / .15) ** 2), -.335 + q * np.sin(a)), (.038, .031, .046), ('kuri', 'tea', 'kage', 'bronze')[i % 4], n=9)
    F.tube(m, [(-.250, 1.60, -.245), (0, 1.603, -.245), (.250, 1.60, -.245)], [.058, .062, .058], [.058, .062, .058], 'straw', n=22, rows=9, close=False); [F.blob(m, (s * .250, 1.60, -.245), (.004, .057, .057), 'tea', n=16) for s in (-1, 1)]; a = np.linspace(0, 2 * np.pi, 21)
    for x in (-.15, .15): F.tube(m, np.stack([0 * a + x, 1.60 + .064 * np.cos(a), -.245 + .064 * np.sin(a)], 1), [.006] * 21, [.006] * 21, 'white', n=6, rows=21, close=False)
    T = F.LAST['T']
    for s in (-1, 1): T.band(m, [(s * 2.52, 1.10), (s * 1.95, 1.09), (s * 1.30, 1.16), (s * .82, 1.27), (s * .74, 1.36), (s * .98, 1.402), (s * 1.6, 1.412), (s * 2.15, 1.402), (s * 2.50, 1.36)], .034, 'straw', .0235, n=48, prof=F.STRIP, flat=True)
@hero('p_botefuri')
def _():
    m = F.person(hem=.50, hat='kasa', style='work', seed=9, hold=(None, F.grip(POLE(.262), (-.06, .05, -1), (-.30, .95, 0), 1, .0165, 1.14))); pole(m, -.97, .97)
    for z in (-.90, .90):
        lathe(m, [(.02, .395), (.195, .40), (.215, .46), (.245, .58), (.250, .602), (.236, .604), (.215, .56)], 28, at=(POLE(z)[0], 0, z), layer='bamboo', pal='straw'); x_, y_, _ = POLE(z); slung(m, V(x_, y_, z), .0193, .0127, [V(x_ + a * .240, .603, z + b * .240) for a, b in ((.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7))])
        r = np.random.RandomState(3 if z > 0 else 5)
        for i in range(15): a, q = r.rand() * 6.28, .17 * np.sqrt(r.rand()); F.blob(m, (x_ + q * np.cos(a), .60 + .045 * r.rand(), z + q * np.sin(a)), (.045, .040, .045) if z > 0 else (.026, .030, .085), ('leafy', 'moss', 'green')[i % 3] if z > 0 else 'daikon', n=8)
    return m
@hero('p_ninsoku')
def _():
    m = F.person(hem=.56, obi='white', style='work', bandana='navy', seed=10, wide=1.055, **PORTERS); carrier(m); return m
@hero('p_hyakusho')
def _():
    a, b = V(.216, 1.235, .52), V(.158, 1.600, -.56); d = unit(b - a); m = F.person(top='indigo', obi='straw', hem=.50, legs='navy', hat='kasa', style='work', seed=11, wide=.965, hold=(None, F.grip(a + d * .275, d, (-.30, .95, 0), 1, .0145, 1.05)))
    F.pipe(m, a + d * np.linspace(0, 1.18, 9)[:, None], np.repeat(V(1, 0, 0)[None], 9, 0), np.repeat(V(0, 1, 0)[None], 9, 0), [.0150] * 9, [.0135] * 9, 'tea', n=12, layer='beam'); u, v = np.meshgrid(np.linspace(-1, 1, 7), np.linspace(0, 1, 6)); e = a + d * 1.13
    X = e + np.stack([u * .070 * (1 - .10 * v), .030 - .200 * v, -.004 - .030 * v - .030 * v ** 2 + .006 * u ** 2], -1); N = unit(np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0))); N = np.where(N[..., 2:].mean() > 0, -N, N); [grid(m, X - N * o, N * s, np.stack([u, v], -1) * .1, 'metal', 'iron') for o, s in ((0, 1), (.005, -1))]; box(m, e[0] - .030, e[1] - .034, e[2] - .012, e[0] + .030, e[1] + .034, e[2] + .012, 'beam', 'tea'); return m
KESA = [(1.60, 1.372), (1.20, 1.350), (.70, 1.27), (.20, 1.17), (-.35, 1.07), (-.95, 1.01), (-1.6, .985)]; KESB = [(1.50, 1.372), (1.95, 1.345), (2.5, 1.25), (3.1, 1.14), (3.7, 1.05), (4.4, .99), (4.75, .985)]      # a monk's stole, over the left shoulder and round under the right arm
@hero('p_so')
def _():
    m = F.person(top='black', obi='ochre', hem=.10, hair=None, sleeve=1.9, wide=1.04, tabi='white', seed=12, press=lambda th, y: np.minimum(F.Ro.under(KESA, .070, .016)(th, y), F.Ro.under(KESB, .070, .016)(th, y))); at = F.stole(m, 'ochre', 'tea'); q = np.linspace(0, 2 * np.pi, 25); t0 = .74; p0 = at(np.array(t0), np.array(0.), .007); ax = unit(at(np.array(t0 + .1), np.array(0.)) - at(np.array(t0 - .1), np.array(0.))), unit(at(np.array(t0), np.array(.3)) - at(np.array(t0), np.array(-.3))); F.tube(m, p0 + ax[0] * (np.cos(q) * .026)[:, None] + ax[1] * (np.sin(q) * .026)[:, None], [.0042] * 25, [.0042] * 25, 'gold', n=8, rows=25, close=False)
    for i in range(16): a = i / 16 * 2 * np.pi; F.blob(m, (-.226 + .030 * np.cos(a) * .4, .705 - .060 * np.sin(a), .068 + .045 * np.cos(a)), (.0085, .0085, .0085), 'hulldark', n=6)
    return m
@hero('p_kodomo')
def _(): m = F.person(hem=.42, **KIDS, wide=.90, hs=F.HS['k'], who='k', seed=13); m.xf((np.eye(3) * .64, V(0, 0, 0))); return m
@hero('p_nanban')
def _():
    m = F.person(top='black', obi='gold', hem=.70, legs='white', hair='hulldark', style='western', wide=1.02, tabi='black', sole='black', seed=14, robe=False); F.coat(m, 'black', .92); th = np.linspace(0, 2 * np.pi, 97)
    P = F.Loft([(.50, 0, 0, .150, .110, 2.2), (.56, 0, 0, .222, .166, 2.3), (.68, 0, 0, .250, .190, 2.4), (.82, 0, 0, .236, .176, 2.4), (.94, 0, 0, .172, .130, 2.4), (1.0, 0, 0, .158, .118, 2.4)], lambda a, y: .010 * np.abs(np.sin(a * 11)) * F.sst(.98, .86, y) - .05 * F.bell(((a + np.pi) % (2 * np.pi)) - np.pi, .07) * F.sst(.80, .60, y)); P.skin(m, np.linspace(1.0, .50, 11), 'accent', n=96)
    for i in range(16): a = (i + .5) / 16 * 2 * np.pi; P.band(m, [(a, .93), (a, .82), (a, .68), (a, .57)], .014, 'gold', .010, n=9)
    th = np.linspace(0, 2 * np.pi, 26 * 14 + 1); K = np.linspace(0, 1, 5)[:, None]; r = .060 + .076 * K; w = np.sin(26 * th); t = th - .030 * np.sin(52 * th) * K          # a starched ruff: 26 folds, each leaning over the next like the strokes of an 8
    R = np.stack([r * np.sin(t), 1.404 - .018 * np.cos(t) * K + .030 * np.sin(t) ** 2 * K + (.004 + .015 * K) * w, r * np.cos(t) + .006], -1); n = unit(np.cross(np.gradient(R, axis=1), np.gradient(R, axis=0))); n = n if n[..., 1].mean() > 0 else -n; [grid(m, R + n * d, n * d / .0008, R[..., [0, 2]], 'paint', 'white') for d in (.0008, -.0008)]; [F.blob(m, F.Loft([(1.0, 0, 0, .152, .112, 2.4), (1.36, 0, 0, .165, .110, 2.4)]).pos(0, y, .012 + .008 * F.bell(y - 1.2, .1)), (.0075, .0075, .005), 'gold', 118, n=8) for y in np.linspace(1.04, 1.36, 8)]
    u, v = np.meshgrid(np.linspace(-1, 1, 65), np.linspace(0, 1, 17)); a = np.pi - u * (1.30 - .22 * v); r = .135 + .200 * v ** .8 + (.030 * v ** .7 + .006) * F.crease(u * 17 + .9 * np.sin(u * 7 + v * 1.5)); X = np.stack([(r + .055 * (1 - v)) * np.sin(a), 1.405 - .035 * u * u * (1 - v) - v * .86, (r - .025) * np.cos(a) - .018], -1); N = unit(np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0))); N = np.where((N * np.stack([np.sin(a), 0 * a, np.cos(a)], -1)).sum(-1).mean() < 0, -N, N); fl = 0; mantle(m, X, N, np.stack([u, -v], -1) * .4, 'accent2', 'deepred')
    @F.on_head
    def hat(m): lathe(m, [(.225, 1.606), (.222, 1.614), (.120, 1.606), (.112, 1.640), (.106, 1.745), (.098, 1.790), (.070, 1.812), (.004, 1.816)], 36, layer='cloth', pal='black'); lathe(m, [(.004, 1.600), (.225, 1.606)], 36, layer='cloth', pal='black'); lathe(m, [(.1155, 1.612), (.1165, 1.622), (.1125, 1.650), (.1110, 1.652)], 32, layer='paint', pal='gold'); F.tube(m, [(-.108, 1.635, .02), (-.135, 1.74, -.03), (-.120, 1.80, -.12), (-.08, 1.775, -.21)], [.006, .010, .010, .004], [.016, .034, .030, .006], 'white', n=10, rows=14, close=False)
    hat(m)
    a, b = V(.128, .985, .150), V(.225, .585, -.520); cyl(m, a, b, .0085, .0045, 8, 'metal', 'iron'); d = unit(a - b); cyl(m, a, a + d * .11, .008, None, 8, 'metal', 'gold'); th = np.linspace(0, np.pi, 11); [F.tube(m, [a + d * .11 * (1 - np.cos(q)) / 2 + V(s * .045 * np.sin(q), -.045 * np.sin(q), 0) for q in th], [.0035] * 11, [.0035] * 11, 'gold', n=6, rows=11, close=False) for s in (-1, .4)]; return m
@hero('p_bateren')
def _():
    """a father of the Society: a black cassock buttoned from the neck to the hem, a sash, a mantle over the shoulders, a flat broad hat"""
    m = F.person(top='black', obi='soot', hem=.05, legs='black', hair='hulldark', style='western', wide=1.0, tabi='black', sole='black', seed=18, robe=False, hold=CLASPED); F.coat(m, 'black', .92, 'black', .84); d = lambda a, c: ((a - c + np.pi) % (2 * np.pi)) - np.pi
    fold = lambda a, y: (.013 * F.crease(8 * a + .5 * np.sin(3 * a)) + .006 * np.sin(5 * a + 1.3)) * F.sst(.96, .30, y) - .004 * F.bell(d(a, 0.), .05) * F.sst(1.02, .96, y)
    P = F.Loft([(.045, 0, .010, .262, .232, 2.1), (.30, 0, .006, .236, .206, 2.1), (.62, 0, .002, .208, .172, 2.2), (.84, 0, 0, .186, .146, 2.3), (.955, 0, 0, .164, .125, 2.4), (1.02, 0, 0, .158, .119, 2.4)], fold); P.skin(m, np.linspace(1.02, .046, 40), 'black', n=112)
    [P.band(m, [(a, y) for a in np.linspace(-np.pi, np.pi, 33)], .050, 'soot', .010 + .003 * (i % 2), n=72) for i, y in enumerate((.942, .982))]; [F.tube(m, [P.pos(.62 + s * .05, .955, .018), P.pos(.66 + s * .09, .80, .024), P.pos(.66 + s * .10, .60, .020), P.pos(.65 + s * .12, .47, .022)], [.026, .028, .030, .033], [.004] * 4, 'soot', n=10, rows=14) for s in (0, 1)]
    B = F.Loft([(1.0, 0, 0, .152, .112, 2.4), (1.36, 0, 0, .165, .110, 2.4)]); o = lambda y: .0165 + .0085 * F.bell(y - 1.2, .1); w_ = np.linspace(1.004, 1.398, 15); B.band(m, [(0, y) for y in w_], .066, 'black', [o(y) for y in w_], 118, n=56, prof=F.STRIP, flat=True); [F.blob(m, B.pos(0, y, o(y) + .0028), (.0052, .0052, .0040), 'soot', 118, n=8) for y in np.linspace(1.03, 1.37, 11)];      # the two fronts meet under a strip that runs down with the buttons
    [F.blob(m, P.pos(0, y, .001), (.0052, .0052, .0040), 'soot', n=8) for y in np.linspace(.40, .90, 16)]
    lathe(m, [(.0640, 1.398), (.0625, 1.412), (.0610, 1.440), (.0590, 1.441)], 40, at=(0, 0, .004), layer='cloth', pal='black'); lathe(m, [(.0600, 1.436), (.0592, 1.450), (.0570, 1.450)], 40, at=(0, 0, .004), layer='paint', pal='white')
    u, v = np.meshgrid(np.linspace(-1, 1, 73), np.linspace(0, 1, 19)); a = np.pi - u * (1.78 - .20 * v); r = .092 + .118 * np.minimum(1, v * 9) ** .6 + .085 * v + (.020 * v ** .8) * F.crease(u * 15 + .8 * np.sin(u * 6 + v)); X = np.stack([r * np.sin(a) * (1.02 - .10 * v), 1.418 - .040 * np.minimum(1, v * 9) - .010 * np.abs(np.sin(a)) - v * 1.02, r * .86 * np.cos(a) - .012 - .030 * v], -1)
    N = unit(np.cross(np.gradient(X, axis=1), np.gradient(X, axis=0))); N = np.where((N * np.stack([np.sin(a), 0 * a, np.cos(a)], -1)).sum(-1).mean() < 0, -N, N); mantle(m, X, N, np.stack([u, -v], -1) * .4, 'aoge', 'black')
    q = np.linspace(-1, 1, 29); y_ = 1.375 - .165 * (1 - np.abs(q) ** 1.5); F.tube(m, [B.pos(s * .92 * (1 - .15 * abs(s)), y, .016 + (o(y) - .0092) * F.sst(.42, .28, abs(s))) for s, y in zip(q, y_)], [.0026] * 29, [.0026] * 29, 'gold', 118, n=6, rows=72, close=False); c = B.pos(0, 1.175, .0335)      # the cord goes over the strip, and the cross hangs from it
    box(m, c[0] - .0065, c[1] - .044, c[2] - .004, c[0] + .0065, c[1] + .034, c[2] + .004, 'metal', 'gold', flag=118); box(m, c[0] - .0255, c[1] + .004, c[2] - .0045, c[0] + .0255, c[1] + .017, c[2] + .0045, 'metal', 'gold', flag=118)
    @F.on_head
    def hat(m): lathe(m, [(.206, 1.608), (.204, 1.615), (.118, 1.609), (.109, 1.632), (.101, 1.664), (.082, 1.684), (.045, 1.692), (.004, 1.693)], 40, layer='cloth', pal='black'); lathe(m, [(.004, 1.602), (.206, 1.608)], 40, layer='cloth', pal='black'); lathe(m, [(.1165, 1.611), (.1170, 1.620), (.1120, 1.636), (.1100, 1.638)], 36, layer='paint', pal='soot')
    hat(m); return m
@hero('p_min')
def _():
    m = F.person(top='accent', obi='gold', hem=.07, sleeve=2.1, wide=1.02, style='scholar', tabi='black', sole='white', lining='white', collar='accent2', seed=15); F.on_head(lambda m: scholar_cap(m))(m); return m
def scholar_cap(m):
    lathe(m, [(.099, 1.585), (.101, 1.602), (.108, 1.705), (.104, 1.745), (.004, 1.748)], 28, at=(0, 0, .006), layer='cloth', pal='black', sq=6); F.blob(m, (0, 1.632, .112), (.016, .016, .005), 'green', n=12); [F.tube(m, [(s * .03, 1.61, -.105), (s * .045, 1.52, -.125), (s * .050, 1.36, -.135)], [.011] * 3, [.002] * 3, 'black', n=6, rows=8, close=False) for s in (-1, 1)]
def gat(m):
    """the wide horsehair hat, its cord hanging below the chin"""
    lathe(m, [(.285, 1.592), (.283, 1.597), (.110, 1.606), (.104, 1.625), (.090, 1.745), (.086, 1.772), (.004, 1.776)], 40, layer='cloth', pal='black'); lathe(m, [(.004, 1.590), (.285, 1.592)], 40, layer='cloth', pal='black'); [F.tube(m, [(s * .085, 1.590, .020), (s * .098, 1.46, .045), (s * .070, 1.30, .125), (0, 1.235, .140)], [.0045] * 4, [.0045] * 4, 'persim', n=6, rows=18, close=False) for s in (-1, 1)]
@hero('p_joseon')
def _():
    m = F.person(top='white', obi='accent', hem=.08, sleeve=1.9, wide=1.05, style='scholar', tabi='white', sole='black', lining='white', seed=16); F.on_head(gat)(m); B = F.Loft([(.95, 0, 0, .165, .125, 2.4), (1.18, 0, .004, .180, .124, 2.5), (1.30, 0, .001, .186, .116, 2.6)]); [B.band(m, [(.10 + q, 1.235), (.16 + q * 2, 1.12), (.14 + q * 2.4, .98)], .026, 'accent', .012, n=10) for q in (0, .10)]; return m

# ---------------------------------------------------------------- the lord and the lady of the castle, courtiers, shopkeepers, and people sitting on mats
def far(name, foot=(.6, .6), **k):
    """register somebody whose distant shapes come from body()"""
    kw = k.pop('kw'); MODELS[name] = dict(fn=lambda q: body(q, **kw), foot=foot, aosc=.12, person=1, **k)
far('p_tono', gait=(1, .72), kw=dict(top='accent', obi='white', hakama='accent2', wide=1.08))
@hero('p_tono')
def _():
    m = F.person(top='accent', obi='white', hakama='accent2', wide=1.02, tabi='white', sleeve=1.35, seed=21, styles=(F.chasen,), jacket=.60); F.haori(m, 'accent', armed=True, seed=5); F.blades(m, True); return m
far('p_umi', gait=(1, .74), kw=dict(top='cream', obi='white', hakama='accent2', wide=1.10))
@hero('p_umi')
def _():
    """a captain of the inland sea: a sleeveless surcoat, open over a plain robe, and two swords"""
    m = F.person(top='cream', obi='white', hakama='accent2', wide=1.05, tabi='navy', sleeve=1.20, seed=33, jacket=.64, vest=True, **SEA); F.haori(m, 'accent', hem=.64, marks=False, armed=True, vest=True, seed=12); F.blades(m); return m
far('p_hime', gait=(1, .62), kw=dict(sex='f', hem=.07, sleeve=1.8))
@hero('p_hime')
def _():
    m = F.person('f', hem=.06, sleeve=2.3, tabi='white', seed=7, style='long', obi='accent2', hold=CLASPED, drop=dict(steps=220, crisp=.12, lead=.12)); F.long_hair(m); return m
far('p_kuge', gait=(1, .62), kw=dict(top='accent', obi='accent', hakama='accent2', sleeve=1.9, wide=1.08))
def tablet(m):
    """what a courtier carries upright before him: a slip of pale wood, broader and rounded at the top"""
    v = np.array([0, .3, .6, .9, .96, .99, 1.]); w = np.array([.0165, .0185, .0215, .0240, .0215, .0140, .0010]); y = .955 + .385 * v; z = .2675 - .0385 * v + .006 * v * v; u = np.linspace(-1, 1, 5); X = np.stack([u[None] * w[:, None], np.repeat(y[:, None], 5, 1), np.repeat(z[:, None], 5, 1)], -1); n = V(0, .10, 1); [grid(m, X + V(0, 0, s * .0028), n * s, X[..., :2], 'paint', 'cream') for s in (1, -1)]; [grid(m, np.stack([X[:, i] + V(0, 0, .0028), X[:, i] - V(0, 0, .0028)], 1), V(s, 0, 0), np.stack([np.repeat(y[:, None], 2, 1), np.zeros((7, 2)) + [0, .0056]], -1), 'paint', 'straw') for i, s in ((0, -1), (-1, 1))]
def court(m):
    """the strings that hold the great sleeves and the skirts of a hunting robe"""
    X, N = F.wrapped(np.repeat(np.array([[-.20], [-.14], [.14], [.20]]), 9, 1).T, np.repeat(np.linspace(.975, .72, 9)[:, None], 4, 1), .006, 0); [F.tube(m, X[:, i], [.012] * 9, [.004] * 9, 'accent2', n=8, rows=12, close=False) for i in (1, 2)]; F.blob(m, X[0, 1:3].mean(0) + V(0, .012, .010), (.034, .022, .014), 'accent2', n=12)
COURT = dict(neck='round', over=True, hem=.52, collar='white', hold=((-.085, 1.02, .235), (.085, 1.02, .235)), tabi='white', style='court')
@hero('p_kuge')
def _():
    m = F.person(top='accent', obi='accent2', hakama='accent2', sleeve=2.7, wide=1.03, seed=29, drop=dict(steps=300, crisp=.2, lead=.2, pull=(0, 0, -3, 135)), **{**COURT, 'hold': (F.grip((0, 1.062, .258), (0, 1, -.10), (.70, 0, .72), -1, .0125, 1.10), F.grip((0, 1.016, .262), (0, 1, -.10), (-.74, 0, .68), 1, .0190, 1.02))}); court(m); F.eboshi(m); tablet(m); return m
# the three of the stage
far('p_ara', gait=(1, .80), kw=dict(top='accent', obi='gold', hakama='accent2', sleeve=2.2, wide=1.16, skin='white'))
@hero('p_ara')
def _():
    m = F.person(top='accent', obi='gold', hakama='accent2', sleeve=2.9, wide=1.13, who='a', tabi='white', legs='accent2', lining='red', style='wild', seed=61); F.wild(m); F.blades(m)
    for s in (-1, 1): F.rope(m, [(s * .155, 1.02, .100), (s * .150, 1.24, .150), (s * .150, 1.405, .075), (s * .125, 1.430, -.040), (s * .060, 1.330, -.150), (0, 1.245, -.170), (s * .150, 1.345, -.205), (s * .310, 1.500, -.200), (s * .395, 1.470, -.190), (s * .350, 1.330, -.185), (s * .180, 1.215, -.185), (0, 1.215, -.180)], .024, rows=110, turns=26)
    blob = F.blob; blob(m, (0, 1.235, -.185), (.050, .042, .030), 'plum', n=16); return m
far('p_aka', gait=(1, .5), kw=dict(sex='f', obi='gold', hem=.05, sleeve=2.6, skin='white'))
@hero('p_aka')
def _(): m = F.person('f', obi='gold', hem=.04, sleeve=2.9, who='c', tabi='white', lining='white', seed=62); F.flowers(m); return m
far('p_aku', gait=(1, .62), kw=dict(top='accent', obi='gold', hakama='accent2', sleeve=2.2, wide=1.12, skin='white'))
@hero('p_aku')
def _():
    m = F.person(top='accent', obi='gold', hakama='accent2', sleeve=2.9, wide=1.06, who='b', seed=63, **{**COURT, 'collar': 'gold'}); court(m); F.long_hair(m, wide=.125, veil=False); F.crown(m); [F.tube(m, [(s * .076, 1.545, .008), (s * .088, 1.488, .036), (s * .098, 1.438, .084), (s * .104, 1.385, .126), (s * .104, 1.29, .152), (s * .098, 1.17, .164), (s * .088, 1.05, .168)], [.013, .018, .021, .021, .019, .014, .003], [.009, .010, .010, .010, .009, .007, .002], 'hair', n=14, rows=30, close=False, strand=True) for s in (-1, 1)]; box(m, -.018, 1.02, .262, .018, 1.38, .268, 'paint', 'cream'); return m
far('p_shonin', gait=(1, .8), kw=dict(hem=.16))
@hero('p_shonin')
def _(): m = F.person(hem=.12, who='o', tabi='white', sleeve=1.2, seed=24, hair='grey', jacket=.66, hold=((-.030, .985, .200), (.035, .975, .206))); F.haori(m, 'accent2', .66); return m
far('p_shokunin', kw=dict(hem=.56, obi='white', legs='navy'))
@hero('p_shokunin')
def _():
    m = F.person(hem=.50, obi='white', legs='navy', style='work', bandana='white', seed=26, **HANDS_); F.apron(m, 'accent2', .44, top=.965, under=lambda a: .925 - .17 * .110 * np.cos(a)); return m
far('p_banto', gait=(1, .8), kw=dict(hem=.2))
@hero('p_banto')
def _():
    m = F.person(top='accent', hem=.15, sleeve=.9, seed=25, tabi='navy'); X, N = F.apron(m, 'accent2', .36, 1.05); F.LAST['T'].band(m, [(a, .968 - .014 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 20)], .030, 'white', .0290, n=50); F.crest(m, X[7, 13] + N[7, 13] * .003, N[7, 13], .050); return m
far('p_sendo', row=1, kw=dict(hem=.5, obi='white'))
@hero('p_sendo')
def _():
    m = F.person(hem=.52, obi='white', style='work', bandana='white', seed=41, **HANDS_, hold=(F.grip((.158, 1.094, .325), (-.21, .55, .81), (.75, .10, .40), -1, .020), F.grip((.225, .920, .070), (-.21, .55, .81), (.10, .80, -.40), 1, .020))); a, b = V(.135, 1.16, .42), V(.70, -.30, -1.75); c = a + (b - a) * .52; cyl(m, a, c, .019, .024, 10, 'beam', 'tea'); d = unit(b - a); F.tube(m, [c, c + d * .5, b, b + d * .9], [.026, .040, .060, .062], [.022, .020, .014, .010], 'tea', n=10, rows=14); return m
# the lord or the lady in the saddle, a saddled horse waiting, one loose in the pasture, and a foal
EARS = (1.71, 1.05), (1.716, .852)                                                                        # height and place forward of the root of a horse's ears, and of a foal's
def on_horse(name, near, **k): MODELS[name] = dict(near=lambda: rider(near, **k), foot=(1, 2.6), aosc=.12, person=1, horse=1, neck=EARS[0])
def guard(top): return lambda: F.person(top=top, obi='white', hem=.84, legs=None, hat='jingasa', wide=1.05, seed=7, hold=HANDS)
on_horse('p_uma', guard('accent')); on_horse('p_haya', guard('navy'), trousers='white', back=True, lean=.24, cloth='deepred')
def lord(): r = F.person(top='accent', obi='white', hem=.84, legs=None, wide=1.03, sleeve=1.1, seed=21, styles=(F.chasen,), hold=HANDS, jacket=.84); F.haori(r, 'accent', .84); return r
def lady(): r = F.person('f', hem=.84, legs=None, style='long', sleeve=1.4, seed=22, hold=HANDS); F.long_hair(r, to=.84); return r
on_horse('u_tono', lord); on_horse('u_hime', lady, cloth='plum')
def loose(name, h, **k): MODELS[name] = dict(near=lambda: H.horse(-1, **k), foot=(.8, 2.4), aosc=.12, person=1, horse=h, neck=EARS[bool(k.get('foal'))], **({'foal': True} if k.get('foal') else {}))
loose('u_uma', 1); loose('u_hadaka', 2, tack=False); loose('u_koma', 2, tack=False, foal=True)
def sit(q, top='accent', head='hair', hat=None):
    """a kneeling figure from across a hall"""
    m = Mesh(); n = {0: 10, 1: 6, 2: 4}[q]; robe(m, [(.30, 0), (.29, .10), (.20, .22), (.165, .34), (.185, .60), (.11, .73), (.05, .78)], n, top, .95); ball(m, 0, .875, .012, .092, .115, .102, 9 if q == 0 else 5, 'skin'); ball(m, 0, .90, -.014, .098, .104, .102, 9 if q == 0 else 5, head, 0, -.2, np.pi / 2); return m
def seated(name, *a, **k):
    b = k.pop('extra', None); q0 = k.pop('far', {}); MODELS[name] = dict(fn=lambda q: sit(q, **q0), near=lambda: (lambda m: (b and b(m), m)[1])(F.kneeling(*a, **k)), foot=(.7, .8), aosc=.12, person=1, neck=(.788, .036), hip=.28, seat=1)
def perch(q, top='accent', head='hair', lap=None):
    """somebody on a bench, from across the street"""
    m = Mesh(); n = {0: 10, 1: 6, 2: 4}[q]; robe(m, [(.20, 0), (.19, .10), (.165, .24), (.185, .50), (.11, .62), (.05, .67)], n, top, .95); box(m, -.17, .0, -.05, .17, .18, .48, 'paint', lap or top, faces='xXYZ'); box(m, -.15, -.40, .37, .15, .10, .49, 'paint', lap or top, faces='xXzZ'); ball(m, 0, .765, .012, .092, .115, .102, 9 if q == 0 else 5, 'skin'); ball(m, 0, .79, -.014, .098, .104, .102, 9 if q == 0 else 5, head, 0, -.2, np.pi / 2); return m
def benched(name, *a, **k):
    b = k.pop('extra', None); q0 = k.pop('far', {}); MODELS[name] = dict(fn=lambda q: perch(q, **q0), near=lambda: (lambda m: (b and b(m), m)[1])(F.perched(*a, **k)), foot=(.7, .9), aosc=.12, person=1, neck=(.673, .026), hip=.12, seat=1)
def drop(f): return lambda m: (lambda t: m.put((f(t), t.xf((F.rx(.035), V(0, -.770, 0) @ F.rx(.035).T)))[1]))(Mesh())
def lift(f): return lambda m: (lambda t: m.put((f(t), t.xf((F.rx(.06), V(0, -.655, 0) @ F.rx(.06).T)))[1]))(Mesh())
KN = ((-.105, .300, .235), (.105, .300, .235))
seated('k_samurai', **SWORDS, press=STOLE, hakama=None, obi='accent2', sleeve=1.25, seed=31, lap='accent2', extra=lift(lambda t: F.wings(t)))
seated('k_shonin', who='o', hair='grey', sleeve=1.2, seed=32, jacket=.86, vest=True, extra=lift(lambda t: F.haori(t, 'accent2', .86, marks=False, vest=True)))
seated('k_chonin', seed=33, **MEN); seated('k_onna', sex='f', sleeve=1.8, wide=.92, seed=34, **WOMEN)
seated('k_so', top='black', obi='ochre', hair=None, sleeve=1.9, seed=35, hold=((-.028, .52, .270), (.028, .52, .270)), far=dict(top='black', head='skin'))
seated('k_kuge', sleeve=2.6, neck='round', collar='white', seed=36, style='court', lap='accent2', extra=lift(F.eboshi))
def tress(m): R, o = F.rx(.06), V(0, -.655, 0) @ F.rx(.06).T; t = Mesh(); F.long_hair(t, .765, under=np.concatenate([(P - o) @ R for P in m.P])); t.xf((R, o)); m.put(t)
seated('k_hime', sex='f', style='long', sleeve=2.4, seed=37, extra=tress)
benched('k_chonin_c', seed=43, **MEN); benched('k_onna_c', sex='f', sleeve=1.8, wide=.92, seed=44, **WOMEN, hem=-.33, tabi='white', legs='skinf')
benched('k_samurai_c', **SWORDS, press=STOLE, obi='accent2', sleeve=1.25, seed=41, lap='accent2', split=True, hem=-.34, tabi='white', extra=drop(lambda t: F.wings(t)), far=dict(lap='accent2'))
benched('k_shonin_c', who='o', hair='grey', sleeve=1.2, seed=42, jacket=.86, vest=True, tabi='white', extra=drop(lambda t: F.haori(t, 'accent2', .86, marks=False, vest=True)))
seated('k_shosei', seed=38, who='k', sex='m', style='kappa', wide=.94)
for S_, L_ in ((MEN, 'p_chonin p_hi_chonin k_chonin k_chonin_c'), (SWORDS, 'p_samurai k_samurai k_samurai_c'), (HANDS_, 'p_shokunin p_sendo'), (PORTERS, 'p_ninsoku'), (SEA, 'p_umi'), (WOMEN, 'p_onna p_kasa p_hi_onna k_onna k_onna_c'), (KIDS, 'p_kodomo')):
    for k_ in L_.split(): W_ = S_['styles']; H_ = MODELS[k_]['styles'] = SHARE[W_[0]]; i_ = W_.index(F.ichomage) if F.ichomage in W_ else None; i_ is None or MODELS[k_].update(shave=(round(sum(H_[:i_]), 3), round(sum(H_[:i_ + 1]), 3)))
for k_ in 'p_shonin k_shonin k_shonin_c p_bateren'.split(): MODELS[k_]['grey'] = 1
for k_ in 'p_nanban p_bateren'.split(): MODELS[k_]['brown'] = 1                                                     # the hair of the far west
for k_ in 'p_hime k_hime u_hime'.split(): MODELS[k_]['lady'] = 1                                                      # they paint their faces
for k_, v_ in dict(p_hyakusho=.42, p_sendo=.42, p_umi=.40, p_ninsoku=.36, p_botefuri=.30, p_shokunin=.22, p_ashigaru=.22, p_kodomo=.12, p_chonin=.06, p_hi_chonin=.06, k_chonin=.06, k_chonin_c=.06, p_onna=-.05, p_hi_onna=-.05, k_onna=-.05, p_kasa=-.10, p_banto=-.12, p_shonin=-.08, k_shonin=-.08, p_tono=-.10, p_hime=-.45, p_kuge=-.30, k_kuge=-.30, k_hime=-.45, k_shosei=-.10).items(): MODELS[k_]['tan'] = v_
# what they carry keeps the trunk from turning on its own
for k_, v_ in dict(p_ashigaru=1, p_botefuri=2, p_kasa=1, p_hi_chonin=1, p_hi_onna=1, p_hyakusho=2, p_ninsoku=.6, p_kuge=.5, p_aku=.5).items(): MODELS[k_]['stiff'] = v_
# the cloth they wear under a coat, by its number in the palette: js/castle/folk.js holds it back, or it would come through as they run
for k_, v_ in dict(p_tono='accent2', p_umi='accent2', p_shonin='accent', p_bateren='black').items(): MODELS[k_]['under'] = PI[v_]
# how many of a hundred men let a beard grow (js/castle/folk.js, beard)
for k_, v_ in dict(p_samurai=.52, k_samurai=.52, k_samurai_c=.52, p_ashigaru=.40, p_sendo=.60, p_umi=.90, p_ninsoku=.46, p_hyakusho=.34, p_botefuri=.26, p_shokunin=.36, p_chonin=.22, p_hi_chonin=.22, k_chonin=.22, k_chonin_c=.22, p_shonin=.24, k_shonin=.24, k_shonin_c=.24, p_kuge=.40, k_kuge=.40, p_min=2, p_joseon=2, p_nanban=3, p_bateren=3).items(): MODELS[k_]['beard'] = v_

