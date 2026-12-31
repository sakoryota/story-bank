// The castle town without its 3D: its rules, its save, every word in two languages, the music, the look of its screens, and the files it asks for.
// Part of tests/verify.mjs; alone: node tests/castle.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { REPO, JA, SCRIPTS, CODE, read, namesIn, nobody, loadCastle, paperPage, tally } from './castle-load.mjs';

const plain = o => JSON.parse(JSON.stringify(o)), dir = p => fs.readdirSync(path.join(REPO, p)), has = p => fs.existsSync(path.join(REPO, p));

/** what the lord of the town may do and what comes of it. said: hears every line on the way */
async function rules({ X, ctx, fresh, practise }, said) {
  let turn = 7; const roll = n => { turn = (turn * 16807) % 2147483647; return turn % n; };

  // A town survives being saved and read back, and nonsense never becomes a town
  const first = fresh(); assert.deepEqual(plain(X.sanitizeCastleTownState(plain(first))), plain(first), 'A new town must read back unchanged');
  for (const junk of [null, undefined, 7, 'x', [], [1]]) assert.equal(X.sanitizeCastleTownState(junk), null, `Not a town: ${JSON.stringify(junk)}`);
  const odd = X.sanitizeCastleTownState(JSON.parse('{"v":2,"koku":-50,"growth":"NaN","plots":{"P01":{"type":"nope"},"__proto__":{"type":"ta"},"P02":{"type":"sake","level":99}},"ships":"none","volume":40,"lang":"xx","lighting":"noon","__proto__":{"hacked":1}}'));
  assert.equal(odd.koku, 0); assert.equal(odd.hacked, undefined); assert.equal({}.hacked, undefined, 'No prototype pollution'); assert.deepEqual(Object.keys(odd.plots), ['P02']); assert.equal(odd.plots.P02.level, 3); assert.equal(odd.ships.length, 1, 'There is always a ship'); assert.equal(odd.volume, 1); assert.equal(odd.lang, 'ja'); assert.equal(odd.lighting, 'auto');
  const v1 = X.sanitizeCastleTownState({ koku: 800, totalEarned: 2000, totalPractices: 9, plots: { P05: { type: 'nanban', level: 2 } }, suigunPacts: { murakami: true }, connectedCities: { sakai: true } });
  assert.equal(v1.v, X.CASTLE_STATE_VERSION); assert.equal(v1.koku, 800); assert.equal(v1.plots.P05.level, 2, 'The first version of the town keeps its buildings'); assert.equal(v1.pacts.murakami, 1); assert(v1.bonds.sakai > 0); assert(v1.growth > 58);

  // Only practice pays: better answers pay more, a story review pays once a day
  let ct = fresh(); const pay = [0, 1, 2].map(level => { fresh(); return practise(ctx.state.castleTown, 'drill', { level }).totalGain; }); assert(pay[0] > 0 && pay[0] < pay[1] && pay[1] < pay[2], `Drill pay must rise with the answer: ${pay}`);
  // What the town promises before a story is told is what it pays: the least for the poorest answer, the most for the best
  const ago = n => X.castleDayKey(new Date(Date.now() - n * 86400000)); for (const [last, days, more] of [['', 0, 50], [ago(5), 4, 50], [ago(1), 3, 80], [ago(0), 3, 0]]) { const paid = [0, 1, 2].map(level => { ct = fresh(); ct.lastPracticeDay = last; ct.practiceStreakDays = days; const said = X.castleNextGold(ct); return [practise(ct, 'drill', { level }).totalGain, ...said]; }), [lo, hi] = paid[0].slice(1); assert(paid[0][0] === lo && paid[2][0] === hi && paid[1][0] > lo && paid[1][0] < hi, `Promised ${lo} to ${hi}, paid ${paid.map(p => p[0])}`); assert.equal(lo, pay[0] - 50 + more, 'The first story of a day brings its extra'); }
  ct = fresh(); ct.introDone = true; ct.koku = 9999; for (const id of Object.keys(X.CASTLE_PLOTS)) if (X.castlePlotOpen(id, ct) && !ct.plots[id]) X.buildCastlePlot(ct, id, X.CASTLE_PLOTS[id][2]); const work = Object.keys(X.CASTLE_WORKS).map(k => X.castleWorkState(ct, k)).filter(q => q.open && !q.done).sort((a, b) => a.cost - b.cost)[0], least = work.cost - X.castleNextGold(ct)[0]; assert(least > 0); ct.koku = least - 1; assert.notEqual(X.castlePull(ct, ctx.state.stories)?.k, 'save', 'One story is said to be enough when a poor answer would leave one gold too little'); ct.koku = least; assert.equal(X.castlePull(ct, ctx.state.stories).k, 'save'); practise(ct, 'drill', { level: 0 }); assert(X.castleWorkState(ct, work.key).can, 'One more story was said to be enough for the works');
  ct = fresh(); const review = [1, 2].map(() => practise(ct, 'mastery_update', { storyId: 'S1' }).totalGain); assert(review[0] > 0 && review[1] === 0, 'A story review pays once a day'); assert.equal(ct.steps, 0, 'A review does not move the ships');
  const mock = fresh(); practise(mock, 'vr_mock'); assert(mock.koku > first.koku + pay[2], 'A full rehearsal pays best');

  // Building spends exactly the price, clearing gives all of it back
  ct = fresh(); const open = Object.keys(X.CASTLE_PLOTS).find(id => X.castlePlotOpen(id, ct) && !ct.plots[id]), type = X.CASTLE_PLOTS[open][2], price = X.CASTLE_BUILDINGS[type].cost; ct.koku = ct.totalEarned = price[0] + price[1];
  assert(X.buildCastlePlot(ct, open, type).ok); assert.equal(ct.koku, price[1]); assert(X.buildCastlePlot(ct, open, type).ok); assert.equal(ct.koku, 0); assert.equal(ct.plots[open].level, 2); const broke = X.buildCastlePlot(ct, open, type); assert(!broke.ok && broke.short === price[2], 'Too little gold says how much is missing');
  assert(X.clearCastlePlot(ct, open).ok); assert.equal(ct.koku, price[0] + price[1], 'Clearing land refunds everything'); assert.equal(ct.totalSpent, 0); assert(!X.buildCastlePlot(ct, 'P99', type).ok);

  // A long, busy life: ships always come home, nothing is ever taken away, and every word of it has English
  ct = fresh(); let sailed = 0, best = { ships: 0, treasures: 0, plots: 0 };
  for (let i = 0; i < 210; i++) {
    const before = ct.voyages.map(v => [v.id, v.left]), r = practise(ct, i % 9 ? (i % 4 ? 'drill' : 'speech_coach') : 'vr_mock', { level: i % 3 }); r.lines.forEach(said); assert(r.totalGain > 0 && ct.koku >= 0 && ct.koku === ct.totalEarned - ct.totalSpent, `Gold must add up at practice ${i}`);
    for (const [id, left] of before) { const v = ct.voyages.find(q => q.id === id); assert(!v || v.left < left || v.late, `Voyage ${id} must move with every practice`); if (v) v.log.forEach(said); }
    if (ct.visitor) { const v = X.CASTLE_VISITORS[ct.visitor.id], a = X.answerCastleVisitor(ct, v.story ? 'promise' : roll(2)); assert(a.ok); said(a.line); (a.got || []).forEach(said); }
    for (let k = 0; k < 5; k++) {
      for (const s of X.castleFreeShips(ct)) { const P = Object.keys(X.CASTLE_PORTS).filter(p => X.castlePortState(ct, p).open && !X.castlePortState(ct, p).busy && X.castleShipCan(s.type, p)); if (P.length) { const p = P[roll(P.length)]; if (X.launchCastleVoyage(ct, p, s.id, X.bestCastleCargo(ct, p, X.CASTLE_SHIPS[s.type].hold), X.bestCastleGuard(ct, p)).ok) sailed++; } }
      for (const t of ['kaibune', 'shuin', 'bezai']) said(X.buyCastleShip(ct, t).why); for (const c of Object.keys(X.CASTLE_CLANS)) if (ct.koku > X.castlePactCost(ct, c) * 1.5) said(X.signCastlePact(ct, c).why); if (i % 20 === 19) said(X.holdCastleFestival(ct).why);
      const g = X.castleSuggestions(ct, 3)[0]; if (g && g.can) assert((g.kind === 'work' ? X.upgradeCastleWork(ct, g.id) : X.buildCastlePlot(ct, g.id, g.type)).ok, `What the town suggests can be built: ${g.id}`);
    }
    ct.chronicle.slice(-12).forEach(e => said(e.t)); X.castleGoals(ct, ctx.state.stories).forEach(g => { said(g.t); said(g.sub); }); for (const k of Object.keys(X.CASTLE_WORKS)) { const w = X.castleWorkState(ct, k); if (!w.done) w.lack.forEach(said); }
    const now = { ships: ct.ships.length, treasures: Object.keys(ct.treasures).length, plots: Object.keys(ct.plots).length }; for (const k of Object.keys(now)) { assert(now[k] >= best[k], `${k} must never shrink`); best[k] = now[k]; }
  }
  for (const k of Object.values(X.CASTLE_GREAT)) for (const m of ['tenshu', 'otorii']) said(X.castleGreatSaid(ct, k, m)); ct.chronicle.forEach(e => said(e.t)); assert(sailed > 60 && best.ships > 3 && best.plots > 50, `The long life must be a busy one: ${sailed} voyages, ${JSON.stringify(best)}`); for (const [k, w] of Object.entries(X.CASTLE_WORKS)) assert.equal(ct[k], w.base + w.steps.length, `210 practices finish ${k}`);
  const again = plain(X.sanitizeCastleTownState(plain(ct))); assert.deepEqual(plain(X.sanitizeCastleTownState(again)), again, 'A grown town reads back unchanged'); assert.equal(again.koku, ct.koku); assert(JSON.stringify(ct).length < 90000, 'The save stays small');

  // The scroll tells the whole life, first day to last: every great work and every friend at sea is still in it, the ships of the last days too, and the film made from it goes from the first day to this one
  const told = ct.chronicle.map(e => e.t); for (const w of Object.values(X.CASTLE_WORKS)) for (const s of w.steps) assert(told.includes(s.ja + 'が完成した'), `The scroll no longer tells of ${s.ja}`); assert(ct.chronicle.length > 200 && ct.chronicle.length <= X.CASTLE_SCROLL.cap && ct.chronicle.every((e, i, L) => !i || e.n >= L[i - 1].n), `${ct.chronicle.length} lines on the scroll`); assert(ct.chronicle.some(e => e.n < 12) && ct.chronicle.slice(-X.CASTLE_SCROLL.fresh).some(e => e.k === 'sail') && ct.chronicle.slice(0, -X.CASTLE_SCROLL.fresh).every(e => e.k !== 'sail'), 'Old voyages make room for what lasts');
  for (const n of [0, 1, 2, 5, 12, 40, 130, ct.steps]) {
    const t = plain(ct); t.steps = n; for (const k of Object.keys(X.CASTLE_WORKS)) { const w = X.CASTLE_WORKS[k]; t.worksAt[k] = (t.worksAt[k] || []).filter(q => q <= n); t[k] = w.base + t.worksAt[k].length; }
    const film = X.castlePictures(t), works = film.filter(q => q.work); assert(film[0].n === 0 && film.at(-1).n === n && film.length <= 20 && film.every((q, i) => !i || q.n >= film[i - 1].n), `The film after ${n} steps: ${film.map(q => q.n)}`);
    for (const q of works) { const [k, w] = Object.entries(X.CASTLE_WORKS).find(([, w]) => w.steps.includes(q.work)), at = X.castleTownAt(t, q.n); assert.equal(at[k], w.base + 1 + w.steps.indexOf(q.work), `${q.work.ja} stands in its own picture`); assert(q.n === 0 || X.castleTownAt(t, q.n - 1)[k] < at[k], `${q.work.ja} rises in its own picture`); } if (n >= 130) assert(works.length > 6, `Only ${works.length} great works in the film`);
  }

  // Two devices: whatever either of them built, earned or befriended is still there afterwards
  const pc = plain(again), phone = plain(again); phone.bonds.sakai = 40; ctx.state.castleTown = X.sanitizeCastleTownState(pc); const A = ctx.state.castleTown; practise(A); A.bonds.sakai = 77; const freeA = Object.keys(X.CASTLE_PLOTS).find(id => A.plots[id]); X.clearCastlePlot(A, freeA); ctx.state.castleTown = X.sanitizeCastleTownState(phone); const B = ctx.state.castleTown; practise(B); practise(B); B.treasures.megane = B.treasures.megane || 5; B.pacts.kuki = 3;
  for (const M of [X.mergeCastleTownStates(A, B), X.mergeCastleTownStates(B, A)]) { assert.equal(M.steps, B.steps); assert.equal(M.totalEarned, Math.max(A.totalEarned, B.totalEarned)); assert(M.koku >= 0); assert.equal(M.bonds.sakai, 77); assert.equal(M.pacts.kuki, 3); for (const id of [...Object.keys(A.plots), ...Object.keys(B.plots)]) assert(M.plots[id], `Merge lost ${id}`); assert.equal(M.voyages.length, B.voyages.length); }
  assert.equal(X.mergeCastleTownStates(null, B).steps, B.steps); assert.equal(X.mergeCastleTownStates(null, null), null);

  // A promise kept is rewarded, and meeting a chief makes the first alliance cheaper
  ct = fresh(); ct.visitor = { id: 'dangi', step: 0, storyId: 'S4' }; assert(X.answerCastleVisitor(ct, 'promise').ok); assert.equal(ct.wish.storyId, 'S4'); practise(ct, 'drill', { storyId: 'S2' }); assert(ct.wish, 'Another story does not use up the promise'); practise(ct, 'drill', { storyId: 'S4' }); assert.equal(ct.wish, null); assert(ct.news.some(n => n.k === 'wish' && n.a > 0));
  const full = X.castlePactCost(ct, 'murakami'); ct.met.d_murakami = 1; assert(X.castlePactCost(ct, 'murakami') < full);

  // A personal best is a score above every earlier one; the first try is not one, and the two kinds of practice do not mix
  ct = fresh(); const speak = (score, o = {}) => { const r = practise(ct, 'speech_coach', { storyId: 'S3', score, ...o }); r.lines.forEach(said); return r; }; assert.equal(speak(70).best, null); assert.equal(speak(65).best, null); const pb = speak(82); assert.equal(pb.best.from, 70); assert.equal(pb.best.to, 82); assert(pb.best.gold > 60); assert(ct.news.some(n => n.k === 'best')); assert.equal(speak(85, { storyId: 'S5', best: 90 }).best, null, 'Scores from before the town existed count too'); assert.equal(practise(ct, 'vr_mock', { storyId: '', score: 60 }).best, null); assert.equal(practise(ct, 'vr_mock', { storyId: '', score: 61 }).best.from, 60); assert.equal(X.sanitizeCastleTownState(plain(ct)).best.S3, 82); assert.equal(X.mergeCastleTownStates(ct, { ...plain(ct), best: { S3: 91 } }).best.S3, 91);
  // The single line over the practice screen: the nearest thing the next story would bring
  ct = fresh(); assert.equal(X.castlePull(ct, ctx.state.stories), null, 'Nothing to say before the town was ever opened'); ct.introDone = true; const pull = () => { const p = X.castlePull(ct, ctx.state.stories); if (p) said(p.t); return p; }; for (let i = 0; i < 40; i++) { practise(ct); pull(); if (X.castleFreeShips(ct).length) X.launchCastleVoyage(ct, 'sakai', X.castleFreeShips(ct)[0].id, X.bestCastleCargo(ct, 'sakai', 1), ''); }
  ct.wish = { storyId: 'S4', from: 'dangi', step: 0, reward: 90, treasure: '', why: '' }; assert.equal(pull().storyId, 'S4'); ct.wish = null; ct.visitor = { id: 'jushoku', step: ct.steps, storyId: 'S6', why: '' }; assert.equal(pull().k, 'guest'); practise(ct, 'drill', { storyId: 'S6' }); assert(!ct.wish && (!ct.visitor || ct.visitor.storyId !== 'S6'), 'Telling a waiting guest their story answers them'); ct.visitor = null; ct.voyages.forEach(v => { v.left = 5; }); ct.lastPracticeDay = X.castleDayKey(new Date(Date.now() - 86400000)); ct.practiceStreakDays = 3; assert(/4日つづけて/.test(pull().t));
  // The gates before the shrine: the drawing and the rules count the same places, every practice adds one, each knows what was told for it, and past the last place the oldest gives way
  { const holy = await import('../js/castle/yashiro.js'), M = X.CASTLE_GATES.max, S = ctx.state.stories; assert.equal(holy.ROW, X.CASTLE_GATES.row); assert.equal(holy.approach().gates.length, M); holy.approach().gates.forEach(([x, z], i) => assert.equal(holy.gateAt(x, z, M), i, `One stands under gate ${i}`));
    ct = fresh(); const n = ct.totalPractices; practise(ct, 'drill', { storyId: 'S4' }); practise(ct, 'vr_mock', { storyId: '' }); practise(ct, 'speech_coach', { storyId: '' }); const at = i => { const g = X.castleGateAt(ct, i, S); said(g.told); said(g.day); said(g.n + '基め'); return g; }; assert.equal(at(n).told, '「' + S.find(s => s.id === 'S4').title + '」'); assert.equal(at(n + 1).told, '通し稽古'); assert.equal(at(n + 2).n, n + 3); assert(at(n).day); assert.equal(X.castleGateAt(ct, n, []).told, '', 'A story that is gone leaves a gate without words');
    const a = plain(ct), b = plain(ct); ctx.state.castleTown = X.sanitizeCastleTownState(a); practise(ctx.state.castleTown, 'drill', { storyId: 'S2' }); const A = ctx.state.castleTown; ctx.state.castleTown = X.sanitizeCastleTownState(b); const B = ctx.state.castleTown; practise(B, 'drill', { storyId: 'S5' }); practise(B, 'drill', { storyId: 'S6' }); const both = X.mergeCastleTownStates(A, B); assert.deepEqual(plain(both.hono.map(h => h[0])), Array.from({ length: 5 }, (_, i) => n + 1 + i), 'Two devices keep every gate once');
    ct = fresh(); while (ct.totalPractices < M + 3) practise(ct, 'drill', { storyId: 'S1' }); assert.equal(ct.hono.length, M); assert.equal(X.castleGateAt(ct, 0, S).n, M + 1); assert.equal(X.castleGateAt(ct, 2, S).n, M + 3); assert.equal(X.castleGateAt(ct, 3, S).n, 4); assert.equal(X.castleGateAt(ct, M - 1, S).n, M);
    ct = fresh(); ct.introDone = true; ct.yashiroLevel = 1; ct.nextVisit = 999; for (const to of [50, X.CASTLE_GATES.row]) { while (ct.totalPractices < to - 1) practise(ct, 'drill', { storyId: 'S1' }); ct.wish = ct.visitor = null; const p = X.castlePull(ct, S); assert.equal(p.k, 'gate'); said(p.t); } }
  // Famous places: the list of neighbours is the map's own, every pair can really be built side by side, and each counts once
  const map = await import('../js/castle/plan.js'), gap = (a, b) => { const p = map.PLOTS[a][0], q = map.PLOTS[b][0]; return Math.hypot(Math.max(0, p[0] - q[1], q[0] - p[1]), Math.max(0, p[2] - q[3], q[2] - p[3])); }; const beside = X.CASTLE_BESIDE.split(' ').map(p => p.split('-')); assert(beside.every(([a, b]) => gap(a, b) <= 270)); for (const a of Object.keys(X.CASTLE_PLOTS)) { assert(beside.some(p => p.includes(a)), `${a} has no neighbour`); for (const b of Object.keys(X.CASTLE_PLOTS)) if (a < b && gap(a, b) <= 64) assert(beside.some(p => p[0] === a && p[1] === b), `${a} and ${b} stand side by side`); }
  for (const [k, m] of Object.entries(X.CASTLE_MEISHO)) assert(beside.filter(([a, b]) => X.castleFits(a, m[0]) >= 0 && X.castleFits(b, m[1]) >= 0 || X.castleFits(a, m[1]) >= 0 && X.castleFits(b, m[0]) >= 0).length > 2, `${m[2]} has nowhere to stand`);
  ct = fresh(); ct.koku = 9000; ct.plots = {}; const g0 = X.computeCastleTownMetrics(ct).gain; assert(X.buildCastlePlot(ct, 'P01', 'sake').ok); const g1 = X.computeCastleTownMetrics(ct).gain; assert.deepEqual(plain(X.castleMeishoIf(ct, 'P02', 'yado')), ['meishu']); assert(X.castleMeishoWish(ct, 'P01').some(q => q.k === 'meishu' && q.id === 'P02')); const inn = X.buildCastlePlot(ct, 'P02', 'yado'); assert.deepEqual(plain(inn.fame), ['meishu']); assert(X.computeCastleTownMetrics(ct).gain >= g1 + 3 + 2 && g1 > g0); assert.equal(ct.famed.meishu, ct.steps); const grown = ct.growth; X.clearCastlePlot(ct, 'P02'); assert.equal(Object.keys(X.castleMeisho(ct)).length, 0); assert.deepEqual(plain(X.buildCastlePlot(ct, 'P02', 'yado').fame), [], 'A place is founded only once'); assert.equal(ct.growth, grown, 'Pulling down and rebuilding wins nothing'); ct.chronicle.forEach(n => said(n.t)); for (const k of Object.keys(X.CASTLE_MEISHO)) said('名所「' + X.CASTLE_MEISHO[k][2] + '」が生まれた'); said('名所　3／18'); said('酒蔵と宿場を隣どうしに'); said('酒蔵＋宿場'); said('となりに宿場ができると、名所になる'); said('名所「南京町」になる');
  // Guests ask for what the interview needs: the only story behind a principle, or one the health check marked down
  ctx.computeLocalPortfolioHealth = L => ({ perStory: Object.fromEntries(L.map(s => [s.id, { localScore: s.id === 'S9' ? 60 : 92 }])), spofLps: ['Ownership'], missingLps: ['Frugality'], lpCounts: { Ownership: [{ id: 'S11' }] } }); vm.runInContext('computeLocalPortfolioHealth = this.computeLocalPortfolioHealth', ctx); ctx.state.stories = ctx.state.stories.slice(); const weak = X.castleWeakSpots(ctx.state.stories, null); assert.equal(weak.by.S11.why, 'lp:Ownership'); assert.equal(weak.by.S9.why, 'health'); assert.equal(weak.gaps[0], 'Frugality');
  ct = fresh(); ct.steps = 60; for (const s of ctx.state.stories) ct.lastStoryStep[s.id] = 30; const asked = new Set(); for (let i = 0; i < 30; i++) { ct.steps = 60 + i; asked.add(X.castleStoryToTell(ct, ctx.state.stories, {}, '', weak.by).id); } assert([...asked].every(id => ['S9', 'S11'].includes(id)), 'With everything else equal, a weak spot is asked for first: ' + [...asked]); ct.visitor = { id: 'dangi', step: 0, storyId: 'S11', why: 'lp:Ownership' }; X.answerCastleVisitor(ct, 'promise'); const usual = 90 + Math.min(120, ct.steps * 2); assert.equal(ct.wish.reward, Math.round(usual * 1.3)); X.castleGoals(ct, ctx.state.stories).forEach(g => { said(g.t); said(g.sub); if (g.why) said(g.why); }); assert(X.castleGoals(ct, ctx.state.stories).some(g => g.k === 'gap'));
  for (const m of CODE['20-castle-ui.js'].matchAll(/castleCaption\(((?:[^()']|'[^']*'|\([^()]*\))*)\)/g)) for (const t of m[1].matchAll(/(^|[,?:] ?)'([^']+)'(?= ?(?:[,:]|$))/g)) if (JA.test(t[2])) said(t[2]);
  return `Castle town rules hold over 210 practices (${sailed} voyages, ${best.plots} plots) and sync loses nothing`;
}

/** English for every line that was said, every table and every word written on a screen */
function words({ X, names }, lines) {
  const said = t => { if (t) lines.add(String(t)); }, letters = /[\u3041-\u3096\u30a1-\u30fa\u3400-\u9fff]/, english = t => { const e = X.castleEn(t); return Boolean(e) && !JA.test(e); }, textIn = t => t.replace(/<[^>]*>/g, '\u0002').split('\u0002').map(q => q.trim()).filter(Boolean);
  // the tables; a book has its English beside it, and numerals only ever stand inside a line
  const BOOK = /^CASTLE_(PHRASES|LANGS|VOICES|BOOKS|SCRIPT|SMALL_TALK|DEEDS_TEXT|NAMES_TEXT|PLAY_TEXT|CHATS|KANJI_NUM)$/, deep = v => { if (typeof v === 'string') { if (JA.test(v)) textIn(v).filter(q => letters.test(q)).forEach(said); } else if (Array.isArray(v)) v.forEach(deep); else if (v && typeof v === 'object' && !(v instanceof RegExp)) Object.values(v).forEach(deep); };
  for (const k of names.filter(n => /^CASTLE_[A-Z_0-9]+$/.test(n) && !BOOK.test(n))) deep(X[k]);
  const fill = t => t.replace('{S}', 'My first launch').replace('{N}', 'My first launch').replace('{P}', '1,234').replace('{D}', '12'), lost = [...lines].map(fill).filter(t => !english(t)); assert.deepEqual(lost, [], `No English for: ${lost.slice(0, 5).join(' / ')}`); assert(lines.size > 600, `Only ${lines.size} lines were checked`);
  assert.equal(X.castleEn('家が1軒、建った'), '1 new house has gone up'); assert.equal(X.castleEn('家が12軒、建った'), '12 new houses have gone up'); assert.equal(X.castleEn('千鳥が米と酒と反物を積み、江戸へ発った'), 'The Chidori left for Edo with rice, sake and cloth'); assert(X.castleEn('聞きましたよ、「配信を戻した話」。続きが気になります。').includes('配信を戻した話'), 'Your own titles stay in your own words'); assert.equal(X.castleEn('この本にない文'), '');
  return `${lines.size} lines of the town have English`;
}

/** what people say: each line with its English beside it, under a heading of its own, and something to say for everybody one can get to know */
function books({ X }) {
  let n = 0; const heads = new Set(); for (const book of X.CASTLE_BOOKS) for (const line of book.split('\n').filter(l => l.trim())) { const h = /^\[(.+)\]$/.exec(line); if (h) { assert(!heads.has(h[1]), `The lines under a second [${h[1]}] would hide those under the first`); heads.add(h[1]); continue; } const [ja, en, ...more] = line.split(' | '); assert(JA.test(ja) && en && en.trim() && !JA.test(en) && !more.length, `Not a line in two languages: ${line.slice(0, 90)}`); n++; }
  for (const trade of Object.keys(X.CASTLE_CAST).filter(t => t !== 'street')) for (const k of ['hello', 'work', 'near', 'heart', 'ask', 'thanks']) assert(X.castleLines(trade + '.' + k).length, `Whoever keeps ${trade} has nothing to say for ${k}`);
  for (const c of X.CASTLE_CHATS) { assert(!JA.test(c.q) && JA.test(c.ja) && c.picks.length === 3, `A chat in English is not whole: ${c.q}`); for (const [reply, why] of c.picks) assert(!JA.test(reply) && JA.test(why), `A reply is not whole: ${reply}`); }
  /* stop thirty people in the street, one after another: hardly anyone may say what somebody else has just said, and whoever is asked again has not become another person */
  const ct = X.ensureCastleTownState(), folk = Array.from({ length: 30 }, (_, i) => X.castlePerson({ m: ['p_chonin', 'p_onna', 'p_samurai', 'p_botefuri', 'p_ninsoku', 'p_kodomo'][i * 7 % 6], seed: (i * .6180339 + .13) % 1, role: 'street', girl: i % 2 > 0 }, false)), hello = folk.map((w, i) => X.castleGreeting(w, ct, { hour: 11, salt: i })), self = folk.map(w => X.castleAbout(w, ct, 1));
  assert(new Set(hello).size >= 21 && new Set(self).size >= 24, `Thirty people in a row had ${new Set(hello).size} greetings and ${new Set(self).size} stories of their own`); assert.deepEqual(folk.map(w => X.castleAbout(w, ct, 1)), self, 'Somebody told another life when asked again');
  return `${n} spoken lines stand beside their English, and everybody has something to say`;
}

/** the words written into the scripts, as far as the parser inside Node can put them together: every one can be read in English */
function screens({ X }) {
  const modules = dir('js/castle').filter(f => f.endsWith('.js')).map(f => 'js/castle/' + f), files = [...SCRIPTS.map(f => 'js/' + f), ...modules], book = SCRIPTS.find(f => /english/.test(f)), r = spawnSync(process.execPath, ['--expose-internals', path.join(REPO, 'tests/castle-words.cjs'), ...files.map(f => path.join(REPO, f))], { maxBuffer: 1e8, encoding: 'utf8' });
  if (r.status !== 0 && /Cannot find module|Unknown (builtin|built-in)|bad option/.test(r.stderr)) return 'SKIPPED: this Node keeps its parser to itself, so the words on the screens were not read';
  assert.equal(r.status, 0, r.stderr.slice(0, 400)); const { words: found, stray } = JSON.parse(r.stdout); assert.deepEqual(stray, [], 'Something would be shown as it is written, or a note swallows the code behind it');
  /* a piece that never stands alone, and a line it ends up in */
  const back = '、堺から「千鳥」が戻った', PIECE = { 'と': '千鳥が米と酒と反物を積み、江戸へ発った', '時化をしのいで': '時化をしのいで' + back, '海賊を追いはらって': '海賊を追いはらって' + back, '海賊をやりすごして': '海賊をやりすごして' + back, '追い風にのって': '追い風にのって' + back, '◯。◯で届く': '金が1,240足りない。あと3話で届く', 'あと1話で、◯': 'あと1話で、夏が来る', '語った話　◯　／　◯': '語った話　12　／　三年目', '◯を蔵に納めた': '宝物「平野の釜」を蔵に納めた', ...Object.fromEntries(['夏が来る', '山が色づく', '雪の季節が来る', '花の季節が来る'].map(t => [t, 'あと1話で、' + t])), ...Object.fromEntries(['盟約をむすんだ', '兄弟の盃をかわした', '海を分かちあう誓いを立てた'].map(t => [t, '村上水軍と' + t])) };
  const letters = /[\u3041-\u3096\u30a1-\u30fa\u3400-\u9fff]/, SAMPLE = ['3', '堺', '三', '米', '', 'Story'], english = t => { const e = X.castleEn(t); return Boolean(e) && !JA.test(e); };
  /** \u0001 stands where something is filled in: some filling must give a line the phrase book knows */
  const readable = parts => { const n = Math.min(parts.length - 1, 4), k = SAMPLE.length ** n; for (let c = 0; c < k; c++) { let t = parts[0], q = c; for (let i = 1; i < parts.length; i++) { t += SAMPLE[i <= n ? q % SAMPLE.length : 0] + parts[i]; if (i <= n) q = Math.floor(q / SAMPLE.length); } if (parts.length > 1) t = t.replace(/^[　\s、。・]+|\s+$/g, ''); if (letters.test(t) && english(t)) return true; } return false; };
  for (let y = 1; y < 100; y++) assert(new RegExp(`\\b${y}\\b`).test(X.castleEn(X.castleYearJa(y))), `Year ${y} is not told in English`); assert.equal(X.castleYearJa(1), '元年'); assert(X.castleEn('語った話　0　／　元年'), 'The first year of the scroll is not told in English'); for (const k in X.CASTLE_TREASURES) { const t = X.castleTreasureJa(k); assert(!/「[^」]*「/.test(t), `${t}: two pairs of quotation marks`); for (const s of [t, t + 'を蔵に納めた', '謝礼　金 +40　' + t]) assert(!/[\u3040-\u9fff]/.test(X.castleEn(s) || '話'), `No English for ${s}`); }
  const beside = new Set(X.CASTLE_CHATS.flatMap(c => [c.ja, ...c.picks.map(q => q[1])]));   // stands under its English already
  /* one narrator speaks on every screen, in short plain sentences. です and ます belong to the people of the town: those in the street, the guests, the head clerk and whoever stands before you */
  const polite = /(ます|です|ました|ません|でした|ましょう|ください|でしょう)(?=[。、！？　◯」]|$)/, guests = CODE[files[0].slice(3)].split('\n').reduce((R, l, i) => (/^const CASTLE_VISITORS/.test(l) ? R[0] = i + 1 : R[0] && !R[1] && /^};/.test(l) && (R[1] = i + 1), R), []), spoken = (file, line, t) => /-(talk|folk)\.js$/.test(file) || /-town\.js$/.test(file) && (line >= guests[0] && line <= guests[1] || t === '楽しみにお待ちしております。') || /お待ちしております|お見えでは|訪ねてまいりましょう|聞かせていただけませんか|お待ちしています|胸にしまっておきます|ぴったりだと思います/.test(t), rude = new Set();
  let n = 0; const lost = new Map(); for (const [file, line, L] of found) if (SCRIPTS.includes(file) && file !== book) for (const t of L) {
    const labels = [...t.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]*)"/g)].map(m => m[1]), bits = /<\/?\w|>/.test(t) ? t.replace(/<[^>]*>/g, '\u0002').replace(/^[^\u0002<>]*="[^>]*>/, '\u0002').replace(/<[^>]*$/, '').split('\u0002') : [t];
    for (const b of [...labels, ...bits]) for (const u of b.split('\n')) { const parts = u.trim().replace('{P}', '1,234').replace('{D}', '12').split('\u0001'), shown = parts.join('◯'); if (!letters.test(shown) || beside.has(shown) || / \| |^\[.*\]$|\.png$|^[元一二三四五六七八九十◯]+$/.test(shown)) continue;   // a line of a book, the name of a file or a bare numeral
      if (polite.test(shown) && !spoken(file, line, shown)) rude.add(`${file}:${line} ${shown}`);
      n++; if (!(PIECE[shown] ? english(PIECE[shown]) : readable(parts))) lost.set(shown, `${file}:${line}`); }
  }
  assert.deepEqual([...rude], [], 'The screens speak like an app, not like a scroll'); assert.deepEqual([...lost].map(([t, at]) => `${at} ${t}`), [], 'On the screen, but not in the phrase book'); assert(n > 1000, `Only ${n} wordings were found`); return `${n} wordings on the screens can be read in English`;
}

/** the look of the screens: three sizes, one palette, its own hands, nothing at an even speed, no rounded cards and no frosted glass (see the head of styles/castle.css) */
function styles() {
  const css = read('styles/castle.css').replace(/\/\*[^]*?\*\//g, ''), RULES = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim().split('\n').pop().trim(), m[2].split(/;(?![^(]*\))/).map(d => d.trim()).filter(Boolean).map(d => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()])]), size = /var\(--(dai|chu|sho)\)|^inherit$/, hand = /var\(--(mincho|gothic|latin)\)|^inherit$/;
  const INK = ['17 18 20', '246 238 221', '220 189 132', '181 48 31'], CHART = ['79 116 128', '236 226 200', '125 149 153', '169 186 184'], hex = h => { const s = h.length < 6 ? [...h.slice(0, 3)].map(c => c + c).join('') : h.slice(0, 6); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)).join(' '); }; let n = 0;
  for (const [sel, D] of RULES) for (const [k, v] of D) {
    const at = `${sel.slice(0, 80)} { ${k}: ${v.slice(0, 90)} }`; n++; if (k === 'font-size' || k === 'font') assert(size.test(v), `Not one of the three sizes: ${at}`); if (k === 'font-family' || k === 'font') assert(hand.test(v), `Not one of the town's own hands: ${at}`);
    if (/^(transition|animation)/.test(k)) assert(!/\blinear\b(?!-)/.test(v), `Moves at an even speed: ${at}`); assert(!/backdrop-filter$/.test(k), `Frosted glass: ${at}`); if (/^border(-\w+)*-radius$/.test(k)) assert(v === '0' || v === '50%' || 2 * parseFloat(v) >= parseFloat((D.find(q => q[0] === 'height') || [])[1]), `A rounded box, neither square nor round: ${at}`);
    for (const m of v.replace(/url\([^)]*\)|"[^"]*"/g, '').matchAll(/#([0-9a-f]{3,8})\b|(?:rgba?|hsla?|oklch|oklab|lab|lch)\(([^)]*)\)|\b(white|black|red|gold|gray|grey|brown|orange|yellow|green|blue)\b/gi)) { const c = m[1] ? hex(m[1].toLowerCase()) : (m[2] || m[3]).replace(/\s*\/.*/, '').trim(), shade = c === '0 0 0' && (/mask/.test(k) || /shadow|filter|gradient|^--/.test(k + v)); assert(INK.includes(c) || shade || CHART.includes(c) && /\.cc-/.test(sel), `Off the palette, ${m[0]}: ${at}`); }
  }
  assert(RULES.length > 200, `Only ${RULES.length} rules were read`); return `${n} style declarations keep to three sizes, one palette and movement that eases`;
}

/** The music is plain data: every bar adds up, every sound asked for was recorded, and no performance holds a broken note */
function music({ X }) {
  const bank = JSON.parse(read('assets/castle/sound/sound.json')), kept = new Set(Object.values(bank).flatMap(b => Object.keys(b))), player = CODE['21-castle-sound.js']; let notes = 0;
  for (const [k, S] of Object.entries(X.CASTLE_SCORES)) {
    if (S.mel[0] !== '=') S.mel.split('|').forEach((b, i) => assert(Math.abs(X.castleNotes(b).reduce((q, n) => q + n.d, 0) - S.bar) < 1e-9, `${S.ja}: bar ${i + 1} does not add up`));
    for (const grow of [0, 1, 3]) { const a = X.castleArrange(k, { seed: 3, grow }); assert(a.secs > 30 && a.secs < 150, `${S.ja} lasts ${a.secs} s`); notes += a.events.length; for (const e of a.events) { assert(e.t >= 0 && e.t < a.secs && e.v > 0 && e.v < 1.2 && (e.d === undefined || e.d > 0), `${S.ja}: a broken note`); if (e.k === 'hit') assert(kept.has(e.n), `${e.n} was never recorded`); if (e.m) assert(e.m >= 36 && e.m <= 90, `${S.ja}: ${e.m} is out of reach`); } }
  }
  for (const L of Object.values(X.CASTLE_PROGRAM)) for (const n of L) assert(n === '*' || n === '~' || X.CASTLE_SCORES[n], `No score for ${n}`);
  for (const m of player.matchAll(/castleHit\(D, (?:\w+(?:\([^()]*\))?|[^,]*S\([^()]*\)), '(\w+)'/g)) assert(kept.has(m[1]) || kept.has(m[1] + '1'), `${m[1]} was never recorded`);
  for (const m of CODE['20-castle-ui.js'].matchAll(/castlePlaySound\('(\w+)'/g)) assert(X.CASTLE_EFFECTS[m[1]], `No effect called ${m[1]}`);
  const world = JSON.parse(read('assets/castle/world.json')), stand = (x, z, o) => X.castleAirMix({ x, z, dist: 160, yaw: 10, eye: 40, ex: x, ez: z + 150, sea: false, hour: 12, night: 0, snow: 0, stage: 1, grow: 900, festival: false, harbor: 1, coast: world.coast, river: world.river, sites: [], ...o });
  const quay = stand(40, 880, { sea: true }), street = stand(20, 420), autumn = stand(20, 420, { hour: 22, night: 1, stage: 7 }), sky = stand(20, 420, { eye: 900, dist: 2000 }), floats = [[20, 402], [20, 486], [20, 688]], fair = stand(20, 540, { hour: 20, night: 1, festival: true, floats, hayashi: 1 }), pause = stand(20, 540, { hour: 20, night: 1, festival: true, floats, hayashi: 0 }); assert(quay.nami[0] > 5 * street.nami[0], 'The sea is louder on the quay'); assert(street.ichi[0] > 4 * autumn.ichi[0], 'Streets empty at night'); assert(autumn.mushi[0] > .1 && !street.mushi[0], 'Insects sing on autumn nights'); assert(sky.kaze[0] > 3 * street.kaze[0], 'Wind above the town'); assert(fair.hayashi[0] > .3 && !street.hayashi[0] && !pause.hayashi[0], 'Festival music only at a festival, and only in its turn');
  return `${Object.keys(X.CASTLE_SCORES).length} pieces add up (${notes} notes), every sound was recorded, and each place sounds like itself`;
}

/** twenty minutes of a festival in the great street, against a clock of our own: the pieces and the recorded players on the floats take turns */
async function turns(said) {
  let now = 5; const air = new Proxy({}, { get: (o, k) => k === 'currentTime' ? now : nobody() }), { X, ctx } = loadCastle({ AudioContext: function () { return air; }, setInterval: () => 1, setTimeout: () => 1, fetch: async () => ({ ok: false }), console: { ...console, warn() {} } }), A = X.castleAudio, sound = { soundOn: true, volume: .7 };
  const ear = { x: 20, z: 540, dist: 160, yaw: 10, eye: 40, ex: 20, ez: 690, sea: false, hour: 19, night: .6, snow: 0, stage: 7, grow: 900, festival: true, floats: [[20, 402], [20, 486], [20, 688]], harbor: 1, coast: [], river: [], sites: [] }; ctx.castleEar = () => ({ ...ear });
  const begin = async () => { A.timer = 0; await X.startCastleMusic(sound); A.ready = true; A.banks.gakki = true; }, listen = secs => { const L = []; for (const end = now + secs; now < end; now += .25) { X.castleConduct(); L.push({ now, piece: A.piece && A.piece.name, band: X.castleAirMix({ ...ear, hayashi: X.castleHayashi(now) }).hayashi[0] > .01 }); } return L; };
  await begin(); const L = listen(1200), from = L.filter((q, i) => q.band && !(i && L[i - 1].band)).map(q => q.now); assert(L.findIndex(q => q.piece) >= 0 && L.findIndex(q => q.piece) < L.findIndex(q => q.band), 'A piece comes first'); assert(!L.some(q => q.piece && q.band), 'The koto and the floats play at the same time');
  assert(from.length >= 3 && from.length <= 5, `The floats had ${from.length} turns in twenty minutes`); from.forEach((t, i) => assert(!i || t - from[i - 1] >= 200, 'The same recording comes round too soon')); const share = k => L.filter(q => q[k]).length / L.length; assert(share('piece') > .6 && share('band') < .25, `Pieces fill ${share('piece').toFixed(2)} of a festival, the recording ${share('band').toFixed(2)}`);
  while (!listen(.25)[0].band); listen(8); said(X.castleNowPlaying().ja); X.stopCastleMusic(); await begin(); assert(!listen(50).some(q => q.band), 'Leaving the town ends the turn of the floats'); while (!listen(.25)[0].band); listen(8); X.castleNextPlease(); assert(!listen(50).some(q => q.band) && A.piece, 'Asking for the next piece ends it too');
  ear.festival = false; assert(!listen(600).some(q => q.band), 'No festival, no floats'); return `At a festival the pieces and the floats take turns: ${from.length} in twenty minutes, ${Math.round(share('piece') * 100)}% of the time a piece is playing`;
}

/** width and height of a WebP picture, from its first bytes */
const webp = p => { const b = fs.readFileSync(path.join(REPO, p)), kind = b.toString('latin1', 12, 16); return kind === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : kind === 'VP8L' ? [1 + (b.readUInt32LE(21) & 0x3fff), 1 + (b.readUInt32LE(21) >> 14 & 0x3fff)] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
/** Everything the 3D town asks for is in the repository */
function files() {
  const has = p => fs.existsSync(path.join(REPO, p)); for (const f of fs.readdirSync(path.join(REPO, 'js/castle'))) { if (!f.endsWith('.js')) continue; const code = read('js/castle/' + f); for (const m of code.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) assert(has(path.join('js/castle', m[1])), `js/castle/${f} imports a missing ${m[1]}`); }
  for (const f of ['models.bin.gz', 'models.json', 'terrain.bin.gz', 'trees.bin.gz', 'trees.json', 'world.json', 'ui/washi.webp', 'ui/seal.webp', 'ui/brush1.webp', 'sound/gakki.m4a', 'sound/keshiki.m4a', 'sound/oto.m4a', 'CREDITS.md']) assert(has('assets/castle/' + f), `assets/castle/${f} is missing`);
  for (const m of read('styles/castle.css').matchAll(/url\("\.\.\/(assets[^"]+)"\)/g)) assert(has(m[1]), `castle.css asks for a missing ${m[1]}`);
  for (const f of SCRIPTS) for (const m of CODE[f].matchAll(/['"(`](?:\.\/)?(assets\/castle\/[\w/.-]+\.\w+)['")`]/g)) assert(has(m[1]), `js/${f} asks for a missing ${m[1]}`);
  // a surface is a colour picture and one of the same width with three sheets, one under the other; a leaf has only one
  const surface = (k, n) => { for (const q of ['a', 'n']) assert(has(`assets/castle/tex/${k}_${q}.webp`), `The surface ${k} has no picture ${k}_${q}.webp`); const [w, h] = webp(`assets/castle/tex/${k}_a.webp`), [u, v] = webp(`assets/castle/tex/${k}_n.webp`); assert(w === h && v === n * u, `${k}: ${w}×${h} with ${u}×${v}, where ${n} sheets were expected`); };
  const { layers } = JSON.parse(read('assets/castle/models.json')), trees = JSON.parse(read('assets/castle/trees.json')); layers.forEach(k => surface(k, 3)); trees.layers.forEach(k => surface(k, 1));
  return 'Every module, model, texture, picture and sound the castle town loads is present';
}

/** What a great work builds can be looked at, walked up to and gone into. A keep without its top room stops the walk at the last stair */
async function works({ X }) {
  const { DOORS, TOP } = await import('../js/castle/insides.js'), { models } = JSON.parse(read('assets/castle/models.json')), rooms = JSON.parse(read('assets/castle/rooms.json')).models, main = read('js/castle/main.js'), table = n => new Set([...main.slice(main.indexOf(`export const ${n} = {`)).match(/[\s\S]*?\n?\};/)[0].matchAll(/([a-z]+): \[/g)].map(m => m[1])), view = table('VIEWS'), walk = table('WALKS'); let n = 0;
  for (const [k, w] of Object.entries(X.CASTLE_WORKS)) for (const [i, s] of w.steps.entries()) { n++; assert(view.has(s.view), `${s.ja} would be shown from ${s.view}, which is no view`); assert(i === 0 || s.cost > w.steps[i - 1].cost, `${s.ja} costs less than the step before it`); for (const [f, lv] of s.need || []) assert(X.CASTLE_WORKS[f] && lv <= X.CASTLE_WORKS[f].base + X.CASTLE_WORKS[f].steps.length, `${s.ja} waits for ${f} ${lv}, which never comes`); }
  for (const [v] of X.CASTLE_VIEW_NAMES) assert(view.has(v), `${v} is on the list of views and is none`); for (const [v] of X.CASTLE_WALKS) assert(walk.has(v), `${v} is on the list of walks and leads nowhere`); for (const [v, [f]] of Object.entries(X.CASTLE_THERE)) assert(X.CASTLE_WORKS[f] && (view.has(v) || walk.has(v)), `${v} waits for ${f}`);
  for (const [m, d] of Object.entries(DOORS)) { assert(models[m], `A door into ${m}, which is no model`); assert(rooms[d.room], `Behind the door of ${m} there is no ${d.room}`); }
  const keep = X.CASTLE_WORKS.castleTier; for (let t = 1; t <= keep.base + keep.steps.length; t++) { const m = 'tenshu_' + t; assert(models[m] && DOORS[m], `The keep has no stage ${t}`); assert(rooms['in_yagura_' + t], `${m} has no top room`); assert(TOP[m] > 0 && TOP[m] < models[m].max[1], `The top room of ${m} is not inside it`); }
  return `${n} great works can be seen, reached and gone into, and ${Object.keys(DOORS).length} doors have a room behind them`;
}

/** the words of a scene wait for its picture: by the town's own time while it runs, by the clock when it stands, and never for ever */
async function waiting() {
  const { X } = loadCastle(), took = async (speed, ms, running = true) => { const w = X.castleView.world = { running, E: { time: 5 } }, t0 = performance.now(), beat = setInterval(() => { w.E.time = 5 + (performance.now() - t0) / 1000 * speed; }, 5); await X.castleWait(ms); clearInterval(beat); X.castleView.world = null; return [performance.now() - t0, (w.E.time - 5) * 1000]; };
  const usual = await took(1, 200), slow = await took(.5, 200), frozen = await took(0, 100), stands = await took(0, 200, false); assert(slow[1] > 170, `At half the speed the words came after ${slow[1].toFixed(0)} ms of the town's time instead of 200`); assert(usual[0] < 330, `At the usual speed 200 ms took ${usual[0].toFixed(0)}`);
  assert(frozen[0] > 250 && frozen[0] < 520, `A picture that stands still held the words for ${frozen[0].toFixed(0)} ms instead of 300`); assert(stands[0] < 330, `A town at rest held the words for ${stands[0].toFixed(0)} ms instead of 200`); return 'The words of a scene wait for a slow picture, and not for ever';
}

/** the town fills the window and holds the page still. However one goes from it, the page can be scrolled again */
function leaving() {
  const page = paperPage(), { X, ctx } = loadCastle({ document: page.document }), V = X.castleView, body = page.document.body = page.el('body'), part = (f, n) => new RegExp(`^function ${n}\\([\\s\\S]*?^\\}`, 'm').exec(read('js/' + f))[0], src = part('02-vault-state.js', 'syncBodyScrollLock') + '\n' + part('05-views-memorize-drill.js', 'switchView');
  for (const n of new Set([...src.matchAll(/\b((?:stop|render)[A-Z]\w*)\(/g)].map(m => m[1]))) if (!X[n]) ctx[n] = () => {}; ctx.SB = { hooks: { modalIds: [...read('js/20-castle-ui.js').matchAll(/modalId: '([\w-]+)'/g)].map(m => m[1]) } }; assert.deepEqual([...ctx.SB.hooks.modalIds], ['view-castle'], 'The town no longer holds the page still');
  vm.runInContext(src, ctx); for (const id of ['cmdk-modal', 'ai-chat-modal', 'data-modal', 'vr-theater-overlay', 'sync-conflict-modal']) page.el(id).classList.add('hidden'); const held = () => body.classList.contains('overflow-hidden');
  for (const to of ['memorize', 'practice', 'matrix', 'health']) for (const on of [true, false]) { ctx.state.view = 'castle'; page.el('view-castle').classList.remove('hidden'); V.on = on; V.world = null; ctx.syncBodyScrollLock(); assert(held(), 'With the town open the page behind it moves'); ctx.switchView(to); assert(!held(), `From the town to ${to}${on ? '' : ', after another tab was in front'}: the page can no longer be scrolled`); assert(page.el('view-castle').classList.contains('hidden'), `The town still lies over ${to}`); }
  return 'Every page can be scrolled again once the town is left';
}

/** the page's scripts share one set of names: a second function of the same name silently takes the place of the first */
function sharedNames() {
  const at = new Map(); for (const f of dir('js').filter(q => q.endsWith('.js')).sort()) for (const n of namesIn(read('js/' + f))) { assert(!at.has(n), `${n} is declared in js/${at.get(n)} and again in js/${f}`); at.set(n, f); }
  return `${at.size} names shared by the page's scripts are each declared once`;
}

export default async function castle() {
  const T = tally(), town = loadCastle(), lines = new Set(), said = t => { if (t) lines.add(String(t)); };
  await T.check('Shared names', sharedNames); await T.check('Words that wait', waiting); await T.check('Leaving the town', leaving); await T.check('Castle town rules and sync', () => rules(town, said)); await T.check('Festival music', () => turns(said)); await T.check('Phrase book', () => words(town, lines)); await T.check('Spoken lines', () => books(town)); await T.check('Words on the screens', () => screens(town)); await T.check('Look of the screens', styles); await T.check('Music', () => music(town)); await T.check('Great works', () => works(town)); await T.check('Files', files); return T.bad;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = (await castle()).length ? 1 : 0;
