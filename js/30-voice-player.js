// Module 30: Playing a spoken voice well. Speech that is still arriving from the AI starts at once, runs slower or faster
// without dropping in pitch, and is given its text as a person would say it.

// Whatever is studied by ear gets the finest voice; a line in passing gets the quick one. The worker turns to another if one is busy.
const TTS_BEST_MODEL = 'gemini-3.8-flash-tts', TTS_QUICK_MODEL = 'gemini-3.8-flash-lite-tts';

// ==================== WHAT IS SAID OUT LOUD ====================
/** Written English as it is read aloud. Only the voice gets this; the screen keeps what was written.
 *  The Gemini voices take < > for breaths and | for interjections, so neither may reach them. */
function sayable(text) {
  return String(text || '')
    .replace(/\bI\s?\/\s?O\b/g, 'I O').replace(/\bA\s?\/\s?B\b/g, 'A B').replace(/\bCI\s?\/\s?CD\b/g, 'C I, C D').replace(/\b24\/7\b/g, 'twenty-four seven')
    .replace(/\bw\/o\b/gi, 'without').replace(/\bw\/\s?/gi, 'with ')
    .replace(/\be\.g\.,?\s?/gi, 'for example, ').replace(/\bi\.e\.,?\s?/gi, 'that is, ').replace(/\bvs\.?(?=\s)/gi, 'versus')
    .replace(/\s*(?:→|⇒|->|=>)\s*/g, ' to ')
    .replace(/[~≈]\s?(?=[$€¥£]?\d)/g, 'about ').replace(/(?:≥|>=)\s?/g, 'at least ').replace(/(?:≤|<=)\s?/g, 'at most ')
    .replace(/<\/?[a-z][^<>]{0,24}>/gi, '').replace(/<\s?(?=[$€¥£]?\d)/g, 'under ').replace(/>\s?(?=[$€¥£]?\d)/g, 'over ')
    .replace(/(\d)\s?[x×](?=[\s,.;:)]|$)/g, '$1 times').replace(/\s&\s/g, ' and ').replace(/(\S)\s\+\s(?=\S)/g, '$1 plus ')
    .replace(/[*_`#]+(?=\S)|(?<=\S)[*_`]+/g, '').replace(/\s*\|\s*/g, ', ').replace(/[<>]/g, ' ')
    .replace(/[ \t]+(?=[,.;:!?](?:\s|$))/g, '').replace(/[ \t]{2,}/g, ' ').trim();
}

// ==================== SLOWER AT THE SAME PITCH ====================
/** Speech is cut into frames of 40 ms, which are laid out again closer together or farther apart, each where its wave runs on
 *  best from the one before (WSOLA). from: the sample to begin at. The result takes all samples so far, how many there are and
 *  whether they are all, and gives the sound that is ready; what still needs the next samples waits for the next call. */
function speechStretcher(rate, sampleRate, from = 0) {
  if (rate === 1) return (x, length) => { const y = x.slice(from, length); from = Math.max(from, length); return y; };
  const half = Math.round(sampleRate * 0.02), reach = Math.round(sampleRate * 0.01);
  const fade = Float32Array.from({ length: half }, (_, i) => 0.5 - 0.5 * Math.cos(Math.PI * (i + 0.5) / half));
  const tail = new Float32Array(half);
  let frame = 0, last = -1;
  const fits = (x, p, on) => {
    let both = 0, own = 1e-6;
    for (let i = 0; i < half; i += 3) { const a = x[p + i] || 0; both += a * (x[on + i] || 0); own += a * a; }
    return both / Math.sqrt(own);
  };
  return (x, length, all) => {
    const out = [];
    for (;;) {
      const want = Math.round(from + frame * half * rate);
      if (want >= length || (!all && want + reach + 2 * half > length)) break;
      let at = want;
      if (last >= 0) {
        const on = last + half;
        at = Math.max(want - reach, Math.min(want + reach, on));
        let best = fits(x, at, on);
        for (let p = Math.max(0, want - reach); p <= want + reach; p += 2) { const f = fits(x, p, on); if (f > best) { best = f; at = p; } }
        for (const p of [at - 1, at + 1]) { if (p < 0) continue; const f = fits(x, p, on); if (f > best) { best = f; at = p; } }
      }
      const o = new Float32Array(half);
      for (let i = 0; i < half; i++) { o[i] = tail[i] + (x[at + i] || 0) * fade[i]; tail[i] = (x[at + half + i] || 0) * (1 - fade[i]); }
      out.push(o); last = at; frame++;
    }
    if (all && last >= 0) { out.push(tail.slice()); tail.fill(0); last = -1; from = Infinity; }
    const y = new Float32Array(out.length * half);
    out.forEach((o, i) => y.set(o, i * half));
    return y;
  };
}

// ==================== PLAYING WHILE IT ARRIVES ====================
/** Plays a voice of which more is still coming, through out, for as long as alive() says so. push(samples) as they arrive, end() after
 *  the last ones, stop() at any time. onProgress hears where we are, in seconds of the voice at its own speed. setRate() lays out anew what
 *  is left, from where the voice is. nodes: the pieces now playing or about to, for whoever has to silence them all. */
function voicePlayer({ ctx, out, sampleRate, rate = 1, alive = () => true, nodes = [], onFirstAudio, onProgress, onComplete }) {
  let x = new Float32Array(sampleRate * 20), length = 0, all = false, over = false, timer = 0;
  let stretch = speechStretcher(rate, sampleRate), base = 0, made = 0, next = 0, mark = null, lastNode = null;
  const place = () => mark ? Math.max(0, Math.min(length / sampleRate, mark.at + (ctx.currentTime - mark.t) * rate)) : 0;
  const clear = () => { for (const n of nodes.splice(0)) { n.onended = null; try { n.stop(); n.disconnect(); } catch (e) { /* not started yet */ } } };
  const stop = () => { over = true; clearInterval(timer); clear(); };
  const finish = () => { if (over) return; stop(); if (alive() && onComplete) onComplete(); };
  const lay = samples => {
    const buf = ctx.createBuffer(1, samples.length, sampleRate), node = ctx.createBufferSource(), now = ctx.currentTime, first = !mark;
    buf.getChannelData(0).set(samples); node.buffer = buf; node.connect(out);
    if (first || next < now + 0.015) { next = now + (first ? 0.05 : 0.02); mark = { t: next, at: base + made / sampleRate * rate }; }
    node.start(next); next += buf.duration; made += samples.length; lastNode = node; nodes.push(node);
    node.onended = () => {
      const i = nodes.indexOf(node);
      if (i !== -1) nodes.splice(i, 1);
      if (all && node === lastNode) finish();
    };
    if (!first) return;
    if (onFirstAudio) onFirstAudio();
    if (onProgress) timer = setInterval(() => { if (alive()) onProgress(place(), length / sampleRate); else stop(); }, 100);
  };
  /* a third of a second in hand before the first word, so that it does not stutter, and after that no crumbs */
  const pump = () => { if (over || !alive() || (!all && length / sampleRate - base - made / sampleRate * rate < 0.36)) return; const y = stretch(x, length, all); if (y.length) lay(y); };
  return {
    stop, place,
    left: () => mark ? Math.max(0, next - ctx.currentTime) : 0,
    push(samples) {
      if (length + samples.length > x.length) { const more = new Float32Array(Math.max(x.length * 2, length + samples.length)); more.set(x); x = more; }
      x.set(samples, length); length += samples.length; pump();
    },
    end() { all = true; pump(); if (!nodes.length) finish(); },
    setRate(r) {
      if (over || !alive() || !r || r === rate) return;
      const at = place();
      clear(); rate = r; base = at; made = 0; stretch = speechStretcher(r, sampleRate, Math.round(at * sampleRate));
      if (mark) { next = ctx.currentTime + 0.03; mark = { t: next, at }; }
      pump();
      if (all && mark && !nodes.length) finish();
    }
  };
}

/** Ask the worker for a voice, hand over its sound as it arrives (onSamples(samples, sampleRate)), and give all of it as a WAV file at the end */
async function fetchVoice({ text, voice, model, signal, tries = 3, onWait, onSamples }) {
  if (isOffline()) throw new Error('Offline');
  const res = await askAi('/tts-stream', { text: sayable(text).slice(0, 4000), voice, model }, { signal, tries, each: 20000, onWait });
  if (!res.ok || !res.body || !res.body.getReader) {
    const error = await aiErrorOf(res);
    throw Object.assign(new Error((error && error.message) || 'TTS HTTP ' + res.status), { status: res.status });
  }
  const sampleRate = Number(res.headers.get('X-TTS-Sample-Rate')) || 24000, reader = res.body.getReader(), pcm = [];
  let odd = null, size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (signal && signal.aborted) { reader.cancel().catch(() => {}); throw new DOMException('Aborted', 'AbortError'); }
    if (done) break;
    let bytes = value;
    if (odd && bytes.byteLength) { bytes = new Uint8Array(1 + value.byteLength); bytes.set(odd); bytes.set(value, 1); odd = null; }
    if (bytes.byteLength % 2) { odd = bytes.slice(-1); bytes = bytes.subarray(0, bytes.byteLength - 1); }
    if (!bytes.byteLength) continue;
    pcm.push(bytes); size += bytes.byteLength;
    onSamples(floatsOfPcm(bytes), sampleRate);
  }
  if (size < 2400) throw new Error('Incomplete audio stream');
  const all = new Uint8Array(size);
  pcm.reduce((at, b) => { all.set(b, at); return at + b.byteLength; }, 0);
  return buildWavFromPcmBytes(all, sampleRate);
}

/** 16-bit sound as it comes over the wire, as samples between -1 and 1 */
function floatsOfPcm(bytes) {
  const n = bytes.byteLength >> 1, dv = new DataView(bytes.buffer, bytes.byteOffset, n * 2), out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = dv.getInt16(i * 2, true) / 32768;
  return out;
}

// ==================== WHEN NO VOICE COMES ====================
const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;
/** what to tell somebody who pressed Play and hears nothing */
function voiceTrouble(err) {
  if (isOffline()) return aiSays('Offline. Texts you have already heard still play.', 'オフライン。一度聞いた文だけ再生できる。');
  if (err && err.status === 429) return aiSays('The voice has reached its limit for now. Texts you have already heard still play.', '声の利用が上限に届いた。一度聞いた文はこのまま再生できる。');
  return aiSays('The voice did not arrive. Tap Play to try again.', '声が届かなかった。Play でもう一度。');
}
