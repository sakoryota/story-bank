// Module 21: Sound of the castle town.
// Real instruments and real places, one recorded sound at a time (tools/castle/sound.py). The page plays the scores below itself,
// so no two performances are the same, more players join as the town grows, and the outdoors is mixed from where the camera stands.
// Loading this file opens no audio device and touches no DOM: that waits for startCastleMusic() or castleSound().

// ==================== SCORES ====================
// "A4:1.5" is a note and its beats (one beat when left out), "-" a rest, "|" only for the eye. ch: one chord a bar, "a/b" splits it.
const CASTLE_CHORDS = {
  D: [50, 57, 62, 64, 69], G: [43, 50, 55, 59, 62], E: [40, 52, 59, 64, 67], A: [45, 52, 57, 59, 64], Dm: [50, 57, 62, 65, 69], Gm: [43, 50, 55, 58, 62], Eb: [51, 58, 63, 67, 70], Am: [45, 52, 57, 60, 64], F: [41, 53, 57, 60, 65],
  E5: [40, 52, 59, 64, 71], Em: [40, 52, 55, 59, 64], C: [48, 55, 60, 64, 67], B5: [47, 54, 59, 66, 71], Bm: [47, 54, 59, 62, 66], D1: [50, 57, 62, 66, 69], G1: [43, 50, 59, 62, 66], Ad: [45, 52, 57, 61, 64]
};
const CASTLE_SCORES = {
  asa: { ja: '朝の庭', bpm: 56, bar: 4, lead: ['flute>both'], fig: ['still', 'sway'], reed: 1, scale: 'D E G A B', ch: 'D G G E D A G D G E A E G D A D',
    mel: 'A4:3 B4:.5 A4:.5|G4:2 A4:2|B4:1.5 D5:.5 B4 A4|E4:3 -|A4:3 B4:.5 D5:.5|E5:2 D5:2|B4 A4:.5 G4:.5 A4:.5 B4:.5 A4|G4 E4:.5 G4:.5 A4:2|D5:2 E5 D5|B4:1.5 A4:.5 B4:2|G4 A4 B4:.5 A4:.5 G4|E4:3 -|G4:1.5 A4:.5 B4 D5|A4:3 G4:.5 E4:.5|G4 A4:.5 G4:.5 E4 D4|D4:3 -' },
  hiru: { ja: '城下のにぎわい', bpm: 88, bar: 4, fig: ['still', 'sway', 'step'], scale: 'D E G A B', ch: 'D G A E D G A D G E D A D G A D',
    drum: [[0, 'oke1', .30], [2.5, 'shime1', .13], [3, 'shime2', .19], [1, 'wood1', .07, 2]],
    mel: 'A4:1.5 B4:.5 D5 B4|A4 G4:.5 E4:.5 G4:2|A4:1.5 G4:.5 E4 D4|E4:3 -|A4:1.5 B4:.5 D5 E5|D5 B4:.5 A4:.5 B4:2|A4 G4:.5 A4:.5 E4 G4:.5 E4:.5|D4:3 -|D5 E5:.5 D5:.5 B4 D5|E5:1.5 D5:.5 B4:2|A4 B4:.5 D5:.5 C5 A4|G4 A4:3|A4:1.5 B4:.5 D5 E5|D5 B4:.5 A4:.5 B4:2|A4 G4:.5 A4:.5 E4 G4:.5 E4:.5|D4:3 -' },
  yu: { ja: '夕映え', bpm: 62, bar: 4, fig: ['still', 'sway'], scale: 'D Eb G A Bb', ch: 'Gm D Eb D Gm Eb Gm/D D Gm Gm D/Eb D Gm Eb/D Gm/Eb D',
    mel: 'D5:1.5 Eb5:.5 D5 Bb4|A4:3 G4:.5 A4:.5|Bb4:1.5 A4:.5 G4 Eb4|D4:3 -|G4 A4 Bb4 D5|Eb5:1.5 D5:.5 Bb4:2|G4:.5 A4:.5 Bb4 A4:2|A4:3 -|D5 D5:.5 Eb5:.5 G5:1.5 Eb5:.5|D5:2 Bb4:.5 A4:.5 G4|A4 Bb4:.5 A4:.5 G4 Eb4|D4:3 -|G4 A4:.5 Bb4:.5 A4 G4|Eb4:1.5 G4:.5 A4:2|Bb4 A4:.5 G4:.5 Eb4:1.5 D4:.5|D4:4' },
  yoru: { ja: '月の庭', bpm: 50, bar: 4, fig: ['bare', 'bare'], solo: 1, bell: 1, scale: 'E F A B C', ch: 'E5 Am/E5 Am - Am F/E5 Am/E5 E5 Am F Am/E5 - Am Am Am/F E5',
    mel: 'E4:2 F4:.5 E4:1.5|C4 B3:3|A3 B3:.5 C4:.5 E4:2|-:4|A4:1.5 B4:.5 C5 B4|A4:.5 F4:.5 E4:3|F4:.5 E4:.5 C4 B3:2|-:2 E4:2|E5:2 C5:.5 B4:1.5|A4 F4:.5 A4:.5 B4:2|C5:.5 B4:.5 A4 F4 E4|-:4|A3:.5 B3:.5 C4:.5 E4:.5 F4 E4|C4:.5 B3:2.5 A3|B3 C4:.5 B3:.5 A3:2|E4:4' },
  haru: { ja: 'さくらさくら', bpm: 66, bar: 4, old: 1, fig: ['still', 'sway', 'step'], scale: 'E F A B C', ch: 'Am Am Am F Am E5 Am F Am E5 Am Am E5/F E5',
    mel: 'A4 A4 B4:2|A4 A4 B4:2|A4 B4 C5 B4|A4 B4:.5 A4:.5 F4:2|E4 C4 E4 F4|E4 E4:.5 C4:.5 B3:2|A4 B4 C5 B4|A4 B4:.5 A4:.5 F4:2|E4 C4 E4 F4|E4 E4:.5 C4:.5 B3:2|A4 A4 B4:2|A4 A4 B4:2|E4 F4 B4:.5 A4:.5 F4|E4:4' },
  natsu: { ja: 'お江戸日本橋', bpm: 84, bar: 2, old: 1, fig: ['still', 'sway', 'sway'], scale: 'E F# G A B C', ch: 'Em C Am Em Am Em Em C Em B5 B5 Em Em B5 Em Em/C Em',
    drum: [[0, 'oke2', .26], [1.5, 'shime1', .14], [1, 'wood2', .06, 2]],
    mel: 'B4 C5:.5 B4:.5|C5:.5 E5:.5 C5:.5 B4:.5|A4:.5 B4:.5 E5:.5 C5:.5|B4:1.5 -:.5|A4:.5 B4:.5 A4:.5 A4:.5|B4:1.5 -:.5|B4 G4:.5 G4:.5|B4:.5 B4:.5 C5:.5 C5:.5|B4:.25 B4:.25 C#5:.25 B4:.25 G4:.5 G4:.5|F#4 B4:.5 G4:.5|F#4:.5 E4:.5 C4:.5 B3:.5|E4:.5 E4:.5 F#4:.5 F#4:.5|G4:.5 G4:.5 F#4:.5 E4:.5|F#4:1.5 A4:.5|B4:.5 -:.5 C5:.5 C5:.5|B4 E5:.5 C5:.5|B4:1.5 -:.5' },
  aki: { ja: 'うさぎ', bpm: 58, bar: 2, old: 1, fig: ['still', 'sway', 'sway'], scale: 'E F A B C D', ch: 'F Am F Am Am F/E5 F/Am Dm E5',
    mel: 'F4 F4:.5 A4:.5|B4:.5 A4:.5 B4:.5 -:.5|F4:.5 F4:.5 F4:.5 A4:.5|B4:.5 A4:.5 B4:.5 -:.5|A4:.5 B4:.5 C5:.5 C5:.5|B4:.5 A4:.25 A4:.25 F4:.5 E4:.5|A4:.5 F4:.5 E4|F4:.5 E4:.5 D4|E4:2' },
  fuyu: { ja: '雪あかり', bpm: 60, bar: 4, bell: 1, fig: ['still', 'sway'], scale: 'D E F# A B', ch: 'D1 G1/D1 Bm A D1 G1/D1 A D1 G1 D1 Bm A D1 G1/D1 A D1',
    mel: 'F#4:1.5 E4:.5 F#4 A4|B4:2 A4:2|F#4:1.5 E4:.5 D4 E4|E4:3 -|F#4:1.5 E4:.5 F#4 A4|B4:1.5 D5:.5 A4:2|F#4 E4:.5 F#4:.5 E4 D4|D4:3 -|B4:1.5 A4:.5 B4 D5|A4:2 F#4:2|E4 F#4:.5 E4:.5 D4 B3|E4:3 -|F#4:1.5 E4:.5 F#4 A4|B4:1.5 D5:.5 A4:2|F#4 E4:.5 F#4:.5 E4 D4|D4:3 -' },
  komori: { ja: '江戸子守唄', bpm: 62, bar: 4, old: 1, solo: 1, fig: ['still', 'still'], scale: 'E F A B C', ch: 'F F/Am Am E5 Am Am/E5 Am E5',
    mel: 'F4:1.5 F4:.5 F4 E4|-:.5 F4:.5 A4 F4 E4|-:.5 C4:.5 E4:.5 F4:.5 A4 F4:.5 A4:.5|E4:3 -|A3:1.5 A3:.5 B3 A3:.5 B3:.5|-:.5 C4:.5 E4 F4 E4|-:.5 A3:.5 B3 C4 A3|B3:3 -' },
  minato: { ja: '船出', bpm: 172, bar: 6, long: 4, fig: ['wave', 'wave', 'wave'], scale: 'D E G A B', ch: 'E E A E G G A E E G D E E G A/D E',
    drum: [[0, 'don3', .34], [3, 'oke2', .24], [5, 'shime1', .12]],
    mel: 'B4:2 A4 B4:2 D5|E5:4 D5 B4|A4:2 B4 A4:2 G4|E4:5 -|G4:2 A4 B4:2 A4|G4:2 E4 D4:2 E4|G4:3 A4:2 G4|E4:5 -|E5:2 E5 D5:2 B4|D5:3 B4:3|A4:2 A4 B4:2 D5|B4:5 -|B4:2 A4 B4:2 D5|E5:3 D5:2 B4|A4 B4 A4 G4:2 D4|E4:5 -' },
  shiro: { ja: '天守', bpm: 54, bar: 4, lead: ['flute>both'], fig: ['still', 'still'], reed: 1, scale: 'D E G A B', ch: 'D A G A G E A E D G E/G D A G/A D D',
    drum: [[0, 'dodo', .50, 4, 0], [2, 'dodo', .22, 4, 3], [3, 'dodo', .30, 4, 3]],
    mel: 'D4:3 E4|G4 A4:3|B4:1.5 A4:.5 G4 E4|A4:4|D5:3 B4|A4 G4:.5 A4:.5 B4:2|G4:1.5 E4:.5 G4 A4|E4:4|D4:3 E4|G4 A4 B4 D5|E5:2 D5 B4|A4:4|G4 A4:.5 G4:.5 E4:2|D4 E4 G4 E4|D4:4|-:4' },
  nanban: { ja: '南蛮の風', bpm: 92, bar: 3, pipe: 'fu', lead: ['flute', 'flute'], two: 1, fig: ['lute', 'lute', 'lute'], scale: 'D E F G A Bb C', ch: 'Dm Ad Dm C F C Dm Ad Dm Ad Dm C F C Dm/Ad/Ad Dm',
    drum: [[0, 'oke1', .20], [1, 'shime1', .10], [2, 'shime2', .12], [0, 'chin', .05, 8, 0]],
    mel: 'F4 F4:1.5 G4:.5|E4 E4:2|F4 F4:1.5 A4:.5|G4:3|A4 A4:1.5 Bb4:.5|G4 G4:2|F4 E4:1.5 D4:.5|E4:3|F4 F4:1.5 G4:.5|E4 E4:2|D4:.5 E4:.5 F4:1.5 A4:.5|G4:3|A4 A4:1.5 C5:.5|G4 G4:2|F4 E4:1.5 C#4:.5|D4:3' },
  tojin: { ja: '茉莉花', bpm: 84, bar: 4, old: 1, fig: ['still', 'sway', 'sway'], scale: 'C D E G A', ch: 'C C/G C C/G C Am/C C Am C C Am/G C G/Am G',
    drum: [[0, 'wood2', .08], [2, 'chin', .045, 4, 3]],
    mel: 'E4 E4:.5 G4:.5 A4:.5 C5:.5 C5:.5 A4:.5|G4 G4:.5 A4:.5 G4 -|E4 E4:.5 G4:.5 A4:.5 C5:.5 C5:.5 A4:.5|G4 G4:.5 A4:.5 G4 -|G4 G4 G4 E4:.5 G4:.5|A4 A4 G4:2|E4 D4:.5 E4:.5 G4 E4:.5 D4:.5|C4 C4:.5 D4:.5 C4:2|E4:.5 D4:.5 C4:.5 E4:.5 D4:1.5 E4:.5|G4 A4:.5 C5:.5 G4:2|D4 E4:.5 G4:.5 D4:.5 E4:.5 C4:.5 A3:.5|G3:2 A3 C4|D4:1.5 E4:.5 C4:.5 D4:.5 C4:.5 A3:.5|G3:2 -:2' },
  korai: { ja: 'アリラン', bpm: 138, bar: 9, long: 5, old: 1, fig: ['nine', 'nine'], scale: 'C D F G A', ch: 'F F F C F F/C/C F F F F/F/C F C F F/C/C F F', ground: { F: [41, 53, 57, 60, 65], C: [48, 55, 60, 65, 67] },
    drum: [[0, 'don3', .26], [3, 'oke2', .15], [5, 'shime1', .10], [6, 'oke1', .18], [7, 'shime2', .10]],
    mel: 'C4:5 D4 C4:2 D4|F4:5 G4 F4:2 G4|A4:3 G4 A4 G4 F4:2 D4|C4:5 D4 C4 D4 -|F4:5 G4 F4:2 G4|A4:2 G4 F4:2 D4 C4:2 D4|F4:5 G4 F4:3|F4:6 -:3|C5:9|C5:3 A4:3 G4:3|A4:3 G4:2 A4 F4:2 D4|C4:5 D4 C4 D4 -|F4:5 G4 F4:2 G4|A4:2 G4 F4:2 D4 C4:2 D4|F4:5 G4 F4:3|F4:6 -:3' },
  emaki: { ja: '城下絵巻', bpm: 94, bar: 4, lead: ['both'], two: 1, reed: 1, once: 1, fig: ['sway'], scale: 'D E G A B', ch: 'D G A E D G A D G E D A D G A D',
    drum: [[0, 'don1', .34, 2, 0], [0, 'oke1', .26, 2, 1], [2, 'oke2', .20], [2.5, 'shime1', .13], [3, 'shime2', .20], [3.5, 'shime1', .13]], mel: '=hiru' }
};
// how the low koto moves under a tune: [beat, which string of the chord, how strong], for a span of so many beats
const CASTLE_FIGURES = {
  bare: { 4: [[0, 0, .40], [2, 2, .20]], 2: [[0, 0, .38]] },
  still: { 4: [[0, 0, .46], [2, 2, .26], [3, 3, .20]], 2: [[0, 0, .44], [1, 2, .24]], 1: [[0, 0, .38]] },
  sway: { 4: [[0, 0, .48], [.5, 2, .20], [1, 3, .27], [1.5, 2, .18], [2, 1, .34], [2.5, 3, .21], [3, 4, .26], [3.5, 3, .17]], 2: [[0, 0, .44], [.5, 2, .20], [1, 3, .27], [1.5, 2, .17]], 1: [[0, 0, .40], [.5, 2, .2]] },
  step: { 4: [[0, 0, .50], [1, 2, .24], [1.02, 3, .22], [2, 1, .38], [3, 2, .24], [3.02, 4, .22]], 2: [[0, 0, .46], [1, 2, .24], [1.02, 3, .22]] },
  wave: { 6: [[0, 0, .48], [1, 2, .18], [2, 3, .23], [3, 1, .34], [4, 3, .20], [5, 4, .22]], 3: [[0, 0, .44], [1, 2, .19], [2, 3, .22]] },
  nine: { 9: [[0, 0, .46], [2, 2, .20], [3, 1, .32], [5, 3, .20], [6, 2, .27], [8, 3, .17]], 3: [[0, 0, .40], [2, 2, .20]] },
  lute: { 3: [[0, 0, .46], [.5, 2, .22], [1, 3, .30], [1.5, 4, .22], [2, 3, .26], [2.5, 2, .20]], 1: [[0, 0, .42], [.5, 2, .24]] }
};
// what each place and hour has on its stand. '*' is the tune of the season, '~' whatever the hour would play
const CASTLE_PROGRAM = { asa: ['asa', '*'], hiru: ['hiru', '*'], yu: ['yu', '*'], yoru: ['yoru', 'komori', '*'], minato: ['minato', '~'], shiro: ['shiro', '~'], nanban: ['nanban', '~'], tojin: ['tojin', '~'], korai: ['korai', '~'], emaki: ['emaki'], matsuri: ['hiru', '*'] };

const castleDice = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const castleMidi = n => { const q = /^([A-G])([#b]?)(\d)$/.exec(n); return 12 * (Number(q[3]) + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[q[1]] + (q[2] === '#' ? 1 : q[2] === 'b' ? -1 : 0); };
function castleNotes(s) { let b = 0; return s.replaceAll('|', ' ').trim().split(/\s+/).map(w => { const [n, d] = w.split(':'), e = { b, d: d ? Number(d) : 1, m: n === '-' ? 0 : castleMidi(n) }; b += e.d; return e; }); }
/** mark where a player would breathe, and where in the phrase each note stands */
function castlePhrases(N, long) {
  N.forEach((n, i) => { const p = N[i - 1], q = N[i + 1]; n.last = !!n.m && (!q || !q.m || n.d >= long); n.first = !!n.m && (!p || !p.m || p.last); n.prev = n.first || !p ? 0 : p.m; n.next = q ? q.m : 0; });
  for (let i = 0; i < N.length; i++) if (N[i].first) { let j = i; while (j < N.length - 1 && !N[j].last) j++; for (let k = i; k <= j; k++) N[k].arc = Math.sin(Math.PI * Math.pow((k - i + .6) / (j - i + 1.2), .8)); }
  return N;
}

/** write out one performance: every pluck, breath and stroke with its time in seconds. No audio here, so it can be tested as plain data */
function castleArrange(name, o = {}) {
  const S = CASTLE_SCORES[name], R = castleDice(o.seed ?? Math.floor(Math.random() * 1e9)), grow = o.grow ?? 3, W = S.bar, M = castlePhrases(castleNotes(S.mel[0] === '=' ? CASTLE_SCORES[S.mel.slice(1)].mel : S.mel), S.long || 2), C = S.ch.split(' '), len = C.length * W;
  const pace = 60 / S.bpm * (.985 + .03 * R()), E = [], slow = [], keys = S.scale.split(' ').map(k => castleMidi(k + '4') % 12), chord = c => (S.ground || CASTLE_CHORDS)[c]; let B = 0;
  const put = (b, k, a, dt = 0) => E.push({ b, k, a, dt }), sounding = x => M.filter(n => n.m && n.b < x + .9 && n.b + n.d > x + .01).map(n => n.m), rubs = (m, x) => sounding(x).some(n => [1, 11].includes(Math.abs(n - m) % 12)), up = (m, k) => { const s = Math.sign(k); for (k = Math.abs(k); k;) { m += s; if (keys.includes(m % 12)) k--; } return m; };
  const roll = (b, c, v, high) => { const T = chord(c === '-' ? C[0] : c.split('/').at(-1)), L = high ? [...T, T[2] + 12] : T; L.forEach((m, i) => put(b, 'koto', { m, v: v * (.8 + .06 * i), low: m < 68, d: 6 }, i * (.055 + .012 * i))); };
  const rin = (b, v) => { const T = chord((C.at(-1) === '-' ? C[0] : C.at(-1)).split('/').at(-1)), m = [81, 82, 83, 84, 85, 86, 87, 88].filter(q => (q - T[0]) % 12 === 0 || (q - T[1]) % 12 === 0).sort((a, z) => Math.abs(a - 84.85) - Math.abs(z - 84.85))[0]; put(b, 'hit', { n: 'rin1', v, rate: 2 ** ((m - 84.85) / 12) }); }; // the hand bell, tuned to the piece
  const under = (i, fig, dyn, tune) => C[i].split('/').forEach((c, j, L) => { if (c === '-') return; const T = chord(c), F = CASTLE_FIGURES[fig], w = W / L.length; for (const [b, k, v] of F[w] || F[2]) { const x = i * W + j * w + b; let m = T[k]; if (tune && rubs(m, x)) { m = [T[k - 1], T[k + 1], T[0]].find(q => q && !rubs(q, x)); if (!m) continue; } put(B + x, 'koto', { m, v: v * dyn * (.9 + .2 * R()), low: 1, d: b === 0 ? w * pace * 1.1 : 2.2 }, .010 * (R() - .5) + .006); } });
  const drums = (i, dyn) => { for (const [b, n, v, every, on] of S.drum || []) if (!every || i % every === (on ?? 0)) put(B + i * W + b, 'hit', { n, v: v * dyn * (.88 + .24 * R()) }, .008 * (R() - .5)); };
  const pass = (who, fig, dyn, p) => {
    const [one, other = one] = who.split('>'); for (const n of M) {
      if (!n.m) continue; const lead = n.b < len / 2 ? one : other, b = B + n.b, beat = n.b % W, strong = beat === 0 ? .07 : beat % 1 ? -.05 : 0, v = dyn * (.60 + .16 * n.arc + strong + (n.m - 69) * .006) * (.95 + .10 * R());
      if (n.last) slow.push([b - Math.min(.5, n.d / 2), b + n.d, 1.08]);
      if (lead !== 'flute') {
        const soft = lead === 'both' ? .62 : 1; if (lead === 'both' && beat % 1) continue; put(b, 'koto', { m: n.m, v: v * soft, d: Math.max(1.4, n.d * pace * 1.3), vib: n.d * pace > 1 && lead === 'koto' ? 1 : 0 }, .012 * (R() - .5)); if ((beat === 0 || n.d >= 2) && n.d >= 1 && n.m > 61 && R() < .85) put(b, 'koto', { m: n.m - 12, v: v * soft * .60, d: n.d * pace * 1.2 }, -.016);
        if (lead === 'koto' && n.d >= 2 && W < 6) { const k = R(); put(b + 1, 'koto', { m: n.m - 12, v: v * .40, d: 1.8 }); put(b + 1.5, 'koto', { m: n.m, v: v * .34, d: 1.8 }); if (n.d >= 3 && n.next === 0 && k < .7) put(b + 2, 'koto', { m: up(n.m, 1), v: v * .30, d: .5 }, 0), put(b + 2.25, 'koto', { m: n.m, v: v * .34, d: 2 }); }
        if (lead === 'koto' && n.next && !n.last && n.d >= 1.5 && pace * n.d > .9 && R() < .4) for (let i = 0; i < 3; i++) { const m = up(n.next, 3 - i); if (m < 82) put(b + n.d - .5 + i / 6, 'koto', { m, v: v * (.30 + .05 * i), d: .35 }); }
      }
      if (lead !== 'koto') {
        const again = n.prev === n.m; put(b, 'flute', { set: S.pipe || 'sk', m: n.m, beats: n.d, v: v * .92, first: n.first, last: n.last, prev: n.prev, grace: again ? 2 : n.first && n.d >= 1 && R() < .3 && !S.pipe ? 1 : 0 }, .010 * (R() - .5));
        if (S.two && p > 0 && grow > 0) { const c = C[Math.floor(n.b / W)].split('/'), T = chord(c[Math.min(c.length - 1, Math.floor(beat / (W / c.length)))]).flatMap(q => [q, q + 12]), m = T.filter(q => n.m - q >= 3 && n.m - q <= 9 && q >= 56).sort((a, z) => z - a)[0]; if (m && n.d >= 1) put(b, 'flute', { set: S.pipe || 'sk', m, beats: n.d, v: v * .52, first: true, last: true, prev: 0, second: 1 }, .02 * R()); }
      }
    }
    for (let i = 0; i < C.length; i++) { under(i, fig, dyn, true); if (grow > 1 && p > 0 || grow > 2 && S.drum || S.once) drums(i, dyn * (p ? 1 : .7)); if (S.reed && grow > 0 && !(i % 2)) put(B + i * W, 'reed', { ms: chord(C[i] === '-' ? C[0] : C[i].split('/')[0]).slice(2).map(m => m + 12).filter(m => m < 84), beats: W * 2, v: .11 * dyn }); }
    B += len;
  };
  const one = len * pace, times = S.once ? 1 : Math.max(1, Math.min(3, Math.round(80 / one)));
  if (S.bell) rin(0, .20); if (name === 'shiro' || name === 'asa' && R() < .5) put(0, 'hit', { n: 'kane', v: name === 'shiro' ? .30 : .20, rate: .9845 }); if (S.solo || S.once) { roll(B, C[0], .42); B += S.once ? 0 : W; } else { const v = [.55, .7]; for (let k = 0; k < (W === 2 ? 4 : W < 6 ? 2 : 2); k++) { const keep = B; under(0, S.fig[0], v[Math.min(1, k)]); B = keep + W; } }
  for (let p = 0; p < times; p++) pass(S.lead ? S.lead[p % S.lead.length] : S.solo ? (p % 2 && grow > 0 ? 'flute' : 'koto') : times < 2 ? 'koto>flute' : ['koto', 'flute', 'both'][p], S.fig[Math.min(p, S.fig.length - 1)], S.solo ? .82 : [.88, .96, 1][p], p);
  slow.push([B - W * 1.5, B, 1.5]); roll(B, C.at(-1), .40, true); if (S.bell || R() < .35) rin(B + .5, .13);
  const N = Math.ceil((B + W * 2) * 8), T = new Float64Array(N + 1); for (let i = 0; i < N; i++) { const b = (i + .5) / 8; let f = 1; for (const [a, z, k] of slow) if (b > a && b < z) f *= 1 + (k - 1) * (b - a) / (z - a); T[i + 1] = T[i] + pace * f / 8; }
  const at = b => { const q = Math.max(0, b * 8), i = Math.min(N - 1, Math.floor(q)); return T[i] + (T[i + 1] - T[i]) * (q - i); };
  const events = E.map(e => { const t = Math.max(0, .05 + at(e.b) + e.dt); if (e.a.beats) e.a.d = at(e.b + e.a.beats) - at(e.b); return { t, k: e.k, ...e.a }; }).sort((a, b) => a.t - b.t); return { name, events, secs: .05 + at(B) + 4.5 };
}

// ==================== THE DESK ====================
const castleAudio = { ctx: null, desk: null, banks: {}, got: {}, index: null, on: false, timer: 0, piece: null, theme: '', want: '', since: 0, rest: 0, hayashi: -1e9, turn: {}, loops: {}, calls: {}, duck: false, vol: 0, base: './assets/castle/sound/' };

/** the room it is all heard in: wood, paper and a garden outside. Two seconds, the high notes die first */
function castleRoom(ctx) {
  const sr = ctx.sampleRate, n = Math.floor(sr * 2.3), b = ctx.createBuffer(2, n, sr), R = castleDice(7); for (let c = 0; c < 2; c++) {
    const x = b.getChannelData(c), pre = Math.floor(sr * .016); let lp = 0, hp = 0; for (let i = pre; i < n; i++) { const t = (i - pre) / sr, a = .10 + .62 * Math.exp(-t * 2.6); lp += a * ((R() * 2 - 1) - lp); hp += .02 * (lp - hp); x[i] = (lp - hp) * Math.exp(-t * 3.3) * Math.min(1, t / .012) * Math.min(1, (n - i) / (sr * .3)); }
    [[.011, .5], [.019, -.38], [.029, .32], [.041, -.24], [.057, .18]].forEach(([t, a], i) => { x[Math.floor(sr * (t + c * .0023 * (i + 1)))] += a * .5; });
  } return b;
}
/** faders for one audio context, live or offline */
function castleDesk(ctx) {
  const G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, lim = ctx.createDynamicsCompressor(); lim.threshold.value = -11; lim.knee.value = 10; lim.ratio.value = 6; lim.attack.value = .004; lim.release.value = .2; lim.connect(ctx.destination);
  const master = G(1, lim), room = ctx.createConvolver(); room.buffer = castleRoom(ctx); room.connect(G(.9, master)); const D = { ctx, master, send: G(1, room), music: null, air: null, fx: null }; D.street = G(1, master); D.music = G(1, D.street); D.air = G(1, master); D.fx = G(1, master); return D;
}
/** a seat for one player: where they sit, how far into the room */
function castleSeat(D, to, send, pan, wet, vol = 1) { const c = D.ctx, g = c.createGain(), p = c.createStereoPanner(), w = c.createGain(); g.gain.value = vol; p.pan.value = pan; w.gain.value = wet; g.connect(p); p.connect(to); p.connect(w); w.connect(send); g.seat = p; return g; }
/** one piece has its own stage, so fading it out never touches the next */
function castleStage(D, to = D.music) {
  const out = D.ctx.createGain(), send = D.ctx.createGain(); out.connect(to); send.connect(D.send); const s = (pan, wet, vol) => castleSeat(D, out, send, pan, wet, vol);
  return { out, send, ring: new Map(), koto: [s(-.26, .26, .80), s(-.08, .30, .86), s(.14, .34, .86)], flute: s(.12, .46, .62), second: s(-.30, .50, .60), reed: s(0, .60, 1), drum: s(-.05, .34, 1), small: s(.26, .36, 1), bell: s(.18, .62, 1) };
}
/** a bank of sounds: one file, an index, and a click near its start that shows where time zero is after decoding */
function castleBank(name) {
  const A = castleAudio; return A.banks[name] ||= (async () => {
    A.index ||= fetch(A.base + 'sound.json').then(r => { if (!r.ok) throw new Error('sound.json ' + r.status); return r.json(); }); const [ix, raw] = await Promise.all([A.index, fetch(A.base + name + '.m4a').then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.arrayBuffer(); })]);
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, b = await new Off(1, 1, 32000).decodeAudioData(raw), x = b.getChannelData(0); let z = 0; for (let i = 0, n = Math.floor(.4 * b.sampleRate); i < n; i++) if (Math.abs(x[i]) > Math.abs(x[z])) z = i;
    for (const [n, q] of Object.entries(ix[name])) A.got[n] = { n, b, at: z / b.sampleRate + q.s, d: q.d, m: q.m, a: q.a, z: q.b }; A.sets = null; return true;
  })().catch(e => { A.index = null; delete A.banks[name]; console.warn('castle sound:', e); return false; });
}
/** the recorded note closest to the one wanted */
function castleNearest(kind, m) { const A = castleAudio; A.sets ||= Object.values(A.got).filter(q => q.m).reduce((s, q) => { (s[q.n.slice(0, 2)] ||= []).push(q); return s; }, {}); let b = null; for (const k of kind) for (const q of A.sets[k] || []) if (!b || Math.abs(q.m - m) < Math.abs(b.m - m)) b = q; return b; }
const castleHush1 = (g, t, tau) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, tau); };

/** pluck a string. The same string stops itself, its semitone neighbors are damped, and a low string gives way to the next */
function castlePluck(D, P, t, { m, v, low, d = 2.5, vib }) {
  const q = castleNearest(low ? m < 48 ? ['kb'] : m > 56 ? ['ko'] : ['km'] : v > .66 ? ['kf'] : ['km'], m); if (!q) return; const c = D.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), r = 2 ** ((m - q.m) / 12); s.buffer = q.b; s.playbackRate.setValueAtTime(r, t);
  for (const [k, o] of P.ring) if (k === m) castleHush1(o.g, t, .012); else if (Math.abs(k - m) === 1) castleHush1(o.g, t + .03, .07); else if (low && o.low && k < 55 && m < 55) castleHush1(o.g, t + .02, .16); else if (t - o.t > 5) P.ring.delete(k);
  f.type = 'lowpass'; f.frequency.value = low ? 1500 + 4200 * v : 2600 + 7000 * v; f.Q.value = .3; g.gain.setValueAtTime(Math.pow(v, 1.35), t); g.gain.setTargetAtTime(0, t + d, .35); if (vib) { const n = 40, L = 1.25, a = new Float32Array(n); for (let i = 0; i < n; i++) { const u = i / (n - 1) * L; a[i] = r * 2 ** (13 * Math.min(1, u / .5) * Math.min(1, (L - u) / .3) * (1 - Math.cos(2 * Math.PI * 4.6 * u)) / 1200); } s.playbackRate.setValueCurveAtTime(a, t + .26, L); }
  s.connect(f); f.connect(g); g.connect(P.koto[m < 57 ? 0 : m < 69 ? 1 : 2]); s.start(t, q.at, q.d); s.stop(t + Math.min(q.d / r, d + 2.4)); P.ring.set(m, { g, t, low });
}
/** blow a note: the breath catches it from below, long notes deepen into a slow shake, the last one sinks a little */
function castleBlow(D, P, t, { set, m, d, v, first, last, prev, grace, second }) {
  const q = castleNearest([set], m); if (!q) return; const c = D.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), r = 2 ** ((m - q.m) / 12), bamboo = set === 'sk', off = last ? .24 : .07, len = Math.max(.12, d * (last ? .92 : 1) + off), H = 80, n = Math.ceil(len * H) + 1, pitch = new Float32Array(n), amp = new Float32Array(n), tone = new Float32Array(n), glide = prev && Math.abs(prev - m) < 4 ? (prev - m) * 100 : 0, sway = 4.3 + (m % 5) * .12, top = Math.pow(v, 1.25);
  for (let i = 0; i < n; i++) {
    const u = i / H, x = Math.min(1, u / d), deep = Math.min(1, Math.max(0, u - .38) / 1.1) * (d > .75 ? 1 : 0), w = Math.sin(2 * Math.PI * (sway * u + .35 * u * Math.min(1, u / 3))); let k = 0; if (first) k -= (bamboo ? 62 : 24) * Math.exp(-u / .045) + (bamboo ? 14 : 0) * Math.exp(-u / .16); else if (glide && !grace) k += glide * Math.exp(-((u / .026) ** 2)); if (grace && u < .11) k += grace * 100 * Math.max(0, 1 - Math.max(0, u - .045) / .03);
    k += deep * w * (bamboo ? 17 : 9) + 3 * Math.sin(u * 1.7 + m); if (last && u > d * .92) k -= 34 * Math.min(1, (u - d * .92) / off); pitch[i] = r * 2 ** (k / 1200);
    const rise = first ? 1 - Math.exp(-u / (bamboo ? .035 : .018)) : Math.min(1, u / .045), body = .80 + .20 * Math.sin(Math.PI * Math.pow(x, .75)), fall = Math.min(1, Math.max(0, (len - u) / off)); amp[i] = top * rise * body * (fall * fall * (3 - 2 * fall)) * (1 + deep * w * (bamboo ? .11 : .05)) * (grace && u < .075 ? .72 : 1); tone[i] = (bamboo ? 1500 : 2200) + (bamboo ? 4200 : 5200) * v * rise * body * (1 + deep * w * .12);
  }
  amp[n - 1] = 0; s.buffer = q.b; s.loop = true; s.loopStart = q.at + q.a; s.loopEnd = q.at + q.z; f.type = 'lowpass'; f.Q.value = .4; const T = (n - 1) / H; s.playbackRate.setValueCurveAtTime(pitch, t, T); g.gain.setValueCurveAtTime(amp, t, T); f.frequency.setValueCurveAtTime(tone, t, T); s.connect(f); f.connect(g); g.connect(second ? P.second : P.flute); s.start(t, q.at + (first ? 0 : Math.min(.45, q.a * .4))); s.stop(t + T + .02);
}
/** soft reeds that swell and fade like breath, a chord at a time */
function castleReeds(D, P, t, { ms, d, v }) {
  const c = D.ctx; ms.forEach((m, i) => { const q = castleNearest(['sh'], m); if (!q) return; const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = q.b; s.loop = true; s.loopStart = q.at + q.a; s.loopEnd = q.at + q.z; s.playbackRate.value = 2 ** ((m - q.m) / 12) * (1 + (i - 1) * .0007); f.type = 'lowpass'; f.frequency.value = 1900; f.Q.value = .2; const k = v * (1 - .16 * i), z = t + i * .12; g.gain.setValueAtTime(0, z); g.gain.linearRampToValueAtTime(k, z + Math.min(2.2, d * .4)); g.gain.setValueAtTime(k, t + d * .72); g.gain.linearRampToValueAtTime(0, t + d + 1.1); s.connect(f); f.connect(g); g.connect(P.reed); s.start(z, q.at + q.a * .5); s.stop(t + d + 1.2); });
}
/** one stroke, bell, or any other sound that is simply let go */
function castleHit(D, to, name, t, v, { rate = 1, cut = 0, secs = 0 } = {}) { const q = castleAudio.got[name]; if (!q) return null; const c = D.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = q.b; s.playbackRate.value = rate; g.gain.setValueAtTime(v, t); if (secs) g.gain.setTargetAtTime(0, t + secs, .12); if (cut) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; f.Q.value = .2; s.connect(f); f.connect(g); } else s.connect(g); g.connect(to); s.start(t, q.at, q.d); return g; }
/** two seconds of hiss kept on the desk; doors, oars, a horse's breath and clapping hands are shaped from it. beat: how fast it flutters */
function castleHiss(D, to, t, { d = .3, f = 800, g = f, q = .8, v = .1, a = .01, beat = 0, slow = beat } = {}) {
  const c = D.ctx; if (!D.hiss) { const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0), R = castleDice(11); for (let i = 0; i < n; i++) x[i] = R() * 2 - 1; D.hiss = b; }
  const s = c.createBufferSource(), p = c.createBiquadFilter(), e = c.createGain(); s.buffer = D.hiss; s.loop = true; p.type = 'bandpass'; p.Q.value = q; p.frequency.setValueAtTime(f, t); p.frequency.exponentialRampToValueAtTime(g, t + d); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(v * .01, t + d); s.connect(p); p.connect(e); let out = e;
  if (beat) { const o = c.createOscillator(), k = c.createGain(), m = c.createGain(); o.frequency.setValueAtTime(beat, t); o.frequency.linearRampToValueAtTime(slow, t + d); k.gain.value = .5; m.gain.value = .5; o.connect(k); k.connect(m.gain); e.connect(m); out = m; o.start(t); o.stop(t + d + .05); } out.connect(to); s.start(t, Math.random() * 1.6); s.stop(t + d + .05);
}
function castlePlayEvent(D, P, e, t) { if (e.k === 'koto') castlePluck(D, P, t, e); else if (e.k === 'flute') castleBlow(D, P, t, e); else if (e.k === 'reed') castleReeds(D, P, t, e); else castleHit(D, /^(rin|kane|chin|gong)/.test(e.n) ? P.bell : /^(don|dodo|oke)/.test(e.n) ? P.drum : P.small, e.n, t, e.v, { rate: e.rate || 1 }); }
/** hand the players everything due before a moment */
function castlePump(D, P, until) { const now = D.ctx.currentTime; while (P.i < P.events.length && P.t0 + P.events[P.i].t < until) { const e = P.events[P.i++], t = P.t0 + e.t; if (t > now - .06) castlePlayEvent(D, P, e, Math.max(t, now + .003)); } }
function castlePerform(D, name, o = {}) { const a = castleArrange(name, o); return { ...castleStage(D), ...a, i: 0, t0: o.at ?? D.ctx.currentTime + .15, scene: o.scene || name }; }
function castleFadePiece(D, P, secs) { const t = D.ctx.currentTime; for (const g of [P.out, P.send]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, secs / 3.2); } setTimeout(() => { P.out.disconnect(); P.send.disconnect(); }, secs * 1000 + 1500); }

// ==================== WHERE THE CAMERA STANDS ====================
const castleEase = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const CASTLE_CROWD = { rakuichi: 1, shibai: 1, yado: .7, nanban: .8, chinatown: .8, koreatown: .6, minato: .5, sake: .4, jinja: .3, shonin: 1, toba: .9, kuge: .15 };
/** everything the ear needs to know, read once from the 3D town and the state */
function castleEar() {
  const w = typeof castleView === 'object' && castleView.world, ct = state.castleTown; if (!w || !ct) return null; const c = w.c, p = w.E.cam.position, G = w.G && w.G.W || {}, sites = Object.entries(ct.plots || {}).map(([id, b]) => { try { const q = w.plotCentre(id); return { id, type: b.type, lv: b.level || 1, x: q[0], z: q[2] }; } catch { return null; } }).filter(Boolean);
  return { x: c.x, z: c.z, dist: c.dist, yaw: c.yaw, eye: p.y, ex: p.x, ez: p.z, sea: w.town.works.floor(c.x, c.z) < .5, hour: w.hour, night: w.E.night, snow: w.E.cover || 0, stage: w.stage || 0, grow: ct.growth, festival: castleIsFestival(ct), floats: w.floats, harbor: ct.harborLevel, coast: G.coast || [], river: G.river || [], sites, port: castleView.panel === 'minato', walk: !!w.walk };
}
/** how loud and from which side each layer of the outdoors is heard: {name: [gain, pan]} */
function castleAirMix(e) {
  const a = e.yaw * Math.PI / 180, rx = Math.cos(a), rz = -Math.sin(a), haze = Math.max(0, e.dist - 90) * .55, far = (x, z) => Math.hypot(x - e.x, z - e.z) + haze, near = (x, z, r) => 1 / (1 + (far(x, z) / r) ** 2), pan = (x, z) => { const dx = x - e.ex, dz = z - e.ez, d = Math.hypot(dx, dz) || 1; return Math.max(-.85, Math.min(.85, (dx * rx + dz * rz) / d * Math.min(1, d / 40))); };
  const closest = L => { let b = 1e9, q = null; for (const p of L) { const d = (p[0] - e.x) ** 2 + (p[1] - e.z) ** 2; if (d < b) { b = d; q = p; } } return q; };
  const season = Math.floor(e.stage / 3), day = 1 - e.night, h = e.hour, dawn = castleEase(4.6, 6, h) * (1 - castleEase(8.5, 11, h)), hush = 1 - .55 * Math.min(1, e.snow), M = {}, shore = closest(e.coast), stream = closest(e.river), sea = e.sea ? 1 / (1 + (haze / 420) ** 2) : shore ? near(shore[0], shore[1], 150) : 0;
  M.nami = [.46 * sea, e.sea || !shore ? 0 : pan(shore[0], shore[1])]; M.kawa = [stream && !e.sea ? .34 * near(stream[0], stream[1], 85) * (1 - .7 * sea) : 0, stream ? pan(stream[0], stream[1]) : 0];
  let s = 0, px = 0; const street = Math.min(846, Math.max(322, e.z)), add = (x, z, k, r) => { const v = k * near(x, z, r); s += v; px += v * pan(x, z); }; add(20, street, Math.min(1, e.grow / 380) * .8, 90); for (const q of e.sites) if (CASTLE_CROWD[q.type]) add(q.x, q.z, CASTLE_CROWD[q.type] * Math.sqrt(q.lv), 80); M.ichi = [.30 * (1 - Math.exp(-s * 1.1)) * (.06 + .94 * castleEase(5.5, 8, h) * (1 - .9 * castleEase(18, 21.5, h))) * (e.festival ? 1.25 : 1) * hush, s ? px / s : 0];
  const green = castleEase(330, 1000, Math.hypot(e.x - 90, e.z - 470)) * (e.sea ? 0 : 1), low = 1 - .75 * castleEase(150, 900, e.eye); M.tori = [(.07 + .20 * green) * low * [1, .75, .6, .22][season] * (day * .55 + dawn * .9) * hush * (1 - .6 * sea), .2 * Math.sin(a)];
  M.semi = [season === 1 ? (.045 + .13 * green) * low * castleEase(8, 10.5, h) * (1 - castleEase(16.5, 18.6, h)) * (1 - .7 * sea) : 0, -.3 * Math.cos(a)]; M.natsuyo = [e.stage > 1 && e.stage < 6 ? (.03 + .20 * Math.max(near(1000, 60, 480), near(-1000, 620, 480), near(-40, -620, 340))) * e.night * low : 0, .3 * Math.cos(a)];
  M.mushi = [e.stage > 4 && e.stage < 9 ? (.13 + .15 * green) * e.night * low * (1 - .6 * sea) : 0, -.2 * Math.sin(a)]; M.kaze = [.03 + .15 * castleEase(70, 620, e.eye) + (season === 3 ? .04 : 0) + .04 * Math.min(1, e.snow), .25 * Math.sin(a * .5)];
  const float = e.festival && closest(e.floats || []); M.hayashi = float ? [(e.hayashi || 0) * (.12 + .60 * near(float[0], float[1], 170)), pan(float[0], float[1])] : [0, 0]; return M;
}
/** now and then something calls: a kite over the bay, a warbler in the plum, the temple bell at dusk. [name, seconds between, loudness, side, wetness] */
function castleCalls(e) {
  const season = Math.floor(e.stage / 3), day = 1 - e.night, M = castleAirMix(e), sea = M.nami[0] / .46, h = e.hour, L = [], site = t => e.sites.filter(q => t.includes(q.type)).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z))[0], side = q => { const a = e.yaw * Math.PI / 180, d = Math.hypot(q.x - e.ex, q.z - e.ez) || 1; return Math.max(-.8, Math.min(.8, ((q.x - e.ex) * Math.cos(a) - (q.z - e.ez) * Math.sin(a)) / d)); }, reach = (q, r) => 1 / (1 + ((Math.hypot(q.x - e.x, q.z - e.z) + Math.max(0, e.dist - 90) * .5) / r) ** 2);
  if (day > .5 && sea > .10) L.push(['tobi', 21, .10 + .16 * sea, null, .7]); if (season === 0 && h > 5 && h < 17.5 && sea < .8) L.push(['uguisu', 27, .10 + .12 * castleEase(330, 1000, Math.hypot(e.x - 90, e.z - 470)), null, .7]); if (season === 1 && day > .5 && e.dist < 420 && !e.sea) L.push(['furin', 24, .11, null, .5]);
  if (h > 5.4 && h < 6.6 || h > 17.2 || h < 4) { const q = site(['tera']) || { x: -120, z: -560 }; L.push([h > 20.5 || h < 4 ? 'kane' : 'kane', h > 20.5 || h < 4 ? 150 : 74, .10 + .34 * reach(q, 420), side(q), .9]); }
  const smith = site(['teppo']); if (smith && day > .4 && reach(smith, 170) > .12) L.push(['tsuchi', 26, .05 + .16 * reach(smith, 130), side(smith), .5]); const shrine = site(['jinja']); if (shrine && day > .3 && reach(shrine, 120) > .3) L.push(['suzu', 38, .10 * reach(shrine, 120), side(shrine), .5]); if (sea > .35 && e.dist < 420) L.push(['kishi', 19, .12 * sea, null, .3]);
  const herd = site(['maki']); if (herd && day > .2 && reach(herd, 120) > .25) L.push(['inanaki', 41, .16 * reach(herd, 120), side(herd), .5]); const court = site(['kuge']); if (court && reach(court, 90) > .3) L.push(['koto', 47, .15 * reach(court, 90), side(court), .7]); return L;
}
/** which stand of music fits what is on screen */
function castleScene(e, theme) {
  if (theme) return theme; if (!e) return 'hiru'; const h = e.hour, time = h >= 4.7 && h < 9 ? 'asa' : h >= 9 && h < 15.8 ? 'hiru' : h >= 15.8 && h < 18.9 ? 'yu' : 'yoru'; if (e.festival && (e.night > .3 || h > 16)) return 'matsuri'; if (e.port) return 'minato';
  if (e.dist < 520) { const at = { nanban: 0, chinatown: 0, koreatown: 0 }; for (const q of e.sites) if (q.type in at) at[q.type] = Math.max(at[q.type], 1 - Math.hypot(q.x - e.x, q.z - e.z) / 150); const best = Object.entries(at).sort((a, b) => b[1] - a[1])[0]; if (best[1] > .25 && e.dist < 330) return { nanban: 'nanban', chinatown: 'tojin', koreatown: 'korai' }[best[0]]; if (Math.abs(e.x) < 200 && e.z > -230 && e.z < 170) return 'shiro'; if (e.sea || e.z > 800 && e.x > -420 && e.x < 660) return 'minato'; }
  else if (e.sea || e.z > 960) return 'minato'; return time;
}
const castleGrowLevel = g => g < 60 ? 0 : g < 320 ? 1 : g < 950 ? 2 : 3;

// ==================== STREET MUSIC ====================
// Whoever performs near by is heard in time with their hands. The town's own clock (E.time, in seconds) moves both: a drummer's right hand falls on every whole second and the left one half a second later (folk.js, perform and lion).

/** four seconds on a bamboo flute, counted in half seconds: [starts, lasts, note] */
const CASTLE_FUE = {
  mai: [[0, 1.5, 81], [1.5, .5, 79], [2, 1, 77], [3, 1, 74], [4, 1, 77], [5, .5, 79], [5.5, .5, 81], [6, 2, 79]], agari: [[0, 2, 84], [2, .5, 81], [2.5, .5, 79], [3, 1, 81], [4, 1.5, 79], [5.5, .5, 77], [6, 2, 74]], okuri: [[0, .5, 74], [.5, .5, 77], [1, 1, 79], [2, 1.5, 81], [3.5, .5, 79], [4, 1, 77], [5, 1, 74], [6, 1, 72], [7, 1, 74]], nemuri: [[0, 3, 74], [4, 1, 72], [5, 3, 69]],
  tama: [[0, .5, 79], [.5, .5, 81], [1, .5, 79], [1.5, .5, 77], [2, 1, 79], [3, .5, 74], [3.5, .5, 77], [4, .5, 79], [4.5, .5, 81], [5, .5, 84], [5.5, .5, 81], [6, 1.5, 79]], mari: [[0, 1, 77], [1, .5, 74], [1.5, .5, 72], [2, 1, 74], [3, 1, 77], [4, .5, 79], [4.5, .5, 77], [5, .5, 79], [5.5, .5, 81], [6, 1, 79], [7, 1, 77]], ame: [[0, .7, 76], [.7, .5, 79], [1.2, 1.6, 81], [2.8, .6, 79], [3.4, 2.2, 76]]
};
/** five strokes on a lute, a second apart, before three seconds of nothing */
const CASTLE_BIWA = [[45, 52, 57, 56, 52], [57, 56, 52, 50, 45], [52, 53, 57, 64, 57], [45, 45, 52, 50, 52]];
function castleTune(D, P, name, t, v) { const L = CASTLE_FUE[name]; L.forEach(([at, d, m], i) => castleBlow(D, P, t + at / 2, { set: 'fu', m, d: d / 2, v, first: !i || at > L[i - 1][0] + L[i - 1][1] + .01, last: i === L.length - 1, prev: i ? L[i - 1][2] : 0 })); }
/** by kind of show: how loud (v), how far it carries (r, m), whether the music of the town steps back for it (loud), and what is played on the half second that begins at t. n counts the half seconds since the clock began */
const CASTLE_BAND = {
  shishi: { v: .95, r: 12, loud: 1, play(D, P, n, t, s) {
    const u = (n / 2 + s.seed * .99 * 32) % 32, low = u >= 17.8 && u < 25.6, b = n & 7, k = [1, .36, .62, .36, .90, .5, .62, .78][b] * (low ? .42 : 1); castleHit(D, P.drum, n & 1 ? 'oke2' : 'oke1', t, .46 * k); if (!low) { castleHit(D, P.small, 'shime1', t, .20 * k); if (b === 3 || b === 7) for (const q of [.125, .25, .375]) castleHit(D, P.small, 'shime2', t + q, .10 + .10 * q); if (!b) castleHit(D, P.bell, 'chin', t, .05); }
    if (!b) castleTune(D, P, low ? 'nemuri' : ['mai', 'okuri', 'mai', 'agari'][(n >> 3) & 3], t, low ? .30 : .50); if (u >= 12.4 && u < 16.4) castleHit(D, P.small, 'wood1', t + .46, .42, { rate: .82 });   // the jaws meet
  } },
  kasa: { v: .75, r: 9, loud: 1, play(D, P, n, t) { const b = n & 15; castleHit(D, P.small, n & 1 ? 'shime2' : 'shime1', t, [.30, .12, .18, .12, .26, .12, .18, .20][b & 7]); if (!(b & 3)) castleHit(D, P.drum, 'oke1', t, b ? .20 : .34); if (b > 13) for (const q of [.125, .25, .375]) castleHit(D, P.small, 'shime2', t + q, .08 + .06 * (b - 13)); castleHiss(D, P.small, t, { d: .54, f: 1500, g: 1750, q: 1.1, v: .022, a: .12, beat: 10.8 }); } },
  houka: { v: .7, r: 8, loud: 1, play(D, P, n, t) { if (!(n & 7)) castleTune(D, P, (n >> 3) % 3 ? 'tama' : 'mari', t, .46); for (let k = Math.ceil(n / .52 - .9), q; (q = .26 * (k + .9) - n / 2) < .5; k++) castleHit(D, P.small, 'ni', t + q, .07, { rate: 1.5 + .1 * (k % 3), cut: 1300 }); } },   // five balls: one lands in the hand every 1.30 / 5 s
  saru: { v: .7, r: 8, loud: 1, play(D, P, n, t) { const b = n & 15; castleHit(D, P.small, n & 1 ? 'shime2' : 'shime1', t, [.30, .10, .20, .16, .28, .10, .14, .22][b & 7], { rate: 1.12 }); if (b > 11 && b < 15) for (const q of [.125, .25, .375]) castleHit(D, P.small, 'shime2', t + q, .05 + .04 * (b - 11), { rate: 1.12 }); if (b === 15) castleHit(D, P.drum, 'oke1', t + .1, .42); } },   // it has turned right round by then, every eight seconds
  ame: { v: .55, r: 7, play(D, P, n, t) { if (n % 20 === 3) castleTune(D, P, 'ame', t, .62); } },
  yomi: { v: .6, r: 6, play(D, P, n, t) { const b = n % 11; if (b === 2) for (const q of [0, .17]) castleHit(D, P.small, 'wood2', t + q, .22, { rate: .94 }); if (b === 6) castleHit(D, P.small, 'kami1', t, .26, { rate: .9 }); } },
  biwa: { v: .85, r: 6, loud: 1, play(D, P, n, t) { const b = n & 15; if (!(b & 1) && b < 10) castlePluck(D, P, t, { m: CASTLE_BIWA[(n >> 4) & 3][b >> 1], v: b ? .52 : .74, low: true, d: 3.2, vib: b === 8 }); } },
  yatai_a: { v: .8, r: 2.6, play(D, P, n, t) { castleHiss(D, P.small, t, { d: .9, f: 3400 + 900 * Math.random(), g: 4300, q: .5, v: .15, a: .25, beat: 21, slow: 15 }); if (Math.random() < .3) castleHiss(D, P.small, t + .4 * Math.random(), { d: .05, f: 2600, q: 1.8, v: .32, a: .002 }); } },
  yatai_b: { v: .7, r: 2.4, play(D, P, n, t) { castleHiss(D, P.small, t, { d: .95, f: 2100, g: 2500, q: 2.4, v: .24, a: .3, beat: 6 }); } },
  yatai_c: { v: .9, r: 2.4, play(D, P, n, t) { castleHiss(D, P.small, t, { d: .9, f: 330 + 90 * Math.random(), g: 420, q: 3.2, v: .62, a: .2, beat: 8.5, slow: 6.5 }); } }
};
/** give everybody who performs near by a seat of their own, and hand them the next moments. The kick of a ball is told by the ball */
function castleStreet(D, now) {
  const A = castleAudio, w = typeof castleView === 'object' && castleView.world, B = A.street ||= { seats: new Map(), next: 0 }; if (!w || !A.ready || !w.lastT || document.hidden) return; const T = w.E.time + Math.min(.1, (performance.now() - w.lastT) / 1000), room = A.room || '', shut = room && room !== 'top' && !A.open, p = w.E.cam.position, a = w.c.yaw * Math.PI / 180;
  if (Math.abs(B.next / 2 - T) > 2) B.next = Math.ceil(T * 2); const till = Math.floor((T + .8) * 2), here = new Set(); let loud = 0;
  for (const [d, s] of castleView.replay ? [] : w.shows.near) {
    const M = s.kind === 'mari' ? { v: .5, r: 7 } : CASTLE_BAND[s.kind === 'yatai' ? s.m : s.kind]; if (!M || s.kind !== 'mari' && !(s.cast && s.cast.length)) continue; const g = M.v / (1 + (d / M.r) ** 2) * (shut ? .22 : room && room !== 'top' ? .55 : 1) * (castleView.talk ? .5 : 1); if (g < .012 || here.size > 5) continue; here.add(s.k); if (M.loud) loud += g;
    let q = B.seats.get(s.k); if (!q) { const f = D.ctx.createBiquadFilter(), l = D.ctx.createStereoPanner(); f.type = 'lowpass'; f.Q.value = .2; f.frequency.value = 9000; f.connect(l); l.connect(D.air); q = { P: castleStage(D, f), f, l }; q.P.out.gain.value = q.P.send.gain.value = 0; B.seats.set(s.k, q); }
    const dx = s.x - p.x, dz = s.z - p.z, e = Math.hypot(dx, dz) || 1; for (const o of [q.P.out, q.P.send]) o.gain.setTargetAtTime(g, now, .15); q.l.pan.setTargetAtTime(Math.max(-.8, Math.min(.8, (dx * Math.cos(a) - dz * Math.sin(a)) / e * Math.min(1, e / 6))), now, .12); q.f.frequency.setTargetAtTime(shut ? 620 : Math.max(1800, 9000 - 90 * d), now, .2); q.gone = 0;
    if (s.kind === 'mari') { const i = Math.floor(s.u || 0), t = (1 - (s.u || 0) + i) * 1.55; if (t < .5 && s.hit !== i && !s.rest) { s.hit = i; castleHit(D, q.P.small, 'ni', now + t, .55, { rate: .92, cut: 760 }); castleHit(D, q.P.small, 'kami2', now + t, .10, { rate: .6, cut: 1200 }); } } else for (let n = Math.max(B.next, q.next || 0); n <= till; n++) { M.play(D, q.P, n, Math.max(now + .005, now + n / 2 - T), s); q.next = n + 1; }
  }
  B.next = till + 1; for (const [k, q] of B.seats) if (!here.has(k)) { if (!q.gone) { q.gone = now; for (const o of [q.P.out, q.P.send]) o.gain.setTargetAtTime(0, now, .4); } else if (now - q.gone > 5) { q.P.out.disconnect(); q.P.send.disconnect(); q.l.disconnect(); B.seats.delete(k); } }
  D.street.gain.setTargetAtTime(1 - .78 * Math.min(1, loud * 2.2), now, .8);
}

// ==================== CONDUCTOR ====================
/** the flute and drums on the festival floats are a recording that comes round. They have one turn between two pieces, then rest: never over the koto, never round and round. secs: how long a turn is; every: how long until the next */
const CASTLE_HAYASHI = { secs: 46, every: 210 };
const castleHayashi = now => { const t = now - castleAudio.hayashi, { secs } = CASTLE_HAYASHI; return castleEase(0, 6, t) * (1 - castleEase(secs - 12, secs, t)); };
const castleHayashiEnd = now => { castleAudio.hayashi = Math.min(castleAudio.hayashi, now - CASTLE_HAYASHI.secs); };
const castleHayashiDue = (e, now) => Boolean(e && e.festival && now - castleAudio.hayashi > CASTLE_HAYASHI.every && castleAirMix({ ...e, hayashi: 1 }).hayashi[0] > .16);
function castleNextPiece(e, scene) {
  const A = castleAudio, time = castleScene(e ? { ...e, festival: false, port: false, dist: 2000, sea: false, z: 0 } : null, ''), season = ['haru', 'natsu', 'aki', 'fuyu'][Math.floor((e ? e.stage : 0) / 3)]; let L = CASTLE_PROGRAM[scene] || CASTLE_PROGRAM.hiru; const k = A.turn[scene] = (A.turn[scene] ?? -1) + 1; let n = L[k % L.length]; if (n === '~') { L = CASTLE_PROGRAM[time]; const j = A.turn[time] = (A.turn[time] ?? -1) + 1; n = L[j % L.length]; } return n === '*' ? season : n;
}
function castleConduct() {
  const A = castleAudio, D = A.desk; if (!D || !A.on) return; const now = A.ctx.currentTime, e = castleEar(); if (e) e.hayashi = castleHayashi(now); castleAirTick(D, e, now); castleStreet(D, now); const w = typeof castleView === 'object' && castleView.world; if (w && w.fire && !w.fire.on) w.fire.on = castleBoom; if (!A.banks.gakki || !A.ready) return;
  const want = castleScene(e, A.theme); if (want !== A.want) { A.want = want; A.since = now; } const P = A.piece;
  if (P) { castlePump(D, P, now + (document.hidden ? 3 : 1.6)); const moved = P.scene !== A.want, sure = A.theme || P.scene === 'emaki' ? .1 : 5; if (moved && now - A.since > sure && (now - P.t0 > 18 || sure < 1)) { castleFadePiece(D, P, sure < 1 ? 1.4 : 3.2); A.piece = null; A.rest = now + (sure < 1 ? .5 : 2.6); } else if (now > P.t0 + P.secs) { castleFadePiece(D, P, 2); A.piece = null; A.rest = now + 6 + Math.random() * 8; } }
  else if (now > A.rest) { if (!A.theme && castleHayashiDue(e, now)) { A.hayashi = now; A.rest = now + CASTLE_HAYASHI.secs; castleTellPiece(); return; } const name = castleNextPiece(e, A.want); A.piece = castlePerform(D, name, { scene: A.want, grow: castleGrowLevel(e ? e.grow : 400) }); castlePump(D, A.piece, now + 1.6); castleTellPiece(); }
}
/** the listener asked for something else */
function castleNextPlease() { const A = castleAudio; if (!A.desk) return; if (A.piece) castleFadePiece(A.desk, A.piece, 1.2); A.piece = null; castleHayashiEnd(A.ctx.currentTime); A.rest = A.ctx.currentTime + .9; }
/** what is on the stand now, for the small sound box */
function castleNowPlaying() { const A = castleAudio, P = A.piece; return P ? { ...CASTLE_SCORES[P.name], name: P.name } : A.on && A.ctx && A.ctx.currentTime - A.hayashi < CASTLE_HAYASHI.secs ? { ja: '祭りのお囃子', name: 'hayashi' } : null; }
function castleTellPiece() { const V = typeof castleView === 'object' && castleView; if (V && V.pop === 'sound' && typeof castlePop === 'function') { castlePop(''); castlePop('sound'); } }
/** a house that has a sound of its own: [layer, loudness, how clear] */
const CASTLE_ROOM_AIR = { shibai: ['ichi', .26, 5200], yuya: ['kawa', .20, 3000], yado: ['ichi', .07, 1500], toba: ['ichi', .06, 1300], sakagura: ['kawa', .07, 1400] };
/** the street goes quiet behind a wall; 'top' is the open gallery of a tower, '' the open air */
function castleIndoors(room, open) { castleAudio.room = room || ''; castleAudio.open = Boolean(open); }
function castleAirTick(D, e, now) {
  const A = castleAudio; if (!e || !A.airReady) return; const M = castleAirMix(e), room = A.room || '', shut = room && room !== 'top' && !A.open, own = CASTLE_ROOM_AIR[room]; let dull = 9000 - 6200 * Math.min(1, e.snow);
  if (shut) { dull = 620; for (const n in M) M[n] = [M[n][0] * .30, M[n][1] * .5]; if (own) M[own[0]] = [own[1], 0]; } else if (room && A.open) { dull = 2600; for (const n in M) M[n] = [M[n][0] * .62, M[n][1] * .7]; } else if (room) M.kaze = [Math.max(M.kaze[0], .17), 0];
  for (const [n, [v, pan]] of Object.entries(M)) {
    let q = A.loops[n]; if (!q && v < .012) continue; if (!q) { const s = A.got[n]; if (!s) continue; const c = D.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); src.buffer = s.b; src.loop = true; src.loopStart = s.at; src.loopEnd = s.at + s.d; f.type = 'lowpass'; f.frequency.value = dull; f.Q.value = .1; g.gain.value = 0; src.connect(f); f.connect(g); g.connect(p); p.connect(D.air); src.start(now, s.at + Math.random() * s.d * .9); q = A.loops[n] = { src, f, g, p, v: 0, idle: 0 }; }
    q.v = v; q.g.gain.setTargetAtTime(v, now, .7); q.p.pan.setTargetAtTime(pan * .8, now, .35); q.f.frequency.setTargetAtTime(own && n === own[0] ? own[2] : dull, now, shut || A.wasShut ? .12 : 1); if (v < .008) { q.idle ||= now; if (now - q.idle > 6) { q.src.stop(); q.p.disconnect(); delete A.loops[n]; } } else q.idle = 0;
  }
  A.wasShut = shut; const due = new Set(); for (const [n, gap, loud, pan, wet] of castleCalls(e)) { const v = shut ? loud * .4 : loud;
    due.add(n); const c = A.calls[n]; if (c === undefined) { A.calls[n] = now + gap * (.15 + .5 * Math.random()); continue; } if (now < c) continue; A.calls[n] = now + gap * (.65 + .8 * Math.random()); const side = pan ?? (Math.random() * 1.3 - .65), S = castleSeat(D, D.air, D.send, side, wet), t = now + .05; setTimeout(() => S.seat.disconnect(), 16000);
    if (n === 'tsuchi') { const k = 3 + Math.floor(Math.random() * 4), step = .42 + .14 * Math.random(); for (let i = 0; i < k; i++) castleHit(D, S, 'tsuchi' + (1 + i % 5), t + i * step, v * (.7 + .5 * Math.random()), { rate: 1.18 + .06 * Math.random(), cut: 3000 }); } else if (n === 'tobi' || n === 'uguisu') { castleHit(D, S, n + (1 + Math.floor(Math.random() * 2)), t, v, { rate: .97 + .06 * Math.random() }); if (n === 'tobi' && Math.random() < .4) castleHit(D, S, 'tobi1', t + 2.6, v * .5, { rate: 1.03 }); } else castleHit(D, S, n, t, v, { rate: .98 + .04 * Math.random(), cut: shut ? 900 : n === 'kane' ? 2400 : 0 });
  }
  for (const n in A.calls) if (!due.has(n)) delete A.calls[n];
}

/** a struck bar, block or string out of nothing but sine waves, for sounds that must be there before any recording is. P: [times the pitch, how loud, how many seconds]; from: where the pitch starts, times itself */
function castleStrike(D, to, t, f, v, P = [[1, 1, .3]], from = 1) { const c = D.ctx; for (const [r, a, d] of P) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * r * from, t); if (from !== 1) o.frequency.exponentialRampToValueAtTime(f * r, t + .035); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .002); g.gain.exponentialRampToValueAtTime(v * a * .001, t + d); o.connect(g); g.connect(to); o.start(t); o.stop(t + d + .02); } }
const CASTLE_WOOD = [[1, 1, .075], [2.14, .45, .042], [3.92, .22, .022]], CASTLE_BELL = [[1, 1, .55], [2.76, .30, .24], [5.40, .10, .09]], CASTLE_STRING = Array.from({ length: 9 }, (_, i) => [(i + 1) * Math.sqrt(1 + .0005 * (i + 1) ** 2), Math.sin(3.1416 * (i + 1) * .19) / (i + 1) * 1.6, 1.1 / (1 + .55 * i)]);

// ==================== EFFECTS ====================
/** made on the spot, with no recording to wait for: what a hand hears when it touches something */
const CASTLE_AT_ONCE = new Set(['osu', 'erabu', 'kettei', 'dekita', 'dame', 'kin']);
/** a small phrase on the koto, only when its strings are loaded */
function castleRun(D, t, ms, v, gap, o = {}) { if (!castleAudio.ready) return; const P = castleStage(D, D.fx); ms.forEach((m, i) => castlePluck(D, P, t + i * gap * (1 - .02 * i), { m, v: v * (.7 + .3 * i / ms.length), d: o.d || 1.6 })); setTimeout(() => { P.out.disconnect(); P.send.disconnect(); }, 7000); }
const CASTLE_EFFECTS = {
  /** a press: a fingertip on a small wooden block */
  osu(D, t, o, S) { const k = o.soft ? .5 : 1; castleStrike(D, S(0, .10), t, 640 + 30 * Math.random(), .105 * k, CASTLE_WOOD, 1.2); castleHiss(D, S(0, .06), t, { d: .022, f: 2600, q: .9, v: .035 * k, a: .001 }); },
  /** moving from one choice to the next */
  erabu(D, t, o, S) { castleStrike(D, S(.05, .12), t, 1180, .038, [[1, 1, .045], [2.6, .35, .02]]); },
  /** settling something: a drum under the hand, a string over it */
  kettei(D, t, o, S) { castleStrike(D, S(0, .22), t, 104, .34, [[1, 1, .26], [1.52, .5, .12], [2.6, .22, .05]], 1.7); castleStrike(D, S(-.1, .30), t + .012, 293.66, .12, CASTLE_STRING); castleStrike(D, S(.1, .30), t + .055, 440, .095, CASTLE_STRING); },
  /** it went well: four steps up, and a small bell */
  dekita(D, t, o, S) { [587.33, 783.99, 880, 1174.66].forEach((f, i) => castleStrike(D, S(-.2 + .13 * i, .34), t + i * .075, f, .085 + .012 * i, CASTLE_STRING)); castleStrike(D, S(.2, .5), t + .31, 2349.3, .030, CASTLE_BELL); },
  /** not now: two soft knocks, the second lower. Nobody is being told off */
  dame(D, t, o, S) { castleStrike(D, S(0, .16), t, 176, .20, [[1, 1, .12], [1.6, .35, .06]], 1.25); castleStrike(D, S(0, .16), t + .125, 139, .17, [[1, 1, .16], [1.6, .3, .07]], 1.2); },
  /** gold leaf and coins arriving, one light touch after another */
  kin(D, t, o, S) { const L = [1760, 1975.5, 2349.3, 2637, 2960, 3520]; for (let i = 0; i < (o.n || 5); i++) castleStrike(D, S(-.55 + .1 * i, .36), t + (o.late || 0) + i * .062 + .02 * Math.random(), L[Math.min(5, Math.floor(i * .7 + 1.6 * Math.random()))], .020 + .012 * Math.random(), CASTLE_BELL); },
  tsuchi(D, t, o, S) { const n = o.soft ? 4 : 9; let u = t; for (let i = 0; i < n; i++) { castleHit(D, i & 1 ? S(-.3, .25) : S(.25, .25), 'tsuchi' + (1 + i * 2 % 5), u, (o.soft ? .20 : .34) * (.8 + .35 * Math.random()), { rate: (i & 1 ? 1.08 : .96) + .04 * Math.random() }); u += i & 1 ? .19 : .29; } if (!o.soft) castleHit(D, S(.45, .2), 'noko', t + .75, .15); },
  koto(D, t, o, S) { castleRun(D, t, [62, 64, 67, 69, 71, 74, 76, 81], .52, .062); castleHit(D, S(.2, .6), 'rin1', t + .5, .14, { rate: 1.0687 }); },
  fumi(D, t, o, S) { castleHit(D, S(.1, .1), 'kami' + (1 + Math.floor(Math.random() * 3)), t, .42, { rate: .95 + .1 * Math.random() }); },
  suzu(D, t, o, S) { castleHit(D, S(.15, .5), 'suzu', t, .24); castleHit(D, S(-.1, .6), 'rin1', t + .35, .20); },
  taiko(D, t, o, S) { const s = S(0, .45); castleHit(D, s, 'don1', t, .62); castleHit(D, s, 'don2', t + .44, .38); castleHit(D, s, 'don1', t + .62, .70); },
  kane(D, t, o, S) { castleHit(D, S(.05, .6), 'kane2', t, .30, { rate: .9654 }); castleHit(D, S(.2, .5), 'rin1', t + .12, .12, { rate: 1.0687 }); castleRun(D, t + .15, [69, 74, 76, 81], .34, .11, { d: 2.4 }); },
  /** the great bell of a temple, from close by: the blow of the log, the note, and the slow beat of it going away */
  bonsho(D, t, o, S) { castleHit(D, S(.02, .3), 'don1', t, .16, { rate: 1.5 }); castleHit(D, S(.05, .7), 'kane', t + .012, .46, { rate: .84 }); castleHit(D, S(-.3, .9), 'kane2', t + .03, .15, { rate: .6 }); },
  ni(D, t, o, S) { castleHit(D, S(-.15, .15), 'ni', t, .42, { rate: 1.05 }); castleHit(D, S(.15, .15), 'ni', t + .19, .28, { rate: .94 }); },
  horagai(D, t, o, S) { castleHit(D, S(-.2, .7), 'hora1', t, .34); castleHit(D, S(.35, .9), 'hora2', t + 5.4, .16, { rate: .94 }); castleHit(D, S(0, .5), 'don1', t + .1, .45); },
  fune(D, t, o, S) { castleHit(D, S(-.2, .3), 'kishi', t, .22); castleHit(D, S(0, .5), 'don1', t + .25, .50); castleHit(D, S(0, .5), 'don2', t + 1.05, .34); castleHit(D, S(0, .5), 'don1', t + 1.45, .46); castleHit(D, S(.3, .8), 'hora1', t + 1.9, .15, { rate: 1.06 }); },
  koe(D, t, o, S) { castleRun(D, t, Math.random() < .5 ? [69, 74] : [71, 76], .26, .09, { d: .9 }); castleHit(D, S(.1, .2), 'wood2', t, .05, { rate: 1.2 }); },
  matsuri(D, t, o, S) { const d = S(0, .4), k = S(.3, .3); [[0, .62], [.36, .40], [.54, .64], [1.08, .48], [1.26, .48], [1.44, .72]].forEach(([u, v], i) => castleHit(D, d, i & 1 ? 'don2' : 'don1', t + u, v)); [.18, .72, .90].forEach(u => castleHit(D, k, 'wood1', t + u, .16)); castleHit(D, S(-.2, .5), 'suzu', t + 1.44, .26); castleRun(D, t + 1.5, [62, 64, 67, 69, 71, 74, 76, 79, 81], .50, .05); },
  hayauma(D, t, o, S) { for (let i = 0; i < 9; i++) for (const [u, k] of [[0, .8], [.11, .6], [.21, 1]]) castleHit(D, S(-.7 + i * .09, .2), 'hizume' + (1 + (i * 3 + Math.round(u * 10)) % 3), t + i * .40 + u, (.07 + .035 * i) * k, { rate: 1 + .06 * Math.random(), cut: 900 + 420 * i }); for (let i = 0; i < 9; i++) castleHit(D, S(-.6 + i * .08, .3), 'suzu1', t + i * .40, .02 + .012 * i); castleHit(D, S(0, .5), 'don1', t + 3.75, .6); castleHit(D, S(.1, .6), 'kane2', t + 3.8, .26, { rate: .9654 }); castleRun(D, t + 3.9, [62, 66, 69, 74, 78, 81], .50, .075); },
  /** straw sandals on trodden earth: under the music, but there */
  ashi(D, t, o, S) { if (o.wade) { const s = S(o.left ? -.14 : .14, .10), k = (o.run ? 1.35 : 1) * (.8 + .4 * Math.random()); castleHiss(D, s, t, { d: .26, f: 520, g: 1500 + 500 * Math.random(), q: .7, v: .085 * k, a: .035 }); castleHiss(D, s, t + .12, { d: .20, f: 2300, g: 900, q: 1.4, v: .040 * k, a: .02 }); castleHit(D, s, 'ni', t + .02, .07 * k, { rate: .8, cut: 420 }); return; } if (o.floor) { const s = S(o.left ? -.08 : .08, .16); castleHit(D, s, 'ni', t, (o.run ? .20 : .12) * (.8 + .4 * Math.random()), { rate: 1.05 + .2 * Math.random(), cut: 460 }); castleHit(D, s, 'kami' + (1 + Math.floor(Math.random() * 3)), t, .07, { rate: .66, cut: 1500 }); return; } const s = S(o.left ? -.12 : .12, .04), v = o.run ? .30 : .21; castleHit(D, s, 'kami' + (1 + Math.floor(Math.random() * 3)), t, v * (.8 + .4 * Math.random()), { rate: .58 + .12 * Math.random(), cut: o.run ? 1300 : 950 }); castleHit(D, s, 'ni', t, v * .35, { rate: 1.5 + .2 * Math.random(), cut: 420 }); },
  hanabi() {},
  /** wind past the ears of somebody running */
  hayate(D, t, o, S) { castleHiss(D, S(Math.random() * .5 - .25, .05), t, { d: 1.0, f: 340 + 120 * Math.random(), g: 620 + 260 * Math.random(), q: .5, v: .05 * (o.k || 1), a: .38 }); },
  /** a folded map shaken open */
  /** cloth parting as somebody goes in under it */
  noren(D, t, o, S) { castleHiss(D, S(.1, .14), t, { d: .34, f: 900, g: 420, q: .5, v: .10, a: .07 }); castleHiss(D, S(-.15, .14), t + .16, { d: .30, f: 700, g: 1100, q: .5, v: .06, a: .10 }); castleHit(D, S(0, .1), 'kami2', t + .05, .16, { rate: .72, cut: 2200 }); },
  kami(D, t, o, S) { [[0, .92, .50], [.07, .74, .42], [.17, 1.1, .34]].forEach(([u, r, v], i) => castleHit(D, S(i * .25 - .25, .1), 'kami' + (1 + i), t + u, v, { rate: r })); castleHiss(D, S(0, .1), t, { d: .28, f: 2600, g: 1500, q: .6, v: .05, a: .05 }); },
  /** gone, and there: a breath of wind and one small drum */
  tobu(D, t, o, S) { castleHiss(D, S(-.2, .3), t, { d: .42, f: 420, g: 1500, q: .7, v: .16, a: .16 }); castleHit(D, S(.1, .45), 'don2', t + .30, .30, { rate: 1.18 }); castleHit(D, S(.1, .5), 'suzu1', t + .34, .08); },
  /** a sliding door: the rattle along its groove, then wood on wood */
  to(D, t, o, S) { const s = S(.05, .22); castleHiss(D, s, t, { d: .36, f: 380, g: 900, v: .13, a: .05, beat: 36, slow: 21 }); castleHit(D, s, 'ni', t + .33, .26, { rate: 1.45, cut: 900 }); castleHit(D, s, 'wood2', t + .345, .10, { rate: .72 }); },
  /** a great gate on iron hinges */
  tobira(D, t, o, S) { const s = S(0, .55); castleHit(D, s, 'kishi', t, .20, { rate: .60, cut: 1500, secs: .85 }); castleHiss(D, s, t, { d: .9, f: 160, g: 90, v: .22, a: .3, beat: 13, slow: 8 }); castleHit(D, s, 'don2', t + .78, .42, { rate: .66, cut: 420 }); },
  /** the lion's teeth, right over one's head */
  kachi(D, t, o, S) { const s = S(0, .2); castleHit(D, s, 'hyo2', t, .46, { rate: .78 }); castleHit(D, s, 'wood1', t + .004, .40, { rate: .66 }); castleHit(D, s, 'ni', t, .34, { rate: 1.1, cut: 640 }); },
  /** a twist of paper with coins in it, thrown and caught */
  ohineri(D, t, o, S) { castleHit(D, S(0, .1), 'kami2', t, .26, { rate: 1.2 }); castleHiss(D, S(0, .2), t + .06, { d: .55, f: 520, g: 1300, q: .8, v: .05, a: .2 }); castleHit(D, S(.05, .25), 'zeni', t + .79, .34); castleHit(D, S(.05, .15), 'kami1', t + .79, .18, { rate: 1.3 }); },
  /** the best trick there is. o.land: when it comes down, in seconds from now. The drum runs up to it and falls with it */
  misedokoro(D, t, o, S) { const s = S(.15, .3), d = S(-.05, .45); let z = 0; for (const u of o.land || [1]) { const from = Math.max(z + .06, u - .85), n = Math.floor((u - from) / .068); for (let i = 0; i < n; i++) castleHit(D, s, i & 1 ? 'shime2' : 'shime1', t + from + i * .068, .07 + .16 * (i / n) ** 1.5, { rate: 1.06 }); castleHit(D, d, 'don1', t + u, .52); castleHit(D, s, 'shime1', t + u, .30); castleHit(D, S(.3, .6), 'chin', t + u, .06); z = u; } },
  /** three strokes on a lute */
  biwa(D, t, o, S) { if (!castleAudio.ready) return; const P = castleStage(D, D.fx); [[0, 45, .82], [.05, 52, .6], [.95, 57, .7], [1.9, 56, .5], [2.05, 52, .6]].forEach(([u, m, v], i) => castlePluck(D, P, t + u, { m, v, low: true, d: 3, vib: i === 2 })); setTimeout(() => { P.out.disconnect(); P.send.disconnect(); }, 9000); },
  /** a dog's whole greeting: a small whine, breath, and the bell at its neck */
  inu(D, t, o, S) { const s = S(.08, .12), c = D.ctx; for (const [u, d, f0, f1, f2, v] of [[0, .30, 560, 760, 600, .080], [.42, .22, 620, 820, 640, .060]]) { const w = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(); w.type = 'triangle'; l.type = 'bandpass'; l.frequency.value = 1100; l.Q.value = .8; w.frequency.setValueAtTime(f0, t + u); w.frequency.linearRampToValueAtTime(f1, t + u + d * .4); w.frequency.linearRampToValueAtTime(f2, t + u + d); g.gain.setValueAtTime(0, t + u); g.gain.linearRampToValueAtTime(v, t + u + .05); g.gain.setValueAtTime(v, t + u + d * .6); g.gain.linearRampToValueAtTime(0, t + u + d); w.connect(l); l.connect(g); g.connect(s); w.start(t + u); w.stop(t + u + d + .02); } for (let i = 0; i < 11; i++) castleHiss(D, s, t + .85 + i * .165, { d: .12, f: i & 1 ? 1700 : 1150, g: i & 1 ? 1200 : 900, q: 1.1, v: (i & 1 ? .035 : .055) * (1 - i * .05), a: .03 }); for (const u of [.02, .28, .55, .9]) castleHit(D, s, 'suzu1', t + u, .07 + .03 * Math.random(), { rate: 1.25 }); },
  /** a cat makes up its mind: one word, and then the engine starts */
  neko(D, t, o, S) { const s = S(-.06, .10), c = D.ctx, w = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(), d = .46; w.type = 'sawtooth'; l.type = 'bandpass'; l.Q.value = 2.2; w.frequency.setValueAtTime(560, t); w.frequency.linearRampToValueAtTime(790, t + .16); w.frequency.linearRampToValueAtTime(520, t + d); l.frequency.setValueAtTime(900, t); l.frequency.linearRampToValueAtTime(2100, t + .17); l.frequency.linearRampToValueAtTime(1000, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.100, t + .07); g.gain.setValueAtTime(.092, t + .26); g.gain.linearRampToValueAtTime(0, t + d); w.connect(l); l.connect(g); g.connect(s); w.start(t); w.stop(t + d + .02); castleHiss(D, s, t + .6, { d: 1.7, f: 230, g: 200, q: 1.1, v: .42, a: .35, beat: 25, slow: 23 }); castleHiss(D, s, t + 2.1, { d: 1.9, f: 210, g: 240, q: 1.1, v: .34, a: .4, beat: 23, slow: 25 }); castleHit(D, s, 'suzu1', t + .62, .06, { rate: 1.4 }); },
  /** something hot, handed over a counter: off the coals, out of a kettle, or out of the pot */
  taberu(D, t, o, S) { const s = S(.06, .14); if (o.k === 'yatai_b') { castleHiss(D, s, t, { d: 1.05, f: 620, g: 1500, q: 2.6, v: .13, a: .12, beat: 17, slow: 24 }); castleHit(D, s, 'ni', t + 1.15, .16, { rate: 1.6, cut: 1400 }); } else if (o.k === 'yatai_c') { castleHiss(D, s, t, { d: .8, f: 300, g: 460, q: 3, v: .28, a: .1, beat: 8, slow: 11 }); castleHiss(D, s, t + .55, { d: .4, f: 900, g: 500, q: 1.4, v: .08, a: .08 }); castleHit(D, s, 'ni', t + 1.0, .20, { rate: 1.25, cut: 1100 }); } else { castleHiss(D, s, t, { d: 1.2, f: 4200, g: 2800, q: .5, v: .13, a: .03, beat: 24, slow: 14 }); castleHit(D, s, 'wood2', t + .75, .09, { rate: 1.5 }); } },
  kaidan(D, t, o, S) { for (let i = 0; i < 6; i++) { const s = S(i & 1 ? .12 : -.12, .25); castleHit(D, s, 'ni', t + i * .21, .26, { rate: .92 + i * .035, cut: 620 }); if (i % 3 === 1) castleHit(D, s, 'kishi', t + i * .21, .05, { rate: 1.5, secs: .1, cut: 2200 }); } },
  hidume(D, t, o, S) { const near = o.far ? Math.max(.10, 1 / (1 + (o.far / 7) ** 2)) : 1, k = o.run ? [[0, .8], [.10, .6], [.19, 1]] : [[0, 1], [.17, .7]]; for (const [u, v] of k) castleHit(D, S(o.left ? -.1 : .1, .08), 'hizume' + (1 + Math.floor(Math.random() * 3)), t + u, (o.run ? .20 : .13) * v * near, { rate: .92 + .14 * Math.random(), cut: 2600 }); },
  /** a horse blowing through its lips, and a stamp */
  inanaki(D, t, o, S) { const s = S(.12, .2); castleHiss(D, s, t, { d: .72, f: 760, g: 380, q: 1.1, v: .30, a: .05, beat: 29, slow: 13 }); castleHiss(D, s, t, { d: .60, f: 2300, g: 1200, q: .7, v: .07, a: .04, beat: 29, slow: 13 }); castleHit(D, s, 'hizume2', t + .82, .16, { cut: 2000 }); castleHit(D, s, 'suzu1', t + .05, .05); },
  ro(D, t, o, S) { const s = S(-.12, .15); castleHit(D, s, 'kishi', t, .10, { rate: .86, secs: .5, cut: 1800 }); castleHiss(D, s, t + .15, { d: .8, f: 420, g: 1150, q: .6, v: .075, a: .32 }); castleHiss(D, s, t + .75, { d: .6, f: 900, g: 320, q: .6, v: .05, a: .1 }); },
  kishimi(D, t, o, S) { const s = S(0, .25); castleHit(D, s, 'ni', t, .30, { rate: .62, cut: 420 }); castleHit(D, s, 'kishi', t + .03, .13, { rate: .8, secs: .6, cut: 1600 }); },
  /** dice in a cup, the cup turned over, a breath, and the result */
  saikoro(D, t, o, S) { const s = S(.05, .18); for (let i = 0; i < 11; i++) castleHit(D, s, 'wood2', t + i * .062 + .02 * Math.random(), .07 + .05 * Math.random(), { rate: 1.6 + .7 * Math.random() }); castleHit(D, s, 'ni', t + .80, .46, { rate: .84, cut: 1500 }); castleHit(D, s, 'wood1', t + 1.25, .14, { rate: .9 }); if (o.won) { castleHit(D, s, 'zeni', t + 1.36, .26); castleRun(D, t + 1.4, [69, 74, 76, 81], .34, .06); } },
  /** wooden clappers: a quickening run for the curtain, or a double crack under a pose */
  ki(D, t, o, S) { if (o.short) { const s = S(.35, .3); [[0, .5], [.13, .62]].forEach(([u, v]) => { castleHit(D, s, 'hyo2', t + u, v, { rate: .80 }); castleHit(D, s, 'ni', t + u, v * .6, { rate: 1.3, cut: 900 }); }); return; } const s = S(-.3, .5); let u = 0, g = .50; castleHit(D, s, 'hyo1', t, .36); for (let i = 0; i < 15; i++) { u += g; g = Math.max(.062, g * .78); castleHit(D, s, i & 1 ? 'hyo2' : 'hyo1', t + u, .22 + .012 * i, { rate: 1 + .015 * Math.random() }); } castleHit(D, s, 'hyo1', t + u + .42, .44); },
  /** a full house: voices swell, hands come in one after another */
  kassai(D, t, o, S) { if (o.soft) { const L = [S(-.6, .3), S(-.2, .3), S(.25, .3), S(.62, .3)]; castleHit(D, S(0, .3), 'ichi', t, .26, { rate: 1.22, secs: 1.2 }); for (let i = 0; i < 44; i++) { const u = .05 + 1.9 * Math.random() ** 1.4; castleHiss(D, L[i % 4], t + u, { d: .04 + .03 * Math.random(), f: 900 + 1100 * Math.random(), q: 1.6, v: (.03 + .05 * Math.random()) * (1 - u / 2.3), a: .002 }); } return; } castleHit(D, S(0, .3), 'ichi', t, .62, { rate: 1.16, secs: 2.0 }); castleHit(D, S(.2, .3), 'ichi', t + .06, .34, { rate: 1.34, secs: 1.5 }); const L = [S(-.6, .3), S(-.2, .3), S(.25, .3), S(.62, .3)]; for (let i = 0; i < 110; i++) { const u = .12 + 2.6 * Math.random() ** 1.3; castleHiss(D, L[i % 4], t + u, { d: .045 + .03 * Math.random(), f: 850 + 1100 * Math.random(), q: 1.6, v: (.05 + .08 * Math.random()) * (1 - u / 3.1), a: .002 }); } },
  /** two fingers and a breath: up, then a long fall */
  kuchibue(D, t, o, S) { const c = D.ctx, s = S(0, .45); for (const [u, d, a, b, e] of [[0, .20, 1500, 2350, 2250], [.27, .52, 2250, 2480, 1560]]) { const w = c.createOscillator(), g = c.createGain(); w.type = 'sine'; w.frequency.setValueAtTime(a, t + u); w.frequency.linearRampToValueAtTime(b, t + u + d * .35); w.frequency.exponentialRampToValueAtTime(e, t + u + d); g.gain.setValueAtTime(0, t + u); g.gain.linearRampToValueAtTime(.085, t + u + .03); g.gain.setValueAtTime(.085, t + u + d * .7); g.gain.linearRampToValueAtTime(0, t + u + d); w.connect(g); g.connect(s); w.start(t + u); w.stop(t + u + d + .02); castleHiss(D, s, t + u, { d, f: b, g: e, q: 6, v: .05, a: .02 }); } }
};
/** a firework burst: seen first, heard a breath later */
function castleBoom(delay, kind, r, x = 40, z = 1120) {
  const A = castleAudio, D = A.desk, w = castleView.world; if (!D || !A.on || !w || A.vol <= 0) return; const p = w.E.cam.position, d = Math.hypot(x - p.x, z - p.z), a = w.c.yaw * Math.PI / 180, side = ((x - p.x) * Math.cos(a) - (z - p.z) * Math.sin(a)) / (d || 1), t = A.ctx.currentTime + Math.max(.01, delay + Math.min(.7, d / 1300)), v = .95 / (1 + d / 900), S = castleSeat(D, D.fx, D.send, side * .7, .8); setTimeout(() => S.seat.disconnect(), (delay + 9) * 1000);
  castleHit(D, S, 'doon' + (1 + (Math.round(r) % 3)), t, v * (.8 + .3 * Math.random()), { rate: .86 + .2 * Math.random(), cut: 5200 - Math.min(3600, d * 2.4) }); if (kind > 1) castleHit(D, S, 'para', t + (kind === 3 ? .95 : .5), v * .34); if (delay > 1.5 && Math.random() < .4) castleHit(D, S, 'hyuu' + (Math.random() < .5 ? 1 : 2), t - 1.55, v * .16);
}
/** kind: a name from CASTLE_EFFECTS */
async function castleSound(kind, o = {}) {
  const A = castleAudio, ct = state.castleTown; if (!ct || !ct.soundOn || !(ct.volume > 0) || !CASTLE_EFFECTS[kind] || typeof window === 'undefined' || !(window.AudioContext || window.webkitAudioContext)) return; castleOpenDesk(); castleSetVolume(ct); if (!CASTLE_AT_ONCE.has(kind) && !await castleBank('oto')) return; if (A.ctx.state !== 'running') { await Promise.race([A.ctx.resume().catch(() => {}), new Promise(r => setTimeout(r, 400))]); if (A.ctx.state !== 'running') return; }
  const D = A.desk, seats = [], S = (pan, wet) => { const s = castleSeat(D, D.fx, D.send, pan, wet); seats.push(s); return s; }; CASTLE_EFFECTS[kind](D, A.ctx.currentTime + .02, o, S); setTimeout(() => { for (const s of seats) s.seat.disconnect(); if (!A.on) A.ctx.suspend(); }, 14000);
}

// ==================== ON AND OFF ====================
function castleOpenDesk() {
  const A = castleAudio; if (A.desk) return; A.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'balanced' }); A.desk = castleDesk(A.ctx); A.desk.master.gain.value = 0;
  for (const k of ['pointerdown', 'keydown']) window.addEventListener(k, () => { if (A.on && A.ctx.state === 'suspended' && !document.hidden) A.ctx.resume(); }, { passive: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (A.on) A.ctx.suspend(); } else if (A.on) A.ctx.resume(); });
}
function castleSetVolume(ct) { const A = castleAudio; A.vol = ct.soundOn ? Math.pow(Math.min(1, Math.max(0, Number(ct.volume) || 0)), 1.5) * 1.5 : 0; if (A.desk) A.desk.master.gain.setTargetAtTime(A.vol, A.ctx.currentTime, .08); if (A.on && A.vol > 0 && !A.timer) startCastleMusic(ct); }
async function startCastleMusic(ct) {
  const A = castleAudio; A.on = true; if (typeof window === 'undefined' || !(window.AudioContext || window.webkitAudioContext) || !ct.soundOn) return; castleOpenDesk(); const going = A.timer; A.timer ||= setInterval(castleConduct, 250); castleSetVolume(ct); A.ctx.resume().catch(() => {}); if (going) return; A.rest = A.ctx.currentTime + 1.2; A.want = ''; A.hayashi = Math.max(A.hayashi, A.ctx.currentTime + 60 - CASTLE_HAYASHI.every);
  if (!await castleBank('oto')) return; A.ready = await castleBank('gakki'); A.rest = Math.max(A.rest, A.ctx.currentTime + .3); A.airReady = await castleBank('keshiki');
}
function stopCastleMusic() {
  const A = castleAudio; A.on = false; A.theme = ''; A.room = ''; clearInterval(A.timer); A.timer = 0; if (!A.desk) return; const t = A.ctx.currentTime; if (A.piece) castleFadePiece(A.desk, A.piece, .8); A.piece = null; castleHayashiEnd(t); for (const n in A.loops) { const q = A.loops[n]; q.g.gain.setTargetAtTime(0, t, .2); setTimeout(() => { q.src.stop(); q.p.disconnect(); }, 1200); } A.loops = {}; A.calls = {}; if (A.street) { for (const q of A.street.seats.values()) { q.P.out.disconnect(); q.P.send.disconnect(); q.l.disconnect(); } A.street = null; A.desk.street.gain.setTargetAtTime(1, t, .1); } setTimeout(() => { if (!A.on) A.ctx.suspend(); }, 1600);
}
/** 'emaki' while the picture scroll unrolls, '' to go back to the town */
function castleTheme(name) { const A = castleAudio; A.theme = name || ''; A.want = ''; if (A.ctx) { castleHayashiEnd(A.ctx.currentTime); A.rest = Math.min(A.rest, A.ctx.currentTime + .6); } }
/** step back while a voice reads English aloud */
function castleDuck(on) { const A = castleAudio; if (!A.desk || A.duck === Boolean(on)) return; A.duck = Boolean(on); const t = A.ctx.currentTime; for (const [b, v] of [[A.desk.music, .28], [A.desk.air, .45], [A.desk.send, .4]]) b.gain.setTargetAtTime(on ? v : 1, t, on ? .12 : .6); }
