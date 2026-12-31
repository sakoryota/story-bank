// When the AI is busy: the page asks again, keeps what was spoken, pays for it all the same, and scores it later. And the worker turns to another model first.
// node tests/busy.mjs   (npm test runs it too)
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { loadCastle, paperPage, read, tally } from './castle-load.mjs';
import worker from '../cloudflare/worker.js';
import * as config from '../cloudflare/src/config.js';

const BUSY = 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.';
export const SCORE = total => ({ totalScore: total, verdict: 'Hire', scores: { delivery: 80 }, nextAction: 'Name the metric first.', pronunciationFixes: [] });
export const answer = (status, body) => new Response(JSON.stringify(body), { status }), refusal = (status, message, more) => answer(status, { error: { message, ...more } });
export const until = async (what, why) => { for (let i = 0; i < 400; i++) { if (await what()) return; await new Promise(r => setTimeout(r, 5)); } assert.fail('It never happened: ' + why); };

/** a database that forgets everything when the test ends */
function drawer() {
  const rows = new Map(), later = f => queueMicrotask(f), store = { put: v => (rows.set(v.id, v), {}), getAll: () => ({ result: [...rows.values()] }), delete: id => (rows.delete(id), {}), count: id => ({ result: rows.has(id) ? 1 : 0 }) };
  const db = { createObjectStore() {}, close() {}, transaction() { const tx = { objectStore: () => store }; later(() => tx.oncomplete()); return tx; } };
  return { rows, open() { const q = { result: db }; later(() => { if (q.onupgradeneeded) q.onupgradeneeded(); q.onsuccess(); }); return q; } };
}
const sealingKey = () => crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);

/** the practice screens without a page. ask: what the worker answers, call by call. more: what else of a browser there is. Waiting goes two hundred times as fast */
export function practiceRoom({ ask, key = null, store = drawer(), locks, more = {}, files = [] }) {
  const page = paperPage(), toasts = [], calls = [], waits = [], FileReader = class { readAsDataURL(b) { b.arrayBuffer().then(a => { this.result = 'data:audio/webm;base64,' + Buffer.from(a).toString('base64'); this.onloadend(); }); } };
  const town = loadCastle({
    document: page.document, FileReader, Blob, DOMException, AbortController, TextEncoder, TextDecoder, crypto, indexedDB: store, navigator: { onLine: true, locks }, localStorage: { getItem: () => null }, AI_WORKER_URL_KEY: 'x', DEFAULT_AI_WORKER_URL: 'https://worker.test',
    setTimeout: (f, ms = 0) => { if (ms < 40000) waits.push(ms); return setTimeout(f, ms / 200); }, syncSession: { encKey: key, genId: 1 }, showToast: t => toasts.push(t), formatClock: s => String(s), renderDrawerWorkspaceTabs() {}, renderDrill() {}, stopPacer() {},
    fetch: async (url, o) => { calls.push(url.replace('https://worker.test', '')); if (o.signal && o.signal.aborted) throw new DOMException('Aborted', 'AbortError'); const a = await ask(calls.length, JSON.parse(o.body)); if (a instanceof Error) throw a; return a; },
    ...more }, ['04-speech-coach.js', '16-wasm-delivery-coach.js', '28-ai-patience.js', '29-voice.js', ...files]);
  const { X, ctx } = town; ctx.getStoryById = id => ctx.state.stories.find(s => s.id === id); Object.assign(ctx.state, { langMode: 'bilingual', tmay: { general: [] }, tmayVersion: 'general', view: 'memorize' }); const ct = town.fresh(), C = X.speechCoach;
  /** somebody speaks for so many seconds in the drawer of a story, then presses Stop & Score */
  const speak = (storyId, secs = 40, voice = 'a voice nobody else may hear ') => { Object.assign(C, { recording: true, stopping: false, mode: 'drawer', storyId, targetLp: 'Ownership', question: '', startMs: Date.now() - secs * 1000, mimeType: 'audio/webm', chunks: [new Blob([voice.repeat(80)], { type: 'audio/webm' })], recorder: { mimeType: 'audio/webm', stop() { queueMicrotask(() => this.onstop()); } } }); X.stopAndEvaluateRecording(); };
  return { ...town, page, toasts, calls, waits, store, speak, ct, C, T: X.speechTakes, story: ctx.getStoryById };
}

/** the whole way of one answer: spoken while the AI is busy, paid, kept, locked away, found again, scored */
async function wholeWay() {
  let busy = true; const key = await sealingKey(), store = drawer(), ask = () => busy ? refusal(502, BUSY) : answer(200, { text: JSON.stringify(SCORE(84)) });   // 502 is what the worker of 2026-12-20 made of it
  const a = practiceRoom({ ask, key, store }), koku = a.ct.koku, spoken = Date.now(); a.speak('S2'); await until(() => a.ct.koku > koku, 'the gold for speaking'); const paid = a.ct.koku; assert.equal(a.ct.totalPractices, 1);
  await until(() => a.T.list.length === 1 && a.T.list[0].kept, 'the recording is kept'); assert.equal(a.C.errorByKey['drawer:S2'], '', 'A busy AI is not an error of the speaker'); assert(!a.C.evaluatingByKey['drawer:S2']); assert.equal(a.story('S2').practiceHistory.length, 0);
  const box = a.X.waitingTakesHtml('drawer:S2'); assert(/混雑/.test(box) && /暗号化/.test(box) && /data-take-now/.test(box)); assert.equal(a.X.waitingTakesHtml('drawer:S3'), '');
  const row = [...store.rows.values()][0], raw = Buffer.from(row.ct).toString('latin1'); assert(!/voice|Ownership|storyId/.test(raw + JSON.stringify(Object.keys(row))), 'Nothing of it may be written in the clear');
  const id = a.T.list[0].id; await until(() => a.calls.length >= 5, 'it goes on asking by itself'); assert.equal(a.ct.koku, paid, 'A busy AI neither pays nor takes');
  a.page.el('app-shell').classList.add('hidden'); a.X.SB.runHooks('onLockPre'); assert.equal(a.T.list.length, 0, 'Locking leaves nothing in memory'); const quiet = a.calls.length; await new Promise(r => setTimeout(r, 60)); assert(a.calls.length <= quiet + 1, 'Nothing is asked while it is locked'); assert.equal(store.rows.size, 1);

  const other = practiceRoom({ ask, key: await sealingKey(), store }); await other.X.resumeTakes(); assert.equal(other.T.list.length, 0); assert.equal(store.rows.size, 1, 'What another passphrase sealed is left alone');
  busy = false; const b = practiceRoom({ ask, key, store }), before = b.ct.koku; await b.X.resumeTakes(); assert.equal(b.T.list.length, 1, 'It is there again on the next visit'); await until(() => b.story('S2').practiceHistory.length === 1, 'the score');
  const h = b.story('S2').practiceHistory[0]; assert.equal(h.totalScore, 84); assert(h.ts >= spoken - 5 && h.ts < spoken + 3000, 'The score belongs to the moment the answer was spoken'); assert(b.ct.koku > before, 'The score adds to the gold'); assert.equal(b.ct.totalPractices, 0, 'It is not a second practice'); await until(() => !store.rows.size && !b.T.list.length, 'nothing is left behind'); assert.equal(b.C.lastResultByKey['drawer:S2'].evalData.totalScore, 84); assert(b.toasts.some(t => /84/.test(t) && /Story 2/.test(t))); assert(id);
}

async function otherWays() {
  // Three stories told while it is busy, one more while the others wait: each is paid for, and one good answer brings all the others at once, oldest first
  let busy = true, n = 60; const m = practiceRoom({ ask: () => busy ? refusal(503, BUSY, { retryable: true }) : answer(200, { text: JSON.stringify(SCORE(n++)) }) }); let gold = m.ct.koku;
  for (const [i, s] of ['S1', 'S2', 'S3'].entries()) { m.speak(s); await until(() => m.T.list.length === i + 1, `${s} is waiting`); assert(m.ct.koku > gold, `${s} is paid for`); gold = m.ct.koku; } assert(/開いたまま/.test(m.X.waitingTakesHtml('drawer:S1')), 'Without a key it says that the page has to stay open'); assert.equal(m.store.rows.size, 0, 'Without a key nothing is written');
  busy = false; await until(() => !m.T.list.length, 'all of them are scored'); assert.deepEqual(['S1', 'S2', 'S3'].map(s => m.story(s).practiceHistory.length), [1, 1, 1]); assert(m.ct.koku > gold);
  // A take that is heard late does not push a newer one out of its place
  const late = m.story('S1'); late.practiceHistory = [{ ts: 50, totalScore: 40 }, { ts: 90, totalScore: 70 }]; m.X.keepScore({ key: 'drawer:S1', mode: 'drawer', storyId: 'S1', ts: 60, durationSec: 30, audioUrl: '' }, SCORE(55)); assert.deepEqual(Array.from(late.practiceHistory, h => h.ts), [50, 60, 90]);
  // What will not get better by waiting is told at once, and it has been paid for as well
  for (const no of [() => refusal(503, 'GEMINI_API_KEY is not configured as a Worker Secret.'), () => refusal(502, 'Gemini blocked the response (SAFETY).', { retryable: false }), () => refusal(415, 'Unsupported audio format: x.')]) { const r = practiceRoom({ ask: no }), had = r.ct.koku; r.speak('S4'); await until(() => r.C.errorByKey['drawer:S4'], 'the reason is told'); assert(r.ct.koku > had); assert.equal(r.T.list.length, 0); assert.equal(r.calls.length, 1); assert(r.C.retryByKey['drawer:S4'].blob); }
  // One bad moment is not worth a word: the second try, two seconds later, is good
  const once = practiceRoom({ ask: i => i === 1 ? new TypeError('Failed to fetch') : answer(200, { text: JSON.stringify(SCORE(90)) }) }); once.speak('S5'); await until(() => once.story('S5').practiceHistory.length, 'the score'); assert.equal(once.T.list.length, 0); assert(once.waits.some(ms => ms > 1500 && ms < 2500));
  // Another tab has it in hand: this one keeps its hands off
  const held = practiceRoom({ ask: () => refusal(503, BUSY), locks: { request: async (name, o, run) => run(null) } }); held.speak('S6'); await until(() => held.T.list.length, 'it waits'); const asked = held.calls.length; await new Promise(r => setTimeout(r, 120)); assert.equal(held.calls.length, asked); held.X.SB.runHooks('onLockPre');
  // Too short to be an answer: nothing is paid and nothing is sent
  const short = practiceRoom({ ask: () => refusal(500, 'no') }), had = short.ct.koku; short.speak('S7', 1); await until(() => short.C.errorByKey['drawer:S7'], 'it is said to be too short'); assert.equal(short.ct.koku, had); assert.equal(short.calls.length, 0);
}

async function patience() {
  const { X, calls } = practiceRoom({ ask: i => i < 3 ? refusal(429, 'You exceeded your current quota. Please retry in 34.5s.') : answer(200, { ok: 1 }) }), told = []; const res = await X.askAi('/chat', { a: 1 }, { tries: 4, onWait: (s, n, of) => told.push([s, n, of]) }); assert.equal(res.status, 200); assert.equal(calls.length, 3); assert.deepEqual(told.map(t => t.slice(1)), [[2, 4], [3, 4]]); assert(told.every(t => t[0] >= 31 && t[0] <= 40), 'The wait the service asks for is kept');
  const w = Array.from({ length: 9 }, (_, i) => X.aiWaitSeconds(i + 1)); assert(w.every((s, i) => !i || i > 6 || s > w[i - 1]), `Every wait is longer than the one before: ${w}`); assert(X.aiWaitSeconds(1, 'Rate limit reached. Try again in a minute.') > 55);
  const stop = new AbortController(), g = practiceRoom({ ask: () => refusal(503, BUSY) }), going = g.X.askAi('/chat', {}, { tries: 9, signal: stop.signal }); setTimeout(() => stop.abort(), 20); await assert.rejects(going, e => e.name === 'AbortError', 'Who leaves is not kept waiting');
  // Every screen that asks the AI asks with patience: nobody calls the worker's text routes alone any more
  for (const f of ['04-speech-coach.js', '07-ai-coach.js', '08-vr-studio.js', '11-health-checkup.js']) { const s = read('js/' + f); assert(/askAi\('\//.test(s), f); assert(!/fetch\([^)]*\/(chat|transcribe|evaluate-speech|mock-interview|health-audit)/.test(s), `${f} asks once and gives up`); }
}

/** the worker: a full model is passed over, and the page is told whether asking again may help */
async function otherModels() {
  const env = { ALLOWED_ORIGIN: 'https://site.test', GEMINI_API_KEY: 'test-only', AI_LIMITER: { limit: async () => ({ success: true }) } }, real = globalThis.fetch, good = { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'Hello' }] } }] };
  const ask = async (replies, body = { payload: { audioBase64: 'A'.repeat(200), mimeType: 'audio/webm' }, path: '/transcribe' }) => { const models = []; globalThis.fetch = async url => { models.push(/models\/([\w.-]+):/.exec(url)[1]); const r = replies[models.length - 1]; if (r instanceof Error) throw r; return answer(...r); }; try { const res = await worker.fetch(new Request('https://w.test' + body.path, { method: 'POST', headers: { Origin: 'https://site.test', 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.1' }, body: JSON.stringify(body.payload) }), env); return { models, status: res.status, said: await res.text() }; } finally { globalThis.fetch = real; } }, full = [503, { error: { message: BUSY } }];
  const M = config.GEMINI_MODELS; assert(M.length >= 2 && new Set(M).size === M.length);
  let r = await ask([[200, good]]); assert.deepEqual([r.models, r.status], [[M[0]], 200]); r = await ask([full, [200, good]]); assert.deepEqual([r.models, r.status], [M.slice(0, 2), 200]); assert.equal(JSON.parse(r.said).text, 'Hello');
  r = await ask(M.map(() => full)); assert.deepEqual([r.models, r.status], [M, 503]); assert.deepEqual(JSON.parse(r.said).error, { message: BUSY, retryable: true }); r = await ask([full, [404, { error: { message: 'no such model' } }]]); assert.deepEqual([r.models.length, r.status, JSON.parse(r.said).error.message], [2, 503, BUSY], 'A model that is gone does not hide why the first one did not answer');
  r = await ask([[400, { error: { message: 'API key not valid' } }]]); assert.deepEqual([r.models.length, r.status, JSON.parse(r.said).error.retryable], [1, 502, false], 'What is wrong with the question is not asked of three models'); r = await ask([[200, { candidates: [{ finishReason: 'SAFETY' }] }]]); assert.equal(JSON.parse(r.said).error.retryable, false); r = await ask([[429, { error: { message: 'quota' } }], new TypeError('gone')]); assert.equal(r.status, 429);
  const chat = { path: '/chat', payload: { stream: true, systemInstruction: { parts: [{ text: 'Be brief.' }] }, contents: [{ role: 'user', parts: [{ text: 'Hi' }] }] } }; r = await ask([full, full, full], chat); assert.deepEqual([r.models, r.status], [M, 503]);
}

export default async function busy() {
  const T = tally(); await T.check('An answer spoken while the AI is busy is paid for, kept and scored later', wholeWay); await T.check('Several answers waiting, refusals and other tabs', otherWays); await T.check('Asking again', patience); await T.check('The worker turns to another model', otherModels); return T.bad;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit((await busy()).length ? 1 : 0); // a room that failed half way goes on asking for ever
