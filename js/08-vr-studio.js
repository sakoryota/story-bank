// Module 08: v20 Immersive VR Interview Studio (8-State FSM, Chime Cinema Theater, Local-Only Camera, Ambience & Hiring Committee Debrief).

// ==================== v20 IMMERSIVE VR INTERVIEW STUDIO ENGINE ====================
const VR_TRANSITIONS = {
  lobby: ['joining', 'lobby'],
  joining: ['interviewer_speaking', 'candidate_ready', 'lobby'],
  interviewer_speaking: ['candidate_ready', 'recording', 'interviewer_noting', 'debriefing', 'debrief_done', 'lobby'],
  candidate_ready: ['recording', 'interviewer_noting', 'debriefing', 'lobby'],
  recording: ['interviewer_noting', 'candidate_ready', 'lobby'],
  interviewer_noting: ['interviewer_speaking', 'candidate_ready', 'debriefing', 'debrief_done', 'lobby'],
  debriefing: ['debrief_done', 'lobby'],
  debrief_done: ['debriefing', 'joining', 'lobby']
};

const VR_PERSONA_CATALOG = [
  {
    id: 'bar_raiser',
    name: 'David Chen',
    short: 'David · Bar Raiser',
    title: 'Principal PM & Bar Raiser (L7)',
    voice: 'Charon',
    tag: 'Data & "I" Probe',
    accent: '#6366F1',
    shirt: '#1E293B',
    skin: '#E5B89B',
    hair: '#18181B'
  },
  {
    id: 'hiring_manager',
    name: 'Rachel Vance',
    short: 'Rachel · Hiring Mgr',
    title: 'Senior Engineering Manager (L7)',
    voice: 'Aoede',
    tag: 'Scope & Impact',
    accent: '#0D9488',
    shirt: '#1E3A3A',
    skin: '#F0C8B0',
    hair: '#451A03'
  },
  {
    id: 'tech_peer',
    name: 'Marcus Reed',
    short: 'Marcus · Tech Peer',
    title: 'Staff Engineer (L6)',
    voice: 'Puck',
    tag: 'Tradeoffs & Scale',
    accent: '#0EA5E9',
    shirt: '#172554',
    skin: '#A56C47',
    hair: '#0F172A'
  },
  {
    id: 'exec_vp',
    name: 'Elena Rostova',
    short: 'Elena · Exec VP',
    title: 'VP of Product & Eng (L8)',
    voice: 'Kore',
    tag: 'P&L & Altitude',
    accent: '#A855F7',
    shirt: '#2E1065',
    skin: '#F3D2BE',
    hair: '#57534E'
  }
];

function getVrPersona(id) {
  return VR_PERSONA_CATALOG.find(p => p.id === id) || VR_PERSONA_CATALOG[0];
}

function renderPersonaPortraitSvg(personaId) {
  if (typeof renderArticulatedAvatarSvg === 'function') {
    return renderArticulatedAvatarSvg(personaId);
  }
  const p = getVrPersona(personaId);
  const isLongHair = personaId === 'hiring_manager' || personaId === 'exec_vp';
  const hasGlasses = personaId === 'bar_raiser' || personaId === 'tech_peer';
  return `
    <svg viewBox="0 0 220 220" class="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="vrBg_${p.id}" cx="50%" cy="32%" r="70%">
          <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#0B0D14" stop-opacity="0.96"/>
        </radialGradient>
        <linearGradient id="vrShirt_${p.id}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${p.shirt}"/>
          <stop offset="100%" stop-color="#090A0F"/>
        </linearGradient>
      </defs>
      <rect width="220" height="220" fill="url(#vrBg_${p.id})"/>
      ${isLongHair ? `<ellipse cx="110" cy="108" rx="46" ry="54" fill="${p.hair}"/>` : ''}
      <path d="M36 220 C42 164 74 148 110 148 C146 148 178 164 184 220 Z" fill="url(#vrShirt_${p.id})"/>
      <path d="M95 147 L110 168 L125 147 Z" fill="#FFFFFF" fill-opacity="0.16"/>
      <rect x="97" y="124" width="26" height="28" rx="10" fill="${p.skin}" opacity="0.92"/>
      <ellipse cx="110" cy="96" rx="34" ry="41" fill="${p.skin}"/>
      ${isLongHair
        ? `<path d="M74 94 C74 56 146 56 146 94 C140 74 128 68 110 68 C92 68 80 74 74 94 Z" fill="${p.hair}"/>`
        : `<path d="M75 88 C76 52 144 52 145 88 C136 72 124 67 110 67 C96 67 84 72 75 88 Z" fill="${p.hair}"/>`
      }
      <circle cx="97" cy="96" r="3.1" fill="#18181B"/>
      <circle cx="123" cy="96" r="3.1" fill="#18181B"/>
      <circle cx="98.1" cy="95" r="1" fill="#FFFFFF" opacity="0.8"/>
      <circle cx="124.1" cy="95" r="1" fill="#FFFFFF" opacity="0.8"/>
      <path d="M89 88 Q97 85 104 88" stroke="${p.hair}" stroke-width="2.1" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M116 88 Q123 85 131 88" stroke="${p.hair}" stroke-width="2.1" fill="none" stroke-linecap="round" opacity="0.8"/>
      ${hasGlasses ? `
        <rect x="86" y="89" width="21" height="14" rx="5" fill="none" stroke="#CBD5E1" stroke-width="1.6" opacity="0.85"/>
        <rect x="113" y="89" width="21" height="14" rx="5" fill="none" stroke="#CBD5E1" stroke-width="1.6" opacity="0.85"/>
        <line x1="107" y1="96" x2="113" y2="96" stroke="#CBD5E1" stroke-width="1.6" opacity="0.85"/>
      ` : ''}
      <path d="M101 115 Q110 120 119 115" stroke="#7C2D12" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.65"/>
    </svg>
  `;
}

const VR_TO_LEGACY_PHASE = {
  lobby: 'idle',
  joining: 'speaking_q',
  interviewer_speaking: 'speaking_q',
  candidate_ready: 'ready',
  recording: 'recording',
  interviewer_noting: 'thinking',
  debriefing: 'debriefing',
  debrief_done: 'done'
};

const vrPrefs = {
  persona: 'bar_raiser',
  format: 'deep_dive', // 'deep_dive' | 'full_loop' | 'stress_probe'
  pressure: 'standard', // 'standard' | 'tough' | 'cold'
  ccOn: true,
  chimeOn: true,
  ambienceOn: false,
  handsFreeOn: false, // Default OFF for zero L2 cutoff!
  hudHidden: false,
  pipHidden: false,
  feedOpen: false
};

const vrCamera = {
  active: false,
  stream: null,
  reqId: 0
};

const vrMicCheck = {
  active: false,
  stream: null,
  source: null,
  analyser: null,
  rafId: 0,
  reqId: 0
};

const vrAmbience = {
  active: false,
  source: null,
  gain: null
};

const vrPresenceAnim = {
  rafId: 0,
  micSource: null,
  micAnalyser: null,
  floorRms: 0.015,
  floorSamples: 0,
  speechDetectedMs: 0,
  silenceStartMs: 0,
  lastFrameMs: 0,
  handsFreePausedUntil: 0
};

let vrHistory = []; // persisted max 15 summaries (zero audio blobs!)
let vrLeaveArmed = false;
let vrLeaveTimer = null;
let vrRoomClockTimer = null;
let vrJoinTimer = null;

const mockSession = {
  active: false,
  completed: false,
  vrState: 'lobby',
  phase: 'idle', // legacy mirror synced via setVrPhase
  persona: 'bar_raiser',
  format: 'deep_dive',
  pressure: 'standard',
  targetLp: '',
  secondaryLp: '',
  maxTurns: 4,
  turnNumber: 0,
  stageLabel: '',
  interviewerMood: 'attentive',
  roomStartedAt: 0,
  peekCount: 0,
  peekAt: 0,
  rematchQuestion: '',
  history: [], // { role: 'interviewer'|'candidate', text, durationSec?, probeFocus?, stageLabel?, mood?, audioUrl? }
  deliveryNotes: [],
  unsent: null, // an answer the AI was too busy to take
  unheard: false, // the last recording had nobody's voice in it
  voice: 0, // seconds of speech in this interview, by which the whole of it is paid
  gold: 0, // what this interview has brought the castle town so far
  counted: false,
  debrief: null,
  lastPbDelta: null,
  lastWasNewPb: false,
  recorder: null,
  stream: null,
  chunks: [],
  recStartedAt: 0,
  recTimerId: null,
  starting: false,
  abortCtrl: null,
  runId: 0
};

function setVrPhase(nextState) {
  const allowed = VR_TRANSITIONS[mockSession.vrState] || [];
  if (nextState !== 'lobby' && nextState !== mockSession.vrState && !allowed.includes(nextState)) {
    return false;
  }
  mockSession.vrState = nextState;
  mockSession.phase = VR_TO_LEGACY_PHASE[nextState] || 'idle';
  return true;
}

function loadVrHistory() {
  try {
    const raw = localStorage.getItem(VR_HISTORY_STORAGE_KEY);
    if (!raw) { vrHistory = []; return; }
    const parsed = stripProtoKeys(JSON.parse(raw));
    if (!Array.isArray(parsed)) { vrHistory = []; return; }
    vrHistory = parsed
      .filter(x => x && typeof x === 'object' && Number.isFinite(Number(x.totalScore)))
      .slice(0, 15)
      .map(x => ({
        ts: Number.isFinite(Number(x.ts)) ? Number(x.ts) : Date.now(),
        persona: VR_PERSONA_CATALOG.some(p => p.id === x.persona) ? x.persona : 'bar_raiser',
        format: ['deep_dive', 'full_loop', 'stress_probe', 'rematch'].includes(x.format) ? x.format : 'deep_dive',
        pressure: ['standard', 'tough', 'cold'].includes(x.pressure) ? x.pressure : 'standard',
        targetLp: String(x.targetLp || 'Behavioral').slice(0, 80),
        totalScore: Math.max(0, Math.min(100, Math.round(Number(x.totalScore)))),
        verdict: String(x.verdict || 'Evaluated').slice(0, 40),
        nextAction: String(x.nextAction || '').slice(0, 220)
      }));
  } catch (e) {
    vrHistory = [];
  }
}

function saveVrHistory(opts = {}) {
  try {
    const trimmed = vrHistory.slice(0, 15);
    vrHistory = trimmed;
    localStorage.setItem(VR_HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
    if (!(opts && opts.skipCloudSync) && typeof markSyncDirtyAndSchedule === 'function') {
      markSyncDirtyAndSchedule();
    }
  } catch (e) {}
}

function recordVrHistoryEntry(debrief) {
  if (!debrief || typeof debrief.totalScore !== 'number') return;
  const prevBest = vrHistory.length ? Math.max(...vrHistory.map(h => h.totalScore)) : null;
  const score = Math.max(0, Math.min(100, Math.round(debrief.totalScore)));
  mockSession.lastPbDelta = prevBest !== null ? (score - prevBest) : null;
  mockSession.lastWasNewPb = prevBest === null || score > prevBest;
  vrHistory.unshift({
    ts: Date.now(),
    persona: mockSession.persona,
    format: mockSession.format,
    pressure: mockSession.pressure,
    targetLp: mockSession.targetLp || 'Behavioral',
    totalScore: score,
    verdict: debrief.hiringBarDecision || debrief.verdict || 'Evaluated',
    nextAction: String(debrief.nextAction || '').slice(0, 220)
  });
  saveVrHistory();
  payForMock('vr_scored', { score, best: prevBest === null ? undefined : prevBest });
}

function getPersonaBestScore(personaId) {
  const matching = vrHistory.filter(h => h.persona === personaId);
  return matching.length ? Math.max(...matching.map(h => h.totalScore)) : null;
}

/** An interview is paid for as it is spoken: every answer, then the whole of it. The verdict only adds to that, so a busy AI costs nothing */
function payForMock(reason, meta) {
  if (typeof awardCastlePractice !== 'function') return;
  const r = awardCastlePractice(reason, { storyTitle: mockSession.targetLp || 'Live Mock', before: mockSession.gold, ...meta });
  mockSession.gold += r.totalGain;
}

/** an answer that waited to be sent is no longer needed: a new one is being spoken, or the interview is over */
function dropUnsentTurn() {
  if (mockSession.unsent && mockSession.unsent.turnAudioUrl) { try { URL.revokeObjectURL(mockSession.unsent.turnAudioUrl); } catch (e) {} }
  mockSession.unsent = null;
}

function revokeMockAudioUrls() {
  dropUnsentTurn();
  if (!Array.isArray(mockSession.history)) return;
  mockSession.history.forEach(item => {
    if (item && item.audioUrl) {
      try { URL.revokeObjectURL(item.audioUrl); } catch (e) {}
      item.audioUrl = null;
    }
  });
}

// ---- LOCAL-ONLY SELF-CAMERA (STRICTLY DECOUPLED FROM AUDIO & NEVER UPLOADED) ----
function syncVrCameraVideos() {
  const lobbyVid = document.getElementById('vr-lobby-cam');
  const lobbyFb = document.getElementById('vr-lobby-cam-fallback');
  const lobbyPriv = document.getElementById('vr-lobby-privacy-pill');
  const lobbyLbl = document.getElementById('vr-lobby-cam-label');
  const stageVid = document.getElementById('vr-stage-cam');
  const stagePip = document.getElementById('vr-stage-pip');

  const hasStream = Boolean(vrCamera.active && vrCamera.stream);
  if (lobbyVid) {
    if (hasStream) {
      if (lobbyVid.srcObject !== vrCamera.stream) lobbyVid.srcObject = vrCamera.stream;
      lobbyVid.classList.remove('hidden');
      lobbyVid.play().catch(() => {});
    } else {
      lobbyVid.srcObject = null;
      lobbyVid.classList.add('hidden');
    }
  }
  if (lobbyFb) lobbyFb.classList.toggle('hidden', hasStream);
  if (lobbyPriv) {
    lobbyPriv.classList.toggle('hidden', !hasStream);
    lobbyPriv.classList.toggle('inline-flex', hasStream);
  }
  if (lobbyLbl) lobbyLbl.textContent = hasStream ? 'Camera: On' : 'Camera: Off';

  if (stageVid && stagePip) {
    const showPip = hasStream && !vrPrefs.pipHidden;
    if (showPip) {
      if (stageVid.srcObject !== vrCamera.stream) stageVid.srcObject = vrCamera.stream;
      stagePip.classList.remove('hidden');
      stageVid.play().catch(() => {});
    } else {
      stageVid.srcObject = null;
      stagePip.classList.add('hidden');
    }
  }
  const dockCamBtn = document.getElementById('vr-dock-cam-btn');
  if (dockCamBtn) {
    const camShown = hasStream && !vrPrefs.pipHidden;
    dockCamBtn.title = camShown ? 'Turn camera off' : 'Turn camera on';
    dockCamBtn.innerHTML = '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/>' + (camShown ? '' : '<line x1="2" y1="2" x2="22" y2="22"/>') + '</svg>';
  }
}

async function startVrSelfCamera() {
  if (vrCamera.active && vrCamera.stream) {
    vrPrefs.pipHidden = false;
    syncVrCameraVideos();
    if (typeof deliveryCoach !== 'undefined' && typeof deliveryCoach.startVisualTracking === 'function') {
      deliveryCoach.startVisualTracking();
    }
    return true;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('Camera unavailable — continuing in Audio-Only mode');
    return false;
  }
  const myReq = ++vrCamera.reqId;
  let stream = null;
  try {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
    } catch (err) {
      if (err && err.name === 'OverconstrainedError') {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } else {
        throw err;
      }
    }
    const appLocked = document.getElementById('app-shell').classList.contains('hidden');
    if (myReq !== vrCamera.reqId || appLocked || document.hidden) {
      stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      return false;
    }
    vrCamera.stream = stream;
    vrCamera.active = true;
    vrPrefs.pipHidden = false;
    const vt = stream.getVideoTracks()[0];
    if (vt) {
      vt.onended = () => {
        if (vrCamera.stream === stream) stopVrSelfCamera();
      };
    }
    syncVrCameraVideos();
    if (typeof deliveryCoach !== 'undefined' && typeof deliveryCoach.startVisualTracking === 'function') {
      deliveryCoach.startVisualTracking();
    }
    return true;
  } catch (err) {
    stopVrSelfCamera();
    showToast('Camera off or denied — Audio-Only mode active');
    return false;
  }
}

function stopVrSelfCamera() {
  vrCamera.reqId += 1;
  if (vrCamera.stream) {
    vrCamera.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
    vrCamera.stream = null;
  }
  vrCamera.active = false;
  ['vr-lobby-cam', 'vr-stage-cam'].forEach(id => {
    const v = document.getElementById(id);
    if (v) {
      try { v.srcObject = null; v.load(); } catch (e) {}
    }
  });
  syncVrCameraVideos();
  if (typeof deliveryCoach !== 'undefined' && typeof deliveryCoach.stopVisualTracking === 'function') {
    deliveryCoach.stopVisualTracking({ disposeModel: false });
  }
}

// ---- LOBBY MIC CHECK (8-BAR WEB AUDIO METER, ZERO FEEDBACK) ----
function stopVrMicCheck() {
  vrMicCheck.reqId += 1;
  if (vrMicCheck.rafId) { cancelAnimationFrame(vrMicCheck.rafId); vrMicCheck.rafId = 0; }
  if (vrMicCheck.source) { try { vrMicCheck.source.disconnect(); } catch (e) {} vrMicCheck.source = null; }
  vrMicCheck.analyser = null;
  if (vrMicCheck.stream) {
    vrMicCheck.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
    vrMicCheck.stream = null;
  }
  vrMicCheck.active = false;
  const meter = document.getElementById('vr-lobby-meter');
  const lbl = document.getElementById('vr-lobby-miccheck-label');
  if (meter) { meter.classList.add('hidden'); meter.classList.remove('flex'); }
  if (lbl) lbl.textContent = 'Mic Check';
}

async function toggleVrMicCheck() {
  if (vrMicCheck.active) { stopVrMicCheck(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('Microphone unavailable in this browser');
    return;
  }
  primeTtsAudioOnGesture();
  const myReq = ++vrMicCheck.reqId;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const appLocked = document.getElementById('app-shell').classList.contains('hidden');
    const vrOpen = !document.getElementById('vr-theater-overlay').classList.contains('hidden');
    if (myReq !== vrMicCheck.reqId || appLocked || document.hidden || vrOpen || state.view !== 'practice' || state.practiceMode !== 'mock') {
      stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      return;
    }
    const ctx = getOrCreateTtsAudioCtx();
    if (!ctx) {
      stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      return;
    }
    if (ctx.state !== 'running' && ctx.state !== 'closed') await ctx.resume().catch(() => {});
    if (myReq !== vrMicCheck.reqId) {
      stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      return;
    }
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.72;
    source.connect(analyser); // NEVER connect to ctx.destination!
    vrMicCheck.stream = stream;
    vrMicCheck.source = source;
    vrMicCheck.analyser = analyser;
    vrMicCheck.active = true;
    const meter = document.getElementById('vr-lobby-meter');
    const lbl = document.getElementById('vr-lobby-miccheck-label');
    if (meter) { meter.classList.remove('hidden'); meter.classList.add('flex'); }
    if (lbl) lbl.textContent = 'Stop Check';
    const data = new Uint8Array(analyser.fftSize);
    const bars = meter ? Array.from(meter.querySelectorAll('.vr-mbar')) : [];
    const tick = () => {
      if (!vrMicCheck.active || !vrMicCheck.analyser) return;
      vrMicCheck.analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.min(1, Math.sqrt(sum / data.length) * 4.5);
      bars.forEach((b, idx) => {
        const wave = Math.max(0.15, rms * (1 - Math.abs(idx - 3.5) * 0.14));
        b.style.height = Math.round(4 + wave * 18) + 'px';
      });
      vrMicCheck.rafId = requestAnimationFrame(tick);
    };
    tick();
  } catch (err) {
    stopVrMicCheck();
    showToast('Allow microphone permission to check mic');
  }
}

// ---- WEB AUDIO JOIN CHIME + OPTIONAL SOFT ROOM AMBIENCE ----
function playVrJoinChime() {
  if (!vrPrefs.chimeOn) return;
  const ctx = getOrCreateTtsAudioCtx();
  if (!ctx || ctx.state === 'closed') return;
  try {
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    [[523.25, 0], [659.25, 0.11]].forEach(([freq, delay]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.075, now + delay + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.44);
      osc.onended = () => { try { osc.disconnect(); gain.disconnect(); } catch (e) {} };
    });
  } catch (e) {}
}

function startVrRoomAmbience() {
  if (!vrPrefs.ambienceOn || vrAmbience.active) return;
  const ctx = getOrCreateTtsAudioCtx();
  if (!ctx || ctx.state === 'closed') return;
  try {
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    const len = Math.floor(ctx.sampleRate * 2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      ch[i] = last * 1.4;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    const gain = ctx.createGain();
    gain.gain.value = 0.015;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    vrAmbience.source = src;
    vrAmbience.gain = gain;
    vrAmbience.active = true;
  } catch (e) {}
}

function duckVrRoomAmbience(ducked) {
  if (vrAmbience.active && vrAmbience.gain) {
    try { vrAmbience.gain.gain.value = ducked ? 0.004 : 0.015; } catch (e) {}
  }
}

function stopVrRoomAmbience() {
  if (vrAmbience.source) {
    try { vrAmbience.source.stop(); vrAmbience.source.disconnect(); } catch (e) {}
    vrAmbience.source = null;
  }
  if (vrAmbience.gain) {
    try { vrAmbience.gain.disconnect(); } catch (e) {}
    vrAmbience.gain = null;
  }
  vrAmbience.active = false;
}

// ---- AUDIO-REACTIVE PRESENCE LOOP (SPEAKING AURA + LIVE MIC RMS + OPTIONAL HANDS-FREE 4.5s SILENCE) ----
function stopVrPresenceLoop() {
  if (vrPresenceAnim.rafId) { cancelAnimationFrame(vrPresenceAnim.rafId); vrPresenceAnim.rafId = 0; }
  if (vrPresenceAnim.micSource) { try { vrPresenceAnim.micSource.disconnect(); } catch (e) {} vrPresenceAnim.micSource = null; }
  vrPresenceAnim.micAnalyser = null;
  const aura = document.getElementById('vr-interviewer-aura');
  if (aura) aura.style.setProperty('--tts-lvl', '0');
}

function startVrPresenceLoop(micStream = null, myRun = 0, externalAnalyser = null) {
  stopVrPresenceLoop();
  let micData = null;
  let micSampleRate = 48000;
  if (externalAnalyser) {
    vrPresenceAnim.micAnalyser = externalAnalyser;
    micSampleRate = (externalAnalyser.context && externalAnalyser.context.sampleRate) || 48000;
    micData = new Uint8Array(externalAnalyser.fftSize);
  } else if (micStream) {
    const ctx = getOrCreateTtsAudioCtx();
    if (ctx && ctx.state !== 'closed') {
      try {
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
        const src = ctx.createMediaStreamSource(micStream);
        const an = ctx.createAnalyser();
        an.fftSize = 256;
        an.smoothingTimeConstant = 0.78;
        src.connect(an); // NEVER connect to ctx.destination!
        vrPresenceAnim.micSource = src;
        vrPresenceAnim.micAnalyser = an;
        micSampleRate = ctx.sampleRate || 48000;
        micData = new Uint8Array(an.fftSize);
      } catch (e) {}
    }
  }
  vrPresenceAnim.floorRms = 0.015;
  vrPresenceAnim.floorSamples = 0;
  vrPresenceAnim.speechDetectedMs = 0;
  vrPresenceAnim.silenceStartMs = 0;
  vrPresenceAnim.lastFrameMs = performance.now();
  vrPresenceAnim.handsFreePausedUntil = 0;

  const tick = (now) => {
    const dt = Math.min(100, Math.max(0, now - vrPresenceAnim.lastFrameMs));
    vrPresenceAnim.lastFrameMs = now;
    const overlay = document.getElementById('vr-theater-overlay');
    if (!overlay || overlay.classList.contains('hidden')) {
      stopVrPresenceLoop();
      return;
    }

    // 60fps Audio-Driven Articulated Lip-Sync & Micro-Expression Engine
    const ttsCtxRef = typeof ttsAudioCtx !== 'undefined' ? ttsAudioCtx : null;
    const ttsAnRef = typeof ttsOutputAnalyser !== 'undefined' ? ttsOutputAnalyser : null;
    let auraLevel = 0;
    if (typeof vrAvatarEngine !== 'undefined' && typeof vrAvatarEngine.tickFrame === 'function') {
      auraLevel = vrAvatarEngine.tickFrame(now, {
        vrState: mockSession.vrState,
        mood: mockSession.interviewerMood,
        ttsAnalyser: ttsAnRef,
        sampleRate: (ttsCtxRef && ttsCtxRef.sampleRate) || 48000
      });
    } else if (mockSession.vrState === 'interviewer_speaking') {
      auraLevel = 0.35 + 0.32 * Math.sin(now / 145) + 0.22 * Math.sin(now / 83);
    } else if (mockSession.vrState === 'interviewer_noting') {
      auraLevel = 0.16 + 0.12 * Math.sin(now / 380);
    }
    const aura = document.getElementById('vr-interviewer-aura');
    if (aura) {
      aura.style.setProperty('--tts-lvl', Math.max(0, Math.min(1, auraLevel)).toFixed(2));
    }

    if (mockSession.vrState === 'recording' && vrPresenceAnim.micAnalyser && micData && mockSession.runId === myRun) {
      vrPresenceAnim.micAnalyser.getByteTimeDomainData(micData);
      let sum = 0;
      for (let i = 0; i < micData.length; i++) {
        const v = (micData[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / micData.length);
      const btn = document.getElementById('mock-done-speaking-btn');
      if (btn) btn.style.setProperty('--mic-lvl', Math.min(1, rms * 5.2).toFixed(2));

      // Real-Time Local Vocal Pitch DSP + Live Interviewer Micro-Reactions
      if (typeof deliveryCoach !== 'undefined' && typeof deliveryCoach.sampleAcousticFrame === 'function') {
        deliveryCoach.sampleAcousticFrame(vrPresenceAnim.micAnalyser, micSampleRate, now, rms);
        if (typeof vrAvatarEngine !== 'undefined' && typeof vrAvatarEngine.applyLiveCandidateSignal === 'function') {
          const elapsedSec = Math.floor((Date.now() - mockSession.recStartedAt) / 1000);
          const silSec = vrPresenceAnim.silenceStartMs ? ((now - vrPresenceAnim.silenceStartMs) / 1000) : 0;
          vrAvatarEngine.applyLiveCandidateSignal({
            eyeContactPct: deliveryCoach.liveEyePct,
            elapsedSec,
            isMonotone: deliveryCoach.livePitchLabel === 'Monotone',
            silentSec: silSec
          });
        }
      }

      // Optional Hands-Free 4.5s Silence Auto-Finish (OFF by default!)
      if (vrPrefs.handsFreeOn && now > vrPresenceAnim.handsFreePausedUntil) {
        if (vrPresenceAnim.floorSamples < 24) {
          vrPresenceAnim.floorRms = (vrPresenceAnim.floorRms * vrPresenceAnim.floorSamples + rms) / (vrPresenceAnim.floorSamples + 1);
          vrPresenceAnim.floorSamples += 1;
        }
        const thresh = Math.max(0.032, vrPresenceAnim.floorRms * 2.4);
        const hfEl = document.getElementById('vr-hf-countdown');
        if (rms >= thresh) {
          vrPresenceAnim.speechDetectedMs += dt;
          vrPresenceAnim.silenceStartMs = 0;
          if (hfEl) hfEl.classList.add('hidden');
        } else if (vrPresenceAnim.speechDetectedMs >= 650) {
          if (!vrPresenceAnim.silenceStartMs) vrPresenceAnim.silenceStartMs = now;
          const silSec = (now - vrPresenceAnim.silenceStartMs) / 1000;
          const rem = Math.max(0, 4.5 - silSec);
          if (silSec >= 1.2 && hfEl) {
            hfEl.classList.remove('hidden');
            const span = document.getElementById('vr-hf-sec');
            if (span) span.textContent = rem.toFixed(1) + 's';
          }
          if (silSec >= 4.5) {
            vrPresenceAnim.silenceStartMs = 0;
            finishMockRecording();
          }
        }
      }
    }
    vrPresenceAnim.rafId = requestAnimationFrame(tick);
  };
  vrPresenceAnim.rafId = requestAnimationFrame(tick);
}

// ---- OPENING QUESTION GENERATOR BY FORMAT & PERSONA ----
function pickOpeningMockQuestion(selectedLp, format = 'deep_dive', personaId = 'bar_raiser') {
  const persona = getVrPersona(personaId);
  const pool = Array.isArray(BLIND_PROMPTS) && BLIND_PROMPTS.length
    ? (selectedLp ? BLIND_PROMPTS.filter(p => p.lp === selectedLp) : BLIND_PROMPTS)
    : [];
  let lp = selectedLp;
  let q = '';
  if (pool.length) {
    const picked = pool[Math.floor(Math.random() * pool.length)];
    lp = picked.lp;
    q = picked.q;
  } else {
    lp = selectedLp || LP_ORDER[Math.floor(Math.random() * LP_ORDER.length)];
    q = `Tell me about a time you demonstrated ${lp} in a high-stakes or ambiguous situation.`;
  }
  const otherLps = LP_ORDER.filter(x => x !== lp);
  const secondaryLp = otherLps[Math.floor(Math.random() * otherLps.length)] || 'Dive Deep';

  if (format === 'full_loop') {
    return {
      lp,
      secondaryLp,
      stageLabel: 'Opening · TMAY',
      q: `Hi, I'm ${persona.name.split(' ')[0]}, thanks for joining. To kick us off, give me a concise 90-second overview of your background and what brings you here today.`
    };
  }
  if (format === 'stress_probe') {
    return {
      lp,
      secondaryLp,
      stageLabel: 'Stress Probe · ' + lp,
      q: `Let's jump straight in. ${q} Give me the sharpest numbers and your exact personal decision.`
    };
  }
  return {
    lp,
    secondaryLp,
    stageLabel: 'Story · ' + lp,
    q: `Hi, I'm ${persona.name.split(' ')[0]}. Thanks for making time today. ${q}`
  };
}

function speakInterviewerLine(text, onDone, overrideVoiceId = null) {
  const clean = String(text || '').trim();
  if (!clean) { if (onDone) onDone(); return; }
  primeTtsAudioOnGesture();
  stopAllAudioOutput({ resetMockSpeaking: false });
  const runId = ++scriptTts.runId;
  let watchdogId = null;
  const doneOnce = (() => {
    let called = false;
    return () => {
      if (called) return;
      called = true;
      if (watchdogId) { clearTimeout(watchdogId); watchdogId = null; }
      if (onDone) onDone();
    };
  })();
  const isLocalFirstLoad = typeof isLocalNeuralTtsPreferred === 'function' && isLocalNeuralTtsPreferred() &&
    typeof localNeuralTts !== 'undefined' && localNeuralTts.status !== 'ready';
  const watchdogMs = isLocalFirstLoad
    ? Math.max(75000, clean.length * 160)
    : Math.max(12000, Math.min(90000, clean.length * 145));
  watchdogId = setTimeout(() => {
    if (scriptTts.runId === runId) doneOnce();
  }, watchdogMs);

  const voiceId = overrideVoiceId || getVrPersona(mockSession.persona).voice || getTtsVoiceMeta(state.ttsVoice).id;
  const cacheKey = (typeof getEffectiveTtsCacheVoice === 'function' ? getEffectiveTtsCacheVoice(voiceId) : voiceId) + '::' + hashTtsKey(clean);
  if (ttsBufferCache.has(cacheKey)) {
    const cached = ttsBufferCache.get(cacheKey);
    playWavBytesReliably(cached.buffer, cached.mimeType, runId, null, doneOnce, () => {
      if (scriptTts.runId !== runId) { doneOnce(); return; }
      speakWithDeviceFallback(clean, doneOnce, doneOnce);
    });
    return;
  }
  const ctrl = new AbortController();
  scriptTts.abortCtrl = ctrl;
  streamNeuralTtsRealtime({
    text: clean,
    voiceId,
    runId,
    signal: ctrl.signal,
    tries: 2,
    onFirstAudio: () => {
      if (scriptTts.runId !== runId) return;
      if (watchdogId) clearTimeout(watchdogId);
      watchdogId = setTimeout(() => {
        if (scriptTts.runId === runId) doneOnce();
      }, Math.max(12000, Math.min(90000, clean.length * 145)));
      const stTxt = document.getElementById('vr-state-text');
      if (stTxt && mockSession.vrState === 'interviewer_speaking') stTxt.textContent = 'Speaking…';
    },
    onComplete: doneOnce,
    onError: () => {
      if (scriptTts.runId !== runId) { doneOnce(); return; }
      speakWithDeviceFallback(clean, doneOnce, doneOnce);
    }
  });
}

function cancelMockRecording(silent = false) {
  mockSession.starting = false;
  duckVrRoomAmbience(false);
  if (mockSession.recTimerId) { clearInterval(mockSession.recTimerId); mockSession.recTimerId = null; }
  if (vrPresenceAnim.micSource) { try { vrPresenceAnim.micSource.disconnect(); } catch (e) {} vrPresenceAnim.micSource = null; }
  vrPresenceAnim.micAnalyser = null;
  if (mockSession.recorder) {
    const rec = mockSession.recorder;
    mockSession.recorder = null;
    rec.onstop = null;
    if (rec.state !== 'inactive') { try { rec.stop(); } catch (e) {} }
  }
  if (mockSession.micHandle) {
    try { mockSession.micHandle.cleanup(); } catch (e) {}
    mockSession.micHandle = null;
  }
  if (mockSession.stream) {
    mockSession.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
    mockSession.stream = null;
  }
  mockSession.chunks = [];
  if (mockSession.vrState === 'recording') {
    setVrPhase('candidate_ready');
    renderMockInterviewUi();
    if (!silent) showToast('Turn cancelled — start again when ready');
  }
}

function updateMockTimerText() {
  const el = document.getElementById('mock-rec-timer');
  if (el && mockSession.vrState === 'recording') {
    const sec = Math.max(0, Math.floor((Date.now() - mockSession.recStartedAt) / 1000));
    el.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
}

function updateVrRoomClock() {
  const clockEl = document.getElementById('vr-room-clock');
  if (!clockEl || !mockSession.roomStartedAt) return;
  const sec = Math.max(0, Math.floor((Date.now() - mockSession.roomStartedAt) / 1000));
  clockEl.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

function openVrTheater() {
  stopVrMicCheck();
  const overlay = document.getElementById('vr-theater-overlay');
  if (!overlay) return;
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
  overlay.setAttribute('aria-hidden', 'false');
  syncBodyScrollLock();
  syncVrCameraVideos();
  startVrRoomAmbience();
  if (vrRoomClockTimer) clearInterval(vrRoomClockTimer);
  vrRoomClockTimer = setInterval(updateVrRoomClock, 1000);
  updateVrRoomClock();
  startVrPresenceLoop(null, mockSession.runId);
}

function closeVrTheater({ abortSession = false, keepCamera = false } = {}) {
  vrLeaveArmed = false;
  if (vrJoinTimer) { clearTimeout(vrJoinTimer); vrJoinTimer = null; }
  if (vrLeaveTimer) { clearTimeout(vrLeaveTimer); vrLeaveTimer = null; }
  if (vrRoomClockTimer) { clearInterval(vrRoomClockTimer); vrRoomClockTimer = null; }
  stopVrPresenceLoop();
  stopVrRoomAmbience();
  if (!keepCamera) stopVrSelfCamera();
  if (typeof deliveryCoach !== 'undefined' && typeof deliveryCoach.renderLiveHud === 'function') {
    deliveryCoach.renderLiveHud();
  }
  const overlay = document.getElementById('vr-theater-overlay');
  if (overlay) {
    overlay.classList.add('hidden');
    overlay.classList.remove('flex');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('vr-hud-hidden');
  }
  vrPrefs.hudHidden = false;
  vrPrefs.feedOpen = false;
  const peekBox = document.getElementById('vr-spine-peek-box');
  if (peekBox) peekBox.classList.add('hidden');
  const tf = document.getElementById('mock-text-form');
  if (tf) tf.classList.add('hidden');
  if (abortSession) {
    stopAllAudioOutput({ resetMockSpeaking: false });
    stopAllMicrophones(true, { abortMockNetwork: true });
    revokeMockAudioUrls();
    mockSession.active = false;
    setVrPhase('lobby');
  }
  syncBodyScrollLock();
  renderMockInterviewUi();
}

function renderVrRadarSvg(scores) {
  const axes = [
    { k: 'lpAlignment', lbl: 'LP Proof' },
    { k: 'starStructure', lbl: 'STAR' },
    { k: 'probeDepth', lbl: 'Probes' },
    { k: 'executivePresence', lbl: 'Exec' },
    { k: 'pronunciationFluency', lbl: 'Clarity' },
    { k: 'iOwnership', lbl: '"I" Own' }
  ];
  const cx = 110, cy = 96, R = 64;
  const pt = (idx, frac) => {
    const ang = (-Math.PI / 2) + (idx * 2 * Math.PI) / axes.length;
    return [cx + Math.cos(ang) * R * frac, cy + Math.sin(ang) * R * frac];
  };
  const ringPoly = (frac) => axes.map((_, i) => pt(i, frac).map(n => n.toFixed(1)).join(',')).join(' ');
  const dataPoly = axes.map((a, i) => {
    const val = Math.max(2, Math.min(20, Number(scores[a.k]) || 0)) / 20;
    return pt(i, val).map(n => n.toFixed(1)).join(',');
  }).join(' ');
  const labels = axes.map((a, i) => {
    const [x, y] = pt(i, 1.24);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="9" font-weight="600" fill="currentColor" opacity="0.72">${a.lbl}</text>`;
  }).join('');
  return `
    <svg viewBox="0 0 220 194" class="mx-auto h-44 w-52 ink-primary" aria-label="6-axis Bar Raiser radar">
      <polygon points="${ringPoly(1)}" fill="none" stroke="currentColor" stroke-opacity="0.14"/>
      <polygon points="${ringPoly(0.66)}" fill="none" stroke="currentColor" stroke-opacity="0.10"/>
      <polygon points="${ringPoly(0.33)}" fill="none" stroke="currentColor" stroke-opacity="0.08"/>
      ${axes.map((_, i) => {
        const [x, y] = pt(i, 1);
        return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.10"/>`;
      }).join('')}
      <polygon points="${dataPoly}" fill="var(--p-indigo-bar)" fill-opacity="0.24" stroke="var(--p-indigo-bar)" stroke-width="2"/>
      ${labels}
    </svg>
  `;
}

function renderVrSparklineSvg(entries) {
  const pts = entries.slice(0, 12).reverse();
  if (pts.length < 2) return '';
  const w = 280, h = 52, padX = 12, padY = 8;
  const coords = pts.map((e, i) => {
    const x = padX + (i / (pts.length - 1)) * (w - padX * 2);
    const y = h - padY - ((Math.max(30, Math.min(100, e.totalScore)) - 30) / 70) * (h - padY * 2);
    return { x, y, score: e.totalScore, verdict: e.verdict };
  });
  const path = coords.map((c, i) => (i === 0 ? 'M' : 'L') + c.x.toFixed(1) + ' ' + c.y.toFixed(1)).join(' ');
  const barY = h - padY - ((74 - 30) / 70) * (h - padY * 2);
  return `
    <svg viewBox="0 0 ${w} ${h}" class="h-14 w-full" aria-label="Bar Raiser score trend">
      <line x1="${padX}" y1="${barY.toFixed(1)}" x2="${w - padX}" y2="${barY.toFixed(1)}" stroke="var(--ready)" stroke-dasharray="3 3" stroke-opacity="0.45"/>
      <path d="${path}" fill="none" stroke="var(--p-indigo-bar)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${coords.map(c => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.4" fill="${c.score >= 74 ? 'var(--ready)' : 'var(--p-indigo-bar)'}"><title>${c.score}/100 · ${escapeHtml(c.verdict)}</title></circle>`).join('')}
    </svg>
  `;
}

function renderVrGreenRoom() {
  const isEn = state.langMode === 'en';
  const personaGrid = document.getElementById('vr-persona-grid');
  if (personaGrid) {
    personaGrid.innerHTML = VR_PERSONA_CATALOG.map(p => {
      const active = vrPrefs.persona === p.id;
      const best = getPersonaBestScore(p.id);
      const clearedTag = best !== null && best >= 86
        ? '<span class="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-300">✦ Strong</span>'
        : (best !== null && best >= 74
          ? '<span class="rounded-full bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-bold text-indigo-600 dark:text-indigo-300">✓ Hire</span>'
          : '');
      return `
        <button type="button" data-vr-persona="${escapeHtml(p.id)}" class="flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${active ? 'pillar-indigo-chip shadow-sm' : 'surface-subtle hover:opacity-95'}">
          <div class="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/20">${renderPersonaPortraitSvg(p.id)}</div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-1">
              <span class="truncate text-xs font-bold ink-primary">${escapeHtml(p.name.split(' ')[0])}</span>
              ${clearedTag}
            </div>
            <div class="truncate text-[10px] ink-secondary">${escapeHtml(p.tag)}</div>
          </div>
        </button>
      `;
    }).join('');
  }

  document.querySelectorAll('.vr-fmt-btn').forEach(btn => {
    const active = btn.dataset.vrFormat === vrPrefs.format;
    btn.className = 'vr-fmt-btn rounded-lg px-2 py-2 text-center transition ' + (active ? 'tab-pill-active' : 'tab-pill-idle');
  });
  document.querySelectorAll('.vr-prs-btn').forEach(btn => {
    const active = btn.dataset.vrPressure === vrPrefs.pressure;
    btn.className = 'vr-prs-btn rounded-lg py-1.5 transition ' + (active ? 'tab-pill-active' : 'tab-pill-idle');
  });

  const ccBtn = document.getElementById('vr-opt-cc-btn');
  const chimeBtn = document.getElementById('vr-opt-chime-btn');
  const ambBtn = document.getElementById('vr-opt-ambience-btn');
  const hfBtn = document.getElementById('vr-opt-handsfree-btn');
  if (ccBtn) {
    ccBtn.textContent = vrPrefs.ccOn ? 'CC: On' : 'CC: Off';
    ccBtn.setAttribute('aria-pressed', vrPrefs.ccOn ? 'true' : 'false');
    ccBtn.className = (vrPrefs.ccOn ? 'pillar-indigo-chip border' : 'btn-ghost') + ' h-8 rounded-full px-3 text-[11px] font-semibold transition';
  }
  if (chimeBtn) {
    chimeBtn.textContent = vrPrefs.chimeOn ? 'Room Chime: On' : 'Room Chime: Off';
    chimeBtn.setAttribute('aria-pressed', vrPrefs.chimeOn ? 'true' : 'false');
    chimeBtn.className = (vrPrefs.chimeOn ? 'pillar-indigo-chip border' : 'btn-ghost') + ' h-8 rounded-full px-3 text-[11px] font-semibold transition';
  }
  if (ambBtn) {
    ambBtn.textContent = vrPrefs.ambienceOn ? 'Ambience: On' : 'Ambience: Off';
    ambBtn.setAttribute('aria-pressed', vrPrefs.ambienceOn ? 'true' : 'false');
    ambBtn.className = (vrPrefs.ambienceOn ? 'pillar-indigo-chip border' : 'btn-ghost') + ' h-8 rounded-full px-3 text-[11px] font-semibold transition';
  }
  if (hfBtn) {
    hfBtn.textContent = vrPrefs.handsFreeOn ? 'Hands-Free 4.5s: On' : 'Hands-Free: Off';
    hfBtn.setAttribute('aria-pressed', vrPrefs.handsFreeOn ? 'true' : 'false');
    hfBtn.className = (vrPrefs.handsFreeOn ? 'pillar-teal-chip border' : 'btn-ghost') + ' h-8 rounded-full px-3 text-[11px] font-semibold transition';
  }

  // Progression & Lock-In Card
  const pbEl = document.getElementById('vr-pb-score');
  const streakEl = document.getElementById('vr-streak-pill');
  const subEl = document.getElementById('vr-progress-sub');
  const sparkEl = document.getElementById('vr-sparkline-wrap');
  const recentEl = document.getElementById('vr-recent-runs');
  if (vrHistory.length) {
    const best = Math.max(...vrHistory.map(h => h.totalScore));
    const hireStreak = (() => {
      let n = 0;
      for (const h of vrHistory) {
        if (h.totalScore >= 74) n++;
        else break;
      }
      return n;
    })();
    if (pbEl) pbEl.textContent = best + ' / 100';
    if (streakEl) {
      streakEl.classList.remove('hidden');
      streakEl.textContent = hireStreak > 0
        ? ('🔥 ' + hireStreak + ' Hire Streak')
        : (vrHistory.length + ' Rounds Logged');
    }
    if (subEl) {
      const clearedCount = VR_PERSONA_CATALOG.filter(p => (getPersonaBestScore(p.id) || 0) >= 74).length;
      subEl.textContent = isEn
        ? (clearedCount + ' / 4 Interviewers cleared (≥74 Hire Bar) · Dashed line = Amazon Hire Bar')
        : (clearedCount + ' / 4 面接官クリア（74点以上で Hire ライン） · 破線が Amazon 合格ライン');
    }
    if (sparkEl) {
      const svg = renderVrSparklineSvg(vrHistory);
      sparkEl.classList.toggle('hidden', !svg);
      sparkEl.innerHTML = svg;
    }
    if (recentEl) {
      recentEl.innerHTML = vrHistory.slice(0, 3).map(h => {
        const p = getVrPersona(h.persona);
        return `
          <div class="surface-subtle flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs">
            <div class="min-w-0">
              <span class="font-semibold ink-primary">${escapeHtml(p.name.split(' ')[0])}</span>
              <span class="ink-muted"> · ${escapeHtml(h.targetLp)}</span>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <span class="text-[11px] font-semibold ${h.totalScore >= 74 ? 'text-emerald-600 dark:text-emerald-400' : 'ink-secondary'}">${escapeHtml(h.verdict)}</span>
              <span class="tabular font-bold ink-primary">${h.totalScore}</span>
            </div>
          </div>
        `;
      }).join('');
    }
  } else {
    if (pbEl) pbEl.textContent = '—';
    if (streakEl) streakEl.classList.add('hidden');
    if (subEl) {
      subEl.textContent = isEn
        ? 'Join your first VR interview room to unlock your Hiring Bar trajectory & persona badges.'
        : '最初の VR 面接を完了すると、合格ライン推移グラフと面接官別クリアバッジが解放されます。';
    }
    if (sparkEl) { sparkEl.classList.add('hidden'); sparkEl.innerHTML = ''; }
    if (recentEl) recentEl.innerHTML = '';
  }
  syncVrCameraVideos();
}

function renderMockInterviewUi() {
  const badge = document.getElementById('mock-turn-badge');
  const feed = document.getElementById('mock-feed');
  const controls = document.getElementById('mock-turn-controls');
  const debriefEl = document.getElementById('mock-debrief');
  const restartBtn = document.getElementById('mock-restart-btn');
  const subtitleEl = document.getElementById('mock-subtitle');
  const isEn = state.langMode === 'en';

  renderVrGreenRoom();

  if (subtitleEl) {
    subtitleEl.textContent = isEn
      ? 'Full-screen Chime-style simulation. Pause freely to think — zero auto-cutoff.'
      : '本番の Amazon Chime / Zoom に近い全画面シミュレーション。考え込んでも途中で遮られません。';
  }
  if (restartBtn) {
    const canResume = mockSession.active && !mockSession.completed && document.getElementById('vr-theater-overlay').classList.contains('hidden');
    restartBtn.classList.toggle('hidden', !canResume);
  }
  if (badge) {
    if (!mockSession.active && !mockSession.debrief) badge.textContent = 'Green Room';
    else if (mockSession.debrief) badge.textContent = (mockSession.debrief.hiringBarDecision || 'Debrief') + ' · ' + mockSession.debrief.totalScore;
    else badge.textContent = 'Live · ' + (mockSession.targetLp || 'Loop');
  }

  // Update VR Cinema Theater Stage
  const persona = getVrPersona(mockSession.persona);
  const candidateTurnsDone = mockSession.history.filter(h => h.role === 'candidate').length;
  const stagePill = document.getElementById('vr-room-stage-pill');
  const turnPill = document.getElementById('vr-room-turn-pill');
  const auraEl = document.getElementById('vr-interviewer-aura');
  const svgEl = document.getElementById('vr-interviewer-svg');
  const nameEl = document.getElementById('vr-interviewer-name');
  const roleEl = document.getElementById('vr-interviewer-role');
  const stateDot = document.getElementById('vr-state-dot');
  const stateTxt = document.getElementById('vr-state-text');
  const capPill = document.getElementById('vr-captions-pill');
  const capTxt = document.getElementById('vr-captions-text');
  const joinBan = document.getElementById('vr-join-banner');
  const joinTxt = document.getElementById('vr-join-banner-text');
  const overlay = document.getElementById('vr-theater-overlay');

  if (stagePill) stagePill.textContent = mockSession.stageLabel || (mockSession.targetLp || 'Behavioral Loop');
  if (turnPill) {
    turnPill.textContent = mockSession.completed
      ? 'Wrap-Up'
      : ('Turn ' + Math.min(candidateTurnsDone + 1, mockSession.maxTurns) + ' / ' + mockSession.maxTurns);
  }
  if (auraEl) auraEl.setAttribute('data-mood', mockSession.interviewerMood || 'attentive');
  if (svgEl && svgEl.dataset.personaRendered !== persona.id) {
    svgEl.innerHTML = renderPersonaPortraitSvg(persona.id);
    svgEl.dataset.personaRendered = persona.id;
  }
  if (nameEl) nameEl.textContent = persona.name;
  if (roleEl) roleEl.textContent = persona.title;

  if (joinBan) {
    const showJoin = mockSession.vrState === 'joining';
    joinBan.classList.toggle('hidden', !showJoin);
    joinBan.classList.toggle('inline-flex', showJoin);
    if (joinTxt && showJoin) joinTxt.textContent = persona.name + ' joined the room';
  }

  const stateVisual = {
    joining: { dot: 'bg-emerald-400 animate-pulse', txt: 'Joining room…' },
    interviewer_speaking: { dot: 'bg-indigo-400 animate-pulse', txt: 'Speaking…' },
    candidate_ready: mockSession.unsent ? { dot: 'bg-amber-300', txt: aiSays('The AI is busy. Your answer is kept', 'AIが混雑中。答えは残っている') } : mockSession.unheard ? { dot: 'bg-amber-300', txt: aiSays('No voice was heard. Please say it once more', '声が入っていない。もう一度どうぞ') } : { dot: 'bg-emerald-400', txt: 'Listening · Your turn' },
    recording: { dot: 'bg-rose-500 animate-pulse', txt: 'Listening carefully (no cutoff)' },
    interviewer_noting: { dot: 'bg-amber-300 animate-pulse', txt: 'Taking notes…' },
    debriefing: { dot: 'bg-teal-400 animate-pulse', txt: 'Preparing Hiring Committee Debrief…' },
    debrief_done: { dot: 'bg-emerald-400', txt: mockSession.counted && !mockSession.debrief ? aiSays(`Interview complete, +${mockSession.gold} gold. The verdict is still to come`, `面接おわり、金 +${mockSession.gold}。講評はまだ届いていない`) : 'Interview Complete' }
  }[mockSession.vrState] || { dot: 'bg-white/40', txt: 'Ready' };
  if (stateDot) stateDot.className = 'h-2 w-2 rounded-full ' + stateVisual.dot;
  if (stateTxt) stateTxt.textContent = stateVisual.txt;

  // Live Captions Pill (latest interviewer question or status)
  const lastInterviewer = [...mockSession.history].reverse().find(h => h.role === 'interviewer');
  if (capPill && capTxt) {
    const showCap = vrPrefs.ccOn && Boolean(lastInterviewer && lastInterviewer.text);
    capPill.classList.toggle('hidden', !showCap);
    if (showCap) capTxt.textContent = '"' + lastInterviewer.text + '"';
  }

  // Sync Top Bar Buttons & HUD Mode
  const btnCc = document.getElementById('vr-btn-cc');
  const btnHud = document.getElementById('vr-btn-hud');
  const btnHudRestore = document.getElementById('vr-btn-hud-restore');
  const drawerEl = document.getElementById('vr-transcript-drawer');
  if (btnCc) btnCc.style.opacity = vrPrefs.ccOn ? '1' : '0.55';
  if (overlay) overlay.classList.toggle('vr-hud-hidden', vrPrefs.hudHidden);
  if (btnHud) btnHud.textContent = vrPrefs.hudHidden ? 'HUD Off' : 'HUD';
  if (btnHudRestore) btnHudRestore.classList.toggle('hidden', !vrPrefs.hudHidden);
  if (drawerEl) {
    drawerEl.classList.toggle('hidden', !vrPrefs.feedOpen);
    drawerEl.classList.toggle('flex', vrPrefs.feedOpen);
  }

  // Render Transcript Feed inside In-Room Drawer
  if (feed) {
    feed.innerHTML = mockSession.history.map((item, idx) => {
      if (item.role === 'interviewer') {
        return `
          <div class="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
            <div class="flex items-center justify-between gap-2 text-[10px] font-semibold text-white/55">
              <span>${escapeHtml(persona.name.split(' ')[0])}${item.probeFocus ? ' · ' + escapeHtml(item.probeFocus) : ''}</span>
              <button type="button" data-mock-replay="${idx}" class="rounded px-1.5 py-0.5 text-white/80 hover:bg-white/10">▶ Replay</button>
            </div>
            <p class="leading-relaxed text-white/90">${escapeHtml(item.text)}</p>
          </div>`;
      }
      const dur = typeof item.durationSec === 'number' && item.durationSec > 0
        ? ' · ' + Math.floor(item.durationSec / 60) + ':' + String(item.durationSec % 60).padStart(2, '0')
        : '';
      return `
        <div class="rounded-xl border border-indigo-400/30 bg-indigo-500/20 p-3 space-y-1">
          <div class="text-[10px] font-semibold text-indigo-200">You${escapeHtml(dur)}</div>
          <p class="whitespace-pre-wrap leading-relaxed text-white/95">${escapeHtml(item.text)}</p>
        </div>`;
    }).join('');
    feed.scrollTop = feed.scrollHeight;
  }

  // Render FaceTime-Grade Thumb-Zone Bottom Call Dock
  if (controls) {
    const camBtnHtml = `
      <button type="button" id="vr-dock-cam-btn" class="vr-glass-light flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition" title="${vrCamera.active ? 'Turn camera off' : 'Turn camera on'}" aria-label="Toggle local camera">
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/>${vrCamera.active ? '' : '<line x1="2" y1="2" x2="22" y2="22"/>'}</svg>
      </button>`;
    const leaveBtnHtml = `
      <button type="button" id="vr-dock-leave-btn" class="flex h-12 shrink-0 items-center justify-center rounded-full px-4 text-xs font-bold text-white transition ${vrLeaveArmed ? 'bg-red-600 ring-2 ring-red-300' : 'bg-red-500/85 hover:bg-red-500'}" aria-label="Leave interview room">
        ${vrLeaveArmed ? 'Confirm Leave' : 'Leave'}
      </button>`;

    let centerHtml = '';
    if (mockSession.vrState === 'joining') {
      centerHtml = `<div class="vr-glass-light flex h-12 items-center gap-2 rounded-full px-5 text-xs font-semibold text-white/90"><span class="h-2 w-2 animate-pulse rounded-full bg-emerald-400"></span>Connecting…</div>`;
    } else if (mockSession.vrState === 'interviewer_speaking') {
      const skipLbl = mockSession.completed ? 'Skip & Get Verdict' : 'Start Answering Now';
      centerHtml = `<button type="button" id="mock-skip-voice-btn" class="flex h-12 items-center gap-2 rounded-full bg-indigo-500 px-6 text-xs font-bold text-white shadow-lg transition hover:bg-indigo-400">🔊 ${skipLbl}</button>`;
    } else if (mockSession.vrState === 'recording') {
      const sec = Math.max(0, Math.floor((Date.now() - mockSession.recStartedAt) / 1000));
      const ts = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
      centerHtml = `
        <div class="flex flex-wrap items-center justify-center gap-2">
          <button type="button" id="mock-cancel-rec-btn" class="vr-glass-light h-11 rounded-full px-4 text-xs font-semibold text-white/90">Redo</button>
          <button type="button" id="mock-done-speaking-btn" class="vr-mic-glow flex h-12 items-center gap-2.5 rounded-full bg-rose-600 px-6 text-xs font-bold text-white shadow-lg transition hover:bg-rose-500">
            <span class="h-2.5 w-2.5 animate-pulse rounded-full bg-white"></span>
            <span>Done Speaking</span>
            <span id="mock-rec-timer" class="tabular rounded-full bg-black/25 px-2 py-0.5 text-[11px]">${ts}</span>
          </button>
          <button type="button" id="vr-hf-countdown" class="vr-glass-light hidden h-10 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold text-amber-200">
            <span>Auto-send <span id="vr-hf-sec">3.0s</span> · Keep Speaking</span>
          </button>
        </div>`;
    } else if (mockSession.vrState === 'interviewer_noting') {
      centerHtml = `<div class="vr-glass-light flex h-12 items-center gap-2.5 rounded-full px-5 text-xs font-semibold text-white/90"><span class="h-2 w-2 animate-pulse rounded-full bg-amber-300"></span>${escapeHtml(persona.name.split(' ')[0])} is taking notes…</div>`;
    } else if (mockSession.vrState === 'debriefing') {
      centerHtml = `<div class="vr-glass-light flex h-12 items-center gap-2.5 rounded-full px-5 text-xs font-semibold text-emerald-200"><span class="h-2 w-2 animate-pulse rounded-full bg-emerald-400"></span>Compiling Amazon Hiring Committee Verdict…</div>`;
    } else if (mockSession.vrState === 'debrief_done') {
      centerHtml = `
        <div class="flex items-center gap-2">
          ${!mockSession.debrief ? '<button type="button" id="mock-debrief-btn" class="h-12 rounded-full bg-emerald-500 px-6 text-xs font-bold text-slate-950 hover:bg-emerald-400">Open Hiring Verdict</button>' : '<button type="button" id="vr-view-debrief-btn" class="h-12 rounded-full bg-emerald-500 px-6 text-xs font-bold text-slate-950 hover:bg-emerald-400">View Hiring Committee Verdict</button>'}
        </div>`;
    } else if (mockSession.vrState === 'candidate_ready') {
      centerHtml = `
        <div class="flex items-center gap-2">
          <button type="button" id="mock-type-toggle-btn" class="vr-glass-light ${mockSession.unsent ? 'hidden sm:flex' : 'flex'} h-12 w-12 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white" title="Quiet mode: type answer" aria-label="Type answer">⌨</button>
          ${mockSession.unsent ? `<button type="button" id="mock-resend-btn" class="h-12 whitespace-nowrap rounded-full bg-emerald-500 px-4 text-xs font-bold text-slate-950 hover:bg-emerald-400 sm:px-5">${aiSays('Send again', 'もう一度送る')}</button>` : ''}
          <button type="button" id="mock-answer-btn" class="flex h-12 items-center gap-2 rounded-full bg-indigo-500 ${mockSession.unsent ? 'px-4 sm:px-6' : 'px-6'} text-xs font-bold text-white shadow-lg transition hover:bg-indigo-400" ${mockSession.starting ? 'disabled' : ''}>
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
            <span class="whitespace-nowrap">${mockSession.starting ? 'Opening Mic…' : mockSession.unsent ? aiSays('Speak anew', '話し直す') : 'Start Answering'}</span>
          </button>
          ${candidateTurnsDone >= 1 ? '<button type="button" id="mock-debrief-btn" class="vr-glass-light h-11 rounded-full px-3.5 text-xs font-semibold text-white/90">End &amp; Debrief</button>' : ''}
        </div>`;
    }

    controls.innerHTML = `
      <div class="mx-auto flex max-w-3xl items-center justify-between gap-2">
        <div class="vr-hud-el flex items-center gap-2">${camBtnHtml}</div>
        <div class="flex flex-1 items-center justify-center">${centerHtml}</div>
        <div class="vr-hud-el flex items-center gap-2">${leaveBtnHtml}</div>
      </div>`;
  }

  // Render Post-Interview Amazon Hiring Committee Debrief (in #mock-debrief)
  if (debriefEl) {
    if (mockSession.debrief) {
      const d = mockSession.debrief;
      const sc = (d.scores && typeof d.scores === 'object') ? d.scores : {};
      const totalScoreNum = Math.max(0, Math.min(100, Math.round(Number(d.totalScore) || 0)));
      const decision = d.hiringBarDecision || d.verdict || 'Evaluated';
      const decisionStyle = decision === 'Strong Hire'
        ? 'background-color: rgba(16, 185, 129, 0.16); color: var(--ready); border-color: rgba(16, 185, 129, 0.45);'
        : decision === 'Hire'
          ? 'background-color: var(--p-indigo-bg); color: var(--p-indigo-ink); border-color: var(--p-indigo-border);'
          : decision === 'Leans Hire'
            ? 'background-color: var(--amber-soft); color: var(--amber); border-color: rgba(245, 158, 11, 0.4);'
            : 'background-color: var(--p-terra-bg); color: var(--p-terra-ink); border-color: var(--p-terra-border);';
      const pbBadge = mockSession.lastWasNewPb
        ? '<span class="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-300">★ New Personal Best' + (mockSession.lastPbDelta > 0 ? ' (+' + mockSession.lastPbDelta + ')' : '') + '</span>'
        : (mockSession.lastPbDelta !== null
          ? '<span class="surface-subtle rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ink-secondary">' + (mockSession.lastPbDelta >= 0 ? '+' : '') + mockSession.lastPbDelta + ' vs PB</span>'
          : '');

      const axes = [
        { k: 'lpAlignment', label: 'LP Proof' },
        { k: 'starStructure', label: 'STAR Architecture' },
        { k: 'probeDepth', label: 'Probe Resilience' },
        { k: 'executivePresence', label: 'Exec Presence' },
        { k: 'pronunciationFluency', label: 'Clarity & Fluency' },
        { k: 'iOwnership', label: '"I" Ownership' }
      ];
      const ds = (d.deliveryStats && typeof d.deliveryStats === 'object') ? d.deliveryStats : {};
      const turns = Array.isArray(d.turnByTurn) ? d.turnByTurn : [];
      const candHistory = mockSession.history.filter(h => h.role === 'candidate');
      const intHistory = mockSession.history.filter(h => h.role === 'interviewer');
      const weakIdx = Math.max(0, Math.min(Math.max(0, candHistory.length - 1), Number(d.weakestTurnIndex) || 0));
      const weakPromptQ = (intHistory[weakIdx] && intHistory[weakIdx].text) || (intHistory[0] && intHistory[0].text) || '';
      const strengths = Array.isArray(d.strengths) ? d.strengths : [];
      const improvements = Array.isArray(d.improvements) ? d.improvements : [];
      const deliveryNotes = Array.isArray(d.deliveryAndPronunciation) ? d.deliveryAndPronunciation : [];

      debriefEl.classList.remove('hidden');
      debriefEl.innerHTML = `
        <article class="vr-verdict-pop surface rounded-2xl border p-5 shadow-md sm:p-6 space-y-5">
          <!-- Hiring Committee Verdict Hero -->
          <div class="flex flex-wrap items-start justify-between gap-4 border-b pb-4" style="border-color: var(--border);">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-[11px] font-bold uppercase tracking-wider ink-muted">Amazon Hiring Committee Verdict</span>
                <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-bold" style="${decisionStyle}">${escapeHtml(decision)}</span>
                ${pbBadge}
              </div>
              <div class="flex items-baseline gap-2.5">
                <span class="tabular text-3xl font-extrabold tracking-tight ink-primary">${totalScoreNum}</span>
                <span class="tabular text-sm font-semibold ink-muted">/ 100 Bar Raiser Rating</span>
              </div>
              <div class="text-xs ink-secondary">
                Interviewer: <strong>${escapeHtml(persona.name)}</strong> (${escapeHtml(persona.title)}) · ${escapeHtml(mockSession.targetLp)} · Pressure: ${escapeHtml(mockSession.pressure)}
              </div>
            </div>

            <!-- 1-Click Addictive Rematch Bar -->
            <div class="flex flex-wrap items-center gap-2">
              ${weakPromptQ ? `<button type="button" id="vr-rematch-weak-btn" class="btn-primary h-10 rounded-xl px-4 text-xs font-bold shadow-sm transition">⚡ Rematch Weakest Probe</button>` : ''}
              <button type="button" id="vr-run-back-btn" class="btn-ghost h-10 rounded-xl px-3.5 text-xs font-semibold transition">🔁 Run Same Bar Raiser Back</button>
            </div>
          </div>

          <!-- 6-Axis Radar + Score Bars -->
          <div class="grid items-center gap-4 md:grid-cols-12">
            <div class="md:col-span-5">${renderVrRadarSvg(sc)}</div>
            <div class="grid gap-2.5 sm:grid-cols-2 md:col-span-7">
              ${axes.map(a => {
                const v = Math.max(0, Math.min(20, Math.round(Number(sc[a.k]) || 0)));
                const pct = Math.round((v / 20) * 100);
                return `
                  <div class="surface-subtle rounded-xl border p-2.5 space-y-1.5">
                    <div class="flex items-center justify-between text-xs">
                      <span class="font-medium ink-secondary">${a.label}</span>
                      <span class="tabular font-bold ink-primary">${v}/20</span>
                    </div>
                    <div class="h-1.5 w-full overflow-hidden rounded-full" style="background-color: var(--pacer-track);">
                      <div class="h-full rounded-full" style="width: ${pct}%; background-color: ${v >= 15 ? 'var(--ready)' : 'var(--p-indigo-bar)'};"></div>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </div>

          <!-- Spoken Delivery Telemetry -->
          <div class="grid gap-2.5 sm:grid-cols-3">
            <div class="surface-subtle rounded-xl border p-3 text-xs">
              <div class="text-[10px] font-bold uppercase tracking-wider ink-muted">Speaking Pace</div>
              <div class="tabular mt-0.5 text-base font-bold ink-primary">${ds.avgWpm ? (Math.round(Number(ds.avgWpm)) + ' WPM') : '—'} <span class="text-[11px] font-normal ink-muted">(130–155 ideal)</span></div>
            </div>
            <div class="surface-subtle rounded-xl border p-3 text-xs">
              <div class="text-[10px] font-bold uppercase tracking-wider ink-muted">"I" vs "We" Ownership</div>
              <div class="tabular mt-0.5 text-base font-bold ink-primary">${Number.isFinite(Number(ds.iOwnershipPct)) && ds.iOwnershipPct > 0 ? (Math.round(Number(ds.iOwnershipPct)) + '% "I"') : '—'}</div>
            </div>
            <div class="surface-subtle rounded-xl border p-3 text-xs">
              <div class="text-[10px] font-bold uppercase tracking-wider ink-muted">Fillers Detected</div>
              <div class="mt-0.5 truncate text-xs font-semibold ink-primary">${Array.isArray(ds.topFillers) && ds.topFillers.length ? escapeHtml(ds.topFillers.join(', ')) : 'Clean delivery'}</div>
            </div>
          </div>

          ${(() => {
            const localTel = (typeof deliveryCoach !== 'undefined' && typeof deliveryCoach.getSummary === 'function') ? deliveryCoach.getSummary() : null;
            if (!localTel || (localTel.eyeContactPct === null && !localTel.pitchVarietyLabel)) return '';
            return `
            <div class="surface-subtle rounded-2xl border p-3.5 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-bold uppercase tracking-wider ink-muted">On-Device C++/WASM Non-Verbal &amp; Vocal Telemetry</span>
                <span class="pillar-olive-chip rounded-full border px-2 py-0.5 text-[10px] font-semibold">100% Local · $0</span>
              </div>
              <div class="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div>
                  <div class="text-[10px] ink-muted">Lens Eye Contact</div>
                  <div class="tabular font-bold ink-primary">${localTel.eyeContactPct !== null ? (localTel.eyeContactPct + '%') : 'Cam Off'}</div>
                </div>
                <div>
                  <div class="text-[10px] ink-muted">Vocal Variety</div>
                  <div class="tabular font-bold ink-primary">${localTel.pitchVarietyLabel ? escapeHtml(localTel.pitchVarietyLabel + ' (' + localTel.pitchSemitoneStd + ' st)') : '—'}</div>
                </div>
                <div>
                  <div class="text-[10px] ink-muted">Facial Warmth</div>
                  <div class="tabular font-bold ink-primary">${localTel.warmthPct !== null ? (localTel.warmthPct + '%') : '—'}</div>
                </div>
                <div>
                  <div class="text-[10px] ink-muted">Mic Noise Filter</div>
                  <div class="font-bold ink-primary">${localTel.dspMode === 'rnnoise-wasm' ? 'RNNoise WASM' : 'Studio DSP'}</div>
                </div>
              </div>
            </div>`;
          })()}

          <!-- Committee Memo -->
          <div class="space-y-2">
            <div class="text-[11px] font-bold uppercase tracking-wider ink-muted">Hiring Committee Memo</div>
            <p class="text-sm leading-relaxed ink-primary">${escapeHtml(d.committeeMemo || d.summary || '')}</p>
            ${ds.pacingNote ? `<p class="text-xs ink-secondary">${escapeHtml(ds.pacingNote)}</p>` : ''}
            ${d.probeHandlingNote ? `<div class="surface-subtle rounded-xl border p-3 text-xs leading-relaxed"><strong class="ink-primary">Follow-up Probe Handling:</strong> <span class="ink-secondary">${escapeHtml(d.probeHandlingNote)}</span></div>` : ''}
          </div>

          <!-- Turn-by-Turn Replay + Executive Native-English Rephrase -->
          ${turns.length ? `
            <div class="space-y-2.5">
              <div class="text-[11px] font-bold uppercase tracking-wider ink-muted">Turn-by-Turn Audio Replay &amp; Executive Upgrades</div>
              <div class="space-y-3">
                ${turns.map((t, idx) => {
                  const candTurn = candHistory[idx];
                  const promptTurn = intHistory[idx];
                  const tScore = Math.max(0, Math.min(20, Math.round(Number(t.score) || 0)));
                  const isWeak = idx === weakIdx && turns.length > 1;
                  return `
                    <div class="surface-subtle rounded-xl border p-3.5 text-xs space-y-2.5 ${isWeak ? 'ring-1' : ''}" style="${isWeak ? '--tw-ring-color: var(--p-terra-bar);' : ''}">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                          <span class="tabular font-bold ink-primary">Turn ${idx + 1} · ${tScore}/20</span>
                          ${isWeak ? '<span class="pillar-terra-chip rounded-full border px-2 py-0.5 text-[10px] font-bold">Weakest Probe</span>' : ''}
                        </div>
                        <div class="flex items-center gap-1.5">
                          ${promptTurn ? `<button type="button" data-vr-retry-turn="${idx}" class="btn-ghost h-7 rounded-lg px-2.5 text-[11px] font-semibold">⚡ Retry Turn</button>` : ''}
                        </div>
                      </div>
                      ${promptTurn ? `<div class="text-[11px] ink-muted">Q: "${escapeHtml(promptTurn.text)}"</div>` : ''}
                      ${candTurn && candTurn.audioUrl ? `<audio controls src="${candTurn.audioUrl}" class="h-9 w-full max-w-md"></audio>` : ''}
                      ${t.quote ? `<div class="italic ink-secondary">You said: "${escapeHtml(t.quote)}"</div>` : ''}
                      <div class="leading-relaxed ink-primary">${escapeHtml(t.critique)}</div>
                      ${t.strongerRephraseEn ? `
                        <div class="pillar-indigo-chip rounded-xl border p-3 space-y-1.5">
                          <div class="flex items-center justify-between gap-2">
                            <span class="text-[10px] font-bold uppercase tracking-wider opacity-85">Stronger Executive English</span>
                            <button type="button" data-vr-speak-rephrase="${escapeHtml(t.strongerRephraseEn)}" class="btn-ghost h-7 rounded-lg px-2 text-[11px] font-semibold">▶ Listen Model</button>
                          </div>
                          <p class="text-[13px] font-medium leading-relaxed ink-primary">"${escapeHtml(t.strongerRephraseEn)}"</p>
                        </div>
                      ` : ''}
                    </div>`;
                }).join('')}
              </div>
            </div>
          ` : ''}

          <div class="grid gap-3 sm:grid-cols-2">
            ${strengths.length ? `<div class="surface-subtle rounded-xl border p-3.5 text-xs space-y-1.5"><div class="font-bold ink-primary">Strengths</div><ul class="list-disc pl-4 space-y-1 ink-secondary">${strengths.map(s => '<li>' + escapeHtml(s) + '</li>').join('')}</ul></div>` : ''}
            ${improvements.length ? `<div class="surface-subtle rounded-xl border p-3.5 text-xs space-y-1.5"><div class="font-bold ink-primary">Priority Fixes</div><ul class="list-disc pl-4 space-y-1 ink-secondary">${improvements.map(s => '<li>' + escapeHtml(s) + '</li>').join('')}</ul></div>` : ''}
          </div>
          ${deliveryNotes.length ? `<div class="surface-subtle rounded-xl border p-3.5 text-xs space-y-1.5"><div class="font-bold ink-primary">Spoken Delivery &amp; Pronunciation Notes</div><ul class="list-disc pl-4 space-y-1 ink-secondary">${deliveryNotes.map(s => '<li>' + escapeHtml(s) + '</li>').join('')}</ul></div>` : ''}
          ${d.nextAction ? `<div class="pillar-teal-chip rounded-xl border p-3.5 text-xs font-medium">Next Drill: ${escapeHtml(d.nextAction)}</div>` : ''}
        </article>`;
    } else {
      debriefEl.classList.add('hidden');
      debriefEl.innerHTML = '';
    }
  }
}

function startMockInterview(opts = {}) {
  stopAllAudioOutput({ resetMockSpeaking: false });
  stopAllMicrophones(true, { abortMockNetwork: true });
  revokeMockAudioUrls();
  primeTtsAudioOnGesture();

  const format = opts.format || vrPrefs.format;
  const personaId = opts.persona || vrPrefs.persona;
  const pressure = opts.pressure || vrPrefs.pressure;
  const selectedLp = opts.targetLp !== undefined ? opts.targetLp : document.getElementById('mock-lp-select').value;
  const maxTurns = format === 'rematch' ? 1 : (format === 'full_loop' ? 6 : (format === 'stress_probe' ? 3 : 4));

  let opening;
  if (format === 'rematch' && opts.rematchQuestion) {
    opening = {
      lp: selectedLp || mockSession.targetLp || 'Ownership',
      secondaryLp: '',
      stageLabel: '⚡ Rematch Probe',
      q: opts.rematchQuestion
    };
  } else {
    opening = pickOpeningMockQuestion(selectedLp, format, personaId);
  }

  const runId = ++mockSession.runId;
  mockSession.active = true;
  mockSession.completed = false;
  mockSession.persona = personaId;
  mockSession.format = format;
  mockSession.pressure = pressure;
  mockSession.targetLp = opening.lp;
  mockSession.secondaryLp = opening.secondaryLp || '';
  mockSession.maxTurns = maxTurns;
  mockSession.turnNumber = 0;
  mockSession.stageLabel = opening.stageLabel;
  mockSession.interviewerMood = 'attentive';
  mockSession.roomStartedAt = Date.now();
  mockSession.peekCount = 0;
  mockSession.peekAt = 0;
  mockSession.history = [{ role: 'interviewer', text: opening.q, probeFocus: opening.stageLabel }];
  mockSession.deliveryNotes = [];
  dropUnsentTurn();
  mockSession.unheard = false;
  mockSession.voice = 0;
  mockSession.gold = 0;
  mockSession.counted = false;
  if (typeof deliveryCoach !== 'undefined' && typeof deliveryCoach.resetSessionTelemetry === 'function') {
    deliveryCoach.resetSessionTelemetry();
  }
  if (typeof warmRnnoiseWasm === 'function') warmRnnoiseWasm();
  mockSession.debrief = null;
  mockSession.lastPbDelta = null;
  mockSession.lastWasNewPb = false;
  mockSession.vrState = 'lobby';
  setVrPhase('joining');

  const tf = document.getElementById('mock-text-form');
  if (tf) tf.classList.add('hidden');

  openVrTheater();
  renderMockInterviewUi();
  playVrJoinChime();

  // Short realistic Chime join ritual (650ms) then interviewer speaks!
  if (vrJoinTimer) { clearTimeout(vrJoinTimer); vrJoinTimer = null; }
  vrJoinTimer = setTimeout(() => {
    vrJoinTimer = null;
    if (mockSession.runId !== runId || mockSession.vrState !== 'joining') return;
    const ov = document.getElementById('vr-theater-overlay');
    if (document.hidden || !ov || ov.classList.contains('hidden')) {
      setVrPhase('candidate_ready');
      renderMockInterviewUi();
      return;
    }
    setVrPhase('interviewer_speaking');
    renderMockInterviewUi();
    speakInterviewerLine(opening.q, () => {
      if (mockSession.runId !== runId || mockSession.vrState !== 'interviewer_speaking') return;
      setVrPhase('candidate_ready');
      renderMockInterviewUi();
    }, getVrPersona(personaId).voice);
  }, vrPrefs.chimeOn ? 650 : 120);
}

async function startMockRecording() {
  if (!mockSession.active || mockSession.completed || mockSession.starting) return;
  if (['recording', 'interviewer_noting', 'debriefing', 'joining'].includes(mockSession.vrState)) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
    showToast('Microphone unavailable — use quiet Type mode');
    const tf = document.getElementById('mock-text-form');
    if (tf) tf.classList.remove('hidden');
    return;
  }
  stopAllAudioOutput({ resetMockSpeaking: false });
  stopAllMicrophones(true);
  const myRun = mockSession.runId;
  mockSession.starting = true;
  renderMockInterviewUi();
  try {
    // Strictly audio-only capture routed through RNNoise C/WASM studio DSP (video stays 100% local in vrCamera!)
    let micHandle = null;
    let stream;
    if (typeof acquireStudioMicStream === 'function') {
      micHandle = await acquireStudioMicStream({ enableRnnoise: state.rnnoiseOn !== false });
      stream = micHandle.stream;
    } else {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    }
    const appLocked = document.getElementById('app-shell').classList.contains('hidden');
    const vrClosed = document.getElementById('vr-theater-overlay').classList.contains('hidden');
    if (mockSession.runId !== myRun || !mockSession.starting || !mockSession.active || mockSession.completed || appLocked || vrClosed || document.hidden) {
      if (micHandle) micHandle.cleanup();
      else stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      mockSession.starting = false;
      renderMockInterviewUi();
      return;
    }
    const mime = pickRecorderMimeType();
    const isMp4 = mime.startsWith('audio/mp4') || mime.startsWith('audio/aac');
    let rec;
    try {
      const opts = mime ? { mimeType: mime, audioBitsPerSecond: isMp4 ? 48000 : 32000 } : { audioBitsPerSecond: 32000 };
      rec = new MediaRecorder(stream, opts);
    } catch (e) {
      rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    }
    const rawTracks = micHandle ? micHandle.rawStream.getAudioTracks() : stream.getAudioTracks();
    const track = rawTracks[0];
    if (track) {
      track.onended = () => {
        if (mockSession.vrState === 'recording' && mockSession.runId === myRun) finishMockRecording();
      };
    }
    mockSession.starting = false;
    if (!setVrPhase('recording')) {
      if (micHandle) micHandle.cleanup();
      else stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      renderMockInterviewUi();
      return;
    }
    mockSession.micHandle = micHandle;
    mockSession.stream = stream;
    mockSession.recorder = rec;
    mockSession.chunks = [];
    dropUnsentTurn();
    mockSession.unheard = false;
    mockSession.recStartedAt = Date.now();
    if (typeof deliveryCoach !== 'undefined') {
      deliveryCoach.dspMode = micHandle ? micHandle.dspMode : 'native';
      deliveryCoach.renderLiveHud();
    }
    duckVrRoomAmbience(true);
    const tf = document.getElementById('mock-text-form');
    if (tf) tf.classList.add('hidden');
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) mockSession.chunks.push(ev.data); };
    rec.start();
    startVrPresenceLoop(stream, myRun, micHandle ? micHandle.analyser : null);
    mockSession.recTimerId = setInterval(() => {
      if (mockSession.vrState !== 'recording' || mockSession.runId !== myRun) return;
      const sec = Math.floor((Date.now() - mockSession.recStartedAt) / 1000);
      if (sec >= 180) {
        finishMockRecording();
        return;
      }
      updateMockTimerText();
    }, 500);
    renderMockInterviewUi();
  } catch (err) {
    mockSession.starting = false;
    renderMockInterviewUi();
    showToast('Allow microphone permission to speak aloud');
  }
}

function finishMockRecording() {
  if (mockSession.vrState !== 'recording' || !mockSession.recorder) return;
  const runId = mockSession.runId;
  const durationSec = Math.max(1, Math.round((Date.now() - mockSession.recStartedAt) / 1000));
  if (mockSession.recTimerId) { clearInterval(mockSession.recTimerId); mockSession.recTimerId = null; }
  if (vrPresenceAnim.micSource) { try { vrPresenceAnim.micSource.disconnect(); } catch (e) {} vrPresenceAnim.micSource = null; }
  vrPresenceAnim.micAnalyser = null;
  duckVrRoomAmbience(false);

  const rec = mockSession.recorder;
  const mimeHint = rec.mimeType || pickRecorderMimeType() || 'audio/mp4';
  mockSession.recorder = null;
  mockSession.interviewerMood = 'noting';
  setVrPhase('interviewer_noting');
  renderMockInterviewUi();

  rec.onstop = async () => {
    if (mockSession.micHandle) {
      try { mockSession.micHandle.cleanup(); } catch (e) {}
      mockSession.micHandle = null;
    }
    if (mockSession.stream) {
      mockSession.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      mockSession.stream = null;
    }
    const blob = new Blob(mockSession.chunks, { type: mimeHint });
    mockSession.chunks = [];
    if (mockSession.runId !== runId) return;
    if (!blob || blob.size < 400) {
      setVrPhase('candidate_ready');
      renderMockInterviewUi();
      showToast('Recording was too short — try again');
      return;
    }
    const heard = await hearRecording(blob) || { voice: durationSec, sound: durationSec };
    if (mockSession.runId !== runId) return;
    if (heard.voice < 0.4 && heard.sound < 0.8) {
      mockSession.unheard = true;
      setVrPhase('candidate_ready');
      renderMockInterviewUi();
      return;
    }
    mockSession.voice += heard.voice;
    if (heard.voice >= VOICE.counts) payForMock('turn', { secs: heard.voice, quiet: true });
    if (blob.size > 3300000) {
      setVrPhase('candidate_ready');
      renderMockInterviewUi();
      showToast('Recording exceeded 3.3 MB (~2.5 min) — try a tighter answer');
      return;
    }
    const turnAudioUrl = URL.createObjectURL(blob);
    try {
      const audioBase64 = await blobToBase64(blob);
      if (mockSession.runId !== runId) {
        try { URL.revokeObjectURL(turnAudioUrl); } catch (e) {}
        return;
      }
      await submitMockTurn({ audioBase64, mimeType: normalizeRecordedMime(blob.type || mimeHint), durationSec, turnAudioUrl, whisper: heard.voice < VOICE.counts ? heard.sound : 0 }, runId);
    } catch (err) {
      if (mockSession.runId !== runId) { try { URL.revokeObjectURL(turnAudioUrl); } catch (e) {} return; }
      mockTurnFailed(err, runId);
    }
  };
  try {
    rec.stop();
  } catch (e) {
    setVrPhase('candidate_ready');
    cancelMockRecording(true);
    renderMockInterviewUi();
  }
}

/** the line under the interviewer's name while the AI is busy */
function sayMockWait(seconds, n, tries) {
  const el = document.getElementById('vr-state-text');
  if (el) el.textContent = aiWaitLine(seconds, n, tries);
}

/** the turn could not be sent: keep what was said, and offer to send the same answer once more */
function mockTurnFailed(err, runId) {
  if (mockSession.runId !== runId) return;
  setVrPhase('candidate_ready');
  renderMockInterviewUi();
  if (err && err.busy === false) showToast('Error: ' + err.message); // that the AI is busy stands on the stage
}

async function resendMockTurn() {
  const turn = mockSession.unsent, runId = mockSession.runId;
  if (!turn || !setVrPhase('interviewer_noting')) return;
  renderMockInterviewUi();
  try { await submitMockTurn(turn, runId); } catch (err) { mockTurnFailed(err, runId); }
}

async function submitMockTurn(turnPayload, runId) {
  const nextTurnNum = mockSession.turnNumber + 1;
  if (mockSession.abortCtrl) { try { mockSession.abortCtrl.abort(); } catch (e) {} }
  const ctrl = new AbortController();
  mockSession.abortCtrl = ctrl;
  const { turnAudioUrl, whisper, ...wirePayload } = turnPayload;
  mockSession.unsent = turnPayload; // until it has been answered, so that a busy AI never costs an answer
  let res;
  try {
    res = await askAi('/mock-interview', {
        action: 'turn',
        persona: mockSession.persona,
        format: mockSession.format,
        pressure: mockSession.pressure,
        targetLp: mockSession.targetLp,
        secondaryLp: mockSession.secondaryLp || undefined,
        turnNumber: nextTurnNum,
        maxTurns: mockSession.maxTurns,
        history: mockSession.history.map(h => ({ role: h.role, text: h.text, durationSec: h.durationSec })),
        ...wirePayload
    }, { signal: ctrl.signal, tries: 5, onWait: sayMockWait });
  } finally {
    if (mockSession.abortCtrl === ctrl) mockSession.abortCtrl = null;
  }
  const data = await res.json().catch(() => null);
  if (mockSession.runId !== runId) {
    if (turnAudioUrl) { try { URL.revokeObjectURL(turnAudioUrl); } catch (e) {} }
    return;
  }
  if (!res.ok || !data || !data.text) {
    throw Object.assign(new Error((data && data.error && data.error.message) || ('HTTP ' + res.status)), { busy: res.ok || isAiBusy(res.status, data && data.error) });
  }
  const parsed = JSON.parse(data.text);
  mockSession.unsent = null;
  const spokenIn = words => String(words || '').split(/\s+/).filter(Boolean).length / 2.2; // seconds it takes to say them
  if (wirePayload.candidateText) mockSession.voice += spokenIn(wirePayload.candidateText);
  else if (whisper) mockSession.voice += Math.min(whisper, spokenIn(parsed.candidateTranscript));
  mockSession.turnNumber = nextTurnNum;
  mockSession.history.push({
    role: 'candidate',
    text: parsed.candidateTranscript || wirePayload.candidateText || '(spoken answer)',
    durationSec: wirePayload.durationSec,
    audioUrl: turnAudioUrl || null
  });
  const noteParts = [parsed.deliveryNoteInternal];
  if (parsed.wpmEstimate) noteParts.push(parsed.wpmEstimate + ' WPM');
  if (parsed.iVsWeRatio) noteParts.push(parsed.iVsWeRatio);
  if (Array.isArray(parsed.fillerWordsDetected) && parsed.fillerWordsDetected.length) {
    noteParts.push('Fillers: ' + parsed.fillerWordsDetected.join(', '));
  }
  mockSession.deliveryNotes.push('Turn ' + nextTurnNum + ': ' + noteParts.filter(Boolean).join(' | '));

  const reply = parsed.interviewerReply || 'Thanks for sharing that.';
  mockSession.interviewerMood = parsed.interviewerMood || parsed.mood || 'attentive';
  if (parsed.stageLabel) mockSession.stageLabel = parsed.stageLabel;
  mockSession.history.push({
    role: 'interviewer',
    text: reply,
    probeFocus: parsed.probeFocus || (parsed.isInterviewComplete ? 'Wrap-up' : 'Follow-up Probe'),
    stageLabel: parsed.stageLabel || '',
    mood: mockSession.interviewerMood
  });
  mockSession.completed = Boolean(parsed.isInterviewComplete || nextTurnNum >= mockSession.maxTurns);
  const appLocked = document.getElementById('app-shell').classList.contains('hidden');
  if (appLocked) return;
  const inVrRoom = !document.getElementById('vr-theater-overlay').classList.contains('hidden') && !document.hidden;
  if (!inVrRoom) {
    setVrPhase(mockSession.completed ? 'debrief_done' : 'candidate_ready');
    renderMockInterviewUi();
    return;
  }
  setVrPhase('interviewer_speaking');
  renderMockInterviewUi();

  speakInterviewerLine(reply, () => {
    if (mockSession.runId !== runId) return;
    if (mockSession.completed) {
      requestMockDebrief();
    } else if (mockSession.vrState === 'interviewer_speaking') {
      setVrPhase('candidate_ready');
      renderMockInterviewUi();
    }
  }, getVrPersona(mockSession.persona).voice);
}

async function requestMockDebrief() {
  if (mockSession.vrState === 'debriefing') return;
  if (!mockSession.history.some(h => h.role === 'candidate')) return;
  cancelMockRecording(true);
  stopAllAudioOutput({ resetMockSpeaking: false });
  const runId = mockSession.runId;
  mockSession.completed = true;
  if (!setVrPhase('debriefing')) return;
  if (!mockSession.counted) { mockSession.counted = true; payForMock('vr_mock', { quiet: true, secs: mockSession.voice }); }
  renderMockInterviewUi();
  if (mockSession.abortCtrl) { try { mockSession.abortCtrl.abort(); } catch (e) {} }
  const ctrl = new AbortController();
  mockSession.abortCtrl = ctrl;
  try {
    const res = await askAi('/mock-interview', {
        action: 'debrief',
        persona: mockSession.persona,
        format: mockSession.format,
        pressure: mockSession.pressure,
        targetLp: mockSession.targetLp,
        secondaryLp: mockSession.secondaryLp || undefined,
        peekCount: mockSession.peekCount || 0,
        langMode: state.langMode,
        history: mockSession.history.map(h => ({ role: h.role, text: h.text, durationSec: h.durationSec })),
        deliveryNotes: mockSession.deliveryNotes
    }, { signal: ctrl.signal, tries: 6, onWait: sayMockWait });
    const data = await res.json().catch(() => null);
    if (mockSession.runId !== runId) return;
    if (!res.ok || !data || !data.text) {
      throw Object.assign(new Error((data && data.error && data.error.message) || ('HTTP ' + res.status)), { busy: res.ok || isAiBusy(res.status, data && data.error) });
    }
    mockSession.debrief = JSON.parse(data.text);
    recordVrHistoryEntry(mockSession.debrief);
    setVrPhase('debrief_done');
    // Exit theater cleanly straight into the dramatic Hiring Committee Debrief reveal!
    closeVrTheater({ abortSession: false, keepCamera: false });
    const debriefEl = document.getElementById('mock-debrief');
    if (debriefEl) { try { debriefEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
  } catch (err) {
    if (mockSession.runId !== runId) return;
    setVrPhase('debrief_done');
    renderMockInterviewUi();
    if (err && err.busy === false) showToast('Debrief failed: ' + err.message);
  } finally {
    if (mockSession.abortCtrl === ctrl) mockSession.abortCtrl = null;
  }
}

/** The bones of a story that suits this interview, and its script. They stay until Peek is pressed again. another: turn to the next story that suits it */
function toggleMockPeek(another = false) {
  const box = document.getElementById('vr-spine-peek-box');
  if (!another && !box.classList.contains('hidden')) { box.classList.add('hidden'); return; }
  const role = s => ((s.lps || []).find(x => x.lp === mockSession.targetLp) || {}).role;
  const suits = [...state.stories.filter(s => role(s) === 'Primary'), ...state.stories.filter(s => role(s) && role(s) !== 'Primary')];
  const list = suits.length ? suits : state.stories;
  if (!list.length) { showToast('No stories loaded'); return; }
  if (another) mockSession.peekAt += 1; else mockSession.peekCount += 1;
  const story = list[mockSession.peekAt % list.length];
  const key = (act, label) => `<button type="button" data-mock-peek="${act}" class="vr-glass-light h-8 rounded-full px-3 text-[11px] font-semibold text-white">${escapeHtml(label)}</button>`;
  box.innerHTML = `
    <div class="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
      <span class="min-w-0 truncate text-sm font-bold text-indigo-200">${escapeHtml(story.num)}　${escapeHtml(story.title)}</span>
      <span class="flex shrink-0 gap-1.5">${list.length > 1 ? key('another', aiSays('Another story', '別の話')) : ''}${key('hide', aiSays('Hide', 'しまう'))}</span>
    </div>
    <div class="vr-peek-page">
      <p class="font-semibold text-emerald-300">${escapeHtml(story.metric || '')}</p>
      <ol>${(story.beats || []).map((b, i) => `<li>${i + 1}. ${escapeHtml(b)}</li>`).join('')}</ol>
      ${hasScript(story) ? prompterLines(story).map(l => `<p>${escapeHtml(l.text)}</p>`).join('') : ''}
    </div>
  `;
  box.classList.remove('hidden');
}

// ---- VR INTERVIEW STUDIO EVENT WIRING ----
document.getElementById('vr-persona-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-vr-persona]');
  if (!btn) return;
  vrPrefs.persona = btn.dataset.vrPersona;
  renderVrGreenRoom();
});
document.getElementById('vr-format-rail').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-vr-format]');
  if (!btn) return;
  vrPrefs.format = btn.dataset.vrFormat;
  renderVrGreenRoom();
});
document.getElementById('vr-pressure-rail').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-vr-pressure]');
  if (!btn) return;
  vrPrefs.pressure = btn.dataset.vrPressure;
  renderVrGreenRoom();
});
document.getElementById('vr-lobby-cam-btn').addEventListener('click', () => {
  if (vrCamera.active) stopVrSelfCamera();
  else startVrSelfCamera();
});
document.getElementById('vr-lobby-miccheck-btn').addEventListener('click', toggleVrMicCheck);
document.getElementById('vr-opt-cc-btn').addEventListener('click', () => { vrPrefs.ccOn = !vrPrefs.ccOn; renderVrGreenRoom(); });
document.getElementById('vr-opt-chime-btn').addEventListener('click', () => { vrPrefs.chimeOn = !vrPrefs.chimeOn; renderVrGreenRoom(); });
document.getElementById('vr-opt-ambience-btn').addEventListener('click', () => { vrPrefs.ambienceOn = !vrPrefs.ambienceOn; renderVrGreenRoom(); });
document.getElementById('vr-opt-handsfree-btn').addEventListener('click', () => {
  vrPrefs.handsFreeOn = !vrPrefs.handsFreeOn;
  renderVrGreenRoom();
  showToast(vrPrefs.handsFreeOn ? 'Hands-Free: auto-submits after 4.5s silence' : 'Manual Done Speaking (zero auto-cutoff)');
});

document.getElementById('mock-start-btn').addEventListener('click', () => startMockInterview());
document.getElementById('mock-restart-btn').addEventListener('click', () => {
  if (mockSession.active && !mockSession.completed) openVrTheater();
  else startMockInterview();
});

document.getElementById('vr-btn-cc').addEventListener('click', () => { vrPrefs.ccOn = !vrPrefs.ccOn; renderMockInterviewUi(); });
document.getElementById('vr-btn-peek').addEventListener('click', () => toggleMockPeek());
document.getElementById('vr-spine-peek-box').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-mock-peek]');
  if (btn) toggleMockPeek(btn.dataset.mockPeek === 'another');
});
document.getElementById('vr-btn-feed').addEventListener('click', () => { vrPrefs.feedOpen = !vrPrefs.feedOpen; renderMockInterviewUi(); });
document.getElementById('vr-transcript-close').addEventListener('click', () => { vrPrefs.feedOpen = false; renderMockInterviewUi(); });
document.getElementById('vr-btn-hud').addEventListener('click', () => { vrPrefs.hudHidden = !vrPrefs.hudHidden; renderMockInterviewUi(); });
document.getElementById('vr-btn-hud-restore').addEventListener('click', () => { vrPrefs.hudHidden = false; renderMockInterviewUi(); });
document.getElementById('vr-pip-hide-btn').addEventListener('click', () => { vrPrefs.pipHidden = true; syncVrCameraVideos(); });

document.getElementById('mock-feed').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-mock-replay]');
  if (!btn) return;
  if (['recording', 'interviewer_noting', 'debriefing'].includes(mockSession.vrState)) return;
  const item = mockSession.history[Number(btn.dataset.mockReplay)];
  if (!item || !item.text) return;
  const vId = getVrPersona(mockSession.persona).voice;
  if (mockSession.vrState === 'interviewer_speaking') {
    const runId = mockSession.runId;
    speakInterviewerLine(item.text, () => {
      if (mockSession.runId !== runId) return;
      if (mockSession.completed) requestMockDebrief();
      else if (mockSession.vrState === 'interviewer_speaking') { setVrPhase('candidate_ready'); renderMockInterviewUi(); }
    }, vId);
  } else {
    speakInterviewerLine(item.text, null, vId);
  }
});

document.getElementById('mock-turn-controls').addEventListener('click', (e) => {
  if (e.target.closest('#vr-dock-cam-btn')) {
    if (vrCamera.active && !vrPrefs.pipHidden) stopVrSelfCamera();
    else startVrSelfCamera();
    return;
  }
  if (e.target.closest('#vr-dock-leave-btn')) {
    if (!vrLeaveArmed && mockSession.active && !mockSession.completed) {
      vrLeaveArmed = true;
      renderMockInterviewUi();
      if (vrLeaveTimer) clearTimeout(vrLeaveTimer);
      vrLeaveTimer = setTimeout(() => { vrLeaveArmed = false; renderMockInterviewUi(); }, 3000);
      return;
    }
    closeVrTheater({ abortSession: true, keepCamera: false });
    return;
  }
  if (e.target.closest('#vr-hf-countdown')) {
    vrPresenceAnim.silenceStartMs = 0;
    vrPresenceAnim.handsFreePausedUntil = performance.now() + 6000;
    e.target.closest('#vr-hf-countdown').classList.add('hidden');
    showToast('Paused auto-send — keep speaking');
    return;
  }
  if (e.target.closest('#mock-skip-voice-btn')) {
    stopAllAudioOutput({ resetMockSpeaking: false });
    if (mockSession.completed) requestMockDebrief();
    else { setVrPhase('candidate_ready'); startMockRecording(); }
    return;
  }
  if (e.target.closest('#mock-resend-btn')) { resendMockTurn(); return; }
  if (e.target.closest('#mock-answer-btn')) { startMockRecording(); return; }
  if (e.target.closest('#mock-done-speaking-btn')) { finishMockRecording(); return; }
  if (e.target.closest('#mock-cancel-rec-btn')) { cancelMockRecording(false); return; }
  if (e.target.closest('#mock-debrief-btn')) { requestMockDebrief(); return; }
  if (e.target.closest('#vr-view-debrief-btn')) { closeVrTheater({ abortSession: false, keepCamera: false }); return; }
  if (e.target.closest('#mock-type-toggle-btn')) {
    const f = document.getElementById('mock-text-form');
    f.classList.toggle('hidden');
    if (!f.classList.contains('hidden')) document.getElementById('mock-text-input').focus();
  }
});

document.getElementById('mock-debrief').addEventListener('click', (e) => {
  const speakBtn = e.target.closest('[data-vr-speak-rephrase]');
  if (speakBtn) {
    speakShortSnippet(speakBtn.dataset.vrSpeakRephrase);
    return;
  }
  if (e.target.closest('#vr-run-back-btn')) {
    startMockInterview({ persona: mockSession.persona, format: mockSession.format === 'rematch' ? vrPrefs.format : mockSession.format, pressure: mockSession.pressure, targetLp: mockSession.targetLp });
    return;
  }
  if (e.target.closest('#vr-rematch-weak-btn')) {
    const d = mockSession.debrief || {};
    const candHistory = mockSession.history.filter(h => h.role === 'candidate');
    const intHistory = mockSession.history.filter(h => h.role === 'interviewer');
    const maxPromptIdx = Math.max(0, Math.min(candHistory.length - 1, intHistory.length - 1));
    const idx = Math.max(0, Math.min(maxPromptIdx, Number(d.weakestTurnIndex) || 0));
    const q = (intHistory[idx] && intHistory[idx].text) || (intHistory[0] && intHistory[0].text) || '';
    if (q) startMockInterview({ format: 'rematch', rematchQuestion: q, persona: mockSession.persona, pressure: mockSession.pressure, targetLp: mockSession.targetLp });
    return;
  }
  const retryTurnBtn = e.target.closest('[data-vr-retry-turn]');
  if (retryTurnBtn) {
    const idx = Number(retryTurnBtn.dataset.vrRetryTurn);
    const intHistory = mockSession.history.filter(h => h.role === 'interviewer');
    const q = intHistory[idx] && intHistory[idx].text;
    if (q) startMockInterview({ format: 'rematch', rematchQuestion: q, persona: mockSession.persona, pressure: mockSession.pressure, targetLp: mockSession.targetLp });
  }
});

document.getElementById('mock-text-cancel').addEventListener('click', () => {
  document.getElementById('mock-text-form').classList.add('hidden');
});
document.getElementById('mock-text-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (mockSession.starting) return;
  if (mockSession.vrState !== 'candidate_ready' && mockSession.vrState !== 'interviewer_speaking') return;
  const ta = document.getElementById('mock-text-input');
  const txt = ta.value.trim();
  if (!txt || !mockSession.active || mockSession.completed) return;
  stopAllAudioOutput({ resetMockSpeaking: false });
  const runId = mockSession.runId;
  ta.value = '';
  document.getElementById('mock-text-form').classList.add('hidden');
  mockSession.interviewerMood = 'noting';
  if (!setVrPhase('interviewer_noting')) return;
  renderMockInterviewUi();
  try {
    await submitMockTurn({ candidateText: txt, durationSec: 0 }, runId);
  } catch (err) {
    mockTurnFailed(err, runId);
  }
});
