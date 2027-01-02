"""Builds a room from the inside: walls bay by bay, floors, ceilings. Beside the mesh it keeps the windows and lamps the light is worked out from, and where people and things belong."""
from functools import lru_cache
from jp import *
KEN, MAT = 1.818, .909
PAPER, FLAME, EMBER, LAMP = 120, 114, 115, 210            # what the shader does with a surface: washi with light behind it, a flame, glowing charcoal, a lantern
MODELS = {}
def room(name, **k):
    def f(fn): MODELS[name] = dict(fn=lambda: fn().done(), foot=(4, 4), aosc=k.pop('aosc', .16), **k); return fn
    return f

@lru_cache(None)
def dominoes(nx, nz):
    """tatami for nx by nz half mats, no four corners meeting where that can be done. [(i, j, w, d)]"""
    for strict in (True, False):
        A = -np.ones((nz, nx), int); out = []; left = [60000]
        if nx * nz % 2: A[nz // 2, nx // 2] = 0; out.append((nx // 2, nz // 2, 1, 1))
        def cross(i, j):                                      # corners finished by filling this cell
            return any(0 < a < nx and 0 < b < nz and (A[b-1:b+1, a-1:a+1] >= 0).all() and len({*A[b-1:b+1, a-1:a+1].ravel()}) == 4 for a, b in ((i, j), (i + 1, j), (i, j + 1), (i + 1, j + 1)))
        def go():
            left[0] -= 1; e = np.argwhere(A < 0)
            if not len(e): return True
            if left[0] < 0: return False
            j, i = e[0]; k = len(out) + 1
            for w, d in (((2, 1), (1, 2)) if (i // 2 + j) % 3 else ((1, 2), (2, 1))):
                if i + w > nx or j + d > nz or (A[j:j+d, i:i+w] >= 0).any(): continue
                A[j:j+d, i:i+w] = k; out.append((i, j, w, d))
                if not (strict and any(cross(i + a, j + b) for a in range(w) for b in range(d))) and go(): return True
                A[j:j+d, i:i+w] = -1; out.pop()
            return False
        if go(): return tuple(out)
    return tuple((i, j, min(2, nx - i), 1) for j in range(nz) for i in range(0, nx, 2))

class Room:
    def __init__(s, w, d, h, wood='susu', wall='shikkui', tint='cream', y=0.):
        s.m = Mesh(); s.w, s.d, s.h, s.wood, s.wl, s.tint, s.y = w, d, h, wood, wall, tint, y; s.panes, s.lamps, s.things, s.spots = [], [], [], {}; s.timber = 'beam'
    def side(s, k):
        """start, direction to the right and inward normal of a wall as somebody inside sees it"""
        w, d = s.w / 2, s.d / 2; return dict(S=(V(w, 0, d), V(-1, 0, 0), V(0, 0, -1)), N=(V(-w, 0, -d), V(1, 0, 0), V(0, 0, 1)), E=(V(w, 0, -d), V(0, 0, 1), V(-1, 0, 0)), W=(V(-w, 0, d), V(0, 0, -1), V(1, 0, 0)))[k]
    def pane(s, a, d, n, u0, u1, y0, y1, kind):
        p = s.panes[-1] if s.panes else None
        if p and p['k'] == kind and p['y'] == (y0, y1) and abs(p['u1'] - u0) < .2 and np.allclose(p['a'], a): p['u1'] = u1; return
        s.panes.append(dict(k=kind, y=(y0, y1), u0=u0, u1=u1, a=a, d=d, n=n))
    def lamp(s, x, y, z, power=1., size=.12, kind='lamp'): s.lamps.append([kind, x, y, z, power, size]); return s
    def put(R, name, x, y, z, rot=0., **k): R.things.append([name, round(float(x), 3), round(float(y), 3), round(float(z), 3), round(float(rot), 3), *([k] if k else [])]); return R
    def spot(s, name, x, y, z, yaw=0.): s.spots.setdefault(name, []).append([round(float(v), 3) for v in (x, y, z, yaw)]); return s
    def done(s):
        P = [[p['k'], *(p['a'] + p['d'] * (p['u0'] + p['u1']) / 2 + V(0, sum(p['y']) / 2, 0)), *(p['d'][[0, 2]] * (p['u1'] - p['u0']) / 2), (p['y'][1] - p['y'][0]) / 2, *(-p['n'][[0, 2]])] for p in s.panes]; area = lambda p: np.hypot(p[4], p[5]) * p[6]; P.sort(key=area, reverse=True); r = lambda L: [[round(float(v), 3) if not isinstance(v, str) else v for v in e] for e in L]
        s.m.meta = dict(room=dict(w=round(s.w, 3), d=round(s.d, 3), h=round(getattr(s, 'top', s.h), 3), panes=r(P[:8]), lamps=r(s.lamps[:8]), put=s.things, spots=s.spots, **({'dim': s.dim} if hasattr(s, 'dim') else {}), **({'rho': s.rho} if hasattr(s, 'rho') else {}))); return s.m

    # ------------------------------------------------------------ walls
    def shoji(s, B, m, a, d, n, p0, p1, q0, q1, o, koshi=.30):
        """one paper screen: lattice of thin laths before the paper, a board at the foot"""
        panel(m, a, d, n, p0 + .02, p1 - .02, q0 + koshi, q1 - .03, o - .006, 'paint', 'white', flag=PAPER, sub=(2, 3)); koshi and panel(m, a, d, n, p0 + .02, p1 - .02, q0 + .03, q0 + koshi, o - .002, 'planks', 'ochre')
        for u0, u1, y0, y1 in ((p0, p0 + .034, q0, q1), (p1 - .034, p1, q0, q1), (p0, p1, q0, q0 + .042), (p0, p1, q1 - .036, q1), *([(p0, p1, q0 + koshi - .016, q0 + koshi + .016)] if koshi else [])): B(u0, u1, y0, y1, o + .014, o - .014, 'beam', 'tea')
        nu, nv = max(2, round((p1 - p0) / .22)), max(2, round((q1 - q0 - koshi) / .205))
        for i in range(1, nu): u = p0 + (p1 - p0) * i / nu; B(u - .004, u + .004, q0 + koshi, q1 - .03, o + .008, o - .008, 'beam', 'ochre')
        for j in range(1, nv): y = q0 + koshi + (q1 - q0 - koshi) * j / nv; B(p0 + .03, p1 - .03, y - .004, y + .004, o + .010, o - .006, 'beam', 'ochre', 'x')
    def fusuma(s, B, m, a, d, n, p0, p1, q0, q1, o, art, right, base):
        """one papered sliding door in a lacquer frame"""
        e = .022; uv = None; lay, pw = (art or (('karakami',), None))
        if pw: i = int(((p0 + p1) / 2) // pw); uv = ((p0 + e) / pw - i, 1 - (q1 - e - base) / pw, (p1 - e) / pw - i, 1 - (q0 + e - base) / pw); l = lay[i % len(lay)]
        else: l = lay[0]
        panel(m, a, d, n, p0 + e, p1 - e, q0 + e, q1 - e, o, l, 'none', uv=uv, sub=(2, 4))
        for u0, u1, y0, y1 in ((p0, p0 + e, q0, q1), (p1 - e, p1, q0, q1), (p0, p1, q0, q0 + e), (p0, p1, q1 - e, q1)): B(u0, u1, y0, y1, o + .012, o - .012, 'paint', 'black')
        t = Mesh(); lathe(t, [(.001, .004), (.021, .004), (.027, .011), (.034, .009), (.036, 0)], 14, layer='metal', pal='bronze'); c = a + d * (p1 - .10 if not right else p0 + .10) + n * o + V(0, q0 + .80, 0); t.xf((np.stack([d, n, np.cross(d, n)], 1), c)); m.put(t)
    def wall(s, k, spec, y0=0., y1=None, head=1.80, off=0., art=None, upper=None, nageshi=True, noren='accent', post=.12, posts=True, wl=None, tint=None, dado=None, kind=None, at=None):
        """w plaster, b boards, k open lattice, s paper screens, S screens drawn half back, H paper window over a low wall, f painted doors, d doorway with a curtain, D plank door, n curtain into the dark, o open, h barred high window, T alcove (needs off), '.' nothing. at: only this stretch of the side, in x or z"""
        m = s.m; a, d, n = s.side(k); a = a + n * off; L = s.w if k in 'SN' else s.d; j = 0 if k in 'SN' else 2
        if at: L = at[1] - at[0]; a = a.copy(); a[j] = at[0] if d[j] > 0 else at[1]
        y1 = s.h if y1 is None else y1; w = L / len(spec); hd = min(y0 + head, y1); wl = wl or s.wl; tint = tint or s.tint; g = lambda L, st: max(1, int(round(L / st)))
        W = lambda p0, p1, q0, q1, o=0., l=wl, t=tint: q1 - q0 > .01 and p1 - p0 > .01 and panel(m, a, d, n, p0, p1, q0, q1, o, l, t, sub=(g(p1 - p0, .5), g(q1 - q0, .5)))
        B = lambda p0, p1, q0, q1, out, back=0., l=s.timber, t=s.wood, gr=None: bar(m, a, d, n, p0, p1, q0, q1, out, l, t, back, gr)
        for i, c in enumerate(spec):
            u0, u1 = i * w, (i + 1) * w; e = post / 2 if posts else 0; p0, p1, um = u0 + e, u1 - e, (u0 + u1) / 2
            if c == '.': continue
            if c == 'w': W(u0, u1, y0, y1); dado and panel(m, a, d, n, u0, u1, y0, y0 + dado[0], .012, dado[1], dado[2], sub=(g(w, .6), 2)); continue
            if c == 'b': W(u0, u1, y0, y1, 0., 'planks', s.wood); [B(u - .02, u + .02, y0, y1, .022) for u in np.linspace(u0, u1, g(w, .45) + 1)[1:-1]]; continue
            if upper and hd < y1 - .05: pw = upper[1]; j = int(um // pw); panel(m, a, d, n, u0, u1, hd, y1, 0., upper[0][j % len(upper[0])], 'none', uv=(u0 / pw - j, 1 - (y1 - y0) / pw, u1 / pw - j, 1 - (hd - y0) / pw), sub=(3, 2))
            else: W(u0, u1, hd, y1)
            if c in 'sS':
                q = (p1 - p0) / 2
                if c == 's': s.shoji(B, m, a, d, n, p0, p0 + q + .02, y0, hd, -.045); s.shoji(B, m, a, d, n, p1 - q - .02, p1, y0, hd, -.008); s.pane(a, d, n, u0, u1, y0 + .3, hd, 'paper')
                else: s.shoji(B, m, a, d, n, p0, p0 + q + .02, y0, hd, -.045); s.shoji(B, m, a, d, n, p0 + .03, p0 + q + .05, y0, hd, -.008); s.pane(a, d, n, u0, um, y0 + .3, hd, 'paper'); s.pane(a, d, n, um, u1, y0, hd, 'open')
            elif c == 'H': W(u0, u1, y0, y0 + .72); B(u0, u1, y0 + .70, y0 + .74, .03, -.08); q = (p1 - p0) / 2; s.shoji(B, m, a, d, n, p0, p0 + q + .02, y0 + .74, hd, -.045, 0); s.shoji(B, m, a, d, n, p1 - q - .02, p1, y0 + .74, hd, -.008, 0); s.pane(a, d, n, u0, u1, y0 + .74, hd, 'paper')
            elif c == 'f': q = (p1 - p0) / 2; s.fusuma(B, m, a, d, n, p0, p0 + q + .012, y0, hd, -.034, art, False, y0); s.fusuma(B, m, a, d, n, p1 - q - .012, p1, y0, hd, -.006, art, True, y0)
            elif c == 'k': [B(u - .015, u + .015, y0, hd, .02, -.02, t=s.wood) for u in np.linspace(p0, p1, g(p1 - p0, .085) + 1)]; [B(p0, p1, y - .02, y + .02, .008, -.03, gr='x') for y in (y0 + .12, y0 + (hd - y0) * .5, hd - .16)]; s.pane(a, d, n, u0, u1, y0, hd, 'lattice')
            elif c in 'do':
                if noren and c == 'd': [panel(m, a, d, n, p0 + (p1 - p0) * j / 3 + .008, p0 + (p1 - p0) * (j + 1) / 3 - .008, hd - .52, hd - .05, -.10, 'cloth', noren, flag=40, sub=(2, 4)) for j in range(3)]; B(p0, p1, hd - .06, hd - .035, -.085, -.115, 'bamboo', 'ochre', 'x')
                s.pane(a, d, n, u0, u1, y0, hd - (.5 if noren and c == 'd' else 0), 'open')
            elif c == 'n': panel(m, a, d, n, u0, u1, y0, hd, -.55, 'planks', 'soot'); [quad(m, *[a + d * u + n * o + V(0, y, 0) for u, o, y in Q], 'planks', 'soot', n=N) for Q, N in ((((p0, 0, y0), (p0, -.55, y0), (p0, -.55, hd), (p0, 0, hd)), d), (((p1, -.55, y0), (p1, 0, y0), (p1, 0, hd), (p1, -.55, hd)), -d))]; [panel(m, a, d, n, p0 + (p1 - p0) * j / 2 + .006, p0 + (p1 - p0) * (j + 1) / 2 - .006, hd - 1.05, hd - .05, -.05, 'cloth', noren, flag=14, sub=(2, 5)) for j in range(2)]
            elif c == 'D':
                q = (p1 - p0) / 2
                for x0, x1, o in ((p0, p0 + q + .02, -.05), (p1 - q - .02, p1, -.005)): panel(m, a, d, n, x0, x1, y0, hd, o, 'planks', s.wood, sub=(2, 3)); [B(x0, x1, y - .035, y + .035, o + .03, o, gr='x') for y in (y0 + .16, y0 + (hd - y0) * .5, hd - .16)]; [B(x - .05, x, y0, hd, o + .022, o) for x in (x0 + .05, x1)]
            elif c == 'h': y2, y3 = y0 + (hd - y0) * .52, hd - .04; W(u0, u1, y0, y2); W(u0, u1, y3, hd); W(u0, p0 + .06, y2, y3); W(p1 - .06, u1, y2, y3); [B(u - .024, u + .024, y2, y3, .0, -.07) for u in np.linspace(p0 + .1, p1 - .1, g(p1 - p0 - .2, .13) + 1)]; B(p0, p1, y2 - .05, y2, .04, -.09, gr='x'); B(p0, p1, y3, y3 + .05, .04, -.09, gr='x'); s.pane(a, d, n, p0, p1, y2, y3, 'lattice')
            elif c == 'T':
                P = lambda u, y, o: a + d * u + n * o + V(0, y, 0); D = -off; q = lambda *Q, l, t, N, sub=(1, 1): quad(m, *[P(*x) for x in Q], l, t, n=N, sub=sub); y2 = y0 + .11
                q((p0, y2, 0), (p1, y2, 0), (p1, y2, D), (p0, y2, D), l='itanoma', t='none', N=UP, sub=(3, 2)); B(p0, p1, y0, y2, .0, -.10, 'paint', 'black', 'x'); q((p0, y2, D), (p1, y2, D), (p1, y1, D), (p0, y1, D), l='tsuchikabe', t=kind or 'moss', N=n, sub=(4, 5)); q((p0, y2, 0), (p0, y2, D), (p0, y1, D), (p0, y1, 0), l='tsuchikabe', t=kind or 'moss', N=d, sub=(2, 5)); q((p1, y2, D), (p1, y2, 0), (p1, y1, 0), (p1, y1, D), l='tsuchikabe', t=kind or 'moss', N=-d, sub=(2, 5)); B(u0, u1, hd + .10, hd + .16, .02, -.06, gr='x')   # the wall over it is there already, like that of any other bay
        if posts:
            for i in range(len(spec) + 1):
                if '.' in (spec[max(0, i - 1)], spec[min(len(spec) - 1, i)]) and (i in (0, len(spec)) or spec[i - 1:i + 1] == '..'): continue
                u = min(max(i * w, .03), L - .03); B(u - post / 2, u + post / 2, y0, y1, .028, -.09)
        for i, c in enumerate(spec):
            if c in 'wb.T': (nageshi and c == 'w' and hd < y1 - .2 and B(i * w, (i + 1) * w, hd + .02, hd + .12, .034, gr='x')); continue
            u0, u1 = i * w, (i + 1) * w; B(u0, u1, hd - .005, hd + (.12 if nageshi else .06), .036, -.08, gr='x'); c not in 'don' and B(u0, u1, y0 - .02, y0 + .012, .03, -.08, gr='x')
        B(0, L, y1 - .045, y1, .05, gr='x'); i = 0                 # a second skin outside, so that no sunlight creeps in along the edges
        while i < len(spec):
            c = spec[i]; j = i + 1; low = dict(H=y0 + .70, h=y0 + (hd - y0) * .5).get(c, y1 + .1 if c in 'wbfTCnD' else None)
            while j < len(spec) and spec[j] == c: j += 1
            if low: panel(m, a, d, n, i * w - (.22 if i == 0 else 0), j * w + (.22 if j == len(spec) else 0), y0 - .7, low, -(abs(off) + .16 if c in 'TC' else .74 if c == 'n' else .16), 'planks', 'soot')
            i = j
        return s

    # ------------------------------------------------------------ floors and ceilings
    def flat(s, x0, z0, x1, z1, y, layer, pal='none', up=1, step=.6, turn=False):
        nu, nv = max(1, round((x1 - x0) / step)), max(1, round((z1 - z0) / step)); X, Z = np.meshgrid(np.linspace(x0, x1, nu + 1), np.linspace(z0, z1, nv + 1)); U = np.stack([Z, X] if turn else [X, Z], -1); grid(s.m, np.stack([X, np.full_like(X, y), Z], -1), UP * up, U, layer, pal); return s
    def earth(s, y=0., layer='doma'): return s.flat(-s.w / 2, -s.d / 2, s.w / 2, s.d / 2, y, layer)
    def sill(s): z = s.d / 2; return box(s.m, -s.w / 2 - .06, -.60, z - .04, s.w / 2 + .06, .012, z + .20, 'kiriishi', 'none', faces='ZYzxX', taper=.02) and s or s
    def kerb(s, x0, z0, x1, z1, y, edges='Z', pal='tea'):
        """the front board and the heavy edge beam of a raised floor"""
        for e in edges:
            b = dict(Z=(x0, z1 - .13, x1, z1 + .02), z=(x0, z0 - .02, x1, z0 + .13), X=(x1 - .13, z0, x1 + .02, z1), x=(x0 - .02, z0, x0 + .13, z1))[e]; box(s.m, b[0], y - .15, b[1], b[2], y + .004, b[3], 'beam', pal, faces='xXzZY'); f = dict(Z=(x0, z1 - .05, x1, z1 - .03), z=(x0, z0 + .03, x1, z0 + .05), X=(x1 - .05, z0, x1 - .03, z1), x=(x0 + .03, z0, x0 + .05, z1))[e]; box(s.m, f[0], 0, f[1], f[2], y - .15, f[3], 'planks', s.wood, faces='xXzZ')
        return s
    def boards(s, x0, z0, x1, z1, y, turn=False, pal='none', layer='itanoma'): return s.flat(x0, z0, x1, z1, y, layer, pal, turn=turn)
    def mats(s, x0, z0, x1, z1, y, heri='navy'):
        nx, nz = max(1, round((x1 - x0) / MAT)), max(1, round((z1 - z0) / MAT)); u, v = (x1 - x0) / nx, (z1 - z0) / nz; g, t = .0020, .030; s.m and Room.flat(s, x0, z0, x1, z1, y - .012, 'paint', 'soot', step=2.)
        for i, j, w, d in dominoes(nx, nz):
            a, b, c, e = x0 + i * u + g, z0 + j * v + g, x0 + (i + w) * u - g, z0 + (j + d) * v - g; long = w >= d; r = (i * 7 + j * 13) % 5 * .11
            if long: P = [(a, b + t, c, e - t), (a, b, c, b + t), (a, e - t, c, e)]
            else: P = [(a + t, b, c - t, e), (a, b, a + t, e), (c - t, b, c, e)]
            for q, (a0, b0, a1, b1) in enumerate(P):
                X, Z = np.meshgrid(np.linspace(a0, a1, (3 if long else 2) if not q else 3), np.linspace(b0, b1, (2 if long else 3) if not q else 2) if long else np.linspace(b0, b1, 3)) if not q else np.meshgrid(np.linspace(a0, a1, 3 if long else 2), np.linspace(b0, b1, 2 if long else 3)); U = np.stack([Z - b0 + r, X - a0 + r] if long else [X - a0 + r, Z - b0 + r], -1); grid(s.m, np.stack([X, np.full_like(X, y + (.0015 if q else 0)), Z], -1), UP, U, 'cloth' if q else 'tatami', heri if q else 'none')
        return s
    def ceiling(s, kind='sao', y=None, x0=None, z0=None, x1=None, z1=None, pal='tea'):
        y = s.h if y is None else y; x0 = -s.w / 2 if x0 is None else x0; x1 = s.w / 2 if x1 is None else x1; z0 = -s.d / 2 if z0 is None else z0; z1 = s.d / 2 if z1 is None else z1; m = s.m
        if kind == 'go':                                      # coffers: painted panels in a lacquered grid
            nx, nz = round((x1 - x0) / MAT), round((z1 - z0) / MAT); X, Z = np.linspace(x0, x1, nx + 1), np.linspace(z0, z1, nz + 1)
            for i in range(nx):
                for j in range(nz): p, q = (i % 4) / 4, (j % 4) / 4; quad(m, (X[i], y, Z[j]), (X[i + 1], y, Z[j]), (X[i + 1], y, Z[j + 1]), (X[i], y, Z[j + 1]), 'tenjo', uv=(p, q, p + .25, q + .25), n=-UP)
            for x in X: box(m, x - .035, y - .07, z0, x + .035, y, z1, 'paint', 'black', faces='xXy')
            for z in Z: box(m, x0, y - .072, z - .035, x1, y, z + .035, 'paint', 'black', faces='zZy')
            for x in X[1:-1]:
                for z in Z[1:-1]: box(m, x - .05, y - .078, z - .05, x + .05, y - .070, z + .05, 'metal', 'gold', faces='xXzZy')
        else:
            s.flat(x0, z0, x1, z1, y, 'shiraki' if pal == 'sugi' and kind == 'sao' else 'planks', pal if kind == 'sao' else s.wood, -1, .7)
            if kind == 'sao': [box(m, x0, y - .034, z - .015, x1, y, z + .015, 'beam', 'dark', faces='zZy') for z in np.linspace(z0, z1, max(2, round((z1 - z0) / .455)) + 1)[1:-1]]
            if kind == 'hari':
                [box(m, x - .055, y - .15, z0, x + .055, y, z1, 'beam', s.wood, faces='xXy') for x in np.linspace(x0, x1, max(2, round((x1 - x0) / .909)) + 1)[1:-1]]
                for z in np.linspace(z0, z1, max(1, round((z1 - z0) / 2.7)) + 1)[1:-1]: box(m, x0, y - .44, z - .12, x1, y - .14, z + .12, 'beam', s.wood, faces='zZyY')
        s.lid = y; return s
    def eave(s, sides='S', run=1.05, y=None, drop=.30, pal='dark'):
        """outer edge of the roof, seen looking up through a window; also keeps the sky off the ceiling"""
        y = (s.lid if y is None else y) + .10; w, d = s.w / 2 + .25, s.d / 2 + .25; box(s.m, -w, y, -d, w, y + .12, d, 'planks', 'dark', faces='yYxXzZ')
        for k in sides:
            a, r, n = s.side(k); L = s.w if k in 'SN' else s.d; q = lambda u, o, yy: a + r * u - n * o + V(0, yy, 0); quad(s.m, q(-.3, 0, y + .02), q(L + .3, 0, y + .02), q(L + .3, run, y - drop), q(-.3, run, y - drop), 'planks', pal, n=-UP + n * .2)
            for u in np.arange(-.2, L + .25, .42): sweep(s.m, [q(u, -.02, y - .04), q(u, run - .04, y - drop - .05)], [(-.026, .035), (-.026, -.035), (.026, -.035), (.026, .035)], 'beam', pal, closed=True)
        return s
    def loft(s, y, rise, under='thatch', pal='none', wood=None, over=.9, beams=3, along='x'):
        """open roof space: ridge along x (or z), rafters, tie beams"""
        m = s.m; wood = wood or s.wood; X, Z = (s.w / 2, s.d / 2) if along == 'x' else (s.d / 2, s.w / 2); T = Mesh(); k = rise / Z
        for sg in (1, -1): quad(T, (-X - .2, y - k * over, sg * (Z + over)), (X + .2, y - k * over, sg * (Z + over)), (X + .2, y + rise, 0), (-X - .2, y + rise, 0), under, pal, n=V(0, -1, -sg * k), sub=(6, 4)); [sweep(T, [V(x, y - k * over - .05, sg * (Z + over)), V(x, y + rise - .06, 0)], [(-.05, .05), (-.05, -.05), (.05, -.05), (.05, .05)], 'beam', wood, closed=True) for x in np.arange(-X + .4, X, .9)]; [cyl(T, (-X, y + rise * f - .11, sg * Z * (1 - f)), (X, y + rise * f - .11, sg * Z * (1 - f)), .06, None, 7, 'beam', wood, False) for f in (.35, .7)]
        for x in (-X, X): quad(T, (x, y, -Z), (x, y, Z), (x, y + rise, 0), (x, y + rise, 0), s.wl, s.tint, n=V(-np.sign(x), 0, 0), sub=(5, 4))
        for x in np.linspace(-X, X, beams + 2)[1:-1]: sweep(T, [V(x, y - .05, -Z), V(x, y + .06, -Z * .4), V(x, y + .06, Z * .4), V(x, y - .05, Z)], [(-.12, .15), (-.12, -.15), (.12, -.15), (.12, .15)], 'beam', wood, closed=True); box(T, x - .08, y + .15, -.08, x + .08, y + rise, .08, 'beam', wood, faces='xXzZ', grain='y')
        cyl(T, (-X, y + rise - .14, 0), (X, y + rise - .14, 0), .11, None, 8, 'beam', wood, False); m.put(T, rot=0 if along == 'x' else np.pi / 2); s.top = y + rise; return s
