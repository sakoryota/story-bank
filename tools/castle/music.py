# The town's music, written out and played by the orchestra in orchestra.py: makes assets/castle/sound/kyoku/<name>.m4a, and iwai.m4a with the short calls.
#   python music.py <work dir of sound.py> <copy of github.com/sgossner/VSCO-2-CE> <assets/castle/sound> [names … | calls]
import json, os, subprocess, sys, time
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


def hiru():
    """the town at work: plucked strings, a clarinet, a small drum that will not sit still"""
    p = Sheet('hiru', 100, wet=.85).key('F')
    A = "C5:.5 F5' G5 A5' C6:1.5 A5:.5 | G5 A5 C6 A5 G5:1 F5, | D5:.5 F5' G5 A5' G5:1.5 F5:.5 | G5:3, -:1 | C5:.5 F5' G5 A5' C6:1.5 D6:.5 | F6:1 D6:.5 C6 A5:2, | G5:.5 A5 C6 A5 G5:1 E5 | F5:3, -:1 |"
    B = 'A5:2 F5:1 A5 | G5:1.5 F5:.5 E5:2, | F5 D5:1 F5 | E5:1.5 D5:.5 C5:2, | D5:1 F5 Bb5:1.5 A5:.5 | G5:1 C6 A5:2, | B5:1 D6 F6 D6 | C6:2 Bb5:1 G5, |'
    ha, hb = 'F | Dm7 | Bb | C7sus4:2 C:2 | F/A | BbM7 | Gm7:2 C7:2 | F', 'Dm7 | Am7 | BbM7 | F/A | Gm7 | Am7:2 Dm7:2 | G7 | C7sus4:2 C7:2'
    p.force((0, .34), (4, .40), (12, .46), (20, .50), (27, .58), (28, .64), (35, .60), (36, .48), (40, .50), (46, .56), (48, .72), (56, .62), (60, .40)); p.pace((0, 1.), (19.6, 1.), (20, .985), (47, 1.), (47.9, .90), (48, 1.), (58, .97), (59.6, .78))
    p.chords(0, 'F | Bb/F | F | C7sus4 | ' + ha + ' | ' + ha + ' | ' + hb + ' | ' + ha + ' | Dm7 | Bb:2 C:2 | Dm7 | Bb:2 C7sus4:2 | ' + hb.replace('C7sus4:2 C7:2', 'D7sus4:2 D7:2') + ' | G | Em7 | C | D7sus4:2 D:2 | G/B | CM7 | Am7:2 D7:2 | G | CM7/G | G | CM7/G | G69')
    # the bass walks, the violas answer it, somebody taps
    for a, b, e in ((0, 20, 0.), (28, 36, .0), (48, 58, .0)): p.bass('pc pb', a, b, e=.0 + e, beat='1.5 .5 1 1', fifth=True); p.pad('pz pz pa', a, b, e=-.12 + e, beat='-.5 .5', seats=[(69, 81), (62, 74), (57, 69)])
    for a, b in ((20, 28), (40, 48)): p.bass('cb', a, b, e=-.06); p.bass('pc', a, b, e=.0, beat='1 1 1 .5 .5'); p.arp('harp', a, b, '0 2 3 4 5 4 3 2', .5, 41, e=.0)
    p.drums('shime', 2, 20, 'o.xoo.x.o.xoo.xx', e=-.08); p.drums('wood', 4, 20, 'x.......x..x....', e=-.02); p.drums('shime', 28, 48, 'o.xoo.x.o.xoo.xx', e=-.06); p.drums('shime', 48, 57, 'x.xox.x.x.xox.xx', e=-.08); p.drums('oke', 28, 36, 'x.....x.x...x...', e=-.10); p.drums('oke', 48, 57, 'X.....x.x...x.x.', e=-.12); p.drums('tri', 20, 28, '....x.......x...', e=-.04); p.drums('tri', 48, 56, '....x...x...x...', e=-.10)
    p.line('koto', 0, 'C5:.5 F5 G5 A5 C6:1 A5 | D6:.5 C6 A5 F5 G5:1 A5 | C5:.5 F5 G5 A5 C6:1 F6 | C6:.5 A5 G5 F5 G5:1^ C5 |', e=.16); p.line('bs:-12', 0, "F3:1' - C4' - | F3' - D4' - | F3' - C4' - | C4' - Bb3' - |", e=.02)
    p.line('cl', 4, A, e=.18); p.line("bn", 4, "F3:1' - C4' - | D3' - A3' - | Bb3' - F3' - | C4' - C4' C4' | A3' - F3' - | Bb3' - F3' - | G3' - C4' - | F3' C4' F3' - |", e=.0); p.line('koto', 7, '-:2 C6:.25 A5 G5 F5 G5:.5 C5 |', e=.10); p.line('fl', 11, '-:1 C6:.5 D6 F6 G6 A6:1, |', e=.02)
    p.line('ob fl:12', 12, A, e=.10); p.line('cl', 12, 'A4:2 F4 | F4 A4 | D5:3 Bb4:1 | Bb4:2 G4 | C5:3 A4:1 | D5:2 F4 | Bb4 Bb4 | A4:3, -:1 |', e=.0); p.line('koto', 12, 'F5:.5 C5 A4 C5 F5 C5 A5 C5 | D5 A4 F4 A4 D5 A4 F5 A4 | D5 Bb4 F4 Bb4 D5 Bb4 F5 Bb4 | F5 C5 Bb4 C5 E5 C5 G5 C5 | F5 C5 A4 C5 F5 C5 A5 C5 | D5 A4 F4 A4 D5 Bb4 F5 Bb4 | D5 Bb4 G4 Bb4 E5 C5 G4 C5 | F5 C5 A4 C5 F5:2 |', e=.04)
    # violins take a breath
    p.line('vn', 20, B, e=.12); p.line('v2:-12', 20, B, e=.04, take=8); p.pad('va hn', 20, 28, e=-.06, seats=[(57, 69), (50, 62)]); p.line('fl cl:-12', 21, '-:2 C6:.5 E6 D6 C6, | -:4 | -:2 A5:.5 C6 F6 C6, |', e=.04); p.line('vc', 24, 'Bb3:2 D4 | C4 F4 | D4 G4 | E4 E4 |', e=.04); p.roll(p.b(27), 3.9, 43, -.24, -.02)
    # all of them
    p.line('vn', 28, A, e=.10); p.line('v2:-12', 28, A, e=.02, take=8); p.line('ob fl:12', 28, A, e=.0); p.line('hn', 28, 'A4:2 C5 | A4 F4 | F4 Bb4 | C5 Bb4 | A4 C5 | D5:3 C5:1 | Bb4:2 G4 | A4:3, -:1 |', e=-.02); p.arp('koto', 28, 36, '4 3 5 3 4 3 6 3', .5, 48, e=-.02, ring=.9, hi=86); p.hit('crash', p.b(28), -.30)
    # a flute from the festival looks in
    p.line('fue', 36, 'D5:.5 F5 G5 A5 C6:.75 A5:.25 G5:.5 A5 | F5:1 D5:.5 F5 G5:2, | D5:.5 F5 G5 A5 C6:.75 D6:.25 C6:.5 A5 | G5:1 A5:.5 G5 F5:1 G5, |', e=.24); p.bass('pc pb', 36, 40, e=.0, beat='1 1'); p.drums('oke', 36, 40, 'X..x..x.X.x.x...', e=.0); p.drums('wood', 36, 40, '..x...x...x...x.', e=.02); p.pad('pz pa', 36, 40, e=-.06, beat='-.5 .5')
    p.line('vc hn', 40, B.replace('C6:2 Bb5:1 G5,', 'D6:2 C6:1 A5,'), up=-12, e=.06); p.pad('v2 va', 40, 48, e=-.04); p.line('fl ob:-12', 41, '-:2 C6:.5 E6 D6 C6, | -:4 | -:2 A5:.5 C6 F6 C6, | -:4 | -:2 C6:.5 D6 F6 A6, |', e=.0); p.line('vn', 46, 'F5:2 G5:1 B5 | D6:2 F#6 |', e=.0); p.roll(p.b(47), 3.9, 45, -.20, .0); p.swell('swell', p.b(48), -.12)
    p.line('vn', 48, A, up=2, e=.08); p.line('v2:-12', 48, A, up=2, e=.02, take=8); p.line('ob fl:12', 48, A, up=2, e=-.02); p.line('tp', 52, 'B4:1 D5 G5:1.5 A5:.5 | B5:1 A5:.5 G5 E5:2, |', e=-.16); p.line('hn', 48, 'B4:2 D5 | B4 G4 | G4 C5 | D5 C5 | B4 D5 | E5:3 D5:1 | C5:2 A4 | B4:3, -:1 |', e=.0); p.line('vc', 48, 'G3:2 B3 | G3 E3 | E3 G3 | A3 F#3 | D3 G3 | E3 G3 | A3 F#3 | G3:3, -:1 |', e=-.04); p.arp('koto', 48, 56, '4 3 5 3 4 3 6 3', .5, 48, e=-.04, ring=.9, hi=86); p.hit('crash', p.b(48), -.16)
    p.line('cl koto', 56, "D5:.5 G5' A5 B5' D6:1 B5, | -:4 | D5:.5 G5' A5 B5' D6:1 G6, | -:4 |", e=.10); p.line('fl', 57, 'E6:.5 D6 B5 G5 A5:1 B5, |', e=.08); p.pad('v2 va vc', 57, 60, e=-.10); p.play('pb', p.b(59), 1, 31, .10); p.play('harp', p.b(59), 3, 43, .16); p.play('harp', p.b(59) + .1, 3, 67, .16); p.play('harp', p.b(59) + .2, 3, 74, .16); p.play('harp', p.b(59) + .3, 3, 83, .16)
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


def shiro():
    """before the keep: the town's rising notes, turned grave"""
    p = Sheet('shiro', 68, wet=1.2).key('C', True)
    A = 'G4:1 C5:1.5 D5:.5 Eb5:1 | G5:2.5 F5:.5 Eb5:1 | F5:1.5 Eb5:.5 C5:2, | D5:3, -:1 | Bb4:1 Eb5:1.5 F5:.5 G5:1 | C6:2.5 Bb5:.5 Ab5:1 | Ab5:1.5 G5:.5 F5:1 D5 | C5:4, |'
    B = 'G5:3 F5:.5 Eb5 | F5:2 Bb4, | Eb5:3 D5:.5 Eb5 | C5:3, -:1 | Ab4:1 C5 Eb5 Ab5 | G5:2 Eb5, | F5:1 Ab5 C6:1.5 Bb5:.5 | C6:2 B5, |'
    ha, hb = 'Cm | AbM7 | Fm7 | Gsus4:2 G:2 | Eb | Ab | Fm7:2 G7:2 | Cm', 'Eb | Bb/D | Cm7 | Ab | AbM7 | Cm/G | Fm7 | G7sus4:2 G7:2'
    p.force((0, .30), (4, .46), (12, .54), (19, .52), (20, .44), (25, .60), (27.7, .78), (28, .92), (35, .94), (37, 1.), (39, .80), (41, .40)); p.pace((0, .92), (4, 1.), (19, .98), (20, 1.03), (26, 1.), (27.9, .82), (28, .98), (34.8, .92), (37, .88), (40, .74))
    p.chords(0, 'C5 | C5 | Ab/C | G5 | ' + ' | '.join((ha, ha, hb)) + ' | Cm | AbM7 | Fm7 | Gsus4:2 G:2 | Eb/G | Ab | Fm7:2 G7:2 | Ab | Bb | C | C')
    # drums in the outer court
    p.roll(0, 7.6, 36 + 5, -.10, .06); p.drums('odaiko', 0, 4, 'X.......o.......|X.......o...x...', e=.10); p.drums('taiko', 2, 4, 'x.......o.o.x.x.', e=.04); p.play('cb', 0, 7.9, 36, .10); p.play('ct', 0, 7.9, 48, .02); p.pad('ct cb', 2, 4, e=.04, seats=[(48, 60), (30, 44)]); p.line('hn', 1, '-:1 G3 C4:1.5 D4:.5 | Eb4:3 C4:1 | D4:4, |', e=.18); p.line('fue', 2, '-:2 G5:.5^ F5 Eb5 C5 | D5:3~, -:1 |', e=.16)
    # horns and trombones, as if from the gate
    p.line('hn', 4, A, up=-12, e=.16); p.line('tb', 4, A, up=-12, e=-.02); p.pad('va vc', 4, 12, e=-.06, seats=[(53, 66), (46, 58)]); p.bass('cb', 4, 12, e=.02); p.pad('bn', 4, 12, e=-.10); p.drums('odaiko', 4, 20, 'X...........o...', e=-.06); p.drums('taiko', 8, 20, 'x...o...x.o.x...', e=-.12); p.line('vn', 7, '-:2 G5:.5 Ab5 Bb5 B5 | - - - - - - - - |', e=.0)
    p.line('vn', 12, A, e=.10); p.line('v2:-12', 12, A, e=.05, take=8); p.line('ob', 12, A, e=-.06); p.line('vc hn', 12, 'Eb4:2 G4 | Eb4:3 C4:1 | Ab3:2 C4 | C4 B3 | G3:2 Bb3 | Eb4:3 C4:1 | Ab3:2 B3 | C4:2 G3, |', e=.02); p.pad('va', 12, 20, e=-.05); p.bass('cb', 12, 20, e=.0, beat='1.5 .5 2'); p.pad('tb tb', 12, 20, e=-.22, seats=[(53, 63), (45, 56)]); p.arp('harp', 12, 20, '0 2 3 4 5 4 3 2', .5, 36, e=.0)
    # what the walls are for
    p.line('vn', 20, B, e=.12); p.line('v2:-12', 20, B, e=.04, take=8); p.line('fl', 21, '-:2 D6:.5 F6 Bb6:1, | - - - - - - - - | -:1 Eb6:.5 G6 F6 Eb6 C6:1, |', e=.0); p.line('vc', 20, 'Bb3:3 Ab3:1 | Bb3:4 | G3:3 Bb3:1 | Ab3:2 C4 | Eb4:3 C4:1 | Eb4:2 C4 | Ab3 F4 | F4:2 D4, |', e=.02); p.pad('va hn', 20, 28, e=-.05, seats=[(55, 67), (51, 63)]); p.bass('cb', 20, 28, e=.0); p.arp('harp', 20, 28, '0 2 3 4 5 6 5 4', .5, 38, e=.06); p.arp('koto', 20, 26, '5 . 4 5 . 4 3 4', .5, 51, e=.04, ring=1.4); p.roll(p.b(26), 7.8, 43, -.36, -.04); p.swell('swellong', p.b(28), -.06); p.drums('taiko', 26, 28, 'o...o...o.o.o.o.|x.x.x.x.xxxxxxxx', e=-.14)
    # everyone at the gate
    M = ' | '.join(A.split(' | ')[:7]) + ' | '; p.line('vn', 28, M + 'C5:3 Eb5:1 | F5:2 D5:1 F5 | G5:4 | G5:4, |', e=.04); p.line('v2:-12', 28, M + 'C5:3 Eb5:1 | F5:2 D5:1 F5 | G5:4 | G5:4, |', e=.02, take=8); p.line('fl:12 ob', 28, M + 'C5:3 Eb5:1 | F5:2 D5:1 F5 | G5:4 | G5:4, |', e=-.06); p.line('tp', 28, 'G4:1 C5:1.5 D5:.5 Eb5:1 | Eb5:2.5 D5:.5 C5:1 | C5:1.5 C5:.5 Ab4:2, | C5:2 B4, | Bb4:1 Eb5:1.5 F5:.5 G5:1 | Ab5:2.5 G5:.5 F5:1 | F5:1.5 Eb5:.5 D5:1 B4 | C5:3 Eb5:1 | F5:2 D5:1 F5 | G4:1 C5:1.5 D5:.5 E5:1 | G5:4, |', e=-.03)
    p.line('hn', 28, 'Eb4:2 G4 | C5:3 G4:1 | Ab4:2 C5 | C5 B4 | Bb4 G4 | Ab4:3 C5:1 | C5:2 B4 | Ab4:3 C5:1 | D5:2 Bb4 | C5:3 G4:1 | E4:4, |', e=.02); p.pad('va vc', 28, 39, e=-.04, seats=[(55, 67), (45, 57)]); p.pad('tb tb', 28, 39, e=-.12, seats=[(52, 63), (43, 55)]); p.bass('cb tu', 28, 39, e=.02); p.bass('ct', 28, 37, e=-.04, lo=36); p.arp('harp', 28, 35, '0 2 3 4 5 6 7 6', .5, 36, e=-.02)
    p.drums('odaiko', 28, 37, 'X.......x...x...', e=-.10); p.drums('taiko', 28, 37, 'X..x..x.X.x.x.xx', e=-.14); p.hit('crash', p.b(28), -.04); p.hit('crash', p.b(32), -.18); p.hit('crash', p.b(35), -.12); p.hit('crash', p.b(37), .0); p.hit('gong', p.b(28), -.12); p.hit('gong', p.b(37), -.06); [p.hit('timp', p.b(28) + b, -.10, m) for b, m in ((0, 48), (4, 44), (8, 41), (12, 43), (14, 43), (16, 43), (20, 44), (24, 41), (26, 43))]; p.roll(p.b(35), 7.8, 44, -.26, -.06); p.roll(p.b(37), 7, 48, -.02, -.30); p.play('harp', p.b(38), 4, 36, .0); p.sweep('harp', p.b(36) + 2, 2, 46, 91, e=.0, scale={0, 2, 3, 5, 7, 8, 10})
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
def tabiji():
    """out of the gate and running: a gallop in the low strings, a horn that has somewhere to be, and once, in the middle, nobody else on the road"""
    p = Sheet('tabiji', 144, wet=1.05).key('D', True)
    A = 'A4:1.5 D5:.5 D5:1 E5 | F5:3 E5:.5 D5 | F5:1.5 G5:.5 A5:1 F5 | G5:3 C5:1, | A5:1.5 G5:.5 F5:1 C5 | D5:1.5 F5:.5 G5:2 | F5:1.5 D5:.5 E5:1 G5 | A5:3, -:1 | A4:1.5 D5:.5 D5:1 E5 | F5:2.5 G5:.5 A5:1 | D6:2 C6:1 A5 | C6:1.5 A5:.5 F5:2, | G5:1.5 A5:.5 Bb5:1 D6 | D6:1.5 C6:.5 Bb5:1 G5 | F5:2 G5:1 E5 | D5:4, |'
    B = 'C6:3 A5:.5 C6 | G5:3 C5:1, | F5:1.5 G5:.5 A5:1 C6 | D6:3 C6:.5 Bb5 | Bb5:2 A5:1 G5 | A5:3 F5:1, | D5:1 F5 Bb5:1.5 A5:.5 | G5:4, | Ab5:3 F5:.5 Ab5 | C6:3 Ab5:1, | Db6:1.5 C6:.5 Bb5:1 F5 | Db6:3 Eb6:.5 F6 | Gb6:2 F6:1 Eb6 | F6:3 Db6:1, | Bb5:1 Db6 Gb6:1.5 F6:.5 | E6:2 C#6:2, |'
    H = 'F4:2 A4 | A4:3 F4:1 | D4:2 F4 | E4:3 G4:1 | C5:2 A4 | Bb4 D5 | Bb4 C5 | A4:3 F4:1 | F4:2 A4 | A4:3 C5:1 | F4:2 A4 | A4:3 C5:1 | D5:2 Bb4 | Bb4 D5 | C5 C5 | A4:4, |'
    ha = 'Dm | Dm/C | BbM7 | C | F | Gm7 | Bb:2 C:2 | Dm | Dm | Dm/C | BbM7 | F/A | Gm7 | Bb | C7sus4:2 C:2 | D5'
    hb = 'F | C/E | Dm7 | Bb | Gm7 | F/A | Bb | C | Db | Ab/C | Bbm7 | Gb | Ebm7 | Db/F | Gb | A7sus4:2 A7:2'
    hc = 'Dm | Dm/C | BbM7 | BbM7 | Gm6 | Gm6 | A7sus4 | A7sus4 | Dm | Dm/C | BbM7 | A7sus4:2 A7:2'
    hd = 'Em | Em/D | CM7 | D | G | Am7 | C:2 D:2 | Em | Em | Em/D | CM7 | G/B | Am7 | C | D7sus4:2 D:2 | C'
    p.force((0, .42), (4, .46), (8, .50), (23, .56), (24, .64), (39, .68), (40, .56), (52, .70), (55.8, .74), (56, .36), (62, .32), (67, .36), (68, .44), (71.8, .86), (72, .92), (86, .96), (88, .92), (90, .60), (94, .34), (98, .16))
    p.pace((0, .98), (8, 1.), (55, 1.), (56, .97), (67, .95), (68, 1.), (71.5, .97), (72, 1.01), (88, 1.), (94, .95), (98, .82))
    p.chords(0, 'D5 | D5 | D5 | D5 | Dm | Bb/D | C/D | D5 | ' + ' | '.join((ha, ha, hb, hc)) + ' | Gm7 | Am7 | Bb:2 C:2 | B7sus4:2 B7:2 | ' + hd + ' | D | Em | Em | Em | C/E | D/E | Em | E5 | E5 | E5')
    G = '.5 .25 .25'
    # hooves, far off and nearer
    p.bass('sc', 0, 56, e=-.02, beat=G, lo=38); p.bass('sb', 4, 56, e=-.04, beat='1 1'); p.drums('taiko', 0, 8, 'x...o...x...o.o.', e=-.12); p.drums('shime', 4, 8, 'o.ooo.ooo.ooo.oo', e=-.24); p.play('ct', 0, 15.8, 50, -.02); p.pad('vt vt', 2, 8, e=-.10, seats=[(69, 81), (62, 74)])
    p.line('koto', 2, '-:2 D6:.25 C6 A5 G5 F5 D5 C5 A4 | D5:1.5 A4:.5 D5:2 | -:2 A5:.25 G5 F5 D5 C5 A4 G4 F4 | D4:1.5 A4:.5 D5:2 |', e=.14); p.line('hn', 4, '-:1 A3 D4:1.5 E4:.5 | F4:3 D4:1 | E4:2 G4 | A4:4, |', e=.16); p.swell('swell', p.b(8), -.20)
    # the horn sets out
    p.line('hn', 8, A, up=-12, e=.15); p.line('vc', 16, A.split(' | ', 8)[8], up=-12, e=.02); p.arp('sa', 8, 24, '3 4 5 4 6 5 4 5', .5, 38, e=-.10, hi=74); p.pad('v2 va', 8, 24, e=-.16); p.arp('koto', 8, 24, '4 . 5 6 . 5 7 6', .5, 50, e=-.02, ring=1., hi=86)
    p.line('vn', 11, '-:2 G5:.5 A5 C6 E6 | C6:2, -:2 | -:4 | -:4 | -:1 D6:.5 E6 F6:1 A6, |', e=-.04); p.line('fl', 19, '-:2 C6:.5 D6 F6 G6 | D6:3, -:1 | -:4 | F6:1 D6 Bb5:2, |', e=-.02)
    p.drums('odaiko', 8, 24, 'X...........x...', e=-.10); p.drums('taiko', 8, 24, 'x..xx...x..xx.x.', e=-.16); p.drums('shime', 8, 24, 'x.oox.oox.oox.oo', e=-.24)
    # everybody is running
    p.line('vn', 24, A, e=.10); p.line('v2:-12', 24, A, e=.05, take=8); p.line('fue', 24, A.split(' | ', 8)[0] + ' | ' + ' | '.join(A.split(' | ')[1:8]) + ' |', up=12, e=-.06); p.line('ob', 32, A.split(' | ', 8)[8], e=-.02); p.line('fl:12', 32, A.split(' | ', 8)[8], e=-.10); p.line('hn', 24, H, e=.02); p.line('vc', 24, H, up=-12, e=.0)
    p.arp('sa', 24, 40, '3 4 5 4 6 5 4 5', .5, 38, e=-.08, hi=74); p.pad('tb tb', 24, 40, e=-.26, seats=[(53, 65), (45, 57)]); p.bass('tu', 24, 40, e=-.18); p.arp('koto', 24, 40, '3 4 5 6 7 6 5 4', .5, 50, e=-.04, ring=.9, hi=88); p.drums('odaiko', 24, 40, 'X.......x...x...', e=-.10); p.drums('taiko', 24, 40, 'X..xx..xX..xx.xx', e=-.16); p.drums('shime', 24, 40, 'x.xxx.xxx.xxx.xx', e=-.24)
    p.hit('crash', p.b(24), -.14); p.hit('crash', p.b(32), -.24); p.sweep('harp', p.b(39) + 2, 2, 53, 89, e=-.02, scale={5, 7, 9, 0, 2})
    # the land opens
    p.line('vn', 40, B, e=.12); p.line('v2:-12', 40, B, e=.06, take=8); p.line('ob', 48, B.split(' | ', 8)[8], e=-.02); p.line('fl', 41, '-:2 G5:.5 C6 E6 G6 | F6:3, -:1 | -:4 | -:4 | -:1 F6:.5 G6 A6:2, | -:4 | -:2 E6:.5 G6 C7:1, |', e=-.04)
    p.line('hn', 40, 'A4:3 F4:1 | G4:3 E4:1 | F4:2 A4 | Bb4:3 D5:1 | D5:2 Bb4 | C5:3 A4:1 | F4:2 Bb4 | C5:4, | Ab4:3 F4:1 | Eb4:3 Ab4:1 | F4:2 Bb4 | Bb4:3 Db5:1 | Bb4:2 Gb4 | Ab4:3 F4:1 | Bb4:2 Db5 | D5:2 C#5, |', e=.0); p.line('vc', 40, 'F3:2 C4 | E3 G3 | D3 A3 | Bb3:3 D4:1 | G3:2 D4 | A3 F3 | Bb3 F3 | C4:3 Bb3:1 | Ab3:2 F3 | C4 Ab3 | Bb3 F3 | Gb3 Db4 | Eb4 Bb3 | F3 Ab3 | Gb3 Bb3 | A3 E3, |', e=-.02)
    p.pad('va', 40, 56, e=-.08); p.arp('harp', 40, 55, '0 2 3 4 5 6 7 6', .5, 41, e=-.02); p.drums('odaiko', 40, 56, 'X...............', e=-.08); p.drums('taiko', 40, 56, 'x.......x...o.o.', e=-.14); p.drums('shime', 40, 56, 'o.ooo.ooo.ooo.oo', e=-.26); p.hit('crash', p.b(40), -.10); p.hit('crash', p.b(48), -.12); p.roll(p.b(54), 7.8, 45, -.34, -.12)
    # nobody else on the road
    p.bass('sc', 56, 68, e=-.04, beat=G, lo=38); p.play('ct', p.b(56), 15.8, 50, -.04); p.play('ct', p.b(60), 15.8, 55, -.04); p.pad('vn v2', 56, 68, e=-.16, seats=[(74, 86), (65, 77)], take=4); p.bass('cb', 56, 68, e=-.08)
    p.line('shaku', 56, '-:1 A5:1.5^ G5:.5 F5:1 | D5:4~, | -:1 F5 A5:1.5 C6:.5 | A5:4, | -:1 Bb5:1.5^ A5:.5 G5:1 | E5:4~, | D5:1 E5 G5:2 | A5:3~, -:1 | -:1 D6:1.5^ C6:.5 A5:1 | F5:2 G5 | A5:1.5 F5:.5 D5:2 | E5:4~, |', e=.34); p.line('koto', 57, '-:2 D4:.5 A4 D5:1 | -:4 | -:2 F4:.5 A4 D5 F5 | -:4 | -:2 G4:.5 Bb4 E5:1 | -:4 | -:2 E5:.5 D5 A4 G4 | -:4 | -:2 A4:.5 D5 F5 A5 |', e=.14); p.drums('odaiko', 56, 68, 'x..o............', e=-.06)
    # and the gate of the next one is in sight
    p.bass('sc', 68, 72, e=.0, beat=G, lo=38); p.bass('sb cb', 68, 72, e=-.02, beat='1 1'); p.pad('vt v2 va', 68, 72, e=.0); p.line('hn tp:12', 68, 'D4:3 F4:1 | E4:3 A4:1 | Bb4:2 C5 | B4 D#5 |', e=-.06); p.line('vn', 68, 'D5:3 F5:1 | E5:3 A5:1 | Bb5:1 D6 C6 E6 | E6:2 D#6, |', e=.0); p.drums('taiko', 68, 72, 'x.x.x.x.x.x.xxxx', e=-.14); p.drums('shime', 70, 72, 'xxxxxxxxxxxxxxxx', e=-.22); p.roll(p.b(69), 11.8, 47, -.34, .0); p.swell('swellong', p.b(72), -.06)
    U = 2; p.line('vn', 72, A, up=U, e=.06); p.line('v2', 72, A, up=U, e=.0, take=8); p.line('fl:12 ob', 72, A, up=U, e=-.06); p.line('tp', 72, A.split(' | ', 8)[0] + ' | ' + ' | '.join(A.split(' | ')[1:8]) + ' |', up=U, e=-.12); p.line('hn', 72, H.replace(', |', ' |'), up=U, e=.02); p.line('tb', 72, H, up=U - 12, e=-.16); p.line('vc', 72, H, up=U - 12, e=-.02)
    p.bass('sc', 72, 88, e=.0, beat=G, lo=40); p.bass('cb tu', 72, 88, e=-.02, beat='1.5 .5 2'); p.pad('va', 72, 88, e=-.06); p.arp('koto', 72, 88, '3 4 5 6 7 6 5 4', .5, 52, e=-.02, ring=.9, hi=90); p.arp('harp', 72, 88, '0 2 3 4 5 6 7 6', .5, 40, e=-.06); p.line('tp', 80, 'B4:3 F#5:1 | G5:3 F#5:1 | E5:4 | D5:3 G5:1 | E5:2 A5 | G5:2 E5 | G5:2 F#5 | G5:4, |', e=-.10)
    p.drums('odaiko', 72, 88, 'X.......X...x...', e=-.08); p.drums('taiko', 72, 88, 'X..xX..xX..xX.xx', e=-.14); p.drums('shime', 72, 88, 'x.xxx.xxx.xxx.xx', e=-.22); p.hit('crash', p.b(72), -.04); p.hit('crash', p.b(80), -.10); p.hit('crash', p.b(87), -.08); p.hit('gong', p.b(72), -.16); [p.hit('timp', p.b(72 + b), -.10, m) for b, m in ((0, 40), (2, 48), (3, 50), (7, 40), (8, 40), (10, 48), (12, 45), (14, 50))]; p.roll(p.b(87), 7.6, 48, -.26, .0)
    # over the hill and gone
    p.line('vn', 88, 'A5:3 F#5:1 | B5:4 | B5:4, |', e=.0); p.line('v2', 88, 'F#5:3 D5:1 | G5:4 | G5:4, |', e=-.04, take=8); p.bass('sc', 88, 96, e=-.02, beat=G, lo=40); p.bass('cb', 88, 97, e=-.02); p.pad('va vc', 88, 97, e=-.06, seats=[(55, 67), (47, 59)]); p.drums('taiko', 88, 94, 'x..xx...x..xx...', e=-.14); p.drums('shime', 88, 95, 'o.ooo.ooo.ooo.oo', e=-.24); p.drums('odaiko', 88, 96, 'X...............', e=-.12); p.hit('crash', p.b(89), -.10)
    p.line('hn', 91, '-:1 B3 E4:1.5 F#4:.5 | G4:3 E4:1 | F#4:2 A4 | B4:4 | B4:4, |', e=.20); p.line('shaku', 95, '-:1 B5:1.5^ A5:.5 G5:1 | E5:4~, |', e=.30); p.arp('koto', 94, 96, '2 3 4 5 6 5 4 3', .5, 52, e=.04, ring=1.5); p.play('harp', p.b(97), 4, 40, .12); p.play('harp', p.b(97) + .1, 4, 64, .12); p.play('harp', p.b(97) + .2, 4, 71, .12)
    return p


def yomichi():
    """a road at night with one lantern: a fiddle by itself, and for a while the town's own tune, a long way behind"""
    p = Sheet('yomichi', 66, wet=1.3).key('B', True)
    A = 'F#5:2.5 E5:.5 D5:1 | B4:2 D5:1 F#5 | E5:2.5 F#5:.5 G5:1 | F#5:2 C#5:2, | B4:1 D5 F#5:1.5 A5:.5 | A5:2.5 F#5:.5 D5:1 | B5:2 A5:1 F#5 | E5:1 C#5 F#5:2, |'
    ha = 'Bm | GM7 | Em7 | F#7sus4:2 F#7:2 | Bm | D/A | GM7 | F#m7'
    hb = 'Em | Em/D | C#m7b5 | F#7 | G | A | Bm | F#m7'
    hc = 'D | Bm7 | GM7 | A7sus4:2 A:2 | D/F# | GM7 | Em7:2 F#7sus4:2 | Bm'
    p.force((0, .22), (4, .34), (12, .38), (18, .46), (20, .36), (26, .48), (28, .46), (33, .58), (35.5, .44), (36, .32), (42, .14)); p.pace((0, .92), (4, 1.), (11.6, .92), (12, .98), (19.6, .86), (20, 1.), (27.5, .9), (28, 1.02), (35.6, .84), (36, .92), (42, .68))
    p.chords(0, 'B5 | B5 | GM7/B | F#m7/B | ' + ' | '.join((ha, hb, hc, ha)) + ' | Em6 | Bm | Em6 | Bm/D | Bsus2 | B5 | B5')
    # steps, and the dark on both sides
    p.drums('odaiko', 0, 40, 'x..o............', e=-.02); p.bass('pb', 0, 36, e=.06, beat='1 1 1 1', fifth=True); p.pad('vt vt', 0, 12, e=-.10, seats=[(74, 86), (66, 78)]); p.play('cb', 0, 15.6, 35, .0); p.line('koto', 1, '-:2 F#5:.5 E5 B4:1~ | -:4 | -:1.5 C#5:.5 E5 F#5 B5:1~ |', e=.20); p.play('ro', 2., 4, 59, .18)
    p.line('solo', 4, A, e=.22); p.arp('harp', 4, 12, '0 . 3 . 5 . 4 .', .5, 35, e=.02); p.pad('va vc', 4, 12, e=-.08, seats=[(55, 66), (45, 57)]); p.bass('cb', 4, 12, e=-.06)
    # somebody answers from the hill
    p.line('shaku', 12, '-:1 B5:1.5^ A5:.5 G5:1 | E5:4~, | -:1 G5 E5:1.5 C#5:.5 | F#5:3~, -:1 | -:1 D6:1.5^ B5:.5 A5:1 | E5:2 A5 | F#5:4~, | -:4 |', e=.26); p.pad('v2 va vc', 12, 20, e=-.06, seats=[(62, 74), (54, 66), (45, 57)]); p.bass('cb', 12, 20, e=-.04); p.line('solo', 13, '-:2 B4:.5 D5 E5:1, | -:4 | -:2 C#5:.5 E5 A#4:1, | -:4 | -:2 E5:.5 C#5 A4:1, | -:2 D5:1 F#5, | E5:1.5 C#5:.5 A4:2, |', e=.08)
    p.line('koto', 12, 'E4:.5 B4 -:3 | -:4 | C#4:.5 G4 -:3 | -:4 | G3:.5 D4 B4:1 -:2 | -:4 | B3:.5 F#4 D5:1 -:2 |', e=.12)
    # the lights of the town, remembered
    p.line('hn', 20, 'D4:1.5 A3:.5 D4:1 E4 | F#4:1.5 E4:.5 F#4:1 A4 | B4:3 A4:.5 F#4 | E4:3, -:1 | D4:1.5 A3:.5 D4:1 E4 | F#4:1.5 A4:.5 B4:1 D5 | A4:1.5 F#4:.5 E4:1 F#4:.5 E4 | B3:4, |', e=.20); p.pad('vn v2 va', 20, 28, e=-.06, seats=[(69, 81), (62, 74), (54, 66)]); p.bass('vc cb', 20, 28, e=-.02); p.arp('harp', 20, 28, '0 2 3 4 5 6 5 4', .5, 38, e=.06); p.line('glock', 23, '-:2 A5:1 E6 | -:4 | -:2 B5:1 D6 |', e=.0); p.line('fl', 26, '-:2 F#5:.5 A5 B5:1 | F#5:4, |', e=.08)
    # and on
    p.line('vn:-12', 28, A, e=.12); p.line('solo', 28, A, e=.14); p.line('vc', 28, 'D4:3 B3:1 | G3:2 B3 | G3 B3 | C#4 A#3 | B3 D4 | F#3 A3 | G3 D4 | A3 C#4, |', e=.02); p.pad('v2 va', 28, 36, e=-.08, seats=[(59, 71), (52, 64)]); p.bass('cb', 28, 36, e=.0); p.arp('harp', 28, 36, '0 2 3 4 5 4 3 2', .5, 35, e=.04); p.line('shaku', 31, '-:2 C#6:1.5^ B5:.5 | F#5:2~, -:2 | -:4 | -:2 D6:1^ B5, |', e=.10)
    p.line('solo', 36, 'G5:2.5 F#5:.5 E5:1 | D5:4, | -:4 | -:1 B4 C#5:1.5 D5:.5 | F#5:4~, |', e=.16); p.pad('v2 va vc', 36, 42, e=-.02, seats=[(59, 71), (52, 64), (43, 55)]); p.bass('cb', 36, 42, e=.0); p.line('koto', 37, '-:2 F#4:.5 B4 D5:1~ | -:4 | -:4 | -:2 C#5:.5 F#5 B5:1~ |', e=.16); p.play('ro', p.b(38), 4, 59, .20)
    return p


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


def chaya():
    """a tea house where nobody expected one: a koto that hums to itself, a flute that knows the same song"""
    p = Sheet('chaya', 104, wet=.95).key('D')
    A = 'A4:.5 B4 D5:1 E5:.5 D5 B4:1 | A4:.5 B4 D5:1 F#5:2 | E5:.5 F#5 A5:1 F#5:.5 E5 D5:1 | E5:3, -:1 | B5:1 A5:.5 F#5 A5:2 | F#5:.5 E5 D5 E5 F#5:1 A5 | B4:1 D5 E5:.5 F#5 E5:1 | D5:3, -:1 |'
    B = 'F#5:1.5 E5:.5 D5:1 B4 | C#5:1 E5 A4:2, | B4:.5 D5 G5:1 F#5:.5 E5 D5:1 | A4:3, -:1 | G5:1 F#5:.5 E5 B4:1 E5 | A5:1.5 G5:.5 E5:1 C#5 | D5:.5 F#5 A5:1 B5 A5 | G5:.5 F#5 E5:1 A4:2, |'
    ha, hb = 'D | D/F# | G | A7sus4 | G | D/F# | Em7:2 A7sus4:2 | D', 'Bm7 | F#m7 | G | D/F# | Em7 | A7 | D:2 B7:2 | Em7:2 A7sus4:2'
    p.force((0, .46), (4, .46), (12, .48), (20, .46), (28, .58), (36, .56), (44, .44), (48, .22)); p.pace((0, .96), (4, 1.), (19.6, .96), (20, 1.), (27.7, .92), (28, 1.01), (43.6, .93), (44, .96), (48, .74))
    p.chords(0, 'D | G/D | D | A7sus4 | ' + ' | '.join((ha, ha, hb, ha, ha)) + ' | G | Gm6 | D/F# | A7sus4 | D69 | D')
    O4 = '0 . 3 . 2 . 3 .'; p.arp('pc', 0, 44, O4, .5, 38, e=-.02, hi=62); p.bass('pb', 4, 44, e=.02, beat='2 1 1', fifth=True); p.arp('pa', 4, 44, '. 4 . 5 . 4 . 5', .5, 43, e=-.12, hi=72); p.drums('wood', 4, 44, '....x.......x.o.', e=-.20); p.drums('hyo', 12, 44, 'o...............', e=-.20); p.line('koto', 1, '-:2 D5:.5 B4 A4:1 | -:4 | -:1 E5:.5 D5 B4 A4 E4:1 |', e=.14)
    p.line('koto', 4, A, e=.24); p.line('koto:-12', 4, 'D5:1 -:3 | A4:1 -:1 D5 -:1 | G4:1 -:3 | A4:1 -:1 E5 -:1 | G4:1 -:3 | A4:1 -:1 D5 -:1 | G4:1 -:1 A4 -:1 | D5:1 -:3 |', e=.0); p.pad('cl', 4, 12, e=-.10, seats=[(57, 70)]); p.line('fs', 7, '-:1 A5:.5 B5 E6:1 A5 |', e=.0)
    p.line('fue', 12, A, up=0, e=.16); p.line('cl', 12, 'D4:2 F#4 | F#4:3 D4:1 | G4:2 B4 | A4 G4 | B4 G4 | A4 F#4 | G4 E4 | F#4:3, -:1 |', e=.02); p.arp('koto', 12, 20, '3 4 5 4 6 5 4 5', .5, 50, e=.02, ring=1.2); p.pad('v2 va', 12, 20, e=-.14)
    p.line('fl', 20, B, e=.18); p.line('cl:-12', 24, ' | '.join(B.split(' | ')[4:]), e=.04); p.pad('v2 va vc', 20, 28, e=-.10); p.line('koto', 20, '-:2 B5:.5 F#5 D5:1 | -:2 E5:.5 C#5 A4:1 | -:2 D5:.5 B4 G4:1 | D5:.5 E5 F#5 A5 D6:2 | -:2 B5:.5 G5 E5:1 | -:2 G5:.5 E5 C#5:1 | -:4 | -:2 D5:.5 E5 A4:1 |', e=.12)
    p.line('vn:-12 fl', 28, A, e=.12); p.line('fue', 36, A, e=.12); p.line('vn:-12', 36, A, e=.08); p.line('ob', 28, A, e=.0); p.line('vc', 28, 'F#3:2 A3 | A3:3 F#3:1 | B3:2 D4 | A3 D4 | D4 B3 | A3 D4 | B3 A3 | F#3:3, -:1 | F#3:2 A3 | A3:3 F#3:1 | B3:2 D4 | A3 D4 | D4 B3 | A3 D4 | B3 A3 | F#3:3, -:1 |', e=.0); p.pad('va hn', 28, 44, e=-.14, seats=[(55, 67), (50, 62)]); p.arp('koto', 28, 44, '3 4 5 4 6 5 4 5', .5, 50, e=.04, ring=1.1); p.drums('shime', 28, 44, 'o...o.o.o...o.oo', e=-.26); p.drums('taiko', 28, 44, 'x.........o.....', e=-.20); p.hit('chin', p.b(28), -.10); p.hit('chin', p.b(36), -.10)
    p.line('koto', 44, 'B5:1 A5:.5 F#5 D5:1 B4 | Bb4:1 D5 G5:2 | F#5:.5 E5 D5 E5 A4:2 | B4:1 D5 E5:2~ | D5:4~ |', e=.20); p.line('fue', 46, '-:2 D6:1 A5, | -:4 | -:1 A5:.5 B5 D6:2, |', e=.10); p.pad('v2 va vc', 44, 49, e=-.06); p.bass('cb', 44, 49, e=-.02); p.play('pb', p.b(48), 3, 38, .06); p.hit('chin', p.b(48) + 2, -.06)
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


def tsuchi():
    """the street of the craftsmen: hammers, a tune one works to, and no time to stop"""
    p = Sheet('tsuchi', 118, wet=.95).key('G')
    A = 'E5:.5 A5:1 G5:.5 E5 D5 E5:1 | F#5:.5 E5 D5:1 A4:2, | C5:.5 D5:1 E5:.5 G5 A5 G5:1 | F#5:3, -:1 | G5:.5 A5:1 C6:.5 A5 G5 E5:1 | D5:.5 E5 G5:1 B5:2, | A5:.5 G5 E5:1 D5:.5 E5 G5:1 | A5:3, -:1 |'
    B = 'C6:2 A5:1 C6 | G5:3 E5:1, | F5:1 A5 C6 D6 | C6:1.5 B5:.5 G5:1 E5, | A5:1 C6 F6:1.5 E6:.5 | D6:3 B5:1, | G5:1 B5 D6 B5 | A5:2 G#5, |'
    ha, hb = 'Am7 | D | Am7 | D | C | G | Em7 | Am', 'F | C/E | Dm7 | Am7 | F | G | Em7 | E7sus4:2 E7:2'
    p.force((0, .36), (4, .48), (12, .56), (20, .58), (27.8, .70), (28, .74), (36, .44), (40, .64), (48, .78), (55, .70), (56, .50), (60, .28)); p.pace((0, 1.), (59, 1.), (60, .86))
    p.chords(0, 'Am7 | D/A | Am7 | D/A | ' + ' | '.join((ha, ha, hb, ha)) + ' | Am7 | D/A | Am7 | D/A | ' + ' | '.join((hb, ha)) + ' | Am7 | D/A | Am7 | D/A | A5')
    R = 'A3:.5 E4 A4 G4 -:.5 E4 G4 E4 | D4:.5 A4 D5 A4 -:.5 F#4 A4 E4 |'
    # two hammers and a saw
    p.drums('wood', 0, 60, 'x..ox...x..ox.o.', e=-.10); p.drums('hyo', 0, 60, '....x.......x...', e=-.14); p.drums('taiko', 2, 60, 'X.....x...x.....', e=-.12); p.drums('oke', 4, 36, '..o...o...o...oo', e=-.18); p.drums('oke', 40, 60, '..o...o...o...oo', e=-.18); p.line('koto', 0, R, times=2, e=.16); p.bass('pb', 2, 60, e=.06, beat='1.5 .5 1 1', fifth=True); p.line('sc', 2, 'A2:.5 A2:.5 -:1 E3:.5 G3 -:1 | A2:.5 A2:.5 -:1 D3:.5 F#3 -:1 |', e=-.04)
    p.line('shaku', 4, A, e=.22); p.arp('koto', 4, 20, '2 4 5 4 . 3 5 4', .5, 45, e=.02, ring=.9, hi=79); p.arp('bs', 4, 20, '0 . . 2 . . 3 .', .5, 40, e=-.10, hi=62); p.arp('pa', 4, 20, '. . 4 . . . 5 .', .5, 45, e=-.04, hi=74)
    p.line('fl ob', 12, A, e=.10); p.line('cl:-12', 12, A, e=.02); p.pad('v2 va', 12, 20, e=-.16); p.line('hn', 12, 'C4:2 E4 | F#4:3 D4:1 | E4:2 G4 | A4:3 F#4:1 | G4:2 E4 | D4:2 G4 | G4 E4 | E4:3, -:1 |', e=-.02); p.line('koto', 15, '-:1 D6:.25 B5 A5 F#5 E5:.5 D5 A4:1 |', e=.06)
    p.line('vn', 20, B, e=.12); p.line('v2:-12', 20, B, e=.06, take=8); p.line('vc', 20, 'A3:3 F3:1 | G3:3 C4:1 | F3:2 A3 | E3 G3 | C4:3 A3:1 | B3:3 G3:1 | B3:2 G3 | A3 B3, |', e=.0); p.pad('va hn', 20, 28, e=-.10, seats=[(55, 67), (50, 62)]); p.arp('koto', 20, 28, '3 4 5 4 6 5 4 5', .5, 45, e=.0, ring=.9, hi=84); p.line('fl', 21, '-:2 C6:.5 D6 E6 G6 | -:4 | -:4 | -:4 | -:1 G5:.5 B5 D6:1 G6, |', e=-.02); p.drums('shime', 20, 28, 'o.o.x.o.o.o.x.oo', e=-.24)
    p.line('vn ob', 28, A, e=.06); p.line('v2:-12 cl:-12', 28, A, e=.04, take=8); p.line('fue', 28, A, up=12, e=-.14); p.line('hn', 28, 'E4:2 G4 | A4:3 F#4:1 | G4:2 C5 | A4:3 D5:1 | E5:2 C5 | B4:2 D5 | B4 G4 | A4:3, -:1 |', e=.02); p.pad('tb tb', 28, 36, e=-.24, seats=[(52, 64), (43, 55)]); p.pad('va', 28, 36, e=-.12); p.bass('cb', 28, 36, e=-.02); p.arp('koto', 28, 36, '3 4 5 4 6 5 4 5', .5, 45, e=.0, ring=.9, hi=84); p.drums('shime', 28, 36, 'x.oox.oox.oox.oo', e=-.22); p.hit('crash', p.b(28), -.20)
    # a breath, and the hammers by themselves
    p.line('koto', 36, R, times=2, e=.16); p.line('cs', 37, '-:2 A4:.5 D5 F#5 A5 | -:4 | -:2 F#5:.5 D5 A4 F#4 |', e=.0); p.line('fs', 38, '-:1 E6:.5 D6 C6 A5 G5:1 |', e=.0); p.drums('shime', 38, 40, '....o.o.o.o.xxxx', e=-.16)
    p.line('vn', 40, B, e=.08); p.line('v2:-12', 40, B, e=.04, take=8); p.line('ob', 40, B, e=-.04); p.line('hn', 40, 'A4:3 F4:1 | G4:3 E4:1 | A4:2 F4 | E4 G4 | C5:3 A4:1 | B4:3 G4:1 | B4:2 G4 | D5 B4, |', e=.0); p.pad('va vc', 40, 48, e=-.08); p.bass('cb', 40, 56, e=-.02); p.arp('koto', 40, 56, '3 4 5 4 6 5 4 5', .5, 45, e=.0, ring=.9, hi=84); p.drums('shime', 40, 56, 'x.oox.oox.oox.oo', e=-.22); p.roll(p.b(46), 7.6, 40, -.34, -.12)
    p.line('vn', 48, A, e=.08); p.line('fl:12 ob', 48, A, e=-.04); p.line('v2', 48, A, e=.02, take=8); p.line('shaku', 48, A, e=-.02); p.line('hn', 48, 'E4:2 G4 | A4:3 F#4:1 | G4:2 C5 | A4:3 D5:1 | E5:2 C5 | B4:2 D5 | B4 G4 | A4:3, -:1 |', e=.02); p.line('tp', 52, 'G4:2 C5:1 E5 | D5:3 B4:1 | G4:2 B4 | C5:3, -:1 |', e=-.12); p.pad('va vc', 48, 56, e=-.10); p.pad('tb tb', 48, 56, e=-.22, seats=[(52, 64), (43, 55)]); p.hit('crash', p.b(48), -.14); p.drums('odaiko', 48, 56, 'X...............', e=-.14)
    p.line('koto', 56, R, times=2, e=.16); p.line('shaku', 57, '-:2 A5:.5^ F#5 D5:1, | -:2 G5:.5^ E5 C5:1, | -:2 F#5:1 D5, |', e=.16); p.play('koto', p.b(60), 3, 57, .18); p.play('koto', p.b(60), 3, 64, .18); p.play('pb', p.b(60), 3, 33, .10); p.hit('wood', p.b(60), .0); p.hit('odaiko', p.b(60), -.10)
    return p


def kawakaze():
    """wind along the river: washing on the lines, children on the bank, and nothing that cannot wait"""
    p = Sheet('kawakaze', 198, beats=6, wet=1.05).key('A')
    A = 'E5:2 A5:1 C#6:3 | B5:1 C#6 B5 A5:2 E5:1, | F#5:2 A5:1 D6:3 | C#6:1 B5:2 G#5:3, | E5:2 G#5:1 B5:3 | A5:1 B5 A5 F#5:3, | D5:1 F#5 B5 A5:2 B5:1 | A5:6, |'
    B = 'C#6:3 A5:2 C#6:1 | B5:3 G#5, | A5:2 F#5:1 A5:2 D6:1 | C#6:6, | D6:2 C#6:1 B5:2 A5:1 | G#5:2 B5:1 E6:3, | F#5:1 A5 D6 F6:3 | E6:3 D6, |'
    ha, hb = 'A | F#m7 | D | E | C#m7 | D | Bm7:3 E7sus4:3 | A', 'F#m | C#m7 | D | A/C# | Bm7 | C#m7 | D:3 Dm:3 | E7sus4:3 E7:3'
    hu = 'B | G#m7 | E | F# | D#m7 | E | C#m7:3 F#7sus4:3 | B'
    p.force((0, .26), (4, .38), (12, .48), (20, .50), (27.8, .62), (28, .66), (35, .60), (36, .44), (40, .46), (47, .48), (48, .32), (54, .14)); p.pace((0, .94), (4, 1.), (19.6, .96), (20, 1.), (27.6, .92), (28, 1.), (35.6, .92), (36, .98), (47.6, .90), (48, .94), (54, .66))
    p.chords(0, 'Aadd9 | DM7/A | Aadd9 | E7sus4/A | ' + ' | '.join((ha, ha, hb, hu)) + ' | E | F#7sus4 | D | E7sus4:3 E7:3 | ' + ha + ' | D | Dm6 | A | DM7 | Dm6 | A | Aadd9')
    W = '0 3 4 5 4 3'; p.arp('harp', 0, 52, W, 1, 40, e=.06); p.pad('vt vt', 0, 4, e=-.08, seats=[(73, 85), (64, 76)]); p.line('koto', 1, '-:3 C#6:1 B5 A5 | -:6 | -:3 B5:1 A5 E5 |', e=.18)
    p.line('fl', 4, A, e=.22); p.pad('v2 va', 4, 12, e=-.10); p.bass('pb', 4, 48, e=.04, beat='3 2 1', fifth=True); p.line('cl', 7, '-:3 E4:1 G#4 B4 | G#4:6, | -:6 | -:6 | C#5:3 E4, |', e=.02)
    p.line('ob vn:-12', 12, A, e=.12); p.line('fl', 13, '-:3 C#6:1 E6 A6 | F#6:6, | -:6 | -:3 G#5:1 B5 E6 | F#6:6, | -:6 | C#6:3 E6, |', e=.0); p.line('vc', 12, 'C#4:3 A3 | A3 F#3 | D4:6 | B3:3 E3 | G#3 C#4 | F#3 A3 | B3 D4 | C#4:6, |', e=.0); p.pad('v2 va', 12, 20, e=-.12); p.bass('cb', 12, 28, e=-.06); p.arp('koto', 12, 20, '4 . 5 6 . 5', 1, 52, e=.02, ring=1.2, hi=88); p.drums('wood', 12, 20, '........x...', e=-.24, grid=.5)
    p.line('vn', 20, B, e=.14); p.line('v2:-12', 20, B, e=.06, take=8); p.line('hn', 20, 'A4:3 F#4 | G#4 E4 | F#4 A4 | E4:6 | F#4:3 D4 | E4 G#4 | A4 A4 | A4 G#4, |', e=.0); p.pad('va vc', 20, 28, e=-.08); p.line('fl', 23, '-:3 A5:1 C#6 E6 | F#6:6, |', e=.0); p.arp('koto', 20, 28, '3 4 5 6 5 4', 1, 52, e=.0, ring=1.2, hi=88); p.drums('taiko', 20, 28, 'x.....o.....', e=-.20, grid=.5); p.swell('swell', p.b(28), -.26); p.sweep('harp', p.b(27) + 3, 3, 52, 88, e=.0, scale={4, 6, 8, 11, 1})
    U = 2; p.line('vn', 28, A, up=U, e=.08); p.line('v2:-12', 28, A, up=U, e=.04, take=8); p.line('fl:12', 28, A, up=U, e=-.10); p.line('ob', 28, A, up=U, e=-.02); p.line('hn', 28, 'F#4:3 D#4 | F#4:3 D#4 | E4 G#4 | C#5 A#4 | F#4 A#4 | G#4 B4 | G#4 B4 | B4:6, |', e=.0); p.line('vc', 28, 'D#4:3 B3 | B3 G#3 | E4:6 | C#4:3 F#3 | A#3 D#4 | G#3 B3 | C#4 E4 | D#4:6, |', e=-.02); p.pad('va', 28, 36, e=-.10); p.bass('cb', 28, 36, e=-.02); p.arp('koto', 28, 36, '3 4 5 6 5 4', 1, 54, e=.0, ring=1.2, hi=88); p.drums('taiko', 28, 36, 'x...o.x...o.', e=-.20, grid=.5); p.drums('tri', 28, 36, 'x...........', e=-.14, grid=.5); p.hit('crash', p.b(28), -.28)
    p.line('ob', 36, 'B5:3 G#5 | F#5:3 B5 | A5:3 F#5:2 A5:1 | B5:3 G#5, |', e=.12); p.line('cl', 36, 'G#4:3 B4 | B4 C#5 | F#4 A4 | A4 G#4, |', e=.02); p.pad('v2 va vc', 36, 40, e=-.06)
    p.line('solo', 40, A, e=.16); p.line('fl', 41, '-:3 C#6:1 E6 A6 | F#6:6, | -:6 | -:3 G#5:1 B5 E6 | F#6:6, |', e=.02); p.pad('v2 va vc', 40, 48, e=-.10); p.arp('koto', 40, 48, '4 . 5 6 . 5', 1, 52, e=.02, ring=1.4, hi=88)
    p.line('koto', 48, 'F#5:3 D5 | F5 D5 | C#5:2 E5:1 A5:3~ | F#5:1 E5 C#5 A4:3 | D5:1 F5 A5 B5:3 | A5:6~ |', e=.20); p.line('fl', 50, '-:3 A5:1 C#6 E6 | C#6:6, |', e=.10); p.pad('v2 va vc', 48, 54, e=-.04); p.bass('cb', 48, 54, e=-.02); p.play('glock', p.b(53), 4, 88, .0); p.play('harp', p.b(53), 5, 45, .06)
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


PIECES = dict(emaki=emaki, asa=asa, hiru=hiru, ichi=ichi, sato=sato, yu=yu, yoru=yoru, minato=minato, shiro=shiro, nanban=nanban, tojin=tojin, korai=korai, haru=haru, natsu=natsu, aki=aki, komori=komori, fuyu=fuyu, tabiji=tabiji, yomichi=yomichi, takibi=takibi, chaya=chaya, miya=miya, tsuchi=tsuchi, kawakaze=kawakaze)
CALLS = dict(dekita=dekita, taisei=taisei, kippo=kippo, sazukari=sazukari)


def played(p, lib, tail, lufs=-20.):
    [print('  !', w) for w in p.check()]; parts, secs = p.perform(lib, tail); y = O.finished(O.staged(parts, p.wet), lufs)[:int(secs * SR)]; f = int(.55 * tail * SR); y[-f:] *= O.ease(f)[::-1, None]; lib.keep(); return y


def main():
    work, vsco, out = sys.argv[1:4]; lib = O.Library(work, vsco); os.makedirs(os.path.join(out, 'kyoku'), exist_ok=True); names = sys.argv[4:]
    for n in [n for n in PIECES if n in names or not names]:
        t = time.time(); y = played(PIECES[n](), lib, 4.5); secs = len(y) / SR; w, m = os.path.join(work, n + '.wav'), os.path.join(out, 'kyoku', n + '.m4a'); S.write(w, y); subprocess.run(['afconvert', w, m, '-f', 'm4af', '-d', 'aac', '-b', '112000', '-q', '127', '-s', '2'], check=True); os.remove(w)
        print(f'{n}: {int(secs // 60)}m{secs % 60:02.0f}s, {O.loudness(y):.1f} LUFS, peak {np.abs(y).max():.2f}, {os.path.getsize(m) / 1e6:.2f} MB, took {time.time() - t:.0f}s', flush=True)
    if not names or 'calls' in names:      # they are kept in memory by the page, and have to come at once
        bank = []; j = os.path.join(out, 'sound.json'); J = json.load(open(j))
        for n, make in CALLS.items(): y = played(make(), lib, 3.2, -19.); a = max(0, int(np.argmax(np.abs(y).max(1) > .004)) - 200); bank.append((n, y[a:].astype(np.float64), {})); print(f'{n}: {(len(y) - a) / SR:.1f}s, peak {np.abs(y).max():.2f}')
        J['iwai'] = S.pack(work, 'iwai', bank, 112000); os.replace(os.path.join(work, 'iwai.m4a'), os.path.join(out, 'iwai.m4a')); json.dump(J, open(j, 'w'), separators=(',', ':'))


if __name__ == '__main__': main()
