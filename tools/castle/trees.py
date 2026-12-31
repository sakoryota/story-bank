"""Grows tree meshes from a limb skeleton and foliage sprays. Two mesh levels per tree; the far level is baked to impostors in the browser.
usage: python trees.py <outdir>  -> trees.bin.gz, trees.json"""
import sys, json, gzip, numpy as np
from jp import unit, V
LAY = ['b_cedar', 'b_pine', 'b_sakura', 'b_oak', 'b_maple', 'b_bamboo', 'c_leaf', 'c_leaf2', 'c_shrub', 'c_sakura', 'c_maple', 'c_pine', 'c_cedar', 'c_bamboo', 'c_willow']
LI = {k: i for i, k in enumerate(LAY)}; UP = V(0, 1, 0)
class Tree:
    def __init__(s, seed, lod): s.r = np.random.default_rng(seed); s.w = np.random.default_rng(seed + 5000); s.lod = lod; s.P, s.N, s.U, s.M, s.T, s.k = [], [], [], [], [], 0
    def _add(s, P, N, U, M, T): s.P.append(P); s.N.append(unit(N)); s.U.append(U); s.M.append(M); s.T.append(T + s.k); s.k += len(P)
    def limb(s, path, r0, r1, layer, sides=None, sway=0., flare=0.):
        P = np.asarray(path, float); n = sides or max(4, int({0: 9, 1: 5}[s.lod] * min(1, .55 + r0 * 2))); 
        if s.lod and len(P) > 4: P = P[np.linspace(0, len(P) - 1, max(3, len(P) // 2 + 1)).astype(int)]
        t = np.linspace(0, 1, len(P)); r = r0 + (r1 - r0) * t ** .8; r = r * (1 + flare * np.exp(-t * len(P) * .9)); d = unit(np.gradient(P, axis=0)); a = V(1, 0, .01) if abs(d[0][1]) > .8 else UP; x = unit(np.cross(d, a)); y = np.cross(d, x); th = np.linspace(0, 2 * np.pi, n + 1); c, q = np.cos(th), np.sin(th)
        N = x[:, None] * c[None, :, None] + y[:, None] * q[None, :, None]; X = P[:, None] + N * r[:, None, None]; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); U = np.stack([np.broadcast_to(th / 6.2832 * max(1, round(r0 * 6.3)), X.shape[:2]), np.repeat(-L[:, None], n + 1, 1)], -1)
        i = np.arange(len(P) * (n + 1)).reshape(len(P), n + 1); T = np.concatenate([np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:]], -1).reshape(-1, 3), np.stack([i[:-1, :-1], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 3)]); m = X.shape[0] * X.shape[1]
        M = np.zeros((m, 4)); M[:, 0] = LI[layer]; M[:, 1] = .85 if r0 > .12 else .79; M[:, 2] = .5; s._add(X.reshape(-1, 3), N.reshape(-1, 3), U.reshape(-1, 2), np.hstack([M, np.full((m, 1), sway)]), T)
    def card(s, p, ax, nrm, w, h, layer, ao=1., sway=.5, droop=.0, hang=False, shade=None, hue=None, stiff=False):
        ax = unit(ax); side = np.cross(ax, nrm); side = unit(side) if np.linalg.norm(side) > 1e-3 else unit(np.cross(ax, V(.3, .2, .9))); fl = -1 if s.r.random() < .5 else 1; mid = p + ax * h * .5; tip = p + ax * h * .97 - UP * droop * h; o = side * w * .5
        bent = s.lod == 0 and not stiff; R = [p, mid - UP * droop * h * .22, tip] if bent else [p, tip]; vv = [1, .5, 0] if bent else [1, 0]; vv = [1 - v for v in vv] if hang else vv; P = []; U = []
        for q, v in zip(R, vv): P += [q - o, q + o]; U += [(.5 - .5 * fl, v), (.5 + .5 * fl, v)]
        T = [(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4)] if bent else [(0, 1, 3), (0, 3, 2)]; m = len(P); M = np.zeros((m, 5)); M[:, 0] = LI[layer]; M[:, 1] = np.clip(ao, .15, 1) if np.isscalar(ao) else np.repeat(ao, 2); M[:, 2] = s.r.random() if hue is None else hue; M[:, 3] = 1; M[:, 4] = np.repeat(np.linspace(sway * .5, sway, len(R)), 2); s._add(np.array(P), np.tile(shade if shade is not None else nrm, (m, 1)), np.array(U), M, np.array(T))
    def path(s, p, d, L, n=6, wob=.12, up=.0, sag=0.):
        P = [np.asarray(p, float)]; d = unit(np.asarray(d, float))
        for i in range(n): d = unit(d + s.r.normal(0, wob, 3) + UP * (up - sag * i / n)); P.append(P[-1] + d * L / n)
        return np.array(P)
    def blob(s, c, rad, n, layer, size, flat=.8, sway=.6, center=None, down=.45, droop=.0, lift=.15, hue=None, twigs=0, bark=None, inner=.35, stem=None):
        """a clump of foliage: sprays stand out of it on every side, each rolled its own way, so that it has an outline from wherever one looks. Light follows the round of the clump; it is dark under it, inside it, and towards the middle of the tree"""
        n = max(5, int(n * (1., .34)[s.lod])); size = size * (1., 1.60)[s.lod]; o = s.r.uniform(0, 6.28); cc = c if center is None else center; k = np.array([1, flat, 1.]); far = np.linalg.norm(c - cc) + rad
        for i in range(n):
            y = 1 - (i + .5) / n * (1 + down); q = np.sqrt(max(0, 1 - y * y)); a = i * 2.39996 + o; d = V(np.cos(a) * q, y, np.sin(a) * q); rr = inner + (1 - inner) * s.r.random() ** .7; p = c + d * k * rad * rr; ax = unit(d * k + s.r.normal(0, .34, 3) + UP * lift); w = size * s.r.uniform(.78, 1.2)
            nm = unit(d * .9 + UP * .38 + unit(p - cc + 1e-3) * .45); out = np.clip((np.linalg.norm(p + ax * w * .5 - cc) / far - .35) / .65, 0, 1); ao = np.clip(.06 + .36 * (d[1] * .5 + .5) + .30 * rr + .32 * out, .14, 1)
            if i < twigs and s.lod == 0: s.r.normal(0, .05, 3)
            if twigs and s.lod == 0 and i % max(1, n // twigs) == 0:                 # twigs leave the limb one after another and bend out of it: those that go its way from its tip, the others further back
                v = unit(c - stem); a0 = c + (stem - c) * np.clip(.52 * (1 - d @ v) + .14 * s.w.random(), 0, .9); e = p + ax * w * .25; L = np.linalg.norm(e - a0); s.limb([a0, a0 * .75 + (v + d * .35) * L * .25 + e * .25 + s.w.normal(0, .03, 3), e], .019, .007, bark, 3, sway * .6)
            s.card(p, ax, unit(np.cross(ax, s.r.normal(0, 1, 3))), w, w * 1.05, layer, np.array([ao * .70, ao]), sway, droop, shade=nm, hue=hue, stiff=True)
    def arrays(s): return tuple(np.concatenate(a) for a in (s.P, s.N, s.U, s.M, s.T))
SP = {}
def tree(name, var=1, **meta):
    def deco(f):
        for i in range(var): SP[f'{name}{i}' if var > 1 else name] = (f, 100 * (len(SP) + 3) + i, meta)
        return f
    return deco
@tree('sugi', 2, sp='sugi')
def sugi(s):
    """cryptomeria: a mast, bare low down but for a few dead spurs, and up it one heavy tuft over another, none of them level with its neighbour"""
    H = s.r.uniform(22, 27); lean = s.r.normal(0, .012, 2); y = np.linspace(-1.2, H * .985, 12); tr = np.stack([lean[0] * y * y * .05, y, lean[1] * y * y * .05], -1); s.limb(tr, .47, .03, 'b_cedar', 10 if s.lod == 0 else 6, 0, .5); Rm = s.r.uniform(3.3, 3.9); n = (78, 40)[s.lod]; a = s.r.uniform(0, 6.28); at = lambda y: np.array([np.interp(y, tr[:, 1], tr[:, c]) for c in range(3)])
    for i in range(n):
        t = np.clip((i + s.r.uniform(-.9, .9)) / (n - 1), 0, 1); y0 = H * (.235 + .735 * t); a += 2.39996 + s.r.normal(0, .35); L = Rm * (1 - t) ** .74 * min(1, .50 + 2.6 * t) * s.r.uniform(.62, 1.18) + .30; h = V(np.cos(a), 0, np.sin(a)); q = at(y0); c = q + h * L * .60 + UP * (-.16 + .30 * t) * L; R = .30 + L * .42
        if s.lod == 0 and L > 1.1: s.limb([q, q + h * L * .35 - UP * .05 * L, c], .05, .014, 'b_cedar', 3)
        s.blob(c, R, (9 + int(L * 5.5)) if s.lod == 0 else 5 + int(L * 9), 'c_cedar', .62 + .24 * L, .86, .22 + .1 * t, V(q[0], y0 - 1.2, q[2]), down=.55, lift=.42, inner=.10)
    for i in range(7 if s.lod == 0 else 0): y0 = H * s.r.uniform(.07, .24); aa = s.r.uniform(0, 6.28); q = at(y0); s.limb([q, q + V(np.cos(aa), -.12, np.sin(aa)) * s.r.uniform(.4, 1.1)], .035, .012, 'b_cedar', 3)
    for i in range((9, 4)[s.lod]): u = i / 9; s.card(at(H * (.93 + .03 * u)), UP + s.r.normal(0, .16 * (1 - u), 3), V(np.cos(i * 1.1), 0, np.sin(i * 1.1)), .8, H * .052, 'c_cedar', 1., .4, shade=unit(UP + V(np.cos(i), 0, np.sin(i)) * .5), stiff=True)
def pad(s, c, R, k=1., flat=.50, cen=None, n=46, size=.74):
    """one cushion of a pine: needles all standing up and out of it, flat underneath"""
    s.blob(c, R, int(n * (R / 1.2) ** 1.6), 'c_pine', size * k, flat, .28, cen, down=.10, lift=.42, inner=.25)
@tree('matsu', 3, sp='matsu')
def matsu(s):
    H = s.r.uniform(9.5, 13.5); a0 = s.r.uniform(0, 6.28); lean = s.r.uniform(.05, .20); y = np.linspace(0, 1, 11); w = .055 * H; tr = np.stack([np.cos(a0) * lean * H * y ** 1.3 + w * np.sin(y * 7.5 + a0) * y, -.6 + (H * .93 + .6) * y, np.sin(a0) * lean * H * y ** 1.3 + w * np.cos(y * 6.3 + a0 * 2) * y], -1); s.limb(tr, .032 * H, .012 * H, 'b_pine', 11 if s.lod == 0 else 6, 0, .55); cen = np.array([tr[-1][0] * .6, H * .66, tr[-1][2] * .6]); nb = 12; a = a0
    for i in range(nb):
        t = .42 + .58 * i / (nb - 1); p = np.array([np.interp(t, y, tr[:, c]) for c in range(3)]); a += 2.39996 + s.r.normal(0, .3); L = H * (.38 - .27 * ((t - .42) / .58) ** 1.4) * s.r.uniform(.70, 1.15); h = V(np.cos(a), 0, np.sin(a))
        if i == nb - 1: pad(s, p + UP * .30, 1.35, 1., .62, cen); pad(s, p + V(.7, -.35, .4), .85, 1., .55, cen); continue
        b = s.path(p, h + UP * s.r.uniform(.05, .38), L, 6, .17, .03); s.limb(b, .013 * H * (1.1 - .5 * t), .022, 'b_pine', None, .04); pad(s, b[-1] + UP * .22, s.r.uniform(.95, 1.30), 1., s.r.uniform(.44, .58), cen)
        for j in (2, 3, 5) if L > 2.4 else (3,):
            for sg in (-1, 1):
                if s.r.random() < .80: e = unit(b[j + 1] - b[j]); sd = np.cross(e, UP) * sg; c = s.path(b[j], e * .45 + sd + UP * .26, L * s.r.uniform(.24, .44), 4, .14, .05); s.limb(c, .05, .018, 'b_pine', 4, .08); pad(s, c[-1] + UP * .18, s.r.uniform(.68, 1.02), .92, .50, cen)
@tree('niwaki', 1, sp='matsu')
def niwaki(s):
    """a garden pine: the trunk trained into bends for fifty years, each limb carrying one clipped cushion, bare wood between them"""
    K = np.array([(0, -.4, 0), (.05, .35, .02), (.38, .95, .10), (.30, 1.55, -.12), (-.22, 2.10, -.10), (-.34, 2.65, .12), (.10, 3.20, .16), (.26, 3.65, 0)]); u = np.linspace(0, len(K) - 1, 25); tr = np.stack([np.interp(u, np.arange(len(K)), K[:, c]) for c in range(3)], -1)
    for _ in range(6): tr[1:-1] = (tr[:-2] + 2 * tr[1:-1] + tr[2:]) / 4
    s.limb(tr, .17, .055, 'b_pine', 10 if s.lod == 0 else 6, 0, .7); cen = V(0, 2.1, 0)
    for f, a, L, up, R in ((.27, .3, 1.35, .02, .66), (.34, 3.5, 1.20, .10, .60), (.46, 1.9, 1.15, .05, .58), (.55, 4.9, 1.22, .06, .60), (.62, .2, 1.05, .10, .54), (.73, 2.9, .95, .10, .52), (.82, 5.5, .80, .16, .48), (1., 0, 0, 0, .62)):
        p = tr[int(f * 24)]; h = V(np.cos(a), 0, np.sin(a)); q = p + h * L + UP * up * L
        if L: b = s.path(p, h + UP * (up - .10), L, 5, .10, .06); s.limb(b, .062, .030, 'b_pine', 5, .02); q = b[-1]
        for v in ((0, 0, 0), (.36, -.03, .1), (-.30, -.02, .22), (.02, -.02, -.34)) if R > .5 else ((0, 0, 0), (.24, -.02, .1), (-.2, -.02, -.12)): s.blob(q + UP * .10 + V(*v) * R * 1.5, R * .74, 40, 'c_pine', .36, .46, .10, cen if not L else q - UP * .5, down=.12, lift=.55, inner=.55)
def along(e, D, x):
    i = min(len(D) - 2, max(0, int(np.searchsorted(D, x, 'right')) - 1)); return e[i] + (e[i + 1] - e[i]) * (x - D[i]) / (D[i + 1] - D[i]), unit(e[min(i + 2, len(e) - 1)] - e[max(i - 1, 0)])
def eased(P, n):
    """a limb through a few points, without the corners"""
    P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for x in np.linspace(0, len(P) - 3 - 1e-6, n): i = int(x); t = x - i; a, b, c, d = P[i:i + 4]; o.append(b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))))
    return np.array(o)
def off(e, D, c, u):
    """how far along the limb e a branch bound for c leaves it: far enough back that it can swing out at a natural angle"""
    v = c - e[-1]; x = unit(e[-1] - e[-2]); a = v @ x; b = np.linalg.norm(v - a * x); return float(np.clip(D[-1] + min(0., a - b * .62) - .55 * u * (b > .5), D[-1] * .30, D[-1]))
def crown(s, H, spread, layer, bark, trunk=.28, r0=None, nb=17, rad=(1.5, 2.2), size=1.7, flat=.8, dome=.62, forks=5, n=34, low=.0, sway=.5, lean=.06, lift=.15, twigs=0):
    r0 = r0 or H * .026; a = s.r.uniform(0, 6.28); f = H * trunk; tr = s.path(V(0, -.6, 0), UP + V(np.cos(a), 0, np.sin(a)) * lean, f + .6, 5, .05); s.limb(tr, r0, r0 * .72, bark, 10 if s.lod == 0 else 6, 0, .6); top = tr[-1]; cen = V(top[0], H * (trunk + (1 - trunk) * .36), top[2]); C = []
    for i in range(nb): u = (i + .5) / nb; q = np.sqrt(u) if i else 0; an = i * 2.39996 + a; hh = dome * np.sqrt(max(0, 1 - q * q * .92)) + s.r.normal(0, .06) - (.10 if i % 3 == 2 else 0) * (1 + low) - (.24 * (1 - q) if i % 4 == 3 else 0); C.append(V(top[0] + np.cos(an) * q * spread * s.r.uniform(.82, 1.10), H * trunk + (H * (1 - trunk)) * np.clip(hh / dome, .10, 1) * .92, top[2] + np.sin(an) * q * spread * s.r.uniform(.82, 1.10)))
    F = []
    for j in range(forks): an = a + j * 6.2832 / forks + s.r.normal(0, .2); G = [c for c in C if np.cos(np.arctan2(c[2] - top[2], c[0] - top[0]) - an) > np.cos(3.3 / forks)] or C[:2]; m = np.mean(G, 0); q = top + (m - top) * .60; b = np.array([top - UP * .25, top + (q - top) * .35 + UP * .06 * H * .5, top + (q - top) * .7 + UP * .05 * H * .4, q]); b[1:] += s.r.normal(0, .10, (3, 3)); b = eased(b, 9); F.append((b, np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(b, axis=0), axis=1))])))
    own = [min(range(len(F)), key=lambda j: np.linalg.norm(F[j][0][-1] - c)) for c in C]; way = [off(*F[j], c, s.w.random()) for j, c in zip(own, C)]; thick = lambda x: r0 * (.58 - .34 * x ** .8)
    for j, (b, D) in enumerate(F):                                             # a limb goes no further than its last branch, and that one carries it on
        z = max([w for w, o in zip(way, own) if o == j] or [D[-1]]); s.limb(np.array([p for p, x in zip(b, D) if x < z - .05] + [along(b, D, z)[0]]), thick(0), thick(z / D[-1]), bark, None, .03)
    for i, c in enumerate(C):
        R = s.r.uniform(*rad); j = own[i]; g, d0 = along(*F[j], way[i]); k = np.linalg.norm(c - g); q = c - unit(unit(c - g) + UP * .5) * k * .34 + s.r.normal(0, .18, 3); t = np.linspace(0, 1, 7)[:, None]; last = way[i] >= max(w for w, o in zip(way, own) if o == j); P = (1 - t) ** 3 * g + 3 * (1 - t) ** 2 * t * (g + d0 * k * .40) + 3 * (1 - t) * t * t * q + t ** 3 * c
        s.limb(P, thick(way[i] / F[j][1][-1]) * (1 if last else .70), .022, bark, 5 if s.lod == 0 else 4, .08); s.blob(c, R, int(n * (R / np.mean(rad)) ** 1.8), layer, size, flat, sway, cen, down=.45 + low, lift=lift, twigs=twigs, bark=bark, stem=P[4])
@tree('sakura', 2, sp='sakura')
def sakura(s): crown(s, s.r.uniform(7.6, 9.2), s.r.uniform(4.6, 5.4), 'c_sakura', 'b_sakura', .22, .30, 40, (.85, 1.35), 1.00, .74, .54, 5, 40, .22, .5, .12, .10, 6)
@tree('momiji', 2, sp='momiji')
def momiji(s): crown(s, s.r.uniform(6.4, 8.2), s.r.uniform(3.7, 4.4), 'c_maple', 'b_maple', .22, .19, 40, (.78, 1.25), .90, .27, .62, 5, 27, .1, .55, .08, .0, 4)
@tree('keyaki', 2, sp='keyaki')
def keyaki(s): crown(s, s.r.uniform(15, 18.5), s.r.uniform(5.8, 7.0), 'c_leaf2', 'b_oak', .26, .42, 54, (1.15, 1.85), 1.16, .82, .66, 6, 50, 0, .45, .04, .22, 3)
@tree('kashi', 2, sp='kashi')
def kashi(s): crown(s, s.r.uniform(11, 14), s.r.uniform(4.3, 5.3), 'c_leaf', 'b_oak', .20, .34, 46, (1.10, 1.75), 1.06, .88, .72, 5, 48, .35, .4, .04, .12, 2)
@tree('take', 1, sp='take')
def take(s):
    """a stand of bamboo: canes of every age, leaning out from one another, the tips bowed by their leaves"""
    n = 15; g = 2.39996; o = s.r.uniform(0, 6)
    for i in range(n):
        a = i * g + o; q = .25 + 2.0 * np.sqrt(i / n); H = s.r.uniform(9.0, 13.5); y = np.linspace(0, 1, 10); an = a + s.r.normal(0, .5); b = H * s.r.uniform(.12, .28); P = np.stack([np.cos(a) * q + np.cos(an) * b * y ** 2.8, -.4 + H * y * (1 - .12 * y ** 3.4), np.sin(a) * q + np.sin(an) * b * y ** 2.8], -1); s.limb(P, s.r.uniform(.042, .060), .010, 'b_bamboo', 6 if s.lod == 0 else 4, .5); m = (26, 9)[s.lod]; lo = s.r.uniform(.30, .46)
        for j in range(m): t = lo + (1 - lo) * ((j + s.r.uniform(.1, .9)) / m) ** .85; p = np.array([np.interp(t, y, P[:, c]) for c in range(3)]); aa = j * g + i; h = V(np.cos(aa), .30 - .75 * t, np.sin(aa)); L = (.72 + .62 * np.sin(min(1, (1.06 - t) * 2.4) * 1.57)) * s.r.uniform(.8, 1.15) * (1., 1.75)[s.lod]; e = np.clip(.30 + .62 * t + .08 * np.cos(aa - a), .2, 1); s.card(p, h + s.r.normal(0, .16, 3), unit(np.cross(h, s.r.normal(0, 1, 3))), L, L * 1.12, 'c_bamboo', np.array([e * .72, e * .9, e]) if s.lod == 0 else np.array([e * .7, e]), .55 + .4 * t, .26, shade=unit(h * .6 + UP * .5 + V(np.cos(a), 0, np.sin(a)) * .5))
@tree('yanagi', 1, sp='yanagi')
def yanagi(s):
    """weeping willow: a stout leaning trunk one can see, limbs that open like a fan, boughs that reach a round crown everywhere and tip over there, and withies that fall from them like water from a fountain, each bough's to a ragged hem of its own, with air between"""
    R = s.r; tr = s.path(V(0, -.5, 0), V(.17, 1, .05), 4.5, 6, .09); s.limb(tr, .46, .31, 'b_oak', 10 if s.lod == 0 else 6, 0, .55); top = tr[-1]; g = 2.39996; o = R.uniform(0, 6.28); nb, SP_, UP_ = 46, 4.2, 5.0; C = []; F = []
    for i in range(nb):                                                         # one side reaches farther than the other, and here and there a bough is missing: one can see through
        q = np.sqrt((i + .5) / nb); a = i * g + o; k = q * SP_ * R.uniform(.76, 1.14) * (1 + .13 * np.cos(a - o - .7)); y = UP_ * np.sqrt(max(0, 1 - .86 * q * q)) * R.uniform(.78, 1.08)
        if i % 9 != 7: C.append(top + V(np.cos(a) * k, y, np.sin(a) * k))
    for j in range(6): an = o + j * 1.0472 + R.normal(0, .2); G = [c for c in C if np.cos(np.arctan2(c[2] - top[2], c[0] - top[0]) - an) > .80] or C[:2]; q = top + (np.mean(G, 0) - top) * .66; b = np.array([top - UP * (.10 + .16 * (j % 3)), top + (q - top) * .34 + UP * .42, top + (q - top) * .70 + UP * .36, q]); b[1:] += R.normal(0, .12, (3, 3)); b = eased(b, 9); F.append((b, np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(b, axis=0), axis=1))])))
    own = [min(range(6), key=lambda j: np.linalg.norm(F[j][0][-1] - c)) for c in C]; way = [off(*F[j], c, R.random()) for j, c in zip(own, C)]; far = max(np.hypot(c[0], c[2]) for c in C)
    for j, (b, D) in enumerate(F): z = max([w for w, k in zip(way, own) if k == j] or [D[-1]]); s.limb(np.array([p for p, x in zip(b, D) if x < z - .05] + [along(b, D, z)[0]]), .20, .075, 'b_oak', None, .04)
    def fall(p, q, l, e, tone, first):
        """one card of withies: out from the bough, over, and down"""
        w = np.clip(l * .21, .26, .66) * R.uniform(.8, 1.25) * (1., 1.45)[s.lod]; out = first * R.uniform(.6, 1.2); a = p + q * out + UP * (.10 * out - l * .42); c = a + q * out * .25 - UP * l * .50; sd = unit(np.cross(UP, V(*(q + R.normal(0, .55, 3) * [1, 0, 1])))); O = sd * w * .5; fl = -1 if R.random() < .5 else 1
        rows = [p, a, c] if s.lod == 0 else [p + (a - p) * .3 + q * out * .55, c]; v = [0, .5, 1] if s.lod == 0 else [0, 1]; P, U = [], []
        for r, y in zip(rows, v): P += [r - O, r + O]; U += [(.5 - .5 * fl, y), (.5 + .5 * fl, y)]
        T = [(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4)] if s.lod == 0 else [(0, 1, 3), (0, 3, 2)]; n = len(P); M = np.zeros((n, 5)); M[:, 0] = LI['c_willow']; M[:, 1] = np.repeat(np.clip(e * np.array([.82, 1., .92] if s.lod == 0 else [.9, .95]), .16, 1), 2); M[:, 2] = tone; M[:, 3] = 1; M[:, 4] = np.repeat([.30, .62, .98] if s.lod == 0 else [.4, .95], 2); N = np.repeat(np.array([unit(q * .55 + UP * .85), unit(q * .9 + UP * .42), unit(q + UP * .16)] if s.lod == 0 else [unit(q * .7 + UP * .7), unit(q + UP * .2)]), 2, 0); s._add(np.array(P), N, np.array(U), M, np.array(T))
    for i, c in enumerate(C):
        j = own[i]; p0, d0 = along(*F[j], way[i]); k = np.linalg.norm(c - p0); h = unit((c - top) * [1, 0, 1] + 1e-3); t = np.linspace(0, 1, 9)[:, None]; e1 = c - (h * .75 - UP * .85) * k * .34; b = (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * (p0 + d0 * k * .36) + 3 * (1 - t) * t * t * e1 + t ** 3 * c + np.sin(t * 9 + i) * .04; s.limb(b, .062, .012, 'b_oak', (5, 4)[s.lod], .25)
        r = min(1, np.hypot(c[0], c[2]) / far * 1.1); tone, hem, lit = R.random(), R.uniform(.9, 4.3 - 1.0 * r), R.uniform(.80, 1.10); an0 = np.arctan2(h[2], h[0]); n = int((36, 15)[s.lod] * (.72 + .42 * r))      # lit: each bough a cascade of its own, one a little more in the light than the next
        for m in range(n):
            u = 3.2 + 4.8 * ((m + R.random()) / n) ** .8; x = min(7, int(u)); p = b[x] + (b[x + 1] - b[x]) * (u - x) + R.normal(0, .06, 3) + UP * R.uniform(0, .12); an = an0 + R.normal(0, .80 + .5 * (1 - r)); d = V(np.cos(an), 0, np.sin(an)); crest = m % 5 == 0; l = R.uniform(.95, 1.8) if crest else np.clip(p[1] - hem - R.exponential(.55), .9, 2.9 + 2.3 * r) * R.uniform(.60, 1.); e = np.clip(.26 + .50 * np.hypot(p[0], p[2]) / far + .20 * (p[1] / 9.6) + .12 * crest + R.uniform(-.14, .13), .2, 1) * lit; fall(p, d, l, e, np.clip(tone + R.normal(0, .12), 0, 1), .36)
@tree('tsutsuji', 1, sp='shrub')
def shrub(s):
    """an azalea clipped low and round, never quite evenly: small leaves close together all over it, and in spring the flowers lie on top of them in drifts, with green between"""
    g = 2.39996; R = V(.94, .70, .94); ph = s.r.random(6) * 6.283; lump = lambda d: 1 + .07 * np.sin(3 * np.arctan2(d[2], d[0]) + ph[0]) * (1 - d[1] ** 2) + .05 * np.sin(5.1 * d[0] + ph[1]) + .045 * np.sin(6.3 * d[2] + ph[2]); drift = lambda d: np.sin(4.1 * d[0] + 2.3 * d[1] + ph[3]) + np.sin(3.7 * d[2] - 1.9 * d[0] + ph[4]) + .7 * np.sin(7.9 * d[1] + 5.3 * d[2] + ph[5])
    for lay, n, sz, k in (('c_shrub', (190, 46)[s.lod], (.40, .72)[s.lod], .82), ('c_sakura', (150, 44)[s.lod], (.27, .46)[s.lod], .93)):
        for i in range(n):
            y = 1 - (i + .5) / n * 1.04; q = np.sqrt(max(0, 1 - y * y)); a = i * g + len(lay); d = V(np.cos(a) * q, y, np.sin(a) * q); f = lay == 'c_sakura'
            if f and drift(d) < .15 + .5 * (y < .25): continue
            p = d * R * lump(d) * k * s.r.uniform(.90, 1.03) + UP * .06; ax = unit(np.cross(d, s.r.normal(0, 1, 3)) + d * .55); w = sz * s.r.uniform(.75, 1.25); ao = np.clip(.42 + .58 * y + .10 * f, .22, 1); s.card(p - ax * w * .45, ax, unit(d + s.r.normal(0, .22, 3)), w, w, lay, np.array([ao * .85, ao]), .12, 0, shade=unit(d + UP * .2), stiff=True)
    s.limb([V(0, -.3, 0), V(0, .3, 0)], .07, .05, 'b_oak', 5)
if __name__ == '__main__':
    out = sys.argv[1]; man, blob = {}, b''
    for name, (f, seed, meta) in SP.items():
        L = []; at = len(blob); A = []
        for lod in (0, 1): t = Tree(seed, lod); f(t); A.append(t.arrays())
        ext = max(np.abs(a[0]).max() for a in A) * 1.001; o = 0
        for P, N, U, M, T in A:
            n = len(P); q = np.zeros((n, 4), np.int16); q[:, :3] = np.round(P / ext * 32767); q[:, 3] = np.clip(M[:, 4], 0, 1) * 32767; nr = np.zeros((n, 4), np.int8); nr[:, :3] = np.round(N * 127); m = np.stack([M[:, 0], M[:, 1] * 255, M[:, 2] * 255, M[:, 3]], -1).astype(np.uint8); ix = T.astype(np.uint32 if n > 65535 else np.uint16).tobytes(); ix += b'\0' * (-len(ix) % 4); b = q.tobytes() + nr.tobytes() + U.astype(np.float16).tobytes() + m.tobytes() + ix; L.append(dict(v=n, i=int(T.size), o=o, w=int(n > 65535))); o += len(b); blob += b
        P = A[0][0]; man[name] = dict(ext=float(ext), at=at, lod=L, h=round(float(P[:, 1].max()), 2), r=round(float(np.hypot(P[:, 0], P[:, 2]).max()), 2), **meta); print(name, [l['i'] // 3 for l in L], man[name]['h'], man[name]['r'])
    json.dump(dict(layers=LAY, trees=man), open(out + '/trees.json', 'w'), separators=(',', ':')); open(out + '/trees.bin.gz', 'wb').write(gzip.compress(blob, 8, mtime=0)); import os; print(round(os.path.getsize(out + '/trees.bin.gz') / 1e6, 2), 'MB')
