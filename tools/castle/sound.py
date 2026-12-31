# Builds assets/castle/sound/ : three sound banks and their index, from CC0 recordings only.
#   python sound.py fetch <work dir>            download the recordings listed below
#   python sound.py build <work dir> <out dir>  cut, tune, level and pack them (needs macOS afconvert)
# Every note is cut from a real recording. The black kite's call and the firework's whistle are the only two sounds drawn by hand.
import json, os, struct, subprocess, sys, urllib.parse, urllib.request
import numpy as np

SR = 44100
FREESOUND = {  # id: (uploader id, title). All Creative Commons 0
    223958: (1, 'Koto C4'), 223956: (1, 'Koto G4'), 24551: (164315, 'kayageum1_A2'),
    159550: (1, 'Shakuhachi, 12 samples'), 268183: (1, 'Shakuhachi 440 Hz'), 470651: (7700251, 'Todd Barton, Shakuhachi Ro Reel'),
    397352: (3200265, 'Montbell (Bonsho) von Japan'), 131348: (1513948, 'Bell at Daitokuji temple, Kyoto'),
    524526: (4365231, 'Japanese bush warbler (uguisu)'), 365257: (179538, 'Japan, Kashiwa insects'), 79086: (384438, 'Akasaka Hie Jinja cicadas'),
    770270: (15373077, 'Rice field at night'), 852826: (17997500, 'Gentle ocean waves loop'), 812083: (17496978, 'Birds in the morning'),
    853387: (16672222, 'Market ambiance, walla'), 858999: (2179561, 'Wind in the trees'), 184318: (3419843, 'Small rocky stream'),
    316695: (5356267, 'Tokyo, Asakusa Sanja Matsuri'), 64830: (866470, 'Snailhorn'), 154465: (2592491, 'Hammering on wood'), 707864: (14714586, 'Hammer on wood'),
    658878: (13504080, 'Sawing wood 01'), 522185: (9088543, 'Unfurling paper'), 400116: (685248, 'Natural metal coin sound 5'), 501168: (4648939, 'Furin, Japanese wind chime'),
    581833: (6904485, 'Horse walking'), 394174: (5937039, 'Single firework'), 372077: (5937039, 'Distant firework'), 213240: (2843367, 'Fireworks'), 113362: (1371021, 'Ship creaks 2'), 811941: (7414526, 'Hammering'),
}
VCSL = {  # name here: path in github.com/sgossner/VCSL (Versilian Community Sample Library, CC0)
    'rin1': 'Idiophones/Struck Idiophones/Hand Bells, Nepalese/HB_1.wav',
    'chin': 'Idiophones/Struck Idiophones/Finger Cymbals/Fing_Cymb.wav', 'suzu': 'Idiophones/Struck Idiophones/Sleigh Bells/sleighbell2_shake1.wav', 'suzu1': 'Idiophones/Struck Idiophones/Sleigh Bells/sleighbell2_hit_loud.wav',
    'wood1': 'Idiophones/Struck Idiophones/Woodblock/wood_click_f_rr1.wav', 'wood2': 'Idiophones/Struck Idiophones/Woodblock/wood_click_f_rr2.wav', 'clave1': 'Idiophones/Struck Idiophones/Claves/Claves1_Hit_v3_rr1_Mid.wav', 'clave2': 'Idiophones/Struck Idiophones/Claves/Claves2_Hit_v3_rr1_Mid.wav',
    'don1': 'Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v7_rr1_Sum.wav', 'don2': 'Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v7_rr2_Sum.wav', 'don3': 'Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v3_rr1_Sum.wav',
    'dodo': 'Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_f.wav', 'shime1': 'Membranophones/Struck Membranophones/Frame Drum/HDrumS_Hit_v3_rr1_Sum.wav', 'shime2': 'Membranophones/Struck Membranophones/Frame Drum/HDrumS_Hit_v3_rr2_Sum.wav', 'oke1': 'Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v3_rr1_Sum.wav', 'oke2': 'Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v3_rr2_Sum.wav',
}
STRINGS = [('B1', 47), ('C#2', 49), ('D#2', 51), ('F#2', 54), ('G#2', 56), ('B2', 59), ('C#3', 61), ('D#3', 63), ('F#3', 66), ('G#3', 68), ('B3', 71), ('C#4', 73), ('D#4', 75), ('F#4', 78), ('G#4', 80), ('B4', 83)]
for n, m in STRINGS:
    z = 'Chordophones/Zithers/Dan Tranh/'
    VCSL[f'koto_f{m}'] = z + f'Normal/{n}_ff_1.wav'
    VCSL[f'koto_m{m}'] = z + f'Normal/{"b2" if n == "B2" else n}_mf_1.wav'
SHO = [('G3', 67), ('C4', 72), ('E4', 76), ('G4', 79), ('C5', 84), ('E5', 88)]
for n, m in SHO: VCSL[f'sho{m}'] = f'Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Normal/Hohner-Super64_Normal _{n}.wav'
REC = [('TenRecorder', 'C3', 60), ('TenRecorder', 'E3', 64), ('TenRecorder', 'G#3', 68), ('AltRecorder', 'C4', 72), ('AltRecorder', 'E4', 76), ('AltRecorder', 'G#4', 80), ('AltRecorder', 'C5', 84)]
for a, n, m in REC: VCSL[f'fue{m}'] = f'Aerophones/Edge-blown Aerophones/Baroque {"Tenor" if a[0] == "T" else "Alto"} Recorder/Sustain/{a}_Sus_{n}_rr1_Main.wav'


# ---------------------------------------------------------------- reading and writing
def fetch(work):
    os.makedirs(work, exist_ok=True)
    jobs = [(f'https://cdn.freesound.org/previews/{i // 1000}/{i}_{u}-hq.mp3', f'{i}.mp3') for i, (u, _) in FREESOUND.items()] + [('https://raw.githubusercontent.com/sgossner/VCSL/master/' + urllib.parse.quote(p), n + '.wav') for n, p in VCSL.items()]
    for url, name in jobs:
        dst = os.path.join(work, name)
        if os.path.exists(dst) and os.path.getsize(dst) > 500: continue
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'castle-asset-fetch/1.0'}), timeout=120) as r, open(dst, 'wb') as f: f.write(r.read())
        print(name, os.path.getsize(dst), flush=True)


def read(p):
    b = open(p, 'rb').read(); i = 12; fmt = d = None
    while i + 8 <= len(b):
        k, n = b[i:i + 4], struct.unpack('<I', b[i + 4:i + 8])[0]
        if k == b'fmt ': fmt = struct.unpack('<HHIIHH', b[i + 8:i + 24]); ext = b[i + 8:i + 8 + n]
        if k == b'data': d = b[i + 8:i + 8 + n]
        i += 8 + n + (n & 1)
    t, ch, sr, _, _, bits = fmt; t = struct.unpack('<H', ext[24:26])[0] if t == 0xFFFE else t; w = bits // 8; d = d[:len(d) // (w * ch) * w * ch]
    if t == 3: a = np.frombuffer(d, f'<f{w}').astype(np.float64)
    elif bits == 24: q = np.frombuffer(d, np.uint8).reshape(-1, 3).astype(np.int32); a = ((q[:, 0] | q[:, 1] << 8 | q[:, 2] << 16) << 8 >> 8) / 8388608.
    else: a = np.frombuffer(d, f'<i{w}') / float(1 << bits - 1)
    a = a.reshape(-1, ch); assert sr in (SR, 48000), sr
    if sr != SR: t = np.arange(int(len(a) * SR / sr)) * sr / SR; a = np.stack([np.interp(t, np.arange(len(a)), a[:, c]) for c in range(ch)], 1)
    return a


def write(p, a):
    a = np.atleast_2d(a.T).T; d = (np.clip(a, -1, 1) * 32767 + np.random.default_rng(1).uniform(-.5, .5, a.shape)).round().astype('<i2').tobytes(); ch = a.shape[1]
    open(p, 'wb').write(b'RIFF' + struct.pack('<I', 36 + len(d)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, ch, SR, SR * ch * 2, ch * 2, 16) + b'data' + struct.pack('<I', len(d)) + d)


def load(work, key, t0=0., t1=None, stereo=False):
    p = os.path.join(work, f'{key}.wav')
    if isinstance(key, int) and not os.path.exists(p): subprocess.run(['afconvert', '-f', 'WAVE', '-d', f'LEF32@{SR}', p[:-3] + 'mp3', p], check=True)
    a = read(p)[int(t0 * SR):None if t1 is None else int(t1 * SR)]
    return (a if a.shape[1] == 2 else np.repeat(a, 2, 1)) if stereo else a.mean(1)


# ---------------------------------------------------------------- shaping
def filt(x, curve):
    """zero-phase filter; curve(f) gives the gain"""
    n = len(x) + SR // 2; return np.fft.irfft(np.fft.rfft(x, n, axis=0) * (curve(np.maximum(1, np.fft.rfftfreq(n, 1 / SR))) if x.ndim == 1 else curve(np.maximum(1, np.fft.rfftfreq(n, 1 / SR)))[:, None]), n, axis=0)[:len(x)]
def hp(x, fc, o=4): return filt(x, lambda f: 1 / np.sqrt(1 + (fc / f) ** (2 * o)))
def lp(x, fc, o=2): return filt(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * o)))
def shelf(x, fc, db): return filt(x, lambda f: 1 + (10 ** (db / 20) - 1) / (1 + (fc / f) ** 2))
def low(x, fc, db): return filt(x, lambda f: 1 + (10 ** (db / 20) - 1) / (1 + (f / fc) ** 2))
def fade(x, a=.002, b=.05):
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, int(b * SR)); u = np.sin(np.linspace(0, np.pi / 2, n)) ** 2; v = np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    if x.ndim > 1: u, v = u[:, None], v[:, None]
    x[:n] *= u; x[-m:] *= v; return x
def onset(x, thr=.05): return max(0, int(np.argmax(np.abs(x) > np.abs(x).max() * thr)) - int(.002 * SR))
def env(x, w=.03): k = int(w * SR); c = np.concatenate([[0], np.cumsum(x ** 2)]); i = np.arange(0, max(1, len(x) - k), k // 3); return np.sqrt((c[np.minimum(i + k, len(x))] - c[i]) / k), k // 3
def loud(x, t=None):
    """level as the ear hears it (A-weighting), in dB"""
    x = x if x.ndim == 1 else x.mean(1); x = x[:int(t * SR)] if t else x; F = np.fft.rfft(x); f = np.maximum(1, np.fft.rfftfreq(len(x), 1 / SR)); f2 = f * f
    A = 1.259 * 12194 ** 2 * f2 * f2 / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)); return 10 * np.log10(2 * (np.abs(F * A) ** 2).sum() / len(x) ** 2 + 1e-12)
def level(x, db, t=None): x = x * 10 ** ((db - loud(x, t)) / 20); p = np.abs(x).max(); return x if p < .97 else x * .97 / p
def pitch(x, near, n=8192, span=1.6):
    """fundamental close to a known note, by autocorrelation; answers in midi"""
    f0 = 440 * 2 ** ((near - 69) / 12); x = x[:n] - x[:n].mean(); W = n // 2; F = np.fft.rfft(x, 2 * n); r = np.fft.irfft(F * np.fft.rfft(x[:W][::-1], 2 * n), 2 * n)[W - 1:2 * W - 1]; c = np.concatenate([[0], np.cumsum(x ** 2)]); e = c[W:2 * W] - c[:W]; q = 2 * r / (e[0] + e + 1e-12)
    a, b = int(SR / (f0 * 2 ** (span / 12))), int(SR / (f0 * 2 ** (-span / 12))) + 2; i = a + int(np.argmax(q[a:b])); y0, y1, y2 = q[i - 1:i + 2]; return 69 + 12 * np.log2(SR / (i + .5 * (y0 - y2) / (y0 - 2 * y1 + y2 - 1e-12)) / 440)
def tune(x, near, t0=.35, t1=1.3): return float(np.median([pitch(x[int(t * SR):], near) for t in np.arange(t0, max(t0 + .06, min(t1, len(x) / SR - .2)), .05)]))


def pluck(x, near, secs, target=-20.):
    x = x[onset(x):]; x = hp(x, 55); e, h = env(x); d = np.nonzero(e < e.max() * 10 ** (-52 / 20))[0]; end = min(int(secs * SR), (d[d > e.argmax()][0] * h if (d > e.argmax()).any() else len(x)), len(x)); m = tune(x, near); return fade(level(x[:end], target, .5), .0015, min(.35, end / SR * .3)), dict(m=round(m, 3))


def held(x, near, head, span, target=-20., tail=.02):
    """a blown note: its real beginning, then a stretch that can repeat without a seam"""
    m = tune(x, near, .5, 2.2); xf = int(.2 * SR); best = (-9, 0, 0); lo, hi = int((span - .5) * SR), int((span + .5) * SR)
    for a in range(int(head * SR), int((head + .5) * SR), int(.025 * SR)):  # every lag at once, by correlation
        ref = x[a:a + xf]; s = x[a + lo:a + hi + xf]; hi1 = len(s) - xf
        if hi1 < 100: break
        n = 1 << int(np.ceil(np.log2(len(s) + xf))); r = np.fft.irfft(np.fft.rfft(s, n) * np.conj(np.fft.rfft(ref, n)), n)[:hi1]; c = np.concatenate([[0], np.cumsum(s ** 2)]); q = r / np.sqrt((c[xf:xf + hi1] - c[:hi1]) * (ref ** 2).sum() + 1e-12); j = int(q.argmax()); best = max(best, (float(q[j]), a, a + lo + j))
    c, a, b = best; u = np.linspace(0, 1, xf); g = 1 / np.sqrt((1 - u) ** 2 + u ** 2 + 2 * c * u * (1 - u)); y = x[:b + xf].copy(); y[b:b + xf] = (x[b:b + xf] * (1 - u) + x[a:a + xf] * u) * g  # after b the sound becomes what follows a
    y = np.concatenate([y, x[a + xf:a + xf + int(.12 * SR)]]); y = level(y, target); return fade(y, .003, tail), dict(m=round(m, 3), a=round((a + xf) / SR, 5), b=round((b + xf) / SR, 5), c=round(c, 3))


def around(x, secs, xf=1.5, shift=0.):
    """a stretch of outdoors that repeats without a seam. shift: hear the right ear later, to widen a one-microphone recording"""
    n, k = int(secs * SR), int(xf * SR); y = x[:n].copy(); u = np.linspace(0, np.pi / 2, k)[:, None]; assert len(x) >= n + k, (len(x) / SR, secs, xf); y[:k] = x[:k] * np.sin(u) + x[n:n + k] * np.cos(u)
    if shift: y[:, 1] = np.roll(y[:, 1], int(shift * SR))
    return y


def evened(x, secs=.35, amount=.7):
    """lean the level toward its average, so one passing gust does not jump out of a loop"""
    e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(int(secs * SR)) / int(secs * SR), 'same')) + 1e-6; return x * ((np.median(e) / e) ** amount)[:, None]


def hushed(x, floor=.12, secs=.55, wide=330., lo=170, hi=4200, flute=(900, 2400)):
    """take the voices out of a festival: keep what holds its pitch (the flute) and what is over in a moment (drums, bells), hold back everything that glides, as speech does"""
    N, h = 4096, 1024; w = np.hanning(N + 1)[:N]; P = np.pad(x, ((N, 2 * N), (0, 0))); m = (len(P) - N) // h; f = np.fft.rfftfreq(N, 1 / SR); Z = [np.fft.rfft(P[np.arange(m)[:, None] * h + np.arange(N), c] * w, axis=1) for c in range(x.shape[1])]; S = np.sqrt(sum(np.abs(q) ** 2 for q in Z)) + 1e-9
    def middle(A, k, ax): return np.median(np.lib.stride_tricks.sliding_window_view(np.pad(A, [(k // 2,) * 2 if i == ax else (0, 0) for i in (0, 1)], 'edge'), k, ax), -1)
    n = np.searchsorted(f, 9000); g = np.ones_like(S); g[:, :n] = np.clip((np.maximum(middle(S[:, :n], int(secs * SR / h) | 1, 0), middle(S[:, :n], int(wide * N / SR) | 1, 1)) / S[:, :n]) ** 2, floor, 1)
    a, b = np.searchsorted(f, flute); p = S[:, a:b].argmax(1) + a; clear = S[np.arange(m), p] > 4 * np.median(S[:, a:b], 1)
    for k in (1, 2, 3): g = np.maximum(g, clear[:, None] * np.clip(2.5 + .5 * k - np.abs(np.arange(len(f)) - k * p[:, None]), 0, 1))  # the line of the flute and its first overtones
    g = np.maximum(g, 1 - np.clip(np.minimum((f - lo) / 60, (hi - f) / 800), 0, 1)); y, q = np.zeros_like(P), np.zeros((len(P), 1)); T = np.stack([np.fft.irfft(z * g, N, axis=1) * w for z in Z], 2)
    for i in range(m): y[i * h:i * h + N] += T[i]; q[i * h:i * h + N, 0] += w * w
    return (y / np.maximum(q, 1e-3))[N:N + len(x)]


def crowd(parts):
    """a murmur in which no one can be followed: several stretches of the same street at once, every second one with its ears swapped"""
    n = min(map(len, parts)); return sum(p[:n, ::-1] if i % 2 else p[:n] for i, p in enumerate(parts)) / np.sqrt(len(parts))


def kite(kind):
    """tobi, the black kite over the harbor: a rising whistle that breaks into a falling trill"""
    n = int(2.3 * SR); t = np.arange(n) / SR; k = .42 + .1 * kind; f = np.where(t < k, 2150 + 850 * np.sin(np.clip(t / k, 0, 1) * np.pi / 2) ** 1.5, 3000 - 420 * (t - k)); trill = np.clip((t - k) / .15, 0, 1); f = f + trill * 170 * np.sin(2 * np.pi * (11.5 + kind) * (t - k)); a = np.clip(t / .09, 0, 1) * np.clip((2.15 - t) / .7, 0, 1) * (1 - .42 * trill * (.5 + .5 * np.sin(2 * np.pi * (11.5 + kind) * (t - k) + 1.2))); p = 2 * np.pi * np.cumsum(f) / SR
    r = np.random.default_rng(kind); x = (np.sin(p) + .10 * np.sin(2 * p) + .03 * np.sin(3 * p)) * a; b = r.normal(0, 1, n); x += filt(b, lambda q: np.exp(-((q - 2700) / 500) ** 2)) * a * .05; return x


def whistle(kind):
    """the rising whistle of a firework on its way up"""
    n = int(1.5 * SR); t = np.arange(n) / SR; f = (900 + 180 * kind) + 620 * t / 1.5 + 26 * np.sin(2 * np.pi * 7.5 * t); p = 2 * np.pi * np.cumsum(f) / SR; a = np.clip(t / .12, 0, 1) * np.exp(-t * .9) * np.clip((1.5 - t) / .35, 0, 1); r = np.random.default_rng(9 + kind).normal(0, 1, n); return (np.sin(p) + .25 * np.sin(2 * p)) * a * .6 + hp(r, 1800, 2) * a * .10


# ---------------------------------------------------------------- the banks
def instruments(work):
    B = []; put = lambda n, r: B.append((n, *r))
    for _, m in STRINGS:
        put(f'kf{m}', pluck(shelf(load(work, f'koto_f{m}'), 1800, 2.5), m, 3.1)); put(f'km{m}', pluck(shelf(load(work, f'koto_m{m}'), 1300, 5), m, 3.1))
    put('ko60', pluck(low(load(work, 223958), 420, 7), 60, 3.6)); put('ko67', pluck(low(load(work, 223956), 420, 4), 67, 3.6)); put('kb45', pluck(low(load(work, 24551), 160, 5), 45, 5.2, -21))
    for m, t0, t1 in ((56, .0, 8.8), (61, 8.95, 15.6), (65, 17.84, 27.0), (73, 33.5, 39.6), (77, 39.77, 45.8), (80, 52.04, 57.9), (83, 65.7, 72.6), (87, 80.88, 92.0)):
        x = load(work, 159550, t0, t1); put(f'sk{m}', held(x[onset(x, .03):], m, 1.0 if m < 87 else .9, 2.6))
    x = load(work, 268183); put('sk69', held(x[onset(x, .03):], 69, 1.0, 2.6))
    for m, t0, t1 in ((55, 106.7, 118.6), (60, 10.6, 18.6), (75, 55.6, 61.6), (74, 38.7, 46.9)):  # whole breaths by a player, left as they are
        x = hp(load(work, 470651, t0, t1), 140); x = x[onset(x, .03):]; m1 = tune(x, m, 1.5, 4.5); put(f'ro{m}', (fade(level(x, -21), .01, .5), dict(m=round(m1, 3))))
    for _, m in SHO: x = load(work, f'sho{m}', .45); put(f'sh{m}', held(lp(shelf(x, 2500, -5), 5200), m, .5, 2.2, -22))
    for _, _, m in REC: x = load(work, f'fue{m}'); x = x[onset(x, .03):]; put(f'fu{m}', held(hp(x, 180), m, .8, 2.0))
    cut = lambda k, s, f=1.: (lambda x: x[onset(x):][:int(s * SR)])(load(work, k)); drum = lambda k, s, db, eq=lambda x: x: (fade(level(eq(cut(k, s)), db, .25), .0008, s * .35), {})
    for n, k, s, db in (('don3', 'don3', 1.1, -24), ('dodo', 'dodo', 4., -27), ('shime1', 'shime1', .9, -20), ('shime2', 'shime2', .9, -20), ('oke1', 'oke1', 1.3, -22), ('oke2', 'oke2', 1.3, -22), ('wood1', 'wood1', .45, -20), ('wood2', 'wood2', .45, -20), ('hyo1', 'clave1', .5, -20), ('hyo2', 'clave2', .5, -20)):
        put(n, drum(k, s, db, (lambda x: shelf(hp(x, 38), 1500, 5)) if n[:3] in ('don', 'dod', 'oke') else (lambda x: shelf(hp(x, 90), 2000, 4))))
    put('chin', (fade(level(hp(cut('chin', 3.6), 60), -24, .6), .001, 1.8), {})); put('kane', (fade(level(hp(load(work, 397352)[int(.32 * SR):][:int(13 * SR)], 45), -21, 2.), .002, 6.), {}))
    return B


def outdoors(work):  # recorded among people: after changing a line here, have a speech reader listen to the result in every language it might hold. A sentence that comes round every half minute is all anyone will hear
    L = lambda k, a, b: load(work, k, a, b, True)
    B = [('nami', around(hp(L(852826, 0, 21.7), 110), 19.6, 2., 8.3), -27), ('mushi', around(evened(hp(L(365257, 163, 181), 1700)), 14., 2.), -30), ('semi', around(evened(hp(L(79086, 8, 22), 1700)), 11., 2.), -30), ('natsuyo', around(evened(hp(L(770270, 36, 52), 1100)), 13., 2.), -30),
         ('tori', around(hp(L(812083, 5.5, 31), 1500), 23., 2., 9.7), -30), ('ichi', around(evened(lp(hp(crowd([L(853387, t, t + 19.2) for t in (.6, 18.2, 36., 54.4)]), 190), 3200)), 17., 2.), -27), ('kaze', around(evened(lp(hp(L(858999, 19.2, 29), 160), 2400), .8, .85), 7.5, 2., 3.4), -28), ('kawa', around(lp(hp(L(184318, 8, 22), 170), 6500), 11., 2.), -28), ('hayashi', around(hushed(lp(hp(L(316695, 254.1, 274.7), 75), 6500)), 18.204, 2.2), -26)]
    return [(n, level(x, db), dict(a=0, b=round(len(x) / SR, 5))) for n, x, db in B]


def moments(work):
    B = []; put = lambda n, x, db, t=None, a=.001, b=.08: B.append((n, fade(level(x, db, t), a, b), {}))
    H = load(work, 154465); G = load(work, 707864); cut = lambda k, s: (lambda x: x[onset(x):][:int(s * SR)])(load(work, k))
    for n in ('don1', 'don2'): put(n, shelf(hp(cut(n, 1.6), 38), 1500, 5), -21, .25, .0008, .56)
    for n, s in (('rin1', 2.8), ('suzu', 1.5), ('suzu1', 1.4)): put(n, hp(cut(n, s), 60), -22, .6, .001, s * .5)
    put('kane2', hp(cut(131348, 5.5), 90), -22, 1., .001, 3.); W = load(work, 581833)
    for i, t in enumerate((.17, 2.93, 5.51)): put(f'hizume{i + 1}', hp(W[int((t - .004) * SR):int((t + .26) * SR)], 90), -22, .15, .001, .12)
    for i, (S, t) in enumerate(((H, .80), (H, 1.45), (H, 2.76), (G, 1.02), (G, .26))): put(f'tsuchi{i + 1}', hp(S[int((t - .004) * SR):int((t + .32) * SR)], 90), -22, .2, .001, .12)
    put('noko', hp(load(work, 658878, 27.05, 28.75), 300), -25, None, .02, .3)
    for i, (a, b) in enumerate(((.42, .86), (2.52, 2.95), (3.52, 4.05))): put(f'kami{i + 1}', lp(hp(load(work, 522185, a, b), 500), 7000), -27, None, .01, .15)
    put('zeni', hp(load(work, 400116, .49, 1.2), 900), -25, None, .002, .2); x = load(work, 501168); put('furin', hp(x[onset(x):][:int(3.4 * SR)], 1200), -28, .8, .001, 1.6)
    put('hora1', hp(load(work, 64830, 1.3, 7.8), 160), -21, None, .02, .5); put('hora2', hp(load(work, 64830, 21.0, 30.7)[:int(6.2 * SR)], 160), -21, None, .02, .8)
    for i, (a, b) in enumerate(((.35, 2.35), (28.1, 30.5))): x = hp(load(work, 524526, a, b), 1150, 8); put(f'uguisu{i + 1}', x, -24, None, .08, .25)
    for i in range(2): put(f'tobi{i + 1}', kite(i), -27, None, .02, .2)
    for i in range(2): put(f'hyuu{i + 1}', whistle(i), -28, None, .01, .1)
    a, b, c = load(work, 394174), load(work, 372077), load(work, 213240); put('doon1', low(hp(a[onset(a):], 40), 150, 6), -20, .4, .001, .5); put('doon2', low(hp(b[onset(b):], 40), 150, 6), -21, .4, .001, .4); put('doon3', hp(c[int(2.2 * SR):int(4.6 * SR)], 45), -21, .6, .002, 1.2); put('para', hp(c[int(9.7 * SR):int(12.2 * SR)], 900), -25, 1., .15, 1.2)
    put('kishi', hp(load(work, 113362, .02, 1.6), 60), -26, None, .004, .6); x = load(work, 811941, 5.03, 5.6); put('ni', lp(hp(x, 60), 1500), -23, .2, .001, .25)
    return B


def pack(out, name, bank, bits):
    """notes one after another, 50 ms apart, behind a click that tells the page where time zero really is"""
    ch = 2 if bank[0][1].ndim > 1 else 1; gap = np.zeros((int(.05 * SR), ch)); head = np.zeros((int(.5 * SR), ch)); head[int(.1 * SR)] = .9; P = [head]; at = len(head); idx = {}
    for n, x, meta in bank:
        x = x.reshape(-1, ch)
        if 'b' in meta and 'm' not in meta: k = int(.12 * SR); x = np.concatenate([x[-k:], x, x[:k]]); at0 = at + k; dur = (len(x) - 2 * k) / SR  # a loop keeps a little of itself on both sides
        else: at0 = at; dur = len(x) / SR
        idx[n] = dict(s=round((at0 - int(.1 * SR)) / SR, 5), d=round(dur, 4), **{k: v for k, v in meta.items() if k != 'c'}); P += [x, gap]; at += len(x) + len(gap)
    a = np.concatenate(P); wav, m4a = os.path.join(out, name + '.wav'), os.path.join(out, name + '.m4a'); write(wav, a); subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac@32000', '-b', str(bits), '-q', '127', '-s', '2', wav, m4a], check=True); print(f'{name}: {len(bank)} sounds, {len(a) / SR:.0f} s, {os.path.getsize(m4a) / 1e6:.2f} MB', flush=True); return idx


if __name__ == '__main__':
    if sys.argv[1] == 'fetch': fetch(sys.argv[2])
    else:
        work, out = sys.argv[2:4]; os.makedirs(out, exist_ok=True); only = sys.argv[4:]; jpath = os.path.join(out, 'sound.json'); J = json.load(open(jpath)) if os.path.exists(jpath) else {}
        for name, make, bits in (('gakki', instruments, 72000), ('keshiki', outdoors, 80000), ('oto', moments, 64000)):
            if only and name not in only: continue
            bank = make(work); J[name] = pack(out, name, bank, bits)
            for n, x, meta in bank:
                if 'm' in meta: near = int(''.join(c for c in n if c.isdigit())); d = meta['m'] - near; print('  %-6s %.2fs %+5.0f cents%s' % (n, len(x) / SR, d * 100, '  loop %.2f' % meta['c'] if 'c' in meta else ''), end='')
            print()
        json.dump(J, open(jpath, 'w'), separators=(',', ':'))
