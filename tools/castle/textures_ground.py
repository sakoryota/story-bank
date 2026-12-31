"""Ground layers for the terrain shader. usage: PH_DIR=.. python textures_ground.py <outdir>"""
import sys
from texlib import *
OUT = sys.argv[1]; L = {}
def layer(f): L[f.__name__] = f; return f
def tinted(aid, base, k=.85, s=45, sat_=.7, nk=1., rough=None, disp=True):
    a = ph(aid); g = hp(a, s); g = mix(np.repeat(lum(g)[..., None], 3, 2), g, sat_); c = base * mix(np.ones(3, np.float32), g, k); arm = ph(aid, 'arm') if os.path.exists(f'{PH}/{aid}/arm.jpg') else np.ones_like(a) * [1, .9, 0]
    return c, np.clip(ph_normal(aid) * nk, -.97, .97), arm[..., 1] if rough is None else rough, arm[..., 0], None
@layer
def g_grass(): return tinted('sparse_grass', rgb(104, 112, 62), .95, 60, .8, 1.1, .93)
@layer
def g_forest(): return tinted('forest_floor', rgb(88, 78, 54), .95, 60, .9, 1.2, .95)
def band(z, lo, hi):
    """what repeats between lo and hi times across the picture, with soft shoulders"""
    h = z.shape[0]; f = np.hypot(np.fft.fftfreq(h)[:, None], np.fft.rfftfreq(h)[None]) * h; k = smooth(lo * .82, lo * 1.12, f) * (1 - smooth(hi * .88, hi * 1.18, f)); return np.fft.irfft2(np.fft.rfft2(z, axes=(0, 1)) * (k if z.ndim == 2 else k[..., None]), s=(h, h), axes=(0, 1)).astype(np.float32)
@layer
def g_dirt():
    """the street. The photograph is of raked earth: where the lines of the rake run side by side (one direction rules in a hand's breadth) they are taken out, and the crumbs of a field are trodden in instead"""
    c, n, r, ao, m = tinted('raked_dirt', rgb(158, 136, 106), .8, 60, .5, .9, .92); q = band(n, 46, 128); xx, yy, xy = (blur(v, 15) for v in (q[..., 0] ** 2, q[..., 1] ** 2, q[..., 0] * q[..., 1])); rule = np.hypot(xx - yy, 2 * xy) / np.maximum(xx + yy, 1e-6); w = .30 + .66 * smooth(.22, .52, rule)
    s = band(ph_normal('farm_soil'), 30, 150); s *= q.std() / s.std(); keep = 1 - w[..., None]; return c, np.clip(n - q + q * keep + s * .62 * w[..., None], -.97, .97), r, np.clip(ao - band(ao, 46, 128) * w, 0, 1), m
@layer
def g_rock():
    """seen from the side: beds of grey stone split by upright joints, and in each block the cracks of a smaller picture"""
    a, na, _, oa, _ = tinted('cliff_side', np.ones(3, np.float32), 1.15, 70, .22, 1.5, .9); b, nb, _, ob, _ = tinted('rock_face_03', np.ones(3, np.float32), .9, 60, .35, 1.2, .9); half = lambda z: np.tile(z[::2, ::2], (2, 2) + (1,) * (z.ndim - 2)); h = a.shape[0]
    lo = noise(77, 3, 24, 1.4, h)[..., None]; c = rgb(132, 128, 119) * (.12 + .88 * np.clip(a, 0, 2.2)) * (.35 + .65 * half(b)); c = c * mix(rgb(238, 240, 246), rgb(255, 238, 208), lo) * (.80 + .30 * noise(78, 2, 12, 1.5, h)[..., None]); return np.clip(c, 0, 1), np.clip(na + half(nb) * .8, -.97, .97), .90, oa * .6 + half(ob) * .4, None
@layer
def g_sand(): return tinted('sandy_gravel', rgb(198, 180, 146), .55, 40, .4, .7, .94)
@layer
def g_soil(): return tinted('farm_soil', rgb(112, 88, 64), .95, 50, .6, 1.2, .95)
@layer
def g_gravel(): return tinted('gravel_floor', rgb(162, 156, 144), .95, 40, .6, 1.1, .90)
@layer
def g_moss(): return tinted('aerial_grass_rock', rgb(96, 104, 58), .95, 70, .6, 1.3, .94)
if __name__ == '__main__':
    for k, f in L.items():
        if sys.argv[2:] and k not in sys.argv[2:]: continue
        c, n, r, ao, m = f(); save(OUT, k, c, n, r, ao, m); print(k, end=' ', flush=True)
