// Module 10: Zero-Knowledge E2E Cloud Sync Engine (PBKDF2->HKDF->AES-256-GCM+AAD, Iterative CAS 409 Loop, Smart Merge, Conflict Modal & Lock Wipe).

// ==================== ZERO-KNOWLEDGE E2E CLOUD SYNC ENGINE ====================
const syncSession = {
  encKey: null,
  vaultId: null,
  authToken: null,
  genId: 0,
  mutationSeq: 0,
  paused: false,
  inflight: false,
  status: 'local', // 'local' | 'syncing' | 'synced' | 'offline' | 'conflict' | 'decrypt_error' | 'error'
  lastError: '',
  debounceTimer: null,
  abortCtrl: null,
  pendingConflict: null,
  broadcast: null,
  deleteArmed: false
};

function getOrCreateSyncDeviceId() {
  try {
    const raw = localStorage.getItem(SYNC_META_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.deviceId === 'string' && parsed.deviceId.length >= 6) return parsed.deviceId;
    }
  } catch (e) {}
  const ua = (navigator.userAgent || '').toLowerCase();
  const prefix = /iphone|ipad/.test(ua) ? 'ios' : /mac/.test(ua) ? 'mac' : /android/.test(ua) ? 'and' : 'web';
  return prefix + '-' + Math.random().toString(36).slice(2, 10);
}

function loadSyncMeta() {
  try {
    const raw = localStorage.getItem(SYNC_META_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          rev: Number.isInteger(parsed.rev) && parsed.rev >= 0 ? parsed.rev : 0,
          lastSyncedAt: Number.isFinite(Number(parsed.lastSyncedAt)) ? Number(parsed.lastSyncedAt) : 0,
          dirty: Boolean(parsed.dirty),
          base: parsed.base && typeof parsed.base === 'object' ? parsed.base : null,
          deviceId: typeof parsed.deviceId === 'string' && parsed.deviceId ? parsed.deviceId : getOrCreateSyncDeviceId()
        };
      }
    }
  } catch (e) {}
  return { rev: 0, lastSyncedAt: 0, dirty: false, base: null, deviceId: getOrCreateSyncDeviceId() };
}

let syncMeta = loadSyncMeta();
function saveSyncMeta() {
  try {
    localStorage.setItem(SYNC_META_STORAGE_KEY, JSON.stringify({
      rev: syncMeta.rev || 0,
      lastSyncedAt: syncMeta.lastSyncedAt || 0,
      dirty: Boolean(syncMeta.dirty),
      base: syncMeta.base || null,
      deviceId: syncMeta.deviceId || getOrCreateSyncDeviceId()
    }));
  } catch (e) {}
}

/** this browser's name in the ledger of the town (js/17). It has to be the same one tomorrow */
function syncDeviceId() {
  try { if (!localStorage.getItem(SYNC_META_STORAGE_KEY)) saveSyncMeta(); } catch (e) {}
  return syncMeta.deviceId;
}

/** Remembers what the town of this revision counted. When a page on a version without ledgers has written the next one, the difference is what it has done */
function noteCloudTown(rev, town) {
  const t = typeof castleCounts === 'function' ? sanitizeCastleTownState(town) : null;
  syncMeta.base = t ? { rev, mark: castleCounts(t) } : null;
  saveSyncMeta();
}
function cloudTownMark() {
  return syncMeta.base && syncMeta.base.rev === syncMeta.rev ? syncMeta.base.mark : null;
}

function bytesToHex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

async function deriveSyncCredentials(passphrase) {
  if (!passphrase || !window.crypto || !window.crypto.subtle) return null;
  const enc = new TextEncoder();
  const pbkdf2Base = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(String(passphrase)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const masterBits = await window.crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(SYNC_SALT_STR), iterations: 210000, hash: 'SHA-256' },
    pbkdf2Base,
    256
  );
  const hkdfKey = await window.crypto.subtle.importKey('raw', masterBits, 'HKDF', false, ['deriveKey', 'deriveBits']);
  const zeroSalt = new Uint8Array(32);
  const encKey = await window.crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: zeroSalt, info: enc.encode('sb:v1:enc') },
    hkdfKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
  const vaultBits = await window.crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: zeroSalt, info: enc.encode('sb:v1:vault-id') },
    hkdfKey,
    256
  );
  const authBits = await window.crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: zeroSalt, info: enc.encode('sb:v1:auth') },
    hkdfKey,
    256
  );
  return {
    encKey,
    vaultId: bytesToHex(new Uint8Array(vaultBits)),
    authToken: bytesToHex(new Uint8Array(authBits))
  };
}

async function encryptSyncBundle(bundleObj, targetRev, creds) {
  const enc = new TextEncoder();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const aad = enc.encode('sb:v1:' + creds.vaultId + ':' + Number(targetRev));
  const plainBytes = enc.encode(JSON.stringify(bundleObj));
  const ctBuf = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: aad },
    creds.encKey,
    plainBytes
  );
  return {
    v: 1,
    alg: 'A256GCM',
    iv: bytesToB64(iv),
    ct: bytesToB64(new Uint8Array(ctBuf))
  };
}

async function decryptSyncEnvelope(envelope, rev, creds) {
  if (!envelope || typeof envelope !== 'object' || envelope.v !== 1 || envelope.alg !== 'A256GCM') {
    throw new Error('Invalid encrypted sync envelope');
  }
  const iv = b64ToBytes(envelope.iv);
  if (iv.byteLength !== 12) throw new Error('Invalid sync IV length');
  const ct = b64ToBytes(envelope.ct);
  const aad = new TextEncoder().encode('sb:v1:' + creds.vaultId + ':' + Number(rev));
  const plainBuf = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: aad },
    creds.encKey,
    ct
  );
  return JSON.parse(new TextDecoder().decode(plainBuf));
}

function storyContentFingerprint(story) {
  if (!story || typeof story !== 'object') return '';
  return JSON.stringify({
    title: String(story.title || '').trim(),
    metric: String(story.metric || '').trim(),
    hook: String(story.hook || '').trim(),
    context: String(story.context || '').trim(),
    beats: Array.isArray(story.beats) ? story.beats.map(b => String(b || '').trim()) : [],
    close: String(story.close || '').trim(),
    lps: Array.isArray(story.lps) ? story.lps.map(a => ({ lp: a.lp, role: a.role, jp: a.jp, leadEn: a.leadEn, closeEn: a.closeEn })) : [],
    probes: story.probes || {},
    script: story.script || {},
    memo: String(story.memo || '').trim()
  });
}

function storyRichnessScore(story) {
  if (!story || typeof story !== 'object') return 0;
  const sc = story.script || {};
  return (
    String(story.title || '').length +
    String(story.hook || '').length +
    String(story.context || '').length +
    String(sc.open || '').length +
    String(sc.st || '').length +
    String(sc.action || '').length +
    String(sc.result || '').length +
    String(story.memo || '').length
  );
}

function mergePracticeHistoryLists(a, b) {
  const map = new Map();
  const pushList = (arr) => {
    if (!Array.isArray(arr)) return;
    arr.forEach(item => {
      if (!item || typeof item !== 'object') return;
      const k = String(item.ts || '') + ':' + String(item.totalScore || '');
      if (!map.has(k)) map.set(k, item);
    });
  };
  pushList(a);
  pushList(b);
  return Array.from(map.values())
    .sort((x, y) => (Number(x.ts) || 0) - (Number(y.ts) || 0))
    .slice(-15);
}

function mergeSyncBundles(local, remote, lastSyncedAt = 0, townMark = null) {
  const loc = (local && typeof local === 'object') ? local : {};
  const rem = (remote && typeof remote === 'object') ? remote : {};
  const locTs = Number(loc.localUpdatedAt) || 0;
  const remTs = Number(rem.localUpdatedAt) || 0;
  const sinceTs = Number(lastSyncedAt) || 0;

  const locStories = Array.isArray(loc.stories) ? loc.stories : [];
  const remStories = Array.isArray(rem.stories) ? rem.stories : [];
  const locMap = new Map(locStories.filter(s => s && s.id).map(s => [s.id, s]));
  const remMap = new Map(remStories.filter(s => s && s.id).map(s => [s.id, s]));
  const allIds = [];
  locStories.forEach(s => { if (s && s.id && !allIds.includes(s.id)) allIds.push(s.id); });
  remStories.forEach(s => { if (s && s.id && !allIds.includes(s.id)) allIds.push(s.id); });

  const deletedStoryIds = {};
  [loc.deletedStoryIds, rem.deletedStoryIds].forEach(mapObj => {
    if (!mapObj || typeof mapObj !== 'object') return;
    for (const [id, ts] of Object.entries(mapObj)) {
      const n = Number(ts) || 0;
      if (n > (deletedStoryIds[id] || 0)) deletedStoryIds[id] = n;
    }
  });

  const conflictingStoryIds = [];
  const mergedStories = allIds.map(id => {
    const a = locMap.get(id);
    const b = remMap.get(id);
    const delTs = deletedStoryIds[id] || 0;
    if (a && !b) {
      if (delTs > (Number(a.updatedAt) || 0)) return null;
      return deepClone(a);
    }
    if (!a && b) {
      if (delTs > (Number(b.updatedAt) || 0)) return null;
      return deepClone(b);
    }
    const sameText = storyContentFingerprint(a) === storyContentFingerprint(b);
    const mergedHist = mergePracticeHistoryLists(a.practiceHistory, b.practiceHistory);
    if (sameText) {
      const out = deepClone((Number(b.updatedAt) || 0) > (Number(a.updatedAt) || 0) ? b : a);
      out.practiceHistory = mergedHist;
      return out;
    }
    const aUp = Number(a.updatedAt) || 0;
    const bUp = Number(b.updatedAt) || 0;
    const bothTouchedSinceSync = sinceTs > 0
      ? (aUp > sinceTs && bUp > sinceTs)
      : (aUp > 0 && bUp > 0 ? true : !(aUp > 0 || bUp > 0));
    if (bothTouchedSinceSync) conflictingStoryIds.push(id);
    let winner;
    if (aUp !== bUp) winner = aUp > bUp ? a : b;
    else if (locTs !== remTs) winner = locTs > remTs ? a : b;
    else winner = storyRichnessScore(a) >= storyRichnessScore(b) ? a : b;
    const out = deepClone(winner);
    out.practiceHistory = mergedHist;
    if (!out.memo && (a.memo || b.memo)) out.memo = a.memo || b.memo;
    return out;
  }).filter(Boolean);

  const mastery = {};
  new Set([...Object.keys(loc.mastery || {}), ...Object.keys(rem.mastery || {})]).forEach(k => {
    mastery[k] = Math.max(Number((loc.mastery || {})[k]) || 0, Number((rem.mastery || {})[k]) || 0);
  });

  const srs = {};
  new Set([...Object.keys(loc.srs || {}), ...Object.keys(rem.srs || {})]).forEach(k => {
    const sa = (loc.srs || {})[k];
    const sb = (rem.srs || {})[k];
    if (sa && !sb) srs[k] = deepClone(sa);
    else if (!sa && sb) srs[k] = deepClone(sb);
    else {
      const ta = Number(sa.lastReviewedAt || sa.dueAt || 0);
      const tb = Number(sb.lastReviewedAt || sb.dueAt || 0);
      srs[k] = deepClone(tb > ta ? sb : sa);
    }
  });

  const usedInLoop = remTs > locTs
    ? Object.assign({}, loc.usedInLoop || {}, rem.usedInLoop || {})
    : Object.assign({}, rem.usedInLoop || {}, loc.usedInLoop || {});

  const chatMap = new Map();
  const mergeChat = (arr) => {
    if (!Array.isArray(arr)) return;
    arr.forEach(sess => {
      if (!sess || !sess.id || !Array.isArray(sess.messages)) return;
      const prev = chatMap.get(sess.id);
      if (!prev) { chatMap.set(sess.id, deepClone(sess)); return; }
      const prevScore = (prev.messages.length * 1e12) + (Number(prev.updatedAt) || 0);
      const curScore = (sess.messages.length * 1e12) + (Number(sess.updatedAt) || 0);
      if (curScore > prevScore) chatMap.set(sess.id, deepClone(sess));
    });
  };
  mergeChat(loc.aiChatSessions);
  mergeChat(rem.aiChatSessions);
  const aiChatSessions = Array.from(chatMap.values())
    .sort((x, y) => (Number(y.updatedAt) || 0) - (Number(x.updatedAt) || 0))
    .slice(0, 30);

  const vrMap = new Map();
  const mergeVr = (arr) => {
    if (!Array.isArray(arr)) return;
    arr.forEach(item => {
      if (!item || typeof item !== 'object') return;
      const k = String(item.ts || '') + ':' + String(item.totalScore || '');
      if (!vrMap.has(k)) vrMap.set(k, deepClone(item));
    });
  };
  mergeVr(loc.vrHistory);
  mergeVr(rem.vrHistory);
  const vrHistory = Array.from(vrMap.values())
    .sort((x, y) => (Number(y.ts) || 0) - (Number(x.ts) || 0))
    .slice(0, 15);

  let healthAudit = null;
  const ha = loc.healthAudit && typeof loc.healthAudit === 'object' ? loc.healthAudit : null;
  const hb = rem.healthAudit && typeof rem.healthAudit === 'object' ? rem.healthAudit : null;
  if (ha && hb) healthAudit = (Number(hb.auditedAt) || 0) > (Number(ha.auditedAt) || 0) ? deepClone(hb) : deepClone(ha);
  else healthAudit = deepClone(ha || hb || null);

  const castleTown = typeof mergeCastleTownStates === 'function'
    ? mergeCastleTownStates(loc.castleTown, rem.castleTown, townMark)
    : deepClone(rem.castleTown || loc.castleTown || null);

  const tmay = remTs > locTs
    ? (rem.tmay || loc.tmay || deepClone(DEFAULT_TMAY))
    : (loc.tmay || rem.tmay || deepClone(DEFAULT_TMAY));
  const globalMemo = remTs > locTs
    ? (typeof rem.globalMemo === 'string' && rem.globalMemo ? rem.globalMemo : (loc.globalMemo || ''))
    : (typeof loc.globalMemo === 'string' && loc.globalMemo ? loc.globalMemo : (rem.globalMemo || ''));

  return {
    merged: {
      v: 1,
      localUpdatedAt: Math.max(locTs, remTs, Date.now()),
      vaultSyncedAt: Math.max(Number(loc.vaultSyncedAt) || 0, Number(rem.vaultSyncedAt) || 0),
      deletedStoryIds,
      stories: mergedStories,
      tmay,
      mastery,
      usedInLoop,
      srs,
      globalMemo,
      healthAudit,
      castleTown,
      aiChatSessions,
      vrHistory,
      theme: remTs > locTs ? (rem.theme || loc.theme) : (loc.theme || rem.theme),
      langMode: remTs > locTs ? (rem.langMode || loc.langMode) : (loc.langMode || rem.langMode),
      ttsRate: remTs > locTs ? (rem.ttsRate || loc.ttsRate) : (loc.ttsRate || rem.ttsRate),
      ttsVoice: remTs > locTs ? (rem.ttsVoice || loc.ttsVoice) : (loc.ttsVoice || rem.ttsVoice)
    },
    conflictingStoryIds
  };
}

function buildLocalSyncBundle() {
  signTown();
  return {
    v: 1,
    localUpdatedAt: state.localUpdatedAt || 0,
    vaultSyncedAt: state.vaultSyncedAt || 0,
    deletedStoryIds: deepClone(state.deletedStoryIds || {}),
    stories: deepClone(state.stories || []),
    tmay: deepClone(state.tmay || DEFAULT_TMAY),
    mastery: deepClone(state.mastery || {}),
    usedInLoop: deepClone(state.usedInLoop || {}),
    srs: deepClone(state.srs || {}),
    globalMemo: state.globalMemo || '',
    healthAudit: state.healthAudit ? deepClone(state.healthAudit) : null,
    castleTown: state.castleTown ? deepClone(state.castleTown) : null,
    aiChatSessions: deepClone((aiChatSessions || []).slice(0, 30)),
    vrHistory: deepClone((vrHistory || []).slice(0, 15)),
    theme: state.theme,
    langMode: state.langMode,
    ttsRate: state.ttsRate,
    ttsVoice: state.ttsVoice,
    ttsEngine: state.ttsEngine,
    rnnoiseOn: state.rnnoiseOn !== false
  };
}

function sanitizeHealthAuditData(raw) {
  const data = stripProtoKeys(raw);
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  if (typeof data.overallScore !== 'number' && !Array.isArray(data.storyCards)) return null;
  return {
    overallGrade: String(data.overallGrade || 'B').slice(0, 4),
    overallScore: Math.max(0, Math.min(100, Math.round(Number(data.overallScore) || 0))),
    executiveSummary: String(data.executiveSummary || '').slice(0, 600),
    loopFlowIssues: Array.isArray(data.loopFlowIssues) ? data.loopFlowIssues.slice(0, 6).map(it => ({
      title: String(it?.title || '').slice(0, 140),
      affectedStoryIds: Array.isArray(it?.affectedStoryIds) ? it.affectedStoryIds.map(s => String(s || '').slice(0, 64)).slice(0, 10) : [],
      severity: String(it?.severity || 'medium').slice(0, 16),
      diagnosis: String(it?.diagnosis || '').slice(0, 420),
      fixStrategy: String(it?.fixStrategy || '').slice(0, 360)
    })) : [],
    storyCards: Array.isArray(data.storyCards) ? data.storyCards.slice(0, 30).map(sc => ({
      storyId: String(sc?.storyId || '').slice(0, 64),
      grade: String(sc?.grade || 'B').slice(0, 4),
      score: Math.max(0, Math.min(100, Math.round(Number(sc?.score) || 0))),
      topIssue: String(sc?.topIssue || '').slice(0, 220),
      imageryScore: Math.max(0, Math.min(100, Math.round(Number(sc?.imageryScore) || 0))),
      iOwnershipScore: Math.max(0, Math.min(100, Math.round(Number(sc?.iOwnershipScore) || 0))),
      situationRedundancyFlag: Boolean(sc?.situationRedundancyFlag),
      prescriptions: Array.isArray(sc?.prescriptions) ? sc.prescriptions.slice(0, 3).map(p => ({
        category: String(p?.category || 'imagery').slice(0, 32),
        severity: String(p?.severity || 'medium').slice(0, 16),
        diagnosis: String(p?.diagnosis || '').slice(0, 360),
        clarifyingQuestions: Array.isArray(p?.clarifyingQuestions) ? p.clarifyingQuestions.map(q => String(q || '').slice(0, 220)).slice(0, 4) : [],
        targetOutcome: String(p?.targetOutcome || '').slice(0, 240)
      })) : []
    })) : [],
    lpGapRecommendations: Array.isArray(data.lpGapRecommendations) ? data.lpGapRecommendations.slice(0, 8).map(g => ({
      lp: String(g?.lp || '').slice(0, 80),
      risk: String(g?.risk || 'weak').slice(0, 16),
      suggestion: String(g?.suggestion || '').slice(0, 320)
    })) : [],
    auditedAt: Number.isFinite(Number(data.auditedAt)) ? Number(data.auditedAt) : Date.now()
  };
}

function sanitizeSyncedAiChats(rawList) {
  const clean = stripProtoKeys(rawList);
  if (!Array.isArray(clean)) return [];
  return clean
    .filter(s => s && typeof s === 'object' && typeof s.id === 'string' && Array.isArray(s.messages))
    .slice(0, 30)
    .map(s => ({
      id: String(s.id).slice(0, 64),
      title: String(s.title || 'Chat').slice(0, 80),
      storyId: typeof s.storyId === 'string' ? s.storyId.slice(0, 64) : '',
      updatedAt: Number.isFinite(Number(s.updatedAt)) ? Number(s.updatedAt) : Date.now(),
      messages: s.messages
        .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .slice(-40)
        .map(m => ({
          role: m.role,
          content: m.content.slice(0, 20000),
          draft: (m.draft && typeof m.draft === 'object' && !Array.isArray(m.draft)) ? stripProtoKeys(m.draft) : null,
          draftStoryId: typeof m.draftStoryId === 'string' ? m.draftStoryId.slice(0, 64) : null,
          by: typeof m.by === 'string' ? m.by.slice(0, 40) : ''
        }))
    }))
    .filter(s => s.messages.length > 0);
}

function sanitizeSyncedVrHistory(rawList) {
  const clean = stripProtoKeys(rawList);
  if (!Array.isArray(clean)) return [];
  return clean
    .filter(x => x && typeof x === 'object' && typeof x.totalScore === 'number' && Number.isFinite(x.totalScore))
    .slice(0, 15)
    .map(x => ({
      ts: Number.isFinite(Number(x.ts)) ? Number(x.ts) : Date.now(),
      persona: String(x.persona || 'bar_raiser').slice(0, 32),
      format: ['deep_dive', 'full_loop', 'stress_probe', 'rematch'].includes(x.format) ? x.format : 'deep_dive',
      pressure: ['standard', 'tough', 'cold'].includes(x.pressure) ? x.pressure : 'standard',
      targetLp: String(x.targetLp || 'Behavioral').slice(0, 80),
      totalScore: Math.max(0, Math.min(100, Math.round(Number(x.totalScore)))),
      verdict: String(x.verdict || 'Evaluated').slice(0, 40),
      nextAction: String(x.nextAction || '').slice(0, 220)
    }));
}

function applySyncBundleToLocal(bundle, newRev, { broadcast = true, keepDirty = false, exact = false } = {}) {
  const data = sanitizeImportedBackup(bundle);
  if (Array.isArray(data.stories) && data.stories.length > 0) {
    state.stories = mergeStoriesWithDefaults(data.stories, DEFAULT_STORIES, false);
  }
  if (data.tmay) state.tmay = Object.assign(deepClone(DEFAULT_TMAY), data.tmay);
  if (data.mastery) state.mastery = data.mastery;
  if (data.usedInLoop) state.usedInLoop = data.usedInLoop;
  if (data.srs) state.srs = data.srs;
  if (typeof data.globalMemo === 'string') state.globalMemo = data.globalMemo;
  if (data.healthAudit) state.healthAudit = sanitizeHealthAuditData(data.healthAudit);
  let townOwed = false;
  if (data.castleTown && typeof castleReceive === 'function') {
    const here = !syncMeta.rev && !keepDirty ? null : state.castleTown; // a device that has never synced has nothing of its own
    const got = castleReceive(bundle.castleTown, here, { mark: cloudTownMark(), exact });
    castleAdopt(got.town);
    townOwed = got.more;
  }
  if (data.deletedStoryIds) state.deletedStoryIds = data.deletedStoryIds;
  if (Number.isFinite(Number(bundle && bundle.localUpdatedAt))) {
    state.localUpdatedAt = Number(bundle.localUpdatedAt);
  }
  if (data.theme) { state.theme = data.theme; applyTheme(); }
  if (data.langMode) {
    state.langMode = data.langMode;
    const lbl = document.getElementById('lang-label');
    if (lbl) lbl.textContent = state.langMode === 'bilingual' ? 'EN + JP' : 'EN Only';
  }
  if (data.ttsRate) state.ttsRate = data.ttsRate;
  if (data.ttsVoice) state.ttsVoice = getTtsVoiceMeta(data.ttsVoice).id;
  if (data.ttsEngine) state.ttsEngine = ttsEngineOf(data.ttsEngine);
  if (typeof data.rnnoiseOn === 'boolean') state.rnnoiseOn = data.rnnoiseOn;

  if (Array.isArray(bundle && bundle.aiChatSessions)) {
    aiChatSessions = sanitizeSyncedAiChats(bundle.aiChatSessions);
    saveAiChatSessions({ skipCloudSync: true });
    renderAiChatSidebar();
  }
  if (Array.isArray(bundle && bundle.vrHistory)) {
    vrHistory = sanitizeSyncedVrHistory(bundle.vrHistory);
    saveVrHistory({ skipCloudSync: true });
  }

  savePersisted({ skipCloudSync: true });
  if (typeof newRev === 'number' && Number.isInteger(newRev) && newRev >= 0) {
    syncMeta.rev = newRev;
  }
  syncMeta.lastSyncedAt = Date.now();
  syncMeta.dirty = Boolean(keepDirty);
  saveSyncMeta();

  const asked = { id: state.currentPromptId, story: state.drillPickedStoryId, done: state.drillSessionDone };
  buildDrillQueue();
  if ((state.view === 'practice' || drillOnStage()) && state.drillQueue.includes(asked.id)) { // the question on the screen stays there
    state.currentPromptId = asked.id;
    state.drillPickedStoryId = asked.story;
    state.drillSessionDone = asked.done;
  }
  renderProgress();
  if (state.drawerStoryId && !getStoryById(state.drawerStoryId)) {
    drawerEditDirty = false;
    closeDrawer();
  } else if (state.drawerStoryId && !drawerEditDirty) {
    renderDrawer();
  }
  if (state.view === 'memorize') renderMemorize();
  else if (state.view === 'matrix') renderMatrix();
  else if (state.view === 'health') renderHealthView();
  else if (state.view === 'practice') renderPracticeSubmode();
  SB.runHooks('onDataSynced', { rev: syncMeta.rev });

  if (broadcast && syncSession.broadcast) {
    try { syncSession.broadcast.postMessage({ type: 'sync-applied', rev: syncMeta.rev, deviceId: syncMeta.deviceId }); } catch (e) {}
  }
  if (townOwed) markSyncDirtyAndSchedule();
}

function renderSyncStatusUi() {
  const dot = document.getElementById('sync-status-dot');
  const lbl = document.getElementById('sync-status-label');
  const mDot = document.getElementById('sync-modal-dot');
  const mMeta = document.getElementById('sync-modal-meta');
  const map = {
    local: { color: 'var(--stone-dot)', text: 'Local' },
    syncing: { color: 'var(--p-indigo-bar)', text: 'Syncing…' },
    synced: { color: 'var(--ready)', text: 'Synced' },
    offline: { color: 'var(--amber)', text: 'Offline' },
    conflict: { color: 'var(--p-terra-bar)', text: 'Conflict' },
    decrypt_error: { color: 'var(--p-terra-bar)', text: 'Key Issue' },
    error: { color: 'var(--amber)', text: 'Retry' }
  };
  const cur = map[syncSession.status] || map.local;
  if (dot) dot.style.backgroundColor = cur.color;
  if (lbl) lbl.textContent = cur.text;
  if (mDot) mDot.style.backgroundColor = cur.color;
  if (mMeta) {
    if (!syncSession.encKey) {
      mMeta.textContent = 'Locked / Local only';
    } else if (syncSession.status === 'decrypt_error') {
      mMeta.textContent = 'Cloud copy encrypted with a different passphrase. Click Sync Now to resolve.';
    } else if (syncMeta.lastSyncedAt) {
      const d = new Date(syncMeta.lastSyncedAt);
      const t = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      mMeta.textContent = 'Rev #' + (syncMeta.rev || 0) + ' · Last synced ' + t + (syncMeta.dirty ? ' · Pending upload' : ' · Up to date');
    } else {
      mMeta.textContent = 'Ready to sync (Rev #' + (syncMeta.rev || 0) + ')';
    }
  }
}

function openSyncConflictModal(conflictInfo) {
  syncSession.pendingConflict = conflictInfo;
  syncSession.paused = true;
  syncSession.status = conflictInfo.isDecryptError ? 'decrypt_error' : 'conflict';
  renderSyncStatusUi();

  const modal = document.getElementById('sync-conflict-modal');
  const titleEl = document.getElementById('sync-conflict-title');
  const sumEl = document.getElementById('sync-conflict-summary');
  const mergeBtn = document.getElementById('sync-conflict-merge-btn');
  const remoteBtn = document.getElementById('sync-conflict-remote-btn');
  if (!modal || !sumEl) return;

  if (conflictInfo.isDecryptError) {
    if (titleEl) titleEl.textContent = 'Cloud Passphrase Mismatch';
    sumEl.innerHTML =
      '<p>クラウド上の暗号化データを現在の合言葉で復号できませんでした。ローカルのデータは一切変更されず安全に保護されています。</p>' +
      '<p class="ink-muted">別の端末で合言葉を変更した場合はその合言葉で入り直すか、「Keep This Device」でこの端末のデータでクラウドを上書きしてください。</p>';
    if (mergeBtn) mergeBtn.classList.add('hidden');
    if (remoteBtn) remoteBtn.classList.add('hidden');
  } else {
    if (titleEl) titleEl.textContent = 'Two-Device Edit Conflict';
    const titles = (conflictInfo.conflictingStoryIds || []).map(id => {
      const st = getStoryById(id) || (conflictInfo.remoteBundle?.stories || []).find(s => s && s.id === id);
      return st ? (st.num + ' ' + st.title) : id;
    });
    sumEl.innerHTML =
      '<p>PCとiPhoneの両方で同じストーリーが編集されました（Cloud Rev #' + escapeHtml(String(conflictInfo.remoteRev)) + '）。</p>' +
      (titles.length ? '<div class="surface-subtle rounded-xl border p-2.5 font-medium ink-primary">' + titles.map(t => '• ' + escapeHtml(t)).join('<br/>') + '</div>' : '') +
      '<p class="ink-muted">「Smart Merge」を選ぶと、新しい編集を採用しつつ両端末の練習履歴・チャット・VR記録をすべて統合します。</p>';
    if (mergeBtn) mergeBtn.classList.remove('hidden');
    if (remoteBtn) remoteBtn.classList.remove('hidden');
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  modal.setAttribute('aria-hidden', 'false');
  syncBodyScrollLock();
}

function closeSyncConflictModal() {
  const modal = document.getElementById('sync-conflict-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  modal.setAttribute('aria-hidden', 'true');
  syncBodyScrollLock();
}

function markSyncDirtyAndSchedule() {
  if (!syncSession.encKey || document.getElementById('app-shell').classList.contains('hidden')) return;
  syncSession.mutationSeq += 1;
  syncMeta.dirty = true;
  saveSyncMeta();
  if (syncSession.paused) return;
  if (syncSession.debounceTimer) clearTimeout(syncSession.debounceTimer);
  syncSession.debounceTimer = setTimeout(() => {
    syncSession.debounceTimer = null;
    pullAndSyncCloud({ interactive: false, mode: 'sync' });
  }, 2400);
}

async function runCloudSyncSerialized(fn) {
  if (navigator.locks && typeof navigator.locks.request === 'function') {
    return navigator.locks.request('story-bank-cloud-sync', { mode: 'exclusive' }, fn);
  }
  return fn();
}

async function fetchSyncWithTimeout(url, options, parentCtrl, timeoutMs = 20000) {
  const reqCtrl = new AbortController();
  const onParentAbort = () => reqCtrl.abort();
  if (parentCtrl && parentCtrl.signal) {
    if (parentCtrl.signal.aborted) reqCtrl.abort();
    else parentCtrl.signal.addEventListener('abort', onParentAbort, { once: true });
  }
  const timer = setTimeout(() => reqCtrl.abort(), timeoutMs);
  try {
    return await fetch(url, Object.assign({}, options, { cache: 'no-store', signal: reqCtrl.signal }));
  } finally {
    clearTimeout(timer);
    if (parentCtrl && parentCtrl.signal) parentCtrl.signal.removeEventListener('abort', onParentAbort);
  }
}

async function pullAndSyncCloud({ interactive = false, mode = 'sync' } = {}) {
  // P0 Empty-Vault & Lock Guards
  if (!syncSession.encKey || !syncSession.vaultId || !syncSession.authToken) {
    syncSession.status = 'local';
    renderSyncStatusUi();
    return false;
  }
  if (document.getElementById('app-shell').classList.contains('hidden')) return false;
  if (!Array.isArray(state.stories) || state.stories.length === 0) return false;
  if (syncSession.paused && !interactive && mode === 'sync') return false;
  if (navigator.onLine === false) {
    syncSession.status = 'offline';
    renderSyncStatusUi();
    if (interactive) showToast('Offline — changes queued locally');
    return false;
  }

  let needsFollowUpPush = false;
  const result = await runCloudSyncSerialized(async () => {
    if (!syncSession.encKey || !state.stories.length || document.getElementById('app-shell').classList.contains('hidden')) {
      return false;
    }
    syncSession.inflight = true;
    syncSession.status = 'syncing';
    renderSyncStatusUi();

    const workerUrl = getWorkerUrlOrDefault();
    const creds = { encKey: syncSession.encKey, vaultId: syncSession.vaultId, authToken: syncSession.authToken };
    const headers = {
      'X-Sync-Vault': creds.vaultId,
      'X-Sync-Auth': creds.authToken
    };
    const ctrl = new AbortController();
    syncSession.abortCtrl = ctrl;

    const doPut = async (bundleToPush, expectedRev) => {
      // Re-verify empty-vault invariant right before network write
      if (!Array.isArray(bundleToPush.stories) || bundleToPush.stories.length === 0) {
        throw new Error('Aborted empty-vault upload');
      }
      const targetRev = expectedRev + 1;
      const envelope = await encryptSyncBundle(bundleToPush, targetRev, creds);
      const putRes = await fetchSyncWithTimeout(workerUrl + '/sync', {
        method: 'PUT',
        headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
        body: JSON.stringify({
          expectedRev,
          deviceId: syncMeta.deviceId,
          envelope
        })
      }, ctrl);
      const putJson = await putRes.json().catch(() => ({}));
      if (putRes.status === 409) {
        return { conflict: true, remote: putJson };
      }
      if (!putRes.ok) {
        throw new Error((putJson && putJson.error && putJson.error.message) || ('Sync upload HTTP ' + putRes.status));
      }
      return { conflict: false, rev: putJson.rev, updatedAt: putJson.updatedAt };
    };

    try {
      // P0-1 FIX: Iterative CAS retry loop INSIDE a single exclusive Web Lock (zero recursive deadlock!)
      for (let attempt = 0; attempt <= 3; attempt++) {
        if (ctrl.signal.aborted || !syncSession.encKey || document.getElementById('app-shell').classList.contains('hidden')) {
          return false;
        }
        const snapSeq = syncSession.mutationSeq;
        const getRes = await fetchSyncWithTimeout(workerUrl + '/sync', {
          method: 'GET',
          headers
        }, ctrl);
        const remote = await getRes.json().catch(() => ({}));
        if (getRes.status === 401) {
          openSyncConflictModal({ isDecryptError: true, remoteRev: 0 });
          return false;
        }
        if (!getRes.ok) {
          throw new Error((remote && remote.error && remote.error.message) || ('Sync check HTTP ' + getRes.status));
        }

        if (!remote.exists) {
          if (mode === 'force_pull') {
            syncSession.status = 'synced';
            renderSyncStatusUi();
            if (interactive) showToast('No cloud copy yet — click Upload to create one');
            return true;
          }
          const localBundle = buildLocalSyncBundle();
          const res = await doPut(localBundle, 0);
          if (res.conflict) {
            if (attempt < 3) {
              await new Promise(r => setTimeout(r, 150 + Math.random() * 250));
              continue;
            }
            throw new Error('Sync conflict retry limit reached');
          }
          syncMeta.rev = res.rev;
          noteCloudTown(res.rev, localBundle.castleTown);
          syncMeta.lastSyncedAt = res.updatedAt || Date.now();
          if (syncSession.mutationSeq === snapSeq) {
            syncMeta.dirty = false;
          } else {
            syncMeta.dirty = true;
            needsFollowUpPush = true;
          }
          saveSyncMeta();
          syncSession.paused = false;
          syncSession.status = 'synced';
          renderSyncStatusUi();
          if (interactive) showToast('Encrypted cloud sync enabled (Rev #' + res.rev + ')');
          return true;
        }

        // Remote exists -> handle force_push directly (after conflict/recovery)
        if (mode === 'force_push') {
          const localBundle = buildLocalSyncBundle();
          const res = await doPut(localBundle, remote.rev);
          if (res.conflict) {
            if (attempt < 3) {
              await new Promise(r => setTimeout(r, 150 + Math.random() * 250));
              continue;
            }
            throw new Error('Upload conflict — please retry');
          }
          syncMeta.rev = res.rev;
          noteCloudTown(res.rev, localBundle.castleTown);
          syncMeta.lastSyncedAt = res.updatedAt || Date.now();
          if (syncSession.mutationSeq === snapSeq) {
            syncMeta.dirty = false;
          } else {
            syncMeta.dirty = true;
            needsFollowUpPush = true;
          }
          saveSyncMeta();
          syncSession.paused = false;
          syncSession.pendingConflict = null;
          syncSession.status = 'synced';
          renderSyncStatusUi();
          if (interactive) showToast('Uploaded this device to cloud (Rev #' + res.rev + ')');
          return true;
        }

        // Decrypt remote envelope
        let remoteBundle;
        try {
          remoteBundle = await decryptSyncEnvelope(remote.envelope, remote.rev, creds);
        } catch (decErr) {
          syncSession.status = 'decrypt_error';
          syncSession.paused = true;
          renderSyncStatusUi();
          if (interactive) openSyncConflictModal({ isDecryptError: true, remoteRev: remote.rev });
          return false;
        }

        if (mode === 'force_pull') {
          applySyncBundleToLocal(remoteBundle, remote.rev, { exact: true });
          noteCloudTown(remote.rev, remoteBundle.castleTown);
          syncSession.paused = false;
          syncSession.pendingConflict = null;
          syncSession.status = 'synced';
          renderSyncStatusUi();
          if (interactive) showToast('Pulled latest from cloud (Rev #' + remote.rev + ')');
          return true;
        }

        // Normal 2-way sync (re-check syncMutationSeq so mid-GET user edits are never overwritten!)
        const mutatedDuringGet = syncSession.mutationSeq !== snapSeq;
        const remoteIsNewer = remote.rev > (syncMeta.rev || 0);
        if (remoteIsNewer && !syncMeta.dirty && !mutatedDuringGet) {
          applySyncBundleToLocal(remoteBundle, remote.rev);
          noteCloudTown(remote.rev, remoteBundle.castleTown);
          syncSession.paused = false;
          syncSession.status = 'synced';
          renderSyncStatusUi();
          if (interactive) showToast('Synced latest from cloud (Rev #' + remote.rev + ')');
          return true;
        }

        if (remote.rev === syncMeta.rev && !cloudTownMark()) noteCloudTown(remote.rev, remoteBundle.castleTown);
        if (!remoteIsNewer && !syncMeta.dirty && !mutatedDuringGet) {
          syncMeta.lastSyncedAt = Date.now();
          saveSyncMeta();
          syncSession.status = 'synced';
          renderSyncStatusUi();
          if (interactive) showToast('Already up to date (Rev #' + remote.rev + ')');
          return true;
        }

        const pushSnapSeq = syncSession.mutationSeq;
        const localBundle = buildLocalSyncBundle();
        let bundleToPush = localBundle;
        const expectedRev = remote.rev;

        if (remoteIsNewer && (syncMeta.dirty || mutatedDuringGet)) {
          const { merged, conflictingStoryIds } = mergeSyncBundles(localBundle, remoteBundle, syncMeta.lastSyncedAt || 0, cloudTownMark());
          if (conflictingStoryIds.length > 0 && mode !== 'auto_merge') {
            openSyncConflictModal({
              isDecryptError: false,
              remoteRev: remote.rev,
              localBundle,
              remoteBundle,
              mergedBundle: merged,
              conflictingStoryIds
            });
            return false;
          }
          applySyncBundleToLocal(merged, remote.rev, { broadcast: false, keepDirty: true });
          noteCloudTown(remote.rev, remoteBundle.castleTown);
          bundleToPush = merged;
        }

        const putResult = await doPut(bundleToPush, expectedRev);
        if (putResult.conflict) {
          if (attempt < 3) {
            await new Promise(r => setTimeout(r, 150 + Math.random() * 250));
            continue;
          }
          throw new Error('Repeated sync conflict — tap Sync Now to resolve');
        }

        syncMeta.rev = putResult.rev;
        noteCloudTown(putResult.rev, bundleToPush.castleTown);
        syncMeta.lastSyncedAt = putResult.updatedAt || Date.now();
        if (syncSession.mutationSeq === pushSnapSeq) {
          syncMeta.dirty = false;
        } else {
          syncMeta.dirty = true;
          needsFollowUpPush = true;
        }
        saveSyncMeta();
        syncSession.paused = false;
        syncSession.status = 'synced';
        renderSyncStatusUi();
        if (syncSession.broadcast) {
          try { syncSession.broadcast.postMessage({ type: 'sync-applied', rev: syncMeta.rev, deviceId: syncMeta.deviceId }); } catch (e) {}
        }
        if (interactive) showToast('Synced (Rev #' + putResult.rev + ')');
        return true;
      }
      return false;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        if (!syncSession.encKey) return false;
        syncSession.lastError = 'Sync timed out — retry shortly';
        syncSession.status = 'error';
        renderSyncStatusUi();
        if (interactive) showToast(syncSession.lastError);
        return false;
      }
      syncSession.lastError = (err && err.message) ? err.message : 'Sync failed';
      syncSession.status = navigator.onLine === false ? 'offline' : 'error';
      renderSyncStatusUi();
      if (interactive) showToast('Sync error: ' + syncSession.lastError);
      return false;
    } finally {
      syncSession.inflight = false;
      if (syncSession.abortCtrl === ctrl) syncSession.abortCtrl = null;
    }
  });

  if (needsFollowUpPush && syncSession.encKey && !syncSession.paused) {
    if (syncSession.debounceTimer) clearTimeout(syncSession.debounceTimer);
    syncSession.debounceTimer = setTimeout(() => {
      syncSession.debounceTimer = null;
      pullAndSyncCloud({ interactive: false, mode: 'sync' });
    }, 1200);
  }
  return result;
}

async function deleteCloudSyncCopy() {
  if (!syncSession.encKey || !syncSession.vaultId || !syncSession.authToken) return;
  const workerUrl = getWorkerUrlOrDefault();
  try {
    const res = await fetch(workerUrl + '/sync', {
      method: 'DELETE',
      cache: 'no-store',
      headers: {
        'X-Sync-Vault': syncSession.vaultId,
        'X-Sync-Auth': syncSession.authToken
      }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    syncMeta.rev = 0;
    syncMeta.lastSyncedAt = 0;
    syncMeta.dirty = false;
    saveSyncMeta();
    syncSession.status = 'local';
    syncSession.paused = true;
    renderSyncStatusUi();
    showToast('Cloud copy deleted (local data kept)');
  } catch (err) {
    showToast('Failed to delete cloud copy');
  }
}

/** Another tab of this browser has saved or synced. This one goes on from there: otherwise its next practice would write its older town over the new one */
function followOtherTab() {
  if (window.SB_DEMO || document.getElementById('app-shell').classList.contains('hidden')) return;
  const latest = loadPersisted();
  if (!latest || !Array.isArray(latest.stories) || !latest.stories.length) return;
  syncMeta = loadSyncMeta();
  if (syncMeta.dirty) syncSession.mutationSeq += 1; // a sync that is under way here has to count it as a change
  state.stories = mergeStoriesWithDefaults(latest.stories, DEFAULT_STORIES, false);
  if (latest.tmay) state.tmay = latest.tmay;
  if (latest.mastery) state.mastery = latest.mastery;
  if (latest.srs) state.srs = latest.srs;
  if (latest.usedInLoop) state.usedInLoop = latest.usedInLoop;
  if (typeof latest.globalMemo === 'string') state.globalMemo = latest.globalMemo;
  if (latest.healthAudit) state.healthAudit = sanitizeHealthAuditData(latest.healthAudit);
  if (latest.deletedStoryIds) state.deletedStoryIds = latest.deletedStoryIds;
  if (latest.castleTown && typeof castleReceive === 'function') {
    const got = castleReceive(latest.castleTown, state.castleTown);
    castleAdopt(got.town);
    if (got.more) savePersisted(); // that tab is on an older version, or had fallen behind
  }
  loadAiChatSessions();
  loadVrHistory();
  renderProgress();
  if (state.drawerStoryId && getStoryById(state.drawerStoryId) && !drawerEditDirty && !hasActiveSpeechCapture()) renderDrawer();
  if (state.view === 'memorize') renderMemorize();
  else if (state.view === 'health') renderHealthView();
  SB.runHooks('onDataSynced', { rev: syncMeta.rev });
  renderSyncStatusUi();
}
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY && e.newValue) followOtherTab();
  else if (e.key === SYNC_META_STORAGE_KEY && e.newValue && syncSession.encKey) syncMeta = loadSyncMeta();
});

/** Back at a page that was left open: first see whether another device has gone on from here */
let lookedForNewsAt = 0;
function lookForNews() {
  if (document.hidden || !syncSession.encKey || syncSession.paused || syncSession.inflight || Date.now() - lookedForNewsAt < 20000) return;
  if (hasActiveSpeechCapture() || mockSession.active) return; // nobody is interrupted while speaking
  lookedForNewsAt = Date.now();
  pullAndSyncCloud({ interactive: false, mode: 'sync' });
}
document.addEventListener('visibilitychange', lookForNews);
window.addEventListener('pageshow', (e) => { if (e.persisted) followOtherTab(); }); // the back button has brought this page back as it was: nobody told it what happened meanwhile
window.addEventListener('focus', lookForNews);

async function initSyncSessionFromPassphrase(passphrase) {
  if (!passphrase) return;
  const myGen = ++syncSession.genId;
  try {
    const creds = await deriveSyncCredentials(passphrase);
    if (!creds || myGen !== syncSession.genId || document.getElementById('app-shell').classList.contains('hidden')) return;
    syncSession.encKey = creds.encKey;
    syncSession.vaultId = creds.vaultId;
    syncSession.authToken = creds.authToken;
    syncSession.paused = false;
    syncMeta = loadSyncMeta();
    SB.runHooks('onUnlock');
    if (typeof BroadcastChannel !== 'undefined' && !syncSession.broadcast) {
      syncSession.broadcast = new BroadcastChannel(SYNC_BROADCAST_NAME);
      syncSession.broadcast.onmessage = (ev) => {
        if (ev && ev.data && ev.data.type === 'sync-applied') followOtherTab();
      };
    }
    renderSyncStatusUi();
    pullAndSyncCloud({ interactive: false, mode: 'sync' });
  } catch (e) {
    syncSession.status = 'local';
    renderSyncStatusUi();
  }
}

function wipeSyncSessionOnLock() {
  syncSession.genId += 1;
  if (syncSession.debounceTimer) { clearTimeout(syncSession.debounceTimer); syncSession.debounceTimer = null; }
  if (syncSession.abortCtrl) { try { syncSession.abortCtrl.abort(); } catch (e) {} syncSession.abortCtrl = null; }
  if (syncSession.broadcast) { try { syncSession.broadcast.close(); } catch (e) {} syncSession.broadcast = null; }
  syncSession.encKey = null;
  syncSession.vaultId = null;
  syncSession.authToken = null;
  syncSession.paused = false;
  syncSession.inflight = false;
  syncSession.pendingConflict = null;
  syncSession.status = 'local';
  syncSession.lastError = '';
  closeSyncConflictModal();
  renderSyncStatusUi();
}

document.getElementById('sync-status-btn').addEventListener('click', () => {
  if (syncSession.pendingConflict || syncSession.status === 'conflict' || syncSession.status === 'decrypt_error') {
    if (syncSession.pendingConflict) openSyncConflictModal(syncSession.pendingConflict);
    else pullAndSyncCloud({ interactive: true, mode: 'sync' });
    return;
  }
  pullAndSyncCloud({ interactive: true, mode: 'sync' });
});
document.getElementById('sync-now-btn').addEventListener('click', () => {
  syncSession.paused = false;
  pullAndSyncCloud({ interactive: true, mode: 'sync' });
});
document.getElementById('sync-force-pull-btn').addEventListener('click', () => {
  syncSession.paused = false;
  pullAndSyncCloud({ interactive: true, mode: 'force_pull' });
});
document.getElementById('sync-force-push-btn').addEventListener('click', () => {
  syncSession.paused = false;
  pullAndSyncCloud({ interactive: true, mode: 'force_push' });
});
document.getElementById('sync-delete-cloud-btn').addEventListener('click', (e) => {
  if (!syncSession.deleteArmed) {
    syncSession.deleteArmed = true;
    e.target.textContent = 'Confirm Clear Cloud';
    setTimeout(() => { syncSession.deleteArmed = false; e.target.textContent = 'Clear Cloud Copy'; }, 3500);
    return;
  }
  syncSession.deleteArmed = false;
  e.target.textContent = 'Clear Cloud Copy';
  deleteCloudSyncCopy();
});
document.getElementById('sync-conflict-close').addEventListener('click', closeSyncConflictModal);
document.getElementById('sync-conflict-backdrop').addEventListener('click', closeSyncConflictModal);
document.getElementById('sync-conflict-merge-btn').addEventListener('click', async () => {
  const c = syncSession.pendingConflict;
  closeSyncConflictModal();
  syncSession.paused = false;
  if (c && c.mergedBundle) {
    applySyncBundleToLocal(c.mergedBundle, c.remoteRev, { broadcast: false, keepDirty: true });
  }
  await pullAndSyncCloud({ interactive: true, mode: 'force_push' });
});
document.getElementById('sync-conflict-local-btn').addEventListener('click', async () => {
  closeSyncConflictModal();
  syncSession.paused = false;
  await pullAndSyncCloud({ interactive: true, mode: 'force_push' });
});
document.getElementById('sync-conflict-remote-btn').addEventListener('click', async () => {
  closeSyncConflictModal();
  syncSession.paused = false;
  await pullAndSyncCloud({ interactive: true, mode: 'force_pull' });
});
window.addEventListener('online', () => {
  if (syncSession.encKey && !syncSession.paused) {
    pullAndSyncCloud({ interactive: false, mode: 'sync' });
  }
});
window.addEventListener('offline', () => {
  if (syncSession.encKey) {
    syncSession.status = 'offline';
    renderSyncStatusUi();
  }
});
