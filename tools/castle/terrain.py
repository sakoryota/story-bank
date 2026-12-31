"""Heights for the whole landscape: near 2048^2 @1 m, mid 1024^2 @6 m, far 1024^2 @50 m, plus the castle hill as it was before each bailey was built.
usage: python terrain.py <outdir> <erode.dylib> [preview.jpg]"""
import sys, json, gzip, ctypes, time, numpy as np
from world import *
from texlib import noise as pnoise, smooth, blur, sat
OUT, LIB = sys.argv[1], sys.argv[2]; T0 = time.time(); _e = ctypes.CDLL(LIB).erode
def erode(h, mask, cell, drops, **k):
    a = np.ascontiguousarray(h, np.float32).copy(); m = np.ascontiguousarray(mask, np.float32); p = dict(life=70, inertia=.12, capk=5., minslope=.008, dep=.25, ero=.35, evap=.018, grav=9., maxdig=cell * .08, seed=7); p.update(k); f = ctypes.c_float; F = lambda q: q.ctypes.data_as(ctypes.POINTER(f))
    _e(F(a), F(m), a.shape[0], f(cell), int(drops), p['life'], f(p['inertia']), f(p['capk']), f(p['minslope']), f(p['dep']), f(p['ero']), f(p['evap']), f(p['grav']), f(p['maxdig']), ctypes.c_uint64(p['seed'])); return a
_N = {}
def nz(x, z, scale, seed, f1=64, beta=1.7):
    """world-space noise in -1..1 with a period of `scale` metres"""
    if (seed, f1, beta) not in _N: _N[seed, f1, beta] = (pnoise(seed, 1.5, f1, beta, 1024) - .5) * 3.
    t = _N[seed, f1, beta]; u, v = (x / scale % 1) * 1024, (z / scale % 1) * 1024; i, j = u.astype(int), v.astype(int); a, b = (u - i).astype(np.float32), (v - j).astype(np.float32); i1, j1 = (i + 1) % 1024, (j + 1) % 1024; i, j = i % 1024, j % 1024
    return (t[j, i] * (1 - a) + t[j, i1] * a) * (1 - b) + (t[j1, i] * (1 - a) + t[j1, i1] * a) * b
def ridged(x, z, scale, seed, octs=5, gain=.5):
    h = 0; a = 1; s = scale; w = 1.
    for o in range(octs): n = 1.04 - np.sqrt(nz(x, z, s * 6.3, seed + o, 14, 1.1) ** 2 + .012); n = np.maximum(n, 0) ** 1.35 * w; h = h + n * a; w = np.clip(n * 1.6, 0, 1); a *= gain; s /= 2.05
    return h
RL = cat(RIVER, 10).astype(np.float32)
def coast(x):
    """z of the shoreline"""
    w = np.maximum(-(x - QUAY[0]), 0); e = np.maximum(x - 760, 0); return QUAY[2] + 90 * np.sin(np.minimum(w, 900) / 900 * 1.6) * (w > 0) + np.maximum(w - 700, 0) * .55 - 40 * np.sin(np.minimum(e, 800) / 800 * 3.1) + np.maximum(e - 650, 0) * .5 + np.where(np.abs(x) > 420, 14 * nz(x, x * 0, 1400., 91), 0) * np.clip((np.abs(x) - 420) / 200, 0, 1)
def plain(x, z): return 12.2 - 9.4 * smooth(300, 835, z) + 2.2 * smooth(-300, -720, z) + .22 * nz(x, z, 700., 31)
def mount(x, z):
    """uneroded hills and ranges; 0 on the plain"""
    d = np.zeros_like(x); wx, wz = x + 260 * nz(x, z, 5200., 41), z + 260 * nz(x, z, 5200., 42)
    n = smooth(-640, -2100, wz + 70 * np.sin(x / 420.)); R = ridged(wx, wz, 2300., 50); d = n * (34 + 205 * n * R + 150 * smooth(-1700, -3600, wz))
    west = smooth(-1420, -2300, wx + .15 * (wz - 200)) * smooth(1700, 700, z); d = np.maximum(d, west * (34 + 165 * ridged(wx, wz, 1700., 60))); east = smooth(1250, 2300, wx) * smooth(1500, 700, z); d = np.maximum(d, east * (30 + 140 * ridged(wx, wz, 1600., 70)))
    for cx, cz, rx, rz, H, sd in ((-1780, 1330, 520, 420, 150, 80), (1930, 1420, 640, 480, 190, 84), (560, 2350, 210, 130, 62, 88), (-160, 2900, 260, 170, 85, 89), (1250, 2750, 130, 110, 46, 90), (-1180, 2250, 170, 120, 55, 92), (980, 1700, 60, 44, 26, 93), (240, 1980, 46, 58, 24, 94), (-900, 1700, 40, 52, 21, 95), (90, 1560, 30, 24, 15, 96)):
        r = np.hypot((x - cx) / rx, (z - cz) / rz) * (1 - .28 * nz(x, z, rx * 7., sd)); d = np.maximum(d, H * np.clip(1 - r, 0, 1) ** .62 * (.55 + .6 * ridged(x, z, rx * .9, sd, 4)))
    return d
def seabed(x, z):
    d = z - coast(x); return -4.2 * smooth(-2, 40, d) - 8 * smooth(40, 420, d) - 22 * smooth(300, 1800, d)
def far_h(x, z):
    r = np.hypot(x, z); wx, wz = x + 900 * nz(x, z, 21000., 101), z + 900 * nz(x, z, 21000., 102); n = smooth(-1500, -9000, wz) ; R = ridged(wx, wz, 7600., 110, 6)
    h = n * (150 + 760 * R * smooth(-2500, -11500, wz)); w = smooth(-2400, -5400, wx) * smooth(6500, 0, wz); h = np.maximum(h, w * (60 + 380 * ridged(wx, wz, 5200., 120, 6))); e = smooth(2400, 5400, wx) * smooth(7500, 0, wz); h = np.maximum(h, e * (60 + 340 * ridged(wx, wz, 5200., 130, 6)))
    s = smooth(8200, 11500, wz + 1500 * np.sin(x / 5200.)) * smooth(.32, .62, nz(x, z, 26000., 140) * .5 + .5 + .10); h = np.maximum(h, s * (30 + 300 * ridged(wx, wz, 4800., 141, 6)))
    land = np.maximum(np.maximum(n, w), np.maximum(e, s)); f = np.hypot(x - FUJI[0], z - FUJI[1]); cone = FUJI[2] * (np.exp(-np.maximum(f - 420, 0) / 4300.) * 1.0 - .03) * (1 + .020 * nz(x, z, 9000., 150)); h = np.maximum(h * smooth(3000, 9500, f), cone - 60 * smooth(380, 0, f))
    return np.where(land > .004, h, -40.), land
def level(cx, cz, n, cell): a = (np.arange(n, dtype=np.float32) - n / 2 + .5) * cell; return np.meshgrid(a + cx, a + cz)

# ------------------------------------------------ mid range, eroded
CM = (0., -300., 1024, 6.); X, Z = level(*CM)
def valley(x, z):
    d, (lv, w) = sdline(x, z, RL); return d, lv, w
def base(x, z, river=None):
    p = plain(x, z); m = mount(x, z); d, lv, w = river or valley(x, z); k = smooth(60, 620, d) if True else 1; m = m * (.04 + .96 * k) ; sea = z - coast(x); land = np.where(sea > 0, seabed(x, z), p); return land, m, (d, lv, w)
def compose(land, m, sea): return np.where((sea > 0) & (m > 0), np.maximum(land, -6 + np.minimum(m, 12) * .5 + m), land + m)
rv = valley(X, Z); land, m0, rv = base(X, Z, rv); seaM = Z - coast(X); h0 = compose(land, m0, seaM); mk = smooth(3, 40, m0)
far0, _ = far_h(X, Z); edge = np.maximum(np.abs(X - CM[0]), np.abs(Z - CM[1])); tb = smooth(2300, 3040, edge) * (Z < 900)
h0 = np.where(tb > 0, h0 * (1 - tb) + np.maximum(far0, h0 * .0 + np.minimum(h0, 60)) * tb, h0)
h1 = erode(h0, mk, CM[3], 1.1e6, capk=3.2, ero=.26); res = (h1 - h0) * mk; res = blur(res, .7); print('mid', round(time.time() - T0, 1), h1.max())
# ------------------------------------------------ far range
CF = (0., 0., 1024, 50.); XF, ZF = level(*CF); hF, landF = far_h(XF, ZF); fz = np.hypot(XF - FUJI[0], ZF - FUJI[1]); hF = np.where(hF > 0, erode(hF, smooth(20, 120, hF) * smooth(1200, 5200, fz), CF[3], 7e5, life=60, maxdig=5.), hF); print('far', round(time.time() - T0, 1), hF.max())
def samp(A, C, x, z):
    n, c = C[2], C[3]; u, v = (x - C[0]) / c + n / 2 - .5, (z - C[1]) / c + n / 2 - .5; u, v = np.clip(u, 0, n - 1.001), np.clip(v, 0, n - 1.001); i, j = u.astype(int), v.astype(int); a, b = (u - i).astype(np.float32), (v - j).astype(np.float32)
    return (A[j, i] * (1 - a) + A[j, i + 1] * a) * (1 - b) + (A[j + 1, i] * (1 - a) + A[j + 1, i + 1] * a) * b
# ------------------------------------------------ engineered ground (used at both resolutions)
# what the fields leave alone (x0, x1, z0, z1): the town and its kitchen gardens, the castle, four plots out in the country, the two roads
KEEP = [(-470, 590, 318, 812), (-566, -470, 330, 786), (345, 525, -245, 320), (-700, -345, -240, 330), (-380, 400, -480, -240), (-350, 350, -250, 320), (716, 802, -330, -270), (640, 700, -30, 24), (770, 856, 640, 690), (-1030, -560, 317, 327), (600, 1040, 317, 327), (14, 26, -660, -250)]
def lake(x, z):
    """metres from the shore of the lake, negative in the water"""
    lx, lz, ra, rb = LAKE; return (np.hypot((x - lx) / ra, (z - lz) / rb) * (1 + .20 * nz(x, z, 1500., 211) + .07 * nz(x, z, 420., 212) + .035 * nz(x, z, 150., 214)) - 1) * 340
def fields(x, z):
    """1 where rice is grown, .4 on the few lots gone wild. Decided lot by lot, so that every edge follows a ridge: the whole plain up to the woods, the banks, the shores and the town"""
    _, cx, cz = paddy(x, z); key = np.round(cx * 2).astype(np.int64) * 65536 + np.round(cz * 2).astype(np.int64); _, at, back = np.unique(key, return_index=True, return_inverse=True); X, Z = (q.ravel()[at].astype(np.float32) for q in (cx, cz))
    d, (lv, w) = sdline(X, Z, RL); ok = (mount(X, Z) < 7) & (d > w / 2 + 48) & (Z - coast(X) < -88) & (lake(X, Z) > 74)
    for a, b, c, e in KEEP: ok &= ~((X > a - 26) & (X < b + 26) & (Z > c - 19) & (Z < e + 19))
    return (ok * np.where(np.sin(X * 12.9898 + Z * 78.233) * 43758.5453 % 1 > .045, 1, .4))[back].reshape(x.shape).astype(np.float32)
def ease(h, F, x, z):
    """the foot of the hills above the fields: a path along the last lots, then a bank that steepens slowly, so that no cliff hangs over the rice"""
    cell = float(x[0, 1] - x[0, 0]); cap = np.where(F > 0, h, 1e4).astype(np.float32); wob = (1 + .5 * nz(x, z, 70., 240)).astype(np.float32); a, b = cap.shape
    for i in range(int(46 / cell) + 1):
        d = (i + 1) * cell; up = wob * (0 if d < 6.5 else .42 * (1 + (d - 6.5) / 26.) * cell); q = np.pad(cap, 1, mode='edge')
        for u, v in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)): cap = np.minimum(cap, q[1 + u:1 + u + a, 1 + v:1 + v + b] + up * np.hypot(u, v))
    return np.where(F > 0, h, np.minimum(h, cap))
def build(x, z, resid, fine):
    lnd, m, (rd, lv, w) = base(x, z); sea = z - coast(x); h = compose(lnd, m, sea) + resid; mkk = smooth(3, 40, m); inq = (x > QUAY[0]) & (x < QUAY[1])
    if fine: h = h + mkk * (1.5 * nz(x, z, 260., 201) + .55 * nz(x, z, 70., 202))
    beach = 3.4 * smooth(-78, 0, sea) * 0; sl = np.clip(-sea / 46., -1.2, 1); hb = np.where(sea < 0, np.minimum(h, 3.2 * np.clip(-sea / 46., 0, 1) ** .8 + np.maximum(-sea - 46, 0) * .2), np.maximum(-sea * .055, seabed(x, z))); h = np.where(inq | (m > 6), h, hb); h = np.where(inq & (sea < 0) & (sea > -60), np.maximum(h, 2.6), h); dq = np.maximum(np.maximum(QUAY[0] - x, x - QUAY[1]), 0); dug = smooth(118, 4, dq + 30 * nz(x, z, 210., 251) * smooth(0, 40, dq)) * smooth(-1, 6 + dq * .5, sea) * smooth(150, 84, sea + 26 * nz(x, z, 260., 252)); h = np.where(inq & (sea >= 0) & (sea < 84), np.minimum(h, -4.7), np.where((sea > -1) & (dug > 0), np.minimum(h, h + (-4.7 - h) * dug), h))
    F = fields(x, z); bd, cx, cz = paddy(x, z); hc = np.round(plain(cx, cz) / .35) * .35 - .25; h = np.where(F > .5, hc + bd * .42 * fine, np.where(F > 0, hc + .42 + .16 * nz(x, z, 14., 241), h)); h = ease(h, F, x, z); F = np.where(F > .5, F, 0)
    dl = lake(x, z); ix, iz, ia, ib = ISLE; isl = np.hypot((x - ix) / ia, (z - iz) / ib); wild = (1 - np.exp(-((z - iz) / 13.) ** 2) * (x > ix)) * smooth(.45, .85, isl); isl = isl * (1 - wild * (.34 * nz(x, z, 210., 261) + .20 * nz(x, z, 84., 262) + .07 * nz(x, z, 30., 263))); hl = Y['lake'] - np.clip(-dl * .07, -.0, 9.) ; tl = smooth(0, 110, dl); up = .012 + .075 * smooth(-.30, .50, nz(x, z, 330., 213) + .4 * nz(x, z, 110., 215)); rise = .1 + np.minimum(dl, 14) * up + np.clip(dl - 14, 0, 40) * .02; h = np.where(dl < 0, hl, (Y['lake'] + rise) * (1 - tl) + np.maximum(h, Y['lake'] + np.minimum(rise, .1 + 14 * up + .22) - np.maximum(dl - 70, 0) * .07) * tl); h = np.maximum(h, np.where(isl < 2.8, Y['lake'] + 4.2 * np.clip(1.12 - isl, -1.7, .42) * 1.6, -99))
    hw = w / 2; bed = lv - 2.3 * smooth(hw, hw * .70, rd) - .25; plainz = (z > -760); wt = smooth(hw + 34, hw + 12, rd); top = lv + 3.0 + .5 * smooth(-400, 300, z); lev = np.where(rd < hw, bed, np.where(rd < hw + 9, bed + (rd - hw) / 9 * (top - bed), np.where(rd < hw + 16, top, top))); up = np.where(rd < hw, np.where(sea > 0, np.minimum(bed, h), bed), np.maximum(np.where(sea > 0, -99., bed), np.minimum(h, lv + (rd - hw) * .35)))
    h = np.where(plainz & (z < 780) & (rd >= hw + 10), np.minimum(h, np.maximum(top, top + (rd - hw - 11.5 - 1.1 * nz(x, z, 46., 271)) * (.46 + .10 * nz(x, z, 90., 272)))), h)                    # above the towing path the land comes down to the river in a bank one can climb, not in a cliff
    riv = np.where(plainz & (z < 780), np.where(rd < hw + 11, np.minimum(lev, np.maximum(h, lev)) if True else lev, h * (1 - wt) + np.maximum(top, h) * wt), up); h = np.where(z < 900, np.where(rd < hw + 40, riv, h), np.where(rd < hw, np.minimum(h, -2.2), h)); sx, sz = SUIGUN; ds = np.hypot((x - sx) / 104., (z - sz) / 78.) * (1 + .10 * nz(x, z, 420., 221)); h = np.where(ds < 1.25, np.maximum(h, np.where(ds < .74, 11.5, np.clip((1.0 - ds) / .26, -1, 1) * 11.5)), h)
    return h, F, m, rd, dl, mkk
def castle(h, x, z, ni, san):
    """cut the baileys into the hill. ni / san say whether those rings are built"""
    dh, dn, ds, dnm, dsm = (sdpoly(x, z, p) for p in (HON, NI, SAN, NI_M, SAN_M)); P = plain(x, z)
    hill = P + (Y['hon'] - P) * np.exp(-(np.maximum(dh, 0) / 112.) ** 2 * 1.35) + smooth(0, 40, dh) * smooth(260, 120, dh) * (3.2 * nz(x, z, 420., 231) + 1.0 * nz(x, z, 120., 232)); o = hill
    if san: k = np.where(ds < 0, Y['san'], np.where(dsm < 0, np.maximum(Y['moat_out'] - 2.4, Y['san'] - np.maximum(ds, 0) * 3.4), P)); k = np.where((dsm < 0) & (dsm > -.9), Y['moat_out'] - 2.4 + (dsm + .9) / .9 * (P - Y['moat_out'] + 2.4), k); o = np.where(dsm < 0, k, h); 
    if san and not ni: t = smooth(8, 62, dnm); o = np.where(dnm < 62, np.maximum(hill, Y['san']) * (1 - t) + o * t, o); o = np.where(dnm < 8, np.maximum(hill, Y['san']), o)
    if not san: t = smooth(280, 150, dh); o = h * (1 - t) + hill * t
    if ni:
        k = np.where(dn < 0, Y['ni'], np.maximum(Y['moat_in'] - 2.4, Y['ni'] - np.maximum(dn, 0) * 3.4)); k = np.where(dnm > -.9, np.maximum(k, Y['moat_in'] - 2.4 + (dnm + .9) / .9 * (Y['san'] - Y['moat_in'] + 2.4)), k); off = np.maximum(dnm - 5, 0)      # the ground stands behind the stone of the bank, not in front of it
        if not san:
            o = np.clip(o, Y['san'] - off * .30, Y['san'] + off * .5)                                                       # a level walk round the water before the hill goes on, where the third bailey will lie one day
            lane = np.interp(z, (186, 210, 300), (6.7, 8., 20.)); grade = Y['san'] + (P - Y['san']) * smooth(196, 300, z); o = np.where((z > 184) & (z < 330), np.minimum(o, grade + np.maximum(np.abs(x - lane) - 5.5, 0) * .5), o)      # the road from the bridge goes through the hill's shoulder, not over it
        o = np.where(dnm < 0, k, o)
    if ni: o = np.where(dh < 0, Y['hon'], np.where(dh < 7, np.maximum(np.minimum(o, Y['hon'] - dh * 3.4), Y['ni']), o))
    else: o = np.where(dh < 0, Y['hon'], np.maximum(Y['hon'] - dh * 3.4, np.minimum(o, Y['hon'] - 9. - .02 * np.maximum(dh, 0))))         # without the second bailey the keep stands on a terrace of the hill
    return o
if __name__ == '__main__':
    HM, FM, mM, rdM, dlM, kM = build(X, Z, res, 0); HM = np.where(tb > .02, h1, HM); HM = np.where(np.maximum(np.abs(X), np.abs(Z)) < 420, castle(HM, X, Z, 1, 1), HM)
    CN = (0., 24., 2048, 1.); x, z = level(*CN); HN, FN, mN, rdN, dlN, kN = build(x, z, samp(res, CM, x, z).astype(np.float32), 1); print('near', round(time.time() - T0, 1))
    c0, c1 = 1024 - 400, 1024 + 400; r0, r1 = 1024 - 24 - 340, 1024 - 24 + 380; sx, sz, sh = x[r0:r1, c0:c1], z[r0:r1, c0:c1], HN[r0:r1, c0:c1]; V = {(n, s): castle(sh, sx, sz, n, s).astype(np.float32) for n in (0, 1) for s in (0, 1)}; print('castle', round(time.time() - T0, 1))
    def enc(a, step, off):
        q = np.clip(np.round((a - off) / step), 0, 65535).astype(np.int32); d = q.copy(); d[:, 1:] -= q[:, :-1]; d[1:, 0] -= q[:-1, 0]; d = (d & 65535).astype(np.uint16); return np.concatenate([(d & 255).astype(np.uint8).ravel(), (d >> 8).astype(np.uint8).ravel()]).tobytes()
    parts, man = [], {}
    def add(k, a, c, step, off): b = enc(a, step, off); man[k] = dict(w=a.shape[1], h=a.shape[0], step=step, off=off, at=sum(map(len, parts)), x=c[0], z=c[1], cell=c[2]); parts.append(b)
    add('near', HN, (float(x[0, 0]), float(z[0, 0]), 1.), .02, -60.); add('mid', HM, (float(X[0, 0]), float(Z[0, 0]), 6.), .08, -60.); add('far', hF, (float(XF[0, 0]), float(ZF[0, 0]), 50.), .25, -60.)
    for (n, s), a in V.items(): add(f'c{n}{s}', a, (float(sx[0, 0]), float(sz[0, 0]), 1.), .02, -60.)
    bio = np.stack([FM, smooth(2, 16, mM) * smooth(1.5, 5, HM), smooth(1.25, .3, np.abs(HM) / 4.) * (np.abs(Z - coast(X)) < 90)], -1); q = (sat(bio) * 255).astype(np.uint8); man['bio'] = dict(w=1024, h=1024, at=sum(map(len, parts)), x=float(X[0, 0]), z=float(Z[0, 0]), cell=6.); parts.append(np.moveaxis(q, -1, 0).tobytes())
    open(OUT + '/terrain.bin.gz', 'wb').write(gzip.compress(b''.join(parts), 9, mtime=0)); R2 = cat(RIVER, 12)
    json.dump(dict(terrain=man, hon=HON, ni=NI, san=SAN, niM=NI_M, sanM=SAN_M, y=Y, river=[[round(float(v), 2) for v in r] for r in R2], lake=LAKE, isle=ISLE, suigun=SUIGUN, fuji=FUJI, quay=QUAY, coast=[[float(a), round(float(b), 1)] for a, b in zip(np.arange(-3000, 3001, 25.), coast(np.arange(-3000, 3001, 25.)))]), open(OUT + '/world.json', 'w'), separators=(',', ':'))
    import os; print('size MB', os.path.getsize(OUT + '/terrain.bin.gz') / 1e6, round(time.time() - T0, 1))
    if len(sys.argv) > 3:
        from texlib import write_png
        def shade(H, cell, water):
            gx, gz = np.gradient(H, cell, axis=1), np.gradient(H, cell, axis=0); l = np.array([-.5, .7, -.5]); l /= np.linalg.norm(l); n = np.sqrt(gx * gx + gz * gz + 1); s = np.clip((-gx * l[0] + l[1] - gz * l[2]) / n, 0, 1); c = np.stack([.35 + .3 * s, .4 + .35 * s, .28 + .25 * s], -1) * (.5 + .7 * s)[..., None]; c = np.where((water)[..., None], np.array([.12, .28, .42]), c); return c
        full = HN.copy(); full[r0:r1, c0:c1] = V[1, 1]; wat = (full < 0) | ((dlN < 0) & (full < Y['lake'])); A = shade(full, 1., wat)[::2, ::2]; B = shade(HM, 6., HM < 0); C = shade(hF, 50., hF < 0); D = np.concatenate([shade(V[a], 1., V[a] < 9.)[::1, ::1] for a in ((0, 0), (1, 0), (0, 1), (1, 1))], 1)[:, :3072]; D = np.pad(D, ((0, 0), (0, max(0, 3072 - D.shape[1])), (0, 0))); write_png(sys.argv[3], np.concatenate([np.concatenate([A, B, C], 1), D], 0))
