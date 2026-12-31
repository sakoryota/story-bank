"""Paints foliage sprays leaf by leaf (albedo, alpha, normal, thickness) plus bark layers. usage: PH_DIR=.. python cards.py <outdir>"""
import sys
from texlib import *
S = 1024
class Card:
    def __init__(s, seed): s.c = np.zeros((S, S, 3), np.float32); s.a = np.zeros((S, S), np.float32); s.n = np.zeros((S, S, 3), np.float32); s.n[..., 2] = 1; s.t = np.zeros((S, S), np.float32); s.r = np.random.default_rng(seed); s.k = 1.          # k: how many times taller than wide the card will hang, so that what is drawn on it comes out true
    def stamp(s, x, y, ang, L, W, prof, col, tilt=(0, 0), curve=.5, rib=.12, shade=1., bend=0., aa=1.2):
        """one leaf: base (x,y) px, pointing along ang (0 = up), length L, half width W px"""
        R = L + W + 4; x0, x1, y0, y1 = int(max(0, x - R * s.k)), int(min(S, x + R * s.k)), int(max(0, y - R)), int(min(S, y + R))
        if x1 - x0 < 2 or y1 - y0 < 2: return
        X, Y = np.meshgrid((np.arange(x0, x1) + .5 - x) / s.k, np.arange(y0, y1) + .5 - y); dx, dy = np.sin(ang), -np.cos(ang); u = (X * dx + Y * dy) / L; v = X * -dy + Y * dx; v = v - bend * L * u * u
        w = W * prof(np.clip(u, 0, 1)); m = np.clip((w - np.abs(v)) / aa + .5, 0, 1) * np.clip(u * L / aa + .5, 0, 1) * np.clip((1 - u) * L / aa + .5, 0, 1)
        if m.max() <= 0: return
        q = np.clip(v / np.maximum(w, .5), -1, 1); nx = tilt[0] + q * curve * -dy; ny = -(tilt[1] + q * curve * dx); c = np.asarray(col)[None, None] * (shade * (1 - rib * np.exp(-(v / max(W * .12, .8)) ** 2) + .10 * (u - .5) - .10 * np.abs(q)))[..., None]
        k = m[..., None]; sl = (slice(y0, y1), slice(x0, x1)); s.c[sl] = s.c[sl] * (1 - k) + c * k; nn = np.stack([nx, ny, np.ones_like(nx)], -1); nn /= np.linalg.norm(nn, axis=-1, keepdims=True); s.n[sl] = s.n[sl] * (1 - k) + nn * k; s.a[sl] = 1 - (1 - s.a[sl]) * (1 - m)
    def line(s, p, q, w0, w1, col, shade=1.):
        d = np.hypot(q[0] - p[0], q[1] - p[1]); 
        if d > .5: s.stamp(p[0], p[1], np.arctan2(q[0] - p[0], -(q[1] - p[1])), d, max(w0, w1), lambda u: (w0 + (w1 - w0) * u) / max(w0, w1), col, curve=.8, rib=0, shade=shade)
    def curve(s, pts, w0, w1, col):
        for i in range(len(pts) - 1): t = i / (len(pts) - 1); w = w0 + (w1 - w0) * t; s.line(pts[i], pts[i + 1], w, w0 + (w1 - w0) * (i + 1) / (len(pts) - 1), col)
    def out(s, name, outdir):
        a = s.a; c = s.c.copy(); m = a > .5; k = a[..., None]; col = c * k; w = k.copy()          # bleed colour outwards under the alpha
        for r in (2, 5, 12, 30, 80): col = col + blur(c * k, r) * (1 - w) ; w = np.clip(w + blur(a, r)[..., None] * (1 - w), 0, 1)
        c = np.where(k > .02, c, col / np.maximum(w, 1e-3)); f = lambda z: z.reshape(512, 2, 512, 2, -1).mean((1, 3)); A = np.dstack([f(c), f(a)]); n = f(s.n); write_png(f'{outdir}/{name}_a.png', A); write_png(f'{outdir}/{name}_n.png', np.dstack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, f(blur(a, 14))[..., 0]]))
ell = lambda u: np.sqrt(np.clip(u * (1 - u) * 4, 0, 1)); pointed = lambda u: np.sin(np.clip(u, 0, 1) ** .72 * np.pi) ** .85; needle = lambda u: np.clip(1.15 - u, 0, 1) ** .4; lance = lambda u: np.clip(np.sin(np.clip(u, 0, 1) ** .55 * np.pi), 0, 1)
def var(r, c, k=.12): return np.clip(np.asarray(c) * (1 + r.uniform(-k, k)) * (1 + r.uniform(-k, k, 3) * .4), 0, 1)
def tw(r, x, y, ang, L, n=7, wob=.16, g=0.): 
    p = [(x, y)]
    for i in range(n): ang += r.normal(0, wob) + g * np.sin(ang); x += np.sin(ang) * L / n; y -= np.cos(ang) * L / n; p.append((x, y))
    return p, ang
def disc(r, n, cy=.47, rad=.44, lob=.16, hole=.30):
    """points filling a lobed disc, back to front, with ragged gaps"""
    ph = r.uniform(0, 6.28, 4); h = noise(int(r.integers(1000)), 7, 40, 1.3, S); o = []
    while len(o) < n:
        a = r.uniform(0, 6.2832); q = np.sqrt(r.random()); R = rad * (1 + lob * (np.sin(a * 3 + ph[0]) * .6 + np.sin(a * 5 + ph[1]) * .5 + np.sin(a * 8 + ph[2]) * .35)); x, y = S * (.5 + np.cos(a) * q * R), S * (cy + np.sin(a) * q * R)
        if 0 < x < S and 0 < y < S and h[int(y), int(x)] > hole - .25 * (1 - q): o.append((x, y, a, q))
    return o
def fan(k, bark, w=7, n=9, spread=1., L=.72):
    r = k.r; main, a = tw(r, S / 2, S - 6, 0, S * L, 9); k.curve(main, w, w * .35, bark)
    for i in range(1, n):
        for sg in (-1, 1): p, a = tw(r, *main[min(i, 9)], sg * r.uniform(.55, 1.15) * spread, S * r.uniform(.22, .40) * (1.12 - i * .055), 6, .14); k.curve(p, w * .5, w * .17, bark)
def plumes(k, bark, n=11, w=6, spread=1.):
    """a branchlet: twigs that each carry their own ragged tuft"""
    r = k.r; main, a = tw(r, S / 2, S - 6, 0, S * .74, 10, .10); k.curve(main, w, w * .3, bark); P = [(main[4:], 1.)]
    for i in range(n): b = main[min(9, 1 + int(i * 9 / n))]; sg = 1 if i % 2 else -1; p, _ = tw(r, *b, sg * r.uniform(.60, 1.20) * spread, S * r.uniform(.24, .40) * (1.16 - .045 * i), 7, .13, -.05); k.curve(p, w * .5, w * .16, bark); P.append((p, r.uniform(.75, 1.05)))
    return P
def broad(seed, leaf=(76, 98, 46), L=30, W=12, n=1500, prof=pointed, bark=(92, 78, 62), young=.25, spread=1., loose=27.):
    k = Card(seed); r = k.r; P = plumes(k, rgb(*bark), 15, 6, spread); o = []
    for j, (p, wt) in enumerate(P):
        p = np.array(p); m = int(n * wt / len(P)); d0 = r.uniform(.58, 1.02)
        for _ in range(m): t = min(1.12, .22 + .92 * r.random() ** .75) * (len(p) - 1); i = min(len(p) - 2, int(t)); q = p[i] + (p[i + 1] - p[i]) * (t - i); dr = p[i + 1] - p[i]; sp = loose * (.45 + .75 * np.sin(min(1, t / (len(p) - 1)) * 2.6)); x, y = q + r.normal(0, sp, 2) * [1, .85]; o.append((x, y, np.arctan2(dr[0], -dr[1]), d0 + r.uniform(-.12, .16)))
    r.shuffle(o); o.sort(key=lambda e: e[3] + r.normal(0, .10))
    for i, (x, y, a, d) in enumerate(o):
        if not (6 < x < S - 6 and 6 < y < S - 6): continue
        c = var(r, rgb(*leaf)) * (1 + young * (r.random() < .2) * np.array([.5, .45, .1])) * r.uniform(.66, 1.28);     # no two leaves face the light alike
        s = r.uniform(.70, 1.15); k.stamp(x, y, a + r.normal(0, .8), L * s, W * s, prof, c, r.normal(0, .42, 2), .35, .10, np.clip(.36 + .56 * d + .10 * i / len(o), .3, 1.05), r.normal(0, .12))
    return k
# every leaf is drawn about twice its size: from across a garden a true one is smaller than a dot of the screen, and the spray would melt into one smear
def c_leaf(): return broad(1, (78, 100, 50), 60, 20, 330, pointed, loose=62.)
def c_leaf2(): return broad(2, (84, 104, 48), 52, 17, 420, pointed, loose=64.)
def c_shrub(): return broad(3, (84, 106, 54), 54, 20, 400, ell, spread=1.25, loose=60.)
def c_sakura():
    k = Card(5); r = k.r; fan(k, rgb(78, 60, 56), 9, 9)
    P = disc(r, 118, hole=.22); M = len(P)
    for i, (x, y, a, q) in enumerate(P):
        d = i / M
        if r.random() < .22: k.stamp(x, y, a + 1.57 + r.normal(0, .7), 40, 10, pointed, var(r, rgb(150, 108, 78)), r.normal(0, .4, 2), shade=.72)
        for m in range(7):                                                      # blossoms hang in balls of six or seven
            X, Y = x + r.normal(0, 19), y + r.normal(0, 19); R = r.uniform(17, 24); a0 = r.uniform(0, 6.3); sq = r.uniform(.55, 1.); t = np.array([(X - x) / 40, -(Y - y) / 40]) + r.normal(0, .2, 2); base = rgb(252, 230, 235) * (1 - .06 * r.random()) * np.array([1, 1 - .055 * r.random(), 1 - .03 * r.random()]); sh = .66 + .30 * d + .012 * m
            for j in range(5): b = a0 + j * 1.2566; k.stamp(X, Y, b, R * (sq + (1 - sq) * abs(np.cos(b))), R * .46, lambda u: np.clip(np.sin(np.clip(u, 0, 1) ** 1.25 * np.pi * .93 + .06), 0, 1), base, t + np.array([np.sin(b), np.cos(b)]) * .2, .2, .04, sh)
            k.stamp(X - 3, Y + 3, 0, 6, 3, ell, rgb(222, 146, 160), (0, 0), .2, 0, sh)
    return k
def c_maple():
    k = Card(7); r = k.r; fan(k, rgb(100, 76, 62), 5, 9); P = disc(r, 560, hole=.27, lob=.2); M = len(P)
    for i, (x, y, a, q) in enumerate(P):
        d = i / M; a = np.arctan2(x - S * .5, -(y - S * .72)) + r.normal(0, .8); R = r.uniform(32, 48); c = var(r, rgb(178, 176, 168), .10); t = r.normal(0, .35, 2)
        for j, l in ((-3, .42), (3, .42), (-2, .72), (2, .72), (-1, .92), (1, .92), (0, 1.)): k.stamp(x, y, a + j * .56, R * l, R * .155 * (.5 + l * .5), lance, c, t, .3, .16, .52 + .54 * d)
    return k
def c_pine():
    k = Card(9); r = k.r; tips = []; main, a = tw(r, S / 2, S - 6, 0, S * .62, 7, .12); k.curve(main, 13, 7, rgb(98, 76, 60)); tips.append((main[-1], a))
    for i in range(1, 8):
        for sg in (-1, 1): p, a = tw(r, *main[min(i, 7)], sg * r.uniform(.5, 1.15), S * r.uniform(.18, .36), 5, .14, -.12); k.curve(p, 7, 3.5, rgb(104, 82, 64)); tips += [(p[-1], a), (p[3], a + r.normal(0, .5)), (p[4], a - r.normal(0, .5)), (p[2], a + r.normal(0, .6))]
    r.shuffle(tips); N = len(tips)
    for i, ((x, y), a) in enumerate(tips):
        d = i / N
        for j in range(78): b = a + r.normal(0, .62); c = var(r, rgb(72, 92, 58), .16) * (1 + .25 * (j > 60)); L = r.uniform(80, 128) * (1 - .22 * abs(b - a)); o = r.uniform(0, 34); k.stamp(x - np.sin(a) * o, y + np.cos(a) * o, b, L, 2.5, needle, c, (np.sin(b) * .55, np.cos(b) * .55), .7, 0, .50 + .34 * d + .26 * j / 78, r.normal(0, .05), 1.0)
        for j in range(3): k.stamp(x + r.normal(0, 4), y, a + r.normal(0, .2), r.uniform(26, 44), 4.5, pointed, rgb(168, 150, 108), (0, .3), .6, 0, 1.)
    return k
def c_cedar():
    k = Card(11); r = k.r; ropes = []; main, a = tw(r, S / 2, S - 6, 0, S * .80, 11, .06); k.curve(main, 8, 3, rgb(96, 70, 52))
    for i in range(1, 12):
        for sg in (-1, 1):
            p, a = tw(r, *main[min(i, 11)], sg * r.uniform(.72, 1.12), S * r.uniform(.30, .44) * (1.12 - i * .062), 8, .07, -.16); ropes.append(p)
            for j in (2, 3, 4, 5, 6): q, b = tw(r, *p[j], sg * r.uniform(.1, .55) if j % 2 else sg * r.uniform(1.0, 1.6), S * r.uniform(.09, .16), 5, .08, -.2); ropes.append(q)
    ropes.append(main[5:]); r.shuffle(ropes); N = len(ropes)
    for i, p in enumerate(ropes):
        d = i / N; c0 = var(r, rgb(66, 84, 48), .15); P = np.array(p); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))]); m = int(L[-1] / 6.5)
        for j in range(m): s = L[-1] * (j + .5) / m; x, y = np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1]); e = min(s + 4, L[-1]); X, Y = np.interp(e, L, P[:, 0]), np.interp(e, L, P[:, 1]); a = np.arctan2(X - x + 1e-4, -(Y - y)); [k.stamp(x, y, a + sg * r.uniform(.3, .75), r.uniform(20, 30), 3.6, needle, var(r, c0, .10) * (1 + .22 * (s > L[-1] - 26)), (np.sin(a + sg) * .6, np.cos(a + sg) * .6), .6, 0, .50 + .46 * d, 0, 1.) for sg in (-1, 1, 0)]
    return k
def c_bamboo():
    k = Card(13); r = k.r; tips = []; main, a = tw(r, S / 2, S - 6, 0, S * .8, 9, .08); k.curve(main, 4, 1.6, rgb(150, 150, 90))
    for i in range(1, 10):
        for sg in (-1, 1): p, a = tw(r, *main[min(i, 9)], sg * r.uniform(.5, 1.1), S * r.uniform(.2, .36), 6, .1, .1); k.curve(p, 2.4, 1, rgb(150, 150, 90)); tips += [(q, a) for q in p[1:]]
    N = 460
    for i in range(N): (x, y), a = tips[r.integers(len(tips))]; d = i / N; s = r.uniform(.7, 1.15); k.stamp(x + r.normal(0, 14), y + r.normal(0, 14), a + r.normal(0, .55) + np.sign(a) * .45, 118 * s, 10.5 * s, lance, var(r, rgb(108, 128, 56)), r.normal(0, .4, 2), .4, .14, .58 + .46 * d, r.normal(0, .10))
    return k
def c_willow():
    """withies as they hang: seven or eight on a card four times as tall as it is wide, thin leaves standing off them one by one, some showing their pale backs, and air between"""
    k = Card(15); k.k = 4.; r = k.r; N = 9
    for i in range(N):
        y0 = 6 + S * .30 * r.random() ** 1.6; x0 = S * (.11 + .78 * (i * 5 % N + r.uniform(.2, .8)) / N); L_ = (S - 14 - y0) * (1 if i % 4 == 0 else r.uniform(.50, .98)); n = 14; w = np.cumsum(r.normal(0, 1, n + 1)) * .0085 * S; t = np.linspace(0, 1, n + 1); P = np.stack([np.clip(x0 + (w - w[0]) * k.k * .28, S * .07, S * .93), y0 + L_ * t], -1); d = i / N
        for a, b, u in zip(P, P[1:], t): q = b - a; D = np.array([q[0] / k.k, q[1]]); k.stamp(a[0], a[1], np.arctan2(D[0], -D[1]), np.hypot(*D) + 1, 1.9 - 1.1 * u, lambda v: np.ones_like(v), rgb(142, 130, 78), curve=.8, rib=0, shade=.62 + .4 * d)
        sg = 1
        for y in np.arange(y0 + 8, y0 + L_ - 6, 17.):
            y += r.uniform(-4, 4); u = (y - y0) / L_; x = np.interp(y, P[:, 1], P[:, 0]); sg = -sg; pale = r.random() < .22; k.stamp(x, y, np.pi + sg * r.uniform(.28, .95), r.uniform(44, 66) * (1.05 - .35 * u), 4.6 * r.uniform(.8, 1.15), lance, var(r, rgb(146, 158, 112) if pale else rgb(104, 124, 62), .16), r.normal(0, .42, 2), .4, .14, (.62 + .42 * d) * r.uniform(.82, 1.15), sg * r.uniform(-.22, .05))
    return k
def bark(outdir, name, aid, col, rot=False, k=1.):
    a, n = ph(aid, n=1024), ph(aid, 'nor', n=1024); g = hp(a, 120); c = rgb(*col) * mix(np.ones(3, np.float32), g, .95)
    if rot: c, n = c.transpose(1, 0, 2), n.transpose(1, 0, 2)[..., [1, 0, 2]]
    f = lambda z: z.reshape(512, 2, 512, 2, -1).mean((1, 3)); write_png(f'{outdir}/{name}_a.png', np.dstack([f(c), np.ones((512, 512))])); write_png(f'{outdir}/{name}_n.png', np.dstack([f(n)[..., :2], np.ones((512, 512))]))
def bambark(outdir):
    u, v = grid(1024); y = (v * 4) % 1; node = np.exp(-((y - .5) / .018) ** 2); c = mix(rgb(120, 136, 74), rgb(150, 156, 92), noise(301, 3, 30, 1.4, 1024)); c = mix(c, rgb(196, 192, 160), np.exp(-((y - .46) / .03) ** 2) * .7); c = mix(c, rgb(84, 92, 52), node * .8); n = normal(node * .02, 512.); f = lambda z: z.reshape(512, 2, 512, 2, -1).mean((1, 3)); write_png(f'{outdir}/b_bamboo_a.png', np.dstack([f(c), np.ones((512, 512))])); write_png(f'{outdir}/b_bamboo_n.png', np.dstack([f(n * .5 + .5), np.ones((512, 512))]))
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    o = sys.argv[1]; K = [c_leaf, c_leaf2, c_shrub, c_sakura, c_maple, c_pine, c_cedar, c_bamboo, c_willow]
    K = [f for f in K if not sys.argv[2:] or f.__name__ in sys.argv[2:]]
    def go(f): f().out(f.__name__, o); return f.__name__
    import multiprocessing as mp
    with mp.get_context('fork').Pool(7) as p: print(p.map(go, K))
    if sys.argv[2:]: sys.exit()
    bark(o, 'b_cedar', 'japanese_cedar_bark', (112, 84, 66)); bark(o, 'b_pine', 'pine_bark', (112, 92, 78)); bark(o, 'b_sakura', 'sakura_bark', (92, 80, 76)); bark(o, 'b_oak', 'jolcham_oak_bark_01', (108, 98, 86)); bark(o, 'b_maple', 'trident_maple_bark', (126, 114, 98)); bambark(o)
