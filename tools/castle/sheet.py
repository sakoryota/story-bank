# A sheet of music for orchestra.py: notes and chords are written here in beats, then played with breath, swell and a pulse that gives way at the end of a line.
#   notes    "D5:1.5 E5:.5 F#5 A5 | B5:3 -:1 |"   a length holds until another is written, | must fall on the bar, - is a rest
#            after a note  ,  a breath    '  short    >  leaned on    _  begun afresh    ^  slid into from below    ~  shaken
#   chords   "D | Bm7 | A7sus4:2 A7:2"           one to a bar unless a length says otherwise
import itertools, re
import numpy as np
import orchestra as O

SR = O.SR; PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
KIND = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'M7': (0, 4, 7, 11), 'm7': (0, 3, 7, 10), 'mM7': (0, 3, 7, 11), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), 'add9': (0, 4, 7, 2), 'madd9': (0, 3, 7, 2), '9': (0, 4, 7, 10, 2), 'm9': (0, 3, 7, 10, 2), 'M9': (0, 4, 7, 11, 2), 'sus4': (0, 5, 7), 'sus2': (0, 2, 7), '7sus4': (0, 5, 7, 10),
        '9sus4': (0, 5, 7, 10, 2), 'dim': (0, 3, 6), 'dim7': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10), 'aug': (0, 4, 8), '5': (0, 7), '7b9': (0, 4, 7, 10, 1), '69': (0, 4, 7, 9, 2), '7b5': (0, 4, 6, 10), '7#5': (0, 4, 8, 10)}
# where each instrument sits when it fills a chord
SITS = dict(vn=(67, 84), v2=(60, 76), va=(55, 69), vc=(45, 62), cb=(29, 45), hn=(50, 67), tp=(60, 77), tb=(46, 62), tu=(31, 46), fl=(72, 90), ob=(65, 82), cl=(57, 76), bn=(43, 60), vt=(62, 79), ct=(43, 62), solo=(67, 88), pz=(62, 81), pa=(55, 72), pc=(43, 60), pb=(29, 45), sp=(62, 81), sa=(55, 72), sc=(43, 62), sb=(29, 45), fs=(72, 91), os=(65, 82), cs=(57, 77), bs=(43, 60), hs=(50, 67), ts=(60, 77), bbs=(46, 62), koto=(50, 81), harp=(36, 88))
SPAN = dict(vn=(55, 93), v2=(55, 90), va=(48, 84), vc=(36, 79), cb=(28, 57), vt=(55, 90), ct=(36, 77), solo=(55, 98), hn=(38, 78), tp=(54, 84), tb=(36, 70), tu=(28, 58), fl=(60, 98), ob=(58, 91), cl=(50, 90), bn=(38, 72), pz=(55, 91), pa=(48, 84), pc=(36, 77), pb=(28, 60), sp=(55, 91), sa=(48, 84), sc=(36, 77), sb=(28, 60), harp=(24, 103), glock=(77, 108), fs=(67, 98), os=(58, 91), cs=(50, 91), bs=(34, 72), hs=(38, 78), ts=(53, 84), bbs=(34, 68), timp=(38, 58), koto=(43, 88), shaku=(53, 90), fue=(58, 96), ro=(50, 80), myaku=(24, 60), soko=(24, 57), kasumi=(36, 96))
GOES = {'harp', 'koto', 'glock', 'timp', 'pz', 'pa', 'pc', 'pb', 'sp', 'sa', 'sc', 'sb', 'fs', 'os', 'cs', 'bs', 'hs', 'ts', 'bbs', 'myaku'}      # struck, plucked, short
SHORT = dict(vn='sp', v2='sp', va='sa', vc='sc', cb='sb', fl='fs', ob='os', cl='cs', bn='bs', hn='hs', tp='ts', tb='bbs')


def midi(n): q = re.fullmatch(r'([A-G])([#b]*)(-?\d)', n); return PC[q[1]] + q[2].count('#') - q[2].count('b') + 12 * (int(q[3]) + 1)
def chord(c): q = re.fullmatch(r'([A-G][#b]*)([^/]*)(?:/([A-G][#b]*))?', c); pc = lambda n: (PC[n[0]] + n.count('#') - n.count('b')) % 12; return pc(q[1]), KIND[q[2]], pc(q[3]) if q[3] else pc(q[1])
def tones(c): r, k, b = c; return [(r + i) % 12 for i in k]


class Sheet:
    def __init__(s, name, bpm, beats=4, wet=1., mix=None, seed=0, open=False): s.name, s.bpm, s.beats, s.wet, s.mix, s.seed, s.open = name, bpm, beats, wet, mix or {}, seed, open; s.ev, s.harm, s.forces, s.tempi, s.trouble = [], [], [(0, .5)], [(0, 1.)], []; s.lines = {}
    # ---- time and strength
    def b(s, bar): return bar * s.beats
    def force(s, *pts): s.forces = sorted([p for p in s.forces if p[0] not in dict(pts)] + list(pts)); return s
    def pace(s, *pts): s.tempi = sorted([p for p in s.tempi if p[0] not in dict(pts)] + list(pts)); return s
    def at(s, beat): x = np.asarray(beat) / s.beats; return np.interp(x, [p[0] for p in s.forces], [p[1] for p in s.forces])
    # ---- what is written
    def chords(s, bar, text):
        t = s.b(bar)
        for cell in text.split('|'):
            c = cell.split(); L = [(q.split(':') + [None])[:2] for q in c]; free = [q for q in L if q[1] is None]; left = s.beats - sum(float(q[1]) for q in L if q[1])
            if L and abs(sum(float(q[1] or left / len(free)) for q in L) - s.beats) > 1e-6: s.trouble.append(f'chords: "{cell.strip()}" is not a bar')
            for n, d in L: d = float(d or left / len(free)); s.harm.append((t, d, chord(n), n)); t += d
        s.harm.sort(key=lambda h: h[0]); return s
    def over(s, a, b): return [h for h in s.harm if h[0] < s.b(b) - 1e-6 and h[0] + h[1] > s.b(a) + 1e-6]
    def chord_at(s, beat): return next((h for h in reversed(s.harm) if h[0] <= beat + 1e-6), s.harm[0] if s.harm else None)
    def read(s, bar, text, who=''):
        t, d, out, start = s.b(bar), 1., [], s.b(bar)
        for w in text.replace('|', ' | ').split():
            if w == '|':
                if abs((t - start) / s.beats - round((t - start) / s.beats)) > 1e-6: s.trouble.append(f'{who}: the bar before beat {t:g} (bar {t / s.beats:.2f}) does not add up')
                continue
            q = re.fullmatch(r"([A-G][#b]*-?\d|-)([,'>_^~]*)(?::([\d.]+))?([,'>_^~]*)", w)
            if not q: s.trouble.append(f'{who}: "{w}"?'); continue
            d = float(q[3]) if q[3] else d
            if q[1] != '-': out.append((t, d, midi(q[1]), q[2] + q[4]))
            t += d
        return out
    def line(s, who, bar, text, up=0, e=0., take=0, legato=True, gate=1., times=1, phrase=.07):
        """a tune, or anything written out. who: one instrument or several in unison, 'vn v2:-12 fl:12' to give some of them another octave"""
        notes = s.read(bar, text, who); length = max((n[0] + n[1] for n in notes), default=0) - s.b(bar); bars = int(np.ceil(length / s.beats - 1e-6))
        for w in who.split():
            name, add = (w.split(':') + [0])[:2]; add = int(add) + up; P = []
            for r in range(times):
                for i, (t, d, m, f) in enumerate(notes): P.append((t + r * s.b(bars), d, m + add, f))
            run = 0; breaks = [0] + [i for i in range(1, len(P)) if P[i][0] > P[i - 1][0] + P[i - 1][1] + 1e-6 or ',' in P[i - 1][3]] + [len(P)]
            for a, b in zip(breaks, breaks[1:]):
                lo, hi = SPAN.get(name, (0, 127)); fold = 12 if any(p[2] < lo for p in P[a:b]) else -12 if any(p[2] > hi for p in P[a:b]) else 0; P[a:b] = [(t, d, m + fold, f) for t, d, m, f in P[a:b]]      # a line that leaves an instrument's reach is played an octave nearer, whole
                top = np.mean([p[2] for p in P[a:b]] or [60]); T0, T1 = P[a][0], P[b - 1][0] + P[b - 1][1]
                for i in range(a, b):
                    t, d, m, f = P[i]; u = (t + d / 2 - T0) / max(1e-6, T1 - T0); x = e + (phrase * (np.sin(np.pi * u ** .85) - .5) + .011 * (m - top) if b - a > 2 else 0) + (.10 if '>' in f else 0); joined = legato and i > a and P[i - 1][2] != m and not set("'_") & set(f) and "'" not in P[i - 1][3]; last = i == b - 1 or P[i + 1][2] == m or '_' in P[i + 1][3]
                    s.ev.append(dict(who=name, t=t, d=d * (gate if last or name in GOES else 1.) - (min(.16, d * .14) if last and name not in GOES and gate == 1. else 0), m=m, e=x, join=joined, f=f, take=take, tune=True))
        return s
    def play(s, name, t, d, m, e=0., **k): s.ev.append({**dict(who=name, t=t, d=d, m=m, e=e, join=False, f='', take=0, tune=False), **k}); return s
    # ---- what follows from the chords
    def voicing(s, a, b, seats):
        """the smoothest way for these players to move through the chords of bars a to b: thirds and sevenths are never missing, nobody leaps, no two move in bare fifths"""
        H = s.over(a, b); beam = [(0., [])]; R = [SITS[n] if isinstance(n, str) else n for n in seats]
        for t, d, c, _ in H:
            T = tones(c); bass = c[2]; third = T[1] if len(T) > 2 else None; rest = set(T[3:]); opts = []
            for v in itertools.product(*[[m for m in range(lo, hi + 1) if m % 12 in T or m % 12 == bass] for lo, hi in R]):
                if any(x - y < 1 or x - y > 14 for x, y in zip(v, v[1:])): continue
                P = [m % 12 for m in v]; q = 0.
                if third is not None and third not in P: q += 9
                q += 4 * len(rest - set(P)) + (3 * max(0, P.count(third) - 1) if third is not None and c[1][1] == 4 else 0) + 3 * sum(max(0, P.count(x) - 1) for x in rest) + (1.5 if T[2 if len(T) > 2 else 1] not in P and len(v) > 2 else 0) + (.8 if T[0] not in P and len(v) > 3 else 0)
                q += sum(4 for x, y in zip(v, v[1:]) if (x - y < 5 and y < 50) or (x - y < 3 and y < 62) or x - y < 2) + .06 * sum(abs(m - (lo + hi) / 2) for m, (lo, hi) in zip(v, R)); opts.append((q, v))
            opts.sort(); opts = opts[:160]; new = []
            for cost, path in beam:
                for q, v in opts:
                    if path:
                        w, w0 = path[-1], 0.
                        for i, (x, y) in enumerate(zip(w, v)): w0 += abs(y - x) + (3 if abs(y - x) > 5 else 0)
                        for i in range(len(v)):
                            for j in range(i + 1, len(v)):
                                if v[i] != w[i] and v[j] != w[j] and (v[i] - v[j]) % 12 == (w[i] - w[j]) % 12 and (v[i] - v[j]) % 12 in (0, 7): w0 += 5
                        q += w0
                    new.append((cost + q, path + [v]))
            new.sort(key=lambda z: z[0]); seen, beam = set(), []
            for z in new:
                k = tuple(z[1][-2:])
                if k not in seen: seen.add(k); beam.append(z)
                if len(beam) >= 40: break
        return H, beam[0][1] if beam else []
    def pad(s, who, a, b, e=-.12, seats=None, beat=None, rebow=2, take=0, gate=None):
        """long chords. who: 'v2 va vc' from the top down. beat: a rhythm of lengths to repeat the chord in, instead of holding it"""
        names = who.split(); H, V = s.voicing(a, b, seats or names)
        for i, n in enumerate(names):
            if beat:
                L = [float(x) for x in beat.split()]
                for (t, d, c, _), v in zip(H, V):
                    lo, hi = max(t, s.b(a)), min(t + d, s.b(b)); u, k = s.b(a), 0
                    while u < hi - 1e-6:
                        l = abs(L[k % len(L)])
                        if u >= lo - 1e-6 and L[k % len(L)] > 0: s.play(n, u, min(l, hi - u) * (gate or .92), v[i], e + (.04 if abs(u / s.beats - round(u / s.beats)) < 1e-6 else -.01), take=take)
                        u += l; k += 1
                continue
            hold = None
            for j, ((t, d, c, _), v) in enumerate(zip(H, V)):
                lo, hi = max(t, s.b(a)), min(t + d, s.b(b))
                if hold and hold[2] == v[i] and hi - hold[0] <= rebow * s.beats + 1e-6: hold[1] = hi - hold[0]; continue
                if hold: s.ev.append(dict(who=n, t=hold[0], d=hold[1] - (.12 if hold[2] == v[i] else 0), m=hold[2], e=e, join=hold[3], f='', take=take, tune=False))
                hold = [lo, hi - lo, v[i], bool(hold) and hold[2] != v[i]]
            if hold: s.ev.append(dict(who=n, t=hold[0], d=hold[1] * .97, m=hold[2], e=e, join=hold[3], f='', take=take, tune=False))
        return s
    def bass(s, who, a, b, e=-.06, beat=None, lo=None, fifth=False, walk=False):
        """the lowest note of each chord. beat: a rhythm to repeat it in. fifth: take turns with the fifth. walk: step into the next one"""
        for w in who.split():
            n, add = (w.split(':') + [0])[:2]; add = int(add); low = lo or SITS[n][0]; last = None; H = s.over(a, b)
            for j, (t, d, c, _) in enumerate(H):
                pc = c[2]; near = [m for m in range(low, low + 19) if m % 12 == pc]; m = min(near, key=lambda q: (abs(q - last) if last is not None else abs(q - low - 6)) + .25 * max(0, q - low - 12)); t0, t1 = max(t, s.b(a)), min(t + d, s.b(b)); nxt = H[j + 1][2][2] if j + 1 < len(H) else None
                if beat:
                    L = [float(x) for x in beat.split()]; u, k, turn = s.b(a), 0, 0; five = next((q for q in range(m - 7, m + 8) if q % 12 == (c[0] + 7) % 12 and q >= SPAN[n][0]), m) if (c[0] + 7) % 12 in tones(c) else m
                    while u < t1 - 1e-6:
                        l = abs(L[k % len(L)])
                        if u >= t0 - 1e-6 and L[k % len(L)] > 0: s.play(n, u, min(l, t1 - u) * .9, (five if fifth and turn % 2 else m) + add, e + (.05 if abs(u / s.beats - round(u / s.beats)) < 1e-6 else 0)); turn += 1
                        u += l; k += 1
                else:
                    step = None
                    if walk and nxt is not None and d >= 2 and (nxt - pc) % 12 in (3, 4, 5, 7, 8, 9): step = m + (2 if (nxt - pc) % 12 < 6 else -2); step = min((q for q in range(step - 1, step + 2) if q % 12 in s.scale), key=lambda q: abs(q - step), default=None) if getattr(s, 'scale', None) else None
                    s.ev.append(dict(who=n, t=t0, d=t1 - t0 - (1 if step else .04), m=m + add, e=e, join=last is not None and last != m and n not in GOES, f='', take=0, tune=False))
                    if step: s.ev.append(dict(who=n, t=t1 - 1, d=.98, m=step + add, e=e - .03, join=n not in GOES, f='', take=0, tune=False))
                last = m
        return s
    def key(s, root, minor=False): r = PC[root[0]] + root.count('#') - root.count('b'); s.scale = {(r + i) % 12 for i in ((0, 2, 3, 5, 7, 8, 10, 11) if minor else (0, 2, 4, 5, 7, 9, 11))}; return s
    def stack(s, c, lo, n, hi=96): T = tones(c); base = next(m for m in range(lo, lo + 12) if m % 12 == c[2]); up = [m for m in range(base + 5, hi) if m % 12 in T and (m >= 48 or m % 12 in (c[2], (c[0] + 7) % 12, c[0]))]; return ([base] + up)[:n]
    def arp(s, who, a, b, shape, each=.5, lo=43, e=-.12, ring=None, hi=96):
        """a broken chord. shape: which rung of the chord comes when, e.g. '0 2 3 4 5 4 3 2'; '.' waits. Bowed and blown, it is one unbroken line"""
        S = shape.split(); bow = who not in GOES; last = None
        for t, d, c, _ in s.over(a, b):
            t0, t1 = max(t, s.b(a)), min(t + d, s.b(b)); L = s.stack(c, lo, 12, hi); k = round((t0 - s.b(a)) / each)
            for i in range(int(round((t1 - t0) / each))):
                q = S[(k + i) % len(S)]
                if q == '.': continue
                for z in q.split('+'): j = int(z); m = L[min(j, len(L) - 1)]; s.play(who, t0 + i * each, each if bow else ring or each * 3, m, e + (.05 if (k + i) % len(S) == 0 else 0) - .02 * (i % 2), join=bow and last not in (None, m)); last = m
        return s
    def sweep(s, who, t, d, lo, hi, e=0., scale=None, down=False):
        """a glissando through the scale"""
        Q = [m for m in range(lo, hi + 1) if m % 12 in (scale or s.scale)]; Q = Q[::-1] if down else Q
        for i, m in enumerate(Q): u = i / len(Q); s.play(who, t + d * u ** (.85 if not down else 1.1), 2.5, m, e - .22 + .22 * u)
        return s
    def drums(s, who, a, b, pattern, e=0., grid=.25, up=0.):
        """X strong, x middling, o light, . nothing; one sign for each grid of a beat"""
        P = pattern.replace(' ', '').replace('|', ''); n = int(round(s.b(b - a) / grid))
        for i in range(n):
            q = P[i % len(P)]
            if q != '.': s.ev.append(dict(who=who, t=s.b(a) + i * grid, d=1., m=up, e=e + {'X': .16, 'x': 0., 'o': -.17}[q], join=False, f='', take=0, tune=False))
        return s
    def hit(s, who, t, e=0., up=0.): s.ev.append(dict(who=who, t=t, d=1., m=up, e=e, join=False, f='', take=0, tune=False)); return s
    def roll(s, t, d, m, e0, e1): s.ev.append(dict(who='timp', t=t, d=d, m=m, e=(e0, e1), join=False, f='roll', take=0, tune=False)); return s
    def swell(s, who, t, e): s.ev.append(dict(who=who, t=t, d=1., m=0, e=e, join=False, f='swell', take=0, tune=False)); return s
    # ---- looked over before it is played
    def check(s):
        out = list(s.trouble)
        for v in s.ev:
            if v['who'] in SPAN and v['f'] not in ('roll', 'swell') and not SPAN[v['who']][0] <= v['m'] <= SPAN[v['who']][1]: out.append(f'{v["who"]} cannot reach {v["m"]} at bar {v["t"] / s.beats + 1:.2f}')
        for i, v in enumerate(s.ev):
            w = s.ev[i + 1] if i + 1 < len(s.ev) else None
            if not v['tune'] or v['d'] < .74 or v['d'] < 1.1 and w and w['who'] == v['who'] and 0 < abs(w['m'] - v['m']) < 3 and v['t'] % s.beats: continue
            h = s.chord_at(v['t'])
            if h is None: continue
            T = tones(h[2]); x = v['m'] % 12
            if x not in T and any((x - q) % 12 == 1 for q in T): out.append(f'{v["who"]} holds {NAME[x]}{v["m"] // 12 - 1} against {h[3]} at bar {v["t"] / s.beats + 1:.2f} for {v["d"]:.2f}')
        return out
    # ---- played
    def clock(s, tail):
        """beats to seconds: a pulse, and what the paces ask of it"""
        end = max(v['t'] + v['d'] for v in s.ev); g = np.arange(0, end + 2, 1 / 16); f = np.interp(g / s.beats, [p[0] for p in s.tempi], [p[1] for p in s.tempi]); rng = np.random.default_rng(s.seed + 11); drift = np.interp(g, np.arange(0, end + 6, 3.), rng.normal(0, .008, len(np.arange(0, end + 6, 3.)))); sec = np.concatenate([[0], np.cumsum(60 / (s.bpm * f * (1 + drift)) / 16)[:-1]]); return (lambda b: np.interp(b, g, sec) + .35), float(np.interp(end, g, sec)) + .35 + tail
    def perform(s, lib, tail=4.5, only=None):
        T, secs = s.clock(tail); parts = {}; rng = np.random.default_rng(s.seed + 3)
        def part(n):
            if n not in parts: parts[n] = O.Part(lib, n, secs, s.seed)
            return parts[n]
        for v in s.ev:
            n = v['who']
            if only and n not in only: continue
            t0, t1 = T(v['t']), T(v['t'] + v['d']); d = t1 - t0; f = v['f']; base = float(s.at(v['t'])); p = part(n)
            if f == 'roll': p.roll(t0, d, v['m'], [base + x for x in v['e']]); continue
            if f == 'swell': p.swell(t0, base + v['e']); continue
            x = np.clip(base + v['e'] + rng.normal(0, .012), .06, 1.08)
            if n in O.DRUMS: p.drum(t0, x, None, v['m'])
            elif n == 'doon': p.doon(t0, x, v['m'])
            elif n == 'myaku': p.myaku(t0, v['m'], x)
            elif n == 'soko': p.deep(t0, d, v['m'], x, v['join'])
            elif n == 'kasumi': p.haze(t0, d, v['m'], np.clip(s.at(np.linspace(v['t'], v['t'] + v['d'], 6)) + v['e'], .06, 1.08))
            elif n == 'koto': p.koto(t0, v['m'], x, max(.5, d * 1.6), press=1. if '^' in f else 0., yuri=1. if '~' in f else 0.)
            elif n == 'ro': p.breath(t0, v['m'], x)
            elif n in ('shaku', 'fue'): p.blown(t0, d * (.5 if "'" in f else 1), v['m'], x, v['join'], grace=.9 if '^' in f else 0, yuri=1. if '~' in f else 0.)
            elif n in GOES: p.struck(t0, v['m'], x, max(.25, d))
            elif "'" in f and n in SHORT: part(SHORT[n]).struck(t0, v['m'], x + .03, .35)
            else: p.held(t0, d, v['m'], np.clip(s.at(np.linspace(v['t'], v['t'] + v['d'], 6)) + v['e'], .06, 1.08) if d > 1.2 else x, v['join'], swell=.09 if v['tune'] else .05, take=v['take'])
        for n, p in parts.items(): p.out *= O.db(s.mix.get(n, 0.))
        return parts, secs
NAME = 'C C# D Eb E F F# G Ab A Bb B'.split()
