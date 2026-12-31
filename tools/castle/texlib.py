"""Periodic texture helpers (numpy only). All maps are float32 HxW or HxWx3 in 0..1; colours are sRGB unless noted."""
import numpy as np, os
import OpenImageIO as oiio
from OpenImageIO import ImageBuf, ImageBufAlgo as IBA, ROI

N = 1024
PH = os.environ.get('PH_DIR', '')

def load(path, n=N, ch=3):
    b = ImageBuf(path)
    s = b.spec()
    r = IBA.resize(b, roi=ROI(0, n, 0, n, 0, 1, 0, s.nchannels)) if (s.width, s.height) != (n, n) else b
    a = np.asarray(r.get_pixels(oiio.FLOAT), np.float32)
    if ch == 1: return a[..., 0]
    if a.shape[2] == 1: a = np.repeat(a, 3, 2)
    return a[..., :ch]

def ph(aid, m='diff', n=N, ch=3): return load(f'{PH}/{aid}/{m}.jpg', n, ch)

def lin(c): return np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4).astype(np.float32)
def srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055).astype(np.float32)
def lum(c): return c[..., 0] * .2126 + c[..., 1] * .7152 + c[..., 2] * .0722
def sat(x): return np.clip(x, 0, 1)
def smooth(a, b, x):
    t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t)
def mix(a, b, t):
    if np.ndim(a) == 3 or np.ndim(b) == 3 or (np.ndim(a) == 1 and np.size(a) == 3) or (np.ndim(b) == 1 and np.size(b) == 3):
        t = np.asarray(t)[..., None] if np.ndim(t) == 2 else t
    return a * (1 - t) + b * t
def rgb(r, g, b): return np.array([r, g, b], np.float32) / 255.

def grid(n=N):
    c = (np.arange(n, dtype=np.float32) + .5) / n
    return np.meshgrid(c, c)            # u right, v down (0..1)

def blur(a, s):
    """periodic gaussian blur, s in pixels"""
    h, w = a.shape[:2]
    fy, fx = np.fft.fftfreq(h)[:, None], np.fft.rfftfreq(w)[None]
    g = np.exp(-2 * (np.pi * s) ** 2 * (fx * fx + fy * fy)).astype(np.float32)
    if a.ndim == 2: return np.fft.irfft2(np.fft.rfft2(a) * g, s=(h, w)).astype(np.float32)
    return np.stack([blur(a[..., i], s) for i in range(a.shape[2])], -1)

def noise(seed, f0=4, f1=64, beta=1.8, n=N, ax=1., ay=1.):
    """periodic fractal noise, normalised to mean .5 / std ~.17"""
    r = np.random.default_rng(seed)
    fy, fx = np.fft.fftfreq(n)[:, None] * n, np.fft.rfftfreq(n)[None] * n
    f = np.sqrt((fx * ax) ** 2 + (fy * ay) ** 2)
    amp = np.where((f >= f0 * .5) & (f <= f1 * 1.5), 1 / np.maximum(f, 1) ** beta, 0)
    ph_ = r.uniform(0, 2 * np.pi, amp.shape)
    a = np.fft.irfft2(amp * np.exp(1j * ph_), s=(n, n))
    a = (a - a.mean()) / (a.std() + 1e-9)
    return np.clip(.5 + a * .17, 0, 1).astype(np.float32)

def hp(img, s=40):
    """high-pass detail around 1.0 (multiplicative) from a photo"""
    b = blur(img, s)
    return np.clip(img / np.maximum(b, 1e-3), .3, 2.2)

def normal(h, scale):
    """h in metres-ish units, scale = pixels per metre. returns xy in -1..1 (x right, y up in texture space)"""
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * scale
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * scale
    l = np.sqrt(dx * dx + dy * dy + 1)
    return np.stack([-dx / l, dy / l], -1)

def nadd(a, b, k=1.): return np.clip(a + b * k, -.98, .98)
def ph_normal(aid, n=N):
    a = ph(aid, 'nor', n) * 2 - 1
    return a[..., :2]

def cavity(h, ss=(3, 9, 26), k=1.):
    """ambient occlusion estimate from a height field (metres), k = strength per metre"""
    o = np.zeros_like(h)
    for s in ss: o += np.maximum(blur(h, s) - h, 0) * (1.6 / len(ss))
    return np.exp(-o * k)

def hash1(i, seed=0):
    x = np.sin((np.asarray(i, np.float64) + 1) * 127.1 + seed * 311.7) * 43758.5453
    return (x - np.floor(x)).astype(np.float32)

def voronoi(seeds, rad, n=N, p=2., ax=1., ay=1., k=3):
    """periodic power-ish voronoi. seeds (m,2) in 0..1, rad (m,) in uv. returns (Dk sorted [k,h,w], index)"""
    u, v = grid(n)
    m = len(seeds)
    S = np.concatenate([seeds + np.array([i, j]) for i in (-1, 0, 1) for j in (-1, 0, 1)])
    R = np.tile(rad, 9); I = np.tile(np.arange(m), 9)
    keep = (S > -.35).all(1) & (S < 1.35).all(1); S, R, I = S[keep], R[keep], I[keep]
    D = np.full((k, n, n), 9., np.float32); X = np.zeros((k, n, n), np.int32)
    for (sx, sy), r, i in zip(S, R, I):
        dx, dy = np.abs(u - sx) * ax, np.abs(v - sy) * ay
        d = ((dx ** p + dy ** p) ** (1 / p) - r).astype(np.float32)
        for q in range(k):
            t = d < D[q]
            if not t.any(): break
            D[q], d = np.where(t, d, D[q]), np.where(t, D[q], d)
            old = X[q].copy(); X[q] = np.where(t, i, X[q]); i = np.where(t, old, i)
    return D, X

def write_png(path, img):
    img = np.atleast_3d(img); h, w, c = img.shape
    f = oiio.ImageOutput.create('x.png'); f.open(path, oiio.ImageSpec(w, h, c, 'uint8'))
    f.write_image(np.ascontiguousarray((sat(img) * 255 + .5).astype(np.uint8))); f.close()

def save(outdir, name, alb, nrm, rough, ao=None, mask=None):
    """<name>_a.png = sRGB albedo. <name>_n.png = grey strip [nx | ny | rough] stacked vertically
    (kept as luma so lossy WebP does not subsample it). Rough above .95 marks light-emitting texels."""
    h, w = alb.shape[:2]
    if np.ndim(rough) == 0: rough = np.full((h, w), rough, np.float32)
    rough = np.minimum(rough, .90)
    if mask is not None: rough = np.where(mask > .5, 1., rough)
    if ao is not None: alb = alb * (.72 + .28 * ao)[..., None]
    write_png(f'{outdir}/{name}_a.png', alb)
    write_png(f'{outdir}/{name}_n.png', np.vstack([nrm[..., 0] * .5 + .5, nrm[..., 1] * .5 + .5, rough]))
