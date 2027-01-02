// What a practice is worth: a voice is paid for, silence is not.
// node tests/practice.mjs   (npm test runs it too)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { read, tally, loadCastle, paperPage } from './castle-load.mjs';
import { practiceRoom, answer, until, SCORE } from './busy.mjs';

// ---- what a microphone may hear, eight thousand samples a second. Every one of these goes on for the time it is given
export const RATE = 8000, make = (secs, f) => Float32Array.from({ length: Math.round(secs * RATE) }, (_, i) => f(i / RATE, i)), hiss = a => (Math.random() * 2 - 1) * a, join = (...parts) => { const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
/** somebody talking: vowels of a hundred and twenty hertz, four syllables a second, a breath every two seconds */
export const talk = (secs, loud = .1) => make(secs, t => { const beat = Math.max(0, Math.sin(t * 25.1)) ** .5 * (t % 2 < 1.7 ? 1 : 0); let v = 0; for (let h = 1; h < 14; h++) v += Math.sin(6.2832 * 120 * h * t) / h * (h === 5 || h === 9 ? 2 : 1); return v * beat * loud * .5 + hiss(.002); });
export const whisper = secs => make(secs, t => hiss(.08) * Math.max(0, Math.sin(t * 25.1)) * (t % 2 < 1.7 ? 1 : 0) + hiss(.001)), still = secs => make(secs, () => hiss(.002)), fan = secs => make(secs, t => Math.sin(6.2832 * 120 * t) * .03 + hiss(.01));
const knocks = (secs, from = 1) => { const x = still(secs); for (let s = from; s < secs - 1; s += 1.7) for (let i = 0; i < 900; i++) x[Math.round(s * RATE) + i] += Math.exp(-i / 160) * hiss(.6) + Math.exp(-i / 200) * Math.sin(i / RATE * 6.2832 * 180) * .3; return x; };

/** the practice screens, with a microphone that hears what it is told to. record(story, sound) speaks and presses stop */
function room({ words = 60, score = 80, page = {}, ...o } = {}) {
  let sound = null; const said = 'word '.repeat(words), r = practiceRoom({ ask: () => answer(200, { text: JSON.stringify({ ...SCORE(score), transcript: said }) }), more: { ...page, OfflineAudioContext: class { async decodeAudioData() { return { sampleRate: RATE, getChannelData: () => sound }; } }, getClusterMeta: () => ({ color: 'indigo' }), CLUSTERS: [] }, ...o });
  return { ...r, record(storyId, x) { sound = x; r.speak(storyId, x.length / RATE); } };
}

async function silence() {
  const { X } = room(), near = (a, b, d, why) => assert(Math.abs(a - b) <= d, `${why}: ${a.toFixed(1)}, not ${b}`), secs = x => X.measureVoice(x, RATE);
  near(secs(talk(20)).voice, 20, 1, 'Twenty seconds of talk'); near(secs(talk(20, .02)).voice, 20, 1.5, 'spoken softly'); near(secs(join(still(15), talk(10), still(15))).voice, 10, 1, 'ten in the middle of silence');
  for (const [name, x] of Object.entries({ silence: new Float32Array(10 * RATE), room: still(10), fan: fan(10), knocks: knocks(12), whisper: whisper(10) })) assert(secs(x).voice < .6, `${name} is no voice`); assert(secs(whisper(10)).sound > 5, 'A whisper is not silence');

  // Whoever records silence, or stops at once, gets nothing: no gold, no gate, no score, and is told why
  for (const [name, x] of Object.entries({ 'ten seconds of silence': still(10), 'a minute of it': still(60), 'a fan': fan(20), 'knocks': knocks(20), 'one word': join(still(6), talk(1), still(5)) })) {
    const r = room(), had = r.ct.koku; r.record('S1', x); await until(() => r.C.errorByKey['drawer:S1'], name + ' is refused'); assert.deepEqual([r.ct.koku, r.ct.totalPractices, r.ct.steps, r.calls.length], [had, 0, 0, 0], `${name} brings nothing and is not sent`); assert(/声が3秒/.test(r.C.errorByKey['drawer:S1'])); assert(r.C.retryByKey['drawer:S1'].silent); r.X.renderSpeechCoachInto('drawer-speech-coach', r.story('S1'), 'drawer', 'Ownership'); assert(!/data-coach-retry/.test(r.page.el('drawer-speech-coach').innerHTML) && /<audio/.test(r.page.el('drawer-speech-coach').innerHTML), 'It can be listened to, not sent');
  }
  // Speech is paid by its own seconds, however long the recording was
  const pay = async x => { const r = room({ score: 0 }), had = r.ct.koku; r.ct.lastPracticeDay = r.X.castleDayKey(); r.record('S1', x); await until(() => r.ct.koku > had, 'the gold'); return [r.ct.koku - had, r.ct.totalPractices, r.X.castleSpokenGold(r.ct)[0]]; };
  const whole = await pay(talk(60)), some = await pay(join(still(30), talk(17), still(30))), few = await pay(join(talk(6), still(40))); assert.equal(whole[0], whole[2], 'What the page promises is what it pays'); assert.deepEqual([whole[1], some[1], few[1]], [1, 1, 0]); assert(some[0] > whole[0] * .35 && some[0] < whole[0] * .65 && few[0] < whole[0] * .25, `Silence around the words is not paid for: ${whole[0]}, ${some[0]}, ${few[0]}`);

  // A whisper is sent to be scored, and paid for once its words have come back. An empty answer to it is not
  const w = room(), had = w.ct.koku; w.record('S2', whisper(30)); await until(() => w.story('S2').practiceHistory.length, 'the score of a whisper'); assert.equal(w.ct.totalPractices, 1); assert(w.ct.koku - had > w.X.castleSpokenGold(w.ct)[0] * .8);
  const none = room({ words: 2, score: 5 }), at = none.ct.koku; none.record('S2', whisper(30)); await until(() => none.story('S2').practiceHistory.length, 'the score of nothing'); assert.equal(none.ct.totalPractices, 0); assert(none.ct.koku - at < 5);
}

/** marking an answer good or bad pays only when there has been an answer */
async function ratings() {
  const s = read('js/06-ui-events.js'), rate = /function rateCurrentDrill\([\s\S]*?\n\}/.exec(s)[0]; assert(/const how = drillAnswerHow\(\);\s*if \(how && /.test(rate), 'A rating without an answer pays nothing');
  assert(/pacerElapsed >= CASTLE_SPOKEN\.step\) noteDrillAnswer\(state\.currentPromptId, 'timer'\)/.test(s), 'With the microphone off, the clock must have run for ten seconds');
}

/** whoever falls silent in the middle of an answer gets the next line, and nobody else does */
async function stuck() {
  const sentences = Object.fromEntries(['splitScriptSentences'].map(n => [n, vm.runInNewContext(`(${new RegExp(`^function ${n}\\([\\s\\S]*?^\\}`, 'm').exec(read('js/01-constants.js'))[0]})`)])), prompt = { id: 'Q1', q: 'Tell me.', lp: 'Ownership', lead: 'S1', alts: ['S2'] };
  const r = room({ files: ['32-prompter.js'], page: { ...sentences, getPromptById: () => prompt } }), { X } = r, S = X.PROMPTER, story = { script: { open: 'This is the story of a rule that nobody liked.', st: 'Every request took six weeks. My director wanted it done in three.', action: 'I sat with each team for half a day. I drew the whole way on one sheet of paper. Then I let them correct it with a pencil. In the end the drawing became the only form we use.', result: 'It now takes nine days. I learned that people do not argue with what they helped to draw.' } };
  const lines = X.prompterLines(story); assert.equal(lines.length, 9); assert.deepEqual([...new Set(lines.map(l => l.part))], ['st', 'action', 'result']); assert(lines.every(l => l.secs >= 1 && l.secs < 12)); const all = lines.reduce((s, l) => s + l.secs, 0);
  const bare = X.prompterLines({ hook: 'One rule', context: '', beats: ['Sat with them', 'Drew it', 'Let them correct it'], close: 'Nine days' }); assert.deepEqual(Array.from(bare, l => l.text), ['One rule', 'Sat with them', 'Drew it', 'Let them correct it', 'Nine days'], 'A story without a script has its beats'); assert.equal(X.prompterLines({ beats: [] }).length, 0); assert.equal(X.prompterLines(story, true).length, 0, 'The bones are not the script');
  { const lps = [{ lp: 'Ownership', closeEn: 'That sheet is still on the wall. I draw first now.' }, { lp: 'Dive Deep', closeEn: 'So I look at the paper before I look at the people.' }], end = (more, lp) => X.prompterLines({ ...story, ...more }, false, lp).slice(9).map(l => [l.part, l.path, l.at, l.text]); // the sentence an answer ends with belongs to it, for the principle that was asked about, and is not said twice
    assert.deepEqual(JSON.parse(JSON.stringify(end({ lps }))), [['result', 'lps.0.closeEn', 0, 'That sheet is still on the wall.'], ['result', 'lps.0.closeEn', 1, 'I draw first now.']]); assert.deepEqual(JSON.parse(JSON.stringify(end({ lps }, 'Dive Deep').map(l => l[1]))), ['lps.1.closeEn']); assert.equal(end({ lps: [{ lp: 'Ownership', closeEn: 'I learned that people do not argue with what they helped to draw' }] }).length, 0); assert.equal(end({ lps: [{ lp: 'Ownership', closeEn: '' }] }).length, 0); }
  /** the microphone hears this. Gives what was shown at every look */
  const hear = (p, x) => { const step = S.look / 1000, seen = []; for (let i = 0; i + 512 <= x.length; i += step * RATE) { X.prompterStep(p, X.prompterHears(p, x.subarray(i, i + 512), RATE), step); seen.push(p.shown); } return seen; }, start = (aid = 'stuck') => X.newPrompter(lines, aid);

  let p = start(), seen = hear(p, still(S.first - .5)); assert(seen.every(s => !s), 'Choosing a story takes a moment'); hear(p, still(1)); assert.equal(p.shown, 'quiet'); assert.equal(p.from.line, 0, 'Whoever cannot begin gets the first line');
  p = start(); seen = hear(p, talk(14)); assert(seen.every(s => !s), 'Nobody who is speaking is disturbed'); assert(Math.abs(p.spoken - 14) < 1.2, `Fourteen seconds of talk, heard as ${p.spoken}`); seen = hear(p, still(S.quiet - .7)); assert(seen.every(s => !s)); hear(p, still(1.2)); assert.equal(p.shown, 'quiet', 'Four seconds of silence call the next line');
  const at = p.from.line; let sum = 0, due = 0; while (sum + lines[due].secs * S.near < 14) sum += lines[due++].secs; assert(Math.abs(at - due) <= 1, `After fourteen seconds one is at line ${due}, not ${at}`); assert.deepEqual(Array.from(p.stuck), [lines[at].text]);
  hear(p, talk(2)); assert.equal(p.shown, 'quiet', 'It stays while one begins again'); hear(p, talk(S.gone)); assert.equal(p.shown, '', 'and goes once one is under way'); hear(p, still(5)); assert(p.shown === 'quiet' && p.from.line >= at, 'The next time it goes on from there');
  for (const [name, x] of Object.entries({ 'a fan that starts to turn': fan(9), ...Object.fromEntries([1, 1.02, 1.04, 1.06, 1.08, 1.1].map(s => ['knocks from ' + s, knocks(7, s)])) })) { p = start(); hear(p, join(still(1), talk(6))); hear(p, x); assert.equal(p.shown, 'quiet', `${name} is no voice`); }
  const both = talk(6).map((v, i) => v + Math.sin(i / RATE * 6.2832 * 120) * .02); p = start(); hear(p, join(fan(1), both)); assert(p.spoken > 4.5 && !p.shown, 'One is heard beside a fan'); hear(p, fan(5)); assert.equal(p.shown, 'quiet', 'and when one falls silent, only the fan is left');
  // asked for by hand it stays, and goes along with the voice
  p = start(); hear(p, talk(3)); assert(X.prompterShow(p, 'asked')); const from = X.prompterAt(p); seen = hear(p, talk(15)); assert(seen.every(s => s === 'asked')); assert(X.prompterAt(p) > from); X.prompterPoint(p, 99); assert.equal(X.prompterAt(p), lines.length - 1); X.prompterPoint(p, -4); assert.equal(X.prompterAt(p), 0);
  // at the end silence is only the end, and beside the whole script no line is called
  p = start(); p.spoken = all + 5; hear(p, still(12)); assert.equal(p.shown, '', 'Whoever has said everything is not stuck'); p = start('script'); seen = hear(p, join(talk(8), still(9))); assert(seen.every(s => !s)); assert(X.prompterAt(p) > 0 && !p.stuck.length);

  // Another story is told than the one that was expected: the score goes to the one that was told
  Object.assign(r.ctx.state, { currentPromptId: 'Q1', view: 'practice', practiceMode: 'drill', drillPhase: 'speak', drillPickedStoryId: null, drillMicOn: true }); Object.assign(r.C, { recording: true, mode: 'drill', storyId: 'S1' }); X.pickDrillStory('S2'); assert.equal(r.C.storyId, 'S2'); X.pickDrillStory(null); assert.equal(r.C.storyId, 'S1'); Object.assign(r.C, { mode: 'drawer', storyId: 'S7' }); X.pickDrillStory('S2'); assert.equal(r.C.storyId, 'S7', 'A recording of another screen is none of its business');
  for (const saved of [null, {}, { drillAid: 'nonsense' }, { drillAid: 'constructor' }]) assert.equal(X.drillAidOf(saved), 'stuck'); assert.equal(X.drillAidOf({ drillAid: 'script' }), 'script');
  return `Whoever falls silent for ${S.quiet} seconds gets the next of ${lines.length} lines, and nobody else does`;
}

/** work on a text is paid by the words that changed and by the points it brings; no time passes for it */
async function text() {
  const r = loadCastle({ ...paperPage(), langMode: 'bilingual', aiSays: (en, ja) => ja, showToast() {}, stashCurrentAngleEditFields() {}, readDrawerEditForm: () => ({}), getActiveDrillStory: () => null }, ['01-constants.js', '11-health-checkup.js', '33-text-work.js']), { X, ctx } = r, T = X.CASTLE_TEXT, W = X.wordsChanged;
  assert.deepEqual([W('a b c', 'a b c'), W('I led the team', 'I led the whole team'), W('I led the whole team', 'I led the team'), W('We cut the cost.', 'I cut the cost!'), W('One. Two.', 'Two. One.'), W('朝まで直した', '夜まで直した'), W('', 'one two three')], [0, 1, 1, 1, 1, 1, 3]);
  const script = we => ({ open: 'The gate of the harbour stood open one night in March.', st: 'Ships were late and nobody knew why. My director asked me to find out within a week.', action: Array.from({ length: 12 }, (_, i) => `${we} walked to pier ${i} and wrote down when each ship had left and who had signed for it.`).join(' '), result: 'The ships now leave within nine minutes of their hour, down from forty.' });
  const S = ctx.state.stories = [{ id: 'S1', title: 'The gate', lps: [], beats: ['Walked the piers'], script: script('We') }, { id: 'S2', title: 'Another', lps: [], beats: [], script: { open: 'A bakery ran out of flour.', st: 'I had one morning.', action: 'I called four mills.', result: 'We sold bread at noon.' } }];
  ctx.getStoryById = id => S.find(s => s.id === id); const ct = r.fresh(), was = JSON.stringify([ct.steps, ct.totalPractices, ct.lastPracticeDay, ct.practiceStreakDays, ct.hono]), had = ct.koku, grown = ct.growth, plain = X.castleAsideGold(ct, T.point);

  // "We" becomes "I": twelve words, and the check-up sees an owner. What the editor promises is what is paid
  let work = X.textWork(S[0], { script: script('I') }), told = X.castleTextGold(ct, work); assert.equal(work.words, 12); assert.deepEqual([told.words, told.points], [12, 10], 'The check-up of a story told as “we” rises by ten'); const paid = X.awardCastlePractice('edited', work); S[0].script = script('I');
  assert.deepEqual([ct.koku - had, paid.totalGain, told.gold], [12 + 10 * plain, 12 + 10 * plain, 12 + 10 * plain]); assert(/「The gate」の診断 \d+ → \d+/.test(paid.lines[0]), paid.lines[0]); assert(ct.growth > grown, 'It can be seen in the town'); assert.equal(JSON.stringify([ct.steps, ct.totalPractices, ct.lastPracticeDay, ct.practiceStreakDays, ct.hono]), was, 'No time passes and no gate is added for it');
  // back and forth brings the words again, never the points, and one story a day no more than the most
  for (const we of ['We', 'I', 'We', 'I', 'We', 'I', 'We', 'I', 'We', 'I']) { work = X.textWork(S[0], { script: script(we) }); assert.equal(X.castleTextGold(ct, work).points, 0); X.awardCastlePractice('edited', work); S[0].script = script(we); } assert.equal(X.castleEdited(ct, 'S1'), T.most); assert.equal(ct.koku - had, T.most + 10 * plain); const calm = JSON.stringify([ct.koku, ct.news.length, ct.growth]);
  assert.equal(X.awardCastlePractice('edited', X.textWork(S[0], { title: 'The other gate' })).totalGain, 0); assert.equal(JSON.stringify([ct.koku, ct.news.length, ct.growth]), calm, 'What brings nothing is not told'); assert.equal(X.textWork(S[1], {}).words, 0); assert.equal(X.castleTextGold(ct, X.textWork(S[1], { hook: 'No flour, no bread' })).words, 4, 'Another story has a day of its own');
  ct.dailyRehearseMap.e_S1 = '2020-01-01:090'; assert.equal(X.castleEdited(ct, 'S1'), 0, 'and so has tomorrow');

  // the AI's check-up: the first one is where it starts from, and only what has been rewritten since the last one pays
  const audit = (at, all, a, b) => ({ auditedAt: at, overallScore: all, storyCards: [{ storyId: 'S1', score: a }, { storyId: 'S2', score: b }] }), first = audit(1000, 70, 72, 74); S[0].updatedAt = S[1].updatedAt = 500; const gold = ct.koku; X.awardCastlePractice('audited', X.auditWork(null, first)); assert.equal(ct.koku, gold); assert.equal(ct.health.ai, 70);
  const wander = audit(2000, 73, 75, 74); X.awardCastlePractice('audited', X.auditWork(first, wander)); assert.equal(ct.koku, gold, 'Points that wander by themselves pay nothing'); S[1].updatedAt = 2500; const better = audit(3000, 76, 79, 80), got = X.awardCastlePractice('audited', X.auditWork(wander, better)); assert.equal(got.totalGain, 3 * X.castleAsideGold(ct, T.whole) + 6 * plain); assert.equal(got.lines[0], '総合の診断 73 → 76');
  const there = X.sanitizeCastleTownState(JSON.parse(JSON.stringify(ct))); assert.equal(JSON.stringify(there.health), JSON.stringify(ct.health)); const old = JSON.parse(JSON.stringify(there)); old.health = { S1: 99, S2: 1 }; const both = X.mergeCastleTownStates(old, there); assert.deepEqual([both.health.S1, both.health.S2, both.health.ai], [99, there.health.S2, 76], 'Two devices keep the best of both'); assert.equal(JSON.stringify(X.sanitizeCastleTownState({ ...there, health: { S1: 900, S2: "x" } }).health), JSON.stringify({ S1: 100, S2: 0 }));
  return `Work on a text is paid by the word, up to ${T.most} a day for a story, and by the points of its check-up`;
}

/** a page opened with ?demo=1: somebody who only wants to look */
async function visitor() {
  // the first script of the page: a visitor gets a store of their own, everybody else keeps the browser's
  const first = /<script>\s*(\/\/ \?demo=1[\s\S]*?)<\/script>/.exec(read('index.html'))[1]; assert(read('index.html').indexOf(first) < read('index.html').indexOf('localStorage.getItem'), 'It runs before anything reads the store');
  for (const [search, demo] of [['?demo=1&town=30', true], ['?town=30', false], ['', false]]) {
    const mine = { getItem: () => 'mine', setItem() { assert(!demo, 'The real store is written to'); } }, win = { localStorage: mine }; const seen = new Set(), look = {}, root = { classList: { add: c => seen.add(c) }, style: { setProperty: (k, v) => { look[k] = v; } } }; vm.runInNewContext(first, { window: win, location: { search }, URLSearchParams, Map, URL, Image: class {}, document: { documentElement: root, baseURI: 'https://example.org/town/index.html' } });
    assert.equal(seen.has('is-opening'), demo, 'Only a visitor sees the town before a lock'); if (demo) assert.equal(look['--machi'], 'url("https://example.org/town/castle/town-30.webp")', 'and it is the town he has asked for');
    win.localStorage.setItem('a', 1); assert.equal(win.localStorage.getItem('a'), demo ? '1' : 'mine'); assert.equal(!!win.SB_DEMO, demo); if (demo) { assert.equal(win.localStorage.getItem('b'), null); assert.equal(win.localStorage.length, 1); win.localStorage.clear(); assert.equal(win.localStorage.length, 0); }
  }
  for (const n of [0, 10, 30, 60, 150]) assert(fs.existsSync(new URL(`../castle/town-${n}.webp`, import.meta.url)), `The town of ${n} stories has its picture`); assert(/html\.is-opening #lock-screen \{ display: none; \}/.test(read('styles/app.css')) && /classList\.remove\('is-opening'\)/.test(read('js/35-demo.js')), 'No passphrase is asked of a visitor');
  assert(/if \(window\.SB_DEMO\) \{ startDemo\(window\.SB_DEMO\); return; \}[\s\S]*VAULT_REMEMBER_KEY/.test(read('js/12-boot.js')), 'The owner\'s vault is not even looked for');
  // nothing is asked of the AI, which the owner pays for, and what has been spoken still counts
  const r = room({ page: { SB_DEMO: new URLSearchParams('demo=1'), Response }, files: ['35-demo.js'] }), had = r.ct.koku; r.record('S1', talk(40)); await until(() => r.C.errorByKey['drawer:S1'], 'it says why there is no score'); assert(/見本/.test(r.C.errorByKey['drawer:S1'])); assert.equal(r.calls.length, 0, 'The AI is asked'); assert(r.ct.koku > had); assert.equal(r.T.list.length, 0); assert.equal(r.store.rows.size, 0);
  // twelve stories that are whole in both languages, and in English there is no Japanese left
  const ja = r.X.demoVault('ja'), en = r.X.demoVault('en'), LP = [...read('js/01-constants.js').matchAll(/^  (['"])(.+?)\1: \{$/gm)].map(m => m[2]); assert.equal(LP.length, 16); assert.equal(ja.DEFAULT_STORIES.length, 12); assert.equal(new Set(ja.BLIND_PROMPTS.map(q => q.q)).size, 12);
  for (const V of [ja, en]) for (const [i, s] of V.DEFAULT_STORIES.entries()) { for (const [k, v] of Object.entries(s)) if (!['memo', 'practiceHistory'].includes(k)) assert(JSON.stringify(v).length > 2 && !/undefined|null/.test(JSON.stringify(v)), `${s.id} has no ${k}`); assert(s.beats.length >= 3); const words = Object.values(s.script).join(' ').split(/\s+/).length; assert(words > 80 && words < 220, `${s.id}: ${words} words`); assert(LP.includes(s.lps[0].lp), s.lps[0].lp); const q = V.BLIND_PROMPTS[i]; assert(q.lead !== q.alts[0]); }
  for (const s of en.DEFAULT_STORIES) assert(!/[\u3040-\u30ff\u4e00-\u9fff]/.test([s.title, s.metric, s.hook, s.context, s.close, ...s.beats].join(' ')), s.title);
  return `A visitor sees ${ja.DEFAULT_STORIES.length} made-up stories, and touches neither the owner's store nor the AI`;
}

export default async function practice() {
  const T = tally(); await T.check('A voice is paid for by the second, and silence is not', silence); await T.check('A rating needs an answer', ratings); await T.check('A hand for somebody who is stuck', stuck); await T.check('Work on a text', text); await T.check('A visitor', visitor); return T.bad;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit((await practice()).length ? 1 : 0);
