// Module 03: Model English Audio Engine (Gemini PCM Streaming TTS, WAV Slicer, Word-Level Click Offset, Device Fallback & Script Renderer).

// ==================== MODEL ENGLISH AUDIO ENGINE (PLAY ALL + 1-SENTENCE SHADOW) ====================
const scriptTts = {
  active: false,
  loading: false,
  runId: 0,
  storyId: null,
  containerId: null,
  currentKey: null,
  lastKey: null,
  currentUtterance: null,
  abortCtrl: null,
  deferTimer: null,
  singleSentence: false,
  voices: [],
  queue: [],
  index: 0,
  storyAudioKey: null,
  storyTimings: [],
  sliceStartSec: 0,
  sliceUrl: null,
  pendingStartIdx: 0,
  pendingSingle: false,
  startSentKey: null,
  startCharOffset: 0,
  lastCharOffset: 0,
  webAudioSource: null,
  webAudioStartCtxTime: 0,
  webAudioOffsetAtMark: 0,
  webAudioRateAtMark: 1,
  webAudioDuration: 0,
  webAudioTimer: null,
  streamNodes: []
};

const ttsAudio = (typeof Audio !== 'undefined') ? new Audio() : null;
if (ttsAudio) {
  ttsAudio.preload = 'auto';
  try { ttsAudio.playsInline = true; } catch (e) {}
}
let ttsAudioCtx = null;
let ttsOutputAnalyser = null;
let ttsAudioUnlocked = false;
const ttsBufferCache = new Map();
const ttsTimingCache = new Map();
const ttsInFlight = new Map();

function getOrCreateTtsAudioCtx() {
  if (ttsAudioCtx) return ttsAudioCtx;
  const Ctx = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
  if (!Ctx) return null;
  try {
    ttsAudioCtx = new Ctx();
  } catch (e) {
    ttsAudioCtx = null;
  }
  return ttsAudioCtx;
}

function getTtsOutputNode(ctx) {
  if (!ctx) return null;
  if (ttsOutputAnalyser && ttsOutputAnalyser.context === ctx) return ttsOutputAnalyser;
  try {
    const an = ctx.createAnalyser();
    an.fftSize = 512;
    an.smoothingTimeConstant = 0.65;
    an.connect(ctx.destination);
    ttsOutputAnalyser = an;
    return an;
  } catch (e) {
    return ctx.destination;
  }
}

function unlockTtsAudioContext() {
  const ctx = getOrCreateTtsAudioCtx();
  if (!ctx || ctx.state === 'closed') return;
  try {
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch (e) {}
}

function suspendTtsAudioContext() {
  if (ttsAudioCtx && ttsAudioCtx.state === 'running') {
    try { ttsAudioCtx.suspend().catch(() => {}); } catch (e) {}
  }
}

function closeTtsAudioContext() {
  ttsOutputAnalyser = null;
  if (ttsAudioCtx) {
    const ctx = ttsAudioCtx;
    ttsAudioCtx = null;
    try {
      if (ctx.state !== 'closed') ctx.close().catch(() => {});
    } catch (e) {}
  }
}

function stopAllAudioOutput({ resetMockSpeaking = true } = {}) {
  stopScriptTts(false);
  document.querySelectorAll('audio').forEach(a => {
    try { if (!a.paused) a.pause(); } catch (e) {}
  });
  if (resetMockSpeaking && typeof mockSession !== 'undefined' && mockSession.phase === 'speaking_q') {
    if (typeof setVrPhase === 'function') {
      setVrPhase(mockSession.completed ? 'debrief_done' : 'candidate_ready');
    } else {
      mockSession.phase = mockSession.completed ? 'done' : 'ready';
    }
    if (typeof renderMockInterviewUi === 'function') renderMockInterviewUi();
  }
}

function hasActiveSpeechCapture() {
  return Boolean(speechCoach && (speechCoach.recording || speechCoach.starting || speechCoach.stopping));
}

function stopAllMicrophones(silent = true, { abortMockNetwork = false } = {}) {
  if (hasActiveSpeechCapture()) cancelSpeechRecording(silent);
  if (typeof stopVrMicCheck === 'function') stopVrMicCheck();
  if (typeof mockSession !== 'undefined') {
    if (abortMockNetwork) {
      mockSession.runId += 1;
      if (mockSession.abortCtrl) {
        try { mockSession.abortCtrl.abort(); } catch (e) {}
        mockSession.abortCtrl = null;
      }
    }
    if (typeof cancelMockRecording === 'function') cancelMockRecording(silent);
  }
  if (typeof stopAiChatVoiceInput === 'function') stopAiChatVoiceInput(true);
}

function primeTtsAudioOnGesture() {
  unlockTtsAudioContext();
  if (!ttsAudio || ttsAudioUnlocked) return;
  try {
    ttsAudio.src = SILENT_WAV_DATA_URI;
    ttsAudio.muted = true;
    const p = ttsAudio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (ttsAudio.src === SILENT_WAV_DATA_URI) {
          ttsAudio.pause();
        }
        ttsAudio.muted = false;
        ttsAudioUnlocked = true;
      }).catch(() => {
        ttsAudio.muted = false;
      });
    } else {
      ttsAudio.muted = false;
      ttsAudioUnlocked = true;
    }
  } catch (e) {
    try { ttsAudio.muted = false; } catch (err) {}
  }
}

function revokeCurrentSliceUrl() {
  if (scriptTts.sliceUrl) {
    try { URL.revokeObjectURL(scriptTts.sliceUrl); } catch (e) {}
    scriptTts.sliceUrl = null;
  }
}

function stopWebAudioPlayback() {
  if (scriptTts.webAudioTimer) {
    clearInterval(scriptTts.webAudioTimer);
    scriptTts.webAudioTimer = null;
  }
  if (scriptTts.webAudioSource) {
    try {
      scriptTts.webAudioSource.onended = null;
      scriptTts.webAudioSource.stop(0);
      scriptTts.webAudioSource.disconnect();
    } catch (e) {}
    scriptTts.webAudioSource = null;
  }
  if (Array.isArray(scriptTts.streamNodes) && scriptTts.streamNodes.length) {
    scriptTts.streamNodes.forEach(node => {
      try {
        node.onended = null;
        node.stop(0);
        node.disconnect();
      } catch (e) {}
    });
    scriptTts.streamNodes = [];
  }
}

function getTtsVoiceMeta(id) {
  return TTS_VOICES.find(v => v.id === id) || TTS_VOICES[0];
}

function hashTtsKey(str) {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(36) + '-' + (h1 >>> 0).toString(36);
}

function putTtsBuffer(cacheKey, entry) {
  if (ttsBufferCache.has(cacheKey)) {
    ttsBufferCache.delete(cacheKey);
    ttsBufferCache.set(cacheKey, entry);
    return entry;
  }
  if (ttsBufferCache.size >= 24) {
    const oldestKey = ttsBufferCache.keys().next().value;
    ttsBufferCache.delete(oldestKey);
    ttsTimingCache.delete(oldestKey);
  }
  ttsBufferCache.set(cacheKey, entry);
  return entry;
}

function getEffectiveTtsCacheVoice(voiceId) {
  const raw = String(voiceId || '');
  if (raw.startsWith('local:')) return raw;
  const base = getTtsVoiceMeta(raw).id;
  if (typeof isLocalNeuralTtsPreferred === 'function' && isLocalNeuralTtsPreferred()) {
    return 'local:' + base;
  }
  return base;
}

async function hasCachedNeuralTts(rawText, voiceId) {
  const text = String(rawText || '').trim();
  if (!text) return false;
  const voice = getEffectiveTtsCacheVoice(voiceId);
  const cacheKey = voice + '::' + hashTtsKey(text);
  if (ttsBufferCache.has(cacheKey)) return true;
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(TTS_AUDIO_CACHE_NAME);
      const hit = await cache.match('https://story-bank-tts.local/v1/' + encodeURIComponent(voice) + '/' + hashTtsKey(text));
      if (hit) return true;
    } catch (e) {}
  }
  return false;
}

async function fetchNeuralTtsBuffer(rawText, voiceId, signal) {
  const text = String(rawText || '').trim();
  if (!text) throw new Error('Empty text');
  const useLocal = typeof isLocalNeuralTtsPreferred === 'function' && isLocalNeuralTtsPreferred();
  const baseVoice = getTtsVoiceMeta(voiceId).id;
  const voice = useLocal ? ('local:' + baseVoice) : baseVoice;
  const cacheKey = voice + '::' + hashTtsKey(text);
  if (ttsBufferCache.has(cacheKey)) {
    return ttsBufferCache.get(cacheKey);
  }
  const cacheReqUrl = 'https://story-bank-tts.local/v1/' + encodeURIComponent(voice) + '/' + hashTtsKey(text);
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(TTS_AUDIO_CACHE_NAME);
      const hit = await cache.match(cacheReqUrl);
      if (hit) {
        const buffer = await hit.arrayBuffer();
        const mimeType = hit.headers.get('Content-Type') || 'audio/wav';
        if (buffer && buffer.byteLength > 44) {
          return putTtsBuffer(cacheKey, { buffer, mimeType });
        }
      }
    } catch (e) {}
  }
  if (ttsInFlight.has(cacheKey)) {
    return ttsInFlight.get(cacheKey);
  }

  if (useLocal && typeof fetchLocalNeuralTtsBuffer === 'function') {
    const localPromise = fetchLocalNeuralTtsBuffer(text, baseVoice, signal);
    ttsInFlight.set(cacheKey, localPromise);
    try {
      return await localPromise;
    } finally {
      if (ttsInFlight.get(cacheKey) === localPromise) ttsInFlight.delete(cacheKey);
    }
  }

  const workerUrl = getWorkerUrlOrDefault();
  if (!workerUrl) throw new Error('No Worker URL');

  const reqPromise = (async () => {
    const res = await fetch(workerUrl + '/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text.slice(0, 4000), voice: baseVoice }),
      signal
    });
    if (!res.ok) {
      let errMsg = 'TTS HTTP ' + res.status;
      try {
        const errJson = await res.json();
        if (errJson && errJson.error && errJson.error.message) errMsg = errJson.error.message;
      } catch (e) {}
      const err = new Error(errMsg);
      err.status = res.status;
      throw err;
    }
    const mimeType = res.headers.get('Content-Type') || 'audio/wav';
    const buffer = await res.arrayBuffer();
    if (!buffer || buffer.byteLength <= 44) throw new Error('Empty audio payload');
    if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(TTS_AUDIO_CACHE_NAME);
        await cache.put(cacheReqUrl, new Response(buffer.slice(0), {
          headers: { 'Content-Type': mimeType }
        }));
      } catch (e) {}
    }
    return putTtsBuffer(cacheKey, { buffer, mimeType });
  })();

  ttsInFlight.set(cacheKey, reqPromise);
  try {
    return await reqPromise;
  } finally {
    if (ttsInFlight.get(cacheKey) === reqPromise) ttsInFlight.delete(cacheKey);
  }
}

function parseWavInfo(buffer) {
  if (!buffer || buffer.byteLength < 44) return null;
  const view = new DataView(buffer);
  const read4 = (off) => String.fromCharCode(
    view.getUint8(off), view.getUint8(off + 1), view.getUint8(off + 2), view.getUint8(off + 3)
  );
  if (read4(0) !== 'RIFF' || read4(8) !== 'WAVE') return null;
  let offset = 12;
  let audioFormat = 1;
  let channels = 1;
  let sampleRate = 24000;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataLength = 0;
  while (offset + 8 <= buffer.byteLength) {
    const id = read4(offset);
    const size = view.getUint32(offset + 4, true);
    if (id === 'fmt ' && size >= 16) {
      audioFormat = view.getUint16(offset + 8, true);
      channels = view.getUint16(offset + 10, true);
      sampleRate = view.getUint32(offset + 12, true);
      bitsPerSample = view.getUint16(offset + 22, true);
    } else if (id === 'data') {
      dataOffset = offset + 8;
      dataLength = Math.min(size, buffer.byteLength - dataOffset);
      break;
    }
    offset += 8 + size + (size % 2);
  }
  if (audioFormat !== 1 || bitsPerSample !== 16 || channels < 1 || sampleRate < 1 || dataOffset < 0 || dataLength <= 0) return null;
  const blockAlign = channels * 2;
  const totalFrames = Math.floor(dataLength / blockAlign);
  if (totalFrames < 1) return null;
  return {
    channels,
    sampleRate,
    bitsPerSample,
    blockAlign,
    dataOffset,
    dataLength: totalFrames * blockAlign,
    totalFrames,
    durationSec: totalFrames / sampleRate
  };
}

function sliceWavBuffer(buffer, startSec, endSec) {
  const info = parseWavInfo(buffer);
  if (!info) return null;
  const startFrame = Math.max(0, Math.min(info.totalFrames - 1, Math.floor(startSec * info.sampleRate)));
  const rawEndFrame = (typeof endSec === 'number' && Number.isFinite(endSec))
    ? Math.ceil(endSec * info.sampleRate)
    : info.totalFrames;
  const endFrame = Math.max(startFrame + Math.min(info.sampleRate * 0.15, info.totalFrames - startFrame), Math.min(info.totalFrames, rawEndFrame));
  const frameCount = Math.max(1, Math.floor(endFrame - startFrame));
  const byteLen = frameCount * info.blockAlign;
  const srcStartByte = info.dataOffset + startFrame * info.blockAlign;

  const out = new Uint8Array(44 + byteLen);
  const view = new DataView(out.buffer);
  const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) out[off + i] = str.charCodeAt(i); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + byteLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, info.channels, true);
  view.setUint32(24, info.sampleRate, true);
  view.setUint32(28, info.sampleRate * info.blockAlign, true);
  view.setUint16(32, info.blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, byteLen, true);
  out.set(new Uint8Array(buffer, srcStartByte, byteLen), 44);

  // Apply gentle 8ms fade-in/out on slice edges so jumping mid-story never clicks/pops
  const fadeSamples = Math.min(Math.floor(info.sampleRate * 0.008), Math.floor(frameCount / 4));
  if (fadeSamples > 0) {
    const pcmView = new DataView(out.buffer, 44, byteLen);
    for (let f = 0; f < fadeSamples; f++) {
      const gainIn = f / fadeSamples;
      const gainOut = (fadeSamples - 1 - f) / fadeSamples;
      for (let c = 0; c < info.channels; c++) {
        const offIn = (f * info.channels + c) * 2;
        pcmView.setInt16(offIn, Math.round(pcmView.getInt16(offIn, true) * gainIn), true);
        const offOut = ((frameCount - fadeSamples + f) * info.channels + c) * 2;
        pcmView.setInt16(offOut, Math.round(pcmView.getInt16(offOut, true) * gainOut), true);
      }
    }
  }
  return { bytes: out, actualStartSec: startFrame / info.sampleRate, durationSec: frameCount / info.sampleRate };
}

function computeSnappedSentenceTimings(cacheKey, buffer, plan) {
  if (ttsTimingCache.has(cacheKey)) return ttsTimingCache.get(cacheKey);
  const info = parseWavInfo(buffer);
  if (!info) return null;
  const duration = info.durationSec;
  const estStarts = plan.ranges.map(r => r.startFrac * duration);

  // Scan 20ms PCM frames to locate real silence pauses between sentences
  const frameStep = Math.max(1, Math.round(info.sampleRate * 0.02));
  const dataView = new DataView(buffer, info.dataOffset, info.dataLength);
  const silences = [];
  let inSil = false;
  let silStart = 0;
  for (let f = 0; f + frameStep <= info.totalFrames; f += frameStep) {
    let sumSq = 0;
    for (let j = 0; j < frameStep; j++) {
      const sample = dataView.getInt16((f + j) * info.blockAlign, true) / 32768;
      sumSq += sample * sample;
    }
    const rms = Math.sqrt(sumSq / frameStep);
    const tSec = f / info.sampleRate;
    if (rms < 0.015) {
      if (!inSil) { inSil = true; silStart = tSec; }
    } else if (inSil) {
      const len = tSec - silStart;
      if (len >= 0.16 && silStart > 0.22) {
        silences.push({ start: silStart, end: tSec, len, snap: Math.max(silStart, tSec - 0.06) });
      }
      inSil = false;
    }
  }

  const snappedStarts = [0];
  let minTime = 0.2;
  const searchRadius = Math.max(3.5, duration * 0.09);
  for (let i = 1; i < plan.queue.length; i++) {
    const est = estStarts[i];
    const isSecBoundary = plan.queue[i].secKey !== plan.queue[i - 1].secKey;
    let best = null;
    let bestScore = Infinity;
    for (const gap of silences) {
      if (gap.snap <= minTime + 0.2) continue;
      const dist = Math.abs(gap.snap - est);
      if (dist > searchRadius) continue;
      const score = dist - gap.len * (isSecBoundary ? 3.5 : 2.0);
      if (score < bestScore) {
        bestScore = score;
        best = gap;
      }
    }
    const maxAllowed = Math.max(minTime + 0.05, duration - 0.05 * (plan.queue.length - i));
    const rawChosen = best ? best.snap : Math.max(minTime + 0.05, Math.min(maxAllowed, est));
    const chosen = Math.min(maxAllowed, Math.max(minTime + 0.05, rawChosen));
    snappedStarts.push(chosen);
    minTime = chosen;
  }

  const timings = plan.queue.map((item, idx) => ({
    mapKey: item.mapKey,
    startSec: snappedStarts[idx],
    endSec: idx + 1 < plan.queue.length ? snappedStarts[idx + 1] : duration
  }));
  ttsTimingCache.set(cacheKey, timings);
  return timings;
}

function buildWholeStoryAudioPlan(story) {
  const sections = ['open', 'st', 'action', 'result'];
  const queue = [];
  const sectionBlocks = [];
  sections.forEach(secKey => {
    const sents = splitScriptSentences(story.script ? story.script[secKey] : '');
    const cleanTexts = [];
    sents.forEach((sent, idx) => {
      const t = sent.text ? sent.text.trim() : '';
      if (t) {
        cleanTexts.push(t);
        queue.push({ mapKey: secKey + ':' + idx, secKey, text: t });
      }
    });
    if (cleanTexts.length) sectionBlocks.push(cleanTexts.join(' '));
  });
  const fullText = sectionBlocks.join('\n\n');
  let totalWeight = 0;
  const weights = queue.map((item, idx) => {
    const clean = item.text.replace(/\s+/g, ' ');
    const chars = clean.length;
    const stops = (clean.match(/[.!?]/g) || []).length * 10;
    const pauses = (clean.match(/[,;:—–-]/g) || []).length * 5;
    const nextItem = queue[idx + 1];
    const secBreak = (nextItem && nextItem.secKey !== item.secKey) ? 18 : 0;
    const w = Math.max(12, chars + stops + pauses + secBreak);
    totalWeight += w;
    return w;
  });
  let acc = 0;
  const ranges = queue.map((item, idx) => {
    const startFrac = totalWeight > 0 ? acc / totalWeight : 0;
    acc += weights[idx];
    const endFrac = totalWeight > 0 ? acc / totalWeight : 1;
    return { mapKey: item.mapKey, startFrac, endFrac };
  });
  return { queue, fullText, ranges };
}

function applyLivePlaybackRate() {
  if (ttsAudio) {
    try {
      ttsAudio.playbackRate = state.ttsRate;
      if ('preservesPitch' in ttsAudio) ttsAudio.preservesPitch = true;
      if ('webkitPreservesPitch' in ttsAudio) ttsAudio.webkitPreservesPitch = true;
    } catch (e) {}
  }
  if (scriptTts.webAudioSource && ttsAudioCtx) {
    try {
      const now = ttsAudioCtx.currentTime;
      scriptTts.webAudioOffsetAtMark += (now - scriptTts.webAudioStartCtxTime) * scriptTts.webAudioRateAtMark;
      scriptTts.webAudioStartCtxTime = now;
      scriptTts.webAudioRateAtMark = state.ttsRate;
      scriptTts.webAudioSource.playbackRate.setValueAtTime(state.ttsRate, now);
    } catch (e) {}
  }
  if (typeof scriptTts.streamApplyRate === 'function') {
    try { scriptTts.streamApplyRate(state.ttsRate); } catch (e) {}
  }
}

function buildWavFromPcmBytes(pcmBytes, sampleRate = 24000) {
  const byteLen = pcmBytes.byteLength;
  const wav = new Uint8Array(44 + byteLen);
  const view = new DataView(wav.buffer);
  const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) wav[off + i] = str.charCodeAt(i); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + byteLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, byteLen, true);
  wav.set(pcmBytes, 44);
  return wav.buffer;
}

async function persistTtsBufferToCache(rawText, voiceId, wavArrayBuffer) {
  const text = String(rawText || '').trim();
  if (!text || !wavArrayBuffer || wavArrayBuffer.byteLength <= 44) return;
  const voice = String(voiceId || '').startsWith('local:') ? String(voiceId) : getTtsVoiceMeta(voiceId).id;
  const cacheKey = voice + '::' + hashTtsKey(text);
  putTtsBuffer(cacheKey, { buffer: wavArrayBuffer, mimeType: 'audio/wav' });
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(TTS_AUDIO_CACHE_NAME);
      const cacheReqUrl = 'https://story-bank-tts.local/v1/' + encodeURIComponent(voice) + '/' + hashTtsKey(text);
      await cache.put(cacheReqUrl, new Response(wavArrayBuffer.slice(0), {
        headers: { 'Content-Type': 'audio/wav' }
      }));
    } catch (e) {}
  }
}

async function streamNeuralTtsRealtime(opts) {
  // Zero-Cost Local Kokoro-82M C++/WASM Route ($0 · 0ms cloud I/O!)
  if (typeof isLocalNeuralTtsPreferred === 'function' && isLocalNeuralTtsPreferred() && typeof streamLocalNeuralTts === 'function') {
    return streamLocalNeuralTts(opts);
  }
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
    if (onError) onError(new Error('Streaming audio unavailable'));
    return;
  }
  stopWebAudioPlayback();
  revokeCurrentSliceUrl();
  if (ttsAudio) { try { ttsAudio.pause(); } catch (e) {} }
  if (ctx.state !== 'running' && ctx.state !== 'closed') {
    try { await ctx.resume(); } catch (e) {}
  }
  const voice = getTtsVoiceMeta(voiceId).id;
  const workerUrl = getWorkerUrlOrDefault();
  if (!workerUrl) {
    if (onError) onError(new Error('No Worker URL'));
    return;
  }

  let res;
  try {
    res = await fetch(workerUrl + '/tts-stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText.slice(0, 4000), voice }),
      signal
    });
  } catch (err) {
    if (onError) onError(err);
    return;
  }

  if (scriptTts.runId !== runId) return;
  if (!res.ok || !res.body || !res.body.getReader) {
    let errMsg = 'TTS HTTP ' + res.status;
    try {
      const errJson = await res.json();
      if (errJson && errJson.error && errJson.error.message) errMsg = errJson.error.message;
    } catch (e) {}
    const err = new Error(errMsg);
    err.status = res.status;
    if (onError) onError(err);
    return;
  }

  const sampleRate = Number(res.headers.get('X-TTS-Sample-Rate')) || 24000;
  const preRollBytes = Math.floor(sampleRate * 2 * 0.35); // ~0.35s jitter buffer -> ~1.7s TTFA with zero stutter
  const chunkTargetBytes = Math.floor(sampleRate * 2 * 0.40);
  const reader = res.body.getReader();

  const allPcmParts = [];
  let totalPcmBytes = 0;
  let pendingParts = [];
  let pendingBytes = 0;
  let leftoverByte = null;
  let startedPlayback = false;
  let nextCtxTime = 0;
  let streamDone = false;
  let lastScheduledNode = null;
  let activePlaybackRate = state.ttsRate || 0.95;
  scriptTts.streamApplyRate = (newRate) => {
    if (scriptTts.runId !== runId || !newRate) return;
    const now = ctx.currentTime;
    if (startedPlayback) {
      scriptTts.webAudioOffsetAtMark += (now - scriptTts.webAudioStartCtxTime) * scriptTts.webAudioRateAtMark;
      scriptTts.webAudioStartCtxTime = now;
      scriptTts.webAudioRateAtMark = newRate;
    }
    activePlaybackRate = newRate;
    scriptTts.streamNodes.forEach(node => {
      try { node.playbackRate.setValueAtTime(newRate, now); } catch (e) {}
    });
  };

  const schedulePcmBlock = (pcmU8) => {
    if (scriptTts.runId !== runId || !pcmU8 || pcmU8.byteLength < 2) return;
    const sampleCount = Math.floor(pcmU8.byteLength / 2);
    const audioBuf = ctx.createBuffer(1, sampleCount, sampleRate);
    const ch = audioBuf.getChannelData(0);
    const dv = new DataView(pcmU8.buffer, pcmU8.byteOffset, sampleCount * 2);
    for (let i = 0; i < sampleCount; i++) {
      ch[i] = dv.getInt16(i * 2, true) / 32768;
    }
    const src = ctx.createBufferSource();
    src.buffer = audioBuf;
    src.playbackRate.value = activePlaybackRate;
    src.connect(getTtsOutputNode(ctx));

    const now = ctx.currentTime;
    if (!startedPlayback) {
      startedPlayback = true;
      nextCtxTime = now + 0.05;
      scriptTts.webAudioStartCtxTime = nextCtxTime;
      scriptTts.webAudioOffsetAtMark = 0;
      scriptTts.webAudioRateAtMark = activePlaybackRate;
      if (onFirstAudio) onFirstAudio();
      if (onProgress) {
        scriptTts.webAudioTimer = setInterval(() => {
          if (scriptTts.runId !== runId) { stopWebAudioPlayback(); return; }
          const elapsed = Math.max(0, scriptTts.webAudioOffsetAtMark + (ctx.currentTime - scriptTts.webAudioStartCtxTime) * scriptTts.webAudioRateAtMark);
          onProgress(elapsed);
        }, 120);
      }
    } else if (nextCtxTime < now + 0.015) {
      const stallDelta = (now + 0.02) - nextCtxTime;
      scriptTts.webAudioStartCtxTime += stallDelta;
      nextCtxTime = now + 0.02;
    }

    src.start(nextCtxTime);
    nextCtxTime += audioBuf.duration / activePlaybackRate;
    scriptTts.streamNodes.push(src);
    lastScheduledNode = src;
    src.onended = () => {
      const idx = scriptTts.streamNodes.indexOf(src);
      if (idx !== -1) scriptTts.streamNodes.splice(idx, 1);
      if (streamDone && src === lastScheduledNode && scriptTts.runId === runId) {
        stopWebAudioPlayback();
        if (onComplete) onComplete();
      }
    };
  };

  const flushPending = (force = false) => {
    const minThreshold = startedPlayback ? chunkTargetBytes : preRollBytes;
    if (!force && pendingBytes < minThreshold) return;
    if (pendingBytes < 2) return;
    const usableBytes = pendingBytes - (pendingBytes % 2);
    const merged = new Uint8Array(usableBytes);
    let offset = 0;
    let carry = null;
    for (const part of pendingParts) {
      if (offset + part.byteLength <= usableBytes) {
        merged.set(part, offset);
        offset += part.byteLength;
      } else {
        const take = usableBytes - offset;
        if (take > 0) {
          merged.set(part.subarray(0, take), offset);
          offset += take;
        }
        carry = part.subarray(take);
      }
    }
    pendingParts = carry && carry.byteLength ? [carry] : [];
    pendingBytes = carry ? carry.byteLength : 0;
    schedulePcmBlock(merged);
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (scriptTts.runId !== runId) {
        try { reader.cancel(); } catch (e) {}
        return;
      }
      if (done) break;
      if (!value || !value.byteLength) continue;

      let chunk = value;
      if (leftoverByte !== null) {
        const joined = new Uint8Array(1 + chunk.byteLength);
        joined[0] = leftoverByte;
        joined.set(chunk, 1);
        chunk = joined;
        leftoverByte = null;
      }
      if (chunk.byteLength % 2 === 1) {
        leftoverByte = chunk[chunk.byteLength - 1];
        chunk = chunk.subarray(0, chunk.byteLength - 1);
      }
      if (!chunk.byteLength) continue;

      allPcmParts.push(chunk);
      totalPcmBytes += chunk.byteLength;
      pendingParts.push(chunk);
      pendingBytes += chunk.byteLength;
      flushPending(false);
    }

    if (scriptTts.runId !== runId) return;
    streamDone = true;
    flushPending(true);

    if (totalPcmBytes < 2400) {
      if (onError) onError(new Error('Incomplete audio stream'));
      return;
    }

    // Save full concatenated WAV permanently in memory + Cache API so replays & seeking are 0ms instant!
    const allPcm = new Uint8Array(totalPcmBytes);
    let off = 0;
    for (const p of allPcmParts) { allPcm.set(p, off); off += p.byteLength; }
    const fullWav = buildWavFromPcmBytes(allPcm, sampleRate);
    persistTtsBufferToCache(cacheText || cleanText, voiceId, fullWav);

    // If the final node already finished before streamDone flipped, complete cleanly
    if (!scriptTts.streamNodes.length && scriptTts.runId === runId) {
      stopWebAudioPlayback();
      if (onComplete) onComplete();
    }
  } catch (err) {
    if (scriptTts.runId !== runId) return;
    stopWebAudioPlayback();
    if (onError) onError(err);
  }
}

function playBufferWithWebAudio(arrayBuffer, runId, onProgress, onEnd, onError) {
  const ctx = getOrCreateTtsAudioCtx();
  if (!ctx) {
    if (onError) onError(new Error('Web Audio unavailable'));
    return;
  }
  stopWebAudioPlayback();
  const startDecode = () => {
    ctx.decodeAudioData(arrayBuffer.slice(0))
      .then((audioBuf) => {
        if (scriptTts.runId !== runId) return;
        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.playbackRate.value = state.ttsRate;
        src.connect(getTtsOutputNode(ctx));
        scriptTts.webAudioSource = src;
        scriptTts.webAudioStartCtxTime = ctx.currentTime;
        scriptTts.webAudioOffsetAtMark = 0;
        scriptTts.webAudioRateAtMark = state.ttsRate;
        scriptTts.webAudioDuration = audioBuf.duration;
        src.onended = () => {
          if (scriptTts.webAudioSource !== src) return;
          stopWebAudioPlayback();
          if (scriptTts.runId !== runId) return;
          if (onEnd) onEnd();
        };
        if (onProgress) {
          scriptTts.webAudioTimer = setInterval(() => {
            if (scriptTts.runId !== runId || !scriptTts.webAudioSource) {
              stopWebAudioPlayback();
              return;
            }
            const elapsed = scriptTts.webAudioOffsetAtMark + (ctx.currentTime - scriptTts.webAudioStartCtxTime) * scriptTts.webAudioRateAtMark;
            onProgress(elapsed, scriptTts.webAudioDuration);
          }, 100);
        }
        src.start(0);
      })
      .catch((err) => {
        if (scriptTts.runId !== runId) return;
        if (onError) onError(err);
      });
  };
  if (ctx.state !== 'running' && ctx.state !== 'closed') {
    ctx.resume().then(startDecode).catch(startDecode);
  } else {
    startDecode();
  }
}

function playWavBytesReliably(wavBytes, mimeType, runId, onProgress, onEnd, onError) {
  const rawBuf = wavBytes instanceof Uint8Array
    ? wavBytes.buffer.slice(wavBytes.byteOffset, wavBytes.byteOffset + wavBytes.byteLength)
    : wavBytes;
  revokeCurrentSliceUrl();
  stopWebAudioPlayback();

  const vrEl = document.getElementById('vr-theater-overlay');
  const vrOpen = Boolean(vrEl && !vrEl.classList.contains('hidden'));
  if (!ttsAudio || (vrOpen && getOrCreateTtsAudioCtx())) {
    playBufferWithWebAudio(rawBuf, runId, onProgress, onEnd, onError);
    return;
  }

  const blob = new Blob([rawBuf], { type: mimeType || 'audio/wav' });
  const url = URL.createObjectURL(blob);
  scriptTts.sliceUrl = url;

  ttsAudio.onended = null;
  ttsAudio.onerror = null;
  ttsAudio.ontimeupdate = null;
  try { ttsAudio.pause(); } catch (e) {}
  ttsAudio.muted = false;
  ttsAudio.src = url;
  applyLivePlaybackRate();

  let fellBack = false;
  const triggerWebAudioFallback = (err) => {
    if (fellBack || scriptTts.runId !== runId) return;
    fellBack = true;
    ttsAudio.onended = null;
    ttsAudio.onerror = null;
    ttsAudio.ontimeupdate = null;
    try { ttsAudio.pause(); } catch (e) {}
    playBufferWithWebAudio(rawBuf, runId, onProgress, onEnd, onError);
  };

  ttsAudio.ontimeupdate = () => {
    if (fellBack || scriptTts.runId !== runId) return;
    if (onProgress && Number.isFinite(ttsAudio.duration) && ttsAudio.duration > 0) {
      onProgress(ttsAudio.currentTime, ttsAudio.duration);
    }
  };
  ttsAudio.onended = () => {
    if (fellBack || scriptTts.runId !== runId) return;
    ttsAudio.onended = null;
    ttsAudio.onerror = null;
    ttsAudio.ontimeupdate = null;
    if (onEnd) onEnd();
  };
  ttsAudio.onerror = (ev) => triggerWebAudioFallback(ev);

  const playPromise = ttsAudio.play();
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise.then(() => {
      if (fellBack || scriptTts.runId !== runId) return;
      ttsAudioUnlocked = true;
      applyLivePlaybackRate();
    }).catch((err) => triggerWebAudioFallback(err));
  }
}

function refreshTtsVoices() {
  try {
    if ('speechSynthesis' in window) scriptTts.voices = window.speechSynthesis.getVoices() || [];
  } catch (e) {}
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshTtsVoices();
  try { window.speechSynthesis.addEventListener('voiceschanged', refreshTtsVoices); } catch (e) {}
}

function getBestEnglishVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = scriptTts.voices.length ? scriptTts.voices : (window.speechSynthesis.getVoices() || []);
  if (!voices.length) return null;
  const enVoices = voices.filter(v => /^en/i.test(v.lang || ''));
  if (!enVoices.length) return null;
  const usVoices = enVoices.filter(v => /^en[-_]US/i.test(v.lang || ''));
  const pool = usVoices.length ? usVoices : enVoices;
  // Prioritize studio/neural/premium OS voices over robotic compact default voices
  const highQuality = pool.find(v => /premium|natural|neural/i.test(v.name || ''))
    || pool.find(v => /enhanced/i.test(v.name || ''))
    || pool.find(v => /google us english/i.test(v.name || ''))
    || pool.find(v => /siri/i.test(v.name || ''));
  if (highQuality) return highQuality;
  const preferred = ['Ava', 'Zoe', 'Evan', 'Allison', 'Alex', 'Nicky', 'Aaron', 'Samantha', 'Daniel'];
  for (const name of preferred) {
    const match = pool.find(v => v.name && v.name.includes(name));
    if (match) return match;
  }
  return pool[0] || null;
}

function speakWithDeviceFallback(text, onEnd, onError) {
  if (!('speechSynthesis' in window) || !text || !text.trim()) {
    if (onError) onError();
    return;
  }
  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.trim());
    u.lang = 'en-US';
    u.rate = state.ttsRate;
    const v = getBestEnglishVoice();
    if (v) u.voice = v;
    u.onend = () => {
      scriptTts.currentUtterance = null;
      if (onEnd) onEnd();
    };
    u.onerror = (ev) => {
      const errCode = ev && ev.error ? String(ev.error) : '';
      if (errCode === 'interrupted' || errCode === 'canceled') return;
      scriptTts.currentUtterance = null;
      if (onError) onError(ev);
    };
    scriptTts.currentUtterance = u;
    window.speechSynthesis.speak(u);
  } catch (e) {
    if (onError) onError(e);
  }
}

function speakShortSnippet(text) {
  const clean = String(text || '').trim();
  if (!clean) return;
  primeTtsAudioOnGesture();
  stopScriptTts();
  const runId = ++scriptTts.runId;
  const canRunOfflineLocal = typeof isLocalNeuralTtsPreferred === 'function' && isLocalNeuralTtsPreferred() && typeof localNeuralTts !== 'undefined' && localNeuralTts.status === 'ready';
  if (state.ttsVoice === 'device' || (typeof navigator !== 'undefined' && navigator.onLine === false && !canRunOfflineLocal)) {
    speakWithDeviceFallback(clean);
    return;
  }
  const voiceId = getTtsVoiceMeta(state.ttsVoice).id;
  const cacheKey = getEffectiveTtsCacheVoice(voiceId) + '::' + hashTtsKey(clean);
  if (ttsBufferCache.has(cacheKey)) {
    const cached = ttsBufferCache.get(cacheKey);
    playWavBytesReliably(cached.buffer, cached.mimeType, runId, null, null, () => {
      if (scriptTts.runId !== runId) return;
      showToast('Audio playback failed — tap again');
    });
    return;
  }
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  scriptTts.abortCtrl = ctrl;
  hasCachedNeuralTts(clean, voiceId).then((isCached) => {
    if (scriptTts.runId !== runId) return;
    if (isCached) {
      fetchNeuralTtsBuffer(clean, voiceId, ctrl ? ctrl.signal : undefined)
        .then(({ buffer, mimeType }) => {
          if (scriptTts.runId !== runId) return;
          scriptTts.abortCtrl = null;
          playWavBytesReliably(buffer, mimeType, runId, null, null, () => {});
        })
        .catch(() => {});
      return;
    }
    streamNeuralTtsRealtime({
      text: clean,
      voiceId,
      runId,
      signal: ctrl ? ctrl.signal : undefined,
      onError: (err) => {
        if (scriptTts.runId !== runId || (err && err.name === 'AbortError')) return;
        scriptTts.abortCtrl = null;
        if (err && err.status === 429) {
          showToast('AI voice daily limit reached — retry shortly or switch to Device');
        } else {
          showToast('AI voice temporarily unavailable — retry or switch to Device');
        }
      }
    });
  });
}

function getFlatPlayableSentences(story) {
  const sections = ['open', 'st', 'action', 'result'];
  const list = [];
  sections.forEach(secKey => {
    const sents = splitScriptSentences(story.script ? story.script[secKey] : '');
    sents.forEach((sent, idx) => {
      if (sent.text && sent.text.trim()) {
        list.push({ mapKey: secKey + ':' + idx, text: sent.text.trim() });
      }
    });
  });
  return list;
}

function syncScriptTtsUiInPlace(targetContainerId) {
  document.querySelectorAll('.lp-sent-speaking, .lp-sent-loading, .lp-sent-last, .tts-word-start').forEach(el => {
    el.classList.remove('lp-sent-speaking', 'lp-sent-loading', 'lp-sent-last', 'tts-word-start');
  });
  const ids = targetContainerId ? [targetContainerId] : ['ws-panel-script', 'reveal-script-body'];
  ids.forEach(cid => {
    const container = document.getElementById(cid);
    if (!container) return;
    const activeHere = scriptTts.active && scriptTts.containerId === cid;
    const btn = container.querySelector('[data-script-tts-toggle]');
    if (btn) {
      btn.textContent = activeHere ? (scriptTts.loading ? 'Loading…' : 'Stop') : 'Play';
      btn.className = (activeHere ? 'btn-primary' : 'btn-ghost') + ' h-9 rounded-lg px-3 text-xs font-semibold transition';
    }
    if (activeHere && scriptTts.currentKey) {
      const el = container.querySelector('[data-sent-key="' + CSS.escape(scriptTts.currentKey) + '"]');
      if (el) {
        el.classList.add(scriptTts.loading ? 'lp-sent-loading' : 'lp-sent-speaking');
        if (scriptTts.startCharOffset > 0 && scriptTts.currentKey === scriptTts.startSentKey) {
          const wordEl = el.querySelector('[data-word-off="' + scriptTts.startCharOffset + '"]');
          if (wordEl) wordEl.classList.add('tts-word-start');
        }
      }
    } else if (!activeHere && scriptTts.lastKey) {
      const lastEl = container.querySelector('[data-sent-key="' + CSS.escape(scriptTts.lastKey) + '"]');
      if (lastEl) lastEl.classList.add('lp-sent-last');
    }
  });
  const dockLbl = document.getElementById('dock-listen-label');
  const dockBtn = document.getElementById('dock-listen-btn');
  const activeInDrawer = scriptTts.active && scriptTts.containerId === 'ws-panel-script';
  if (dockLbl) dockLbl.textContent = activeInDrawer ? (scriptTts.loading ? 'Loading…' : 'Stop') : 'Listen';
  if (dockBtn) {
    dockBtn.className = (activeInDrawer ? 'btn-primary' : 'btn-ghost') + ' flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition sm:px-3';
  }
}

function stopScriptTts(skipDomSync = false, keepLast = false) {
  const prevContainer = scriptTts.containerId;
  if (keepLast && scriptTts.currentKey) {
    scriptTts.lastKey = scriptTts.currentKey;
    scriptTts.lastCharOffset = (scriptTts.currentKey === scriptTts.startSentKey) ? (scriptTts.startCharOffset || 0) : 0;
  } else if (!keepLast) {
    scriptTts.lastKey = null;
    scriptTts.lastCharOffset = 0;
  }
  scriptTts.runId += 1;
  if (scriptTts.deferTimer) { clearTimeout(scriptTts.deferTimer); scriptTts.deferTimer = null; }
  if (scriptTts.abortCtrl) {
    try { scriptTts.abortCtrl.abort(); } catch (e) {}
    scriptTts.abortCtrl = null;
  }
  if (typeof cancelLocalNeuralTtsJobs === 'function') cancelLocalNeuralTtsJobs();
  const wasActive = scriptTts.active;
  scriptTts.active = false;
  scriptTts.loading = false;
  scriptTts.currentKey = null;
  scriptTts.startSentKey = null;
  scriptTts.startCharOffset = 0;
  scriptTts.currentUtterance = null;
  scriptTts.storyId = null;
  scriptTts.containerId = null;
  scriptTts.queue = [];
  scriptTts.storyTimings = [];
  scriptTts.sliceStartSec = 0;
  scriptTts.streamApplyRate = null;
  stopWebAudioPlayback();
  revokeCurrentSliceUrl();
  if (ttsAudio) {
    try {
      ttsAudio.onended = null;
      ttsAudio.onerror = null;
      ttsAudio.ontimeupdate = null;
      ttsAudio.pause();
    } catch (e) {}
  }
  try {
    if ('speechSynthesis' in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
      window.speechSynthesis.cancel();
    }
  } catch (e) {}
  if (wasActive && !skipDomSync) syncScriptTtsUiInPlace(prevContainer);
}

function speakDeviceQueueItem(runId) {
  if (!scriptTts.active || scriptTts.runId !== runId) return;
  if (scriptTts.index >= scriptTts.queue.length) {
    stopScriptTts();
    return;
  }
  const item = scriptTts.queue[scriptTts.index];
  scriptTts.currentKey = item.mapKey;
  scriptTts.loading = false;
  syncScriptTtsUiInPlace(scriptTts.containerId);
  const container = document.getElementById(scriptTts.containerId);
  if (container) {
    const el = container.querySelector('[data-sent-key="' + CSS.escape(item.mapKey) + '"]');
    if (el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} }
  }
  const speakText = (item.mapKey === scriptTts.startSentKey && scriptTts.startCharOffset > 0)
    ? (item.text.slice(scriptTts.startCharOffset).trim() || item.text)
    : item.text;
  speakWithDeviceFallback(
    speakText,
    () => {
      if (!scriptTts.active || scriptTts.runId !== runId) return;
      if (scriptTts.singleSentence) { stopScriptTts(false, true); return; }
      scriptTts.index += 1;
      speakDeviceQueueItem(runId);
    },
    () => { if (scriptTts.active && scriptTts.runId === runId) stopScriptTts(); }
  );
}

function playFullStoryNeural(story, plan, startIdx, containerId, single, runId, startCharOffset = 0) {
  const voiceId = getTtsVoiceMeta(state.ttsVoice).id;
  const storyAudioKey = getEffectiveTtsCacheVoice(voiceId) + '::' + hashTtsKey(plan.fullText);
  const midWordStart = startCharOffset > 0;
  scriptTts.pendingStartIdx = startIdx;
  scriptTts.pendingSingle = single;

  const launchFromBuffer = (buffer, mimeType) => {
    if (!scriptTts.active || scriptTts.runId !== runId) return;
    const targetIdx = Math.max(0, Math.min(plan.queue.length - 1, scriptTts.pendingStartIdx));
    const isSingle = Boolean(scriptTts.pendingSingle);
    const timings = computeSnappedSentenceTimings(storyAudioKey, buffer, plan);
    scriptTts.loading = false;
    scriptTts.storyAudioKey = storyAudioKey;
    scriptTts.storyTimings = timings || [];
    scriptTts.singleSentence = isSingle;
    scriptTts.index = targetIdx;
    scriptTts.currentKey = plan.queue[targetIdx].mapKey;
    syncScriptTtsUiInPlace(containerId);

    let bytesToPlay = buffer;
    let outMime = mimeType || 'audio/wav';
    let sliceStartSec = 0;

    if (timings && timings[targetIdx]) {
      const t = timings[targetIdx];
      const endSec = isSingle ? (t.endSec + 0.08) : null;
      const sliced = sliceWavBuffer(buffer, t.startSec, endSec);
      if (sliced) {
        bytesToPlay = sliced.bytes;
        outMime = 'audio/wav';
        sliceStartSec = sliced.actualStartSec;
      }
    }
    scriptTts.sliceStartSec = sliceStartSec;

    const onProgress = (elapsedSec) => {
      if (!scriptTts.active || scriptTts.runId !== runId) return;
      if (!scriptTts.storyTimings.length || scriptTts.singleSentence) return;
      const absSec = scriptTts.sliceStartSec + elapsedSec;
      const found = scriptTts.storyTimings.find(r => absSec >= r.startSec - 0.05 && absSec < r.endSec)
        || scriptTts.storyTimings[scriptTts.storyTimings.length - 1];
      if (found && found.mapKey !== scriptTts.currentKey) {
        scriptTts.currentKey = found.mapKey;
        syncScriptTtsUiInPlace(containerId);
        const c = document.getElementById(containerId);
        if (c) {
          const el = c.querySelector('[data-sent-key="' + CSS.escape(found.mapKey) + '"]');
          if (el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} }
        }
      }
    };

    playWavBytesReliably(
      bytesToPlay,
      outMime,
      runId,
      onProgress,
      () => {
        if (!scriptTts.active || scriptTts.runId !== runId) return;
        stopScriptTts(false, isSingle);
      },
      () => {
        if (!scriptTts.active || scriptTts.runId !== runId) return;
        stopScriptTts();
        showToast('Audio playback failed — tap Play to retry');
      }
    );
  };

  const playExactSliceOrStream = () => {
    const targetIdx = Math.max(0, Math.min(plan.queue.length - 1, scriptTts.pendingStartIdx));
    const isSingle = Boolean(scriptTts.pendingSingle);
    const firstRaw = plan.queue[targetIdx];
    const firstText = midWordStart
      ? (firstRaw.text.slice(startCharOffset).trim() || firstRaw.text)
      : firstRaw.text;
    const firstItem = midWordStart ? Object.assign({}, firstRaw, { text: firstText }) : firstRaw;
    const streamQueue = isSingle
      ? [firstItem]
      : [firstItem, ...plan.queue.slice(targetIdx + 1)];

    let streamText = '';
    if (targetIdx === 0 && !isSingle && !midWordStart) {
      streamText = plan.fullText;
    } else {
      const grouped = [];
      let lastSec = null;
      streamQueue.forEach(item => {
        if (lastSec !== null && item.secKey !== lastSec) grouped.push('\n\n' + item.text);
        else if (grouped.length) grouped.push(' ' + item.text);
        else grouped.push(item.text);
        lastSec = item.secKey;
      });
      streamText = grouped.join('');
    }

    // Estimate sentence timeline for streaming or cached mid-sentence/mid-story suffix
    let estAcc = 0;
    const estTimings = streamQueue.map((item, idx) => {
      const estDur = Math.max(idx === 0 && midWordStart ? 0.5 : 1.0, item.text.length / 15.2);
      const startSec = estAcc;
      estAcc += estDur + (streamQueue[idx + 1] && streamQueue[idx + 1].secKey !== item.secKey ? 0.6 : 0.25);
      return { mapKey: item.mapKey, startSec, endSec: estAcc };
    });
    const onSuffixProgress = (elapsedSec) => {
      if (!scriptTts.active || scriptTts.runId !== runId || isSingle) return;
      const found = estTimings.find(r => elapsedSec >= r.startSec && elapsedSec < r.endSec)
        || estTimings[estTimings.length - 1];
      if (found && found.mapKey !== scriptTts.currentKey) {
        scriptTts.currentKey = found.mapKey;
        syncScriptTtsUiInPlace(containerId);
        const c = document.getElementById(containerId);
        if (c) {
          const el = c.querySelector('[data-sent-key="' + CSS.escape(found.mapKey) + '"]');
          if (el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} }
        }
      }
    };

    // Instant in-memory hit for repeated word/phrase practice (0ms delay!)
    const sliceAudioKey = getEffectiveTtsCacheVoice(voiceId) + '::' + hashTtsKey(streamText);
    if (ttsBufferCache.has(sliceAudioKey)) {
      const cached = ttsBufferCache.get(sliceAudioKey);
      scriptTts.loading = false;
      scriptTts.currentKey = firstItem.mapKey;
      syncScriptTtsUiInPlace(containerId);
      playWavBytesReliably(cached.buffer, cached.mimeType, runId, onSuffixProgress, () => {
        if (scriptTts.active && scriptTts.runId === runId) stopScriptTts(false, isSingle);
      }, () => {
        if (scriptTts.active && scriptTts.runId === runId) stopScriptTts();
      });
      return;
    }

    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    scriptTts.abortCtrl = ctrl;

    hasCachedNeuralTts(streamText, voiceId).then((isSliceCached) => {
      if (!scriptTts.active || scriptTts.runId !== runId) return;
      if (isSliceCached) {
        fetchNeuralTtsBuffer(streamText, voiceId, ctrl ? ctrl.signal : undefined)
          .then(({ buffer, mimeType }) => {
            if (!scriptTts.active || scriptTts.runId !== runId) return;
            scriptTts.abortCtrl = null;
            scriptTts.loading = false;
            scriptTts.currentKey = firstItem.mapKey;
            syncScriptTtsUiInPlace(containerId);
            playWavBytesReliably(buffer, mimeType, runId, onSuffixProgress, () => {
              if (scriptTts.active && scriptTts.runId === runId) stopScriptTts(false, isSingle);
            }, () => {
              if (scriptTts.active && scriptTts.runId === runId) stopScriptTts();
            });
          })
          .catch(() => { if (scriptTts.active && scriptTts.runId === runId) stopScriptTts(); });
        return;
      }

      scriptTts.loading = true;
      syncScriptTtsUiInPlace(containerId);

      streamNeuralTtsRealtime({
        text: streamText,
        voiceId,
        runId,
        signal: ctrl ? ctrl.signal : undefined,
        cacheText: (targetIdx === 0 && !isSingle && !midWordStart) ? plan.fullText : streamText,
        onFirstAudio: () => {
          if (!scriptTts.active || scriptTts.runId !== runId) return;
          scriptTts.loading = false;
          scriptTts.currentKey = streamQueue[0].mapKey;
          syncScriptTtsUiInPlace(containerId);
        },
        onProgress: onSuffixProgress,
        onComplete: () => {
          if (!scriptTts.active || scriptTts.runId !== runId) return;
          scriptTts.abortCtrl = null;
          stopScriptTts(false, isSingle);
        },
        onError: (err) => {
          if (!scriptTts.active || scriptTts.runId !== runId) return;
          if (err && err.name === 'AbortError') return;
          scriptTts.abortCtrl = null;
          stopScriptTts();
          if (err && err.status === 429) {
            showToast('AI voice quota reached — try again later or switch voice to Device');
          } else {
            showToast('Could not play AI voice — tap Play to retry');
          }
        }
      });
    });
  };

  // Mid-sentence word click (e.g. clicking "would" mid-sentence): play/stream the exact word-accurate substring!
  if (midWordStart) {
    playExactSliceOrStream();
    return;
  }

  // Sentence-start click with instant in-memory full-story hit: play synchronously with ZERO delay!
  if (ttsBufferCache.has(storyAudioKey)) {
    const cached = ttsBufferCache.get(storyAudioKey);
    launchFromBuffer(cached.buffer, cached.mimeType);
    return;
  }

  // Check persistent Cache API first; if uncached, stream real-time PCM so audio begins in ~1.5-2s!
  hasCachedNeuralTts(plan.fullText, voiceId).then((isFullCached) => {
    if (!scriptTts.active || scriptTts.runId !== runId) return;
    if (isFullCached) {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      scriptTts.abortCtrl = ctrl;
      fetchNeuralTtsBuffer(plan.fullText, voiceId, ctrl ? ctrl.signal : undefined)
        .then(({ buffer, mimeType }) => {
          if (!scriptTts.active || scriptTts.runId !== runId) return;
          scriptTts.abortCtrl = null;
          launchFromBuffer(buffer, mimeType);
        })
        .catch(() => {
          if (!scriptTts.active || scriptTts.runId !== runId) return;
          stopScriptTts();
        });
      return;
    }
    playExactSliceOrStream();
  });
}

function resolveClickedWordOffset(sentEl, event) {
  if (!sentEl || !event) return 0;
  const direct = event.target && event.target.closest ? event.target.closest('.tts-word') : null;
  if (direct && sentEl.contains(direct)) {
    return Math.max(0, Number(direct.dataset.wordOff) || 0);
  }
  const words = sentEl.querySelectorAll('.tts-word');
  if (!words.length || typeof event.clientX !== 'number' || typeof event.clientY !== 'number') return 0;
  let bestOff = 0;
  let bestDist = Infinity;
  for (const w of words) {
    const r = w.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    const dy = event.clientY < r.top ? (r.top - event.clientY) : (event.clientY > r.bottom ? (event.clientY - r.bottom) : 0);
    const dx = event.clientX < r.left ? (r.left - event.clientX) : (event.clientX > r.right ? (event.clientX - r.right) : 0);
    // Heavily weight vertical line distance so taps snap to the exact line touched
    const dist = dy * 20 + dx;
    if (dist < bestDist) {
      bestDist = dist;
      bestOff = Math.max(0, Number(w.dataset.wordOff) || 0);
    }
  }
  return bestOff;
}

function renderWordClickableText(text, activeWordOff = -1) {
  const src = String(text || '');
  let html = '';
  let off = 0;
  const parts = src.split(/(\s+|—|--)/);
  for (const part of parts) {
    if (!part) continue;
    if (/^(?:\s+|—|--)$/.test(part)) {
      html += escapeHtml(part);
    } else {
      const isStart = activeWordOff > 0 && off === activeWordOff;
      html += '<span class="tts-word' + (isStart ? ' tts-word-start' : '') + '" data-word-off="' + off + '">' + escapeHtml(part) + '</span>';
    }
    off += part.length;
  }
  return html;
}

function startScriptTts(story, startKey, containerId, forceSingle = null, startCharOffset = 0) {
  primeTtsAudioOnGesture();
  stopAllMicrophones(true);
  document.querySelectorAll('audio').forEach(a => { try { if (!a.paused) a.pause(); } catch (e) {} });
  const single = forceSingle !== null ? forceSingle : (Boolean(startKey) && state.ttsShadowMode);
  const plan = buildWholeStoryAudioPlan(story);
  if (!plan.queue.length) {
    showToast('No script text to play');
    return;
  }
  let startIdx = 0;
  if (startKey) {
    const found = plan.queue.findIndex(item => item.mapKey === startKey);
    if (found !== -1) startIdx = found;
  }
  const targetItem = plan.queue[startIdx];
  let charOff = Math.max(0, Math.floor(Number(startCharOffset) || 0));
  if (!targetItem || charOff >= targetItem.text.length || !targetItem.text.slice(charOff).trim()) {
    charOff = 0;
  }

  // Ignore accidental double-tap on the exact same word while its stream is connecting (~1.5s)
  if (scriptTts.active && scriptTts.loading && scriptTts.storyId === story.id && scriptTts.containerId === containerId && scriptTts.currentKey === targetItem.mapKey && scriptTts.startCharOffset === charOff) {
    return;
  }

  if (scriptTts.active && !scriptTts.loading && scriptTts.storyId === story.id && scriptTts.containerId === containerId && startKey && scriptTts.currentKey === startKey && scriptTts.startCharOffset === charOff && !single) {
    stopScriptTts();
    return;
  }

  const useDevice = state.ttsVoice === 'device' || (typeof navigator !== 'undefined' && navigator.onLine === false);
  const wasBusy = Boolean(scriptTts.active || ('speechSynthesis' in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)));
  stopScriptTts(true);
  const runId = ++scriptTts.runId;
  scriptTts.active = true;
  scriptTts.storyId = story.id;
  scriptTts.containerId = containerId;
  scriptTts.singleSentence = single;
  scriptTts.queue = plan.queue;
  scriptTts.index = startIdx;
  scriptTts.currentKey = targetItem.mapKey;
  scriptTts.startSentKey = targetItem.mapKey;
  scriptTts.startCharOffset = charOff;
  syncScriptTtsUiInPlace(containerId);

  if (useDevice) {
    if (wasBusy) {
      scriptTts.deferTimer = setTimeout(() => {
        scriptTts.deferTimer = null;
        speakDeviceQueueItem(runId);
      }, 65);
    } else {
      speakDeviceQueueItem(runId);
    }
  } else {
    playFullStoryNeural(story, plan, startIdx, containerId, single, runId, charOff);
  }
}

// ==================== DISTRACTION-FREE SCRIPT RENDERER ====================
function renderAnnotatedScriptHtml(story, options = {}) {
  const {
    focusLp = null,
    showLines = true,
    focusMode = 'active',
    editMode = false,
    allowEdit = false,
    containerId = 'ws-panel-script'
  } = options;
  const lps = story.lps || [];
  const { parsed, assigned } = computeStoryScriptLpTags(story);
  const secMeta = [
    { key: 'open', label: 'Opening · 10s' },
    { key: 'st', label: 'Situation & Task · 20s' },
    { key: 'action', label: 'Actions · 60s' },
    { key: 'result', label: 'Result & Closing · 20s' }
  ];
  const isPlayingHere = scriptTts.active && scriptTts.containerId === containerId && scriptTts.storyId === story.id;
  const hasManualOverrides = story.scriptLpMap && Object.keys(story.scriptLpMap).length > 0;

  const voiceMeta = getTtsVoiceMeta(state.ttsVoice);
  const usingLocalTts = typeof isLocalNeuralTtsPreferred === 'function' && isLocalNeuralTtsPreferred();
  const voiceBtnLabel = voiceMeta.id === 'device'
    ? 'Device'
    : (usingLocalTts ? ('Local · ' + voiceMeta.short) : ('Cloud · ' + voiceMeta.short));
  // Single sleek transport bar (Audio + Voice + Shadow Mode + Speed + LP Underline Toggle + Copy)
  const toolbarHtml = `
    <div class="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style="border-color: var(--border);">
      <div class="flex flex-wrap items-center gap-1.5">
        ${editMode ? '' : `<button type="button" data-script-tts-toggle class="${isPlayingHere ? 'btn-primary' : 'btn-ghost'} h-9 rounded-lg px-3 text-xs font-semibold transition">${isPlayingHere ? (scriptTts.loading ? 'Loading…' : 'Stop') : 'Play'}</button>`}
        ${editMode ? '' : `<button type="button" data-script-tts-voice class="btn-ghost h-9 rounded-lg px-2.5 text-xs font-semibold transition" title="Switch natural AI voice (${escapeHtml(voiceMeta.label)})">${escapeHtml(voiceBtnLabel)}</button>`}
        ${editMode ? '' : `<button type="button" data-script-tts-shadow class="${state.ttsShadowMode ? 'btn-primary' : 'btn-ghost'} h-9 rounded-lg px-2.5 text-xs font-semibold transition" title="1-Sentence Shadow mode: tap any sentence to play just that sentence">${state.ttsShadowMode ? '1-Sent' : 'Flow'}</button>`}
        ${editMode ? '' : `<button type="button" data-script-tts-rate class="btn-ghost tabular h-9 rounded-lg px-2.5 text-xs font-semibold" title="Playback speed">${state.ttsRate.toFixed(2).replace(/0$/, '')}x</button>`}
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" data-script-toggle-lines class="btn-ghost h-9 rounded-lg px-2.5 text-xs font-semibold">${showLines ? (focusMode === 'all' ? 'LP: All' : 'LP: Active') : 'LP: Off'}</button>
        ${allowEdit && showLines ? `<button type="button" data-script-toggle-edit class="${editMode ? 'btn-primary' : 'btn-ghost'} h-9 rounded-lg px-2.5 text-xs font-semibold">${editMode ? 'Done' : 'Tag Lines'}</button>` : ''}
        ${allowEdit && editMode && hasManualOverrides ? `<button type="button" data-script-reset-lines class="btn-ghost h-9 rounded-lg px-2.5 text-xs font-semibold">Reset</button>` : ''}
        ${allowEdit && !editMode ? `<button type="button" data-script-copy class="btn-ghost h-9 rounded-lg px-2.5 text-xs font-semibold">Copy</button>` : ''}
      </div>
    </div>
  `;

  const legendHtml = showLines && lps.length > 0 ? `
    <div class="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
      ${lps.map(item => {
        const col = getStoryLpColor(story, item.lp);
        const shortName = (LP_GUIDE[item.lp] && LP_GUIDE[item.lp].short) || item.lp;
        const isFocus = focusMode === 'active' && focusLp === item.lp;
        const isDim = focusMode === 'active' && focusLp && focusLp !== item.lp;
        return `
          <button type="button" data-script-lp-chip="${escapeHtml(item.lp)}" class="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition ${isFocus ? 'pillar-' + col + '-chip' : 'btn-ghost'}" style="opacity: ${isDim ? '0.52' : '1'};">
            <span class="pillar-${col}-dot h-1.5 w-1.5 rounded-full"></span>
            <span>${escapeHtml(shortName)}</span>
          </button>
        `;
      }).join('')}
      <span class="ml-auto hidden shrink-0 text-[11px] ink-muted sm:inline">${editMode ? 'Tap any sentence to tag' : (state.ttsShadowMode ? 'Tap any word to shadow' : 'Tap any word to play from here')}</span>
    </div>
  ` : '';

  const bodyHtml = secMeta.map(sec => {
    const sents = parsed[sec.key] || [];
    const sentHtml = sents.map((sent, idx) => {
      if (!sent.text) return escapeHtml(sent.trail).replace(/\n/g, '<br>');
      const mapKey = sec.key + ':' + idx;
      const lp = assigned[mapKey] || '';
      const col = lp ? getStoryLpColor(story, lp) : '';
      const shortName = lp ? ((LP_GUIDE[lp] && LP_GUIDE[lp].short) || lp) : '';
      const visibleLine = showLines && lp && (editMode || focusMode === 'all' || !focusLp || focusLp === lp);
      const isDim = visibleLine && !editMode && focusMode === 'all' && focusLp && focusLp !== lp;
      const isSpeaking = isPlayingHere && scriptTts.currentKey === mapKey;
      const classes = ['lp-sent'];
      if (visibleLine) {
        classes.push('lp-sent-marked', 'lp-u-' + col);
        if (isDim) classes.push('lp-sent-dim');
      }
      if (allowEdit && editMode && showLines) classes.push('lp-sent-editable');
      else classes.push('lp-sent-playable');
      if (isSpeaking) classes.push(scriptTts.loading ? 'lp-sent-loading' : 'lp-sent-speaking');

      // Zero inline pill clutter during calm reading: show pills ONLY when manually editing LP tags!
      const tagHtml = (editMode && visibleLine)
        ? `<span class="lp-inline-tag pillar-${col}-chip"><span class="pillar-${col}-dot h-1.5 w-1.5 rounded-full"></span>${escapeHtml(shortName)}</span>`
        : '';
      const isEditSpan = allowEdit && editMode && showLines;
      const dataAttr = isEditSpan
        ? ' data-edit-sent-key="' + escapeHtml(mapKey) + '"'
        : ' data-play-sent-key="' + escapeHtml(mapKey) + '"';
      const titleAttr = isEditSpan
        ? ' title="Tap to cycle LP tag"'
        : ' title="' + escapeHtml(lp ? lp + ' · Tap any word to play from here' : 'Tap any word to play from here') + '"';
      const activeWordOff = (isSpeaking && scriptTts.startCharOffset > 0 && scriptTts.currentKey === scriptTts.startSentKey)
        ? scriptTts.startCharOffset
        : -1;
      const innerSentHtml = isEditSpan
        ? escapeHtml(sent.text)
        : renderWordClickableText(sent.text, activeWordOff);
      return `<span class="${classes.join(' ')}" data-sent-key="${escapeHtml(mapKey)}"${dataAttr}${titleAttr}>${innerSentHtml}</span>${tagHtml}${escapeHtml(sent.trail).replace(/\n/g, '<br>')}`;
    }).join('');
    return `<div><div class="text-[11px] font-semibold uppercase tracking-wider ink-muted">${sec.label}</div><p class="mt-1">${sentHtml}</p></div>`;
  }).join('');

  return toolbarHtml + legendHtml + bodyHtml;
}
