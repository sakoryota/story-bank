"""The heads of the town for whoever builds on them: their shape, how far off the skin lies in any direction (hair, hats, beards), the neck they stand on, and the features of everybody one meets. heads.py wrote it all down (heads.npz, assets/castle/kao.bin.gz).
Local frame: metres, origin at the middle of the head, the crown at y +.115, the chin at -.112 (a woman's -.102, a child's -.092), +z is the face, the wearer's left is +x."""
import numpy as np, os, functools, gzip, json
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = np.load(HERE + '/heads.npz'); TAU = 2 * np.pi
def V(*a): return np.array(a, float)
def unit(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
def sst(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
C0 = V(0, -.006, .004); AXIS = -.025; LOW = np.linspace(-.150, -.050, 51)                         # from where cast looks; the upright line in the middle of a neck and the heights at which it was measured (heads.py)
# whose head it is -> which of the three it was made from, and where on it the lips meet: a man, an old one, three for the stage; a woman, a princess on the stage; a child
WHO = {**{w: dict(kind='m', seam=-.0677) for w in 'moab'}, **{w: dict(kind='f', seam=-.0620) for w in 'fc'}, 'k': dict(kind='k', seam=-.0571)}
def aim(th, ph): return np.stack([np.sin(th) * np.cos(ph), np.sin(ph), np.cos(th) * np.cos(ph)], -1)
def bilinear(A, r, c):
    r, c = np.clip(r, 0, A.shape[0] - 1.0001), np.clip(c, 0, A.shape[1] - 1.0001); i, j = r.astype(int), c.astype(int); f, g = r - i, c - j; return (A[i, j] * (1 - g) + A[i, j + 1] * g) * (1 - f) + (A[i + 1, j] * (1 - g) + A[i + 1, j + 1] * g) * f
def cast(D, w, bare=False):
    """how far from C0 the skin lies in the directions D: skull, face and neck, without the ears"""
    D = np.asarray(D, float); A = DATA['cast' + w['kind']]; return bilinear(A, (np.arcsin(np.clip(D[..., 1], -1, 1)) / np.pi + .5) * (A.shape[0] - 1), (np.arctan2(D[..., 0], D[..., 2]) / TAU + .5) * (A.shape[1] - 1))
def solid(p, w): d = p - C0; r = np.linalg.norm(d, axis=-1); return r - cast(d / np.maximum(r, 1e-9)[..., None], w)
@functools.lru_cache(None)
def neck(kind):
    """the neck under a head: the edge where the one ends and the other begins (48 points once round from behind, and the way the skin faces there), and how far out the skin lies below that edge, for (angle, height)"""
    R, A, P = DATA['ring' + kind].astype(float), DATA['neck' + kind].astype(float), DATA['P' + kind]; N = DATA['N' + kind][np.sqrt(((P[None] - R[:, None]) ** 2).sum(-1)).argmin(1)].astype(float); a = np.arctan2(R[:, 0], R[:, 2] - AXIS); r = np.hypot(R[:, 0], R[:, 2] - AXIS); per = lambda v: (lambda x: np.interp(x, np.concatenate([a - TAU, a, a + TAU]), np.tile(v, 3))); edge, far = per(R[:, 1]), per(r)
    th = np.linspace(-np.pi, np.pi, A.shape[1]); y, e = np.meshgrid(LOW, edge(th), indexing='ij'); A = np.where(y > e - .0015, far(th)[None], A)
    for _ in range(2): A[:, 1:-1] = (A[:, :-2] + 2 * A[:, 1:-1] + A[:, 2:]) / 4
    return R, N, a, edge, lambda q, h: bilinear(A, (np.asarray(h, float) - LOW[0]) / (LOW[1] - LOW[0]), (np.mod(np.asarray(q, float) + np.pi, TAU) / TAU) * (A.shape[1] - 1))
@functools.lru_cache(None)
def folk():
    """everybody's features (kao.bin.gz, read as js/castle/folk.js reads it): notes, and for each row how far every point is moved"""
    raw = gzip.decompress(open(HERE + '/../../assets/castle/kao.bin.gz', 'rb').read()); i = raw.index(b'\n') + 1; J = json.loads(raw[:i]); q = np.frombuffer(raw[i:], np.uint8); h = len(q) // 2; B = np.empty(len(q), np.uint8); B[0::2], B[1::2] = q[:h], q[h:]; A = np.cumsum(B.view(np.int16).reshape(J['rows'], 4, J['points']).astype(np.int64), axis=-1).astype(np.int16); return J, A
def mesh(w):
    """a whole head: points, normals, where on the picture, which point each corner is, what it is (0 skin, 252 lash, 253 tooth, 254 and 255 left and right eye), how far it is from the edge at the neck, triangles"""
    k = w['kind']; i = DATA['i'].astype(int); return DATA['P' + k][i].astype(float), DATA['N' + k][i].astype(float), DATA['u'].astype(float), i, DATA['f'].astype(int), DATA['far' + k][i].astype(float), DATA['t'].astype(int)
def features(w, row):
    """how far every point of a plain head is moved for whoever has that row, and the way the skin faces there then. js/castle/folk.js, featured, does the same"""
    A = folk()[1][row]; n = unit(np.round(DATA['N' + w['kind']].astype(float) * 127) / 127); x = np.stack([n[:, 2], 0 * n[:, 0], -n[:, 0]], 1); l = np.linalg.norm(x, axis=1, keepdims=True); x = np.where(l > 1e-3, x / np.maximum(l, 1e-3), [[1., 0, 0]]); y = np.cross(n, x); b = np.stack([A[3].astype(np.uint16) & 255, A[3].astype(np.uint16) >> 8], 1).astype(np.uint8).view(np.int8) / 127.; t = np.sign(b) * b * b * 1.5
    return A[:3].T * 2e-6, unit(n + x * t[:, :1] + y * t[:, 1:])
