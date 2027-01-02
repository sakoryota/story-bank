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
  heldAt: 0, // since when the answer waits while one of its lines is mended (holdAnswer), 0 while it runs
  elapsedSec: 0,
  timerId: null,
  evaluatingByKey: {},
  lastResultByKey: {},
  retryByKey: {}, // the take that could not be scored, by panel. One the AI was only too busy for waits in speechTakes (js/28) instead
  errorByKey: {}
};

/** how long the answer has been recorded: the time it waited is not part of it */
const speechSecs = () => Math.max(0, ((speechCoach.heldAt || Date.now()) - speechCoach.startMs) / 1000);
/** An answer waits: nothing is recorded and no clock runs, until releaseAnswer. Recorded or only timed; gives false when there is none */
function holdAnswer() {
  const C = speechCoach; if (C.heldAt || C.starting || C.stopping || !C.recording && !(inDrillAnswer() && state.pacerRunning)) return false;
  C.heldAt = Date.now(); stopPacer();
  if (C.recording) { try { C.recorder.pause(); } catch (e) { C.stream.getAudioTracks().forEach(t => { t.enabled = false; }); } }   // a browser that cannot pause records silence instead
  return true;
}
function releaseAnswer() {
  const C = speechCoach; if (!C.heldAt) return;
  C.startMs += Date.now() - C.heldAt; C.heldAt = 0;
  if (C.recording) { if (C.recorder.state === 'paused') C.recorder.resume(); C.stream.getAudioTracks().forEach(t => { t.enabled = true; }); }
  if (C.recording ? C.mode === 'drill' : inDrillAnswer()) startPacer();
}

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
  speechCoach.heldAt = 0;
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
  const dockPolish = document.getElementById('dock-soudan-btn');
  const dockCancel = document.getElementById('drawer-rec-cancel-btn');
  const dockMain = document.getElementById('drawer-rec-main-btn');
  const dockLbl = document.getElementById('drawer-rec-main-label');
  if (dockPacer) dockPacer.classList.toggle('hidden', !recInDrawer);
  if (dockListen) dockListen.classList.toggle('hidden', recInDrawer);
  if (dockAi) dockAi.classList.toggle('hidden', recInDrawer);
  if (dockPolish) dockPolish.dataset.soudan = recInDrawer ? 'pause' : '';
  if (dockCancel) dockCancel.classList.toggle('hidden', !recInDrawer);
  if (dockMain) dockMain.disabled = Boolean(evalInDrawer || speechCoach.starting);
  if (dockLbl) {
    dockLbl.textContent = recInDrawer ? 'Stop & Score' : (evalInDrawer ? 'Scoring…' : (speechCoach.starting ? 'Mic…' : 'Record & Score'));
  }

  updateRecordingTimerOnly();
  if (state.drawerStoryId && state.drawerTab === 'memorize') renderDrawerSpeechCoach();
  if (state.view === 'practice' && state.practiceMode === 'drill' && state.drillPhase === 'reveal') renderDrillSpeechCoach();
  if (state.view === 'practice' && state.practiceMode === 'tmay') renderTmaySpeechCoach();
  if (typeof castleKataSync === 'function') castleKataSync();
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
    const drillMismatch = mode === 'drill' && !drillOnStage();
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
    speechCoach.startMs = Date.now(); speechCoach.heldAt = 0;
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
      speechCoach.elapsedSec = Math.floor(speechSecs());
      if (speechCoach.elapsedSec >= SPEECH_MOST) {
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
  if (mode === 'drill' && drillOnStage() && state.drillPhase === 'speak') {
    stopPacer();
    state.drillPhase = 'prompt';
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
  releaseAnswer();
  speechCoach.stopping = true;
  speechCoach.recording = false;
  if (speechCoach.timerId) { clearInterval(speechCoach.timerId); speechCoach.timerId = null; }

  const mySession = speechCoach.sessionId;
  const rec = speechCoach.recorder;
  const mode = speechCoach.mode;
  const storyId = speechCoach.storyId;
  const targetLp = speechCoach.targetLp;
  const question = speechCoach.question;
  const promptId = mode === 'drill' ? state.currentPromptId : null;
  const durationSec = Math.max(1, Math.round(speechSecs()));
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
    const take = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), ts: Date.now(), key, mode, storyId, promptId, targetLp, question, durationSec, mimeType: detectedMime, blob, audioUrl: URL.createObjectURL(blob) };
    const heard = await hearRecording(blob);
    Object.assign(take, { voice: heard ? heard.voice : durationSec, sound: heard ? heard.sound : durationSec, paid: false });
    if (Math.max(take.voice, take.sound) < VOICE.counts) {
      clearSpeechRetry(key);
      speechCoach.retryByKey[key] = { ...take, silent: true };
      speechCoach.errorByKey[key] = aiSays(`This recording has less than ${VOICE.counts} seconds of speech in it, so it was neither counted nor scored. Listen to it below, check the microphone, and speak once more.`, `声が${VOICE.counts}秒ぶんも入っていない。稽古には数えず、採点にも出していない。下で聞き直せるので、マイクを確かめて、もう一度。`);
      syncRecordingBarsAndPanels();
      return;
    }
    payForTake(take);
    if (blob.size > 3300000) {
      clearSpeechRetry(key);
      speechCoach.retryByKey[key] = { ...take, oversized: true };
      speechCoach.errorByKey[key] = 'Recording exceeded 3.3 MB (~2.5 min limit). You can still replay your take below, then record a tighter answer.';
      syncRecordingBarsAndPanels();
      return;
    }
    await scoreTake(take);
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

/** An answer is worth gold as soon as it has been spoken, whether or not the AI is there to score it. It is paid by the seconds of voice in it, once, and silence is worth nothing. Gives the gold */
function payForTake(take, quiet = false) {
  if (take.paid || !(take.voice >= VOICE.counts)) return 0;
  take.paid = true;
  if (take.promptId) noteDrillAnswer(take.promptId, 'voice');
  if (typeof awardCastlePractice !== 'function') return 0;
  const story = take.mode === 'tmay' ? null : getStoryById(take.storyId);
  return awardCastlePractice('spoken', { storyId: story ? story.id : '', storyTitle: story ? story.title : 'TMAY', secs: take.voice, length: take.durationSec, quiet }).totalGain;
}

/** A whisper has no pitch to know a voice by, but what the AI wrote down of it has words */
function payForWhisper(take, parsed) {
  const words = String(parsed.transcript || '').split(/\s+/).filter(Boolean).length;
  if (take.paid !== false || take.sound < VOICE.counts || words < 8) return 0;
  take.voice = Math.min(take.sound, words / 2.2);
  return payForTake(take, true);
}

/** Send one take to be scored. Gives the evaluation, or null when its story is gone. Throws an error whose busy says whether asking later may help */
async function askForScore(take, { signal, tries = 2 } = {}) {
  const story = buildEvalStoryPayload(take.mode, take.storyId, take.targetLp);
  if (!story) return null;
  const fail = (message, busy) => Object.assign(new Error(message), { busy });
  const audioBase64 = await blobToBase64(take.blob);
  if (audioBase64.length > 4400000) throw fail('Audio exceeds size limit (~2.5 min max).', false);
  let response;
  try {
    response = await askAi('/evaluate-speech', { audioBase64, mimeType: take.mimeType, durationSec: take.durationSec, targetLp: take.targetLp, question: take.question, langMode: state.langMode, story }, { signal, tries });
  } catch (err) {
    if (err && err.name === 'AbortError') throw err;
    throw fail((err && err.message) || 'Check connection', true);
  }
  const rawText = await response.text();
  let result = null;
  try { result = rawText ? JSON.parse(rawText) : null; } catch (e) {}
  if (!response.ok) {
    const error = result && result.error;
    throw fail((error && error.message) || 'HTTP ' + response.status, isAiBusy(response.status, error));
  }
  let parsed = null;
  try { parsed = JSON.parse(result.text); } catch (e) {}
  if (!parsed || typeof parsed.totalScore !== 'number' || !parsed.scores) throw fail('Unexpected evaluation format.', true);
  return parsed;
}

/** write a score into the history of its story, show it, and let it add to the gold. ts is when the answer was spoken, so a late score lands where it belongs */
function keepScore(take, parsed) {
  const { key, mode, durationSec, targetLp, audioUrl } = take;
  const story = mode === 'tmay' ? null : getStoryById(take.storyId);
  const totalScore = Math.max(0, Math.min(100, Math.round(parsed.totalScore)));
  let prevScore = null, best;
  if (story) {
    const history = Array.isArray(story.practiceHistory) ? story.practiceHistory : [];
    const earlier = history.filter(h => !(h.ts > take.ts));
    prevScore = earlier.length ? earlier[earlier.length - 1].totalScore : null;
    best = history.length ? Math.max(...history.map(h => h.totalScore)) : undefined;
    const topFix = Array.isArray(parsed.pronunciationFixes) && parsed.pronunciationFixes[0]
      ? parsed.pronunciationFixes[0].phrase + ': ' + (parsed.pronunciationFixes[0].tip || parsed.pronunciationFixes[0].issue)
      : '';
    earlier.push({
      ts: take.ts,
      lp: targetLp,
      durationSec,
      totalScore,
      verdict: parsed.verdict || '',
      scores: parsed.scores,
      nextAction: String(parsed.nextAction || '').slice(0, 240),
      topFix: topFix.slice(0, 180)
    });
    story.practiceHistory = earlier.concat(history.filter(h => h.ts > take.ts)).slice(-15);
    savePersisted();
  }

  const shown = speechCoach.lastResultByKey[key];
  if (shown && shown.ts > take.ts) {
    try { URL.revokeObjectURL(audioUrl); } catch (e) {}
  } else {
    if (shown && shown.audioUrl && shown.audioUrl !== audioUrl) { try { URL.revokeObjectURL(shown.audioUrl); } catch (e) {} }
    speechCoach.lastResultByKey[key] = { ts: take.ts, evalData: parsed, durationSec, targetLp, prevScore, audioUrl };
  }
  const before = payForWhisper(take, parsed);
  if (typeof awardCastlePractice === 'function') {
    awardCastlePractice('scored', { storyId: story ? story.id : '', storyTitle: story ? story.title : 'TMAY', score: totalScore, best, late: Boolean(take.dueAt), before });
  }
  const strip = document.getElementById('castle-return'); // the town's strip says it already
  if (!strip || !strip.classList.contains('is-on')) showToast('Scored: ' + totalScore + ' / 100' + (take.dueAt ? ' · ' + (story ? story.title : 'TMAY') : ''));
}

/** the AI will not score this one however often it is asked: say why, and leave the recording where it can be heard and sent again */
function refuseTake(take, err) {
  clearSpeechRetry(take.key);
  speechCoach.retryByKey[take.key] = take;
  speechCoach.errorByKey[take.key] = 'Scoring failed: ' + err.message + ' (Your audio is still here — tap Retry.)';
}

/** the take that has just been spoken, scored while its speaker watches */
async function scoreTake(take) {
  const { key } = take;
  if (speechCoach.evaluatingByKey[key] && speechCoach.evaluatingByKey[key].controller) {
    try { speechCoach.evaluatingByKey[key].controller.abort(); } catch (e) {}
  }
  const mine = { controller: new AbortController() }, current = () => speechCoach.evaluatingByKey[key] === mine;
  speechCoach.evaluatingByKey[key] = mine;
  speechCoach.errorByKey[key] = '';
  if (speechCoach.retryByKey[key] !== take) clearSpeechRetry(key);
  delete speechCoach.retryByKey[key];
  syncRecordingBarsAndPanels();
  try {
    const parsed = await askForScore(take, { signal: mine.controller.signal });
    if (current() && parsed) keepScore(take, parsed);
  } catch (err) {
    if (!current() || err.name === 'AbortError') return;
    if (err.busy) lineUpTake(take, err.message);
    else refuseTake(take, err);
  } finally {
    if (current()) {
      delete speechCoach.evaluatingByKey[key];
      syncRecordingBarsAndPanels();
    }
  }
}

function retryFailedEvaluation(key) {
  const take = speechCoach.retryByKey[key];
  if (take) scoreTake(take);
}

/** what one spoken answer brings to the castle town, said where it is about to be earned */
function goldHintHtml() {
  if (typeof castleSpokenGold !== 'function') return '';
  const [now, more] = castleSpokenGold(ensureCastleTownState());
  return `<p class="tabular mt-0.5 text-xs font-semibold" style="color: var(--amber);">${aiSays(`Gold for the time you speak: +${now} for ${CASTLE_SPOKEN.full} seconds, up to +${more} more for the score`, `声の長さで金が入る。${CASTLE_SPOKEN.full}秒で +${now}、採点でさらに最大 +${more}`)}</p>`;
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
        ${goldHintHtml()}
      </div>
      <div class="flex items-center gap-1.5">
        ${isRecHere ? `
          <span class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold ink-primary"><span class="rec-dot"></span><span data-coach-timer class="tabular">${formatClock(speechCoach.elapsedSec)}</span></span>
          <button type="button" data-coach-cancel class="btn-ghost h-9 rounded-xl px-3 text-xs font-semibold">Cancel</button>
          <button type="button" data-soudan="pause" class="btn-ghost h-9 rounded-xl px-3 text-xs font-semibold">${escapeHtml(aiSays('Pause & polish', '止めて、文を直す'))}</button>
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
              ${retryEntry.oversized || retryEntry.silent ? '' : `<button type="button" data-coach-retry="${escapeHtml(key)}" class="btn-primary h-9 rounded-lg px-3.5 text-xs font-semibold">Retry Scoring</button>`}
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

  el.innerHTML = headerHtml + statusHtml + waitingTakesHtml(key) + resultHtml + historyHtml;
}

function renderDrawerSpeechCoach() {
  const story = getStoryById(state.drawerStoryId);
  if (!story) return;
  renderSpeechCoachInto('drawer-speech-coach', story, 'drawer', state.drawerActiveLp || (story.lps[0] && story.lps[0].lp) || '');
}

/** nobody is recorded for longer than this, in seconds */
const SPEECH_MOST = 180;
/** the blind drill is in front of one: on its own screen, or in the town, before whoever asked for the story (js/39) */
function drillOnStage() { return state.practiceMode === 'drill' && (state.view === 'practice' || (state.view === 'castle' && typeof castleTelling === 'function' && castleTelling())); }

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
