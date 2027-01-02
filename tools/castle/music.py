# The town's music, written out and played by the orchestra in orchestra.py: makes assets/castle/sound/kyoku/<name>.m4a, and iwai.m4a with the short calls.
#   python music.py <work dir of sound.py> <copy of github.com/sgossner/VSCO-2-CE> <assets/castle/sound> [names … | calls]
import json, multiprocessing, os, subprocess, sys, time
import numpy as np
import orchestra as O, sound as S
from sheet import Sheet

SR = O.SR


def emaki():
    """the town's own theme: do . sol do re | mi . re mi sol"""
    p = Sheet('emaki', 74, wet=1.05).key('D')
    A = 'D5:1.5 A4:.5 D5:1 E5 | F#5:1.5 E5:.5 F#5:1 A5 | B5:3 A5:.5 F#5 | E5:3, -:1 | D5:1.5 A4:.5 D5:1 E5 | F#5:1.5 A5:.5 B5:1 D6 | A5:1.5 F#5:.5 E5:1 F#5:.5 E5 | D5:4, |'
    B = 'F#5:3 E5:.5 F#5 | C#5:2 A4, | D5:3 C#5:.5 D5 | A4:3, -:1 | B4:1 D5 E5 G5 | F#5:2 A5 | B5:2 D6:1 E6 | E6:2 D#6 |'
    p.force((0, .22), (4, .36), (8, .42), (12, .50), (16, .58), (19, .62), (20, .46), (24, .50), (26, .62), (28, .92), (32, .86), (36, .98), (38, .95), (39, .60), (41, .32), (46, .20))
    p.pace((0, .94), (4, 1.), (19.5, 1.), (20, .96), (26, 1.), (27, .94), (27.9, .78), (28, .97), (35.4, .95), (36, .92), (38, .86), (39.9, .74), (40, .88), (44, .82), (46, .62))
    p.chords(0, 'D5 | D5 | Csus2/D | G/D:2 A7sus4/D:2 | D | Bm7 | GM7 | A7sus4:2 A:2 | D/F# | GM7 | D/A:2 A7:2 | D | D | F#m7/C# | Bm7 | A7sus4:2 A7:2 | GM7 | Bm7 | D/A:2 A7:2 | D:2 D/C#:2')
    p.chords(20, 'Bm7 | F#m7 | GM7 | D/F# | Em7 | F#m7 | GM7:3 A/G:1 | B7sus4:2 B7:2 | E | G#m7/D# | C#m7 | B7sus4:2 B7:2 | E/G# | AM7 | E/B:2 B7:2 | C | D | E | E | E | C#m7 | AM7 | E/G#:2 F#m7:2 | Aadd9/B | E | E')
    # a horn over still water, and an answer
    p.roll(0, 15, 38, -.05, .02); p.play('cb', 0, 15.9, 38, .10); p.play('ct', 0, 8, 50, .06); p.play('ct', 8, 8, 50, .08); p.pad('vt v2 va', 0, 4, e=.02)
    p.line('hn', 0, '-:1 A3 D4:1.5 E4:.5 | F#4:1.5 E4:.5 A4:2, |', e=.24); p.line('fl', 2, '-:1 A4 D5:1.5 E5:.5 | G5:1.5 E5:.5 A5:2, |', e=.22); p.arp('harp', 0, 4, '0 2 3 4 5 6 5 4', .5, 38, e=.10)
    # cellos
    p.line('vc:-12', 4, A, e=.13); p.line('hn:-12', 8, A.split(' | ')[4] + ' | ' + ' | '.join(A.split(' | ')[5:]), e=.0)
    p.pad('v2 va', 4, 12, e=-.06); p.pad('cl', 4, 12, e=-.08, seats=[(60, 72)]); p.bass('cb', 4, 12, e=.0); p.arp('harp', 4, 12, '0 2 3 4 5 4 3 2', .5, 38, e=.02)
    p.line('fl ob:-12', 7, '-:2 A5:.5 B5 D6 E6 | F#6:2, -:2 |', e=-.02)
    # violins, with horns below
    p.line('vn', 12, A, e=.10); p.line('v2:-12', 12, A, e=.02, take=8); p.line('ob', 12, A, e=-.06); p.line('vc hn', 12, 'F#4:3 E4:1 | C#4:2 E4 | D4:2 F#4:1 A4 | G4:1 A4 C#5 B4 | B4:2 A4:1 G4 | F#4:2 D4 | F#4 G4 | F#4:1 A4 D5 C#5 |', e=.0)
    p.pad('va bn', 12, 20, e=-.06, seats=[(55, 67), (48, 60)]); p.bass('cb tu', 12, 20, e=.0); p.arp('harp', 12, 20, '0 2 3 4 5 6 5 4', .5, 38, e=.0); p.arp('koto', 12, 20, '3 . 4 5 . 6 5 4', .5, 50, e=.02, ring=1.2)
    p.drums('taiko', 12, 20, 'x.......o...o...', e=-.08); p.drums('odaiko', 12, 20, 'x...............', e=-.06)
    # woodwinds, then everything gathers
    p.line('ob', 20, ' | '.join(B.split(' | ')[:4]), e=.14); p.line('cl:-12', 20, ' | '.join(B.split(' | ')[:4]), e=.10); p.line('vn', 24, ' | '.join(B.split(' | ')[4:]), e=.10); p.line('v2:-12', 24, ' | '.join(B.split(' | ')[4:]), e=.04, take=8); p.line('fl', 26, 'B5:2 D6:1 E6 | E6:2 D#6 |', e=.0)
    p.line('fl', 20, '-:4 | -:1 C#6:.5 E6 F#6:1 E6, | -:4 | -:1 A5:.5 B5 D6:1 F#6, |', e=.02); p.pad('v2 va vc', 20, 24, e=-.02); p.pad('va vc', 24, 28, e=.0, seats=[(55, 67), (45, 60)]); p.pad('hn hn', 24, 28, e=.0, seats=[(57, 67), (50, 60)])
    p.bass('cb', 20, 28, e=.02); p.arp('harp', 20, 26, '0 2 3 4 5 6 5 4', .5, 35, e=.04); p.roll(p.b(26), 7.9, 47, -.12, .06); p.swell('swell', p.b(28), .0); p.line('tp', 27, 'E5:2 D#5 |', e=-.10); p.sweep('harp', p.b(27) + 2, 2, 47, 88, e=.05, scale={4, 6, 8, 11, 1})
    # everyone, a step higher
    U = 2; p.line('vn', 28, A, up=U, e=.05); p.line('v2', 28, A, up=U, e=.0, take=8); p.line('fl:12', 28, ' | '.join(A.split(' | ')[:5]) + ' |', up=U, e=-.06); p.line('fl', 33, 'G#6:1.5 B6:.5 A6:1 E6 | B5:1.5 G#5:.5 F#5:1 G#5:.5 F#5 |', e=-.04); p.line('ob', 28, A, up=U, e=-.02); p.line('tp', 32, 'E5:1.5 B4:.5 E5:1 F#5 | E5:2 C#5 | B4:1.5 G#4:.5 A4:2 |', e=-.10)
    p.line('hn', 28, 'G#4:3 F#4:1 | D#4:2 F#4 | E4:2 G#4:1 B4 | A4:1 B4 D#5 C#5 | B4:2 A4:1 G#4 | A4:2 C#5:2 | B4:2 A4 | G4:3 E4:1 | A4:2 F#4:1 A4 | B4:4 | B3:1 E4:1.5 F#4:.5 G#4:1 | B4:4, |', e=.0)
    p.pad('va vc', 28, 39, e=-.04, seats=[(57, 69), (47, 62)]); p.pad('tp tb tb', 28, 39, e=-.16, seats=[(62, 73), (55, 66), (47, 59)]); p.bass('cb tu', 28, 40, e=.0); p.bass('vc', 28, 38, e=-.05, beat='1 1 1 .5 .5', lo=36)
    p.arp('harp', 28, 36, '0 2 3 4 5 6 7 6', .5, 40, e=-.02); p.arp('koto', 28, 36, '3 4 5 6 5 4 3 2', .5, 50, e=.0, ring=1., hi=88)
    p.line('vn', 35, 'E5:3 E5:.5 G5 | A5:2 F#5:1 A5 | B5:4 | B5:4, |', e=.08); p.line('fl:12 v2', 35, 'E5:3 E5:.5 G5 | A5:2 F#5:1 A5 | B5:4 | B5:4, |', e=.0, take=8); p.line('tp', 35, 'E5:3 E5:.5 G5 | F#5:2 D5:1 F#5 | G#5:4 | G#5:4, |', e=-.06)
    p.hit('crash', p.b(28), -.05); p.hit('crash', p.b(35), -.12); p.hit('crash', p.b(37), -.02); p.hit('gong', p.b(37), -.15)
    p.drums('odaiko', 28, 38, 'X.......x...x...', e=-.08); p.drums('taiko', 28, 38, 'X..x..x.X.x.x.x.', e=-.12); p.drums('shime', 28, 38, 'x.x.x.xxx.x.x.xx', e=-.22); [p.hit('timp', p.b(28 + b), -.08, m) for b, m in ((0, 40), (3, 47), (4, 40), (6, 47), (7, 48), (8, 50), (9, 40))]; p.roll(p.b(36), 4, 50, -.2, -.04); p.roll(p.b(37), 6, 40, -.05, -.30)
    # and the evening after it
    p.line('shaku', 40, '-:1 B4:1 E5:1.5^ F#5:.5 | G#5:1.5 F#5:.5 B5:2, | -:1 C#6:1 B5:1.5 G#5:.5 | F#5:3, -:1 | E5:1.5^ F#5:.5 B4:2 | E5:4~, |', e=.26); p.pad('v2 va vc', 40, 46, e=.06); p.bass('cb', 40, 46, e=.06); p.arp('harp', 40, 45, '0 2 3 4 5 4 3 2', .5, 40, e=.10); p.play('harp', p.b(45), 4, 40, .12); p.play('harp', p.b(45) + .05, 4, 64, .12); p.play('harp', p.b(45) + .1, 4, 76, .12); p.play('glock', p.b(45) + 1, 4, 88, .06); p.line('hn', 44, 'G#3:4 | G#3:4, |', e=.08)
    return p


def asa():
    """first light: the same rising notes, on a flute"""
    p = Sheet('asa', 74, wet=1.1).key('G')
    T = 'D5:1 G5:1.5 A5:.5 B5:1 | D6:3 B5:1 | A5:1.5 G5:.5 E5:2 | G5:2 A5, | D5:1 G5:1.5 A5:.5 B5:1 | E6:2 D6:1 B5 | A5 G5:.5 A5 B5:1 A5 | G5:3, -:1 |'
    U = 'B4:1 E5 G5:1.5 F#5:.5 | F#5:2 D5, | E5:1 G5 B5:1.5 A5:.5 | B5:2 G5:1 D5, | C6:1.5 B5:.5 A5:1 G5 | F#5 D6 B5:2, | A5 G5:1 A5 | A5:2 G5, |'
    p.force((0, .22), (4, .34), (12, .42), (20, .48), (27, .62), (28, .74), (33, .78), (35, .52), (36, .34), (40, .30), (44, .16)); p.pace((0, .92), (4, 1.), (11.5, .97), (12, 1.), (26, 1.), (27.8, .84), (28, .98), (34, .97), (35.9, .80), (36, .92), (40, .88), (42, .76), (44, .6))
    p.chords(0, 'Gadd9 | CM7/G | Gadd9 | D7sus4/G | G | Em7 | CM7 | D7sus4:2 D:2 | G/B | CM7 | Am7:2 D7:2 | G | G | Bm7/F# | Em7 | C:2 D/C:2 | G/B | CM7 | Am7:2 D7:2 | G:3 D/F#:1')
    p.chords(20, 'Em7 | Bm7/D | CM7 | G/B | Am7 | Bm7:2 Em7:2 | C:2 C#m7b5:2 | D7sus4:2 F7sus4:2 | Bb | Gm7 | EbM7 | F7sus4:2 F:2 | Bb/D | EbM7 | Cm7:2 F7:2 | Bb:2 D7/A:2 | G/B | CM7 | Am7:2 D7:2 | Em7 | CM7 | Cm6 | G | Gadd9')
    # mist
    p.arp('harp', 0, 4, '0 2 3 4 5 6 5 4', .5, 43, e=.16); p.pad('vt vt', 0, 4, e=.02, seats=[(74, 84), (67, 76)]); p.pad('va', 0, 4, e=.0); p.play('cb', 0, 15.9, 31, .06); p.line('koto', 1, '-:2.5 D6:.5 B5 A5 | -:4 | -:1.5 A5:.5 B5 D6 B5:1~ |', e=.22); p.line('hn', 2, '-:1 D4 G4:1.5 A4:.5 | A4:3, -:1 |', e=.14)
    # the flute
    p.line('fl', 4, T, e=.20); p.arp('harp', 4, 12, '0 2 3 4 5 4 3 2', .5, 43, e=.08); p.pad('v2 va vc', 4, 12, e=-.04); p.bass('cb', 4, 12, e=-.02); p.line('cl', 8, 'D4:1 G4 B4:2 | C5:3 B4:1 | E4:2 F#4 | B4:1 D5 B4:1, -:1 |', e=.0); p.line('glock', 7, '-:2 A5:.5 B5 D6 A6 |', e=.0)
    # violins low and warm, a flute above them
    p.line('vn:-12 ob', 12, T, e=.10); p.line('v2:-12', 12, T, e=.04, take=8); p.line('fl', 12, '-:4 | -:1 D6:.5 F#6 A6:1 F#6, | -:4 | -:2 F#6:.5 E6 D6 A5, | -:4 | G6:2 F#6:1 D6, | -:4 | -:1 B5:.5 D6 G6:1, -:1 |', e=.02)
    p.line('vc', 12, 'B3:2 D4 | F#4:3 D4:1 | G4:2 E4 | E4 F#4 | D4 G4 | E4 G4 | E4 F#4 | D4:3, -:1 |', e=.0); p.pad('va hn', 12, 20, e=-.08, seats=[(55, 67), (50, 60)]); p.bass('cb', 12, 20, e=-.02); p.arp('harp', 12, 20, '0 2 3 4 5 6 5 4', .5, 43, e=.04); p.arp('koto', 16, 20, '5 . 4 . 3 . 4 .', .5, 50, e=.04, ring=1.5)
    # a little cloud, and the sun behind it
    p.line('vn', 20, U, e=.12); p.line('v2:-12 cl:-12', 20, U, e=.02, take=8); p.line('hn', 20, 'G4:4 | F#4 | E4:2 G4 | G4:4 | C4:2 E4 | F#4 G4 | E4 G4 | G4:2 Bb4, |', e=.0); p.pad('va vc', 20, 28, e=-.06, seats=[(55, 67), (45, 57)]); p.bass('cb', 20, 28, e=.0); p.arp('harp', 20, 28, '0 2 3 4 5 6 7 6', .5, 38, e=.04)
    p.line('ob', 21, '-:1 F#5:.5 A5 D6:2, | -:4 | -:2 D6:.5 B5 A5 G5, |', e=.02); p.roll(p.b(26), 7.8, 41.0, -.30, -.06); p.swell('swell', p.b(28), -.16); p.sweep('harp', p.b(27) + 2, 2, 53, 91, e=.04, scale={5, 7, 10, 0, 3})
    p.line('vn:-9 fl:3', 28, T.replace('G5:3, -:1', 'G5:2, -:2'), e=.08); p.line('v2:-9', 28, T.replace('G5:3, -:1', 'G5:2, -:2'), e=.04, take=8); p.line('ob:-9 cl:-9', 28, T.replace('G5:3, -:1', 'G5:2, -:2'), e=-.04)
    p.line('hn', 28, 'D4:2 F4 | G4:3 F4:1 | G4:2 Bb4 | Bb4 A4 | F4 Bb4 | G4 D5 | C5 A4 | F4 F#4, |', e=.0); p.line('vc', 28, 'F3:2 Bb3 | D4:3 Bb3:1 | G3:2 D4 | C4 F3 | D3 F3 | G3 Bb3 | Eb3 F3 | Bb3 A3, |', e=.0); p.pad('va', 28, 36, e=-.04); p.pad('tp tb', 28, 35, e=-.24, seats=[(60, 72), (50, 62)]); p.bass('cb tu', 28, 36, e=-.02)
    p.arp('harp', 28, 35, '0 2 3 4 5 6 7 6', .5, 41, e=.02); p.arp('koto', 28, 35, '3 4 5 6 5 4 5 4', .5, 53, e=-.02, ring=1.2, hi=86); p.drums('tri', 28, 35, 'x...............', e=-.10); p.hit('timp', p.b(28), -.12, 46); p.hit('timp', p.b(32), -.16, 50); p.hit('crash', p.b(28), -.26)
    # and the flute again, alone with the strings of a koto
    p.line('fl', 36, 'D5:1 G5:1.5 A5:.5 B5:1 | E6:2 D6:1 B5 | A5 G5:.5 A5 B5:1 A5 | G5:3, -:1 | E5:1 G5 B5:2 | A5:1.5 G5:.5 Eb5:2 | D5:4 | -:4 |', e=.22); p.arp('koto', 36, 42, '0 2 3 4 5 4 3 2', .5, 50, e=.14, ring=2.); p.pad('v2 va vc', 36, 44, e=-.02); p.bass('cb', 36, 44, e=-.02); p.line('hn', 39, '-:1 B3:1 E4:2 | E4:4 | Eb4 | D4:2 B3, |', e=.08); p.arp('harp', 42, 43, '0 2 3 4 5 6 7 8', .5, 43, e=.10); p.play('harp', p.b(43), 4, 91, .06)
    return p


def ichi():
    """market day: a festival flute, three drums, and the strings running after them"""
    p = Sheet('ichi', 118, wet=.8).key('C')
    A = 'A5:1.5 G5:.5 E5:1 G5 | A5:.5 C6 A5 G5 E5:2, | D5:.5 E5 G5 E5 D5:1 C5 | D5:3, -:1 | A5:1.5 G5:.5 A5:1 C6 | D6:.5 C6 A5 G5 A5:2, | G5:.5 A5 G5 E5 D5:1 E5 | A5:3, -:1 |'
    B = 'E5:2 G5:1 A5 | G5:1.5 E5:.5 D5:2, | C5:1 D5 E5 G5 | A5:3, -:1 | C6:1.5 A5:.5 G5:1 A5 | G5:1.5 E5:.5 C5:1 E5 | D5 E5 F5 A5 | B5:2 G#5, |'
    ha, hb = 'Am | Am/G | F | G | Am | F | Dm7:2 E7sus4:2 | Am', 'C | G/B | Am | F | F | C/E | Dm7 | E7sus4:2 E7:2'
    p.force((0, .36), (4, .46), (12, .54), (20, .54), (27, .64), (28, .68), (36, .50), (40, .52), (47, .70), (48, .82), (56, .80), (58, .72)); p.pace((0, 1.), (47, 1.), (47.9, .93), (48, 1.01), (57, 1.), (58, .9))
    p.chords(0, 'Am | Am | Am | G | ' + ' | '.join((ha, ha, hb, ha)) + ' | Am | G | Am | G | ' + hb.replace('E7sus4:2 E7:2', 'F#7sus4:2 F#7:2') + ' | Bm | Bm/A | G | A | Bm | G | Em7:2 F#7sus4:2 | Bm | G:2 A:2 | Bm')
    K = 'A4:.5 E4 A4 C5 D5 C5 A4 G4 | A4 E4 A4 C5 E5 D5 C5 G4 |'
    p.line('koto', 0, K, e=.20, times=2); p.line('koto', 4, K, e=.08, times=8); p.line('koto', 28, K, e=.02, times=4); p.line('koto', 48, K, up=2, e=.0, times=4); p.line('koto', 36, 'A5:.25 G5 E5 D5 E5:.5 G5 A5 C6 A5 G5 | B4:.5 D5 G5 D5 B5:.25 A5 G5 D5 G5:1~ | A5:.25 G5 E5 D5 E5:.5 G5 A5 C6 D6 E6 | D6:.25 B5 A5 G5 A5:.5 G5 D5 E5 G5 G#5 |', e=.18)
    for a, b in ((4, 20), (28, 36), (48, 56)): p.bass('pb pc', a, b, e=.02, beat='1.5 .5 1 1'); p.pad('sp sa', a, b, e=-.10, beat='-.5 .5 -.5 .5', seats=[(65, 79), (57, 69)], gate=.7)
    p.drums('oke', 0, 20, 'X..x..x.x.x.X...', e=-.04); p.drums('shime', 2, 20, 'x.xxx.xxx.xxx.xo', e=-.12); p.drums('taiko', 4, 20, 'x...........x...', e=-.04); p.drums('chin', 4, 20, 'o...............', e=-.06); p.drums('oke', 28, 40, 'X..x..x.x.x.X.x.', e=-.04); p.drums('shime', 28, 48, 'x.xxx.xxx.xxx.xo', e=-.10); p.drums('taiko', 28, 40, 'X.....x.x...x...', e=-.06); p.drums('odaiko', 36, 40, 'X...............', e=.0); p.drums('hyo', 36, 40, '....x.......x.x.', e=.0)
    p.drums('oke', 48, 56, 'X.xx..x.X.x.X.xx', e=-.08); p.drums('shime', 48, 57, 'x.xxx.xxx.xxx.xx', e=-.10); p.drums('taiko', 48, 56, 'X..x..x.X..x..x.', e=-.06); p.drums('odaiko', 48, 56, 'X.......x.......', e=-.06); p.drums('tri', 20, 28, 'x...x...x...x...', e=-.10)
    p.line('fue', 4, A, e=.22); p.line('fl', 8, A.split(' | ', 4)[4], e=.0); p.line('ob vn:-12', 12, A, e=.10); p.line('fl', 13, '-:2 E6:.25 G6 E6 D6 C6 D6 E6 G6, | -:4 | -:1 D6:.5 E6 G6 E6 D6:1, |', e=.02); p.line('bn vc', 12, 'A3:2 E3 | G3 E3 | F3 A3 | G3:1 A3 B3 G3 | A3:2 E3 | F3 C4 | D4 B3 | A3:3, -:1 |', e=.0)
    p.line('vn', 20, B, e=.14); p.line('v2:-12', 20, B, e=.06, take=8); p.pad('va hn', 20, 28, e=-.04, seats=[(55, 67), (52, 62)]); p.bass('cb', 20, 28, e=-.02); p.bass('pc', 20, 28, e=.02, beat='1 1'); p.arp('harp', 20, 28, '0 2 3 4 5 4 3 2', .5, 41, e=.02); p.line('fl cl', 21, '-:2 G5:.5 A5 B5 D6, | -:4 | -:1 F5:.5 A5 C6:1 A5, |', e=.0); p.roll(p.b(27), 3.9, 40, -.24, .0)
    p.line('vn', 28, A, e=.10); p.line('v2:-12', 28, A, e=.02, take=8); p.line('ob fl', 28, A, e=.0); p.line('hn', 28, 'C5:2 B4 | C5 G4 | A4 F4 | B4:3 A4:1 | C5:2 E5 | F5 C5 | D5 B4 | C5:3, -:1 |', e=-.02); p.hit('crash', p.b(28), -.26); p.bass('vc', 28, 36, e=-.04)
    p.bass('pb pc', 36, 40, e=.02, beat='1 1 1 .5 .5'); p.line('vc hn', 40, B.replace('B5:2 G#5,', 'C#6:2 A#5,'), up=-12, e=.08); p.pad('v2 va', 40, 48, e=-.02); p.bass('cb', 40, 48, e=.0); p.arp('harp', 40, 48, '0 2 3 4 5 4 3 2', .5, 41, e=.0); p.line('fl ob', 41, '-:2 G5:.5 A5 B5 D6, | -:4 | -:1 F5:.5 A5 C6:1 A5, | -:4 | -:2 C6:.5 D6 E6 G6, |', e=.0); p.roll(p.b(46), 7.8, 42, -.28, .0); p.swell('swell', p.b(48), -.08)
    p.line('vn fl:12', 48, A, up=2, e=.04); p.line('v2 fue ob', 48, A, up=2, e=-.02, take=8); p.line('tp', 52, 'B4:1.5 A4:.5 B4:1 D5 | E5:.5 D5 B4 A4 B4:2, | A4:.5 B4 A4 F#4 E4:1 F#4 | B4:3, -:1 |', e=-.12); p.line('hn', 48, 'D5:2 C#5 | D5 A4 | B4 G4 | C#5:3 B4:1 | D5:2 F#4 | G4 D5 | E5 C#5 | D5:3, -:1 |', e=-.02); p.bass('vc cb', 48, 58, e=-.04); p.pad('tb tb', 48, 58, e=-.20, seats=[(55, 65), (47, 58)]); p.hit('crash', p.b(48), -.10)
    p.line('vn fl:12 ob hn:-12 tp', 56, 'G5:1.5 F#5:.5 E5:1 A5 | B5:1, -:3 |', e=.0); p.pad('v2 va', 56, 57, e=-.04); [p.hit(d, p.b(57), .06) for d in ('taiko', 'oke', 'odaiko')]; p.hit('crash', p.b(57), -.08); p.play('timp', p.b(57), 1, 47, .0); p.play('sp', p.b(57), 1, 83, .1); p.play('sa', p.b(57), 1, 66, .1); p.play('sc', p.b(57), 1, 47, .1); p.play('sb', p.b(57), 1, 35, .1)
    return p


def sato():
    """the road between the rice fields, in three"""
    p = Sheet('sato', 90, beats=3, wet=1.).key('Eb')
    A = 'Bb4:1 Eb5 F5 | G5:2 F5:1 | Eb5:1.5 F5:.5 Eb5:1 | Bb4:3, | C5:1 Eb5 F5 | G5:2 Eb5:1 | F5:1.5 Eb5:.5 C5:1 | F5:3, | Bb4:1 Eb5 F5 | G5:2 F5:1 | Eb5:1.5 F5:.5 G5:1 | Bb5:2 G5:1, | C6:1.5 Bb5:.5 G5:1 | Bb5:1.5 G5:.5 Eb5:1 | F5:1 G5:.5 F5 D5:1 | Eb5:3, |'
    B = 'C5:1 Eb5 G5 | Bb5:2 G5:1 | F5:1.5 G5:.5 Ab5:1 | G5:3, | C5:1 F5 G5 | Ab5:2 F5:1 | Eb5:2 F5:1 | D5:3, | C5:1 Eb5 G5 | Bb5:2 C6:1 | D6:1.5 C6:.5 Bb5:1 | G5:3, | Ab5:1 G5 Eb5 | F5:2 C5:1 | Eb5:1.5 D5:.5 C5:1 | D5:3, |'
    ha = 'Eb | Eb/D | Cm7 | Gm7/Bb | AbM7 | Eb/G | Fm7 | Bb7sus4:2 Bb7:1 | Eb | G7/D | Cm | Eb7/Bb | AbM7 | Eb/G | Fm7:2 Bb7:1 | Eb'
    hb = 'Cm | Gm7/Bb | Fm7/Ab | Eb/G | Fm7 | Db | Bb7sus4 | Bb7 | Cm | Cm/Bb | Bb/Ab | Eb/G | Fm7 | F7/A | Bb7sus4 | Bb7'
    p.force((0, .28), (4, .38), (19, .42), (20, .46), (32, .52), (35, .60), (36, .66), (49, .62), (52, .42), (58, .20)); p.pace((0, .95), (4, 1.), (19, .97), (20, 1.), (34, 1.), (35.8, .86), (36, 1.), (50, .96), (52, .92), (56, .80), (58, .6))
    p.chords(0, 'Eb | Ab/Eb | Eb | Bb7sus4 | ' + ' | '.join((ha, hb, ha)) + ' | AbM7 | Abm6 | Eb/G | Fm7:2 Bb7:1 | Eb | Eb')
    p.arp('harp', 0, 36, '0 2 3 4 3 2', .5, 39, e=.02); p.arp('harp', 36, 57, '0 2 3 4 5 4', .5, 39, e=.0); p.line('koto', 0, '-:1 Bb5:.5 G5 F5 Eb5 | -:3 | -:1 G5:.5 Bb5 C6 Eb6 | D6:1 Bb5:2 |', e=.16); p.line('cl', 2, '-:1 Eb4:1 F4 | Ab4:2 F4:1, |', e=.12)
    p.line('ob', 4, A, e=.18); p.pad('v2 va', 4, 20, e=-.06); p.bass('pb pc', 4, 20, e=.02, beat='3'); p.pad('pz pa', 4, 20, e=-.12, beat='-1 1 1', seats=[(65, 77), (57, 68)]); p.line('fl', 7, '-:1 D6:.5 F6 Bb6:1, |', e=.0); p.line('fl', 11, '-:1 F6:.5 Eb6 D6 Bb5, |', e=.0)
    p.line('cl', 12, 'G4:3 | B4:2 G4:1 | C5:2 Bb4:1 | Db5:2 Bb4:1 | C5:2 Eb5:1 | Eb5:2 G4:1 | Ab4:2 Ab4:1 | G4:3, |', e=.0); p.drums('tri', 4, 20, 'x...........', e=-.10)
    p.line('vn', 20, B, e=.12); p.line('v2:-12', 20, B, e=.04, take=8); p.pad('va hn', 20, 36, e=-.06, seats=[(57, 69), (51, 63)]); p.bass('cb', 20, 36, e=-.02); p.bass('vc', 20, 36, e=-.04, lo=39)
    p.line('ob fl', 23, '-:1 Eb6:.5 D6 C6 Bb5, | - - - - - - | - - - - - - | - - - - - - | -:1 F6:.5 Eb6 D6 Ab5, |', e=.0); p.line('hn', 28, 'G4:2 Eb4:1 | G4:3 | F4:2 Bb4:1 | Bb4:3 | C5:2 Bb4:1 | A4:3 | Ab4 | Ab4:2 F4:1, |', e=.02); p.roll(p.b(34), 5.8, 46, -.26, -.06); p.swell('swell', p.b(36), -.20)
    p.line('vn', 36, A, e=.08); p.line('v2:-12', 36, A, e=.02, take=8); p.line('fl', 36, '-:3 | -:3 | -:3 | -:1 D6:.5 F6 Bb6:1, | -:3 | -:3 | -:3 | -:1 F6:.5 Eb6 D6 Bb5, | -:3 | -:3 | -:3 | -:1 Bb5:.5 Db6 Eb6 G6 | Ab6:2 G6:1 | Eb6:3, |', e=.02); p.line('ob', 44, A.split(' | ', 8)[8], e=-.02)
    p.line('vc hn', 36, 'G4:3 | Bb4:2 Ab4:1 | G4:3 | D4:2 F4:1 | Eb4:3 | Eb4:2 G4:1 | Ab4:2 F4:1 | Bb4:2 Ab4:1 | G4:3 | D4:2 B3:1 | C4:2 Eb4:1 | Db5:2 Bb4:1 | C5:2 Bb4:1 | G4:2 Bb4:1 | Ab4:2 Ab4:1 | G4:3, |', e=.02); p.pad('va', 36, 52, e=-.06); p.bass('cb', 36, 52, e=-.02); p.pad('pz pa', 36, 52, e=-.10, beat='-1 1 1', seats=[(65, 77), (57, 68)]); p.bass('pc', 36, 52, e=.0, beat='3'); p.arp('koto', 36, 51, '4 5 6 5 4 3', .5, 48, e=-.02, ring=1.2, hi=86); p.drums('tri', 36, 52, 'x...........', e=-.10); p.hit('timp', p.b(36), -.14, 51); p.hit('timp', p.b(44), -.14, 51)
    p.line('ob', 52, 'C5:1 Eb5 G5 | F5:2 Eb5:1 | Bb4:1 Eb5 G5 | F5:1.5 Eb5:.5 D5:1 | Eb5:3 | - |', e=.18); p.pad('v2 va vc', 52, 58, e=.0); p.bass('cb', 52, 58, e=.0); p.line('koto', 56, '-:1 Eb5:.5 F5 G5 Bb5 | Eb6:3 |', e=.12)
    return p


def yu():
    """the light goes: one violin, then all of them, then one"""
    p = Sheet('yu', 62, wet=1.15).key('Bb')
    A = 'F4:.5 Bb4 C5 D5 F5:2 | G5:1.5 F5:.5 D5:2, | C5:.5 D5 F5 G5 F5:1 Bb4 | C5:3, -:1 | D5:.5 F#5 A5 Bb5 C6:2 | Bb5:1.5 A5:.5 G5:1 D5, | Eb5:.5 F5 G5 Bb5 '
    A1, A2 = A + 'A5:1 C5 | D5:4, |', A + 'C6:1 A5 | Bb5:2, -:2 |'
    B = 'Bb5:3 A5:.5 G5 | A5:3 G5:.5 F5 | F5:2 A5 | D5:3, -:1 | Eb5:1 G5 Bb5 D6 | D6:2 C6, | Bb5:1 D6 Bb5 G5 | G5:2 Ab5, |'
    ha = 'Bb | Gm7 | EbM7 | F7sus4:2 F7:2 | D7/F# | Gm:2 Gm7/F:2 | Cm7:2 F7:2 | Bb'
    p.force((0, .26), (2, .36), (9, .40), (10, .46), (14, .56), (16.5, .56), (17.9, .74), (18, .80), (22, .92), (24, .80), (25.9, .46), (26, .38), (32, .34), (37, .14)); p.pace((0, .9), (2, .98), (5.6, .94), (6, 1.), (9, .9), (10, 1.03), (16, 1.02), (17.9, .84), (18, .98), (22, .96), (23, 1.), (25.4, .78), (26, .92), (30, .94), (33, .80), (36, .62))
    p.chords(0, 'Bb | Ebm6/Bb | ' + ha + ' | EbM7 | F/Eb | Dm7 | Gm | Cm7 | D7sus4:2 D7:2 | Gm7:2 C7:2 | F7sus4:2 Ab7:2 | Db | Bbm7 | GbM7 | Ab7sus4:2 Ab7:2 | F7/A | Bbm:2 Bbm7/Ab:2 | Ebm7:2 Ab7:2 | Db:2 F7/C:2 | ' + ha.replace('Cm7:2 F7:2 | Bb', 'Cm7:2 F7:2 | Gm7') + ' | Ebm6 | Bb | Bb')
    p.arp('harp', 0, 10, '0 2 3 4 5 4 3 2', .5, 41, e=.08); p.pad('v2 va vc', 0, 10, e=.0); p.bass('cb', 0, 10, e=.0); p.line('solo', 2, A1, e=.20); p.line('hn', 5, 'Bb3:2 A3 | A3:4 | Bb3:2 D4, |', e=.02); p.line('cl', 9, '-:1 F4 Bb4 C5, |', e=.04)
    p.line('vn', 10, B, e=.12); p.line('v2:-12', 10, B, e=.05, take=8); p.line('vc hn', 10, 'G4:2 Bb4 | C5:3 A4:1 | A4:2 F4 | Bb4:2 G4 | G4:2 Eb4 | G4 F#4 | D4 E4 | Eb4 Gb4, |', e=.02); p.pad('va', 10, 18, e=-.05); p.bass('cb', 10, 18, e=.0); p.arp('harp', 10, 18, '0 2 3 4 5 6 5 4', .5, 38, e=.06); p.line('ob', 13, '-:1 G5:.5 A5 Bb5:1 D6, |', e=.0); p.line('fl', 15, '-:2 F#6:1 A6, |', e=.0); p.roll(p.b(16), 7.8, 46, -.34, -.06); p.swell('swellong', p.b(18), -.14); p.sweep('harp', p.b(17) + 2, 2, 56, 92, e=.04, scale={8, 10, 0, 3, 6, 5, 1})
    p.line('vn', 18, A2, up=3, e=.06); p.line('v2:-12', 18, A2, up=3, e=.02, take=8); p.line('fl', 18, A2, up=3, e=-.06); p.line('ob:-12', 18, A2, up=3, e=-.05); p.line('hn', 18, 'F4:2 Ab4 | Ab4:3 F4:1 | F4:2 Bb4 | Bb4 C5 | C5 A4 | Bb4 F4 | Gb4:2 Gb4 | F4:2, -:2 |', e=.02); p.line('vc', 18, 'Db3:2 F3 | Bb3:3 Ab3:1 | Gb3:2 Db4 | Db4 C4 | A3 C4 | Db4 Bb3 | Bb3 Ab3 | F3:2, -:2 |', e=.02)
    p.pad('va', 18, 26, e=-.04); p.pad('tp tb tb', 18, 25, e=-.24, seats=[(61, 73), (54, 65), (46, 58)]); p.bass('cb tu', 18, 26, e=-.02); p.arp('harp', 18, 25, '0 2 3 4 5 6 7 6', .5, 37, e=.02); p.hit('crash', p.b(18), -.20); p.hit('timp', p.b(18), -.12, 49); p.roll(p.b(21) + 2, 2, 44, -.3, -.12); p.hit('crash', p.b(22), -.22)
    p.line('solo', 26, A.replace('Eb5:.5 F5 G5 Bb5 ', 'Eb5:.5 F5 G5 Bb5 A5:1 F5 | D5:4, | C5:2 Bb4:1 C5 | D5:4 | -:4 |'), e=.20); p.arp('harp', 26, 35, '0 2 3 4 5 4 3 2', .5, 41, e=.08); p.pad('v2 va vc', 26, 37, e=.0); p.bass('cb', 26, 37, e=.0); p.line('hn', 29, '-:2 C4:1 A3 | A3:4 | Bb3:2 Bb3, |', e=.02); p.line('ob', 33, '-:1 F5:.5 G5 Bb5:2, |', e=.04); p.line('koto', 35, '-:1 F5:.5 Bb5 C6 D6 F6:1 | -:4 |', e=.10); p.play('harp', p.b(36), 4, 46, .12); p.play('harp', p.b(36) + .2, 4, 77, .10)
    return p


def yoru():
    """the moon over the garden: a bamboo flute, a koto, and strings that hardly move"""
    p = Sheet('yoru', 54, wet=1.25).key('A', True)
    A = 'E5:3 F5:.5 E5 | C5:1 B4:.5 C5 A4:2, | B4:1 C5 E5:2 | B4:3, -:1 | E5:1 A5:2^ B5:.5 A5 | F5:1.5 E5:.5 C5:2, | A4:1 B4:.5 C5 B4:1 F4 | E4:4, |'
    B = 'A5:2 G5:1 E5 | G5:1.5 E5:.5 D5:2, | F5 E5:1 D5 | E5:3, -:1 | D5:1 F5 A5 C6 | C6 B5:.5 A5 E5:2, | F5:1 A5 D6:1.5 C6:.5 | B5:4, |'
    ha = 'Am | FM7 | Dm6/F | E7sus4 | Am/C | FM7 | Dm7:2 E5:2 | Am'
    p.force((0, .22), (4, .34), (12, .40), (16, .48), (18.5, .58), (20, .38), (28, .28), (32, .14)); p.pace((0, .9), (4, .98), (7.6, .9), (8, 1.), (11.5, .88), (12, 1.04), (18, 1.04), (19.9, .84), (20, .98), (27, .88), (28, .86), (32, .6))
    p.chords(0, 'Am | Dm6/A | Am | E5 | ' + ha + ' | FM7 | Em7 | Dm7 | CM7 | BbM7 | Am7 | Dm7 | E7sus4:2 E7:2 | ' + ha + ' | F | Dm6 | Aadd9 | A')
    p.line('koto', 0, 'E4:.5 A4 B4 C5 E5:1~ - | -:.5 F5:.5 E5 C5 B4:1 A4~ | E4:.5 A4 B4 C5 E5 F5 B5:1~ | B5:.25 A5 F5 E5 C5 B4 A4 F4 E4:2 |', e=.22); p.play('cb', 0, 15.6, 33, .06); p.pad('va vc', 0, 4, e=.0); p.line('glock', 1, '-:3 E6:1 | -:4 | -:2.5 B5:.5 -:1 |', e=.0)
    p.line('shaku', 4, A, e=.24); p.line('koto', 4, 'A3:.5 E4 A4 C5 B4 A4 E4 C4 | F3:.5 C4 E4 A4 E5 C5 A4 E4 | F3:.5 D4 A4 B4 D5 B4 A4 F4 | E3:.5 B3 E4 A4 B4 E5 F5 E5 | C4:.5 E4 A4 B4 C5 B4 A4 E4 | F3:.5 C4 F4 A4 C5 A4 E4 C4 | D4:.5 F4 A4 D5 B4 E4 B3 E4 | A3:.5 E4 A4 B4 C5 E5 A5:1 |', e=.10); p.pad('v2 va vc', 4, 12, e=-.04, seats=[(59, 70), (52, 62), (43, 55)]); p.bass('cb', 4, 12, e=.0)
    p.line('vn', 12, B, e=.14); p.line('v2:-12', 12, B, e=.06, take=8); p.line('vc', 12, 'C4:2 A3 | B3:3 D4:1 | A3:2 C4 | B3:3 G3:1 | F4:2 D4 | E4 C4 | A3 F4 | E4 D4, |', e=.02); p.pad('va hn', 12, 20, e=-.05, seats=[(55, 67), (50, 60)]); p.bass('cb', 12, 20, e=.0); p.arp('harp', 12, 20, '0 2 3 4 5 6 5 4', .5, 38, e=.06); p.line('fl', 15, '-:1 G5:.5 B5 E6:2, | -:4 | -:2 C6:.5 E6 G6:1, |', e=.02); p.line('koto', 19, '-:2 B5:.25 G#5 F5 E5 D5 B4 G#4 E4 |', e=.10); p.roll(p.b(18), 7.8, 40, -.34, -.10)
    p.line('koto', 20, A.replace('^', '~'), e=.20); p.line('koto:-12', 20, 'A4:1 E4 C4 E4 | F4 C4 A3 C4 | F4 D4 B3 D4 | E4 B3 E4 B3 | C4 E4 A4 E4 | F4 C4 A3 C4 | D4 A4 E4 B3 | A3 E4 A4:2 |', up=12, e=.02); p.line('shaku', 21, '-:2 A5:1.5^ E5:.5, | -:4 | -:1 E5 F5:.5 E5 B4:1, | -:4 | -:2 A5:1 E5, | -:4 | -:1 A4 B4:.5 C5 E5:1, |', e=.10); p.pad('v2 va vc', 20, 28, e=.0, seats=[(59, 70), (52, 62), (43, 55)]); p.bass('cb', 20, 28, e=.0); p.line('solo', 24, 'A4:2 C5 | A4:3 F4:1 | F4:2 E4 | C4:4, |', e=.02)
    p.play('ro', p.b(28), 4, 57, .22); p.pad('v2 va vc', 28, 32, e=.02, seats=[(59, 70), (52, 62), (43, 55)]); p.bass('cb', 28, 32, e=.02); p.line('koto', 28, '-:2 A4:.5 C5 F5:1~ | -:2 B4:.5 A4 F4:1 | E4:.5 A4 B4 C#5 E5:2~ | -:2 A5:2 |', e=.14); p.line('glock', 30, '-:3 E6:1 | A6:4 |', e=-.02)
    return p


def minato():
    """a sail goes up: six to the bar, and the sea under it"""
    p = Sheet('minato', 174, beats=6, wet=1.05).key('Eb')
    A = 'Bb4:3 Eb5:2 F5:1 | G5:4 F5:1 Eb5 | F5:3 Eb5:2 C5:1 | Bb4:6, | Bb4:3 Eb5:2 F5:1 | G5:3 Bb5 | Ab5:2 G5:1 F5:2 G5:1 | F5:6, | Bb4:3 Eb5:2 F5:1 | G5:4 F5:1 Eb5 | F5:3 G5:2 Ab5:1 | G5:6, | C6:3 Bb5:2 G5:1 | Bb5:3 Eb5 | F5:2 G5:1 F5:2 D5:1 | Eb5:6, |'
    B = 'G5:3 Eb5:2 G5:1 | F5:4 D5:2 | Eb5:3 C5:2 Eb5:1 | D5:6, | C5:2 Eb5:1 Ab5:3 | G5:3 F5:2 D5:1 | Eb5:2 F5:1 G5:2 Eb5:1 | F5:6, | G5:3 Eb5:2 G5:1 | Bb5:4 G5:2 | Ab5:3 F5:2 Ab5:1 | C6:6, | Db6:3 C6:2 Ab5:1 | Bb5:3 G5:2 Bb5:1 | C6:3 D6 | C6:6, |'
    ha = 'Eb | Eb/G | Ab | Bb7sus4:3 Bb7:3 | Cm7 | AbM7 | Fm7 | Bb7sus4:3 Bb7:3 | Eb | Eb/G | Fm7 | Cm7 | AbM7 | Eb/Bb | Fm7:3 Bb7:3 | Eb'
    hb = 'Cm | Gm7 | AbM7 | Gm7 | Fm7 | Gm7 | Cm7:3 F7:3 | Bb7sus4:3 Bb7:3 | Cm | Eb/Bb | Fm7/Ab | Ab | Db | Eb/G | G7sus4:3 G7:3 | C7sus4:3 C7:3'
    hc = 'F | F/A | Bb | C7sus4:3 C7:3 | Dm7 | BbM7 | Gm7 | C7sus4:3 C7:3 | F | F/A | Gm7 | Dm7 | BbM7 | F/C | Gm7:3 C7:3 | Db'
    p.force((0, .30), (4, .44), (6, .48), (20, .52), (22, .44), (30, .48), (35, .64), (37.6, .72), (38, .80), (50, .84), (54, .92), (56, .80), (58, .46), (62, .24)); p.pace((0, .97), (6, 1.), (21, .98), (22, 1.), (36, 1.), (37.8, .84), (38, 1.), (53, .97), (55.8, .86), (56, .95), (60, .80), (62, .7))
    p.chords(0, 'Eb | Ab/Eb | Eb | Ab/Eb | Db/Eb | Bb7sus4 | ' + ' | '.join((ha, hb, hc)) + ' | Eb | F | F | Dbadd9 | Bbm6/Db | F | F')
    W = '0 2 3 4 3 2'; p.arp('vc', 0, 22, W, 1, 39, e=-.06, hi=68); p.arp('harp', 0, 38, '0 2 3 4 5 4', 1, 39, e=.02); p.arp('vc', 38, 56, W, 1, 41, e=-.08, hi=70); p.arp('harp', 38, 55, '0 2 4 5 6 5', 1, 41, e=.0); p.bass('cb', 0, 38, e=.0); p.bass('cb tu', 38, 56, e=.0)
    p.pad('vt vt', 0, 6, e=-.04, seats=[(70, 82), (63, 74)]); p.line('fl', 2, '-:3 G5:1 Bb5 Eb6 | F6:4 Eb6:1 C6 | Bb5:6, |', e=.08); p.swell('swell', p.b(6), -.12); p.roll(p.b(4), 11.5, 46, -.30, -.12)
    p.line('hn', 6, A, up=-12, e=.18); p.line('va', 14, A.split(' | ', 8)[8], up=-12, e=.02); p.pad('v2 va', 6, 14, e=-.10); p.pad('v2', 14, 22, e=-.08); p.pad('cl bn', 6, 22, e=-.12, seats=[(62, 74), (50, 62)])
    p.line('vn', 9, '-:3 F5:1 Ab5 Bb5 | Eb6:6, | - |', e=.0); p.line('fl ob:-12', 13, '-:3 D6:1 F6 Ab6 | G6:6, |', e=.0); p.line('fl', 17, '-:3 Eb6:1 G6 Bb6 | Ab6:3 G6 | Eb6:6, |', e=.0); p.drums('taiko', 6, 22, 'x.....o.....', e=-.10, grid=.5); p.drums('odaiko', 6, 22, 'x...........', e=-.08, grid=.5)
    p.line('ob', 22, ' | '.join(B.split(' | ')[:8]), e=.16); p.line('cl:-12', 22, ' | '.join(B.split(' | ')[:8]), e=.06); p.pad('v2 va vc', 22, 30, e=-.04); p.line('fl', 25, '-:3 G5:1 Bb5 D6 | C6:3 Eb6 | D6:6, |', e=.0); p.line('koto', 22, 'G5:1 Eb5 C5 G4 C5 Eb5 | F5 D5 Bb4 G4 Bb4 D5 | Eb5 C5 Ab4 G4 Ab4 C5 | D5 Bb4 G4 D4 G4 Bb4 | C5 Ab4 F4 C5 Eb5 Ab5 | G5 D5 Bb4 F5 D5 Bb4 | Eb5 C5 G4 G5 Eb5 A4 | F5 Eb5 Bb4 F5 D5 Bb4 |', e=.06)
    p.line('vn', 30, B.split(' | ', 8)[8], e=.10); p.line('v2:-12', 30, B.split(' | ', 8)[8], e=.04, take=8); p.arp('vc', 30, 38, W, 1, 39, e=-.04, hi=68); p.pad('va hn', 30, 38, e=-.04, seats=[(55, 67), (50, 63)]); p.line('hn', 34, 'F4:3 Ab4 | G4:6 | G4:3 B4 | Bb4:6, |', e=.04); p.roll(p.b(36), 11.7, 48, -.30, -.02); p.swell('swell', p.b(38), -.04); p.sweep('harp', p.b(37) + 3, 3, 55, 89, e=.05, scale={0, 2, 4, 5, 7, 9, 10})
    p.line('vn', 38, A, up=2, e=.06); p.line('v2:-12', 38, A, up=2, e=.02, take=8); p.line('fl:12', 38, A, up=2, e=-.08); p.line('ob', 38, A, up=2, e=-.04); p.line('tp', 46, 'C5:3 F5:2 G5:1 | A5:4 G5:1 F5 | G5:3 A5:2 Bb5:1 | A5:6, | D5:3 C5:2 A4:1 | C5:3 F5 | G5:2 A5:1 G5:2 E5:1 | F5:6 |', e=-.12)
    p.line('hn', 38, 'A4:3 C5 | C5:4 A4:2 | D5:3 Bb4 | Bb4 G4 | A4 F4 | A4 D5 | Bb4 A4 | G4 Bb4, | A4 C5 | C5:4 F4:2 | Bb4:3 D5 | A4 F4 | D5 A4 | A4 C5 | Bb4 Bb4 | Ab4:6 | G4:3 Bb4 | A4:6, |', e=.0); p.pad('va', 38, 56, e=-.06); p.pad('tb tb', 38, 56, e=-.20, seats=[(53, 65), (46, 57)])
    p.line('vn fl:12 ob', 53, 'F5:3 Ab5 | Bb5 G5:2 Bb5:1 | C6:6 | C6:6, |', e=.06); p.line('tp', 54, 'Bb4:3 G4:2 Bb4:1 | C5:6 | A4:3 C5 | F5:6 |', e=-.06); p.drums('odaiko', 38, 56, 'X.....o.....', e=-.10, grid=.5); p.drums('taiko', 38, 56, 'X..x.xX.x.x.', e=-.14, grid=.5); p.hit('crash', p.b(38), -.08); p.hit('crash', p.b(53), -.18); p.hit('crash', p.b(55), -.04); p.hit('timp', p.b(38), -.08, 53); p.hit('timp', p.b(46), -.08, 53); p.roll(p.b(55), 11, 41, -.06, -.34)
    p.pad('v2 va', 56, 62, e=.0); p.bass('cb', 56, 62, e=.0); p.arp('harp', 56, 61, '0 2 3 4 5 4', 1, 41, e=.08); p.arp('vc', 56, 60, W, 1, 41, e=-.02, hi=68); p.line('hn', 58, 'C4:3 F4:2 G4:1 | A4:6 | C4:6, |', e=.10); p.line('fl', 60, 'C6:3 F6 | A6:6, |', e=.06)
    return p


def nanban():
    """a ship from the south: La Folia, which was old when the ships came"""
    p = Sheet('nanban', 106, beats=3, wet=.95).key('D', True)
    A = 'D5:1 D5:1.5 E5:.5 | C#5:3, | D5:1 D5:1.5 E5:.5 | E5:3, | F5:1 F5:1.5 G5:.5 | E5:3, | D5:1 D5:1.5 E5:.5 | C#5:3, | D5:1 D5:1.5 E5:.5 | C#5:3, | D5:1 D5:1.5 E5:.5 | E5:3, | F5:1 F5:1.5 G5:.5 | E5:3, | D5:1 C#5:1.5 D5:.5 | D5:3, |'
    V = 'D5:.5 E5 F5 E5 F5 G5 | A5 G5 F5 E5 D5 C#5 | D5 F5 A5 D6 C6 Bb5 | G5 C6 E6 C6 G5 E5 | F5 A5 C6 F6 E6 D6 | E6 C6 G5 C6 E5 G5 | F5 E5 D5 F5 A5 D6 | C#6:1.5 B5:.5 C#6:1, | D6:.5 A5 F5 A5 D5 F5 | E5 A5 C#6 E6 C#6 A5 | D6 E6 F6 E6 D6 C6 | E6 C6 D6 C6 Bb5 G5 | A5 C6 F5 A5 C6 F6 | E6 D6 C6 Bb5 A5 G5 | F5 A5 G5 F5 E5 C#5 | D5:3, |'
    L = 'F5:2 A5:1 | A5:2 G5:1 | F5:2 D5:1 | G5:3, | A5:2 C6:1 | C6:2 Bb5:1 | A5:2 F5:1 | E5:3, | D6:2 A5:1 | C#6:2 E6:1 | D6:2 F6:1 | E6:3, | C6:2 A5:1 | G5:2 Bb5:1 | A5:1 G5 E5 | D5:3, |'
    G = 'Dm | A | Dm | C | F | C | Dm | A | Dm | A | Dm | C | F | C | Dm:1 A7:2 | Dm'; R = G.replace('| Dm | C | F | C |', '| Bb | C | F | C7/E |', 1).replace('| Dm | A | Dm | A |', '| Dm7 | A7/C# | Dm | A/C# |')
    p.force((0, .32), (4, .40), (20, .46), (36, .50), (50, .60), (52, .74), (66, .80), (69, .70), (72, .40)); p.pace((0, 1.), (19, .97), (20, 1.), (35, .96), (36, .97), (51, .92), (52, 1.02), (67, .92), (70, .8))
    p.chords(0, 'Dm | A | Dm | A7 | ' + ' | '.join((G, G, R, G)) + ' | Gm6 | A7sus4:1 A7:2 | D | D')
    p.arp('koto', 0, 20, '0 3 4 5 4 3', .5, 50, e=.10, ring=1.1); p.bass('pc pb', 0, 36, e=.04, beat='1 2'); p.arp('harp', 20, 36, '0 3 4 5 4 3', .5, 38, e=.02, ring=1.0); p.drums('wood', 2, 20, 'x.....x...x.', e=-.06); p.drums('shime', 20, 36, 'x...x.oox...', e=-.12)
    p.line('ob', 4, A, e=.18); p.line('bn', 4, 'F4:2 A4:1 | A4:2 G4:1 | F4:2 A4:1 | G4:3 | A4:2 C5:1 | C5:2 G4:1 | A4:2 F4:1 | E4:3, | F4:2 A4:1 | A4:2 G4:1 | F4:2 A4:1 | G4:3 | A4:2 C5:1 | C5:2 G4:1 | F4:1 E4:2 | F4:3, |', e=.02); p.pad('va', 12, 20, e=-.10)
    p.line('solo', 20, V, e=.20); p.pad('v2 va vc', 20, 36, e=-.10); p.line('cl', 28, 'F4:2 A4:1 | A4:2 E4:1 | F4:2 A4:1 | G4:2 E4:1 | A4:2 F4:1 | G4:2 E4:1 | F4:1 E4:2 | F4:3, |', e=-.04)
    p.line('vn', 36, L, e=.12); p.line('v2:-12', 36, L, e=.05, take=8); p.line('hn vc', 36, 'D4:2 F4:1 | E4:2 C#4:1 | D4:2 F4:1 | E4:3 | F4:2 A4:1 | G4:2 E4:1 | F4:2 A4:1 | A4:2 G4:1 | F4:2 F4:1 | E4:2 A4:1 | D4:2 F4:1 | G4:3 | F4:2 A4:1 | G4:2 E4:1 | F4:1 E4:2 | F4:3, |', e=.02); p.pad('va', 36, 52, e=-.06); p.bass('cb', 36, 52, e=.0); p.arp('harp', 36, 52, '0 2 3 4 5 4', .5, 38, e=.04); p.line('fl', 39, '-:1 C6:.5 E6 G6:1, | -:3 | -:3 | -:3 | -:1 C#6:.5 E6 A6:1, |', e=.0); p.roll(p.b(50), 5.8, 45, -.28, -.04); p.swell('swell', p.b(52), -.12)
    p.line('tp', 52, A, e=-.02); p.line('vn', 52, V, e=.08); p.line('v2', 52, V, e=.03, take=8); p.line('fl:12', 52, V, e=-.12); p.line('ob', 52, A, e=.0); p.line('hn', 52, 'A4:2 F4:1 | E4:2 A4:1 | A4:2 F4:1 | G4:3 | A4:2 C5:1 | C5:2 G4:1 | A4:2 F4:1 | E4:3, | F4:2 A4:1 | A4:2 E4:1 | F4:2 A4:1 | G4:3 | C5:2 A4:1 | G4:2 G4:1 | A4:1 A4:2 | A4:3, |', e=-.02); p.pad('va vc', 52, 72, e=-.06, seats=[(55, 67), (45, 57)]); p.pad('tb tb', 52, 68, e=-.18, seats=[(53, 64), (45, 56)]); p.bass('cb tu', 52, 68, e=-.02, beat='1 2'); p.arp('koto', 52, 68, '0 3+4 5 3+4 5 3+4', .5, 50, e=.0, ring=.8)
    p.drums('taiko', 52, 68, 'X...x.o.x...', e=-.12); p.drums('shime', 52, 68, 'x.xxx.x.xxx.', e=-.14); p.drums('wood', 52, 68, 'x..xx.x.x.xx', e=-.10); p.hit('crash', p.b(52), -.12); p.hit('crash', p.b(60), -.24); [p.hit('timp', p.b(52 + b), -.14, m) for b, m in ((0, 50), (1, 45), (2, 50), (3, 48), (4, 53), (5, 48), (6, 50), (7, 45), (8, 50), (9, 45), (12, 53), (15, 50))]
    p.line('solo', 68, 'Bb5:1 A5:.5 G5 F5 E5 | D5:1 C#5:2 | F#5:.5 A5 D6:2 | D6:3, |', e=.10); p.line('ob', 68, 'E5:3 | E5:3 | D5:3 | F#5:3, |', e=-.06); p.bass('cb', 68, 72, e=.0); p.arp('koto', 70, 71, '0 2 3 4 5 6', .5, 50, e=.10); p.play('harp', p.b(71), 4, 38, .10); p.play('harp', p.b(71) + .15, 4, 66, .10)
    return p


def tojin():
    """in the Chinese merchants' street: Moli Hua, an old song about jasmine"""
    p = Sheet('tojin', 84, wet=1.).key('D')
    A = 'E4:1 E4:.5 G4 A4 C5 C5_ A4 | G4:1 G4:.5_ A4 G4:1, -:1 | E4:1 E4:.5_ G4 A4 C5 C5_ A4 | G4:1 G4:.5_ A4 G4:1, -:1 | G4 G4_ G4_ E4:.5 G4 | A4:1 A4_ G4:2, | E4:1 D4:.5 E4 G4:1 E4:.5 D4 | C4:1 C4:.5_ D4 C4:2, | E4:.5 D4 C4 E4 D4:1.5 E4:.5 | G4:1 A4:.5 C5 G4:2, | D4:1 E4:.5 G4 D4 E4 C4 A3 | G3:2 A3:1 C4 | D4:1.5 E4:.5 C4 D4 C4 A3 | G3:3, -:1 |'
    H = 'D | D/F# | GM7:2 D/F#:2 | A7sus4 | Bm7 | G:2 D/F#:2 | Em7:2 A7:2 | Bm7 | GM7:2 A:2 | Bm7:2 F#m7:2 | GM7:2 Em7:2 | D/A:2 G:2 | Em7:2 A7:2 | D'
    HF = 'F | F/A | BbM7:2 F/A:2 | C7sus4 | Dm7 | Bb:2 F/A:2 | Gm7:2 C7:2 | Dm7 | BbM7:2 C:2 | Dm7:2 Am7:2 | BbM7:2 Gm7:2 | F/C:2 Bb:2 | Gm7:2 C7:2 | Bb'
    p.force((0, .30), (3, .38), (17, .44), (30, .52), (31, .62), (43, .62), (45, .46), (49, .24)); p.pace((0, .96), (3, 1.), (16.5, .96), (17, 1.), (30, .98), (30.9, .86), (31, 1.), (44, .95), (46, .88), (49, .66))
    p.chords(0, 'D | Bm7 | G:2 A7sus4:2 | ' + H + ' | ' + H.replace('| Em7:2 A7:2 | D', '| Em7:2 A7:2 | D:2 C7sus4:2') + ' | ' + HF + ' | F | Bb | F | F')
    Z = 'D4:.25 F#4 A4 B4 D5 F#5 A5 B5 D6 B5 A5 F#5 D5 B4 A4 F#4 |'
    p.line('koto', 0, '-:1 A5:.25 B5 D6 E6 F#6:1~ E6:.5 D6 | B5:.5 A5 F#5 E5 F#5:1 D5 | B4:.25 D5 E5 F#5 A5:.5 B5 A5:2~ |', e=.20); p.pad('va vc', 0, 3, e=.0); p.play('cb', 0, 7.8, 38, .02); p.line('glock', 0, 'D6:4 | - | - |', e=-.06)
    p.line('fl', 3, A, up=14, e=.18); p.arp('koto', 3, 17, '0 3 5 4 6 4 5 3', .5, 50, e=.10, ring=1.4, hi=86); p.pad('v2 va', 3, 17, e=-.08); p.bass('pc pb', 3, 17, e=.02, beat='2 1 1', fifth=True); p.line('cl', 11, 'B3:2 C#4 | D4 C#4 | B3 G3 | F#3:2 G3 | B3 C#4 | D4:3, -:1 |', up=12, e=.0); p.line('glock', 4, '-:3 A6:1 | -:4 | -:3 A6:1 | -:4 | -:3 A6:1 |', e=-.06); p.drums('wood', 3, 17, 'x.......x.......', e=-.12)
    p.line('solo', 17, A.replace('C5_ A4', 'C5_ A4'), up=14, e=.18); p.pad('v2 va vc', 17, 31, e=-.05); p.bass('cb', 17, 31, e=.0); p.arp('harp', 17, 31, '0 2 3 4 5 4 3 2', .5, 38, e=.04); p.line('ob', 18, '-:2 F#5:.5 A5 B5 D6, | -:4 | -:2 E5:.5 F#5 A5 B5, | -:4 | -:2 B5:.5 A5 F#5 D5, |', e=.02); p.line('hn', 21, 'D4:2 F#4 | G4 F#4 | G4 E4 | F#4:3 D4:1 | B3:2 C#4 | D4 C#4 | B3 E4 | F#4 G4 | G4 E4 | F#4 G4, |', e=.0); p.roll(p.b(30), 3.9, 48, -.26, -.06)
    p.line('vn', 31, A, up=17, e=.10); p.line('v2', 31, A, up=5, e=.04, take=8); p.line('fl', 31, A, up=29, e=-.12); p.line('ob', 31, A, up=17, e=-.04); p.line('hn', 31, 'A4:3 F4:1 | A4:2 C5 | D5 C5 | Bb4 C5 | F4 A4 | Bb4 A4 | Bb4 G4 | A4:3 F4:1 | D4:2 E4 | F4 E4 | D4 G4 | A4 Bb4 | Bb4 G4 | F4:4, |', e=.0); p.pad('va vc', 31, 45, e=-.05, seats=[(55, 67), (45, 57)]); p.bass('cb', 31, 45, e=.0); p.arp('koto', 31, 45, '3 4 5 6 5 4 5 4', .5, 50, e=.0, ring=1., hi=86); p.arp('harp', 31, 45, '0 2 3 4 5 6 5 4', .5, 41, e=.0); p.drums('tri', 31, 45, 'x.......o.......', e=-.12); p.drums('wood', 31, 45, 'x...x...x...x...', e=-.14); p.hit('chin', p.b(31), .0); p.hit('timp', p.b(31), -.14, 41)
    p.line('fl', 45, 'C6:2 A5:1 C6 | D6:1.5 C6:.5 A5:1 G5 | A5:4 | F5:4, |', e=.12); p.pad('v2 va vc', 45, 49, e=.0); p.bass('cb', 45, 49, e=.0); p.line('koto', 45, 'F4:.5 A4 C5 D5 F5 D5 C5 A4 | Bb4 D5 F5 G5 A5 G5 F5 D5 | C5:.25 D5 F5 G5 A5 C6 D6 F6 A5:2~ | -:4 |', e=.08); p.play('harp', p.b(48), 4, 41, .12); p.play('harp', p.b(48) + .15, 4, 72, .10); p.play('harp', p.b(48) + .3, 4, 81, .08)
    return p


def korai():
    """an envoy from Korea: Arirang, nine to the bar, as the hill road goes"""
    p = Sheet('korai', 140, beats=9, wet=1.15).key('F')
    A = 'C4:5 D4:1 C4:2 D4:1 | F4:5 G4:1 F4:2 G4:1, | A4:3 G4:1 A4 G4 F4:2 D4:1 | C4:5 D4:1 C4 D4, -:1 | F4:5 G4:1 F4:2 G4:1 | A4:2 G4:1 F4:2 D4:1 C4:2 D4:1 | F4:5 G4:1 F4:3 | F4:6_, -:3 | C5:9 | C5:3_ A4 G4, | A4:3 G4:2 A4:1 F4:2 D4:1 | C4:5 D4:1 C4 D4, -:1 | F4:5 G4:1 F4:2 G4:1 | A4:2 G4:1 F4:2 D4:1 C4:2 D4:1 | F4:5 G4:1 F4:3 | F4:6_, -:3 |'
    H = 'F | F/A | Dm7:6 Bb:3 | Am7:5 C7sus4:4 | BbM7 | F/C:5 C7sus4:4 | Dm7 | BbM7:3 F/A:6 | F | Dm7:6 C:3 | F/A:6 Bb:3 | Am7:5 C7:4 | BbM7 | F/C:5 C7sus4:4 | Bb/F:3 F:6 | F'
    H2 = H.replace('F | F/A | Dm7:6', 'Dm7 | F/C | BbM7:6').replace('Bb:3 | Am7:5 C7sus4:4', 'Gm7:3 | Am7:5 C7sus4:4', 1)
    p.force((0, .28), (2, .36), (10, .46), (14, .38), (18, .46), (26, .72), (30, .56), (34, .40), (37, .20)); p.pace((0, .95), (2, 1.), (17.5, .94), (18, 1.), (25.7, .90), (26, 1.), (33, .94), (35, .86), (37, .66))
    p.chords(0, 'F | Bb/F | ' + H + ' | ' + H2 + ' | BbM7 | Bbm6 | F | F')
    p.arp('koto', 0, 18, '0 . 3 4 . 3 5 . 4', 1, 48, e=.10, ring=3.); p.play('cb', 0, 17.6, 41, .04); p.pad('va vc', 0, 2, e=.02)
    p.line('shaku', 2, A, up=12, e=.22); p.pad('v2 va vc', 2, 18, e=-.05); p.bass('cb', 2, 18, e=.0); p.drums('oke', 2, 18, 'x....x..x.x..x..x.', e=-.12, grid=.5); p.drums('taiko', 2, 18, 'o.................', e=-.06, grid=.5)
    p.line('cl', 10, 'A4:9 | F4:6 E4:3 | F4:6 D4:3 | E4:9, | D4:6 F4:3 | A4:5 G4:4 | D4:3 C4:6 | C4:6, -:3 |', e=.02)
    p.line('vc', 18, A, e=.14); p.line('hn', 18, A.split(' | ', 8)[0] + ' | ' + ' | '.join(A.split(' | ')[1:8]) + ' |', e=-.04); p.pad('v2 va', 18, 26, e=-.05); p.bass('cb', 18, 26, e=.0); p.arp('harp', 18, 34, '0 2 3 4 5 4 3 4 2', 1, 41, e=.04); p.line('ob', 19, '-:5 C6:1 A5 G5 F5, | -:9 | -:5 G5:1 A5 C6 D6, | -:9 | -:9 | -:9 | -:3 F5:1 A5 C6 F6:3, |', e=.0); p.roll(p.b(25), 8.8, 48, -.24, .02); p.swell('swell', p.b(26), -.08)
    A2 = A.split(' | ', 8)[8]; p.line('vn', 26, A2, up=12, e=.08); p.line('v2', 26, A2, e=.05, take=8); p.line('fl', 26, A2, up=12, e=-.06); p.line('shaku', 28, ' | '.join(A2.split(' | ')[2:]), up=12, e=-.06); p.line('hn vc', 26, 'F4:3 G4 A4 | F4 F4 E4 | F4:6 D4:3 | E4:5 E4:4, | D4:6 F4:3 | F4:5 E4:4 | D4:3 C4:6 | C4:6, -:3 |', e=.02); p.pad('va', 26, 34, e=-.06); p.bass('cb tu', 26, 34, e=.0); p.drums('oke', 26, 34, 'X....x..x.X..x..x.', e=-.10, grid=.5); p.drums('taiko', 26, 34, 'X...........x.....', e=-.10, grid=.5); p.hit('crash', p.b(26), -.18); p.hit('timp', p.b(26), -.12, 53)
    p.line('shaku', 34, 'D5:3 F5 A5 | G5:5 F5:1 Db5:3 | C5:9, | - |', e=.20); p.pad('v2 va vc', 34, 38, e=.02); p.bass('cb', 34, 38, e=.02); p.arp('koto', 34, 37, '0 . 3 4 . 3 5 . 4', 1, 48, e=.10, ring=3.); p.play('koto', p.b(37), 6, 53, .08); p.play('koto', p.b(37) + 1, 6, 72, .08)
    return p


def haru():
    """Sakura, Sakura"""
    p = Sheet('haru', 68, wet=1.15).key('A', True)
    A = 'A4:1 A4_ B4:2, | A4:1 A4_ B4:2, | A4:1 B4 C5 B4 | A4 B4:.5 A4 F4:2, | E4:1 C4 E4 F4 | E4 E4:.5_ C4 B3:2, | A4:1 B4 C5 B4 | A4 B4:.5 A4 F4:2, | E4:1 C4 E4 F4 | E4 E4:.5_ C4 B3:2, | A4:1 A4_ B4:2, | A4:1 A4_ B4:2, | E4:1 F4 B4:.5 A4 F4:1 | E4:4, |'
    H1 = 'Am | FM7 | Am/E | Dm7 | C | E5 | FM7 | Dm7 | C/E | E7sus4 | Am | FM7 | Dm6/F | E5'
    H2 = 'Am9 | FM7 | Am7/G | Dm7/F | CM7 | Am7/E | FM7 | Bbadd9 | Am7 | E7sus4 | Am9 | FM7 | Dm6/F | A'
    p.force((0, .28), (4, .38), (18, .40), (22, .44), (28, .60), (32, .62), (35, .46), (38, .22)); p.pace((0, .92), (4, 1.), (17, .92), (18, .98), (21.7, .9), (22, 1.02), (33, 1.), (35.5, .84), (36, .82), (39, .62))
    p.chords(0, 'Am | FM7 | Dm6/F | E5 | ' + H1 + ' | FM7 | Dm7 | Am/C | E7sus4 | ' + H2 + ' | Dm6/A | A | A')
    p.line('koto', 0, 'E5:.5 C5 B4 A4 F4 E4 C4 B3 | A3:1 E4:.5 A4 B4 C5 E5:1~ | F5:.5 E5 C5 B4 A4 F4 E4:1 | B3:.25 E4 F4 A4 B4 C5 E5 F5 E5:2~ |', e=.20); p.play('cb', 0, 15.6, 33, .02); p.pad('va vc', 0, 4, e=.0)
    p.line('koto', 4, ' | '.join(A.split(' | ')[:4]) + ' |', up=12, e=.36); p.line('koto', 8, A.split(' | ', 4)[4], up=12, e=.22); p.play('vc', p.b(4), 7.9, 45, .06); p.play('vc', p.b(6), 7.9, 52, .08); p.play('va', p.b(6), 7.9, 60, .04); p.line('koto', 4, 'A3:1 E4 A3 E4 | F3 C4 F3 C4 | A3 E4 A3 E4 | D4 A4 D4 A4 | C4 G4 C4 G4 | E4 B3 E4 B3 | F3 C4 F3 C4 | D4 A4 D4 A4 | C4 G4 C4 G4 | E4 B3 E4 B3 | A3 E4 A3 E4 | F3 C4 F3 C4 | F3 D4 F3 D4 | E3 B3 E4:2 |', e=.02); p.pad('v2 va vc', 8, 18, e=-.06); p.bass('cb', 8, 18, e=-.02); p.line('shaku', 9, '-:2 B4:1 E5, | -:4 | -:2 A5:1^ F5, | -:4 | -:2 E5:1 B4, | -:4 | -:2 C6:1 A5, | -:4 | -:4 |', e=.06); p.line('fl', 13, '-:1 E5:.5 F5 A5 B5 E6:1, |', e=.0)
    # petals
    p.line('fl', 18, 'E6:.5 C6 B5 A5 F5:1 A5, | -:1 F5:.5 A5 B5 C6 E6:1, | C6:.5 B5 A5 E5 F5:1 E5, | B4:.5 E5 F5 A5 B5:2, |', e=.10); p.arp('harp', 18, 36, '0 2 3 4 5 6 5 4', .5, 41, e=.06); p.pad('v2 va vc', 18, 22, e=-.02); p.bass('cb', 18, 22, e=-.02)
    p.line('vn', 22, A, up=12, e=.12); p.line('v2', 22, A, e=.06, take=8); p.line('vc hn', 22, 'E4:2 G4 | E4 C4 | C4:1 D4 E4 D4 | C4:2 A3 | G4 E4 | C4 E4 | E4:1 F4 A4 G4 | F4:2 D4 | E4:2 C4 | D4 B3 | C4 E4 | E4 C4 | B3 D4 | C#4:4, |', e=.02); p.pad('va', 22, 36, e=-.05); p.bass('cb', 22, 36, e=.0); p.line('shaku', 28, A.split(' | ', 6)[6], up=12, e=.02); p.line('koto', 23, '-:2 B5:.25 A5 F5 E5 C5:1 | -:4 | -:2 A5:.25 F5 E5 C5 A4:1 | -:4 | -:2 B4:.25 C5 E5 F5 B5:1 | -:4 | -:2 F5:.25 D5 C5 A4 F4:1 | -:4 | -:2 B4:.25 E5 F5 A5 B5:1 | -:4 | -:2 E5:.25 F5 A5 C6 E6:1 |', e=.06); p.drums('tri', 22, 34, 'x...............', e=-.08); p.hit('timp', p.b(22), -.16, 45); p.roll(p.b(31), 3.8, 40, -.30, -.12)
    p.line('koto', 35, '-:1 E4:.5 A4 B4 C#5 E5 A5 | B5:1~ F5:.5 E5 D5 B4 A4 F4 | E4 A4 B4 C#5 E5:2~ | -:1 A5 E6:2 |', e=.14); p.pad('v2 va vc', 36, 39, e=.0); p.bass('cb', 36, 39, e=.0); p.line('shaku', 36, 'F5:1.5^ E5:.5 D5:1 B4 | A4:4~, |', e=.10)
    return p


def natsu():
    """Oedo Nihonbashi, the way out of the capital before dawn"""
    p = Sheet('natsu', 92, beats=2, wet=.85).key('E', True)
    A = 'B4:1 C5:.5 B4 | C5 E5 C5 B4 | A4 B4 E5 C5 | B4:1.5, -:.5 | A4 B4 A4 A4_ | B4:1.5, -:.5 | B4:1 G4:.5 G4_ | B4 B4_ C5 C5_ | B4:.25 B4_ C#5 B4 G4:.5 G4_ | F#4:1 B4:.5 G4 | F#4 E4 C4 B3 | E4 E4_ F#4 F#4_ | G4 G4_ F#4 E4 | F#4:1.5, A4:.5 | B4:.5, - C5 C5_ | B4:1 E5:.5 C5 | B4:1.5, -:.5 |'
    H = 'Em | C | Am | Em | Am7 | Em | Em | CM7 | Em | B5 | B5 | Em | Em | B7sus4 | Em | Em/C | Em'; HA = 'Am | F | Dm | Am | Dm7 | Am | Am | FM7 | Am | E5 | E5 | Am | Am | E7sus4 | Am | Am/F | Am'
    p.force((0, .36), (4, .44), (21, .50), (38, .52), (54, .58), (55, .54), (62, .66), (63, .76), (80, .70), (84, .56)); p.pace((0, 1.), (62, 1.), (62.8, .93), (63, 1.02), (79, .98), (83, .8))
    p.chords(0, 'Em | Em | Em | B5 | ' + ' | '.join((H, H, H)) + ' | Em | C | Am | Em | Em | C | D | E7sus4 | ' + HA + ' | F | G | Am | Am')
    p.line('koto', 0, 'E4:.25 B3 E4 F#4 G4 B4 G4 F#4 | E4 B3 E4 F#4 G4 B4 C5 B4 | E4 B3 E4 F#4 G4 B4 E5 B4 | C5 B4 G4 F#4 B3:1 |', e=.18); p.line('koto', 4, A, e=.20); p.bass('pc pb', 0, 38, e=.02, beat='1 1', fifth=True); p.drums('hyo', 2, 21, '....x...', e=-.06); p.drums('shime', 4, 21, 'x..xx.x.', e=-.12); p.pad('pz pa', 4, 21, e=-.12, beat='-.5 .5', seats=[(64, 76), (55, 67)])
    p.line('fue', 21, A, up=12, e=.20); p.line('koto', 21, 'E4:.25 B4 E5 B4 G4 B4 E4 B4 | C4 G4 C5 G4 E5 G4 C5 G4 | A3 E4 A4 E4 C5 E4 A4 E4 | E4 B4 E5 B4 G4 B4 E4 B4 | A3 E4 A4 E4 C5 E4 G4 E4 | E4 B4 E5 B4 G4 B4 E4 B4 | E4 B4 G4 B4 E5 B4 G4 B4 | C4 G4 B4 G4 C5 G4 E5 G4 | E4 B4 G4 B4 E5 B4 G4 B4 | B3 F#4 B4 F#4 C5 F#4 B4 F#4 | B3 F#4 B4 F#4 C5 F#4 B4 F#4 | E4 B4 E5 B4 G4 B4 E4 B4 | E4 B4 E5 B4 G4 B4 E4 B4 | B3 F#4 B4 F#4 A4 F#4 B4 F#4 | E4 B4 E5 B4 G4 B4 E4 B4 | C4 G4 C5 G4 E5 G4 C5 G4 | E4 B4 E5 B4 E5:1 |', e=.02); p.drums('oke', 21, 38, 'X..x..x.', e=-.10); p.drums('shime', 21, 38, 'x.xxx.xx', e=-.12); p.pad('sp sa', 21, 38, e=-.14, beat='-.5 .5', seats=[(64, 76), (55, 67)], gate=.7)
    p.line('vn', 38, A, up=12, e=.12); p.line('v2', 38, A, e=.06, take=8); p.line('ob', 38, A, up=12, e=-.04); p.line('hn vc', 38, 'G4:2 | G4:1 E4 | E4:2 | G4:1.5, -:.5 | E4:1 G4 | G4:1.5, -:.5 | E4:2 | E4:1 G4 | G4 E4 | F#4 D4 | D4 F#4 | G4 A4 | B4 G4 | A4:1.5, -:.5 | G4:1 E4 | E4 G4 | G4:1.5, -:.5 |', e=.0); p.pad('va', 38, 55, e=-.06); p.bass('cb', 38, 55, e=-.02); p.bass('pc', 38, 55, e=.0, beat='1 .5 .5'); p.arp('harp', 38, 55, '0 2 3 4 5 4 3 2', .25, 40, e=-.02); p.drums('taiko', 38, 55, 'x.....o.', e=-.10); p.drums('shime', 38, 55, 'x..xx.x.', e=-.14)
    p.line('fue', 55, 'E5:.25 G5 A5 B5 D6:.5 B5 | A5:.25 B5 A5 G5 E5:1, | A5:.25 B5 D6 B5 A5:.5 G5 | E5:1.5, -:.5 | E5:.25 G5 A5 B5 D6:.5 E6 | D6:.25 B5 A5 G5 A5:1, | A5:.5 B5:.25 A5 F#5:.5 A5 | B5:1 G#5, |', e=.18); p.drums('oke', 55, 63, 'X.xx.xX.', e=-.02); p.drums('taiko', 55, 63, 'X...x...', e=-.02); p.drums('shime', 55, 63, 'xxx.xxx.', e=-.10); p.drums('chin', 55, 63, 'x.......', e=-.06); p.bass('pc pb', 55, 63, e=.0, beat='1 1'); p.roll(p.b(61), 3.8, 40, -.24, .0); p.swell('swell', p.b(63), -.12)
    p.line('vn fue', 63, A, up=17, e=.06); p.line('v2', 63, A, up=5, e=.03, take=8); p.line('fl', 63, A, up=17, e=-.04); p.line('ob', 63, A, up=17, e=-.06); p.line('koto', 63, A, up=5, e=.02); p.line('hn', 63, 'C5:2 | C5:1 A4 | A4:2 | C5:1.5, -:.5 | A4:1 C5 | C5:1.5, -:.5 | A4:2 | A4:1 C5 | C5 A4 | B4 G4 | G4 B4 | C5 D5 | E5 C5 | D5:1.5, -:.5 | C5:1 A4 | A4 C5 | C5:1.5, -:.5 |', e=-.02); p.pad('va vc', 63, 84, e=-.06, seats=[(55, 67), (45, 57)]); p.bass('cb tu', 63, 84, e=.0, beat='1 1'); p.drums('oke', 63, 80, 'X..x.xx.', e=-.10); p.drums('taiko', 63, 82, 'X..x..x.', e=-.12); p.drums('shime', 63, 82, 'x.xxx.xx', e=-.12); p.drums('odaiko', 63, 82, 'X.......', e=-.10); p.hit('crash', p.b(63), -.18)
    p.line('vn fl hn:-12', 80, 'C6:1 A5 | B5:1 D6 | E6:2 | - |', e=.02); p.line('v2 ob', 80, 'A5:1 F5 | G5:1 B5 | C6:2 | - |', e=.0); [p.hit(d, p.b(82), .0) for d in ('taiko', 'oke', 'odaiko')]; p.hit('crash', p.b(82), -.10)
    return p


def aki():
    """Usagi: what are you looking at, rabbit, when you jump?"""
    p = Sheet('aki', 58, beats=2, wet=1.25).key('A', True)
    A = 'F4:1 F4:.5_ A4 | B4 A4 B4, - | F4 F4_ F4_ A4 | B4 A4 B4, - | A4 B4 C5 C5_ | B4 A4:.25 A4_ F4:.5 E4, | A4:.5 F4 E4:1 | F4:.5 E4 D4:1 | E4:2, |'
    H, H2 = 'Dm7/F | E7sus4 | Dm7/F | E7sus4 | Am | FM7 | Dm7 | Bb | E5', 'FM7 | Em7 | Dm7 | Em7 | FM7 | Dm7 | F/G | Bb | A'
    p.force((0, .28), (4, .36), (13, .40), (22, .48), (27, .60), (31, .40), (38, .36), (47, .18)); p.pace((0, .94), (4, 1.), (12.5, .88), (13, 1.), (22, .96), (22.1, 1.02), (30.5, .90), (31, 1.), (40, .92), (46, .7))
    p.chords(0, 'Am | FM7 | Dm7 | E5 | ' + ' | '.join((H, H2, H2)) + ' | ' + H + ' | Dm6/A | Am | A | A')
    p.line('koto', 0, 'A4:.5 E5 B5:1~ | A5:.5 F5 E5 C5 | D5 A4 F4 D4 | E4:.25 B4 E5 F5 E5:1 |', e=.18); p.pad('va vc', 0, 4, e=.0); p.play('cb', 0, 7.6, 33, .0); p.line('glock', 0, '-:1.5 E6:.5 | -:2 | -:1.5 A6:.5 |', e=-.04)
    p.line('shaku', 4, A, up=12, e=.24); p.pad('v2 va vc', 4, 13, e=-.04); p.bass('cb', 4, 13, e=.0); p.arp('koto', 4, 13, '0 3 4 5', .5, 48, e=.06, ring=1.6)
    p.line('koto', 13, A, up=12, e=.20); p.line('fl', 14, '-:1.5 E6:.5 | -:2 | -:1.5 G5:.5 | A5:1 C6:.5 E6, | -:2 | -:1 D6:.5 B5, |', e=.04); p.pad('v2 va vc', 13, 22, e=-.02); p.bass('cb', 13, 22, e=.0); p.arp('harp', 13, 31, '0 2 3 4 5 4 3 2', .25, 41, e=.0)
    p.line('vn', 22, A, up=12, e=.12); p.line('v2', 22, A, e=.05, take=8); p.line('vc hn', 22, 'C4:1 E4 | D4 G4 | F4 C4 | D4 G4 | E4 A4 | F4:1 D4 | C4 D4 | D4 F4 | C#4:2, |', e=.02); p.pad('va', 22, 31, e=-.05); p.bass('cb', 22, 31, e=.0); p.line('ob', 23, '-:1.5 D6:.5 | -:2 | -:1 G5:.5 B5, |', e=.0); p.roll(p.b(25), 3.8, 41, -.30, -.10)
    p.line('solo', 31, A, up=12, e=.16); p.line('shaku', 35, 'E5:1 A5:.5^ E5 | -:2 | -:.5 C5 B4 A4, | -:2 | -:.5 B4 E5:1, |', e=.06); p.pad('v2 va vc', 31, 44, e=-.02); p.bass('cb', 31, 44, e=.0); p.arp('koto', 31, 40, '0 3 4 5', .5, 48, e=.06, ring=1.6)
    p.line('koto', 40, 'A3:.5 F4 A4 B4 | C5 E5 A5:1~ | E4:.5 A4 B4 C#5 | E5:.5 A5 E6:1 |', e=.12); p.line('glock', 41, '-:1.5 A6:.5 | -:2 | -:1 E6 |', e=-.04)
    return p


def komori():
    """a cradle song of Edo"""
    p = Sheet('komori', 62, wet=1.2).key('A', True)
    A = 'F4:1.5 F4:.5_ F4:1_ E4 | -:.5 F4 A4:1 F4 E4, | -:.5 C4 E4 F4 A4:1 F4:.5 A4 | E4:3, -:1 | A3:1.5 A3:.5_ B3:1 A3:.5 B3 | -:.5 C4 E4:1 F4 E4, | -:.5 A3 B3:1 C4 A3 | B3:3, -:1 |'
    H, H2 = 'FM7 | Dm7 | F/A:3 Dm7:1 | Am7 | Am | C/G | FM7:2 Dm7:2 | E7sus4', 'Dm9 | FM7 | Bbadd9:3 Dm7:1 | Am7 | FM7 | C/E | Dm7:2 F/G:2 | Em7'
    p.force((0, .24), (2, .34), (10, .40), (14, .50), (18, .38), (26, .30), (29, .14)); p.pace((0, .94), (2, 1.), (9.6, .9), (10, 1.02), (17.6, .88), (18, .98), (25, .90), (27, .8), (29, .6))
    p.chords(0, 'Am | E7sus4 | ' + ' | '.join((H, H2, H)) + ' | FM7 | Dm6 | A | A')
    p.arp('harp', 0, 10, '0 2 3 4 5 4 3 2', .5, 41, e=.10); p.pad('va vc', 0, 2, e=.0); p.line('ob', 2, A, up=12, e=.20); p.pad('v2 va vc', 2, 10, e=-.03); p.bass('cb', 2, 10, e=.0); p.line('cl', 5, 'C4:1 D4 E4:2, | -:4 | -:4 | -:2 A3:1 C4 | D4 E4 B3:2, |', e=.02)
    p.line('vn', 10, A, up=12, e=.12); p.line('v2', 10, A, up=0, e=.05, take=8); p.line('vc hn', 10, 'A3:2 C4 | C4 E4 | D4:3 F4:1 | G4:1 E4 C4:2 | C4:2 E4 | G4 C4 | D4 C4 | D4 B3, |', e=.03); p.pad('va', 10, 18, e=-.04); p.bass('cb', 10, 18, e=.0); p.arp('harp', 10, 18, '0 2 3 4 5 6 5 4', .5, 38, e=.06); p.line('fl', 13, '-:1 E6:.5 C6 B5:1 A5, | -:4 | -:4 | -:4 | -:1 B5:.5 D6 E6:2, |', e=.02)
    p.line('shaku', 18, A, up=12, e=.20); p.arp('koto', 18, 28, '0 3 4 5 6 5 4 3', .5, 48, e=.10, ring=1.8); p.pad('v2 va vc', 18, 30, e=.0); p.bass('cb', 18, 30, e=.0); p.line('hn', 21, '-:1 E4 C4:2, | -:4 | -:4 | -:4 | -:1 E4 B3:2, |', e=.02); p.line('ob', 26, 'A5:2 F5:1 E5 | D5:2 B4:1 A4 | A4:4, |', e=.12); p.line('koto', 28, 'A3:.5 E4 A4 B4 C#5:1 E5~ | -:2 A5:2 |', e=.12); p.line('glock', 28, '-:3 E6:1 | A6:4 |', e=-.02)
    return p


def fuyu():
    """lamplight on snow"""
    p = Sheet('fuyu', 64, wet=1.25).key('D')
    A = 'F#4:1.5 E4:.5 F#4:1 A4 | B4:2 A4, | F#4:1.5 E4:.5 D4:1 E4 | E4:3_, -:1 | F#4:1.5 E4:.5 F#4:1 A4 | B4:1.5 D5:.5 A4:2, | F#4:1 E4:.5 F#4 E4:1 D4 | D4:3_, -:1 | B4:1.5 A4:.5 B4:1 D5 | A4:2 F#4, | E4:1 F#4:.5 E4 D4:1 B3 | E4:3, -:1 | F#4:1.5 E4:.5 F#4:1 A4 | B4:1.5 D5:.5 A4:2, | F#4:1 E4:.5 F#4 E4:1 D4 | D4:3_, -:1 |'
    H = 'D | GM7:2 D/F#:2 | Bm7 | A7sus4:3 A:1 | D/F# | GM7:2 F#m7:2 | Em7:2 A7sus4:2 | D | GM7 | F#m7:2 Bm7:2 | Em7 | A7sus4:3 A7:1 | Bm7 | GM7:2 D/F#:2 | Em7:2 A7sus4:2 | D'
    p.force((0, .22), (3, .32), (11, .36), (19, .42), (27, .56), (30, .60), (34, .42), (39, .14)); p.pace((0, .94), (3, 1.), (18.5, .92), (19, 1.02), (26, 1.), (33.5, .90), (35, .9), (38, .64))
    p.chords(0, 'Dadd9 | GM7/D | Dadd9 | ' + H + ' | ' + H + ' | Bm7 | GM7 | Gm6 | D | D')
    p.line('glock', 0, '-:1 A6:.5 F#6 E6:1 D6 | -:1 B6:.5 A6 F#6:2 | -:2 E6:.5 F#6 A6:1 |', e=.10); p.arp('harp', 0, 19, '0 2 3 4 5 4 3 2', .5, 38, e=.08); p.pad('vt vt', 0, 3, e=.0, seats=[(69, 82), (62, 74)]); p.pad('va', 0, 3, e=.0)
    p.line('cl', 3, ' | '.join(A.split(' | ')[:8]) + ' |', up=12, e=.20); p.line('ob', 11, A.split(' | ', 8)[8], up=12, e=.18); p.pad('v2 va vc', 3, 19, e=-.03); p.bass('cb', 3, 19, e=.0); p.line('glock', 6, '-:2 A6:.5 E6 F#6:1 | -:4 | -:4 | -:4 | -:1 F#6:.5 A6 D7:1, -:1 |', e=.0); p.line('fl', 14, '-:1 E6:.5 F#6 A6:2, |', e=.0); p.line('koto', 11, 'G4:.5 D5 F#5 B5 - - - - | F#4 A4 C#5 E5 B4 F#5 A5 D6 | E4 B4 D5 G5 - - - - | A4 D5 E5 A5 - - - - |', e=.08)
    p.line('vn', 19, A, up=12, e=.10); p.line('v2', 19, A, e=.05, take=8); p.line('vc hn', 19, 'A3:2 D4 | D4 A3 | F#3 A3 | D4:3 C#4:1 | A3:2 D4 | D4 C#4 | B3 G3 | F#3:3 A3:1 | D4:2 F#4 | E4 D4 | B3 G4 | G4:3 E4:1 | D4:2 F#4 | G4 F#4 | E4 D4 | F#4:3, -:1 |', e=.02); p.pad('va', 19, 35, e=-.05); p.bass('cb', 19, 35, e=.0); p.arp('harp', 19, 38, '0 2 3 4 5 6 5 4', .5, 38, e=.04); p.line('fl', 22, '-:1 A5:.5 B5 D6 E6 A6:1, | -:4 | -:4 | -:4 | -:1 D6:.5 E6 F#6 A6 D6:1, |', e=.02); p.line('ob', 27, 'D5:2 F#5 | C#5 B4 | B4 D5 | C#5:3, -:1 |', e=-.02); p.line('glock', 19, 'D6:4 | -:4 | -:4 | -:4 | F#6 | -:4 | -:4 | -:4 | B6 |', e=-.02); p.roll(p.b(29), 7.6, 45, -.30, -.10)
    p.line('cl', 35, 'F#5:1.5 E5:.5 D5:1 B4 | D5:2 F#5, | E5:1 D5 Bb4:2 | A4:4, |', e=.16); p.pad('v2 va vc', 35, 40, e=.0); p.bass('cb', 35, 40, e=.0); p.line('glock', 35, '-:4 | -:4 | -:4 | -:1 A6:.5 F#6 E6:1 D6 | -:1 A6:3 |', e=.04)
    return p


# ---------------------------------------------------------------- out of the town: the road by day and by night, and the places on the way where one may sit down
def takibi():
    """by the fire: a lullaby in three, for people who have walked all day"""
    p = Sheet('takibi', 88, beats=3, wet=1.1).key('G')
    A1 = 'D5:1 G5 A5 | B5:2 A5:1 | G5:1 E5 G5 | D5:3, | E5:1 G5 A5 | B5:1.5 D6:.5 B5:1 | A5:2 G5:.5 E5 | A5:3, |'
    A2 = 'D5:1 G5 A5 | B5:2 D6:1 | E6:1.5 D6:.5 B5:1 | A5:2 G5:1, | E5:1 G5 B5 | A5:1.5 G5:.5 E5:1 | D5:1 E5 A5 | G5:3, |'
    B = 'B5:1.5 A5:.5 G5:1 | F#5:2 D5:1 | E5:1 G5 B5 | D5:3, | C5:1 E5 A5 | G5:1.5 F#5:.5 E5:1 | D5:1 E5 G5 | A5:3, |'
    h1, h2 = 'G | Em7 | C | G/B | C | Em7 | Am7 | D7sus4', 'G | G/B | C | Am7 | C | Am7 | D7sus4:2 D7:1 | G'
    p.force((0, .22), (4, .32), (12, .38), (20, .46), (27, .44), (28, .48), (36, .58), (43, .54), (44, .36), (50, .14)); p.pace((0, .9), (4, .98), (19.5, .96), (20, 1.), (27.6, .88), (28, 1.), (43.5, .88), (44, .92), (50, .62))
    p.chords(0, 'Gadd9 | CM7/G | Gadd9 | D7sus4/G | ' + ' | '.join((h1, h2)) + ' | Em | Bm7 | C | G/B | Am7 | Em7 | CM7 | D7sus4:2 D7:1 | ' + ' | '.join((h1, h2)) + ' | C | Cm6 | G | CM7 | Cm6 | G | Gadd9')
    p.arp('harp', 0, 44, '0 3 4 5 4 3', .5, 43, e=.08); p.pad('v2 va', 0, 4, e=-.04); p.line('koto', 1, '-:1.5 D5:.5 E5 G5 | -:3 | -:1.5 A5:.5 G5 D5 |', e=.20)
    p.line('cl', 4, A1 + ' ' + A2, e=.20); p.pad('v2 va vc', 4, 20, e=-.08); p.bass('cb', 4, 20, e=-.02); p.line('fl', 7, '-:1 B5:.5 D6 G6:1 | E6:3, | -:3 | -:3 | -:1 A5:.5 D6 F#6:1, |', e=.0); p.line('fl', 12, A2, e=.08); p.line('hn', 12, 'B3:3 | D4:2 G4:1 | G4:3 | E4:2 C4:1 | G4:3 | E4:2 C4:1 | D4:2 C4:1 | B3:3, |', e=.02)
    p.line('solo', 20, B, e=.16); p.pad('v2 va vc', 20, 28, e=-.06, seats=[(59, 71), (54, 65), (43, 57)]); p.bass('cb', 20, 28, e=.0); p.line('cl', 20, 'G4:3 | F#4:2 A4:1 | G4:3 | B4:3 | A4:2 C5:1 | B4:3 | G4:2 B4:1 | C5:3, |', e=.0); p.line('koto', 20, 'E4:.5 B4 G4:2 | B3:.5 F#4 D4:2 | C4:.5 G4 E5:2 | B3:.5 G4 D5:2 | A3:.5 E4 C5:2 | E4:.5 B4 G5:2 | C4:.5 G4 B4:2 | D4:.5 A4 C5:2 |', e=.08)
    p.line('vn:-12', 28, A1 + ' ' + A2, e=.14); p.line('ob', 28, A1, e=.02); p.line('fl', 36, A2, e=.06); p.line('v2:-12', 36, A2, e=.06, take=8); p.line('vc', 28, 'B3:3 | G3:2 B3:1 | E4:3 | D4:2 B3:1 | G3:3 | B3:2 G3:1 | C4:2 E4:1 | D4:3 | B3:3 | D4:2 B3:1 | G3:3 | A3:2 C4:1 | E4:3 | C4:2 A3:1 | C4:2 A3:1 | B3:3, |', e=.0); p.pad('va hn', 28, 44, e=-.10, seats=[(55, 67), (50, 62)]); p.bass('cb', 28, 44, e=.0); p.arp('koto', 28, 43, '4 . 5 . 6 .', .5, 50, e=.0, ring=1.8); p.line('glock', 31, '-:2 D6:1 | G6:3 | -:3 | -:3 | -:2 A6:1 |', e=-.04)
    p.line('cl', 44, '-:1 G4 C5 | Eb5:2 C5:1 | D5:3, |', e=.18); p.pad('v2 va vc', 44, 50, e=.0); p.bass('cb', 44, 51, e=.0); p.arp('harp', 44, 49, '0 3 4 5 4 3', .5, 43, e=.06); p.line('koto', 46, '-:1 G5:.5 E5 D5:1 | E5:1.5 D5:.5 B4:1 | -:1 C5:.5 G4 Eb4:1 | G4:3~ |', e=.20); p.play('glock', p.b(50), 3, 91, .0); p.play('harp', p.b(50), 3, 43, .06)
    return p


def miya():
    """before the god of words: mouth organs that hardly breathe, a flute older than the town, and a drum that waits"""
    p = Sheet('miya', 50, wet=1.45).key('E', True)
    p.force((0, .26), (4, .36), (12, .44), (17, .52), (20, .38), (26, .20)); p.pace((0, .92), (4, 1.), (11.6, .92), (12, 1.), (19.5, .88), (20, .94), (26, .7))
    p.chords(0, 'Esus2 | Esus2 | D69 | Esus2 | Em7 | A7sus4 | Em7 | Bm7 | CM7 | D69 | Em7 | B7sus4 | Am7 | Em7/B | CM7 | G/D | Am9 | Bm7 | CM7 | B7sus4:2 B7:2 | Esus2 | D69 | Esus2 | Am6 | Esus2 | E5 | E5')
    p.pad('vt vt fl', 0, 12, e=-.06, seats=[(78, 90), (71, 83), (74, 88)]); p.pad('vn v2', 12, 20, e=-.06, seats=[(74, 86), (66, 78)]); p.pad('vt vt fl', 20, 26, e=-.04, seats=[(78, 90), (71, 83), (74, 88)]); p.pad('va vc', 4, 24, e=-.06, seats=[(54, 66), (43, 57)]); p.bass('cb', 0, 26, e=.0)
    [p.hit('odaiko', p.b(b), .02) for b in (1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23)]; [p.hit('odaiko', p.b(b) - .5, -.16) for b in (5, 9, 13, 17, 21)]; [p.hit('kane', p.b(b), -.02) for b in (0, 8, 20)]; [p.hit('chin', p.b(b) + 2, .0) for b in (2, 6, 10, 14, 18, 22, 25)]
    p.line('fue', 4, '-:1 B5:2^ A5:1 | E5:3~, -:1 | G5:1 A5 B5:2 | F#5:3~, -:1 | -:1 E6:2^ D6:1 | B5:2 A5 | G5:1 A5 E5:2~ | F#5:4~, |', e=.26); p.line('koto', 4, 'E4:.5 B4 E5:3 | A3:.5 E4 A4:3 | E4:.5 G4 D5:3 | B3:.5 F#4 A4:3 | C4:.5 G4 B4:3 | D4:.5 A4 E5:3 | E4:.5 B4 G5:3 | B3:.5 F#4 E5:3 |', e=.14)
    p.line('hn', 12, 'E4:2 C4 | B3 E4 | G4 E4 | D4:3 B3:1 | C4:2 E4 | F#4:2 D4 | G4 E4 | F#4 D#4, |', e=.12); p.line('shaku', 12, 'C5:1 E5 A5:2 | G5:3 E5:1 | B5:2 G5 | D5:3~, -:1 | E5:1 G5 B5:2 | A5:1.5 F#5:.5 D5:2 | E5:1 G5 B5:2 | A5:2 B4~, |', e=.24); p.arp('harp', 12, 20, '0 2 3 4 5 6 5 4', .5, 40, e=.02)
    p.line('koto', 20, 'E4:.5 B4 E5 F#5 B5:2~ | D4:.5 A4 E5:3 | E4:.5 B4 F#5:3 | A3:.5 E4 C5:3 | E4:.5 B4 E5:3~ |', e=.18); p.line('fue', 21, '-:1 B5:2^ A5:1 | E5:4~, | -:1 C6:1 A5 F#5 | E5:4~, |', e=.20); p.play('ro', p.b(24), 4, 52, .20)
    return p


def nohara():
    """across the plain. A pulse that never stops, a great drum far off, and one flute with all the time in the world: few things, and each of them long"""
    p = Sheet('nohara', 96, wet=1.15, open=True, mix=dict(fue=.5, fl=-1.5, myaku=16, doon=1, odaiko=-4, taiko=-4, cb=-4, kasumi=11, v2=1, va=1, vc=-2, vn=-1, hn=-1, koto=-1, shime=4)).key('C', True)
    A1 = 'C6:2.5 Bb5:.5 G5:1 | F5:2.5 G5:.5 Bb5:1 | G5:4~ | G5:2, -:.5 G5:.5 Bb5 C6 | Eb6:2.5 D6:.5 C6:1 | Bb5:2.5 C6:.5 D6:1 | D6:4~ | D6:2, -:2 |'
    A2 = 'C6:2.5 Bb5:.5 G5:1 | F5:2.5 G5:.5 Bb5:1 | G5:4~ | G5:2, -:.5 G5:.5 Bb5 C6 | Eb6:1.5 F6:.5 G6:2~ | F6:1.5 Eb6:.5 D6:1 Bb5 | C6:4~ | C6:3, -:1 |'
    B = 'Bb4:1 Eb5 F5 G5 | Bb5:3 G5:1 | C6:3 Bb5:1 | G5:4, | Ab5:1 Bb5 C6 Eb6 | D6:2 Bb5:2, | C6:4 | B5:4, |'
    ha1, ha2, hb = 'Cmadd9 | Cm7 | AbM7 | AbM7 | Fm9 | Bb/F | G7sus4 | Gm7', 'Cmadd9 | Cm7 | AbM7 | AbM7 | Fm9 | Bb | Csus2 | C5', 'Eb | Eb/D | Cm7 | Cm7 | AbM7 | Bb | Gsus4 | G'
    p.chords(0, ' | '.join(['C5 | C5 | C5 | C5', ha1, ha2, hb, 'C5 | C5 | C5 | Gm7', ha1, ha2, hb, 'Cmadd9 | Cm7 | AbM7 | Bb | C5 | C5 | C5']))
    p.force((0, .46), (4, .54), (12, .58), (20, .66), (27.8, .70), (28, .60), (32, .66), (40, .72), (48, .78), (55.8, .80), (56, .60), (61, .42), (63, .30)); p.pace((0, 1.), (59, 1.), (61, .94), (63, .84))
    # the ground one walks on
    p.bass('myaku', 0, 61, e=.06, beat='.5', lo=28); p.bass('cb', 20, 28, e=-.10); p.bass('cb', 40, 62, e=-.12); p.drums('doon', 0, 62, 'X.......|........', e=.02, grid=.5); p.drums('odaiko', 1, 61, 'x.....o.|......o.', e=-.10, grid=.5)
    p.pad('kasumi kasumi kasumi', 0, 62, e=-.02, seats=[(67, 79), (60, 72), (53, 65)], rebow=4); p.pad('v2 va vc', 8, 62, e=-.20, seats=[(62, 74), (55, 67), (48, 60)], rebow=2)
    # one flute, and a great deal of sky
    p.line('fue fl', 3, '-:3 G5:.5 Bb5 | ' + A1 + ' ' + A2, e=.20)
    p.line('koto', 12, 'C5:.5 G4 D5 G4 Eb5 G4 D5 G4 |', times=8, e=-.10); p.drums('shime', 12, 28, 'o.o.o.oo', e=-.26, grid=.5)
    # the land opens: the town's own tune, far behind
    p.line('vn', 20, B, e=.10); p.line('hn', 20, B, up=-12, e=.10); p.line('vc', 20, 'Eb3:4 | D3:4 | C4:4 | Bb3:4 | Ab3:4 | F3:4 | G3:4 | D4:4, |', e=-.02); p.line('koto', 20, 'Eb5:.5 Bb4 F5 Bb4 G5 Bb4 F5 Bb4 | Eb5 Bb4 F5 Bb4 G5 Bb4 F5 Bb4 | C5 G4 D5 G4 Eb5 G4 D5 G4 | C5 G4 D5 G4 Eb5 G4 D5 G4 | C5 Ab4 Eb5 Ab4 G5 Ab4 Eb5 Ab4 | D5 Bb4 F5 Bb4 D5 Bb4 F5 Bb4 | C5 G4 D5 G4 C5 G4 D5 G4 | B4 G4 D5 G4 G5 D5 B4 G4 |', e=-.06)
    p.line('fue fl', 23, '-:1.5 G5:.5 Bb5 C6 Eb6 F6 | Eb6:4~, | -:4 | -:1 G5:.5 C6 D6:2~, | -:1 G5:.5 B5 D6:2, |', e=.12); p.drums('taiko', 20, 28, 'x...x..xx...x.xx', e=-.14, grid=.5); p.drums('doon', 21, 28, 'x.......|........', e=-.10, grid=.5)
    # the drums have it to themselves, and somebody calls across
    p.drums('taiko', 28, 32, 'X..x..x.X..x.xxx', e=-.02, grid=.5); p.drums('odaiko', 28, 32, 'X.....X...X.....', e=.0, grid=.5); p.drums('oke', 28, 32, '..x...xx..x.x.xx', e=-.08, grid=.5); p.line('shaku', 28, '-:1 C5:.5^ Eb5 G5:2~ | F5:1.5 Eb5:.5 C5:2, | -:1 G5:.5^ Bb5 C6:2~ | Bb5:1 G5:3~, |', e=.24); p.drums('shime', 28, 56, 'x.o.x.ox', e=-.24, grid=.5)
    # again, and not alone
    p.line('fue fl', 32, A1 + ' ' + A2, e=.20); p.line('vn', 32, A1 + ' ' + A2, up=-12, e=.06); p.line('vc', 32, 'C4:4 | Bb3:4 | Ab3:3 Bb3:1 | C4:4 | Ab3:2 C4 | D4:4 | C4:4 | Bb3:4 | C4:4 | Bb3:4 | Ab3:3 Bb3:1 | C4:4 | Ab3:2 C4 | D4:2 F4 | G4:4 | G3:4, |', e=.0); p.line('koto', 32, 'C5:.5 G4 D5 G4 Eb5 G4 D5 G4 |', times=16, e=-.08); p.drums('taiko', 32, 48, 'x..x..x.x..x.xx.', e=-.14, grid=.5); p.pad('hn hn', 40, 48, e=-.16, seats=[(58, 70), (51, 63)])
    p.line('vn', 48, B, e=.14); p.line('v2', 48, B, up=-12, e=.08, take=8); p.line('hn', 48, B, up=-12, e=.14); p.line('fue fl', 48, 'Bb5:4 | Eb6:3 D6:1 | Eb6:4 | D6:2 Eb6:1 F6 | Eb6:2 G6 | F6:2 D6:2, | G6:4~ | F6:2 D6:2, |', e=.12); p.line('vc', 48, 'Eb3:4 | D3:4 | C4:4 | Bb3:4 | Ab3:4 | F3:4 | G3:4 | D4:4, |', e=.04); p.arp('koto', 48, 56, '3 4 5 4 6 5 4 5', .5, 44, e=-.06, hi=80)
    p.drums('taiko', 48, 56, 'X..xx.x.X..xx.xx', e=-.10, grid=.5); p.drums('odaiko', 48, 56, 'X.......X.....x.', e=-.06, grid=.5); p.drums('doon', 49, 56, 'x.......|........', e=-.08, grid=.5); p.swell('swell', p.b(48), -.20)
    # over the hill
    p.line('fue fl', 56, 'C6:2.5 Bb5:.5 G5:1 | F5:2.5 G5:.5 Bb5:1 | G5:4~ | F5:2 Bb5 | C6:4~ | C6:3, -:1 |', e=.16); p.line('koto', 56, 'C5:.5 G4 D5 G4 Eb5 G4 D5 G4 |', times=4, e=-.10); p.line('koto', 60, 'C5:1 G4 D5 G4 | C5:4 |', e=-.06)
    return p


def hanagasumi():
    """a street under blossom with nowhere to be: strings that hardly move, a bass that steps twice in a bar, and a bamboo flute over the roofs"""
    p = Sheet('hanagasumi', 71, wet=1.1, mix=dict(soko=12.5, pb=-8, kasumi=11, v2=2, va=2, vn=.5, vc=-1.5, hn=-1, shaku=1, taiko=-1, chin=10)).key('G')
    A1 = 'D5:1.5 G5:.5 A5:2~ | B5:2.5 A5:.5 G5:1 | E5:3 G5:1 | D5:4~, | E5:1.5 G5:.5 A5:2~ | B5:1.5 D6:.5 B5:1 A5 | A5:2.5 G5:.5 E5:1 | A5:4~, |'
    A2 = 'D5:1.5 G5:.5 A5:2~ | B5:2.5 D6:.5 B5:1 | E6:3~ D6:1 | B5:4~, | C6:1.5 B5:.5 A5:1 G5 | E5:1.5 G5:.5 A5:2, | B5:1.5 A5:.5 G5:1 E5 | G5:4~, |'
    B = 'G5:3 A5:.5 B5 | A5:2 F#5:1 D5, | F#5:3 G5:.5 A5 | G5:2 E5:2, | C6:3 B5:.5 A5 | B5:2 A5:1 F#5, | G5:1 A5 B5 D6 | A5:4, |'
    h1, h2, hb = 'GM9 | GM9 | Em9 | Em9 | CM9 | CM9 | Am9 | D9sus4', 'GM9 | GM7/F# | Em9 | Em7/D | CM9 | Bm7 | Am7:2 D7sus4:2 | G', 'CM7 | D/C | Bm7 | Em7 | Am7 | Bm7 | CM9 | Dsus4:2 D:2'
    p.chords(0, ' | '.join(['GM9 | CM7/G | GM9 | D9sus4', h1, h2, hb, 'GM9 | CM7/G | GM9 | D9sus4', h1, h2, 'GM9 | CM7/G | GM9 | G | G']))
    p.force((0, .42), (4, .50), (12, .56), (20, .62), (27.8, .60), (28, .48), (32, .58), (40, .68), (47.5, .60), (48, .48), (52, .30)); p.pace((0, .97), (4, 1.), (27, 1.), (27.9, .94), (28, 1.), (47, 1.), (50, .92), (52, .78))
    # the steps, and the strings that hardly move
    p.bass('soko', 0, 51, e=.10, beat='2', lo=30); p.bass('pb', 0, 51, e=-.06, beat='2', lo=30); p.drums('taiko', 0, 48, 'o...', e=-.20, grid=.5)
    p.pad('vn v2 va vc', 0, 52, e=-.06, seats=[(69, 82), (62, 75), (55, 68), (47, 60)], rebow=2); p.pad('kasumi kasumi kasumi', 0, 52, e=.0, seats=[(67, 79), (59, 71), (52, 64)], rebow=4)
    p.arp('koto', 0, 48, '0 2 3 4 5 4 3 2', .5, 50, e=-.08, ring=1.8, hi=84); p.hit('chin', 0, -.16); p.hit('chin', p.b(28), -.16)
    # over the roofs
    p.line('shaku', 4, A1, e=.20); p.line('shaku', 12, A2, e=.20); p.line('fl', 12, A2, e=-.02)
    p.line('vc', 12, 'B3:2 D4 | B3:3 A3:1 | G3:2 B3 | D4:3 B3:1 | E4:2 D4 | D4:2 A3 | C4:2 C4 | B3:4, |', e=.02, take=8)
    # the whole street
    p.line('vn', 20, B, e=.14, take=8); p.line('fl', 20, B, e=.0); p.line('hn', 20, 'E4:4 | F#4:3 D4:1 | D4:4 | B3:4 | C4:3 E4:1 | F#4:2 D4 | E4:4 | G4:2 F#4, |', e=.04); p.line('vc', 20, 'C3:2 G3 | F#3:4 | B3:2 F#3 | E3:2 B3 | A3:2 E3 | B3:4 | C4:2 G3 | A3:4, |', e=.02, take=8); p.sweep('koto', p.b(19) + 2.6, 1.3, 62, 86, e=.06, scale={7, 9, 11, 2, 4})
    p.line('koto', 28, '-:2 D5:.5 G5 A5 B5 | D6:1.5 B5:.5 A5:2~ | -:2 D5:.5 E5 G5 A5 | B5:1 A5 D5:2~ |', e=.14); p.line('shaku', 30, '-:1 B5:2^ A5:.5 G5 | A5:3~, -:1 |', e=.12)
    p.line('vn fl', 32, A1, e=.10, take=8); p.line('hn', 32, 'D4:4 | G4:3 E4:1 | B3:4 | G4:4 | E4:3 G4:1 | G4:2 E4 | C4:3 E4:1 | G4:2 E4, |', e=.02); p.line('shaku', 35, '-:1.5 B5:.5^ A5:1 G5 | -:4 | -:4 | -:4 | -:1 E5:.5 G5 A5:1 C6, |', e=.08)
    p.line('vn', 40, A2, e=.16, take=8); p.line('shaku', 40, A2, e=.16); p.line('fl', 40, A2, up=12, e=-.14); p.line('hn', 40, 'B3:2 D4 | D4:3 B3:1 | G4:4 | D4:4 | E4:2 G4 | F#4:2 D4 | E4:2 C4 | B3:4, |', e=.04); p.line('vc', 40, 'G3:2 D4 | F#3:2 D4 | E3:2 B3 | D3:2 B3 | C4:2 E4 | B3:2 D4 | A3:2 A3 | G3:4, |', e=.02, take=8); p.sweep('koto', p.b(39) + 2.6, 1.3, 62, 86, e=.06, scale={7, 9, 11, 2, 4})
    # and round the corner
    p.line('shaku', 48, '-:1 D5:1 G5:.5 A5 B5:1 | A5:4~ | -:1 B5:1.5^ A5:.5 G5:1 | G5:4~, |', e=.16); p.line('koto', 48, 'G4:.5 D5 A5:1 B5:2~ | G4:.5 E5 G5:1 B5:2 | G4:.5 D5 A5:1 D6:2~ | G4:.5 D5 G5 A5 B5:2 | G5:4 |', e=.06)
    return p


def yamaji():
    """up into the mountains: two strokes of the great drum and the valley that answers, a flute with much breath in it, and rock on both sides"""
    p = Sheet('yamaji', 78, wet=1.2, open=True, mix=dict(cb=-9.5, ct=-4.5, doon=-.5, fl=-1, hn=-2.5, kasumi=9, koto=2, myaku=17.5, odaiko=-5, shaku=-.5, taiko=-4.5, tp=-6.5, v2=-4, va=-3, vc=-1, vn=-4)).key('D', True)
    A1 = 'D5:3^ C5:.5 D5 | F5:2 D5:1 C5 | A4:4~ | A4:2, -:1 C5:.5 D5 | G5:3^ F5:.5 G5 | A5:2 G5:1 F5 | D5:4~ | D5:3, -:1 |'
    A2 = 'D5:3^ C5:.5 D5 | F5:2 G5:1 A5 | C6:3~ A5:1 | G5:3, -:.5 A5:.5 | D6:2.5^ C6:.5 A5:1 | G5:2 F5:1 G5 | A5:4~ | A5:2, -:2 |'
    B = 'C5:1.5 F5:.5 G5:2 | A5:1 C6:3, | Bb5:2 A5:1 G5 | A5:4, | D6:2 C6:1 A5 | G5:1 A5 F5 D5, | E5:2 G5 | A5:4, |'
    h1, h2, hb = 'Dm | Bb/D | Dm | D5 | C/D | F/D | Dm | D5', 'Dm | Bb | F/A | C | BbM7 | Gm7 | A7sus4 | A7sus4', 'F | F/A | Bb | F/A | BbM7 | Dm/A | C | Asus4:2 A:2'
    p.chords(0, ' | '.join(['D5 | D5 | D5 | D5', h1, h2, hb, 'D5 | D5 | D5 | D5', h1.replace('F/D | Dm | D5', 'F/D | A7sus4 | A7sus4'), hb, 'Dm | Bb/D | D5 | D5 | D5']))
    p.force((0, .50), (4, .54), (12, .60), (20, .68), (28, .66), (32, .68), (40, .78), (47.8, .80), (48, .58), (51, .42), (53, .30)); p.pace((0, 1.), (48, 1.), (50, .95), (53, .82))
    # two strokes, and the valley
    p.drums('doon', 0, 4, 'x.......', e=-.04, grid=.5); p.drums('doon', 4, 51, 'X.......', e=.02, grid=.5); p.drums('odaiko', 0, 51, '..X...o.|..X..o..', e=.02, grid=.5); p.drums('taiko', 4, 28, '....x..x|....x.xx', e=-.10, grid=.5); p.bass('myaku', 0, 51, e=.0, beat='1 .5 .5', lo=26); p.play('ct', p.b(0), 15.8, 50, .08); p.play('ct', p.b(28), 15.8, 50, -.02)
    p.pad('kasumi kasumi kasumi', 0, 52, e=.0, seats=[(64, 76), (57, 69), (50, 62)], rebow=4); p.pad('v2 va vc', 12, 52, e=-.14, seats=[(62, 74), (55, 67), (48, 60)], rebow=2); p.line('koto', 0, 'D3:2 A3:1 D4 | D4:4 | D3:2 A3:1 C4 | C4:4 |', times=3, e=.12)
    # somebody up there is playing
    p.line('shaku', 4, A1 + ' ' + A2, e=.24); p.line('hn', 12, A2, up=-12, e=.06); p.line('koto', 12, 'D4:.5 A4 C5 D5 A4:2 |', times=8, e=-.06); p.drums('shime', 12, 28, 'x.....xx', e=-.22, grid=.5)
    # above the trees
    p.line('vn', 20, B, e=.12); p.line('va', 20, B, up=-12, e=.06, take=8); p.line('hn', 20, 'A4:4 | C5:3 A4:1 | D5:2 Bb4 | C5:4 | F4:2 A4 | F4:4 | G4:2 C5 | D5:2 C#5, |', e=.06); p.line('fl', 21, '-:2 A5:.5 C6 F6:1~ | F6:2 D6:2, | -:4 | -:1 F6:1.5 E6:.5 D6:1, | -:4 | -:1 C6:.5 D6 E6:1 G6 | E6:2 C#6:2, |', e=.04); p.bass('cb', 20, 28, e=-.10); p.line('koto', 20, 'F4:.5 C5 F5 C5 A4:2 |', times=8, e=-.10)
    p.drums('taiko', 28, 32, 'X.xx..x.X..x.xxx', e=.0, grid=.5); p.drums('oke', 28, 32, '..x..xx...x.xx.x', e=-.06, grid=.5); p.line('shaku', 28, '-:1 D5:1^ F5:.5 G5 A5:1~ | A5:3~, -:1 | -:1 C6:1.5^ A5:.5 G5:1 | A5:4~, |', e=.24)
    p.line('shaku', 32, A1.replace('D5:4~ | D5:3, -:1', 'E5:4~ | G5:2 E5:2,'), e=.22); p.line('vn', 32, A1.replace('D5:4~ | D5:3, -:1', 'E5:4~ | G5:2 E5:2,'), e=.08, take=8); p.line('hn', 32, 'F4:4 | F4:3 G4:1 | A4:4 | F4:4 | E4:4 | F4:2 A4 | A4:4 | G4:2 A4, |', e=.06); p.line('koto', 32, 'D4:.5 A4 C5 D5 A4:2 |', times=8, e=-.06); p.drums('taiko', 32, 48, 'x..x..x.x..x.xxx', e=-.08, grid=.5); p.drums('shime', 32, 48, 'x.o.x.xx', e=-.20, grid=.5)
    p.line('vn', 40, B, e=.16); p.line('v2', 40, B, up=-12, e=.10, take=8); p.line('tp', 40, B, up=-12, e=-.10); p.line('hn', 40, 'A4:4 | C5:3 A4:1 | D5:2 Bb4 | C5:4 | F4:2 A4 | F4:4 | G4:2 C5 | D5:2 C#5, |', e=.10); p.line('shaku', 41, '-:2 A5:.5^ C6 F6:1~ | F6:2 D6:2, | -:4 | -:1 F6:1.5 E6:.5 D6:1, | -:4 | -:1 C6:.5 D6 E6:1 G6 | E6:2 C#6:2, |', e=.10); p.bass('cb', 40, 48, e=-.08); p.drums('odaiko', 40, 48, 'X.....X.', e=-.06, grid=.5); p.swell('swell', p.b(40), -.20)
    p.line('shaku', 48, 'D5:3^ C5:.5 D5 | F5:2 G5:1 A5 | D5:4~ | D5:3, -:1 |', e=.22); p.line('koto', 48, 'D4:.5 A4 C5 D5 A4:2 |', times=3, e=-.06); p.line('koto', 51, 'D3:1 A3 D4:2 | D4:4 |', e=.0)
    return p


def yoji():
    """the road at night. Hardly anything moves but one's own pulse, and a flute that might be a long way off, until the clouds part"""
    p = Sheet('yoji', 70, wet=1.35, open=True, mix=dict(doon=2, odaiko=-4, taiko=-4, myaku=18, fl=-2.5, fue=3, kasumi=12, koto=4, ro=-1, shaku=-1, shime=7, v2=2.5, va=2.5, vc=-1.5)).key('A', True)
    A1 = 'E5:3~ F5:.5 E5 | D5:1 Bb4:.5 A4:2.5~, | -:2 A4:1 D5 | E5:4~, | A5:2.5~ F5:.5 E5:1 | D5:1 E5 F5:2 | E5:4~ | E5:2, -:2 |'
    A2 = 'E5:3~ F5:.5 E5 | D5:1 Bb4:.5 A4:2.5~, | -:2 D5:1 E5 | F5:4~, | A5:2.5~ Bb5:.5 A5:1 | F5:1 E5 D5 Bb4 | A4:4~ | A4:3, -:1 |'
    B = 'C6:3 B5:.5 A5 | B5:2 G5:1 D5, | E5:4~ | E5:2 A5:1 B5 | C6:2.5 D6:.5 E6:1 | D6:2 B5:1 G5, | B5:4 | A5:2 B5, |'
    h1, h2, hb = 'A5 | Bb/A | A5 | Am | Dm/A | Bb/A | Am | A5', 'Am | Bb/A | Am | F | F/A | Gm/Bb:2 Bb:2 | A5 | A5', 'F | G | Am | Am7/G | F | G | Em7 | E7sus4'
    p.chords(0, ' | '.join(['A5 | A5 | A5 | A5', h1, h2, hb, 'A5 | Bb/A | A5 | A5', h2, 'A5 | Bb/A | A5 | A5']))
    p.force((0, .42), (4, .46), (12, .52), (20, .64), (26.5, .66), (28, .46), (32, .52), (40, .44), (44, .26)); p.pace((0, .96), (4, 1.), (20, 1.03), (27.6, .96), (28, 1.), (40, .96), (44, .78))
    p.bass('myaku', 0, 42, e=.02, beat='.5', lo=27); p.drums('doon', 0, 42, 'x...............|................', e=-.02, grid=.5); p.drums('odaiko', 1, 42, '........|......o.', e=-.10, grid=.5)
    p.pad('kasumi kasumi kasumi', 0, 44, e=.02, seats=[(67, 79), (60, 72), (52, 64)], rebow=4); p.pad('vt', 0, 20, e=-.16, seats=[(76, 88)], rebow=4); p.pad('v2 va vc', 12, 44, e=-.16, seats=[(62, 74), (55, 67), (48, 60)], rebow=2)
    p.line('koto', 0, '-:4 | A3:.5 E4 A4:3 | -:4 | A3:.5 E4 B4:3~ |', e=.10)
    p.line('fue', 4, A1, e=.20); p.line('koto', 5, '-:3 E4:.5 Bb4 | -:4 | -:2.5 E5:.5 A4:1 | -:4 | -:2 D4:.5 F4 Bb4:1~ | -:4 | -:1 E4:.5 A4 E5:2~ |', e=.08); p.play('ro', p.b(6) + 1., 3, 62, .10)
    p.line('fue', 12, A2, e=.18); p.line('shaku', 12, A2, up=-12, e=.10); p.line('koto', 12, 'A3:.5 E4 A4 B4 E5 B4 A4 E4 |', times=8, e=-.08); p.drums('shime', 12, 28, 'o...o.o.', e=-.26, grid=.5)
    # the clouds part
    p.line('vn', 20, B, e=.14); p.line('fue fl', 20, B, e=.10); p.line('vc', 20, 'F3:2 C4 | D4:2 B3 | C4:4 | B3:4 | A3:2 C4 | B3:2 D4 | G3:4 | A3:2 B3, |', e=.04, take=8); p.line('hn', 20, 'A4:4 | G4:3 D4:1 | E4:4 | G4:4 | A4:4 | B4:2 G4 | G4:4 | E4:4, |', e=.04); p.arp('koto', 20, 28, '2 3 4 5 4 3 4 5', .5, 45, e=-.08, hi=80); p.drums('doon', 20, 28, 'x.......', e=-.02, grid=.5); p.drums('taiko', 20, 28, 'x...x..x', e=-.12, grid=.5)
    p.line('shaku', 28, '-:1 A4:1^ D5:.5 E5:1.5~ | F5:1.5 E5:.5 D5:2, | -:1 A5:1.5^ F5:.5 E5:1 | E5:4~, |', e=.26)
    p.line('fue', 32, A2, e=.20); p.line('vn', 32, A2, up=-12, e=.02, take=8); p.line('koto', 32, 'A3:.5 E4 A4 B4 E5 B4 A4 E4 |', times=8, e=-.08); p.drums('shime', 32, 40, 'o...o.o.', e=-.26, grid=.5)
    p.line('fue', 40, 'E5:3~ F5:.5 E5 | D5:1 Bb4:.5 A4:2.5~ | A4:4~ | A4:2, -:2 |', e=.14); p.line('koto', 41, '-:3 E4:.5 Bb4 | A3:.5 E4 A4:3 | A4:4 |', e=.06)
    return p


def oji():
    """the great street at noon. One bar that comes round and round, hands and strings and sticks in it, and over the heads of everybody a flute"""
    p = Sheet('oji', 108, wet=.95, mix=dict(chin=5.5, fl=-4, fue=1, hn=-1.5, hyo=6, kasumi=11, koto=-1, odaiko=-5, pa=-3.5, pc=-7, shaku=.5, soko=10, taiko=-6.5, vc=-1.5, vn=-2.5)).key('D')
    A1 = 'A5:3^ B5:.5 A5 | F#5:1.5 E5:.5 F#5:2, | A5:1 B5 D6:2~ | B5:1 A5:3~, | A5:3^ B5:.5 A5 | F#5:1.5 E5:.5 D5:2, | E5:1 F#5 A5 F#5 | E5:4~, |'
    A2 = 'D6:3^ E6:.5 D6 | B5:1.5 A5:.5 B5:2, | A5:1 B5 D6 E6 | F#6:4~, | E6:1.5 D6:.5 B5:2 | A5:1.5 F#5:.5 A5:2, | B5:1 A5 F#5 E5 | D5:4~, |'
    B = 'B5:2 A5:1 G5 | A5:2 E5, | F#5:3 A5:1 | B5:4, | G5:1.5 A5:.5 B5:1 D6 | C#6:2 A5, | B5:1 D6 E6 D6 | E6:4, |'
    h1, h2, hb = 'Dsus2 | D | Bm7/D | D | Dsus2 | D | Em7/D | Asus4/D', 'G/D | G/D | Bm7/D | D | Em7/D | D | G/D:2 A/D:2 | D', 'G | A/G | F#m7 | Bm7 | Em7 | F#m7 | G | Asus4:2 A:2'
    p.chords(0, ' | '.join(['D5 | D5 | D5 | D5', h1, h2, hb, 'D5 | D5 | D5 | D5', h1, h2, hb, 'G/D | G/D | Dsus2 | D | D']))
    p.force((0, .50), (4, .54), (12, .60), (20, .64), (28, .58), (32, .60), (40, .68), (48, .74), (55.8, .74), (56, .58), (60, .44)); p.pace((0, 1.), (57, 1.), (60, .9))
    # the bar that comes round
    R = 'D4:.5 A4 D5:.25 E5 D5:.5 A4 B4:.25 A4 F#4:.5 A4 |'; Q = 'D4:.5 A4 D5:.25 E5 F#5:.5 E5:.5 D5:.25 B4 A4:.5 B4 |'
    p.line('koto', 0, R + ' ' + R + ' ' + R + ' ' + Q, times=5, e=.02); p.line('koto', 28, R + ' ' + R + ' ' + R + ' ' + Q, times=5, e=.02); p.line('koto', 20, 'G4:.5 B4 D5:.25 E5 D5:.5 B4 D5:.25 B4 A4:.5 B4 | G4:.5 A4 C#5:.25 E5 C#5:.5 A4 C#5:.25 B4 A4:.5 E4 | F#4:.5 A4 C#5:.25 E5 C#5:.5 A4 C#5:.25 B4 A4:.5 C#5 | B3:.5 F#4 B4:.25 D5 B4:.5 F#4 B4:.25 A4 F#4:.5 B4 |', times=2, e=-.02); p.line('koto', 48, 'G4:.5 B4 D5:.25 E5 D5:.5 B4 D5:.25 B4 A4:.5 B4 | G4:.5 A4 C#5:.25 E5 C#5:.5 A4 C#5:.25 B4 A4:.5 E4 | F#4:.5 A4 C#5:.25 E5 C#5:.5 A4 C#5:.25 B4 A4:.5 C#5 | B3:.5 F#4 B4:.25 D5 B4:.5 F#4 B4:.25 A4 F#4:.5 B4 |', times=2, e=.0); p.line('koto', 56, R + ' ' + R + ' D4:.5 A4 D5:3 | D4:.5 A4 D5 E5 F#5:2 |', e=-.02)
    p.bass('soko', 0, 59, e=.08, beat='1.5 .5 -.5 1.5', lo=33); p.pad('pa pc', 2, 56, e=-.10, seats=[(57, 69), (50, 62)], beat='-.5 .25 .25 .5 .5 -.5 .25 .25 .5 .5'); p.drums('odaiko', 0, 58, '....X.....o.....', e=-.02); p.drums('oke', 2, 58, 'x..xo.x.x..xo.xo', e=-.14); p.drums('shime', 4, 58, 'x.oox.oox.ooxxoo', e=-.22); p.drums('hyo', 4, 56, '........x.......|........x...x...', e=-.20)
    p.pad('kasumi kasumi kasumi', 4, 60, e=-.06, seats=[(66, 78), (59, 71), (52, 64)], rebow=4)
    # over the heads of everybody
    p.line('fue fl', 4, A1 + ' ' + A2, e=.20); p.pad('v2 va', 12, 20, e=-.12, seats=[(66, 78), (59, 71)], rebow=2)
    p.line('shaku', 20, B, e=.18); p.line('vn', 20, B, e=.06); p.pad('v2 va vc', 20, 28, e=-.12, seats=[(64, 76), (57, 69), (50, 62)], rebow=2); p.line('fl', 23, '-:2 F#5:.5 B5 D6 E6 | D6:2~, -:2 | -:4 | -:4 | -:2 A5:.5 C#6 E6 F#6 |', e=.04)
    p.drums('taiko', 28, 32, 'X..xX.x.X.xxX.xx', e=-.04); p.drums('chin', 28, 32, 'x...............', e=-.06); p.line('koto', 30, '-:2 A5:.25 F#5 E5 D5 B4 A4 F#4 E4 |', e=.10)
    p.line('fue fl', 32, A1 + ' ' + A2, e=.20); p.line('vn', 40, A2, up=-12, e=.10, take=8); p.pad('v2 va vc', 32, 48, e=-.12, seats=[(64, 76), (57, 69), (50, 62)], rebow=2); p.line('hn', 40, 'B4:4 | D5:2 B4 | F#4:2 B4 | A4:4 | G4:2 B4 | A4:4 | B4:2 C#5 | A4:4, |', e=.0); p.drums('taiko', 40, 56, 'x..xx...x..xx.x.', e=-.12)
    p.line('vn', 48, B, e=.14); p.line('shaku', 48, B, e=.12); p.line('fue', 48, 'D6:4~ | C#6:4 | C#6:3 E6:1 | D6:4~, | B5:2 D6 | E6:4~ | D6:2 G6:1 F#6 | E6:4, |', e=.10); p.pad('v2 va vc', 48, 56, e=-.08, seats=[(64, 76), (57, 69), (50, 62)], rebow=2); p.line('hn', 48, 'D4:2 G4 | E4:3 C#4:1 | C#4:2 E4 | D4:4 | B3:2 E4 | C#4:4 | D4:2 G4 | E4:4, |', e=.02)
    p.line('fue fl', 56, 'D6:3^ E6:.5 D6 | B5:1.5 A5:.5 B5:2~ | A5:4~ | A5:3, -:1 |', e=.14)
    return p


def yoimachi():
    """the town after dark: a few strings, a long way apart, the lamps behind paper, and a flute from an upper window"""
    p = Sheet('yoimachi', 60, wet=1.25, mix=dict(chin=8, fue=5, kasumi=12.5, koto=6, odaiko=-4, oke=5, shaku=1, soko=12, v2=2.5, va=3, vc=.5, vn=1.5)).key('D')
    A1 = 'E5:3~ F#5:.5 E5 | B4:4~, | -:1 D5:.5 E5 F#5:2~ | E5:4~, | A5:3~ B5:.5 A5 | F#5:1 E5:3~, | D5:1.5 E5:.5 B4:2 | A4:4~, |'
    A2 = 'E5:3~ F#5:.5 E5 | B4:4~, | -:1 D5:.5 E5 F#5:1 A5 | B5:4~, | D6:2.5~ B5:.5 A5:1 | F#5:1 E5:3~, | F#5:1.5 E5:.5 D5:1 B4 | A4:4~, |'
    B = 'D6:3~ B5:1 | A5:4, | B5:1.5 A5:.5 F#5:2 | E5:4, | F#5:2 A5:1 B5 | D6:2 E6, | B5:4~ | A5:4, |'
    h1, h2, hb = 'Asus2 | Asus2 | Bm7/A | Asus2 | D/A | Asus2 | G6/A | Asus2', 'Asus2 | Bm7 | DM9 | G6 | GM7 | F#m7 | Em7 | Asus2', 'GM7 | D/F# | Em7 | Asus4 | Bm7 | GM7 | Em7 | A7sus4'
    p.chords(0, ' | '.join(['Asus2 | Asus2 | Asus2 | Asus2', h1, h2, hb, h2, 'Asus2 | G6/A | Asus2 | Asus2']))
    p.force((0, .42), (4, .46), (12, .50), (20, .56), (28, .52), (36, .42), (40, .28)); p.pace((0, .97), (3, 1.), (27.6, .95), (28, 1.), (36, .96), (40, .78))
    K = 'A3:.5 E4 A4:1 -:1 B4:.5 E5 | A3:.5 E4 A4:1 -:.5 D5:.5 B4:1 | A3:.5 E4 A4:1 -:1 E5:.5 B4 | A3:.5 E4 B4:1 -:2 |'
    p.line('koto', 0, K, times=3, e=.18); p.arp('koto', 12, 36, '0 2 3 . . 4 5 .', .5, 45, e=.02, ring=2.4, hi=80); p.line('koto', 36, K.split('|')[0] + '| G3:.5 D4 B4:1 -:2 | A3:.5 E4 A4:1 B4:.5 E5:1.5~ | A4:4 |', e=.04)
    p.pad('kasumi kasumi kasumi', 0, 40, e=.02, seats=[(67, 79), (59, 71), (52, 64)], rebow=4); p.drums('odaiko', 0, 37, 'o.......', e=-.10, grid=.5); p.drums('oke', 4, 36, '......o.|...o....', e=-.24, grid=.5); [p.hit('chin', p.b(b), -.14) for b in (0, 12, 20, 28, 36)]
    p.line('fue', 4, A1, e=.02); p.line('fl', 12, A2, e=.10); p.line('fue', 12, A2, e=.06); p.bass('soko', 12, 38, e=-.02, beat='4', lo=31); p.pad('v2 va vc', 12, 40, e=-.12, seats=[(64, 76), (57, 69), (50, 62)], rebow=2)
    p.line('vn', 20, B, e=.08, take=8); p.line('shaku', 20, B, up=-12, e=.14); p.line('vc', 20, 'B3:2 D4 | D4:2 A3 | G3:2 B3 | D4:4 | D4:2 B3 | B3:2 D4 | G3:4 | G3:2 A3, |', e=.02, take=8); p.line('fue', 23, '-:2 A5:.5 B5 D6:1 | -:4 | -:4 | -:1 D6:.5 E6 F#6:2~ | E6:4~, |', e=.04)
    p.line('fue fl', 28, A2, e=.12); p.line('vn', 28, A2, up=-12, e=.04, take=8); p.line('shaku', 29, '-:2 A4:.5 B4 D5:1 | -:4 | -:1 G4:.5 B4 D5:2~ | -:4 | -:2 A4:1 C#5, |', e=.08)
    p.line('fue', 36, 'E5:3~ F#5:.5 E5 | B4:4~, | E5:4~ | E5:3, -:1 |', e=.12)
    return p


def honmaru():
    """before the great keep: a drum in a wide court, horns that take their time, and everything that was ever built here behind them"""
    p = Sheet('honmaru', 68, wet=1.15, mix=dict(cb=-8.5, chin=8, doon=-2, fl=-0.5, fue=2, hn=-3, kasumi=9, koto=2, myaku=17.5, odaiko=-3.5, shaku=1, taiko=-4.5, tp=-7.5, v2=-5, va=-0.5, vc=-3.5, vn=-4)).key('G', True)
    A1 = 'D5:2.5 G5:.5 A5:1 | Bb5:2 A5:1 G5 | F5:3 D5:1 | D5:4~, | Eb5:2.5 G5:.5 F5:1 | D5:2 C5:1 D5 | G5:4~ | G5:3, -:1 |'
    A2 = 'D5:2.5 G5:.5 A5:1 | Bb5:2 C6:1 D6 | C6:3 A5:1 | A5:4~, | Bb5:2.5 A5:.5 G5:1 | F5:2 D5:1 F5 | G5:4~ | G5:3, -:1 |'
    B = 'F5:1 Bb5 C6 D6 | F6:3 D6:1, | Eb6:2 D6:1 C6 | D6:4, | G5:1 Bb5 C6 D6 | C6:2 A5:2, | Bb5:2 A5:1 G5 | A5:4, |'
    h1, h2, hb = 'Gm | EbM7 | F | Bb/D | Cm7 | Gm/D | EbM7 | Cm9', 'Gm | Gm/Bb | F/A | Dm7 | EbM7 | Bb/D | Cm7 | Gm', 'Bb | Bb/D | EbM7 | Gm | EbM7 | F | Cm7 | Dsus4:2 D:2'
    p.chords(0, ' | '.join(['G5 | G5 | G5 | G5', h1, h2, hb, 'Gm | F/G | Gm | Dsus4', h2, hb, 'Gm | Eb/G | G5 | G5']))
    p.force((0, .58), (4, .55), (12, .60), (20, .70), (27.8, .70), (28, .46), (32, .64), (40, .80), (47.8, .80), (48, .54), (52, .28)); p.pace((0, 1.), (27, 1.), (28, .95), (32, 1.), (47, 1.), (48, .96), (51.5, .78))
    # the court
    p.drums('doon', 0, 12, 'x.......|........', e=-.06, grid=.5); p.drums('doon', 12, 50, 'X.......|........', e=.02, grid=.5); p.drums('odaiko', 0, 50, '..o...x.|x...o...', e=-.04, grid=.5); p.bass('myaku', 0, 51, e=-.02, beat='.5', lo=27); p.drums('taiko', 20, 28, 'x...x.xx', e=-.12, grid=.5)
    p.pad('kasumi kasumi kasumi', 0, 52, e=.0, seats=[(67, 79), (59, 71), (52, 64)], rebow=4); p.pad('v2 va vc', 1, 52, e=-.06, seats=[(62, 74), (55, 67), (48, 60)], rebow=2)
    p.line('koto', 0, 'G3:.5 D4 G4:3 | -:4 | G3:.5 D4 A4:3 | D4:.5 G4 A4 D5:2.5 |', e=.20); p.line('koto', 4, 'G4:.5 D5 G5 D5 -:2 |', times=1, e=-.06); p.arp('koto', 5, 28, '0 2 3 . 4 3 . .', .5, 50, e=-.06, ring=2., hi=82)
    # those who keep it
    p.line('hn', 4, A1, up=-12, e=.02); p.line('shaku', 4, A1, e=.0); p.line('vn', 12, A2, e=.10, take=8); p.line('hn', 12, A2, up=-12, e=.10); p.line('fl', 12, A2, e=.0); p.line('vc', 12, 'G3:3 A3:1 | D4:4 | C4:3 A3:1 | A3:4 | G3:3 Bb3:1 | D4:4 | C4:2 G3 | G3:4, |', e=.04, take=8)
    p.line('vn', 20, B, e=.14); p.line('v2', 20, B, up=-12, e=.06, take=8); p.line('tp', 20, B, up=-12, e=-.06); p.line('hn', 20, 'D4:2 F4 | F4:4 | G4:2 Eb4 | D4:4 | G4:2 Bb4 | A4:2 F4 | G4:4 | G4:2 F#4, |', e=.10); p.bass('cb', 20, 28, e=-.10); p.line('fue', 21, '-:2 Bb5:.5 C6 D6:1~ | Eb6:4 | -:1 D6:.5 F6 G6:2, | -:4 | -:2 F6:1 C6 | D6:4~ | D6:4, |', e=.02); p.swell('swell', p.b(20), -.16); p.hit('chin', p.b(28), -.06)
    # one flute in an empty court
    p.line('shaku', 28, '-:1 D5:1^ F5:.5 G5 A5:1~ | C6:1.5 A5:.5 G5:2, | -:1 Bb5:1.5^ A5:.5 G5:1 | A5:4~, |', e=.24); p.line('koto', 28, 'G3:.5 D4 G4 Bb4 D5:2 | F3:.5 C4 F4 A4 C5:2 | G3:.5 D4 G4 Bb4 D5:2 | D4:.5 A4 D5 G5 A5:2 |', e=.04)
    p.line('shaku', 32, A2, e=.18); p.line('vn', 32, A2, e=.10, take=8); p.line('hn', 32, 'Bb3:4 | D4:3 F4:1 | A4:4 | F4:4 | G4:3 Bb4:1 | F4:4 | Eb4:2 C4 | D4:4, |', e=.08); p.arp('koto', 32, 48, '0 2 3 . 4 3 . .', .5, 50, e=-.06, ring=2., hi=82); p.drums('taiko', 32, 48, 'x...x.xx|x..xx.xx', e=-.10, grid=.5); p.line('fue', 35, '-:2 D6:.5 F6 G6:1 | -:4 | -:2 Bb5:.5 D6 F6:1 | -:4 | -:1 G6:1.5 F6:.5 D6:1, |', e=-.02)
    p.line('vn', 40, B, e=.18); p.line('v2', 40, B, up=-12, e=.10, take=8); p.line('tp', 40, B, up=-12, e=.0); p.line('hn', 40, 'D4:2 F4 | F4:4 | G4:2 Eb4 | D4:4 | G4:2 Bb4 | A4:2 F4 | G4:4 | G4:2 F#4, |', e=.14); p.bass('cb', 40, 48, e=-.06); p.line('fue', 41, '-:2 Bb5:.5 C6 D6:1~ | Eb6:4 | -:1 D6:.5 F6 G6:2, | -:4 | -:2 F6:1 C6 | D6:4~ | D6:4, |', e=.06); p.drums('doon', 41, 48, 'x.......|........', e=-.06, grid=.5); p.swell('swell', p.b(40), -.10)
    p.line('hn', 48, 'D4:2.5 G4:.5 A4:1 | Bb4:2 A4:1 F4 | G4:4~ | G4:3, -:1 |', e=.10); p.line('shaku', 50, '-:1 D5:1 G5:2~ | G5:4 |', e=.08); p.line('koto', 50, 'G3:.5 D4 G4 A4 D5:2 | G4:4 |', e=.04); p.hit('chin', p.b(51), -.10)
    return p


def chanoka():
    """a bench, a fire under the kettle, and nobody who wants anything: a small tune that goes round on the koto, and a flute that has sat down as well"""
    p = Sheet('chanoka', 80, wet=1.0, mix=dict(chin=8, fl=0.5, kasumi=14.5, koto=2, oke=6, pc=-2.5, shaku=4, soko=14, v2=4, va=4, vc=1, vn=3)).key('F')
    A1 = 'C5:1.5 D5:.5 F5:2 | A5:1 G5 F5:2, | G5:1.5 F5:.5 D5:2 | C5:4, | D5:1.5 F5:.5 G5:2 | A5:1 C6 A5:2, | G5:1 A5:.5 G5 F5:1 D5 | G5:4, |'
    A2 = 'C5:1.5 D5:.5 F5:2 | A5:1 G5 A5:2, | C6:1.5 D6:.5 C6:1 A5 | G5:4, | Bb5:1.5 A5:.5 G5:2 | A5:1 F5 D5:2, | G5:1.5 A5:.5 G5:1 E5 | F5:4, |'
    B = 'D6:2 C6:1 A5 | C6:3, A5:1 | Bb5:2 A5:1 G5 | A5:4, | C5:1 F5 G5 A5 | C6:2 A5, | G5:1.5 A5:.5 Bb5:1 D6 | C6:4, |'
    h1, h2, hb = 'F | Dm7 | BbM7 | F/A | BbM7 | F/A | Gm7 | C7sus4', 'F | Dm7 | Am7 | C | Gm7 | Dm7 | Gm7:2 C7sus4:2 | F', 'BbM7 | F/A | Gm7 | Dm7 | F | Am7 | BbM7 | C7sus4'
    p.chords(0, ' | '.join(['F | BbM7/F | F | C7sus4', h1, h2, hb, h2, 'F | BbM7/F | F | F']))
    p.force((0, .42), (4, .46), (12, .50), (20, .56), (28, .52), (36, .42), (40, .28)); p.pace((0, .97), (3, 1.), (27.5, .95), (28, 1.), (36, .97), (40, .78))
    p.arp('koto', 0, 38, '0 2 3 4 5 4 3 2', .5, 48, e=.02, ring=1.6, hi=82); p.line('koto', 38, 'F3:.5 C4 F4 A4 C5:2 | F4:4 |', e=.0); p.bass('soko', 0, 39, e=-.06, beat='4', lo=33); p.bass('pc', 4, 36, e=-.14, beat='2 -1 1', lo=41); p.drums('oke', 12, 36, '....o...|....o.o.', e=-.26, grid=.5); [p.hit('chin', p.b(b), -.16) for b in (0, 12, 20, 28, 36)]
    p.pad('kasumi kasumi kasumi', 0, 40, e=-.04, seats=[(65, 77), (58, 70), (52, 64)], rebow=4); p.pad('v2 va vc', 12, 40, e=-.14, seats=[(62, 74), (55, 67), (48, 60)], rebow=2)
    p.line('shaku', 4, A1, e=.14); p.line('fl', 12, A2, e=.14); p.line('shaku', 13, '-:2 F4:.5 G4 A4:1 | -:4 | -:2 G4:.5 C5 D5:1 | -:4 | -:2 D5:.5 C5 A4:1 | -:4 | -:1 A4:.5 C5 F5:2, |', e=.04)
    p.line('vn', 20, B, e=.08, take=8); p.line('fl', 20, B, e=.02); p.line('vc', 20, 'D4:2 F4 | C4:4 | Bb3:2 D4 | D4:4 | A3:2 C4 | E4:2 C4 | D4:2 Bb3 | Bb3:4, |', e=.04, take=8)
    p.line('shaku fl', 28, A2, e=.12); p.line('vn', 28, A2, up=-12, e=.02, take=8); p.line('shaku', 36, 'C5:1.5 D5:.5 F5:2 | A5:1 G5 F5:2~ | F5:4~ | F5:3, -:1 |', e=.10)
    return p


def shioji():
    """the harbour looks out: water that lifts three, three and two, a drum on the stones, and strings that lean into the wind"""
    p = Sheet('shioji', 92, wet=1.1, open=True, mix=dict(cb=-8, doon=2, fl=-1.5, fue=2, hn=-2.5, kasumi=9.5, koto=1.5, myaku=18, odaiko=-4, shaku=1, shime=2, taiko=-3.5, v2=-3.5, va=-0.5, vc=0, vn=-3.5)).key('E', True)
    A1 = 'B4:1 E5:3~ | E5:1 F#5 G5 A5 | B5:4~ | B5:2 A5:1 G5, | A5:3 G5:1 | F#5:2 D5, | E5:4~ | E5:3, -:1 |'
    A2 = 'B4:1 E5:3~ | E5:1 F#5 G5 A5 | B5:3 D6:1 | E6:4~, | D6:2 B5:1 A5 | B5:2 G5, | A5:1.5 G5:.5 F#5:2 | E5:4~, |'
    B = 'D5:1 G5 A5 B5 | D6:3 B5:1, | C6:2 B5:1 G5 | B5:4, | E6:2 D6:1 B5 | A5:2 D6, | C6:2 B5:1 A5 | B5:4, |'
    h1, h2, hb = 'Em | Em | G/B | G | D | Bm7 | CM7 | Em', 'Em | CM7 | G | Am7 | G/B | Em7 | D | Em', 'G | Bm7 | CM7 | Em7 | CM7 | D | Am7 | Bsus4:2 B:2'
    p.chords(0, ' | '.join(['Em | Em | CM7 | D', h1, h2, hb, 'Em | Em | CM7 | D', h1, h2, hb, 'Em | CM7 | Em | Em']))
    p.force((0, .46), (4, .54), (12, .60), (20, .68), (27.8, .66), (28, .50), (32, .60), (40, .68), (48, .78), (55.8, .76), (56, .54), (60, .32)); p.pace((0, 1.), (56, 1.), (58, .94), (60, .8))
    # the water
    p.bass('myaku', 0, 59, e=.02, beat='1.5 1.5 1', lo=28); p.drums('doon', 0, 58, 'x.......|........', e=-.04, grid=.5); p.drums('odaiko', 0, 58, '...x..o.|...x..x.', e=-.06, grid=.5); p.drums('taiko', 12, 28, 'x..x..x.|x..x.xx.', e=-.14, grid=.5); p.drums('shime', 12, 28, 'x.oxo.xo', e=-.24, grid=.5)
    p.pad('kasumi kasumi kasumi', 0, 60, e=.0, seats=[(66, 78), (59, 71), (52, 64)], rebow=4); p.pad('v2 va vc', 1, 60, e=-.10, seats=[(62, 74), (55, 67), (48, 60)], rebow=2); p.arp('koto', 0, 58, '0 . . 2 . . 4 3', .5, 50, e=-.02, ring=2., hi=84)
    # the quay
    p.line('fue', 4, A1, e=.06); p.line('shaku', 4, A1, up=-12, e=.06); p.line('vn', 12, A2, e=.12, take=8); p.line('fue', 12, A2, e=.08); p.line('hn', 12, 'B3:4 | E4:3 G4:1 | D4:4 | E4:4 | G4:2 D4 | E4:4 | F#4:2 A4 | G4:4, |', e=.04)
    p.line('vn', 20, B, e=.14); p.line('v2', 20, B, up=-12, e=.06, take=8); p.line('hn', 20, 'B4:2 D5 | F#4:4 | G4:2 E4 | G4:4 | G4:2 E4 | F#4:2 A4 | E4:4 | E4:2 D#4, |', e=.08); p.line('fl', 21, '-:2 F#5:.5 A5 B5:1~ | B5:4, | -:1 E6:.5 D6 B5:2, | -:4 | -:2 F#6:1 D6 | E6:4 | F#6:4, |', e=.04); p.swell('swell', p.b(20), -.16)
    # wind
    p.line('shaku', 28, '-:1 E5:1^ G5:.5 A5 B5:1~ | B5:3~, -:1 | -:1 E6:1.5^ D6:.5 B5:1 | A5:4~, |', e=.24); p.drums('taiko', 28, 32, 'X..x..x.|x..x.xxx', e=-.02, grid=.5)
    p.line('fue', 32, A1, e=.16); p.line('vn', 32, A1, up=-12, e=.08, take=8); p.drums('taiko', 32, 56, 'x..x..x.|x..x.xx.', e=-.12, grid=.5); p.drums('shime', 32, 56, 'x.oxo.xo', e=-.22, grid=.5); p.line('hn', 32, 'G3:4 | B3:3 D4:1 | G4:4 | D4:4 | F#4:4 | D4:2 F#4 | G4:4 | B3:4, |', e=.04)
    p.line('vn', 40, A2, e=.14, take=8); p.line('fue', 40, A2, e=.10); p.line('hn', 40, 'B3:4 | E4:3 G4:1 | D4:4 | E4:4 | G4:2 D4 | E4:4 | F#4:2 A4 | G4:4, |', e=.06); p.line('shaku', 43, '-:1 G5:1^ A5:.5 B5 C6:1 | -:4 | -:1 E5:.5 G5 B5:2, |', e=.10)
    p.line('vn', 48, B, e=.18); p.line('v2', 48, B, up=-12, e=.10, take=8); p.line('hn', 48, 'B4:2 D5 | F#4:4 | G4:2 E4 | G4:4 | G4:2 E4 | F#4:2 A4 | E4:4 | E4:2 D#4, |', e=.12); p.line('fue', 49, '-:2 F#5:.5 A5 B5:1~ | B5:4, | -:1 E6:.5 D6 B5:2, | -:4 | -:2 F#6:1 D6 | E6:4 | F#6:4, |', e=.08); p.bass('cb', 48, 56, e=-.10); p.swell('swell', p.b(48), -.12)
    p.line('fue', 56, 'B4:1 E5:3~ | E5:1 F#5 G5:2 | B5:4~ | B5:3, -:1 |', e=.14); p.line('koto', 58, 'E3:.5 B3 E4 G4 B4:2 | E4:4 |', e=.0)
    return p


# ---------------------------------------------------------------- a few seconds each, for something that has just come true. All begin with the notes of the theme: so do re mi
def dekita():
    """a house stands"""
    p = Sheet('dekita', 138, wet=.9).key('G').force((0, .60), (.5, .80), (1, .70)); p.chords(0, 'Cadd9:1 D:1 G:2 | G')
    M = 'D5:.5 G5 A5 B5 D6:2, |'; p.line('vn', 0, M, e=.06); p.line('fl:12', 0, M, e=-.04); p.line('ob', 0, M, e=-.02); p.line('v2', 0, 'G4:1 F#4 G4:2, |', e=-.02); p.line('hn', 0, 'E4:1 D4 D4:2, |', e=.02); p.line('hn', 0, 'C4:1 A3 B3:2, |', e=.0); p.line('vc', 0, 'C3:1 D3 G3:2, |', e=.04); p.line('cb', 0, 'C2:1 D2 G2:2, |', e=.02)
    p.sweep('koto', .4, 1.6, 50, 86, e=.06, scale={7, 9, 11, 2, 4}); p.hit('timp', 1, -.06, 50); p.hit('timp', 1.5, -.02, 50); p.hit('timp', 2, .06, 43); p.hit('taiko', 2, -.02); p.hit('crash', 2, -.20); p.play('glock', 2, 2, 91, -.04); p.play('glock', 2.5, 2, 95, -.08); p.play('harp', 2, 3, 43, .06); p.play('harp', 2, 3, 79, .04)
    return p


def taisei():
    """a great work is done"""
    p = Sheet('taisei', 100, wet=1.1).key('D').force((0, .62), (1, .76), (2, .86), (3, .98), (4, .80)); p.pace((0, 1.), (2, 1.), (2.9, .84), (3, .9), (4, .8)); p.chords(0, 'D | G:2 A:2 | Bb:2 C:2 | D')
    M = 'A4:1 D5:1.5 E5:.5 F#5:1 | A5:2 G5:1 A5 | D6:2 E6 | F#6:4 |'; p.line('vn', 0, M, e=.04); p.line('v2:-12', 0, M, e=.02); p.line('fl', 0, M, e=-.04); p.line('ob:-12', 1, 'A5:2 G5:1 A5 | D6:2 E6 | F#6:4 |', e=-.06); p.line('tp', 0, 'A4:1 D5:1.5 E5:.5 F#5:1 | D5:2 E5 | F5:2 G5 | A5:4 |', e=-.02); p.line('hn', 0, 'F#4:2 A4 | B4:2 C#5:2 | Bb4 C5 | A4:4 |', e=.02); p.line('hn', 0, 'D4:4 | D4:2 E4 | F4 G4 | F#4:4 |', e=.0)
    p.pad('va vc', 0, 4, e=.0, seats=[(55, 67), (47, 60)]); p.pad('tb tb', 0, 4, e=-.08, seats=[(54, 65), (46, 57)]); p.bass('cb tu', 0, 4, e=.0); p.arp('harp', 0, 3, '0 2 3 4 5 6 7 6', .5, 38, e=.0); p.sweep('harp', p.b(2) + 2, 2, 48, 90, e=.06, scale={0, 2, 4, 5, 7, 9, 10})
    p.roll(p.b(2), 4, 46, -.2, .0); p.roll(p.b(3), 4, 50, .0, -.36); p.hit('timp', 0, .0, 50); p.hit('timp', 3, -.06, 45); p.hit('timp', p.b(1), .0, 43); p.hit('timp', p.b(1) + 2, .0, 45); p.drums('odaiko', 0, 3, 'X.......X.......', e=.0); p.drums('taiko', 0, 3, 'X...x.x.X.x.x.xx', e=-.06); p.hit('odaiko', p.b(3), .06); p.hit('crash', 1, -.16); p.hit('crash', p.b(3), .04); p.hit('gong', p.b(3), -.06); p.play('koto', p.b(3), 5, 62, .10); p.play('koto', p.b(3) + .06, 5, 69, .10); p.play('koto', p.b(3) + .12, 5, 74, .12); p.play('koto', p.b(3) + .18, 5, 81, .12)
    return p


def kippo():
    """better than ever before"""
    p = Sheet('kippo', 144, wet=1.).key('Eb').force((0, .62), (1, .76), (2, .86), (3, .70)); p.chords(0, 'Eb:2 AbM7:2 | Eb/G:1 Ab:1 Bb7sus4:1 Bb7:1 | Eb')
    M = 'Bb4:.5 Eb5 F5 G5 Bb5 C6 Bb5 G5 | Bb5 C6 Eb6 F6 F6:1 D6 | Eb6:4 |'; p.line('vn', 0, M, e=.06); p.line('v2:-12', 0, M, e=.0); p.line('fl', 0, M, e=-.02); p.line('ob:-12', 0, M, e=-.04); p.line('hn', 0, 'G4:2 C5 | Bb4:1 C5 Bb4 Ab4 | G4:1 Bb3:.5 Eb4 F4 G4 Bb4:1 |', e=.02); p.line('tp', 1, 'Eb5:1 Eb5 F5 D5 | Eb5:2 G5 |', e=-.08)
    p.pad('va', 0, 3, e=-.04); p.bass('vc cb', 0, 3, e=.0, beat='1 1 1 1'); p.pad('tb', 1, 3, e=-.12, seats=[(51, 63)]); p.arp('koto', 0, 2, '3 4 5 6 5 4 5 6', .5, 51, e=.04, ring=1.); p.sweep('harp', p.b(1) + 2, 2, 51, 87, e=.06, scale={3, 5, 7, 8, 10, 0, 2})
    p.drums('taiko', 0, 2, 'X..x..x.X.x.xxxx', e=-.06); p.drums('shime', 0, 2, 'x.x.xxx.x.x.xxxx', e=-.10); p.hit('timp', 0, -.04, 51); p.hit('timp', p.b(1) + 2, .0, 46); p.hit('timp', p.b(1) + 3, .0, 46); p.roll(p.b(2), 4, 51, .02, -.36); p.hit('crash', p.b(2), -.04); p.hit('odaiko', p.b(2), .0); [p.play('glock', p.b(2) + .5 * i, 2, m, -.04) for i, m in enumerate((87, 91, 94, 99))]
    return p


def sazukari():
    """something rare is put into one's hands"""
    p = Sheet('sazukari', 108, wet=1.25).key('G').force((0, .40), (1, .52), (2, .40)); p.pace((0, 1.), (1, .96), (2, .8)); p.chords(0, 'Gadd9 | A/G:2 G:2 | G')
    p.arp('harp', 0, 1, '0 2 3 4 5 6 7 8', .5, 43, e=.10); p.arp('koto', 0, 1, '. 3 4 5 6 5 6 7', .5, 55, e=.12, ring=2.4); p.line('fl', 0, 'D5:1 G5:.5 A5 B5:2 | C#6:1.5 E6:.5 D6:2 | D6:4 |', e=.20); p.line('glock', 0, '-:2 B5:.5 D6 G6:1 | A6:2 G6 |', e=.02); p.pad('vt v2 va', 0, 3, e=.04); p.bass('vc cb', 0, 3, e=.04); p.line('hn', 1, 'E4:2 D4 | D4:4 |', e=.0); p.sweep('koto', p.b(1) + 1.2, .9, 55, 86, e=.04, scale={7, 9, 11, 2, 4}); p.play('harp', p.b(1) + 2, 4, 43, .10); p.play('harp', p.b(1) + 2.1, 4, 74, .10); p.play('harp', p.b(1) + 2.2, 4, 83, .10)
    return p


PIECES = dict(nohara=nohara, yamaji=yamaji, yoji=yoji, hanagasumi=hanagasumi, oji=oji, yoimachi=yoimachi, honmaru=honmaru, chanoka=chanoka, shioji=shioji, emaki=emaki, asa=asa, ichi=ichi, sato=sato, yu=yu, yoru=yoru, minato=minato, nanban=nanban, tojin=tojin, korai=korai, haru=haru, natsu=natsu, aki=aki, komori=komori, fuyu=fuyu, takibi=takibi, miya=miya)
CALLS = dict(dekita=dekita, taisei=taisei, kippo=kippo, sazukari=sazukari)


def alone(who): p, lib, tail = alone.what; parts, secs = p.perform(lib, tail, only={who}); return who, O.seated(who, parts[who].out), secs, lib.notes
def together(p, lib, tail):
    """every player practises in a room of their own, eight at a time, and then they meet"""
    alone.what = (p, lib, tail); names = sorted({v['who'] for v in p.ev}); seats, last = {}, 0.
    with multiprocessing.get_context('fork').Pool(8) as pool:
        for who, out, secs, notes in pool.imap_unordered(alone, names): seats[who] = out; lib.notes.update(notes); last = secs
    return dict(sorted(seats.items())), last
def played(p, lib, tail, lufs=-20.):
    [print('  !', w) for w in p.check()]; seats, secs = together(p, lib, tail); y = O.finished(O.staged(seats, p.wet, p.open), lufs)[:int(secs * SR)]; f = int(.55 * tail * SR); y[-f:] *= O.ease(f)[::-1, None]; lib.keep(); return y


def main():
    work, vsco, out = sys.argv[1:4]; lib = O.Library(work, vsco); os.makedirs(os.path.join(out, 'kyoku'), exist_ok=True); names = sys.argv[4:]
    for n in [n for n in PIECES if n in names or not names]:
        t = time.time(); y = played(PIECES[n](), lib, 4.5); secs = len(y) / SR; w, m = os.path.join(work, n + '.wav'), os.path.join(out, 'kyoku', n + '.m4a'); S.write(w, y); subprocess.run(['afconvert', w, m, '-f', 'm4af', '-d', 'aac', '-b', '112000', '-q', '127', '-s', '2'], check=True); os.remove(w)
        far, when = O.leap(y); print(f'{n}: {int(secs // 60)}m{secs % 60:02.0f}s, {O.loudness(y):.1f} LUFS, peak {np.abs(y).max():.2f}, leaps {far:.1f} dB at {when:.0f} s, {os.path.getsize(m) / 1e6:.2f} MB, took {time.time() - t:.0f}s', flush=True)
    if not names or 'calls' in names:      # they are kept in memory by the page, and have to come at once
        bank = []; j = os.path.join(out, 'sound.json'); J = json.load(open(j))
        for n, make in CALLS.items(): y = played(make(), lib, 3.2, -19.); a = max(0, int(np.argmax(np.abs(y).max(1) > .004)) - 200); bank.append((n, y[a:].astype(np.float64), {})); print(f'{n}: {(len(y) - a) / SR:.1f}s, peak {np.abs(y).max():.2f}')
        J['iwai'] = S.pack(work, 'iwai', bank, 112000); os.replace(os.path.join(work, 'iwai.m4a'), os.path.join(out, 'iwai.m4a')); json.dump(J, open(j, 'w'), separators=(',', ':'))


if __name__ == '__main__': main()
