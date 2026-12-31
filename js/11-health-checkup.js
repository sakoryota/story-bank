// Module 11: Story Bank Health Checkup Engine (0ms Local Portfolio Analyzer, 16 LP Heatmap, /health-audit & Zero-Hallucination Voice Upgrade Launcher).

// ==================== STORY BANK HEALTH CHECKUP ENGINE (健康診断) ====================
let healthAuditController = null;
function abortHealthAudit() {
  if (healthAuditController) {
    try { healthAuditController.abort(); } catch (e) {}
    healthAuditController = null;
  }
  state.healthRunning = false;
}

const HEALTH_COMMON_ACRONYMS = new Set([
  'AWS', 'API', 'SDK', 'SQL', 'KPI', 'ROI', 'MBA', 'PM', 'UI', 'UX', 'AI', 'LLM',
  'PR', 'CEO', 'CTO', 'VP', 'SLA', 'Q1', 'Q2', 'Q3', 'Q4', 'V2', 'GPS', 'EV', 'AV',
  'OS', 'QA', 'CI', 'CD', 'MVP', 'B2B', 'B2C', 'SaaS', 'USA', 'US', 'UK', 'JP', 'URL', 'HTTP', 'JSON', 'HTML', 'PWA'
]);

function scoreToHealthGrade(score) {
  if (score >= 93) return 'A+';
  if (score >= 87) return 'A';
  if (score >= 82) return 'A-';
  if (score >= 76) return 'B+';
  if (score >= 70) return 'B';
  if (score >= 63) return 'B-';
  return 'C';
}

function extractOpeningTrigrams(text) {
  const words = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 42);
  const set = new Set();
  for (let i = 0; i <= words.length - 3; i++) {
    set.add(words[i] + ' ' + words[i + 1] + ' ' + words[i + 2]);
  }
  return { words, trigrams: set };
}

function computeLocalPortfolioHealth(stories) {
  const list = Array.isArray(stories) ? stories : [];
  const perStory = {};
  const openingData = {};
  const lpCounts = {};
  LP_ORDER.forEach(lp => { lpCounts[lp] = []; });

  list.forEach(story => {
    const sc = story.script || {};
    const openSt = ((sc.open || '') + ' ' + (sc.st || '')).trim() || String(story.context || '');
    const actionText = String(sc.action || '');
    const fullText = [sc.open, sc.st, sc.action, sc.result].filter(Boolean).join(' ').trim() ||
      [story.hook, story.context, ...(story.beats || []), story.close].filter(Boolean).join(' ');

    const wordCount = fullText ? fullText.split(/\s+/).filter(Boolean).length : 0;
    const stWordCount = openSt ? openSt.split(/\s+/).filter(Boolean).length : 0;
    const iMatches = actionText.match(/\b(i|my|myself)\b/gi) || [];
    const weMatches = actionText.match(/\b(we|our|ourselves)\b/gi) || [];
    const totalPronouns = iMatches.length + weMatches.length;
    const iPct = totalPronouns > 0 ? Math.round((iMatches.length / totalPronouns) * 100) : 100;

    // Bare percentage without baseline/denominator context
    const barePercents = [];
    const pctRe = /\b\d+(?:\.\d+)?%/g;
    let pm;
    while ((pm = pctRe.exec(fullText)) !== null) {
      const ctxWin = fullText.slice(Math.max(0, pm.index - 45), Math.min(fullText.length, pm.index + 50)).toLowerCase();
      const hasBaseline = /\b(from|to|of|per|vs|versus|users|vehicles|engineers|customers|teams|team|ms|sec|min|hour|hr|day|week|month|year|years|cost|latency|budget|yen|dollars|million|thousand|hundred|two|one|three|four|five|six|ten)\b|\$/.test(ctxWin);
      if (!hasBaseline) barePercents.push(pm[0]);
    }

    // Unexplained ALLCAPS internal jargon
    const rawAcronyms = fullText.match(/\b[A-Z]{3,6}\b/g) || [];
    const unexplainedJargon = Array.from(new Set(rawAcronyms.filter(ac => !HEALTH_COMMON_ACRONYMS.has(ac)))).slice(0, 4);

    openingData[story.id] = extractOpeningTrigrams(openSt);
    (story.lps || []).forEach(a => {
      if (a && a.lp && lpCounts[a.lp]) lpCounts[a.lp].push(story.id);
    });

    perStory[story.id] = {
      storyId: story.id,
      wordCount,
      stWordCount,
      iCount: iMatches.length,
      weCount: weMatches.length,
      iPct,
      barePercents,
      unexplainedJargon,
      introRedundantWith: [],
      sharedIntroPhrases: [],
      localScore: 90,
      localGrade: 'A'
    };
  });

  // Pairwise opening Situation redundancy scan
  const redundantPairs = [];
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i];
      const b = list[j];
      const ta = openingData[a.id].trigrams;
      const tb = openingData[b.id].trigrams;
      if (ta.size < 4 || tb.size < 4) continue;
      const shared = [];
      ta.forEach(g => { if (tb.has(g)) shared.push(g); });
      const overlapRatio = shared.length / Math.min(ta.size, tb.size);
      if (shared.length >= 3 && overlapRatio >= 0.25) {
        perStory[a.id].introRedundantWith.push(b.id);
        perStory[b.id].introRedundantWith.push(a.id);
        const sample = shared[0];
        if (!perStory[a.id].sharedIntroPhrases.includes(sample)) perStory[a.id].sharedIntroPhrases.push(sample);
        if (!perStory[b.id].sharedIntroPhrases.includes(sample)) perStory[b.id].sharedIntroPhrases.push(sample);
        redundantPairs.push({ aId: a.id, bId: b.id, overlapPct: Math.round(overlapRatio * 100), sample });
      }
    }
  }

  // Compute deterministic local baseline scores
  let totalLocalScore = 0;
  list.forEach(s => {
    const m = perStory[s.id];
    let sc = 92;
    if (m.introRedundantWith.length > 0) sc -= 10;
    if (m.iPct < 60 && m.weCount >= 3) sc -= 10;
    if (m.barePercents.length > 0) sc -= 7;
    if (m.wordCount > 290 || m.wordCount < 130) sc -= 8;
    if (m.stWordCount > 90) sc -= 6;
    if (m.unexplainedJargon.length > 0) sc -= 5;
    m.localScore = Math.max(45, Math.min(98, sc));
    m.localGrade = scoreToHealthGrade(m.localScore);
    totalLocalScore += m.localScore;
  });

  const missingLps = LP_ORDER.filter(lp => lpCounts[lp].length === 0);
  const spofLps = LP_ORDER.filter(lp => lpCounts[lp].length === 1);
  const avgScore = list.length ? Math.round(totalLocalScore / list.length) : 0;
  const portfolioScore = Math.max(40, Math.min(98, avgScore - (missingLps.length * 4) - (redundantPairs.length > 0 ? 4 : 0)));

  return {
    perStory,
    redundantPairs,
    lpCounts,
    missingLps,
    spofLps,
    portfolioScore,
    portfolioGrade: scoreToHealthGrade(portfolioScore),
    redundantStoryCount: Object.values(perStory).filter(m => m.introRedundantWith.length > 0).length,
    avgIOwnership: list.length ? Math.round(Object.values(perStory).reduce((acc, m) => acc + m.iPct, 0) / list.length) : 0
  };
}

function gradeChipClass(grade) {
  const g = String(grade || 'B');
  if (g.startsWith('A')) return 'pillar-olive-chip';
  if (g.startsWith('B')) return 'pillar-indigo-chip';
  return 'pillar-terra-chip';
}

function buildLocalDefaultQuestions(story, m) {
  const en = state.langMode === 'en';
  const qs = [];
  if (m.introRedundantWith.length > 0) {
    qs.push(en
      ? 'If this is the 2nd or 3rd story in the same interview, what 1-sentence bridge distinguishes its timeline/scope without repeating your company intro?'
      : '同じ面接で2本目以降に話す場合、会社説明を繰り返さず「どの時期・どの案件か」を1文で区別するなら何と言えますか？');
  }
  if (m.barePercents.length > 0) {
    qs.push(en
      ? ('You mention ' + m.barePercents.join(', ') + ' — what were the exact before/after numbers or denominator (users, hours, yen/dollars)?')
      : (m.barePercents.join(', ') + ' の元になった具体的な分母・ビフォーアフターの実数（時間・金額・台数・人数など）はいくつですか？'));
  }
  if (m.iPct < 60 && m.weCount >= 3) {
    qs.push(en
      ? 'Which specific technical/product decision did YOU personally own (not "we"), and what alternative option did you reject?'
      : 'チーム（we）ではなく「あなた個人（I）」が決断したポイントと、あえて捨てた代替案（Option B）は何でしたか？');
  }
  if (m.unexplainedJargon.length > 0) {
    qs.push(en
      ? ('How would you explain "' + m.unexplainedJargon.join(', ') + '" in 5 plain English words so a US interviewer outside your industry immediately pictures it?')
      : ('「' + m.unexplainedJargon.join(', ') + '」を、社外の米国面接官が5秒で情景を浮かべられる平易な言葉に言い換えると何ですか？'));
  }
  if (!qs.length) {
    qs.push(en
      ? 'What concrete sensory detail or business stake makes a US interviewer immediately picture the urgency in the first 5 seconds?'
      : '米国の面接官が最初の5秒で情景と緊急性をイメージできる具体的な現場ディテール（何が起きて誰が困っていたか）は何ですか？');
    qs.push(en
      ? 'What exact metric baseline or tradeoff proves this was a Bar Raiser-level decision?'
      : 'Bar Raiserレベルの判断だったと証明する具体的な比較データやトレードオフは何ですか？');
  }
  return qs.slice(0, 3);
}

function renderHealthView() {
  const local = computeLocalPortfolioHealth(state.stories);
  const ai = state.healthAudit;
  const en = state.langMode === 'en';

  // 1. Hero Card
  const grade = ai ? ai.overallGrade : local.portfolioGrade;
  const score = ai ? ai.overallScore : local.portfolioScore;
  const gradeLetterEl = document.getElementById('health-grade-letter');
  const gradeScoreEl = document.getElementById('health-grade-score');
  const gradeBadgeEl = document.getElementById('health-grade-badge');
  const modePillEl = document.getElementById('health-mode-pill');
  const summaryEl = document.getElementById('health-summary');
  const metaLineEl = document.getElementById('health-meta-line');
  const runBtn = document.getElementById('health-run-ai-btn');
  const runLbl = document.getElementById('health-run-ai-label');

  if (gradeLetterEl) gradeLetterEl.textContent = grade;
  if (gradeScoreEl) gradeScoreEl.textContent = score + ' / 100';
  if (gradeBadgeEl) {
    gradeBadgeEl.className = gradeChipClass(grade) + ' flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border text-center';
  }
  if (modePillEl) {
    modePillEl.textContent = ai ? (en ? 'AI Bar Raiser Audit' : 'AI Bar Raiser 診断済み') : (en ? 'Instant Local Scan' : 'ローカル即時診断');
  }
  if (summaryEl) {
    summaryEl.textContent = (ai && ai.executiveSummary)
      ? ai.executiveSummary
      : (en
        ? 'Instant scan complete. Run the AI Bar Raiser Checkup to audit back-to-back story continuity, 5-second mental imagery, and get zero-hallucination voice upgrade plans.'
        : 'ローカル即時スキャン完了。右のボタンでAI Bar Raiser健康診断を実行すると、連続面接でのSituation重複・情景の浮かびやすさ（5秒イメージ）まで精密診断します。');
  }
  if (metaLineEl) {
    if (ai && ai.auditedAt) {
      const d = new Date(ai.auditedAt);
      metaLineEl.textContent = (en ? 'Last AI checkup: ' : '最終AI診断: ') + d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      metaLineEl.textContent = en ? 'AI checkup not yet run — local diagnostics shown below.' : 'AI診断は未実行です（まずはローカル即時診断を表示中）。';
    }
  }
  document.getElementById('health-gold').textContent = healthGoldText();
  if (runBtn) runBtn.disabled = state.healthRunning;
  if (runLbl) {
    runLbl.textContent = state.healthRunning
      ? (en ? 'Auditing entire Story Bank…' : '全ストーリーを精密診断中…')
      : (ai ? (en ? 'Re-Run AI Bar Raiser Checkup' : 'AI健康診断を再実行') : (en ? 'Run AI Bar Raiser Checkup' : 'AI Bar Raiser 健康診断を実行'));
  }

  // 2. 4-Metric Telemetry Strip
  const telEl = document.getElementById('health-telemetry-grid');
  if (telEl) {
    const coveredLps = LP_ORDER.length - local.missingLps.length;
    const aiStoryCount = ai && Array.isArray(ai.storyCards) ? ai.storyCards.length : 0;
    const avgImagery = aiStoryCount
      ? Math.round(ai.storyCards.reduce((acc, c) => acc + (Number(c.imageryScore) || 0), 0) / aiStoryCount)
      : null;
    telEl.innerHTML = [
      {
        label: en ? 'Intro Overlap' : '冒頭Situation重複',
        val: local.redundantStoryCount + (en ? ' stories' : '本'),
        sub: local.redundantStoryCount > 0 ? (en ? 'Trim repeat intros' : '2本目以降の短縮推奨') : (en ? 'Clean variety' : '重複なし'),
        warn: local.redundantStoryCount > 0
      },
      {
        label: en ? '5s Imagery' : '5秒イメージ鮮明度',
        val: avgImagery !== null ? (avgImagery + '/100') : '—',
        sub: avgImagery !== null ? (avgImagery >= 85 ? (en ? 'Vivid scene' : '情景が明確') : (en ? 'Add concrete detail' : '具体化でA評価へ')) : (en ? 'Run AI Audit' : 'AI診断で算出'),
        warn: avgImagery !== null && avgImagery < 80
      },
      {
        label: en ? '"I" Ownership' : '「I」主語率 (Action)',
        val: local.avgIOwnership + '%',
        sub: local.avgIOwnership >= 68 ? (en ? 'Strong ownership' : '主体性◎') : (en ? 'Watch vague "we"' : '「we」過多に注意'),
        warn: local.avgIOwnership < 65
      },
      {
        label: en ? '16 LP Coverage' : '16 LP カバー率',
        val: coveredLps + ' / 16',
        sub: local.missingLps.length ? (local.missingLps.length + (en ? ' missing' : '個未カバー')) : (local.spofLps.length + ' SPOF'),
        warn: local.missingLps.length > 0
      }
    ].map(t =>
      '<div class="surface-subtle rounded-2xl border p-3">' +
        '<div class="text-[10px] font-bold uppercase tracking-wider ink-muted">' + escapeHtml(t.label) + '</div>' +
        '<div class="tabular mt-1 text-base font-bold" style="color:' + (t.warn ? 'var(--p-terra-ink)' : 'var(--ink-primary)') + ';">' + escapeHtml(t.val) + '</div>' +
        '<div class="mt-0.5 text-[11px] ink-secondary">' + escapeHtml(t.sub) + '</div>' +
      '</div>'
    ).join('');
  }

  // 3. Back-to-Back Loop Continuity Alerts
  const alertsEl = document.getElementById('health-loop-alerts');
  if (alertsEl) {
    const items = [];
    if (ai && Array.isArray(ai.loopFlowIssues) && ai.loopFlowIssues.length) {
      ai.loopFlowIssues.forEach((it, idx) => items.push({ source: 'ai', idx, ...it }));
    } else if (local.redundantPairs.length) {
      const involved = Array.from(new Set(local.redundantPairs.flatMap(p => [p.aId, p.bId])));
      const samplePhrase = local.redundantPairs[0].sample;
      items.push({
        source: 'local',
        idx: 0,
        title: en ? 'Repeated Company / Role Opening Detected Across Stories' : '複数ストーリーで冒頭の会社・背景説明が重複しています',
        affectedStoryIds: involved,
        severity: 'high',
        diagnosis: en
          ? ('Multiple stories open with overlapping phrasing ("' + samplePhrase + '…"). In back-to-back behavioral questions, repeating the same company intro wastes 10–15 seconds.')
          : ('複数のストーリー冒頭で似たフレーズ（"' + samplePhrase + '…" など）が重複しています。連続してエピソードを話す面接で毎回同じ会社紹介をすると、聞き手がダレて貴重な10〜15秒を浪費します。'),
        fixStrategy: en
          ? 'Keep the full 1-line company intro only for your 1st story, and prepare crisp 5-word bridge openers for stories #2 and #3.'
          : '1本目だけ簡潔な会社紹介を残し、2本目以降用に「同じチームでの別フェーズでは…」のような5語ブリッジ導入を用意しましょう。'
      });
    }

    if (!items.length) {
      alertsEl.innerHTML =
        '<div class="surface rounded-2xl border p-4 text-xs ink-secondary">' +
          escapeHtml(ai
            ? (en ? 'No major back-to-back continuity collisions detected.' : '連続回答における大きな構成重複は検出されませんでした。')
            : (en ? 'No obvious word-for-word opening repetition detected locally. Run AI Bar Raiser Checkup for semantic continuity analysis.' : 'ローカルスキャンでは明らかな冒頭文の重複はありませんでした。AI健康診断を実行すると、意味レベルの背景重複や物語の偏りまで診断できます。')) +
        '</div>';
    } else {
      alertsEl.innerHTML = items.map((it, idx) => {
        const sevClass = it.severity === 'high' ? 'pillar-terra-chip' : (it.severity === 'medium' ? 'pillar-indigo-chip' : 'surface-subtle');
        const chips = (it.affectedStoryIds || []).map(id => {
          const st = getStoryById(id);
          return '<button type="button" data-health-open-story="' + escapeHtml(id) + '" class="surface-subtle rounded-full border px-2 py-0.5 text-[11px] font-semibold ink-primary hover:underline">' +
            escapeHtml(st ? (st.num + ' ' + st.title) : id) + '</button>';
        }).join('');
        return (
          '<article class="surface rounded-2xl border p-4 space-y-2.5">' +
            '<div class="flex flex-wrap items-start justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-2">' +
                '<span class="' + sevClass + ' rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase">' + escapeHtml(it.severity || 'medium') + '</span>' +
                '<h4 class="text-sm font-bold ink-primary">' + escapeHtml(it.title) + '</h4>' +
              '</div>' +
              '<button type="button" data-health-loop-upgrade="' + idx + '" class="btn-ai-titanium flex h-8 items-center gap-1.5 rounded-xl px-3 text-[11px] font-semibold">' +
                '<span aria-hidden="true">✦</span><span>' + escapeHtml(en ? 'Fix Continuity (Voice)' : '連続構成をAIで改善（音声）') + '</span>' +
              '</button>' +
            '</div>' +
            (chips ? '<div class="flex flex-wrap gap-1.5">' + chips + '</div>' : '') +
            '<p class="text-xs leading-relaxed ink-secondary">' + escapeHtml(it.diagnosis) + '</p>' +
            (it.fixStrategy ? '<div class="surface-subtle rounded-xl border px-3 py-2 text-xs ink-primary"><span class="font-semibold">' + escapeHtml(en ? 'Strategy: ' : '処方箋: ') + '</span>' + escapeHtml(it.fixStrategy) + '</div>' : '') +
          '</article>'
        );
      }).join('');
    }
    alertsEl._renderedItems = items;
  }

  // 4. 16 LP Coverage Heatmap + AI Gap Recommendations
  const heatEl = document.getElementById('health-lp-heatmap');
  if (heatEl) {
    heatEl.innerHTML = LP_ORDER.map(lp => {
      const count = (local.lpCounts[lp] || []).length;
      const dotColor = count >= 2 ? 'var(--ready)' : (count === 1 ? 'var(--amber)' : 'var(--p-terra-bar)');
      const chipCls = count === 0 ? 'pillar-terra-chip' : (count === 1 ? 'surface-subtle' : 'surface-subtle');
      const shortName = (LP_GUIDE[lp] && LP_GUIDE[lp].short) || lp;
      return (
        '<button type="button" data-health-lp-jump="' + escapeHtml(lp) + '" class="' + chipCls + ' flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] transition hover:opacity-90">' +
          '<span class="flex min-w-0 items-center gap-1.5">' +
            '<span class="h-2 w-2 shrink-0 rounded-full" style="background-color:' + dotColor + ';"></span>' +
            '<span class="truncate font-medium ink-primary">' + escapeHtml(shortName) + '</span>' +
          '</span>' +
          '<span class="tabular shrink-0 font-bold ink-secondary">' + count + '</span>' +
        '</button>'
      );
    }).join('');
  }

  const recsEl = document.getElementById('health-lp-recs');
  if (recsEl) {
    const recs = (ai && Array.isArray(ai.lpGapRecommendations)) ? ai.lpGapRecommendations : [];
    if (recs.length) {
      recsEl.classList.remove('hidden');
      recsEl.innerHTML =
        '<div class="text-[11px] font-bold uppercase tracking-wider ink-muted">' + escapeHtml(en ? 'AI Portfolio Gap Actions' : 'AIからのLP補強提案') + '</div>' +
        recs.map(g =>
          '<div class="surface-subtle flex flex-wrap items-start justify-between gap-2 rounded-xl border px-3 py-2 text-xs">' +
            '<div class="min-w-0 flex-1">' +
              '<span class="font-bold ink-primary">' + escapeHtml(g.lp) + '</span> ' +
              '<span class="rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase" style="background-color: var(--amber-soft); color: var(--amber);">' + escapeHtml(g.risk) + '</span>' +
              '<p class="mt-0.5 ink-secondary">' + escapeHtml(g.suggestion) + '</p>' +
            '</div>' +
          '</div>'
        ).join('');
    } else {
      recsEl.classList.add('hidden');
      recsEl.innerHTML = '';
    }
  }

  // 5. Filter Buttons + Story-by-Story Prescription Cards
  document.querySelectorAll('.health-filter-btn').forEach(btn => {
    const active = btn.dataset.healthFilter === state.healthFilter;
    btn.className = active
      ? 'health-filter-btn tab-pill-active rounded-lg px-2.5 py-1.5'
      : 'health-filter-btn tab-pill-idle rounded-lg px-2.5 py-1.5';
  });

  const cardsEl = document.getElementById('health-story-cards');
  if (cardsEl) {
    const aiCardMap = new Map(((ai && ai.storyCards) || []).map(c => [c.storyId, c]));
    let rows = state.stories.map(story => {
      const m = local.perStory[story.id];
      const ac = aiCardMap.get(story.id) || null;
      const sc = ac ? ac.score : m.localScore;
      const gr = ac ? ac.grade : m.localGrade;
      const redundant = Boolean((ac && ac.situationRedundancyFlag) || m.introRedundantWith.length > 0);
      return { story, m, ac, sc, gr, redundant };
    });

    if (state.healthFilter === 'needs_fix') rows = rows.filter(r => r.sc < 87);
    else if (state.healthFilter === 'redundant') rows = rows.filter(r => r.redundant);
    rows.sort((a, b) => a.sc - b.sc);

    if (!rows.length) {
      cardsEl.innerHTML = '<div class="surface col-span-full rounded-2xl border p-6 text-center text-xs ink-secondary">' +
        escapeHtml(en ? 'No stories match this filter — great work!' : 'このフィルターに該当する要改善ストーリーはありません。') + '</div>';
      return;
    }

    cardsEl.innerHTML = rows.map(r => {
      const { story, m, ac, sc, gr, redundant } = r;
      const firstPresc = ac && Array.isArray(ac.prescriptions) && ac.prescriptions.length ? ac.prescriptions[0] : null;
      const diagnosis = (firstPresc && firstPresc.diagnosis) || (ac && ac.topIssue) ||
        (redundant
          ? (en ? 'Opening Situation overlaps with other stories — prepare a crisp back-to-back bridge.' : '冒頭のSituation説明が別ストーリーと重複しています。連続回答用の短い導入に磨くとA評価になります。')
          : m.barePercents.length
            ? (en ? ('Metric ' + m.barePercents.join(', ') + ' lacks a concrete baseline/denominator.') : (m.barePercents.join(', ') + ' に具体的な分母・ビフォーアフター基準が不足しています。'))
            : m.iPct < 60 && m.weCount >= 3
              ? (en ? ('Action section relies heavily on "we" (' + m.iPct + '% "I"). Clarify your personal decision.') : ('Action内の「I」比率が ' + m.iPct + '% と低めです。あなた個人の意思決定を明確にしましょう。'))
              : (en ? 'Solid baseline — tighten 5-second visual imagery & tradeoff clarity for Grade A.' : '土台は良好です。最初の5秒で情景が浮かぶ具体性とトレードオフを磨くとA評価に到達します。'));
      const qs = (firstPresc && firstPresc.clarifyingQuestions && firstPresc.clarifyingQuestions.length)
        ? firstPresc.clarifyingQuestions
        : buildLocalDefaultQuestions(story, m);

      const badges = [];
      if (redundant) badges.push('<span class="pillar-terra-chip rounded-full border px-2 py-0.5 text-[10px] font-semibold">' + escapeHtml(en ? 'Intro Overlap' : '冒頭重複') + '</span>');
      if (ac) badges.push('<span class="surface-subtle tabular rounded-full border px-2 py-0.5 text-[10px] font-semibold ink-secondary">' + escapeHtml((en ? 'Imagery ' : 'イメージ ') + ac.imageryScore) + '</span>');
      if (ac) badges.push('<span class="surface-subtle tabular rounded-full border px-2 py-0.5 text-[10px] font-semibold ink-secondary">' + escapeHtml((en ? 'Instant scan ' : '即時診断 ') + m.localScore) + '</span>');
      badges.push('<span class="surface-subtle tabular rounded-full border px-2 py-0.5 text-[10px] font-semibold ink-secondary">I: ' + m.iPct + '%</span>');
      badges.push('<span class="surface-subtle tabular rounded-full border px-2 py-0.5 text-[10px] font-semibold ink-secondary">' + m.wordCount + 'w</span>');
      if (m.barePercents.length) badges.push('<span class="pillar-terra-chip rounded-full border px-2 py-0.5 text-[10px] font-semibold">' + escapeHtml(en ? 'Bare %' : '分母なし%') + '</span>');

      return (
        '<article class="surface flex flex-col justify-between rounded-2xl border p-4 space-y-3">' +
          '<div class="space-y-2.5">' +
            '<div class="flex items-start justify-between gap-2">' +
              '<div class="min-w-0">' +
                '<div class="flex items-center gap-1.5 text-[11px] font-semibold ink-muted">' +
                  '<span class="tabular">' + escapeHtml(story.num) + '</span>' +
                  '<span>·</span>' +
                  '<span class="truncate">' + escapeHtml((story.lps && story.lps[0] && story.lps[0].lp) || '') + '</span>' +
                '</div>' +
                '<h4 class="mt-0.5 text-sm font-bold leading-snug ink-primary">' + escapeHtml(story.title) + '</h4>' +
              '</div>' +
              '<div class="' + gradeChipClass(gr) + ' flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl border text-center">' +
                '<span class="tabular text-sm font-bold leading-none">' + escapeHtml(gr) + '</span>' +
                '<span class="tabular text-[9px] font-semibold opacity-80">' + sc + '</span>' +
              '</div>' +
            '</div>' +

            '<div class="flex flex-wrap gap-1.5">' + badges.join('') + '</div>' +

            '<p class="text-xs leading-relaxed ink-secondary">' + escapeHtml(diagnosis) + '</p>' +

            '<div class="surface-subtle rounded-xl border p-2.5 space-y-1">' +
              '<div class="text-[10px] font-bold uppercase tracking-wider ink-muted">' + escapeHtml(en ? 'Fact-Check Questions (Zero Hallucination)' : 'AIが確認してから直す質問（捏造ゼロ）') + '</div>' +
              '<ul class="space-y-1 text-[11px] leading-snug ink-primary">' +
                qs.slice(0, 2).map(q => '<li>• ' + escapeHtml(q) + '</li>').join('') +
              '</ul>' +
            '</div>' +
          '</div>' +

          '<div class="flex flex-wrap items-center gap-2 pt-1">' +
            '<button type="button" data-health-upgrade-story="' + escapeHtml(story.id) + '" class="btn-primary flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold">' +
              '<span aria-hidden="true">✦</span>' +
              '<span>' + escapeHtml(en ? 'Upgrade to A (Voice)' : 'A評価へ改善（音声で回答）') + '</span>' +
            '</button>' +
            '<button type="button" data-health-open-story="' + escapeHtml(story.id) + '" class="btn-ghost h-9 rounded-xl px-3 text-xs font-semibold">' + escapeHtml(en ? 'Open' : '開く') + '</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
    cardsEl._rowMeta = new Map(rows.map(r => [r.story.id, r]));
  }
}

async function runAiHealthCheckup() {
  if (state.healthRunning || !state.stories.length) return;
  const statusEl = document.getElementById('health-ai-status');
  state.healthRunning = true;
  if (statusEl) statusEl.textContent = state.langMode === 'en' ? 'Auditing all stories as a 5-round loop…' : '全ストーリーを5ラウンド連続面接として診断中…';
  renderHealthView();

  abortHealthAudit();
  state.healthRunning = true;
  const ctrl = new AbortController();
  healthAuditController = ctrl;

  // Project only auditable fields (omit private memos, practiceHistory, scriptLpMap)
  const projectedStories = state.stories.map(s => ({
    id: s.id,
    num: s.num,
    title: s.title,
    metric: s.metric,
    hook: s.hook,
    context: s.context,
    beats: s.beats,
    lps: Array.isArray(s.lps) ? s.lps.map(a => ({ lp: a.lp, role: a.role })) : [],
    probes: s.probes ? { iLine: s.probes.iLine, tradeoff: s.probes.tradeoff, data: s.probes.data } : {},
    script: s.script ? { open: s.script.open, st: s.script.st, action: s.script.action, result: s.script.result } : {}
  }));

  try {
    const res = await askAi('/health-audit', {
        langMode: state.langMode,
        stories: projectedStories
    }, { signal: ctrl.signal, tries: 5, each: 60000, onWait: (s, n, of) => { if (statusEl) statusEl.textContent = aiWaitLine(s, n, of); } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data && data.error && data.error.message) || ('HTTP ' + res.status));
    }
    const parsed = JSON.parse(data.text);
    const sanitized = sanitizeHealthAuditData(parsed);
    if (!sanitized) throw new Error('Incomplete health audit payload');
    const work = auditWork(state.healthAudit, sanitized);
    state.healthAudit = sanitized;
    savePersisted();
    if (typeof awardCastlePractice === 'function') awardCastlePractice('audited', work);
    if (statusEl) statusEl.textContent = '';
    showToast(state.langMode === 'en' ? ('Health Checkup complete: Grade ' + sanitized.overallGrade) : ('健康診断完了：総合評価 ' + sanitized.overallGrade));
  } catch (err) {
    if (err && err.name === 'AbortError') {
      if (statusEl && !document.getElementById('app-shell').classList.contains('hidden')) {
        statusEl.textContent = state.langMode === 'en' ? 'Audit timed out — please retry.' : '診断がタイムアウトしました。再度お試しください。';
      }
      return;
    }
    const msg = (err && err.message) ? err.message : 'Audit failed';
    if (statusEl) statusEl.textContent = msg;
    showToast('Health Checkup failed: ' + msg);
  } finally {
    if (healthAuditController === ctrl) healthAuditController = null;
    state.healthRunning = false;
    renderHealthView();
  }
}

document.getElementById('health-run-ai-btn').addEventListener('click', runAiHealthCheckup);
document.querySelectorAll('.health-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.healthFilter = btn.dataset.healthFilter || 'all';
    renderHealthView();
  });
});

document.getElementById('view-health').addEventListener('click', (e) => {
  const openBtn = e.target.closest('[data-health-open-story]');
  if (openBtn) {
    const st = getStoryById(openBtn.dataset.healthOpenStory);
    if (st) openDrawer(st.id, (st.lps && st.lps[0] && st.lps[0].lp) || null, 'memorize');
    return;
  }
  const lpBtn = e.target.closest('[data-health-lp-jump]');
  if (lpBtn) {
    const lp = lpBtn.dataset.healthLpJump;
    state.matrixOpenLp = lp;
    switchView('matrix');
    return;
  }
  const loopBtn = e.target.closest('[data-health-loop-upgrade]');
  if (loopBtn) {
    const alertsEl = document.getElementById('health-loop-alerts');
    const idx = Number(loopBtn.dataset.healthLoopUpgrade);
    const item = alertsEl && Array.isArray(alertsEl._renderedItems) ? alertsEl._renderedItems[idx] : null;
    if (!item) return;
    const firstId = (item.affectedStoryIds && item.affectedStoryIds[0]) || '';
    const en = state.langMode === 'en';
    openAiChatForHealthUpgrade(firstId, {
      category: 'situation_redundancy',
      diagnosis: item.title + ' — ' + item.diagnosis,
      targetOutcome: item.fixStrategy || (en ? 'Create distinct, non-repetitive openers across back-to-back stories.' : '連続面接で会社説明が被らない自然な導入バリエーションを作成する。'),
      affectedStoryIds: item.affectedStoryIds || [],
      clarifyingQuestions: en ? [
        'Which story do you most often tell FIRST in an interview loop (the one that should carry the 1-line company intro)?',
        'For the remaining stories, what unique project phase, team size, or customer situation sets each one apart in 5 words?'
      ] : [
        '面接で「1本目」として話すことが一番多いストーリーはどれですか？（それにだけ簡潔な会社説明を残します）',
        '残りのストーリーについて、それぞれ「いつのフェーズ・どの規模・どんな課題」だったか一言ずつ教えてください。'
      ]
    });
    return;
  }
  const upBtn = e.target.closest('[data-health-upgrade-story]');
  if (upBtn) {
    const storyId = upBtn.dataset.healthUpgradeStory;
    const cardsEl = document.getElementById('health-story-cards');
    const row = cardsEl && cardsEl._rowMeta ? cardsEl._rowMeta.get(storyId) : null;
    const story = getStoryById(storyId);
    if (!story) return;
    const firstPresc = row && row.ac && Array.isArray(row.ac.prescriptions) && row.ac.prescriptions[0] ? row.ac.prescriptions[0] : null;
    const qs = (firstPresc && firstPresc.clarifyingQuestions && firstPresc.clarifyingQuestions.length)
      ? firstPresc.clarifyingQuestions
      : (row ? buildLocalDefaultQuestions(story, row.m) : []);
    openAiChatForHealthUpgrade(storyId, {
      category: (firstPresc && firstPresc.category) || 'imagery',
      diagnosis: (firstPresc && firstPresc.diagnosis) || (row && row.ac && row.ac.topIssue) || '',
      targetOutcome: (firstPresc && firstPresc.targetOutcome) || (state.langMode === 'en' ? 'Upgrade this story to Grade A Bar Raiser clarity without inventing any facts.' : '実体験の事実だけで情景・数字・I主語が刺さるA評価スクリプトへ仕上げる。'),
      clarifyingQuestions: qs
    });
  }
});
