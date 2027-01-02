# An orchestra to play the town's music: recorded notes, joined the way players join them, in a hall made of arithmetic.
# sheet.py turns written music into parts, music.py holds the pieces. Every sound is CC0: the orchestra is VSCO 2 Community Edition by Versilian Studios, the Japanese instruments are those of sound.py.
import functools, json, os, re
import numpy as np
import sound as S

SR = S.SR; NAMES = dict(zip('C C# D D# E F F# G G# A A# B'.split(), range(12)))
db = lambda x: 10 ** (x / 20)
unit = lambda x: np.clip(x, 0, 1)
ease = lambda n: np.sin(np.linspace(0, np.pi / 2, max(2, n), dtype=np.float32)) ** 2

# name: (folder, octaves the file names are off by, how loud beside the others, seat from left -1 to right 1, how far back 0 to 1, seconds to join two notes, seconds to let go)
HELD = {
    'vn': ('Strings/Violin Section/susVib', 1, 0, -.42, .45, .085, .20), 'v2': ('Strings/Violin Section/susVib', 1, -1.5, -.12, .55, .095, .22), 'va': ('Strings/Viola Section/susvib', 1, -1, .20, .5, .095, .24),
    'vc': ('Strings/Cello Section/susvib', 1, 0, .36, .45, .095, .24), 'cb': ('Strings/Solo Contrabass/SusVib', 1, -2.5, .26, .5, .10, .26), 'vt': ('Strings/Violin Section/Trem', 1, -3, -.25, .6, .11, .26), 'ct': ('Strings/Cello Section/trem', 1, -3, .4, .6, .11, .26),
    'solo': ('Strings/Solo Violin/Arco Vib', 0, -1, -.14, .25, .07, .18), 'hn': ('Brass/F Horn/sus', 1, -1, -.30, .75, .07, .20), 'tp': ('Brass/Trumpet/sus', 1, 0, .16, .8, .05, .16), 'tb': ('Brass/Tenor Trombone/sus', 1, -2, .32, .8, .07, .18), 'tu': ('Brass/Tuba/sus', 1, -4, .40, .8, .07, .2),
    'fl': ('Woodwinds/Flute/susvib', 1, 0, -.12, .4, .05, .14), 'ob': ('Woodwinds/Oboe/Vib', 1, -1, .08, .4, .05, .13), 'cl': ('Woodwinds/Clarinet/susLong', 1, -1, -.05, .45, .055, .14), 'bn': ('Woodwinds/Bassoon/vib', 1, -1.5, .14, .5, .055, .14) }
# struck, plucked and short notes: folder, octaves, loudness, seat, how far back, seconds they ring
STRUCK = {
    'pz': ('Strings/Violin Section/Pizz', 1, -3, -.30, .5, 1.4), 'pa': ('Strings/Viola Section/pizz', 1, -3, .18, .5, 1.4), 'pc': ('Strings/Cello Section/pizzT', 1, -3, .30, .45, 1.8), 'pb': ('Strings/Solo Contrabass/Pizz', 1, -5.5, .18, .45, 2.0),
    'sp': ('Strings/Violin Section/Spic', 1, -3, -.38, .5, .8), 'sa': ('Strings/Viola Section/spic', 1, -3, .2, .5, .8), 'sc': ('Strings/Cello Section/spic', 1, -2, .42, .5, .9), 'sb': ('Strings/Solo Contrabass/Spic', 1, -1, .5, .5, .9),
    'harp': ('Strings/Harp', 0, -8, -.58, .4, 3.4), 'glock': ('Percussion/Glock', 1, -8, -.5, .6, 3.), 'fs': ('Woodwinds/Flute/stac', 1, -3, -.12, .4, .8), 'os': ('Woodwinds/Oboe/Stacc', 1, -4, .08, .4, .8), 'cs': ('Woodwinds/Clarinet/stac', 1, -4, -.05, .45, .8), 'bs': ('Woodwinds/Bassoon/stac', 1, -3, .14, .5, .8),
    'hs': ('Brass/F Horn/stac', 1, -3, -.30, .75, 1.), 'ts': ('Brass/Trumpet/stac', 1, -4, .16, .8, .9), 'bbs': ('Brass/Tenor Trombone/stac', 1, -4, .32, .8, .9), 'timp': ('Percussion/Timpani', None, 1, .05, .8, 3.2) }
# the instruments of this country, from the recordings sound.py lists
OWN = {'koto': (-3, -.26, .22, 3.2), 'shaku': (0, .10, .22, .16), 'fue': (-2, -.18, .35, .10), 'ro': (-1, .10, .28, .4)}
# drums and metal: files in Percussion/ of VSCO (v: a list from soft to loud) or a name of sound.py's; loudness, seat, how far back, seconds, semitones up
# what nobody recorded and is made here, a wave at a time: a low string that beats like a pulse, a deep bass that glides, a haze of many quiet voices, a great drum beyond the hill. Loudness, seat, how far back, seconds to let go
MADE = {'myaku': (-4, .0, .25, .3), 'soko': (-3, .0, .2, .16), 'kasumi': (-9, .0, .7, 1.7), 'doon': (0, .0, .6, 3.4)}
P = 'Percussion/'
DRUMS = {
    'odaiko': ([P + f'BDrumNewhit_v{k}_rr{{}}_Sum' for k in (2, 3, 4, 5, 6, 7)], 0, 0, .55, 3.0, -3), 'taiko': ([P + f'BDrumNewhit_v{k}_rr{{}}_Sum' for k in (2, 3, 4, 5, 6)], -3, -.12, .5, 1.5, 3.5), 'oke': (['oke1', 'oke2'], -6, .22, .4, 1.1, 0), 'shime': (['shime1', 'shime2'], -10, -.22, .35, .7, 2), 'wood': (['wood1', 'wood2'], -14, .3, .4, .4, 0), 'hyo': (['clave1', 'clave2'], -13, .1, .4, .4, -2),
    'gong': ([P + 'gongHit_p', P + 'gongHit_mf', P + 'gongHit_f'], -4, .1, .8, 7., 0), 'crash': ([P + 'cymbal-crash1_pp_rr{}', P + 'cymbal-crash1_mp_rr{}', P + 'cymbal-crash1_mf_rr{}', P + 'cymbal-crash1_ff_rr{}'], -2, .1, .8, 3.6, 0), 'swell': ([P + 'susCymb1-cresc-Median_v1'], -6, .1, .8, 9., 0), 'swellong': ([P + 'susCymb1-cresc-Long_v1'], -6, .1, .8, 12., 0), 'tri': ([P + 'Triangle3-Hit_v1_rr{}_Sum', P + 'Triangle3-Hit_v2_rr{}_Sum'], -13, .3, .6, 3., 0), 'chin': (['chin'], -11, .2, .5, 3.4, 0), 'kane': (['397352'], -8, 0, .8, 12., 0) }
ALL = {**{k: ('held', *v) for k, v in HELD.items()}, **{k: ('struck', *v) for k, v in STRUCK.items()}, **{k: ('own', *v) for k, v in OWN.items()}, **{k: ('made', *v) for k, v in MADE.items()}, **{k: ('drum', *v) for k, v in DRUMS.items()}}


# ---------------------------------------------------------------- the notes as they were recorded
def aweigh(x):
    f = np.fft.rfftfreq(len(x), 1 / SR); w = 12194. ** 2 * f ** 4 / ((f * f + 20.6 ** 2) * (f * f + 12194. ** 2) * np.sqrt((f * f + 107.7 ** 2) * (f * f + 737.9 ** 2)) + 1e-9) * 1.2589; return np.fft.irfft(np.fft.rfft(x) * w, len(x))
def course(x, w=.05): k = int(w * SR); c = np.concatenate([[0], np.cumsum(x.astype(np.float64) ** 2)]); i = np.arange(0, max(1, len(x) - k), k // 2); return np.sqrt((c[np.minimum(i + k, len(x))] - c[i]) / k + 1e-14), k // 2


up = lambda f, fc, d: 1 + (db(d) - 1) / (1 + (fc / f) ** 2)
down = lambda f, fc, d: 1 + (db(d) - 1) / (1 + (f / fc) ** 2)
cut = lambda f, fc: 1 / np.sqrt(1 + (fc / f) ** 8)
# what is done to a recording before anything else: the zither's strings are made to ring like the koto's, which has less of its lowest tone and more of the rest; the skins keep their boom and gain a stick
TONE = {'koto_f': lambda f: up(f, 900, 6), 'koto_m': lambda f: up(f, 900, 9), '223958': lambda f: down(f, 420, 6) * cut(f, 90), '223956': lambda f: down(f, 420, 4) * cut(f, 90), 'oke': lambda f: cut(f, 45) * up(f, 1500, 5), 'shime': lambda f: cut(f, 90) * up(f, 2000, 5), 'wood': lambda f: cut(f, 120), 'clave': lambda f: cut(f, 120), 'chin': lambda f: cut(f, 150),
        'Percussion/BDrum': lambda f: cut(f, 30) * up(f, 1600, 5), 'Percussion/sus': lambda f: cut(f, 170), 'Percussion/cym': lambda f: cut(f, 150), 'Percussion/Tri': lambda f: cut(f, 300), '159550': lambda f: cut(f, 160), '268183': lambda f: cut(f, 160), '470651': lambda f: cut(f, 150), 'fue': lambda f: cut(f, 200), '397352': lambda f: cut(f, 45),
        # the room they were recorded in hums: nothing is let through from well below an instrument's own lowest note
        **{k: (lambda low: lambda f: cut(f, low))(v) for k, v in {'Strings/Violin': 150, 'Strings/Solo Violin': 150, 'Strings/Viola': 100, 'Strings/Cello': 48, 'Strings/Harp': 30, 'Woodwinds/Flute': 190, 'Woodwinds/Oboe': 180, 'Woodwinds/Clarinet': 110, 'Woodwinds/Bassoon': 44, 'Brass/Trumpet': 120, 'Brass/F Horn': 46, 'Brass/Tenor': 50, 'Percussion/Glock': 400}.items()}}


class Library:
    """work: what sound.py fetched. vsco: a copy of github.com/sgossner/VSCO-2-CE"""
    def __init__(s, work, vsco): s.work, s.vsco, s.notes = work, vsco, json.load(open(os.path.join(work, 'notes.json'))) if os.path.exists(os.path.join(work, 'notes.json')) else {}
    @functools.lru_cache(420)
    def audio(s, path):
        a = S.load(s.work, int(path) if path.isdigit() else path, stereo=True) if '/' not in path else S.read(os.path.join(s.vsco, path + '.wav')); q = next((TONE[k] for k in TONE if path.startswith(k)), None); a = S.filt(a, q) if q else a
        return np.concatenate([np.zeros((8, 2)), a if a.shape[1] == 2 else np.repeat(a, 2, 1), np.zeros((64, 2))]).astype(np.float32)
    def note(s, path, held=True, near=None, tone=None):
        """where a recording begins to sound, how long it takes to speak, how loud it is once it does, when it ends, and how far its pitch is from its name. Worked out once and kept"""
        if path not in s.notes:
            z = s.audio(path).mean(1); x = aweigh(z); e, h = course(x, .05 if held else .02); pk = np.sort(e)[int(len(e) * .9)] if held else e.max(); on = int(np.argmax(e > pk * (.10 if held else .06))); q = e[on + 16:on + 80] if held and len(e) > on + 40 else e[on:on + 20]; st = float(np.median(q) if held else np.sqrt(np.convolve(e[on:on + 40] ** 2, np.ones(10) / 10, 'valid').max() if len(e) > on + 12 else np.mean(q ** 2)))
            s.notes[path] = [max(8, on * h - (0 if held else h // 2)), int(np.argmax(e[on:] > st * .8)) * h if held else 0, 20 * np.log10(st), int(len(e) - np.argmax(e[::-1] > st * .5)) * h, 0. if near is None else off_by(z, on * h, near, tone or held)]
        return s.notes[path]
    @functools.lru_cache(None)
    def kit(s, name):
        """{loudness 0, 1 …: [(midi, path) …]}, with every take of a note"""
        kind, folder, octs = ALL[name][:3]; K = {}
        for f in sorted(os.listdir(os.path.join(s.vsco, folder))):
            q = re.search(r'_([A-G]#?)(\d)(?=_|\.)', f)
            if not f.endswith('.wav'): continue
            v = re.search(r'_(?:v(\d)|(p|f|mf|mp))(?=_|\.)', f); lay = int(v[1]) if v and v[1] else {'p': 1, 'mp': 1, 'mf': 1, 'f': 2}[v[2]] if v else 1
            if name == 'harp': lay = 1
            if name == 'glock': K.setdefault(1, []).append((GLOCK[f[13:-4]], f'{folder}/{f[:-4]}')); continue
            if octs is None: m = TIMP[int(re.search(r'Timpani(\d)', f)[1])]
            else: m = NAMES[q[1]] + 12 * (int(q[2]) + 1 + octs)
            K.setdefault(lay, []).append((m, f'{folder}/{f[:-4]}'))
        return [K[k] for k in sorted(K)]
    def keep(s): json.dump(s.notes, open(os.path.join(s.work, 'notes.json'), 'w'))
GLOCK = {'G4': 79.08, 'C5': 84.12, 'G5': 91.12, 'C6': 96.15, 'G6': 103.16, 'C7': 108.24}      # bars are tuned a little high, to be heard
TIMP = {1: 41.46, 2: 46.78, 3: 49.48, 4: 52.42, 5: 54.58}      # what the five kettles were tuned to, by their lowest ringing tone
def off_by(x, on, near, held):
    """players and strings are never quite where the name says: by how many semitones. A guess that is wild is no guess"""
    y = np.concatenate([x[on:].astype(np.float64), np.zeros(SR)]); m = [S.tune(y, near, a, b) for a, b in (((.6, 1.6), (1.4, 2.6)) if held is True else ((.3, .8), (.6, 1.2)) if held == 'string' else ((.03, .18), (.12, .34)))]; d = np.mean(m) - near; return round(float(d), 3) if abs(m[0] - m[1]) < .12 and (abs(d) < .5 or abs(abs(d) - 1) < .1) else 0.


def first(y, d):
    """when a note is heard to begin: seconds until it reaches two fifths of its strength"""
    e, h = course(y[:int(min(d, 1.2) * SR) + 1].mean(1), .02); return float(np.argmax(e > np.sort(e)[int(len(e) * .8)] * .4) * h / SR) if len(e) > 3 else 0.
def to(y, target, secs):
    """how much to turn a note up, so that the ear finds it as loud as every other. secs: how long it is held, or 0 for one that is struck"""
    x = aweigh(y[:int(min(secs or .8, 2.5) * SR) + 2048].mean(1).astype(np.float64)); e, h = course(x, .05 if secs else .1); return db(target - 20 * np.log10(np.sort(e)[int(len(e) * .72)] if secs else e.max()))
def pick(L, m, turn=0):
    """the recorded note nearest to the one that is wanted; another take of it, or its neighbour, on another turn"""
    near = sorted({a for a, _ in L}, key=lambda a: abs(a - m)); a = near[min(turn // 8, len(near) - 1)]; q = [p for b, p in L if b == a]; return a, q[turn % 8 % len(q)]
def read_at(x, p):
    """x between its samples: a curve through four of them"""
    i = p.astype(np.int64); f = (p - i).astype(np.float32)[:, None]; i = np.clip(i, 1, len(x) - 3); a, b, c, d = x[i - 1], x[i], x[i + 1], x[i + 2]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
def longer(x, note, need):
    """a held note that lasts as long as it must: its middle comes round again, melted into itself"""
    on, at, _, off = note[:4]
    if need <= off: return x
    a, b, w = on + at + int(.7 * SR), off - int(.30 * SR), int(.45 * SR)
    if b - a < int(1.1 * SR): a, w = on + at + int(.15 * SR), max(256, (b - on - at) // 4)
    if b - a < 3 * w: return x
    fade = ease(w)[:, None]; out = [x[:b - w]]; n = b - w
    while n < need + SR: out += [x[b - w:b] * np.sqrt(1 - fade) + x[a:a + w] * np.sqrt(fade), x[a + w:b - w]]; n += b - a - w
    return np.concatenate(out)


class Part:
    """one instrument's sheet: note after note is laid into a long roll of sound"""
    def __init__(s, lib, name, secs, seed=0): s.lib, s.name, s.kind = lib, name, ALL[name][0]; s.out = np.zeros((int(secs * SR), 2), np.float32); s.rng = np.random.default_rng(abs(hash_(name)) + seed); s.n = 0
    def lay(s, t, y):
        i = int(round(t * SR)); a = max(0, -i); n = min(len(y) - a, len(s.out) - i - a)
        if n > 0: s.out[i + a:i + a + n] += y[a:a + n]
    def voices(s, kit, m, lo, hi, w, take):
        """which recordings make this note, and how much of each: the two strengths around it, or the two neighbours where nobody recorded anything nearer"""
        out = []
        for lay, g in ((lo, np.sqrt(1 - w)), (hi, np.sqrt(w))):
            if g < .12: continue
            L = kit[lay]; under, over = max((a for a, _ in L if a <= m), default=None), min((a for a, _ in L if a >= m), default=None)
            if under is not None and over is not None and over - under > 6: q = (m - under) / (over - under); out += [(lay, g * np.sqrt(z), a, next(p for b, p in L if b == a)) for a, z in ((under, 1 - q), (over, q)) if z > .1]
            else: out.append((lay, g, *pick(L, m, take)))
        return out
    def held(s, t, d, m, e, join=False, swell=.10, bend=0., ends=None, take=0):
        """from t for d seconds, e: how strongly, 0 to 1, or the values it passes through. join: it grows out of the note before"""
        kit = s.lib.kit(s.name); _, _, _, vol, _, _, tie, let = ALL[s.name]; E = np.atleast_1d(np.asarray(e, float)); mean = float(E.mean()); top = len(kit) - 1; x = unit((mean - .30) / .45) * top; lo = int(min(x, top)); w = x - lo; w = w * w * (3 - 2 * w); n = int((d + let * 1.6) * SR); k = np.arange(n); y = np.zeros((n, 2), np.float32)
        if s.name in SOLOS: lo, w = int(round(x)), 0.
        for lay, g, a, path in s.voices(kit, m, lo, min(lo + 1, top), w, take):
            note = s.lib.note(path, True, a); on, at, loud, off, out = note; r = 2 ** ((m + bend / 100 - a - out) / 12); quick = unit((.75 - d) / .5)
            p0 = on + at * .95 + .03 * SR if join else on + at * (.25 + .6 * quick) if at > .08 * SR else on
            y += read_at(longer(s.lib.audio(path), note, p0 + n * r + 9), p0 + k * r) * (g * db(-20 - loud))
        u = k / max(1, d * SR); arc = 1 + swell * np.sin(np.pi * unit(u)) * unit((d - .35) / .8) - .10 * unit((u - .75) * 4) * unit((d - .5) / 1.); force = np.interp(u, np.linspace(0, 1, len(E)), E) * arc if len(E) > 1 else mean * arc
        g = strength(force).astype(np.float32); f = ease(int((tie if join else .012 if at_once(s.name) else .03) * SR)); g[:len(f)] *= f[:n]; z = int(d * SR); q = (ends or let) * SR; g[z:] *= np.exp(-np.arange(n - z) / (q * .36)).astype(np.float32); g[-400:] *= np.linspace(1, 0, 400, dtype=np.float32)
        y *= g[:, None] * (db(vol) * to(y, -20, d)); early = tie * .45 if join else first(y, d) - .012; s.lay(t - early + s.rng.normal(0, .005), y); s.n += 1
    def struck(s, t, m, v, ring=None):
        kit = s.lib.kit(s.name); _, _, _, vol, _, _, last = ALL[s.name]; top = len(kit) - 1; lay = int(round(unit((v - .25) / .6) * top)); a, path = pick(kit[lay], m, s.n % 4); on, _, loud, _, out = s.lib.note(path, False, None if s.name in ('timp', 'glock') else a); r = 2 ** ((m - a - out) / 12); x = s.lib.audio(path); n = int(min((ring or last) * SR + .3 * SR, (len(x) - on - 8) / r))
        y = read_at(x, on + np.arange(n) * r); y *= to(y, -16, 0) * strength(v) * db(vol); q = int((ring or last) * SR); y[q:] *= np.exp(-np.arange(max(0, n - q)) / (.09 * SR))[:, None]; y[-300:] *= np.linspace(1, 0, min(300, n))[:, None]; s.lay(t + s.rng.normal(0, .004), y); s.n += 1
    def drum(s, t, v, ring=None, up=0.):
        files, vol, _, _, last, semis = ALL[s.name][1:]; lay = int(round(unit((v - .15) / .8) * (len(files) - 1))) if '/' in files[0] else s.n % len(files); path = files[lay].format(1 + s.n % 2); on, _, loud, _, _ = s.lib.note(path, False); x = s.lib.audio(path); r = 2 ** ((semis + up) / 12); n = int(min((ring or last) * SR, (len(x) - on - 8) / r))
        y = read_at(x, on + np.arange(n) * r); y *= to(y, -14, 0) * strength(v) * db(vol) * np.exp(-unit(np.arange(n) / n - .5) * 7)[:, None]; y[-300:] *= np.linspace(1, 0, min(300, n))[:, None]; s.lay(t + s.rng.normal(0, .003), y); s.n += 1
    def roll(s, t, d, m, e):
        """a kettledrum rolled from t for d seconds, e: the strengths it passes through"""
        i = min(TIMP, key=lambda k: abs(TIMP[k] - m)); E = np.atleast_1d(np.asarray(e, float)); x = s.lib.audio(f'Percussion/Timpani/Rolls/Timpani{i}_Roll_v{(4 if i == 5 else 5) if E.max() > .62 else 3}_rr1_Sum'); r = 2 ** ((m - TIMP[i]) / 12); n = int(min((d + .5) * SR, (len(x) - 1.2 * SR) / r)); y = read_at(x, 1. * SR + np.arange(n) * r); k = np.arange(n) / SR
        g = strength(np.interp(k / d, np.linspace(0, 1, len(E)), E)) * unit(k / .15) * np.exp(-np.maximum(0, k - d) / .16); g[-400:] *= np.linspace(1, 0, 400); s.lay(t, y * (to(y, -17, d) * g * db(ALL['timp'][3]))[:, None]); s.n += 1
    def swell(s, t, v):
        """a cymbal that grows and is at its loudest at t"""
        path = ALL[s.name][1][0]; x = s.lib.audio(path); e, h = course(aweigh(x.mean(1))); top = int(e.argmax()) * h; a = max(0, top - int(3.2 * SR)); y = x[a:].copy(); f = ease(int(1.2 * SR)); y[:len(f)] *= f[:, None]; s.lay(t - (top - a) / SR, y * (db(-14 - 20 * np.log10(e.max())) * strength(v) * db(ALL[s.name][2])))
    # ---- what is made here
    def myaku(s, t, m, v):
        """one beat of the pulse. Small speakers do not reach its lowest tone, so the next three are nearly as strong"""
        n = int(.5 * SR); k = np.arange(n) / SR; y = wave(tuple(np.array([1, .85, .6, .36, .2, .1, .05]) * np.array([1, 1, 1, 1, .6, .4, .3]) ** (1.2 - v)), hz(m + s.rng.normal(0, .03)) * k) * np.exp(-k / .17) + wave((1, .5), hz(m) * k) * .35 * np.exp(-k / .3); y *= ease(int(.011 * SR))[np.minimum(np.arange(n), int(.011 * SR) - 1)]; y[-400:] *= np.linspace(1, 0, 400)
        s.lay(t + s.rng.normal(0, .002), np.stack([y, y], 1).astype(np.float32) * (db(-15) * strength(v) * db(ALL['myaku'][1]))); s.n += 1
    def deep(s, t, d, m, e, join=False):
        """a bass whose string is pressed on a neck without frets: plucked, then it sings, and it slides into a note that follows at once"""
        n = int((d + .5) * SR); k = np.arange(n) / SR; cents = (s.was - m) * np.exp(-k / .045) if join and getattr(s, 'was', None) is not None and abs(s.was - m) < 13 else -.35 * np.exp(-k / .02); cents = cents + .05 * np.sin(2 * np.pi * 4.6 * k) * unit((k - .5) / .8); ph = np.cumsum(hz(m + cents)) / SR
        y = wave((1, .62, .34, .17, .08, .04), ph) * (.55 + .45 * np.exp(-k / .9)) + wave((.3, .8, .9, .7, .5, .35, .2, .12), ph) * .42 * np.exp(-k / .16) * (.35 if join else 1.); g = ease(int((.03 if join else .006) * SR)); y[:len(g)] *= g; z = int(d * SR); y[z:] *= np.exp(-np.arange(n - z) / (ALL['soko'][4] * .5 * SR)); y[-400:] *= np.linspace(1, 0, 400); s.was = m
        s.lay(t, np.stack([y, y], 1).astype(np.float32) * (db(-16) * strength(float(np.mean(e))) * db(ALL['soko'][1]))); s.n += 1
    def haze(s, t, d, m, e):
        """many quiet voices on one note, none of them quite in time or in tune with the others"""
        let = ALL['kasumi'][4]; n = int((d + let * 1.8) * SR); k = np.arange(n) / SR; E = np.atleast_1d(np.asarray(e, float)); y = np.zeros((n, 2), np.float32); bright = 620 + 1500 * float(E.mean()); f0 = hz(m); tab = tuple(j ** -1.15 / np.sqrt(1 + (j * f0 / bright) ** 4) for j in range(1, 13)); g = np.interp(k / max(d, .1), np.linspace(0, 1, len(E)), E)
        for i in range(6):
            slow = np.interp(k, np.arange(0, k[-1] + 1, .23), np.convolve(s.rng.normal(0, 1, int(k[-1] / .23) + 8), np.ones(3) / 1.9, 'same')[:len(np.arange(0, k[-1] + 1, .23))]); ph = np.cumsum(f0 * 2 ** (((-9, 8, -4, 4.5, -13, 12)[i] + 3.5 * slow) / 1200)) / SR + s.rng.uniform(0, 1); v = wave(tab, ph) * (1 + .22 * np.sin(2 * np.pi * (.11 + .035 * i) * k + i * 1.7)); p = (-.9, .9, -.4, .4, .75, -.75)[i]; y[:, 0] += v * np.sqrt((1 - p) / 2); y[:, 1] += v * np.sqrt((1 + p) / 2)
        a = int(min(1.1, .25 + d * .3) * SR); z = int(d * SR); y *= strength(g).astype(np.float32)[:, None]; y[:a] *= ease(a)[:, None]; y[z:] *= np.exp(-(np.arange(n - z) / (let * .55 * SR)) ** 1.3)[:, None].astype(np.float32); y[-600:] *= np.linspace(1, 0, 600, dtype=np.float32)[:, None]; s.lay(t - .12, y * (db(-27) * db(ALL['kasumi'][1]))); s.n += 1
    def doon(s, t, v, up=0.):
        """the great drum from beyond the hill: the skin, and then the whole valley"""
        n = int(4.6 * SR); k = np.arange(n) / SR; y = np.zeros((n, 2), np.float32); q = ALL['odaiko'][1]
        for semis, gain, late in ((-7.5 + up, .7, 0.), (-2. + up, .5, .006), (-7. + up, .4, .034)):
            x = s.lib.audio(q[min(len(q) - 1, int(2 + 4 * unit(v)))].format(1 + s.n % 2)); on = s.lib.note(q[min(len(q) - 1, int(2 + 4 * unit(v)))].format(1 + s.n % 2), False)[0]; r = 2 ** (semis / 12); c = int(min(n - late * SR, (len(x) - on - 8) / r)); w = read_at(x, on + np.arange(c) * r); w *= to(w, -15, 0) * gain; j = int(late * SR); y[j:j + c] += w * np.exp(-k[:c] / 1.1)[:, None]
        N = s.rng.standard_normal((n, 2)); N = N * .8 + N.mean(1, keepdims=True) * .6; F = np.fft.rfft(N, axis=0); f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1); wash = np.zeros((n, 2))
        for lo, hi, rt, g in ((42, 170, 4.2, 1.), (170, 420, 3.6, .74), (420, 1100, 2.3, .30), (1100, 3200, 1.2, .07)): w = np.fft.irfft(F * (f ** -.35 / np.sqrt((1 + (lo / f) ** 6) * (1 + (f / hi) ** 6)))[:, None], n, axis=0); w /= np.sqrt((w[:SR] ** 2).mean()); wash += w * (g * np.exp(-6.9 * k / rt))[:, None]
        wash *= ((1 - np.exp(-k / .035)) * (.72 + .28 * np.sin(2 * np.pi * 1.7 * k + 1.) * np.exp(-k / 1.5)))[:, None]; y += (wash * db(-4.5) * (.5 + .7 * v)).astype(np.float32); y[-SR // 4:] *= np.linspace(1, 0, SR // 4)[:, None]; s.lay(t + s.rng.normal(0, .003), y * (strength(v) * db(ALL['doon'][1]))); s.n += 1
    # ---- the instruments of this country
    def koto(s, t, m, v, ring=None, press=0., yuri=0.):
        """one string. The zither's sixteen strings carry the whole range, and the two recordings of a real koto lie over them where they reach. press: semitones the left hand pushes the ringing string up. yuri: how much it shakes it"""
        last = ring or ALL['koto'][4]; n = int((last + .25) * SR); y = np.zeros((n, 2), np.float32); k = np.arange(n) / SR; bend = press * unit((k - .10) / .09) * (3 - 2 * unit((k - .10) / .09)) * unit((k - .10) / .09) + yuri * .28 * np.sin(2 * np.pi * 5.1 * k) * unit((k - .16) / .35)
        a = min(ZITHER, key=lambda q: abs(q - m)); real = min(REAL, key=lambda q: abs(q[0] - m)); g = unit(1.35 - abs(real[0] - m) / 7.5)
        for a, path, gain in ((a, f'koto_{"m" if v < .5 else "f"}{a}', 1.), (*real, .85 * g)):
            if gain < .08: continue
            on, _, loud, _, out = s.lib.note(path, False, a, 'string'); x = s.lib.audio(path); r = 2 ** ((m - a - out + bend) / 12) if press or yuri else np.full(n, 2 ** ((m - a - out) / 12)); p = on + np.concatenate([[0], np.cumsum(r[:-1])]); y += read_at(x, np.minimum(p, len(x) - 8)) * (gain * db(-16 - loud)) * (p < len(x) - 400)[:, None]
        y = soften(y, 1700 + 7000 * v, 1.); q = int(last * SR); y[q:] *= np.exp(-np.arange(n - q) / (.07 * SR))[:, None]; y[-300:] *= np.linspace(1, 0, 300)[:, None]; s.lay(t + s.rng.normal(0, .004), y * (to(y, -16, 0) * strength(v) * db(ALL['koto'][1]))); s.n += 1
    def blown(s, t, d, m, e, join=False, swell=.12, grace=0, yuri=0.):
        """shakuhachi and bamboo flute: the breath before the tone stays, and a note may be slid into from below"""
        T = SHAKU if s.name == 'shaku' else FUE; a, key, t0, t1 = min(T, key=lambda q: abs(q[0] - m)); path = f'{key}'; x = s.lib.audio(path); x = x[int(t0 * SR):None if t1 is None else int(t1 * SR)]; note = s.lib.notes.get(f'{key}@{t0}')
        if not note: e0, h = course(aweigh(x.mean(1))); st = float(np.median(e0[12:70])); on = int(np.argmax(e0 > st * .12)); note = s.lib.notes[f'{key}@{t0}'] = [max(8, on * h), int(np.argmax(e0[on:] > st * .8)) * h, 20 * np.log10(st), int(len(e0) - np.argmax(e0[::-1] > st * .5)) * h, S.tune(x.mean(1)[on * h + int(.4 * SR):].astype(np.float64), a, .2, 1.4)]
        on, at, loud, off, true = note; let = ALL[s.name][4]; n = int((d + let * 2) * SR); r = np.full(n, 2 ** ((m - true) / 12))
        if grace: r *= 2 ** (-grace * np.exp(-np.arange(n) / (.045 * SR)) / 12)
        if yuri: q = np.arange(n) / SR; r *= 2 ** (yuri * .17 * np.sin(2 * np.pi * (4.7 + .25 * np.sin(q)) * q) * unit((q - .45) / .9) / 12)
        p0 = on + (at * .9 + .05 * SR if join else 0); y = read_at(longer(x, note[:4], p0 + n * r.max() + 9), p0 + np.concatenate([[0], np.cumsum(r[:-1])])); y *= to(y, -20, d); u = np.arange(n) / (d * SR); g = strength(np.mean(e) * (1 + swell * np.sin(np.pi * unit(u)) * unit((d - .5) / 1.))).astype(np.float32)
        f = ease(int((.06 if join else .012) * SR)); g[:len(f)] *= f; z = int(d * SR); g[z:] *= np.exp(-np.arange(n - z) / (let * .45 * SR)).astype(np.float32); g[-300:] *= np.linspace(1, 0, 300, dtype=np.float32); s.lay(t - (.03 if join else 0) + s.rng.normal(0, .006), y * g[:, None] * db(ALL[s.name][1])); s.n += 1
    def breath(s, t, m, e):
        """a whole breath by a master, left as it was played, moved to the pitch that is wanted"""
        a, t0, t1 = min(RO, key=lambda q: abs(q[0] - m)); x = s.lib.audio('470651')[int(t0 * SR):int(t1 * SR)]; e0, h = course(aweigh(x.mean(1))); on = int(np.argmax(e0 > e0.max() * .05)) * h; r = 2 ** ((m - a) / 12); n = int((len(x) - on - 16) / r); y = read_at(x, on + np.arange(n) * r) * (db(-20 - 20 * np.log10(np.sort(e0)[int(len(e0) * .8)])) * strength(e) * db(ALL['ro'][1])); f = int(.7 * SR); y[-f:] *= ease(f)[::-1, None]; y[:500] *= np.linspace(0, 1, 500)[:, None]; s.lay(t, y); s.n += 1
hz = lambda m: 440. * 2 ** ((m - 69) / 12)
@functools.lru_cache(4000)
def cycle(tab): k = np.arange(2048) / 2048; y = sum(a * np.sin(2 * np.pi * j * k + .7 * j * j) for j, a in enumerate(tab, 1)); return np.append(y, y[0]) / np.sqrt(sum(a * a for a in tab))
def wave(tab, ph):
    """one turn of a wave, tab: how strong each of its tones is, read along the turns ph"""
    q = (ph % 1.) * 2048; i = q.astype(np.int64); f = q - i; c = cycle(tuple(float(a) for a in tab)); return c[i] * (1 - f) + c[np.minimum(i + 1, 2048)] * f
hash_ = lambda s: functools.reduce(lambda a, c: (a * 131 + ord(c)) % 2147483647, s, 7)
SOLOS = {'fl', 'ob', 'cl', 'bn', 'solo', 'hn', 'tp', 'tb', 'tu', 'cb'}
at_once = lambda n: n in ('fl', 'ob', 'cl', 'bn', 'hn', 'tp', 'tb', 'tu')
strength = lambda e: db(-24 * np.clip(1 - e, 0, 1) ** 1.15 + 8 * np.clip(e - 1, 0, .2))
ZITHER = [m for _, m in S.STRINGS]; REAL = [(60, '223958'), (67, '223956')]
SHAKU = [(m, 159550, a, b) for m, a, b in ((56, .0, 8.8), (61, 8.95, 15.6), (65, 17.84, 27.0), (73, 33.5, 39.6), (77, 39.77, 45.8), (80, 52.04, 57.9), (83, 65.7, 72.6), (87, 80.88, 92.0))] + [(69, 268183, 0., None)]
FUE = [(m, f'fue{m}', 0., None) for _, _, m in S.REC]
RO = [(55, 106.7, 118.6), (60, 10.6, 18.6), (75, 55.6, 61.6), (74, 38.7, 46.9)]
def smooth(n):
    """the next length that is quick to take apart"""
    return min(a * b * 2 ** max(0, int(np.ceil(np.log2(n / (a * b))))) for a in (1, 3, 9) for b in (1, 5, 25))
def soften(y, fc, k=1.):
    """a plain slope from fc upward, as a finger's flesh takes the edge off a string"""
    n = smooth(len(y)); f = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(np.fft.rfft(y, n, axis=0) / np.sqrt(1 + (f / fc) ** (2 * k))[:, None], n, axis=0)[:len(y)].astype(np.float32)


# ---------------------------------------------------------------- the hall, and what is done to the whole
@functools.lru_cache(2)
def hall(rt=(2.7, 2.35, 1.75, .85), pre=.016, seed=5, secs=3.4):
    """how a hall answers a clap: a dozen walls one can tell apart, then a wash that loses its high notes first"""
    n = int(secs * SR); rng = np.random.default_rng(seed); t = np.arange(n) / SR; F = np.fft.rfft(rng.standard_normal((n, 2)), axis=0); f = np.fft.rfftfreq(n, 1 / SR); edge = [0, 260, 1500, 5200, 1e9]; out = np.zeros((n, 2))
    for k in range(4):
        lo = 1 / (1 + (edge[k] / np.maximum(f, 1)) ** 6) if k else 1.; hi = 1 / (1 + (np.maximum(f, 1) / edge[k + 1]) ** 6); out += np.fft.irfft(F * (lo * hi)[:, None], n, axis=0) * np.exp(-6.9 * t / rt[k])[:, None] * (.9, 1., .85, .5)[k]
    out *= (1 - np.exp(-t / .030))[:, None]; out /= np.sqrt((out ** 2).sum(0)).mean()
    for c in range(2):
        for a in np.sort(rng.uniform(.008, .085, 13)): i = int(a * SR); out[i:i + 40, c] += rng.choice([-1, 1]) * .16 * np.exp(-a / .05) * np.hanning(40) / 2
    return np.concatenate([np.zeros((int(pre * SR), 2)), out])
def convolve(x, h): n = len(x) + len(h); N = 1 << int(np.ceil(np.log2(n))); return np.fft.irfft(np.fft.rfft(x, N, axis=0) * np.fft.rfft(h, N, axis=0), N, axis=0)[:len(x)].astype(np.float32)
def seat(x, pan, far):
    """somebody's place on the stage: louder and a hair earlier in the nearer ear; the farther back, the duller"""
    mid, side = x.mean(1), (x[:, 0] - x[:, 1]) / 2 * .55; a = (pan + 1) * np.pi / 4; y = np.stack([mid * np.cos(a) * 1.414 + side, mid * np.sin(a) * 1.414 - side], 1); k = int(abs(pan) * .00042 * SR)
    if k: c = 1 if pan < 0 else 0; y[k:, c] = y[:-k, c].copy()
    return soften(y, 15000 - 9500 * far, 1.)
def curve(x, f): n = smooth(len(x)); F = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(np.fft.rfft(x, n, axis=0) * f(np.maximum(F, 1))[:, None], n, axis=0)[:len(x)].astype(np.float32)
def leap(x):
    """how far the loudest stroke stands over the two seconds before it, in dB, and when; the ear makes little of what is under 60 Hz. Over 8 and somebody at night with earphones is startled"""
    m = x.mean(1) if x.ndim > 1 else x; f = np.fft.rfftfreq(len(m), 1 / SR); m = np.fft.irfft(np.fft.rfft(m) * ((f / 60) ** 2 / (1 + (f / 60) ** 2) * (1 + .58 * (f / 1500) ** 2 / (1 + (f / 1500) ** 2))), len(m)); n = int(SR * .05); e = (m[:len(m) // n * n].reshape(-1, n) ** 2).mean(1)
    L = 10 * np.log10(np.convolve(e, np.ones(4) / 4, 'valid') + 1e-9); over = L[80:-60] - np.median(np.lib.stride_tricks.sliding_window_view(L, 40)[38:38 + len(L) - 140], axis=1); return over.max(), (80 + over.argmax()) * .05


def loudness(x):
    """LUFS, near enough: the ear's curve, then the mean of what is not silence"""
    y = curve(x, lambda f: np.sqrt(1 / (1 + (38 / f) ** 4)) * (1 + .585 / (1 + (1500 / f) ** 4))); k = int(.4 * SR); p = (y.astype(np.float64) ** 2).sum(1); c = np.concatenate([[0], np.cumsum(p)]); b = (c[k::k // 4] - c[:-k:k // 4][:len(c[k::k // 4])]) / k; b = b[b > 1e-7]; g = b[b > b.mean() * .1]; return -.691 + 10 * np.log10(g.mean())
def limited(x, top=.84):
    """no peak above top, and no click where one is held down"""
    n = len(x); B = 64; p = np.abs(x).max(1); p = np.pad(p, (0, -n % B)).reshape(-1, B).max(1); near = lambda q, r, how: how.reduce([np.pad(q, 4, 'edge')[4 + i:len(q) + 4 + i] for i in range(-r, r + 1)]); g = np.minimum(1, top / np.maximum(near(p, 4, np.maximum), 1e-9)); w = np.hanning(11)[1:-1]; g = np.convolve(np.pad(g, 4, 'edge'), w / w.sum(), 'valid')      # by the block of 64: what holds one down has been seen four blocks ahead
    g = np.interp(np.arange(n), np.arange(len(g)) * B + B / 2, g); r = np.empty_like(g); q = 1.; back = 1 - np.exp(-1 / (.12 * SR)); G = g
    for i in range(0, len(g), 256): m = G[i:i + 256].min(); q = min(m, q + (1 - q) * (1 - (1 - back) ** 256)); r[i:i + 256] = q
    r = np.minimum(np.convolve(np.pad(r, 256, 'edge'), np.hanning(513) / np.hanning(513).sum(), 'valid'), g); return x * r[:, None].astype(np.float32)
def even(x, over=-25., ratio=1.6):
    """a hand on the faders: what is loud is taken back a little, slowly"""
    y = curve(x, lambda f: 1 / np.sqrt(1 + (110 / f) ** 4)); k = int(.05 * SR); c = np.concatenate([[0], np.cumsum((y.astype(np.float64) ** 2).mean(1))]); i = np.arange(0, len(y), k); e = np.sqrt((c[np.minimum(i + k // 2, len(y))] - c[np.maximum(i - k // 2, 0)]) / k + 1e-12); L = 20 * np.log10(e); g = -np.maximum(0, L - over) * (1 - 1 / ratio); q = g[0]; out = []
    for v in g: q += (v - q) * (.35 if v < q else .07); out.append(q)
    return x * db(np.interp(np.arange(len(x)), np.arange(len(out)) * k, out)).astype(np.float32)[:, None]
OPEN = dict(rt=(4.6, 4., 2.7, 1.2), pre=.038, seed=9, secs=5.2)
def seated(k, y):
    kind = ALL[k][0]; pan, far = {'held': (4, 5), 'struck': (4, 5), 'own': (2, 3), 'made': (2, 3), 'drum': (3, 4)}[kind]; return seat(y, ALL[k][pan], ALL[k][far]), ALL[k][far]
def staged(seats, wet=1., open=False):
    """seats: {name: (what is heard from that seat, how far back it is)}, and the hall around them. open: no hall, but hills a long way off"""
    n = max(len(y) for y, _ in seats.values()); dry, sent = np.zeros((n, 2), np.float32), np.zeros((n, 2), np.float32)
    for y, far in seats.values(): dry[:len(y)] += y * (1 - .35 * far); sent[:len(y)] += y * (.22 + .50 * far)
    return dry + convolve(curve(sent, lambda f: 1 / np.sqrt(1 + ((55 if open else 140) / f) ** 4)), hall(**(OPEN if open else {}))) * wet
def finished(x, lufs=-20.):
    x = curve(x, lambda f: up(f, 2600, 7.5) * down(f, 120, -2.) / np.sqrt(1 + (30 / f) ** 6)); x = even(x); return limited(x * db(lufs - loudness(x)))
