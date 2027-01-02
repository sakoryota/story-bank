// Module 02: WebCrypto AES-256-GCM Vault, Global App State, Persistence, SM-2 SRS & Theme Helpers.
// P0 INVARIANT: savePersisted() refuses writes when #app-shell is hidden or state.stories is empty.


let DEFAULT_STORIES = [];
let DEFAULT_TMAY = { general: [], mobility: [] };
let BLIND_PROMPTS = [];
let VAULT_UPDATED_AT = 0;

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function bytesToB64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
async function deriveAesKey(passphrase, saltBytes, iterations) {
  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return window.crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}
async function decryptVault(passphrase) {
  if (!window.crypto || !window.crypto.subtle) throw new Error('Open over HTTPS (e.g. GitHub Pages).');
  const salt = b64ToBytes(ENCRYPTED_PAYLOAD.salt);
  const iv = b64ToBytes(ENCRYPTED_PAYLOAD.iv);
  const ct = b64ToBytes(ENCRYPTED_PAYLOAD.ct);
  const key = await deriveAesKey(passphrase, salt, ENCRYPTED_PAYLOAD.iterations || 210000);
  const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  return JSON.parse(new TextDecoder().decode(plainBuf));
}
async function encryptVault(passphrase, payloadObj) {
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const iterations = 210000;
  const key = await deriveAesKey(passphrase, salt, iterations);
  const plainBytes = new TextEncoder().encode(JSON.stringify(payloadObj));
  const cipherBuf = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBytes);
  return {
    v: 1,
    alg: 'PBKDF2-SHA256-AES-256-GCM',
    iterations,
    salt: bytesToB64(salt),
    iv: bytesToB64(iv),
    ct: bytesToB64(new Uint8Array(cipherBuf))
  };
}

// ==================== PERSISTENCE, SRS & MIGRATION ====================
function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

function mergeStoriesWithDefaults(savedStories, defaults, isLegacy = false) {
  if (!Array.isArray(savedStories) || savedStories.length === 0) return deepClone(defaults);
  const savedById = new Map(savedStories.filter(s => s && s.id).map(s => [s.id, s]));
  const merged = deepClone(defaults).map(def => {
    const old = savedById.get(def.id);
    if (!old) return def;
    const extras = {};
    if (old.scriptLpMap && typeof old.scriptLpMap === 'object') extras.scriptLpMap = old.scriptLpMap;
    if (Array.isArray(old.practiceHistory)) extras.practiceHistory = old.practiceHistory;
    if (typeof old.updatedAt === 'number' && Number.isFinite(old.updatedAt)) extras.updatedAt = old.updatedAt;
    if ((def.vaultRev || 0) > (old.vaultRev || 0)) {
      return Object.assign({}, def, {
        practiceHistory: Array.isArray(old.practiceHistory) ? old.practiceHistory : def.practiceHistory,
        memo: (typeof old.memo === 'string' && old.memo.trim()) ? old.memo : def.memo
      });
    }
    if (isLegacy && REFRESHED_IPT_IDS.has(def.id)) {
      return Object.assign({}, def, extras, {
        memo: (typeof old.memo === 'string' && old.memo.trim()) ? old.memo : def.memo
      });
    }
    return Object.assign({}, def, extras, {
      cluster: old.cluster || def.cluster,
      title: old.title || def.title,
      metric: old.metric || def.metric,
      hook: old.hook || def.hook,
      context: typeof old.context === 'string' ? old.context : def.context,
      beats: Array.isArray(old.beats) && old.beats.length ? old.beats : def.beats,
      close: typeof old.close === 'string' ? old.close : def.close,
      lps: Array.isArray(old.lps) && old.lps.length ? old.lps : def.lps,
      probes: old.probes && typeof old.probes === 'object' ? Object.assign({}, def.probes, old.probes) : def.probes,
      script: old.script && typeof old.script === 'object' ? Object.assign({}, def.script, old.script) : def.script,
      memo: typeof old.memo === 'string' ? old.memo : def.memo
    });
  });
  savedStories.forEach(old => {
    if (old && old.id && !defaults.some(d => d.id === old.id)) {
      merged.push(deepClone(old));
    }
  });
  return merged;
}

/** what this tab has last read or written. Anything else under that name is another tab's */
let lastStored = '';
function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    lastStored = raw || '';
    if (raw) return JSON.parse(raw);
    for (const key of LEGACY_KEYS) {
      const leg = localStorage.getItem(key);
      if (leg) {
        const parsed = JSON.parse(leg);
        return {
          theme: parsed.theme || null,
          ttsRate: parsed.ttsRate || 0.95,
          stories: mergeStoriesWithDefaults(parsed.stories, DEFAULT_STORIES, true),
          tmay: parsed.tmay || deepClone(DEFAULT_TMAY),
          mastery: parsed.mastery || {},
          usedInLoop: parsed.usedInLoop || {},
          srs: parsed.srs || {},
          globalMemo: parsed.globalMemo || ''
        };
      }
    }
    return null;
  } catch (e) { return null; }
}

/** the town as this version saved it last, untouched by pages on an older one */
function loadTownCopy() {
  try { return sanitizeCastleTownState(JSON.parse(localStorage.getItem(TOWN_COPY_STORAGE_KEY))); } catch (e) { return null; }
}

/** Enters in the town's ledger what has been done in this tab (js/17). Another tab may have written meanwhile. Then its town is taken in first, not written over */
function signTown() {
  if (!state.castleTown || typeof castleSign !== 'function') return;
  try {
    const now = localStorage.getItem(STORAGE_KEY);
    if (lastStored && now && now !== lastStored) castleAdopt(castleReceive(JSON.parse(now).castleTown, state.castleTown).town);
  } catch (e) {}
  castleSign(state.castleTown, syncDeviceId());
}

let legacyKeysCleaned = false;
function savePersisted(opts = {}) {
  // P0 Empty-Vault Guard: never persist empty state while locked or wiped
  const appShellEl = document.getElementById('app-shell');
  if ((appShellEl && appShellEl.classList.contains('hidden')) || !Array.isArray(state.stories) || state.stories.length === 0) {
    return false;
  }
  try {
    if (!(opts && opts.skipCloudSync)) {
      state.localUpdatedAt = Date.now();
    }
    signTown();
    lastStored = JSON.stringify({
      schemaVersion: 8,
      localUpdatedAt: state.localUpdatedAt || Date.now(),
      vaultSyncedAt: state.vaultSyncedAt || 0,
      theme: state.theme,
      langMode: state.langMode,
      ttsRate: state.ttsRate,
      ttsVoice: state.ttsVoice,
      ttsEngine: state.ttsEngine,
      rnnoiseOn: state.rnnoiseOn !== false,
      ttsShadowMode: state.ttsShadowMode,
      drillMicOn: state.drillMicOn,
      drillAid: state.drillAid,
      aiModel: state.aiModel,
      aiDeep: state.aiDeep,
      stories: state.stories,
      tmay: state.tmay,
      mastery: state.mastery,
      usedInLoop: state.usedInLoop,
      srs: state.srs,
      globalMemo: state.globalMemo,
      healthAudit: state.healthAudit || null,
      castleTown: state.castleTown || null,
      deletedStoryIds: state.deletedStoryIds || {},
      kept: typeof soudanKeptNow === 'function' ? soudanKeptNow() : {} // earlier wordings of what was changed at the writing desk (js/41)
    });
    localStorage.setItem(STORAGE_KEY, lastStored);
    // The town once more, under a name that older versions do not know. A page still open on one of them writes over the state above, not over this (js/12 reads both)
    try { if (state.castleTown) localStorage.setItem(TOWN_COPY_STORAGE_KEY, JSON.stringify(state.castleTown)); } catch (err) {}
    if (!legacyKeysCleaned) {
      legacyKeysCleaned = true;
      LEGACY_KEYS.forEach(k => { try { localStorage.removeItem(k); } catch (err) {} });
    }
    if (!(opts && opts.skipCloudSync) && typeof markSyncDirtyAndSchedule === 'function') {
      markSyncDirtyAndSchedule();
    }
    return true;
  } catch (e) {
    // no room on this device. The cloud takes what is in memory all the same, and the next change tries again to keep it here
    showToast(aiSays('No room left in this browser. Nothing new is kept on this device: free some space, or export a backup.', 'このブラウザの保存場所がいっぱい。新しい分は、この端末に残らない。ほかのサイトの保存分を消すか、控えを書き出す。'));
    try { if (!(opts && opts.skipCloudSync) && typeof markSyncDirtyAndSchedule === 'function') markSyncDirtyAndSchedule(); } catch (err) {}
    return false;
  }
}

// SM-2 / FSRS-lite Spaced Repetition Scheduler
function updateSrsSchedule(storyId, rating) {
  const now = Date.now();
  const dayMs = 86400000;
  const cur = state.srs[storyId] || { intervalDays: 0, reps: 0, ease: 2.3, dueAt: 0 };
  let nextInterval;
  let reps = cur.reps || 0;
  let ease = cur.ease || 2.3;
  if (rating === 0) {
    reps = 0;
    nextInterval = 0; // Due immediately
    ease = Math.max(1.5, ease - 0.2);
  } else if (rating === 1) {
    reps = Math.max(1, reps);
    nextInterval = 1; // 1 day
  } else {
    reps += 1;
    nextInterval = reps === 1 ? 3 : reps === 2 ? 7 : Math.min(21, Math.round((cur.intervalDays || 3) * ease));
    ease = Math.min(2.8, ease + 0.1);
  }
  state.srs[storyId] = {
    intervalDays: nextInterval,
    reps,
    ease: Number(ease.toFixed(2)),
    lastReviewedAt: now,
    dueAt: rating === 0 ? now : now + nextInterval * dayMs
  };
}

function isStoryDue(storyId) {
  const rec = state.srs[storyId];
  if (!rec) return getMastery(storyId) < 2;
  return (rec.dueAt || 0) <= Date.now();
}

function getSrsUrgency(storyId) {
  const rec = state.srs[storyId];
  const m = getMastery(storyId);
  if (isUsed(storyId)) return 1e15;
  if (!rec) return m * 1e9;
  if (rec.dueAt <= Date.now()) return -1e12 + rec.dueAt;
  return rec.dueAt;
}

let toastTimer = null;
function showToast(msg) {
  if (typeof castleTelling === 'function' && castleTelling()) return; // while a story is told in the town, the town says it in its own words (js/39)
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('opacity-0', 'translate-y-4');
  el.classList.add('opacity-100', 'translate-y-0');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('opacity-0', 'translate-y-4');
    el.classList.remove('opacity-100', 'translate-y-0');
  }, 1900);
}

const TTS_RATES = [0.75, 0.85, 0.95, 1.0, 1.1];
const TTS_VOICES = [
  { id: 'Charon', short: 'Charon', label: 'Charon (Male · Calm)' },
  { id: 'Puck', short: 'Puck', label: 'Puck (Male · Warm)' },
  { id: 'Orus', short: 'Orus', label: 'Orus (Male · Crisp)' },
  { id: 'Fenrir', short: 'Fenrir', label: 'Fenrir (Male · Confident)' },
  { id: 'Umbriel', short: 'Umbriel', label: 'Umbriel (Male · Easy-going)' },
  { id: 'Kore', short: 'Kore', label: 'Kore (Female · Clear)' },
  { id: 'Aoede', short: 'Aoede', label: 'Aoede (Female · Natural)' },
  { id: 'Zephyr', short: 'Zephyr', label: 'Zephyr (Female · Bright)' }
];
const TTS_AUDIO_CACHE_NAME = 'story-bank-tts-audio-v1';
const SILENT_WAV_DATA_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
let saved = null;
const state = {
  theme: (() => {
    try {
      const s = localStorage.getItem(THEME_PREF_KEY);
      if (s === 'dark' || s === 'light') return s;
      return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    } catch (e) { return 'light'; }
  })(),
  langMode: 'bilingual', // 'bilingual' (EN + JP cues) | 'en' (English only)
  localUpdatedAt: 0,
  vaultSyncedAt: 0,
  deletedStoryIds: {},
  kept: {},
  stories: [],
  tmay: { general: [], mobility: [] },
  mastery: {},
  usedInLoop: {}, // { [id]: 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | true }
  srs: {},
  castleTown: null,
  globalMemo: '',
  healthAudit: null,
  healthFilter: 'all',
  healthRunning: false,
  view: 'memorize',
  memMode: 'prep', // 'prep' | 'loop'
  loopHideUsed: true,
  recallCardsMode: false,
  revealedCardFields: new Set(),
  cmdkActiveIndex: 0,
  focusCollapsed: false,
  practiceMode: 'drill',
  selectedLp: '',
  selectedCluster: '',
  masteryFilter: 'all',
  matrixSearch: '',
  matrixOpenLp: null,
  tmayVersion: 'general',
  // Drawer
  drawerStoryId: null,
  drawerActiveLp: null,
  drawerTab: 'memorize',
  drawerWorkspace: 'script', // 'script' | 'probes' | 'coach'
  drawerRecallLevel: 0, // 0=Off, 1=Hide Beats, 2=Full Blind (Beats+Hook+Metric+Shifts)
  drawerRevealedBeats: new Set(),
  drawerLpGuideOpen: false,
  scriptShowLines: true,
  scriptFocusMode: 'active',
  scriptEditLines: false,
  ttsRate: 0.95,
  ttsVoice: 'Charon',
  ttsEngine: 'cloud', // 'cloud' (natural voice by Gemini) | 'offline' (Kokoro on this device)
  rnnoiseOn: true,    // Studio C/WASM RNNoise AudioWorklet denoiser
  ttsShadowMode: false, // false=Play All, true=1-Sentence Shadow
  editStashedAngles: null,
  // Drill
  drillPhase: 'prompt',
  drillLpFilter: '',
  drillWeakOnly: false,
  drillMicOn: true,
  drillPickedStoryId: null,
  drillAid: 'stuck', // what helps while speaking: 'stuck' | 'beats' | 'script' (js/32)
  // AI Coach: who answers, and whether they take longer over it (js/38)
  aiModel: 'helium',
  aiDeep: false,
  drillStuck: null, // the lines that were needed in the answer just given
  drillQueue: [],
  drillSessionTotal: 6,
  drillSessionDone: 0,
  currentPromptId: 'P1',
  drillHintVisible: false,
  drillScriptVisible: false,
  drillScriptFocusLp: null,
  pacerElapsed: 0,
  pacerRunning: false,
  pacerInterval: null,
  showExactClock: false,
  probeSprintSec: 0,
  probeSprintInterval: null
};

function getStoryById(id) { return state.stories.find(s => s.id === id); }
function getPromptById(id) { return BLIND_PROMPTS.find(p => p.id === id) || BLIND_PROMPTS[0]; }
function getMastery(id) { return state.mastery[id] ?? 0; }
function getUsedRound(id) {
  const v = state.usedInLoop[id];
  if (!v) return '';
  return typeof v === 'string' ? v : 'Used';
}
function isUsed(id) { return Boolean(state.usedInLoop[id]); }
function cycleUsedRound(id) {
  const order = ['', 'R1', 'R2', 'R3', 'R4', 'R5'];
  const cur = getUsedRound(id);
  const idx = order.indexOf(cur === 'Used' ? 'R1' : cur);
  const next = order[(idx + 1) % order.length];
  if (next) state.usedInLoop[id] = next;
  else delete state.usedInLoop[id];
}
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function roleWeight(role) { return role === 'Primary' ? 1 : role === 'Backup' ? 2 : 3; }
function formatClock(sec) { return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }

// Lightweight Feature Lifecycle Registry so new modules don't tightly couple to core boot/lock/settings files.
const SB = {
  hooks: {
    onLockPre: [],
    onLockDomClear: [],
    onLangChange: [],
    onDataSynced: [],
    onUnlock: [], // the passphrase has given its key (syncSession.encKey)
    modalIds: []
  },
  registerFeature({ onLockPre, onLockDomClear, onLangChange, onDataSynced, onUnlock, modalId } = {}) {
    if (typeof onLockPre === 'function') this.hooks.onLockPre.push(onLockPre);
    if (typeof onLockDomClear === 'function') this.hooks.onLockDomClear.push(onLockDomClear);
    if (typeof onLangChange === 'function') this.hooks.onLangChange.push(onLangChange);
    if (typeof onDataSynced === 'function') this.hooks.onDataSynced.push(onDataSynced);
    if (typeof onUnlock === 'function') this.hooks.onUnlock.push(onUnlock);
    if (typeof modalId === 'string' && modalId && !this.hooks.modalIds.includes(modalId)) {
      this.hooks.modalIds.push(modalId);
    }
  },
  runHooks(name, arg) {
    const list = this.hooks[name];
    if (!Array.isArray(list)) return;
    for (const fn of list) {
      try { fn(arg); } catch (e) {}
    }
  }
};

function syncBodyScrollLock() {
  const vrEl = document.getElementById('vr-theater-overlay');
  const conflictEl = document.getElementById('sync-conflict-modal');
  const extraModalOpen = SB.hooks.modalIds.some(id => {
    const el = document.getElementById(id);
    return Boolean(el && !el.classList.contains('hidden'));
  });
  const anyOpen = Boolean(state.drawerStoryId) ||
    extraModalOpen ||
    Boolean(vrEl && !vrEl.classList.contains('hidden')) ||
    Boolean(conflictEl && !conflictEl.classList.contains('hidden')) ||
    !document.getElementById('cmdk-modal').classList.contains('hidden') ||
    !document.getElementById('ai-chat-modal').classList.contains('hidden') ||
    !document.getElementById('data-modal').classList.contains('hidden');
  document.body.classList.toggle('overflow-hidden', anyOpen);
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  try { localStorage.setItem(THEME_PREF_KEY, state.theme); } catch (e) {}
  const lbl = state.theme === 'dark' ? 'Dark' : 'Paper';
  const el1 = document.getElementById('theme-label');
  const el2 = document.getElementById('lock-theme-label');
  if (el1) el1.textContent = lbl;
  if (el2) el2.textContent = lbl;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', state.theme === 'dark' ? '#09090B' : '#F5F5F7');
}

function getLpDescriptionText(lp) {
  const g = LP_GUIDE[lp];
  if (!g) return '';
  return state.langMode === 'en' ? g.en : g.ja;
}
