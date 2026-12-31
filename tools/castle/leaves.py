"""Small plants for everything that is built. Two layers: 'kariha', the face of a clipped hedge (tiles, 1.2 m), and 'ha', a sheet of cut-out leaves.  python leaves.py <outdir>
HA names what is on the sheet: (x, y, w, h) in eighths, y from the top. A plant stands on the lower edge of its cell"""
import sys
HA = dict(sprig=(0, 0, 2, 2), young=(2, 0, 2, 2), kusa=(4, 0, 2, 2), zasso=(6, 0, 2, 2),
          daikon=(0, 2, 1, 2), kabu=(1, 2, 1, 2), aona=(2, 2, 1, 2), negi=(3, 2, 1, 2), nanohana=(4, 2, 1, 2), satoimo=(5, 2, 1, 2), ayame=(6, 2, 1, 2), kiku=(7, 2, 1, 2),
          nae=(0, 4, 1, 2), ine=(1, 4, 1, 2), ho=(2, 4, 1, 2), shida=(3, 4, 1, 2), sasa=(4, 4, 2, 2), yoshi=(6, 4, 2, 2),
          tsubaki=(0, 6, 2, 2), tsutsuji=(2, 6, 2, 2), wara=(4, 6, 2, 2), ochiba=(6, 6, 2, 2))
if __name__ == '__main__':
    from cards import *
    G = lambda *c: rgb(*c); C = S / 2; B = S - 4
    wavy = lambda f, a=.07, n=9, p=0.: (lambda u: f(u) * (1 + a * np.sin(u * n * 6.28 + p)))
    def twig(k, x, y, a, n, L, W, cols, sh, tip=1., prof=ell, spread=1.0, wood=(92, 74, 54)):
        """a shoot with leaves in pairs"""
        r = k.r; st = L * .52; p = [(x, y)]
        for i in range(n): a += r.normal(0, .10); x += np.sin(a) * st; y -= np.cos(a) * st; p.append((x, y))
        k.curve(p, 3.2, 1.4, G(*wood) * sh)
        for i in range(1, n + 1):
            for s in (-1, 1): q = r.uniform(.85, 1.12) * (1 - .25 * (i == n) + .0 * i); b = a + s * r.uniform(.65, 1.15) * spread; k.stamp(*p[i], b, L * q, W * q, prof, var(r, cols, .10) * (1 + .18 * tip * i / n), (np.sin(b) * .30 + r.normal(0, .26), np.cos(b) * .30 + r.normal(0, .26)), .42, .13, sh * r.uniform(.86, 1.08), r.normal(0, .10))
        k.stamp(*p[-1], a, L * .8, W * .8, prof, var(r, cols, .10) * 1.2, r.normal(0, .2, 2), .4, .12, sh)
    def grass(k, n, L, W, cols, lean=.42, base=60, droop=.9, sh=(.62, 1.05), x=C):
        """blades out of one root, bending over with their own weight"""
        r = k.r; o = sorted(range(n), key=lambda i: r.random())
        for i in range(n):
            a = r.normal(0, lean); l = L * r.uniform(.60, 1.) * (1 - .25 * min(1, abs(a))); px, py = x + r.normal(0, base) * .6, B; pts = [(px, py)]; m = 9
            for j in range(m): a += np.sign(a) * droop * r.uniform(.4, 1.) / m * (j / m) * 1.6; px += np.sin(a) * l / m; py -= np.cos(a) * l / m; pts.append((px, py))
            c = var(r, cols, .14); s = sh[0] + (sh[1] - sh[0]) * i / n
            for j in range(m): t0, t1 = j / m, (j + 1) / m; w = lambda t: W * (.75 + .5 * t) * (1 - t ** 3) + .8; k.line(pts[j], pts[j + 1], w(t0), w(t1), c * s * (.62 + .46 * t1))
    # ---------------------------------------------------------------- the sheet
    def sprig():
        k = Card(21); r = k.r
        for d in range(4):
            for i in range(9): a = r.uniform(-1.15, 1.15); R = r.uniform(.02, .30) * S; twig(k, C + np.sin(a) * R * .8, S * .80 - np.cos(a) * R * .9 - S * .04, a + r.normal(0, .3), int(r.integers(4, 7)), 74, 25, G(74, 98, 46), .48 + .17 * d)
        return k
    def young():
        k = Card(22); r = k.r
        for d in range(3):
            for i in range(8): a = r.uniform(-.95, .95); R = r.uniform(.0, .28) * S; twig(k, C + np.sin(a) * R, S * .84 - np.cos(a) * R, a + r.normal(0, .25), int(r.integers(5, 8)), 66, 21, G(112, 134, 58), .60 + .20 * d, 1.6)
        return k
    def kusa(): k = Card(23); grass(k, 74, 860, 8.5, G(98, 118, 52), .46, 120); grass(k, 16, 620, 7, G(168, 154, 92), .60, 130, 1.1); return k
    def zasso():
        k = Card(24); r = k.r; grass(k, 26, 520, 7, G(104, 122, 56), .7, 200)
        for i in range(34): a = r.normal(0, .85); k.stamp(C + r.normal(0, 70), B - 10, a, r.uniform(240, 430), r.uniform(34, 56), wavy(lance, .10, 7, r.random() * 6), var(r, G(86, 112, 50), .16), (np.sin(a) * .4, .5), .4, -.16, .58 + .44 * i / 34, r.normal(0, .12))
        for i in range(9):
            x, y = C + r.normal(0, 170), S * r.uniform(.34, .62); k.line((C + r.normal(0, 40), B), (x, y), 4, 2.6, G(112, 126, 62)); c = (G(236, 190, 56), G(244, 240, 230))[i % 2]
            for j in range(9): k.stamp(x, y, j * .698 + r.normal(0, .1), 34, 9, ell, c, (0, .3), .2, 0, .94)
            k.stamp(x, y + 8, 0, 16, 8, ell, G(214, 160, 44), (0, .3), .3, 0, .9)
        return k
    def rib(k, bend=0., w=(13, 4), col=(176, 188, 128), top=60, base=B):
        t = np.linspace(0, 1, 12); p = [(C + bend * S * .20 * q * q, base + (top - base) * q) for q in t]; k.curve(p, *w, G(*col)); return np.array(p)
    def daikon():
        k = Card(25); r = k.r; p = rib(k, .3, (15, 5)); at = lambda t: (np.interp(t, np.linspace(0, 1, 12), p[:, 0]), np.interp(t, np.linspace(0, 1, 12), p[:, 1]))
        for i, t in enumerate(np.linspace(.17, .76, 8)):
            for s in (-1, 1):
                L = 92 + 118 * np.sin(t * 2.3) ** 1.3; a = s * (1.34 - .42 * t) + r.normal(0, .07); c = var(r, G(84, 114, 50), .08)
                for j in range(2): k.stamp(*at(t + .012 * j * s), a + s * (.20 - .24 * j), L * (.80 + .20 * j), L * .155, wavy(pointed, .16, 3, j), c, (np.sin(a) * .35, .25), .45, -.16, .74 + .26 * t)
        for a, L in ((-.62, 176), (.62, 176), (0, 250)): k.stamp(*at(.78), a, L, 62, wavy(ell, .11, 5, a), var(r, G(90, 120, 52), .05), (a * .5, .2), .4, -.12, 1.)
        k.curve([tuple(q) for q in p], 10, 3, G(184, 194, 136)); return k
    def leafy(seed, col, W, stalk, vein, wv):
        k = Card(seed); r = k.r; p = rib(k, .12, stalk, vein, 120); y0 = B - S * .36
        k.stamp(C + 4, y0, .02, y0 - 40, W, wavy(lambda u: np.sin(np.clip(u, 0, 1) ** .62 * np.pi) ** .62, wv, 6, 1.), G(*col), (0, .3), .5, -.05, .96)
        for i, t in enumerate(np.linspace(.10, .82, 7)):
            for s in (-1, 1): y = y0 - (y0 - 40) * t; L = W * 1.02 * np.sin(np.clip(t + .12, 0, 1) ** .62 * np.pi) ** .62; k.line((C, y), (C + s * L * .86, y - L * .62), 4.5, 1.2, G(*vein) * .92)
        k.curve([tuple(q) for q in p], stalk[0], 3, G(*vein)); 
        for s in (-1, 1): k.stamp(C, B - S * .24, s * 1.0, 120, 34, wavy(ell, .1, 4), G(*col), (s * .4, .2), .4, -.1, .86)
        return k
    def kabu(): return leafy(26, (96, 126, 54), 176, (17, 5), (188, 196, 140), .08)
    def aona(): return leafy(27, (66, 98, 44), 198, (34, 8), (206, 214, 170), .035)
    def negi():
        k = Card(28); r = k.r
        for i in range(9):
            a = r.normal(0, .17); L = r.uniform(620, 960); x = C + r.normal(0, 26); w = r.uniform(17, 24); c = var(r, G(92, 122, 84), .08); q = (x + np.sin(a) * L * .24, B - np.cos(a) * L * .24); k.line((x, B), q, w * .8, w * .9, G(226, 226, 206), .80 + .02 * i); a2 = a * 1.25; k.stamp(*q, a2, L * .76, w, lambda u: np.clip(1.06 - u ** 5, 0, 1), c, (np.sin(a) * .5, 0), .8, 0, .74 + .035 * i, a * .10)
        return k
    def stalks(k, pts, w=7, col=(104, 124, 60)):
        for q in pts: k.line((C, B), q, w, w * .5, G(*col))
    def nanohana():
        k = Card(29); r = k.r; T = [(C + x, y) for x, y in ((0, 170), (-96, 280), (104, 250), (-40, 230), (58, 340))]; stalks(k, T)
        for i in range(12): t = r.uniform(.05, .62); q = T[i % 5]; x, y = C + (q[0] - C) * t, B + (q[1] - B) * t; s = 1 if i % 2 else -1; k.stamp(x, y, s * r.uniform(.6, 1.1), r.uniform(150, 260) * (1 - t * .6), 36 * (1 - t * .5), wavy(pointed, .12, 4, i), var(r, G(92, 124, 60), .1), (s * .4, .2), .4, -.12, .74 + .3 * t)
        for i, q in enumerate(T):
            for j in range(26):
                x, y = q[0] + r.normal(0, 30), q[1] + r.normal(6, 40); b = r.uniform(0, 1.5); c = var(r, G(246, 206, 44), .06)
                for m in range(4): k.stamp(x, y, b + m * 1.5708, 20, 9.5, ell, c, r.normal(0, .3, 2), .3, 0, .70 + .32 * j / 26)
        return k
    def satoimo():
        k = Card(30); k.line((C + 20, B), (C, 420), 17, 9, G(132, 144, 84))
        for a, L, W in ((np.pi - .62, 260, 118), (np.pi + .62, 260, 118), (-.5, 300, 150), (.5, 300, 150), (0, 366, 168)): k.stamp(C, 420, a, L, W, lambda u: np.sin(np.clip(u, 0, 1) ** .70 * np.pi) ** .7, G(82, 116, 58), (np.sin(a) * .4, np.cos(a) * .3), .35, -.10, .96)
        for a in (-2.4, 2.4, -1.5, 1.5, -.8, .8, 0): k.line((C, 420), (C + np.sin(a) * 210, 420 - np.cos(a) * 270), 5, 1.5, G(168, 184, 120))
        return k
    def ayame():
        k = Card(31); r = k.r
        for i in range(13): a = r.normal(0, .16); k.stamp(C + r.normal(0, 40), B, a, r.uniform(560, 860), 19, lambda u: np.clip(1.1 - u ** 2.4, 0, 1) ** .8, var(r, G(96, 128, 72), .1), (np.sin(a) + r.normal(0, .3), .1), .5, -.1, .62 + .032 * i, a * .3)
        k.line((C, B), (C + 14, 250), 7, 5, G(110, 134, 76)); x, y = C + 14, 236
        for a, L, W in ((0, 130, 34), (-.42, 118, 28), (.42, 118, 28), (np.pi - .75, 190, 62), (np.pi + .75, 190, 62), (np.pi, 170, 58)): k.stamp(x, y, a, L, W, ell, G(92, 66, 150), (np.sin(a) * .5, np.cos(a) * .3), .4, .0, 1.)
        for a in (np.pi - .75, np.pi + .75, np.pi): k.stamp(x, y, a, 84, 12, lance, G(236, 206, 120), (0, .2), .2, 0, 1.)
        return k
    def kiku():
        k = Card(32); r = k.r; T = [(C, 200), (C - 110, 330), (C + 104, 360)]; stalks(k, T, 8)
        for i in range(16): t = r.uniform(.05, .8); q = T[i % 3]; x, y = C + (q[0] - C) * t, B + (q[1] - B) * t; s = 1 if i % 2 else -1; [k.stamp(x, y, s * 1.0 + j * .5, 150 * (1 - .3 * abs(j)), 36, wavy(ell, .1, 3), var(r, G(78, 104, 58), .08), (s * .3, .2), .4, -.12, .72 + .3 * t) for j in (-1, 1, 0)]
        for q, R in zip(T, (112, 92, 88)):
            for ring_, n, c in ((1., 26, 1.), (.78, 22, .97), (.54, 16, .94)):
                for j in range(n): a = j / n * 6.283 + ring_; k.stamp(*q, a, R * ring_, 13, ell, G(250, 240, 214) * c, (np.sin(a) * .5, np.cos(a) * .5), .4, 0, 1.)
            k.stamp(q[0], q[1] + 22, 0, 44, 22, ell, G(222, 172, 60), (0, .2), .4, 0, 1.)
        return k
    def nae(): k = Card(33); grass(k, 17, 940, 9.5, G(126, 160, 66), .13, 26, .55, (.74, 1.06)); return k
    def ine(): k = Card(34); grass(k, 46, 960, 9.5, G(92, 126, 52), .20, 56, .75, (.52, 1.05)); return k
    def ho():
        k = Card(35); r = k.r; grass(k, 30, 800, 7.5, G(146, 142, 72), .24, 60, .8, (.46, .92)); o = r.permutation(15)
        for i in range(15):                                                                      # ears that hang over to either side, each darker than the one in front of it
            a = (-1) ** i * abs(r.normal(.10, .15)); x, y = C + r.normal(0, 46), B; pts = [(x, y)]; s = 1 if a > 0 else -1; L = r.uniform(620, 960); m = 14; q0 = .56 + .50 * i / 14
            for j in range(m): a += s * (.012 + .34 * max(0, j / m - .50) * 1.25); x += np.sin(a) * L / m; y -= np.cos(a) * L / m; pts.append((x, y))
            k.curve(pts, 3.6, 2.2, G(164, 152, 80) * q0); k.curve(pts[9:], 19, 13, G(92, 72, 32) * (.6 + .4 * q0))
            for t in np.linspace(9.0, m - .05, 30): j = int(t); q = np.array(pts[j]) + (np.array(pts[min(j + 1, m)]) - pts[j]) * (t - j); d = np.array(pts[min(j + 1, m)]) - pts[j]; b = np.arctan2(d[0], -d[1]); [k.stamp(*q, b + e * .42 + r.normal(0, .12), 21, 5.6, ell, var(r, G(212, 168, 86), .14), (e * .3, .3), .6, .1, q0 * r.uniform(.86, 1.10)) for e in (-1, 1)]
        return k
    def shida():
        k = Card(36); r = k.r; p = rib(k, .5, (8, 2.5), (120, 128, 66), 40)
        for t in np.linspace(.14, .97, 24):
            x, y = np.interp(t, np.linspace(0, 1, 12), p[:, 0]), np.interp(t, np.linspace(0, 1, 12), p[:, 1]); L = 216 * np.sin(np.clip(t, 0, 1) ** .7 * np.pi) ** .8 + 16
            for s in (-1, 1): a = s * (1.25 - .35 * t); k.stamp(x, y, a, L, 21, wavy(lambda u: np.clip(1.05 - u, 0, 1) ** .6, .30, 9), var(r, G(82, 114, 48), .06), (s * .4, .3), .5, -.16, .72 + .30 * t)
        return k
    def sasa():
        k = Card(37); r = k.r; T = []
        for i in range(13): a = r.normal(0, .42); L = r.uniform(420, 760); x = C + r.normal(0, 70); q = (x + np.sin(a) * L, B - np.cos(a) * L); k.line((x, B), q, 4.5, 2.6, G(150, 150, 88)); T += [(x + np.sin(a) * L * t, B - np.cos(a) * L * t, a) for t in (.45, .62, .78, .9, 1.)]
        r.shuffle(T); n = len(T) * 3
        for i in range(n): x, y, a = T[i % len(T)]; b = a + r.normal(0, .75) + (.5 if r.random() < .5 else -.5); k.stamp(x, y, b, r.uniform(170, 260), 25, lance, var(r, G(98, 126, 58), .12), (np.sin(b) * .4, .25 + r.normal(0, .3)), .4, -.10, .52 + .52 * i / n, np.sign(b) * .08)
        return k
    def yoshi():
        """reeds: canes that stand straight, a leaf to one side and then to the other, last year's straw among the green"""
        k = Card(38); r = k.r; n = 12; X = C + (np.arange(n) - (n - 1) / 2) * 78 + r.normal(0, 22, n); m = 10
        for i, j in enumerate(r.permutation(n)):
            dry = j % 4 == 1; x, y, a = X[j], B, r.normal(0, .05); H = r.uniform(.60, .97) * (S - 46) * (.74 if dry else 1); pts = [(x, y)]; q = .60 + .42 * i / n; s = 1 if r.random() < .5 else -1
            for t in range(m): a += r.normal(0, .014); x += np.sin(a) * H / m; y -= np.cos(a) * H / m; pts.append((x, y))
            for t in range(m): u = t / m; g = min(1, u * 2.0); k.line(pts[t], pts[t + 1], 7.5 - 3.6 * u, 7.5 - 3.6 * (u + .1), (G(150, 130, 88) * (1 - g) + (G(182, 160, 112) if dry else G(108, 122, 66)) * g) * q * (.62 + .40 * u)); P = np.array(pts)
            for t in np.arange(.50 if dry else .26, .985, .15 if dry else .078):
                s = -s; g = min(int(t * m), m - 1); p = P[g] + (P[g + 1] - P[g]) * (t * m - g); b = s * r.uniform(.36, .78) * (1.15 - .55 * t); k.stamp(p[0], p[1], b, r.uniform(170, 265) * (1.12 - .40 * t), 10.5, lance, var(r, G(186, 164, 114) if dry else G(100, 118, 58), .13), (np.sin(b) * .4, .2), .4, -.10, q * r.uniform(.84, 1.10) * (.70 + .36 * t), s * .24)
        return k
    def tsubaki():
        k = Card(39); r = k.r
        for d in range(3):
            for i in range(9): a = r.uniform(-1.2, 1.2); R = r.uniform(.02, .30) * S; twig(k, C + np.sin(a) * R * .8, S * .82 - np.cos(a) * R * .9, a + r.normal(0, .3), int(r.integers(2, 5)), 120, 44, G(54, 82, 42), .52 + .22 * d, .5, pointed)
        for i in range(6):
            x, y = C + r.uniform(-300, 300), S * r.uniform(.22, .66)
            for j in range(6): a = j * 1.047 + i; k.stamp(x, y, a, 58, 32, ell, G(186, 40, 44), (np.sin(a) * .5, np.cos(a) * .5), .4, 0, .96)
            k.stamp(x, y + 17, 0, 34, 14, ell, G(240, 206, 110), (0, .2), .4, 0, 1.)
        return k
    def tsutsuji():
        k = Card(40); r = k.r
        for d in range(2):
            for i in range(10): a = r.uniform(-1.2, 1.2); R = r.uniform(.02, .32) * S; twig(k, C + np.sin(a) * R * .85, S * .82 - np.cos(a) * R * .9, a + r.normal(0, .3), 4, 60, 20, G(92, 116, 54), .52 + .2 * d)
        for i in range(86):
            a = r.uniform(0, 6.28); R = np.sqrt(r.random()) * .40 * S; x, y = C + np.cos(a) * R, S * .47 + np.sin(a) * R; c = var(r, G(214, 92, 134), .07); s = r.uniform(.8, 1.1)
            for j in range(5): b = j * 1.2566 + i; k.stamp(x, y, b, 46 * s, 20 * s, ell, c, (np.sin(b) * .5, np.cos(b) * .5), .3, .10, .64 + .38 * i / 86)
        return k
    def wara():
        k = Card(41); r = k.r
        for i in range(210): a = r.uniform(0, 6.28); R = np.sqrt(r.random()) * .40 * S; x, y = C + np.cos(a) * R, C + np.sin(a) * R; b = r.normal(1.2, .7); L = r.uniform(60, 170); k.line((x - np.sin(b) * L, y + np.cos(b) * L), (x + np.sin(b) * L, y - np.cos(b) * L), 5, 4, var(r, G(206, 178, 116), .14), .56 + .46 * i / 210)
        return k
    def ochiba():
        k = Card(42); r = k.r
        for i in range(120): a = r.uniform(0, 6.28); R = np.sqrt(r.random()) * .45 * S; k.stamp(C + np.cos(a) * R, C + np.sin(a) * R, r.uniform(0, 6.28), r.uniform(56, 92), r.uniform(17, 27), pointed, var(r, G(*((150, 104, 58), (172, 132, 70), (126, 92, 60))[i % 3]), .14), r.normal(0, .4, 2), .5, .16, .66 + .36 * i / 120, r.normal(0, .15))
        return k
    def kariha():
        """leaves behind leaves, cut to one face by the shears"""
        k = Card(43); r = k.r; k.a[:] = 1; k.c[:] = G(17, 23, 12); D = 6; X = []
        class Wrap(Card):
            def __init__(s): s.__dict__ = k.__dict__
            def stamp(s, x, y, ang, L, W, *a, **o):
                for i in ((0, S) if x < L + W else (0, -S) if x > S - L - W else (0,)):
                    for j in ((0, S) if y < L + W else (0, -S) if y > S - L - W else (0,)): Card.stamp(s, x + i, y + j, ang, L, W, *a, **o)
        w = Wrap(); h = noise(77, 2, 9, 1.4)
        for d in range(D):
            for i in range((230, 260, 260, 250, 230, 150)[d]):
                x, y = r.random(2) * S; g = h[int(y), int(x)]; twig(w, x, y, r.normal(0, .95), int(r.integers(2, 5)), r.uniform(27, 34), r.uniform(9.5, 12.5), G(70, 94, 44) if d < 5 or r.random() < .55 else G(94, 116, 52), (.30, .44, .60, .76, .92, 1.04)[d] * (.80 + .40 * g), .8)
        return k
    def shrink(z, w, h): H, W = z.shape[:2]; return z.reshape(h, H // h, w, W // w, -1).mean((1, 3))
    def bleed(c, a):
        k = (a > .5).astype(np.float32)[..., None]; col = c * k; w = k.copy()
        for q in (2, 5, 12, 30): col = col + blur(c * k, q) * (1 - w); w = np.clip(w + blur(k, q) * (1 - w), 0, 1)
        return np.where(k > 0, c, np.where(w > .02, col / np.maximum(w, 1e-3), (c * k).sum((0, 1)) / k.sum()))
    def one(n):
        k = {f.__name__: f for f in (sprig, young, kusa, zasso, daikon, kabu, aona, negi, nanohana, satoimo, ayame, kiku, nae, ine, ho, shida, sasa, yoshi, tsubaki, tsutsuji, wara, ochiba, kariha)}[n](); return n, k.c, k.a, k.n
    import multiprocessing as mp
    o = sys.argv[1]
    with mp.get_context('fork').Pool(8) as p: R = {n: q for n, *q in p.imap_unordered(one, ['kariha', *HA])}
    A = np.zeros((512, 512, 3), np.float32); K = np.zeros((512, 512), np.float32); N3 = np.zeros((512, 512, 3), np.float32); N3[..., 2] = 1
    for n, (x, y, w, h) in HA.items():
        c, a, m = R[n]; q = slice(None) if w == h else slice(S // 2 - S * w // h // 2, S // 2 + S * w // h // 2); c = bleed(c, a)[:, q]; a, m = a[:, q], m[:, q]; W, H = w * 64, h * 64; a = shrink(a, W, H)[..., 0]; a[[0], :] = 0; a[:, [0, -1]] = 0; s = (slice(y * 64, y * 64 + H), slice(x * 64, x * 64 + W)); A[s] = shrink(c, W, H); K[s] = np.clip(a * 1.25, 0, 1); N3[s] = shrink(m, W, H)
    strip = lambda m, r: np.vstack([m[..., 0] * .5 + .5, m[..., 1] * .5 + .5, r]); write_png(f'{o}/ha_a.png', A); write_png(f'{o}/ha_n.png', strip(N3, K))      # the third strip is the cut-out itself (js/castle/models.js, paint)
    c, a, m = R['kariha']; c = shrink(c, 512, 512); l = lum(c); write_png(f'{o}/kariha_a.png', c); write_png(f'{o}/kariha_n.png', strip(shrink(m, 512, 512), .52 + .34 * smooth(.30, .10, l)))
