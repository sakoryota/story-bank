// Module 09: JSON Export/Import, Prototype-Safe Backup Sanitization, Reset & Global Keyboard Shortcuts.

// Export / Import / Reset / Re-encrypt
document.getElementById('export-json-btn').addEventListener('click', () => {
  const payload = JSON.stringify({
    schemaVersion: 8, theme: state.theme, langMode: state.langMode, ttsRate: state.ttsRate, ttsVoice: state.ttsVoice,
    stories: state.stories, tmay: state.tmay, mastery: state.mastery,
    usedInLoop: state.usedInLoop, srs: state.srs, globalMemo: state.globalMemo,
    healthAudit: state.healthAudit || null, castleTown: state.castleTown || null, deletedStoryIds: state.deletedStoryIds || {}
  }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'story_bank_backup.json';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('JSON backup downloaded');
});

function stripProtoKeys(obj) {
  if (Array.isArray(obj)) return obj.map(stripProtoKeys);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const k of Object.keys(obj)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = stripProtoKeys(obj[k]);
    }
    return out;
  }
  return obj;
}

function sanitizeImportedStory(raw, idx) {
  if (!raw || typeof raw !== 'object') return null;
  const str = (v, max = 4000) => (typeof v === 'string' ? v.slice(0, max) : '');
  const id = str(raw.id, 64).trim() || ('S_IMPORT_' + (idx + 1));
  const num = str(raw.num, 12).trim() || String(idx + 1).padStart(2, '0');
  const validClusters = CLUSTERS.map(c => c.key);
  const cluster = validClusters.includes(raw.cluster) ? raw.cluster : validClusters[0];
  const lps = Array.isArray(raw.lps)
    ? raw.lps.filter(x => x && typeof x === 'object' && typeof x.lp === 'string' && x.lp.trim()).map(x => ({
        lp: x.lp.trim().slice(0, 64),
        role: ['Primary', 'Backup', 'Special'].includes(x.role) ? x.role : 'Backup',
        jp: str(x.jp, 600),
        leadEn: str(x.leadEn, 800),
        closeEn: str(x.closeEn, 800)
      }))
    : [];
  const beats = Array.isArray(raw.beats) ? raw.beats.filter(b => typeof b === 'string').slice(0, 6).map(b => b.slice(0, 400)) : [];
  const p = (raw.probes && typeof raw.probes === 'object' && !Array.isArray(raw.probes)) ? raw.probes : {};
  const sc = (raw.script && typeof raw.script === 'object' && !Array.isArray(raw.script)) ? raw.script : {};
  const probeQuestions = Array.isArray(raw.probeQuestions) ? raw.probeQuestions.filter(q => typeof q === 'string').slice(0, 8).map(q => q.slice(0, 400)) : [];
  const practiceHistory = Array.isArray(raw.practiceHistory)
    ? raw.practiceHistory.filter(h => h && typeof h === 'object').slice(-15).map(h => ({
        ts: Number.isFinite(Number(h.ts)) ? Number(h.ts) : Date.now(),
        lp: str(h.lp, 64),
        durationSec: Math.max(0, Math.min(600, Math.round(Number(h.durationSec) || 0))),
        totalScore: Math.max(0, Math.min(100, Math.round(Number(h.totalScore) || 0))),
        verdict: str(h.verdict, 80),
        nextAction: str(h.nextAction, 300),
        topFix: str(h.topFix, 240)
      }))
    : [];
  const cleaned = {
    id,
    num,
    cluster,
    title: str(raw.title, 200) || 'Untitled Story',
    metric: str(raw.metric, 240),
    hook: str(raw.hook, 500),
    context: str(raw.context, 800),
    beats,
    close: str(raw.close, 500),
    lps: lps.length ? lps : [{ lp: 'Ownership', role: 'Primary', jp: '', leadEn: '', closeEn: '' }],
    probes: {
      iLine: str(p.iLine, 600),
      tradeoff: str(p.tradeoff, 600),
      data: str(p.data, 600),
      diff: str(p.diff, 600)
    },
    probeQuestions,
    script: {
      open: str(sc.open, 2000),
      st: str(sc.st, 3000),
      action: str(sc.action, 5000),
      result: str(sc.result, 2500)
    },
    memo: str(raw.memo, 4000),
    practiceHistory
  };
  if (typeof raw.vaultRev === 'number' && Number.isFinite(raw.vaultRev)) cleaned.vaultRev = raw.vaultRev;
  if (typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)) cleaned.updatedAt = raw.updatedAt;
  if (raw.scriptLpMap && typeof raw.scriptLpMap === 'object' && !Array.isArray(raw.scriptLpMap)) {
    const cleanMap = {};
    for (const [k, v] of Object.entries(raw.scriptLpMap)) {
      if (typeof k === 'string' && typeof v === 'string' && k.length < 32 && v.length < 64) cleanMap[k] = v;
    }
    cleaned.scriptLpMap = cleanMap;
  }
  return cleaned;
}

function sanitizeImportedBackup(rawData) {
  const data = stripProtoKeys(rawData);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid backup object');
  const out = {};
  if (Array.isArray(data.stories)) {
    const cleanStories = data.stories.slice(0, 60).map((s, i) => sanitizeImportedStory(s, i)).filter(Boolean);
    if (cleanStories.length) out.stories = cleanStories;
  }
  if (data.tmay && typeof data.tmay === 'object' && !Array.isArray(data.tmay)) {
    const cleanTmay = {};
    ['general', 'mobility'].forEach(k => {
      if (Array.isArray(data.tmay[k])) {
        cleanTmay[k] = data.tmay[k].slice(0, 10).map((b, i) => ({
          num: String((b && b.num) || (i + 1)).slice(0, 8),
          tag: String((b && b.tag) || '').slice(0, 80),
          time: String((b && b.time) || '').slice(0, 32),
          text: String((b && b.text) || '').slice(0, 3000)
        }));
      }
    });
    if (Object.keys(cleanTmay).length) out.tmay = cleanTmay;
  }
  if (data.mastery && typeof data.mastery === 'object' && !Array.isArray(data.mastery)) {
    out.mastery = {};
    for (const [k, v] of Object.entries(data.mastery)) {
      const n = Number(v);
      if (Number.isInteger(n) && n >= 0 && n <= 2) out.mastery[k.slice(0, 64)] = n;
    }
  }
  if (data.usedInLoop && typeof data.usedInLoop === 'object' && !Array.isArray(data.usedInLoop)) {
    out.usedInLoop = {};
    for (const [k, v] of Object.entries(data.usedInLoop)) {
      if (typeof v === 'string' && v.length <= 16) out.usedInLoop[k.slice(0, 64)] = v;
      else if (v === true) out.usedInLoop[k.slice(0, 64)] = 'R1';
    }
  }
  if (data.srs && typeof data.srs === 'object' && !Array.isArray(data.srs)) {
    out.srs = {};
    for (const [k, v] of Object.entries(data.srs)) {
      if (v && typeof v === 'object') {
        const easeNum = Number(v.ease);
        out.srs[k.slice(0, 64)] = {
          dueAt: Number.isFinite(Number(v.dueAt)) ? Number(v.dueAt) : 0,
          intervalDays: Math.max(0, Math.min(365, Number(v.intervalDays) || 0)),
          reps: Math.max(0, Math.min(1000, Math.round(Number(v.reps) || 0))),
          ease: Number.isFinite(easeNum) ? Number(Math.max(1.3, Math.min(3.0, easeNum)).toFixed(2)) : 2.3,
          lastReviewedAt: Number.isFinite(Number(v.lastReviewedAt)) ? Number(v.lastReviewedAt) : 0
        };
      }
    }
  }
  if (typeof data.globalMemo === 'string') out.globalMemo = data.globalMemo.slice(0, 20000);
  if (data.healthAudit && typeof data.healthAudit === 'object' && !Array.isArray(data.healthAudit)) {
    out.healthAudit = data.healthAudit;
  }
  if (data.castleTown && typeof data.castleTown === 'object' && !Array.isArray(data.castleTown)) {
    out.castleTown = typeof sanitizeCastleTownState === 'function' ? sanitizeCastleTownState(data.castleTown) : data.castleTown;
  }
  if (data.deletedStoryIds && typeof data.deletedStoryIds === 'object' && !Array.isArray(data.deletedStoryIds)) {
    out.deletedStoryIds = {};
    for (const [k, v] of Object.entries(data.deletedStoryIds)) {
      if (typeof k === 'string' && k.length <= 64 && Number.isFinite(Number(v))) {
        out.deletedStoryIds[k] = Number(v);
      }
    }
  }
  if (data.theme === 'dark' || data.theme === 'light') out.theme = data.theme;
  if (data.langMode === 'en' || data.langMode === 'bilingual') out.langMode = data.langMode;
  if (typeof data.ttsRate === 'number' && TTS_RATES.includes(data.ttsRate)) out.ttsRate = data.ttsRate;
  if (typeof data.ttsVoice === 'string' && TTS_VOICES.some(v => v.id === data.ttsVoice)) out.ttsVoice = data.ttsVoice;
  if (typeof data.ttsEngine === 'string') out.ttsEngine = ttsEngineOf(data.ttsEngine);
  if (typeof data.rnnoiseOn === 'boolean') out.rnnoiseOn = data.rnnoiseOn;
  return out;
}

document.getElementById('import-json-input').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const raw = JSON.parse(reader.result);
      const data = sanitizeImportedBackup(raw);
      if (Array.isArray(data.stories) && data.stories.length > 0) {
        state.stories = mergeStoriesWithDefaults(data.stories, DEFAULT_STORIES, false);
      }
      if (data.tmay) state.tmay = Object.assign(deepClone(DEFAULT_TMAY), data.tmay);
      if (data.mastery) state.mastery = data.mastery;
      if (data.usedInLoop) state.usedInLoop = data.usedInLoop;
      if (data.srs) state.srs = data.srs;
      if (typeof data.globalMemo === 'string') state.globalMemo = data.globalMemo;
      if (data.castleTown && typeof sanitizeCastleTownState === 'function') {
        castleAdopt(sanitizeCastleTownState(data.castleTown));
      }
      if (data.theme) { state.theme = data.theme; applyTheme(); }
      if (data.langMode) state.langMode = data.langMode;
      if (data.ttsRate) state.ttsRate = data.ttsRate;
      closeDrawer();
      savePersisted(); buildDrillQueue(); renderProgress(); switchView(state.view); closeDataModal();
      showToast('Backup imported');
    } catch (err) { showToast('Invalid JSON file'); }
  };
  reader.readAsText(file);
  e.target.value = '';
});

let resetArmed = false;
document.getElementById('reset-all-btn').addEventListener('click', (e) => {
  if (!resetArmed) {
    resetArmed = true;
    e.target.textContent = 'Click again to confirm reset';
    setTimeout(() => { resetArmed = false; e.target.textContent = 'Reset Local Edits to Vault Default'; }, 3500);
    return;
  }
  resetArmed = false;
  e.target.textContent = 'Reset Local Edits to Vault Default';
  state.stories = deepClone(DEFAULT_STORIES);
  state.tmay = deepClone(DEFAULT_TMAY);
  state.mastery = {}; state.usedInLoop = {}; state.srs = {}; state.globalMemo = '';
  state.healthAudit = null; state.deletedStoryIds = {}; state.kept = {};
  state.vaultSyncedAt = VAULT_UPDATED_AT || Date.now();
  savePersisted(); buildDrillQueue(); renderProgress(); switchView(state.view); closeDataModal();
  showToast('Reset to vault default');
});

// Keyboard Shortcuts (Guarded against modifier keys, button/summary/audio Spacebar hijacking + Cmd+K)
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    const vrOpen = !document.getElementById('vr-theater-overlay').classList.contains('hidden');
    if (!vrOpen && !document.getElementById('app-shell').classList.contains('hidden')) {
      e.preventDefault();
      const cmdkOpen = !document.getElementById('cmdk-modal').classList.contains('hidden');
      if (cmdkOpen) closeCmdk(); else openCmdk();
    }
    return;
  }
  if (e.key === 'Escape') {
    const conflictEl = document.getElementById('sync-conflict-modal');
    if (conflictEl && !conflictEl.classList.contains('hidden')) { closeSyncConflictModal(); return; }
    if (!document.getElementById('cmdk-modal').classList.contains('hidden')) { closeCmdk(); return; }
    if (!document.getElementById('ai-chat-modal').classList.contains('hidden')) { closeAiChat(false); return; }
    if (!document.getElementById('vr-theater-overlay').classList.contains('hidden')) {
      const tf = document.getElementById('mock-text-form');
      if (tf && !tf.classList.contains('hidden')) { tf.classList.add('hidden'); return; }
      if (vrPrefs.feedOpen) { vrPrefs.feedOpen = false; renderMockInterviewUi(); return; }
      const peekBox = document.getElementById('vr-spine-peek-box');
      if (peekBox && !peekBox.classList.contains('hidden')) { peekBox.classList.add('hidden'); return; }
      closeVrTheater({ abortSession: true, keepCamera: false });
      return;
    }
    if (!document.getElementById('data-modal').classList.contains('hidden')) { closeDataModal(); return; }
    if (!document.getElementById('overflow-menu').classList.contains('hidden')) { closeOverflowMenu(); return; }
    if (state.drawerStoryId) { closeDrawer(); return; }
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const vrOpen = !document.getElementById('vr-theater-overlay').classList.contains('hidden');
  const conflictModalEl = document.getElementById('sync-conflict-modal');
  const modalOpen =
    Boolean(conflictModalEl && !conflictModalEl.classList.contains('hidden')) ||
    !document.getElementById('cmdk-modal').classList.contains('hidden') ||
    !document.getElementById('ai-chat-modal').classList.contains('hidden') ||
    !document.getElementById('data-modal').classList.contains('hidden');
  if (modalOpen) return;
  const activeEl = document.activeElement;
  const tag = (activeEl && activeEl.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  const isInteractiveFocus = tag === 'BUTTON' || tag === 'SUMMARY' || tag === 'AUDIO' || tag === 'A';

  if (vrOpen) {
    if (e.code === 'Space' && !isInteractiveFocus) {
      e.preventDefault();
      if (mockSession.vrState === 'recording') finishMockRecording();
      else if (mockSession.completed && mockSession.vrState === 'interviewer_speaking') {
        stopAllAudioOutput({ resetMockSpeaking: false });
        requestMockDebrief();
      } else if (mockSession.vrState === 'candidate_ready' || mockSession.vrState === 'interviewer_speaking') {
        stopAllAudioOutput({ resetMockSpeaking: false });
        setVrPhase('candidate_ready');
        startMockRecording();
      }
    }
    else if (e.key.toLowerCase() === 'h') toggleMockPeek();
    return;
  }

  if (e.key === '/' && !state.drawerStoryId && !document.getElementById('app-shell').classList.contains('hidden')) {
    e.preventDefault();
    openCmdk();
    return;
  }

  if (state.drawerStoryId) {
    if (e.key === 'ArrowLeft' && !isInteractiveFocus) stepDrawer(-1);
    else if (e.key === 'ArrowRight' && !isInteractiveFocus) stepDrawer(1);
    else if (e.code === 'Space' && state.drawerTab === 'memorize' && !isInteractiveFocus) {
      e.preventDefault();
      cycleDrawerRecallLevel();
    }
    return;
  }

  if (state.view === 'practice' && state.practiceMode === 'mock') {
    return;
  }

  if (state.view === 'practice' && state.practiceMode === 'drill') {
    const isRecDrill = hasActiveSpeechCapture() && speechCoach.mode === 'drill';
    if (e.code === 'Space' && !isInteractiveFocus) {
      e.preventDefault();
      if (isRecDrill) stopAndEvaluateRecording();
      else if (state.drillPhase !== 'reveal') handleDrillPrimaryAction();
    }
    else if (state.drillPhase === 'speak' && prompterKey(e.key)) e.preventDefault();
    else if (isRecDrill) return;
    else if (e.key.toLowerCase() === 'h') { state.drillHintVisible = !state.drillHintVisible; renderDrill(); }
    else if (e.key.toLowerCase() === 'p' && state.drillPhase === 'speak') { if (state.pacerRunning) stopPacer(); else startPacer(); updatePacerUI(); }
    else if (e.key.toLowerCase() === 'r' && state.drillPhase === 'speak') { state.pacerElapsed = 0; startPacer(); updatePacerUI(); }
    else if (e.key.toLowerCase() === 's' && state.drillPhase === 'reveal') {
      state.drillScriptVisible = !state.drillScriptVisible;
      if (!state.drillScriptVisible) stopAllAudioOutput();
      renderDrillScriptOnly();
    }
    else if (e.key.toLowerCase() === 'e') { const p = getPromptById(state.currentPromptId); const st = getActiveDrillStory(); if (st) openDrawer(st.id, p.lp, 'memorize'); }
    else if (state.drillPhase === 'reveal' && ['1', '2', '3'].includes(e.key)) { rateCurrentDrill(Number(e.key) - 1); }
  }
});
