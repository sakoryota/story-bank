// Module 43: The journeys. Each of the seven yokai has carried a story of the lord's off in five pieces and handed them to small ones who do its work; a road leads out of the town to where it lives (js/castle/michi.js, and what is said there in js/42). On the way one gets the pieces back, one after another, says them aloud, carries some of them from one place to the next, and at the end of the road tells the whole story to whoever took it (js/40).
// What one does there is the practice in small, and by the end of a road the story has been put together once by hand. One thing can run out, and that is strength. It belongs to the journey and to nothing else: at nothing one wakes by the last fire. Gold, stories, pieces and strokes are never taken away.

// ==================== THE RULES ====================
/** stops: what a road brings, in this order; gives: which of the five pieces one has after it. hp: strength to begin with, calm: more for each of the seven that is at peace, roofHp: and for each time the tea house of that road was built on; blow: what a wrong answer costs there; low, sutra: when the monk begins to chant and what it gives back; meshi: what a rice ball gives back; still, drain: seconds of silence before the last of them, and what they cost; roof: what the tea house costs before any discount, and what it costs to make it finer; koe: for how many seconds a line is said, at least and at most; half: who knows this much of a story is asked in English first, and says a line without reading it. foes: who stands in the way there (zako.js); iu: who of them says the lines any road may hear; say: who speaks the lines of js/42: s, h, u, m are those who go along, x is whoever is met on that road */
const CASTLE_TABI = {
  stops: ['sign', 'mae', 'hito', 'yado', 'fumi', 'naka', 'saki', 'nushi'], gives: { mae: 0, yado: 1, fumi: 2, naka: 3, saki: 4 },
  hp: 100, calm: 10, roofHp: 5, blow: { mae: 20, naka: 25, saki: 30 }, low: 40, sutra: 30, meshi: 40, still: 5, drain: 10, roof: [90, 260], koe: [2.5, 9, 18], half: .34, kit: 5,
  foes: {
    mikoshi: { mae: ['chochin'], naka: ['kodama', 'hitotsume', 'kodama'], saki: ['tanuki'] },
    nurikabe: { mae: ['karakasa'], naka: ['karakasa', 'chochin'], saki: ['hitotsume'] },
    yamabiko: { mae: ['kappa'], naka: ['kodama', 'kodama', 'kodama'], saki: ['kappa'] },
    kamaitachi: { mae: ['tanuki'], naka: ['karakasa', 'onibi'], saki: ['onibi'] },
    tsuchigumo: { mae: ['hitotsume'], naka: ['onibi', 'onibi', 'onibi'], saki: ['onibi'] },
    nopperabo: { mae: ['kappa'], naka: ['chochin', 'hitotsume', 'chochin'], saki: ['kappa'] },
    kokuryu: { mae: ['onibi'], naka: ['tanuki', 'karakasa', 'hitotsume'], saki: ['onibi'] }
  },
  kizashi: { mikoshi: ['ashi', { left: true }], nurikabe: ['kami'], yamabiko: ['kuchibue'], kamaitachi: ['hayate', { k: 2.6 }], tsuchigumo: ['biwa'], nopperabo: ['zabun', { k: .3 }], kokuryu: ['bonsho'] },   /* what one hears before the last fight, after every other sound has gone out */
  iu: { 'michi.tabi': 'shumshumshum', 'michi.yobanashi': 'shum', 'michi.asa': 'shum' },
  say: {
    mikoshi: { sign: 'ssh', way: 'hss', futa: 'ushsu', hito: 'xs', yado: 'uuu', kizashi: 's', nushi: 's', ato: 's', owari: 'su' },
    nurikabe: { sign: 'shu', way: 'uhs', futa: 'hushs', hito: 'xs', yado: 'hhs', kizashi: 'h', nushi: 'u', ato: 'u', owari: 'hs' },
    yamabiko: { sign: 'suh', way: 'uuh', futa: 'muhhs', hito: 'xs', yado: 'mmm', kizashi: 'u', nushi: 's', ato: 'h', owari: 'sm' },
    kamaitachi: { sign: 'smh', way: 'hum', futa: 'hmush', hito: 'xs', yado: 'sshs', kizashi: 'h', nushi: 'm', ato: 'm', owari: 'hs' },
    tsuchigumo: { sign: 'suh', way: 'hum', futa: 'humus', hito: 'xs', yado: 'uuhu', kizashi: 'u', nushi: 'h', ato: 'h', owari: 'uh' },
    nopperabo: { sign: 'smh', way: 'uss', futa: 'msums', hito: 'xs', yado: 'mmm', kizashi: 'm', nushi: 's', ato: 'u', owari: 'ms' },
    kokuryu: { sign: 'suh', way: 'muh', futa: 'hmush', hito: 'xx', yado: 'sss', kizashi: 's', nushi: 's', ato: 'm', owari: 'shu' }
  }
};
/** Whoever goes along: how they look, sitting by the fire as well, and after: at the end of which road they join. bit: their art in what is kept of a journey; it can be used once between two fires */
const CASTLE_TOMO = {
  sayo: { m: 'p_onna', sit: 'k_onna', col: ['nasu', 'shu'], seed: .80, kind: 'onna', bit: 1 }, hayato: { m: 'p_ashigaru', sit: 'k_chonin', col: ['shu', 'iron'], off: ['navy', 'shu'], seed: .35, kind: 'samurai', bit: 2 },
  unkai: { m: 'p_so', sit: 'k_so', col: ['ochre', 'tea'], seed: .17, kind: 'so', bit: 4, after: 'mikoshi' }, maruko: { m: 'p_nanban', sit: 'k_shonin', col: ['navy', 'deepred'], seed: .71, kind: 'nanban', bit: 0, after: 'yamabiko' }
};
/** and who is met on each of the roads */
const CASTLE_HITO = { mikoshi: ['p_onna', 'moss', 'cream', .33], nurikabe: ['p_aku', 'plum', 'gold', .40], yamabiko: ['p_sendo', 'indigo', 'straw', .62], kamaitachi: ['p_ninsoku', 'shu', 'white', .52], tsuchigumo: ['p_chonin', 'iron', 'cream', .81], nopperabo: ['p_banto', 'tea', 'gold', .44], kokuryu: ['p_onna', 'moss', 'cream', .33] };
/** the five pieces of a story: a sign for each, and what it is */
const CASTLE_KAKERA = [['出', '出だし'], ['場', '場面'], ['行', 'したこと'], ['数', '数'], ['結', '結び']];
/** what is asked at each place, the first thing first. Every kind belongs to one place, so that no answer stands on a page before its turn; what belongs to none of them is asked when a story has nothing else */
const CASTLE_ASKS = { mae: ['okori', 'kakidashi', 'ana.open'], yado: ['bamen', 'tsuzuki', 'ana.st'], naka: ['kekka', 'kazu', 'ana.result', 'akashi', 'ana.action', 'tejun'], saki: ['shime'], '': ['hoka', 'jibun', 'naosu', 'chikara'] };
/** what the servants on each of the roads like to ask, because of whom they serve: for whole lines where a mountain repeats them, for the order of things where the wind tears letters up, for numbers where nobody has a face, and on the last road for what an interviewer wants to know */
const CASTLE_KUSE = { mikoshi: ['okori', 'kekka'], nurikabe: ['ana.open', 'ana.action', 'ana.result'], yamabiko: ['kakidashi', 'ana.result', 'tejun'], kamaitachi: ['kakidashi', 'tejun', 'ana.action'], tsuchigumo: ['okori', 'tejun', 'kekka'], nopperabo: ['ana.open', 'kazu', 'akashi'], kokuryu: ['kakidashi', 'jibun', 'hoka', 'akashi'] };
/** who stands in the way: the first time those a road is known for, and after that others. Only a kappa stays where there is water */
const castleMichiFoes = (k, n = 0) => { const R = ['chochin', 'karakasa', 'hitotsume', 'kodama', 'tanuki', 'onibi']; return Object.fromEntries(Object.entries(CASTLE_TABI.foes[k]).map(([p, L]) => [p, L.map(z => R.includes(z) ? R[(R.indexOf(z) + n) % R.length] : z)])); };

/** The journeys that are under way, one for each road at most: { k: { k, sid: the story, ask: its question, n: how often that road has been gone to its end before, at: how many stops are behind one, got: the pieces, one bit each, hp, kit, arts: those that are used up, slips, boxes: what has been picked up by the wayside, koto: what has happened that belongs to this road alone (js/44), t } }. One that has been gone to its end in the meantime, here or on another device, is none any more */
function castleMichiClean(M, to, { int, str, obj, has }) {
  const out = {}; for (const k of Object.keys(CASTLE_YOKAI)) { const m = has(M, k) ? obj(M[k]) : {}, sid = str(m.sid, 80), n = int(m.n, 0, 9999), kit = obj(m.kit); if (!sid || (to[k] || 0) > n) continue; out[k] = { k, sid, ask: str(m.ask, 80), n, at: int(m.at, 0, CASTLE_TABI.stops.length - 1), got: int(m.got, 0, 31), hp: int(m.hp, 1, 400, CASTLE_TABI.hp), kit: { meshi: int(kit.meshi, 0, CASTLE_TABI.kit), mamori: int(kit.mamori, 0, CASTLE_TABI.kit) }, arts: int(m.arts, 0, 7), slips: int(m.slips, 0, 15), boxes: int(m.boxes, 0, 3), koto: int(m.koto, 0, 7), t: int(m.t, 0, 9e15) }; } return out;
}
/** Of two devices the one that went on last is right about each road. Where both are on the same way with the same story, neither goes back behind what the other one has reached and won */
function castleMichiLater(a, b) { const out = { ...a }; for (const [k, m] of Object.entries(b || {})) { const o = out[k]; if (!o) { out[k] = m; continue; } const L = m.t > o.t ? m : o, E = L === m ? o : m; out[k] = L.sid === E.sid && L.n === E.n ? { ...L, at: Math.max(L.at, E.at), got: L.got | E.got, slips: L.slips | E.slips, boxes: L.boxes | E.boxes, koto: L.koto | E.koto } : L; } return out; }
const castleMichiAhead = (a, b) => Object.entries(a || {}).some(([k, m]) => m.t > ((((b || {})[k]) || {}).t || 0));

/** does this one belong to the journey one is on, so that leaving them is a step of it? Whoever of the town one meets by the way is left like anybody else */
const castleMichiHolds = who => { const M = castleView.michi; return Boolean(M && (M.over || who.role === 'tomo')); };
/** The story of this journey has been taken out of the book, here or on another device: there is nothing left to win back on this road, and one goes home */
function castleMichiGone() { const V = castleView, M = V.michi, ct = ensureCastleTownState(); if (!M || M.gone || V.fading) return; M.gone = true; castleMichiQuiet(); castleTalkEnd(); if (M.cho) castleMichiCho(false); delete ct.michi[M.k]; castleSay('この旅の話は、もう帳面にない'); castleYoLeave(); }

/** how much strength one has for a road */
const castleMichiMost = (ct, k) => CASTLE_TABI.hp + CASTLE_TABI.calm * castleYoCalm(ct).length + CASTLE_TABI.roofHp * (ct.chaya[k] || 0);
const castleMichiStory = m => m && (state.stories || []).find(s => s && s.id === m.sid) || null;
/** the journey on the road of k, or null: none has been begun, or its story is gone */
const castleMichiNow = (ct, k) => castleMichiStory(ct.michi[k]) ? ct.michi[k] : null;
/** Who goes along. Two of them from the beginning; the monk and the sailor once it is quiet at the end of the road where they are met */
const castleMichiWith = (ct, k) => Object.keys(CASTLE_TOMO).filter(id => { const a = CASTLE_TOMO[id].after; return !a || !castleYoLeft(ct, a) && (k !== a || ct.michiTo[a] > 0); });
/** is there an art that has not been used since the last fire? */
const castleMichiArt = (ct, m, id) => castleMichiWith(ct, m.k).includes(id) && !(m.arts & CASTLE_TOMO[id].bit);
function castleMichiVow(ct, k, q) { return ct.michi[k] = { k, sid: q.storyId, ask: q.id, n: ct.michiTo[k] || 0, at: 0, got: 0, hp: castleMichiMost(ct, k), kit: { meshi: 1, mamori: 0 }, arts: 0, slips: 0, boxes: 0, koto: 0, t: Date.now() }; }
/** a stop is behind one */
function castleMichiPass(m, stop) { m.at = Math.max(m.at, CASTLE_TABI.stops.indexOf(stop) + 1); m.t = Date.now(); castleSave(); }
/** Something strikes. The soldier steps in, once between two fires, or a charm takes it; else strength goes. When little is left the monk begins to chant, by himself and once as well. Gives { by: who took it, lost, back } */
function castleMichiStruck(ct, m, n) {
  const r = { by: '', lost: 0, back: 0 }; m.t = Date.now(); if (castleMichiArt(ct, m, 'hayato')) { m.arts |= CASTLE_TOMO.hayato.bit; r.by = 'hayato'; return r; } if (m.kit.mamori) { m.kit.mamori--; r.by = 'mamori'; return r; }
  r.lost = Math.min(m.hp, n); m.hp -= r.lost; if (m.hp && m.hp <= CASTLE_TABI.low && castleMichiArt(ct, m, 'unkai')) { m.arts |= CASTLE_TOMO.unkai.bit; r.back = Math.min(CASTLE_TABI.sutra, castleMichiMost(ct, m.k) - m.hp); m.hp += r.back; } return r;
}
/** by the fire everything comes back */
function castleMichiRested(ct, m) { m.hp = castleMichiMost(ct, m.k); m.arts = 0; m.t = Date.now(); }
const castleMichiFind = (m, what, n = 1) => { const was = m.kit[what]; m.kit[what] = Math.min(CASTLE_TABI.kit, was + n); return m.kit[what] - was; };
/** The story has been told at the end of its road (js/17 asks as soon as it is counted): the journey is over. It leaves a point of fame, and something for somebody in the town. yo: the stroke it was, when a yokai stood there */
function castleMichiTold(ct, sid, yo) {
  const on = castleView.michi, m = on && ct.michi[on.k]; if (!m || m.at < CASTLE_TABI.stops.length - 1 || !(yo ? yo.k === m.k : sid === m.sid && !castleYoLeft(ct, m.k))) return null; ct.michiTo[m.k] = m.n + 1; delete ct.michi[m.k]; castleBoon(ct, 'meisei', 1); ct.growth += CASTLE_TOI.growth; const G = Object.keys(CASTLE_GIFTS), gift = G[Math.floor(castleHash(m.k + m.n + 'miyage') * G.length)]; castleMichiGift(ct, gift); castleNote(ct, 'yokai', '「' + castleLines('dochu.' + m.k)[0] + '」の道を、終わりまで歩いた'); on.over = m; on.gift = gift; return { k: m.k, gift };
}
function castleMichiGift(ct, g) { ct.bag[g] = Math.min(9, (ct.bag[g] || 0) + 1); }

// ==================== THE FIVE PIECES ====================
/** what each of them holds, in both languages as far as the story has them */
function castleKakera(s) {
  const c = s.script || {}, l = (s.lps || [])[0] || {}, E = castleSentences(c.result), N = castleNumbers(s).map(q => q.line), one = (t, n = 1) => castleSentences(t).slice(0, n).join(' '), beats = (s.beats || []).map(castleTidy).filter(Boolean);
  return [[s.hook, one(c.open) || l.leadEn], [s.context, one(c.st, 2)], [beats.join(' → '), one(c.action)], [s.metric, E.find(t => N.includes(t)) || N[0] || E[0]], [s.close, l.closeEn || (E.length > 1 ? E[E.length - 1] : '')]].map(([ja, en]) => ({ ja: castleTidy(ja), en: castleTidy(en) }));
}
/** What one says for the pieces I, sentence by sentence, and the Japanese one goes by. Of what was done there is more to say than its card holds */
function castleMichiLines(s, I) { const P = castleKakera(s), act = (s.script || {}).action, all = i => i === 2 && I.length < 2; return { en: I.flatMap(i => castleSentences(all(i) && act || P[i].en).slice(0, 5)), ja: I.flatMap(i => all(i) ? (s.beats || []).map(castleTidy).filter(Boolean) : P[i].ja ? [P[i].ja] : []) }; }
/** sentences that have stood on a page of this journey: whoever has read them once says them by heart */
const castleMichiSeen = (M, t) => { for (const q of castleSentences(t)) (M.seen ||= new Set()).add(q); };
function castleKakeraHtml(s, i, listen = true) {
  const p = castleKakera(s)[i], e = escapeHtml; return `<section class="ct-kk"><i aria-hidden="true" data-raw data-e="${i + 1}"><bdi>${CASTLE_KAKERA[i][0]}</bdi></i><h4>${CASTLE_KAKERA[i][1]}</h4>${p.ja ? castleToiText(e(p.ja)) : ''}${p.en && !p.ja.includes(p.en) ? castleToiText(e(p.en)) : ''}${p.ja || p.en ? '' : '<p class="ct-toi-note">この話には、まだ書かれていない</p>'}${p.en && listen ? `<button type="button" class="ct-kata-btn" data-act="michi" data-id="kiku:${i}">英語を聞く</button>` : ''}</section>`;
}
/** all five, one after another */
const castleMichiAll = () => { const s = castleMichiStory(castleMichiM()); return `<div class="ct-mc-all">${CASTLE_KAKERA.map((_, i) => castleKakeraHtml(s, i, false)).join('')}</div>`; };
/** is this the story whose pieces one has just put together? */
const castleMichiSame = id => { const M = castleView.michi, m = M && !M.over && castleMichiM(); return Boolean(m && m.sid === id); };
/** one sign for each of them: full once one has it */
const castleMichiSigns = (got, cls = '') => `<p class="ct-mc-go ${cls}" aria-label="${CASTLE_KAKERA.filter((_, i) => got >> i & 1).length} / ${CASTLE_KAKERA.length}">${CASTLE_KAKERA.map(([c], i) => `<i class="${got >> i & 1 ? 'is-on' : ''}" data-raw data-e="${i + 1}"><bdi>${c}</bdi></i>`).join('')}</p>`;
/** the sentences a question turns on, as bare letters */
const castleMichiAbout = q => [q.full || q.opts[q.right].t, q.ask === 'tsuzuki' ? q.cue : ''].flatMap(castleSentences).map(castleBare).filter(Boolean);
/** it is asked, and what it turned on is remembered for as long as one is on this road */
function castleMichiAsks(M, q) { M.toi = q; M.lines = [...(M.lines || []), ...castleMichiAbout(q)]; }
/** The next question of a place, or null. used: the kinds that have been asked already; a card that has been answered before comes with other words the next time. What this road likes to ask comes first, and a sentence that has been asked for on the way is not asked for again in another dress, as long as there is anything else */
function castleMichiToi(ct, m, stop, used = []) {
  const lines = (castleView.michi || {}).lines || [], own = CASTLE_ASKS[stop] || [], any = CASTLE_ASKS[''], love = (CASTLE_KUSE[m.k] || []).filter(k => own.includes(k) || stop === 'naka' && any.includes(k)), more = own.filter(k => !love.includes(k)), by = more.length ? (m.n || 0) % more.length : 0, L = [...love, ...more.slice(by), ...more.slice(0, by)], en = k => /^(kakidashi|ana|tsuzuki|kekka|jibun|hoka)/.test(k), known = castleToiOf(ct, m.sid).known > CASTLE_TABI.half; let left = null;
  for (const k of new Set([...(known ? [...L.filter(en), ...L.filter(k => !en(k))] : L), ...any])) { if (used.includes(k)) continue; for (let i = 0, was = ''; i < 4; i++) { const q = castleMichiMake(ct, m, k, null, i), about = q ? castleMichiAbout(q) : []; if (!q || about.join() === was) break; was = about.join(); left ||= q; if (!about.some(t => lines.includes(t))) return q; } } return left;
}
/** was: the question that was missed; it comes back as it was, its answers in another order. more: so many cards further on than it would be its turn */
function castleMichiMake(ct, m, kind, was = null, more = 0) { const D = castleToiData(), s = D.stories.find(q => q.id === m.sid), { n, lv } = was || castleToiTurn(ct, m.sid + '|' + kind); return s ? castleToiMake(s, kind, D, n + more, String(performance.now()), lv) : null; }
/** What was done, in up to four parts that have one order: in Japanese while the story is new, and later the first English sentence of it, cut where one would breathe */
function castleMichiParts(s, known) {
  const beats = [...new Set((s.beats || []).map(castleTidy).filter(Boolean))], W = castleSentences((s.script || {}).action).filter(t => !CASTLE_JA.test(t)).map(t => t.split(' ')).find(w => w.length >= 9), cut = () => { const n = Math.min(4, Math.floor(W.length / 3)), at = [0]; for (let i = 1; i < n; i++) { const mid = W.length * i / n; let b = Math.round(mid), best = 9; for (let j = Math.max(at[i - 1] + 2, Math.round(mid) - 2); j <= Math.min(W.length - 2, Math.round(mid) + 2); j++) { const k = Math.abs(j - mid) - (/[,;:]$/.test(W[j - 1]) ? 3 : 0) - (/^(and|but|to|by|for|with|from|into|that|which|so|because|before|after|while|in|on|of|at)$/i.test(W[j]) ? 1.5 : 0); if (k < best) { best = k; b = j; } } at.push(b); } return at.map((a, i) => W.slice(a, at[i + 1]).join(' ')); };
  const E = W && (known || beats.length < 2) ? cut() : []; if (new Set(E.map(castleBare)).size === E.length && E.length > 2) return E; if (beats.length < 2) return []; const n = beats.length; return n <= 4 ? beats : [0, 1, 2, 3].map(i => beats[Math.round(i * (n - 1) / 3)]);
}

// ==================== OUT ON THE ROAD ====================
/** how far along a stop lies, in metres */
const castleMichiSpot = (R, stop) => stop === 'nushi' ? R.L : stop === 'fumi' ? R.at.naka - 24 : R.at[stop] || 0;
/** the hour of the day d metres along a road: one sets out in the last sun, rests at dusk, and the end of it lies in the night */
const CASTLE_LATE = { nopperabo: 1.1 }; /* hours later than elsewhere: who has no face is met at dusk */
function castleMichiHour(R, d) { const o = CASTLE_LATE[R.k] || 0, P = [[0, 16.3 + o], [R.at.yado - 30, 18.2 + o * .6], [R.at.yado + 20, 19.1 + o * .3], [R.at.naka, 20.3], [R.at.saki, 21]]; let i = 0; while (i < P.length - 2 && d > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], u = Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * u; }
/** To the road of one of the seven: the one that is next, or one that is at peace and whose road one likes to go again. A journey that has been begun goes on where it was left; a story that is asked for begins one, as long as nothing has been got back of another */
async function castleMichiGo(k) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!w || !CASTLE_YOKAI[k] || V.fading || V.replay || V.skip) return false; if (V.talk) castleTalkEnd(); const want = V.asks; V.asks = null; let m = castleMichiNow(ct, k);
  if (!m || want && !m.at && want.storyId !== m.sid) { const q = want || castleYoStory(ct, k); if (!q) { castleRefuse('話をひとつ書きとめると、妖に挑める'); return false; } m = castleMichiVow(ct, k, q); castleSave(); }
  const R = w.town.michi.road(k), d = m.at ? Math.min(castleMichiSpot(R, CASTLE_TABI.stops[m.at - 1]) + 3, R.L - 24) : 1.6, [x, z, a, b] = w.town.michi.beside(R, d, 0); if (!await castleJump([x, z, Math.atan2(-a, -b) * 180 / Math.PI], { name: castleLines('dochu.' + k)[0], dark: () => castleMichiOpen(k) })) return false;
  const M = V.michi, alive = () => V.michi === M && w.walk && !V.talk; castlePlaySound('suzu'); await castleWait(m.at ? 600 : 1000); if (!alive()) return true; if (!castleMichiM()) return true; if (castleMichiM().at) castleMichiWord('s', castleMichiLine('michi.modori', new Date().getDate())); else castleMichiSign(); return true;
}
/** what is kept of the journey one is on; after the story has been told, as it was at that moment */
function castleMichiM(ct = ensureCastleTownState()) { const M = castleView.michi; return M ? ct.michi[M.k] || M.over || null : null; }
/** what the way out of the street is called */
function castleMichiUp(t) { const b = castleEl('castle-walk').querySelector('.ct-up'); if (b) b.textContent = t; }
/** everything that belongs to a road is set up while nobody sees it: who goes along, who waits there, the fire, what lies by the wayside, and the hour */
function castleMichiOpen(k) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(), m = ct.michi[k], T = w.town.michi, R = T.road(k), F = castleMichiFoes(k, m.n), M = V.michi = { k, R, d: 0, off: 0, hour: 0, said: {}, boxes: [], slips: [], foe: null, tale: null, koe: null, camp: null, hito: null, rest: null, over: null, gift: '', fire: T.hearth(R), at: performance.now() };
  castleEl('view-castle').classList.add('has-michi'); castleMichiUp('町へ帰る'); M.left = (w.walk.horse ? 1 : 0) + (w.shows.pals.some(d => d.own) ? 2 : 0); if (w.walk.horse) w.walk.dismount(); V.minute = Infinity; w.tabi = true; [M.d, M.off] = T.along(R, w.walk.x, w.walk.z); M.hour = castleMichiHour(R, M.d); w.setHour(M.hour, true); castleWhen(ct); w.lamp.on = true; w.shows.keep(false); w.zako.clear();
  const [fx, fy, fz] = M.fire; w.zako.put('takibi', M.fire, .4); w.zako.put('hi', M.fire, 0); if (m.at <= 2) { const [model, c1, c2, seed] = CASTLE_HITO[k], [x, z] = T.beside(R, R.at.hito, 1.7), [X, Z] = T.beside(R, R.at.hito - 6, 0); M.hito = castleMichiOne(w, { m: model, x, z, yaw: Math.atan2(X - x, Z - z), col: [c1, c2], seed, role: 'hito', id: k, hid: 'hito:' + k }); }
  const guest = castleMichiGuest(ct, k); if (guest && m.at <= 3) { const O = CASTLE_TOMO[guest], [x, z] = T.beside(R, R.at.yado, 0), a = Math.atan2(x - fx, z - fz) + 2.3; M.rest = castleMichiOne(w, { m: guest === 'maruko' ? O.m : O.sit, x: fx + Math.sin(a) * 1.7, z: fz + Math.cos(a) * 1.7, yaw: a + Math.PI, col: O.col, seed: O.seed, role: 'tomo', id: guest, hid: 'rest:' + guest, mute: true }); }
  castleMichiFolk(w, M); castleMichiTomo(w, M); castleMichiBoxes(w, M, m); castleKotoLay(w, M, m); if (m.at === 4) castleMichiSlips(w, M, m); w.zako.ready(...new Set([...F.mae, ...F.naka, ...F.saki])); if (castleYoLeft(ct, k)) w.yo.ready(k); castleMichiFinds(); castleMichiHud(true); castleEl('castle-mc-e').dataset.k = k; M.ezu = null; castleMichiEzu(w, M, true);
}
/** the one who is met by the fire of this road, and does not go along yet */
const castleMichiGuest = (ct, k) => { const id = Object.keys(CASTLE_TOMO).find(q => CASTLE_TOMO[q].after === k); return id && !castleMichiWith(ct, k).includes(id) ? id : ''; };
const castleMichiOne = (w, o) => ({ st: .37, go: 0, v: .01, s: 1.04, ...o, y: w.town.works.floor(o.x, o.z), col: w.L.pal[o.col[0]] | w.L.pal[o.col[1]] << 6 });
/** whoever stands or sits by this road */
function castleMichiFolk(w, M) { const mine = e => /^(hito|rest|camp|okuri):/.test(e.hid || ''); w.extras = (w.extras || []).filter(e => !mine(e)).concat([M.hito, ...(M.okuri || []), ...(M.camp ? Object.values(M.camp) : [M.rest])].filter(Boolean)); w.cast(); w.poke(2); }
/** Those who go along, beside the lord. Whoever was met by the fire comes too from there on, though he is not one of them before the end */
function castleMichiTomo(w, M) { const ct = ensureCastleTownState(), m = castleMichiM(ct), g = castleMichiGuest(ct, M.k); w.tomo.set([...castleMichiWith(ct, M.k), ...(g && m && m.at >= 4 ? [g] : [])].map(id => { const O = CASTLE_TOMO[id]; return { id, m: O.m, col: w.L.pal[O.col[0]] | w.L.pal[O.col[1]] << 6, seed: O.seed, s: 1.04 }; })); }
/** A spot u metres off the road, d metres along it, to which one can walk and which can be seen from the road, neither high up a slope nor far below it; where the way is shut, as far out as one gets: [x, y, z], or null */
function castleMichiAside(w, R, d, u) { const F = w.scout, T = w.town.michi, e = Math.sign(u); let [x, z] = T.beside(R, d, 0), y = w.town.works.floor(x, z), at = null; const y0 = y; for (let r = .5; r <= Math.abs(u); r += .5) { [x, z] = T.beside(R, d, e * r); F.square(x, z); const [h, shut] = F.probe(x, z, y); if (shut || Math.abs(h - y) > .55 || Math.abs(h - y0) > 2.6 || F.wet(x, z, h)) break; y = h; at = [x, h, z, r]; } return at && at[3] >= 4 ? at : null; }
/** n things laid out between two points of a road, left and right of it in turn. Somewhere else each time one comes, and always where one can get to */
function castleMichiStrew(w, M, n, from, to, near, far, salt) {
  const H = q => castleHash(M.k + castleMichiM().n + salt + q), L = []; for (let i = 0; i < n; i++) { let at = null; for (let j = 0; j < 7 && !at; j++) { const d = from + (to - from) * (i + .2 + .6 * H('d' + i + j)) / n, side = ((i + j + (H('s') < .5 ? 1 : 0)) & 1) ? 1 : -1; at = castleMichiAside(w, M.R, d, side * (near + (far - near) * H('u' + i + j))); } if (!at) { const [x, z] = w.town.michi.beside(M.R, from + (to - from) * (i + .5) / n, i & 1 ? 1.4 : -1.4); at = [x, w.town.works.floor(x, z), z]; } L.push(at); } return L;
}
/** two chests on each road, a good way off it */
function castleMichiBoxes(w, M, m) { const A = M.R.at, P = [...castleMichiStrew(w, M, 1, A.mae + 20, A.yado - 30, 13, 26, 'hako'), ...castleMichiStrew(w, M, 1, A.naka + 20, A.saki - 20, 13, 26, 'hako2')]; M.boxes = P.map(([x, y, z], i) => { const [d] = w.town.michi.along(M.R, x, z), [rx, rz] = w.town.michi.beside(M.R, d, 0), open = m.boxes >> i & 1; return { i, x, y, z, d, open, q: w.zako.put('tsuzura', [x, y, z], Math.atan2(rx - x, rz - z), { open }) }; }); }
/** the words the wind has carried off the road, as slips of paper that shine */
function castleMichiSlips(w, M, m) {
  for (const s of M.slips) if (s.q) w.zako.away(s.q); const S = castleMichiStory(m), L = castleMichiParts(S, castleToiOf(ensureCastleTownState(), m.sid).known > CASTLE_TABI.half), A = M.R.at, P = castleMichiStrew(w, M, L.length, A.yado + 40, A.naka - 36, 8, 21, 'fumi'); M.slips = L.map((t, i) => ({ i, t, at: 0 })); const order = L.map((_, i) => i).sort((a, b) => castleHash(m.k + m.n + 'o' + a) - castleHash(m.k + m.n + 'o' + b));
  order.forEach((i, j) => { const s = M.slips[i], [x, y, z] = P[j]; Object.assign(s, { x, y, z, d: w.town.michi.along(M.R, x, z)[0], got: m.slips >> i & 1 }); if (!s.got) s.q = w.zako.put('fumi', [x, y, z], castleHash('y' + i) * 6, { seed: castleHash('f' + i) }); });
}
/** what one can do something with here (touch.js) */
function castleMichiFinds() {
  const V = castleView, w = V.world, M = V.michi, m = castleMichiM(); if (!w || !M || !m) return; const F = []; if (m.at === 3 && !M.camp) F.push({ id: 'hi', x: M.fire[0], y: M.fire[1], z: M.fire[2], r: 4.2, need: -.3, say: '火のそばで休む' }); for (const b of M.boxes) if (!b.open) F.push({ id: 'hako:' + b.i, x: b.x, y: b.y, z: b.z, r: 2.8, say: 'つづらを開ける' }); F.push(...castleKotoFinds(M, m)); w.finds = F; w.touch.at = 0;
}
/** put down on the road, d metres along it, and looking the way it goes */
function castleMichiPut(d) {
  const w = castleView.world, s = w.walk, M = castleView.michi, [x, z, a, b] = w.town.michi.beside(M.R, Math.max(1, Math.min(M.R.L, d)), 0), y = w.town.works.floor(x, z); Object.assign(s, { x, z, y, h: y, goal: null, auto: false, v: [0, 0] }); s.put(); s.yaw = s.gy = Math.atan2(-a, -b) * 180 / Math.PI; s.pitch = s.gp = -7; s.me.yaw = Math.atan2(a, b); s.feet.at = [1e9, 1e9]; s.feet.gather(x, z); w.keys.clear(); w.mix = null; w.tomo.face(null); w.tomo.gather(); [M.d, M.off] = [d, 0]; w.touch.now = null; w.poke(4);
}
/** Something changes while the eyes are closed: true when one is still on the same journey as they open. The name of the road was read when one came, and is not written again */
async function castleMichiDark(change, sound) { const V = castleView, M = V.michi, t = castleHere(V.world); (V.named ||= {})[t] = performance.now(); await castleThrough(() => { if (V.michi === M) change(); }, sound); return Boolean(M) && V.michi === M; }
/** everything of it is gone again, except what js/17 keeps */
function castleMichiEnd() { castleMichiRetsu(false);
  const V = castleView, w = V.world, M = V.michi; if (!M) return; castleMichiQuiet(); if (w) { castleKotoEnd(w, M); w.rooted = w.lamp.full = false; } V.michi = null; castleEl('view-castle').classList.remove('has-michi', 'is-blow', 'is-bare-hud', 'has-cho'); castleMichiUp('空へ戻る'); for (const id of ['castle-mc', 'castle-mc-kake', 'castle-mc-cho']) { const el = castleEl(id); el.hidden = true; el.innerHTML = ''; } castleEl('castle-mc-e').hidden = true;
  if (!w) return; w.tabi = false; w.zako.clear(); w.tomo.clear(); w.finds = []; w.extras = (w.extras || []).filter(e => !/^((hito|rest|camp|okuri):|zako$)/.test(e.hid || '')); if (w.walk) w.cast();
}

// ==================== WHO SPEAKS ====================
/** somebody of the road, as every page of speech wants them (js/24) */
function castleMichiWho(p) {
  const zako = p.role === 'zako', [name, rank] = castleLines((zako ? 'zako.' : p.role === 'hito' ? 'hito.' : 'tomo.') + p.id), kind = zako ? 'zako' : p.role === 'hito' ? { p_onna: 'onna', p_aku: 'kuge' }[p.m] || 'man' : CASTLE_TOMO[p.id].kind; return { id: { hito: 'x', zako: 'z', tomo: 't' }[p.role] + p.id, name, rank, trade: '', known: true, lead: false, lp: '', role: p.role, sells: '', m: p.m, kind };
}
const castleMichiBody = c => { const w = castleView.world, M = castleView.michi, id = { s: 'sayo', h: 'hayato', u: 'unkai', m: 'maruko' }[c]; return c === 'x' ? M.hito : M.camp && M.camp[id] || w.tomo.of(id) || (M.rest && M.rest.id === id ? M.rest : null) || w.tomo.list[0]; };
/** One turns to somebody, and then something happens. Whoever spoke before is let go */
function castleMichiTo(c, go) {
  const V = castleView, w = V.world, M = V.michi, T = V.talk, p = castleMichiBody(c); if (!p) return; const who = castleMichiWho(p), view = M.camp ? castleMichiFireside(w, M, p) : null; if (!T) { M.then = go; castleTalkTo(p, 'mc:then', { who, view }); return; } if (T.p !== p) { T.q = w.converse(p, view); T.p = p; T.who = who; } go();
}
/** the lines of js/42, each with the one who says it */
const castleMichiSaid = (key, letters) => castleLines(key).map((t, i) => [letters[Math.min(i, letters.length - 1)], t]);
/** One of the ways to say what is said on every road: another one on the next road, and when one comes again. more: it is said more than once on the way */
const castleMichiLine = (key, more = 0) => { const M = castleView.michi, m = M && castleMichiM(), L = castleLines(key); return L[((M ? Object.keys(CASTLE_YOKAI).indexOf(M.k) : 0) + (m ? m.n || 0 : 0) + more) % L.length] || ''; };
/** what any of them may say on any road, as long as they are there */
const castleMichiHere = key => { const W = castleMichiWith(ensureCastleTownState(), castleView.michi.k); return castleMichiSaid(key, CASTLE_TABI.iu[key]).filter(([c]) => W.some(id => id[0] === c)); };
/** What they say at three places while one walks: the first time what this road is about, the second time what has become of it, and then whatever comes to their minds. Where something is about to happen that belongs to this road alone the word is about that */
function castleMichiWay(M, m) {
  const k = M.k, L = castleMichiSaid('dochu.' + k + '.way', CASTLE_TABI.say[k].way); if (!m.n) return L; if (m.n & 1) return castleMichiSaid('dochu.' + k + '.futa', CASTLE_TABI.say[k].futa).slice(0, 3); const P = castleMichiHere('michi.tabi'), i = Object.keys(CASTLE_YOKAI).indexOf(k) * 3 + m.n * 2; return [1, 3, 6].map((at, j) => castleKotoNear(M, at) ? L[j] : P[(i + j * 5) % P.length]);
}
/** and by the fire, once everybody has been heard there */
function castleMichiYobanashi(M, m) { const L = m.n & 1 ? castleMichiSaid('dochu.' + M.k + '.futa', CASTLE_TABI.say[M.k].futa).slice(3) : [], P = castleMichiHere('michi.yobanashi'); return L.length ? L : [['s', castleMichiLine('michi.yasumi')], P[(Object.keys(CASTLE_YOKAI).indexOf(M.k) + m.n / 2) % P.length]].filter(Boolean); }
/** Some lines, one after another, each from whoever says it. end: what follows them, or what stands on the last of them: { picks, body } */
function castleMichiTale(L, end) { castleView.michi.tale = { L, i: 0, end }; castleMichiPage(); }
function castleMichiPage() {
  const M = castleView.michi, t = M && M.tale; if (!t) return; if (t.i >= t.L.length) { M.tale = null; t.end(); return; } const [c, line, body = ''] = t.L[t.i++], last = t.i >= t.L.length && typeof t.end !== 'function' ? t.end : null; if (last) M.tale = null; castleMichiTo(c, () => castleChat(line, last ? last.picks : [['mc:on', 'つづき', 'is-main']], last && last.body || body));
}
/** a word while one walks, over the head of whoever says it */
function castleMichiWord(c, line) { const V = castleView, p = V.michi && castleMichiBody(c); if (!p || V.talk || !line) return false; castleSpeak(p, false, line); castlePlaySound('koe', { soft: 1 }); V.hover.met = true; V.greet = performance.now() + 2600 + line.length * 85; castlePin(); return true; }

/** E, before somebody of the road: who goes along has something on their mind, and who was met there is glad to see one again */
function castleMichiHail(p) { const M = castleView.michi, L = castleLines(p.role === 'hito' ? 'dochu.' + p.id + '.rei' : 'hanashi.' + p.id), n = M ? (M.hails ||= {})[p.id] = (M.hails[p.id] ?? -1) + 1 : 0; if (!L.length) return; castleSpeak(p, true, L[p.role === 'hito' ? 0 : n % L.length]); castleView.hover.met = true; castleView.greet = performance.now() + 5200; castlePin(); }

// ==================== THE STOPS ====================
/** a press on a page of the journey */
function castleMichiStep(id) {
  const V = castleView, M = V.michi, T = V.talk, [, k, a] = id.split(':'), m = castleMichiM(); if (!M || !m) { castleTalkEnd(); return; } if (!castleMichiStory(m)) { castleMichiGone(); return; }
  switch (k) {
    case 'then': { const f = M.then; M.then = null; if (f) f(); break; }
    case 'on': castleMichiPage(); break;
    case 'iku': castleMichiOnward(); break;
    case 'hoka': { (M.skip ||= []).push(m.sid); const ct = ensureCastleTownState(), q = castleYoStory(ct, M.k, M.skip); if (q) { castleMichiVow(ct, M.k, q); castleSave(); castleMichiHud(true); } castleChat('', T.picks, castleMichiCard()); break; }
    case 'chaya': castleMichiFromRoof(); break;
    case 'kotae': castleMichiAnswer(Number(a)); break;
    case 'tsugi': castleMichiTurn(); break;
    case 'kachi': castleMichiWon(); break;
    case 'hiku': castleMichiBack(); break;
    case 'taore': castleMichiFall(); break;
    case 'koe': castleMichiListen(); break;
    case 'ieta': castleMichiSpoke(); break;
    case 'yame': castleMichiQuiet(); castleMichiKoePage(); break;
    case 'miru': M.koe.hide = false; if (M.koe.step === 'kiku') castleMichiKoeDraw(); else castleMichiKoePage(); break;
    case 'erabu': { const K = M.koe; M.koe = null; K.instead(); break; }
    case 'hakobu': castleMichiCarried(); break;
    case 'yado': castleMichiOwe(1, () => castleMichiThrough([0, 1], 'h', 'michi.toshi', 'yado', castleMichiStory2)); break;
    case 'tsunagu': castleMichiThrough([2], 's', 'michi.tsunagu', 'fumi', said => { castleMichiOnward(); if (said) castleWait(1500).then(() => { if (V.michi === M) castleMichiWord('s', castleMichiLine('michi.tsunagu.ato')); }); /* once one sees her again */ }); break;
    case 'tateru': castleMichiBuild(); break;
    case 'nara': castleMichiOrder(Number(a)); break;
    case 'nushi': castleMichiStand(); break;
    case 'kiku': T.ask = V.asks; V.asks = null; T.own = true; castleKataAsk(castleLines('michi.kiku')[0]); break;
    case 'yoake': castleMichiDawn(); break;
    case 'koto': castleKotoStep(a); break;
  }
}
/** what has been asked and answered here is done: on along the road */
function castleMichiOnward() {
  const V = castleView, M = V.michi, m = castleMichiM(), stop = M.doing; M.doing = ''; if (stop && stop !== 'nushi') castleMichiPass(m, stop); if (M.camp) { castleMichiLeaveFire(); return; } castleTalkEnd(); castleMichiFace(); castlePlaySound('suzu'); castleMichiFinds(); castleMichiHud(); if (stop === 'sign' && !m.n) castleCaption('道なりに進む', castleSlim() ? '右上の絵巻に、つぎの場所が出る' : '絵巻に、つぎの場所が出る', 4200, 'high');
}
/** One turns to the road again, wherever one stood while there was something to say: straight on is the way */
function castleMichiFace(far = 16) { const w = castleView.world, s = w.walk, M = castleView.michi; if (!s || !M) return; const [d] = w.town.michi.along(M.R, s.x, s.z), [x, z] = M.R.on(Math.min(M.R.L, d + far)); if (Math.hypot(x - s.x, z - s.z) > 1.5) s.yaw = s.gy = Math.atan2(s.x - x, s.z - z) * 180 / Math.PI; }
/** the story this is about, and its question */
function castleMichiCard() { const m = castleMichiM(), s = castleMichiStory(m), p = castlePromptFor(m.sid, m.ask), e = escapeHtml; return `<section class="ct-mc-card"><p class="ct-kata-t"><small>取り返す話</small><b data-raw>${e(s.title)}</b>${castleDueNote(m.sid)}</p>${p ? `<blockquote class="ct-chat-q" lang="en" data-raw>${e(p.q)}</blockquote>` : ''}${castleMichiSigns(m.got, 'is-dai')}${m.n || Object.keys(ensureCastleTownState().michiTo).length ? '' : '<p class="ct-note">手下の問いに答えると、かけらが戻る。まちがえると体力が減る。尽きても、火のそばで目が覚めるだけで、金も話も減らない。</p>'}</section>`; }
/** where the road begins */
function castleMichiSign() {
  const M = castleView.michi, m = castleMichiM(), ct = ensureCastleTownState(); M.doing = 'sign'; const mata = (Object.keys(CASTLE_YOKAI).indexOf(M.k) + m.n - 1) % 3 * 2; castleMichiTale([...(m.n ? castleMichiSaid('michi.mata', 'shshsh').slice(mata, mata + 2) : castleMichiSaid('dochu.' + M.k + '.sign', CASTLE_TABI.say[M.k].sign)), ...(M.left ? [['h', castleLines('michi.uma')[M.left]]] : [])], { body: castleMichiCard(), picks: [['mc:iku', '道を行く', 'is-main'], ...(ct.chaya[M.k] ? [['mc:chaya', '茶屋から始める']] : []), ['mc:hoka', 'ほかの話にする']] });
}
/** From the tea house one begins with the first two pieces in hand. They are read on the way there */
async function castleMichiFromRoof() {
  const V = castleView, w = V.world, M = V.michi, m = castleMichiM(), s = castleMichiStory(m); M.doing = ''; M.busy = true; m.got |= 3; castleMichiPass(m, 'yado'); castleTalkEnd(); await castleMichiDark(() => { M.rest = M.hito = null; castleKotoLeft(M, m.at); castleMichiPut(M.R.at.yado + 3); castleMichiSlips(w, M, m); castleMichiFolk(w, M); castleMichiTomo(w, M); castleMichiTime(w, M, true); castleMichiFinds(); }, 'fumi'); M.busy = false; if (V.michi !== M || V.talk) return;
  for (const i of [0, 1]) castleMichiSeen(M, castleKakera(s)[i].en); castleMichiHud(true); castleMichiTale([['s', castleMichiLine('michi.got.mae'), castleKakeraHtml(s, 0)], ['s', castleMichiLine('michi.hakonda'), castleKakeraHtml(s, 1)], ['s', castleMichiLine('michi.chiru')]], castleMichiOnward);
}
/** Somebody stands by the road who has lost a voice, a page or a number, and wants to hear how the story begins. One says it, and is given words that have to be carried to the next fire */
function castleMichiHito() {
  const M = castleView.michi, m = castleMichiM(), s = castleMichiStory(m); M.doing = 'hito'; castleMichiTale(m.n ? [['x', castleLines('dochu.' + M.k + '.mata')[0]]] : castleMichiSaid('dochu.' + M.k + '.hito', CASTLE_TABI.say[M.k].hito), () => castleMichiSay({ c: 's', line: castleMichiLine('michi.iu'), i: 0, stop: 'mae', then: rei }));
  function rei() { const p = castleKakera(s)[1]; castleMichiSeen(M, p.en); const n = castleMichiFind(m, 'meshi'), L = castleMichiSaid('dochu.' + M.k + '.rei', 'x'); castleMichiHud(); castlePlaySound('koto'); castleMichiTale(L, { body: (p.ja || p.en ? castleKakeraHtml(s, 1) + '<p class="ct-note">この言葉を覚えて、休み所まで運ぶ</p>' : '') + (n ? '<p class="ct-got"><i>握り飯 +1</i></p>' : ''), picks: [['mc:iku', '覚えた。道を行く', 'is-main']] }); }
}

// ==================== BY THE FIRE ====================
/** They sit down round it, without hat and armour, and the lord with them: whoever speaks is seen across the flames */
function castleMichiCamp(w, M) {
  const ct = ensureCastleTownState(), T = w.town.michi, [fx, fy, fz] = M.fire, [x, z] = T.beside(M.R, M.R.at.yado, 0), a0 = M.seat = Math.atan2(x - fx, z - fz), g = castleMichiGuest(ct, M.k), L = [...castleMichiWith(ct, M.k), ...(g ? [g] : [])], A = { 2: [2.2, 4.1], 3: [1.95, 2.75, 4.2], 4: [1.7, 2.45, 3.85, 4.6] }[L.length]; M.rest = null; w.tomo.clear();
  M.camp = Object.fromEntries(L.map((id, i) => { const O = CASTLE_TOMO[id], a = a0 + A[i], r = 1.75; return [id, castleMichiOne(w, { m: O.sit, x: fx + Math.sin(a) * r, z: fz + Math.cos(a) * r, yaw: a + Math.PI, col: O.off || O.col, seed: O.seed, role: 'tomo', id, hid: 'camp:' + id, mute: true })]; })); const s = w.walk, X = fx + Math.sin(a0) * 2.5, Z = fz + Math.cos(a0) * 2.5, y = w.town.works.floor(X, Z); Object.assign(s, { x: X, z: Z, y, h: y, goal: null, auto: false, v: [0, 0] }); s.yaw = s.gy = a0 * 180 / Math.PI; s.pitch = s.gp = -6; s.me.yaw = a0 + Math.PI; w.keys.clear(); w.mix = null; castleMichiFolk(w, M);
}
function castleMichiFireside(w, M, p) { const [fx, fy, fz] = M.fire, a = M.seat, far = 4.5, E = [fx + Math.sin(a) * far, fy + 1.28, fz + Math.cos(a) * far], y = p.y + (w.L.man.models[p.m].max[1] * (p.s || 1)) * (p.m.startsWith('k_') ? .84 : .9), x = p.x + (fx - p.x) * .30, z = p.z + (fz - p.z) * .30, D = Math.hypot(x - E[0], z - E[2]), fov = 29, pitch = Math.atan2(y - E[1], D) - Math.atan(.34 * Math.tan(fov * Math.PI / 360)); return { eye: E, at: [x, E[1] + Math.tan(pitch) * D, z], fov, soft: .25 }; }
async function castleMichiRest() {
  const V = castleView, w = V.world, M = V.michi; if (M.busy) return; M.busy = true; M.doing = 'yado'; castleReach(null); await castleMichiDark(() => { castleKotoLeft(M, 4); castleMichiCamp(w, M); castleMichiTime(w, M, true); }, 'fumi'); if (V.michi !== M || !w.walk) return; castlePlaySound('takibi'); await castleWait(500); M.busy = false; if (V.michi !== M || V.talk) return; castleMichiCarried();
}
/** The words that were carried here. One who has lost them on the way is shown them again, and asked again: nothing is taken for it */
function castleMichiCarried(ask = true) {
  const M = castleView.michi, ct = ensureCastleTownState(), m = castleMichiM(ct), s = castleMichiStory(m), q = ask && !(m.got & 2) ? castleMichiToi(ct, m, 'yado', M.heard || []) /* nothing that was answered on the way here, and nothing that was missed a moment ago */ : null; if (!q || !CASTLE_ASKS.yado.includes(q.kind)) { castleMichiGive(1, 's', castleMichiLine(m.got & 2 ? 'michi.yasumi' : 'michi.hakonda'), [['mc:yado', 'つづき', 'is-main']]); return; }
  castleMichiAsks(M, q); M.tries = (M.tries || 0) + 1; M.heard = [...(M.heard || []), q.kind]; castleMichiTo('s', () => castleChat([castleMichiLine('michi.hakobu'), castleToiSaid(castleView.talk.who, 'mondo.' + q.ask, q.title, m.n)], castleMichiOpts(q), castleMichiCue(q)));
}
/** The fire gives everything back. Then somebody tells something, and the tea house can be built or made finer */
function castleMichiStory2(said = false) {
  const M = castleView.michi, L = said ? castleLines('michi.toshi.ato') : [], first = L.length ? [['h', L[Object.keys(CASTLE_YOKAI).indexOf(M.k) % L.length]]] : [], ct = ensureCastleTownState(), m = castleMichiM(ct); castleMichiRested(ct, m); if ((ct.chaya[M.k] || 0) > 1 && !M.fed) castleMichiFind(m, 'meshi'); M.fed = true; castleMichiPass(m, 'yado'); castleMichiHud(true); castlePlaySound('suzu'); const end = castleMichiRoof(ct, M); castleMichiTale([...first, ...(m.n ? castleMichiYobanashi(M, m) : castleMichiSaid('dochu.' + M.k + '.yado', CASTLE_TABI.say[M.k].yado))], end);
}
/** what can be done about the roof over this fire */
function castleMichiRoof(ct, M) {
  const n = ct.chaya[M.k] || 0, c = CASTLE_TABI.roof[n], gold = c && castleCost(ct, c), name = castleLines('dochu.' + M.k)[1]; return { body: `<p class="ct-got"><i>体力と技が戻った</i></p>${c ? `<section class="ct-mc-card"><p class="ct-kata-t"><small>${n ? '茶屋' : 'ここに建つ茶屋'}</small><b>${name}</b></p><p class="ct-note">${n ? '灯とのれんをつけると、休むたびに握り飯がひとつ。体力 +5' : '建てると、つぎの旅をここから始められる。体力 +5'}</p></section>` : ''}`, picks: [['mc:iku', '旅を続ける', 'is-main'], ...(c ? [['mc:tateru', (n ? '茶屋を立派にする　金 ' : '茶屋を建てる　金 ') + castleNum(gold)]] : [])] };
}
async function castleMichiBuild() {
  const V = castleView, w = V.world, M = V.michi, ct = ensureCastleTownState(), n = ct.chaya[M.k] || 0, c = CASTLE_TABI.roof[n], gold = c && castleCost(ct, c); if (!c || M.busy) return; if (!castleSpend(ct, gold)) { castleRefuse(); return; } M.busy = true; ct.chaya[M.k] = n + 1; castleNote(ct, 'build', n ? castleLines('dochu.' + M.k)[1] + 'に、灯とのれんがついた' : castleLines('dochu.' + M.k)[1] + 'が建った'); castleMichiRested(ct, castleMichiM(ct)); castleSave(); castleUkuHere('−' + castleNum(gold)); renderCastleHud(); castleTalkEnd(); await castleMichiDark(() => { w.apply(castleWorldState(ct), { animate: false }); castleKotoAgain(w, M); w.town.michi.light(); castleMichiCamp(w, M); }, 'tsuchi'); M.busy = false; if (V.michi !== M || V.talk) return; castlePlaySound('taiko'); castleCaption(castleLines('dochu.' + M.k)[1], n ? '灯とのれんがついた' : 'つぎの旅は、ここから始められる', 2600, 'high'); castleMichiHud(true); await castleWait(1500); if (V.michi !== M || V.talk) return; castleMichiTale([['h', castleLines('michi.yane')[n]]], castleMichiRoof(ct, M));
}
/** They stand up and go on; from here the words of the story lie scattered beside the road */
async function castleMichiLeaveFire() {
  const V = castleView, w = V.world, M = V.michi, m = castleMichiM(); M.busy = true; castleTalkEnd(); await castleMichiDark(() => { M.camp = null; M.hito = null; castleMichiPut(M.R.at.yado + 3); castleMichiFolk(w, M); castleMichiTomo(w, M); castleMichiSlips(w, M, m); castleMichiTime(w, M, true); castleMichiFinds(); castleMichiEzu(w, M, true); }, 'fumi'); M.busy = false; if (V.michi !== M) return; castleMichiHud(true); w.lamp.full = true; if (M.slips.length) castleMichiWord('s', castleLines('michi.hi')[0]); else M.said.chiru = 1;
}

// ==================== THE SCATTERED WORDS ====================
/** All of them are here, or as many as one cares to look for: they have one order. A wrong one only shakes its head */
function castleMichiNarabe() {
  const M = castleView.michi, m = castleMichiM(), all = M.slips.every(s => s.got); M.doing = 'fumi'; if (!M.slips.length) { castleMichiGive(2, 's', castleMichiLine('michi.naranda'), [['mc:tsunagu', 'つづき', 'is-main']]); return; } m.slips = (1 << M.slips.length) - 1; M.slips.forEach(s => { s.got = 1; if (s.q) { castleView.world.zako.away(s.q); s.q = null; } }); M.row = []; M.slip = 0; castleMichiTo(all ? 's' : 'h', () => castleMichiRow(castleMichiLine(all ? 'michi.sorou' : 'michi.nokori')));
}
/** the lines of whoever is speaking, if they have words of their own for it */
const castleMichiOf = key => { const T = castleView.talk, own = T ? key + '.' + T.who.id.slice(1) : key; return castleLines(own).length ? own : key; };
function castleMichiRow(line) {
  const M = castleView.michi, left = M.slips.filter(s => !M.row.includes(s.i)).sort((a, b) => castleHash('r' + a.t) - castleHash('r' + b.t)); castleChat([line, castleLines(castleMichiOf('michi.tsugi'))[M.row.length ? 1 : 0]].filter(Boolean), left.map(s => ['mc:nara:' + s.i, castleShort(s.t), CASTLE_JA.test(s.t) ? 'is-fumi' : 'is-fumi is-en']), `<ol class="ct-toi-list ct-mc-row" data-raw>${M.slips.map((_, i) => `<li class="${i < M.row.length ? 'is-now' : 'is-kara'}">${M.row[i] === undefined ? '' : escapeHtml(M.slips[M.row[i]].t)}</li>`).join('')}</ol>`);
}
function castleMichiOrder(i) {
  const M = castleView.michi, ct = ensureCastleTownState(), m = castleMichiM(ct); if (!M.row) return; if (i !== M.row.length) { M.slip++; castlePlaySound('dame'); castleMichiRow(castleLines(castleMichiOf('michi.saki'))[0]); return; } M.row.push(i); castlePlaySound('kami'); if (M.row.length < M.slips.length - 1) { castleMichiRow(''); return; } M.row = null; castlePlaySound('suzu');
  const r = castleToiKeep(ct, m.sid + '|narabe', !M.slip); castleSave(); if (r.gold) castleUkuHere('金 +' + r.gold, 'gain'); renderCastleHud(); castleMichiGive(2, 's', castleMichiLine('michi.naranda'), [['mc:tsunagu', 'つづき', 'is-main']]);
}
/** one of the pieces is back. c: who says something about it */
function castleMichiGive(i, c, line, picks = [['mc:iku', '道を行く', 'is-main']], more = '') {
  const M = castleView.michi, m = castleMichiM(), s = castleMichiStory(m), fresh = !(m.got >> i & 1); castleMichiSeen(M, castleKakera(s)[i].en); m.got |= 1 << i; m.t = Date.now(); castleSave(); if (fresh) castlePlaySound('koto'); castleMichiHud(); castleMichiTo(c, () => castleChat(line, picks, (fresh ? `<div class="ct-mc-get">${castleMichiSigns(m.got)}</div>` : '') + castleKakeraHtml(s, i) + more));
}

// ==================== WHOEVER STANDS IN THE WAY ====================
const castleMichiOpts = q => [...q.opts.map((o, i) => ['mc:kotae:' + i, castleShort(o.t), CASTLE_JA.test(o.t) ? 'is-fumi' : 'is-fumi is-en']), ['mc:kotae:-1', '忘れた', 'is-wasure']];
const castleMichiCue = q => { const e = escapeHtml; return !q.cue ? '' : q.gap ? castleToiText(e(q.cue.slice(0, q.gap[0])) + '<u class="ct-ana"></u>' + e(q.cue.slice(q.gap[0] + q.gap[1])), 'is-cue') : castleToiText(e(q.cue), 'is-cue'); };
/** What each of them wants before it gives way: a question, or a line said aloud. The further one has come in all, the more is said */
function castleMichiPlan(k, stop, n) { const i = Object.keys(CASTLE_YOKAI).indexOf(k); return stop === 'saki' ? [['toi', 'koe']] : stop === 'mae' ? [['toi', i > 4 ? 'koe' : 'toi']] : Array.from({ length: n }, (_, j) => [i > 2 && j === n - 1 ? 'koe' : 'toi']); }
/** They come out of nowhere before one's feet, and everybody takes a stand */
async function castleMichiMeet(stop) {
  const V = castleView, w = V.world, M = V.michi, s = w.walk, R = M.R, T = w.town.michi, P = R.at[stop], K = castleMichiFoes(M.k, castleMichiM().n)[stop], alive = () => V.michi === M && w.walk; if (M.busy) return; M.busy = true; M.doing = stop; castleReach(null); s.goal = null; s.auto = false; s.v = [0, 0]; w.keys.clear(); const o = M.off > 2.4 || M.d > P + 5 ? s.open(s.yaw * Math.PI / 180, 7.2) : null; if (o && o.d < 4.4) { await castleMichiDark(() => castleMichiPut(P - 5)); if (!alive()) return; }
  /* one who is off the way is found there: they come out of the trees in front of him, and nobody is carried back */ const wild = o && o.d >= 4.4, ux = wild ? -Math.sin(o.a) : 0, uz = wild ? -Math.cos(o.a) : 0, spot = (f, l) => wild ? [s.x + ux * Math.min(f, o.d - .5) - uz * l, s.z + uz * Math.min(f, o.d - .5) + ux * l] : T.beside(R, d + f, l), d = T.along(R, s.x, s.z)[0], n = K.length, size = stop === 'saki' ? 1.55 : n > 1 ? 1 : 1.15, plan = castleMichiPlan(M.k, stop, n), list = K.map((kind, i) => { const [x, z] = spot((stop === 'saki' ? 5.6 : 4.9) + (i & 1 ? .8 : 0), (i - (n - 1) / 2) * 1.75); return w.zako.put(kind, [x, w.town.works.floor(x, z), z], Math.atan2(s.x - x, s.z - z), { seed: castleHash(M.k + stop + i), size, up: 0 }); }), x = list.reduce((a, q) => a + q.x, 0) / n, z = list.reduce((a, q) => a + q.z, 0) / n;
  M.foe = { stop, list, plan, i: 0, x, z, size, used: [], again: [], n: 0, hits: 0 }; w.tomo.face({ x, z, r: .5 }); castlePlaySound('deru'); w.jolt(.35); await castleWait(900); M.busy = false; if (!alive() || V.talk) return; castleMichiTurn();
}
/** the next question, or the next line, from whichever of them is not done yet */
function castleMichiTurn() {
  const V = castleView, w = V.world, M = V.michi, F = M.foe, ct = ensureCastleTownState(), m = castleMichiM(ct); if (!F || !m) return; while (F.i < F.plan.length && !F.plan[F.i].length) F.i++; if (F.i >= F.plan.length) { castleMichiWon(); return; } const z = F.list[F.i]; castleMichiFoe(z, () => {
    const L = castleLines('zako.' + z.kind + '.ask'), taunt = F.n && F.list.length < 2 ? '' : castlePickBy(L, castleHash(M.k + F.stop + F.n + m.n)); if (F.plan[F.i][0] === 'koe') { castleMichiSay({ c: '', line: castleMichiLine('michi.koe', F.n), i: CASTLE_TABI.gives[F.stop], stop: F.stop, then: () => castleMichiBlow(true) }); return; }
    /* what was missed comes back after one other question */ const back = () => { const [o] = F.again.shift(); return castleMichiMake(ct, m, o.kind, o); }; let q = F.again.length && F.n > F.again[0][1] ? back() : castleMichiToi(ct, m, F.stop, F.used); if (!q && F.again.length) q = back(); if (!q) { castleMichiSay({ c: '', line: castleMichiLine('michi.koe', F.n), i: CASTLE_TABI.gives[F.stop], stop: F.stop, then: () => castleMichiBlow(true) }); return; }
    F.used.push(q.kind); F.n++; castleMichiAsks(M, q); z.say = 1.6; castleChat([taunt, castleToiSaid(V.talk.who, 'mondo.' + q.ask, q.title, F.n)].filter(Boolean), [...castleMichiOpts(q), ['mc:hiku', 'いったん退く', 'is-hiku']], castleMichiCue(q));
  });
}
/** one stands against one of them, and it speaks */
function castleMichiFoe(z, go) {
  const V = castleView, w = V.world, M = V.michi, F = M.foe, s = w.walk, T = V.talk, who = castleMichiWho({ role: 'zako', id: z.kind, m: 'p_so' }); const a = Math.atan2(s.x - F.x, s.z - F.z), side = (z.x - F.x) * Math.cos(a) - (z.z - F.z) * Math.sin(a) < -.3 ? -1 : 1 /* who stands on the left is looked at past the other shoulder, or the lord's own head is before them */, look = () => w.against(F.x, w.town.works.floor(F.x, F.z), F.z, { a, mid: z.B.high * F.size, hid: 'zako', eye: [1.05 * side, 1.95, 2.7], lift: .30, fov: 46 }), was = F.side; F.side = side; if (T) { T.who = who; if (was && was !== side) w.closer(look().view, .9); go(); return; } const H = look(); H.view.keep = true; M.then = go; castleTalkTo(H.p, 'mc:then', { who, view: H.view });
}
/** An answer: to one of them, or by the fire */
function castleMichiAnswer(i) {
  const V = castleView, M = V.michi, ct = ensureCastleTownState(), m = castleMichiM(ct), q = M.toi, F = M.foe, other = M.answer; if (!q || M.busy) return; M.toi = null; M.answer = null; if (other) { other(i); return; } const hit = i === q.right, s0 = castleToiState(ct, q.key), r = castleToiKeep(ct, q.key, hit); castleSave(); if (r.fame) castleUkuHere('名声 +1', 'gain'); renderCastleHud(); const say = () => { if (q.say) castleSpeakEnglish(q.say, 'p_tono', .3); };
  if (F) { if (!hit) F.again.push([q, F.n]); castleMichiBlow(hit, castleToiHtml(ct, q, i, r, s0), say); return; }
  if (!hit) { castlePlaySound('dame'); castleMichiRemain(M, [q]); castleChat(castleMichiLine('michi.mou'), [['mc:hakobu', 'もう一度', 'is-main']], castleToiHtml(ct, q, i, r, s0)); say(); return; }
  castlePlaySound('suzu'); const first = M.tries === 1 && castleMichiFind(m, 'mamori'); castleMichiGive(1, 's', castleMichiLine('michi.hakonda'), [['mc:yado', 'つづき', 'is-main']], `<p class="ct-got"><i>${r.gold ? '金 +' + r.gold : '今日は、もう答えた問い'}</i>${first ? '<i>お守り +1</i>' : ''}</p>`); say();
}
/** A stroke, from us or from them. The page steps aside for it. body: the answer, for the page that comes after */
async function castleMichiBlow(hit, body = '', say = null) {
  const V = castleView, w = V.world, M = V.michi, F = M.foe, C = castleEl('view-castle').classList, ct = ensureCastleTownState(), m = castleMichiM(ct), alive = () => V.michi === M && M.foe === F && V.talk; if (!F || !m || M.busy) return; M.busy = true; const z = F.list[F.i], still = castleStill(); let r = null, last = false; C.add('is-blow');
  if (hit) { F.plan[F.i].shift(); last = !F.plan[F.i].length; const L = w.tomo.list, p = L[F.hits++ % Math.max(1, L.length)]; if (p) w.tomo.strike(p.id); await castleWait(still ? 40 : 250); if (!alive()) { C.remove('is-blow'); M.busy = false; return; } const c = w.project(z.x, z.y + z.B.high * z.size, z.z); castlePlaySound('kiri', { hard: last }); castleYoBrush([], { x: c.x, y: c.y, a: F.hits & 1 ? .52 : -.58, hard: last, word: '', scale: last ? .5 : .36 }); w.zako.hit(z, last); w.jolt(last ? 1 : .65); await castleWait(last ? 900 : 620); }
  else { w.zako.pounce(z); z.rage = 1; await castleWait(still ? 40 : 300); if (!alive()) { C.remove('is-blow'); M.busy = false; return; } r = castleMichiStruck(ct, m, CASTLE_TABI.blow[F.stop]); castlePlaySound(r.by ? 'kiri' : 'itai'); if (r.by === 'hayato') w.tomo.strike('hayato'); w.jolt(r.by ? .6 : 1.3); if (!r.by) castleMichiHurt(); castleMichiHud(); castleSave(); await castleWait(820); z.rage = 0; }
  M.busy = false; C.remove('is-blow'); if (!alive()) return; const key = 'zako.' + z.kind + (hit ? last ? '.end' : '.hit' : '.miss'), done = F.plan.every(p => !p.length), down = !m.hp; z.say = 1; const note = !r ? '' : r.by === 'hayato' ? '隼人が、代わりに受けた' : r.by === 'mamori' ? 'お守りが、身代わりになった' : '体力 −' + r.lost;
  if (hit && !body) { if (done) castleMichiWon(); else castleMichiTurn(); return; } castleChat(castleLines(key)[0], [down ? ['mc:taore', '目を閉じる', 'is-main'] : done ? ['mc:kachi', 'かけらを取り返す', 'is-main'] : ['mc:tsugi', 'つぎの一手', 'is-main']], body + (note ? `<p class="ct-mc-itami"><b>${note}</b>${r.back ? `<span>雲海の経　体力 +${r.back}</span>` : ''}${down ? '<span>体力が尽きた</span>' : ''}</p>` : '')); if (say) say();
}
/** they are gone, and have left what they carried */
function castleMichiWon() {
  const V = castleView, M = V.michi, F = M.foe, i = CASTLE_TABI.gives[F.stop]; castleMichiRemain(M, F.again.map(a => a[0])); castleMichiDrop(); const c = { mae: 's', naka: 'h', saki: 's' }[F.stop]; castleMichiGive(i, c, castleMichiLine('michi.got.' + F.stop));
}
/** What was missed and has not come back yet waits for the next fire, or for the end of the road */
function castleMichiRemain(M, L) { M.owe = [...(M.owe || []).filter(o => !L.some(q => q.kind === o.kind)), ...L]; }
/** Then whoever goes along asks for it once more, and nothing can be lost over it. n: how many at most */
function castleMichiOwe(n, then) {
  const M = castleView.michi, ct = ensureCastleTownState(), m = castleMichiM(ct), o = n > 0 && M.owe && M.owe.shift(); if (!o) { then(); return; } const q = castleMichiMake(ct, m, o.kind, o); if (!q) { castleMichiOwe(n, then); return; }
  castleMichiTo('s', () => castleMichiAsk(q, 'michi.owe', hit => { if (!hit && M.doing === 'yado') castleMichiRemain(M, [q]); castleMichiOwe(n - 1, then); }));
}
/** A question with nobody in the way: the answer is looked at, and it goes on. key: the lines of js/42 for it, if there are any */
function castleMichiAsk(q, key, then) {
  const V = castleView, M = V.michi, said = k => key ? castleMichiLine(key + k) : ''; castleMichiAsks(M, q); castleChat([said(''), castleToiSaid(V.talk.who, 'mondo.' + q.ask, q.title, castleMichiM().n)].filter(Boolean), castleMichiOpts(q), castleMichiCue(q));
  M.answer = i => { const ct = ensureCastleTownState(), hit = i === q.right, s0 = castleToiState(ct, q.key), r = castleToiKeep(ct, q.key, hit); castleSave(); castlePlaySound(hit ? 'suzu' : 'dame'); if (r.fame) castleUkuHere('名声 +1', 'gain'); renderCastleHud(); M.then = () => then(hit); castleChat(said(hit ? '.hit' : '.miss'), [['mc:then', 'つづき', 'is-main']], castleToiHtml(ct, q, i, r, s0)); if (q.say) castleSpeakEnglish(q.say, 'p_tono', .3); };
}
/** nobody stands against anybody any more */
function castleMichiDrop() { const w = castleView.world, M = castleView.michi, F = M.foe; M.foe = null; M.toi = null; if (!F) return; for (const z of F.list) if (!z.going && z.M) w.zako.away(z); w.tomo.face(null); w.extras = (w.extras || []).filter(e => e.hid !== 'zako'); w.cast(); }
/** One steps back, and can come again. Before the last of them too, as long as nothing has been told. Gives false when there is nothing to step back from */
function castleMichiBack() {
  const V = castleView, w = V.world, M = V.michi, m = castleMichiM(); if (!M || M.over || M.busy || V.fading) return Boolean(M && !M.over); const boss = V.talk && (castleYoOf(V.talk.who) || M.doing === 'nushi'), at = boss ? M.R.L - 30 : M.foe ? castleMichiSpot(M.R, M.foe.stop) - 17 : null; if (at === null) return false; M.busy = true; castleMichiQuiet(); M.koe = M.answer = null; castleTalkEnd(); ensureCastleTownState().yo = null; castleMichiDark(() => { if (boss) w.lay(); castleMichiDrop(); castleMichiPut(at); }, 'fumi').then(() => { M.busy = false; M.doing = ''; if (V.michi === M) castleMichiFinds(); }); return true;
}
/** Away from whoever one was telling it to: one step back as long as the journey goes on, and afterwards home, through the morning if it is quiet there now */
function castleMichiAway() { const M = castleView.michi; if (castleMichiBack()) return; if (M && M.over && !castleYoLeft(ensureCastleTownState(), M.k)) castleMichiDawn(); else castleYoLeave(); }
/** No strength is left: one wakes by the last fire, with everything one had */
async function castleMichiFall() {
  const V = castleView, w = V.world, M = V.michi, ct = ensureCastleTownState(), m = castleMichiM(ct), fire = m.at >= 4, at = fire ? M.R.at.yado + 3 : 2; M.busy = true; castleMichiDrop(); castleTalkEnd(); castleMichiRested(ct, m); castleSave(); await castleMichiDark(() => castleMichiPut(at), 'itai'); M.busy = false; M.doing = ''; if (V.michi !== M || V.talk) return; castleMichiHud(true); castleMichiFinds(); await castleWait(700); if (V.michi !== M || V.talk) return; castleMichiTale(castleMichiSaid('michi.taore', 'hs'), { body: castleMichiSigns(m.got, 'is-dai') + '<p class="ct-got"><i>体力と技が戻った</i></p>', picks: [['mc:iku', '道を行く', 'is-main']] });
}
/** ink runs in from the edges of the picture */
function castleMichiHurt() { const el = castleEl('castle-mc-itai'); el.classList.remove('is-on'); void el.offsetWidth; el.classList.add('is-on'); }

// ==================== SAID ALOUD ====================
/** Something is to be said. i: which of the pieces, one or several; c: who asks for it ('' for whoever speaks already); stop: where the questions come from for whoever cannot speak just now; leave: it can be left alone; then(said): what follows, and whether a voice was heard. It is read from the page the first time it stands there. Once one has seen it, or knows the story, only how each sentence begins is left, and what it is about */
function castleMichiSay({ c, line, i, stop, then, leave = false }) {
  const M = castleView.michi, ct = ensureCastleTownState(), m = castleMichiM(ct), { en, ja } = castleMichiLines(castleMichiStory(m), [].concat(i)), words = en.join(' ').split(' ').filter(Boolean).length, long = en.length > 1, [least, one, more] = CASTLE_TABI.koe;
  M.koe = { line, en, ja, long, text: en.join(' '), need: Math.max(least, Math.min(long ? more : one, words ? words * .24 : 5)), least: long ? .4 : .6, rest: long ? 2.6 : .9, hide: words > 5 && (en.every(t => M.seen && M.seen.has(t)) || castleToiOf(ct, m.sid).known > CASTLE_TABI.half), step: 'mae', spoken: 0, then, instead, leave };
  function instead() { const F = M.foe, q = castleMichiToi(ct, m, stop, F ? F.used : M.heard || []); if (!q) { then(false); return; } if (F) { F.plan[F.i][0] = 'toi'; castleMichiTurn(); return; } M.heard = [...(M.heard || []), q.kind]; castleMichiAsk(q, '', () => then(false)); }
  if (c) castleMichiTo(c, castleMichiKoePage); else castleMichiKoePage();
}
/** What one has by now is said in one go, once at each of these places: by the fire how it begins and where it was, after the scattered words what was done. key: who asks has other words for it on every road */
function castleMichiThrough(I, c, key, stop, then) {
  const M = castleView.michi, { en, ja } = castleMichiLines(castleMichiStory(castleMichiM()), I), L = castleLines(key), done = M.through ||= {}; if (done[stop] || !en.length && !ja.length) { then(false); return; } done[stop] = 1; castleMichiSay({ c, line: L[Object.keys(CASTLE_YOKAI).indexOf(M.k) % L.length], i: I, stop, then });
}
const castleMichiHint = t => { const w = t.split(' '), n = Math.min(4, Math.ceil(w.length / 3)); return w.slice(0, n).join(' ') + ' …'; };
/** what one goes by. live: while one speaks, and then a page that shows every word shows nothing else */
function castleMichiKoeText(K, live = false) {
  const e = escapeHtml, L = K.en.length ? K.en.map(t => K.hide ? castleMichiHint(t) : t) : [K.ja.join('　→　') || castleMichiStory(castleMichiM()).title], ja = K.en.length && (K.hide || !K.long && !live) ? K.ja : [], list = ja.length > 2;
  return (list ? `<ol class="ct-toi-list" data-raw>${ja.map(t => `<li>${e(t)}</li>`).join('')}</ol>` : '') + L.map(t => castleToiText(e(t), 'is-koe' + (K.long ? ' is-naga' : ''))).join('') + (list ? '' : ja.map(t => castleToiText(e(t), 'is-more')).join(''));
}
function castleMichiKoePage() {
  const M = castleView.michi, K = M.koe; if (!K) return; K.step = 'mae'; if (!K.hide) castleMichiSeen(M, K.text);
  castleChat(K.line, [['mc:koe', '声に出して言う', 'is-main'], ...(K.hide ? [['mc:miru', '全文を見る']] : []), ['mc:erabu', '声を出さずに、選んで答える'], ...(M.foe ? [['mc:hiku', 'いったん退く', 'is-hiku']] : K.leave ? [['mc:koto:yame', 'あとにする', 'is-hiku']] : [])], castleMichiKoeText(K) + (K.en.length ? '' : '<p class="ct-toi-note">自分の言葉で、英語にする</p>') + (K.err ? '<p class="ct-toi-note">声が届いていない。刻だけ計る</p>' : ''));
}
/** The town falls silent and one is listened to (js/39) */
function castleMichiListen() { const M = castleView.michi, K = M && M.koe; if (!K || K.step !== 'mae') return; castleMimi(K, () => M.koe === K, castleMichiKoeDraw); }
function castleMichiKoeDraw() {
  const M = castleView.michi, K = M && M.koe, T = castleView.talk; if (!K || !T) return; T.picks = [['mc:ieta', '言いおえた', 'is-main'], ...(K.hide ? [['mc:miru', '全文を見る']] : []), ['mc:yame', 'やめる']];
  castleSpeech(castleEl('castle-chat'), { who: T.who.name, rank: T.who.rank, lines: [], body: castleMichiKoeText(K, true) + castleMimiHtml(K), picks: T.picks });
}
/** once a picture while one speaks: whoever stands in the way feels it */
function castleMichiHear(w, now) { const M = castleView.michi, K = M.koe, done = castleMimiFrame(K, now), z = M.foe && M.foe.list[M.foe.i]; if (z && K.voice) z.hurt = Math.max(z.hurt, .22 + .25 * Math.min(1, K.spoken / K.need)); if (done) castleMichiSpoke(); w.poke(.3); }
/** it has been said */
function castleMichiSpoke() { const M = castleView.michi, K = M && M.koe, secs = K ? castleMimiDone(K) : 0; if (!secs) return; M.koe = null; castleMimiPay(secs, '道中の語り'); K.then(true); }
/** nobody listens any more */
function castleMichiQuiet() { const M = castleView.michi, K = M && M.koe; if (K) castleMimiShut(K); }

// ==================== THE END OF THE ROAD ====================
/** All five are there. One looks at them once more, and then there is only the telling */
function castleMichiNushi() {
  const M = castleView.michi, m = castleMichiM(), calm = !castleYoLeft(ensureCastleTownState(), M.k); M.doing = 'nushi'; castleMichiOwe(2, () => castleMichiTale([...(m.n ? [] : castleMichiSaid('dochu.' + M.k + '.nushi', CASTLE_TABI.say[M.k].nushi)), ['s', castleMichiLine(m.n && !calm ? 'michi.dare' : 'michi.sorotta')]], { body: castleMichiAll(), picks: [['mc:nushi', calm ? 'みんなに、語る' : '妖の前に立つ', 'is-main'], ['mc:hiku', 'まだ、歩く']] }));
}
/** Before the one this road belongs to. Where it has long been quiet, those who came along want to hear the story themselves */
async function castleMichiStand() {
  const V = castleView, w = V.world, M = V.michi, ct = ensureCastleTownState(), m = castleMichiM(ct), p = castlePromptFor(m.sid, m.ask), q = p && { id: p.id, q: p.q, lp: p.lp, storyId: m.sid, title: castleMichiStory(m).title }; M.doing = 'nushi'; castleTalkEnd(); M.busy = true; if (!castleYoLeft(ct, M.k) || castleYoNow(ct) !== M.k) { V.asks = q; await castleWait(500); M.busy = false; if (V.michi !== M || V.talk) return; const b = castleMichiBody('s'); castleTalkTo(b, 'mc:kiku'); return; }
  let H = null; await castleMichiDark(() => { const [x, z, yaw] = CASTLE_YOKAI[M.k].walk, s = w.walk; castleMichiPut(M.R.L); s.x = x; s.z = z; s.y = s.h = w.town.works.floor(x, z); s.put(); s.yaw = s.gy = yaw; s.me.yaw = (yaw + 180) * Math.PI / 180; w.tomo.gather(); castleMichiTime(w, M, true); w.tomo.face({ x: x - Math.sin(yaw * Math.PI / 180) * 9, z: z - Math.cos(yaw * Math.PI / 180) * 9 }, true); H = castleYoRise(M.k); }, 'tobu'); /* nothing else happens on the road while it rises and is named */ if (V.michi === M && H) { V.asks = q; if (!await castleYoSpeak(M.k, H)) V.asks = null; } M.busy = false;
}
/** Silence before it costs strength, and never the last of it (js/40 knows how long one has been silent) */
function castleMichiStill(K) { const M = castleView.michi, m = M && !M.over && castleMichiM(); if (!m) return; const n = Math.floor((K.still || 0) / CASTLE_TABI.still); if (!n) { K.drained = 0; return; } if (n <= (K.drained || 0)) return; K.drained = n; m.hp = Math.max(1, m.hp - CASTLE_TABI.drain); castleMichiHurt(); castleMichiHud(); }
/** what can be done after the telling, when nothing is left to fight */
const castleMichiPicks = () => castleView.michi.over ? [['mc:yoake', '夜が明ける', 'is-main'], ...(castleView.kata && castleView.kata.foe ? [] : [['tsugi', '次の話を語る']])] : [['kurikaesu', 'もう一度語る', 'is-main'], ['bye', 'またの機会に']];
/** One of the seven is gone: those who came along look round at the lord, one sees them all from where it stood, and one of them has a word to say. Gives { who, line }, or null when nobody came along */
function castleMichiAfter(k) {
  const w = castleView.world, M = castleView.michi, line = castleLines('dochu.' + k + '.ato')[0], c = CASTLE_TABI.say[k].ato; if (!M || !line || !w.chat) return null; const s = w.walk, F = w.tomo.foe; w.yo.clear(); w.tomo.greet(); if (F) { Object.assign(s.me, { x: s.x, y: s.y, z: s.z, yaw: Math.atan2(F.x - s.x, F.z - s.z), go: 0 }); w.closer({ ...w.against(s.x, s.y, s.z, { a: Math.atan2(F.x - s.x, F.z - s.z), mid: 1.34, hid: 'yo:' + k, eye: [.5, 1.62, 5.3], lift: .30, fov: 44 }).view, keep: true }, .01); w.mix = null; } const p = castleMichiBody(c); if (!p) return null; castleAloud([line], p.m, p.seed); return { who: castleMichiWho(p), line };
}
/** Day breaks over the road, somebody says what there is to say, and whoever wanted to come along comes along */
async function castleMichiDawn() {
  const V = castleView, w = V.world, M = V.michi, ct = ensureCastleTownState(), alive = () => V.michi === M && w.walk, k = M.k, over = M.over; if (M.busy) return; if (V.kata) castleKataEnd(); castleTalkEnd(); M.busy = true; w.lay(); w.tomo.face(null); w.lamp.full = false; castleReach(null); castleEl('view-castle').classList.add('is-bare-hud'); w.setHour(5.6, false, 2.4, true); castlePlaySound('suzu'); await castleWait(3900); castleEl('view-castle').classList.remove('is-bare-hud'); if (!alive()) return; M.busy = false; castleWhen(ct);
  const who = Object.keys(CASTLE_TOMO).find(id => CASTLE_TOMO[id].after === k), joined = over && !over.n && who && castleMichiWith(ct, k).includes(who), leave = async () => { castleTalkEnd(); if (joined) { castlePlaySound('koto'); castleCaption(castleLines('tomo.' + who)[0] + 'が、仲間に加わった', castleLines('tomo.' + who)[2] + '　' + castleLines('tomo.' + who)[3], 3800, 'high'); await castleWait(4000); if (!alive()) return; } castleYoLeave(); };
  const P = over ? castleMichiHere('michi.asa') : []; if (over && !over.n) castleMichiTale(castleMichiSaid('dochu.' + k + '.owari', CASTLE_TABI.say[k].owari), leave); else if (P.length) castleMichiTale([P[(Object.keys(CASTLE_YOKAI).indexOf(k) + over.n) % P.length]], leave); else leave();
}

// ==================== WHILE ONE WALKS ====================
/** the hour follows the road, and never goes back */
function castleMichiTime(w, M, snap) { const h = castleMichiHour(M.R, M.camp ? M.R.at.yado : M.d); if (!snap && h < M.hour + .06) return; M.hour = Math.max(M.hour, h); w.setHour(M.hour, snap, 1.2); castleWhen(ensureCastleTownState()); }
/** once a picture: where one is, what is near, and whether the next stop has been reached */
/** Face to face with one of them, or before a question: who goes along stands in a row at the head of the picture, each with what they can do, and leaves the rest of it to the words. Before the one the road belongs to only one's own strength is left: nothing lies on that face */
function castleMichiRetsu(on, nushi = false) { const V = castleView, k = on ? nushi ? 2 : 1 : 0, C = castleEl('view-castle').classList; if (V.retsu === k) return; V.retsu = k; V.writAt = 0; C.toggle('is-kake', k === 1); C.toggle('is-nushi', k === 2); }
function castleMichiFrame(w) {
  const V = castleView, M = V.michi, s = w.walk; if (!M) return; if (!s) { castleMichiEnd(); return; } const now = performance.now(), ct = ensureCastleTownState(), m = castleMichiM(ct); if (M.koe && M.koe.step === 'kiku') castleMichiHear(w, now); castleMichiRetsu(Boolean(V.talk && (M.foe || M.toi || M.koe || castleYoOf(V.talk.who))), Boolean(V.talk && castleYoOf(V.talk.who))); if (!m) { if (!V.fading && !V.talk) castleOffStreet(); return; } if (!castleMichiStory(m)) { castleMichiGone(); return; } [M.d, M.off] = w.town.michi.along(M.R, s.x, s.z); w.rooted = Boolean(M.busy && !V.talk); castleMichiEzu(w, M);
  if (now > (M.hourAt || 0)) { M.hourAt = now + 1500; if (!V.talk && !M.over) castleMichiTime(w, M); } if (V.talk || V.fading || M.busy || M.cho || M.over || w.mix && w.mix.t < .9) return; for (const q of M.slips) if (!q.got && Math.hypot(q.x - s.x, q.z - s.z) < 1.9) castleMichiPick(w, M, m, q);
  if (now > (M.lookAt || 0)) { M.lookAt = now + 400; castleMichiNear(w, M, m); } castleKotoFrame(w, M, m, now); castleMichiReach(w, M, m, now);
}
/** the next stop: has it been reached? */
function castleMichiReach(w, M, m, now) {
  const stop = CASTLE_TABI.stops[m.at], at = castleMichiSpot(M.R, stop), d = M.d, s = w.walk; if (now < (M.wait || 0)) return;
  if (stop === 'sign') { if (now > M.at + 4000) castleMichiSign(); return; } if (stop === 'hito') { const p = M.hito; if (!p || Math.hypot(p.x - s.x, p.z - s.z) < 4.2 || d > at + 2 && d < at + 9) castleMichiHito(); else if (d >= at + 9) castleMichiChase(); return; }
  if (stop === 'yado') { if (d > at + 13) castleMichiRest(); return; } if (stop === 'fumi') { if (M.slips.every(q => q.got) ? now > (M.pickedAt || 0) + 2600 : d > at) castleMichiNarabe(); return; } if (stop === 'nushi') { if (d > at - 15) castleMichiNushi(); return; } if (d > at - 6) castleMichiMeet(stop);
}
/** Somebody has gone round whoever waits by the road: they come running after, call out, and say there what they have to say */
async function castleMichiChase() {
  const V = castleView, w = V.world, M = V.michi, s = w.walk, p = M.hito, alive = () => V.michi === M && w.walk && M.hito === p; M.busy = true; const o = s.open((s.yaw + 180) * Math.PI / 180, 9), far = Math.max(2.6, o.d), ux = -Math.sin(o.a), uz = -Math.cos(o.a), put = d => { p.x = s.x + ux * d; p.z = s.z + uz * d; p.y = w.town.works.floor(p.x, p.z); p.yaw = Math.atan2(s.x - p.x, s.z - p.z); }; put(far); castleMichiFolk(w, M); castleSpeak(p, true, castleLines('michi.yobu')[0]); V.hover.met = V.hover.bye = true; V.greet = performance.now() + 3200; s.goal = null; s.auto = false; s.v = [0, 0]; w.keys.clear(); s.turnTo(p.x, p.z, -6);
  for (let d = far, t = w.E.time; d > 2.3 && alive();) { await new Promise(r => setTimeout(r, 16)); const dt = Math.min(.1, w.E.time - t); t = w.E.time; const v = Math.min(4.2, 1.2 + d); d = Math.max(2.3, d - v * dt); put(d); p.v = v; p.go = 1; p.st += v * dt * 1.3; w.poke(.3); }
  p.go = 0; p.v = .01; if (!alive()) { if (V.michi === M) M.busy = false; return; } w.cast(); await castleWait(500); M.busy = false; if (alive() && !V.talk) castleMichiHito();
}
/** a slip of paper is picked up, and read */
function castleMichiPick(w, M, m, q) {
  q.got = 1; m.slips |= 1 << q.i; m.t = Date.now(); w.zako.hit(q.q, true); q.q = null; castlePlaySound('kami'); castlePlaySound('suzu'); const n = M.slips.filter(s => s.got).length; castleCaption(q.t, n + ' / ' + M.slips.length, 3600, 'high'); const p = castleEl('castle-caption').querySelector('p'); if (p) p.dataset.raw = ''; M.pickedAt = performance.now(); castleSave(); castleMichiHud(); if (!CASTLE_JA.test(q.t)) castleSpeakEnglish(q.t, 'p_tono', .3);
}
/** Between the middle of the road and its last fight nothing is asked, and nobody is met. Something is there all the same: for a moment there is no sound at all, the flame shrinks, and then one hears it */
async function castleMichiKizashi(w, M, m) {
  const V = castleView; M.said.kizashi = 1; M.quiet = performance.now() + 9000; w.lamp.shrink(5.6); await castleNoSound(1500); if (V.michi !== M || V.talk || w.inner) return; const [sound, more] = CASTLE_TABI.kizashi[M.k]; castlePlaySound(sound, more); const line = castleMichiSaid('dochu.' + M.k + '.kizashi', CASTLE_TABI.say[M.k].kizashi)[0];
  await castleWait(900); if (V.michi !== M || V.talk || !line || m.n || V.greet) return; castleMichiWord(...line);
}
/** who goes along sees something, or has something on their mind */
function castleMichiNear(w, M, m) {
  const V = castleView, s = w.walk, R = M.R, A = R.at, now = performance.now(), say = (k, c, line) => { if (M.said[k] || V.greet || !castleMichiWord(c, line)) return; M.said[k] = 1; M.quiet = now + 5200; }; if (now < (M.quiet || 0)) return; const t = M.boxes.find(b => !b.open && !M.said['b' + b.i] && Math.hypot(b.x - s.x, b.z - s.z) < 34); if (t) { say('b' + t.i, 'h', castleMichiLine('michi.tsuzura', t.i)); return; }
  if (m.at === 4 && !M.said.chiru) { say('chiru', 's', castleMichiLine('michi.chiru')); return; } if (m.at === 4 && !M.said.hikaru) { const q = M.slips.find(p => !p.got && Math.hypot(p.x - s.x, p.z - s.z) < 30); if (q) { say('hikaru', 'h', castleMichiLine('michi.hikaru')); return; } } if (m.hp <= CASTLE_TABI.low && !M.said.yowai) { say('yowai', 's', castleMichiLine('michi.yowai')); return; } if (M.off > 48) { if (now > (M.farAt || 0)) { M.farAt = now + 30000; castleMichiWord('s', castleMichiLine('michi.hazure')); } return; }
  /* where something is about to happen the word comes just before it */ const L = castleMichiWay(M, m), P = [[1, A.mae * .42], [3, (A.hito + A.yado) / 2], [6, A.naka + (A.saki - A.naka) * .32]], done = at => CASTLE_KOTO[M.k].some(([a], j) => a === at && m.koto >> j & 1); for (const [i, [at, d]] of P.entries()) { if (m.at !== at || !L[i] || M.said['w' + i] || done(at)) continue; const own = castleKotoNear(M, at); if (M.d > (own || d)) { say('w' + i, ...L[i]); return; } }
  if (m.at === 6 && !M.said.kizashi && !V.greet && castleYoLeft(ensureCastleTownState(), M.k) && M.d > A.naka + (A.saki - A.naka) * .68) castleMichiKizashi(w, M, m);
}
/** E, before something that lies by the road (js/24) */
function castleMichiUse(q) {
  const V = castleView, w = V.world, M = V.michi, ct = ensureCastleTownState(), [k, a] = q.id.split(':'); if (k === 'tabi') { if (ct.met.oku) castleMichiGo(a); else castleYoGo(); return; } const m = castleMichiM(ct); if (!M || !m) return; if (k === 'hi') { castleMichiRest(); return; } if (k === 'koto') { castleKotoUse(Number(a)); return; } const b = M.boxes[Number(a)]; if (!b || b.open) return; b.open = true; m.boxes |= 1 << b.i; castlePlaySound('ni'); castlePlaySound('koto'); const t0 = performance.now(), up = () => { if (!b.q.M) return; b.q.open = Math.min(1, (performance.now() - t0) / 420); w.poke(.4); if (b.q.open < 1) requestAnimationFrame(up); }; up();
  const G = Object.keys(CASTLE_GIFTS), g = G[Math.floor(castleHash(m.k + m.n + 'hako' + b.i) * G.length)], what = b.i ? 'meshi' : 'mamori', n = castleMichiFind(m, what); castleMichiGift(ct, g); m.t = Date.now(); castleSave(); castleMichiHud(); castleMichiFinds(); castleCaption('つづらが開いた', [n ? (what === 'meshi' ? '握り飯' : 'お守り') : '', CASTLE_GIFTS[g][0]].filter(Boolean).join('　'), 3400, 'high');
}

// ==================== WHAT THE SCREEN SHOWS ====================
/** Strength, and whoever goes along with what they can do; over there the story, and the signs of its five pieces. whole: something else than a number has changed */
function castleMichiHud(whole = false) {
  const V = castleView, M = V.michi, ct = ensureCastleTownState(), m = castleMichiM(ct), el = castleEl('castle-mc'), K = castleEl('castle-mc-kake'), s = castleMichiStory(m), e = escapeHtml; if (!M || !m || !s) return; const most = castleMichiMost(ct, M.k), W = castleMichiWith(ct, M.k), keys = { sayo: 'Q', maruko: 'T' };
  const face = JSON.stringify([W, m.arts, m.kit, most, m.sid, m.got]); if (whole || M.face !== face) { M.face = face; const was = M.hp ?? m.hp;
    el.innerHTML = `<p class="ct-mc-hp"><b>体力</b><i><s></s><u></u></i><span id="ct-mc-n" data-raw>${m.hp}</span></p><ul>${W.map(id => { const [name, , art, does] = castleLines('tomo.' + id), used = Boolean(m.arts & CASTLE_TOMO[id].bit), k = keys[id]; return `<li class="${used ? 'is-used' : ''}">${k ? `<button type="button" data-act="michi" data-id="${id}"><kbd data-raw>${k}</kbd>` : '<span>'}<b>${e(name)}</b><small>${e(art)}</small><em>${e(does)}</em>${k ? '</button>' : '</span>'}</li>`; }).join('')}</ul><p class="ct-mc-mono"><button type="button" data-act="michi" data-id="meshi"${m.kit.meshi ? '' : ' class="is-used"'}><kbd data-raw>F</kbd><b>握り飯</b><span data-raw>${m.kit.meshi}</span></button><span${m.kit.mamori ? '' : ' class="is-used"'}><b>お守り</b><span data-raw>${m.kit.mamori}</span></span></p>`; M.hp = was;
    K.innerHTML = `<b data-raw>${e(s.title)}</b>${castleMichiSigns(m.got)}`; }
  el.hidden = K.hidden = castleEl('castle-mc-e').hidden = false; const P = el.querySelector('.ct-mc-hp'); if (!P) return; P.classList.toggle('is-low', m.hp <= CASTLE_TABI.low); P.style.setProperty('--hp', (m.hp / most).toFixed(3)); castleEl('ct-mc-n').textContent = m.hp; M.hp = m.hp;
}
/** how tall the signs are that stand under the town's own on a phone: the names of places and what is said come up below them */
function castleMichiTall() { const M = castleView.michi, h = castleEl('castle-mc').offsetHeight; if (M && h !== M.tall) castleEl('view-castle').style.setProperty('--mc-h', (M.tall = h) + 'px'); }
/** The road as somebody would draw it who walks it: it runs up the sheet, left is left, and under it stands what comes next and how far that is */
function castleMichiEzu(w, M, now = false) {
  const t = performance.now(), el = castleEl('castle-mc-e'), cv = el.querySelector('canvas'), s = w.walk, m = castleMichiM(), W = el.clientWidth, H = el.clientHeight; if (!W || !m || !now && t < (M.drawn || 0)) return; M.drawn = t + 90; castleMichiTall(); const k = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); M.ezu = ''; } const g = cv.getContext('2d'); el.classList.toggle('is-yoru', w.E.night > .5);
  const [, , a1, b1] = M.R.on(Math.min(M.R.L, M.d + 14)), D = M.dir ||= [a1, b1], u = now ? 1 : .07; D[0] += (a1 - D[0]) * u; D[1] += (b1 - D[1]) * u; const n = Math.hypot(...D) || 1, a = D[0] / n, b = D[1] / n, px = W / 250, cx = W / 2, ue = el.querySelector('p').offsetTop /* where the words begin: the road ends above them */, cy = Math.min(H * .66, ue - 15), at = (x, z) => { const p = x - s.x, q = z - s.z; return [cx + (q * a - p * b) * px, cy - (p * a + q * b) * px]; };
  const key = [Math.round(s.x * 2), Math.round(s.z * 2), Math.round(a * 60), Math.round(b * 60), m.at, m.slips, m.boxes, W, ue].join(); if (key !== M.ezu) {
    M.ezu = key; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round'; const L = M.R.line, step = M.R.L / (L.length - 1), i0 = Math.max(0, Math.floor((M.d - 130) / step)), i1 = Math.min(L.length - 1, Math.ceil((M.d + 210) / step)), draw = (from, to, width, color) => { g.lineWidth = width; g.strokeStyle = color; g.beginPath(); for (let i = from; i <= to; i++) { const [x, y] = at(...L[i]); if (i > from) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }, here = Math.round(M.d / step);
    draw(i0, i1, 9, 'rgb(17 18 20 / .16)'); draw(i0, i1, 5, 'rgb(17 18 20 / .34)'); draw(i0, Math.max(i0, Math.min(i1, here)), 2.2, 'rgb(17 18 20 / .82)'); const fade = g.createLinearGradient(0, ue - 11, 0, ue + 3); fade.addColorStop(0, 'rgb(0 0 0 / 0)'); fade.addColorStop(1, 'rgb(0 0 0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, ue - 11, W, H); g.globalCompositeOperation = 'source-over'; const font = getComputedStyle(castleEl('view-castle')).getPropertyValue('--mincho'), mark = (x, z, c, on, r = 10) => { const [X, Y] = at(x, z); if (X < 12 || Y < 14 || X > W - 12 || Y > ue - 4) return; g.globalAlpha = on ? 1 : .42; g.fillStyle = '#f6eedd'; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.lineWidth = 1.3; g.strokeStyle = '#111214'; g.stroke(); g.fillStyle = '#111214'; g.font = `600 ${Math.round(r * 1.25)}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, X, Y + .5); g.globalAlpha = 1; };
    const S = CASTLE_TABI.stops, ring = (stop, c) => { const i = S.indexOf(stop), [x, z] = M.R.on(castleMichiSpot(M.R, stop)); if (i >= m.at || stop === 'yado') mark(x, z, c, i === m.at || stop === 'yado'); }; ring('mae', '妖'); ring('hito', '人'); ring('naka', '妖'); ring('saki', '妖'); mark(M.fire[0], M.fire[2], '宿', true); ring('nushi', '主');
    for (const q of M.boxes) if (!q.open && Math.hypot(q.x - s.x, q.z - s.z) < 60) mark(q.x, q.z, '箱', true, 8); if (m.at === 4) for (const q of M.slips) if (!q.got) { const [X, Y] = at(q.x, q.z); if (X < 10 || Y < 10 || X > W - 10 || Y > ue - 4) continue; g.fillStyle = '#dcbd84'; g.strokeStyle = '#111214'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X, Y - 7); g.lineTo(X + 5, Y); g.lineTo(X, Y + 7); g.lineTo(X - 5, Y); g.closePath(); g.fill(); g.stroke(); } }
  const me = el.querySelector('.cm-me'), turn = Math.atan2(-Math.sin(s.yaw * Math.PI / 180) * -b + -Math.cos(s.yaw * Math.PI / 180) * a, -Math.sin(s.yaw * Math.PI / 180) * a + -Math.cos(s.yaw * Math.PI / 180) * b) * 180 / Math.PI; if (me) { me.style.top = cy + 'px'; me.style.transform = `rotate(${turn.toFixed(1)}deg)`; }
  const stop = M.over ? 'kaeri' : S2(m.at), far = castleMichiSpot(M.R, stop) - M.d, left = M.slips.filter(q => !q.got).length, name = { sign: '道の口', mae: '妖の手下', hito: '人影', yado: '休み所', fumi: '散った言葉', naka: '妖の手下', saki: '妖の手下', nushi: castleYoLeft(ensureCastleTownState(), M.k) ? castleYoName(M.k) : '道の果て', kaeri: '夜明け' }[stop], tail = stop === 'kaeri' ? '' : stop === 'fumi' ? M.slips.length - left + ' / ' + M.slips.length : far < 5 ? 'すぐそこ' : Math.max(10, Math.round(far / CASTLE_SEEK.pace / 10) * 10) + '歩', P = el.querySelector('p'); if (P && P.dataset.t !== name + tail) { P.dataset.t = name + tail; P.innerHTML = `<small>つぎ</small><b>${escapeHtml(name)}</b><span>${tail}</span>`; }
  function S2(i) { return CASTLE_TABI.stops[Math.min(i, CASTLE_TABI.stops.length - 1)]; }
}
/** the travel book: the pieces one has, what is in the bag, and who can do what. It lies over the road, and the road waits */
function castleMichiCho(on) {
  const V = castleView, M = V.michi, el = castleEl('castle-mc-cho'), ct = ensureCastleTownState(), m = castleMichiM(ct), s = castleMichiStory(m), e = escapeHtml; if (!M || !m || !s) return; M.cho = on; el.hidden = !on; castleEl('view-castle').classList.toggle('has-cho', on); castlePlaySound('fumi'); if (!on) { el.innerHTML = ''; V.world.canvas.focus({ preventScroll: true }); return; } V.world.keys.clear(); castleHush(); const W = castleMichiWith(ct, M.k);
  el.innerHTML = castlePage('旅の帳', castleLines('dochu.' + M.k)[0], `<section>${castleMichiCard()}</section><section><h3>かけら</h3>${CASTLE_KAKERA.map(([c, t], i) => m.got >> i & 1 ? castleKakeraHtml(s, i) : `<section class="ct-kk is-kara"><i aria-hidden="true" data-raw data-e="${i + 1}"><bdi>${c}</bdi></i><h4>${t}</h4><p class="ct-toi-note">まだ、取り返していない</p></section>`).join('')}</section><section><h3>仲間</h3><dl class="ct-mc-nin">${W.map(id => { const [name, rank, art, does] = castleLines('tomo.' + id); return `<div><dt><b>${e(name)}</b><small>${e(rank)}</small></dt><dd><b>${e(art)}</b><span>${e(does)}</span></dd></div>`; }).join('')}</dl></section><section><h3>荷</h3><dl class="ct-mc-nin"><div><dt><b>握り飯</b><small data-raw>${m.kit.meshi}</small></dt><dd><span>食べると、体力が${CASTLE_TABI.meshi}戻る</span></dd></div><div><dt><b>お守り</b><small data-raw>${m.kit.mamori}</small></dt><dd><span>まちがえたとき、一撃を防いでくれる</span></dd></div></dl></section><button type="button" class="ct-do is-wide" data-act="unwalk">町へ帰る</button><p class="ct-note">旅は、ここまでのところから続けられる</p>`, '', 'michi'); castleMoreSoon();
}
/** a button of the journey that stands on no page: an art, a rice ball, the book, or a voice that reads something aloud */
function castleMichiPress(id) {
  const V = castleView, M = V.michi, ct = ensureCastleTownState(), m = castleMichiM(ct), [k, a] = String(id || '').split(':'); if (!M || !m) return; const s = castleMichiStory(m);
  switch (k) {
    case 'cho': if (!V.talk && !V.fading && !M.busy) castleMichiCho(!M.cho); break;
    case 'kiku': { const t = castleKakera(s)[Number(a)].en; if (t) castleSpeakEnglish(t, 'p_nanban', CASTLE_TOMO.maruko.seed); break; }
    case 'meshi': { const most = castleMichiMost(ct, M.k); if (!m.kit.meshi || m.hp >= most) { castleRefuse(m.kit.meshi ? '体力は、減っていない' : '握り飯は、もうない'); break; } m.kit.meshi--; m.hp = Math.min(most, m.hp + CASTLE_TABI.meshi); m.t = Date.now(); castleSave(); castlePlaySound('taberu', { k: 'yatai_b' }); castleMichiHud(); break; }
    case 'sayo': { const q = M.toi; if (!q || M.busy || !castleMichiArt(ct, m, 'sayo')) { castleRefuse(q ? '小夜の技は、火のそばで戻る' : '問いを受けているときに使う'); break; } m.arts |= CASTLE_TOMO.sayo.bit; m.t = Date.now(); castleSave(); castlePlaySound('suzu'); castleMichiHud(); const wrong = q.opts.map((_, i) => i).filter(i => i !== q.right), gone = wrong.sort((x, y) => castleHash(q.key + x + M.hour) - castleHash(q.key + y + M.hour)).slice(0, 2); for (const b of castleEl('castle-chat').querySelectorAll('.ct-chat-picks button')) { const i = /^mc:kotae:(\d)$/.exec(b.dataset.id || ''); if (i && gone.includes(Number(i[1]))) { b.disabled = true; b.classList.add('is-kieta'); } } break; }
    case 'maruko': { const q = M.toi, K = M.koe, t = K ? K.text : q && (q.gap ? '' : [q.cue, q.say].find(x => x && !CASTLE_JA.test(x))) || ''; if (!castleMichiWith(ct, M.k).includes('maruko') || !t || K && K.step === 'kiku') { castleRefuse('聞かせる英語が、いまはない'); break; } castleSpeakEnglish(t, 'p_nanban', CASTLE_TOMO.maruko.seed); break; }
    default: if (M.cho) castleMichiCho(false);
  }
}
/** the keys of the journey; true when one was used */
function castleMichiKey(e) {
  const V = castleView, M = V.michi, k = e.key.toLowerCase(), use = () => { e.preventDefault(); e.stopPropagation(); return true; }; if (!M || V.kata || /^(input|textarea|select)$/i.test(e.target.tagName)) return false; if (M.cho) { if (k === 'escape' || k === 'm' || k === 'tab' && !(e.target.closest && e.target.closest('button'))) { if (!e.repeat) castleMichiCho(false); return use(); } return k === 'tab' || k === 'enter' || k === ' ' ? false : use(); } if (M.koe && M.koe.step === 'kiku') { if (k === 'escape') { castleMichiStep('mc:yame'); return use(); } return false; }
  const art = { q: 'sayo', t: 'maruko', f: 'meshi' }[k]; if (art) { if (!e.repeat) { castleKeyed(castleEl('castle-mc').querySelector(`[data-id="${art}"]`)); castleMichiPress(art); } return use(); } if (V.talk) { if (k === 'escape' && /^(tomo|hito|zako)$/.test(V.talk.who.role)) { if (!e.repeat) castleMichiEsc(); return use(); } return k === 'm' ? use() : false; } if (k === 'm' || k === 'escape' || k === 'tab') { if (!e.repeat && !M.busy && !V.fading) castleMichiCho(true); return use(); } if (k === 'j') { if (!e.repeat) castleMichiWord('h', castleLines('michi.uma')[0]); return use(); } if (/^[1-7bngk]$/.test(k)) { if (!e.repeat) { M.keys = (M.keys || 0) + 1; castleMichiWord('h', castleMichiLine('michi.kagi', M.keys)); } return use(); } return false;
}
/** Esc on a page: one steps back from a fight, and everywhere else takes the way that is marked */
function castleMichiEsc() { const V = castleView, M = V.michi, T = V.talk, P = T.picks || []; if (M.busy) return; if (P.some(p => p[0] === 'mc:hiku')) { castleMichiBack(); return; } if (P.some(p => p[0] === 'mc:koto:yame')) { castleTalkStep('mc:koto:yame'); return; } if (P.some(p => p[0] === 'bye')) { castleTalkStep('bye'); return; } const go = P.find(p => /is-main/.test(p[2] || '')); if (go && go[0] !== 'mc:koe') castleTalkStep(String(go[0])); /* nobody begins to speak by running away */ }

// ==================== WHERE A ROAD BEGINS ====================
/** the stones at the mouths of the roads: whoever walks there from the town can set out from them, the first time by way of the shrine */
function castleMichiGates(w) {
  const ct = ensureCastleTownState(); if (castleView.michi) return; w.finds = Object.keys(CASTLE_YOKAI).filter(k => k === castleYoNow(ct) || ct.met.oku && !castleYoLeft(ct, k)).map(k => { const [x, z] = w.town.michi.beside(w.town.michi.road(k), 1.5, 2.2); return { id: 'tabi:' + k, x, z, y: w.town.works.floor(x, z), r: 4, need: -.4, say: castleMichiNow(ct, k) ? '旅の続き' : '旅に出る' }; });
}
/** the road that x, z lies on or beside, or '' */
function castleMichiBy(x, z) { const w = castleView.world, T = w.town.michi; let best = '', o = 16; for (const k of Object.keys(CASTLE_YOKAI)) { const [, off] = T.along(T.road(k), x, z); if (off < o) { o = off; best = k; } } return best; }
