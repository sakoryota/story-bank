"""Build every model, bake vertex AO, quantise, write <out>/models.bin.gz + models.json.
usage: python pack.py <outdir> <ao.dylib> [--rooms] [name ...]   (with names, only those models are rebuilt inside the existing files;
--rooms builds what is only needed indoors into rooms.bin.gz + rooms.json, fetched when somebody first goes for a walk)"""
import sys, json, gzip, time, importlib, os, ctypes, subprocess, numpy as np
from concurrent.futures import ProcessPoolExecutor
from jp import *
ROOMS = '--rooms' in sys.argv; FILE = 'rooms' if ROOMS else 'models'
MODS = [x for x in (('models_rooms', 'models_goods', 'models_wares') if ROOMS else ('models_town', 'models_castle', 'models_people', 'models_ships', 'models_props', 'models_yard', 'models_cargo', 'models_quarter', 'models_shows', 'models_market', 'models_minato', 'models_yashiro')) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), x + '.py'))]
TILE_AT = {k: i for i, k in enumerate(TILE)}
def registry():
    R = {}
    for x in MODS: M = importlib.import_module(x).MODELS; twice = [k for k in M if k in R and R[k] is not M[k]]; assert not twice, f'{x}: a model of that name is already there: {twice}'; R.update(M)
    return R
def weld(P, N, U, M, T):
    """drop unused and duplicate vertices. The last column of U is a number on a face (shade), and no two of those are the same"""
    key = np.concatenate([np.round(P * 500).astype(np.int64), np.round(N * 60).astype(np.int64), np.round(U * np.where(np.isin(M[:, :1].astype(int), FACES) & (np.arange(U.shape[1]) > 1), 32767, 512)).astype(np.int64), M.astype(np.int64)], 1)
    used = np.unique(T); k = np.ascontiguousarray(key[used]).view([('', np.int64)] * key.shape[1]).ravel(); _, first, inv = np.unique(k, return_index=True, return_inverse=True)
    mp = np.zeros(len(P), int); mp[used] = inv.ravel(); s = used[first]; return P[s], N[s], U[s], M[s], mp[T]
def strand(P, N, U, T):
    """the way v runs over the surface at each vertex, as an angle from the horizontal, in a signed byte"""
    a, b, c = T.T; e1, e2 = P[b] - P[a], P[c] - P[a]; d1, d2 = U[b] - U[a], U[c] - U[a]; det = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; t = (e2 * d1[:, :1] - e1 * d2[:, :1]) * np.sign(det)[:, None]; S = np.zeros_like(P); [np.add.at(S, i, t) for i in (a, b, c)]
    x = np.stack([N[:, 2], np.zeros(len(N)), -N[:, 0]], 1); l = np.linalg.norm(x, axis=1, keepdims=True); x = np.where(l > 1e-4, x / np.maximum(l, 1e-4), [[1., 0, 0]]); y = np.cross(N, x); return np.round(np.arctan2((S * y).sum(1), (S * x).sum(1)) / np.pi * 127)
ptr = lambda a: a.ctypes.data_as(ctypes.c_void_p)
def ordered(T, nv, g=0):
    """the triangles in the order that suits the graphics card best (mesh.c), run by run of g, the corners numbered as they turn up, and which corner each of those was."""
    from robe import lib; T = np.asarray(T); g = np.broadcast_to(g, len(T)); Q = [T[:0]]
    for k in np.unique(g): u, q = np.unique(T[g == k], return_inverse=True); q = np.ascontiguousarray(q.reshape(-1, 3), np.int32); O = np.zeros(len(q), np.int32); lib('mesh').order(len(q), ptr(q), len(u), ptr(O)); Q.append(u[q[O]])
    T = np.concatenate(Q); u, i = np.unique(T.ravel(), return_index=True); o = u[np.argsort(i)]; mp = np.zeros(nv, int); mp[o] = np.arange(len(o)); return mp[T], o
MESH = (np.int16, 4), (np.int8, 4), (np.uint16, 2), (np.uint8, 4)                                         # position, normal, uv, and layer colour shade flag
def written(P, N, U, M, T):
    """a mesh the way js/castle/models.js reads it (mesh.c): the bytes, and how many corners were told and how many of those lay far back"""
    from robe import lib; A = [np.ascontiguousarray(a).view(t) for a, (t, _) in zip((P, N, U, M), MESH)]; t = np.ascontiguousarray(T, np.int32); out = np.zeros(len(t) * 13 + len(P) * 20 + 16, np.uint8); c = np.zeros(2, np.int32); n = lib('mesh').put(len(t), ptr(t), len(P), *map(ptr, A), ptr(out), ptr(c), ptr(c[1:])); assert n > 0, 'the corners are not numbered as they turn up'; return out[:n].tobytes(), c.tolist()
def read(m, l, buf):
    """the way back, for whoever wants to look at a packed model: positions, normals, uv, layer colour shade flag, triangles"""
    from robe import lib; A = [np.zeros((l['v'], n), t) for t, n in MESH]; T = np.zeros((l['i'] // 3, 3), np.int32); b = np.frombuffer(buf, np.uint8, len(T) + sum(l['c'][:1]) + 3 * l['c'][1] + 20 * l['v'], m['at'] + l['o']); lib('mesh').get(len(T), ptr(T), l['v'], *map(ptr, A), ptr(b), *l['c']); return A[0], A[1], A[2].view(np.float16), A[3], T
def shade(m, dylib, rays, far, ground, person, fur=None):
    """the parts of a model with their AO: the body under its most usual hair, then every way to wear it on that body. The last column of U says where hair runs out (hair.py), and on a face which point of it a corner is (figures.py, head)"""
    lit = lambda M: np.concatenate([M[:, :2], np.where(np.isin(M[:, 1:2], HAIRS), 255 - .60 * (255. - M[:, 2:3]), M[:, 2:3]).astype(M.dtype), M[:, 3:]], 1)      # light finds its way between hairs
    f = lambda t, occl=None: (lambda b: (b[0], b[1], np.concatenate([b[2], (lambda M: M[:, 2:3] / np.where(np.isin(M[:, :1], FACES), 32767., 255.))(t.arrays()[3])], 1), lit(b[3]), b[4]) if person and len(b[0]) else b)(bake_ao([t], dylib, rays, far, ground, occl)[0])
    if fur:                                                                                              # a coat (beasts.py) does not darken the skin it lies on, and its roots, which are in the skin, take the light of its tips
        P, _, _, M, T = m.arrays(); hair = furs(M); b = f(m, (P, T[~hair[T[:, 0]]]))
        if hair.any(): A = b[3][hair, 2].reshape(-1, 8); b[3][hair, 2] = np.repeat(A[:, 4:].max(1), 8)
        return [b]
    if not m.styles: return [f(m)]
    P, _, _, _, T = m.arrays(); on = lambda t, up=False: (lambda a: (np.concatenate([P, a[0]]), np.concatenate([T, a[4][~(up & (a[3][a[4][:, 0], 3] == 125))] + len(P)])))(t.arrays()); return [f(m, on(m.styles[0], True))] + [f(t, on(t)) for t in m.styles]
HAIRS = PI['hair'], PI['accent4']                                                                        # hair, and the mane and tail of a horse
LOOSE = 126, 127, 252                                                                                     # single hairs, and lashes
furs = lambda M: (M[:, 0] == LAYER['cloth']) & (M[:, 1] == PI['accent3'])                                 # locks of fur (beasts.py)
def runs(U, M, T, fur=None):
    """0 solid, 1 solid that thins out into hairs, 2 nothing but single hairs. js/castle/life.js draws 0 and 1 first, then 1 and 2 softly over them"""
    if fur: return furs(M)[T[:, 0]].astype(int)
    if U.shape[1] < 3: return np.zeros(len(T), int)
    return np.where(np.isin(M[T[:, 0], 3], LOOSE), 2, (np.isin(M[:, 1], HAIRS) & (U[:, 2] < .995))[T].any(1))
def pierced(M, T):
    """1 where a surface has holes (letters, leaves) or lets go of the lens that comes too near (hangings): js/castle/models.js draws those by themselves, so that the rest costs one look per pixel"""
    l, f = M[T[:, 0], 0].astype(int), M[T, 3].astype(int); return (np.isin(l, (LAYER['moji'], LAYER['nobori'], LAYER['ha'])) | (l == LAYER['cloth']) & ((f > 0) & (f < 101)).any(1)).astype(int)
def pieces(X, Q):
    """which of the triangles Q hang together, as one number per triangle"""
    lab = np.arange(len(X))
    while True:
        m = lab[Q].min(1); new = lab.copy(); [np.minimum.at(new, Q[:, k], m) for k in range(3)]
        if (new == lab).all(): return lab[Q[:, 0]]
        lab = new[new]
def smooth(X, F, f, n, rounds=10):
    """where two materials meet, the skin made of cells has steps. Those lines are drawn smooth, every point staying on the skin, before triangles are folded away: a step would grow into a thorn as long as a finger. What lies beside the lines follows a little. f: the material of each triangle, n: normals"""
    E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); t = np.tile(np.arange(len(F)), 3); o = np.lexsort((E[:, 1], E[:, 0])); E, t = E[o], t[o]; first = np.flatnonzero(np.r_[True, (E[1:] != E[:-1]).any(1)]); c = f[t]; E = E[first]; L = E[(np.minimum.reduceat(c, first) != np.maximum.reduceat(c, first)) | (np.diff(np.r_[first, len(t)]) == 1)]
    X = X.astype(float); deg = np.bincount(L.ravel(), minlength=len(X)); on = deg == 2; ring = np.zeros(len(X), bool); ring[E[on[E].any(1)]] = True; ring &= deg == 0; all_ = np.bincount(E.ravel(), minlength=len(X))
    def pull(L, k, who, count):
        S = np.zeros_like(X); np.add.at(S, L[:, 0], X[L[:, 1]]); np.add.at(S, L[:, 1], X[L[:, 0]]); d = S[who] / count[who, None] - X[who]; X[who] += k * (d - n[who] * (d * n[who]).sum(1, keepdims=True))
    for r in range(rounds): pull(L, .5, on, deg); pull(L, -.52, on, deg); r % 3 == 2 and pull(E, .4, ring, all_)
    return X.astype(np.float32)
def husked(P, N, U, M, T, limb, cell):
    """one closed skin for each limb, in place of all the layers and locks it is made of (thin.c, husk). A triangle is of one material, the one most of what is round it has"""
    from robe import lib; c = ctypes; out = []; fp = lambda a: a.ctypes.data_as(c.POINTER(c.c_float)); ip = lambda a: a.ctypes.data_as(c.POINTER(c.c_int)); side = np.select([limb == 101, limb == 102, np.isin(limb, (103, 140, 117)), np.isin(limb, (104, 141, 116)), np.isin(limb, (113, 125))], [1, 2, 3, 4, 5], 0)[T[:, 0]] * (not np.isin(limb, (106, 107, 108)).any()); side = np.where((U[T[:, 0], 0] > 7.5) & (M[T[:, 0], 0] == TILE_AT['paint']), 9, side)      # an umbrella (forms.py, paper) needs no other skin: it is one, and since nobody is thought to look from below, the hollow under it would be boarded up
    _, rep, cls = np.unique(np.stack([M[:, 0].astype(int), M[:, 1].astype(int), limb], 1), axis=0, return_index=True, return_inverse=True); cls = cls.ravel()
    for k in np.unique(side):
        t = T[side == k]
        if k == 9: i, j = np.unique(t, return_inverse=True); out.append((P[i].astype(float), N[i], U[i], M[i], j.reshape(-1, 3))); continue
        A = np.ascontiguousarray(P[t].reshape(-1, 9), np.float32); cap = 160000; X, K = np.zeros((cap, 3), np.float32), np.zeros((cap, 3), np.float32); I, F = np.zeros(cap, np.int32), np.zeros((cap * 2, 3), np.int32); nx = c.c_int(); n = lib('thin').husk(len(t), fp(A), c.c_float(cell), cap, fp(X), ip(I), fp(K), ip(F), c.byref(nx)); v = nx.value; w = t[I[:v]]; K = K[:v, :, None]; F = F[:n]
        if not n: continue
        g = np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]); G = np.zeros((v, 3)); [np.add.at(G, F[:, j], g) for j in range(3)]; own = w[np.arange(v), K[:, :, 0].argmax(1)]; q = cls[own]; ao = np.clip((M[w][..., 2] * K[..., 0]).sum(1), 60, 255)
        for _ in range(2): C = np.zeros((v, len(rep)), np.float32); C[np.arange(v), q] = 1.5; [np.add.at(C, (F[:, i], q[F[:, j]]), 1.) for i in range(3) for j in range(3) if i != j]; q = C.argmax(1)
        f = q[F]; f = np.where(f[:, 1] == f[:, 2], f[:, 1], f[:, 0]); X[:v] = smooth(X[:v], F, f, unit(G)); key, inv = np.unique(np.stack([F.ravel(), np.repeat(f, 3)], 1), axis=0, return_inverse=True); i, j = key.T; m = np.where((cls[own[i]] == j)[:, None], M[own[i]], M[rep[j]]).copy(); m[:, 2] = ao[i]; n_ = unit(unit(G) + .6 * unit((N[w] * K).sum(1))); out.append((X[i].astype(float), n_[i], (U[w] * K).sum(1)[i], m, inv.reshape(-1, 3)))
    o = np.cumsum([0] + [len(x[0]) for x in out]); return tuple(np.concatenate(q) for q in zip(*[(x[0], x[1], x[2], x[3], x[4] + o[i]) for i, x in enumerate(out)]))
def buried(P, N, M, T, margin=.03):
    """which triangles are skin that lies well under the clothes. Folded down to a few thousand triangles, the clothes would let it through here and there"""
    skin = np.isin(M[:, 1], [PI['skin'], PI['skinf']]) & np.isin(M[:, 3], (0, 229)); s = np.unique(T[skin[T].all(1)]); c = np.unique(T[(~skin & np.isin(M[:, 0], [TILE_AT['cloth'], TILE_AT['paint']]) & ~np.isin(M[:, 1], HAIRS) & (M[:, 3] < 3))[T].all(1)]); out = np.zeros(len(P), bool)
    if not len(s) or not len(c): return out[T[:, 0]]
    A, n, C = P[s].astype(np.float32), unit(N[s]).astype(np.float32), P[c].astype(np.float32); C = C[(C > A.min(0) - .03).all(1) & (C < A.max(0) + .03).all(1)]; under = np.zeros(len(s), bool)
    for i in range(0, len(s), 200): d = C[None] - A[i:i + 200, None]; r = np.sqrt((d ** 2).sum(-1)); under[i:i + 200] = ((r < .03) & ((d * n[i:i + 200, None]).sum(-1) > .4 * r)).any(1)
    if under.all() or not under.any(): return out[T[:, 0]]
    V = A[~under]; out[s] = under & np.concatenate([np.sqrt(((V[None] - A[i:i + 200, None]) ** 2).sum(-1)).min(1) > margin for i in range(0, len(s), 200)]); return out[T].all(1)
def thinned(ps, target, slim, cell=0., mop=.05, face=1., collar=1., wisp=1.):
    """somebody seen from farther away: the near mesh under its most usual hair, folded down to so many triangles (thin.c). What nobody can see goes first, and cords and straps slimmer than so many metres round. cell: wrap what is left in one skin first, that coarse; wisp: hair must be so many times wider than that, and no tresses hang before the ears: a pixel wide, they would come and go in dots (what grows there is shorter than a tress, and stays)"""
    from robe import lib; c = ctypes; fp = lambda a: np.ascontiguousarray(a, np.float32).ctypes.data_as(c.POINTER(c.c_float)); ip = lambda a: a.ctypes.data_as(c.POINTER(c.c_int))
    P, N, U, M, T = (np.concatenate(q) for q in zip(*[(p[0], p[1], p[2], p[3], np.asarray(p[4]).reshape(-1, 3) + (len(ps[0][0]) if i else 0)) for i, p in enumerate(ps[:2])])); f = M[:, 3].astype(int); inner = (cell > 0) & np.isin(M[:, 0].astype(int), FACES) & (f < 252) & (U[:, 0] > MOUTH[0]) & (U[:, 1] < MOUTH[1]); T = T[~np.isin(f[T[:, 0]], (*LOOSE, 253)) & ~inner[T].all(1) & ~(M[:, 2][T] < 5).all(1)]; M[:, 3] = np.where(cell > 0, np.where(f > 229, 113, np.where(f == 229, 0, f)), f); T = T[~buried(P, N, M, T)]
    def sorts():
        f = M[:, 3].astype(int); sway = np.where((f >= 140) & (f < 230), ((f - 140) % 30) / 29., 0.); limb = np.where((f >= 140) & (f < 230), 140 + (f - 140) // 30, np.where((f == 1) | (f == 229), 0, np.where((f > 229) & (f < 252), 113, f))); hair = np.isin(M[:, 1], HAIRS); _, first, pid = np.unique(np.round(P * 4000).astype(np.int64), axis=0, return_index=True, return_inverse=True); return sway, limb, hair, pid.ravel(), np.ascontiguousarray(P[first], np.float32)
    def slimmed():
        Q = pid[T]; lab = pieces(X, Q); lab = np.where(hair[T[:, 0]] & (cell > 0), len(X) + limb[T[:, 0]], lab); area = np.linalg.norm(np.cross(X[Q[:, 1]] - X[Q[:, 0]], X[Q[:, 2]] - X[Q[:, 0]]), axis=1) / 2; m = lab.max() + 1; A = np.bincount(lab, area, m); lo, hi = np.full((m, 3), 9.), np.full((m, 3), -9.); [(np.minimum.at(lo, lab, X[Q[:, k]]), np.maximum.at(hi, lab, X[Q[:, k]])) for k in range(3)]; D = np.linalg.norm(hi - lo, axis=1); h = np.bincount(lab, hair[T[:, 0]], m) > 0; s = slim * np.where(h, wisp, 1.) * np.where(np.bincount(lab, M[T[:, 0], 0] == TILE_AT['bamboo'], m) > 0, 1.4, 1.);   # the ribs of an umbrella go before its paper does
        b = np.argmax(np.where(h & (A > .3 * np.where(h, A, 0).max()), hi[:, 1], -9)); C = (lo + hi) / 2;      # b: the hair on the crown, and not the long tail that hangs from it
        cheek = h & (wisp > 1) & (np.abs(C[:, 0] - C[b, 0]) > .045) & (C[:, 1] < hi[b, 1] - .10) & (A < .024 * D) & (D > .072); return T[((A > 1.6 * s * np.maximum(D, s)) & ~cheek | (np.arange(m) >= len(X)))[lab]]
    sway, limb, hair, pid, X = sorts(); T = slimmed()
    if cell: P, N, U, M, T = husked(P, N, U, M, T, limb, cell); sway, limb, hair, pid, X = sorts()
    F_ = P[np.isin(M[:, 0].astype(int), FACES)]; at = (F_.min(0) + F_.max(0)) / 2 if len(F_) else np.array([0, 1.537, .006])            # the head: the collar lies below it, whether they stand, sit or ride
    tie = P[(limb == 125) & (M[:, 1] == PI['white'])]; waist = (limb == 125) & (np.abs(P - (tie.min(0) + tie.max(0)) / 2) < (tie.max(0) - tie.min(0)) / 2 + [.012, .010, .012]).all(1) if len(tie) else np.zeros(len(P), bool)            # where a tail of hair is bound it stays narrow, or it swells over the cord
    _, rep, cls = np.unique(np.stack([M[:, 0].astype(int), M[:, 1].astype(int), limb], 1), axis=0, return_index=True, return_inverse=True); i32 = lambda a: np.ascontiguousarray(a, np.int32); cls = i32(cls.ravel()); W, Q, O = i32(T), i32(pid[T]), i32(cls[T[:, 0]]); n = lib('thin').thin(len(X), fp(X), len(P), fp(N), fp(U[:, :2]), fp(sway), fp(np.where(np.isin(limb, (113, 125)), 2.5, 1.) if cell else np.where(waist, 6., 1.) * np.where(hair, mop, np.where(np.isin(M[:, 0].astype(int), FACES), face, np.where(np.isin(limb, (119, 113)) & np.isin(limb, (106, 107, 108)).any(), 2.5, np.where((limb == 2) & (collar > 1), 4., np.where((limb == 0) & (np.abs(P[:, 0] - at[0]) < .125) & (np.abs(P[:, 1] - at[1] + .202) < .135) & ((P[:, 2] > at[2] - .026) | (P[:, 1] > at[1] - .175)), collar, 1.))))) * np.where((M[:, 1] == PI['accent']) | np.isin(M[:, 0].astype(int), FACES), -1., 1.)), ip(cls), ip(i32(np.unique(limb, return_inverse=True)[1].ravel())), len(Q), ip(Q), ip(W), ip(O), target, c.c_float(1e9)); T, O = W[:n], O[:n]
    own, inv = np.unique(np.stack([T.ravel(), np.repeat(O, 3)], 1), axis=0, return_inverse=True); i, j = own.T; m = np.where((cls[i] == j)[:, None], M[i], np.concatenate([M[rep[j]][:, :2], M[i][:, 2:]], 1)); u = U[i].copy(); u[(m[:, 1] == PI['hair']) | (cell > 0) & (m[:, 1] == PI['accent4']), 2] = 1.; return [(P[i], N[i], u, m, inv.reshape(-1, 3))]
def coarser(ps, share, slim):
    """goods on a shelf as they are seen from the street, and as they cast a shadow: each folded down to a share of its triangles, and what is slimmer than so many metres left out"""
    q = [(P, N, np.concatenate([U[:, :2], np.ones((len(U), 1))], 1), M, T) for P, N, U, M, T in ps]; return [(P, N, U[:, :2], M, T) for P, N, U, M, T in thinned(q, int(sum(np.size(p[4]) for p in q) / 3 * share), slim)]
def bolder(ps, more):
    """a figure with what has to be drawn thicker to be seen from afar at all, such as cords (models_people.py, slung)"""
    if not more: return ps
    P, N, U, M, T = more.arrays(); M = M.copy(); M[:, 2] = 215; U = np.concatenate([U[:, :2], np.ones((len(U), ps[0][2].shape[1] - 2))], 1); a = ps[0]; return [(*(np.concatenate([x, y]) for x, y in zip(a[:4], (P, N, U, M))), np.concatenate([np.asarray(a[4]).reshape(-1, 3), np.asarray(T).reshape(-1, 3) + len(a[0])])), *ps[1:]]
FAR = ((2300, .006, .011), (640, .016, .020), (170, .070, .042))                                          # somebody a street, a quarter and half the town away (js/castle/life.js): how many triangles, and how slim a thing is still drawn
FAR_ = ((5200, .006, .012), (1500, .014, .024), (520, .030, .050))                                         # the same with a horse
FACES = [TILE_AT[k] for k in TILE if k.startswith('face_')]; MOUTH = 459 / 512, 104 / 512                         # beyond this the picture of a face shows the inside of the mouth (heads.py)
WHOLE = 3, 4, 100, 118                                                                                      # what is drawn with lines and circles stays as it is: cords, crests, swords, gold fittings
def above(A, n, P, T, lo, hi):
    """how far over each point of A, going along its normal n, the outermost of the triangles T lies: from lo to hi metres, -9 where there is none"""
    out = np.full(len(A), -9.); P = P.astype(np.float32); B, E, F = P[T[:, 0]], P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]; mid = B + (E + F) / 3; big = np.sqrt(np.maximum((E ** 2).sum(1), (F ** 2).sum(1))); o = np.lexsort(np.floor(A / .03).T); dot = lambda a, b: (a * b).sum(-1)
    for i in range(0, len(o), 40):
        q = o[i:i + 40]; a, d = A[q].astype(np.float32), n[q].astype(np.float32); c = a.mean(0); k = np.linalg.norm(mid - c, axis=1) < np.linalg.norm(a - c, axis=1).max() + big + max(hi, -lo)
        if not k.any(): continue
        b, e, f = B[k][None], E[k][None], F[k][None]; d = d[:, None]; h = np.cross(d, f); det = dot(e, h); det = np.where(np.abs(det) < 1e-12, 1e-12, det); s = a[:, None] - b; u = dot(s, h) / det; r = np.cross(s, e); v = dot(d, r) / det; t = dot(f, r) / det
        out[q] = np.where((u > -.001) & (v > -.001) & (u + v < 1.001) & (t > lo) & (t < hi), t, -9.).max(1)
    return out
def settled(near, far, gap=.002, most=.012):
    """folded down to a few thousand triangles, hair dips here and there under the skin it lay on, and the skin shows in spots. That skin is pressed in until it lies under the hair again, however it is worn. Its normals stay: where another style leaves it bare, nobody sees the difference"""
    P, N, U, M, T = far[0]; hairy = lambda p: (lambda T: T[np.isin(p[3][T[:, 0], 1], HAIRS) & ~np.isin(p[3][T[:, 0], 3], (126, 127))])(np.asarray(p[4]).reshape(-1, 3)); s = np.unique(np.asarray(T).reshape(-1, 3)[((np.isin(M[:, 0].astype(int), FACES) | np.isin(M[:, 1], [PI['skin'], PI['skinf']])) & (np.isin(M[:, 3], (0, 113)) | (M[:, 3] > 228) & (M[:, 3] < 252)))[T].all(1)]); push = np.zeros(len(s))
    if not len(s): return far
    n = unit(N[s]); worn = lambda ps, k: [(p[0], t) for p, t in ((p, hairy(p)) for p in (ps[0], *ps[k:k + 1])) if len(t)]
    for k in range(1, max(2, len(near))):
        up, low = (np.max([above(P[s], n, *q, -most, .03) for q in worn(ps, k)] or [np.full(len(s), -9.)], axis=0) for ps in (near, far)); push = np.where((up > 0) & (low > -most) & (low < gap), np.maximum(push, gap - low), push)
    P = P.copy(); P[s] -= n * push[:, None]; return [(P, N, U, M, T), *far[1:]]
def lighter(ps, body=7400, mop=2400):
    """somebody a few steps away: the near mesh, each part folded down by itself so that everybody keeps their own hair, and without its loose strands"""
    def fold(p, n):
        P, N, U, M, T = p; T = np.asarray(T).reshape(-1, 3); n += 1200 * int((M[:, 3] == 2).any()); w = np.isin(M[T[:, 0], 3], WHOLE) | (U[T[:, 0], 0] > 7.5) | (M[T[:, 0], 1] == PI['gold']) & (M[T[:, 0], 3] == 113) | (M[T[:, 0], 1] == PI['white']) & (M[T[:, 0], 3] == 109); q = thinned([(P, N, U, M, T[~w])], max(n - int(w.sum()), n * 3 // 4), .0025, mop=.6, face=7., collar=9., wisp=3.)[0]; i, t = np.unique(T[w], return_inverse=True); return *(np.concatenate([a, b[i]]) for a, b in zip(q[:4], (P, N, U, M))), np.concatenate([q[4], t.reshape(-1, 3) + len(q[0])])
    return settled(ps, [fold(p, body + (mop if len(ps) < 2 else 0) if not i else mop) for i, p in enumerate(ps)])
def headed(m):
    """where a figure has its head: height and depth of the middle, its size next to the plain head (faces.py), and how far it is bowed, in radians"""
    import faces as Fa; P, _, _, M, _ = m.arrays(); on = np.isin(M[:, 0], FACES)
    if not on.any(): return None
    K = np.linalg.lstsq(np.c_[Fa.DATA['P' + Fa.WHO[list(TILE)[M[on][0, 0]][5:]]['kind']][M[on, 2]], np.ones(on.sum())], P[on], rcond=None)[0]; s = np.cbrt(np.linalg.det(K[:3])); return [round(float(v), 4) for v in (K[3, 1], K[3, 2], s, np.arctan2(K[1, 2], K[2, 2]))]
def horse_marks(p, foal):
    """the last column of U for a horse: on what goes with a leg how far it goes along, 1 elsewhere (hair and ears keep their own)"""
    import steed; P, _, U, M, _ = p; leg = (M[:, 3] > 104) & (M[:, 3] < 109); U[:, 2] = np.where(leg, steed.carried(P, foal), np.where(np.isin(M[:, 3], (114, 115)) | np.isin(M[:, 1], HAIRS) | np.isin(M[:, 0], FACES), U[:, 2], 1.))
def one(a):
    name, dylib = a; e = registry()[name]; thin = e.get('person') and 'near' in e and not e.get('fur') and e.get('horse') in (None, 1, 2); ms = [e['fn']()] if ROOMS else ([] if thin else [e['fn'](q) for q in range(3)]) + ([e['near']()] if 'near' in e else []); sc = e.get('aosc', 1.)
    baked = [shade(m, dylib, r, 7. * sc, e.get('ground', True), e.get('person'), e.get('fur')) for m, r in zip(ms, (64,) if thin else (56, 56, 72, 64))]; out = []; blob = b''
    if thin: afar = bolder(baked[0], getattr(ms[0], 'bold', None)); baked = [thinned(afar, *t) for t in (FAR_ if e.get('horse') else FAR)] + baked
    if e.get('person') and 'near' in e and sum(np.size(p[4]) for p in baked[3]) > 90000: baked.append(lighter(baked[3], int(5000 + .155 * sum(np.size(p[4]) // 3 for p in baked[3])) if e.get('horse') else 7400))
    if name[:3] == 'fu_' and sum(np.size(p[4]) for p in baked[0]) > 7500: baked += [coarser(baked[0], .32, .003), coarser(baked[0], .10, .008)]
    if e.get('horse') in (1, 2): [horse_marks(p, e.get('foal', False)) for ps in baked for p in ps]
    if e.get('fur'): import beasts; [beasts.marks(e['fur'], p) for ps in baked for p in ps]
    ext = max(np.abs(x[0]).max() if len(x[0]) else 1 for ps in baked for x in ps) * 1.001
    for ps in baked:
        A = []; parts = []; n = at = 0
        for P, N, U, M, T in ps:
            P, N, U, M, T = weld(P, N, U, M, T); g = runs(U, M, T, e.get('fur')) if e.get('person') else pierced(M, T); T, o = ordered(T, len(P), g); A.append((P[o], N[o], U[o], M[o], T + n)); n += len(P); c = np.cumsum([0, *np.bincount(g, minlength=3)]) * 3; parts.append([int(at + q) for q in c]); at += T.size
        P, N, U, M, T = (np.concatenate(q) for q in zip(*A)); assert not e.get('person') or np.isin(M[M[:, 3] == 229, 1], [PI[c] for c in ('skin', 'skinf', 'white')]).all(), f'{name}: cloth has the number of a bare neck'
        pos = np.zeros((n, 4), np.int16); pos[:, :3] = np.round(P / ext * 32767); pos[:, 3] = np.round(U[:, 2] * 32767) if U.shape[1] > 2 else 0; U = U[:, :2]; nr = np.zeros((n, 4), np.int8); nr[:, :3] = np.round(N * 127); nr[:, 3] = strand(P, N, U, T) if e.get('person') else 0
        b, c = written(pos, nr, U.astype(np.float16), M.astype(np.uint8), T) if n else (b'', [0, 0]); out.append(dict(v=n, i=int(T.size), o=len(blob), w=int(n > 65535), c=c, **(dict(parts=parts) if len(parts) > 1 or parts[0][1] < T.size else {}))); blob += b
    if ROOMS: out *= 3 // len(out); e = {**e, **getattr(ms[0], 'meta', {})}
    P0 = baked[0][0][0] if len(baked[0][0][0]) else baked[1][0][0]
    meta = {k: v for k, v in e.items() if k not in ('fn', 'near')}
    if e.get('person') and 'near' in e and len({TILE_AT['face_f'], TILE_AT['face_c']} & set(baked[-1][0][3][:, 0].astype(int))): meta['fem'] = 1
    if e.get('person') and 'near' in e: h = headed(ms[-1]); meta.update({'head': h} if h else {})
    if any((M[:, 0] == TILE_AT['ha']).any() for ps in baked for _, _, _, M, _ in ps if len(M)): meta['leaf'] = 1         # cut-out leaves: their shadow is cut out too
    if getattr(ms[-1], 'shaved', False): meta['shave'] = (0, 2)                                    # everybody of this model shaves the crown (figures.py, person)
    meta.update(ext=float(ext), lod=out, min=[round(float(x), 2) for x in P0.min(0)], max=[round(float(x), 2) for x in P0.max(0)], r=round(float(np.linalg.norm(P0[:, [0, 2]], axis=1).max()), 2)); return name, meta, blob
if __name__ == '__main__':
    out, dylib, names = sys.argv[1], sys.argv[2], [a for a in sys.argv[3:] if a != '--rooms']; R = registry(); lost = [n for n in names if n not in R]; lost and sys.exit(f"No {'room' if ROOMS else 'model'} is called {', '.join(lost)}." + ('' if ROOMS else ' Rooms need --rooms.')); names = [n for n in R if n in names] if names else list(R); t = time.time()
    with ProcessPoolExecutor(6) as ex: res = list(ex.map(one, [(n, dylib) for n in names]))
    split = lambda *a: ROOMS or subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hito.mjs'), *a, out], check=True)      # what is only seen of people from close by lies in a file of its own
    if len(names) < len(R) and os.path.exists(f'{out}/{FILE}.json'):                              # keep everything that was not rebuilt
        split('--join')
        old = json.load(open(f'{out}/{FILE}.json'))['models']; raw = gzip.decompress(open(f'{out}/{FILE}.bin.gz', 'rb').read()); at = sorted(m['at'] for m in old.values()) + [len(raw)]; new = {n: (m, b) for n, m, b in res}
        res = [(n, *(new[n] if n in new else ({k: v for k, v in old[n].items() if k != 'at'}, raw[old[n]['at']:at[at.index(old[n]['at']) + 1]]))) for n in R if n in new or n in old]
    man, blob = {}, b''
    for n, m, b in res: m['at'] = len(blob); man[n] = m; blob += b
    json.dump(dict(layers=list(TILE), palette=[[round(c / 255, 4) for c in v] for v in PAL.values()], palNames=list(PAL), models=man), open(f'{out}/{FILE}.json', 'w'), separators=(',', ':'))
    open(f'{out}/{FILE}.bin.gz', 'wb').write(gzip.compress(blob, int(os.environ.get('GZ', 9)), mtime=0)); tr = [sum(m['lod'][q]['i'] for m in man.values()) // 3 for q in range(3)]
    print(len(man), 'models', tr, 'raw %.1fMB gz %.1fMB' % (len(blob) / 1e6, os.path.getsize(f'{out}/{FILE}.bin.gz') / 1e6), '%.1fs' % (time.time() - t)); split()
