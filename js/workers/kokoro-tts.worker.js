// Dedicated Module Web Worker: Zero-Cost Local Neural TTS (Kokoro-82M ONNX C++/WASM).
// Runs 100% off the main thread so UI & 60fps animations never drop a frame.
// Model (~86MB q8) is cached automatically in browser Cache Storage by Transformers.js.

const KOKORO_CDN = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm';
const MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX';

let ttsInstance = null;
let TextSplitterStreamCtor = null;
let loadPromise = null;
const cancelledJobs = new Set();
const fileProgress = new Map();

function emitAggregateProgress(file, loaded, total) {
  if (file && Number.isFinite(total) && total > 0) {
    fileProgress.set(file, { loaded: Math.min(loaded || 0, total), total });
  }
  let sumLoaded = 0;
  let sumTotal = 0;
  for (const v of fileProgress.values()) {
    sumLoaded += v.loaded;
    sumTotal += v.total;
  }
  const pct = sumTotal > 0 ? Math.min(99, Math.round((sumLoaded / sumTotal) * 100)) : 5;
  self.postMessage({ type: 'progress', pct, file: String(file || '') });
}

async function ensureModelLoaded() {
  if (ttsInstance) return ttsInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    self.postMessage({ type: 'progress', pct: 2, file: 'runtime' });
    const mod = await import(KOKORO_CDN);
    const { KokoroTTS, TextSplitterStream } = mod;
    if (!KokoroTTS || typeof KokoroTTS.from_pretrained !== 'function') {
      throw new Error('KokoroTTS module failed to load.');
    }
    TextSplitterStreamCtor = TextSplitterStream || null;

    const progress_callback = (info) => {
      if (!info || typeof info !== 'object') return;
      if (info.status === 'progress' && info.total) {
        emitAggregateProgress(info.file || 'model', info.loaded || 0, info.total);
      } else if (info.status === 'done' && info.file) {
        const prev = fileProgress.get(info.file);
        if (prev) emitAggregateProgress(info.file, prev.total, prev.total);
      }
    };

    // Universal q8 WASM SIMD (~86MB) — fast on Mac & iPhone Safari with low RAM footprint
    const instance = await KokoroTTS.from_pretrained(MODEL_ID, {
      dtype: 'q8',
      device: 'wasm',
      progress_callback
    });
    ttsInstance = instance;
    self.postMessage({ type: 'ready', dtype: 'q8', device: 'wasm' });
    return instance;
  })();

  try {
    return await loadPromise;
  } catch (err) {
    loadPromise = null;
    throw err;
  }
}

self.addEventListener('message', async (ev) => {
  const msg = ev.data;
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'cancel') {
    if (msg.jobId) cancelledJobs.add(msg.jobId);
    return;
  }

  if (msg.type === 'init') {
    try {
      await ensureModelLoaded();
    } catch (err) {
      self.postMessage({
        type: 'init_error',
        error: (err && err.message) ? err.message : 'Failed to initialize local neural voice'
      });
    }
    return;
  }

  if (msg.type === 'synthesize_stream') {
    const { jobId, text, voice, speed } = msg;
    try {
      const tts = await ensureModelLoaded();
      if (cancelledJobs.has(jobId)) {
        cancelledJobs.delete(jobId);
        return;
      }
      const safeVoice = typeof voice === 'string' && voice ? voice : 'am_michael';
      const safeSpeed = (typeof speed === 'number' && Number.isFinite(speed))
        ? Math.max(0.65, Math.min(1.4, speed))
        : 1.0;

      let chunkIndex = 0;
      if (typeof tts.stream === 'function' && TextSplitterStreamCtor) {
        // CRITICAL: Explicitly create & close TextSplitterStream so kokoro-js@1.2.1 async generator terminates cleanly!
        const splitter = new TextSplitterStreamCtor();
        splitter.push(String(text || ''));
        splitter.close();
        for await (const part of tts.stream(splitter, { voice: safeVoice, speed: safeSpeed })) {
          if (cancelledJobs.has(jobId)) {
            cancelledJobs.delete(jobId);
            return;
          }
          const raw = part && part.audio;
          const samples = raw && raw.audio;
          const sampleRate = (raw && raw.sampling_rate) || 24000;
          if (samples && samples.length > 0) {
            const copy = new Float32Array(samples.length);
            copy.set(samples);
            self.postMessage(
              { type: 'chunk', jobId, chunkIndex: chunkIndex++, sampleRate, pcm: copy },
              [copy.buffer]
            );
          }
        }
      } else {
        const raw = await tts.generate(String(text || ''), { voice: safeVoice, speed: safeSpeed });
        if (cancelledJobs.has(jobId)) {
          cancelledJobs.delete(jobId);
          return;
        }
        const samples = raw && raw.audio;
        const sampleRate = (raw && raw.sampling_rate) || 24000;
        if (samples && samples.length > 0) {
          const copy = new Float32Array(samples.length);
          copy.set(samples);
          self.postMessage(
            { type: 'chunk', jobId, chunkIndex: 0, sampleRate, pcm: copy },
            [copy.buffer]
          );
        }
      }
      if (!cancelledJobs.has(jobId)) {
        self.postMessage({ type: 'done', jobId });
      } else {
        cancelledJobs.delete(jobId);
      }
    } catch (err) {
      cancelledJobs.delete(jobId);
      self.postMessage({
        type: 'error',
        jobId,
        error: (err && err.message) ? err.message : 'Local neural TTS synthesis failed'
      });
    }
  }
});
