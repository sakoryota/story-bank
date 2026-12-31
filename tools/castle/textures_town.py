"""Builds the material layers used by every building. usage: PH_DIR=.. python textures_town.py <outdir> [layer ...]"""
import sys, numpy as np
from texlib import *
OUT = sys.argv[1]; ONLY = set(sys.argv[2:])
u, v = grid(); L = {}
def layer(f): L[f.__name__] = f; return f

def tile_ids(cols, rows, seed, stagger=0.):
    r = np.floor(v * rows); c = np.floor(u * cols + stagger * (r % 2))
    return (c % cols) + r * cols, u * cols + stagger * (r % 2) - np.floor(u * cols + stagger * (r % 2)), v * rows - r

def timber():
    """one squared stick of wood, grain along u: the photographed boards with the joints between them taken out"""
    a = ph('wooden_planks'); p = lum(a).mean(1); d = p - np.convolve(np.r_[p[-40:], p, p[:40]], np.ones(81) / 81, 'valid'); J = [i for i in range(N) if d[i] < -.15 * p.mean() and d[i] == min(d[(i + k) % N] for k in range(-18, 19))]
    out = np.zeros_like(a); wt = np.zeros((N, 1, 1), np.float32); rp = np.random.RandomState(3); edge = 11; soft = 16
    for j0, j1 in zip(J, J[1:] + [J[0] + N]):       # each board spreads over its joints, mirrored, and melts into the next
        r = np.arange(j0 - soft, j1 + soft); t = (r - j0) / (j1 - j0); s = j0 + edge + (1 - np.abs(1 - np.abs(t))) * (j1 - j0 - 2 * edge); i = np.floor(s).astype(int); f = (s - i)[:, None, None]
        b = np.roll(a[i % N] * (1 - f) + a[(i + 1) % N] * f, rp.randint(N), 1); w = np.clip(np.minimum(r - j0 + soft, j1 + soft - r) / (2 * soft), 0, 1)[:, None, None]; out[r % N] += b / b.mean((0, 1)) * w; wt[r % N] += w
    return (out / wt * a.mean((0, 1))).astype(np.float32)

def kawara_color(tid, seed, h, cav):
    # smoked clay of one firing: neighbours hardly differ, and only here and there has one been replaced. Stronger differences read as loose rectangles from the air
    base = mix(rgb(92, 95, 98), rgb(80, 84, 88), hash1(tid, seed))
    warm = hash1(tid, seed + 5)
    base = mix(base, rgb(108, 106, 101), (warm > .95) * .55)
    base = mix(base, rgb(68, 71, 76), (warm < .05) * .55)
    g = lum(hp(ph('grey_plaster'), 30)); s = noise(seed + 1, 3, 40, 1.4)
    c = base * (.82 + .36 * noise(seed + 2, 10, 300, 1.0))[..., None] * mix(1., g, .7)[..., None]
    lich = smooth(.60, .74, noise(seed + 3, 6, 200, 1.2)) * smooth(.4, .62, s)
    c = mix(c, rgb(122, 125, 114), lich * .30)
    return c * (.45 + .55 * cav)[..., None]

@layer
def hongawara():
    # 2.4 m x 2.4 m : 8 round-tile rows, 10 courses
    cols, rows = 8, 10; pitch = .30
    tid, x, y = tile_ids(cols, rows, 1)
    cx = np.abs(x - .5)                          # round tile centred in the cell
    maru = np.sqrt(np.maximum(0, 1 - (cx / .27) ** 2)) * .085
    pan = -.030 + .055 * ((np.minimum(x, 1 - x)) / .5 - .55) ** 2 * 0 + .022 * (cx - .27) * 0
    pan = -.012 - .030 * (1 - ((.5 - cx) / .23) ** 2).clip(0, 1)
    h = np.where(cx < .27, maru, pan)
    step = (y) * .020                             # each course laps over the next one below
    lip = smooth(.90, .97, y) * .010
    h = h + step + lip + (hash1(tid, 3) - .5) * .008
    # joint of round tiles
    joint = np.exp(-((y - .02) / .03) ** 2) * (cx < .27) * .012
    h = h - joint
    h += (noise(11, 20, 300, 1.1) - .5) * .004
    cav = cavity(h, (2, 6, 16), 26)
    nid = tid * 2 + (cx < .27)
    c = kawara_color(nid, 21, h, cav) * np.where(cx < .27, .80 + .32 * np.sqrt(np.maximum(0, 1 - (cx / .27) ** 2)), .62 + .16 * smooth(.27, .5, cx))[..., None]      # the round rows stand in the light, the pans between them lie in their shade
    edge = smooth(.93, .985, y) * .35
    c = c * (1 - edge * .55)[..., None]
    r = .50 + .24 * noise(12, 6, 120) - .10 * hash1(nid, 9)
    return c, normal(h, N / 2.4), r, cav, None

@layer
def sangawara():
    # 2.24 m : 8 columns x 10 courses, S-shaped pantiles
    cols, rows = 8, 10
    tid, x, y = tile_ids(cols, rows, 2)
    h = .030 * np.cos((x - .16) * 2 * np.pi) + .016 * np.exp(-((x - .16) / .10) ** 2)
    h = h + y * .022 + smooth(.91, .97, y) * .008 + (hash1(tid, 4) - .5) * .009 * (1 + (y - .5))
    seam = np.exp(-((x - .985) / .012) ** 2) * .012
    h = h - seam + (noise(13, 20, 300, 1.1) - .5) * .003
    cav = cavity(h, (2, 6, 16), 24)
    c = kawara_color(tid, 41, h, cav) * (1 - smooth(.93, .985, y) * .30)[..., None] * (.66 + .44 * (.5 + .5 * np.cos((x - .16) * 2 * np.pi)))[..., None]      # crest and trough of the wave, so that a roof is ribbed even where its relief is too fine to be lit
    return c, normal(h, N / 2.24), .48 + .26 * noise(14, 6, 120), cav, None

@layer
def itabuki():
    # 3 m : split cedar gone silver, 10 courses of long narrow boards, the feet of each course uneven
    rows = 10; V = v * rows; y = V % 1; x = u[0]
    h = np.zeros_like(u); idm = np.zeros_like(u); edge = np.ones_like(u)
    rng = np.random.default_rng(3); C = []
    for k in range(rows):
        w = rng.uniform(.55, 1.35, 33); w = np.cumsum(w) / w.sum(); uu = (x + rng.random()) % 1; b = np.searchsorted(w, uu)
        C.append((b + k * 40, np.minimum(uu - np.concatenate([[0], w])[b], w[np.minimum(b, len(w) - 1)] - uu), (hash1(b + k * 40, 8) - .5) * .13))
    for k in range(-1, rows):
        b, e, foot = C[k % rows]; top = k + C[(k - 1) % rows][2]; m = (V >= top[None]) & (V < (k + 1 + foot)[None])
        t = (V - top[None]) / (1 + foot - (top - k))[None]; idm[m] = np.broadcast_to(b, u.shape)[m]; edge[m] = np.broadcast_to(e, u.shape)[m]; y[m] = t[m]
        h[m] = (np.broadcast_to(hash1(b, 6) * .007, u.shape) + t.clip(0, 1) * .014)[m]
    g = lum(hp(ph('weathered_planks'), 40)).clip(.62, 1.30); i = np.arange(N)      # the grain runs down the roof, and no board carries on its neighbour's
    g = g[(i[:, None] + (hash1(idm, 21) * N).astype(int)) % N, (i[None] + (hash1(idm, 23) * N).astype(int)) % N]
    h -= np.exp(-(edge / .0018) ** 2) * .010
    h += (g - 1) * .005
    cav = cavity(h, (2, 6, 18), 40)
    base = mix(rgb(131, 129, 125), rgb(110, 108, 104), hash1(idm, 2)); base = mix(base, rgb(149, 147, 143), (hash1(idm, 5) > .8) * .5); base = mix(base, rgb(103, 95, 85), (hash1(idm, 11) > .93) * .6)      # gone silver together; a few split later than the rest
    c = base * (1 + (g - 1) * .75)[..., None] * (.5 + .5 * cav)[..., None] * (1 - .30 * smooth(.86, .99, y) * (1 - .4 * hash1(idm, 13)))[..., None]
    c = mix(c, rgb(90, 95, 72), smooth(.62, .82, noise(31, 4, 90, 1.4)) * .28)
    return c, normal(h, N / 3.), .86, cav, None

@layer
def thatch():
    # 2 m : reed ends seen on a slope, faint trimming courses
    a = ph('thatch_roof_angled'); g = hp(a, 50); n = ph_normal('thatch_roof_angled')
    big = noise(51, 2, 14, 1.6); rows = .5 + .5 * np.cos(v * 2 * np.pi * 5 + (noise(52, 2, 10) - .5) * 5)
    base = mix(rgb(122, 108, 84), rgb(90, 80, 64), big); base = mix(base, rgb(76, 69, 56), rows ** 4 * .30)
    moss = smooth(.58, .75, noise(53, 3, 60, 1.5)); base = mix(base, rgb(86, 90, 58), moss * .38)
    h = rows * -.01
    cav = sat(.62 + .38 * lum(ph('thatch_roof_angled', 'arm')[..., :1].repeat(3, 2)))
    return base * mix(np.ones(3, np.float32), mix(g, lum(g)[..., None], .5), .85), nadd(n, normal(h, N / 2.), .5), .95, cav, None

def plastered(aid, base, stain, seed, rough, scale=.55):
    g = hp(ph(aid), 60); st = smooth(.52, .8, noise(seed, 2, 30, 1.5, ax=2.4, ay=.7)); fine = noise(seed + 1, 20, 400, .8)
    c = mix(base, stain, st * .5) * mix(np.ones(3, np.float32), g, scale) * (.96 + .08 * fine)[..., None]
    return c, ph_normal(aid) * .8, rough + .06 * (fine - .5), None, None

@layer
def shikkui(): return plastered('white_plaster_02', rgb(236, 232, 222), rgb(206, 200, 186), 61, .82)
@layer
def tsuchikabe(): return plastered('clay_plaster', rgb(186, 156, 112), rgb(150, 124, 90), 71, .92, .8)

@layer
def shitami():
    # burnt cedar lap siding with battens (1.8 m)
    a = ph('japanese_wooden_wall'); n = ph_normal('japanese_wooden_wall'); arm = ph('japanese_wooden_wall', 'arm')
    g = hp(a + .02, 80)
    c = rgb(56, 49, 44) * mix(np.ones(3, np.float32), g, .85); c = mix(c, rgb(92, 82, 72), smooth(.5, .8, noise(81, 3, 60, 1.4, ay=.4)) * .35)
    return c, n, .55 + .4 * arm[..., 1], arm[..., 0], None

@layer
def planks():
    # weathered vertical cedar planking (2 m)
    a = ph('weathered_planks'); n = ph_normal('weathered_planks'); arm = ph('weathered_planks', 'arm')
    c = mix(rgb(133, 108, 82), rgb(108, 92, 76), noise(91, 2, 20)) * hp(a, 90)
    return c, n, arm[..., 1], arm[..., 0], None

@layer
def beam():
    # squared timber, grain runs along u (1.5 m), split here and there as it dried
    g = hp(timber(), 24); rp = np.random.RandomState(8); wave = (noise(97, 2, 9, 1.4, ax=2.5) - .5) * .022; split = np.zeros((N, N), np.float32); near = lambda x: (x + .5) % 1 - .5
    for _ in range(26): L = rp.uniform(.10, .46); split = np.maximum(split, np.exp(-(near(v + wave - rp.rand()) / rp.uniform(.0009, .0019)) ** 2) * np.sqrt(np.clip(1 - (near(u - rp.rand()) / L * 2) ** 2, 0, 1)))
    c = mix(rgb(108, 88, 66), rgb(86, 71, 54), noise(95, 2, 16, ax=3.)) * g * (1 - .55 * split)[..., None]
    h = blur(lum(g), 1.) * .004 - blur(split, 1.) * .004
    return c, normal(h, N / 1.5), .78, None, None

@layer
def koshi():
    # Kyoto lattice bay (1.8 m x 1.8 m): slats over a dim interior, lit from inside at night
    n_sl = 18; x = u * n_sl - np.floor(u * n_sl); sl = np.abs(x - .5) < .25
    rail = (np.abs((v * 3) % 1 - .5) > .468) | (v < .02) | (v > .98)
    post = (u < .035) | (u > .965) | (np.abs(u - .5) < .018)
    solid = v > .80
    wood = hp(timber().transpose(1, 0, 2), 30); w = mix(rgb(82, 63, 47), rgb(64, 50, 38), noise(101, 3, 30)) * wood
    inside = mix(rgb(38, 28, 21), rgb(64, 46, 32), smooth(.2, .8, v)) * (.7 + .5 * noise(102, 3, 12))[..., None]
    front = sl | rail | post | solid
    h = np.where(post, .05, np.where(rail, .035, np.where(sl | solid, .025, -.05)))
    h = h - np.where(solid & (np.abs((u * 9) % 1 - .5) > .485), .012, 0)
    c = np.where(front[..., None], w * np.where(post | rail, 1.08, 1.)[..., None], inside)
    cav = np.where(front, 1., .55)
    return c, normal(blur(h, .7), N / 1.8 * .5), .7, cav, np.where(front, 0, 1.)

@layer
def shoji():
    # two sliding paper screens with a wooden dado (1.8 m x 1.8 m)
    x = (u * 2) % 1; fr = (x < .045) | (x > .955) | (v < .03) | (v > .965)
    dado = v > .74; dl = np.abs(v - .74) < .012
    kx = np.abs((x - .045) / .91 * 4 % 1 - .5) > .478; ky = np.abs((v - .03) / .71 * 7 % 1 - .5) > .470
    kum = (kx | ky) & ~dado
    paper = mix(rgb(236, 226, 204), rgb(222, 208, 182), noise(111, 4, 200, 1.)) * (.97 + .05 * noise(112, 60, 500, .4))[..., None]
    w = mix(rgb(112, 88, 62), rgb(92, 73, 53), noise(113, 3, 40)) * hp(timber(), 30)
    wood = fr | dado | dl | kum
    h = np.where(fr | dl, .03, np.where(kum, .012, np.where(dado, .004, 0)))
    c = np.where(wood[..., None], w, paper)
    return c, normal(blur(h, .7), N / 1.8 * .5), np.where(wood, .7, .9), np.where(kum | fr | dl, .9, 1.), np.where(wood, 0, 1.)

@layer
def ishigaki():
    # 4.6 m : battered field-stone wall (uchikomi-hagi) with wedge stones
    rng = np.random.default_rng(12); P = []; R = []
    rows = 6; yy = 0
    for k in range(rows):
        x = rng.random() * .2; row = []
        while x < 1 - .02:
            w = rng.uniform(.105, .235); row.append((x + w / 2, w)); x += w
        s = sum(w for _, w in row); f = 1 / s; x = rng.random()
        for _, w in row:
            w *= f; P.append(((x + w / 2) % 1, (k + .5 + rng.uniform(-.17, .17)) / rows)); R.append((w - .15) * .42 + rng.uniform(-.012, .012)); x += w
    P, R = np.array(P), np.array(R, np.float32)
    warp = (noise(121, 3, 24, 1.6) - .5) * .05; warp2 = (noise(122, 3, 24, 1.6) - .5) * .05
    global u, v
    u0, v0 = u, v
    D, X = voronoi(P, R, p=3.2, ax=1., ay=1.18, k=3)
    # apply the warp by resampling
    iy = ((v0 + warp2) % 1 * N).astype(int) % N; ix = ((u0 + warp) % 1 * N).astype(int) % N
    D = D[:, iy, ix]; X = X[:, iy, ix]
    e = (D[1] - D[0]); e3 = (D[2] - D[0]); sid = X[0]
    big = smooth(.0, .040, e)
    # wedge stones in the junctions
    Q = rng.random((420, 2)); d2, x2 = voronoi(Q, np.zeros(len(Q), np.float32), p=2.5, k=2); e2 = d2[1] - d2[0]
    gap = smooth(.034, .012, e) * smooth(.120, .050, e3)
    small = smooth(.002, .012, e2)
    a1, a2, a3 = ph('rock_boulder_dry'), ph('rock_face_03'), ph('castle_wall_varriation')
    ox, oy = (hash1(sid, 1) * N).astype(int), (hash1(sid, 2) * N).astype(int)
    yi, xi = np.mgrid[0:N, 0:N]; flip = hash1(sid, 7) > .5
    sx, sy = np.where(flip, yi, xi), np.where(flip, xi, yi)
    d1 = hp(a1, 70)[(sy + oy) % N, (sx + ox) % N]; dd = hp(a2, 70)[(sy + oy) % N, (sx + ox) % N]
    det = np.where((hash1(sid, 3) > .5)[..., None], d1, dd)
    hd = np.where(hash1(sid, 3) > .5, ph('rock_boulder_dry', 'disp', ch=1)[(sy + oy) % N, (sx + ox) % N], ph('rock_face_03', 'disp', ch=1)[(sy + oy) % N, (sx + ox) % N])
    tiltx, tilty = hash1(sid, 11) - .5, hash1(sid, 12) - .5
    cx, cy = P[:, 0].astype(np.float32)[sid], P[:, 1].astype(np.float32)[sid]
    rx, ry = (u0 - cx + .5) % 1 - .5, (v0 - cy + .5) % 1 - .5
    h = big ** .55 * .17 + (hd - .5) * .075 + (tiltx * rx + tilty * ry) * .55 * big + (hash1(sid, 13) - .5) * .05
    hs = small * .06 + (hash1(x2[0], 3) - .5) * .02 + .01
    inj = gap * (big < .72)
    h = np.where(inj > .5, np.maximum(h * .6, hs), h)
    pal = np.stack([rgb(150, 145, 135), rgb(128, 128, 126), rgb(168, 156, 136), rgb(112, 112, 114), rgb(142, 130, 114), rgb(158, 156, 150)])
    base = pal[(hash1(sid, 5) * len(pal)).astype(int) % len(pal)] * (.86 + .28 * hash1(sid, 6))[..., None]
    c = base * np.clip(det, .5, 1.6)
    cs = pal[(hash1(x2[0], 5) * len(pal)).astype(int) % len(pal)] * .82 * hp(a3, 40)
    c = np.where((inj > .5)[..., None], cs, c)
    cav = cavity(h, (3, 9, 24), 9)
    joint = smooth(.016, .002, e) * (1 - (inj > .5) * .7)
    c = mix(c, rgb(52, 47, 38), joint * .72)
    m = smooth(.55, .75, noise(131, 3, 80, 1.4)) * smooth(.95, .55, cav + .25 * noise(132, 10, 200)); c = mix(c, rgb(84, 92, 52), sat(m) * .55)
    streak = smooth(.55, .8, noise(133, 3, 60, 1.3, ax=1.6, ay=.35)); c = c * (1 - streak * .22)[..., None]
    return c * (.55 + .45 * cav)[..., None], normal(blur(h, .8), N / 4.6), .84 + .1 * noise(134, 8, 200), cav, None

@layer
def kiriishi():
    # dressed stone: steps, plinths, quays (1.9 m)
    a = ph('japanese_stone_wall'); arm = ph('japanese_stone_wall', 'arm')
    c = mix(a, lum(a)[..., None] * rgb(255, 248, 236), .4) * 1.12
    c = mix(c, rgb(98, 102, 72), smooth(.6, .8, noise(141, 3, 60, 1.4)) * .3)
    return c, ph_normal('japanese_stone_wall'), arm[..., 1], arm[..., 0], None

@layer
def ishi():
    # the dressed face of one granite block, no joints (2 m): close-grained, pecked all over by the chisel, stained where water stands, a little lichen
    g = lum(hp(ph('grey_plaster'), 24)); b = lum(hp(ph('rock_boulder_dry'), 70)); d = noise(403, 2, 24, 1.5); c = rgb(151, 149, 143) * (.86 + .28 * noise(404, 3, 60, 1.3))[..., None] * mix(1., g, .75)[..., None] * mix(1., b, .55)[..., None]
    c = mix(c, rgb(84, 83, 82), smooth(.62, .74, noise(401, 170, 500, .3)) * .50); c = mix(c, rgb(204, 201, 193), smooth(.64, .76, noise(402, 130, 480, .4)) * .42); c = mix(c, rgb(118, 113, 102), smooth(.52, .78, d) * .24); lich = smooth(.70, .80, noise(405, 7, 110, 1.1)); c = mix(c, rgb(150, 154, 134), lich * .40)
    peck = noise(406, 50, 240, .6); h = peck * .0042 + noise(407, 3, 30, 1.6) * .010; return c, nadd(normal(h, N / 2.), ph_normal('rock_boulder_dry'), .35), .84 - .10 * smooth(.6, .8, peck) + .06 * d, .82 + .18 * smooth(.30, .55, peck), None

@layer
def namako():
    # diagonal tile cladding with raised plaster joints (1.2 m, 4 tiles)
    k = 4; a, b = (u + v) * k, (u - v) * k
    d = np.minimum(np.abs(a - np.round(a)), np.abs(b - np.round(b)))
    ridge = np.sqrt(np.maximum(0, 1 - (d / .115) ** 2)); tid = np.floor(a) % k + (np.floor(b) % k) * k
    h = ridge * .024 + (noise(151, 10, 200) - .5) * .003
    tile = mix(rgb(70, 73, 79), rgb(92, 94, 98), hash1(tid, 3)) * hp(ph('grey_plaster'), 30)
    pl = rgb(232, 228, 217) * (.92 + .1 * noise(152, 4, 60))[..., None]
    c = np.where((d < .115)[..., None], pl, tile); cav = cavity(h, (3, 8), 30)
    return c * (.7 + .3 * cav)[..., None], normal(blur(h, .8), N / 1.2), np.where(d < .115, .85, .5), cav, None

@layer
def cloth():
    w = .5 + .25 * np.sin(u * 2 * np.pi * 256) + .25 * np.sin(v * 2 * np.pi * 256)
    c = np.ones((N, N, 3), np.float32) * (.86 + .06 * w + .08 * noise(161, 2, 40))[..., None]
    return c, normal((noise(162, 2, 7, 1.8, ax=1.6, ay=.6) - .5) * .013 + (w - .5) * .0005, N / 1.), .92, None, None

@layer
def metal():
    c = np.ones((N, N, 3), np.float32) * (.86 + .14 * noise(171, 3, 60))[..., None]
    return c, normal((noise(172, 4, 60) - .5) * .004, N / 1.), .30 + .22 * noise(173, 4, 90), None, None

@layer
def bamboo():
    a = ph('bamboo_wall'); arm = ph('bamboo_wall', 'arm')
    return mix(a, a * rgb(236, 224, 170) * 1.1, .6), ph_normal('bamboo_wall'), arm[..., 1], arm[..., 0], None

@layer
def straw():
    # rice bales, mats, rope (1 m)
    a = ph('reed_roof_03'); g = hp(a[330:].repeat(2, 0)[:N] if False else np.roll(a, 0, 0), 60)
    b = ph('thatch_roof_angled').transpose(1, 0, 2); g = hp(b, 60)
    rope = np.exp(-((((v * 5) % 1) - .5) / .05) ** 2)
    c = rgb(180, 156, 112) * mix(np.ones(3, np.float32), g, .7); c = mix(c, rgb(138, 114, 76) * g, rope)
    return c, nadd(ph_normal('thatch_roof_angled')[:, :, ::-1], normal(rope * .015, N / 1.)), .92, 1 - rope * .2, None

@layer
def noshi():
    # stacked ridge courses, plain ornaments (1 m)
    rows = 9; tid, x, y = tile_ids(4, rows, 7, .5)
    h = smooth(.0, .10, y) * smooth(1., .86, y) * .022 - np.exp(-((x - .01) / .012) ** 2) * .006 + (noise(181, 10, 200) - .5) * .004
    cav = cavity(h, (2, 6, 14), 30)
    return kawara_color(tid, 71, h, cav), normal(h, N / 1.), .52 + .2 * noise(182, 6, 120), cav, None

@layer
def paint():
    # painted or lacquered timber (1.5 m)
    g = lum(hp(timber(), 24))
    c = np.ones((N, N, 3), np.float32) * (.86 * (.80 + .20 * g) * (.94 + .12 * noise(191, 2, 30)))[..., None]
    return c, normal(blur(g, 1.) * .0016, N / 1.5), .46 + .2 * noise(192, 4, 80), None, None

if __name__ == '__main__':
    for k, f in L.items():
        if ONLY and k not in ONLY: continue
        c, n, r, ao, m = f(); save(OUT, k, c, n, r, ao, m); print(k, flush=True)
