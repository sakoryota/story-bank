"""World design shared by the terrain generator and the game: castle baileys, moats, river, lake, coast (metres; x east, z south, sea = 0)."""
import numpy as np
HON = [(-60,-56),(-8,-56),(-8,-64),(42,-64),(42,-54),(68,-54),(68,6),(60,6),(60,54),(12,54),(12,46),(-32,46),(-32,54),(-66,54),(-66,-4),(-60,-4)]
NI = [(-138,-104),(-70,-104),(-70,-114),(76,-114),(76,-102),(140,-102),(140,-14),(150,-14),(150,150),(60,150),(60,142),(-50,142),(-50,152),(-146,152),(-146,30),(-138,30)]
SAN = [(-284,-196),(-150,-196),(-150,-208),(140,-208),(140,-196),(286,-196),(286,20),(276,20),(276,258),(110,258),(110,270),(-90,270),(-90,258),(-280,258),(-280,60),(-290,60),(-290,-60),(-284,-60)]
NI_M = [(-172,-138),(174,-138),(174,-40),(184,-40),(184,184),(-180,184),(-180,60),(-172,60)]          # outer bank of the inner moat
SAN_M = [(-326,-238),(328,-238),(328,60),(318,60),(318,308),(-322,308),(-322,100),(-332,100),(-332,-100),(-326,-100)]
Y = dict(hon=47., ni=31., san=16., plain=12., moat_out=9., moat_in=12.5, lake=11.5)
RIVER = [(760,-3300,120,16),(700,-2700,86,18),(820,-2200,58,20),(690,-1750,38,24),(730,-1350,26,28),(640,-1000,18,34),(660,-700,12.5,40),(575,-420,9.6,44),(585,-150,8.0,46),(560,120,6.2,48),(590,380,3.9,50),(585,600,1.9,56),(640,800,.2,70),(690,960,0.,110),(720,1100,0.,160)]   # x, z, water level, width
LAKE = (-1010., -260., 300., 430.)
ISLE = (-985., -120., 42., 34.)
SUIGUN = (-560., 1500.)
FUJI = (-7600., -21000., 3300.)
QUAY = (-380., 470., 850.)            # x0, x1, z of the stone quay
def cat(P, n=24):
    """centripetal-ish Catmull-Rom through rows"""
    P = np.asarray(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i in range(1, len(Q) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]; a, b, c, d = Q[i-1:i+3]; out.append(.5 * (2*b + (c-a)*t + (2*a-5*b+4*c-d)*t**2 + (3*b-a-3*c+d)*t**3))
    return np.vstack(out + [P[-1:]])
def sdpoly(x, z, poly):
    """signed distance, negative inside"""
    P = np.asarray(poly, float); d = np.full(np.shape(x), 1e9, np.float32); ins = np.zeros(np.shape(x), bool)
    for (ax, az), (bx, bz) in zip(P, np.roll(P, -1, 0)):
        ex, ez = bx - ax, bz - az; t = np.clip(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez), 0, 1); d = np.minimum(d, np.hypot(x - ax - ex * t, z - az - ez * t))
        c = (az > z) != (bz > z); ins ^= c & (x < (bx - ax) * (z - az) / (bz - az if bz != az else 1e-9) + ax)
    return np.where(ins, -d, d)
def sdline(x, z, L):
    """distance to a polyline of rows (x, z, attr...) and interpolated attributes at the closest point"""
    d = np.full(np.shape(x), 1e9, np.float32); A = [np.zeros(np.shape(x), np.float32) for _ in range(L.shape[1] - 2)]
    for a, b in zip(L[:-1], L[1:]):
        ex, ez = b[0] - a[0], b[1] - a[1]; t = np.clip(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez), 0, 1); q = np.hypot(x - a[0] - ex * t, z - a[1] - ez * t); m = q < d; d = np.where(m, q, d)
        for i in range(len(A)): A[i] = np.where(m, a[2 + i] + (b[2 + i] - a[2 + i]) * t, A[i])
    return d, A
def wander(x, z):
    """field ridges were laid out by eye: they bend, and the rows between them swell and narrow. Mirrored in ground.js (PADDY, wander) and plan.js (bent)"""
    return x + 3.4 * np.sin(z * .021 + 1.3) + 1.5 * np.sin(z * .058 + x * .013) + 18. * np.sin(z * .0058 + .9), z + 3. * np.sin(x * .019 + .7) + 1.4 * np.sin(x * .051 + z * .011) + 34. * np.sin(x * .0061 + z * .0017 + 2.2) + 6.5 * np.sin(x * .0093 + z * .031 + .4)
def lot_h(a, b, k):
    M = 0xffffffff; h = (np.asarray(a).astype(np.int64) * 374761393 + np.asarray(b).astype(np.int64) * 668265263 + k * 2246822519) & M; h = ((h ^ (h >> 13)) * 1274126177) & M; h ^= h >> 16; return (h & 65535) / 65536.
def paddy(x, z):
    """field cells: returns bund factor (1 on the bund), cell centre x,z. Mirrored in ground.js"""
    x, z = wander(x, z); c, s = .966, .259; u, v = x * c + z * s, -x * s + z * c; row = np.floor(v / 26.); w = 38. + 10. * np.sin(row * 2.4); o = row * 13.7; col = np.floor((u + o) / w); fu, fv = (u + o) / w - col, v / 26. - row
    five = np.mod(row, 5.); e = np.minimum(np.minimum(fu, 1 - fu) * w, np.minimum(fv * 26. - .9 * (five < .5), (1 - fv) * 26. - .9 * (five > 3.5)))
    h, t = lot_h(col, row, 1), lot_h(col, row, 2); at = np.mod(t * 7.3, 1); k = (t - .5) * .7; long = (h > .74) & (h < .90)            # most holdings are cut again by a low ridge of their own
    d = np.where(long, (fv - (.38 + .24 * at)) * 26. - (fu - .5) * w * (t - .5) * .16, ((fu - (.34 + .32 * at)) * w - (fv - .5) * 26. * k) / np.sqrt(1 + k * k)); e = np.where(h > .26, np.minimum(e, np.abs(d) + .5), e); e = np.where((h >= .90) & (d > 0), np.minimum(e, np.abs((fv - .5) * 26. - (fu - .5) * w * .06) + .5), e)
    cu, cv = (col + .5) * w - o, (row + .5) * 26.; cx, cz = cu * c - cv * s, cu * s + cv * c; wx, wz = wander(cx, cz); mx, mz = 2 * cx - wx, 2 * cz - wz; wx, wz = wander(mx, mz); return np.clip(1.25 - e, 0, 1), mx + cx - wx, mz + cz - wz
