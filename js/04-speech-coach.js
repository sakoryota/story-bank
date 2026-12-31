// Module 04: Resilient AI Speaking Coach (MediaRecorder Capture, /evaluate-speech Scoring, Retry & History).

// ==================== RESILIENT AI SPEAKING COACH (RECORD + RETRY + PERSISTED INSIGHTS) ====================
const speechCoach = {
  recording: false,
  starting: false,
  stopping: false,
  sessionId: 0,
  mode: null, // 'drawer' | 'drill' | 'tmay'
  storyId: null,
  targetLp: '',
  question: '',
  recorder: null,
  stream: null,
  chunks: [],
  mimeType: 'audio/mp4',
  startMs: 0,
  elapsedSec: 0,
  timerId: null,
  evaluatingByKey: {},
  lastResultByKey: {},
  retryByKey: {}, // retains { blob, mimeType, durationSec, mode, storyId, targetLp, question, audioUrl } on failure!
  errorByKey: {}
};

function validateWorkerOrigin(raw) {
  const value = String(raw || '').trim().replace(/\/+$/, '');
  if (!value) return '';
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) {
      return null;
    }
    return parsed.origin;
  } catch (e) {
    return null;
  }
}

function getWorkerUrlOrDefault() {
  try {
    const stored = localStorage.getItem(AI_WORKER_URL_KEY);
    if (stored) {
      const valid = validateWorkerOrigin(stored);
      if (valid) return valid;
    }
    return DEFAULT_AI_WORKER_URL;
  } catch (e) {
    return DEFAULT_AI_WORKER_URL;
  }
}

function pickRecorderMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac', 'audio/ogg;codecs=opus'];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(mime)) return mime;
    } catch (e) {}
  }
  return '';
}

function normalizeRecordedMime(rawMime) {
  const base = String(rawMime || '').split(';')[0].trim().toLowerCase();
  if (base === 'video/mp4' || base === 'audio/x-m4a' || base === 'audio/m4a') return 'audio/mp4';
  if (base === 'video/webm') return 'audio/webm';
  if (base === 'audio/mp3') return 'audio/mpeg';
  return base || 'audio/mp4';
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const str = String(reader.result || '');
      const comma = str.indexOf(',');
      resolve(comma !== -1 ? str.slice(comma + 1) : str);
    };
    reader.onerror = () => reject(new Error('Could not read audio recording.'));
    reader.readAsDataURL(blob);
  });
}

function cleanupRecorderStream() {
  if (speechCoach.timerId) { clearInterval(speechCoach.timerId); speechCoach.timerId = null; }
  if (speechCoach.micHandle) {
    try { speechCoach.micHandle.cleanup(); } catch (e) {}
    speechCoach.micHandle = null;
  }
  if (speechCoach.stream) {
    speechCoach.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
    speechCoach.stream = null;
  }
  speechCoach.recorder = null;
  speechCoach.recording = false;
  speechCoach.starting = false;
  speechCoach.stopping = false;
}

function revokeAllSpeechAudioUrls() {
  Object.values(speechCoach.lastResultByKey).forEach(entry => {
    if (entry && entry.audioUrl) { try { URL.revokeObjectURL(entry.audioUrl); } catch (e) {} entry.audioUrl = null; }
  });
  Object.values(speechCoach.retryByKey).forEach(entry => {
    if (entry && entry.audioUrl) { try { URL.revokeObjectURL(entry.audioUrl); } catch (e) {} entry.audioUrl = null; }
  });
}

function abortAllSpeechEvaluations() {
  Object.keys(speechCoach.evaluatingByKey).forEach(key => {
    const entry = speechCoach.evaluatingByKey[key];
    if (entry && entry.controller) { try { entry.controller.abort(); } catch (e) {} }
    delete speechCoach.evaluatingByKey[key];
  });
}

function updateRecordingTimerOnly() {
  const sec = speechCoach.elapsedSec;
  const clock = formatClock(sec);
  const drillTimer = document.getElementById('drill-rec-timer');
  if (drillTimer && speechCoach.mode === 'drill') drillTimer.textContent = clock;
  const drawerTimer = document.getElementById('drawer-rec-timer');
  if (drawerTimer && speechCoach.mode === 'drawer') {
    drawerTimer.textContent = clock;
    const fill = document.getElementById('drawer-pacer-fill');
    const phase = document.getElementById('drawer-pacer-phase');
    if (fill) {
      fill.style.width = Math.min(100, (sec / 120) * 100) + '%';
      fill.classList.toggle('pacer-overtime', sec > 120);
    }
    if (phase) {
      phase.textContent = sec < 25 ? 'S/T (0–25s)' : sec < 95 ? 'Action "I" (25–95s)' : sec <= 120 ? 'Result (95–120s)' : 'Over 2:00 — wrap up';
    }
  }
  document.querySelectorAll('[data-coach-timer]').forEach(el => { el.textContent = clock; });
}

function syncRecordingBarsAndPanels() {
  const drillBar = document.getElementById('drill-recording-bar');
  const showDrillRec = speechCoach.recording && speechCoach.mode === 'drill';
  if (drillBar) {
    drillBar.classList.toggle('hidden', !showDrillRec);
    drillBar.classList.toggle('flex', showDrillRec);
  }
  const pacerPauseBtn = document.getElementById('pacer-pause-btn');
  const pacerResetBtn = document.getElementById('pacer-reset-btn');
  if (pacerPauseBtn) pacerPauseBtn.classList.toggle('hidden', showDrillRec);
  if (pacerResetBtn) pacerResetBtn.classList.toggle('hidden', showDrillRec);

  // Drawer sticky bottom practice dock state
  const recInDrawer = speechCoach.recording && speechCoach.mode === 'drawer' && state.drawerStoryId === speechCoach.storyId;
  const evalInDrawer = state.drawerStoryId && Boolean(speechCoach.evaluatingByKey['drawer:' + state.drawerStoryId]);
  const dockPacer = document.getElementById('drawer-dock-pacer');
  const dockListen = document.getElementById('dock-listen-btn');
  const dockAi = document.getElementById('dock-ai-btn');
  const dockCancel = document.getElementById('drawer-rec-cancel-btn');
  const dockMain = document.getElementById('drawer-rec-main-btn');
  const dockLbl = document.getElementById('drawer-rec-main-label');
  if (dockPacer) dockPacer.classList.toggle('hidden', !recInDrawer);
  if (dockListen) dockListen.classList.toggle('hidden', recInDrawer);
  if (dockAi) dockAi.classList.toggle('hidden', recInDrawer);
  if (dockCancel) dockCancel.classList.toggle('hidden', !recInDrawer);
  if (dockMain) dockMain.disabled = Boolean(evalInDrawer || speechCoach.starting);
  if (dockLbl) {
    dockLbl.textContent = recInDrawer ? 'Stop & Score' : (evalInDrawer ? 'Scoring…' : (speechCoach.starting ? 'Mic…' : 'Record & Score'));
  }

  updateRecordingTimerOnly();
  if (state.drawerStoryId && state.drawerTab === 'memorize') renderDrawerSpeechCoach();
  if (state.view === 'practice' && state.practiceMode === 'drill' && state.drillPhase === 'reveal') renderDrillSpeechCoach();
  if (state.view === 'practice' && state.practiceMode === 'tmay') renderTmaySpeechCoach();
}

async function startSpeechRecording(mode, story, targetLp, question = '') {
  if (speechCoach.starting || speechCoach.stopping) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
    showToast('Microphone recording is unavailable in this browser');
    return;
  }
  stopAllAudioOutput();
  stopAllMicrophones(true);

  const storyId = story ? story.id : 'TMAY';
  const key = mode + ':' + storyId;
  const mySession = ++speechCoach.sessionId;
  speechCoach.starting = true;
  speechCoach.errorByKey[key] = '';
  syncRecordingBarsAndPanels();

  try {
    let micHandle = null;
    let stream;
    if (typeof acquireStudioMicStream === 'function') {
      micHandle = await acquireStudioMicStream({ enableRnnoise: state.rnnoiseOn !== false });
      stream = micHandle.stream;
    } else {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    }
    const appLocked = document.getElementById('app-shell').classList.contains('hidden');
    const drawerMismatch = mode === 'drawer' && state.drawerStoryId !== storyId;
    const drillMismatch = mode === 'drill' && (state.view !== 'practice' || state.practiceMode !== 'drill');
    const tmayMismatch = mode === 'tmay' && (state.view !== 'practice' || state.practiceMode !== 'tmay');
    if (mySession !== speechCoach.sessionId || appLocked || drawerMismatch || drillMismatch || tmayMismatch) {
      if (micHandle) micHandle.cleanup();
      else stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      speechCoach.starting = false;
      syncRecordingBarsAndPanels();
      return;
    }

    const preferredMime = pickRecorderMimeType();
    const isMp4 = preferredMime.startsWith('audio/mp4') || preferredMime.startsWith('audio/aac');
    let recorder;
    try {
      const opts = preferredMime
        ? { mimeType: preferredMime, audioBitsPerSecond: isMp4 ? 48000 : 32000 }
        : { audioBitsPerSecond: 32000 };
      recorder = new MediaRecorder(stream, opts);
    } catch (err) {
      recorder = preferredMime ? new MediaRecorder(stream, { mimeType: preferredMime }) : new MediaRecorder(stream);
    }

    const audioTrack = stream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.onended = () => {
        if (speechCoach.recording && mySession === speechCoach.sessionId) {
          stopAndEvaluateRecording();
        }
      };
    }

    speechCoach.micHandle = micHandle;
    speechCoach.stream = stream;
    speechCoach.recorder = recorder;
    speechCoach.chunks = [];
    speechCoach.mimeType = recorder.mimeType || preferredMime || '';
    speechCoach.mode = mode;
    speechCoach.storyId = storyId;
    speechCoach.targetLp = targetLp || (story && story.lps && story.lps[0] ? story.lps[0].lp : 'Tell Me About Yourself');
    speechCoach.question = question || '';
    speechCoach.startMs = Date.now();
    speechCoach.elapsedSec = 0;
    speechCoach.starting = false;
    speechCoach.recording = true;

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) speechCoach.chunks.push(ev.data);
    };
    recorder.start();

    if (mode === 'drill') {
      if (state.drillPhase !== 'reveal') {
        state.drillPhase = 'speak';
        state.pacerElapsed = 0;
        startPacer();
        renderDrill();
      } else {
        state.pacerElapsed = 0;
        startPacer();
      }
    }

    speechCoach.timerId = setInterval(() => {
      if (!speechCoach.recording || mySession !== speechCoach.sessionId) return;
      speechCoach.elapsedSec = Math.floor((Date.now() - speechCoach.startMs) / 1000);
      if (speechCoach.elapsedSec >= 180) {
        stopAndEvaluateRecording();
        return;
      }
      updateRecordingTimerOnly();
    }, 500);
    syncRecordingBarsAndPanels();
  } catch (err) {
    cleanupRecorderStream();
    const msg = err && err.name === 'NotAllowedError'
      ? 'Microphone permission denied. Allow microphone access in browser settings.'
      : 'Could not start recording: ' + (err && err.message ? err.message : 'Unknown error');
    speechCoach.errorByKey[key] = msg;
    showToast('Check microphone permission');
    syncRecordingBarsAndPanels();
  }
}

function cancelSpeechRecording(silent = false) {
  speechCoach.sessionId += 1;
  const rec = speechCoach.recorder;
  const mode = speechCoach.mode;
  speechCoach.chunks = [];
  if (rec) {
    rec.onstop = null;
    if (rec.state !== 'inactive') {
      try { rec.stop(); } catch (e) {}
    }
  }
  cleanupRecorderStream();
  if (mode === 'drill' && state.view === 'practice' && state.practiceMode === 'drill' && state.drillPhase === 'speak') {
    stopPacer();
    state.drillPhase = 'prompt';
    state.drillPeekSpine = false;
    state.pacerElapsed = 0;
    renderDrill();
  }
  syncRecordingBarsAndPanels();
  if (!silent) showToast('Recording cancelled');
}

function clearSpeechRetry(key) {
  const prev = speechCoach.retryByKey[key];
  if (prev && prev.audioUrl) {
    const usedInResult = speechCoach.lastResultByKey[key] && speechCoach.lastResultByKey[key].audioUrl === prev.audioUrl;
    if (!usedInResult) { try { URL.revokeObjectURL(prev.audioUrl); } catch (e) {} }
  }
  delete speechCoach.retryByKey[key];
}

function stopAndEvaluateRecording() {
  if (!speechCoach.recording || speechCoach.stopping || !speechCoach.recorder) return;
  speechCoach.stopping = true;
  speechCoach.recording = false;
  if (speechCoach.timerId) { clearInterval(speechCoach.timerId); speechCoach.timerId = null; }

  const mySession = speechCoach.sessionId;
  const rec = speechCoach.recorder;
  const mode = speechCoach.mode;
  const storyId = speechCoach.storyId;
  const targetLp = speechCoach.targetLp;
  const question = speechCoach.question;
  const durationSec = Math.max(1, Math.round((Date.now() - speechCoach.startMs) / 1000));
  const fallbackMime = speechCoach.mimeType;

  rec.onstop = async () => {
    const chunks = speechCoach.chunks.slice();
    speechCoach.chunks = [];
    cleanupRecorderStream();
    if (mySession !== speechCoach.sessionId) return;

    const detectedMime = normalizeRecordedMime(
      (chunks.find(c => c && c.type) || {}).type || rec.mimeType || fallbackMime
    );
    const blob = new Blob(chunks, { type: detectedMime });
    const key = mode + ':' + storyId;

    if (mode === 'drill') {
      stopPacer();
      state.drillPhase = 'reveal';
      state.drillPeekSpine = false;
      renderDrill();
    } else if (mode === 'drawer') {
      state.drawerWorkspace = 'coach';
      renderDrawerWorkspaceTabs();
    }

    if (!blob.size || blob.size < 1024 || durationSec < 2) {
      clearSpeechRetry(key);
      speechCoach.errorByKey[key] = 'Recording was too short (<2s) or empty. Speak for at least a few seconds and try again.';
      syncRecordingBarsAndPanels();
      return;
    }
    if (blob.size > 3300000) {
      clearSpeechRetry(key);
      const oversizedUrl = URL.createObjectURL(blob);
      speechCoach.retryByKey[key] = { blob, mimeType: detectedMime, durationSec, mode, storyId, targetLp, question, audioUrl: oversizedUrl, oversized: true };
      speechCoach.errorByKey[key] = 'Recording exceeded 3.3 MB (~2.5 min limit). You can still replay your take below, then record a tighter answer.';
      syncRecordingBarsAndPanels();
      return;
    }

    const audioUrl = URL.createObjectURL(blob);
    await runSpeechEvaluation(blob, detectedMime, durationSec, mode, storyId, targetLp, question, audioUrl);
  };

  try {
    rec.stop();
  } catch (e) {
    cleanupRecorderStream();
    syncRecordingBarsAndPanels();
  }
}

function buildEvalStoryPayload(mode, storyId, targetLp) {
  if (mode === 'tmay') {
    const beats = state.tmay[state.tmayVersion] || [];
    return {
      title: 'Tell Me About Yourself (' + state.tmayVersion + ')',
      metric: '100-115s executive intro',
      beats: beats.map(b => b.tag),
      angle: null,
      script: {
        open: beats[0] ? beats[0].text : '',
        st: beats[1] ? beats[1].text : '',
        action: beats[2] ? beats[2].text : '',
        result: beats[3] ? beats[3].text : ''
      }
    };
  }
  const story = getStoryById(storyId);
  if (!story) return null;
  const angleObj = (story.lps || []).find(x => x.lp === targetLp) || (story.lps && story.lps[0]) || null;
  return {
    title: story.title,
    metric: story.metric,
    beats: story.beats,
    angle: angleObj ? { lp: angleObj.lp, jp: angleObj.jp, leadEn: angleObj.leadEn, closeEn: angleObj.closeEn } : null,
    script: story.script
  };
}

async function runSpeechEvaluation(blob, mimeType, durationSec, mode, storyId, targetLp, question, audioUrl) {
  const key = mode + ':' + storyId;
  const storyPayload = buildEvalStoryPayload(mode, storyId, targetLp);
  if (!storyPayload) {
    try { URL.revokeObjectURL(audioUrl); } catch (e) {}
    return;
  }

  if (speechCoach.evaluatingByKey[key] && speechCoach.evaluatingByKey[key].controller) {
    try { speechCoach.evaluatingByKey[key].controller.abort(); } catch (e) {}
  }
  const controller = new AbortController();
  const timeoutId = setTimeout(() => { try { controller.abort(); } catch (e) {} }, 45000);
  const reqId = Date.now() + '-' + Math.random();
  speechCoach.evaluatingByKey[key] = { reqId, controller };
  speechCoach.errorByKey[key] = '';
  // Retain blob & audioUrl for 1-click retry if evaluation fails
  const prevRetry = speechCoach.retryByKey[key];
  if (prevRetry && prevRetry.audioUrl && prevRetry.audioUrl !== audioUrl) {
    const usedInResult = speechCoach.lastResultByKey[key] && speechCoach.lastResultByKey[key].audioUrl === prevRetry.audioUrl;
    if (!usedInResult) { try { URL.revokeObjectURL(prevRetry.audioUrl); } catch (e) {} }
  }
  speechCoach.retryByKey[key] = { blob, mimeType, durationSec, mode, storyId, targetLp, question, audioUrl };
  syncRecordingBarsAndPanels();

  try {
    const audioBase64 = await blobToBase64(blob);
    if (audioBase64.length > 4400000) {
      throw new Error('Audio exceeds size limit (~2.5 min max).');
    }
    const workerUrl = getWorkerUrlOrDefault();
    const response = await fetch(workerUrl + '/evaluate-speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        audioBase64,
        mimeType,
        durationSec,
        targetLp,
        question,
        langMode: state.langMode,
        story: storyPayload
      })
    });
    if (!speechCoach.evaluatingByKey[key] || speechCoach.evaluatingByKey[key].reqId !== reqId) return;

    const rawText = await response.text();
    let result = null;
    try { result = rawText ? JSON.parse(rawText) : null; } catch (e) {}
    if (!response.ok) {
      const detail = result && result.error && result.error.message ? result.error.message : 'HTTP ' + response.status;
      throw new Error(detail);
    }
    if (!result || typeof result.text !== 'string') {
      throw new Error('Empty evaluation payload from AI Worker.');
    }
    const parsed = JSON.parse(result.text);
    if (typeof parsed.totalScore !== 'number' || !parsed.scores) {
      throw new Error('Unexpected evaluation format.');
    }

    const story = mode === 'tmay' ? null : getStoryById(storyId);
    let prevScore = null;
    if (story) {
      const prevHistory = Array.isArray(story.practiceHistory) ? story.practiceHistory : [];
      prevScore = prevHistory.length ? prevHistory[prevHistory.length - 1].totalScore : null;
      const topFix = Array.isArray(parsed.pronunciationFixes) && parsed.pronunciationFixes[0]
        ? parsed.pronunciationFixes[0].phrase + ': ' + (parsed.pronunciationFixes[0].tip || parsed.pronunciationFixes[0].issue)
        : '';
      const record = {
        ts: Date.now(),
        lp: targetLp,
        durationSec,
        totalScore: Math.max(0, Math.min(100, Math.round(parsed.totalScore))),
        verdict: parsed.verdict || '',
        scores: parsed.scores,
        nextAction: String(parsed.nextAction || '').slice(0, 240),
        topFix: topFix.slice(0, 180)
      };
      if (!Array.isArray(story.practiceHistory)) story.practiceHistory = [];
      story.practiceHistory.push(record);
      if (story.practiceHistory.length > 15) story.practiceHistory = story.practiceHistory.slice(-15);
      savePersisted();
    }

    const prevEntry = speechCoach.lastResultByKey[key];
    if (prevEntry && prevEntry.audioUrl && prevEntry.audioUrl !== audioUrl) {
      try { URL.revokeObjectURL(prevEntry.audioUrl); } catch (e) {}
    }
    speechCoach.lastResultByKey[key] = {
      evalData: parsed,
      durationSec,
      targetLp,
      prevScore,
      audioUrl
    };
    delete speechCoach.retryByKey[key];
    const scoreRounded = Math.round(parsed.totalScore);
    if (typeof awardCastlePractice === 'function') {
      awardCastlePractice('speech_coach', { storyId: story ? story.id : '', storyTitle: story ? story.title : 'TMAY', score: scoreRounded, best: story && story.practiceHistory && story.practiceHistory.length > 1 ? Math.max(...story.practiceHistory.slice(0, -1).map(h => h.totalScore)) : undefined });
    }
    showToast('Scored: ' + scoreRounded + ' / 100');
  } catch (err) {
    if (!speechCoach.evaluatingByKey[key] || speechCoach.evaluatingByKey[key].reqId !== reqId) return;
    const isAbort = err && err.name === 'AbortError';
    speechCoach.errorByKey[key] = isAbort
      ? 'Scoring timed out. Your audio is preserved — tap Retry below.'
      : 'Scoring failed: ' + (err && err.message ? err.message : 'Check connection') + ' (Your audio is saved — tap Retry.)';
  } finally {
    clearTimeout(timeoutId);
    if (speechCoach.evaluatingByKey[key] && speechCoach.evaluatingByKey[key].reqId === reqId) {
      delete speechCoach.evaluatingByKey[key];
      syncRecordingBarsAndPanels();
    }
  }
}

function retryFailedEvaluation(key) {
  const retry = speechCoach.retryByKey[key];
  if (!retry) return;
  runSpeechEvaluation(retry.blob, retry.mimeType, retry.durationSec, retry.mode, retry.storyId, retry.targetLp, retry.question, retry.audioUrl);
}

function renderSpeechCoachInto(containerId, story, mode, targetLp) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const storyId = story ? story.id : 'TMAY';
  const key = mode + ':' + storyId;
  const isRecHere = speechCoach.recording && speechCoach.mode === mode && speechCoach.storyId === storyId;
  const isEvalHere = Boolean(speechCoach.evaluatingByKey[key]);
  const last = speechCoach.lastResultByKey[key];
  const retryEntry = speechCoach.retryByKey[key];
  const errMsg = speechCoach.errorByKey[key];
  const history = story && Array.isArray(story.practiceHistory) ? story.practiceHistory : [];
  const bestScore = history.length ? Math.max(...history.map(h => h.totalScore)) : null;
  const lastSaved = history.length ? history[history.length - 1] : null;
  const meta = story ? getClusterMeta(story.cluster) : CLUSTERS[1];

  const scoreBarRow = (label, val) => {
    const n = Math.max(0, Math.min(20, Math.round(Number(val) || 0)));
    const pct = Math.round((n / 20) * 100);
    return `
      <div class="space-y-1">
        <div class="flex items-center justify-between text-xs">
          <span class="ink-secondary">${escapeHtml(label)}</span>
          <span class="tabular font-semibold ink-primary">${n}/20</span>
        </div>
        <div class="h-1.5 w-full overflow-hidden rounded-full" style="background-color: var(--pacer-track);">
          <div class="h-full rounded-full" style="width: ${pct}%; background-color: var(--p-${meta.color}-bar);"></div>
        </div>
      </div>
    `;
  };

  const headerHtml = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-bold uppercase tracking-wider ink-muted">AI Speaking Coach</span>
          ${bestScore !== null ? `<span class="pillar-${meta.color}-chip tabular rounded-full border px-2 py-0.5 text-[11px] font-semibold">Best ${bestScore} · ${history.length} takes</span>` : ''}
        </div>
        <p class="mt-0.5 text-xs ink-secondary">Direct audio scoring for <strong>${escapeHtml(targetLp || 'Behavioral Answer')}</strong> (pronunciation, STAR, pacing, "I" ownership).</p>
      </div>
      <div class="flex items-center gap-1.5">
        ${isRecHere ? `
          <span class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold ink-primary"><span class="rec-dot"></span><span data-coach-timer class="tabular">${formatClock(speechCoach.elapsedSec)}</span></span>
          <button type="button" data-coach-cancel class="btn-ghost h-9 rounded-xl px-3 text-xs font-semibold">Cancel</button>
          <button type="button" data-coach-stop class="btn-primary h-9 rounded-xl px-3.5 text-xs font-semibold">Stop &amp; Score</button>
        ` : `
          <button type="button" data-coach-start="${mode}" class="btn-primary h-9 rounded-xl px-3.5 text-xs font-semibold transition" ${(isEvalHere || speechCoach.starting) ? 'disabled' : ''}>${isEvalHere ? 'Scoring…' : (speechCoach.starting ? 'Mic…' : 'Record & Score')}</button>
        `}
      </div>
    </div>
  `;

  const statusHtml = isEvalHere
    ? `<div class="surface rounded-xl border px-3.5 py-3 text-xs ink-secondary">Analyzing your recording (pronunciation, LP alignment, STAR structure)…</div>`
    : (errMsg ? `
        <div class="space-y-2 rounded-xl border px-3.5 py-3 text-xs" style="border-color: var(--p-terra-border); background-color: var(--p-terra-bg); color: var(--p-terra-ink);">
          <div class="font-medium">${escapeHtml(errMsg)}</div>
          ${retryEntry ? `
            <div class="flex flex-wrap items-center gap-2 pt-1">
              ${retryEntry.audioUrl ? `<audio controls src="${retryEntry.audioUrl}" class="w-full sm:w-56"></audio>` : ''}
              ${retryEntry.oversized ? '' : `<button type="button" data-coach-retry="${escapeHtml(key)}" class="btn-primary h-9 rounded-lg px-3.5 text-xs font-semibold">Retry Scoring</button>`}
            </div>
          ` : ''}
        </div>
      ` : '');

  let resultHtml = '';
  if (last && last.evalData) {
    const ev = last.evalData;
    const sc = ev.scores || {};
    const delta = last.prevScore !== null ? Math.round(ev.totalScore) - last.prevScore : null;
    const deltaHtml = delta !== null
      ? `<span class="tabular ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold" style="background-color: var(--bg-subtle); color: ${delta >= 0 ? 'var(--ready)' : 'var(--p-terra-ink)'};">${delta >= 0 ? '+' : ''}${delta}</span>`
      : '';
    const fixes = Array.isArray(ev.pronunciationFixes) ? ev.pronunciationFixes.filter(f => f && f.phrase) : [];
    const goods = Array.isArray(ev.goodPoints) ? ev.goodPoints.filter(Boolean) : [];
    const gaps = Array.isArray(ev.contentGaps) ? ev.contentGaps.filter(Boolean) : [];

    resultHtml = `
      <div class="surface space-y-4 rounded-xl border p-4">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style="border-color: var(--border);">
          <div>
            <div class="flex items-baseline gap-1.5">
              <span class="tabular text-2xl font-bold ink-primary">${Math.round(ev.totalScore)}</span>
              <span class="tabular text-xs font-semibold ink-muted">/ 100</span>
              ${deltaHtml}
            </div>
            <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
              <span class="pillar-${meta.color}-chip rounded-full border px-2 py-0.5 text-[11px] font-semibold">${escapeHtml(ev.verdict || 'Evaluated')}</span>
              <span class="ink-muted">· ${escapeHtml(last.targetLp)} · ${formatClock(last.durationSec)}</span>
            </div>
          </div>
          <div class="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            ${last.audioUrl ? `<audio controls src="${last.audioUrl}" class="w-full sm:w-60"></audio>` : ''}
            ${story ? `<button type="button" data-coach-play-model="${escapeHtml(story.id)}" class="btn-ghost h-9 shrink-0 rounded-lg px-3 text-xs font-semibold" title="Play model English script for comparison">▶ Model</button>` : ''}
          </div>
        </div>

        <p class="text-xs leading-relaxed ink-primary">${escapeHtml(ev.summaryJa || '')}</p>

        ${ev.nextAction ? `
          <div class="pillar-${meta.color}-chip rounded-xl border px-3.5 py-2.5 text-xs">
            <div class="text-[11px] font-bold uppercase tracking-wider opacity-80">Next-Try Focus</div>
            <p class="mt-0.5 font-medium ink-primary">${escapeHtml(ev.nextAction)}</p>
          </div>
        ` : ''}

        ${ev.iOwnershipNote ? `
          <div class="surface-subtle rounded-xl border px-3.5 py-2 text-xs">
            <span class="font-bold ink-primary">"I" vs "We" Ownership:</span>
            <span class="ml-1 ink-secondary">${escapeHtml(ev.iOwnershipNote)}</span>
          </div>
        ` : ''}

        <div class="grid gap-2.5 sm:grid-cols-2">
          ${scoreBarRow('LP Alignment', sc.lpAlignment)}
          ${scoreBarRow('STAR Structure', sc.starStructure)}
          ${scoreBarRow('Pronunciation & Fluency', sc.pronunciationFluency)}
          ${scoreBarRow('Pacing & Timing', sc.pacingTiming)}
          ${scoreBarRow('Impact & Specificity', sc.impactSpecificity)}
        </div>

        ${fixes.length ? `
          <div class="space-y-1.5">
            <div class="text-[11px] font-bold uppercase tracking-wider ink-muted">Pronunciation &amp; Delivery Fixes</div>
            <div class="space-y-1.5">
              ${fixes.map(f => `
                <div class="surface-subtle flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-xs">
                  <div class="min-w-0">
                    <div class="font-semibold ink-primary">"${escapeHtml(f.phrase)}" <span class="font-normal ink-secondary">— ${escapeHtml(f.issue || '')}</span></div>
                    ${f.tip ? `<div class="mt-0.5 text-xs ink-secondary">${escapeHtml(f.tip)}</div>` : ''}
                  </div>
                  <button type="button" data-speak-phrase="${escapeHtml(f.phrase)}" class="btn-ghost flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold" title="Hear model pronunciation" aria-label="Play phrase">▶</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="grid gap-3 sm:grid-cols-2 text-xs">
          ${goods.length ? `
            <div>
              <div class="text-[11px] font-bold uppercase tracking-wider" style="color: var(--ready);">Strengths</div>
              <ul class="mt-1 space-y-1 ink-primary">${goods.map(g => `<li>• ${escapeHtml(g)}</li>`).join('')}</ul>
            </div>
          ` : ''}
          ${gaps.length ? `
            <div>
              <div class="text-[11px] font-bold uppercase tracking-wider" style="color: var(--p-terra-ink);">Content &amp; LP Gaps</div>
              <ul class="mt-1 space-y-1 ink-primary">${gaps.map(g => `<li>• ${escapeHtml(g)}</li>`).join('')}</ul>
            </div>
          ` : ''}
        </div>

        ${ev.transcript ? `
          <details class="border-t pt-2.5 text-xs" style="border-color: var(--border);">
            <summary class="cursor-pointer font-semibold ink-secondary hover:underline">View verbatim transcript</summary>
            <p class="surface-subtle mt-2 whitespace-pre-wrap rounded-lg border p-3 leading-relaxed ink-primary">${escapeHtml(ev.transcript)}</p>
          </details>
        ` : ''}
      </div>
    `;
  } else if (lastSaved && (lastSaved.nextAction || lastSaved.topFix)) {
    resultHtml = `
      <div class="surface rounded-xl border p-3.5 text-xs space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="font-bold ink-primary">Last Session Takeaway (${Math.round(Number(lastSaved.totalScore) || 0)}/100)</span>
          <span class="ink-muted">${escapeHtml(lastSaved.lp || '')}</span>
        </div>
        ${lastSaved.nextAction ? `<div class="ink-primary"><strong>Focus:</strong> ${escapeHtml(lastSaved.nextAction)}</div>` : ''}
        ${lastSaved.topFix ? `<div class="ink-secondary"><strong>Pronunciation:</strong> ${escapeHtml(lastSaved.topFix)}</div>` : ''}
      </div>
    `;
  }

  const historyHtml = history.length > 0 ? `
    <div class="flex flex-wrap items-center gap-1.5 pt-1 text-xs ink-muted">
      <span>Trend:</span>
      ${history.slice(-6).map((h, i, arr) => `<span class="tabular rounded-md border px-1.5 py-0.5 font-semibold ${i === arr.length - 1 ? 'ink-primary' : ''}" style="border-color: var(--border); background-color: var(--bg-surface);">${Math.round(Number(h.totalScore) || 0)}</span>`).join('<span>→</span>')}
    </div>
  ` : '';

  el.innerHTML = headerHtml + statusHtml + resultHtml + historyHtml;
}

function renderDrawerSpeechCoach() {
  const story = getStoryById(state.drawerStoryId);
  if (!story) return;
  renderSpeechCoachInto('drawer-speech-coach', story, 'drawer', state.drawerActiveLp || (story.lps[0] && story.lps[0].lp) || '');
}

function getActiveDrillStory() {
  const prompt = getPromptById(state.currentPromptId);
  if (!prompt) return null;
  return getStoryById(state.drillPickedStoryId || prompt.lead) || getStoryById(prompt.lead);
}

function renderDrillSpeechCoach() {
  const prompt = getPromptById(state.currentPromptId);
  const story = getActiveDrillStory();
  if (!story || !prompt) return;
  const el = document.getElementById('drill-speech-panel');
  if (el) el.className = 'surface-subtle space-y-3 rounded-xl border p-4';
  renderSpeechCoachInto('drill-speech-panel', story, 'drill', prompt.lp);
}

function renderTmaySpeechCoach() {
  renderSpeechCoachInto('tmay-speech-coach', null, 'tmay', 'Tell Me About Yourself (100s)');
}
