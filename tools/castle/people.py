"""Who lives in the town: every face as a short list of traits (heads.py makes heads of them, js/castle/folk.js deals them out).
A trait runs from -1 to 1, and most people have little of any. What touches one side of a face touches both; how the two sides differ is a trait of its own (odd)."""
two = lambda d, n, a, b: {f'{d}/l-{n}': (a, b), f'{d}/r-{n}': (a, b)}
one = lambda n, a='incr', b='decr': {n: (a, b)}
# trait: {the name of a shape: (what more of the trait does to it, what less does)}
TRAITS = dict(
    eyeopen=two('eyes', 'eye-height2-%s', 'incr', 'decr'), eyein=two('eyes', 'eye-height1-%s', 'incr', 'decr'), eyeout=two('eyes', 'eye-height3-%s', 'incr', 'decr'), eyesize=two('eyes', 'eye-scale-%s', 'incr', 'decr'), slant=two('eyes', 'eye-corner2-%s', 'up', 'down'), tear=two('eyes', 'eye-corner1-%s', 'up', 'down'),
    epi=two('eyes', 'eye-epicanthus-%s', 'in', 'out'), lid=two('eyes', 'eye-eyefold-%s', 'down', 'up'), puff=two('eyes', 'eye-eyefold-%s', 'convex', 'concave'), lidtilt=two('eyes', 'eye-eyefold-angle-%s', 'down', 'up'), bag=two('eyes', 'eye-bag-%s', 'incr', 'decr'), eyeapart=two('eyes', 'eye-trans-%s', 'out', 'in'), eyeup=two('eyes', 'eye-trans-%s', 'up', 'down'), eyewide=two('eyes', 'eye-push2-%s', 'out', 'in'),
    browtilt=one('eyebrows/eyebrows-angle-%s', 'down', 'up'), browlow=one('eyebrows/eyebrows-trans-%s', 'down', 'up'), browout=one('eyebrows/eyebrows-trans-%s', 'forward', 'backward'),
    nosewide=one('nose/nose-scale-horiz-%s'), noselong=one('nose/nose-scale-vert-%s'), nosedeep=one('nose/nose-scale-depth-%s'), bridge=one('nose/nose-greek-%s'), hump=one('nose/nose-hump-%s'), nosecurve=one('nose/nose-curve-%s', 'convex', 'concave'), tip=one('nose/nose-point-%s', 'up', 'down'), tipwide=one('nose/nose-point-width-%s'), wing=one('nose/nose-flaring-%s'), nostril=one('nose/nose-nostrils-width-%s'), ridge=one('nose/nose-width2-%s'), root=one('nose/nose-width1-%s'), nosefoot=one('nose/nose-width3-%s'), nosefull=one('nose/nose-volume-%s'), nosebase=one('nose/nose-base-%s', 'up', 'down'),
    mouthwide=one('mouth/mouth-scale-horiz-%s'), mouthdeep=one('mouth/mouth-scale-depth-%s'), mouthtall=one('mouth/mouth-scale-vert-%s'), smile=one('mouth/mouth-angles-%s', 'up', 'down'), uplip=one('mouth/mouth-upperlip-height-%s'), lowlip=one('mouth/mouth-lowerlip-height-%s'), upfull=one('mouth/mouth-upperlip-volume-%s'), lowfull=one('mouth/mouth-lowerlip-volume-%s'), bow=one('mouth/mouth-cupidsbow-%s'), philtrum=one('mouth/mouth-philtrum-volume-%s'), laugh=one('mouth/mouth-laugh-lines-%s', 'in', 'out'), mouthup=one('mouth/mouth-trans-%s', 'up', 'down'), mouthout=one('mouth/mouth-trans-%s', 'forward', 'backward'), dimple=one('mouth/mouth-dimples-%s', 'in', 'out'),
    chin=one('chin/chin-prominent-%s'), chinwide=one('chin/chin-width-%s'), chintall=one('chin/chin-height-%s'), jaw=one('chin/chin-bones-%s'), jawdrop=one('chin/chin-jaw-drop-%s'), under=one('chin/chin-prognathism-%s'), cleft=one('chin/chin-cleft-%s'),
    bones=two('cheek', 'cheek-bones-%s', 'incr', 'decr'), cheek=two('cheek', 'cheek-volume-%s', 'incr', 'decr'), cheekin=two('cheek', 'cheek-inner-%s', 'incr', 'decr'), cheekup=two('cheek', 'cheek-trans-%s', 'up', 'down'),
    fat=one('head/head-fat-%s'), brow=one('forehead/forehead-nubian-%s'), temple=one('forehead/forehead-temple-%s'))
FORMS = 'oval', 'round', 'square', 'rectangular', 'triangular', 'invertedtriangular', 'diamond'
ODD = ('eye-1', .5), ('eye-3', .5), ('eye-6', .5), ('nose-1', .5), ('nose-3', .5), ('mouth-1', .6), ('mouth-2', .6), ('jaw-1', .6), ('jaw-3', .6), ('brown-1', .6), ('cheek-1', .7)
def mix(sex='male', age='young', asian=1., muscle=.5, weight=.5, old=0., baby=0., odd=0, **t):
    """a person -> how much of which shape. age: child, young, old; old: how far a young one has gone towards the old; baby: how much of a child is still a baby; muscle, weight: 0 to 1; odd: a number that says how the two halves of the face differ"""
    M = {}; add = lambda n, k: abs(k) > 1e-4 and M.__setitem__(n, M.get(n, 0) + k); half = lambda v: (('min', 1 - 2 * v), ('average', 2 * v)) if v < .5 else (('average', 2 - 2 * v), ('max', 2 * v - 1))
    for a, k in ((age, 1 - old - baby), ('old', old), ('baby', baby)):
        if not k: continue
        add(f'macrodetails/asian-{sex}-{a}', k * asian); add(f'macrodetails/caucasian-{sex}-{a}', k * (1 - asian)); [add(f'macrodetails/universal-{sex}-{a}-{m}muscle-{w}weight', k * p * q) for m, p in half(muscle) for w, q in half(weight)]
    for n, v in t.items(): [add(s % (up if v > 0 else dn), abs(v)) for s, (up, dn) in TRAITS[n].items()] if n not in FORMS else add('head/head-' + n, v)
    for i, (n, k) in enumerate(ODD if odd else ()): v = ((odd * 7919 + i * 104729) * 1103515245 + 12345 >> 8) % 2001 / 1000. - 1; add(f'asym/asym-{n}-{"l" if v > 0 else "r"}', abs(v) * k)
    return M
KINDS = dict(m=dict(sex='male', asian=.85), f=dict(sex='female', asian=.85), k=dict(sex='female', age='child', asian=.9, baby=.22))
CLASSES = 'ym', 'mm', 'om', 'yf', 'mf', 'of', 'kid', 'nan', 'aka', 'aku', 'hime'               # young, middle-aged and old men, the same of women, children, people from the south seas; the hero, the villain and the princess of the stage
SKINS = dict(ym='face_m', mm='face_n', om='face_o', yf='face_f', mf='face_g', of='face_h', kid='face_k', nan='face_n', aka='face_a', aku='face_b', hime='face_c')
BROWS = 12
PEOPLE = {}
def lives(cls, name, brow, thick=1., skin=None, **t):
    """one more person. brow: which pair of brows (1 to 12), thick: how dense they are"""
    assert name not in PEOPLE, name; i = len(PEOPLE) + 1; b = BASE[cls]; d = {**b, **t, 'odd': i}; [d.__setitem__(k, b[k] + v) for k, v in t.items() if k in b and k in TRAITS]; PEOPLE[name] = dict(cls=cls, kind='k' if cls == 'kid' else 'f' if cls in ('yf', 'mf', 'of', 'hime') else 'm', brow=brow, thick=thick, skin=skin or SKINS[cls], who=d)
# what a class has in common; the traits of a person are added to it
MAN = dict(sex='male', asian=.74, muscle=.62, weight=.22, browtilt=.16, browlow=.34, browout=.28, nosewide=-.32, tipwide=-.22, wing=-.28, bridge=.26, mouthwide=.00, mouthout=-.30, uplip=-.45, lowlip=-.25, upfull=-.35, lowfull=-.25, chin=.28, chinwide=-.18, jaw=-.02, cheek=-.45, bones=.28, eyeopen=.02, eyesize=.10, rectangular=.10, oval=.12)
WOMAN = dict(sex='female', asian=.85, muscle=.40, weight=.34, browtilt=-.12, browlow=-.15, eyeopen=.27, eyesize=.38, slant=.14, nosewide=-.38, tipwide=-.34, wing=-.38, tip=.12, bridge=.10, mouthwide=-.36, mouthout=-.36, uplip=-.25, lowlip=-.22, upfull=-.34, lowfull=-.42, smile=.12, chinwide=-.50, jaw=-.40, chin=.12, invertedtriangular=.24, lid=-.10)
CHILD = dict(sex='female', age='child', asian=.95, baby=.10, browlow=-.15, browtilt=-.15, eyeopen=.12, eyesize=.10, smile=.03, cheek=-.12, mouthwide=-.12, lowfull=-.20)
BASE = dict(ym=MAN, mm={**MAN, 'old': .34, 'browtilt': .05}, om={**MAN, 'old': .92, 'browtilt': -.05, 'muscle': .5, 'uplip': -.1, 'lowlip': 0.}, yf=WOMAN, mf={**WOMAN, 'old': .34, 'eyesize': .16}, of={**WOMAN, 'old': .92, 'eyesize': .05, 'oval': .05, 'asian': .95}, kid=CHILD,
            nan=dict(sex='male', asian=0., muscle=.6, weight=.42, old=.22, nosewide=-.10, bridge=.15), aka={**MAN, 'browtilt': .5, 'browlow': .2, 'jaw': .4, 'chinwide': .3, 'smile': -.2}, aku={**MAN, 'browtilt': .6, 'cheek': -.5, 'chin': .4, 'smile': -.3, 'old': .2}, hime=WOMAN)
# ---- young men
lives('ym', 'calm', 9, 1.18, asian=.80, muscle=.75, weight=.23, browtilt=.12, browlow=.12, browout=.15, eyeopen=-.05, slant=.22, mouthwide=.08, chin=.10, chinwide=.20, jaw=.20, bones=.10)
lives('ym', 'square', 12, 1.26, asian=1., weight=.36, eyeopen=.05, chinwide=.50, jaw=.45, nosewide=.18, mouthwide=.25, square=.35)
lives('ym', 'gentle', 12, .98, asian=.90, muscle=.45, browtilt=-.20, browlow=-.10, eyeopen=.20, eyesize=.15, chinwide=-.10, jaw=-.15, cheek=.15, oval=.30, smile=.18)
lives('ym', 'keen', 1, 1.26, asian=.65, weight=.16, browtilt=.30, slant=.35, noselong=.15, hump=.15, chinwide=-.20, cheek=-.20, bones=.15)
lives('ym', 'round', 12, 1.21, asian=1., weight=.56, muscle=.40, eyeopen=-.05, nosewide=.35, tipwide=.25, cheek=.55, round=.45, smile=.22, chinwide=.10, jaw=-.15)
lives('ym', 'long', 12, 1.05, asian=.95, weight=.22, noselong=.35, nosewide=-.05, chintall=.35, rectangular=.40, lid=.25, eyeopen=-.15, mouthwide=-.10)
lives('ym', 'boyish', 1, 1.00, asian=.90, muscle=.30, weight=.30, eyesize=.30, eyeopen=.25, browlow=-.20, browtilt=-.15, noselong=-.20, tip=.20, chintall=-.20, chinwide=-.20, jaw=-.25, smile=.15)
lives('ym', 'broad', 9, 1.26, asian=1., weight=.43, muscle=.95, browout=.25, browlow=.15, nosewide=.45, wing=.30, jaw=.60, chinwide=.35, mouthwide=.35, lowlip=.20, bones=.20)
lives('ym', 'merry', 1, 1.15, asian=1., weight=.29, smile=.55, cheekup=.35, eyeopen=-.20, slant=-.05, mouthwide=.35, laugh=.25, nosewide=.12, bones=.20, browlow=-.20)
lives('ym', 'sharp', 5, 1.26, asian=.85, weight=.13, slant=.45, eyeopen=-.18, browtilt=.35, bones=.45, cheek=-.35, chin=.15, chinwide=-.30, diamond=.35, mouthwide=.05, smile=-.10)
lives('ym', 'plain', 12, 1.06, asian=1., weight=.36, muscle=.5, nosewide=.25, nosefull=.20, lid=.35, puff=.35, eyeopen=-.08, browtilt=-.12, uplip=.20, chin=-.25, smile=.05)
lives('ym', 'proud', 9, 1.10, asian=.55, weight=.25, noselong=.20, bridge=.25, tip=-.15, browout=.20, eyein=-.05, jaw=.25, chintall=.15, cleft=.2, mouthwide=.10, smile=-.05)
# ---- men of middle age
lives('mm', 'stern', 9, 1.28, asian=.75, browtilt=.40, browlow=.25, browout=.25, noselong=.15, hump=.20, jaw=.35, chinwide=.25, mouthwide=.20, smile=-.25, bones=.20)
lives('mm', 'gaunt', 1, 1.23, asian=.60, weight=.13, browtilt=.25, noselong=.20, hump=.30, cheek=-.45, chinwide=-.20, bones=.25, mouthwide=.05)
lives('mm', 'jolly', 12, 1.28, asian=1., weight=.66, muscle=.45, cheek=.75, round=.50, nosewide=.45, tipwide=.35, smile=.45, eyeopen=-.18, laugh=.35, fat=.35, chinwide=.25)
lives('mm', 'shrewd', 3, 1.05, asian=1., weight=.20, eyeopen=-.25, slant=.20, lid=.20, noselong=.20, tip=-.20, mouthwide=.15, uplip=-.20, smile=.18, chin=.15, chinwide=-.35, triangular=.20)
lives('mm', 'weathered', 9, 1.23, asian=.95, muscle=.95, weight=.30, old=.48, browout=.35, nosewide=.40, wing=.25, jaw=.50, chinwide=.40, bones=.30, mouthwide=.35, bag=.20)
lives('mm', 'learned', 1, 1.00, asian=.85, weight=.23, muscle=.35, browtilt=-.12, browlow=-.10, noselong=.28, nosewide=-.10, oval=.30, eyeopen=.05, chintall=.18, mouthwide=-.10)
lives('mm', 'solid', 12, 1.28, asian=1., weight=.49, muscle=.75, square=.50, jaw=.40, chinwide=.45, nosewide=.25, eyeopen=-.05, lid=.20, mouthwide=.20, smile=-.05)
lives('mm', 'kind', 1, 1.13, asian=1., weight=.40, browtilt=-.32, browlow=-.15, eyeopen=.05, slant=-.20, smile=.30, cheek=.25, nosewide=.20, round=.20)
lives('mm', 'hawk', 5, 1.28, asian=.55, weight=.18, browtilt=.35, browlow=.20, bridge=.30, hump=.40, tip=-.30, slant=.30, cheek=-.25, chin=.25, diamond=.25, smile=-.12)
# ---- old men
lives('om', 'abbot', 12, .90, weight=.55, round=.30, smile=.30, browtilt=-.20, cheek=.20, nosewide=.20, eyeopen=.05)
lives('om', 'elder', 9, 1.00, asian=.75, weight=.28, browout=.30, noselong=.25, hump=.20, chin=.20, cheek=-.20, browtilt=.12, rectangular=.25)
lives('om', 'smiling', 1, .90, weight=.45, smile=.55, cheekup=.25, laugh=.30, eyeopen=-.15, slant=-.15, nosewide=.30, tipwide=.25)
lives('om', 'master', 9, 1.10, asian=.70, old=.72, muscle=.65, weight=.30, browtilt=.28, browout=.30, noselong=.15, jaw=.30, chinwide=.20, bones=.25, smile=-.15)
lives('om', 'thin', 4, .90, weight=.12, cheek=-.35, bones=.25, noselong=.30, chinwide=-.25, chintall=.10, mouthwide=.10)
lives('om', 'stout', 12, 1.00, old=.75, weight=.85, square=.35, cheek=.40, nosewide=.40, fat=.30, jaw=.25, mouthwide=.20)
lives('om', 'craggy', 9, 1.05, asian=.60, weight=.20, muscle=.75, browout=.40, browlow=.20, hump=.35, nosewide=.15, jaw=.35, chinwide=.15, bones=.35, cheek=-.20, square=.20)
lives('om', 'sleek', 1, .95, asian=.90, old=.62, weight=.42, oval=.30, slant=.18, eyeopen=-.12, mouthwide=.12, smile=.22, noselong=.10, nosewide=-.15, chin=.10)
lives('om', 'owlish', 12, .95, asian=1., old=.80, weight=.36, browtilt=-.30, browlow=-.15, eyesize=.20, eyeopen=.18, bag=.35, nosefull=.25, chin=-.20, triangular=.20)
lives('om', 'broadface', 9, .95, asian=1., old=.68, weight=.62, muscle=.70, round=.20, square=.20, jaw=.25, chinwide=.30, nosewide=.35, mouthwide=.30, lid=.25, smile=.12)
# ---- young women
lives('yf', 'oval', 1, .95, asian=.85, weight=.36, smile=.05)
lives('yf', 'moon', 3, .92, asian=1., weight=.52, oval=-.25, round=.35, cheek=.25, eyeopen=-.08, noselong=-.12, smile=.08)
lives('yf', 'cool', 2, .95, asian=.70, weight=.26, eyeopen=-.06, slant=.25, noselong=.12, bridge=.15, mouthwide=.10, chin=.12, browtilt=.14, smile=-.06)
lives('yf', 'sweet', 3, .90, asian=.95, weight=.42, eyesize=.14, eyeopen=.08, chintall=-.18, chinwide=-.18, mouthwide=-.12, tip=.12, smile=.14)
lives('yf', 'lively', 1, 1.02, asian=.90, weight=.38, mouthwide=.25, smile=.32, cheekup=.25, bones=.20, eyeopen=.05, nosewide=.12)
lives('yf', 'homely', 12, .92, asian=1., weight=.60, muscle=.60, oval=-.20, nosewide=.40, tipwide=.35, cheek=.30, eyesize=-.18, lid=.30, mouthwide=.18, smile=.10)
lives('yf', 'haughty', 2, 1.00, asian=.75, weight=.32, slant=.32, noselong=.18, nosewide=-.10, browtilt=.06, uplip=.10, chin=.10, bones=.15, smile=-.02)
lives('yf', 'shy', 3, .86, asian=1., weight=.38, slant=-.18, eyein=.10, browtilt=-.12, mouthwide=-.20, lowlip=.12, chinwide=-.10, tip=-.10, smile=.04)
lives('yf', 'fresh', 1, .96, asian=.80, weight=.28, muscle=.5, jaw=.06, chin=.15, noselong=.05, eyeopen=.10, bones=.12, smile=.18)
# ---- women of middle age
lives('mf', 'host', 3, .96, asian=.90, smile=.25, cheek=.15, weight=.46, eyeopen=.05)
lives('mf', 'crisp', 2, 1.00, asian=.75, weight=.28, slant=.22, browtilt=.25, noselong=.15, bones=.25, chin=.15, mouthwide=.08)
lives('mf', 'hearty', 12, .96, asian=1., weight=.70, round=.35, oval=-.2, cheek=.35, nosewide=.35, mouthwide=.30, smile=.40, cheekup=.15)
lives('mf', 'quiet', 1, .90, asian=1., weight=.36, slant=-.10, noselong=.10, mouthwide=-.10, browtilt=-.05)
# ---- old women
lives('of', 'granny', 12, .60, weight=.55, smile=.40, cheekup=.20, round=.20, eyeopen=-.05)
lives('of', 'nun', 3, .60, weight=.30, noselong=.15, bones=.20, chin=.15, smile=.08)
lives('of', 'matron', 12, .70, old=.74, weight=.72, cheek=.25, nosewide=.25, mouthwide=.15, smile=.10)
# ---- children
lives('kid', 'boy', 1, .80, baby=.15, nosewide=.10, jaw=.15)
lives('kid', 'girl', 3, .74, eyesize=.10, mouthwide=-.10, smile=.10, oval=.10)
lives('kid', 'imp', 12, .80, weight=.35, smile=.35, tip=.20, eyeopen=-.08, bones=.1)
lives('kid', 'dumpling', 3, .70, baby=.34, weight=.75, cheek=.30, round=.20)
# ---- from the south seas
lives('nan', 'captain', 9, 1.20, browout=.25, browtilt=.15, jaw=.30, chinwide=.25, noselong=.15, hump=.15)
lives('nan', 'padre', 8, 1.10, old=.50, weight=.30, noselong=.30, cheek=-.25, browtilt=-.20, oval=.20)
# ---- the stage
lives('aka', 'hero', 9, .00, weight=.50, muscle=.8)
lives('aku', 'villain', 9, .00, weight=.25, noselong=.2)
lives('hime', 'princess', 10, .00, asian=.80, smile=-.05)
