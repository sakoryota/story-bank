"""The pictures of what the lord is given: the seven tools and the fourteen things that go into them (js/34-castle-dogu.js).
Each is modelled here and lit like an object on a dark cloth in a museum; nothing is taken from a photograph or a picture.
  Blender --background --python tools/castle/dogu.py -- assets/castle/dogu [name ...] [--spp 300] [--px 256]
needs node for the hawk, whose shape is the one that flies in the game (js/castle/dogu.js)."""
import warnings; warnings.simplefilter("ignore")
import bpy, math, random, subprocess, sys, json, os
from math import sin, cos, pi, tau, sqrt
from mathutils import Vector as V, Matrix, noise, Euler, Quaternion

argv = sys.argv[sys.argv.index('--') + 1:]
def opt(k, d):
    if k in argv: i = argv.index(k); v = argv[i + 1]; del argv[i:i + 2]; return type(d)(v)
    return d
SPP, PX = opt('--spp', 300), opt('--px', 256); OUT, *NAMES = argv; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
lerp = lambda a, b, k: a + (b - a) * k
def smooth(a, b, x): x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def nz(x, y=0, z=0): return noise.noise(V((x, y, z)))

# ---------------------------------------------------------------- what things are made of
def mat(name, col, col2=None, rough=.6, metal=0, scale=8, bump=0, fine=60, stretch=(1, 1, 1), coat=0, sss=0, glow=0, trans=0, ior=1.45, sheen=0, gold=0, spec=.5, dots=0, contrast=.5, attr=False, patch=0):
    """two colours mixed by noise, with a finer noise as relief. stretch pulls both along an axis (grain, straw); gold strews leaf over it; dots lays lacquer dots on leather; patch pastes it over with slips of paper"""
    m = bpy.data.materials.new(name); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); I = b.inputs
    co = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L.new(co.outputs['Object'], mp.inputs['Vector'])
    def tex(k, detail=5):
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = k; t.inputs['Detail'].default_value = detail; L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    if attr:   # the colour of each point; and where a thing has another on its under side, that
        a, u, g, x = N.new('ShaderNodeAttribute'), N.new('ShaderNodeAttribute'), N.new('ShaderNodeNewGeometry'), N.new('ShaderNodeMix'); a.attribute_name = 'tint'; u.attribute_name = attr if isinstance(attr, str) else 'tint'; x.data_type = 'RGBA'; L.new(g.outputs['Backfacing'], x.inputs[0]); L.new(a.outputs['Color'], x.inputs[6]); L.new(u.outputs['Color'], x.inputs[7]); last = x.outputs[2]
    elif col2:
        t, r = tex(scale), N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .5 - .5 * (1 - contrast) * .6; r.color_ramp.elements[1].position = .5 + .5 * (1 - contrast) * .6; r.color_ramp.elements[0].color = (*col, 1); r.color_ramp.elements[1].color = (*col2, 1); L.new(t.outputs['Fac'], r.inputs['Fac']); last = r.outputs['Color']
    else: c = N.new('ShaderNodeRGB'); c.outputs[0].default_value = (*col, 1); last = c.outputs[0]
    I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    if gold or dots:
        v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = gold or dots; v.inputs['Randomness'].default_value = 1 if gold else 0; L.new(co.outputs['Object'], v.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); k = .16 if gold else .30; r.color_ramp.interpolation = 'EASE'; r.color_ramp.elements[0].position = k; r.color_ramp.elements[1].position = k + .06; r.color_ramp.elements[0].color = (1, 1, 1, 1); r.color_ramp.elements[1].color = (0, 0, 0, 1); L.new(v.outputs['Distance'], r.inputs['Fac'])
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(r.outputs['Color'], x.inputs[0]); L.new(last, x.inputs[6]); x.inputs[7].default_value = (.95, .62, .22, 1) if gold else (.012, .010, .012, 1); last = x.outputs[2]
        if gold: L.new(r.outputs['Color'], I['Metallic'])
        else: q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; L.new(r.outputs['Color'], q.inputs[0]); q.inputs[1].default_value = -.5; q.inputs[2].default_value = rough; L.new(q.outputs[0], I['Roughness'])
    if patch:
        v = N.new('ShaderNodeTexVoronoi'); w = N.new('ShaderNodeVectorMath'); w.operation = 'ADD'; t = tex(3, 2); L.new(co.outputs['Object'], w.inputs[0]); L.new(t.outputs['Color'], w.inputs[1])
        v.inputs['Scale'].default_value = patch; L.new(w.outputs[0], v.inputs['Vector'])
        s = N.new('ShaderNodeSeparateColor'); L.new(v.outputs['Color'], s.inputs[0]); r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = .68; r.inputs[4].default_value = 1.16; L.new(s.outputs[0], r.inputs[0]); x = N.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; L.new(last, x.inputs[0]); L.new(r.outputs[0], x.inputs['Scale']); last = x.outputs[0]; pb = N.new('ShaderNodeBump'); pb.inputs['Strength'].default_value = .8; pb.inputs['Distance'].default_value = .03; L.new(s.outputs[1], pb.inputs['Height']); L.new(pb.outputs['Normal'], I['Normal'])
    L.new(last, I['Base Color'])
    if bump: t, p = tex(fine, 6), N.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump; p.inputs['Distance'].default_value = .02; L.new(t.outputs['Fac'], p.inputs['Height']); L.new(p.outputs['Normal'], I['Normal']); (patch and L.new(pb.outputs['Normal'], p.inputs['Normal']))
    I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .06; I['Specular IOR Level'].default_value = spec; I['IOR'].default_value = ior; I['Transmission Weight'].default_value = trans; I['Sheen Weight'].default_value = sheen
    if sss: I['Subsurface Weight'].default_value = 1; I['Subsurface Radius'].default_value = (1, .55, .35); I['Subsurface Scale'].default_value = sss
    if glow: L.new(last, I['Emission Color']); I['Emission Strength'].default_value = glow
    return m
STRAW = dict(col=(.33, .195, .060), col2=(.56, .375, .145), rough=.58, scale=5, bump=.35, fine=30)
HEMP = dict(col=(.36, .26, .15), col2=(.52, .40, .25), rough=.85, scale=9, bump=.5, fine=70)
WOOD = dict(col=(.20, .095, .036), col2=(.40, .215, .088), rough=.55, scale=3.2, bump=.35, fine=9, stretch=(9, 9, .7), contrast=.35)
WASHI = dict(col=(.72, .64, .50), col2=(.86, .79, .66), rough=.92, scale=5, bump=.30, fine=26)
IRON = dict(col=(.030, .029, .031), col2=(.085, .070, .060), rough=.46, metal=.85, scale=7, bump=.30, fine=38)
BRASS = dict(col=(.60, .34, .090), col2=(.86, .56, .19), rough=.26, metal=1, scale=6, bump=.08, fine=30)
RED = dict(col=(.44, .022, .014), col2=(.62, .050, .026), rough=.62, scale=20, bump=.4, fine=80)
ASH = dict(col=(.40, .385, .36), col2=(.66, .64, .60), rough=.97, scale=9, bump=.55, fine=40)

# ---------------------------------------------------------------- shapes
def put(name, P, F, M, soft=True, idx=None, tint=None, under=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in P], [], F); M = M if isinstance(M, list) else [M]
    for m in M: me.materials.append(m)
    if soft: me.polygons.foreach_set('use_smooth', [True] * len(F))
    if idx: me.polygons.foreach_set('material_index', idx)
    for k, t in (('tint', tint), ('under', under)):
        if t: a = me.color_attributes.new(k, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [v for c in t for v in (*c, 1)])
    me.validate(); me.update(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def at(o, loc=(0, 0, 0), rot=(0, 0, 0), s=1): o.matrix_world = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((s, s, s, 1) if isinstance(s, (int, float)) else (*s, 1)); return o
def lathe(name, R, M, n=72, idx=None, wob=0, seed=0):
    """rings [(radius, height)] turned round the upright; idx: which of the materials each band is"""
    P, F, K = [], [], []
    for i, (r, z) in enumerate(R):
        for k in range(n): a = k / n * tau; q = r * (1 + wob * nz(cos(a) * 1.3 + seed, sin(a) * 1.3, z * 2)); P.append((q * cos(a), q * sin(a), z + wob * .4 * nz(cos(a) * 2 + seed, sin(a) * 2 + 9, z)))
        if i:
            for k in range(n): j = (k + 1) % n; F.append(((i - 1) * n + k, (i - 1) * n + j, i * n + j, i * n + k)); K.append(idx[i - 1] if idx else 0)
    return put(name, P, F, M, idx=K)
def sweep(L, r, n=10, closed=False, flat=1.0):
    """points and faces of a tube along L; r a number or a function of how far along it is"""
    L = [V(p) for p in L]; m = len(L); P, F = [], []; T = [((L[(i + 1) % m] - L[i - 1]) if closed or 0 < i < m - 1 else (L[1] - L[0] if i == 0 else L[-1] - L[-2])).normalized() for i in range(m)]
    u = T[0].orthogonal().normalized(); U = []
    for i in range(m): u = (u - T[i] * u.dot(T[i])).normalized(); U.append(u.copy())
    if closed:   # carry the twist left over round the loop
        a = U[-1] - T[0] * U[-1].dot(T[0]); a.normalize(); d = math.atan2(a.cross(U[0]).dot(T[0]), a.dot(U[0])); U = [Quaternion(T[i], d * i / m) @ U[i] for i in range(m)]
    for i in range(m):
        w = T[i].cross(U[i]); q = r(i / (m - 1)) if callable(r) else r
        for k in range(n): a = k / n * tau; P.append(L[i] + U[i] * (cos(a) * q) + w * (sin(a) * q * flat))
        if i or closed:
            h = (i - 1) % m
            for k in range(n): j = (k + 1) % n; F.append((h * n + k, h * n + j, i * n + j, i * n + k))
    if not closed: F += [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]
    return P, F
def tube(name, L, r, M, n=10, closed=False, flat=1.0): P, F = sweep(L, r, n, closed, flat); return put(name, P, F, M)
def many(name, parts, M, tint=None):
    P, F, C = [], [], []
    for q in parts: p, f = q[:2]; b = len(P); P += p; F += [tuple(i + b for i in g) for g in f]; C += [q[2]] * len(p) if len(q) > 2 else []
    return put(name, P, F, M, tint=C or None)
def rope(name, L, r, M, twist=9, strands=3, closed=False, n=8, fray=0):
    """strands laid round each other; twist: turns for every unit of length"""
    L = [V(p) for p in L]; D = [0]
    for a, b in zip(L, L[1:]): D.append(D[-1] + (b - a).length)
    m = len(L); turn = twist * (D[-1] + ((L[0] - L[-1]).length if closed else 0)); turn = round(turn * strands) / strands if closed else turn; T = [(L[(i + 1) % m] - L[i - 1]).normalized() if closed or 0 < i < m - 1 else (L[1] - L[0] if i == 0 else L[-1] - L[-2]).normalized() for i in range(m)]; u = T[0].orthogonal().normalized(); U = []
    for t in T: u = (u - t * u.dot(t)).normalized(); U.append(u.copy())
    total = D[-1] + ((L[0] - L[-1]).length if closed else 0); parts = []
    for s in range(strands):
        Q = [];
        for i in range(m): a = (s / strands + turn * D[i] / total) * tau; Q.append(L[i] + (U[i] * cos(a) + T[i].cross(U[i]) * sin(a)) * r * .52)
        parts.append(sweep(Q, r * .60, n, closed))
    return many(name, parts, M)
def spline(P, n=40, closed=False):
    """a smooth line through points"""
    P = [V(p) for p in P]; m = len(P); out = []; seg = m if closed else m - 1
    for i in range(seg):
        a, b, c, d = (P[(i + k) % m] if closed else P[min(m - 1, max(0, i + k))] for k in (-1, 0, 1, 2))
        for j in range(n // seg): t = j / (n // seg); out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(P[-1])
    return out
def sheet(name, f, nu, nv, M, thick=0, idx=None, tint=None):
    P = [f(u / nu, v / nv) for u in range(nu + 1) for v in range(nv + 1)]; F = [(u * (nv + 1) + v, u * (nv + 1) + v + 1, (u + 1) * (nv + 1) + v + 1, (u + 1) * (nv + 1) + v) for u in range(nu) for v in range(nv)]; o = put(name, P, F, M, tint=tint and [tint(u / nu, v / nv) for u in range(nu + 1) for v in range(nv + 1)])
    if thick: q = o.modifiers.new('thick', 'SOLIDIFY'); q.thickness = thick; q.offset = 0
    return o
def ball(name, r, M, loc=(0, 0, 0), s=(1, 1, 1), wob=0, seed=0, n=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=1); o = bpy.context.object; o.name = name; me = o.data
    for v in me.vertices: d = V(v.co).normalized(); v.co = d * r * (1 + wob * (nz(d.x * 1.7 + seed, d.y * 1.7, d.z * 1.7) + .5 * nz(d.x * 4 + seed, d.y * 4, d.z * 4)))
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(M); return at(o, loc, s=s)
def grains(name, at_, r, M, n=1, jit=.25, col=None, seed=1, s=(1, 1, 1)):
    """a small ball at each of the places, no two quite alike"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=1); o = bpy.context.object; B = [V(v.co) for v in o.data.vertices]; G = [tuple(p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o); R = random.Random(seed); parts = []
    for p in at_: q = r * (1 + R.uniform(-jit, jit)); e = Euler((R.uniform(0, 6), R.uniform(0, 6), R.uniform(0, 6))).to_matrix(); parts.append(([V(p) + e @ V((b.x * q * s[0], b.y * q * s[1], b.z * q * s[2])) for b in B], G) + ((col(R),) if col else ()))
    return many(name, parts, M)
def heap(R, h, n=26, m=96, wob=.12, seed=0, z0=0, sharp=1.35):
    """a poured heap: height over a disc"""
    return lambda u, v: (R * u * cos(v * tau), R * u * sin(v * tau), z0 + h * (1 - u ** sharp) * (1 + wob * nz(u * 3 * cos(v * tau) + seed, u * 3 * sin(v * tau), 2)) + .03 * h * nz(u * 14 * cos(v * tau), u * 14 * sin(v * tau), seed))
def petal(L, W, cup=.3, curl=.2, notch=.17):
    def f(u, v):
        s = v * 2 - 1; w = W / 2 * (.16 + .84 * smooth(0, .58, u)) * sqrt(max(0, 1 - (max(0, u - .60) / .405) ** 2.4)); y = u * L * (1 - notch * (1 - abs(s)) ** 2 * smooth(.75, 1, u)); return V((s * w, y, cup * (s * w) ** 2 / W * 2 + curl * L * u * u))
    return f
def flower(loc, rot, size, M, C, R):
    """a cherry blossom, open: five petals and the threads in the middle"""
    E = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4()
    for k in range(5): o = sheet('petal', petal(size, size * .94, .30, .13 + .08 * R.random()), 14, 10, M); o.matrix_world = E @ Matrix.Rotation(k * tau / 5 + R.uniform(-.06, .06), 4, 'Z')
    parts = [];
    for k in range(16): a = k * 2.4; r = size * (.10 + .24 * (k % 4) / 3); parts.append(sweep([V((0, 0, 0)), V((cos(a) * r * .5, sin(a) * r * .5, size * .16)), V((cos(a) * r, sin(a) * r, size * .24))], size * .010, 5))
    many('thread', parts, C[0]).matrix_world = E; grains('anther', [(cos(k * 2.4) * size * (.10 + .24 * (k % 4) / 3), sin(k * 2.4) * size * (.10 + .24 * (k % 4) / 3), size * .25) for k in range(16)], size * .026, C[1]).matrix_world = E
BLOOM = lambda: (mat('petal', (.86, .43, .50), (.95, .68, .71), rough=.7, scale=5, sss=.03), (mat('thread', (.62, .16, .22), rough=.6), mat('anther', (.86, .56, .10), rough=.6)))
def bowl(R, H, M, inner=None, foot=.42, lip=.035):
    out = [(R * foot * .92, 0), (R * foot, 0), (R * foot, H * .10), (R * foot * 1.05, H * .13)] + [(R * lerp(foot * 1.08, 1, sin(k / 14 * pi / 2) ** .9), H * lerp(.14, 1, (k / 14) ** 1.25)) for k in range(1, 15)]; ins = [(R - lip * .5, H + lip * .35), (R - lip, H)] + [(r - lip, z + .01) for r, z in out[17:4:-1]] + [(.001, H * .2)]; n = len(out); return lathe('bowl', out + ins, [M, inner or M], idx=[0] * n + [1] * (len(ins) - 1), n=96, wob=.012)
def flame(loc, h, k=1):
    """a candle's flame, still"""
    m = bpy.data.materials.new('flame'); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); g = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); R = r.color_ramp; R.elements[0].position = .02; R.elements[0].color = (.9, .24, .03, 1); R.elements[1].position = .85; R.elements[1].color = (1, .60, .16, 1); q = R.elements.new(.38); q.color = (1, .86, .46, 1)
    L.new(g.outputs['Generated'], s.inputs[0]); L.new(s.outputs['Z'], r.inputs[0]); L.new(r.outputs[0], e.inputs[0]); e.inputs[1].default_value = 2.1 * k; L.new(e.outputs[0], o.inputs[0]); R = [(.001, 0)] + [(h * .20 * sin(pi * (t / 16) ** .62) ** 1.0, h * t / 16) for t in range(1, 16)] + [(.001, h * 1.04)]; f = at(lathe('flame', R, m, 32), loc); f.visible_shadow = False
    l = bpy.data.lights.new('flame', 'POINT'); l.energy = 30 * h * k; l.color = (1, .56, .22); l.shadow_soft_size = h * .2; j = bpy.data.objects.new('flame', l); j.location = V(loc) + V((0, 0, h * .55)); bpy.context.collection.objects.link(j); return f

# ---------------------------------------------------------------- the seven tools
def waraji():
    """a pair of straw sandals with the running god's red cords"""
    M, C = mat('straw', **STRAW), mat('cord', **RED); D = mat('hemp', **HEMP); R = random.Random(3)
    def one(side):
        L, hw = 2.7, lambda t: .50 + .10 * sin(pi * min(1, t * 1.15)) - .10 * smooth(.35, 0, t) - .07 * smooth(.86, 1, t); parts, n = [], 46
        for j in range(n):   # the weft: straw going over and under four cords
            t = (j + .5) / n; y = (t - .5) * L; w = hw(t) * R.uniform(.97, 1.03); r = L / n * .74; pts = [(x * w, y + R.uniform(-.008, .008), (.034 if (j + int(round((x + 1) * 3))) % 2 else -.014) * (1 - abs(x) ** 6) + .05 * nz(x * 2, y * 2, side)) for x in [k / 10 - 1 for k in range(21)]]; parts.append(sweep(pts, r * R.uniform(.92, 1.08), 8, flat=.8))
        P = [many('sole', parts, M), sheet('under', lambda u, v: V(((v * 2 - 1) * hw(u) * .97, (u - .5) * L * .985, -.035)), 40, 10, M, .03)]; rim = spline([(hw(t) * s * 1.02, (t - .5) * L, .02) for s, T in ((1, [.02, .15, .3, .45, .6, .75, .9, .985]), (-1, [.985, .9, .75, .6, .45, .3, .15, .02])) for t in T], 160, True); P.append(rope('rim', rim, .066, M, 5, 2, True))
        for s in (-1, 1):
            for t in (.30, .52): y = (t - .5) * L; P.append(rope('loop', spline([(s * hw(t), y - .10, .02), (s * (hw(t) + .13), y - .06, .15), (s * (hw(t) + .14), y + .07, .17), (s * hw(t), y + .10, .02)], 18), .036, M, 6, 2))
            P.append(rope('strap', spline([(s * .05, L * .485, .06), (s * .12, L * .40, .36), (s * .40, L * .20, .46), (s * (hw(.52) + .13), .054, .17), (s * (hw(.40) + .10), -.30, .30), (s * (hw(.30) + .13), -.54, .16), (s * .30, -1.12, .50), (s * .16, -1.36, .46)], 90), .044, C, 7, 3))
        P.append(rope('heel', spline([(-.30, -L * .47, .04), (-.27, -L * .50, .32), (0, -L * .515, .46), (.27, -L * .50, .32), (.30, -L * .47, .04)], 40), .075, M, 5, 2)); P.append(rope('toe', spline([(-.05, L * .49, .05), (-.02, L * .54, .11), (.02, L * .54, .11), (.05, L * .49, .05)], 14), .05, D, 6, 2)); return P
    for s, rot, loc in ((1, -.10, (.66, .10, 0)), (-1, .16, (-.70, -.10, 0))):
        E = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z')
        for o in one(s): o.matrix_world = E
    return dict(el=52, az=-32)
def tomegane():
    """a spyglass of three draws, black lacquer and gold"""
    K, G = mat('lacquer', (.010, .008, .009), (.018, .012, .012), rough=.20, coat=1, gold=26), mat('gold', **BRASS); S, W = mat('shu', (.36, .014, .010), (.44, .024, .014), rough=.22, coat=1), mat('glass', (.18, .26, .34), rough=.03, metal=0, coat=1, spec=1); B = mat('inside', (.01, .01, .01), rough=.7)
    draws = [(.34, -1.9, -.35, K), (.285, -.35, .75, S), (.235, .75, 1.75, K)]
    parts = []
    for i, (r, a, b, m) in enumerate(draws): parts.append(lathe('draw', [(r, a), (r, b)], m, 96)); parts.append(lathe('band', [(r, b - .16), (r + .035, b - .16), (r + .045, b - .13), (r + .035, b - .10), (r + .035, b - .05), (r + .045, b - .02), (r + .03, b + .01), (r - .04, b + .01)], G, 96))
    parts.append(lathe('mouth', [(.34, -1.86), (.40, -1.90), (.42, -1.98), (.42, -2.12), (.40, -2.18), (.36, -2.18), (.35, -2.10)], G, 96)); parts.append(lathe('lens', [(.001, -2.12), (.12, -2.115), (.24, -2.10), (.352, -2.07)], W, 64)); parts.append(lathe('ring', [(.345, -1.45), (.365, -1.43), (.365, -1.37), (.345, -1.35)], G, 96)); parts.append(lathe('eye', [(.235, 1.72), (.27, 1.76), (.27, 1.86), (.20, 1.92), (.11, 1.92), (.09, 1.86)], K, 96)); parts.append(lathe('hole', [(.10, 1.87), (.001, 1.87)], B))
    E = Matrix.Rotation(radians(-34), 4, 'Z') @ Matrix.Rotation(radians(99), 4, 'X')
    for o in parts: o.matrix_world = E
    return dict(el=17, az=-6)
def gando():
    """the lamp like a pail, a candle upright inside however it is held"""
    T, B = mat('copper', (.115, .043, .020), (.21, .082, .036), rough=.40, metal=.9, scale=4, bump=.16, fine=22), mat('iron', **IRON); I, W, H = mat('tin', (.80, .62, .36), (.95, .76, .46), rough=.24, metal=1, scale=3), mat('wax', (.86, .78, .62), rough=.45, sss=.08), mat('grip', **WOOD)
    P = [lathe('pail', [(.001, -1.05), (.70, -1.05), (.74, -1.0), (.78, -.6), (.90, .75), (.96, .98), (.99, 1.02), (.94, 1.02)], T, 110), lathe('inside', [(.94, 1.02), (.88, .75), (.76, -.6), (.68, -.94), (.001, -.96)], I, 110)] + [lathe('hoop', [(r - .01, z - .06), (r + .035, z - .05), (r + .035, z + .05), (r - .01, z + .06)], B, 110) for r, z in ((.765, -.80), (.835, .02), (.955, .93))]
    P.append(tube('ear', spline([(0, .74, -.72), (0, 1.16, -.62), (0, 1.28, -.1), (0, 1.20, .42), (0, .86, .50)], 40), .060, B, 12)); P.append(tube('grip', spline([(0, 1.265, -.36), (0, 1.29, -.1), (0, 1.25, .2)], 16), .115, H, 18))
    E = Matrix.Rotation(radians(-38), 4, 'Z') @ Matrix.Rotation(radians(94), 4, 'X')
    for o in P: o.matrix_world = E
    c = E @ V((0, 0, .18)); ax = (E.to_3x3() @ V((1, 0, 0))).normalized()
    ring = tube('gimbal', [c + V((cos(a) * .60 * ax.x - sin(a) * .60 * ax.y, cos(a) * .60 * ax.y + sin(a) * .60 * ax.x, 0)) for a in [k / 64 * tau for k in range(64)]], .028, B, 8, True)
    at(lathe('cup', [(.001, -.34), (.20, -.34), (.24, -.30), (.24, -.22), (.17, -.20)], B), c); at(lathe('candle', [(.001, -.30), (.105, -.30), (.115, .10), (.125, .14), (.10, .15), (.03, .12)], W), c); flame(c + V((0, 0, .15)), .46, 1.5)
    return dict(el=10, az=0, key=.8)
def dango():
    """millet dumplings on a sheath of bamboo"""
    R = random.Random(8); M, S = mat('dango', (.56, .30, .070), (.76, .49, .165), rough=.62, scale=6, bump=.35, fine=34, sss=.12), mat('sheath', (.115, .062, .026), (.40, .265, .115), rough=.55, scale=3, bump=.5, fine=11, stretch=(14, .8, 14)); D = mat('meal', (.62, .40, .14), (.80, .58, .26), rough=.95); r = .52
    spots = [(-.56, -.36, 0), (.56, -.34, 0), (0, .50, 0), (-1.02, .46, 0), (1.03, .47, 0), (0, -.02, .82)]
    for i, (x, y, z) in enumerate(spots): ball('dango', r, M, (x, y, r * .94 + z), (1.02, 1.02, .93), .035, i * 3.1)
    pts = []
    for x, y, z in spots:
        for _ in range(260):
            a, b = R.uniform(0, tau), math.acos(R.uniform(-.3, 1)); n = V((sin(b) * cos(a), sin(b) * sin(a), cos(b))); pts.append(V((x, y, r * .94 + z)) + V((n.x * r * 1.02, n.y * r * 1.02, n.z * r * .945)) * 1.005)
    grains('meal', pts, .0125, D); grains('spilt', [(R.gauss(0, .62), R.gauss(0, .36), .06) for _ in range(420)], .014, D)
    def leaf(u, v): x = (u - .5) * 3.7; s = v * 2 - 1; w = .98 * (1 - .10 * abs(u - .5) * 2) * (1 - smooth(.80, 1, abs(u - .5) * 2) * .55); return V((x, s * w + .05, .13 * s * s + .34 * smooth(1.15, 1.85, abs(x)) + .03 * nz(x * 1.5, s * 2) + .012 * sin(s * 42)))
    sheet('sheath', leaf, 80, 90, S, .02); return dict(el=30, az=-16)
def hanabi():
    """a great firework: a ball pasted with paper, its loop of rope and its fuse"""
    ball('ball', 1.0, mat('kraft', (.34, .205, .088), (.54, .37, .185), rough=.88, scale=3, bump=.30, fine=22, patch=2.6), n=6); M = mat('plain', (.34, .205, .088), (.50, .34, .165), rough=.88, scale=3, bump=.3, fine=22); RD = mat('red', (.40, .016, .010), (.52, .034, .020), rough=.75, scale=5, bump=.2, fine=24)
    lathe('belt', [(sqrt(1 - (z / 1.004) ** 2) * 1.016, z) for z in [lerp(-.17, .17, k / 10) for k in range(11)]], RD, 160); at(lathe('cap', [(.001, .20), (.10, .20), (.13, .16), (.15, .02), (.21, -.02)], M), (0, 0, 1.03)); H = mat('rope', **HEMP); rope('loop', spline([(-.16, .05, 1.02), (-.36, .05, 1.35), (-.22, .02, 1.72), (.10, 0, 1.76), (.32, -.02, 1.44), (.16, -.04, 1.02)], 60), .075, H, 4, 3)
    rope('band', [V((cos(a) * .24, sin(a) * .24, 1.02)) for a in [k / 48 * tau for k in range(48)]], .055, H, 5, 3, True); rope('fuse', spline([(0, 0, 1.2), (.06, -.08, 1.48), (.32, -.20, 1.62), (.55, -.22, 1.50)], 30), .035, mat('fuse', (.05, .045, .045), (.12, .10, .09), rough=.9), 9, 2)
    at(lathe('stand', [(.52, .30), (.60, .30), (.66, .02), (.66, -.02), (.52, -.02), (.50, .24)], mat('stand', **{**WOOD, 'stretch': (1, 1, 8)}), 90), (0, 0, -1.06)); return dict(el=16, az=-14)
def hai():
    """a bowl of the ash that makes trees flower, and what it did to the twig beside it"""
    R = random.Random(11); bowl(1.15, .86, mat('bowl', (.022, .014, .012), (.050, .026, .018), rough=.24, coat=.9), mat('in', (.36, .020, .013), rough=.25, coat=.9)); sheet('ash', heap(1.04, .52, seed=4, z0=.66), 40, 110, mat('ash', **ASH)); m, C = BLOOM()
    for x, y, z, s in ((-.30, -.46, 1.03, .24), (.22, -.62, .92, .21), (.02, -.12, 1.17, .23), (.52, -.24, .98, .19)): flower((x, y, z), (.62 + R.uniform(-.2, .2), R.uniform(-.25, .25), R.uniform(0, 6)), s, m, C, R)
    wood = mat('twig', (.045, .026, .020), (.12, .072, .050), rough=.8, bump=.5, fine=40); tw = spline([(1.70, -.50, .02), (1.28, -.10, .62), (1.02, .14, 1.30), (.62, .30, 1.86), (.12, .42, 2.22)], 60); tube('twig', tw, lambda t: lerp(.062, .020, t), wood)
    for a, b in ((.40, (.30, .02, 1.42 - .1)), (.62, (1.30, .30, 2.02)), (.78, (.18, .20, 1.72))): p = tw[int(a * 60)]; q = V(b); tube('side', spline([p, (p + q) / 2 + V((0, 0, .06)), q], 14), lambda t: lerp(.026, .012, t), wood)
    for i, (x, y, z) in enumerate([(.12, .36, 2.24), (.42, .26, 2.06), (.70, .18, 1.90), (.90, .10, 1.62), (1.30, .22, 2.04), (1.08, .12, 1.98), (.30, -.04, 1.36), (.22, .10, 1.74), (1.14, -.02, 1.12), (.52, .20, 1.60), (1.36, -.16, .84), (-.10, .34, 2.10), (.66, .04, 1.36)]): flower((x, y - .08, z), (1.05 + R.uniform(-.55, .45), R.uniform(-.6, .6), R.uniform(0, 6)), R.uniform(.25, .31), m, C, R)
    return dict(el=20, az=-8, back=.30)
def taka():
    """the hawk that flies in the game, its wings raised"""
    js = "import('" + ROOT + "/js/castle/dogu.js').then(m => { const s = m.hawk(); process.stdout.write(JSON.stringify([s.P, s.C, s.J, s.F, s.I])); })"; P, C, J, F, I = json.loads(subprocess.check_output(['node', '-e', js], text=True)); up, bend, tail = .86, -.40, 1.8; Q, T, B = [], [], []
    spin = lambda x, y, a: (x * cos(a) - y * sin(a), x * sin(a) + y * cos(a))
    for i in range(len(P) // 3):
        x, y, z = P[i * 3:i * 3 + 3]; part, far, t, u = J[i * 4:i * 4 + 4]; seed, bars, kind = F[i * 3:i * 3 + 3]; c = list(C[i * 3:i * 3 + 3]); w = c
        if abs(abs(part) - 1) < .1:
            g = 1 if part > 0 else -1; x *= g; hand = smooth(.20, .31, far); a, b = spin(x - .29, y - .016, bend * hand); x, y = a + .29, b + .016; a, b = spin(x - .045, y - .014, up); x, y = (a + .045) * g, b + .014
        elif abs(part - 2) < .1 and kind < 1.5: a, b = spin(x, z + .168, far * (tail - 1)); x, z = a, b - .168
        if round(kind) in (1, 4):
            w = [lerp(a, b, .5 + .5 * sin(seed)) for a, b in zip((.42, .36, .28), (.33, .26, .18))]
            if bars > .5: k = abs((t * bars + .11 * sin(seed * 2.4)) % 1 - .5); d = smooth(.33, .27, k) * smooth(.02, .2, t); c = [v * lerp(1, .36, d) for v in c]; w = [v * lerp(1, .34, d) for v in w]
            e = smooth(.62, 1, abs(u)) * .42 + .5 * smooth(.93, 1, t); c = [lerp(v, w, e) for v, w in zip(c, (.15, .112, .08))]
        Q.append((x * 3, -z * 3, y * 3)); k = .92 if c[1] > .25 else 0; T.append([v * (k or q) for v, q in zip(c, (2.5, 2.0, 1.6))]); B.append(w if round(kind) in (1, 4) else T[-1])
    G = []
    for i in range(0, len(I), 3):   # the upper side of every feather is its front
        a, b, c = I[i:i + 3]; ux, uz, vx, vz = P[b * 3] - P[a * 3], P[b * 3 + 2] - P[a * 3 + 2], P[c * 3] - P[a * 3], P[c * 3 + 2] - P[a * 3 + 2]; G.append((a, c, b) if round(F[a * 3 + 2]) in (1, 4) and uz * vx - ux * vz < 0 else (a, b, c))
    o = put('hawk', Q, G, mat('feather', (0, 0, 0), rough=.62, attr='under', sheen=.15, bump=.12, fine=50), tint=T, under=B); o.matrix_world = Matrix.Rotation(radians(-48), 4, 'Z') @ Matrix.Rotation(radians(-22), 4, 'X') @ Matrix.Rotation(radians(10), 4, 'Y'); return dict(el=14, az=0, back=.28)

# ---------------------------------------------------------------- what goes into them
def wara():
    R = random.Random(2); parts = []
    for i in range(420):
        a, r = R.uniform(0, tau), .34 * sqrt(R.random()); s = R.uniform(.9, 1.1); f = lambda t, a=a, r=r, s=s: V((cos(a) * r * (1 + 1.5 * abs(t) ** 1.7) * 1.05, t * 1.9 * s, sin(a) * r * (1 + 1.25 * abs(t) ** 1.7))); w = R.uniform(-.05, .05); L = [f(t) + V((w * t * t, 0, .04 * nz(i, t * 2))) for t in (-1, -.7, -.4, -.15, .12, .4, .7, 1)]; g = R.uniform(.62, 1.15); parts.append((*sweep(L, R.uniform(.014, .021), 5), (.60 * g, .42 * g ** 1.1, .155 * g ** 1.5)))
    for i in range(26):   # ears still on some of them
        a = R.uniform(0, tau); r = .34; b = V((cos(a) * r * 2.3, 1.75, sin(a) * r * 2.0)); parts.append((*sweep([b, b + V((cos(a) * .12, .34, sin(a) * .10)), b + V((cos(a) * .34, .56, sin(a) * .20 - .10))], .030, 5), (.72, .50, .17)))
    many('straw', parts, mat('straw', (0, 0, 0), rough=.55, attr=True, bump=.2)); S = mat('tie', **STRAW)
    for y in (-.10, .0, .10): rope('tie', [V((cos(a) * .40, y + .02 * sin(a * 2), sin(a) * .40)) for a in [k / 60 * tau for k in range(60)]], .062, S, 4, 2, True)
    rope('end', spline([(.12, -.05, .42), (.32, -.22, .58), (.58, -.52, .50), (.70, -.74, .34)], 24), .055, S, 4, 2); bpy.context.view_layer.update(); E = Matrix.Rotation(radians(-52), 4, 'Z')
    for o in list(bpy.context.collection.objects): o.matrix_world = E @ o.matrix_world
    return dict(el=30, az=0)
def himo():
    """a coil of cord, plaited of white hemp and red"""
    W, C = mat('hemp', (.56, .46, .31), (.76, .66, .49), rough=.86, scale=10, bump=.45, fine=80), mat('red', **RED); L = []
    for k in range(5 * 60): a = k / 60 * tau; q = k / 300; L.append(V((cos(a) * (1.02 + .10 * sin(q * 17)), sin(a) * (1.02 + .10 * sin(q * 17)), .12 + q * .52 + .05 * sin(a * 3 + q * 9))))
    L += spline([L[-1], (1.12, .42, .62), (.86, .98, .60), (.20, 1.22, .55)], 30)[1:]; rope('coil', L, .105, W, 2.6, 3, n=12)
    for a in (-.9, .4 + pi * .62): c, s = cos(a), sin(a); rope('tie', [V((c * (1.02 + cos(b) * .30), s * (1.02 + cos(b) * .30), .40 + sin(b) * .40)) for b in [k / 40 * tau for k in range(40)]], .060, C, 5, 3, True); rope('tail', spline([(c * 1.30, s * 1.30, .50), (c * 1.52, s * 1.52, .30), (c * 1.70 - s * .2, s * 1.70 + c * .2, .06)], 20), .052, C, 5, 3); rope('tail', spline([(c * 1.30, s * 1.30, .44), (c * 1.48 + s * .16, s * 1.48 - c * .16, .24), (c * 1.60 + s * .34, s * 1.60 - c * .34, .05)], 20), .052, C, 5, 3)
    return dict(el=38, az=-12)
def crystal(M, loc, rot, r, h, R):
    n = 6; a0 = R.uniform(0, 1); f = [R.uniform(.80, 1.16) for _ in range(n)]; P = [(r * f[k] * .96 * cos(a0 + k * tau / n), r * f[k] * .96 * sin(a0 + k * tau / n), 0) for k in range(n)] + [(r * f[k] * cos(a0 + k * tau / n), r * f[k] * sin(a0 + k * tau / n), h * (1 + .10 * R.uniform(-1, 1))) for k in range(n)] + [(r * .16, r * .06, h + r * 1.35)]
    F = [tuple(range(n))[::-1]] + [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [(n + k, n + (k + 1) % n, 2 * n) for k in range(n)]; o = put('crystal', P, F, M, soft=False); b = o.modifiers.new('edge', 'BEVEL'); b.width = r * .03; b.segments = 2; return at(o, loc, rot)
def suisho():
    R = random.Random(6); M = mat('quartz', (.90, .95, 1.0), rough=.015, trans=1, ior=1.55, spec=.8); K = mat('rock', (.085, .080, .078), (.24, .22, .20), rough=.9, scale=3, bump=.8, fine=12); ball('rock', .92, K, (0, 0, .02), (1.35, 1.0, .42), .32, 3)
    for x, y, a, b, r, h in ((0, 0, .06, -.04, .34, 1.62), (-.46, .06, -.05, -.42, .25, 1.05), (.45, .02, .02, .40, .27, 1.16), (.20, -.38, .44, .20, .19, .72), (-.24, -.36, .42, -.24, .17, .62), (.82, .06, .10, .74, .16, .60), (-.84, -.02, .04, -.80, .17, .58), (.52, -.40, .60, .58, .12, .40), (-.56, -.40, .55, -.60, .11, .36)): crystal(M, (x, y, .20), (a, b, 0), r, h, R)
    return dict(el=14, az=-12, back=2.4)
def cloth(M, w, z=0, seed=0, folds=1.0):
    def f(u, v): x, y = (u - .5) * w, (v - .5) * w; d = sqrt(x * x + y * y); a = math.atan2(y, x); return V((x * (1 - .06 * folds * abs(sin(a * 2)) * d / w), y, z + folds * (.10 * smooth(.6, 1.5, d) * (.5 + .5 * sin(a * 7 + 2.2 * nz(x, y, seed))) + .07 * nz(x * 1.6 + seed, y * 1.6) * smooth(.3, 1.2, d))))
    return sheet('cloth', f, 120, 120, M, .02)
def tama():
    cloth(mat('ai', (.012, .022, .080), (.020, .038, .120), rough=.9, scale=40, bump=.30, fine=130, spec=.2), 3.0, seed=2, folds=1.5); ball('ball', .92, mat('glass', (.93, .97, 1.0), rough=.004, trans=1, ior=1.52, spec=.8), (0, 0, .97), n=6); lathe('ring', [(.42, .02), (.50, .10), (.60, .12), (.64, .06), (.62, 0)], mat('gold', **BRASS), 90); return dict(el=20, az=-10, back=.7)
def rosoku():
    """a tall candle, wider at the top, painted with a wave of red, on its iron pricket"""
    W, C, B = mat('wax', (.84, .75, .58), (.92, .86, .72), rough=.42, scale=3, sss=.10, coat=.2), mat('shu', (.48, .028, .016), rough=.40, sss=.02), mat('iron', **IRON); r = lambda t: lerp(.30, .46, t ** 1.8) - .10 * exp_(-((t - .02) / .10) ** 2); R = [(.001, 0)] + [(r(k / 40), 3.0 * k / 40) for k in range(41)] + [(.42, 3.05), (.26, 3.03), (.10, 2.99), (.001, 2.98)]
    lathe('candle', R, W, 80)
    for i in range(3): sheet('wave', lambda u, v, i=i: (lambda a, z: V((cos(a) * (r(z / 3.0) + .006), sin(a) * (r(z / 3.0) + .006), z)))(u * tau, .72 + i * .28 + .20 * sin(u * tau * 3 + i * 1.9) + (v - .5) * lerp(.10, .15, .5 + .5 * sin(u * tau * 3 + 1 + i))), 140, 6, C)
    tube('wick', spline([(0, 0, 2.95), (0, 0, 3.14), (.03, 0, 3.24)], 8), .035, mat('wick', (.012, .010, .010), rough=.9)); flame((.03, 0, 3.18), 1.05, .9); lathe('dish', [(.001, -.08), (.78, -.08), (.86, -.02), (.88, .05), (.84, .05), (.80, .0), (.001, -.01)], B, 90); lathe('foot', [(.10, -.10), (.12, -.34), (.30, -.52), (.62, -.62), (.64, -.68), (.001, -.68)], B, 80); return dict(el=12, az=-10, key=.9)
exp_ = math.exp
def wakka():
    """two rings, one hung within the other, that keep a flame upright"""
    B, G = mat('iron', **IRON), mat('gold', **BRASS); W = mat('wax', (.86, .78, .62), rough=.45, sss=.08)
    def ring(r, w, t, E, M):
        o = lathe('ring', [(r - t, -w), (r + t, -w), (r + t + .015, -w * .6), (r + t + .015, w * .6), (r + t, w), (r - t, w), (r - t, -w)], M, 110); o.matrix_world = E; return o
    E = Matrix.Rotation(radians(28), 4, 'Z') @ Matrix.Rotation(radians(90), 4, 'X'); ring(1.22, .15, .045, E, B); E2 = E @ Matrix.Rotation(radians(48), 4, 'Y'); ring(.96, .13, .040, E2, G)
    for M4, r0, r1, m in ((E, .96, 1.32, G), (E2 @ Matrix.Rotation(pi / 2, 4, 'Z'), .40, 1.02, B)):
        for s in (-1, 1): o = tube('pin', [(0, s * r0, 0), (0, s * r1, 0)], .040, m, 14); o.matrix_world = M4; o = ball('knob', .085, m); o.matrix_world = M4 @ Matrix.Translation((0, s * r1, 0)) @ Matrix.Diagonal((.085, .085, .085, 1)) if False else M4 @ Matrix.Translation((0, s * r1, 0))
    lathe('cup', [(.001, -.42), (.30, -.42), (.38, -.34), (.41, -.06), (.44, -.04), (.40, .0), (.36, -.06), (.33, -.30), (.001, -.34)], B, 70); at(lathe('stub', [(.001, -.34), (.19, -.34), (.20, .16), (.15, .19), (.03, .16)], W, 50)); tube('wick', [(0, 0, .15), (0, 0, .26), (.02, 0, .32)], .022, mat('wick', (.012, .010, .010), rough=.9)); return dict(el=16, az=-6)
def kibi():
    """a hemp bag of millet, open"""
    R = random.Random(7); S = mat('sack', (.33, .235, .13), (.50, .385, .235), rough=.94, scale=5, bump=.8, fine=95); f = lambda a, z: (1.02 - .30 * smooth(.95, 1.72, z) + .16 * smooth(1.72, 2.0, z) - .20 * smooth(.35, 0, z)) * (1 + .055 * sin(a * 9 + 3 * nz(cos(a), sin(a), 1)) * smooth(.7, 1.6, z) + .06 * nz(cos(a) * 1.4, sin(a) * 1.4, z * 1.5))
    sheet('sack', lambda u, v: (lambda a, z: V((cos(a) * f(a, z), sin(a) * f(a, z) * .92, z + .05 * sin(a * 5 + 1) * smooth(1.6, 2, z))))(v * tau, u * 2.0), 70, 160, S, .035); lathe('floor', [(.001, .02), (.84, .02)], S)
    g = (.86, .60, .15); col = lambda q: (lambda k: (g[0] * k, g[1] * k ** 1.15, g[2] * k ** 1.7))(q.uniform(.70, 1.10)); M = mat('millet', (0, 0, 0), rough=.45, attr=True, coat=.15); pts = []
    for _ in range(5200): a, r = R.uniform(0, tau), .67 * sqrt(R.random()); pts.append((r * cos(a), r * sin(a) * .92, 1.74 + .46 * (1 - (r / .67) ** 1.5) + R.uniform(-.03, .02)))
    for _ in range(900): x = R.gauss(.55, .34); pts.append((x, -1.12 + R.gauss(0, .17), max(.03, .16 - .55 * abs(x - .55) * R.random())))
    grains('millet', pts, .036, M, n=2, col=col); rope('cord', spline([(cos(a) * .80, sin(a) * .74, 1.66 + .03 * sin(3 * a)) for a in [k / 12 * tau for k in range(12)]], 120, True), .045, mat('red', **RED), 5, 3, True); return dict(el=30, az=-10)
def kona():
    """a box measure of new flour"""
    M = mat('hinoki', (.50, .315, .155), (.70, .48, .27), rough=.58, scale=2.6, bump=.25, fine=8, stretch=(1, 9, 9), contrast=.3); t, w, h = .11, 1.05, .95
    for k in range(4):
        E = Matrix.Rotation(k * pi / 2, 4, 'Z'); bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.data.materials.append(M); L = 2 * w if k % 2 else 2 * w - 2 * t; o.matrix_world = E @ Matrix.Translation((0, -w + t / 2, h / 2)) @ Matrix.Diagonal((L, t, h, 1)); b = o.modifiers.new('b', 'BEVEL'); b.width = .014; b.segments = 2
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.data.materials.append(M); at(o, (0, 0, .05), s=(2 * w - .02, 2 * w - .02, .1)); K = mat('flour', (.80, .72, .56), (.90, .84, .70), rough=.97, scale=10, bump=.5, fine=42, sss=.03); q = w - t
    def f(u, v): x, y = (u * 2 - 1), (v * 2 - 1); d = min(1, sqrt(x * x + y * y)); return V((x * q, y * q, h * .86 + .78 * (1 - d ** 1.25) * (1 + .12 * nz(x * 3, y * 3)) + .022 * nz(x * 12, y * 12, 4)))
    sheet('flour', f, 110, 110, K); return dict(el=30, az=-32)
def shoseki():
    """a paper packet of saltpetre, unfolded"""
    R = random.Random(9); W = mat('washi', **WASHI); s = 1.55
    def f(u, v): x, y = (u * 2 - 1) * s, (v * 2 - 1) * s; k = max(abs(x), abs(y)) / s; c = .5 + .5 * cos((abs(abs(x) - abs(y))) * 3); fold = .012 * (abs(((x + y) * 1.3) % 1 - .5) + abs(((x - y) * 1.3) % 1 - .5)) * 4; return V((x * (1 - .14 * k ** 3), y * (1 - .14 * k ** 3), .62 * smooth(.42, 1.0, k) * lerp(.62, 1.12, c) + fold + .02 * nz(x * 3, y * 3)))
    at(sheet('paper', f, 90, 90, W, .012), rot=(0, 0, .5)); M = mat('salt', (.86, .90, .95), rough=.12, trans=.75, ior=1.5, spec=.7)
    for i in range(170): a, r = R.uniform(0, tau), .74 * sqrt(R.random()); z = .06 + .52 * (1 - (r / .78) ** 1.4) * R.uniform(.72, 1); crystal(M, (r * cos(a), r * sin(a), z), (R.uniform(-1.5, 1.5), R.uniform(-1.5, 1.5), R.uniform(0, 6)), R.uniform(.035, .075), R.uniform(.12, .30), R)
    sheet('bed', heap(.80, .42, seed=2, z0=.03), 24, 70, mat('fine', (.80, .82, .84), (.92, .93, .94), rough=.6, scale=20, bump=.6, fine=50, sss=.03)); return dict(el=34, az=-10, back=.30)
def kami():
    """eleven sheets of paper, a little apart, held by a red and white cord"""
    R = random.Random(12)
    for i in range(11):
        k = i / 10; t = R.uniform(.93, 1.05); M = mat('washi%d' % i, (.70 * t, .62 * t, .48 * t), (.86 * t, .79 * t, .66 * t), rough=.93, scale=4 + i * .3, bump=.28, fine=22); se = i * 3.7
        def f(u, v, k=k, se=se): x, y = (u - .5) * 2.0, (v - .5) * 2.9; e = .014; return V((x * (1 + e * nz(se, y * 6)), y * (1 + e * nz(x * 6, se)), .05 * k * 9 + .018 * nz(x * 1.7 + se, y * 1.4) + (.34 * k + .05) * smooth(.55, 1.5, x + y * .55) ** 2))
        at(sheet('leaf', f, 40, 56, M, .010), (.012 * R.uniform(-1, 1), 0, 0), (0, 0, lerp(-.30, .26, k)))
    for s, c in ((-.05, (.56, .036, .020)), (.05, (.86, .82, .74))): m = mat('mizuhiki%s' % s, c, rough=.45, coat=.2); L = [(-1.06, -.30 + s, .24), (-1.02, -.30 + s, .50), (0, -.30 + s, .52), (1.02, -.30 + s, .50), (1.06, -.30 + s, .22)]; tube('mizuhiki', spline(L, 40), .030, m, 10); tube('knot', spline([(-.04, -.32 + s, .55), (.34, -.02 + s, .72), (.52, -.34 + s, .70), (.02, -.34 + s, .60), (-.50, -.36 + s, .70), (-.36, -.02 + s, .72), (0, -.30 + s, .57), (.40, -.86 + s, .58)], 90), .030, m, 10)
    return dict(el=42, az=-20, back=.25)
def usu():
    """the old mortar, split from lip to foot"""
    M, I = mat('keyaki', **WOOD), mat('heart', (.40, .24, .115), (.58, .38, .20), rough=.7, scale=3, bump=.5, fine=9, stretch=(8, 8, .8)); out = [(.001, 0), (.92, 0), (.98, .05), (.97, .30), (.84, .66), (.72, .92), (.76, 1.12), (.96, 1.42), (1.06, 1.80), (1.07, 2.12), (1.03, 2.18), (.86, 2.18), (.80, 2.10), (.66, 1.76), (.40, 1.50), (.001, 1.42)]; n = 220; P, F, K = [], [], []; R = []
    for (a, b), (c, d) in zip(out, out[1:]): R += [(lerp(a, c, k / 6), lerp(b, d, k / 6)) for k in range(6)]
    R.append(out[-1]); g0 = -1.32; m = len(R)
    for i, (r, z) in enumerate(R):
        wide = lerp(.035, .19, smooth(.1, 2.1, z)); mid = g0 + .16 * nz(z * 2.4, 5) + .07 * nz(z * 9, 2); J = [mid + wide + (tau - 2 * wide) * k / (n - 1) for k in range(n)]
        for a in J: q = r * (1 + .025 * nz(cos(a) * 2, sin(a) * 2, z * 1.2)); P.append((q * cos(a), q * sin(a), z + .03 * nz(cos(a) * 3, sin(a) * 3, 3) * (z > 2)))
        if i:
            for k in range(n - 1): F.append(((i - 1) * n + k, (i - 1) * n + k + 1, i * n + k + 1, i * n + k)); K.append(0 if i < m - 6 * 5 else 1)
    for e in (0, n - 1): b = [i * n + e for i in range(m)]; F += [(b[i], b[i + 1], b[m - 1 - 0]) for i in range(m - 2)]; K += [1] * (m - 2)
    put('mortar', P, F, [M, I], idx=K); R = random.Random(3)
    for k in range(9): a = g0 + R.uniform(-.5, .5); o = tube('chip', [(0, 0, 0), (R.uniform(.10, .26), .02, .02), (R.uniform(.28, .44), R.uniform(-.05, .05), 0)], lambda t: .045 * (1 - .75 * abs(t * 2 - 1)), I, 5, flat=.4); at(o, (cos(a) * R.uniform(1.15, 1.55), sin(a) * R.uniform(1.15, 1.5), .03), (0, 0, R.uniform(0, 6)))
    return dict(el=24, az=0)
def moe():
    """ash from the mortar's fire, still alight underneath"""
    R = random.Random(13); bowl(1.15, .92, mat('clay', (.060, .040, .030), (.150, .095, .062), rough=.55, scale=4, bump=.35, fine=22, coat=.25), mat('in', (.10, .07, .05), rough=.8), foot=.50, lip=.07); sheet('ash', heap(1.02, .44, seed=9, z0=.72, wob=.3), 50, 120, mat('ash', **ASH)); m = bpy.data.materials.new('ember'); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); t, r = N.new('ShaderNodeTexNoise'), N.new('ShaderNodeValToRGB'); t.inputs['Scale'].default_value = 7; E = r.color_ramp; E.elements[0].position = .42; E.elements[0].color = (0, 0, 0, 1); E.elements[1].position = .66; E.elements[1].color = (1, .145, .010, 1); L.new(t.outputs['Fac'], r.inputs['Fac']); L.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 3.2; b.inputs['Base Color'].default_value = (.018, .014, .013, 1); b.inputs['Roughness'].default_value = .9
    for x, y, z, s in ((-.20, -.34, 1.02, .20), (.18, -.46, .96, .17), (.10, -.10, 1.13, .19), (-.46, -.16, .98, .15), (.48, -.18, .95, .15), (-.06, -.62, .88, .12)): ball('ember', s, m, (x, y, z), (1.25, .9, .72), .55, x * 9, 4)
    for x, y, z, q in ((.36, .16, 1.06, .7), (-.34, .20, 1.05, 2.3)): at(tube('char', [(-.34, 0, 0), (0, .02, .02), (.34, 0, 0)], .085, mat('char', (.010, .009, .009), (.035, .030, .028), rough=.85, bump=.8, fine=30), 9), (x, y, z), (.1, .15, q))
    l = bpy.data.lights.new('ember', 'POINT'); l.energy = 9; l.color = (1, .34, .08); l.shadow_soft_size = .3; j = bpy.data.objects.new('ember', l); j.location = (0, -.30, 1.30); bpy.context.collection.objects.link(j); return dict(el=30, az=-10)
def tekko():
    """the hawker's guard for hand and forearm: deerskin with dots of lacquer"""
    M, E, C = mat('deer', (.24, .105, .042), (.40, .20, .088), rough=.72, scale=4, bump=.45, fine=48, dots=9), mat('edge', (.050, .022, .048), (.090, .040, .082), rough=.6, scale=20, bump=.4, fine=90), mat('cord', (.17, .050, .150), (.26, .085, .22), rough=.65, scale=20, bump=.4, fine=90)
    def f(u, v, k=1.0):   # u from the elbow to the knuckles; v round the arm. Past the wrist only the back of the hand is covered, to a point
        y = lerp(-1.75, 1.55, u); hand = smooth(.62, 1, u); r = lerp(.80, .50, smooth(0, .66, u)) + .10 * smooth(.60, .84, u); half = lerp(2.55, .16, hand ** .85); a = pi / 2 + (v * 2 - 1) * half; return V((cos(a) * r * 1.08 * k, y, sin(a) * r * lerp(1, .55, hand) * k + .02 * nz(cos(a) * 2, y * 2)))
    sheet('guard', f, 90, 80, M, .055); rim = [f(1 - k / 60, 0, 1.02) for k in range(61)][::-1] + [f(1, k / 6, 1.02) for k in range(1, 7)] + [f(1 - k / 60, 1, 1.02) for k in range(1, 61)]; tube('edge', rim, .040, E, 8); tube('cuff', [f(0, k / 50, 1.02) for k in range(51)], .046, E, 8)
    for u in (.10, .13, .52, .55): tube('stitch', [f(u, k / 60, 1.045) for k in range(61)], .014, mat('thread', (.80, .68, .44), rough=.6), 6)
    tip = f(1, .5, 1.0); rope('ring', spline([tip, tip + V((-.17, .22, -.04)), tip + V((0, .42, -.10)), tip + V((.17, .22, -.04)), tip], 40), .038, C, 6, 3)
    for u, s in ((.30, 1), (.44, 1)): p = f(u, .02, 1.02); rope('tie', spline([p, p + V((.30, -.12, -.10)), p + V((.56, -.40, -.02)), p + V((.80, -.42, -.20)), p + V((.98, -.74, -.26))], 40), .044, C, 6, 3)
    E4 = Matrix.Rotation(radians(-38), 4, 'Z') @ Matrix.Rotation(radians(16), 4, 'X') @ Matrix.Rotation(radians(-8), 4, 'Y')
    for o in list(bpy.context.collection.objects): o.matrix_world = E4 @ o.matrix_world
    return dict(el=36, az=0)
def suzu():
    """the bell a hawk wears, on its red cord"""
    G, K = mat('brass', **BRASS), mat('dark', (.02, .014, .010), rough=.8); n = 560; P, F = [], []; H = 320
    for i in range(H + 1):
        t = i / H * pi; r, z = sin(t), -cos(t)
        for k in range(n): a = k / n * tau; P.append((r * cos(a), r * sin(a), z * .96))
        if i:
            for k in range(n):
                j = (k + 1) % n; A = (k + .5) / n * tau; Z = -cos((i - .5) / H * pi); X, Y = sin((i - .5) / H * pi) * cos(A), sin((i - .5) / H * pi) * sin(A); slit = Z < -.02 and abs(X) < .055 or (X * X + (Z + .06) ** 2 < .036 and Y < 0) or (X * X + (Z + .06) ** 2 < .036 and Y > 0)
                if not slit: F.append(((i - 1) * n + k, (i - 1) * n + j, i * n + j, i * n + k))
    o = put('bell', P, F, G); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .07; q.offset = -1; b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 2; b.limit_method = 'ANGLE'; at(lathe('belt', [(1.0, -.05), (1.045, -.035), (1.045, .035), (1.0, .05)], G, 120), (0, 0, .10)); ball('clapper', .24, K, (.05, -.1, -.52)); at(tube('eye', [(cos(a) * .19, 0, sin(a) * .19) for a in [k / 40 * tau for k in range(40)]], .058, G, 12, True), (0, 0, 1.10), (0, 0, .5)); C = mat('red', **RED)
    rope('cord', spline([(.02, .30, .66), (.02, .10, 1.10), (.0, -.08, 1.34), (-.18, -.10, 1.62), (-.10, 0, 2.02), (.24, .06, 2.06), (.34, 0, 1.70), (.06, -.12, 1.42), (.46, -.18, 1.24), (.92, -.26, .92), (1.22, -.32, .36)], 150), .074, C, 4.2, 3); rope('cord', spline([(.0, -.10, 1.36), (-.40, -.20, 1.30), (-.86, -.30, 1.02), (-1.14, -.36, .52)], 60), .074, C, 4.2, 3)
    for p, d in (((1.22, -.32, .36), (.10, -.04, -1)), ((-1.14, -.36, .52), (-.10, -.04, -1))): R = random.Random(1); many('tassel', [sweep([V(p), V(p) + V(d) * .22 + V((R.gauss(0, .05), R.gauss(0, .05), 0)), V(p) + V(d) * .52 + V((R.gauss(0, .085), R.gauss(0, .085), 0))], .016, 5) for _ in range(60)], C); at(ball('knot', .115, C, wob=.1), p)
    return dict(el=8, az=-14)
radians = math.radians

# ---------------------------------------------------------------- the table they stand on
def shoot(name):
    for d in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for q in list(d): d.remove(q)
    random.seed(1); o = globals()[name](); S = bpy.context.scene; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); az, el = radians(o['az']), radians(o['el'])
    back = V((sin(az) * cos(el), -cos(az) * cos(el), sin(el))); rot = back.to_track_quat('Z', 'Y'); X, Y = rot @ V((1, 0, 0)), rot @ V((0, 1, 0)); pts = []
    for q in S.objects:
        if q.type == 'MESH': e = q.evaluated_get(dg); pts += [q.matrix_world @ v.co for v in e.data.vertices]
    x = [p.dot(X) for p in pts]; y = [p.dot(Y) for p in pts]; w = max(max(x) - min(x), max(y) - min(y)); c = X * (max(x) + min(x)) / 2 + Y * (max(y) + min(y)) / 2; cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = w * 1.035; k = bpy.data.objects.new('cam', cam); k.matrix_world = Matrix.Translation(c + back * 40) @ rot.to_matrix().to_4x4(); S.collection.objects.link(k); S.camera = k
    def area(d, size, energy, col): l = bpy.data.lights.new('a', 'AREA'); l.size = size * w; l.energy = energy * w * w; l.color = col; j = bpy.data.objects.new('a', l); v = (X * d[0] + Y * d[1] + back * d[2]).normalized(); j.matrix_world = Matrix.Translation(c + v * w * 1.9) @ v.to_track_quat('Z', 'Y').to_matrix().to_4x4(); S.collection.objects.link(j)
    g = o.get('key', 1.0); area((-.72, .80, .62), .85, 96 * g, (1, .93, .82)); area((.95, .55, -.60), .55, 120 * o.get('back', 1), (.80, .90, 1)); area((.55, -.30, .85), 1.5, 17 * g, (.72, .80, 1))
    W = S.world or bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; N, L = W.node_tree.nodes, W.node_tree.links; N.clear(); u = N.new('ShaderNodeOutputWorld'); b = N.new('ShaderNodeBackground'); t = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.020, .017, .016, 1); r.color_ramp.elements[1].color = (.34, .38, .46, 1); r.color_ramp.elements[0].position = .30; r.color_ramp.elements[1].position = .98; m = N.new('ShaderNodeMath'); m.operation = 'MULTIPLY_ADD'; m.inputs[1].default_value = .5; m.inputs[2].default_value = .5; L.new(t.outputs['Generated'], s.inputs[0]); L.new(s.outputs['Z'], m.inputs[0]); L.new(m.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs[0]); L.new(b.outputs[0], u.inputs[0]); b.inputs[1].default_value = .8
    R = S.render; R.engine = 'CYCLES'; C = S.cycles; C.samples = SPP; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.max_bounces = 10; C.transmission_bounces = 10; C.sample_clamp_indirect = 6; C.film_exposure = 1; R.film_transparent = True; R.resolution_x = R.resolution_y = PX; R.resolution_percentage = 100; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.look = 'None'; S.view_settings.exposure = -.15; R.image_settings.file_format = 'WEBP'; R.image_settings.color_mode = 'RGBA'; R.image_settings.quality = 88
    try: bpy.context.preferences.addons['cycles'].preferences.compute_device_type = 'METAL'; P = bpy.context.preferences.addons['cycles'].preferences; P.get_devices(); [setattr(d, 'use', d.type != 'CPU') for d in P.devices]; C.device = 'GPU'
    except Exception as e: print('on the processor:', e)
    R.filepath = os.path.join(os.path.abspath(OUT), name + '.webp'); bpy.ops.render.render(write_still=True); print('drew', name, os.path.getsize(R.filepath))
ALL = 'waraji tomegane gando dango hanabi hai taka wara himo suisho tama rosoku wakka kibi kona shoseki kami usu moe tekko suzu'.split()
os.makedirs(OUT, exist_ok=True)
for k in NAMES or ALL: shoot(k)
