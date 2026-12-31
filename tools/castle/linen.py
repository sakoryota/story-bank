"""The cloth everybody wears (surface picture `cloth`): a sheet of hemp is pushed together and left to hang in Blender's own cloth simulation, and its folds are read off.
usage: Blender --background --python linen.py -- <outdir>      then encode_tex.sh. The two sheets take two minutes and are kept beside the pictures"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from texlib import *
import texlib
OUT = sys.argv[sys.argv.index('--') + 1]; n, SIDE, TILE = 300, 2.0, 1.0      # threads of the grid, the sheet and the picture in metres

def sheet(seed, close, bend):
    """how a hanging sheet lies once a few dozen points of it have been drawn together: its normals, thread by thread"""
    bpy.ops.wm.read_factory_settings(use_empty=True); r = np.random.default_rng(seed); g = np.linspace(-.5, .5, n) * SIDE; X, Z = np.meshgrid(g, g); P = np.stack([X, r.normal(0, .0012, X.shape), Z], -1).reshape(-1, 3)
    i = np.arange(n * n).reshape(n, n); F = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4); me = bpy.data.meshes.new('s'); me.from_pydata(P.tolist(), [], F.tolist()); ob = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    m = 9; at = [(a, b) for a in range(m) for b in range(m)]; pin = sorted({int(np.clip((b + .5 + r.uniform(-.38, .38)) / m * n, 0, n - 1)) * n + int(np.clip((a + .5 + r.uniform(-.38, .38)) / m * n, 0, n - 1)) for a, b in at if r.random() < .62}); vg = ob.vertex_groups.new(name='pin'); vg.add(pin, 1., 'REPLACE')
    ob.shape_key_add(name='flat'); k = ob.shape_key_add(name='worn'); Q = P.copy(); Q[:, 0] *= 1 - close; Q[:, 2] *= 1 - close * .45; Q[pin] += np.stack([r.normal(0, .012, len(pin)), r.normal(0, .020, len(pin)), r.normal(0, .012, len(pin))], -1); k.data.foreach_set('co', Q.astype(np.float32).ravel()); k.value = 0; k.keyframe_insert('value', frame=1); k.value = 1; k.keyframe_insert('value', frame=34)
    c = ob.modifiers.new('c', 'CLOTH'); s = c.settings; s.quality = 7; s.mass = .22; s.tension_stiffness = s.compression_stiffness = 22; s.shear_stiffness = 9; s.bending_stiffness = bend; s.air_damping = 2.5; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1.; c.collision_settings.use_collision = False; c.collision_settings.use_self_collision = False; c.point_cache.frame_end = 62; sc = bpy.context.scene; sc.gravity = (0, 0, -3.2)
    for f in range(1, 63): sc.frame_set(f)
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; V = np.empty(n * n * 3, np.float32); e.vertices.foreach_get('co', V); V = V.reshape(n, n, 3); return V

def kept(seed, *a):
    p = f'{OUT}/sheet_{seed}.npy'
    if not os.path.exists(p): np.save(p, sheet(seed, *a))
    return np.load(p)

def even(a, s):
    """smoothed over s threads; the sheet has edges, so it is mirrored there"""
    b = np.pad(a, 20, mode='reflect'); return blur(b, s)[20:-20, 20:-20]

def slopes(V):
    V = np.stack([even(V[..., j], 1.5) for j in range(3)], -1)      # the squares of the grid give way along their diagonals, which no cloth does
    du = np.gradient(V, axis=1); dv = np.gradient(V, axis=0); N3 = np.cross(du, dv); N3 /= np.linalg.norm(N3, axis=-1, keepdims=True); N3 *= np.sign(N3[..., 1:2].mean() or 1); T = du / np.linalg.norm(du, axis=-1, keepdims=True)
    y = np.clip(np.abs(N3[..., 1]), .30, 1); return [even(N3[..., j] / y, 1.2) for j in (0, 2)] + [V[..., 1]]

def tiled(a, over=.24):
    """a square cut from the middle whose edges meet: near a seam it is melted into what lies one picture further on"""
    m = int(n * TILE / SIDE); o = (n - m) // 2 - int(m * over / 2); k = int(m * over); w = smooth(0, 1, (np.arange(k) + .5) / k)
    def one(b):
        t = b[k:k + m].copy(); e = w.reshape((-1,) + (1,) * (b.ndim - 1)); q = np.sqrt(e * e + (1 - e) ** 2); t[m - k:] = (b[m:m + k] * (1 - e) + b[:k] * e) / q; return t
    b = a[o:o + m + k, o:o + m + k]; b = one(b); return np.swapaxes(one(np.swapaxes(b, 0, 1)), 0, 1)

def grown(a):
    """to the size of the picture, smoothly: a periodic field through its own frequencies"""
    m = a.shape[0]; f = np.fft.fftshift(np.fft.fft2(a)); z = np.zeros((texlib.N,) * 2, complex); p = (texlib.N - m) // 2; z[p:p + m, p:p + m] = f; return np.fft.ifft2(np.fft.ifftshift(z)).real.astype(np.float32) * (texlib.N / m) ** 2

if __name__ == '__main__':
    A, B = slopes(kept(7, .105, .55)), slopes(kept(19, .055, .10)); S = [grown(tiled(V[j] - V[j].mean())) for V in (A, B) for j in (0, 1)]; H = [grown(tiled(V[2] - V[2].mean())) for V in (A, B)]
    web = lambda s, lo, hi, k: (1 - np.abs(noise(s, lo, hi, 1.6) * 2 - 1)) ** k
    fine = blur(web(162, 9, 24, 5) * .0006 + web(163, 20, 52, 5) * .0003, 1.1); yarn = (noise(164, 80, 500, .3, ax=1., ay=.05) - .5) + (noise(165, 80, 500, .3, ax=.05, ay=1.) - .5); q = normal(fine + yarn * .00016, texlib.N / TILE)
    x = S[0] * .62 + S[2] * .50 + q[..., 0]; y = S[1] * .62 + S[3] * .50 + q[..., 1]; l = np.sqrt(1 + x * x + y * y); nm = np.stack([x / l, y / l], -1)
    h = H[0] + H[1]; e = sum(np.clip((h - blur(h, s)) / (h - blur(h, s)).std(), -2.2, 2.2) for s in (10, 34)) * .5; c = .80 * (1 + .26 * yarn) * (1 + .085 * e) * (.97 + .06 * noise(161, 2, 40)); print('slope', x.std().round(3), y.std().round(3), 'tone', c.std().round(3))
    save(OUT, 'cloth', np.repeat(np.clip(c, 0, 1)[..., None], 3, 2).astype(np.float32), np.clip(nm, -.97, .97).astype(np.float32), .92, None, None)
