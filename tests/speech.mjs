// The voice that reads aloud: it keeps its pitch at every speed, starts before all of it has arrived, is made once and kept, and is never the computer's own.
// node tests/speech.mjs   (npm test runs it too)
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';
import { read, tally } from './castle-load.mjs';
import { practiceRoom, refusal, until } from './busy.mjs';
import { handleTts, handleTtsStream, ttsModelsFor } from '../cloudflare/src/routes/tts.js';
import { GEMINI_TTS_MODELS } from '../cloudflare/src/config.js';

const RATE = 24000, VOICES = vm.runInNewContext('(' + read('js/02-vault-state.js').match(/const TTS_VOICES = (\[[\s\S]*?\]);/)[1] + ')');
/** vowels of so many hertz, four syllables a second */
const talk = (secs, hz = 120) => Float32Array.from({ length: Math.round(secs * RATE) }, (_, i) => { const t = i / RATE, beat = Math.max(0, Math.sin(t * 25.1)) ** .5; let v = 0; for (let h = 1; h < 12; h++) v += Math.sin(6.2832 * hz * h * t) / h; return v * beat * .16; });
const bytesOf = x => { const b = new Uint8Array(x.length * 2), v = new DataView(b.buffer); x.forEach((s, i) => v.setInt16(i * 2, Math.max(-1, Math.min(1, s)) * 32767, true)); return b; };

/** a sound card without a loudspeaker: its clock goes when it is told to, and whatever has been played out says so */
function card() {
  const C = { currentTime: 0, state: 'running', sampleRate: 48000, nodes: [], destination: {}, resume: async () => {}, createAnalyser: () => ({ context: C, connect() {} }), createBuffer: (n, length, sampleRate) => { const x = new Float32Array(length); return { length, sampleRate, duration: length / sampleRate, getChannelData: () => x }; },
    createBufferSource() { const n = { playbackRate: { value: 1 }, connect() {}, disconnect() {}, start(t) { n.at = t; if (n.buffer.length > 1) C.nodes.push(n); }, stop() { n.dead = true; } }; return n; }, decodeAudioData: async b => { const v = new DataView(b), x = new Float32Array((b.byteLength - 44) / 2); x.forEach((_, i) => { x[i] = v.getInt16(44 + i * 2, true) / 32768; }); return { sampleRate: RATE, duration: x.length / RATE, getChannelData: () => x }; } };
  C.go = secs => { const to = C.currentTime + secs; for (;;) { const n = C.nodes.filter(q => !q.dead && !q.over && q.at + q.buffer.duration <= to).sort((a, b) => a.at + a.buffer.duration - b.at - b.buffer.duration)[0]; if (!n) break; C.currentTime = Math.max(C.currentTime, n.at + n.buffer.duration); n.over = true; if (n.onended) n.onended(); } C.currentTime = to; };
  C.heard = () => C.nodes.filter(n => !n.dead); return C;
}
/** the page with its voice. say: what the worker answers to each call */
function room(say, more = {}) {
  const C = card(), kept = new Map(), device = [], opened = { match: async u => kept.get(u)?.clone(), put: async (u, r) => { kept.set(u, r); } };
  const r = practiceRoom({ ask: say, files: ['03-audio-tts.js', '13-local-neural-tts.js', '30-voice-player.js'], more: { AudioContext: function () { return C; }, TTS_VOICES: VOICES, TTS_AUDIO_CACHE_NAME: 'x', SILENT_WAV_DATA_URI: '', caches: { open: async () => opened }, Response, URL, SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } }, speechSynthesis: { getVoices: () => [], speak: u => device.push(u.text), cancel() {}, addEventListener() {} }, setInterval: f => { C.tick = f; return 1; }, clearInterval() {}, splitScriptSentences: t => (t || '').split(/(?<=\.) /).map(text => ({ text })), stopAllMicrophones() {}, CSS: { escape: s => s }, ...more } });
  Object.assign(r.ctx.state, { ttsVoice: 'Charon', ttsRate: 1, ttsEngine: 'cloud' }); return { ...r, C, kept, device };
}
/** the worker's answer: a voice in pieces of odd sizes */
const voice = (x, piece = 7001) => { const b = bytesOf(x); return new Response(new ReadableStream({ start(c) { for (let i = 0; i < b.length; i += piece) c.enqueue(b.slice(i, i + piece)); c.close(); } }), { headers: { 'X-TTS-Sample-Rate': String(RATE) } }); };

/** hertz of a stretch of speech, by where the wave repeats itself best */
function hertz(x) { const from = Math.floor(x.length * .4), n = 6000, C = []; for (let lag = 120; lag < 400; lag++) { let c = 0; for (let i = from; i < from + n; i += 2) c += x[i] * x[i + lag]; C.push(c); } const top = Math.max(...C), k = C.findIndex((c, i) => c > top * .85 && c >= (C[i - 1] ?? -1) && c >= (C[i + 1] ?? -1)); return RATE / (k + 120); }
const jump = x => { let m = 0; for (let i = 1; i < x.length; i++) m = Math.max(m, Math.abs(x[i] - x[i - 1])); return m; }, power = x => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length), glue = L => { const o = new Float32Array(L.reduce((n, p) => n + p.length, 0)); L.reduce((n, p) => { o.set(p, n); return n + p.length; }, 0); return o; };

function pitch() {
  const { X } = room(() => {}), x = talk(4), told = [];
  for (const rate of [.75, .85, .95, 1, 1.1]) {
    const y = X.speechStretcher(rate, RATE)(x, x.length, true); assert(Math.abs(y.length / RATE - 4 / rate) < .06, `Four seconds at ${rate}: ${(y.length / RATE).toFixed(2)}`);
    const hz = hertz(y); assert(Math.abs(hz - 120) < 1.5, `At ${rate} a voice of 120 Hz sounds at ${hz.toFixed(1)}`); assert(jump(y) < jump(x) * 1.35, `At ${rate} there is a crack in it`); assert(Math.abs(power(y) / power(x) - 1) < .08, `At ${rate} it is louder or softer`); told.push(hz.toFixed(0));
    const f = X.speechStretcher(rate, RATE), parts = []; for (let n = 0; n < x.length;) { n = Math.min(x.length, n + 500 + (n * 7) % 9000); parts.push(f(x, n, n === x.length)); } const z = glue(parts); assert.equal(z.length, y.length, `In pieces at ${rate}`); assert(z.every((v, i) => Math.abs(v - y[i]) < 1e-6), 'Whether it comes in one piece or in many makes no difference');
  }
  return `at every speed from 0.75 to 1.1 a voice of 120 Hz stays at ${[...new Set(told)].join(' and ')}`;
}

async function playing() {
  // It begins with the first third of a second, goes on without a gap, and tells where it is
  const { X, ctx, C } = room(() => {}), S = X.scriptTts, x = talk(6), at = [], log = []; const player = (more = {}) => { S.runId++; log.length = at.length = 0; return X.scriptPlayer(C, RATE, S.runId, { onFirstAudio: () => log.push('first'), onProgress: t => at.push(t), onComplete: () => log.push('done'), ...more }); };
  let p = player(); p.push(x.slice(0, 4000)); assert.equal(C.nodes.length, 0, 'Too little in hand to begin'); p.push(x.slice(4000, 12000)); assert.deepEqual(log, ['first']); p.push(x.slice(12000)); p.end(); const L = C.heard(); for (let i = 1; i < L.length; i++) assert(Math.abs(L[i].at - L[i - 1].at - L[i - 1].buffer.duration) < 1e-6, 'A gap between two pieces');
  C.go(2.05); C.tick(); assert(Math.abs(at.at(-1) - 2) < .02, `After two seconds it says ${at.at(-1)}`); C.go(5); assert.deepEqual(log, ['first', 'done']); assert.equal(S.streamNodes.length, 0);
  // Another speed on the way: from where it is, at the new speed, and the end comes later
  const t0 = C.currentTime, n0 = C.nodes.length; p = player(); p.push(x); p.end(); C.go(2.05); ctx.state.ttsRate = .75; X.applyLivePlaybackRate(); C.go(1); C.tick(); assert(Math.abs(at.at(-1) - 2.73) < .06, `One second later at 0.75 it says ${at.at(-1).toFixed(2)}`); C.go(9); assert.deepEqual(log, ['first', 'done']); const end = Math.max(...C.nodes.slice(n0).filter(n => !n.dead).map(n => n.at + n.buffer.duration)) - t0; assert(Math.abs(end - (2.05 + 4 / .75)) < .12, `Six seconds, four of them at 0.75, end after ${end.toFixed(2)}`); ctx.state.ttsRate = 1;
  // The line breaks for a while: silence, and then it goes on where it was
  p = player(); p.push(x.slice(0, RATE)); C.go(3); assert.deepEqual(log, ['first'], 'It waits for the rest'); p.push(x.slice(RATE)); C.tick(); assert(at.at(-1) < 1.05, 'It does not pretend to have gone on'); p.end(); C.go(7); assert.deepEqual(log, ['first', 'done']);
  // Whoever stops it hears no more of it
  p = player(); p.push(x.slice(0, 30000)); X.stopScriptTts(); const n = C.nodes.length; p.push(x.slice(30000)); p.end(); C.go(9); assert.deepEqual(log, ['first']); assert.equal(C.nodes.length, n);
}

async function asked() {
  // Busy twice, then a voice: it is asked again, heard, and kept, so that the second time nobody is asked. The computer's own voice says nothing
  const story = { id: 'S1', script: { open: 'I ran the I/O path. It was slow.', action: 'I cut p99 -> 40 ms.' } }, bodies = []; const r = room((i, b) => { bodies.push(b); return i < 3 ? refusal(503, 'high demand', { retryable: true }) : voice(talk(3)); }), { X, C, calls } = r;
  X.startScriptTts(story, null, 'ws-panel-script'); await until(() => C.nodes.length, 'the voice'); assert.deepEqual(calls, ['/tts-stream', '/tts-stream', '/tts-stream']); assert.equal(bodies[2].voice, 'Charon'); assert.equal(bodies[2].model, 'gemini-3.8-flash-tts'); assert.match(bodies[2].text, /I ran the I O path\. It was slow\.\s+I cut p99 to 40 ms\./); await until(() => r.kept.size === 1, 'it is kept'); C.go(5); assert.equal(X.scriptTts.active, false, 'It ends by itself');
  X.startScriptTts(story, null, 'ws-panel-script'); const n = C.nodes.length; await until(() => C.nodes.length > n, 'the kept voice'); assert.equal(calls.length, 3, 'What has been heard is not paid for again'); X.stopScriptTts();
  // Without a connection: what has been heard still plays, anything else is said in words
  const off = room(() => voice(talk(1)), { navigator: { onLine: false } }); off.kept.set('https://story-bank-tts.local/v1/Charon/' + X.hashTtsKey(X.buildWholeStoryAudioPlan(story).fullText), [...r.kept.values()][0].clone()); off.X.startScriptTts(story, null, 'ws-panel-script'); await until(() => off.C.nodes.length, 'the kept voice, offline'); off.X.stopScriptTts(); off.X.startScriptTts({ ...story, script: { open: 'Never heard before.' } }, null, 'ws-panel-script'); await until(() => off.toasts.length, 'word that it is offline'); assert.match(off.toasts[0], /オフライン/); assert.equal(off.calls.length, 0);
  // Refused for good
  const no = room(() => refusal(429, 'You exceeded your current quota')); no.X.startScriptTts(story, null, 'ws-panel-script'); await until(() => no.toasts.some(t => /上限/.test(t)), 'word of the limit'); assert(no.toasts.some(t => /混雑/.test(t)), 'It says that it is asking again');
  for (const q of [r, off, no]) assert.deepEqual(q.device, [], 'The computer reads a script with its own voice');
  // An interviewer is the one exception: a question may not be silence
  assert.match(read('js/08-vr-studio.js'), /tries: 2/); for (const f of ['03-audio-tts.js', '22-castle-english.js']) assert(!/new SpeechSynthesisUtterance/.test(read('js/' + f).replace(/function speakWithDeviceFallback[\s\S]*?\n}\n/, '')), f);
}

function words() {
  const { X } = room(() => {}); for (const [written, said] of [['Cut I/O by 40%.', 'Cut I O by 40%.'], ['An A/B test, e.g. pricing', 'An A B test, for example, pricing'], ['95% → 99%', '95% to 99%'], ['latency < 200 ms and > 3x better', 'latency under 200 ms and over 3 times better'], ['~$2M saved & shipped', 'about $2M saved and shipped'], ['Built it w/ two teams, w/o a PM', 'Built it with two teams, without a PM'], ['a <b>bold</b> | claim', 'a bold, claim'], ['**I** led it.', 'I led it.'], ['It was me. I did it.', 'It was me. I did it.'], ['x86 vs. ARM', 'x86 versus ARM']]) assert.equal(X.sayable(written), said);
  assert(!/[<>|]/.test(X.sayable('a < b > c | d <sigh>')), 'Nothing may reach the voice that it takes for a sigh');
  // Older versions stored 'local' for everybody without asking: that is the natural voice now, and only a choice stays offline
  assert.deepEqual(['local', undefined, 'cloud', 'offline'].map(X.ttsEngineOf), ['cloud', 'cloud', 'cloud', 'offline']); assert(!VOICES.some(v => v.id === 'device')); for (const f of ['index.html', 'js/06-ui-events.js', 'js/13-local-neural-tts.js']) assert(!/I\/O|WASM \(\$0\)/.test(read(f).replace(/ENCRYPTED_PAYLOAD = .*/, '')), `${f} still speaks of I/O`);
}

async function town() {
  const bodies = [], r = room((i, b) => { bodies.push(b); return voice(talk(1.5)); }), { X, ct } = r, A = X.castleAudio, kids = []; r.ctx.castleVoice = (rate, child) => { kids.push(child); let n = 0; return A.voice = { push: x => { n += x.length; }, end() {}, stop() {}, left: () => n / rate }; }; ct.soundOn = true;
  const line = X.castleLines('shibai.near')[0]; ct.lang = 'ja'; assert.equal(await X.castleAloud(line, 'p_onna', .3), 0); assert.equal(bodies.length, 0, 'In Japanese nobody speaks English'); ct.lang = 'both';
  for (const [m, seed] of [['p_onna', .3], ['p_onna', .3], ['p_samurai', .3], ['p_kodomo', .5]]) { const secs = await X.castleAloud(line, m, seed); assert(Math.abs(secs - 1.5) < .01, `A line is heard to its end: ${secs}`); }
  assert.equal(r.calls.length, 3, 'The same person does not say the same line twice at a cost'); assert(bodies.every(b => b.model === 'gemini-3.8-flash-lite-tts' && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(b.text))); const women = new Set(['Kore', 'Aoede', 'Zephyr']); assert(women.has(bodies[0].voice) && !women.has(bodies[1].voice), 'A woman and a man each have a voice of their own'); assert.deepEqual(kids, [false, false, false, true]);
  // Whoever walks away hears no more of it, and a voice that does not come leaves the town as it was
  const going = X.castleAloud(X.castleLines('shibai.near')[1], 'p_samurai', .9); X.castleHush(); assert.equal(await going, 0); assert.equal(A.voice, null); const mute = room(() => refusal(429, 'no more today')); mute.ct.lang = 'both'; mute.ct.soundOn = true; assert.equal(await mute.X.castleAloud(line, 'p_onna', .3), 0); assert.deepEqual([...r.device, ...mute.device], [], 'The computer speaks for nobody in town');
}

async function worker() {
  assert.deepEqual(ttsModelsFor('gemini-3.8-flash-tts')[0], 'gemini-3.8-flash-tts'); assert.deepEqual([...ttsModelsFor('gemini-3.8-flash-tts')].sort(), [...GEMINI_TTS_MODELS].sort()); assert.deepEqual(ttsModelsFor('somebody-elses-model'), GEMINI_TTS_MODELS); assert.deepEqual(ttsModelsFor(), GEMINI_TTS_MODELS);
  const real = globalThis.fetch, tried = [], data = Buffer.from(bytesOf(talk(.2))).toString('base64'), good = { candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/L16;rate=24000', data } }] } }] };
  try {
    globalThis.fetch = async url => { const m = /models\/([^:]+):/.exec(url)[1]; tried.push(m); return m === 'gemini-3.8-flash-tts' ? new Response('{"error":{"message":"high demand"}}', { status: 503 }) : /stream/.test(url) ? new Response('data: ' + JSON.stringify(good) + '\n\n') : new Response(JSON.stringify(good)); };
    for (const f of [handleTtsStream, handleTts]) { tried.length = 0; const res = await f({ text: 'Hello.', voice: 'Kore', model: 'gemini-3.8-flash-tts' }, { GEMINI_API_KEY: 'x' }, {}); assert.equal(res.status, 200); assert.equal(res.headers.get('X-TTS-Model'), 'gemini-3.8-flash-lite-tts'); assert.deepEqual(tried, ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']); assert((await res.arrayBuffer()).byteLength > 9000); }
  } finally { globalThis.fetch = real; }
}

export async function speechTests(t = tally()) {
  await t.check('A voice keeps its pitch', pitch); await t.check('It is heard while it arrives', playing); await t.check('A voice is asked for, heard and kept', asked);
  await t.check('What is said out loud', words); await t.check('The people of the town', town); await t.check('The worker finds a voice', worker); return t;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const t = await speechTests(); process.exit(t.bad.length ? 1 : 0); }
