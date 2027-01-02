// Module 12: Vault Unlock, App Boot Lifecycle, Hard Lock Vault Wipe, Visibility/Pagehide Teardown & Re-encrypt Export.
// P0 INVARIANT: Lock Vault MUST clear memoSaveTimer & call wipeSyncSessionOnLock() BEFORE clearing state.stories = [].

// ==================== VAULT UNLOCK, SYNC & LIFECYCLE ====================
let appBooted = false;

function bootAppWithPayload(payload, passphrase = null) {
  DEFAULT_STORIES = payload.DEFAULT_STORIES;
  DEFAULT_TMAY = payload.DEFAULT_TMAY;
  BLIND_PROMPTS = payload.BLIND_PROMPTS;
  VAULT_UPDATED_AT = payload.VAULT_UPDATED_AT || 0;

  saved = loadPersisted();
  if (saved && (saved.theme === 'dark' || saved.theme === 'light')) state.theme = saved.theme;
  state.langMode = (saved && (saved.langMode === 'en' || saved.langMode === 'bilingual')) ? saved.langMode : 'bilingual';
  state.ttsRate = (saved && typeof saved.ttsRate === 'number' && TTS_RATES.includes(saved.ttsRate)) ? saved.ttsRate : 0.95;
  state.ttsVoice = (saved && typeof saved.ttsVoice === 'string' && TTS_VOICES.some(v => v.id === saved.ttsVoice)) ? saved.ttsVoice : 'Charon';
  state.ttsEngine = ttsEngineOf(saved && saved.ttsEngine);
  state.rnnoiseOn = (saved && typeof saved.rnnoiseOn === 'boolean') ? saved.rnnoiseOn : true;
  state.ttsShadowMode = Boolean(saved && saved.ttsShadowMode);
  state.drillMicOn = (saved && typeof saved.drillMicOn === 'boolean') ? saved.drillMicOn : true;
  state.drillAid = drillAidOf(saved);
  state.aiModel = aiModelOf(saved);
  state.aiDeep = Boolean(saved && saved.aiDeep);
  state.vaultSyncedAt = (saved && saved.vaultSyncedAt) ? saved.vaultSyncedAt : 0;

  const hasNewerVault = Boolean(VAULT_UPDATED_AT && saved && VAULT_UPDATED_AT > (saved.vaultSyncedAt || 0));
  state.stories = (saved && Array.isArray(saved.stories) && saved.stories.length > 0)
    ? mergeStoriesWithDefaults(saved.stories, DEFAULT_STORIES, false)
    : deepClone(DEFAULT_STORIES);
  state.tmay = (saved && saved.tmay) ? saved.tmay : deepClone(DEFAULT_TMAY);
  state.mastery = (saved && saved.mastery) ? saved.mastery : {};
  state.usedInLoop = (saved && saved.usedInLoop) ? saved.usedInLoop : {};
  state.srs = (saved && saved.srs) ? saved.srs : {};
  state.globalMemo = (saved && typeof saved.globalMemo === 'string') ? saved.globalMemo : '';
  state.healthAudit = (saved && saved.healthAudit) ? sanitizeHealthAuditData(saved.healthAudit) : null;
  state.localUpdatedAt = (saved && Number.isFinite(Number(saved.localUpdatedAt))) ? Number(saved.localUpdatedAt) : 0;
  state.deletedStoryIds = (saved && saved.deletedStoryIds && typeof saved.deletedStoryIds === 'object') ? saved.deletedStoryIds : {};
  state.kept = soudanKeptOf(saved);

  document.getElementById('lang-label').textContent = state.langMode === 'bilingual' ? 'EN + JP' : 'EN Only';
  document.getElementById('lock-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');

  const anyAutoUpgraded = Boolean(saved && Array.isArray(saved.stories) && DEFAULT_STORIES.some(def => {
    const old = saved.stories.find(s => s && s.id === def.id);
    return old && (def.vaultRev || 0) > (old.vaultRev || 0);
  }));
  if (anyAutoUpgraded) {
    state.vaultSyncedAt = VAULT_UPDATED_AT || Date.now();
    savePersisted({ skipCloudSync: true });
  }
  document.getElementById('vault-sync-banner').classList.toggle('hidden', !hasNewerVault || anyAutoUpgraded);

  applyTheme();
  loadAiChatSessions();
  loadVrHistory();
  let townMended = false; // a page on an older version had saved less than was known here
  if (typeof sanitizeCastleTownState === 'function' && typeof createDefaultCastleTownState === 'function') {
    const town = (saved && saved.castleTown) ? castleReceive(saved.castleTown, loadTownCopy()) : null;
    townMended = Boolean(town && town.more);
    state.castleTown = null;
    castleAdopt(town && town.town || createDefaultCastleTownState(state.stories, state.mastery, vrHistory));
    if (typeof updateCastleHeaderBadge === 'function') updateCastleHeaderBadge();
  }
  if (!appBooted) {
    initLpSelects();
    appBooted = true;
  }
  buildDrillQueue();
  renderProgress();
  switchView('memorize');
  if (state.rnnoiseOn && typeof warmRnnoiseWasm === 'function') warmRnnoiseWasm();
  if (typeof renderLocalTtsStatusUi === 'function') renderLocalTtsStatusUi();
  if (passphrase) {
    // P0-3 FIX: If first sync (rev === 0) on a device with pre-existing local state, mark dirty so we merge instead of silently overwriting!
    syncMeta = loadSyncMeta();
    const hasPreExistingLocal = Boolean(saved) || aiChatSessions.length > 0 || vrHistory.length > 0;
    if (((syncMeta.rev || 0) === 0 && hasPreExistingLocal || townMended) && !syncMeta.dirty) {
      syncMeta.dirty = true;
      saveSyncMeta();
    }
    initSyncSessionFromPassphrase(passphrase);
  } else {
    renderSyncStatusUi();
  }
}

document.getElementById('vault-sync-load-btn').addEventListener('click', () => {
  const existingById = new Map((state.stories || []).map(s => [s.id, s]));
  const mergedDefaults = deepClone(DEFAULT_STORIES).map(def => {
    const local = existingById.get(def.id);
    if (local) {
      if (Array.isArray(local.practiceHistory) && local.practiceHistory.length) {
        def.practiceHistory = deepClone(local.practiceHistory);
      }
      if (local.memo && local.memo.trim()) {
        def.memo = local.memo;
      }
    }
    return def;
  });
  const defaultIds = new Set(DEFAULT_STORIES.map(d => d.id));
  const customStories = (state.stories || []).filter(s => s && !defaultIds.has(s.id));
  state.stories = [...mergedDefaults, ...customStories];
  state.tmay = deepClone(DEFAULT_TMAY);
  state.vaultSyncedAt = VAULT_UPDATED_AT || Date.now();
  savePersisted();
  document.getElementById('vault-sync-banner').classList.add('hidden');
  buildDrillQueue();
  renderProgress();
  switchView(state.view);
  showToast('Loaded updated vault stories (local memos & scores preserved)');
});
document.getElementById('vault-sync-keep-btn').addEventListener('click', () => {
  state.vaultSyncedAt = VAULT_UPDATED_AT || Date.now();
  savePersisted();
  document.getElementById('vault-sync-banner').classList.add('hidden');
});

document.getElementById('lock-now-btn').addEventListener('click', () => {
  if (window.SB_DEMO) { location.reload(); return; }      // a visitor has no passphrase to come back with: the demo begins anew
  // P0 SECURITY & DATA-INTEGRITY INVARIANT: Wipe sync credentials & cancel timers BEFORE clearing state.stories!
  if (memoSaveTimer) { clearTimeout(memoSaveTimer); memoSaveTimer = null; }
  SB.runHooks('onLockPre');
  wipeSyncSessionOnLock();
  abortHealthAudit();
  closeOverflowMenu();
  stopAllAudioOutput({ resetMockSpeaking: false });
  stopAllMicrophones(true, { abortMockNetwork: true });
  stopPacer();
  stopProbeSprint();
  abortAllSpeechEvaluations();
  revokeAllSpeechAudioUrls();
  revokeMockAudioUrls();
  closeVrTheater({ abortSession: true, keepCamera: false });
  stopVrMicCheck();
  closeTtsAudioContext();
  speechCoach.lastResultByKey = {};
  speechCoach.retryByKey = {};
  speechCoach.errorByKey = {};
  mockSession.runId += 1;
  mockSession.active = false;
  mockSession.completed = false;
  mockSession.history = [];
  mockSession.deliveryNotes = [];
  mockSession.debrief = null;
  mockSession.vrState = 'lobby';
  mockSession.phase = 'idle';
  vrHistory = [];
  closeAiChat(true);
  closeCmdk();
  drawerEditDirty = false;
  closeDrawer();
  closeDataModal();
  DEFAULT_STORIES = [];
  DEFAULT_TMAY = { general: [], mobility: [] };
  BLIND_PROMPTS = [];
  saved = null;
  state.stories = [];
  state.tmay = { general: [], mobility: [] };
  state.mastery = {};
  state.usedInLoop = {};
  state.srs = {};
  state.globalMemo = '';
  state.healthAudit = null;
  state.editStashedAngles = null;
  ttsBufferCache.clear();
  ttsTimingCache.clear();
  ttsInFlight.clear();
  ['clusters-container', 'today-focus-grid', 'matrix-tbody', 'matrix-mobile-cards', 'tmay-beats', 'cmdk-results', 'mock-feed', 'mock-debrief', 'vr-recent-runs', 'vr-sparkline-wrap', 'ws-panel-script', 'ai-chat-messages', 'ai-chat-history-list', 'health-telemetry-grid', 'health-loop-alerts', 'health-lp-heatmap', 'health-lp-recs', 'health-story-cards'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });
  SB.runHooks('onLockDomClear');
  ['drill-question', 'global-memo'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if ('value' in el) el.value = '';
    else el.textContent = '';
  });
  ['ai-target-story', 'ai-target-story-mobile'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.replaceChildren();
  });
  try { localStorage.removeItem(VAULT_REMEMBER_KEY); } catch (e) {}
  document.getElementById('app-shell').classList.add('hidden');
  document.getElementById('lock-screen').classList.remove('hidden');
  document.getElementById('unlock-input').value = '';
  document.getElementById('unlock-error').classList.add('hidden');
  document.getElementById('unlock-input').focus();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopAllAudioOutput();
    stopAllMicrophones(true);
    stopVrSelfCamera();
    stopVrRoomAmbience();
    suspendTtsAudioContext();
    stopPacer();
    stopProbeSprint();
    if (typeof castleRest === 'function') castleRest();
  } else if (state.view === 'castle' && typeof castleWake === 'function') {
    castleWake();
  }
});
window.addEventListener('pagehide', () => {
  stopAllAudioOutput();
  stopAllMicrophones(true, { abortMockNetwork: true });
  stopVrSelfCamera();
  stopVrRoomAmbience();
  closeTtsAudioContext();
  stopPacer();
  stopProbeSprint();
  abortAllSpeechEvaluations();
  revokeAllSpeechAudioUrls();
  revokeMockAudioUrls();
});

document.getElementById('reencrypt-export-btn').addEventListener('click', async () => {
  const pw = document.getElementById('new-passphrase-input').value;
  if (!pw || pw.length < 6) {
    showToast('Passphrase must be 6+ characters');
    return;
  }
  try {
    const srcRes = await fetch('./index.html', { cache: 'no-store' });
    if (!srcRes.ok) throw new Error('Could not fetch clean index.html (must be online).');
    const srcHtml = await srcRes.text();
    if (!srcHtml.includes('/*VAULT_START*/') || !srcHtml.includes('/*VAULT_END*/')) {
      throw new Error('Encryption vault markers missing.');
    }
    const nowTs = Date.now();
    const newEnc = await encryptVault(pw, {
      VAULT_UPDATED_AT: nowTs,
      DEFAULT_STORIES: state.stories,
      DEFAULT_TMAY: state.tmay,
      BLIND_PROMPTS: BLIND_PROMPTS
    });
    const replaced = srcHtml.replace(
      /(\/\*VAULT_START\*\/[\s\S]*?const ENCRYPTED_PAYLOAD = )[\s\S]*?(;\s*\/\/ \/\*VAULT_END\*\/)/,
      (_, p1, p2) => p1 + JSON.stringify(newEnc) + p2
    );
    if (replaced === srcHtml) {
      showToast('Re-encryption failed');
      return;
    }
    state.vaultSyncedAt = nowTs;
    savePersisted();
    const blob = new Blob([replaced], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    let passphraseChanged = false;
    try {
      const newCreds = await deriveSyncCredentials(pw);
      passphraseChanged = Boolean(syncSession.vaultId && newCreds && newCreds.vaultId !== syncSession.vaultId);
    } catch (e) {}
    try {
      if (!passphraseChanged && localStorage.getItem(VAULT_REMEMBER_KEY) !== null) {
        localStorage.setItem(VAULT_REMEMBER_KEY, pw);
      }
    } catch (e) {}
    document.getElementById('new-passphrase-input').value = '';
    showToast(passphraseChanged
      ? 'Encrypted index.html downloaded — after deploying, unlock with the new passphrase to start its new cloud vault'
      : 'Encrypted index.html downloaded');
  } catch (err) {
    showToast(err && err.message ? err.message : 'Encryption error');
  }
});

document.getElementById('unlock-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('unlock-input');
  const errEl = document.getElementById('unlock-error');
  const btn = document.getElementById('unlock-submit-btn');
  const remember = document.getElementById('unlock-remember').checked;
  const pw = input.value;
  errEl.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = 'Decrypting…';
  try {
    const payload = await decryptVault(pw);
    try {
      if (remember) localStorage.setItem(VAULT_REMEMBER_KEY, pw);
      else localStorage.removeItem(VAULT_REMEMBER_KEY);
    } catch (err) {}
    bootAppWithPayload(payload, pw);
  } catch (err) {
    errEl.textContent = (err && err.message && err.message.includes('HTTPS'))
      ? err.message
      : 'Incorrect passphrase. Please try again.';
    errEl.classList.remove('hidden');
    input.select();
  } finally {
    btn.disabled = false;
    btn.textContent = 'Unlock Vault';
  }
});

(async function initVault() {
  applyTheme();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let swReloadToastShown = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !swReloadToastShown) {
        swReloadToastShown = true;
        showToast('App updated — reload for latest version');
      }
    });
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  if (window.SB_DEMO) { startDemo(window.SB_DEMO); return; }
  let remembered = null;
  try { remembered = localStorage.getItem(VAULT_REMEMBER_KEY); } catch (e) {}
  if (remembered) {
    try {
      const payload = await decryptVault(remembered);
      bootAppWithPayload(payload, remembered);
      return;
    } catch (e) {
      try { localStorage.removeItem(VAULT_REMEMBER_KEY); } catch (err) {}
    }
  }
  document.getElementById('unlock-input').focus();
})();
