// Module 06: Core UI Event Wiring — Overflow Menu, Filters, Drill Controls, Drawer Editor & Data Modal.

// ==================== OVERFLOW MENU & EVENT WIRING ====================
function closeOverflowMenu() {
  const m = document.getElementById('overflow-menu');
  m.classList.add('hidden');
  document.getElementById('overflow-menu-btn').setAttribute('aria-expanded', 'false');
}
document.getElementById('overflow-menu-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  const m = document.getElementById('overflow-menu');
  const willOpen = m.classList.contains('hidden');
  m.classList.toggle('hidden', !willOpen);
  e.currentTarget.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('#overflow-menu') && !e.target.closest('#overflow-menu-btn')) closeOverflowMenu();
});

function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  applyTheme();
  savePersisted();
  showToast(state.theme === 'dark' ? 'Soft Charcoal Dark' : 'Warm Paper Light');
}
document.getElementById('menu-theme-btn').addEventListener('click', () => { toggleTheme(); closeOverflowMenu(); });
document.getElementById('lock-theme-btn').addEventListener('click', toggleTheme);

document.getElementById('menu-lang-btn').addEventListener('click', () => {
  state.langMode = state.langMode === 'bilingual' ? 'en' : 'bilingual';
  document.getElementById('lang-label').textContent = state.langMode === 'bilingual' ? 'EN + JP' : 'EN Only';
  savePersisted();
  if (state.view === 'memorize') renderMemorize();
  else if (state.view === 'matrix') renderMatrix();
  else if (state.view === 'health') { if (typeof renderHealthView === 'function') renderHealthView(); }
  else if (state.practiceMode === 'drill') renderDrill();
  else if (state.practiceMode === 'mock') renderMockInterviewUi();
  if (state.drawerStoryId) renderDrawer();
  if (typeof renderAiChatLocale === 'function') renderAiChatLocale();
  SB.runHooks('onLangChange', state.langMode);
  closeOverflowMenu();
  showToast(state.langMode === 'bilingual' ? 'Coaching cues: EN + JP' : 'Coaching cues: English only');
});

document.getElementById('new-story-btn').addEventListener('click', () => {
  closeOverflowMenu();
  const nextNum = String(state.stories.length + 1).padStart(2, '0');
  const newId = 'S_CUSTOM_' + Date.now();
  const newStory = {
    id: newId,
    num: nextNum,
    updatedAt: Date.now(),
    cluster: 'Scale & Architecture',
    title: 'New Behavioral Story',
    metric: 'Key impact metric',
    hook: 'One-line executive hook',
    context: 'Brief situation and stakes',
    beats: ['Action step 1', 'Action step 2', 'Action step 3'],
    close: 'One-sentence leadership lesson',
    lps: [{ lp: 'Ownership', role: 'Primary', jp: '', leadEn: '', closeEn: '' }],
    probes: { iLine: '', tradeoff: '', data: '', diff: '' },
    probeQuestions: ['What was your specific decision vs. the team?', 'What option did you reject and why?'],
    script: { open: '', st: '', action: '', result: '' },
    memo: ''
  };
  state.stories.push(newStory);
  savePersisted();
  renderProgress();
  renderMemorize();
  if (state.view === 'health' && typeof renderHealthView === 'function') renderHealthView();
  openDrawer(newId, 'Ownership', 'edit');
  showToast('New story created — fill in details and save');
});

document.getElementById('cmdk-open-btn').addEventListener('click', openCmdk);
document.getElementById('cmdk-close-btn').addEventListener('click', closeCmdk);
document.getElementById('cmdk-backdrop').addEventListener('click', closeCmdk);
document.getElementById('cmdk-input').addEventListener('input', (e) => {
  state.cmdkActiveIndex = 0;
  renderCmdkResults(e.target.value);
});
document.getElementById('cmdk-input').addEventListener('keydown', (e) => {
  const items = document.querySelectorAll('#cmdk-results [data-cmdk-idx]');
  if (!items.length) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    state.cmdkActiveIndex = (state.cmdkActiveIndex + 1) % items.length;
    renderCmdkResults(e.target.value);
    const cur = document.querySelector('#cmdk-results [data-cmdk-idx="' + state.cmdkActiveIndex + '"]');
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    state.cmdkActiveIndex = (state.cmdkActiveIndex - 1 + items.length) % items.length;
    renderCmdkResults(e.target.value);
    const cur = document.querySelector('#cmdk-results [data-cmdk-idx="' + state.cmdkActiveIndex + '"]');
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const cur = items[state.cmdkActiveIndex] || items[0];
    if (cur) cur.click();
  }
});
document.getElementById('cmdk-results').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cmdk-type]');
  if (!btn) return;
  const storyId = btn.dataset.cmdkStory;
  const lp = btn.dataset.cmdkLp;
  closeCmdk();
  if (storyId) openDrawer(storyId, lp || null, 'memorize');
  else if (lp) {
    state.selectedLp = lp;
    document.getElementById('lp-select').value = lp;
    switchView('memorize');
  }
});

document.querySelectorAll('.view-tab, .mobile-view-tab').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));
document.querySelectorAll('.pmode-btn').forEach(btn => btn.addEventListener('click', () => {
  stopAllAudioOutput();
  stopAllMicrophones(true);
  if (typeof stopVrSelfCamera === 'function') stopVrSelfCamera();
  if (typeof stopVrRoomAmbience === 'function') stopVrRoomAmbience();
  stopPacer();
  stopProbeSprint();
  state.practiceMode = btn.dataset.pmode;
  renderPracticeSubmode();
}));

document.querySelectorAll('.mem-mode-btn').forEach(btn => btn.addEventListener('click', () => {
  state.memMode = btn.dataset.memMode;
  renderMemorize();
}));
document.getElementById('loop-hide-used-toggle').addEventListener('change', (e) => {
  state.loopHideUsed = e.target.checked;
  renderMemorize();
});
document.getElementById('toggle-recall-cards-btn').addEventListener('click', () => {
  state.recallCardsMode = !state.recallCardsMode;
  state.revealedCardFields = new Set();
  renderMemorize();
});
document.getElementById('focus-collapse-btn').addEventListener('click', () => {
  state.focusCollapsed = !state.focusCollapsed;
  renderMemorize();
});

document.getElementById('start-focus-drawer-btn').addEventListener('click', () => {
  const focus3 = getTodaysFocusStories();
  if (focus3[0]) openDrawer(focus3[0].id, focus3[0].lps[0]?.lp || null, 'memorize');
});
document.getElementById('today-focus-grid').addEventListener('click', (e) => {
  const revealEl = e.target.closest('[data-reveal-card-field]');
  if (revealEl && state.recallCardsMode && revealEl.classList.contains('recall-concealed')) {
    e.stopPropagation();
    state.revealedCardFields.add(revealEl.dataset.revealCardField);
    revealEl.classList.remove('recall-concealed');
    return;
  }
  const btn = e.target.closest('[data-open-drawer]');
  if (btn) openDrawer(btn.dataset.openDrawer, btn.dataset.openLp || null, 'memorize');
});
document.getElementById('today-focus-grid').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest('[data-open-drawer]');
  if (!card) return;
  e.preventDefault();
  openDrawer(card.dataset.openDrawer, card.dataset.openLp || null, 'memorize');
});
document.getElementById('pillar-filter-bar').addEventListener('click', (e) => {
  const btn = e.target.closest('.pillar-filter-btn');
  if (!btn) return;
  state.selectedCluster = btn.dataset.pillar;
  renderMemorize();
});
document.getElementById('lp-select').addEventListener('change', (e) => {
  state.selectedLp = e.target.value;
  renderMemorize();
});
document.getElementById('banner-clear-btn').addEventListener('click', () => {
  state.selectedLp = '';
  document.getElementById('lp-select').value = '';
  renderMemorize();
});
document.querySelectorAll('.mastery-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.masteryFilter = btn.dataset.mastery;
    document.querySelectorAll('.mastery-filter-btn').forEach(b => {
      b.className = b.dataset.mastery === state.masteryFilter
        ? 'mastery-filter-btn tab-pill-active rounded-lg px-2.5 py-1.5'
        : 'mastery-filter-btn tab-pill-idle rounded-lg px-2.5 py-1.5';
    });
    renderMemorize();
  });
});

let resetLoopArmed = false;
document.getElementById('reset-loop-btn').addEventListener('click', (e) => {
  if (!resetLoopArmed) {
    resetLoopArmed = true;
    e.currentTarget.textContent = 'Confirm Reset?';
    setTimeout(() => { resetLoopArmed = false; e.currentTarget.textContent = 'Reset Loop'; }, 3000);
    return;
  }
  resetLoopArmed = false;
  e.currentTarget.textContent = 'Reset Loop';
  state.usedInLoop = {};
  savePersisted();
  renderProgress();
  renderMemorize();
  renderMatrix();
  showToast('Loop tracker cleared');
});

document.getElementById('clusters-container').addEventListener('click', (e) => {
  if (e.target.closest('[data-set-used]')) { e.stopPropagation(); return; }
  const revealEl = e.target.closest('[data-reveal-card-field]');
  if (revealEl && state.recallCardsMode && state.memMode !== 'loop' && revealEl.classList.contains('recall-concealed')) {
    e.stopPropagation();
    state.revealedCardFields.add(revealEl.dataset.revealCardField);
    revealEl.classList.remove('recall-concealed');
    return;
  }
  const card = e.target.closest('[data-open-drawer]');
  if (card) openDrawer(card.dataset.openDrawer, card.dataset.openLp || null, 'memorize');
});
document.getElementById('clusters-container').addEventListener('change', (e) => {
  const sel = e.target.closest('[data-set-used]');
  if (!sel) return;
  e.stopPropagation();
  const id = sel.dataset.setUsed;
  if (sel.value) state.usedInLoop[id] = sel.value;
  else delete state.usedInLoop[id];
  savePersisted();
  renderProgress();
  renderMemorize();
});
document.getElementById('clusters-container').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  if (e.target.closest('button') || e.target.closest('select')) return;
  const card = e.target.closest('[data-open-drawer]');
  if (card) {
    e.preventDefault();
    openDrawer(card.dataset.openDrawer, card.dataset.openLp || null, 'memorize');
  }
});

function handleMatrixClick(e) {
  const guideBtn = e.target.closest('[data-toggle-lp-guide]');
  if (guideBtn) {
    const lp = guideBtn.dataset.toggleLpGuide;
    state.matrixOpenLp = state.matrixOpenLp === lp ? null : lp;
    renderMatrix();
    return;
  }
  const btn = e.target.closest('[data-open-drawer]');
  if (btn) openDrawer(btn.dataset.openDrawer, btn.dataset.openLp || null, 'memorize');
}
document.getElementById('matrix-tbody').addEventListener('click', handleMatrixClick);
document.getElementById('matrix-mobile-cards').addEventListener('click', handleMatrixClick);
document.getElementById('matrix-search-input').addEventListener('input', (e) => {
  state.matrixSearch = e.target.value;
  renderMatrix();
});

// Unified Drill Wiring
function handleDrillPrimaryAction() {
  const p = getPromptById(state.currentPromptId);
  const story = getActiveDrillStory();
  if (state.drillPhase === 'prompt') {
    if (state.drillMicOn && story) {
      startSpeechRecording('drill', story, p.lp, p.q);
    } else {
      state.drillPhase = 'speak';
      state.pacerElapsed = 0;
      startPacer();
      renderDrill();
    }
  } else if (state.drillPhase === 'speak') {
    stopPacer();
    state.drillPhase = 'reveal';
    state.drillPeekSpine = false;
    renderDrill();
  }
}

document.getElementById('drill-main-btn').addEventListener('click', handleDrillPrimaryAction);
document.getElementById('drill-mic-toggle-btn').addEventListener('click', () => {
  state.drillMicOn = !state.drillMicOn;
  savePersisted();
  renderDrill();
});
document.getElementById('drill-story-pick-toggle').addEventListener('click', () => {
  const list = document.getElementById('drill-story-pick-list');
  list.classList.toggle('hidden');
  list.classList.toggle('flex');
});
document.getElementById('drill-story-pick-list').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-pick-drill-story]');
  if (!btn) return;
  state.drillPickedStoryId = state.drillPickedStoryId === btn.dataset.pickDrillStory ? null : btn.dataset.pickDrillStory;
  renderDrill();
});
document.getElementById('drill-peek-spine-btn').addEventListener('click', () => {
  state.drillPeekSpine = !state.drillPeekSpine;
  renderDrill();
});
document.getElementById('drill-rec-stop-btn').addEventListener('click', stopAndEvaluateRecording);
document.getElementById('drill-rec-cancel-btn').addEventListener('click', () => cancelSpeechRecording());
document.getElementById('drill-reveal-now-btn').addEventListener('click', () => { stopPacer(); state.drillPhase = 'reveal'; renderDrill(); });
document.getElementById('drill-hint-btn').addEventListener('click', () => { state.drillHintVisible = !state.drillHintVisible; renderDrill(); });
document.getElementById('drill-skip-btn').addEventListener('click', () => advancePrompt(false));
document.getElementById('drill-tts-btn').addEventListener('click', () => {
  speakShortSnippet(getPromptById(state.currentPromptId).q);
});
document.getElementById('drill-lp-filter').addEventListener('change', (e) => {
  state.drillLpFilter = e.target.value;
  buildDrillQueue();
  state.drillPhase = 'prompt';
  renderDrill();
});
document.getElementById('pacer-clock-toggle').addEventListener('click', () => { state.showExactClock = !state.showExactClock; updatePacerUI(); });
document.getElementById('pacer-pause-btn').addEventListener('click', () => { if (state.pacerRunning) stopPacer(); else startPacer(); updatePacerUI(); });
document.getElementById('pacer-reset-btn').addEventListener('click', () => { state.pacerElapsed = 0; if (state.drillPhase === 'speak') startPacer(); updatePacerUI(); });
document.getElementById('reveal-script-toggle').addEventListener('click', () => {
  state.drillScriptVisible = !state.drillScriptVisible;
  if (!state.drillScriptVisible) stopScriptTts(true);
  renderDrillScriptOnly();
});
document.getElementById('reveal-edit-btn').addEventListener('click', () => {
  const p = getPromptById(state.currentPromptId);
  const st = getActiveDrillStory();
  if (st) openDrawer(st.id, p.lp, 'memorize');
});
document.getElementById('reveal-mark-used-btn').addEventListener('click', () => {
  const st = getActiveDrillStory();
  if (!st) return;
  cycleUsedRound(st.id);
  savePersisted(); renderProgress(); renderDrill();
});
document.getElementById('drill-weak-only').addEventListener('change', (e) => {
  state.drillWeakOnly = e.target.checked; buildDrillQueue(); state.drillPhase = 'prompt'; renderDrill();
});
document.getElementById('drill-reveal-panel').addEventListener('click', (e) => {
  if (e.target.closest('.probe-sprint-btn')) { startProbeSprint(); return; }
  const p = getPromptById(state.currentPromptId);
  const story = getActiveDrillStory();
  const switchAlt = e.target.closest('[data-switch-reveal-story]');
  if (switchAlt) {
    state.drillPickedStoryId = switchAlt.dataset.switchRevealStory;
    renderDrill();
    return;
  }
  const speakBtn = e.target.closest('[data-speak-phrase]');
  if (speakBtn) { speakShortSnippet(speakBtn.dataset.speakPhrase); return; }
  const modelBtn = e.target.closest('[data-coach-play-model]');
  if (modelBtn && story) {
    state.drillScriptVisible = true;
    renderDrillScriptOnly();
    startScriptTts(story, null, 'reveal-script-body', false);
    return;
  }
  if (e.target.closest('[data-script-tts-toggle]') && story) {
    if (scriptTts.active && scriptTts.containerId === 'reveal-script-body') stopScriptTts(false, true);
    else startScriptTts(story, scriptTts.lastKey, 'reveal-script-body', false, scriptTts.lastCharOffset || 0);
    return;
  }
  if (e.target.closest('[data-script-tts-voice]')) {
    const idx = TTS_VOICES.findIndex(v => v.id === state.ttsVoice);
    const next = TTS_VOICES[(idx + 1) % TTS_VOICES.length];
    state.ttsVoice = next.id;
    savePersisted();
    showToast('Voice: ' + next.label);
    if (scriptTts.active && story && scriptTts.containerId === 'reveal-script-body') {
      const curOff = scriptTts.currentKey === scriptTts.startSentKey ? scriptTts.startCharOffset : 0;
      startScriptTts(story, scriptTts.currentKey, 'reveal-script-body', null, curOff);
    }
    renderDrillScriptOnly();
    return;
  }
  if (e.target.closest('[data-script-tts-shadow]')) {
    state.ttsShadowMode = !state.ttsShadowMode;
    savePersisted();
    renderDrillScriptOnly();
    return;
  }
  if (e.target.closest('[data-script-tts-rate]')) {
    state.ttsRate = TTS_RATES[(TTS_RATES.indexOf(state.ttsRate) + 1) % TTS_RATES.length];
    savePersisted();
    if (scriptTts.active && story && scriptTts.containerId === 'reveal-script-body') {
      if (state.ttsVoice !== 'device' && (scriptTts.loading || scriptTts.webAudioSource || (scriptTts.streamNodes && scriptTts.streamNodes.length > 0) || (ttsAudio && !ttsAudio.paused))) {
        applyLivePlaybackRate();
      } else {
        const curOff = scriptTts.currentKey === scriptTts.startSentKey ? scriptTts.startCharOffset : 0;
        startScriptTts(story, scriptTts.currentKey, 'reveal-script-body', null, curOff);
      }
    }
    renderDrillScriptOnly();
    return;
  }
  const playSent = e.target.closest('[data-play-sent-key]');
  if (playSent && story) {
    const wordOff = resolveClickedWordOffset(playSent, e);
    startScriptTts(story, playSent.dataset.playSentKey, 'reveal-script-body', null, wordOff);
    return;
  }
  if (e.target.closest('[data-coach-start]') && story) {
    startSpeechRecording('drill', story, p.lp, p.q);
    return;
  }
  if (e.target.closest('[data-coach-stop]')) { stopAndEvaluateRecording(); return; }
  if (e.target.closest('[data-coach-cancel]')) { cancelSpeechRecording(); return; }
  const retryBtn = e.target.closest('[data-coach-retry]');
  if (retryBtn) { retryFailedEvaluation(retryBtn.dataset.coachRetry); return; }
  if (e.target.closest('[data-script-toggle-lines]')) {
    if (!state.scriptShowLines) { state.scriptShowLines = true; state.scriptFocusMode = 'active'; }
    else if (state.scriptFocusMode === 'active') { state.scriptFocusMode = 'all'; }
    else { state.scriptShowLines = false; }
    renderDrillScriptOnly();
    return;
  }
  const lpChip = e.target.closest('[data-script-lp-chip]');
  if (lpChip) {
    const clickedLp = lpChip.dataset.scriptLpChip;
    const curFocus = state.drillScriptFocusLp || p.lp;
    if (state.scriptFocusMode === 'active' && curFocus === clickedLp) {
      state.scriptFocusMode = 'all';
      state.drillScriptFocusLp = null;
    } else {
      state.drillScriptFocusLp = clickedLp;
      state.scriptFocusMode = 'active';
    }
    renderDrillScriptOnly();
    return;
  }
});

function rateCurrentDrill(level) {
  const st = getActiveDrillStory();
  if (!st) return;
  state.mastery[st.id] = level;
  updateSrsSchedule(st.id, level);
  if (typeof awardCastlePractice === 'function') awardCastlePractice('drill', { storyId: st.id, storyTitle: st.title, level });
  savePersisted(); renderProgress();
  showToast(level === 0 ? 'Scheduled for immediate retry' : level === 1 ? 'Solid — review in 1 day' : 'Locked In — next review in ' + (state.srs[st.id].intervalDays || 3) + 'd');
  advancePrompt(level === 0);
}
document.querySelectorAll('.rate-btn').forEach(btn => btn.addEventListener('click', () => rateCurrentDrill(Number(btn.dataset.rate))));

// TMAY Wiring
document.querySelectorAll('.tmay-switch').forEach(btn => btn.addEventListener('click', () => { state.tmayVersion = btn.dataset.tmay; renderTmay(); }));
document.getElementById('tmay-beats').addEventListener('input', (e) => {
  const ta = e.target.closest('.tmay-textarea');
  if (!ta) return;
  state.tmay[state.tmayVersion][Number(ta.dataset.tmayIdx)].text = ta.value;
  savePersisted();
});
document.getElementById('tmay-beats').addEventListener('click', (e) => {
  const playBtn = e.target.closest('[data-tmay-play]');
  if (!playBtn) return;
  const beat = (state.tmay[state.tmayVersion] || [])[Number(playBtn.dataset.tmayPlay)];
  if (beat && beat.text) speakShortSnippet(beat.text);
});
document.getElementById('tmay-speech-coach').addEventListener('click', (e) => {
  const speakBtn = e.target.closest('[data-speak-phrase]');
  if (speakBtn) { speakShortSnippet(speakBtn.dataset.speakPhrase); return; }
  if (e.target.closest('[data-coach-start]')) {
    startSpeechRecording('tmay', null, 'Tell Me About Yourself (' + state.tmayVersion + ')', 'Tell me about yourself.');
    return;
  }
  if (e.target.closest('[data-coach-stop]')) { stopAndEvaluateRecording(); return; }
  if (e.target.closest('[data-coach-cancel]')) { cancelSpeechRecording(); return; }
  const retryBtn = e.target.closest('[data-coach-retry]');
  if (retryBtn) { retryFailedEvaluation(retryBtn.dataset.coachRetry); return; }
});
document.getElementById('global-memo').addEventListener('input', (e) => { state.globalMemo = e.target.value; savePersisted(); });

// Drawer Wiring
document.getElementById('drawer-close').addEventListener('click', closeDrawer);
document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
document.getElementById('drawer-prev-btn').addEventListener('click', () => stepDrawer(-1));
document.getElementById('drawer-next-btn').addEventListener('click', () => stepDrawer(1));

// Swipe-right gesture to dismiss Drawer on mobile touchscreens
let drawerTouchStartX = 0, drawerTouchStartY = 0;
const drawerAsideEl = document.querySelector('#story-drawer aside');
drawerAsideEl.addEventListener('touchstart', (e) => {
  if (e.touches && e.touches.length === 1) {
    drawerTouchStartX = e.touches[0].clientX;
    drawerTouchStartY = e.touches[0].clientY;
  }
}, { passive: true });
drawerAsideEl.addEventListener('touchend', (e) => {
  if (!e.changedTouches || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - drawerTouchStartX;
  const dy = Math.abs(e.changedTouches[0].clientY - drawerTouchStartY);
  if (drawerTouchStartX < 48 && dx > 85 && dy < 55) closeDrawer();
}, { passive: true });

document.querySelectorAll('.drawer-tab').forEach(btn => btn.addEventListener('click', () => {
  if (btn.dataset.dtab !== 'memorize') stopAllAudioOutput();
  if (state.drawerTab === 'edit' && btn.dataset.dtab !== 'edit' && drawerEditDirty) {
    commitDrawerEditForm({ switchToMemorize: false });
  }
  state.drawerTab = btn.dataset.dtab;
  renderDrawer();
}));
document.querySelectorAll('.drawer-ws-tab').forEach(btn => btn.addEventListener('click', () => {
  state.drawerWorkspace = btn.dataset.ws;
  renderDrawerWorkspaceTabs();
}));

document.getElementById('drawer-lp-switcher').addEventListener('click', (e) => {
  const pill = e.target.closest('[data-select-angle]');
  if (!pill) return;
  state.drawerActiveLp = pill.dataset.selectAngle;
  renderDrawer();
});
document.getElementById('drawer-lp-guide-btn').addEventListener('click', () => {
  state.drawerLpGuideOpen = !state.drawerLpGuideOpen;
  syncDrawerLpGuideOnly();
});
document.getElementById('play-angle-lead-btn').addEventListener('click', () => {
  speakShortSnippet(document.getElementById('angle-lead-en').textContent);
});
document.getElementById('play-angle-close-btn').addEventListener('click', () => {
  speakShortSnippet(document.getElementById('angle-close-en').textContent);
});

function cycleDrawerRecallLevel() {
  state.drawerRecallLevel = (state.drawerRecallLevel + 1) % 3;
  state.drawerRevealedBeats = new Set();
  syncDrawerRecallUi();
}
document.getElementById('drawer-recall-cycle-btn').addEventListener('click', cycleDrawerRecallLevel);
document.getElementById('dock-recall-btn').addEventListener('click', cycleDrawerRecallLevel);

// Per-element tap-to-reveal while Recall Mask is active
document.getElementById('drawer-memory-unit').addEventListener('click', (e) => {
  if (state.drawerRecallLevel === 0) return;
  const beat = e.target.closest('[data-beat-idx]');
  if (beat) {
    const k = 'beat:' + beat.dataset.beatIdx;
    if (state.drawerRevealedBeats.has(k)) state.drawerRevealedBeats.delete(k);
    else state.drawerRevealedBeats.add(k);
    syncDrawerRecallUi();
    return;
  }
  const mapIds = { 'drawer-hook': 'hook', 'drawer-context': 'ctx', 'drawer-close-line': 'close', 'angle-lead-en': 'lead', 'angle-close-en': 'closeAng' };
  const targetId = e.target && e.target.id;
  if (mapIds[targetId]) {
    const k = mapIds[targetId];
    if (state.drawerRevealedBeats.has(k)) state.drawerRevealedBeats.delete(k);
    else state.drawerRevealedBeats.add(k);
    syncDrawerRecallUi();
  }
});
document.getElementById('drawer-metric').addEventListener('click', () => {
  if (state.drawerRecallLevel < 2) return;
  if (state.drawerRevealedBeats.has('metric')) state.drawerRevealedBeats.delete('metric');
  else state.drawerRevealedBeats.add('metric');
  syncDrawerRecallUi();
});

// Bottom Sticky Practice Dock Buttons
document.getElementById('dock-ai-btn').addEventListener('click', () => openAiChat());
document.getElementById('dock-listen-btn').addEventListener('click', () => {
  const story = getStoryById(state.drawerStoryId);
  if (!story) return;
  if (scriptTts.active && scriptTts.containerId === 'ws-panel-script') {
    stopScriptTts(false, true);
  } else {
    startScriptTts(story, scriptTts.lastKey, 'ws-panel-script', false, scriptTts.lastCharOffset || 0);
  }
});
document.getElementById('drawer-rec-main-btn').addEventListener('click', () => {
  const story = getStoryById(state.drawerStoryId);
  if (!story) return;
  if (speechCoach.recording && speechCoach.mode === 'drawer') {
    stopAndEvaluateRecording();
  } else {
    const lp = state.drawerActiveLp || (story.lps[0] && story.lps[0].lp) || '';
    startSpeechRecording('drawer', story, lp, '');
  }
});
document.getElementById('drawer-rec-cancel-btn').addEventListener('click', () => cancelSpeechRecording());

function copyTextToClipboard(text, toastMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(toastMsg)).catch(() => fallbackCopy(text, toastMsg));
  } else { fallbackCopy(text, toastMsg); }
}
function fallbackCopy(text, toastMsg) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); showToast(toastMsg); } catch (e) {}
  document.body.removeChild(ta);
}

document.getElementById('ws-panel-script').addEventListener('click', (e) => {
  const story = getStoryById(state.drawerStoryId);
  if (!story) return;
  if (e.target.closest('[data-script-tts-toggle]')) {
    if (scriptTts.active && scriptTts.containerId === 'ws-panel-script') stopScriptTts(false, true);
    else startScriptTts(story, scriptTts.lastKey, 'ws-panel-script', false, scriptTts.lastCharOffset || 0);
    return;
  }
  if (e.target.closest('[data-script-tts-voice]')) {
    const idx = TTS_VOICES.findIndex(v => v.id === state.ttsVoice);
    const next = TTS_VOICES[(idx + 1) % TTS_VOICES.length];
    state.ttsVoice = next.id;
    savePersisted();
    showToast('Voice: ' + next.label);
    if (scriptTts.active && scriptTts.containerId === 'ws-panel-script') {
      const curOff = scriptTts.currentKey === scriptTts.startSentKey ? scriptTts.startCharOffset : 0;
      startScriptTts(story, scriptTts.currentKey, 'ws-panel-script', null, curOff);
    }
    renderDrawerScriptOnly();
    return;
  }
  if (e.target.closest('[data-script-tts-shadow]')) {
    state.ttsShadowMode = !state.ttsShadowMode;
    savePersisted();
    renderDrawerScriptOnly();
    showToast(state.ttsShadowMode ? '1-Sentence Shadow mode' : 'Continuous Flow playback');
    return;
  }
  if (e.target.closest('[data-script-tts-rate]')) {
    state.ttsRate = TTS_RATES[(TTS_RATES.indexOf(state.ttsRate) + 1) % TTS_RATES.length];
    savePersisted();
    if (scriptTts.active && scriptTts.containerId === 'ws-panel-script') {
      if (state.ttsVoice !== 'device' && (scriptTts.loading || scriptTts.webAudioSource || (scriptTts.streamNodes && scriptTts.streamNodes.length > 0) || (ttsAudio && !ttsAudio.paused))) {
        applyLivePlaybackRate();
      } else {
        const curOff = scriptTts.currentKey === scriptTts.startSentKey ? scriptTts.startCharOffset : 0;
        startScriptTts(story, scriptTts.currentKey, 'ws-panel-script', null, curOff);
      }
    }
    renderDrawerScriptOnly();
    return;
  }
  if (e.target.closest('[data-script-copy]')) {
    const txt = [story.script.open, story.script.st, story.script.action, story.script.result].join('\n\n');
    copyTextToClipboard(txt, 'Script copied');
    return;
  }
  if (e.target.closest('[data-script-toggle-lines]')) {
    if (!state.scriptShowLines) { state.scriptShowLines = true; state.scriptFocusMode = 'active'; }
    else if (state.scriptFocusMode === 'active') { state.scriptFocusMode = 'all'; }
    else { state.scriptShowLines = false; state.scriptEditLines = false; }
    renderDrawerScriptOnly();
    return;
  }
  if (e.target.closest('[data-script-toggle-edit]')) {
    state.scriptEditLines = !state.scriptEditLines;
    if (state.scriptEditLines) stopScriptTts(true);
    renderDrawerScriptOnly();
    return;
  }
  if (e.target.closest('[data-script-reset-lines]')) {
    delete story.scriptLpMap;
    savePersisted();
    renderDrawerScriptOnly();
    showToast('Reset LP lines to auto');
    return;
  }
  const lpChip = e.target.closest('[data-script-lp-chip]');
  if (lpChip) {
    const clickedLp = lpChip.dataset.scriptLpChip;
    if (state.scriptFocusMode === 'active' && state.drawerActiveLp === clickedLp) {
      state.scriptFocusMode = 'all';
    } else {
      state.drawerActiveLp = clickedLp;
      state.scriptFocusMode = 'active';
    }
    renderDrawer();
    return;
  }
  const playSent = e.target.closest('[data-play-sent-key]');
  if (playSent && !state.scriptEditLines) {
    const wordOff = resolveClickedWordOffset(playSent, e);
    startScriptTts(story, playSent.dataset.playSentKey, 'ws-panel-script', null, wordOff);
    return;
  }
  const sentEl = e.target.closest('[data-edit-sent-key]');
  if (sentEl && state.scriptEditLines) {
    const mapKey = sentEl.dataset.editSentKey;
    const { assigned } = computeStoryScriptLpTags(story);
    const curLp = assigned[mapKey] || '';
    const options = ['', ...(story.lps || []).map(x => x.lp)];
    const nextLp = options[(options.indexOf(curLp) + 1) % options.length];
    if (!story.scriptLpMap) story.scriptLpMap = {};
    story.scriptLpMap[mapKey] = nextLp;
    story.updatedAt = Date.now();
    savePersisted();
    renderDrawerScriptOnly();
    showToast(nextLp ? 'Tagged: ' + ((LP_GUIDE[nextLp] && LP_GUIDE[nextLp].short) || nextLp) : 'Tag cleared');
  }
});

document.getElementById('drawer-speech-coach').addEventListener('click', (e) => {
  const story = getStoryById(state.drawerStoryId);
  if (!story) return;
  const speakBtn = e.target.closest('[data-speak-phrase]');
  if (speakBtn) { speakShortSnippet(speakBtn.dataset.speakPhrase); return; }
  if (e.target.closest('[data-coach-play-model]')) {
    startScriptTts(story, null, 'ws-panel-script', false);
    return;
  }
  if (e.target.closest('[data-coach-start]')) {
    const lp = state.drawerActiveLp || (story.lps[0] && story.lps[0].lp) || '';
    startSpeechRecording('drawer', story, lp, '');
    return;
  }
  if (e.target.closest('[data-coach-stop]')) { stopAndEvaluateRecording(); return; }
  if (e.target.closest('[data-coach-cancel]')) { cancelSpeechRecording(); return; }
  const retryBtn = e.target.closest('[data-coach-retry]');
  if (retryBtn) { retryFailedEvaluation(retryBtn.dataset.coachRetry); return; }
});

document.getElementById('drawer-used-btn').addEventListener('click', () => {
  if (!state.drawerStoryId) return;
  cycleUsedRound(state.drawerStoryId);
  savePersisted(); renderProgress(); renderDrawer();
  if (state.view === 'memorize') renderMemorize();
  if (state.view === 'matrix') renderMatrix();
});
document.querySelectorAll('.drawer-mastery-btn').forEach(btn => btn.addEventListener('click', () => {
  if (!state.drawerStoryId) return;
  const lv = Number(btn.dataset.setMastery);
  state.mastery[state.drawerStoryId] = lv;
  updateSrsSchedule(state.drawerStoryId, lv);
  const st = getStoryById(state.drawerStoryId);
  if (typeof awardCastlePractice === 'function') awardCastlePractice('mastery_update', { storyId: state.drawerStoryId, storyTitle: st ? st.title : '', level: lv });
  savePersisted(); renderProgress(); renderDrawer();
  if (state.view === 'memorize') renderMemorize();
}));

// Power Editor Wiring (Auto-stash angles on switch + Add LP + Quick Paste)
document.getElementById('edit-angle-lp-select').addEventListener('change', (e) => {
  stashCurrentAngleEditFields();
  state.drawerActiveLp = e.target.value;
  loadAngleIntoEditFields(e.target.value);
});
document.getElementById('edit-add-lp-toggle').addEventListener('click', () => {
  const row = document.getElementById('edit-add-lp-row');
  row.classList.toggle('hidden');
  row.classList.toggle('flex');
});
document.getElementById('edit-add-lp-confirm').addEventListener('click', () => {
  if (!state.editStashedAngles) return;
  stashCurrentAngleEditFields();
  const newLp = document.getElementById('edit-new-lp-select').value;
  if (!state.editStashedAngles.some(x => x.lp === newLp)) {
    state.editStashedAngles.push({ lp: newLp, role: 'Backup', jp: '', leadEn: '', closeEn: '' });
  }
  const sel = document.getElementById('edit-angle-lp-select');
  sel.innerHTML = state.editStashedAngles.map(x => '<option value="' + escapeHtml(x.lp) + '" ' + (x.lp === newLp ? 'selected' : '') + '>' + escapeHtml(x.lp) + '</option>').join('');
  state.drawerActiveLp = newLp;
  loadAngleIntoEditFields(newLp);
  drawerEditDirty = true;
  document.getElementById('edit-add-lp-row').classList.add('hidden');
  document.getElementById('edit-add-lp-row').classList.remove('flex');
  showToast('Added LP angle: ' + newLp);
});

document.getElementById('quick-paste-toggle-btn').addEventListener('click', () => {
  const box = document.getElementById('quick-paste-box');
  box.classList.toggle('hidden');
  if (!box.classList.contains('hidden')) document.getElementById('quick-paste-input').focus();
});
document.getElementById('quick-paste-cancel-btn').addEventListener('click', () => {
  document.getElementById('quick-paste-box').classList.add('hidden');
});
document.getElementById('quick-paste-apply-btn').addEventListener('click', () => {
  const raw = document.getElementById('quick-paste-input').value;
  const parsed = parseStarScriptBlob(raw);
  if (!parsed) {
    showToast('Add STAR headings or 4 blank-line paragraphs');
    return;
  }
  const filled = [];
  if (parsed.open) { document.getElementById('edit-script-open').value = parsed.open; filled.push('Opening'); }
  if (parsed.st) { document.getElementById('edit-script-st').value = parsed.st; filled.push('S&T'); }
  if (parsed.action) { document.getElementById('edit-script-action').value = parsed.action; filled.push('Actions'); }
  if (parsed.result) { document.getElementById('edit-script-result').value = parsed.result; filled.push('Result'); }
  document.getElementById('quick-paste-input').value = '';
  document.getElementById('quick-paste-box').classList.add('hidden');
  drawerEditDirty = true;
  showToast('Filled ' + filled.length + '/4 fields — click Save Changes');
  updateEditWordStats();
});
['edit-script-open', 'edit-script-st', 'edit-script-action', 'edit-script-result'].forEach(id => {
  document.getElementById(id).addEventListener('input', updateEditWordStats);
});

['input', 'change'].forEach(evName => {
  document.getElementById('dpanel-edit').addEventListener(evName, (e) => {
    if (e.target && e.target.id === 'edit-angle-lp-select') return;
    drawerEditDirty = true;
  });
});

function commitDrawerEditForm({ switchToMemorize = false } = {}) {
  const story = getStoryById(state.drawerStoryId);
  if (!story) return false;
  stashCurrentAngleEditFields();
  story.title = document.getElementById('edit-title').value.trim() || story.title;
  story.cluster = document.getElementById('edit-cluster').value || story.cluster;
  story.metric = document.getElementById('edit-metric').value.trim() || story.metric;
  story.hook = document.getElementById('edit-hook').value.trim() || story.hook;
  story.context = document.getElementById('edit-context').value.trim();
  story.beats = [
    document.getElementById('edit-beat-0').value.trim(),
    document.getElementById('edit-beat-1').value.trim(),
    document.getElementById('edit-beat-2').value.trim()
  ].filter(Boolean);
  story.close = document.getElementById('edit-close').value.trim();
  if (Array.isArray(state.editStashedAngles) && state.editStashedAngles.length) {
    story.lps = deepClone(state.editStashedAngles);
  }
  story.probes = {
    iLine: document.getElementById('edit-probe-i').value.trim(),
    tradeoff: document.getElementById('edit-probe-tradeoff').value.trim(),
    data: document.getElementById('edit-probe-data').value.trim(),
    diff: document.getElementById('edit-probe-diff').value.trim()
  };
  const prevScript = story.script || {};
  const nextScript = {
    open: document.getElementById('edit-script-open').value.trim(),
    st: document.getElementById('edit-script-st').value.trim(),
    action: document.getElementById('edit-script-action').value.trim(),
    result: document.getElementById('edit-script-result').value.trim()
  };
  if (story.scriptLpMap) {
    ['open', 'st', 'action', 'result'].forEach(secKey => {
      if (prevScript[secKey] !== nextScript[secKey]) {
        Object.keys(story.scriptLpMap).forEach(k => { if (k.startsWith(secKey + ':')) delete story.scriptLpMap[k]; });
      }
    });
  }
  story.script = nextScript;
  story.updatedAt = Date.now();
  drawerEditDirty = false;
  savePersisted();
  if (switchToMemorize) {
    state.drawerTab = 'memorize';
    renderDrawer();
  }
  renderMemorize();
  renderMatrix();
  if (state.view === 'health' && typeof renderHealthView === 'function') renderHealthView();
  showToast('Story & LP angles saved');
  return true;
}

document.getElementById('dpanel-edit').addEventListener('submit', (e) => {
  e.preventDefault();
  commitDrawerEditForm({ switchToMemorize: true });
});

document.getElementById('edit-delete-story-btn').addEventListener('click', () => {
  const id = state.drawerStoryId;
  if (!id || DEFAULT_STORIES.some(d => d.id === id)) return;
  state.stories = state.stories.filter(s => s.id !== id);
  if (!state.deletedStoryIds || typeof state.deletedStoryIds !== 'object') state.deletedStoryIds = {};
  state.deletedStoryIds[id] = Date.now();
  savePersisted();
  closeDrawer();
  renderProgress();
  renderMemorize();
  renderMatrix();
  if (state.view === 'health' && typeof renderHealthView === 'function') renderHealthView();
  showToast('Custom story deleted');
});

let memoSaveTimer = null;
document.getElementById('edit-memo').addEventListener('input', (e) => {
  const story = getStoryById(state.drawerStoryId);
  if (!story) return;
  story.memo = e.target.value;
  story.updatedAt = Date.now();
  document.getElementById('memo-status').textContent = 'Saving…';
  if (memoSaveTimer) clearTimeout(memoSaveTimer);
  memoSaveTimer = setTimeout(() => {
    memoSaveTimer = null;
    savePersisted();
    document.getElementById('memo-status').textContent = 'Saved locally';
  }, 300);
});
document.getElementById('clear-memo-btn').addEventListener('click', () => {
  const story = getStoryById(state.drawerStoryId);
  if (!story) return;
  story.memo = '';
  story.updatedAt = Date.now();
  document.getElementById('edit-memo').value = '';
  savePersisted();
  showToast('Memo cleared');
});

// Backup & Advanced Settings Modal
function openDataModal() {
  closeOverflowMenu();
  lastFocusedBeforeDataModal = document.activeElement;
  document.getElementById('settings-worker-url').value = getWorkerUrlOrDefault();
  if (typeof renderSyncStatusUi === 'function') renderSyncStatusUi();
  if (typeof renderLocalTtsStatusUi === 'function') renderLocalTtsStatusUi();
  const rnLbl = document.getElementById('rnnoise-toggle-label');
  if (rnLbl) {
    const on = state.rnnoiseOn !== false;
    rnLbl.textContent = on ? 'On' : 'Off';
    rnLbl.style.color = on ? 'var(--ready)' : 'var(--ink-muted)';
  }
  const m = document.getElementById('data-modal');
  m.classList.remove('hidden');
  m.classList.add('flex');
  m.setAttribute('aria-hidden', 'false');
  syncBodyScrollLock();
  document.getElementById('data-modal-close').focus();
}
function closeDataModal() {
  const m = document.getElementById('data-modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
  m.setAttribute('aria-hidden', 'true');
  syncBodyScrollLock();
  if (lastFocusedBeforeDataModal && typeof lastFocusedBeforeDataModal.focus === 'function') {
    try { lastFocusedBeforeDataModal.focus(); } catch (e) {}
  }
  lastFocusedBeforeDataModal = null;
}
document.getElementById('data-modal-btn').addEventListener('click', openDataModal);
document.getElementById('data-modal-close').addEventListener('click', closeDataModal);
document.getElementById('data-modal-backdrop').addEventListener('click', closeDataModal);
document.getElementById('settings-worker-url').addEventListener('change', (e) => {
  const raw = e.target.value.trim();
  if (!raw) {
    try { localStorage.removeItem(AI_WORKER_URL_KEY); } catch (err) {}
    e.target.value = DEFAULT_AI_WORKER_URL;
    showToast('Reset AI endpoint to default');
    return;
  }
  const valid = validateWorkerOrigin(raw);
  if (!valid) {
    e.target.value = getWorkerUrlOrDefault();
    showToast('Enter a valid HTTPS origin URL (e.g. https://example.workers.dev)');
    return;
  }
  try { localStorage.setItem(AI_WORKER_URL_KEY, valid); } catch (err) {}
  e.target.value = valid;
  showToast('AI endpoint saved');
});

document.getElementById('tts-engine-toggle-btn').addEventListener('click', () => {
  stopAllAudioOutput();
  state.ttsEngine = state.ttsEngine === 'cloud' ? 'local' : 'cloud';
  savePersisted();
  if (typeof renderLocalTtsStatusUi === 'function') renderLocalTtsStatusUi();
  showToast(state.ttsEngine === 'local'
    ? 'Voice Engine: On-Device Kokoro WASM ($0 · Zero Cloud TTS Cost)'
    : 'Voice Engine: Cloud Gemini HD');
});

document.getElementById('local-tts-preload-btn').addEventListener('click', () => {
  if (typeof preloadLocalNeuralTts !== 'function') return;
  showToast('Caching local Kokoro-82M neural voice (~86MB, one-time)…');
  preloadLocalNeuralTts()
    .then(() => showToast('Local Neural Voice ready ($0 · offline capable)'))
    .catch((err) => showToast('Local voice load failed: ' + ((err && err.message) || 'retry')));
});

document.getElementById('rnnoise-toggle-btn').addEventListener('click', () => {
  state.rnnoiseOn = state.rnnoiseOn === false ? true : false;
  savePersisted();
  const rnLbl = document.getElementById('rnnoise-toggle-label');
  if (rnLbl) {
    rnLbl.textContent = state.rnnoiseOn ? 'On' : 'Off';
    rnLbl.style.color = state.rnnoiseOn ? 'var(--ready)' : 'var(--ink-muted)';
  }
  if (state.rnnoiseOn && typeof warmRnnoiseWasm === 'function') warmRnnoiseWasm();
  showToast(state.rnnoiseOn ? 'RNNoise C/WASM studio noise suppression: On' : 'RNNoise C/WASM noise suppression: Off');
});
