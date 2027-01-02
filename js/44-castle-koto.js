// Module 44: What each of the seven roads has and no other. A journey (js/43) comes to the same stops everywhere. Between them something happens that belongs to this road alone, and to the habit of whoever lives at its end: lanterns that burn once they hear a voice, a wall of paper where nobody sees one, a mountain that has nearly learnt a line by heart, three winds that cut whoever runs, threads that hold up whoever goes on for too long, somebody without a face, and people who have come to see one off. And the last of every road goes up between five braziers, one for each piece of the story.
// It is short, it can be walked past, and nothing is lost by it. What is said there is in js/42, the shapes are in js/castle/zako.js, the lamps in js/castle/michi.js.

/** Where it happens: [after how many stops, measured from which place of the road, how many metres further on]. What is over is kept in the bits of m.koto, in this order */
const CASTLE_KOTO = {
  mikoshi: [[3, 'hito', 112]], nurikabe: [[3, 'hito', 96]], yamabiko: [[3, 'hito', 74]], kamaitachi: [[1, 'sign', 138]], tsuchigumo: [[1, 'sign', 62], [3, 'hito', 78], [6, 'naka', 40]], nopperabo: [[3, 'hito', 80], [3, 'yado', 2.4]], kokuryu: [[1, 'sign', 14]]
};
/** The winds: how far apart they stand, how near one comes by them, from which speed on they cut (one walks at 3.3 m/s and runs at 10.4), and what the second one takes before the third gives it back */
const CASTLE_KAZE = { gap: 15, near: 2.8, slow: 5, cost: 10 };
/** how many metres before it whoever goes along says something about it, and how near the braziers one has to come */
const CASTLE_KOTO_SEE = { word: 20, fire: 9 };

/** everything of this road that is still to come is put where it belongs, while nobody sees it */
function castleKotoLay(w, M, m) {
  const MAKE = { mikoshi: castleKotoToro, nurikabe: castleKotoKabe, yamabiko: castleKotoYama, kamaitachi: castleKotoKaze, tsuchigumo: castleKotoIto, nopperabo: castleKotoOnna, kokuryu: castleKotoOkuri }; M.lit = []; M.hi = null; M.okuri = null; w.town.michi.kindle(w.town.michi.named(M.R, 'hi'), false);
  M.koto = CASTLE_KOTO[M.k].flatMap(([at, from, far], i) => { const q = { i, at, d: M.R.at[from] + far }, o = m.at > at || m.koto >> i & 1 ? null : MAKE[M.k](w, M, m, q); return o ? [Object.assign(q, o)] : []; }); w.fence = (x, z) => M.koto.some(q => q.shut && q.shut(x, z)); if (M.okuri) castleMichiFolk(w, M);
}
/** where the word belongs that is said about what comes next: metres along the road, or 0 */
function castleKotoNear(M, at) { const q = (M.koto || []).find(o => o.at === at && !o.mute); return q ? Math.max(2, q.d - CASTLE_KOTO_SEE.word) : 0; }
/** it is over, and is not met again on this journey */
function castleKotoOver(M, m, q) { m.koto |= 1 << q.i; m.t = Date.now(); castleSave(); M.koto = M.koto.filter(o => o !== q); castleMichiFinds(); }
/** whatever belongs to a part of the road that one has left is taken away */
function castleKotoLeft(M, at) { for (const q of M.koto || []) if (q.at < at && q.end) q.end(); M.koto = (M.koto || []).filter(q => q.at >= at); }
/** the journey is over: the lamps are again as the town knows them, and nothing stands in anybody's way */
function castleKotoEnd(w, M) { for (const q of M.koto || []) if (q.end) q.end(); M.koto = []; w.fence = null; w.softly = false; castleDuck(false); const T = w.town.michi, K = new Set(M.lit || []), L = [...w.town.items.values()].filter(it => K.has(it.k)); T.kindle(L, false); if (castleYoCalm(ensureCastleTownState()).includes(M.k)) T.kindle(T.named(M.R, 'koto').filter(it => it.m === 'ishitoro')); M.lit = []; }
/** the town was put together anew behind one's back: what burnt burns again */
function castleKotoAgain(w, M) { for (const it of w.town.items.values()) if ((M.lit || []).includes(it.k)) w.town.michi.kindle([it], true, it.m === 'kagari' ? 1.2 : 0); }
/** lamps catch fire before one's eyes. i: how many burn already, and with each of them the note is higher */
function castleKotoLight(w, M, L, i, fire = 0) { w.town.michi.kindle(L, true, fire); M.lit.push(...L.map(it => it.k)); castlePlaySound('tomoru', { i }); w.poke(3); }
/** the page is closed, and one is on the road again */
function castleKotoWalk() { castleTalkEnd(); castleMichiFace(); castleMichiFinds(); castleMichiHud(); }
/** whoever was saying something says no more */
function castleKotoMum() { const V = castleView; V.hover = null; V.greet = 0; castleEl('castle-bubble').hidden = true; }
/** the way a place on the road is crossed: metres along it and metres to the right of it, for any x and z */
const castleKotoLie = ([x0, z0, a, b]) => (x, z) => [(x - x0) * a + (z - z0) * b, (z - z0) * a - (x - x0) * b];

/** what can be done something with (js/43, touch.js) */
const castleKotoFinds = (M, m) => (M.koto || []).flatMap(q => q.at === m.at && q.finds ? q.finds() : []);
/** E, before one of them */
function castleKotoUse(i) { const M = castleView.michi, q = M && (M.koto || []).find(o => o.i === i); if (q && q.use && !M.busy && !castleView.talk) q.use(); }
/** a press on one of its pages */
function castleKotoStep(a) { const M = castleView.michi, q = M && M.ask; if (!M || M.busy) return; if (a === 'yame') { castleMichiQuiet(); M.koe = M.toi = M.answer = M.ask = null; castleKotoWalk(); } else if (q) q(a); }
/** once a picture, as long as one walks */
function castleKotoFrame(w, M, m, now) {
  const dt = Math.min(.1, Math.max(0, w.E.time - (M.kotoT ?? w.E.time))); M.kotoT = w.E.time; if ((M.koto || []).some(q => q.at < m.at)) { castleKotoLeft(M, m.at); castleMichiFinds(); } for (const q of (M.koto || []).slice()) if (q.at === m.at && q.walk) q.walk(now, dt); if (m.at === 7) castleKotoHi(w, M, m, now);
}

// ==================== THE SEVEN ====================
/** Mikoshi-nyudo, who grows where nobody speaks: three pairs of lanterns have gone out. They burn when they hear a voice, and what one has to say to them is what one carries to the fire */
function castleKotoToro(w, M, m, q) {
  const T = w.town.michi, lamps = () => T.named(M.R, 'koto'); T.kindle(lamps(), false);
  const light = async said => { const alive = () => castleView.michi === M && w.walk, L = lamps(); castleKotoOver(M, m, q); castleKotoWalk(); for (let i = 0; i < L.length; i += 2) { await castleWait(i ? 640 : 480); if (!alive()) return; castleKotoLight(w, M, L.slice(i, i + 2), i / 2); } await castleWait(800); if (alive() && !castleView.talk) castleMichiWord('s', castleLines('koto.mikoshi.' + (said ? 'ato' : 'kawari'))[0]); };
  return { finds: () => lamps().map(it => ({ id: 'koto:' + q.i, x: it.x, y: it.y, z: it.z, r: 3.7, need: -.35, say: '灯籠に声をかける' })), use: () => castleMichiSay({ c: 's', line: castleLines('koto.mikoshi.yobu')[0], i: 1, stop: 'yado', leave: true, then: light }) };
}
/** Nurikabe, who stops whoever holds on to a paper: there is nothing to be seen, and one gets no further. It goes along with whoever wants to go round it. As everybody used to know, it is no use to strike at the top of it */
function castleKotoKabe(w, M, m, q) {
  const P = w.town.michi.beside(M.R, q.d, 0), [x0, z0, a, b] = P, lie = castleKotoLie(P), half = 30, L = castleLines('koto.nurikabe'), F = { id: 'koto:' + q.i, x: x0, y: 0, z: z0, r: 4.4, need: -.2, say: '足もとを払う' }; let wall = null, e = 0, word = 0, open = false, line = false; w.zako.ready('kabe');
  const stand = (t, k) => { e += (t - e) * k; const x = x0 - b * e, z = z0 + a * e, y = w.town.works.floor(x, z); if (wall) Object.assign(wall, { x, y, z }); Object.assign(F, { x: x - a * .7, y, z: z - b * .7 }); return [x, y, z]; }, row = on => { if (line === on) return; line = on; const was = open; open = true; /* there is room before it for them */ w.tomo.face(on ? { x: F.x, z: F.z, r: .1 } : null); open = was; };
  return {
    shut: (x, z) => { if (open) return false; const [f, t] = lie(x, z); return f > -1.5 && f < .5 && Math.abs(t) < half; }, finds: () => wall && !open ? [F] : [], end: () => { row(false); open = true; if (wall && wall.M) w.zako.away(wall); wall = null; },
    walk(now, dt) {
      const s = w.walk, [f, t] = lie(s.x, s.z); if (f > 4) { this.end(); castleKotoOver(M, m, q); return; } if (f > .5 || Math.abs(t) > half) return;
      if (!wall) { if (f < -2.7) return; e = t; wall = w.zako.put('kabe', stand(t, 1), Math.atan2(-a, -b), { up: 0, seed: .41 }); s.v = [0, 0]; s.goal = null; s.auto = false; castlePlaySound('kami'); castlePlaySound('deru'); w.jolt(.7); M.quiet = now + 9000; castleMichiWord('h', L[0]); word = now + 3700; castleMichiFinds(); return; }
      stand(t, 1 - Math.exp(-dt * 2.6)); row(f > -3.4 && Math.hypot(...s.v) < .5); if (word && now > word) { word = 0; castleMichiWord('u', L[1]); }
    },
    async use() {
      const alive = () => castleView.michi === M && w.walk; M.busy = true; castleReach(null); w.walk.goal = null; w.keys.clear(); row(true); w.tomo.strike('hayato'); await castleWait(castleStill() ? 40 : 240); if (!alive() || !wall || !wall.M) { M.busy = false; return; } const c = w.project(wall.x - a * .4, wall.y + .42, wall.z - b * .4); castlePlaySound('kiri', { hard: true }); castleYoBrush([], { x: c.x, y: c.y, a: .05, hard: true, word: '', scale: .62 }); w.zako.hit(wall, true); w.jolt(1); open = true; castleKotoOver(M, m, q); await castleWait(1100); row(false); M.busy = false; if (alive() && !castleView.talk) castleMichiWord('u', castleLines('koto.nurikabe.ato')[0]);
    }
  };
}
/** Yamabiko, who says the same again: here it gives back how the story begins, and has got one word wrong */
function castleKotoYama(w, M, m, q) {
  const [x, z, a, b] = w.town.michi.beside(M.R, q.d, 0), y = w.town.works.floor(x, z), V = castleView, done = () => { M.ask = null; castleKotoOver(M, m, q); castleKotoWalk(); };
  const answer = async () => {
    const alive = () => V.michi === M && w.walk, s = w.walk; castleTalkEnd(); M.busy = true; s.turnTo(s.x + a * 30 - b * 18, s.z + b * 30 + a * 18, 5); const E = castleKotoEcho(ensureCastleTownState(), m); await castleWait(1300); if (!alive()) { M.busy = false; return; } castlePlaySound('kuchibue'); if (E) castleSpeakEnglish(E.line, 'p_tono', .3); await castleWait(900); M.busy = false; if (!alive() || V.talk) return;
    if (!E) { M.ask = done; castleMichiTo('u', () => castleChat(castleLines('koto.yamabiko.onaji')[0], [['mc:koto:iku', '道を行く', 'is-main']])); return; }
    M.ask = id => { const ct = ensureCastleTownState(), hit = Number(id) === E.no, s0 = castleToiState(ct, E.q.key), r = castleToiKeep(ct, E.q.key, hit); if (!hit) castleMichiRemain(M, [E.q]); castleSave(); castlePlaySound(hit ? 'suzu' : 'dame'); if (r.fame) castleUkuHere('名声 +1', 'gain'); renderCastleHud(); M.ask = done; castleChat(castleLines('koto.yamabiko.' + (hit ? 'hit' : 'miss'))[0], [['mc:koto:iku', '道を行く', 'is-main']], castleToiHtml(ct, E.q, hit ? E.q.right : -1, r, s0)); castleSpeakEnglish(E.q.say, 'p_tono', .3); };
    castleMichiTo('u', () => castleChat(castleLines('koto.yamabiko.kaesu')[0], E.words.map((t, i) => ['mc:koto:' + i, t, 'is-fumi is-en']), castleToiText(escapeHtml(E.line), 'is-cue')));
  };
  return { finds: () => [{ id: 'koto:' + q.i, x, y, z, r: 9, need: -1, bias: 0, say: '山へ呼びかける' }], use: () => castleMichiSay({ c: 'u', line: castleLines('koto.yamabiko.yobu')[0], i: 0, stop: 'mae', leave: true, then: answer }) };
}
/** How the mountain gives a line back: { line, words: some of its words, in the order in which they come, no: the one of them that is wrong, q: the question it was made from }. null for a story without a line in which a word could be mistaken */
function castleKotoEcho(ct, m) {
  const q = castleMichiMake(ct, m, 'ana.open'), o = q && q.gap && q.opts.find(t => !t.ok); if (!o) return null; const [at, n] = q.gap, line = q.full.slice(0, at) + o.t + q.full.slice(at + n), no = /^(that|this|with|from|were|have|been|they|their|them|which|when|what|into|then|than|also|about|because|there|would|could|where|while|after|before|every|other|some)$/i, seen = new Set(), L = [];
  for (const r of q.full.matchAll(/[A-Za-z][A-Za-z'’-]{3,}/g)) { const t = r[0], k = t.toLowerCase(); if (r.index + t.length > at && r.index < at + n || no.test(k) || seen.has(k) || castleBare(o.t).includes(k)) continue; seen.add(k); L.push({ t, at: r.index, h: castleHash(m.sid + k + m.n) }); }
  const W = L.sort((a, b) => a.h - b.h).slice(0, 3).concat({ t: o.t, at, out: 1 }).sort((a, b) => a.at - b.at); return W.length < 3 ? null : { line, words: W.map(t => t.t), no: W.findIndex(t => t.out), q };
}
/** Kamaitachi, who cuts up what is said in a hurry. There are three of them: the first trips one up, the second cuts, and the third puts something on the wound. Whoever walks goes between them as if they were only wind */
function castleKotoKaze(w, M, m, q) {
  const T = w.town.michi, C = CASTLE_KAZE, L = [0, 1, 2].map(i => ({ i, d: q.d + i * C.gap, z: null, met: false })), last = q.d + 2 * C.gap + 5; let hits = 0, lost = 0, warned = false, shown = false; w.zako.ready('tsumuji', 'tsumuji', 'tsumuji');
  const spot = (o, now) => { const [x, z] = T.beside(M.R, o.d + 1.3 * Math.sin(now / 1900 + o.i * 1.7), 1.8 * Math.sin(now / 1350 + o.i * 2.3)); return [x, w.town.works.floor(x, z), z]; }, heal = () => { m.hp += lost; const sub = lost ? '体力 +' + lost : ''; lost = 0; castlePlaySound('suzu'); castleMichiHud(); castleCaption(castleLines('koto.kamaitachi.san')[0], sub, 2800, 'high'); };
  const cut = o => { const s = w.walk, n = hits++; o.met = true; o.z.rage = 1; castlePlaySound('hayate', { k: 1.6 }); castleKotoMum(); if (!n) { s.v = [0, 0]; s.goal = null; w.jolt(1.3); castleCaption(castleLines('koto.kamaitachi.ichi')[0], '', 2400, 'high'); } else if (n === 1) { lost = Math.min(C.cost, m.hp - 1); m.hp -= lost; castlePlaySound('itai'); castleMichiHurt(); castleMichiHud(); w.jolt(1.1); castleCaption(castleLines('koto.kamaitachi.ni')[0], lost ? '体力 −' + lost : '', 2400, 'high'); } else heal(); const z = o.z; castleWait(620).then(() => { if (z.M) z.going = true; }); };
  return {
    end: () => { w.softly = false; m.hp += lost; lost = 0; for (const o of L) if (o.z && o.z.M) w.zako.away(o.z); },
    walk(now) {
      const s = w.walk; if (!shown) { if (M.d < q.d - 80) return; shown = true; for (const o of L) o.z = w.zako.put('tsumuji', spot(o, now), 0, { up: 0, seed: .2 + .27 * o.i }); } for (const o of L) if (o.z && o.z.M && !o.met) [o.z.x, o.z.y, o.z.z] = spot(o, now);
      if (!warned && M.d > q.d - 24) { warned = w.softly = true; if (castleYubi()) w.keys.delete('shift'); castleCaption(castleLines('koto.kamaitachi.fuda')[0], '', 3600, 'high'); } const fast = Math.hypot(...s.v) > C.slow; for (const o of L) if (o.z && o.z.M && !o.met && fast && Math.hypot(o.z.x - s.x, o.z.z - s.z) < C.near) { cut(o); break; }
      if (M.d > last) { if (lost) heal(); const calm = !hits && castleMichiFind(m, 'mamori'); for (const o of L) if (o.z && o.z.M) o.z.going = true; w.softly = false; M.quiet = now + 5000; castleKotoOver(M, m, q); castleMichiHud(); if (calm) castleCaption('お守り +1', '', 2400, 'high'); castleWait(hits ? 2600 : 300).then(() => { if (castleView.michi === M && w.walk && !castleView.talk) castleMichiWord('h', castleLines('koto.kamaitachi.' + (hits ? 'hashiru' : 'aruku'))[0]); }); }
    }
  };
}
/** Tsuchigumo, who never comes to an end: threads across the road, three times on the way. The last one has caught a line that belongs to another story, and that has to go */
function castleKotoIto(w, M, m, q) {
  const P = w.town.michi.beside(M.R, q.d, 0), [x, z, a, b] = P, y = w.town.works.floor(x, z), lie = castleKotoLie(P), V = castleView; let web = w.zako.put('ito', [x, y, z], Math.atan2(-a, -b), { seed: .21 + .3 * q.i });
  const cut = async () => { const alive = () => V.michi === M && w.walk; M.ask = null; if (V.talk) { M.busy = true; castleKotoWalk(); w.walk.turnTo(x, z, -3); await castleWait(900); M.busy = false; if (!alive() || !web) return; } const c = w.project(x, y + 1.35, z), one = web; web = null; castlePlaySound('kiri'); castleYoBrush([], { x: c.x, y: c.y, a: q.i & 1 ? .55 : -.55, hard: false, word: '', scale: .55 }); w.zako.hit(one, true); w.jolt(.6); castleKotoOver(M, m, q); await castleWait(900); if (alive() && !V.talk) castleMichiWord(...castleMichiSaid('koto.tsuchigumo.ato', 'hum')[q.i]); };
  const ask = () => {
    const Y = castleKotoYoso(m); if (!Y) { cut(); return; } const gone = new Set(), page = line => castleChat(line, [...Y.map((o, i) => ['mc:koto:' + i, castleShort(o.t), CASTLE_JA.test(o.t) ? 'is-fumi' : 'is-fumi is-en']).filter((_, i) => !gone.has(i)), ['mc:koto:yame', 'あとにする', 'is-hiku']]);
    M.ask = id => { const ct = ensureCastleTownState(), o = Y[Number(id)]; if (!o) return; if (!o.out) { gone.add(Number(id)); castlePlaySound('dame'); page(castleLines('koto.tsuchigumo.miss')[0]); return; } const r = castleToiKeep(ct, m.sid + '|yoso', !gone.size); castleSave(); if (r.gold) castleUkuHere('金 +' + r.gold, 'gain'); renderCastleHud(); cut(); }; castleMichiTo('m', () => page(castleLines('koto.tsuchigumo')[0]));
  };
  return { shut: (X, Z) => { if (!web) return false; const [f, t] = lie(X, Z); return f > -1.2 && f < .35 && Math.abs(t) < 2.75; }, finds: () => web ? [{ id: 'koto:' + q.i, x, y, z, r: 3.5, need: 0, say: '糸を斬る' }] : [], end: () => { if (web && web.M) w.zako.away(web); web = null; }, walk() { const [f] = lie(w.walk.x, w.walk.z); if (f > 2.5 && web) { this.end(); castleKotoOver(M, m, q); } }, use: () => q.i === 2 ? ask() : cut() };
}
/** Three lines of the story one is on, and one that has strayed in from another: [{ t, out }], or null where nothing can be told apart. How the story ends is not among them: that is still to be won */
function castleKotoYoso(m) {
  const s = castleMichiStory(m), lines = o => { const S = o.script || {}; return [S.st, S.action].flatMap(t => castleSentences(t)).filter(t => !CASTLE_JA.test(t) && t.split(' ').length > 5 && t.split(' ').length < 24); }, beats = o => (o.beats || []).map(castleTidy).filter(Boolean), others = (state.stories || []).filter(o => o && o.id !== m.sid), by = L => L.sort((a, b) => castleHash(m.sid + m.n + a) - castleHash(m.sid + m.n + b));
  for (const f of [lines, beats]) { const own = by([...new Set(f(s))]).slice(0, 3), mid = own.reduce((n, t) => n + t.length, 0) / 3, out = by([...new Set(others.flatMap(f))].filter(t => !own.includes(t))).slice(0, 24).sort((a, b) => Math.abs(a.length - mid) - Math.abs(b.length - mid))[0]; if (own.length === 3 && out) return [...own.map(t => ({ t })), { t: out, out: 1 }].sort((a, b) => castleHash(a.t + m.n) - castleHash(b.t + m.n)); } return null;
}
/** Nopperabo, who leaves out what one would remember: somebody weeps by the road and has no face. Then there is a light, and a man at his stall, and one tells him of it (a story that everybody knew) */
function castleKotoOnna(w, M, m, q) {
  const V = castleView, T = w.town.michi, soba = q.i === 1, stall = soba && [...w.town.items.values()].find(it => it.m === 'yatai_a' && it.k.startsWith('mi' + M.k)); if (soba && !stall) return null; const c = soba ? Math.cos(stall.rot) : 0, n = soba ? Math.sin(stall.rot) : 0, P = soba ? [stall.x - n * .44, stall.z - c * .44] : T.beside(M.R, q.d, 1.9), [x, z, a, b] = P, y = w.town.works.floor(x, z); w.zako.ready(soba ? 'sobaya' : 'naku');
  let one = soba ? null : w.zako.put('naku', [x, y, z], Math.atan2(-b, a), { open: 0, seed: .3 }); const come = () => { if (soba && !one && m.koto & 1) { one = w.zako.put('sobaya', [x, y, z], stall.rot + Math.PI, { open: 0, seed: .6 }); castleMichiFinds(); } };
  const look = (near, eye, mid, lift, fov) => { const s = w.walk, d = Math.hypot(s.x - x, s.z - z); return w.against(x, y, z, { a: Math.atan2(s.x - x, s.z - z), mid, hid: 'zako', eye, lift, fov, near: Math.min(near, d) }); };
  const face = async () => { /* the page steps aside for it */ const C = castleEl('view-castle').classList, alive = () => V.michi === M && w.walk && one && one.M; M.busy = true; M.ask = null; C.add('is-blow'); await castleNoSound(500); if (alive()) { one.turn = 3.4; one.want = Math.atan2(w.walk.x - x, w.walk.z - z); w.closer(look(...(soba ? [1.18, [.10, 1.56, 0], 1.52, .10, 36] : [1.45, [.16, 1.12, 0], .90, .10, 36])).view, 1.5); await castleWait(soba ? 700 : 1100); for (let k = 0, t = w.E.time; k < 1 && alive();) { await new Promise(r => setTimeout(r, 16)); if (!alive()) break; k = Math.min(1, k + Math.min(.1, w.E.time - t) / (soba ? .5 : 1.1)); t = w.E.time; one.open = k; w.poke(1); } } if (alive()) { castlePlaySound('ayakashi'); castlePlaySound('deru'); w.jolt(1.3); if (soba) { await castleWait(1500); castleKotoOut(w, M, stall); } else await castleWait(1500); w.lamp.shrink(4.2); } if (alive()) w.zako.hit(one, true); await castleWait(700); C.remove('is-blow'); M.busy = false; if (V.michi !== M || !w.walk) return; one = null; M.ask = null; w.extras = (w.extras || []).filter(e => e.hid !== 'zako'); castleKotoOver(M, m, q); castleTalkEnd(); castleMichiFinds(); castleMichiHud(); await castleWait(900); const far = M.koto.find(o => o.at2); if (V.michi !== M || !w.walk || V.talk) return; if (far) { /* there is a light down the road */ w.walk.turnTo(...far.at2, -4); await castleWait(900); } if (V.michi === M && w.walk && !V.talk) castleMichiWord(soba ? 'm' : 's', castleLines('koto.nopperabo.' + (soba ? 'suji' : 'nige'))[0]); };
  const page = (id, line, next) => { const who = id === 's' ? castleMichiWho(castleMichiBody('s')) : castleMichiWho({ role: 'zako', id, m: 'p_so' }), go = () => castleChat(line, [['mc:koto:tsugi', 'つづき', 'is-main']]); M.ask = next; if (V.talk) { V.talk.who = who; go(); return; } const H = soba ? look(2.15, [.42, 1.66, 0], 1.46, .30, 44) : look(2.5, [.55, 1.45, .25], .74, .34, 42); H.view.keep = true; M.then = go; castleTalkTo(H.p, 'mc:then', { who, view: H.view }); };
  return { mute: soba, at2: soba ? [stall.x, stall.z] : null, end: () => { if (one && one.M) w.zako.away(one); one = null; }, walk() { come(); if (!soba && one && !this.still && Math.hypot(x - w.walk.x, z - w.walk.z) < 12) { this.still = true; w.lamp.shrink(2.4); } }, finds: () => { if (!one) return []; const f = soba ? [stall.x + n * 1.3, stall.z + c * 1.3] : [x, z]; return [{ id: 'koto:' + q.i, x: f[0], y, z: f[1], r: soba ? 3.7 : 3.4, need: -.2, bias: soba ? -2.4 : -1.2, say: soba ? '屋台の主に話す' : '声をかける' }]; }, use: () => { const L = castleLines('koto.nopperabo'); castleReach(null); if (soba) page('s', L[1], () => page('sobaya', L[2], face)); else page('s', L[0], face); } };
}
/** a lamp of the town goes out, and burns again when the journey is over */
function castleKotoOut(w, M, it) { const seed = it.seed; w.town.michi.kindle([it], false); castlePlaySound('kami'); castleKotoBack(M, () => { it.seed = seed; w.town.inst.dirty = true; w.town.michi.light(); }); }
function castleKotoBack(M, f) { const q = M.koto.find(o => o.back) || null, all = q ? q.back : []; all.push(f); if (!q) M.koto.push({ i: 9, at: 99, mute: true, back: all, end: () => all.forEach(g => g()) }); }
/** The black dragon, who is made of what was never said: everybody who got their voice back on the other roads has come to see one off. The first time, and then they have work to do */
function castleKotoOkuri(w, M, m, q) {
  if (m.n) return null; const T = w.town.michi, K = Object.keys(CASTLE_HITO).slice(1, 6), L = castleLines('koto.kokuryu'), said = new Set(); let next = 0; M.okuri = K.map((k, i) => { const [model, c1, c2, seed] = CASTLE_HITO[k], d = q.d + i * 9, [x, z] = T.beside(M.R, d, i & 1 ? 2.7 : -2.7), [X, Z] = T.beside(M.R, d - 5, 0); return castleMichiOne(w, { m: model, x, z, yaw: Math.atan2(X - x, Z - z), col: [c1, c2], seed, role: 'hito', id: k, hid: 'okuri:' + k }); });
  return { mute: true, end: () => { M.okuri = null; if (castleView.michi === M) castleMichiFolk(w, M); }, walk(now) { const s = w.walk, V = castleView; if (now < next) return; const i = M.okuri.findIndex((p, j) => !said.has(j) && Math.hypot(p.x - s.x, p.z - s.z) < 5.6); if (i < 0) return; said.add(i); next = now + 850; M.quiet = now + 2600; castleSpeak(M.okuri[i], false, L[i]); castlePlaySound('koe', { soft: 1 }); V.hover.met = true; V.greet = now + 2600; castlePin(); } };
}

// ==================== THE LAST OF THE WAY ====================
/** Five braziers, and all five pieces are there: as one comes by, each of them catches, and how that piece begins stands before one's eyes. The rest of it one says to oneself, and by the last of them one has gone through the whole story */
function castleKotoHi(w, M, m, now) {
  const T = w.town.michi, L = T.named(M.R, 'hi'), K = M.hi ||= { n: 0, next: 0, D: L.map(it => T.along(M.R, it.x, it.z)[0]) }, i = K.n; if (i >= L.length || now < K.next || M.d < K.D[i] - CASTLE_KOTO_SEE.fire) return; K.n++; K.next = now + 520; const it = L[i]; if (!i) castleDuck(true); castleKotoLight(w, M, [it], i, 1.2); w.zako.put('hi', [it.x, it.y + 1.30, it.z], 0, { size: .52, up: 0, seed: .12 + .17 * i });
  if (M.d > K.D[i] + 14) return; const p = castleKakera(castleMichiStory(m))[i], t = castleSentences(p.en)[0] || ''; if (!t && !p.ja) return; castleKotoMum(); castleCaption(t ? t.split(' ').length > 9 ? castleMichiHint(t) : t : p.ja, CASTLE_KAKERA[i][1], 3400, 'high'); const el = castleEl('castle-caption').querySelector('p'); if (el) el.dataset.raw = '';
}
