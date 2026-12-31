"""Keeps, turrets, gates and palaces."""
from models_town import *
from models_town import MODELS as _T
import jp as J
MODELS = {}
def model(name, foot, lights=(), **meta):
    def deco(f): MODELS[name] = dict(fn=f, foot=foot, lights=[list(map(float, l)) for l in lights], **meta); return f
    return deco
def nb(w, u=2.0): return max(2, int(round(w / u)))
def win(n, k=0): return ''.join('h' if (i + k) % 3 == 1 else 'w' for i in range(n))
def cbody(m, q, w, d, y0, y1, board=.0, plain='shikkui', ppal='none', cz=0, cx=0, spec=None, dark=False):
    """fireproof plaster storey with barred windows, optional black boarding below"""
    k = dict(wall='shitami' if dark else plain, wpal='none' if dark else ppal, posts=False, noren=None, slats=(plain, ppal) if not dark else None); yb = y0 + (y1 - y0) * board; S = spec or win(nb(w)); E = win(nb(d), 1)
    if board: body(m, q, w + .10, d + .10, y0, yb, 'w', 'w', 'w', 'w', cx, cz, wall='shitami', posts=False)
    body(m, q, w, d, yb, y1, S, S, E, E, cx, cz, **k)
    if q == 0:
        for s in (-1, 1): bar(m, V(cx - w / 2, 0, cz + s * d / 2), V(1, 0, 0), V(0, 0, s), 0, w, y1 - .34, y1 - .14, .07, plain, ppal); bar(m, V(cx + s * w / 2, 0, cz - d / 2), V(0, 0, 1), V(s, 0, 0), 0, d, y1 - .34, y1 - .14, .07, plain, ppal)
    return m
def side_stair(m, q, base):
    """the way up to a keep climbs along the face of its stone base, from the east, to a landing before the door"""
    H = base[2]; z0, z1 = base[1] / 2 - .2, base[1] / 2 + 4.6; w = 2.4; n = int(round(H / .27)); n = n if q == 0 else max(3, n // (3 if q == 1 else 8)); L = H * 1.36; h, r = H / n, L / n; S_ = TILE['ishigaki']; F = lambda x0, x1, y: quad(m, (x0, -1, z1), (x1, -1, z1), (x1, y, z1), (x0, y, z1), 'ishigaki', uv=(x0 / S_, -y / S_, x1 / S_, 1 / S_), n=V(0, 0, 1), sub=(1, max(1, int(y / 2.5)) if q == 0 else 1)); R_ = lambda i: (i * .37 % 1, *((.532, .634), (.416, .508), (.274, .392))[i % 3]); course = lambda i: (lambda u, a, b: (u, a, u + (z1 - z0) / TILE['kiriishi'], b))(*R_(i))
    box(m, -w, -1, z0, w, H, z1, 'ishigaki', faces='xZ'); quad(m, (-w, H, z1), (w, H, z1), (w, H, z0), (-w, H, z0), 'kiriishi', n=UP)
    for i in range(n - 1): y = H - h * (i + 1); x = w + r * i; quad(m, (x + r, y, z1), (x + r, y, z0), (x, y, z0), (x, y, z1), 'kiriishi', uv=course(i), n=UP); quad(m, (x, y, z1), (x, y, z0), (x, y + h, z0), (x, y + h, z1), 'kiriishi', uv=course(i + 1), n=V(1, 0, 0)); F(x, x + r, y)
    x = w + r * (n - 1); quad(m, (x, 0, z1), (x, 0, z0), (x, h, z0), (x, h, z1), 'kiriishi', n=V(1, 0, 0))
    for (xa, ya), (xb, yb) in (((-w, H), (w, H)), ((w, H), (x, h))):       # a low stone kerb on the open side
        for z, s in ((z1 + .02, 1), (z1 - .30, -1)): quad(m, (xa, ya - .3, z), (xb, yb - .3, z), (xb, yb + .42, z), (xa, ya + .42, z), 'kiriishi', n=V(0, 0, s))
        quad(m, (xa, ya + .42, z1 + .02), (xb, yb + .42, z1 + .02), (xb, yb + .42, z1 - .30), (xa, ya + .42, z1 - .30), 'kiriishi', n=UP)
    return m
def keep(q, T, base, board=.42, top='irimoya', gables=(), fin='gold', plain='shikkui', ppal='none', balcony=True, dark=False, entrance=True, trim=None, c=.24):
    """T = [(w, d, wall height, eave overhang)] from the ground up"""
    m = Mesh(); y = base[2]; stonebase(m, base[0], base[1], base[2], q, batter=.26, curve=.010)
    for i, (w, d, h, ov) in enumerate(T):
        last = i == len(T) - 1; cbody(m, q, w, d, y, y + h, 0 if last and balcony else board, plain, ppal, dark=dark, spec=('wssssw'[:nb(w)] if last and balcony else None)); e = y + h
        if last and balcony:
            box(m, -w / 2 - 1.05, y - .16, -d / 2 - 1.05, w / 2 + 1.05, y, d / 2 + 1.05, 'planks', 'soot', faces='xXzZYy'); rail(m, max(q, 0), [(-w / 2 - .95, -d / 2 - .95), (w / 2 + .95, -d / 2 - .95), (w / 2 + .95, d / 2 + .95), (-w / 2 - .95, d / 2 + .95)], y, .95, trim or 'soot', 'paint' if trim else 'beam', 1.9, True)
        if last:
            rf, r = roof(q, w + 2 * ov, d + 2 * ov, .66, top, 'hongawara', ov=ov, ovx=.8, c=.32, lift=.5, th=.22, rw=.5, rh=.9, hafu='white', under='shikkui', upal='none', rafter=.5, t0=(d / 2 + ov) * .48, gable='shikkui', p=6); yy = e - float(r.H(ov)) + .2; m.put(rf, 0, yy, 0)
            for s in (-1, 1): m.put(shachi(q, .82 + .035 * w, fin), s * (r.Xg - .55), yy + r.rise + .62, 0, 0 if s < 0 else np.pi)
            if trim and q < 2: m.put(karahafu(q, w * .5, 2.6, 1.05), 0, yy + .35, d / 2 + ov - .1)
        else:
            w2, d2 = T[i + 1][:2]; run = ov + min((w - w2), (d - d2)) / 2 + .02; sk, up, r = skirt(q, w, d, run, ov, .60, c=c, lift=.38 + .02 * w * .5); yy = e - float(r.H(ov)) + .2; m.put(sk, 0, yy, 0); y = yy + up - .12
            for (t, sd, x, gw) in [g[1:] for g in gables if g[0] == i]:
                D_ = (d if sd in 'SN' else w) / 2 + ov; rot = {'S': 0, 'N': np.pi, 'E': np.pi / 2, 'W': -np.pi / 2}[sd]; g = Mesh()
                if t == 'c': g.put(chidori(q, gw, run + 1.5, gold=trim is not None), x, .42, D_ - .75)
                else: g.put(karahafu(q, gw, run + .8, gw * .20), x, .30, D_ + .12)
                m.put(g, 0, yy, 0, rot)
    if entrance:
        side_stair(m, q, base); g = Mesh(); body(g, q, 4.4, 2.6, 0, 3.0, 'wdw', None, 'w', 'w', wall='shitami' if board else plain, posts=False, noren=None); rf, r = roof(q, 6., 4.2, .6, 'irimoya', 'hongawara', ov=.8, ovx=.4, c=.25, lift=.2, rw=.3, rh=.4, hafu='white', t0=1.1); g.put(rf, 0, 2.75, 0); m.put(g, 0, base[2], T[0][1] / 2 + 1.0)
    return m
@model('tenshu_1', (18, 16), [(0, 5.5, 8, 1.2)], hero=2)
def tenshu_1(q): return keep(q, [(12.4, 10.4, 4.2, 1.5), (7.2, 5.6, 3.0, 1.3)], (13.4, 11.4, 3.4), 0, balcony=True, dark=True, fin='none', gables=[(0, 'c', 'S', 0, 5.2)])
@model('tenshu_2', (24, 21), [(0, 8, 11, 1.5), (0, 20, 5, 1.2)], hero=2)
def tenshu_2(q): return keep(q, [(16.4, 13.4, 4.6, 1.7), (13., 10., 3.7, 1.6), (8.4, 6.6, 3.2, 1.5)], (17.6, 14.6, 5.6), .46, fin='patina', gables=[(0, 'c', 'S', 0, 7.0), (1, 'k', 'S', 0, 5.4), (0, 'c', 'E', 0, 5.0), (0, 'c', 'W', 0, 5.0), (1, 'c', 'N', 0, 5.0)])
@model('tenshu_3', (32, 28), [(0, 11, 14, 1.8), (0, 30, 7, 1.4), (-9, 12, 11, 1), (9, 12, 11, 1)], hero=2)
def tenshu_3(q): return keep(q, [(23., 18.6, 5.0, 1.9), (20., 15.6, 4.3, 1.8), (16.4, 12.6, 4.0, 1.8), (12.8, 9.8, 3.6, 1.7), (9.2, 7.0, 3.5, 1.7)], (24.6, 20.2, 8.4), .40, fin='patina', gables=[(0, 'c', 'S', -5.4, 7.6), (0, 'c', 'S', 5.4, 7.6), (1, 'k', 'S', 0, 7.4), (2, 'c', 'S', 0, 7.8), (0, 'c', 'E', 0, 8.4), (0, 'c', 'W', 0, 8.4), (2, 'c', 'E', 0, 5.6), (2, 'c', 'W', 0, 5.6), (1, 'c', 'N', 0, 8.6), (3, 'k', 'S', 0, 4.8)])
@model('tenshu_4', (44, 32), [(0, 13, 16, 2.2), (0, 38, 8, 2.0), (-10, 14, 13, 1.2), (10, 14, 13, 1.2), (-22, 12, 8, 1)], hero=2)
def tenshu_4(q):
    m = keep(q, [(26., 21., 5.4, 2.1), (22.8, 17.8, 4.7, 2.), (19., 14.6, 4.3, 1.9), (15., 11.6, 4.0, 1.9), (11.6, 9., 3.7, 1.8), (8.6, 6.6, 3.5, 1.8)], (27.8, 22.8, 10.), .0, fin='gold', trim='red', gables=[(0, 'c', 'S', -6.2, 8.4), (0, 'c', 'S', 6.2, 8.4), (1, 'k', 'S', 0, 8.6), (2, 'c', 'S', 0, 9.2), (0, 'c', 'E', 0, 9.6), (0, 'c', 'W', 0, 9.6), (2, 'c', 'E', 0, 6.4), (2, 'c', 'W', 0, 6.4), (1, 'c', 'N', 0, 9.), (3, 'k', 'S', 0, 5.6), (3, 'c', 'N', 0, 6.0)])
    s = keep(q, [(9.6, 8.6, 4.0, 1.4), (8.0, 7.0, 3.4, 1.3), (5.6, 4.8, 3.0, 1.2)], (10.8, 9.8, 7.0), .0, balcony=False, entrance=False, fin='gold', gables=[(0, 'c', 'S', 0, 4.6), (1, 'c', 'W', 0, 3.8)]); m.put(s, -24.5, 0, 2.); t = Mesh(); stonebase(t, 9., 5., 7.0, q, batter=.26, curve=.01, corner=False); cbody(t, q, 9., 4.4, 7., 10.6, 0); rf, r = roof(q, 10.4, 7., .6, 'kiri', 'hongawara', ov=1.2, ovx=.4, c=.2, lift=0, hafu='white', under='shikkui', upal='none', rafter=.5); t.put(rf, 0, 10.2, 0); m.put(t, -16.2, 0, 2.)
    return m
# ---- the golden keep: eight-sided and cinnabar on the fourth floor, square and gilded above it
T8 = np.tan(np.pi / 8)
def octagon(a): return [V(np.sin(t) * a / np.cos(np.pi / 8), 0, np.cos(t) * a / np.cos(np.pi / 8)) for t in np.pi / 4 * np.arange(8) - np.pi / 8]      # corners from the left of the south side, anticlockwise seen from above
def oct_body(m, q, a, y0, y1, spec, post=.2, **k):
    C = octagon(a); [bays(m, q, C[i], C[(i + 1) % 8], y0, y1, spec[i % len(spec)], **k) for i in range(8)]; q < 2 and [cyl(m, (c[0], y0, c[2]), (c[0], y1, c[2]), post, None, (10, 6)[q], 'paint', 'red', False) for c in C]
def oct_floor(m, q, a, y, th, layer, pal, top=True):
    C = octagon(a); [quad(m, C[i] + UP * (y - th), C[(i + 1) % 8] + UP * (y - th), C[(i + 1) % 8] + UP * y, C[i] + UP * y, layer, pal) for i in range(8)]
    for h, n, o in ((y, UP, 1), (y - th, -UP, -1)): m.add(np.vstack([V(0, h, 0)[None], np.array(C) + UP * h]), n, np.vstack([[0, 0], np.array(C)[:, [0, 2]]]), [(0, i + 1, (i + 1) % 8 + 1)[::o] for i in range(8)], layer, pal)
def oct_skirt(m, q, a, ov, run, y, pitch=.6, th=.22, c=.24, kin=False):
    """the roof round an eight-sided storey of inner radius a, its eave at y. returns the height gained"""
    R = a + ov; half = R * T8; rise = R * pitch; H = lambda t: rise * ((1 - c) * t / R + c * (t / R) ** 2); x, h = J._cols(half, 'hongawara', q); tm = np.minimum(run, np.maximum(0, R - np.abs(x) / T8)); nr = (5, 3, 1)[q]; f = np.linspace(0, 1, nr + 1)[:, None]; t = tm * f; lif = .34 * (np.abs(x) / half) ** 4; X = np.broadcast_to(x, t.shape); up = H(t) + lif * (1 - t / R) + h * np.minimum(1, (tm - t) / .05 + (t < 1e-6)); E = ('metal', 'gold') if kin else ('noshi', 'none')
    for i in range(8):
        g = Mesh(); s = t * 1.12; grid(g, np.stack([X, up, R - t], -1), np.stack([0 * t, np.ones_like(t), np.full_like(t, pitch)], -1), np.stack([X, -s], -1), 'hongawara'); lo = lambda d, z: np.stack([x, lif + d, 0 * x + z], -1); hd = lif + h
        grid(g, np.stack([lo(-.11, R), np.stack([x, hd, 0 * x + R], -1)]), V(0, 0, 1), np.stack([np.stack([x, 0 * x + .1], -1), np.stack([x, -h], -1)]), *E); grid(g, np.stack([lo(-th - .06, R - .10), lo(-.10, R - .04)]), V(0, 0, 1), np.stack([np.stack([x, 0 * x + .1], -1), np.stack([x, 0 * x], -1)]), 'paint', 'red')
        if q < 2: k = np.minimum(ov + .3, tm); grid(g, np.stack([lo(-th, R - .10), np.stack([x, H(k) - th, R - k], -1)]), V(0, -1, .3), np.stack([np.stack([0 * x, x], -1), np.stack([k, x], -1)]), 'paint', 'red')
        if q == 0:
            for u in np.arange(-half + .55, half - .4, .46): t1 = min(ov + .1, max(.2, (half - abs(u)) / T8)); tt = np.array([.16, t1]); sweep(g, np.stack([np.full(2, u), H(tt) + .34 * (abs(u) / half) ** 4 - th - .10, R - tt], -1), [(-.08, .09), (-.06, -.07), (.06, -.07), (.08, .09)], 'paint', 'red')
        m.put(g, 0, y, 0, i * np.pi / 4)
    if q < 2:
        for i, C in enumerate(octagon(1.)): d = C / np.linalg.norm(C); t = np.linspace(.1, run, (7, 4)[q]); r = (R - t) / np.cos(np.pi / 8); pth = d * r[:, None] + UP * (y + H(t) + .34 * (1 - t / R) - .04)[:, None]; ridge(m, pth, .34, .36, q); J.oni(m, tuple(pth[0] - UP * .02), tuple(d), .38, q, 'gold' if kin else 'none')
    return float(H(run))
@model('tenshu_5', (44, 32), [(0, 13, 17, 2.4), (0, 41, 9, 2.4), (-10, 15, 14, 1.3), (10, 15, 14, 1.3), (0, 33, 9, 1.6), (-22, 12, 8, 1)], hero=2)
def tenshu_5(q):
    """the last keep of all: three storeys in white plaster over black lacquer, a great gabled roof, and astride of it an eight-sided room in cinnabar under a room of gold"""
    B = (28.4, 23.4, 11.2); m = Mesh(); stonebase(m, B[0], B[1], B[2], q, batter=.26, curve=.010); y = B[2]; T = [(26.6, 21.6, 5.7, 2.2), (23.2, 18.2, 4.9, 2.1), (19.6, 15.2, 4.6, 2.6)]
    G = [(0, 'c', 'S', -6.3, 8.6), (0, 'c', 'S', 6.3, 8.6), (1, 'k', 'S', 0, 9.0), (0, 'c', 'E', 0, 9.8), (0, 'c', 'W', 0, 9.8), (1, 'c', 'N', 0, 9.4)]
    for i, (w, d, h, ov) in enumerate(T):
        cbody(m, q, w, d, y, y + h, .50, 'shikkui', 'none'); e = y + h; yb = y + h * .5; q < 2 and [(box(m, -w / 2 - .11, yy, s * (d / 2 + .055) - .055, w / 2 + .11, yy + .13, s * (d / 2 + .055) + .055, 'metal', 'gold', faces='zZyY'), box(m, s * (w / 2 + .055) - .055, yy, -d / 2 - .11, s * (w / 2 + .055) + .055, yy + .13, d / 2 + .11, 'metal', 'gold', faces='xXyY')) for yy in (yb - .13,) for s in (-1, 1)]
        if i == 2: break
        w2, d2 = T[i + 1][:2]; run = ov + min(w - w2, d - d2) / 2 + .02; sk, up, r = skirt(q, w, d, run, ov, .60, c=.24, lift=.62, kin=True); yy = e - float(r.H(ov)) + .2; m.put(sk, 0, yy, 0); y = yy + up - .12
        for _, t, sd, x, gw in [g for g in G if g[0] == i]:
            D_ = (d if sd in 'SN' else w) / 2 + ov; rot = {'S': 0, 'N': np.pi, 'E': np.pi / 2, 'W': -np.pi / 2}[sd]; g = Mesh(); g.put(chidori(q, gw, run + 1.5, gold=True), x, .42, D_ - .75) if t == 'c' else g.put(karahafu(q, gw, run + .8, gw * .20), x, .30, D_ + .12); m.put(g, 0, yy, 0, rot)
    w, d, h, ov = T[2]; e = y + h; rf, r = roof(q, w + 2 * ov, d + 2 * ov, .70, 'irimoya', 'hongawara', ov=ov, ovx=.9, c=.30, lift=.62, th=.24, rw=.56, rh=.9, hafu='white', under='shikkui', upal='none', rafter=.5, t0=(d / 2 + ov) * .52, gable='shikkui', p=6, orn='gold', kin=True); yy = e - float(r.H(ov)) + .2; m.put(rf, 0, yy, 0)
    f8 = yy + r.rise - 1.3; a8 = 5.7; oct_body(m, 2, a8 - .5, yy + 2.2, f8 - .3, ['w'], wall='paint', wpal='black', posts=False); oct_floor(m, q, a8 + 1.35, f8, .30, 'paint', 'red'); C = octagon(a8 + 1.22); rail(m, max(q, 0), [(c[0], c[2]) for c in C], f8, .96, 'red', 'paint', 1.7, True); q < 2 and [lathe(m, [(.075, .90), (.10, .98), (.06, 1.06), (.09, 1.14), (.01, 1.28)], 7, (c[0], f8, c[2]), 'metal', 'gold') for c in C]
    oct_body(m, q, a8, f8, f8 + 4.6, ['sds', 'wsw'], wall='paint', wpal='white', ppal='red', noren=None, post=.2, head=2.7); [box(k := Mesh(), -a8 * T8 - .06, 3.66, a8 - .06, a8 * T8 + .06, 3.94, a8 + .09, 'metal', 'gold', faces='ZyY') and m.put(k, 0, f8, 0, i * np.pi / 4) for i in range(8 if q < 2 else 0)]; y8 = f8 + 4.6 - .78; up = oct_skirt(m, q, a8, 1.85, 1.85 + 1.05, y8, .62, kin=True)
    f9 = y8 + up + .14; a9 = 4.15; b9 = a9 + 1.1; box(m, -b9, f9 - .24, -b9, b9, f9, b9, 'paint', 'black'); box(m, -a9 + .1, f9 - 1.2, -a9 + .1, a9 - .1, f9 - .2, a9 - .1, 'paint', 'black', faces='xXzZ'); rail(m, max(q, 0), [(-b9 + .1, -b9 + .1), (b9 - .1, -b9 + .1), (b9 - .1, b9 - .1), (-b9 + .1, b9 - .1)], f9, .94, 'red', 'paint', 1.7, True)
    body(m, q, 2 * a9, 2 * a9, f9, f9 + 4.3, 'wsdsw', 'wsssw', 'wsdsw', 'wsdsw', wall='metal', wpal='gold', ppal='black', noren=None, post=.2, head=2.8); q < 2 and [box(m, -a9 - .08, f9 + yb, -a9 - .08, a9 + .08, f9 + yb + .16, a9 + .08, 'paint', 'black', faces='xXzZyY') for yb in (.02, 2.92)]
    rf, r = roof(q, 2 * a9 + 5.0, 2 * a9 + 4.0, .74, 'irimoya', 'hongawara', ov=2.0, ovx=.9, c=.34, lift=.70, th=.26, rw=.56, rh=1.0, hafu='white', under='metal', upal='gold', rafter=.46, t0=2.7, gable='metal', gpal='gold', p=6, orn='gold', kin=True); yt = f9 + 4.3 - float(r.H(2.0)) + .2; m.put(rf, 0, yt, 0); [m.put(shachi(q, 1.4, 'gold'), s * (r.Xg - .5), yt + r.rise + .62, 0, 0 if s < 0 else np.pi) for s in (-1, 1)]; q < 2 and m.put(karahafu(q, 4.8, 2.6, 1.2), 0, yt + .34, a9 + 1.9)
    L = [(c[0], f8 + 2.62, c[2]) for c in octagon(a8 + 1.0)] + [(x * (a9 + .85), f9 + 2.50, z * (a9 + .85)) for x in (-1, 0, 1) for z in (-1, 0, 1) if x or z]      # a paper lantern under every corner of the two upper roofs, so that the gold can be seen by night
    for x, yy, z in L: lathe(m, J.hoops(.21, .56) if q == 0 else [(.09, 0), (.19, .08), (.21, .28), (.19, .48), (.09, .56)], (14, 7, 5)[q], at=(x, yy, z), layer='paint', pal='cream', flag=EM); q < 2 and cyl(m, (x, yy + .55, z), (x, yy + 1.0, z), .014, None, 4, 'paint', 'black', False)
    side_stair(m, q, B); g = Mesh(); body(g, q, 4.8, 2.8, 0, 3.1, 'wdw', None, 'w', 'w', wall='shitami', posts=False, noren=None); rf, r = roof(q, 6.6, 4.6, .6, 'irimoya', 'hongawara', ov=.9, ovx=.4, c=.25, lift=.24, rw=.3, rh=.4, hafu='white', t0=1.2, kin=True); g.put(rf, 0, 2.85, 0); m.put(g, 0, B[2], T[0][1] / 2 + 1.0)
    s = keep(q, [(9.6, 8.6, 4.0, 1.4), (8.0, 7.0, 3.4, 1.3), (5.6, 4.8, 3.0, 1.2)], (10.8, 9.8, 7.0), .42, balcony=False, entrance=False, fin='gold', gables=[(0, 'c', 'S', 0, 4.6), (1, 'c', 'W', 0, 3.8)]); m.put(s, -25., 0, 2.); t = Mesh(); stonebase(t, 9., 5., 7.0, q, batter=.26, curve=.01, corner=False); cbody(t, q, 9., 4.4, 7., 10.6, 0); rf, r = roof(q, 10.4, 7., .6, 'kiri', 'hongawara', ov=1.2, ovx=.4, c=.2, lift=0, hafu='white', under='shikkui', upal='none', rafter=.5); t.put(rf, 0, 10.2, 0); m.put(t, -16.8, 0, 2.)
    return m
@model('sumi_2', (11, 10), [(0, 4, 5, .8)], hero=1)
def sumi_2(q): return keep(q, [(8.4, 7.4, 3.7, 1.35), (6.0, 5.0, 3.0, 1.3)], (8.8, 7.8, .5), .40, balcony=False, entrance=False, fin='none', gables=[(0, 'c', 'S', 0, 4.2), (0, 'c', 'N', 0, 4.2)])
@model('sumi_3', (13, 12), [(0, 4, 6, .8), (0, 12, 4, .6)], hero=1)
def sumi_3(q): return keep(q, [(11., 9.6, 4.1, 1.5), (9.0, 7.6, 3.6, 1.45), (6.4, 5.2, 3.0, 1.35)], (11.4, 10., .5), .40, balcony=False, entrance=False, fin='patina', gables=[(0, 'c', 'S', 0, 5.4), (0, 'c', 'N', 0, 5.4), (1, 'c', 'E', 0, 4.4), (1, 'c', 'W', 0, 4.4)])
@model('sumi_w', (9, 8), [(0, 4, 4.5, .6)])
def sumi_w(q): return keep(q, [(7.4, 6.4, 3.2, 1.1), (4.6, 3.8, 2.4, 1.)], (7.8, 6.8, .4), 0, balcony=False, entrance=False, fin='none', dark=True)
@model('tamon', (18.2, 6), [(0, 3, 3.4, .5)])
def tamon(q):
    m = Mesh(); plinth(m, 18.2, 5.4, .3, q); cbody(m, q, 18.2, 5., .3, 3.9, .42); rf, r = roof(q, 18.4, 7.6, .58, 'kiri', 'hongawara', ov=1.3, ovx=.12, c=.2, lift=0, th=.2, rw=.42, rh=.55, hafu='white', under='shikkui', upal='none', rafter=.5, deco=False); m.put(rf, 0, 3.5, 0); return m
def gatewall(m, q, w, d, h, pal='soot'):
    """timber gate structure with iron-bound doors, opening through z"""
    for s in (-1, 1):
        for z in (d / 2 - .35, -d / 2 + .35): box(m, s * (w / 2) - .32, -.4, z - .3, s * (w / 2) + .32, h, z + .3, 'beam', pal, faces='xXzZ', grain='y')
        box(m, s * (w / 2 + 1.6) - 1.3, 0, -d / 2 + .3, s * (w / 2 + 1.6) + 1.3, h, d / 2 - .3, 'planks', pal, faces='xXzZ')
        t = Mesh(); box(t, 0, .15, -.09, w / 2 - .3, h - .5, .09, 'planks', pal, faces='xXzZ'); [box(t, 0, y, -.11, w / 2 - .3, y + .16, .11, 'metal', 'iron', faces='zZ') for y in (.7, 1.6, 2.5, 3.4) if y < h - .8 and q < 2]; m.put(t, s * (w / 2 - .3), 0, d / 2 - .6, np.pi / 2 * s + (np.pi if s > 0 else 0) * 0)
    box(m, -w / 2 - .5, h - .65, -d / 2 + .1, w / 2 + .5, h, d / 2 - .1, 'beam', pal); return m
@model('yaguramon', (22, 9), [(-4, 3, 4.5, 1.2), (4, 3, 4.5, 1.2)], hero=1)
def yaguramon(q):
    m = Mesh(); [stonebase(m, 6.4, 6.0, 4.7, q, cx=s * 7.0, batter=.10, curve=.004) for s in (-1, 1)]; gatewall(m, q, 4.6, 5.4, 4.7); cbody(m, q, 20., 6.2, 4.7, 8.6, .42); rf, r = roof(q, 23., 9.2, .62, 'irimoya', 'hongawara', ov=1.5, ovx=.7, c=.24, lift=.38, th=.22, rw=.5, rh=.75, hafu='white', under='shikkui', upal='none', rafter=.5, t0=2.3, gable='shikkui'); m.put(rf, 0, 8.05, 0); [m.put(shachi(q, .72, 'patina'), s * (r.Xg - .45), 8.05 + r.rise + .5, 0, 0 if s < 0 else np.pi) for s in (-1, 1)]; return m
@model('koraimon', (9, 4), [(0, 2.8, 2, .6)])
def koraimon(q):
    m = Mesh(); gatewall(m, q, 4.0, 1.6, 4.0); rf, r = roof(q, 8.0, 3.4, .6, 'kiri', 'hongawara', ov=1., ovx=.4, c=.18, lift=.08, th=.18, rw=.36, rh=.45, hafu='white', under='shikkui', upal='none', rafter=.5); m.put(rf, 0, 3.7, 0)
    for s in (-1, 1): t, _ = roof(max(q, 1), 3.0, 1.9, .6, 'kiri', 'hongawara', ov=.5, ovx=.2, rw=.26, rh=.3, hafu='white', deco=False, rafter=0); m.put(t, s * 2.2, 3.0, -1.7, np.pi / 2); box(m, s * 2.2 - .16, -.3, -3.0, s * 2.2 + .16, 3.0, -2.7, 'beam', 'soot', faces='xXzZ', grain='y')
    return m
@model('kidomon', (8, 3), [(0, 2.4, 1.2, .5)])
def kidomon(q): return munamon(q)
@model('yagura_w', (4.4, 4.4), [(0, 7, 0, .5)])
def yagura_w(q): return hinomi(q)
@model('saku', (3.64, .5))
def saku(q):
    m = Mesh(); g = np.random.default_rng(3); [cyl(m, (x, -.8, 0), (x + g.uniform(-.03, .03), 1.9 + g.uniform(-.1, .12), 0), .065, .05, 5 if q == 0 else 3, 'beam', 'tea', caps=False) for x in np.arange(-1.74, 1.8, .30 if q < 2 else .6)]; [cyl(m, (-1.82, y, .08), (1.82, y, .08), .05, None, 4, 'bamboo', 'tea', caps=False) for y in (.7, 1.5)]; return m
@model('goten_a', (40, 32), [(-6, 2.4, 14, 1), (6, 2.4, 14, 1), (12, 2.4, 0, .8)], hero=1)
def goten_a(q):
    k = dict(tile='hongawara', wall='shikkui', pitch=.6, c=.26, lift=.35, rw=.5, rh=.75, hafu='white'); m = Mesh(); m.put(wing(q, 18.2, 12.7, S='ksssssskkk', h=3.9, **k), 3, 0, 6); m.put(wing(q, 14.5, 10.9, S='ssssssss', h=3.6, **k), -10.5, 0, -7.5); m.put(wing(q, 12.7, 9., S='kssssk', h=3.3, **k), 10.5, 0, -9.5); g = Mesh(); g.put(karahafu(q, 6.0, 5.0, 1.35), 0, 3.6, 4.2)
    [box(g, s * 2.3 - .15, 0, z, s * 2.3 + .15, 3.6, z + .3, 'beam', 'soot', faces='xXzZ', grain='y') for s in (-1, 1) for z in (3.6,)]; box(g, -2.7, 0, -.6, 2.7, .5, 3.4, 'planks', 'tea', faces='xXZY'); m.put(g, 3, 0, 13.0); return m
@model('goten_b', (24, 20), [(0, 2.4, 9, 1)], hero=1)
def goten_b(q):
    k = dict(tile='itabuki', wall='shikkui', pitch=.56, c=.22, lift=.25, rw=.4, rh=.5, hafu='dark'); m = Mesh(); m.put(wing(q, 14.5, 9., S='kssssssk', h=3.4, **k), 0, 0, 3); m.put(wing(q, 9.1, 7.3, S='sssss', h=3.0, **k), -5, 0, -7.4); return m
@model('hyorogura', (22, 9), [(0, 2.4, 4.6, .5)])
def hyorogura(q):
    m = Mesh(); plinth(m, 20.4, 7.4, .6, q); body(m, q, 20., 7., .6, 4.6, 'wdwwdwwdww', 'w' * 10, 'www', 'www', wall='shikkui', posts=False, noren=None, head=2.6); body(m, max(q, 1), 20.1, 7.1, .6, 1.9, '..........', 'n' * 5, 'nn', 'nn', wall='shikkui', posts=False); rf, r = roof(q, 22., 9.2, .6, 'kiri', 'hongawara', ov=1.1, ovx=.8, c=.12, rw=.44, rh=.6, hafu='white', under='shikkui', upal='none', rafter=0, deco=False); m.put(rf, 0, 4.25, 0); return m
@model('nohbutai', (11, 11), [(-3, 2.5, 4, 1), (3, 2.5, 4, 1)], hero=1)
def nohbutai(q):
    m = Mesh(); box(m, -3.2, 0, -3.2, 3.2, .95, 3.2, 'planks', 'none'); box(m, -9.5, 0, -2.6, -3.2, .8, -.9, 'planks', 'none'); [cyl(m, (sx * 2.9, .95, sz * 2.9), (sx * 2.9, 4.6, sz * 2.9), .15, None, 8 if q == 0 else 4, 'beam', 'none') for sx in (-1, 1) for sz in (-1, 1)]; quad(m, (-2.9, .95, -2.9), (2.9, .95, -2.9), (2.9, 4.2, -2.9), (-2.9, 4.2, -2.9), 'planks', 'ochre', n=V(0, 0, 1)); rf, r = roof(q, 9.4, 9.4, .66, 'irimoya', 'thatch', ov=1.7, ovx=.6, c=.32, lift=.4, th=.3, hafu='dark', t0=2.6, gable='planks'); m.put(rf, 0, 4.3, 0, np.pi / 2)
    rf, _ = roof(max(q, 1), 7., 2.8, .5, 'kiri', 'thatch', ov=.5, ovx=.2, hafu=None, deco=False); m.put(rf, -6.4, 3.2, -1.75); [box(m, x - .08, 0, -1.0, x + .08, 3.3, -.86, 'beam', 'none', faces='xXzZ') for x in (-9.2, -6.4)]; return m
