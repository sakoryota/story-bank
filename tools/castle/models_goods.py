"""What stands in the rooms: furniture, wares, tools, altars, arms. One detail level each; they are only seen indoors."""
from jp import *
from roomkit import PAPER, FLAME, EMBER, LAMP
MODELS = {}
def fu(name, **k):
    def f(fn): MODELS['fu_' + name] = dict(fn=lambda: (lambda m: (fn(m), m)[1])(Mesh()), foot=(1, 1), aosc=k.pop('aosc', .10), **k); return fn
    return f
def bx(m, x, y, z, w, h, d, layer='beam', pal='tea', **k): return box(m, x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, layer, pal, **k)
def soft(prof, k=4):
    """the same outline with a round curve through its points instead of corners"""
    P = np.asarray(prof, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = [P[1]]
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        t = np.cumsum([0.] + [np.linalg.norm(v - u) ** .5 + 1e-9 for u, v in ((a, b), (b, c), (c, d))]); mix = lambda p, q, i, j, s: ((t[j] - s) * p + (s - t[i]) * q) / (t[j] - t[i])
        for s in np.linspace(t[1], t[2], k + 1)[1:]: A, B, C = mix(a, b, 0, 1, s), mix(b, c, 1, 2, s), mix(c, d, 2, 3, s); out.append(mix(mix(A, B, 0, 2, s), mix(B, C, 1, 3, s), 1, 2, s))
    out = np.array(out); out[:, 0] = np.maximum(out[:, 0], .001); return out
def pot(m, x, y, z, prof, pal='clay', n=14, layer='paint', flag=0, sc=1., sq=None):
    big = max(r for r, v in prof) * sc > .075; return lathe(m, (soft(prof, 3) if big else np.asarray(prof, float)) * sc, max(n, 24) if big else n, (x, y, z), layer, pal, flag, sq)
def flame(m, x, y, z, s=1.): return lathe(m, [(.001, 0), (.010 * s, .012 * s), (.0125 * s, .026 * s), (.008 * s, .046 * s), (.001, .070 * s)], 7, (x, y, z), 'paint', 'glow', FLAME)
def bolt(m, p0, p1, r, pal, core='ochre'): cyl(m, p0, p1, r, None, 12, 'cloth', pal, False); a = unit(V(*p1) - V(*p0)); [cyl(m, V(*p) - a * .004 * s, V(*p) + a * .004 * s, r * .96, None, 12, 'cloth', pal) for p, s in ((p0, -1), (p1, 1))]; return cyl(m, V(*p0) - a * .012, V(*p1) + a * .012, r * .22, None, 6, 'beam', core)
def hung(m, x, y0, y1, z, w, cell, rods='black'):
    """a picture from the page of scrolls, (column, row), mounted on cloth"""
    i, j = cell; quad(m, (x - w / 2 - .05, y0 - .16, z), (x + w / 2 + .05, y0 - .16, z), (x + w / 2 + .05, y1 + .22, z), (x - w / 2 - .05, y1 + .22, z), 'cloth', 'tea', n=V(0, 0, 1)); quad(m, (x - w / 2, y0, z + .003), (x + w / 2, y0, z + .003), (x + w / 2, y1, z + .003), (x - w / 2, y1, z + .003), 'gaku', uv=(i / 3 + .012, j / 2 + .006, (i + 1) / 3 - .012, (j + 1) / 2 - .008), n=V(0, 0, 1))
    for y, r in ((y0 - .17, .016), (y1 + .23, .008)): cyl(m, (x - w / 2 - .08, y, z + .012), (x + w / 2 + .08, y, z + .012), r, None, 8, 'paint', rods)
    for s in (-1, 1): cyl(m, (x + s * w * .32, y1 + .23, z + .01), (x, y1 + .36, z + .006), .002, None, 3, 'cloth', 'tea', False)
@fu('kake_a')
def kake_a(m): hung(m, 0, .72, 1.50, 0, .50, (0, 0))
@fu('kake_b')
def kake_b(m): hung(m, 0, .72, 1.50, 0, .50, (1, 0))
@fu('hibachi')
def hibachi(m):
    pot(m, 0, 0, 0, [(.15, 0), (.17, .02), (.235, .12), (.25, .20), (.235, .27), (.222, .275), (.215, .24), (.001, .235)], 'indigo', 22); lathe(m, [(.214, .236), (.10, .252), (.001, .258)], 18, layer='tsuchikabe', pal='grey')
    for a in np.linspace(0, 6.28, 6)[:-1]: cyl(m, (np.cos(a) * .025, .255, np.sin(a) * .025), (np.cos(a + .4) * .07, .275, np.sin(a + .4) * .07), .015, .013, 7, 'paint', 'glow', flag=EMBER)
    for a in np.linspace(0, 6.28, 4)[:-1]: cyl(m, (np.cos(a) * .10, .25, np.sin(a) * .10), (np.cos(a) * .085, .335, np.sin(a) * .085), .006, None, 5, 'metal', 'iron')
    pot(m, 0, .335, 0, [(.05, 0), (.10, .02), (.115, .07), (.10, .12), (.05, .145), (.045, .15), (.02, .16), (.012, .18), (.001, .185)], 'iron', 16, 'metal'); cyl(m, (.09, .42, 0), (.16, .47, 0), .013, .009, 7, 'metal', 'iron'); sweep(m, [V(-.09, .46, 0), V(-.07, .56, 0), V(0, .60, 0), V(.07, .56, 0), V(.09, .46, 0)], [(-.004, .006), (-.004, -.006), (.004, -.006), (.004, .006)], 'metal', 'iron', closed=True); [cyl(m, (-.16 + .012 * i, .26, .10), (-.21 + .012 * i, .40, .12), .003, None, 4, 'metal', 'bronze') for i in (0, 1)]
@fu('andon')
def andon(m):
    s = .125; bx(m, 0, 0, 0, .32, .03, .32, 'paint', 'black'); [bx(m, x, .03, z, .016, .80, .016, 'paint', 'black') for x in (-s, s) for z in (-s, s)]; [bx(m, x, y, z, w, .014, d, 'paint', 'black') for y in (.26, .80) for x, z, w, d in ((0, s, 2 * s, .012), (0, -s, 2 * s, .012), (s, 0, .012, 2 * s), (-s, 0, .012, 2 * s))]
    [quad(m, a, b, V(b[0], .80, b[2]), V(a[0], .80, a[2]), 'paint', 'cream', flag=LAMP) for a, b in ((V(-s, .27, s), V(s, .27, s)), (V(s, .27, s), V(s, .27, -s)), (V(s, .27, -s), V(-s, .27, -s)), (V(-s, .27, -s), V(-s, .27, s)))]; pot(m, 0, .30, 0, [(.02, 0), (.05, .03), (.052, .034), (.001, .02)], 'clay', 10)
    sweep(m, [V(-s, .83, 0), V(-s * .6, .93, 0), V(0, .96, 0), V(s * .6, .93, 0), V(s, .83, 0)], [(-.004, .005), (-.004, -.005), (.004, -.005), (.004, .005)], 'paint', 'black', closed=True)
@fu('shokudai')
def shokudai(m): lathe(m, [(.11, 0), (.10, .015), (.02, .035), (.013, .06), (.022, .10), (.012, .14), (.011, .52), (.02, .55), (.05, .575), (.052, .585), (.006, .588)], 14, layer='metal', pal='iron'); cyl(m, (0, .585, 0), (0, .73, 0), .013, .015, 8, 'paint', 'daikon'); flame(m, 0, .732, 0, 1.2)
def cushion(m, x, z, w, pal, h=.075, y=0.):
    n = 13; a, b = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); q = lambda t: np.sign(t) * np.abs(t) ** .9; e = np.clip(1 - np.maximum(np.abs(a), np.abs(b)) ** 5, 0, 1) ** .5; H = h * (.55 + .45 * e * (1 - .30 * np.exp(-(a * a + b * b) / .03))) * np.where(np.maximum(np.abs(a), np.abs(b)) > .99, .5, 1); X = q(a) * w / 2 * (1 - .035 * (1 - b * b) * np.abs(a) ** 3 * 0 - .03 * np.abs(b) ** 0 * 0); P = np.stack([X + x, y + H, q(b) * w / 2 + z], -1); du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0); N = unit(np.cross(dv, du)); grid(m, P, N, np.stack([X, q(b) * w / 2], -1), 'cloth', pal); bx(m, x, y, z, w * .985, h * .30, w * .985, 'cloth', pal, faces='xXzZ')
@fu('zabuton')
def zabuton(m): cushion(m, 0, 0, .60, 'accent'); [cyl(m, (x, .045, z), (x * 1.09, .012, z * 1.09), .008, .012, 5, 'cloth', 'white') for x in (-.288, .288) for z in (-.288, .288)]
@fu('choba')
def choba(m):
    """the clerk's corner: a low lattice around a desk with ledger, abacus and brushes"""
    for x0, z0, x1, z1 in ((-.62, .42, .62, .42), (-.62, .42, -.62, -.18), (.62, .42, .62, -.18)):
        d = V(x1 - x0, 0, z1 - z0); L = np.linalg.norm(d); d = d / L; at = lambda u, y: V(x0, y, z0) + d * u; r = lambda a, b, t, l='beam': sweep(m, [a, b], [(-t, t), (-t, -t), (t, -t), (t, t)], l, 'tea', closed=True)
        for y in (.03, .22, .42): r(at(0, y), at(L, y), .011)
        for u in np.linspace(.01, L - .01, round(L / .062)): cyl(m, at(u, .03), at(u, .42), .0055, None, 5, 'beam', 'tea', False)
    bx(m, 0, .27, .16, .86, .025, .36, 'planks', 'ochre'); [bx(m, x, 0, .16, .03, .27, .32, 'planks', 'ochre') for x in (-.38, .38)]; [quad(m, V(-.14 + s * .13, .30, .27), V(-.01 + s * .13, .30, .27), V(-.01 + s * .13, .312 - .006 * s, .09), V(-.14 + s * .13, .306 + .006 * s, .09), 'paint', 'daikon', n=UP) for s in (0, 1)]; bx(m, -.01, .295, .18, .27, .008, .19, 'paint', 'indigo')
    for k in range(5):
        for j in range(4): quad(m, V(-.12 + k * .025, .3125, .12 + j * .034), V(-.112 + k * .025, .3125, .12 + j * .034), V(-.112 + k * .025, .3125, .098 + j * .034), V(-.12 + k * .025, .3125, .098 + j * .034), 'paint', 'black', n=UP)
    bx(m, .27, .295, .20, .22, .014, .09, 'beam', 'dark'); [cyl(m, (.17 + i * .016, .312, .165 + (j * .014 if j < 4 else .062)), (.17 + i * .016, .312, .175 + (j * .014 if j < 4 else .062)), .006, .006, 6, 'paint', 'kuri') for i in range(13) for j in range(5)]; bx(m, -.32, .295, .14, .09, .02, .13, 'paint', 'black'); cyl(m, (-.30, .32, .07), (-.33, .325, .23), .005, None, 5, 'bamboo', 'none'); cushion(m, 0, -.30, .56, 'navy', .06)
@fu('ikebana')
def ikebana(m):
    pot(m, 0, 0, 0, [(.05, 0), (.075, .02), (.085, .09), (.06, .16), (.035, .20), (.045, .235), (.040, .236), (.028, .20)], 'indigo', 16); r = np.random.default_rng(4)
    for P in ([(0, .20, 0), (-.05, .36, .01), (-.20, .52, .03), (-.24, .70, .02)], [(0, .20, 0), (.06, .33, .03), (.18, .40, .06), (.27, .39, .08)], [(0, .20, 0), (.01, .32, .04), (-.04, .40, .10)]): P = [V(*p) for p in P]; sweep(m, P, [(np.cos(a) * .006, np.sin(a) * .006) for a in np.linspace(0, 6.283, 6)[:-1]], 'beam', 'dark', closed=True, scale=np.linspace(1, .45, len(P))); [star(m, P[i] * (1 - t) + P[i + 1] * t + r.normal(0, .012, 3), .017 + .010 * r.random(), r, 'daikon' if r.random() < .5 else 'pink') for i in range(len(P) - 1) for t in r.random(5)]
def star(m, p, s, r, pal):
    a0 = r.random() * 6.28; ax = unit(r.normal(0, 1, 3) + V(0, .8, .8)); u = unit(np.cross(ax, V(.3, 1, .2))); v = np.cross(ax, u)
    for k in range(5): a = a0 + k * 1.2566; d = u * np.cos(a) + v * np.sin(a); e = -u * np.sin(a) + v * np.cos(a); quad(m, p, p + d * s * .7 - e * s * .42, p + d * s * 1.15 + ax * s * .25, p + d * s * .7 + e * s * .42, 'paint', pal, n=ax)
    cyl(m, p, p + ax * s * .25, s * .16, None, 5, 'paint', 'ochre')
@fu('katana')
def katana(m):
    """a pair of swords on a lacquer stand"""
    bx(m, 0, 0, 0, .46, .03, .20, 'paint', 'black'); [sweep(m, [V(x, .03, 0), V(x, .18, -.01), V(x, .33, 0)], [(-.010, .035), (-.010, -.035), (.010, -.035), (.010, .035)], 'paint', 'black', closed=True) for x in (-.17, .17)]; [bx(m, 0, y, 0, .34, .012, .03, 'paint', 'black') for y in (.05,)]
    for y, L, pal in ((.235, .98, 'deepred'), (.115, .66, 'deepred')):
        c = lambda t: V((t - .5) * L, y + .045 * (1 - (2 * t - 1) ** 2) * L * .6, .045); P = [c(t) for t in np.linspace(.27, 1, 9)]; sweep(m, P, [(np.cos(a) * .011, np.sin(a) * .019) for a in np.linspace(0, 6.283, 9)[:-1]], 'paint', 'black', closed=True); H = [c(t) for t in np.linspace(0, .25, 5)]; sweep(m, H, [(np.cos(a) * .0125, np.sin(a) * .018) for a in np.linspace(0, 6.283, 9)[:-1]], 'cloth', 'cream', closed=True); g = c(.262); cyl(m, g - V(.004, 0, 0), g + V(.004, 0, 0), .040, None, 14, 'metal', 'iron'); [cyl(m, c(t) - V(.011, 0, 0), c(t) + V(.011, 0, 0), .021, None, 8, 'cloth', pal) for t in (.36, .39)]

# ---------------------------------------------------------------- furniture of houses and halls
def bars(m, P, t=.012, layer='paint', pal='black', w=None, up=None): w = w or t; return sweep(m, [V(*p) for p in P], [(-w, t), (-w, -t), (w, -t), (w, t)], layer, pal, closed=True, **({} if up is None else dict(up=up)))
def blob(m, c, r, layer='paint', pal='white', n=12, flag=0, lo=0.):
    a, b = np.meshgrid(np.linspace(0, 2 * np.pi, n + 1), np.linspace(lo * np.pi, np.pi, max(4, n * 2 // 3))); D = np.stack([np.cos(a) * np.sin(b), np.cos(b), np.sin(a) * np.sin(b)], -1); r = np.broadcast_to(np.asarray(r, float), (3,)); return grid(m, D * r + V(*c), unit(D / r), np.stack([a * r[0], b * r[1]], -1), layer, pal, flag)
def plate(m, x, y, z, w, h, pal='iron', t=.006): return bx(m, x, y - h / 2, z, w, h, t, 'metal', pal)
@fu('tansu')
def _(m):
    w, h, d = .95, 1.02, .44; bx(m, 0, 0, 0, w, h, d, 'planks', 'susu'); f = d / 2; ys = [.05, .29, .53, .77, .985]
    for a, b in zip(ys[:-1], ys[1:]):
        for s, u in (((-1, 1), .47) if a > .7 else ((0,), .91)) if False else ([(-.235, .45), (.235, .45)] if a > .7 else [(0, .91)]): box(m, s - u / 2, a + .008, f, s + u / 2, b - .008, f + .012, 'shiraki', 'sugi', faces='xXyYZ', grain='x'); y = (a + b) / 2; [(plate(m, s + e * u * .30, y + .02, f + .014, .07, .05), bars(m, [(s + e * u * .30 - .035, y + .02, f + .022), (s + e * u * .30 - .03, y - .02, f + .028), (s + e * u * .30 + .03, y - .02, f + .028), (s + e * u * .30 + .035, y + .02, f + .022)], .004, 'metal', 'iron')) for e in (-1, 1)]; cyl(m, (s, y, f + .010), (s, y, f + .019), .038, None, 14, 'metal', 'iron'); [plate(m, s + e * (u / 2 - .03), q, f + .013, .05, .04) for e in (-1, 1) for q in (a + .035, b - .035)]
@fu('nagamochi')
def _(m): bx(m, 0, .06, 0, 1.62, .48, .60, 'paint', 'black'); bx(m, 0, .54, 0, 1.68, .10, .66, 'paint', 'black'); [bx(m, x, 0, 0, .07, .06, .62, 'beam', 'dark') for x in (-.66, .66)]; [bx(m, x, .05, 0, .05, .60, .672, 'metal', 'bronze') for x in (-.56, 0, .56)]; [bx(m, s * .82, .40, 0, .05, .10, .12, 'metal', 'iron') for s in (-1, 1)]; bx(m, 0, .42, .335, .12, .15, .02, 'metal', 'gold')
def byobu(m, n, w, h, lays, pw, v0, edge='deepred', back='karakami'):
    a = np.radians(20); x = -n * w * np.cos(a) / 2
    for i in range(n):
        s = 1 if i % 2 else -1; p = V(x, 0, -s * w * np.sin(a) / 2); d = V(np.cos(a), 0, s * np.sin(a)); N = V(-d[2], 0, d[0]); x += w * np.cos(a); q = lambda u0, u1, y0, y1, o, l, c, uv=None, k=1: quad(m, p + d * u0 + N * o * k + V(0, y0, 0), p + d * u1 + N * o * k + V(0, y0, 0), p + d * u1 + N * o * k + V(0, y1, 0), p + d * u0 + N * o * k + V(0, y1, 0), l, c, uv=uv, n=N * k)
        q(0, w, .02, h, .009, 'cloth', edge); u = i * w; j = int((u + .01) // pw); q(.045, w - .045, .07, h - .05, .011, lays[j % len(lays)], 'none', ((u + .045) / pw - j, v0, (u + w - .045) / pw - j, v0 + (h - .12) / pw)); q(0, w, .02, h, .009, back, 'none', None, -1)
        for u0, u1, y0, y1 in ((0, .014, 0, h), (w - .014, w, 0, h), (0, w, .0, .02), (0, w, h - .014, h)): c = p + d * (u0 + u1) / 2; T = Mesh(); box(T, -(u1 - u0) / 2, y0, -.013, (u1 - u0) / 2, y1, .013, 'paint', 'black'); m.put(T, c[0], 0, c[2], -np.arctan2(d[2], d[0]))
@fu('byobu_kin')
def _(m): byobu(m, 6, .60, 1.72, ('kin_a', 'kin_b'), 2.4, .16)
@fu('byobu_sumi')
def _(m): byobu(m, 4, .60, 1.60, ('sumi',), 2.4, .22, 'tea')
@fu('yoroi')
def yoroi(m, lace='accent'):
    """a suit of armour sitting on its own chest"""
    bx(m, 0, 0, 0, .46, .44, .40, 'paint', 'black'); [bx(m, x, 0, 0, .03, .444, .404, 'metal', 'gold') for x in (-.20, .20)]; ring = lambda y, r0, r1, h, p, l='paint': lathe(m, [(r0, h), (r1, 0)], 20, (0, y, 0), l, p, sq=None if False else None)
    T = Mesh()
    for i in range(8): y = .60 + i * .052; r = .175 + .030 * np.sin(i / 7 * 2.4); lathe(T, [(r - .012, .058), (r, .030), (r + .004, .0)], 22, (0, y, 0), 'cloth' if i % 2 else 'paint', lace if i % 2 else 'black')
    lathe(T, [(.105, .10), (.150, .06), (.190, .0)], 22, (0, 1.012, 0), 'paint', 'black'); T.xf((np.diag([1.12, 1, .80]), V(0, 0, 0))); m.put(T); bx(m, 0, .93, .165, .20, .055, .012, 'metal', 'gold')
    for a in np.linspace(-1.25, 1.25, 5):                      # skirt
        for i in range(4): r = .205 + i * .018; T = Mesh(); bx(T, 0, 0, 0, .128, .062, .012, 'cloth' if i % 2 else 'paint', lace if i % 2 else 'black'); m.put(T, np.sin(a) * r * 1.12, .555 - i * .055, np.cos(a) * r * .86, a)
    for s in (-1, 1):                                          # shoulder guards
        for i in range(7): T = Mesh(); bx(T, 0, 0, 0, .012, .052, .30, 'cloth' if i % 2 else 'paint', lace if i % 2 else 'black'); m.put(T, s * (.285 + i * .009), 1.02 - i * .050, .02, 0)
        cyl(m, (s * .21, 1.075, .0), (s * .29, 1.055, 0), .012, None, 6, 'cloth', 'deepred')
    cyl(m, (0, 1.05, 0), (0, 1.26, 0), .05, None, 10, 'cloth', 'black'); blob(m, (0, 1.235, .015), (.082, .105, .088), 'paint', 'black', 14); T = Mesh(); blob(T, (0, 1.195, .036), (.076, .062, .080), 'paint', 'deepred', 14); m.put(T); [bars(m, [(s * .012, 1.212, .117), (s * .05, 1.205, .108), (s * .078, 1.185, .080)], .006, 'cloth', 'white') for s in (-1, 1)]
    lathe(m, [(.132, 0), (.134, .035), (.112, .092), (.062, .130), (.022, .142), (.001, .144)], 22, (0, 1.265, 0), 'metal', 'iron')
    for a in np.linspace(0, 2 * np.pi, 13)[:-1]: bars(m, [(np.cos(a) * r, 1.265 + y, np.sin(a) * r) for r, y in ((.136, .02), (.115, .094), (.064, .133), (.02, .146))], .0025, 'metal', 'iron', .004)
    for i in range(4):
        a = np.linspace(-.25 * np.pi, 1.25 * np.pi, 19); r0, r1 = .138 + i * .026, .172 + i * .026; y0, y1 = 1.272 - i * .032, 1.232 - i * .032; X = np.stack([np.cos(a + np.pi) , np.sin(a + np.pi)], -1); P = np.stack([np.stack([X[:, 0] * r, np.full(19, y), X[:, 1] * r], -1) for r, y in ((r1, y1), (r0, y0))]); N = unit(np.stack([X[:, 0], np.full(19, .5), X[:, 1]], -1)); grid(m, P, np.stack([N, N]), np.stack([np.stack([a * .2, np.full(19, v)], -1) for v in (0, .05)]), 'cloth' if i % 2 else 'paint', lace if i % 2 else 'black')
    bars(m, [(-.10, 1.272, .10), (-.05, 1.262, .150), (0, 1.258, .162), (.05, 1.262, .150), (.10, 1.272, .10)], .003, 'paint', 'black', .022); [bars(m, [(s * .012, 1.300, .142), (s * .055, 1.345, .150), (s * .085, 1.43, .142), (s * .080, 1.53, .125)], .011, 'metal', 'gold', .003) for s in (-1, 1)]; cyl(m, (0, 1.31, .138), (0, 1.31, .150), .022, None, 14, 'metal', 'gold')
@fu('goban')
def _(m):
    bx(m, 0, .11, 0, .42, .16, .45, 'shiraki', 'sugi'); [lathe(m, [(.012, 0), (.036, .03), (.044, .07), (.03, .11)], 10, (x, 0, z), 'shiraki', 'sugi') for x in (-.15, .15) for z in (-.16, .16)]; y = .2712; g = np.linspace(-.18, .18, 13)
    for t in g: quad(m, (t - .001, y, .19), (t + .001, y, .19), (t + .001, y, -.19), (t - .001, y, -.19), 'paint', 'black', n=UP); quad(m, (-.18, y, t * 1.055 + .001), (.18, y, t * 1.055 + .001), (.18, y, t * 1.055 - .001), (-.18, y, t * 1.055 - .001), 'paint', 'black', n=UP)
    r = np.random.default_rng(3); C = {(int(a), int(b)) for a, b in np.clip(r.normal(6, 3, (46, 2)), 0, 12)}; [lathe(m, [(.013, 0), (.0145, .003), (.010, .0075), (.001, .009)], 9, (g[a], y, g[b] * 1.055), 'paint', 'black' if k % 2 else 'white') for k, (a, b) in enumerate(sorted(C))]
    for s, p in ((-1, 'black'), (1, 'white')): lathe(m, [(.05, 0), (.07, .03), (.066, .075), (.055, .085), (.05, .078), (.001, .07)], 14, (s * .33, 0, s * .12), 'planks', 'kuri'); blob(m, (s * .33, .072, s * .12), (.05, .014, .05), 'paint', p, 10)
@fu('koto')
def _(m):
    a = np.linspace(-1, 1, 9); X = np.linspace(-.91, .91, 9); P = np.stack([np.stack([np.full(9, x), .105 + .035 * (1 - a ** 2) + .012 * np.cos(x * 1.6), a * .125], -1) for x in X]); N = np.stack([np.stack([np.zeros(9), np.ones(9), a * .5], -1)] * 9); grid(m, P, unit(N), np.stack([np.stack([np.full(9, x), a * .125], -1) for x in X]), 'planks', 'susu'); bx(m, 0, .04, 0, 1.82, .065, .25, 'planks', 'susu'); [bx(m, x, 0, 0, .03, .05, .20, 'paint', 'black') for x in (-.78, .78)]; [bx(m, x, .118, 0, .016, .030, .22, 'paint', 'deepred') for x in (-.80, .80)]
    for i, z in enumerate(np.linspace(-.095, .095, 13)): x = .42 - i * .062; bars(m, [(-.80, .152, z), (x, .188, z), (.80, .152, z)], .0009, 'cloth', 'cream'); bars(m, [(x, .145, z - .012), (x, .186, z), (x, .145, z + .012)], .0035, 'paint', 'white')
@fu('chadogu')
def _(m):
    bx(m, 0, 0, 0, .92, .012, .36, 'paint', 'black'); lathe(m, [(.10, .012), (.15, .05), (.165, .13), (.15, .20), (.14, .20), (.13, .15), (.001, .14)], 18, (-.24, 0, 0), 'paint', 'kuri'); [cyl(m, (-.24 + np.cos(a) * .03, .165, np.sin(a) * .03), (-.24 + np.cos(a + .5) * .07, .18, np.sin(a + .5) * .07), .012, None, 6, 'paint', 'glow', flag=EMBER) for a in (0, 1.6, 3.1, 4.7)]
    lathe(m, [(.05, .19), (.125, .215), (.135, .27), (.105, .335), (.055, .36), (.05, .375), (.052, .378), (.018, .386), (.014, .400), (.001, .405)], 18, (-.24, 0, 0), 'metal', 'iron'); lathe(m, [(.07, .012), (.085, .03), (.088, .15), (.080, .165), (.075, .168), (.02, .175), (.012, .19), (.001, .192)], 16, (.06, 0, -.06), 'paint', 'indigo'); lathe(m, [(.028, .012), (.03, .02), (.055, .05), (.060, .088), (.056, .088), (.045, .045), (.001, .03)], 14, (.24, 0, .06), 'paint', 'black'); lathe(m, [(.03, .012), (.036, .03), (.036, .07), (.018, .082), (.001, .083)], 12, (.36, 0, -.02), 'paint', 'deepred'); [bars(m, [(.36 + np.cos(a) * .010, .012, .11 + np.sin(a) * .010), (.36 + np.cos(a) * .026, .07, .11 + np.sin(a) * .026)], .0012, 'bamboo', 'none') for a in np.linspace(0, 6.1, 14)]; cyl(m, (.36, .065, .11), (.36, .115, .11), .012, None, 8, 'bamboo', 'none')
@fu('irori')
def _(m):
    s, t = .56, .09
    for b in ((-s, 0, -s, s, .045, -s + t), (-s, 0, s - t, s, .045, s), (-s, 0, -s + t, -s + t, .045, s - t), (s - t, 0, -s + t, s, .045, s - t)): box(m, *b, 'beam', 'kuri', faces='xXzZY')
    g = np.linspace(-1, 1, 13); X, Z = np.meshgrid(g, g); H = .012 + .028 * np.exp(-(X ** 2 + Z ** 2) * 3) + .003 * np.sin(X * 19) * np.sin(Z * 15); grid(m, np.stack([X * (s - t), H, Z * (s - t)], -1), np.broadcast_to(UP, X.shape + (3,)), np.stack([X * .47, Z * .47], -1), 'tsuchikabe', 'grey')
    for i, a in enumerate(np.linspace(0, 6.28, 6)[:-1]): cyl(m, (np.cos(a) * .05, .05, np.sin(a) * .05), (np.cos(a) * .24, .045, np.sin(a) * .24), .020, .018, 7, 'beam', 'soot'); cyl(m, (np.cos(a) * .02, .05, np.sin(a) * .02), (np.cos(a) * .08, .058, np.sin(a) * .08), .024, None, 7, 'paint', 'glow', flag=EMBER)
    [flame(m, np.cos(a) * r, .05, np.sin(a) * r, k) for a, r, k in ((0, .02, 2.6), (2.1, .035, 2.0), (4.2, .035, 1.8))]
    for a in (.6, 1.3, 3.6, 4.4): c, e = np.cos(a), np.sin(a); bars(m, [(c * .24, .02, e * .24), (c * .19, .28, e * .19)], .003, 'bamboo', 'none'); T = Mesh(); blob(T, (0, 0, 0), (.018, .085, .032), 'paint', 'fish', 8); m.put(T, c * .215, .17, e * .215, -a)
    cyl(m, (0, .50, 0), (0, 2.45, 0), .024, None, 8, 'bamboo', 'kuri'); bars(m, [(-.16, .98, 0), (0, 1.02, 0), (.17, .985, 0)], .028, 'beam', 'soot', .016); bars(m, [(0, .52, 0), (.03, .47, 0), (0, .435, 0)], .006, 'metal', 'iron'); lathe(m, [(.05, .20), (.13, .215), (.165, .27), (.165, .335), (.155, .34), (.150, .30), (.001, .29)], 18, layer='metal', pal='iron'); bars(m, [(-.16, .335, 0), (-.10, .42, 0), (0, .45, 0), (.10, .42, 0), (.16, .335, 0)], .005, 'metal', 'iron'); lathe(m, [(.15, .312), (.001, .318)], 14, layer='paint', pal='persim')
@fu('kamado')
def _(m):
    bx(m, 0, 0, 0, 1.70, .60, .78, 'shikkui', 'cream'); bx(m, 0, .60, 0, 1.74, .04, .82, 'shikkui', 'clay')
    for x in (-.45, .45):
        a = np.linspace(0, np.pi, 9); R = V(0, 0, .392); C = np.stack([x + np.cos(a) * .16, .20 + np.sin(a) * .20, np.full(9, .393)], -1); B = np.stack([x + np.cos(a) * .16, np.full(9, .04), np.full(9, .393)], -1); grid(m, np.stack([B, C]), np.broadcast_to(V(0, 0, 1), (2, 9, 3)), np.stack([B[:, :2], C[:, :2]]), 'paint', 'black'); [cyl(m, (x + u, .07, .36), (x + u * 1.6, .06, .66), .026, .03, 7, 'beam', 'kuri') for u in (-.07, .0, .08)]; [flame(m, x + u, .08, .405, k) for u, k in ((-.05, 3.0), (.03, 3.8), (.09, 2.4))]; [cyl(m, (x + u, .06, .385), (x + u + .03, .07, .42), .022, None, 6, 'paint', 'glow', flag=EMBER) for u in (-.09, -.02, .05)]
        lathe(m, [(.20, .62), (.245, .66), (.245, .675), (.205, .68), (.20, .82), (.19, .82)], 20, (x, 0, 0), 'metal', 'iron'); lathe(m, [(.215, .82), (.215, .85), (.001, .852)], 18, (x, 0, 0), 'shiraki', 'sugi'); bx(m, x, .85, 0, .30, .035, .045, 'shiraki', 'sugi')
@fu('senryo')
def _(m):
    """a money chest with the lid thrown back"""
    r = np.random.default_rng(2); [box(m, *b, 'planks', 'kuri') for b in ((-.27, 0, -.16, .27, .22, -.14), (-.27, 0, .14, .27, .22, .16), (-.27, 0, -.14, -.25, .22, .14), (.25, 0, -.14, .27, .22, .14), (-.25, 0, -.14, .25, .02, .14))]; [bx(m, x, -.001, 0, .035, .223, .326, 'metal', 'iron', faces='zZ') for x in (-.19, 0, .19)]; T = Mesh(); bx(T, 0, 0, 0, .55, .03, .33, 'planks', 'kuri'); c, s = np.cos(1.25), np.sin(1.25); T.xf((np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), V(0, .36, -.24))); m.put(T); blob(m, (0, .12, 0), (.245, .10, .135), 'metal', 'gold', 14)
    for k in range(60): T = Mesh(); lathe(T, [(.001, .004), (.036, .004), (.040, .002), (.040, 0)], 10, layer='metal', pal='gold'); T.xf((np.diag([.6, 1., 1.]), V(0, 0, 0))); a, b = r.uniform(-.19, .19), r.uniform(-.10, .10); m.put(T, a, .225 - .9 * a * a - 2.2 * b * b + r.random() * .008, b, r.random() * 6)
@fu('hakokaidan')
def _(m):
    n, w, rise, run = 9, .78, .27, .25
    for i in range(n): x = -run * n / 2 + run * i; h = rise * (i + 1); box(m, x, 0, -w / 2, x + run, h, w / 2, 'planks', 'susu'); bx(m, x + run / 2, h, 0, run + .03, .022, w + .02, 'planks', 'kuri'); k = 0; y = .03; [box(m, x + .012, .03 + j * rise, w / 2, x + run - .012, .03 + (j + 1) * rise - .02, w / 2 + .010, 'shiraki', 'sugi', faces='xXyYZ', grain='x') for j in range(i + 1)]; [cyl(m, (x + run / 2, .03 + (j + .5) * rise, w / 2 + .01), (x + run / 2, .03 + (j + .5) * rise, w / 2 + .024), .016, None, 9, 'metal', 'iron') for j in range(i + 1)]
def ladder(m, H, run, w=1.1, wood='susu'):
    """steep stair of a keep, going up towards -z into a dark opening"""
    a, b = V(0, 0, run / 2), V(0, H, -run / 2); [bars(m, [a + V(x, 0, 0), b + V(x, 0, 0)], .03, 'beam', wood, .11) for x in (-w / 2, w / 2)]; n = round(H / .29); [bx(m, 0, H * i / n - .02, run / 2 - run * i / n, w, .042, .27, 'planks', wood) for i in range(1, n)]
    for x in (-w / 2, w / 2): bars(m, [a + V(x, .85, .0), b + V(x, .75, 0)], .025, 'beam', 'kuri', .03); [bars(m, [a * (1 - t) + b * t + V(x, 0, 0), a * (1 - t) + b * t + V(x, .82, 0)], .02, 'beam', 'kuri') for t in (.03, .35, .67)]
    y = H - .015; quad(m, (w / 2 + .14, y, .30), (-w / 2 - .14, y, .30), (-w / 2 - .14, y, -run / 2 - .30), (w / 2 + .14, y, -run / 2 - .30), 'paint', 'black', n=-UP); [box(m, *q, 'beam', wood) for q in ((-w / 2 - .20, H - .14, .28, w / 2 + .20, H, .38), (-w / 2 - .20, H - .14, -run / 2 - .38, w / 2 + .20, H, -run / 2 - .28), (-w / 2 - .22, H - .14, -run / 2 - .30, -w / 2 - .12, H, .30), (w / 2 + .12, H - .14, -run / 2 - .30, w / 2 + .22, H, .30))]
@fu('hashigo')
def _(m): ladder(m, 3.3, 2.1)
@fu('orikuchi')
def _(m):
    """the head of a stair coming up from below: a railed opening in the floor"""
    w, L = 1.2, 2.2; quad(m, (-w / 2, .006, L / 2), (w / 2, .006, L / 2), (w / 2, .006, -L / 2), (-w / 2, .006, -L / 2), 'paint', 'black', n=UP); [box(m, *b, 'beam', 'kuri') for b in ((-w / 2 - .08, 0, -L / 2 - .08, -w / 2, .05, L / 2 + .08), (w / 2, 0, -L / 2 - .08, w / 2 + .08, .05, L / 2 + .08), (-w / 2, 0, -L / 2 - .08, w / 2, .05, -L / 2), (-w / 2, 0, L / 2, w / 2, .05, L / 2 + .08))]; [bx(m, 0, .012 + i * .0, L / 2 - .16 - i * .24, w, .02, .05, 'planks', 'susu') for i in range(4)]
    for x, z in ((-w / 2 - .04, -L / 2 - .04), (w / 2 + .04, -L / 2 - .04), (-w / 2 - .04, L / 2 + .04), (w / 2 + .04, L / 2 + .04)): bx(m, x, 0, z, .08, .92, .08, 'beam', 'kuri'); lathe(m, [(.045, .92), (.05, .95), (.03, .99), (.001, 1.02)], 10, (x, 0, z), 'metal', 'bronze')
    for y in (.42, .80): bars(m, [(-w / 2 - .04, y, L / 2), (-w / 2 - .04, y, -L / 2)], .028, 'beam', 'kuri'); bars(m, [(w / 2 + .04, y, L / 2), (w / 2 + .04, y, -L / 2)], .028, 'beam', 'kuri'); bars(m, [(-w / 2, y, -L / 2 - .04), (w / 2, y, -L / 2 - .04)], .028, 'beam', 'kuri')
@fu('yari')
def _(m):
    [bx(m, x, .15, .05, .07, 1.60, .10, 'beam', 'dark') for x in (-1.15, 0, 1.15)]
    for k in range(6):
        y = .34 + k * .25; [bx(m, x, y - .05, .14, .035, .035, .10, 'beam', 'dark') for x in (-1.15, 0, 1.15)]; cyl(m, (-1.75, y, .14), (1.30, y, .14), .016, None, 8, 'paint', ('deepred', 'black')[k % 2]); cyl(m, (1.30, y, .14), (1.40, y, .14), .021, .018, 8, 'metal', 'gold'); [quad(m, (1.40, y - .016, .14 + e * .003), (1.72, y - .010, .14 + e * .003), (1.80, y, .14), (1.40, y + .016, .14 + e * .003), 'metal', 'sky', n=V(0, 0, e)) for e in (1, -1)]
def gun(m, p, lean=.10, pal='kuri'):
    q = lambda y, o=0.: V(*p) + V(0, y, -lean * y + o); cyl(m, q(.10, .018), q(1.30, .018), .013, .0115, 8, 'metal', 'iron'); bars(m, [q(.0), q(.10), q(.30, .0), q(1.18, .002)], .020, 'planks', pal, .015); bx(m, p[0] + .018, p[1] + .24, p[2] - lean * .3, .008, .13, .03, 'metal', 'gold'); [cyl(m, q(y, .010), q(y + .012, .010), .022, None, 8, 'metal', 'gold') for y in (.55, .85, 1.12)]; return m
@fu('teppo')
def _(m): bx(m, 0, 0, 0, 1.90, .12, .36, 'beam', 'dark'); bx(m, 0, .92, -.11, 1.90, .06, .07, 'beam', 'dark'); [bx(m, x, 0, -.13, .07, 1.05, .07, 'beam', 'dark') for x in (-.92, .92)]; [gun(m, (x, .12, .05), .13, ('kuri', 'tea', 'deepred')[i % 3]) for i, x in enumerate(np.linspace(-.78, .78, 9))]
@fu('yumi')
def _(m):
    bx(m, 0, 0, 0, 1.30, .10, .34, 'beam', 'dark'); bx(m, 0, 1.25, -.10, 1.30, .06, .06, 'beam', 'dark'); [bx(m, x, 0, -.12, .06, 1.35, .06, 'beam', 'dark') for x in (-.62, .62)]
    for i, x in enumerate(np.linspace(-.48, .12, 5)): t = np.linspace(0, 1, 11); P = [V(x, .10 + 2.02 * a, -.04 + .17 * np.sin(np.pi * a ** .85) - .05 * np.exp(-((a - .97) / .08) ** 2) * 1.4) for a in t]; bars(m, P, .012, 'paint', 'black' if i % 2 else 'deepred', .013); [cyl(m, P[k] - V(0, .02, 0), P[k] + V(0, .02, 0), .017, None, 7, 'cloth', 'ochre') for k in (3, 4, 7)]; bars(m, [P[0], P[-1]], .0015, 'cloth', 'cream')
    for x in (.33, .50): bx(m, x, .10, .02, .11, .62, .10, 'paint', 'black'); [(cyl(m, (x + a, .5, .02 + b), (x + a, 1.02, .02 + b), .004, None, 5, 'bamboo', 'none'), [quad(m, (x + a, .86, .02 + b), (x + a + e, .87, .02 + b), (x + a + e, 1.0, .02 + b), (x + a, 1.01, .02 + b), 'cloth', 'white', n=V(0, 0, 1)) for e in (.016, -.016)]) for a in (-.03, 0, .03) for b in (-.02, .02)]
@fu('taiko')
def _(m):
    T = Mesh(); lathe(T, [(.36, -.38), (.44, -.20), (.465, 0), (.44, .20), (.36, .38)], 24, layer='planks', pal='kuri'); [lathe(T, [(.375, s * .375), (.365, s * .392), (.001, s * .394)], 24, layer='cloth', pal='cream') for s in (1, -1)]; [cyl(T, (np.cos(a) * .385, s * .335, np.sin(a) * .385), (np.cos(a) * .402, s * .335, np.sin(a) * .402), .012, None, 5, 'metal', 'iron') for a in np.linspace(0, 6.283, 25)[:-1] for s in (1, -1)]; T.xf((np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float), V(0, 1.02, 0))); m.put(T)
    for z in (-.24, .24): [bars(m, [(s * .46, 0, z), (s * .30, .72, z), (s * .10, .60, z)], .035, 'paint', 'deepred', .03) for s in (-1, 1)]; bars(m, [(-.50, .06, z), (.50, .06, z)], .04, 'paint', 'deepred')
    [bars(m, [(s * .44, .08, -.24), (s * .44, .08, .24)], .03, 'paint', 'deepred') for s in (-1, 1)]; [cyl(m, (.52, .16 + i * .04, .26), (.60 + i * .02, .60, .30), .014, None, 7, 'beam', 'sugi') for i in (0, 1)]

# ---------------------------------------------------------------- shrines, temples, workshops, foreign houses, pastimes
def lotus(m, y, r, pal='gold'):
    for k, (q, h, n) in enumerate(((1., .10, 14), (.84, .15, 14))):
        for i in range(n): a = (i + k * .5) / n * 2 * np.pi; c, s = np.cos(a), np.sin(a); t = np.pi / n * r * q * 1.1; quad(m, (c * r * q * .74 + s * t * .5, y, s * r * q * .74 - c * t * .5), (c * r * q * .74 - s * t * .5, y, s * r * q * .74 + c * t * .5), (c * r * q - s * t, y + h * .62, s * r * q + c * t), (c * r * q + s * t, y + h * .62, s * r * q - c * t), 'metal', pal, n=V(c, .3, s)); quad(m, (c * r * q + s * t, y + h * .62, s * r * q - c * t), (c * r * q - s * t, y + h * .62, s * r * q + c * t), (c * r * q * 1.02, y + h, s * r * q * 1.02), (c * r * q * 1.02, y + h, s * r * q * 1.02), 'metal', pal, n=V(c, .3, s))
    lathe(m, [(r * .80, y - .02), (r * .86, y + .06), (r * .80, y + .13), (.001, y + .135)], 24, layer='metal', pal=pal)
def buddha(m, x, y, z, s=1.):
    T = Mesh(); g = lambda c, r, n=16: blob(T, c, r, 'metal', 'gold', n); lotus(T, .0, .46); g((0, .24, .06), (.42, .115, .27), 20); g((0, .52, -.02), (.215, .30, .155)); g((0, .70, -.02), (.255, .11, .14)); g((0, .985, .015), (.115, .145, .125), 18); g((0, 1.115, -.01), (.062, .055, .062), 10); g((0, .965, .02), (.050, .06, .125), 8)
    for e in (-1, 1): sweep(T, [V(e * .245, .70, -.02), V(e * .30, .50, .06), V(e * .20, .36, .20), V(0, .33, .25)], [(np.cos(a) * .062, np.sin(a) * .062) for a in np.linspace(0, 6.283, 9)[:-1]], 'metal', 'gold', closed=True); bx(T, e * .116, .93, .0, .016, .105, .03, 'metal', 'gold')
    for i in range(7): t = i / 6; sweep(T, [V(-.235 + .10 * t, .72 - .05 * t, .12), V(-.04 + .04 * t, .50 - .06 * t, .16 + .03 * t), V(.16 + .04 * t, .40 - .05 * t, .16)], [(-.004, .009), (-.004, -.009), (.004, -.009), (.004, .009)], 'metal', 'gold', closed=True) if i % 2 == 0 else None
    a = np.linspace(0, 2 * np.pi, 41); R = lambda r0, r1, cy, zz: grid(T, np.stack([np.stack([np.cos(a) * r, cy + np.sin(a) * r, np.full(41, zz)], -1) for r in (r1, r0)]), V(0, 0, 1), np.stack([np.stack([a * r, np.full(41, r)], -1) for r in (r1, r0)]), 'metal', 'gold'); R(.20, .27, .99, -.12); R(.285, .30, .99, -.12); [quad(T, V(np.cos(q) * .30 - np.sin(q) * .008, .99 + np.sin(q) * .30 + np.cos(q) * .008, -.12), V(np.cos(q) * .30 + np.sin(q) * .008, .99 + np.sin(q) * .30 - np.cos(q) * .008, -.12), V(np.cos(q) * .46, .99 + np.sin(q) * .46, -.12), V(np.cos(q) * .46, .99 + np.sin(q) * .46, -.12), 'metal', 'gold', n=V(0, 0, 1)) for q in np.linspace(-.5, 3.64, 23)]
    m.put(T, x, y, z, 0, s)
@fu('shumidan')
def _(m):
    for y, h, w, d, c in ((0, .12, 3.2, 1.30, 'black'), (.12, .10, 3.0, 1.16, 'deepred'), (.22, .42, 2.7, .98, 'black'), (.64, .10, 3.0, 1.16, 'deepred'), (.74, .08, 3.2, 1.30, 'black')): bx(m, 0, y, 0, w, h, d, 'paint', c); bx(m, 0, y + h - .014, 0, w + .01, .012, d + .01, 'metal', 'gold')
    [panel_(m, -1.08 + i * .54, .43, .492, .46, .32) for i in range(5)]; buddha(m, 0, 1.14, -.05, 1.25); lathe(m, [(.50, 0), (.62, .05), (.56, .12), (.42, .20), (.46, .30), (.001, .31)], 24, (0, .82, -.05), 'metal', 'gold')
    for s in (-1, 1): x = s * 1.10; lathe(m, [(.10, 0), (.12, .02), (.04, .06), (.10, .18), (.075, .30), (.05, .33), (.085, .38), (.001, .34)], 16, (x, .82, .22), 'metal', 'gold'); [(sweep(m, [V(x, 1.16, .22), V(x + a * .5, 1.42, .22), V(x + a, 1.60 + b, .24)], [(-.006, .006), (-.006, -.006), (.006, -.006), (.006, .006)], 'metal', 'gold', closed=True), blob(m, (x + a, 1.63 + b, .24), (.055, .075, .055), 'metal', 'gold', 10)) for a, b in ((-.14, 0), (.02, .14), (.15, .03))]; lathe(m, [(.09, 0), (.08, .02), (.02, .05), (.025, .20), (.015, .30), (.05, .36), (.006, .365)], 14, (s * .66, .82, .44), 'metal', 'gold'); cyl(m, (s * .66, 1.18, .44), (s * .66, 1.36, .44), .016, .019, 8, 'paint', 'red'); flame(m, s * .66, 1.36, .44, 1.4)
    lathe(m, [(.07, 0), (.11, .05), (.13, .12), (.12, .13), (.001, .11)], 18, (0, .82, .48), 'metal', 'bronze'); [cyl(m, (a, .92, .48), (a * 1.3, 1.12, .48), .003, None, 4, 'paint', 'deepred') for a in (-.03, 0, .03)]
def panel_(m, x, y, z, w, h, pal='gold'): [bx(m, x + a, y - h / 2 + b, z, c, d, .012, 'metal', pal) for a, b, c, d in ((0, 0, w, .012), (0, h - .012, w, .012), (-w / 2, 0, .012, h), (w / 2, 0, .012, h))]; return blob(m, (x, y, z), (w * .20, h * .26, .02), 'metal', pal, 10)
@fu('shinzen')
def _(m):
    for i, (y, w, d) in enumerate(((0, 2.6, 1.3), (.30, 2.2, .90), (.62, 1.7, .48))): bx(m, 0, y, -.2 + i * -.18, w, .32, d, 'shiraki', 'sugi')
    lathe(m, [(.001, .010), (.15, .010), (.165, .004), (.165, 0)], 26, layer='metal', pal='sky') if False else None; T = Mesh(); lathe(T, [(.001, .012), (.150, .012), (.165, .005), (.165, 0)], 28, layer='metal', pal='white'); T.xf((np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float), V(0, 1.27, -.56))); m.put(T); [bars(m, [(s * .02, .94, -.56), (s * .10, 1.03, -.53), (s * .17, 1.16, -.55)], .012, 'paint', 'black') for s in (-1, 1)]; bx(m, 0, .94, -.56, .26, .03, .14, 'paint', 'black')
    r = np.random.default_rng(5)
    for s in (-1, 1): lathe(m, [(.04, 0), (.065, .05), (.055, .14), (.03, .19), (.036, .20), (.001, .18)], 12, (s * .62, .94, -.56), 'paint', 'white'); [quad(m, p, p + V(.02, .055, .02), p + V(.0, .10, .01), p + V(-.03, .05, -.01), 'paint', 'green', n=V(r.normal(0, .5), .4, 1)) for p in (V(s * .62, 1.14, -.56) + V(r.normal(0, .06), r.random() * .36, r.normal(0, .05)) for _ in range(34))]; bars(m, [(s * .62, 1.12, -.56), (s * .60, 1.50, -.55)], .006, 'beam', 'dark')
    for x, k in ((-.34, 0), (.34, 1)): sanbo(m, x, .62, -.24, k)
    for s in (-1, 1): bars(m, [(s * .92, .62, -.34), (s * .92, 1.50, -.34)], .010, 'beam', 'sugi'); [quad(m, (s * .92 + e * (.03 + .035 * i) - .035, 1.40 - i * .09, -.33 + .004 * i), (s * .92 + e * (.03 + .035 * i) + .035, 1.38 - i * .09, -.33 + .004 * i), (s * .92 + e * (.03 + .035 * i) + .035, 1.48 - i * .09, -.33 + .004 * i), (s * .92 + e * (.03 + .035 * i) - .035, 1.50 - i * .09, -.33 + .004 * i), 'paint', 'white', n=V(0, 0, 1)) for i in range(4) for e in (-1, 1)]
    a = np.linspace(-1, 1, 17); P = [V(t * 1.6, 2.35 - .20 * (1 - t * t), -.30) for t in a]; [sweep(m, [p + V(0, np.cos(i * 1.5 + q) * .03, np.sin(i * 1.5 + q) * .03) for i, p in enumerate(P)], [(np.cos(b) * .035, np.sin(b) * .035) for b in np.linspace(0, 6.283, 7)[:-1]], 'straw', 'straw', closed=True) for q in (0, np.pi)]; [quad(m, (x + e * .03 * i - .04, 2.02 - .08 * i, -.29), (x + e * .03 * i + .04, 2.0 - .08 * i, -.29), (x + e * .03 * i + .04, 2.09 - .08 * i, -.29), (x + e * .03 * i - .04, 2.11 - .08 * i, -.29), 'paint', 'white', n=V(0, 0, 1)) for x in (-.9, -.3, .3, .9) for i in range(4) for e in ((-1) ** i,)]
def sanbo(m, x, y, z, k=0):
    bx(m, x, y, z, .19, .15, .19, 'shiraki', 'sugi'); bx(m, x, y + .15, z, .30, .012, .30, 'shiraki', 'sugi'); [bx(m, x + a, y + .16, z + b, c, .035, d, 'shiraki', 'sugi') for a, b, c, d in ((-.145, 0, .01, .30), (.145, 0, .01, .30), (0, .145, .30, .01), (0, -.145, .30, .01))]
    if k == 0: blob(m, (x, y + .20, z), (.10, .042, .10), 'paint', 'white', 14); blob(m, (x, y + .265, z), (.075, .034, .075), 'paint', 'white', 14); blob(m, (x, y + .315, z), (.034, .030, .034), 'paint', 'persim', 10)
    else: [lathe(m, [(.02, 0), (.045, .03), (.030, .09), (.012, .11), (.001, .112)], 10, (x + a, y + .16, z), 'paint', 'white') for a in (-.06, .06)]
    return m
@fu('sanbo')
def _(m): sanbo(m, 0, 0, 0)
@fu('ro')
def _(m):
    """the smith's hearth with its box bellows"""
    r = np.random.default_rng(6); box(m, -.80, 0, -.55, .80, .34, .55, 'tsuchikabe', 'tea', taper=.06); box(m, -.80, .34, -.55, .80, .80, -.36, 'tsuchikabe', 'soot'); g = np.linspace(-1, 1, 11); X, Z = np.meshgrid(g, g); H = .345 + .07 * np.exp(-(X ** 2 + Z ** 2) * 2.4) + r.normal(0, .006, X.shape); grid(m, np.stack([X * .42, H, Z * .34 + .06], -1), UP, np.stack([X * .4, Z * .3], -1), 'paint', 'soot')
    for i in range(34): a, q = r.random() * 6.28, r.random() ** .6 * .26; p = V(np.cos(a) * q, .40 + .04 * (1 - q / .26), .06 + np.sin(a) * q * .8); cyl(m, p - V(.022, 0, 0), p + V(.02, .012, r.normal(0, .02)), .019, None, 6, 'paint', 'glow', flag=EMBER)
    [flame(m, a, .41, .06 + b, k) for a, b, k in ((0, 0, 4.2), (.09, .03, 3.0), (-.10, -.02, 3.4), (.03, -.08, 2.6))]; bars(m, [(.05, .43, .08), (.75, .50, .52)], .012, 'metal', 'iron'); bx(m, -.02, .43, .06, .12, .02, .03, 'paint', 'glow', flag=EMBER)
    bx(m, -1.48, .06, -.05, 1.16, .58, .40, 'planks', 'susu'); [bx(m, x, .0, -.05, .06, .66, .43, 'planks', 'dark') for x in (-1.95, -1.48, -1.0)]; cyl(m, (-2.06, .36, -.05), (-2.40, .36, -.05), .016, None, 8, 'beam', 'ochre'); cyl(m, (-2.40, .36, -.15), (-2.40, .36, .05), .018, None, 8, 'beam', 'ochre'); cyl(m, (-.92, .22, -.05), (-.70, .30, -.02), .05, None, 9, 'tsuchikabe', 'clay')
@fu('kanadoko')
def _(m):
    lathe(m, [(.27, 0), (.25, .10), (.24, .42), (.001, .42)], 14, layer='beam', pal='ochre'); bx(m, 0, .42, 0, .30, .13, .16, 'metal', 'iron'); bx(m, .05, .55, 0, .16, .018, .025, 'paint', 'glow', flag=EMBER); bars(m, [(.10, .56, 0), (.56, .60, .14)], .008, 'metal', 'iron')
    bx(m, -.52, 0, .20, .22, .10, .10, 'metal', 'iron'); cyl(m, (-.52, .06, .20), (-.30, .62, .02), .016, None, 7, 'beam', 'ochre'); lathe(m, [(.16, 0), (.19, .05), (.20, .30), (.18, .30), (.17, .24), (.001, .23)], 16, (.52, 0, -.36), 'planks', 'ochre'); [cyl(m, (0, 0, 0), (0, .0, 0), .001, None, 3, 'metal', 'iron')] if False else None
@fu('teppodai')
def _(m):
    bx(m, 0, .56, 0, 1.70, .07, .62, 'planks', 'ochre'); [bx(m, x, 0, z, .09, .56, .09, 'beam', 'tea') for x in (-.76, .76) for z in (-.22, .22)]
    for i, z in enumerate((-.20, -.10, .0)): cyl(m, (-.70, .655, z), (.36, .655, z), .015, .012, 8, 'metal', 'iron')
    bars(m, [(-.62, .665, .16), (-.30, .67, .17), (.10, .67, .15), (.55, .66, .15)], .024, 'planks', 'kuri', .035); [bx(m, x, .63, .05, .05, .02, .10, 'metal', c) for x, c in ((.50, 'gold'), (.60, 'iron'), (.70, 'gold'))]; bx(m, .62, .63, -.20, .18, .07, .06, 'metal', 'iron'); [cyl(m, (.42 + .05 * i, .64, .24), (.44 + .05 * i, .645, .06), .008, None, 6, 'beam', 'ochre') for i in range(4)]
@fu('ooke')
def _(m):
    """a brewer's vat, taller than a man"""
    lathe(m, [(1.02, 0), (1.05, .4), (1.12, 1.95), (1.05, 1.95), (1.03, 1.62), (.001, 1.60)], 30, layer='planks', pal='sugi'); [lathe(m, [(1.03 + .045 * y + .012, y - .05), (1.03 + .045 * y + .034, y), (1.03 + .045 * y + .012, y + .05)], 30, layer='bamboo', pal='ochre') for y in (.16, .30, 1.30, 1.44, 1.72)]; r = np.random.default_rng(1); g = np.linspace(-1, 1, 15); X, Z = np.meshgrid(g, g); k = X ** 2 + Z ** 2 < 1.05; grid(m, np.stack([X * .72, 1.66 + r.random(X.shape) * .03, Z * .72], -1), UP, np.stack([X, Z], -1), 'paint', 'daikon')
@fu('okebako')
def _(m): lathe(m, [(.26, 0), (.30, .34), (.275, .34), (.25, .04), (.001, .04)], 16, layer='planks', pal='sugi'); [lathe(m, [(.262 + .11 * y, y - .012), (.272 + .11 * y, y), (.262 + .11 * y, y + .012)], 16, layer='bamboo', pal='ochre') for y in (.07, .27)]; cyl(m, (.10, .06, .0), (.34, .74, .10), .016, None, 7, 'bamboo', 'none')
@fu('nb_table')
def _(m):
    bx(m, 0, .74, 0, 1.90, .04, .92, 'planks', 'kuri'); [lathe(m, [(.05, 0), (.055, .06), (.03, .10), (.05, .22), (.03, .34), (.055, .52), (.035, .60), (.05, .74)], 12, (x, 0, z), 'paint', 'kuri') for x in (-.82, .82) for z in (-.34, .34)]; bx(m, 0, .782, 0, 1.96, .006, .98, 'cloth', 'white')
    for a, b, N in (((-.98, .49), (.98, .49), V(0, 0, 1)), ((.98, -.49), (-.98, -.49), V(0, 0, -1)), ((.98, .49), (.98, -.49), V(1, 0, 0)), ((-.98, -.49), (-.98, .49), V(-1, 0, 0))): quad(m, (a[0], .52, a[1]), (b[0], .52, b[1]), (b[0], .787, b[1]), (a[0], .787, a[1]), 'cloth', 'white', n=N, sub=(6, 2), flag=0)
    bx(m, 0, .789, 0, 1.96, .003, .30, 'cloth', 'deepred'); [lathe(m, [(.05, 0), (.045, .01), (.01, .03), (.012, .10), (.04, .13), (.045, .20), (.042, .20), (.036, .14), (.001, .13)], 12, (x, .79, z), 'paint', 'sky') for x, z in ((-.55, .28), (.10, -.30), (.62, .26))]; [lathe(m, [(.05, 0), (.055, .04), (.055, .17), (.018, .23), (.016, .30), (.02, .31), (.001, .31)], 12, (x, .79, z), 'paint', c) for x, z, c in ((-.10, .06, 'green'), (.02, -.02, 'deepred'))]; lathe(m, [(.10, 0), (.17, .04), (.165, .045), (.09, .012), (.001, .010)], 18, (-.40, .79, -.05), 'metal', 'white'); [blob(m, (-.40 + a, .83 + c, -.05 + b), .042, 'paint', p, 9) for a, b, c, p in ((-.05, .02, 0, 'persim'), (.05, .03, 0, 'persim'), (0, -.05, 0, 'red'), (0, 0, .055, 'ochre'))]
    lathe(m, [(.08, 0), (.07, .02), (.015, .05), (.015, .26), (.05, .29), (.004, .295)], 12, (.36, .79, .02), 'metal', 'white'); [bars(m, [(.36, .98, .02), (.36 + s * .09, 1.0, .02), (.36 + s * .12, 1.08, .02)], .007, 'metal', 'white') for s in (-1, 1)]; [(cyl(m, (.36 + a, 1.08, .02), (.36 + a, 1.24, .02), .011, None, 7, 'paint', 'daikon'), flame(m, .36 + a, 1.242, .02, 1.1)) for a in (-.12, 0, .12)]; quad(m, (.55, .792, -.12), (.86, .792, -.16), (.88, .792, -.38), (.57, .792, -.34), 'gaku', uv=(.01, .51, .32, .99), n=UP)
@fu('nb_isu')
def _(m):
    bx(m, 0, .44, 0, .50, .07, .48, 'cloth', 'deepred'); [bars(m, [(x, 0, .20), (x, .44, .20)], .022, 'paint', 'kuri') for x in (-.22, .22)]; [bars(m, [(x, 0, -.20), (x, .5, -.20), (x, 1.12, -.27)], .022, 'paint', 'kuri') for x in (-.22, .22)]; quad(m, (-.20, .62, -.205), (.20, .62, -.205), (.20, 1.08, -.255), (-.20, 1.08, -.255), 'cloth', 'deepred', n=V(0, .1, 1)); quad(m, (.20, .62, -.225), (-.20, .62, -.225), (-.20, 1.08, -.275), (.20, 1.08, -.275), 'cloth', 'deepred', n=V(0, -.1, -1)); [bars(m, [(-.22, y, z), (.22, y, z)], .016, 'paint', 'kuri') for y, z in ((.16, .20), (.62, -.215), (1.10, -.268), (.16, -.20))]; [blob(m, (x, 1.14, -.275), .028, 'metal', 'gold', 8) for x in (-.22, .22)]; [cyl(m, (-.19 + i * .054, .66 + (i % 2) * 0, -.203), (-.19 + i * .054, .66, -.198), .006, None, 5, 'metal', 'gold') for i in range(8)]
def rug(m, w, d, pals):
    for i, (e, p) in enumerate(pals): quad(m, (-w / 2 + e, .004 + i * .0012, d / 2 - e), (w / 2 - e, .004 + i * .0012, d / 2 - e), (w / 2 - e, .004 + i * .0012, -d / 2 + e), (-w / 2 + e, .004 + i * .0012, -d / 2 + e), 'cloth', p, n=UP, sub=(4, 3))
    y = .004 + len(pals) * .0012
    for x in np.arange(-w / 2 + .62, w / 2 - .5, .42):
        for z in np.arange(-d / 2 + .62, d / 2 - .5, .42): [quad(m, (x + a * k, y, z + b * k), (x - b * k * .4, y, z + a * k * .4), (x - a * k, y, z - b * k), (x + b * k * .4, y, z - a * k * .4), 'cloth', c, n=UP) for a, b, k, c in ((1, 0, .13, 'gold'), (0, 1, .13, 'gold'), (.7, .7, .08, 'indigo'), (.7, -.7, .08, 'indigo'))]
@fu('nb_rug')
def _(m): rug(m, 4.2, 3.0, ((0, 'gold'), (.06, 'navy'), (.26, 'gold'), (.30, 'deepred')))
@fu('tg_rug')
def _(m): rug(m, 3.4, 3.4, ((0, 'indigo'), (.12, 'gold'), (.17, 'moss'), (.40, 'gold'), (.44, 'persim')))
@fu('nb_tana')
def _(m):
    r = np.random.default_rng(7); bx(m, 0, 0, 0, 1.70, .80, .46, 'planks', 'kuri'); [panel_(m, x, .42, .236, .46, .58, 'kuri') for x in (-.54, 0, .54)]; [bx(m, x, .8, -.10, .04, 1.30, .26, 'planks', 'kuri') for x in (-.83, 0, .83)]; [bx(m, 0, y, -.10, 1.70, .03, .26, 'planks', 'kuri') for y in (1.18, 1.62, 2.08)]; quad(m, (-.85, .8, -.225), (.85, .8, -.225), (.85, 2.1, -.225), (-.85, 2.1, -.225), 'planks', 'dark', n=V(0, 0, 1))
    for y in (.80, 1.21, 1.65):
        for x in np.arange(-.72, .78, .14):
            if abs(x) < .06: continue
            q = r.random()
            if q < .45: [bx(m, x - .035 + i * .035, y, -.10, .03, .20 + .06 * r.random(), .17, 'paint', ('deepred', 'moss', 'kuri', 'navy', 'tea')[r.integers(5)]) for i in range(3)]
            elif q < .8: lathe(m, [(.036, 0), (.042, .03), (.042, .13), (.014, .18), (.013, .24), (.001, .24)], 10, (x, y, -.08), 'paint', ('green', 'sky', 'persim', 'plum', 'deepred')[r.integers(5)])
            else: lathe(m, [(.03, 0), (.055, .05), (.06, .12), (.03, .17), (.035, .18), (.001, .17)], 12, (x, y, -.08), 'metal', 'gold')
@fu('globe')
def _(m):
    lathe(m, [(.20, 0), (.18, .03), (.04, .08), (.03, .40), (.05, .46), (.02, .50)], 14, layer='paint', pal='kuri'); n = 17; a, b = np.meshgrid(np.linspace(-np.pi / 2, np.pi / 2, n), np.linspace(-np.pi / 2, np.pi / 2, n))
    for s, cy in ((1, .27), (-1, .73)): D = np.stack([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b) * s], -1); u = (.5 + D[..., 0] * .39 * s) / 3; v = .5 + (cy - D[..., 1] * .205) / 2; grid(m, D * .26 + V(0, .84, 0), D, np.stack([u, v], -1) * TILE['gaku'], 'gaku')
    q = np.linspace(0, 2 * np.pi, 29); P = [V(np.cos(t) * .30, .84 + np.sin(t) * .30, 0) for t in q]; sweep(m, P, [(-.018, .006), (-.018, -.006), (.018, -.006), (.018, .006)], 'metal', 'gold', closed=True, up=V(0, 0, 1)); lathe(m, [(.275, .84), (.36, .84), (.36, .82), (.275, .82)], 28, layer='paint', pal='kuri')
@fu('saidan')
def _(m):
    """altar of the southern-barbarian temple"""
    bx(m, 0, 0, 0, 3.0, .16, 1.6, 'planks', 'kuri'); bx(m, 0, .16, -.20, 2.1, .84, .72, 'planks', 'kuri'); bx(m, 0, 1.0, -.20, 2.2, .012, .80, 'cloth', 'white'); quad(m, (-1.1, .56, .202), (1.1, .56, .202), (1.1, 1.01, .202), (-1.1, 1.01, .202), 'cloth', 'white', n=V(0, 0, 1)); quad(m, (-.34, .30, .206), (.34, .30, .206), (.34, 1.012, .206), (-.34, 1.012, .206), 'cloth', 'deepred', n=V(0, 0, 1)); bx(m, 0, .52, .21, .05, .30, .008, 'metal', 'gold'); bx(m, 0, .68, .21, .20, .05, .008, 'metal', 'gold')
    lathe(m, [(.12, 0), (.10, .03), (.03, .07), (.03, .16)], 14, (0, 1.01, -.22), 'metal', 'gold'); bx(m, 0, 1.16, -.22, .055, .92, .04, 'metal', 'gold'); bx(m, 0, 1.72, -.22, .52, .055, .04, 'metal', 'gold')
    for x in (-.86, -.58, .58, .86): lathe(m, [(.07, 0), (.06, .02), (.015, .05), (.015, .28), (.045, .31), (.004, .315)], 12, (x, 1.01, -.20), 'metal', 'gold'); h = .34 if abs(x) < .7 else .24; cyl(m, (x, 1.32, -.20), (x, 1.32 + h, -.20), .016, None, 8, 'paint', 'daikon'); flame(m, x, 1.322 + h, -.20, 1.4)
@fu('nagaisu')
def _(m): bx(m, 0, .42, 0, 2.3, .05, .36, 'planks', 'kuri'); bx(m, 0, .62, -.20, 2.3, .26, .035, 'planks', 'kuri'); [bx(m, x, 0, -.02, .05, .90, .40, 'planks', 'kuri') for x in (-1.12, 1.12)]
@fu('tg_table')
def _(m):
    lathe(m, [(.62, .80), (.64, .78), (.62, .75), (.50, .72), (.46, .66), (.10, .64)], 28, layer='paint', pal='deepred'); lathe(m, [(.001, .806), (.60, .806), (.62, .80)], 28, layer='paint', pal='kuri'); [sweep(m, [V(np.cos(a) * .42, .68, np.sin(a) * .42), V(np.cos(a) * .47, .45, np.sin(a) * .47), V(np.cos(a) * .36, .12, np.sin(a) * .36), V(np.cos(a) * .44, 0, np.sin(a) * .44)], [(-.03, .03), (-.03, -.03), (.03, -.03), (.03, .03)], 'paint', 'deepred', closed=True) for a in np.linspace(0, 2 * np.pi, 6)[:-1]]
    lathe(m, [(.05, 0), (.085, .03), (.09, .08), (.05, .12), (.02, .135), (.001, .15)], 14, (0, .806, 0), 'paint', 'indigo'); cyl(m, (.08, .87, 0), (.15, .92, 0), .012, .008, 7, 'paint', 'indigo'); [lathe(m, [(.016, 0), (.03, .02), (.038, .045), (.034, .045), (.001, .02)], 10, (np.cos(a) * .30, .806, np.sin(a) * .30), 'paint', 'white') for a in (.3, 1.7, 3.2, 4.6)]; lathe(m, [(.05, 0), (.11, .03), (.105, .034), (.001, .014)], 14, (.18, .806, -.24), 'paint', 'white'); [blob(m, (.18 + a, .845, -.24 + b), .030, 'paint', 'persim', 7) for a, b in ((-.03, 0), (.03, .02), (.0, -.04))]
@fu('tg_isu')
def _(m): lathe(m, [(.15, 0), (.20, .08), (.215, .23), (.20, .38), (.155, .46), (.001, .465)], 18, layer='paint', pal='white'); [lathe(m, [(r, y), (r + .006, y + .012), (r, y + .024)], 18, layer='paint', pal='indigo') for y, r in ((.05, .180), (.385, .196))]; [blob(m, (np.cos(a) * .200, .23, np.sin(a) * .200), (.05, .07, .05), 'paint', 'indigo', 8) for a in np.linspace(0, 6.283, 7)[:-1]]
@fu('tg_tsubo')
def _(m):
    P = [(.13, 0), (.17, .05), (.24, .30), (.27, .52), (.22, .72), (.11, .80), (.10, .90), (.15, .97), (.13, .97), (.08, .90), (.001, .84)]; lathe(m, P, 24, layer='paint', pal='white'); [lathe(m, [(r, y), (r + .004, y + h / 2), (r, y + h)], 24, layer='paint', pal='indigo') for y, r, h in ((.05, .172, .03), (.10, .187, .012), (.70, .232, .02), (.92, .124, .02))]
    for i, a in enumerate(np.linspace(0, 6.283, 9)[:-1]): c, s = np.cos(a), np.sin(a); y = .42 + .10 * (i % 2); quad(m, V(c * .262 + s * .075, y - .09, s * .262 - c * .075), V(c * .262 - s * .075, y - .09, s * .262 + c * .075), V(c * .276 - s * .03, y + .10, s * .276 + c * .03), V(c * .276 + s * .06, y + .08, s * .276 - c * .06), 'paint', 'indigo', n=V(c, 0, s))
@fu('tg_toro')
def _(m):
    """red silk lantern, hung"""
    a = np.linspace(-1, 1, 11); lathe(m, [(.08 + .20 * (1 - t * t) ** .6, -.30 + t * .20) for t in a], 20, layer='paint', pal='red', flag=LAMP); [lathe(m, [(.001, h), (.10, h), (.10, h + .03), (.001, h + .03)], 16, layer='metal', pal='gold') for h in (-.53, -.10)]; cyl(m, (0, -.07, 0), (0, .5, 0), .005, None, 4, 'cloth', 'ochre', False); [bars(m, [(np.cos(t) * .05, -.53, np.sin(t) * .05), (np.cos(t) * .06, -.80, np.sin(t) * .06)], .004, 'cloth', 'gold') for t in np.linspace(0, 6.283, 13)[:-1]]
@fu('soban')
def _(m): lathe(m, [(.24, .30), (.27, .325), (.262, .325), (.24, .312), (.001, .312)], 12, layer='paint', pal='kuri'); [sweep(m, [V(np.cos(a) * .19, .30, np.sin(a) * .19), V(np.cos(a) * .215, .16, np.sin(a) * .215), V(np.cos(a) * .17, 0, np.sin(a) * .17)], [(-.022, .012), (-.022, -.012), (.022, -.012), (.022, .012)], 'paint', 'kuri', closed=True) for a in np.linspace(.78, 7.06, 5)[:-1]]; [lathe(m, [(.026, 0), (.055, .035), (.052, .037), (.001, .015)], 12, (x, .312, z), 'metal' if g else 'paint', 'gold' if g else 'white') for x, z, g in ((-.10, .08, 1), (.06, .10, 1), (0, -.04, 0), (-.13, -.08, 0), (.13, -.06, 0))]
@fu('bandaji')
def _(m): bx(m, 0, 0, 0, 1.0, .80, .46, 'planks', 'kuri'); [plate(m, x, y, .234, .14, .14, 'gold') for x in (-.41, .41) for y in (.08, .72)]; [cyl(m, (x, .56, .23), (x, .56, .242), .055, None, 16, 'metal', 'gold') for x in (-.24, 0, .24)]; bx(m, 0, .395, .232, .98, .010, .008, 'metal', 'gold'); bx(m, 0, .30, .236, .12, .16, .012, 'metal', 'gold'); lathe(m, [(.08, 0), (.17, .08), (.205, .19), (.17, .30), (.085, .37), (.09, .39), (.08, .39), (.001, .36)], 22, (.22, .80, 0), 'paint', 'white'); lathe(m, [(.05, 0), (.09, .05), (.085, .14), (.035, .22), (.05, .27), (.001, .26)], 16, (-.25, .80, 0), 'paint', 'patina')
@fu('fuzukue')
def _(m): bx(m, 0, .27, 0, .92, .026, .36, 'planks', 'kuri'); [bx(m, x, 0, 0, .03, .27, .32, 'planks', 'kuri') for x in (-.40, .40)]; quad(m, (-.26, .298, .14), (.16, .298, .14), (.16, .298, -.13), (-.26, .298, -.13), 'paint', 'daikon', n=UP); [quad(m, (-.21 + i * .055, .2985, .09), (-.19 + i * .055, .2985, .09), (-.19 + i * .055, .2985, -.09), (-.21 + i * .055, .2985, -.09), 'paint', 'black', n=UP) for i in range(6)]; bx(m, .29, .296, .0, .10, .022, .15, 'paint', 'black'); cyl(m, (.20, .305, -.10), (.24, .31, .10), .005, None, 5, 'bamboo', 'none')
@fu('kicho')
def _(m):
    bx(m, 0, 0, 0, .34, .09, .26, 'paint', 'black'); [cyl(m, (x, .09, 0), (x, 1.20, 0), .015, None, 8, 'paint', 'black') for x in (-.09, .09)]; cyl(m, (-.92, 1.20, 0), (.92, 1.20, 0), .017, None, 8, 'paint', 'black')
    for i in range(5):
        x = -.88 + i * .352; n = 7; u = np.linspace(0, .35, n); ys = np.array([1.18, .85, .5, .22, .03]); P = np.stack([np.stack([x + u, np.full(n, y), .035 + .018 * np.sin(u / .35 * 9.4 + i) * (1.2 - y)], -1) for y in ys[::-1]]); [grid(m, P[k:k + 2], V(0, 0, 1), P[k:k + 2][..., :2], 'cloth', c) for k, c in enumerate(('deepred', 'persim', 'pink', 'white'))]; bars(m, [(x + .175, 1.19, .062), (x + .175, .30, .062)], .002, 'cloth', 'deepred', .014)
@fu('bongoza')
def _(m):
    bx(m, 0, 0, 0, 3.8, .07, 1.10, 'tatami', 'none', faces='xXzZY'); bx(m, 0, .071, 0, 3.6, .010, .80, 'cloth', 'white'); r = np.random.default_rng(8); lathe(m, [(.050, 0), (.055, .05), (.045, .10), (.001, .105)], 14, (0, .081, .10), 'bamboo', 'kuri')
    for x, z, a in ((.16, .05, .4), (.22, .12, 1.1)): T = Mesh(); bx(T, 0, 0, 0, .024, .024, .024, 'paint', 'white'); quad(T, (-.004, .0245, .004), (.004, .0245, .004), (.004, .0245, -.004), (-.004, .0245, -.004), 'paint', 'red', n=UP); m.put(T, x, .081, z, a)
    for x in (-1.45, -.85, .8, 1.40):
        for z in (-.27, .27): [bx(m, x + r.normal(0, .02) + k // 5 * .06, .081 + (k % 5) * .009, z, .045, .008, .10, 'shiraki', 'sugi') for k in range(r.integers(4, 12))]
@fu('kaiba')
def _(m):
    r = np.random.default_rng(9); bx(m, 0, 0, 0, 1.0, .06, .44, 'shiraki', 'sugi'); [box(m, *b, 'shiraki', 'sugi') for b in ((-.5, 0, -.24, .5, .42, -.20), (-.5, 0, .20, .5, .42, .24), (-.5, 0, -.2, -.46, .42, .2), (.46, 0, -.2, .5, .42, .2))]; blob(m, (0, .30, 0), (.45, .20, .20), 'straw', 'straw', 12); [bars(m, [(x, .42 + h * .4, z), (x + a, .50 + h, z + b)], .004, 'straw', 'straw') for x, z, a, b, h in zip(r.uniform(-.4, .4, 40), r.uniform(-.18, .18, 40), r.normal(0, .06, 40), r.normal(0, .06, 40), r.random(40) * .06)]
@fu('kasa')
def _(m):
    """an open paper umbrella, drying"""
    from forms import paper
    T = Mesh(); paper(T, [(.60, .085), (.36, .19), (.24, .235), (.02, .30)], ('accent', 'daikon', 'accent'), runner=.02); cyl(T, (0, -.52, 0), (0, .33, 0), .011, None, 8, 'bamboo', 'kuri'); lathe(T, [(.03, .29), (.012, .34), (.001, .35)], 10, layer='cloth', pal='black'); c, s = np.cos(1.95), np.sin(1.95); T.xf((np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), V(0, .595, 0))); m.put(T)
@fu('kasahone')
def _(m): [cyl(m, (x, .04 + (i % 3) * .035, z), (x + .04, .05 + (i % 3) * .035, z + .72), .011, None, 5, 'bamboo', 'none') for i, (x, z) in enumerate((-.2 + .024 * k, -.36) for k in range(18))]; pot(m, .42, 0, .1, [(.10, 0), (.13, .05), (.13, .12), (.12, .12), (.11, .05), (.001, .04)], 'clay', 14); cyl(m, (.44, .06, .10), (.56, .26, .06), .008, None, 6, 'bamboo', 'none'); bx(m, -.02, .0, .55, .50, .10, .32, 'paint', 'daikon')
@fu('iko')
def _(m):
    """a kimono spread on its stand"""
    [bx(m, x, 0, 0, .07, .06, .40, 'paint', 'black') for x in (-.80, .80)]; [cyl(m, (x, .06, 0), (x, 1.62, 0), .017, None, 8, 'paint', 'black') for x in (-.80, .80)]; cyl(m, (-.92, 1.60, 0), (.92, 1.60, 0), .018, None, 8, 'paint', 'black'); q = lambda x0, x1, y0, y1, l, p, z=.03, uv=None: quad(m, (x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), l, p, n=V(0, 0, 1), sub=(3, 5), uv=uv)
    q(-.36, .36, .16, 1.60, 'kin_b', 'none', .034, (.02, .20, .32, .80)); [q(a, b, .82, 1.60, 'kin_b', 'none', .032, u) for a, b, u in ((-.74, -.37, (.40, .30, .56, .62)), (.37, .74, (.60, .30, .76, .62)))]; q(-.36, .36, .10, .16, 'cloth', 'deepred', .036); [q(a, b, .79, .82, 'cloth', 'deepred', .036) for a, b in ((-.74, -.37), (.37, .74))]; quad(m, (.74, .10, -.01), (-.74, .10, -.01), (-.74, 1.60, -.01), (.74, 1.60, -.01), 'cloth', 'deepred', n=V(0, 0, -1)); bars(m, [(-.09, 1.58, .040), (0, 1.36, .040), (.09, 1.58, .040)], .002, 'cloth', 'white', .03)
@fu('maku')
def _(m):
    """one breadth of the striped stage curtain, in folds"""
    a = np.linspace(-.5, .5, 19); rows = [np.stack([a * 1.72, np.full(19, y), (.085 - .045 * k) * np.sin(a * np.pi * 7 + .5)], -1) for k, y in ((0, 0), (.4, 1.6), (1, 3.74))]; P = np.stack(rows); s = np.stack([-(.085 - .045 * k) * np.cos(a * np.pi * 7 + .5) * np.pi * 7 / 1.72 for k in (0, .4, 1)]); N = np.stack([s, np.zeros_like(s), np.ones_like(s)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); grid(m, P, N, P[..., :2], 'cloth', 'accent')
@fu('zen')
def _(m): bx(m, 0, .18, 0, .34, .014, .34, 'paint', 'deepred'); [bx(m, a, .194, b, c, .016, d, 'paint', 'black') for a, b, c, d in ((0, .166, .34, .008), (0, -.166, .34, .008), (.166, 0, .008, .34), (-.166, 0, .008, .34))]; [bars(m, [(x * .13, .18, z * .13), (x * .15, .08, z * .15), (x * .14, 0, z * .14)], .014, 'paint', 'deepred') for x in (-1, 1) for z in (-1, 1)]; [pot(m, x, .194, z, [(.026, 0), (.05, .03), (.058, .058), (.054, .058), (.001, .04)], c, 12) for x, z, c in ((-.085, .085, 'black'), (.085, .085, 'deepred'))]; blob(m, (-.085, .245, .085), (.05, .02, .05), 'paint', 'white', 10); bx(m, 0, .195, -.06, .20, .010, .08, 'paint', 'indigo'); blob(m, (0, .213, -.06), (.085, .014, .026), 'paint', 'fish', 9); pot(m, .12, .194, -.01, [(.012, 0), (.03, .02), (.028, .021), (.001, .008)], 'deepred', 10); [cyl(m, (-.13, .20, .145 + e), (.11, .20, .150 + e), .003, None, 4, 'paint', 'deepred') for e in (0, .008)]
@fu('shogi')
def _(m): [bars(m, [(s * .20, .0, z), (-s * .20, .40, z)], .012, 'paint', 'black') for s in (-1, 1) for z in (-.17, .17)]; [bars(m, [(s * .20, y, -.19), (s * .20, y, .19)], .014, 'paint', 'black') for s in (-1, 1) for y in (.0, .40)]; quad(m, (-.20, .405, .16), (.20, .405, .16), (.20, .405, -.16), (-.20, .405, -.16), 'cloth', 'deepred', n=UP)
@fu('hakken')
def _(m): lathe(m, [(.001, -.05), (.46, -.05), (.50, .0)], 20, layer='paint', pal='cream', flag=LAMP); lathe(m, [(.50, 0), (.30, .12), (.02, .16)], 20, layer='paint', pal='cream', flag=LAMP); [bars(m, [(np.cos(a) * .50, .002, np.sin(a) * .50), (np.cos(a) * .30, .122, np.sin(a) * .30), (0, .165, 0)], .005, 'paint', 'black') for a in np.linspace(0, 6.283, 9)[:-1]]; lathe(m, [(.505, -.012), (.515, 0), (.505, .012)], 24, layer='paint', pal='black'); cyl(m, (0, .16, 0), (0, .80, 0), .006, None, 5, 'metal', 'iron', False)
@fu('chochin')
def _(m): t = np.linspace(-1, 1, 15); lathe(m, [(.07 + .075 * (1 - a ** 4) + .004 * (-1) ** i, -.24 + a * .17) for i, a in enumerate(t)], 16, layer='paint', pal='accent', flag=LAMP); [lathe(m, [(.001, h), (.08, h), (.08, h + .03), (.001, h + .03)], 14, layer='paint', pal='black') for h in (-.44, -.07)]; cyl(m, (0, -.04, 0), (0, .10, 0), .005, None, 4, 'metal', 'iron', False)
@fu('shogidan')
def _(m): bx(m, 0, .36, 0, 1.70, .05, .66, 'shiraki', 'sugi'); [bx(m, x, 0, z, .07, .36, .07, 'beam', 'tea') for x in (-.74, .74) for z in (-.26, .26)]; bx(m, 0, .412, 0, 1.74, .008, .70, 'cloth', 'red'); quad(m, (-.87, .24, .352), (.87, .24, .352), (.87, .42, .352), (-.87, .42, .352), 'cloth', 'red', n=V(0, 0, 1))
@fu('agemise')
def _(m):
    """the shop's folding bench, let down in front of the lattice for the wares"""
    bx(m, 0, .345, 0, 1.66, .05, .66, 'shiraki', 'kuri'); [bx(m, 0, .285, z, 1.60, .06, .045, 'beam', 'dark') for z in (-.28, .28)]; [(bx(m, x, 0, z, .075, .345, .075, 'beam', 'dark')) for x in (-.72, .72) for z in (-.26, .26)]; [bx(m, x, .10, 0, .045, .05, .50, 'beam', 'dark') for x in (-.72, .72)]
@fu('shinagaki')
def _(m): bx(m, 0, 0, 0, .70, 1.02, .03, 'shiraki', 'sugi'); quad(m, (-.31, .045, .017), (.31, .045, .017), (.31, .975, .017), (-.31, .975, .017), 'gaku', uv=(2.02 / 3, .51, 2.98 / 3, .99), n=V(0, 0, 1))
@fu('sudare')
def _(m): quad(m, (-.86, 0, 0), (.86, 0, 0), (.86, 1.0, 0), (-.86, 1.0, 0), 'bamboo', 'moss', n=V(0, 0, 1), sub=(2, 3)); [bx(m, x, 0, 0, .055, 1.0, .010, 'cloth', 'green') for x in (-.83, -.28, .28, .83)]; cyl(m, (-.88, 0, .02), (.88, 0, .02), .045, None, 10, 'bamboo', 'none'); bx(m, 0, .98, 0, 1.74, .10, .014, 'cloth', 'green'); [bars(m, [(x, 1.0, .02), (x, -.18, .035)], .012, 'cloth', 'deepred') for x in (-.5, .5)]
@fu('makimono')
def _(m): bx(m, 0, 0, 0, .95, .72, .34, 'planks', 'susu'); [box(m, -.46 + i * .23, .04 + j * .22, .14, -.25 + i * .23, .23 + j * .22, .172, 'paint', 'soot') for i in range(4) for j in range(3)]; r = np.random.default_rng(10); [cyl(m, (-.41 + i * .23 + a, .075 + j * .22 + b, .165), (-.41 + i * .23 + a, .075 + j * .22 + b, .185 + r.random() * .02), .024, None, 9, 'cloth', ('indigo', 'moss', 'deepred', 'tea', 'cream')[r.integers(5)]) for i in range(4) for j in range(3) for a, b in ((0, 0), (.05, 0), (.10, 0), (.025, .045), (.075, .045))]
@fu('fudana')
def _(m): bx(m, 0, 0, 0, 2.4, 1.80, .42, 'planks', 'susu'); [(box(m, -1.17 + i * .39, .06 + j * .43, .15, -.81 + i * .39, .45 + j * .43, .214, 'paint', 'soot'), (i * 3 + j) % 4 and lathe(m, [(.12, 0), (.15, .10), (.14, .10), (.001, .03)], 12, (-.99 + i * .39, .07 + j * .43, .12), 'bamboo', 'none')) for i in range(6) for j in range(4)]
@fu('tawara')
def _(m):
    from models_wares import bale
    for k, xs in enumerate(((-.70, 0, .70), (-.35, .35), (0,))): [bale(m, x, .345 * k, 0, 0, 1.) for x in xs]
@fu('tawara2')
def _(m):
    from models_wares import bale
    for z in (-.44, 0, .44):
        for k in range(5): [bale(m, x, .345 * k, z, 0, 1.) for x in ((-.70, 0, .70) if k % 2 == 0 else (-.35, .35))]
