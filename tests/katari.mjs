// A story told in the town, from the question to the way home (js/39), together with the recording, the prompter, the score and the pay it rests on. Nothing is drawn and nobody is heard; everything else runs as it ships.
// node tests/katari.mjs   (npm test runs it too)
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { read, tally, nobody } from './castle-load.mjs';
import { practiceRoom, answer, refusal, until, SCORE } from './busy.mjs';
import { RATE, talk, still, join } from './practice.mjs';

/** what belongs to the practice screen and is asked for by name: taken out of its file as it stands */
const PARTS = { '05-views-memorize-drill.js': ['buildDrillQueue', 'stopPacer', 'startPacer', 'noteDrillAnswer', 'drillAnswerHow', 'renderDrillRateNote', 'advancePrompt'], '06-ui-events.js': ['handleDrillPrimaryAction', 'rateCurrentDrill'] };
const part = (file, name) => new RegExp(`^function ${name}\\([\\s\\S]*?^\\}`, 'm').exec(read('js/' + file))[0];
const MARKS = { lpAlignment: 17, starStructure: 16, pronunciationFluency: 15, pacingTiming: 16, impactSpecificity: 18 };

/** The town with somebody on foot in it, and a microphone that hears what it is told to. meet(person, step) begins a talk, press(act, id) presses a button that is there, tell(sound) speaks and ends */
export function street({ score = 82, busy = false, mic = true, page: own = {} } = {}) {
  let sound = null, heard = 0; const seen = [], said = { ...SCORE(score), scores: MARKS, goodPoints: ['The number lands.'], transcript: 'word '.repeat(60) };
  class MediaRecorder { static isTypeSupported() { return true; } constructor() { this.mimeType = 'audio/webm'; this.state = 'inactive'; } start() { this.state = 'recording'; heard++; } stop() { this.state = 'inactive'; queueMicrotask(() => { if (this.ondataavailable) this.ondataavailable({ data: new Blob(['a voice nobody else may hear '.repeat(80)], { type: 'audio/webm' }) }); if (this.onstop) this.onstop(); }); } }
  const r = practiceRoom({ ask: () => busy ? refusal(503, 'This model is currently experiencing high demand.') : answer(200, { text: JSON.stringify(said) }), files: ['32-prompter.js'], more: {
    renderDrill() { vm.runInContext('syncPrompter()', r.ctx); },
    devicePixelRatio: 1, MediaRecorder, OfflineAudioContext: class { async decodeAudioData() { return { sampleRate: RATE, getChannelData: () => sound }; } }, navigator: { onLine: true, mediaDevices: { getUserMedia: async () => ({}) } }, splitScriptSentences: vm.runInNewContext(`(${part('01-constants.js', 'splitScriptSentences')})`), stopPacer: undefined,
    getSrsUrgency: () => 0, isStoryDue: () => false, updateSrsSchedule(id, lv) { ctx.state.srs[id] = { intervalDays: 3, lv }; }, renderProgress() {}, updatePacerUI() {}, stopProbeSprint() {}, stopAllAudioOutput() {}, hasActiveSpeechCapture: () => r.C.recording || r.C.starting, stopAllMicrophones() {}, switchView(v) { ctx.state.view = v; }, openDrawer() {}, scrollTo() {}, ...own } });
  const { X, ctx, page, ct } = r, V = X.castleView, S = ctx.state; vm.runInContext(Object.entries(PARTS).flatMap(([f, L]) => L.map(n => part(f, n))).join('\n'), ctx);
  ctx.acquireStudioMicStream = async () => { if (!mic) throw Object.assign(new Error('no'), { name: 'NotAllowedError' }); return { stream: { getTracks: () => [], getAudioTracks: () => [] }, cleanup() {} }; };
  S.stories = S.stories.map((s, i) => ({ ...s, lps: [{ lp: 'Ownership' }], hook: 'Opening ' + i, beats: ['Sat with them', 'Drew it', 'Let them correct it'], close: 'Nine days', script: {} }));
  const Q = ctx.BLIND_PROMPTS = S.stories.slice(0, 12).map((s, i) => ({ id: 'Q' + (i + 1), q: `Tell me about a time, number ${i + 1}.`, lp: i % 2 ? 'Ownership' : 'Dive Deep', lead: s.id, alts: [S.stories[(i + 1) % 12].id] })); ctx.getPromptById = id => Q.find(p => p.id === id) || Q[0];
  Object.assign(S, { view: 'castle', practiceMode: 'drill', drillMicOn: mic !== null, drillAid: 'stuck', drillPhase: 'prompt', srs: {}, mastery: {}, drillQueue: [], drillSessionDone: 0 });
  const hearers = { on: [], call() { this.on.push(1); seen.push('call'); }, leave() { this.on = []; seen.push('leave'); } }, folk = [{ m: 'p_chonin', seed: .21, role: 'street' }, { m: 'p_onna', seed: .63, role: 'street' }];
  const w = { running: false, room: null, chat: null, play: null, hawk: { on: false }, walk: { x: 4, y: 1, z: 20, yaw: 30 }, hearers, folk, attend: on => seen.push(on ? 'attend' : 'look away'), nod: n => seen.push(n > .3 ? 'bow' : 'nod'), converse(p, from) { this.chat = { p, from }; return { m: p.m, seed: p.seed, x: 0, y: 1, z: 0 }; }, hush() { this.chat = null; }, unwalk() { this.walk = null; seen.push('up'); } };
  for (const id of ['cmdk-modal', 'ai-chat-modal', 'data-modal']) page.el(id).classList.add('hidden');
  V.on = true; V.built = true; V.world = new Proxy(w, { get: (t, k) => k in t ? t[k] : nobody(), set: (t, k, v) => { t[k] = v; return true; } });
  ctx.onCastlePracticed = X.onCastlePracticed; const chat = () => page.el('castle-chat').innerHTML, picks = () => [...chat().matchAll(/<button type="button" data-act="([\w-]+)" data-id="([^"]*)"[^>]*><kbd[^>]*>\d<\/kbd><span[^>]*>([^<]*)</g)].map(m => [m[2], m[3], m[1]]), ids = () => picks().map(p => p[0]);
  const press = id => { const p = picks().find(q => q[0] === id); assert(p, `There is no “${id}” to press among ${picks().map(q => q[1]).join(' / ')}`); X.castleDo({ dataset: { act: p[2], id } }); };
  /** speaks this, and ends when the last of it is said */
  const tell = async x => { await until(() => V.kata && V.kata.began, 'the words may begin'); sound = x; r.C.startMs = Date.now() - x.length / RATE * 1000; S.pacerElapsed = Math.round(x.length / RATE); press('owari'); await until(() => !V.kata || V.kata.step === 'ato', 'the words have ended'); };
  return { ...r, V, S, Q, w, seen, chat, picks, ids, press, tell, ato: () => page.el('ct-kata-ato').innerHTML, heard: () => heard, meet: (p = folk[0], step = 'ask', stage = null) => X.castleTalkTo(p, step, stage), hush: () => X.castleAudio.still === true };
}

/** asked, told, thanked, scored, judged, and home again */
async function whole() {
  const r = street(), { V, S, X, ct } = r, gold = ct.koku; r.meet(); assert(/lang="en" data-raw>Tell me about a time/.test(r.chat()), 'The question is asked in English'); assert(!/class="ct-kata-t"/.test(r.chat()), 'Which story answers it is for oneself to know'); assert.deepEqual(r.ids(), ['tell', 'hint', 'top']);
  r.press('hint'); assert(r.chat().includes(V.talk.ask.title) && /class="ct-kata-t"/.test(r.chat())); assert.deepEqual(r.ids(), ['tell', 'top'], 'One hint is all there is'); const q = V.talk.ask;
  r.press('tell'); assert(r.hush(), 'The town is silent before the microphone opens'); assert(!r.C.recording); assert(X.castleTelling() && ct.asked && ct.asked.story === q.storyId && !ct.asked.done); await until(() => V.kata.began, 'the recording');
  assert.deepEqual([r.C.recording, r.C.mode, r.C.storyId, r.C.question, S.currentPromptId, S.drillPhase, X.drillOnStage(), S.view], [true, 'drill', q.storyId, q.q, q.id, 'speak', true, 'castle'], 'It is the practice itself, only in another place'); assert.deepEqual(r.ids(), ['owari', 'tasuke', 'yameru']); assert(r.seen.includes('attend'));
  await r.tell(talk(40)); await until(() => V.kata.thanks, 'a word of thanks'); assert(!r.hush(), 'The town may be heard again'); assert.equal(ct.asked, null, 'Nobody waits any more'); assert(r.seen.includes('bow')); assert.equal(ct.totalPractices, 1); assert(ct.koku > gold); assert(r.chat().includes(V.kata.thanks.slice(0, 6))); assert.deepEqual(r.ids(), ['rate:0', 'rate:1', 'rate:2']);
  await until(() => /class="ct-kata-kohyo"/.test(r.ato()), 'the score'); assert(/>82</.test(r.ato()) && Object.values(MARKS).every(n => r.ato().includes(`>${n}</b>`)) && /The number lands/.test(r.ato()), 'The score, its five marks and what was good'); const sum = V.kata.pay.reduce((a, p) => a + p.gold, 0); assert.equal(ct.koku - gold, sum, 'What is shown is what was paid'); assert(r.ato().includes('金 +' + sum));
  const paid = ct.koku; r.press('rate:1'); assert(ct.koku > paid, 'Judging oneself is worth something too'); assert.deepEqual([S.mastery[q.storyId], ct.totalPractices, V.kata.step], [1, 1, 'ato'], 'It is no second practice'); assert.deepEqual(r.ids(), ['tsugi', 'kurikaesu', 'top', 'bye']);
  const n = ct.koku; X.castleDo({ dataset: { act: 'kata', id: 'rate:2' } }); assert.equal(ct.koku, n, 'One judges oneself once');
  r.press('tsugi'); assert(!X.castleTelling() && V.talk.ask.storyId !== q.storyId, 'The next one is another story'); assert(/class="ct-kata-t"/.test(r.chat())); assert.deepEqual(r.ids(), ['tell', 'top']); r.press('top'); assert(r.ids().includes('bye')); r.press('bye'); assert.equal(V.talk, null); assert(r.seen.includes('up'), 'One goes up to see what has grown'); assert(!r.hush());
  return `A story is asked for, told, thanked for, scored and paid in one place (${sum} gold for 40 seconds and 82 points)`;
}

/** silence, a few words, no microphone, a busy AI, the clock alone */
async function otherwise() {
  let r = street(), gold = r.ct.koku; r.meet(); r.press('tell'); await r.tell(still(20)); await until(() => /声が、聞こえなかった/.test(r.ato()), 'silence is told as silence'); assert.deepEqual([r.ct.koku, r.ct.totalPractices, r.V.kata.pay.length, r.V.kata.thanks], [gold, 0, 0, '']); assert.deepEqual(r.ids(), ['kurikaesu', 'toki', 'top']); assert.equal(r.calls.length, 0, 'Silence is not sent'); const q = r.V.talk.ask; r.press('kurikaesu'); assert.equal(r.V.talk.ask.storyId, q.storyId, 'The same story once more'); r.press('top'); assert.equal(r.ct.asked, null); assert(r.ids().includes('bye'));
  // less than ten seconds: gold for the seconds, and no practice, so nobody gives thanks for it
  r = street(); gold = r.ct.koku; r.meet(); r.press('tell'); await r.tell(talk(6)); await until(() => r.V.kata.pay.length, 'the gold for six seconds'); assert(r.ct.koku > gold); assert.deepEqual([r.ct.totalPractices, r.V.kata.thanks], [0, '']); r.press('rate:1'); r.press('bye'); assert.equal(r.ct.asked, null); assert(!r.seen.includes('up'), 'Nothing has grown, so one stays where one is');
  // the AI is busy: paid all the same, and the score comes some day
  r = street({ busy: true }); gold = r.ct.koku; r.meet(); r.press('tell'); await r.tell(talk(30)); await until(() => /講評は、あとで届く/.test(r.ato()), 'the score is promised'); assert(r.ct.koku > gold && r.ct.totalPractices === 1 && r.V.kata.thanks);
  // no microphone: one is told why, and may speak by the clock
  r = street({ mic: false }); r.meet(); r.press('tell'); await until(() => r.V.kata.err, 'why it cannot be recorded'); assert(/マイクを許す/.test(r.chat())); assert(!r.hush()); assert.deepEqual(r.ids(), ['mata', 'toki', 'top']); r.press('toki'); await until(() => r.V.kata.began, 'the clock'); assert(!r.C.recording && !r.hush()); gold = r.ct.koku; await r.tell(talk(40)); assert.deepEqual([r.ct.koku, r.ct.totalPractices, r.V.kata.pay.length], [gold, 0, 0], 'The clock alone is paid once one has judged oneself'); assert.deepEqual(r.ids(), ['rate:0', 'rate:1', 'rate:2']); r.press('rate:2'); assert(r.ct.koku > gold && r.ct.totalPractices === 1 && r.V.kata.thanks); assert.equal(r.ct.asked, null);
  // the clock, and not ten seconds of it
  r = street(); r.S.drillMicOn = false; r.meet(); r.press('tell'); await r.tell(talk(5)); assert(/10秒に届かない/.test(r.ato())); assert(!r.ids().some(k => /^rate/.test(k)), 'Nothing to judge'); assert.equal(r.ct.totalPractices, 0); assert.equal(r.heard(), 0, 'Nobody is recorded who does not want to be');
  return 'Silence, six seconds, a busy AI, no microphone and the clock alone each end in a way that is said';
}

/** one may stop at any word, and what belongs to another story does not end this one */
async function stopping() {
  for (const [how, out] of Object.entries({ 'the button': r => r.press('yameru'), 'the escape key': r => r.X.castleKey({ key: 'Escape', preventDefault() {}, stopPropagation() {}, target: {} }), 'walking away': r => r.X.castleTalkEnd() })) {
    const r = street(), gold = r.ct.koku; r.meet(); r.press('tell'); await until(() => r.V.kata.began, 'the recording'); out(r); assert.deepEqual([r.V.kata, r.C.recording, r.hush(), r.ct.asked, r.S.drillPhase, r.ct.koku, r.ct.totalPractices, r.calls.length], [null, false, false, null, 'prompt', gold, 0, 0], `Stopped by ${how}, nothing is left running`); if (how !== 'walking away') assert.deepEqual(r.ids(), ['tell', 'top'], `After ${how} the question still stands`);
  }
  // the page is locked in the middle of a word: nothing of it stays on the screen
  let r = street(); r.meet(); r.press('tell'); await until(() => r.V.kata.began, 'the recording'); assert(r.chat().includes(r.V.kata.q.title)); r.X.SB.runHooks('onLockDomClear'); assert.deepEqual([r.V.kata, r.V.talk, r.chat(), r.hush()], [null, null, '', false]);
  // a score of an earlier story comes while one speaks
  r = street(); r.meet(); r.press('tell'); await until(() => r.V.kata.began, 'the recording'); const had = r.ct.koku; r.X.awardCastlePractice('scored', { storyId: 'S9', storyTitle: 'Another', score: 90, best: false, late: true }); assert(r.ct.koku > had); assert.deepEqual([r.V.kata.step, r.V.kata.thanks, r.C.recording, r.hush()], ['katari', '', true, true], 'It waits for the last word'); await r.tell(talk(20)); await until(() => r.V.kata.thanks, 'thanks'); assert.equal(r.V.kata.pay.length >= 2, true);
  // a key that begins does not end
  r = street(); r.meet(); r.press('tell'); await until(() => r.V.kata.began, 'the recording'); const key = k => r.X.castleKey({ key: k, preventDefault() {}, stopPropagation() {}, target: {} }); key(' '); assert.equal(r.V.kata.step, 'katari', 'The press that began it does not end it'); assert(r.C.recording); r.C.startMs -= 9000; key(' '); assert(!r.C.recording, 'Later it does');
  // notes of the site are kept back only while a story is told
  const toast = vm.runInNewContext(`(${part('02-vault-state.js', 'showToast')})`, { castleTelling: () => true, document: { getElementById: () => assert.fail('A note of the practice screen lies over the town') } }); toast('Solid');
  return 'One may stop at any word, by button, key or walking off, and nothing is taken or left behind';
}

/** whoever asks has words of their own, and only somebody of the town has other things to talk about */
async function askers() {
  const promise = (r, from, storyId) => { r.ct.visitor = { id: from, storyId }; assert(r.X.answerCastleVisitor(r.ct, 'promise').promise); assert.equal(r.ct.wish.from, from); };
  const r0 = street(), { X } = r0, guests = Object.keys(X.CASTLE_VISITORS).filter(k => X.CASTLE_VISITORS[k].story); assert.equal(guests.length, 8); const said = new Set();
  for (const g of guests) {
    const r = street(), { ct, V } = r, s = r.S.stories[3], p = { m: 'p_chonin', seed: .4, guest: g, role: 'guest' }; promise(r, g, s.id); const ask = X.castleLines('ask.street.v' + g), thanks = X.castleLines('thanks.street.v' + g); assert(ask.length && thanks.length, `${g} has no words of their own`); [...ask, ...thanks].forEach(t => said.add(t));
    r.meet(p, ''); assert.deepEqual(r.picks().map(q => q[1]), ['約束の話を語る', '失礼する'], g); r.press('ask'); assert.equal(V.talk.ask.storyId, s.id, 'They ask for what was promised'); assert(r.chat().includes(s.title)); assert.deepEqual(r.ids(), ['tell', 'bye'], 'Whoever came for a story has nothing else to talk about');
    if (g !== guests[0]) continue; const gold = ct.koku; r.press('tell'); await r.tell(talk(30)); await until(() => V.kata.thanks, 'their thanks'); assert(thanks.includes(V.kata.thanks), V.kata.thanks); assert.equal(ct.wish, null, 'The promise is kept'); assert(ct.koku > gold && /が喜んだ \+\d+/.test(V.kata.pay[0].lines.join()), V.kata.pay[0].lines.join()); r.press('rate:1'); assert(!r.ids().includes('top')); assert.equal(X.castleKataWish(V.talk.who, ct), null); r.press('bye'); assert.equal(V.talk, null);
  }
  assert.equal(said.size, guests.length * 2, 'Two of them say the same');
  // a visitor to whom nothing was promised has a question like anybody else; another one's promise is not theirs
  const r = street(); promise(r, 'miyako', 'S4'); r.meet({ m: 'p_so', seed: .4, guest: 'jushoku', role: 'guest' }, ''); assert.deepEqual(r.picks().map(q => q[1]), ['英語の問いを受ける', '失礼する']); r.press('ask'); assert(!r.V.talk.own);
  // the full house of the theatre
  for (const k of ['ask.street.stage', 'thanks.street.stage', 'bye.stage']) assert(X.castleLines(k).length, k); const st = street(), who = { id: '@shibai', name: '満員の客席', rank: '', trade: '', known: true, lead: true, lp: '', role: 'stage', sells: '', m: 'p_chonin', kind: 'man' }; st.meet(st.w.folk[1], 'ask', { who, view: { eye: [0, 2, 0], at: [0, 0, 3], fov: 48 } }); assert.deepEqual(st.ids(), ['tell', 'hint', 'bye']); assert(st.w.chat.from, 'One sees the house, not one face'); st.press('tell'); await st.tell(talk(30)); await until(() => st.V.kata.thanks, 'the house'); assert(X.castleLines('thanks.street.stage').includes(st.V.kata.thanks)); st.press('rate:1'); assert(st.picks().some(q => q[1] === '舞台を降りる'));
  // an errand: the story is told, and the gift is there to be taken
  const e = street(), E = X.castleErrand(e.ct) || e.X.castleErrand(e.ct); assert(E, 'Somebody of the town always wants something');
  const host = { m: 'p_banto', seed: .5, role: 'host', trade: E.who, star: true }; e.meet(host, 'tanomi'); assert(e.ids().includes('tell')); e.press('tell'); await e.tell(talk(30)); await until(() => e.V.kata.thanks, 'their thanks'); assert(e.X.castleErrand(e.ct).done || e.X.castleErrandWith(e.V.talk.who).done, 'What was asked for has been done'); e.press('rate:1'); assert.equal(e.ids()[0], 'uketoru', 'The gift comes first');
  return `${guests.length} visitors and a full house ask and give thanks in their own words, and a promise or an errand is done by telling it`;
}

/** which question a story answers, and how the drill is set up with it */
function questions() {
  const r = street(), { X, S, Q, ctx } = r; assert.equal(X.castlePromptFor('S3').id, 'Q3', 'Its own question before those it could answer as well'); assert.equal(X.castlePromptFor('S3', 'Q2').id, 'Q3', 'A question that does not go with it is not asked'); ctx.BLIND_PROMPTS = Q.filter(q => q.id !== 'Q3'); assert.equal(X.castlePromptFor('S3').id, 'Q2', 'Another that it answers'); assert.equal(X.castlePromptFor('S14'), null, 'A story no question leads to'); assert.equal(X.castleDrillSet('S14'), null);
  const p = X.castleDrillSet('S3'); assert.deepEqual([S.currentPromptId, S.drillQueue[0], S.drillPickedStoryId, S.drillPhase, X.getActiveDrillStory().id], ['Q2', 'Q2', 'S3', 'prompt', 'S3'], 'The score goes to the story that is told'); assert.equal(p.id, 'Q2'); assert.equal(new Set(S.drillQueue).size, S.drillQueue.length);
  // nowhere to walk: the practice screen is there as before
  r.V.world = null; X.startCastlePractice('S5'); assert.deepEqual([S.view, S.currentPromptId, X.castleTelling()], ['practice', 'Q5', false]); S.view = 'castle'; assert(!X.drillOnStage(), 'The town alone is no stage'); S.view = 'practice'; assert(X.drillOnStage()); S.practiceMode = 'mock'; assert(!X.drillOnStage());
  // every part of an answer has its place on the line of the voice, and nobody is recorded for longer than it is drawn
  const E = X.castleKataEnds(); assert.equal(E.length, X.CASTLE_KATA.parts.length); assert.equal(E[E.length - 1], 120); assert(X.SPEECH_MOST > 120); assert.equal(X.CASTLE_KATA.rate.length, 3); assert.deepEqual(Array.from(X.CASTLE_KATA.axes, a => a[0]).sort(), Object.keys(MARKS).sort());
  return 'A story is asked for with its own question, and without a town to walk in the practice screen is there as before';
}

export default async function katari() {
  const T = tally(); await T.check('A story told in the town', whole); await T.check('Telling it otherwise', otherwise); await T.check('Stopping', stopping); await T.check('Whoever asks', askers); await T.check('Questions and stories', questions); return T.bad;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit((await katari()).length ? 1 : 0);
