// Module 05: Core View Renderers — Memorize (Prep/Loop), 16 LP Matrix, Blind Drill & Pacer, TMAY, Story Drawer, Cmd+K Palette & switchView().

// ==================== RENDER: MEMORIZE (PREP + LOOP CHEAT SHEET) ====================
function initLpSelects() {
  const opts = LP_ORDER.map(lp => '<option value="' + escapeHtml(lp) + '">' + escapeHtml(lp) + '</option>').join('');
  document.getElementById('lp-select').innerHTML = '<option value="">All 16 LPs</option>' + opts;
  document.getElementById('drill-lp-filter').innerHTML = '<option value="">All LPs</option>' + opts;
  const mockLpEl = document.getElementById('mock-lp-select');
  if (mockLpEl) mockLpEl.innerHTML = '<option value="">Random Amazon LP</option>' + opts;
  document.getElementById('edit-new-lp-select').innerHTML = opts;
}

function renderProgress() {
  const locked = state.stories.filter(s => getMastery(s.id) === 2).length;
  document.getElementById('mastery-pill').textContent = locked + ' / ' + state.stories.length + ' locked';
  const burnedCount = Object.values(state.usedInLoop).filter(Boolean).length;
  const pill = document.getElementById('loop-burned-pill');
  const resetBtn = document.getElementById('reset-loop-btn');
  if (burnedCount > 0) {
    pill.textContent = burnedCount + ' used';
    pill.classList.remove('hidden');
    resetBtn.classList.remove('hidden');
  } else {
    pill.classList.add('hidden');
    resetBtn.classList.add('hidden');
  }
}

function statusTextHtml(level, storyId) {
  const due = isStoryDue(storyId);
  if (level === 2 && !due) return '<span class="inline-flex items-center gap-1.5 text-xs font-medium" style="color: var(--ready);"><span class="h-1.5 w-1.5 rounded-full" style="background-color: var(--ready);"></span>Locked In</span>';
  if (level === 2 && due) return '<span class="inline-flex items-center gap-1.5 text-xs font-medium" style="color: var(--p-indigo-ink);"><span class="h-1.5 w-1.5 rounded-full" style="background-color: var(--p-indigo-bar);"></span>Review Due</span>';
  if (level === 1) return '<span class="inline-flex items-center gap-1.5 text-xs font-medium" style="color: var(--amber);"><span class="h-1.5 w-1.5 rounded-full" style="background-color: var(--amber);"></span>Solid</span>';
  return '<span class="inline-flex items-center gap-1.5 text-xs font-medium ink-muted"><span class="h-1.5 w-1.5 rounded-full" style="background-color: var(--stone-dot);"></span>Due Now</span>';
}

function getTodaysFocusStories() {
  const sorted = state.stories.slice().sort((a, b) => {
    const ua = getSrsUrgency(a.id), ub = getSrsUrgency(b.id);
    if (ua !== ub) return ua - ub;
    return Number(a.num) - Number(b.num);
  });
  const picked = [];
  const seenClusters = new Set();
  for (const st of sorted) {
    if (picked.length === 3) break;
    if (!seenClusters.has(st.cluster)) {
      picked.push(st);
      seenClusters.add(st.cluster);
    }
  }
  for (const st of sorted) {
    if (picked.length === 3) break;
    if (!picked.includes(st)) picked.push(st);
  }
  return picked;
}

function renderMemorize() {
  const isLoop = state.memMode === 'loop';
  document.querySelectorAll('.mem-mode-btn').forEach(btn => {
    const active = btn.dataset.memMode === state.memMode;
    btn.className = active
      ? 'mem-mode-btn tab-pill-active rounded-lg px-3.5 py-2 transition'
      : 'mem-mode-btn tab-pill-idle rounded-lg px-3.5 py-2 transition';
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.getElementById('today-focus-card').classList.toggle('hidden', isLoop);
  document.getElementById('loop-mode-banner').classList.toggle('hidden', !isLoop);
  document.getElementById('toggle-recall-cards-btn').classList.toggle('hidden', isLoop);
  document.getElementById('recall-cards-label').textContent = state.recallCardsMode ? 'Recall Mask: On' : 'Recall Mask: Off';
  document.getElementById('toggle-recall-cards-btn').className = (state.recallCardsMode ? 'btn-primary' : 'btn-ghost') + (isLoop ? ' hidden' : ' flex') + ' h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition';

  const dueCount = state.stories.filter(s => isStoryDue(s.id) && !isUsed(s.id)).length;
  document.getElementById('focus-remaining-badge').textContent =
    dueCount === 0 ? 'All caught up' : dueCount + ' due for recall';

  const focusGrid = document.getElementById('today-focus-grid');
  const collapseBtn = document.getElementById('focus-collapse-btn');
  focusGrid.classList.toggle('hidden', state.focusCollapsed);
  collapseBtn.textContent = state.focusCollapsed ? 'Show' : 'Hide';
  collapseBtn.setAttribute('aria-expanded', state.focusCollapsed ? 'false' : 'true');

  if (!isLoop && !state.focusCollapsed) {
    const focus3 = getTodaysFocusStories();
    focusGrid.innerHTML = focus3.map(s => {
      const meta = getClusterMeta(s.cluster);
      const primaryLp = s.lps[0];
      const hookMask = state.recallCardsMode && !state.revealedCardFields.has(s.id + ':hook') ? 'recall-concealed' : '';
      const metMask = state.recallCardsMode && !state.revealedCardFields.has(s.id + ':metric') ? 'recall-concealed' : '';
      return `
        <div tabindex="0" role="button" data-open-drawer="${escapeHtml(s.id)}" data-open-lp="${escapeHtml(primaryLp ? primaryLp.lp : '')}" class="surface-subtle pillar-${meta.color}-card group flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 text-left transition hover:shadow-sm">
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="pillar-${meta.color}-chip rounded-full border px-2 py-0.5 text-[11px] font-semibold">${escapeHtml(s.num)} · ${escapeHtml(meta.short)}</span>
              <span class="text-xs font-semibold ink-muted group-hover:underline">Study</span>
            </div>
            <div class="mt-2 text-sm font-bold ink-primary">${escapeHtml(s.title)}</div>
            <div data-reveal-card-field="${escapeHtml(s.id)}:hook" class="mt-1 text-xs italic ink-secondary ${hookMask}">${escapeHtml(s.hook)}</div>
          </div>
          <div class="mt-2.5 flex items-center justify-between border-t pt-2 text-xs" style="border-color: var(--border);">
            <span data-reveal-card-field="${escapeHtml(s.id)}:metric" class="tabular font-medium ink-primary ${metMask}">${escapeHtml(s.metric)}</span>
            <span class="ink-muted">${s.lps.length} LP${s.lps.length === 1 ? '' : 's'}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  document.querySelectorAll('.pillar-filter-btn').forEach(btn => {
    const active = btn.dataset.pillar === state.selectedCluster;
    btn.style.opacity = (!state.selectedCluster || active) ? '1' : '0.62';
  });

  let list = state.stories.slice();
  if (state.masteryFilter === 'weak') list = list.filter(s => isStoryDue(s.id));
  else if (state.masteryFilter === 'ready') list = list.filter(s => getMastery(s.id) === 2 && !isStoryDue(s.id));
  if (state.selectedCluster) list = list.filter(s => s.cluster === state.selectedCluster);
  if (state.selectedLp) {
    list = list
      .filter(s => s.lps.some(x => x.lp === state.selectedLp))
      .sort((a, b) => roleWeight(a.lps.find(x => x.lp === state.selectedLp).role) - roleWeight(b.lps.find(x => x.lp === state.selectedLp).role));
  }

  const banner = document.getElementById('active-filter-banner');
  if (state.selectedLp) {
    const desc = getLpDescriptionText(state.selectedLp);
    banner.classList.remove('hidden');
    banner.classList.add('flex');
    document.getElementById('active-filter-text').innerHTML = `
      <div><strong>${escapeHtml(state.selectedLp)}</strong> · ${list.length} ${list.length === 1 ? 'story' : 'stories'}</div>
      ${desc ? `<div class="mt-0.5 text-xs opacity-90">${escapeHtml(desc)}</div>` : ''}
    `;
  } else {
    banner.classList.add('hidden');
    banner.classList.remove('flex');
  }

  const container = document.getElementById('clusters-container');
  if (list.length === 0) {
    container.innerHTML = '<div class="surface rounded-2xl border border-dashed p-10 text-center text-sm ink-secondary">No stories match this filter.</div>';
    return;
  }

  const renderCard = (story) => {
    const meta = getClusterMeta(story.cluster);
    const matchedLpObj = state.selectedLp ? story.lps.find(x => x.lp === state.selectedLp) : null;
    const mLevel = getMastery(story.id);
    const usedRound = getUsedRound(story.id);
    const used = Boolean(usedRound);
    const hookMask = state.recallCardsMode && !isLoop && !state.revealedCardFields.has(story.id + ':hook') ? 'recall-concealed' : '';
    const metMask = state.recallCardsMode && !isLoop && !state.revealedCardFields.has(story.id + ':metric') ? 'recall-concealed' : '';
    const lpShortList = (story.lps || []).slice(0, 3).map(x => (LP_GUIDE[x.lp] && LP_GUIDE[x.lp].short) || x.lp).join(' · ');

    const inlineBeatsHtml = isLoop ? `
      <ol class="mt-3 space-y-1.5 border-t pt-2.5 text-xs font-medium leading-relaxed ink-primary" style="border-color: var(--border);">
        ${(story.beats || []).map((b, i) => `<li class="flex gap-2"><span class="tabular shrink-0 font-bold ink-muted">${i + 1}.</span><span>${escapeHtml(b)}</span></li>`).join('')}
      </ol>
    ` : '';

    return `
      <article tabindex="0" role="button" data-open-drawer="${escapeHtml(story.id)}" data-open-lp="${escapeHtml(matchedLpObj ? matchedLpObj.lp : (story.lps[0]?.lp || ''))}" class="story-card surface pillar-${meta.color}-card ${used ? 'card-used' : ''} group flex cursor-pointer flex-col justify-between rounded-2xl border p-4 shadow-sm">
        <div>
          <div class="flex items-center justify-between gap-2">
            <span class="tabular text-xs font-bold ink-muted">${escapeHtml(story.num)}</span>
            <div class="flex items-center gap-1.5">
              ${used ? `<span class="rounded-full px-2 py-0.5 text-[11px] font-semibold" style="background-color: var(--amber-soft); color: var(--amber);">${escapeHtml(usedRound)}</span>` : ''}
              ${matchedLpObj
                ? `<span class="pillar-${meta.color}-chip rounded-full border px-2 py-0.5 text-[11px] font-semibold">${escapeHtml(matchedLpObj.role)}</span>`
                : `<span class="max-w-[180px] truncate text-[11px] font-medium ink-muted">${escapeHtml(lpShortList)}</span>`
              }
            </div>
          </div>

          <h3 class="mt-2 text-[15px] font-semibold leading-snug ink-primary">${escapeHtml(story.title)}</h3>
          <p data-reveal-card-field="${escapeHtml(story.id)}:hook" class="mt-1 text-xs italic leading-relaxed ink-secondary ${hookMask}">${escapeHtml(story.hook)}</p>

          <div data-reveal-card-field="${escapeHtml(story.id)}:metric" class="pillar-${meta.color}-chip tabular mt-3 inline-block rounded-lg border px-2.5 py-1 text-xs font-semibold ${metMask}">
            ${escapeHtml(story.metric)}
          </div>

          ${matchedLpObj && state.langMode === 'bilingual' && matchedLpObj.jp ? `<p class="mt-2 text-xs leading-relaxed ink-secondary">${escapeHtml(matchedLpObj.jp)}</p>` : ''}
          ${inlineBeatsHtml}
        </div>

        <div class="mt-3.5 flex items-center justify-between border-t pt-2.5" style="border-color: var(--border);">
          ${statusTextHtml(mLevel, story.id)}
          <select data-set-used="${escapeHtml(story.id)}" aria-label="Loop round used" class="input-calm h-9 rounded-lg px-2 text-xs font-semibold">
            <option value="" ${!usedRound ? 'selected' : ''}>Available</option>
            <option value="R1" ${usedRound === 'R1' || usedRound === 'Used' ? 'selected' : ''}>Used R1</option>
            <option value="R2" ${usedRound === 'R2' ? 'selected' : ''}>Used R2</option>
            <option value="R3" ${usedRound === 'R3' ? 'selected' : ''}>Used R3</option>
            <option value="R4" ${usedRound === 'R4' ? 'selected' : ''}>Used R4</option>
            <option value="R5" ${usedRound === 'R5' ? 'selected' : ''}>Used R5</option>
          </select>
        </div>
      </article>
    `;
  };

  // In Loop Cheat Sheet mode, cleanly separate active vs used stories
  if (isLoop && state.loopHideUsed) {
    const avail = list.filter(s => !isUsed(s.id));
    const usedList = list.filter(s => isUsed(s.id));
    const availGrid = avail.length
      ? '<div class="grid gap-3.5 sm:grid-cols-2">' + avail.map(renderCard).join('') + '</div>'
      : '<div class="surface rounded-2xl border border-dashed p-8 text-center text-sm ink-secondary">All filtered stories marked used in this loop.</div>';
    const usedBlock = usedList.length ? `
      <details class="surface rounded-2xl border p-4">
        <summary class="cursor-pointer text-xs font-bold uppercase tracking-wider ink-muted">Used in This Loop (${usedList.length})</summary>
        <div class="mt-3 grid gap-3.5 sm:grid-cols-2">${usedList.map(renderCard).join('')}</div>
      </details>
    ` : '';
    container.innerHTML = availGrid + usedBlock;
    return;
  }

  if (state.selectedLp) {
    container.innerHTML = '<div class="grid gap-3.5 sm:grid-cols-2 ' + (isLoop ? '' : 'lg:grid-cols-3') + '">' + list.map(renderCard).join('') + '</div>';
    return;
  }

  container.innerHTML = CLUSTERS.map(cl => {
    const items = list.filter(s => s.cluster === cl.key);
    if (items.length === 0) return '';
    return `
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="pillar-${cl.color}-dot h-2.5 w-2.5 rounded-full"></span>
            <h2 class="text-xs font-bold uppercase tracking-wider ink-primary">${escapeHtml(cl.label)}</h2>
            ${state.langMode === 'bilingual' ? `<span class="text-xs ink-muted">— ${escapeHtml(cl.jp)}</span>` : ''}
          </div>
          <span class="tabular text-xs ink-muted">${items.length}</span>
        </div>
        <div class="grid gap-3.5 sm:grid-cols-2 ${isLoop ? '' : 'lg:grid-cols-3'}">
          ${items.map(renderCard).join('')}
        </div>
      </div>
    `;
  }).join('');
}

// ==================== RENDER: 16 LP MATRIX (FILTERABLE + MOBILE STACKED CARDS) ====================
function renderMatrix() {
  const tbody = document.getElementById('matrix-tbody');
  const mobileWrap = document.getElementById('matrix-mobile-cards');
  const q = (state.matrixSearch || '').trim().toLowerCase();
  const desktopRows = [];
  const mobileCards = [];

  LP_ORDER.forEach(lp => {
    const guide = LP_GUIDE[lp];
    const findRole = (role) => state.stories.filter(s => s.lps.some(x => x.lp === lp && x.role === role));
    const primaries = findRole('Primary');
    const backups = findRole('Backup');
    const specials = findRole('Special');
    const allForLp = [...primaries, ...backups, ...specials];
    if (q) {
      const hay = (lp + ' ' + (guide ? guide.en + ' ' + guide.ja : '') + ' ' + allForLp.map(s => s.title + ' ' + s.metric).join(' ')).toLowerCase();
      if (!hay.includes(q)) return;
    }
    const isOpen = state.matrixOpenLp === lp;
    const renderCell = (arr, isPrimary) => {
      if (arr.length === 0) return '<span class="ink-muted">—</span>';
      return arr.map(s => {
        const meta = getClusterMeta(s.cluster);
        const used = isUsed(s.id);
        const cls = isPrimary ? 'pillar-' + meta.color + '-chip border' : 'btn-ghost';
        return `
          <button type="button" data-open-drawer="${escapeHtml(s.id)}" data-open-lp="${escapeHtml(lp)}" class="${cls} ${used ? 'line-through opacity-60' : ''} mb-1.5 mr-1.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition">
            <span class="pillar-${meta.color}-dot h-1.5 w-1.5 shrink-0 rounded-full"></span>
            <span class="tabular opacity-75">${escapeHtml(s.num)}</span>
            <span>${escapeHtml(s.title)}</span>
          </button>
        `;
      }).join('');
    };
    const guideText = guide ? (state.langMode === 'en' ? guide.en : guide.ja) : '';
    const guideRow = isOpen && guide ? `
      <tr class="surface-subtle">
        <td colspan="4" class="px-4 py-3 text-xs leading-relaxed">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <div class="space-y-1">
              <div class="font-semibold ink-primary">${escapeHtml(guideText)}</div>
              ${state.langMode === 'bilingual' ? `<div class="ink-secondary">${escapeHtml(guide.en)}</div>` : ''}
              <div class="ink-muted">${escapeHtml(guide.cue)}</div>
            </div>
            <button type="button" data-toggle-lp-guide="${escapeHtml(lp)}" class="text-xs font-medium ink-muted hover:underline">Close</button>
          </div>
        </td>
      </tr>
    ` : '';
    desktopRows.push(`
      <tr>
        <td class="px-4 py-3 font-semibold ink-primary">
          <button type="button" data-toggle-lp-guide="${escapeHtml(lp)}" class="group inline-flex min-h-[36px] items-center gap-2 text-left hover:underline" aria-expanded="${isOpen ? 'true' : 'false'}">
            <span>${escapeHtml(lp)}</span>
            <span class="lp-info-btn shrink-0" aria-hidden="true">i</span>
          </button>
        </td>
        <td class="px-4 py-3">${renderCell(primaries, true)}</td>
        <td class="px-4 py-3">${renderCell(backups, false)}</td>
        <td class="px-4 py-3">${renderCell(specials, false)}</td>
      </tr>
      ${guideRow}
    `);

    const mobileRoleBlock = (label, arr, isPrimary) => {
      if (!arr.length) return '';
      return `
        <div class="space-y-1">
          <div class="text-[11px] font-semibold uppercase tracking-wider ink-muted">${label}</div>
          <div class="flex flex-wrap">${renderCell(arr, isPrimary)}</div>
        </div>
      `;
    };
    mobileCards.push(`
      <div class="surface rounded-2xl border p-4 shadow-sm space-y-2.5">
        <button type="button" data-toggle-lp-guide="${escapeHtml(lp)}" class="flex min-h-[36px] w-full items-center justify-between gap-2 text-left" aria-expanded="${isOpen ? 'true' : 'false'}">
          <span class="text-sm font-bold ink-primary">${escapeHtml(lp)}</span>
          <span class="lp-info-btn shrink-0" aria-hidden="true">i</span>
        </button>
        ${isOpen && guide ? `
          <div class="surface-subtle rounded-xl border px-3 py-2.5 text-xs leading-relaxed space-y-1">
            <div class="font-semibold ink-primary">${escapeHtml(guideText)}</div>
            ${state.langMode === 'bilingual' ? `<div class="ink-secondary">${escapeHtml(guide.en)}</div>` : ''}
            <div class="ink-muted">${escapeHtml(guide.cue)}</div>
          </div>
        ` : ''}
        <div class="space-y-2">
          ${mobileRoleBlock('Primary', primaries, true)}
          ${mobileRoleBlock('Backup', backups, false)}
          ${mobileRoleBlock('Special', specials, false)}
        </div>
      </div>
    `);
  });

  tbody.innerHTML = desktopRows.join('') || '<tr><td colspan="4" class="px-4 py-8 text-center text-sm ink-muted">No matching LPs.</td></tr>';
  if (mobileWrap) mobileWrap.innerHTML = mobileCards.join('') || '<div class="surface rounded-2xl border p-8 text-center text-sm ink-muted">No matching LPs.</div>';
}

// ==================== UNIFIED BLIND DRILL & PACER ====================
function buildDrillQueue() {
  let pool = BLIND_PROMPTS.slice();
  if (state.drillLpFilter) {
    const byLp = pool.filter(p => p.lp === state.drillLpFilter);
    if (byLp.length > 0) pool = byLp;
  }
  if (state.drillWeakOnly) {
    const weak = pool.filter(p => isStoryDue(p.lead));
    if (weak.length > 0) pool = weak;
  }
  // Prioritize non-used & SRS-due prompts
  pool.sort((a, b) => {
    const ua = getSrsUrgency(a.lead), ub = getSrsUrgency(b.lead);
    if (ua !== ub) return ua - ub;
    return a.id.localeCompare(b.id);
  });
  const ordered = [];
  const rem = pool.slice();
  while (rem.length > 0) {
    const lastLp = ordered.length > 0 ? ordered[ordered.length - 1].lp : null;
    let idx = rem.findIndex(item => item.lp !== lastLp);
    if (idx === -1) idx = 0;
    ordered.push(rem.splice(idx, 1)[0]);
  }
  state.drillQueue = ordered.map(p => p.id);
  state.drillSessionTotal = Math.min(6, state.drillQueue.length);
  state.drillSessionDone = 0;
  if (state.drillQueue.length > 0) state.currentPromptId = state.drillQueue[0];
  state.drillPickedStoryId = null;
}

function stopPacer() {
  if (state.pacerInterval) { clearInterval(state.pacerInterval); state.pacerInterval = null; }
  state.pacerRunning = false;
}
function startPacer() {
  stopPacer();
  state.pacerRunning = true;
  state.pacerInterval = setInterval(() => { state.pacerElapsed += 1; updatePacerUI(); }, 1000);
  updatePacerUI();
}
function stopProbeSprint() {
  if (state.probeSprintInterval) { clearInterval(state.probeSprintInterval); state.probeSprintInterval = null; }
  state.probeSprintSec = 0;
  const el = document.getElementById('probe-sprint-readout');
  if (el) el.textContent = '';
}
function startProbeSprint() {
  stopProbeSprint();
  state.probeSprintSec = 45;
  const el = document.getElementById('probe-sprint-readout');
  el.textContent = 'Probe sprint: 0:45';
  state.probeSprintInterval = setInterval(() => {
    state.probeSprintSec -= 1;
    if (state.probeSprintSec <= 0) {
      clearInterval(state.probeSprintInterval);
      state.probeSprintInterval = null;
      el.textContent = '0:45 — wrap up concisely';
    } else {
      el.textContent = 'Probe sprint: ' + formatClock(state.probeSprintSec);
    }
  }, 1000);
}

function updatePacerUI() {
  const sec = state.pacerElapsed;
  const fill = document.getElementById('pacer-fill');
  fill.style.width = Math.min(100, (sec / 120) * 100) + '%';
  fill.classList.toggle('pacer-overtime', sec > 120);

  const lblSt = document.getElementById('seg-label-st');
  const lblA = document.getElementById('seg-label-a');
  const lblR = document.getElementById('seg-label-r');
  [lblSt, lblA, lblR].forEach(el => { el.className = 'ink-muted transition'; });
  if (state.drillPhase === 'speak') {
    if (sec < 25) lblSt.className = 'font-semibold ink-primary transition';
    else if (sec < 95) lblA.className = 'font-semibold ink-primary transition';
    else lblR.className = 'font-semibold ink-primary transition';
  }

  const clockEl = document.getElementById('pacer-clock-text');
  clockEl.textContent = (state.showExactClock || state.drillPhase === 'reveal')
    ? formatClock(sec) + ' / 2:00'
    : (state.drillPhase === 'speak' ? (state.pacerRunning ? 'Speaking…' : 'Paused') : '2:00 pacer');

  const noteEl = document.getElementById('pacer-status-note');
  if (state.drillPhase === 'prompt') noteEl.textContent = 'Pick a story mentally in 3s, then speak out loud in English.';
  else if (state.drillPhase === 'speak') {
    if (sec < 25) noteEl.textContent = 'Keep Situation & Task crisp — move to Action soon.';
    else if (sec < 95) noteEl.textContent = 'Drive Action with "I decided…" and clear tradeoffs.';
    else if (sec <= 120) noteEl.textContent = 'Land your Result metric and 1-sentence lesson.';
    else noteEl.textContent = 'Over 2:00 — wrap up cleanly.';
  } else {
    noteEl.textContent = 'Review your AI score, LP shift, and 45s Bar Raiser probes below.';
  }

  const pauseBtn = document.getElementById('pacer-pause-btn');
  if (pauseBtn) pauseBtn.textContent = state.pacerRunning ? 'Pause' : 'Resume';
}

/** the question on the screen has been answered: 'voice' when a recording has heard it, 'timer' when only the clock ran along */
function noteDrillAnswer(promptId, how) {
  state.drillAnswer = { id: promptId, how };
  renderDrillRateNote();
}
function drillAnswerHow() {
  const a = state.drillAnswer;
  return a && a.id === state.currentPromptId ? a.how : '';
}
function renderDrillRateNote() {
  const el = document.getElementById('drill-rate-note');
  if (el) el.textContent = drillAnswerHow() ? '' : aiSays('A rating alone earns no gold. Answer out loud first.', '印だけでは金は入らない。声に出して答えてから。');
}

function advancePrompt(requeueCurrent) {
  stopAllAudioOutput();
  if (hasActiveSpeechCapture() && speechCoach.mode === 'drill') cancelSpeechRecording(true);
  stopPacer();
  stopProbeSprint();
  const idx = state.drillQueue.indexOf(state.currentPromptId);
  if (idx !== -1) state.drillQueue.splice(idx, 1);
  if (requeueCurrent) {
    state.drillQueue.splice(Math.min(state.drillQueue.length, 3), 0, state.currentPromptId);
  } else {
    state.drillQueue.push(state.currentPromptId);
    state.drillSessionDone += 1;
  }
  state.currentPromptId = state.drillQueue[0] || BLIND_PROMPTS[0].id;
  state.drillPhase = 'prompt';
  state.drillHintVisible = false;
  state.drillScriptVisible = false;
  state.drillScriptFocusLp = null;
  state.drillPickedStoryId = null;
  state.drillAnswer = null;
  state.pacerElapsed = 0;
  renderDrill();
}

function renderDrillScriptOnly() {
  const prompt = getPromptById(state.currentPromptId);
  const story = getActiveDrillStory();
  const scriptBody = document.getElementById('reveal-script-body');
  const scriptArrow = document.getElementById('reveal-script-arrow');
  if (!scriptBody || !scriptArrow) return;
  if (state.drillScriptVisible && story) {
    scriptBody.classList.remove('hidden');
    scriptArrow.textContent = 'Hide';
    scriptBody.innerHTML = renderAnnotatedScriptHtml(story, {
      focusLp: state.drillScriptFocusLp || prompt.lp,
      showLines: state.scriptShowLines,
      focusMode: state.scriptFocusMode,
      editMode: false,
      allowEdit: false,
      containerId: 'reveal-script-body'
    });
  } else {
    scriptBody.classList.add('hidden');
    scriptArrow.textContent = 'Show';
  }
}

function renderDrill() {
  const prompt = getPromptById(state.currentPromptId);
  if (!prompt) return;
  const story = getActiveDrillStory();
  const counterNum = Math.min(state.drillSessionDone + 1, state.drillSessionTotal);
  document.getElementById('session-counter').textContent =
    state.drillSessionDone >= state.drillSessionTotal ? state.drillSessionDone + ' done' : counterNum + ' / ' + state.drillSessionTotal;

  const badge = document.getElementById('drill-phase-badge');
  badge.textContent = state.drillPhase === 'prompt' ? '1. Blind Prompt' : state.drillPhase === 'speak' ? '2. Speaking (2:00)' : '3. Review & Probes';
  document.getElementById('drill-question').textContent = '"' + prompt.q + '"';

  const hintBox = document.getElementById('drill-hint-box');
  if (state.drillHintVisible) {
    hintBox.classList.remove('hidden');
    document.getElementById('drill-hint-lp').textContent = prompt.lp + ': ';
    const guideNote = getLpDescriptionText(prompt.lp);
    document.getElementById('drill-hint-desc').textContent = prompt.hint + (guideNote ? ' — ' + guideNote : '');
  } else {
    hintBox.classList.add('hidden');
  }

  // 3-Second Story-Pick Gate
  const pickWrap = document.getElementById('drill-story-pick-wrap');
  const pickList = document.getElementById('drill-story-pick-list');
  pickWrap.classList.toggle('hidden', state.drillPhase === 'reveal');
  const candidateIds = [prompt.lead, ...(prompt.alts || [])].filter((v, i, a) => a.indexOf(v) === i);
  const pickedStory = state.drillPickedStoryId ? getStoryById(state.drillPickedStoryId) : null;
  document.getElementById('drill-story-pick-toggle').textContent = pickedStory
    ? 'Selected: ' + pickedStory.num + ' ' + pickedStory.title
    : 'Pick story (' + candidateIds.length + ' fits)';
  pickList.innerHTML = candidateIds.map(sid => {
    const s = getStoryById(sid);
    if (!s) return '';
    const isSel = state.drillPickedStoryId === s.id;
    return `<button type="button" data-pick-drill-story="${escapeHtml(s.id)}" class="${isSel ? 'btn-primary' : 'btn-ghost'} h-8 rounded-lg px-2.5 text-xs font-semibold">${escapeHtml(s.num)} · ${escapeHtml(s.title)}${isUsed(s.id) ? ' (' + escapeHtml(getUsedRound(s.id)) + ')' : ''}</button>`;
  }).join('');

  syncPrompter(); renderDrillAids(); renderPrompter(); renderDrillStuck();
  const miniCtrl = document.getElementById('pacer-mini-controls');
  miniCtrl.classList.toggle('hidden', state.drillPhase !== 'speak');
  miniCtrl.classList.toggle('flex', state.drillPhase === 'speak');

  const actionsRow = document.getElementById('drill-primary-actions');
  const mainLabel = document.getElementById('drill-main-label');
  const micBtn = document.getElementById('drill-mic-toggle-btn');
  const micLbl = document.getElementById('drill-mic-toggle-label');
  const revNowBtn = document.getElementById('drill-reveal-now-btn');
  const revealPanel = document.getElementById('drill-reveal-panel');

  micBtn.setAttribute('aria-pressed', state.drillMicOn ? 'true' : 'false');
  micBtn.className = (state.drillMicOn ? 'pillar-indigo-chip border' : 'btn-ghost') + ' flex h-11 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold transition';
  micLbl.textContent = state.drillMicOn ? 'AI Mic: On' : 'Silent Timer';

  if (state.drillPhase === 'prompt') {
    actionsRow.classList.remove('hidden');
    mainLabel.textContent = state.drillMicOn ? 'Start & AI Score (2:00)' : 'Start Timer (2:00)';
    micBtn.classList.remove('hidden');
    revNowBtn.classList.remove('hidden');
    revealPanel.classList.add('hidden');
  } else if (state.drillPhase === 'speak') {
    const recDrill = speechCoach.recording && speechCoach.mode === 'drill';
    actionsRow.classList.toggle('hidden', recDrill);
    mainLabel.textContent = "I'm Done — Reveal";
    micBtn.classList.add('hidden');
    revNowBtn.classList.add('hidden');
    revealPanel.classList.add('hidden');
  } else {
    actionsRow.classList.add('hidden');
    revealPanel.classList.remove('hidden');

    if (story) {
      const meta = getClusterMeta(story.cluster);
      const pBadge = document.getElementById('reveal-pillar-badge');
      pBadge.className = 'pillar-' + meta.color + '-chip rounded-full border px-2.5 py-0.5 text-xs font-semibold';
      pBadge.textContent = story.num + ' · ' + meta.short;
      document.getElementById('reveal-lp-pill').textContent = prompt.lp;
      document.getElementById('reveal-story-title').textContent = story.title;
      document.getElementById('reveal-story-metric').textContent = story.metric;
      document.getElementById('reveal-hook').textContent = story.hook;
      const usedR = getUsedRound(story.id);
      document.getElementById('reveal-mark-used-btn').textContent = usedR ? usedR + ' ↻' : 'Mark R1';

      const angle = story.lps.find(x => x.lp === prompt.lp) || story.lps[0];
      const angleBox = document.getElementById('reveal-angle-box');
      angleBox.className = 'pillar-' + meta.color + '-chip rounded-xl border p-3.5 text-xs space-y-1.5';
      if (angle) {
        const gCue = LP_GUIDE[angle.lp] ? LP_GUIDE[angle.lp].cue : '';
        angleBox.innerHTML = `
          <div class="font-bold">LP Angle Shift · ${escapeHtml(angle.lp)}</div>
          ${state.langMode === 'bilingual' && angle.jp ? `<div>${escapeHtml(angle.jp)}</div>` : (gCue ? `<div class="opacity-85">${escapeHtml(gCue)}</div>` : '')}
          <div class="flex items-start justify-between gap-2 ink-primary">
            <span><strong>Open (10s):</strong> ${escapeHtml(angle.leadEn || '')}</span>
            ${angle.leadEn ? `<button type="button" data-speak-phrase="${escapeHtml(angle.leadEn)}" class="btn-ghost flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px]" title="Play Opening Shift">▶</button>` : ''}
          </div>
          <div class="flex items-start justify-between gap-2 ink-primary">
            <span><strong>Close (10s):</strong> ${escapeHtml(angle.closeEn || '')}</span>
            ${angle.closeEn ? `<button type="button" data-speak-phrase="${escapeHtml(angle.closeEn)}" class="btn-ghost flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px]" title="Play Closing Shift">▶</button>` : ''}
          </div>
        `;
      }

      const altsWrap = document.getElementById('reveal-alts-wrap');
      const altsList = document.getElementById('reveal-alts-list');
      const otherIds = candidateIds.filter(id => id !== story.id);
      if (otherIds.length > 0) {
        altsWrap.classList.remove('hidden');
        altsWrap.classList.add('flex');
        altsList.innerHTML = otherIds.map(aid => {
          const altS = getStoryById(aid);
          return altS ? `<button type="button" data-switch-reveal-story="${escapeHtml(altS.id)}" class="btn-ghost h-8 rounded-lg px-2.5 text-xs font-medium">${escapeHtml(altS.num)} ${escapeHtml(altS.title)}</button>` : '';
        }).join('');
      } else {
        altsWrap.classList.add('hidden');
      }

      document.getElementById('reveal-beats').innerHTML = story.beats.map((b, i) =>
        `<li class="flex gap-2.5"><span class="tabular font-semibold ink-muted">${i + 1}.</span><span>${escapeHtml(b)}</span></li>`
      ).join('');

      // Pair Bar Raiser probeQuestions with tap-to-peek story.probes defense answers!
      const defenseItems = [
        { label: 'My "I" Ownership', val: story.probes && story.probes.iLine },
        { label: 'Tradeoff / Option B', val: story.probes && story.probes.tradeoff },
        { label: 'Data / Metric', val: story.probes && story.probes.data },
        { label: 'Do Differently', val: story.probes && story.probes.diff }
      ].filter(d => d.val);

      document.getElementById('reveal-probes-list').innerHTML = (story.probeQuestions || []).map((pq, i) => {
        const def = defenseItems[i % Math.max(1, defenseItems.length)];
        return `
          <div class="surface-subtle rounded-xl border px-3.5 py-2.5 text-xs space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-medium ink-primary">"${escapeHtml(pq)}"</span>
              <button type="button" class="probe-sprint-btn btn-ghost h-8 shrink-0 rounded-lg px-2.5 text-xs font-semibold">45s Sprint</button>
            </div>
            ${def ? `
              <details class="border-t pt-1.5" style="border-color: var(--border);">
                <summary class="cursor-pointer font-semibold ink-muted hover:underline">Peek defense (${escapeHtml(def.label)})</summary>
                <p class="mt-1 leading-relaxed ink-secondary">${escapeHtml(def.val)}</p>
              </details>
            ` : ''}
          </div>
        `;
      }).join('');

      renderDrillScriptOnly();
      renderDrillSpeechCoach();
      renderDrillRateNote();

      const fb = document.getElementById('reveal-elapsed-feedback');
      fb.textContent = state.pacerElapsed === 0 ? '' : (state.pacerElapsed <= 135 ? 'Spoke ' + formatClock(state.pacerElapsed) + ' — on target' : 'Spoke ' + formatClock(state.pacerElapsed) + ' — tighten S/T');
    }
  }
  updatePacerUI();
}

// ==================== TMAY ====================
function renderTmay() {
  const beats = state.tmay[state.tmayVersion] || [];
  document.getElementById('tmay-beats').innerHTML = beats.map((b, idx) => `
    <div class="surface-subtle rounded-xl border p-3.5">
      <div class="flex items-center justify-between gap-2 text-xs">
        <span class="font-semibold ink-primary">${escapeHtml(b.num)}. ${escapeHtml(b.tag)}</span>
        <div class="flex items-center gap-1.5">
          <span class="tabular ink-muted">${escapeHtml(b.time)}</span>
          <button type="button" data-tmay-play="${idx}" class="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg text-xs" title="Play beat aloud" aria-label="Play beat ${escapeHtml(b.num)}">▶</button>
        </div>
      </div>
      <textarea data-tmay-idx="${idx}" rows="3" class="tmay-textarea input-calm mt-2 w-full resize-none rounded-lg p-2.5 text-sm leading-relaxed">${escapeHtml(b.text)}</textarea>
    </div>
  `).join('');

  document.querySelectorAll('.tmay-switch').forEach(btn => {
    btn.className = btn.dataset.tmay === state.tmayVersion
      ? 'tmay-switch tab-pill-active rounded-lg px-3 py-1.5'
      : 'tmay-switch tab-pill-idle rounded-lg px-3 py-1.5';
  });
  document.getElementById('global-memo').value = state.globalMemo;
  renderTmaySpeechCoach();
}

// ==================== SPINE-FIRST DRAWER ====================
let lastFocusedBeforeDrawer = null;
let drawerEditDirty = false;
let lastFocusedBeforeCmdk = null;
let lastFocusedBeforeDataModal = null;

function renderDrawerWorkspaceTabs() {
  document.querySelectorAll('.drawer-ws-tab').forEach(btn => {
    const active = btn.dataset.ws === state.drawerWorkspace;
    btn.className = active
      ? 'drawer-ws-tab tab-pill-active h-9 rounded-lg transition'
      : 'drawer-ws-tab tab-pill-idle h-9 rounded-lg transition';
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.getElementById('ws-panel-script').classList.toggle('hidden', state.drawerWorkspace !== 'script');
  document.getElementById('ws-panel-probes').classList.toggle('hidden', state.drawerWorkspace !== 'probes');
  document.getElementById('ws-panel-coach').classList.toggle('hidden', state.drawerWorkspace !== 'coach');
}

function renderDrawerScriptOnly() {
  const story = getStoryById(state.drawerStoryId);
  const scriptBox = document.getElementById('ws-panel-script');
  if (!scriptBox || !story) return;
  scriptBox.innerHTML = renderAnnotatedScriptHtml(story, {
    focusLp: state.drawerActiveLp,
    showLines: state.scriptShowLines,
    focusMode: state.scriptFocusMode,
    editMode: state.scriptEditLines,
    allowEdit: true,
    containerId: 'ws-panel-script'
  });
}

function syncDrawerLpGuideOnly() {
  const story = getStoryById(state.drawerStoryId);
  const activeObj = story ? ((story.lps || []).find(x => x.lp === state.drawerActiveLp) || story.lps[0]) : null;
  const guideBtn = document.getElementById('drawer-lp-guide-btn');
  const guideBox = document.getElementById('drawer-lp-guide-box');
  if (!guideBtn || !guideBox) return;
  const g = activeObj ? LP_GUIDE[activeObj.lp] : null;
  if (g && state.drawerLpGuideOpen) {
    guideBtn.setAttribute('aria-expanded', 'true');
    guideBox.classList.remove('hidden');
    const mainText = state.langMode === 'en' ? g.en : g.ja;
    guideBox.innerHTML = `<div class="font-semibold">${escapeHtml(mainText)}</div><div class="mt-0.5 text-[11px] ink-muted">${escapeHtml(g.cue)}</div>`;
  } else {
    guideBtn.setAttribute('aria-expanded', 'false');
    guideBox.classList.add('hidden');
  }
}

function syncDrawerRecallUi() {
  const lvl = state.drawerRecallLevel;
  const lbl = lvl === 0 ? 'Recall: Off' : lvl === 1 ? 'Mask: Beats' : 'Mask: Full Blind';
  document.getElementById('drawer-recall-cycle-btn').textContent = lbl;
  document.getElementById('dock-recall-label').textContent = lvl === 0 ? 'Mask' : lvl === 1 ? 'Beats' : 'Blind';
  document.getElementById('dock-recall-btn').className = (lvl > 0 ? 'btn-primary' : 'btn-ghost') + ' flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition sm:px-3';

  const metricEl = document.getElementById('drawer-metric');
  const hookEl = document.getElementById('drawer-hook');
  const ctxEl = document.getElementById('drawer-context');
  const closeEl = document.getElementById('drawer-close-line');
  const leadEl = document.getElementById('angle-lead-en');
  const closeAngEl = document.getElementById('angle-close-en');

  const hideAll = lvl === 2;
  metricEl.classList.toggle('recall-concealed', hideAll && !state.drawerRevealedBeats.has('metric'));
  hookEl.classList.toggle('recall-concealed', hideAll && !state.drawerRevealedBeats.has('hook'));
  ctxEl.classList.toggle('recall-concealed', lvl >= 1 && !state.drawerRevealedBeats.has('ctx'));
  closeEl.classList.toggle('recall-concealed', lvl >= 1 && !state.drawerRevealedBeats.has('close'));
  leadEl.classList.toggle('recall-concealed', hideAll && !state.drawerRevealedBeats.has('lead'));
  closeAngEl.classList.toggle('recall-concealed', hideAll && !state.drawerRevealedBeats.has('closeAng'));

  document.querySelectorAll('[data-beat-idx]').forEach(el => {
    const key = 'beat:' + el.dataset.beatIdx;
    el.classList.toggle('recall-concealed', lvl >= 1 && !state.drawerRevealedBeats.has(key));
  });
}

function openDrawer(storyId, preferredLp = null, tab = 'memorize') {
  const story = getStoryById(storyId);
  if (!story) return;
  if (!state.drawerStoryId) lastFocusedBeforeDrawer = document.activeElement;
  stopAllAudioOutput();
  stopAllMicrophones(true);
  if (typeof stopVrSelfCamera === 'function') stopVrSelfCamera();
  if (typeof stopVrRoomAmbience === 'function') stopVrRoomAmbience();
  stopPacer();
  stopProbeSprint();
  state.drawerStoryId = storyId;
  drawerEditDirty = false;
  const matched = preferredLp && story.lps.find(x => x.lp === preferredLp);
  state.drawerActiveLp = matched ? matched.lp : (story.lps[0] ? story.lps[0].lp : null);
  state.drawerTab = tab;
  if (state.recallCardsMode && state.drawerRecallLevel === 0 && tab === 'memorize') {
    state.drawerRecallLevel = 1;
  }
  state.drawerRevealedBeats = new Set();
  state.drawerLpGuideOpen = false;
  state.scriptEditLines = false;
  state.editStashedAngles = deepClone(story.lps || []);
  const qpBox = document.getElementById('quick-paste-box');
  if (qpBox) qpBox.classList.add('hidden');
  const qpInput = document.getElementById('quick-paste-input');
  if (qpInput) qpInput.value = '';
  const drawer = document.getElementById('story-drawer');
  drawer.classList.remove('hidden');
  drawer.setAttribute('aria-hidden', 'false');
  syncBodyScrollLock();
  renderDrawer();
  document.getElementById('drawer-close').focus();
}

function closeDrawer() {
  if (state.drawerStoryId && state.drawerTab === 'edit' && drawerEditDirty) {
    commitDrawerEditForm({ switchToMemorize: false });
  }
  stopAllAudioOutput();
  if (hasActiveSpeechCapture() && speechCoach.mode === 'drawer') cancelSpeechRecording(true);
  const drawer = document.getElementById('story-drawer');
  drawer.classList.add('hidden');
  drawer.setAttribute('aria-hidden', 'true');
  state.drawerStoryId = null;
  state.editStashedAngles = null;
  drawerEditDirty = false;
  syncBodyScrollLock();
  syncRecordingBarsAndPanels();
  if (lastFocusedBeforeDrawer && typeof lastFocusedBeforeDrawer.focus === 'function') {
    try { lastFocusedBeforeDrawer.focus(); } catch (e) {}
  }
  lastFocusedBeforeDrawer = null;
}

function stepDrawer(delta) {
  if (!state.drawerStoryId) return;
  if (state.drawerTab === 'edit' && drawerEditDirty) {
    commitDrawerEditForm({ switchToMemorize: false });
  }
  const idx = state.stories.findIndex(s => s.id === state.drawerStoryId);
  if (idx === -1) return;
  const next = state.stories[(idx + delta + state.stories.length) % state.stories.length];
  openDrawer(next.id, null, state.drawerTab);
}

function stashCurrentAngleEditFields() {
  if (!state.editStashedAngles) return;
  const sel = document.getElementById('edit-angle-lp-select');
  const lpName = sel.dataset.prevLp || sel.value;
  const obj = state.editStashedAngles.find(x => x.lp === lpName);
  if (!obj) return;
  obj.role = document.getElementById('edit-angle-role-select').value;
  obj.jp = document.getElementById('edit-angle-jp').value.trim();
  obj.leadEn = document.getElementById('edit-angle-lead').value.trim();
  obj.closeEn = document.getElementById('edit-angle-close').value.trim();
}

function loadAngleIntoEditFields(lpName) {
  const list = state.editStashedAngles || [];
  const obj = list.find(x => x.lp === lpName) || list[0];
  const sel = document.getElementById('edit-angle-lp-select');
  if (!obj) return;
  sel.dataset.prevLp = obj.lp;
  document.getElementById('edit-angle-role-select').value = obj.role || 'Primary';
  document.getElementById('edit-angle-jp').value = obj.jp || '';
  document.getElementById('edit-angle-lead').value = obj.leadEn || '';
  document.getElementById('edit-angle-close').value = obj.closeEn || '';
}

function renderDrawer() {
  const story = getStoryById(state.drawerStoryId);
  if (!story) return;
  const meta = getClusterMeta(story.cluster);

  const pPill = document.getElementById('drawer-pillar-pill');
  pPill.className = 'pillar-' + meta.color + '-chip rounded-full border px-2 py-0.5 text-[11px] font-semibold';
  pPill.textContent = meta.short;
  document.getElementById('drawer-id').textContent = story.num + ' / ' + state.stories.length;
  document.getElementById('drawer-metric').textContent = story.metric;
  document.getElementById('drawer-title').textContent = story.title;
  const usedR = getUsedRound(story.id);
  document.getElementById('drawer-used-btn').textContent = usedR ? usedR + ' ↻' : 'Available';

  document.querySelectorAll('.drawer-tab').forEach(btn => {
    btn.className = btn.dataset.dtab === state.drawerTab
      ? 'drawer-tab tab-pill-active rounded-lg px-3 py-1.5'
      : 'drawer-tab tab-pill-idle rounded-lg px-3 py-1.5';
  });

  const curM = getMastery(story.id);
  document.querySelectorAll('.drawer-mastery-btn').forEach(btn => {
    const lv = Number(btn.dataset.setMastery);
    btn.className = lv === curM
      ? 'drawer-mastery-btn btn-primary h-8 rounded-lg px-2'
      : 'drawer-mastery-btn btn-ghost h-8 rounded-lg px-2';
  });

  document.getElementById('dpanel-memorize').classList.toggle('hidden', state.drawerTab !== 'memorize');
  document.getElementById('dpanel-edit').classList.toggle('hidden', state.drawerTab !== 'edit');
  document.getElementById('dpanel-memo').classList.toggle('hidden', state.drawerTab !== 'memo');
  document.getElementById('drawer-bottom-dock').classList.toggle('hidden', state.drawerTab !== 'memorize');

  if (state.drawerTab === 'memorize') {
    const activeObj = (story.lps || []).find(x => x.lp === state.drawerActiveLp) || (story.lps && story.lps[0]);
    if (activeObj) state.drawerActiveLp = activeObj.lp;

    document.getElementById('drawer-lp-switcher').innerHTML = (story.lps || []).map(x => {
      const isAct = x.lp === state.drawerActiveLp;
      return `
        <button type="button" data-select-angle="${escapeHtml(x.lp)}" class="h-9 shrink-0 rounded-full border px-3 text-xs font-semibold transition ${isAct ? 'pillar-' + meta.color + '-chip shadow-sm' : 'btn-ghost'}">
          ${escapeHtml((LP_GUIDE[x.lp] && LP_GUIDE[x.lp].short) || x.lp)} <span class="opacity-65">· ${escapeHtml(x.role)}</span>
        </button>
      `;
    }).join('');

    const angleCard = document.getElementById('drawer-angle-card');
    angleCard.className = 'pillar-' + meta.color + '-chip rounded-xl border p-3 space-y-2';
    if (activeObj) {
      document.getElementById('angle-active-lp').textContent = activeObj.lp;
      document.getElementById('angle-active-role').textContent = activeObj.role;
      const jpEl = document.getElementById('angle-jp-note');
      const gCue = LP_GUIDE[activeObj.lp] ? LP_GUIDE[activeObj.lp].cue : '';
      if (state.langMode === 'bilingual' && activeObj.jp) {
        jpEl.classList.remove('hidden');
        jpEl.textContent = activeObj.jp;
      } else if (gCue) {
        jpEl.classList.remove('hidden');
        jpEl.textContent = gCue;
      } else {
        jpEl.classList.add('hidden');
      }
      document.getElementById('angle-lead-en').textContent = activeObj.leadEn || (story.script && story.script.open) || '';
      document.getElementById('angle-close-en').textContent = activeObj.closeEn || story.close || '';
    }
    syncDrawerLpGuideOnly();

    document.getElementById('drawer-hook').textContent = story.hook;
    document.getElementById('drawer-context').textContent = story.context;
    document.getElementById('drawer-beats').innerHTML = (story.beats || []).map((b, i) =>
      `<li class="flex gap-2.5"><span class="tabular shrink-0 font-semibold ink-muted">${i + 1}.</span><span data-beat-idx="${i}" class="flex-1">${escapeHtml(b)}</span></li>`
    ).join('');
    document.getElementById('drawer-close-line').textContent = story.close;
    syncDrawerRecallUi();

    const p = story.probes || {};
    const probeItems = [
      { label: 'My "I" Ownership', val: p.iLine },
      { label: 'Rejected Option B / Tradeoff', val: p.tradeoff },
      { label: 'Data / Measurement', val: p.data },
      { label: "What I'd Do Differently", val: p.diff }
    ];
    const filledProbesCount = probeItems.filter(item => item.val && String(item.val).trim()).length;
    const probesTabEl = document.getElementById('drawer-probes-tab');
    if (probesTabEl) probesTabEl.textContent = 'Probes (' + filledProbesCount + ')';
    document.getElementById('drawer-probe-strip').innerHTML = probeItems.map(item => `
      <div class="surface-subtle rounded-xl border p-3.5">
        <div class="text-[11px] font-semibold uppercase tracking-wider ink-muted">${escapeHtml(item.label)}</div>
        <p class="mt-1 text-xs leading-relaxed ink-primary">${escapeHtml(item.val || 'Add in Edit tab')}</p>
      </div>
    `).join('');

    renderDrawerWorkspaceTabs();
    renderDrawerScriptOnly();
    renderDrawerSpeechCoach();

    const mp = document.getElementById('drawer-memo-preview');
    if (story.memo && story.memo.trim()) {
      mp.classList.remove('hidden');
      mp.innerHTML = '<strong class="ink-primary">Memo:</strong> ' + escapeHtml(story.memo);
    } else {
      mp.classList.add('hidden');
    }
  } else if (state.drawerTab === 'edit') {
    if (!state.editStashedAngles) state.editStashedAngles = deepClone(story.lps || []);
    document.getElementById('edit-title').value = story.title;
    document.getElementById('edit-cluster').value = story.cluster;
    document.getElementById('edit-metric').value = story.metric;
    document.getElementById('edit-hook').value = story.hook;
    document.getElementById('edit-context').value = story.context;
    document.getElementById('edit-beat-0').value = (story.beats && story.beats[0]) || '';
    document.getElementById('edit-beat-1').value = (story.beats && story.beats[1]) || '';
    document.getElementById('edit-beat-2').value = (story.beats && story.beats[2]) || '';
    document.getElementById('edit-close').value = story.close;

    const sel = document.getElementById('edit-angle-lp-select');
    sel.innerHTML = state.editStashedAngles.map(x => '<option value="' + escapeHtml(x.lp) + '" ' + (x.lp === state.drawerActiveLp ? 'selected' : '') + '>' + escapeHtml(x.lp) + '</option>').join('');
    loadAngleIntoEditFields(sel.value);

    const p = story.probes || {};
    document.getElementById('edit-probe-i').value = p.iLine || '';
    document.getElementById('edit-probe-tradeoff').value = p.tradeoff || '';
    document.getElementById('edit-probe-data').value = p.data || '';
    document.getElementById('edit-probe-diff').value = p.diff || '';
    document.getElementById('edit-script-open').value = (story.script && story.script.open) || '';
    document.getElementById('edit-script-st').value = (story.script && story.script.st) || '';
    document.getElementById('edit-script-action').value = (story.script && story.script.action) || '';
    document.getElementById('edit-script-result').value = (story.script && story.script.result) || '';

    const isCustom = !DEFAULT_STORIES.some(d => d.id === story.id);
    document.getElementById('edit-delete-story-btn').classList.toggle('hidden', !isCustom);
    updateEditWordStats();
  } else {
    document.getElementById('edit-memo').value = story.memo || '';
    document.getElementById('memo-status').textContent = 'Saved locally';
  }
  syncRecordingBarsAndPanels();
}

// ==================== CMD+K QUICK JUMP PALETTE ====================
function openCmdk() {
  lastFocusedBeforeCmdk = document.activeElement;
  const modal = document.getElementById('cmdk-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  modal.setAttribute('aria-hidden', 'false');
  syncBodyScrollLock();
  const input = document.getElementById('cmdk-input');
  input.value = '';
  renderCmdkResults('');
  setTimeout(() => input.focus(), 20);
}
function closeCmdk() {
  const modal = document.getElementById('cmdk-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  modal.setAttribute('aria-hidden', 'true');
  syncBodyScrollLock();
  if (lastFocusedBeforeCmdk && typeof lastFocusedBeforeCmdk.focus === 'function') {
    try { lastFocusedBeforeCmdk.focus(); } catch (e) {}
  }
  lastFocusedBeforeCmdk = null;
}
function updateEditWordStats() {
  const el = document.getElementById('edit-word-stats');
  if (!el) return;
  const combined = [
    document.getElementById('edit-script-open').value,
    document.getElementById('edit-script-st').value,
    document.getElementById('edit-script-action').value,
    document.getElementById('edit-script-result').value
  ].join(' ').trim();
  const words = combined ? combined.split(/\s+/).length : 0;
  const estSec = Math.round((words / 140) * 60);
  const inSweetSpot = estSec >= 80 && estSec <= 125;
  previewEditGold();
  el.textContent = words + ' words · ~' + formatClock(estSec) + ' @ 140 wpm';
  el.style.color = words === 0 ? 'var(--ink-muted)' : (inSweetSpot ? 'var(--ready)' : (estSec > 135 ? 'var(--amber)' : 'var(--ink-secondary)'));
}

function renderCmdkResults(query) {
  const q = (query || '').trim().toLowerCase();
  const box = document.getElementById('cmdk-results');
  const items = [];

  LP_ORDER.forEach(lp => {
    const g = LP_GUIDE[lp];
    const hay = (lp + ' ' + (g ? g.en + ' ' + g.ja + ' ' + g.short : '')).toLowerCase();
    if (!q || hay.includes(q)) {
      const lead = state.stories.find(s => s.lps.some(x => x.lp === lp && x.role === 'Primary'))
        || state.stories.find(s => s.lps.some(x => x.lp === lp));
      items.push({
        type: 'lp',
        lp,
        storyId: lead ? lead.id : null,
        title: lp,
        sub: lead ? ('Primary: ' + lead.num + ' ' + lead.title + (state.langMode === 'bilingual' && g ? ' · ' + g.ja.slice(0, 32) : '')) : getLpDescriptionText(lp)
      });
    }
  });

  state.stories.forEach(s => {
    const hay = (s.num + ' ' + s.title + ' ' + s.hook + ' ' + s.metric + ' ' + (s.beats || []).join(' ')).toLowerCase();
    if (!q || hay.includes(q)) {
      items.push({
        type: 'story',
        storyId: s.id,
        lp: s.lps[0] ? s.lps[0].lp : '',
        title: s.num + ' · ' + s.title,
        sub: s.metric + ' — ' + s.hook,
        color: getClusterMeta(s.cluster).color
      });
    }
  });

  const sliced = items.slice(0, 14);
  state.cmdkActiveIndex = Math.max(0, Math.min(state.cmdkActiveIndex, Math.max(0, sliced.length - 1)));
  if (!sliced.length) {
    box.innerHTML = '<div class="p-6 text-center text-xs ink-muted">No matching Leadership Principles or stories.</div>';
    return;
  }
  box.innerHTML = sliced.map((it, idx) => `
    <button type="button" data-cmdk-idx="${idx}" data-cmdk-type="${it.type}" data-cmdk-story="${escapeHtml(it.storyId || '')}" data-cmdk-lp="${escapeHtml(it.lp || '')}" class="btn-quiet flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${idx === state.cmdkActiveIndex ? 'surface-subtle' : ''}">
      <span class="mt-1.5 h-2 w-2 shrink-0 rounded-full ${it.color ? 'pillar-' + it.color + '-dot' : 'pillar-indigo-dot'}"></span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center justify-between gap-2">
          <span class="truncate text-xs font-semibold ink-primary">${escapeHtml(it.title)}</span>
          <span class="shrink-0 text-[10px] font-semibold uppercase tracking-wider ink-muted">${it.type === 'lp' ? 'LP' : 'Story'}</span>
        </div>
        <div class="mt-0.5 truncate text-[11px] ink-secondary">${escapeHtml(it.sub)}</div>
      </div>
    </button>
  `).join('');
}

// ==================== VIEW SWITCHING ====================
function switchView(view) {
  stopAllAudioOutput();
  stopAllMicrophones(true);
  if (typeof stopVrSelfCamera === 'function') stopVrSelfCamera();
  if (typeof stopVrRoomAmbience === 'function') stopVrRoomAmbience();
  stopPacer();
  stopProbeSprint();
  if (view !== 'castle' && typeof pauseCastleTownView === 'function') pauseCastleTownView();
  state.view = view;
  document.getElementById('view-memorize').classList.toggle('hidden', view !== 'memorize');
  document.getElementById('view-practice').classList.toggle('hidden', view !== 'practice');
  document.getElementById('view-matrix').classList.toggle('hidden', view !== 'matrix');
  const vh = document.getElementById('view-health');
  if (vh) vh.classList.toggle('hidden', view !== 'health');
  const vc = document.getElementById('view-castle');
  if (vc) vc.classList.toggle('hidden', view !== 'castle');
  syncBodyScrollLock();   // the castle town holds the page still while it is open, and only here is it known to be closed
  try { if (typeof renderCastlePull === 'function') renderCastlePull(); } catch (e) { console.warn('castle town:', e); } // the game must never hold up practice

  document.querySelectorAll('.view-tab').forEach(btn => {
    const active = btn.dataset.view === view;
    btn.className = active
      ? 'view-tab tab-pill-active whitespace-nowrap rounded-lg px-2.5 py-1.5 transition'
      : 'view-tab tab-pill-idle whitespace-nowrap rounded-lg px-2.5 py-1.5 transition';
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  document.querySelectorAll('.mobile-view-tab').forEach(btn => {
    const active = btn.dataset.view === view;
    btn.className = 'mobile-view-tab flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold leading-tight ' + (active ? '' : 'ink-muted');
    btn.style.color = active ? 'var(--p-indigo-bar)' : '';
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  if (view === 'memorize') renderMemorize();
  else if (view === 'practice') renderPracticeSubmode();
  else if (view === 'health') { if (typeof renderHealthView === 'function') renderHealthView(); }
  else if (view === 'castle') { if (typeof openCastleTownView === 'function') openCastleTownView(); }
  else renderMatrix();
}

function renderPracticeSubmode() {
  const isDrill = state.practiceMode === 'drill';
  const isMock = state.practiceMode === 'mock';
  const isTmay = state.practiceMode === 'tmay';
  document.getElementById('panel-drill').classList.toggle('hidden', !isDrill);
  document.getElementById('panel-mock').classList.toggle('hidden', !isMock);
  document.getElementById('panel-tmay').classList.toggle('hidden', !isTmay);
  document.getElementById('drill-controls-right').classList.toggle('hidden', !isDrill);
  document.querySelectorAll('.pmode-btn').forEach(btn => {
    btn.className = btn.dataset.pmode === state.practiceMode
      ? 'pmode-btn tab-pill-active rounded-lg px-3.5 py-2 transition'
      : 'pmode-btn tab-pill-idle rounded-lg px-3.5 py-2 transition';
  });
  if (isDrill) renderDrill();
  else if (isMock) renderMockInterviewUi();
  else renderTmay();
}
