"""Clothes cut from straight lengths of cloth, as a kosode is, sewn together lying flat with the arms held out; then the arms are lowered, the sash is tied and the whole is left to settle (drape.c).
Nothing about the folds is drawn: they come of the width of the cloth, its weight and the way the arms are held. A pattern keeps to the flat piece, so a check stays a check round every fold."""
import ctypes, hashlib, os, subprocess, tempfile
from forms import *
HERE = os.path.dirname(os.path.abspath(__file__)); STORE = os.path.join(tempfile.gettempdir(), 'castle-drape'); _lib = {}
UNDER = 1                                                      # a layer with another over it: js/castle/folk.js, walk
def lib(name='drape'):
    """one of the C helpers beside this file, compiled the first time it is asked for"""
    if name not in _lib:
        os.makedirs(STORE, exist_ok=True); src = os.path.join(HERE, name + '.c'); so = os.path.join(STORE, hashlib.sha1(open(src, 'rb').read()).hexdigest()[:12] + '.so')
        if not os.path.exists(so): t = f'{so}.{os.getpid()}'; subprocess.run(['cc', '-O3', '-ffast-math', '-shared', '-fPIC', '-o', t, src, '-lm'], check=True); os.replace(t, so)
        _lib[name] = ctypes.CDLL(so); _lib[name].path = so
    return _lib[name]
class Job(ctypes.Structure): _fields_ = [(k, ctypes.c_int) for k in 'steps fine pinned lower nt nk ncap nleg nout nin npr'.split()] + [(k, ctypes.c_float) for k in 'mu grip y0 gap'.split()] + [('belt', ctypes.c_float * 4), ('wind', ctypes.c_float * 4), ('tilt', ctypes.c_float)]
def cone(a, b, ra, rb): return (*a, ra, *b, rb)
def off(torso, X):
    """where points are beside a trunk: the angle, how far out, and which way out is"""
    cx, cz, rx, rz, p = (np.interp(X[..., 1], torso.y, v) for v in torso.r); a, b = (X[..., 0] - cx) / rx, (X[..., 2] - cz) / rz; A, B = np.abs(a) + 1e-6, np.abs(b) + 1e-6; s = (A ** p + B ** p) ** (1 / p); g = np.stack([(A / s) ** (p - 1) / rx * np.sign(a), 0 * s, (B / s) ** (p - 1) / rz * np.sign(b)], -1); l = np.linalg.norm(g, axis=-1); return np.arctan2(a, b), (s - 1) / l, g / l[..., None]
def pressed(X, torso, f):
    """what lies under something firm lies flat: f(angle, height) gives how far out cloth may stand there"""
    for _ in range(3): th, d, g = off(torso, X); X = X - g * np.where(X[..., 1] > .78, np.maximum(d - f(th, X[..., 1]), 0), 0)[..., None]
    return X
def under(path, half, lie, soft=.035):
    """for pressed: cloth lies flat below a strap or a stole that runs along (angle, height) points"""
    q = np.array(path, float); q = np.concatenate([np.linspace(a, b, 12) for a, b in zip(q[:-1], q[1:])])
    def f(th, y): d = np.sqrt(((((np.asarray(th)[..., None] - q[:, 0] + np.pi) % TAU - np.pi) * .13) ** 2 + (np.asarray(y)[..., None] - q[:, 1]) ** 2).min(-1)); return lie + .20 * sst(half, half + soft, d) ** 2
    return f
class Cut:
    """pieces of cloth as grids of points; a point that belongs to two pieces is where they are sewn"""
    def __init__(s): s.at = {}; s.X = []; s.flat = []; s.piece = []; s.C = []; s.pairs = []; s.grids = {}
    def point(s, *names, x, flat, piece):
        i = next((s.at[k] for k in names if k in s.at), None)
        if i is None: i = len(s.X); s.X.append(x); s.flat.append(flat); s.piece.append(piece)
        for k in names: s.at[k] = i
        return i
    def sheet(s, name, G, F, side=1, bend=.055, crease=(), press=.5):
        """G: rows x columns of points, F: the same on the flat cloth, or its lengths along and down if it is not cut straight; side: which way the outside faces. Threads, the give across them, and the stiffness that makes a fold round; the columns named in crease are ironed sharp"""
        s.grids[name] = G, F, side; R, C = G.shape
        for r in range(R):
            for c in range(C):
                a = (r, c)
                for d, k in (((0, 1), 1.), ((1, 0), 1.), ((1, 1), .30), ((1, -1), .30), ((0, 2), -bend), ((2, 0), -bend)):
                    b = (r + d[0], c + d[1])
                    if b[0] < R and 0 <= b[1] < C and G[a] != G[b]: s.C.append((G[a], G[b], np.linalg.norm(F[a] - F[b]) * (press if d == (0, 2) and c + 1 in crease else 1), k if d != (0, 2) or c + 1 not in crease else 1.35))
    def around(s, name):
        """every point of a sheet with its neighbours, so that the way out of it is known"""
        G, F, side = s.grids[name]; R, C = G.shape; q = lambda r, c: G[min(max(r, 0), R - 1), min(max(c, 0), C - 1)]; return [(G[r, c], *((q(r, c - 1), q(r, c + 1)) if side > 0 else (q(r, c + 1), q(r, c - 1))), q(r + 1, c), q(r - 1, c)) for r in range(R) for c in range(C)]
    def settle(s, torso, keys, nleg, w, goal, ot, ol, oa, hi, hs, sash, over=(), steps=150, tie=(34, 62), lower=48, pinned=30, gap=.0042, mu=.12, grip=.55, y0=.80, y1=1.44, wind=(0, 0, 0, 0), tilt=0., press=None, soft=2, iron=None, free=0., rounds=0, tied=True):
        """hang it, and give {piece: (points, normals, flat cloth)}. tied: a sash holds its tucks in place"""
        n = len(s.X); X = np.array(s.X, np.float32); F32 = lambda a: np.ascontiguousarray(np.broadcast_to(a, (n,)).astype(np.float32)); y = np.arange(y0, y1 + .005, .01); T = np.stack([np.interp(y, torso.y, v) for v in torso.r], 1).astype(np.float32); keys = np.array(keys, np.float32); C = np.array([c[:2] for c in s.C], np.int32); L = np.array([c[2] for c in s.C], np.float32); k = np.array([c[3] for c in s.C], np.float32); pr = np.array(s.pairs, np.int32).reshape(-1, 6); out = np.array([i for a, _ in over for i in np.unique(s.grids[a][0])], np.int32); inn = np.array([q for _, b in over for q in s.around(b)], np.int32).reshape(-1, 5)
        a = [X, F32(w), goal.astype(np.float32), C, L, k, T, keys, F32(ot), F32(ol), F32(oa), F32(hi), np.ascontiguousarray(np.broadcast_to(hs, (n,)).astype(np.uint8)), out, inn, pr]; J = Job(steps, 12, pinned, lower, len(T), len(keys), keys.shape[1], nleg, len(out), len(inn), len(pr), mu, grip, y0, gap, (ctypes.c_float * 4)(sash[0], sash[1], *tie), (ctypes.c_float * 4)(*wind), tilt)
        L_ = lib(); H = hashlib.sha1(b''.join(np.ascontiguousarray(q).tobytes() for q in a) + bytes(J) + L_.path.encode()).hexdigest()[:20]; keep = os.path.join(STORE, H + '.npy')
        if os.path.exists(keep): X = np.load(keep)
        else: p = lambda q: q.ctypes.data_as(ctypes.c_void_p); L_.drape(ctypes.byref(J), ctypes.c_int(n), p(a[0]), p(a[1]), p(a[2]), ctypes.c_int(len(C)), *[p(q) for q in a[3:]]); X = a[0]; t = f'{keep}.{os.getpid()}.npy'; np.save(t, X); os.replace(t, keep)
        def facing(X):
            N = np.zeros_like(X)
            for G, F, side in s.grids.values(): a, b, c, d = G[:-1, :-1], G[:-1, 1:], G[1:, :-1], G[1:, 1:]; q = np.cross(X[d] - X[a], X[c] - X[b]) * -side; [np.add.at(N, v, q) for v in (a, b, c, d)]
            return unit(N)
        i, j = C[k > .9].T; X = X.astype(float); m = np.zeros(n); np.add.at(m, i, 1); np.add.at(m, j, 1)
        for _ in range(soft): Q = np.zeros_like(X); np.add.at(Q, i, X[j]); np.add.at(Q, j, X[i]); X = np.where((np.asarray(w) > 0)[:, None], X * .62 + .38 * Q / np.maximum(m, 1)[:, None], X)
        for _ in range(rounds):                                # a tuck so sharp that the cloth runs into itself, as in the crook of an elbow, is opened out
            tight = np.zeros(n)
            for G, _, _ in s.grids.values():
                f = np.cross(X[G[1:, 1:]] - X[G[:-1, :-1]], X[G[1:, :-1]] - X[G[:-1, 1:]]); f /= np.maximum(np.linalg.norm(f, axis=-1, keepdims=True), 1e-9); q = np.stack([f[:-1, :-1], f[:-1, 1:], f[1:, 1:], f[1:, :-1]]); d = np.min([(q[a] * q[b]).sum(-1) for a in range(4) for b in range(a)], 0); np.maximum.at(tight, G[1:-1, 1:-1], sst(.35, -.10, d))
            if tied: tight[np.abs(X[:, 1] - (sash[0] + sash[1]) / 2) < (sash[1] - sash[0]) / 2 + .05] = 0
            for _ in range(2): q = tight.copy(); np.maximum.at(q, i, tight[j] * .85); np.maximum.at(q, j, tight[i] * .85); tight = q
            tight = tight * (np.asarray(w) > 0)
            for _ in range(8): Q = np.zeros_like(X); np.add.at(Q, i, X[j]); np.add.at(Q, j, X[i]); X = X + (Q / np.maximum(m, 1)[:, None] - X) * (tight * .7)[:, None]
            for e in keys[-1][nleg:].astype(float): a_, b_ = e[:3], e[4:7]; u_ = np.clip(((X - a_) @ (b_ - a_)) / ((b_ - a_) @ (b_ - a_)), 0, 1); d_ = X - a_ - u_[:, None] * (b_ - a_); l_ = np.linalg.norm(d_, axis=1); r_ = e[3] + (e[7] - e[3]) * u_ + np.broadcast_to(oa, (n,)) * .8; X = X + d_ * (np.where((tight > 0) & (l_ < r_), r_ / np.maximum(l_, 1e-6) - 1, 0))[:, None]
        if iron:                                               # down its length hanging cloth is smooth: iron = (from this height downward, how often)
            top_, times = iron; G_ = [G for k_, (G, _, _) in s.grids.items() if k_[0] != 's']
            for _ in range(times):
                Q, c_ = np.zeros_like(X), np.zeros(n)
                for G in G_: A = X[G]; B = A.copy(); B[1:-1] = (A[:-2] + 2 * A[1:-1] + A[2:]) / 4; np.add.at(Q, G, B); np.add.at(c_, G, 1)
                X = X + (np.where(c_[:, None] > 0, Q / np.maximum(c_, 1)[:, None], X) - X) * sst(top_, top_ - .10, X[:, 1])[:, None]
        if press is not None: X = X + (pressed(X, torso, press) - X) * (1 - np.broadcast_to(free, (n,)))[:, None]
        N = facing(X); return {name: (X[G], N[G], F) for name, (G, F, _) in s.grids.items()}
def swing(arms, n=20, fore=False):
    """the arms on their way down from held straight out, a list of cones for each moment. A forearm that ends up in front of the body goes forward first, so that the bag of the sleeve hangs free below it. fore: so does an arm that ends up at the side"""
    keys = []; slerp = lambda a, b, q: (lambda o: b if o < 1e-3 else (np.sin((1 - q) * o) * a + np.sin(q * o) * b) / np.sin(o))(np.arccos(np.clip(a @ b, -.999, .999)))
    for q in np.linspace(0, 1, n):
        C = []
        for s, (S, E, W, R) in arms.items():
            d0 = V(s, 0, 0); a, b = unit(E - S), unit(W - E); front = b[1] > -.8; f1 = unit(V(s * .15, -.05, 1)); u = slerp(d0, a, sst(.25, 1, q) if front else q); l = (slerp(d0, f1, q / .5) if q < .5 else slerp(f1, b, (q - .5) / .5)) if front else slerp(d0, b, q); 
            if fore and not front: f2 = unit(V(s * .22, -.30, 1)); p_ = lambda c: slerp(d0, f2, sst(0, .45, q)) if q < .45 else slerp(f2, c, sst(.45, 1, q)); u, l = p_(a), p_(b)
            e = S + u * np.linalg.norm(E - S); h = e + l * np.linalg.norm(W - E); f = unit(h - e); C += [cone(S, e, R[0], R[1]), cone(e, h, R[1], R[2]), cone(h, h + f * .09, R[2] + .006, R[2] + .008)]
        keys.append(C)
    return keys
def legs(r=.082, x=.080, knee=.060, calf=.066, foot=.040):
    q = ((.86, 0, r), (.46, .006, knee), (.29, -.008, calf), (.07, -.002, foot)); return [cone((s * x, a[0], a[1]), (s * x, b[0], b[1]), a[2], b[2]) for a, b in zip(q[:-1], q[1:]) for s in (-1, 1)]
def with_arm(x, y, side):
    """how much a point of the flat cloth goes with the arm: none on the chest, all of it past the seam of the sleeve"""
    out = sst(side + .01, side + .085, x); return np.maximum(out, sst(.165, side + .085, x) * (1 - sst(.05, .24, -y) * (1 - out)))
def kosode(torso, arms, path, hem, side=.285, neck=.066, sleeve=.27, opening=.20, reach=None, sash=(.925, 1.015), thick=0., seed=3, dy=.0185, top=1.452, steps=150, leg=None, wrap=(-.092, -.125), open_=False, nape=.010, tilt=0., press=None, tie=None, taper=0., cut=None, grip=.55, pull=None, fore=False, crisp=.055, lead=1., laid=.95):
    """torso: a Loft without folds. arms: for the right (-1) and the left (1) arm (shoulder, elbow, wrist, how thick it is at each). path(s): the edge of the front that lies on side s, from the nape round the neck to the sash, as (angle, height) on the torso; thick: what is worn beneath; open_: a jacket whose fronts hang where they like below the last point of the path; cut(s): the edge of the front on side s if it is not straight: depths below the shoulder, and how far from the middle it runs there; grip: how firmly the arms hold the sleeves back from sliding down; pull: a push on the sleeves (x, y, z, until which step); fore: see swing; crisp: how stiff the cloth of the sleeves is; lead: how light the foot of a sleeve is next to the rest, below 1 for a wide sleeve whose hem draws it down
    gives {piece: (points, normals, flat cloth)}: back, left, right, and the front and back halves of the sleeves, sfl sbl sfr sbr; and how far along the edge its rows are"""
    K = Cut(); J = int(round((top - hem) / dy)); jb = int(round((top - ((sash[0] + sash[1]) / 2 if not open_ else path(1)[-1][1])) / dy)); nf, nn = 16, 8; js = int(round(sleeve / dy)); ja = min(js, int(round(.225 / dy))); reach = reach or np.mean([np.hypot(abs(S[0]), top - .02 - S[1]) + np.linalg.norm(E - S) + .92 * np.linalg.norm(W - E) for S, E, W, _ in arms.values()]); ns = int(round((reach - side) / .0195)); jo = max(3, int(round(opening / dy))); r = np.random.RandomState(seed); u = np.linspace(0, 1, nf + 1); xs = neck + (side - neck) * u
    slim = lambda j: 1 - taper * sst(jb, max(J, jb + 1), j); edge = lambda j, s=1: np.interp(j, [0, jb, max(J, jb + 1)], [neck, *wrap]) if cut is None else np.interp(j * dy, *cut(s)); puff = lambda x, j, z: z * (1 - np.exp(-(side - abs(x)) / .045)) * (1 - np.exp(-j * dy / .045)); jig = lambda: r.normal(0, .0012); names_ = lambda s: 'left' if s > 0 else 'right'
    # the back, one width from side to side; the shoulders are its folded edge
    cols = np.concatenate([-xs[::-1], np.linspace(-neck, neck, nn + 1)[1:-1], xs]); nb = len(cols); G = np.zeros((J + 1, nb), int); F = np.zeros((J + 1, nb, 2))
    for j in range(J + 1):
        for i, x in enumerate(cols):
            s = 1 if x > 0 else -1; q = nf - i if i <= nf else i - (nb - 1 - nf) if i >= nb - 1 - nf else None; names = [('b', j, i)]
            if j == 0 and q is not None: names.append(('f', s, 0, q))
            if q == nf: names.append(('sb', s, j, 0) if j <= ja else ('f', s, j, q)); names += [('f', s, j, q)] * (j == ja)
            G[j, i] = K.point(*names, x=(x * slim(j), top - j * dy, (-.078 if q is None and j == 0 else 0.) - puff(x, j, .135) + jig()), flat=(x, -j * dy), piece='back'); F[j, i] = x * slim(j), -j * dy
    K.sheet('back', G, F, -1)
    for s in (1, -1):                                         # the two fronts, each reaching round to the other side, the left one uppermost
        name = names_(s); G = np.zeros((J + 1, nf + 1), int); F = np.zeros((J + 1, nf + 1, 2))
        for j in range(J + 1):
            e = edge(j, s)
            for i in range(nf + 1):
                x = e + (side - e) * u[i]; names = [('f', s, j, i)]
                if i == nf and j <= ja: names.append(('sf', s, j, 0))
                G[j, i] = K.point(*names, x=(s * x * slim(j), top - j * dy, puff(x, j, .150 if s > 0 else .125) + jig()), flat=(x, -j * dy), piece=name); F[j, i] = s * x * slim(j) + 1.3 * s, -j * dy
        K.sheet(name, G, F, s)
        S = {}; round_ = min(.12, .42 * sleeve); xw = side + (reach - side) * np.linspace(0, 1, ns + 1)
        for k in ('sf', 'sb'):
            G = np.zeros((js + 1, ns + 1), int); F = np.zeros((js + 1, ns + 1, 2)); z = 1 if k == 'sf' else -1
            for j in range(js + 1):
                for i, x in enumerate(xw):
                    c = np.clip((reach - x) / round_, 0, 1); H = 1 - (1 - np.sqrt(1 - (1 - c) ** 2)) * round_ / sleeve; y = j * dy * (1 - (1 - H) * (j / js) ** 2); names = [(k, s, j, i)]
                    if j == 0 or j == js or (i == ns and j >= jo) or (i == 0 and j > ja): names.append(('sf' if k == 'sb' else 'sb', s, j, i))
                    G[j, i] = K.point(*names, x=(s * x, top - y, z * .064 * (1 - np.exp(-j * dy / .02)) * (1 - np.exp(-(js - j) * dy / .02)) + jig()), flat=(x, -y), piece=k); F[j, i] = s * x + (0 if k == 'sb' else 1.3 * s), -y
            K.sheet(k + name[0], G, F, z * s, crisp); S[k] = G
        for j in range(1, js):                                 # its two halves do not pass through each other
            for i in range(1, ns):
                a, b = S['sf'][j, i], S['sb'][j, i]
                if a != b: K.pairs.append((a, b, S['sf'][j, i - s], S['sf'][j, i + s], S['sf'][j + 1, i], S['sf'][j - 1, i]))
        for i in range(1, nf): K.C.append((K.at['f', s, 1, i], K.at['b', 1, nb - 1 - nf + i if s > 0 else nf - i], 2 * dy, -.055))      # over the shoulder the cloth runs on without a seam
    n = len(K.X); w = np.ones(n, np.float32); goal = np.array(K.X, np.float32); fl = np.array(K.flat); pc = np.array(K.piece); inner = pc[:, None] == np.array(['back', 'left', 'right']); inner = inner.any(1)
    for s in (1, -1):                                         # the edges of the fronts and the back of the neck lie along the path of the collar
        q = np.array(path(s), float); t = np.linspace(0, len(q) - 1, 200); c = np.stack([np.interp(t, np.arange(len(q)), q[:, i]) for i in (0, 1)], 1); lie = (.0085 if s > 0 else .0042) + thick + nape * sst(1.6, 2.6, np.abs(c[:, 0])); c = torso.pos(c[:, 0], c[:, 1], lie); L3 = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); G = K.grids[names_(s)][0]
        E = [K.at['b', 0, nb // 2 + s * i] for i in range(nn // 2)] + [G[j, 0] for j in range(jb + 1)]; f2 = np.array([[neck * i / (nn // 2), 0] for i in range(nn // 2)] + [[edge(j, s), -j * dy] for j in range(jb + 1)]); L2 = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(f2, axis=0), axis=1))]); at = L2 / L2[-1] * L3[-1]
        for i, a in zip(E, at): goal[i] = [np.interp(a, L3, c[:, d]) for d in range(3)]; w[i] = 0
    y = fl[:, 1]; w = np.where(~inner & (y < -sleeve + .055), w * lead, w).astype(np.float32); ot = np.where(inner, .0045, .020); ot[pc == 'left'] = .0085; ol = np.where(inner, ot, .046); oa = np.where(inner, .010, .0065); hi = np.full(n, 9.); held = inner & (y < -.25); hi[held] = .0140; hs = held.astype(int)
    if not open_:                                              # a collar is stiff: beside it the cloth lies close
        for s in (1, -1): G = K.grids[names_(s)][0][2:jb, 1:3]; hi[G] = .0105 if s > 0 else .0062; hs[G] = 0
    else:
        hi[:] = 9.; G = [K.grids[k][0] for k in ('left', 'right')]
        if tie: j = int(round((top - tie[0]) / dy)); K.C.append((G[0][j, 0], G[1][j, 0], tie[1], 1.8))      # the cord that holds a jacket together
    hs[~inner] = 2; front = min((W - E)[1] / np.linalg.norm(W - E) for _, E, W, _ in arms.values()) > -.8
    keys = [legs(*(leg or ())) + C for C in swing(arms, 32 if fore else 20, fore)]; ot, ol, oa, hi = ot + thick, ol + thick, oa + thick * .7, hi + thick
    P = K.settle(torso, keys, 6, w, goal, ot, ol, oa, hi, hs, (sash[0] - .012, sash[1] + .012), over=[('left', 'right')] if not open_ else (), steps=steps + 50 * front + 70 * fore, tilt=tilt, press=press, lower=48 + 24 * front + 52 * fore, tie=(34 + 24 * front, 62 + 24 * front), wind=pull or ((0, 0, 4.5, 135) if front else (0, 0, 0, 0)), grip=grip, iron=(sash[0] - .02 if not open_ else .95, 8), free=np.where(inner, with_arm(np.abs(fl[:, 0]), fl[:, 1], side), 1.), rounds=4, tied=not open_); return unfold(P, sash[0] - .03 if not open_ else laid), dict(jb=jb, dy=dy, side=side, nn=nn)
def eased(P, wide=7, n=14):
    """the edges of the two fronts of a jacket without the corners the cord and the collar leave in them; round the neck they stay as they are"""
    out = dict(P)
    for name in ('left', 'right'):
        X, N, F = P[name]; X, N = X.copy(), N.copy(); k = .5 * np.linspace(1, 0, wide + 1)[:-1][None, :, None] * sst(4, 8, np.arange(1, len(X) - 1))[:, None, None]
        for _ in range(n):
            for A in (X, N): A[1:-1, :wide] += ((A[:-2, :wide] + A[2:, :wide]) / 2 - A[1:-1, :wide]) * k
        out[name] = X, unit(N), F
    return out
def armholes(P, how, at=.200, deep=.222):
    """a jacket without sleeves: its body cut away from the point of the shoulder, straight down and then out to the seam under the arm"""
    out = dict(P); side = how['side']; J = int(round(deep / how['dy']))
    for name in ('back', 'left', 'right'):
        X, N, F = (a.copy() for a in P[name]); f = F[..., 0] if name == 'back' else np.abs(F[..., 0]) - 1.3
        for j in range(J):
            w = at + (side - at) * (j / J) ** 3.2; g = f[j]; k = np.abs(g) > .066; to = np.where(k, np.sign(g) * (.066 + (np.abs(g) - .066) * (w - .066) / (side - .066)), g)
            for A in (X, N, F): A[j] = np.stack([np.interp(to, g, A[j, :, c]) for c in range(A.shape[-1])], -1)
        out[name] = X, unit(N), F
    return out
def weights(name, F, how, held=(False, False)):
    """flags for a piece: which arm it goes with, and how much of the way (js/castle/folk.js, walk). held: right, left: this arm holds something, and does not swing. At most 228: 229 is a bare neck (figures.py, NECKS)"""
    s = np.sign(F[..., 0]); x = np.abs(F[..., 0]); x = np.where(x > .9, np.abs(x - 1.3), x) if name != 'back' else x; x = np.where((name in ('left', 'right')) & (F[..., 0] * (1 if name == 'left' else -1) < 1.3), 0, x); k = np.round(with_arm(x, F[..., 1], how['side']) * 29).astype(int); return np.where(k > 0, np.minimum(np.where(s < 0, 200 if held[0] else 140, 200 if held[1] else 170) + k, 228), 0)
def put(m, P, how, pal, held=(False, False), keep=.075, skip=(), shut=None, seen=None):
    """the pieces as cloth of colour pal: the hidden part of the right front left out. shut: the front closes at the side of the neck, and the right one goes no further than this from its seam; seen(name, points, flat cloth): which points something worn over it leaves in sight"""
    for name, (X, N, F) in P.items():
        if name in skip: continue
        fl = weights(name, F, how, held); R, C = X.shape[:2]; ok = np.ones((R - 1, C - 1), bool)
        if name == 'right' and 'left' in P and keep:           # what lies well under the left front is never seen
            A = P['left'][0]; W = np.linalg.norm(A[:, 1:] - A[:, :-1], axis=-1).cumsum(1); D = np.concatenate([np.zeros((len(A), 1)), W], 1).ravel(); d2 = ((X[:, :, None] - A.reshape(-1, 3)[None, None]) ** 2).sum(-1); i = d2.argmin(-1); hid = (D[i] > keep) & (d2.min(-1) < .035 ** 2); ok = ~(hid[:-1, :-1] & hid[1:, :-1] & hid[:-1, 1:] & hid[1:, 1:]); fl = np.where(fl == 0, UNDER, fl)
        if name == 'right' and shut is not None: h_ = np.abs(F[..., 0]) - 1.3 < shut; ok &= ~(h_[:-1, :-1] & h_[1:, :-1] & h_[:-1, 1:] & h_[1:, 1:])
        if seen: h_ = ~seen(name, X, F); ok &= ~(h_[:-1, :-1] & h_[1:, :-1] & h_[:-1, 1:] & h_[1:, 1:])
        i = np.arange(R * C).reshape(R, C); a, b, d, e = i[:-1, :-1][ok], i[:-1, 1:][ok], i[1:, :-1][ok], i[1:, 1:][ok]; m.add(X, N, F, np.concatenate([np.stack([a, b, e], 1), np.stack([a, e, d], 1)]), 'paint', pal, fl.ravel())
        x = np.abs(F[..., 0]) - (1.3 if name[:2] == 'sf' else 0); m.M[-1][:, 2] = np.round(255 * (sst(.03, .15, x.max() - x) if name[0] == 's' else sst(.72, .90, X[..., 1]))).ravel()      # where the lining may be seen: in the mouth of a sleeve and inside the skirt, and less the deeper one looks
def hakama(torso, hem=.07, waist=1.045, thick=.014, full=1.18, dy=.0225, seed=3, stance=.094):
    """wide pleated trousers: a front and a rear, creased, gathered at the waist and sewn down the sides from the hip; between the legs the two are caught together"""
    K = Cut(); J = int(round((waist - hem) / dy)); r = np.random.RandomState(seed); side = 1.45; rs = int(round((waist - .90) / dy)); U = {}
    for name, sg, M, wide in (('front', 1, 45, full), ('rear', -1, 41, full * .92)):
        G = np.zeros((J + 1, M), int); F = np.zeros((J + 1, M, 2)); U[name] = np.zeros((J + 1, M, 2)); u = np.linspace(-1, 1, M); th = u * side if sg > 0 else np.pi - u * (np.pi - side); fold = np.interp(np.arange(M), np.arange(2, M, 4), (-1.) ** np.arange(len(np.arange(2, M, 4)))); w0 = np.linalg.norm(np.diff(torso.pos(th, waist, thick), axis=0), axis=1).sum() * 1.02
        for j in range(J + 1):
            t = j / J; w = w0 + (wide - w0) * t ** .82
            for i in range(M):
                a = th[i]; y = waist - j * dy; k = torso.pos(a, max(y, .80), thick + .002 + .006 * fold[i] * min(1, t * 6)) if t < .25 else None; q = torso.pos(a, max(y, .80), thick + .004); x = q + V(np.sin(a), 0, np.cos(a)) * (.13 * t + .020 * fold[i] * t) if k is None else k + V(np.sin(a), 0, np.cos(a)) * .13 * t; s = 0 if 0 < i < M - 1 else 1 if i else -1; names = [(name, j, i)] + ([('side', s, j)] if s and j >= rs else [])
                G[j, i] = K.point(*names, x=(x[0], y, x[2] + r.normal(0, .0008)), flat=(u[i], -j * dy), piece=name); F[j, i] = u[i] * w / 2, -j * dy; U[name][j, i] = u[i] * wide / 2 + (sg < 0) * 2., -j * dy
        K.sheet(name, G, F, sg, bend=.5, crease=range(2, M - 1, 4))
    a, b = K.grids['front'][0], K.grids['rear'][0]
    for j in range(J + 1):
        y = waist - j * dy
        if y < .52: [K.C.append((a[j, a.shape[1] // 2 + q], b[j, b.shape[1] // 2 - q], .030 + .6 * max(y - .42, 0) + .02 * abs(q), 1.7)) for q in ((0,) if y > .46 else (-1, 0, 1))]
    n = len(K.X); goal = np.array(K.X, np.float32); w = np.ones(n, np.float32); w[a[0]] = w[b[0]] = 0; ot = np.full(n, thick); ot[a] = thick + .003
    P = K.settle(torso, [legs(.086, stance, .084, .082, .078)] * 2, 6, w, goal, ot, np.full(n, .020), ot, np.full(n, 9.), np.zeros(n), (0, 0), steps=130, pinned=2, soft=1); lo = min(X[:, :, 1].min() for X, _, _ in P.values()); fit = lambda y: waist - (waist - y) * (waist - hem) / (waist - lo)
    for X, _, _ in P.values(): X[..., 1] = fit(X[..., 1])
    return {k: (X, N, U[k]) for k, (X, N, _) in P.items()}
def sheets(m, P, pal, flag=0):
    for X, N, U in P.values(): grid(m, X, N, U, 'paint', pal, flag)
def cloud(P, how=None, skip=('sfl', 'sbl', 'sfr', 'sbr')): return np.concatenate([X[with_arm(np.abs(F[..., 0]) - (0 if k == 'back' else 1.3), F[..., 1], how['side']) < .3] if how else X.reshape(-1, 3) for k, (X, _, F) in P.items() if k not in skip])
def unfold(P, y0, least=.34):
    """below the sash the cloth goes round the legs once: where it has doubled back on itself, or through itself, it is laid flat. least: how much of its width it keeps there"""
    L, B, R = (P[k][0] for k in ('left', 'back', 'right')); J = min(len(L), len(B), len(R)); S = np.concatenate([L[:J], B[:J, ::-1][:, 1:], R[:J, ::-1][:, 1:]], 1); a, b = L.shape[1], L.shape[1] + B.shape[1] - 1; th = np.unwrap(np.arctan2(S[..., 0], S[..., 2]), axis=1); r = np.hypot(S[..., 0], S[..., 2]); w = np.linalg.norm(np.diff(S, axis=1), axis=-1); T = th.copy()
    for j in np.flatnonzero(S[:, :, 1].mean(1) < y0 + .04):
        u = np.concatenate([[0], np.cumsum(np.maximum(w[j], .010) / np.maximum((r[j, 1:] + r[j, :-1]) / 2, .08))]) * least; blocks = []
        for v in th[j] - u:                                    # the nearest course that never turns back
            blocks.append([v, 1])
            while len(blocks) > 1 and blocks[-2][0] > blocks[-1][0]: v1, n1 = blocks.pop(); v0, n0 = blocks.pop(); blocks.append([(v0 * n0 + v1 * n1) / (n0 + n1), n0 + n1])
        T[j] = np.concatenate([[v] * n for v, n in blocks]) + u
    e = np.abs(T - th); e = np.maximum.reduce([np.roll(np.pad(e, ((2, 2), (2, 2)), mode='edge'), (i, k), (0, 1))[2:-2, 2:-2] for i in (-1, 0, 1) for k in (-2, -1, 0, 1, 2)]); hit = sst(.004, .05, e); q = r.copy()
    for _ in range(6): p = np.pad(q, 1, mode='edge'); q = q + ((p[1:-1, :-2] + p[1:-1, 2:] + p[:-2, 1:-1] + p[2:, 1:-1]) / 4 - q) * hit * .8; p = np.pad(T, 1, mode='edge'); T = T + ((p[1:-1, :-2] + p[1:-1, 2:] + p[:-2, 1:-1] + p[2:, 1:-1]) / 4 - T) * hit * .8
    k = sst(y0, y0 - .06, S[..., 1]) * (hit > 0); X = S + (np.stack([q * np.sin(T), S[..., 1], q * np.cos(T)], -1) - S) * k[..., None]; N = unit(np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1))); N = -N if (N[J // 2:] * X[J // 2:] * [1, 0, 1]).sum(-1).mean() < 0 else N; out = dict(P)
    for name, s in (('left', slice(0, a)), ('back', slice(b - 1, a - 2, -1)), ('right', slice(None, b - 2, -1))): X0, N0, F = P[name]; X1, N1 = X0.copy(), N0.copy(); f = k[:, s][..., None]; X1[:J] = np.where(f > 0, X[:, s], X0[:J]); N1[:J] = np.where(f > 0, unit(N0[:J] * (1 - f) + N[:, s] * f), N0[:J]); out[name] = X1, N1, F
    return out
def outside(X, N, A, gap=.007, top=1.02):
    """what goes over the clothes whose points are A is kept outside them: at every angle and height at least as far out as they are, and a little more"""
    K = 192; a = ((np.arctan2(A[:, 0], A[:, 2]) + TAU) % TAU / TAU * K).astype(int) % K; h = np.clip(((top + .04 - A[:, 1]) / .02).astype(int), 0, 59); R = np.zeros((60, K)); np.maximum.at(R, (h, a), np.hypot(A[:, 0], A[:, 2]))
    for _ in range(6): R = np.where(R > 0, R, np.maximum(np.roll(R, 1, 1), np.roll(R, -1, 1)))
    R = np.maximum.reduce([np.roll(R, i, 1) for i in (-1, 0, 1)])      # so that no pleat stands between two of the places it is measured at
    for _ in range(12): R = np.maximum(R, (np.roll(R, 1, 1) + np.roll(R, -1, 1) + 2 * R) / 4); R[1:] = np.maximum(R[1:], R[:-1] * .985)
    b = (np.arctan2(X[..., 0], X[..., 2]) + TAU) % TAU / TAU * K - .5; v = np.clip((top + .04 - X[..., 1]) / .02 - .5, 0, 58.99); i, j = np.floor(v).astype(int), np.floor(b).astype(int); u, w = v - i, b - j; at = lambda i, j: R[np.clip(i, 0, 59), j % K]; need = ((at(i, j) * (1 - w) + at(i, j + 1) * w) * (1 - u) + (at(i + 1, j) * (1 - w) + at(i + 1, j + 1) * w) * u + gap) * sst(top + .03, top - .05, X[..., 1]); r = np.hypot(X[..., 0], X[..., 2]); k = np.maximum(need / np.maximum(r, 1e-4), 1); return X * np.stack([k, np.ones_like(k), k], -1)
def drawn_out(P, A, how, gap=.007, top=1.02, skip=('sfl', 'sbl', 'sfr', 'sbr')):
    """a robe or a jacket over other clothes: its body is drawn out over them, but not where the sleeves are sewn on; then its normals are taken afresh and made to agree along the seams"""
    out = {}
    for name, (X, N, F) in P.items():
        if name not in skip:
            x = np.abs(F[..., 0]) - (0 if name == 'back' else 1.3); Y = outside(X, N, A, gap - (.004 * (1 - sst(how['side'] - .11, how['side'] - .01, x)) if name == 'right' else 0), top); X = X + (Y - X) * (1 - with_arm(x, F[..., 1], how['side']))[..., None]; M = unit(np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1))); N = np.where((M * N).sum(-1, keepdims=True).mean() < 0, -M, M)
        out[name] = X, N, F
    A = np.concatenate([X.reshape(-1, 3) for X, _, _ in out.values()]); M = np.concatenate([N.reshape(-1, 3) for _, N, _ in out.values()]); _, i = np.unique(np.round(A / 2e-4).astype(int), axis=0, return_inverse=True); i = i.ravel(); S = np.zeros((i.max() + 1, 3)); np.add.at(S, i, M); M = unit(S[i]); k = 0
    for name, (X, N, F) in out.items(): n = N.shape[0] * N.shape[1]; out[name] = X, M[k:k + n].reshape(N.shape), F; k += n
    return out
