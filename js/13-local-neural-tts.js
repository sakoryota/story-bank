// Module 13: The offline voice (Kokoro-82M, compressed to 86 MB, in a worker of its own). It is plainer than the natural voice of
// module 03 and speaks only for somebody who chose it (state.ttsEngine 'offline'), on a plane for instance.

const KOKORO_VOICE_MAP = {
  Charon: 'am_michael', // Male · Calm Executive
  Puck: 'am_puck',      // Male · Warm Natural
  Orus: 'am_adam',      // Male · Crisp Analytical
  Fenrir: 'am_fenrir',  // Male · Confident Bar Raiser
  Umbriel: 'am_michael',
  Kore: 'af_kore',      // Female · Clear Executive
  Aoede: 'af_heart',    // Female · Grade-A Natural
  Zephyr: 'af_bella'
};

const localNeuralTts = {
  worker: null,
  status: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
  progressPct: 0,
  lastError: '',
  nextJobId: 1,
  jobs: new Map(),
  initWaiters: []
};

function mapVoiceIdToKokoro(voiceId) {
  return KOKORO_VOICE_MAP[voiceId] || 'am_michael';
}

/** 'offline' is what somebody chose. 'local', which older versions stored for everybody without asking, means the natural voice now */
const ttsEngineOf = saved => saved === 'offline' ? 'offline' : 'cloud';

function isLocalNeuralTtsPreferred() {
  return state.ttsEngine === 'offline' && typeof Worker !== 'undefined';
}

function float32ToInt16Bytes(float32) {
  const out = new Uint8Array(float32.length * 2);
  const dv = new DataView(out.buffer);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    dv.setInt16(i * 2, s < 0 ? Math.round(s * 32768) : Math.round(s * 32767), true);
  }
  return out;
}

function renderLocalTtsStatusUi() {
  const modalStatus = document.getElementById('local-tts-status-text');
  const modalBtn = document.getElementById('local-tts-preload-btn');
  const engineBtn = document.getElementById('tts-engine-toggle-btn');
  const chosen = isLocalNeuralTtsPreferred(), { status, progressPct, lastError } = localNeuralTts;

  if (engineBtn) engineBtn.textContent = 'Voice: ' + (chosen ? 'Offline' : 'Natural');
  if (modalStatus) {
    modalStatus.textContent = status === 'loading' ? 'Downloading the offline voice: ' + progressPct + '%'
      : status === 'error' ? 'The offline voice did not load: ' + (lastError || 'try again')
        : chosen ? 'The offline voice works without a connection, but sounds plainer than the natural one.'
          : 'A natural American voice by Gemini. Each text is made once and then stays on this device.';
  }
  if (modalBtn) {
    modalBtn.disabled = status === 'loading' || status === 'ready';
    modalBtn.textContent = status === 'ready' ? 'Offline voice ready' : status === 'loading' ? 'Downloading ' + progressPct + '%' : 'Get offline voice (86 MB)';
  }

  // Also reflect loading % inside any visible script TTS button or VR room state while caching model
  if (localNeuralTts.status === 'loading') {
    if (scriptTts && scriptTts.loading && scriptTts.containerId) {
      const c = document.getElementById(scriptTts.containerId);
      const playBtn = c && c.querySelector('[data-script-tts-toggle]');
      if (playBtn) playBtn.textContent = 'Voice ' + localNeuralTts.progressPct + '%…';
    }
    const vrStateTxt = document.getElementById('vr-state-text');
    if (vrStateTxt && typeof mockSession !== 'undefined' && mockSession.vrState === 'interviewer_speaking') {
      vrStateTxt.textContent = 'Downloading the offline voice ' + localNeuralTts.progressPct + '%…';
    }
  }
}

function ensureLocalTtsWorker() {
  if (localNeuralTts.worker) return localNeuralTts.worker;
  if (typeof Worker === 'undefined') throw new Error('Web Workers unavailable');

  const worker = new Worker('./js/workers/kokoro-tts.worker.js', { type: 'module' });
  worker.onmessage = (ev) => {
    const msg = ev.data;
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'progress') {
      localNeuralTts.status = 'loading';
      localNeuralTts.progressPct = Math.max(localNeuralTts.progressPct, Number(msg.pct) || 0);
      renderLocalTtsStatusUi();
      return;
    }

    if (msg.type === 'ready') {
      localNeuralTts.status = 'ready';
      localNeuralTts.progressPct = 100;
      localNeuralTts.lastError = '';
      renderLocalTtsStatusUi();
      const waiters = localNeuralTts.initWaiters.splice(0);
      waiters.forEach(w => w.resolve(true));
      return;
    }

    if (msg.type === 'init_error') {
      localNeuralTts.status = 'error';
      localNeuralTts.lastError = String(msg.error || 'Init error');
      renderLocalTtsStatusUi();
      const waiters = localNeuralTts.initWaiters.splice(0);
      waiters.forEach(w => w.reject(new Error(localNeuralTts.lastError)));
      return;
    }

    const job = localNeuralTts.jobs.get(msg.jobId);
    if (!job) return;
    if (msg.type === 'chunk') {
      if (job.onChunk) job.onChunk(msg.pcm, msg.sampleRate || 24000, msg.chunkIndex || 0);
    } else if (msg.type === 'done') {
      localNeuralTts.jobs.delete(msg.jobId);
      if (job.onDone) job.onDone();
    } else if (msg.type === 'error') {
      localNeuralTts.jobs.delete(msg.jobId);
      if (job.onError) job.onError(new Error(msg.error || 'Local neural TTS error'));
    }
  };

  worker.onerror = (err) => {
    const msg = (err && err.message) ? err.message : 'Local voice worker failed';
    localNeuralTts.status = 'error';
    localNeuralTts.lastError = msg;
    // Terminate & clear dead worker handle so subsequent Play/Preload retries spawn a fresh worker cleanly!
    try { worker.terminate(); } catch (e) {}
    if (localNeuralTts.worker === worker) localNeuralTts.worker = null;
    renderLocalTtsStatusUi();
    const waiters = localNeuralTts.initWaiters.splice(0);
    waiters.forEach(w => w.reject(new Error(msg)));
    for (const [, job] of localNeuralTts.jobs) {
      if (job.onError) job.onError(new Error(msg));
    }
    localNeuralTts.jobs.clear();
  };

  localNeuralTts.worker = worker;
  return worker;
}

function preloadLocalNeuralTts() {
  if (localNeuralTts.status === 'ready') return Promise.resolve(true);
  try {
    const worker = ensureLocalTtsWorker();
    if (localNeuralTts.status !== 'loading') {
      localNeuralTts.status = 'loading';
      localNeuralTts.progressPct = Math.max(2, localNeuralTts.progressPct);
      renderLocalTtsStatusUi();
      worker.postMessage({ type: 'init' });
    }
    return new Promise((resolve, reject) => {
      localNeuralTts.initWaiters.push({ resolve, reject });
    });
  } catch (err) {
    localNeuralTts.status = 'error';
    localNeuralTts.lastError = (err && err.message) ? err.message : 'Unavailable';
    renderLocalTtsStatusUi();
    return Promise.reject(err);
  }
}

function cancelLocalNeuralTtsJobs() {
  if (!localNeuralTts.worker) return;
  for (const jobId of localNeuralTts.jobs.keys()) {
    try { localNeuralTts.worker.postMessage({ type: 'cancel', jobId }); } catch (e) {}
  }
  localNeuralTts.jobs.clear();
}

async function streamLocalNeuralTts(opts) {
  const {
    text,
    voiceId,
    runId,
    signal,
    cacheText = null,
    onFirstAudio = null,
    onProgress = null,
    onComplete = null,
    onError = null
  } = opts;
  const cleanText = String(text || '').trim();
  const ctx = getOrCreateTtsAudioCtx();
  if (!cleanText || !ctx) {
    if (onError) onError(new Error('Audio context unavailable'));
    return;
  }

  stopWebAudioPlayback();
  revokeCurrentSliceUrl();
  if (ttsAudio) { try { ttsAudio.pause(); } catch (e) {} }
  if (ctx.state !== 'running' && ctx.state !== 'closed') {
    try { await ctx.resume(); } catch (e) {}
  }

  let worker;
  try {
    worker = ensureLocalTtsWorker();
  } catch (err) {
    if (onError) onError(err);
    return;
  }

  if (localNeuralTts.status === 'idle' || localNeuralTts.status === 'error') {
    localNeuralTts.status = 'loading';
    localNeuralTts.progressPct = 2;
    renderLocalTtsStatusUi();
  }

  const kokoroVoice = mapVoiceIdToKokoro(voiceId);
  const jobId = localNeuralTts.nextJobId++;

  const allPcmParts = [];
  let totalPcmBytes = 0;
  let detectedSampleRate = 24000;
  let player = null;

  const cleanupSignal = () => {
    if (signal) signal.removeEventListener('abort', onAbort);
  };
  const onAbort = () => {
    cleanupSignal();
    localNeuralTts.jobs.delete(jobId);
    try { worker.postMessage({ type: 'cancel', jobId }); } catch (e) {}
  };
  if (signal) {
    if (signal.aborted) { onAbort(); return; }
    signal.addEventListener('abort', onAbort, { once: true });
  }

  localNeuralTts.jobs.set(jobId, {
    onChunk: (float32, sampleRate) => {
      if (scriptTts.runId !== runId || (signal && signal.aborted)) {
        onAbort();
        return;
      }
      if (!float32 || !float32.length) return;
      detectedSampleRate = sampleRate || 24000;
      const pcmBytes = float32ToInt16Bytes(float32);
      allPcmParts.push(pcmBytes);
      totalPcmBytes += pcmBytes.byteLength;

      player ||= scriptPlayer(ctx, detectedSampleRate, runId, { onFirstAudio, onProgress, onComplete });
      player.push(float32);
    },
    onDone: () => {
      cleanupSignal();
      if (scriptTts.runId !== runId || (signal && signal.aborted)) return;
      if (totalPcmBytes >= 1600) {
        const merged = new Uint8Array(totalPcmBytes);
        let off = 0;
        for (const p of allPcmParts) { merged.set(p, off); off += p.byteLength; }
        const fullWav = buildWavFromPcmBytes(merged, detectedSampleRate);
        persistTtsBufferToCache(cacheText || cleanText, 'local:' + getTtsVoiceMeta(voiceId).id, fullWav);
      } else {
        if (onError) onError(new Error('Local voice produced empty audio'));
        return;
      }
      player.end();
    },
    onError: (err) => {
      cleanupSignal();
      if (scriptTts.runId !== runId) return;
      stopWebAudioPlayback();
      if (onError) onError(err);
    }
  });

  // Always synthesize at 1.0x in Kokoro so cached WAV stays neutral and WebAudio playbackRate adjusts cleanly!
  worker.postMessage({
    type: 'synthesize_stream',
    jobId,
    text: sayable(cleanText).slice(0, 4000),
    voice: kokoroVoice,
    speed: 1.0
  });
}

function fetchLocalNeuralTtsBuffer(rawText, voiceId, signal) {
  const cleanText = String(rawText || '').trim();
  if (!cleanText) return Promise.reject(new Error('Empty text'));
  return new Promise((resolve, reject) => {
    let worker;
    try {
      worker = ensureLocalTtsWorker();
    } catch (err) {
      reject(err);
      return;
    }
    if (localNeuralTts.status === 'idle' || localNeuralTts.status === 'error') {
      localNeuralTts.status = 'loading';
      localNeuralTts.progressPct = Math.max(2, localNeuralTts.progressPct);
      renderLocalTtsStatusUi();
    }
    const jobId = localNeuralTts.nextJobId++;
    const parts = [];
    let totalBytes = 0;
    let sampleRate = 24000;
    const onAbort = () => {
      localNeuralTts.jobs.delete(jobId);
      try { worker.postMessage({ type: 'cancel', jobId }); } catch (e) {}
      reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
    };
    if (signal) {
      if (signal.aborted) { onAbort(); return; }
      signal.addEventListener('abort', onAbort, { once: true });
    }
    const cleanup = () => { if (signal) signal.removeEventListener('abort', onAbort); };

    localNeuralTts.jobs.set(jobId, {
      onChunk: (float32, sr) => {
        if (!float32 || !float32.length) return;
        sampleRate = sr || 24000;
        const b = float32ToInt16Bytes(float32);
        parts.push(b);
        totalBytes += b.byteLength;
      },
      onDone: () => {
        cleanup();
        if (totalBytes < 1600) { reject(new Error('Empty local audio')); return; }
        const merged = new Uint8Array(totalBytes);
        let off = 0;
        for (const p of parts) { merged.set(p, off); off += p.byteLength; }
        const wavBuf = buildWavFromPcmBytes(merged, sampleRate);
        const cacheVoice = 'local:' + getTtsVoiceMeta(voiceId).id;
        persistTtsBufferToCache(cleanText, cacheVoice, wavBuf);
        resolve({ buffer: wavBuf, mimeType: 'audio/wav' });
      },
      onError: (err) => {
        cleanup();
        reject(err);
      }
    });

    worker.postMessage({
      type: 'synthesize_stream',
      jobId,
      text: sayable(cleanText).slice(0, 4000),
      voice: mapVoiceIdToKokoro(voiceId),
      speed: 1.0
    });
  });
}

if (typeof SB !== 'undefined' && typeof SB.registerFeature === 'function') {
  SB.registerFeature({
    onLockPre: () => cancelLocalNeuralTtsJobs()
  });
}
