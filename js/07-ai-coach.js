// Module 07: Gemini-Style AI Coach Chat (Multi-Thread History Sidebar, Safe Markdown, Inline Draft Preview, Health Upgrade Handoff, SSE & Live Voice Input).

// ==================== GEMINI-STYLE AI COACH CHAT (MULTI-THREAD HISTORY + REAL-TIME VOICE + SSE) ====================
let aiChatSessions = []; // { id, title, storyId, updatedAt, messages: [{ role, content, draft?, draftStoryId? }] }
let activeAiChatId = null;
let aiSidebarDesktopOpen = true;
let aiSidebarMobileOpen = false;
let aiChatHistory = [];
let latestAiDraft = null;
let latestAiDraftStoryId = null;
let aiRequestController = null;
let aiChatRequestId = 0;
let aiChatStreaming = false;
let lastAiChatCompEndAt = 0;
let aiChatPrevFocus = null;

function loadAiChatSessions() {
  try {
    const raw = localStorage.getItem(AI_CHATS_STORAGE_KEY);
    if (!raw) { aiChatSessions = []; return; }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) { aiChatSessions = []; return; }
    aiChatSessions = parsed
      .filter(s => s && typeof s === 'object' && typeof s.id === 'string' && Array.isArray(s.messages) && s.messages.length > 0)
      .slice(0, 30)
      .map(s => ({
        id: s.id,
        title: String(s.title || 'Chat').slice(0, 80),
        storyId: typeof s.storyId === 'string' ? s.storyId : '',
        updatedAt: Number.isFinite(Number(s.updatedAt)) ? Number(s.updatedAt) : Date.now(),
        messages: s.messages
          .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
          .slice(-40)
          .map(m => ({
            role: m.role,
            content: m.content,
            draft: (m.draft && typeof m.draft === 'object') ? m.draft : null,
            draftStoryId: typeof m.draftStoryId === 'string' ? m.draftStoryId : null
          }))
      }))
      .filter(s => s.messages.length > 0)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (e) {
    aiChatSessions = [];
  }
}

function saveAiChatSessions(opts = {}) {
  try {
    const trimmed = aiChatSessions
      .filter(s => s && Array.isArray(s.messages) && s.messages.length > 0)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 30)
      .map(s => Object.assign({}, s, { messages: s.messages.slice(-40) }));
    aiChatSessions = trimmed;
    localStorage.setItem(AI_CHATS_STORAGE_KEY, JSON.stringify(trimmed));
    if (!(opts && opts.skipCloudSync) && typeof markSyncDirtyAndSchedule === 'function') {
      markSyncDirtyAndSchedule();
    }
  } catch (e) {
    // If quota tight, keep most recent 10 threads
    try {
      aiChatSessions = aiChatSessions.slice(0, 10);
      localStorage.setItem(AI_CHATS_STORAGE_KEY, JSON.stringify(aiChatSessions));
    } catch (err) {}
  }
}

function deriveAiChatTitle(firstUserMsg) {
  const clean = String(firstUserMsg || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'New chat';
  return clean.length > 38 ? (clean.slice(0, 38) + '…') : clean;
}

function formatRelativeChatTime(ts) {
  const diffSec = Math.max(0, Math.floor((Date.now() - (Number(ts) || 0)) / 1000));
  if (diffSec < 60) return state.langMode === 'en' ? 'Just now' : 'たった今';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return mins + (state.langMode === 'en' ? 'm' : '分前');
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + (state.langMode === 'en' ? 'h' : '時間前');
  const days = Math.floor(hrs / 24);
  if (days < 7) return days + (state.langMode === 'en' ? 'd' : '日前');
  const d = new Date(ts);
  return (d.getMonth() + 1) + '/' + d.getDate();
}

function syncAiSidebarVisibility() {
  const sidebar = document.getElementById('ai-chat-sidebar');
  const backdrop = document.getElementById('ai-sidebar-backdrop');
  if (!sidebar) return;
  sidebar.classList.toggle('-translate-x-full', !aiSidebarMobileOpen);
  sidebar.classList.toggle('translate-x-0', aiSidebarMobileOpen);
  sidebar.classList.toggle('md:hidden', !aiSidebarDesktopOpen);
  if (backdrop) backdrop.classList.toggle('hidden', !aiSidebarMobileOpen);
}

function renderAiChatSidebar() {
  const listEl = document.getElementById('ai-chat-history-list');
  const headEl = document.getElementById('ai-sidebar-heading');
  const newLbl = document.getElementById('ai-sidebar-new-label');
  if (headEl) headEl.textContent = state.langMode === 'en' ? 'Recent' : '最近のチャット';
  if (newLbl) newLbl.textContent = state.langMode === 'en' ? 'New chat' : '新しいチャット';
  if (!listEl) return;
  if (!aiChatSessions.length) {
    listEl.innerHTML = '<div class="px-3 py-6 text-center text-[11px] ink-muted">' +
      escapeHtml(state.langMode === 'en' ? 'Your conversations will appear here.' : '会話するとここに履歴が残ります。') +
    '</div>';
    return;
  }
  listEl.innerHTML = aiChatSessions.map(sess => {
    const isActive = sess.id === activeAiChatId;
    const st = sess.storyId ? getStoryById(sess.storyId) : null;
    const storyTag = st ? (st.num + ' ' + st.title) : (state.langMode === 'en' ? 'All Stories' : '全ストーリー');
    const timeTag = formatRelativeChatTime(sess.updatedAt);
    return (
      '<div class="group relative flex items-center rounded-xl transition ' +
        (isActive ? 'surface border shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5') + '" ' +
        (isActive ? 'style="border-color: var(--p-indigo-border);"' : '') + '>' +
        '<button type="button" data-select-chat-id="' + escapeHtml(sess.id) + '" class="min-w-0 flex-1 px-2.5 py-2 pr-8 text-left">' +
          '<div class="truncate text-xs ' + (isActive ? 'font-bold ink-primary' : 'font-medium ink-primary') + '">' + escapeHtml(sess.title) + '</div>' +
          '<div class="mt-0.5 flex items-center gap-1.5 text-[10px] ink-muted">' +
            '<span class="truncate">' + escapeHtml(storyTag) + '</span>' +
            '<span class="shrink-0">·</span>' +
            '<span class="shrink-0">' + escapeHtml(timeTag) + '</span>' +
          '</div>' +
        '</button>' +
        '<button type="button" data-delete-chat-id="' + escapeHtml(sess.id) + '" class="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-lg text-[11px] ink-muted opacity-70 transition hover:opacity-100 hover:bg-black/10 sm:opacity-0 sm:group-hover:opacity-100" aria-label="Delete chat" title="Delete chat">✕</button>' +
      '</div>'
    );
  }).join('');
}

function commitAiChatTurnToSession(userMsg, assistantMsg, draft = null, draftStoryId = null, targetStoryId = '') {
  let sess = activeAiChatId ? aiChatSessions.find(s => s.id === activeAiChatId) : null;
  if (!sess) {
    sess = {
      id: 'chat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      title: deriveAiChatTitle(userMsg),
      storyId: targetStoryId || '',
      updatedAt: Date.now(),
      messages: []
    };
    aiChatSessions.unshift(sess);
    activeAiChatId = sess.id;
  } else {
    sess.updatedAt = Date.now();
    if (targetStoryId) sess.storyId = targetStoryId;
    aiChatSessions = [sess, ...aiChatSessions.filter(s => s.id !== sess.id)];
  }
  sess.messages.push({ role: 'user', content: userMsg });
  sess.messages.push({
    role: 'assistant',
    content: assistantMsg,
    draft: draft || null,
    draftStoryId: draftStoryId || null
  });
  aiChatHistory = sess.messages.map(m => ({ role: m.role, content: m.content }));
  saveAiChatSessions();
  renderAiChatSidebar();
}

let activeHealthUpgradeContext = null;

function updateAiHealthModeBanner() {
  const banner = document.getElementById('ai-health-mode-banner');
  const txt = document.getElementById('ai-health-mode-text');
  if (!banner) return;
  if (!activeHealthUpgradeContext) {
    banner.classList.add('hidden');
    banner.classList.remove('flex');
    return;
  }
  banner.classList.remove('hidden');
  banner.classList.add('flex');
  if (txt) {
    const en = state.langMode === 'en';
    const label = activeHealthUpgradeContext.storyTitle
      ? (activeHealthUpgradeContext.storyTitle + ' · ')
      : '';
    txt.textContent = label + (en
      ? 'Zero-Hallucination Fact-Finding (Voice Reply Ready)'
      : '事実確認モード（推測ゼロ · 音声回答OK）');
  }
}

document.getElementById('ai-health-mode-exit').addEventListener('click', () => {
  activeHealthUpgradeContext = null;
  updateAiHealthModeBanner();
  showToast(state.langMode === 'en' ? 'Switched to general AI Coach' : '通常チャットモードに切り替えました');
});

function openAiChatForHealthUpgrade(storyId, issuePayload = {}) {
  openAiChat();
  startNewAiChat();
  const targetStory = storyId ? getStoryById(storyId) : null;
  syncAiTargetSelects(targetStory ? targetStory.id : '');

  const questions = Array.isArray(issuePayload.clarifyingQuestions) && issuePayload.clarifyingQuestions.length
    ? issuePayload.clarifyingQuestions
    : [
        state.langMode === 'en'
          ? 'What concrete baseline number or scale (team size, latency, cost, users) was behind this outcome?'
          : 'この成果の前提となる具体的な数字や規模（チーム人数、改善前の数値、対象規模など）を教えてください。',
        state.langMode === 'en'
          ? 'What specific personal decision ("I") or tradeoff did you make that only you owned?'
          : 'チーム全体ではなく「あなた自身（I）」が決断したトレードオフや行動は何でしたか？'
      ];

  activeHealthUpgradeContext = {
    storyId: targetStory ? targetStory.id : '',
    storyTitle: targetStory ? (targetStory.num + ' ' + targetStory.title) : (state.langMode === 'en' ? 'Multi-Story Loop Continuity' : '連続面接の構成・重複解消'),
    category: String(issuePayload.category || 'imagery'),
    diagnosis: String(issuePayload.diagnosis || ''),
    targetOutcome: String(issuePayload.targetOutcome || ''),
    clarifyingQuestions: questions,
    affectedStoryIds: Array.isArray(issuePayload.affectedStoryIds) ? issuePayload.affectedStoryIds : []
  };
  updateAiHealthModeBanner();

  const en = state.langMode === 'en';
  const introLines = [
    en
      ? ('### ✦ Health Upgrade to Grade A — ' + activeHealthUpgradeContext.storyTitle)
      : ('### ✦ A評価へのアップグレード診断 — ' + activeHealthUpgradeContext.storyTitle),
    activeHealthUpgradeContext.diagnosis
      ? ((en ? '**Diagnosis:** ' : '**診断ポイント:** ') + activeHealthUpgradeContext.diagnosis)
      : '',
    activeHealthUpgradeContext.targetOutcome
      ? ((en ? '**Target Grade-A Goal:** ' : '**A評価のゴール:** ') + activeHealthUpgradeContext.targetOutcome)
      : '',
    en
      ? 'To keep this **100% true to your real experience (zero hallucination)**, please answer these quick questions by **voice or text** before I rewrite:'
      : '事実を一切捏造せず、あなたの実体験だけでA評価の英語スクリプトに仕上げます。まず下の質問に**音声またはテキスト**でざっくり答えてください（日本語でも英語でもOK）：',
    questions.map((q, i) => (i + 1) + '. ' + q).join('\n')
  ].filter(Boolean).join('\n\n');

  const aiRow = createAiChatMessageRow('assistant', introLines, false);
  // Add an immediate one-tap Gemini Voice Reply button inside the intro card
  const voiceWrap = document.createElement('div');
  voiceWrap.className = 'flex flex-wrap items-center gap-2 pt-1';
  const voiceBtn = document.createElement('button');
  voiceBtn.type = 'button';
  voiceBtn.className = 'btn-primary flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold shadow-sm';
  voiceBtn.innerHTML = '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg><span>' +
    escapeHtml(en ? 'Answer by Voice (Live Mic)' : '音声で回答する（リアルタイム入力）') + '</span>';
  voiceBtn.addEventListener('click', () => {
    if (!aiChatMic.recording) toggleAiChatVoiceInput();
    else document.getElementById('ai-chat-input').focus();
  });
  voiceWrap.appendChild(voiceBtn);
  aiRow.draftSlot.appendChild(voiceWrap);

  aiChatHistory = [{ role: 'assistant', content: introLines }];
  scrollAiChatToBottom(true);
}

function selectAiChatSession(sessionId) {
  const sess = aiChatSessions.find(s => s.id === sessionId);
  if (!sess) return;
  activeHealthUpgradeContext = null;
  updateAiHealthModeBanner();
  stopAiChatVoiceInput(true);
  aiChatRequestId += 1;
  if (aiRequestController) aiRequestController.abort();
  aiRequestController = null;
  setAiChatSendMode(false);

  activeAiChatId = sess.id;
  aiChatHistory = sess.messages.map(m => ({ role: m.role, content: m.content }));
  latestAiDraft = null;
  latestAiDraftStoryId = null;

  const validStoryId = (sess.storyId && getStoryById(sess.storyId)) ? sess.storyId : '';
  syncAiTargetSelects(validStoryId);

  const list = document.getElementById('ai-chat-messages');
  list.replaceChildren();
  const welcome = document.getElementById('ai-chat-welcome');
  if (welcome) welcome.classList.add('hidden');
  document.getElementById('ai-chat-status').textContent = '';

  sess.messages.forEach(msg => {
    if (msg.role === 'user') {
      createAiChatMessageRow('user', msg.content, false);
    } else {
      const aiRow = createAiChatMessageRow('assistant', msg.content, false);
      if (msg.draft && typeof msg.draft === 'object') {
        const resolvedStory = resolveStoryFromDraft(msg.draft, msg.draftStoryId || validStoryId);
        aiRow.draftSlot.appendChild(renderInlineDraftPreviewCard(msg.draft, resolvedStory));
        latestAiDraft = msg.draft;
        latestAiDraftStoryId = resolvedStory ? resolvedStory.id : (msg.draftStoryId || validStoryId || null);
      }
      attachAssistantActions(aiRow.actionsEl, msg.content, msg.draft || null);
    }
  });

  updateApplyDraftButtonUi();
  renderAiChatSidebar();
  aiSidebarMobileOpen = false;
  syncAiSidebarVisibility();
  scrollAiChatToBottom(true);
}

function deleteAiChatSession(sessionId) {
  const idx = aiChatSessions.findIndex(s => s.id === sessionId);
  if (idx === -1) return;
  aiChatSessions.splice(idx, 1);
  saveAiChatSessions();
  if (activeAiChatId === sessionId) {
    startNewAiChat();
  } else {
    renderAiChatSidebar();
  }
  showToast(state.langMode === 'en' ? 'Chat deleted' : '履歴を削除しました');
}

function autoResizeAiChatInput() {
  const el = document.getElementById('ai-chat-input');
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = Math.min(168, Math.max(24, el.scrollHeight)) + 'px';
}

function scrollAiChatToBottom(force = false) {
  const scroller = document.getElementById('ai-chat-scroll');
  if (!scroller) return;
  const distFromBottom = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
  if (force || distFromBottom < 96) {
    scroller.scrollTop = scroller.scrollHeight;
  }
}

function formatInlineMdSafe(rawLine) {
  const codeSlots = [];
  let s = String(rawLine || '').replace(/`([^`\n]+)`/g, (_, inner) => {
    const idx = codeSlots.length;
    codeSlots.push('<code>' + escapeHtml(inner) + '</code>');
    return '\uE000CODE' + idx + '\uE001';
  });
  s = escapeHtml(s);
  s = s.replace(/\*\*\*([^*\n]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(>「『（])\*([^*\n]+)\*(?=[\s.,!?;:)<」』）]|$)/g, '$1<em>$2</em>');
  s = s.replace(/\uE000CODE(\d+)\uE001/g, (_, i) => codeSlots[Number(i)] || '');
  return s;
}

function formatAiMarkdownSafe(raw) {
  const src = String(raw || '').replace(/\r\n/g, '\n');
  // 1. Protect fenced code blocks first so backticks/markdown inside English blocks are never mangled
  const fenceSlots = [];
  const tokenized = src.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, (_, lang, body) => {
    const idx = fenceSlots.length;
    fenceSlots.push('<pre><code>' + escapeHtml(body.replace(/\n$/, '')) + '</code></pre>');
    return '\n\uE000FENCE' + idx + '\uE001\n';
  });

  const lines = tokenized.split('\n');
  const out = [];
  let paraBuf = [];
  let listType = null; // 'ul' | 'ol'
  let listItems = [];
  let quoteBuf = [];

  const flushPara = () => {
    if (!paraBuf.length) return;
    out.push('<p>' + paraBuf.map(formatInlineMdSafe).join('<br>') + '</p>');
    paraBuf = [];
  };
  const flushList = () => {
    if (!listType) return;
    out.push('<' + listType + '>' + listItems.map(it => '<li>' + formatInlineMdSafe(it) + '</li>').join('') + '</' + listType + '>');
    listType = null;
    listItems = [];
  };
  const flushQuote = () => {
    if (!quoteBuf.length) return;
    out.push('<blockquote>' + quoteBuf.map(formatInlineMdSafe).join('<br>') + '</blockquote>');
    quoteBuf = [];
  };
  const flushAll = () => { flushPara(); flushList(); flushQuote(); };

  for (const line of lines) {
    const trimmed = line.trim();
    const fenceMatch = trimmed.match(/^\uE000FENCE(\d+)\uE001$/);
    if (fenceMatch) {
      flushAll();
      out.push(fenceSlots[Number(fenceMatch[1])] || '');
      continue;
    }
    if (!trimmed) {
      flushAll();
      continue;
    }
    if (/^-{3,}$|^\*{3,}$/.test(trimmed)) {
      flushAll();
      out.push('<hr>');
      continue;
    }
    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      flushAll();
      const tag = hMatch[1].length <= 2 ? 'h2' : (hMatch[1].length === 3 ? 'h3' : 'h4');
      out.push('<' + tag + '>' + formatInlineMdSafe(hMatch[2]) + '</' + tag + '>');
      continue;
    }
    const qMatch = line.match(/^\s*>\s?(.*)$/);
    if (qMatch) {
      flushPara();
      flushList();
      quoteBuf.push(qMatch[1]);
      continue;
    }
    const ulMatch = line.match(/^\s*[-*•]\s+(.+)$/);
    if (ulMatch) {
      flushPara();
      flushQuote();
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listItems.push(ulMatch[1]);
      continue;
    }
    const olMatch = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (olMatch) {
      flushPara();
      flushQuote();
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listItems.push(olMatch[1]);
      continue;
    }
    flushList();
    flushQuote();
    paraBuf.push(line);
  }
  flushAll();
  return out.join('');
}

function tryParseDraftJson(raw) {
  const cleaned = String(raw || '').trim().replace(/,\s*([}\]])/g, '$1');
  if (!cleaned.startsWith('{')) return null;
  try {
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const hasDraftKey = ['storyId', 'title', 'metric', 'hook', 'context', 'beats', 'close', 'lps', 'probes', 'script']
      .some(k => k in parsed);
    return hasDraftKey ? parsed : null;
  } catch (e) {
    return null;
  }
}

function extractStoryDraftBlock(rawText, isFinal = false) {
  const text = String(rawText || '');
  let latestParsed = null;
  let displayText = text;
  const globalFence = /```(story-draft|json)\s*([\s\S]*?)```/gi;
  displayText = text.replace(globalFence, (fullMatch, lang, body) => {
    const parsed = tryParseDraftJson(body);
    if (parsed) {
      latestParsed = parsed;
      return '';
    }
    // Never silently delete unparsed content on final render — keep readable text!
    return fullMatch;
  }).trim();

  if (!latestParsed) {
    const partialIdx = displayText.search(/```story-draft/i);
    if (partialIdx !== -1) {
      if (!isFinal) {
        return { displayText: displayText.slice(0, partialIdx).trim(), draft: null, buildingDraft: true };
      }
      // On final render with an unclosed fence, attempt recovery; otherwise preserve readable content
      const afterFence = displayText.slice(partialIdx).replace(/^```story-draft\s*/i, '');
      const recovered = tryParseDraftJson(afterFence);
      if (recovered) {
        return { displayText: displayText.slice(0, partialIdx).trim(), draft: recovered, buildingDraft: false };
      }
    }
  }
  return { displayText, draft: latestParsed, buildingDraft: false };
}

function extractEnglishTextFromDraft(draft) {
  if (!draft || typeof draft !== 'object') return '';
  const parts = [];
  if (draft.script && typeof draft.script === 'object') {
    ['open', 'st', 'action', 'result'].forEach(k => {
      if (typeof draft.script[k] === 'string' && draft.script[k].trim()) parts.push(draft.script[k].trim());
    });
  }
  if (!parts.length && Array.isArray(draft.lps)) {
    draft.lps.forEach(a => {
      if (a && typeof a.leadEn === 'string' && a.leadEn.trim()) parts.push(a.leadEn.trim());
      if (a && typeof a.closeEn === 'string' && a.closeEn.trim()) parts.push(a.closeEn.trim());
    });
  }
  if (!parts.length && typeof draft.hook === 'string' && draft.hook.trim()) parts.push(draft.hook.trim());
  return parts.join('\n\n');
}

function extractBestEnglishForVoiceOrCopy(displayText, draft) {
  const fromDraft = extractEnglishTextFromDraft(draft);
  if (fromDraft) return fromDraft;
  const lines = String(displayText || '').split('\n').map(l => l.replace(/^[\s>*#-]+/, '').trim()).filter(Boolean);
  const enLines = lines.filter(l => {
    const latin = (l.match(/[A-Za-z]/g) || []).length;
    const cjk = (l.match(/[\u3040-\u30ff\u3400-\u9fff]/g) || []).length;
    return latin >= 18 && latin > cjk * 3;
  });
  if (enLines.length) return enLines.join('\n');
  return String(displayText || '').replace(/[#*`]/g, '').trim();
}

function getDraftChangedFieldLabels(draft) {
  if (!draft || typeof draft !== 'object') return [];
  const labels = [];
  if (typeof draft.title === 'string' && draft.title.trim()) labels.push('Title');
  if (typeof draft.metric === 'string' && draft.metric.trim()) labels.push('Metric');
  if (typeof draft.hook === 'string' && draft.hook.trim()) labels.push('Hook');
  if (typeof draft.context === 'string' && draft.context.trim()) labels.push('Context');
  if (Array.isArray(draft.beats) && draft.beats.some(b => typeof b === 'string' && b.trim())) labels.push('3-Step Spine');
  if (typeof draft.close === 'string' && draft.close.trim()) labels.push('Close');
  if (Array.isArray(draft.lps) && draft.lps.length) labels.push('LP Angles (' + draft.lps.length + ')');
  if (draft.probes && typeof draft.probes === 'object' && Object.values(draft.probes).some(v => typeof v === 'string' && v.trim())) labels.push('Probes');
  if (draft.script && typeof draft.script === 'object') {
    const secCount = ['open', 'st', 'action', 'result'].filter(k => typeof draft.script[k] === 'string' && draft.script[k].trim()).length;
    if (secCount) labels.push('Script (' + secCount + '/4)');
  }
  return labels;
}

function resolveStoryFromDraft(draft, fallbackId) {
  const candidates = [];
  if (draft && typeof draft.storyId === 'string' && draft.storyId.trim()) candidates.push(draft.storyId.trim());
  if (draft && typeof draft.title === 'string' && draft.title.trim()) candidates.push(draft.title.trim());
  for (const raw of candidates) {
    const exact = getStoryById(raw);
    if (exact) return exact;
    const norm = raw.toLowerCase();
    const byCiId = state.stories.find(s => String(s.id || '').toLowerCase() === norm);
    if (byCiId) return byCiId;
    const numOnly = norm.replace(/^s/, '').replace(/^0+/, '');
    if (/^\d+$/.test(numOnly)) {
      const byNum = state.stories.find(s => String(s.num || '').replace(/^0+/, '') === numOnly);
      if (byNum) return byNum;
    }
    const byTitle = state.stories.find(s => String(s.title || '').toLowerCase().includes(norm) || norm.includes(String(s.title || '').toLowerCase()));
    if (byTitle) return byTitle;
  }
  return fallbackId ? getStoryById(fallbackId) : null;
}

function renderInlineDraftPreviewCard(draft, resolvedStory) {
  const card = document.createElement('div');
  card.className = 'surface rounded-2xl border p-3.5 space-y-2.5 text-xs shadow-sm';
  card.style.borderColor = 'var(--p-indigo-border)';

  const header = document.createElement('div');
  header.className = 'flex flex-wrap items-center justify-between gap-2 border-b pb-2';
  header.style.borderColor = 'var(--border)';
  const titleText = resolvedStory
    ? ('Edited Draft · ' + resolvedStory.num + ' ' + resolvedStory.title)
    : 'Edited Draft Preview';
  const labels = getDraftChangedFieldLabels(draft);
  header.innerHTML =
    '<div class="min-w-0">' +
      '<div class="font-bold ink-primary">' + escapeHtml(titleText) + '</div>' +
      (labels.length ? '<div class="text-[11px] ink-muted">' + escapeHtml(labels.join(' · ')) + '</div>' : '') +
    '</div>';

  const btnWrap = document.createElement('div');
  btnWrap.className = 'flex shrink-0 flex-wrap items-center gap-1.5';
  const enText = extractEnglishTextFromDraft(draft);
  if (enText) {
    const listenBtn = document.createElement('button');
    listenBtn.type = 'button';
    listenBtn.className = 'btn-ghost h-7 rounded-lg px-2 text-[11px] font-semibold';
    listenBtn.textContent = '▶ Listen EN';
    listenBtn.addEventListener('click', () => speakShortSnippet(enText.slice(0, 1500)));
    btnWrap.appendChild(listenBtn);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn-ghost h-7 rounded-lg px-2 text-[11px] font-semibold';
    copyBtn.textContent = 'Copy EN';
    copyBtn.addEventListener('click', () => copyTextToClipboard(enText, 'Copied edited English'));
    btnWrap.appendChild(copyBtn);
  }
  const applyBtn = document.createElement('button');
  applyBtn.type = 'button';
  applyBtn.className = 'btn-primary h-7 rounded-lg px-2.5 text-[11px] font-semibold';
  applyBtn.textContent = 'Apply to Editor';
  applyBtn.addEventListener('click', () => applyDraftToEditor(draft, resolvedStory ? resolvedStory.id : null));
  btnWrap.appendChild(applyBtn);
  header.appendChild(btnWrap);
  card.appendChild(header);

  const body = document.createElement('div');
  body.className = 'space-y-2 leading-relaxed ink-primary';
  const addSection = (lbl, val) => {
    if (!val || !String(val).trim()) return;
    const block = document.createElement('div');
    block.innerHTML =
      '<div class="text-[10px] font-bold uppercase tracking-wider ink-muted">' + escapeHtml(lbl) + '</div>' +
      '<div class="mt-0.5 whitespace-pre-wrap text-[13px] leading-relaxed ink-primary">' + escapeHtml(String(val).trim()) + '</div>';
    body.appendChild(block);
  };
  addSection('Title', draft.title);
  addSection('Hook', draft.hook);
  addSection('Metric', draft.metric);
  addSection('Context', draft.context);
  if (Array.isArray(draft.beats) && draft.beats.some(b => typeof b === 'string' && b.trim())) {
    addSection('3-Step Spine', draft.beats.filter(Boolean).map((b, i) => (i + 1) + '. ' + b).join('\n'));
  }
  if (Array.isArray(draft.lps)) {
    draft.lps.forEach(a => {
      if (!a || typeof a !== 'object') return;
      const lpName = String(a.lp || 'LP Angle');
      const lines = [];
      if (a.jp) lines.push(a.jp);
      if (a.leadEn) lines.push('Open 10s: ' + a.leadEn);
      if (a.closeEn) lines.push('Close 10s: ' + a.closeEn);
      if (lines.length) addSection('LP Angle · ' + lpName, lines.join('\n'));
    });
  }
  if (draft.script && typeof draft.script === 'object') {
    addSection('Opening (10s)', draft.script.open);
    addSection('Situation & Task (20s)', draft.script.st);
    addSection('Actions (60s)', draft.script.action);
    addSection('Result & Closing (20s)', draft.script.result);
  }
  if (draft.probes && typeof draft.probes === 'object') {
    const pLines = [];
    if (draft.probes.iLine) pLines.push('My "I" role: ' + draft.probes.iLine);
    if (draft.probes.tradeoff) pLines.push('Tradeoff: ' + draft.probes.tradeoff);
    if (draft.probes.data) pLines.push('Data: ' + draft.probes.data);
    if (draft.probes.diff) pLines.push('Differently: ' + draft.probes.diff);
    if (pLines.length) addSection('Bar Raiser Probes', pLines.join('\n'));
  }
  addSection('Closing Lesson', draft.close);
  card.appendChild(body);
  return card;
}

function createAiChatMessageRow(role, text, isStreaming = false) {
  const welcome = document.getElementById('ai-chat-welcome');
  if (welcome) welcome.classList.add('hidden');
  const list = document.getElementById('ai-chat-messages');
  const row = document.createElement('div');
  if (role === 'user') {
    row.className = 'flex justify-end';
    const bubble = document.createElement('div');
    bubble.className = 'surface-subtle max-w-[85%] whitespace-pre-wrap break-words rounded-3xl rounded-br-lg border px-4 py-2.5 text-sm leading-relaxed ink-primary';
    bubble.style.borderColor = 'var(--border)';
    bubble.textContent = text;
    row.appendChild(bubble);
    list.appendChild(row);
    scrollAiChatToBottom(true);
    return { row, bodyEl: bubble, draftSlot: null, actionsEl: null };
  }

  row.className = 'flex items-start gap-3';
  const avatar = document.createElement('span');
  avatar.className = 'ai-sparkle mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold' + (isStreaming ? ' animate-pulse' : '');
  avatar.setAttribute('aria-hidden', 'true');
  avatar.textContent = '✦';

  const col = document.createElement('div');
  col.className = 'min-w-0 flex-1 space-y-2.5';

  const bodyEl = document.createElement('div');
  bodyEl.className = 'ai-md break-words text-sm ink-primary';
  if (text) {
    bodyEl.innerHTML = formatAiMarkdownSafe(text);
  } else if (isStreaming) {
    bodyEl.innerHTML = '<span class="inline-flex items-center gap-1.5 text-xs ink-muted"><span class="h-1.5 w-1.5 animate-pulse rounded-full" style="background-color: var(--p-indigo-bar);"></span>Thinking…</span>';
  }

  const draftStatusEl = document.createElement('div');
  draftStatusEl.className = 'hidden';

  const draftSlot = document.createElement('div');
  draftSlot.className = 'space-y-2';

  const actionsEl = document.createElement('div');
  actionsEl.className = 'hidden flex-wrap items-center gap-1.5 pt-0.5';
  col.appendChild(bodyEl);
  col.appendChild(draftStatusEl);
  col.appendChild(draftSlot);
  col.appendChild(actionsEl);
  row.appendChild(avatar);
  row.appendChild(col);
  list.appendChild(row);
  scrollAiChatToBottom(true);
  return { row, avatar, bodyEl, draftStatusEl, draftSlot, actionsEl };
}

function attachAssistantActions(actionsEl, finalText, draft = null) {
  if (!actionsEl || (!finalText && !draft)) return;
  actionsEl.replaceChildren();
  actionsEl.classList.remove('hidden');
  actionsEl.classList.add('flex');

  const bestEnglish = extractBestEnglishForVoiceOrCopy(finalText, draft);
  const hasDistinctEnglish = Boolean(bestEnglish && bestEnglish.length > 20 && bestEnglish !== finalText);

  if (hasDistinctEnglish) {
    const copyEnBtn = document.createElement('button');
    copyEnBtn.type = 'button';
    copyEnBtn.className = 'btn-ghost flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium ink-secondary';
    copyEnBtn.textContent = 'Copy English';
    copyEnBtn.addEventListener('click', () => copyTextToClipboard(bestEnglish, 'Copied English'));
    actionsEl.appendChild(copyEnBtn);
  }

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn-ghost flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium ink-muted';
  copyBtn.textContent = hasDistinctEnglish ? 'Copy All' : 'Copy';
  copyBtn.addEventListener('click', () => copyTextToClipboard(finalText || bestEnglish, 'Copied response'));
  actionsEl.appendChild(copyBtn);

  if (bestEnglish) {
    const speakBtn = document.createElement('button');
    speakBtn.type = 'button';
    speakBtn.className = 'btn-ghost flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium ink-muted';
    speakBtn.textContent = '▶ Listen EN';
    speakBtn.addEventListener('click', () => speakShortSnippet(bestEnglish.slice(0, 1400)));
    actionsEl.appendChild(speakBtn);
  }
}

function setAiChatSendMode(streaming) {
  aiChatStreaming = Boolean(streaming);
  const sendIcon = document.getElementById('ai-chat-send-icon');
  const stopIcon = document.getElementById('ai-chat-stop-icon');
  const btn = document.getElementById('ai-chat-send');
  if (sendIcon) sendIcon.classList.toggle('hidden', aiChatStreaming);
  if (stopIcon) stopIcon.classList.toggle('hidden', !aiChatStreaming);
  if (btn) {
    btn.title = aiChatStreaming ? 'Stop generating' : 'Send (Enter)';
    btn.setAttribute('aria-label', aiChatStreaming ? 'Stop generating' : 'Send message');
  }
}

function syncAiTargetSelects(value) {
  const d = document.getElementById('ai-target-story');
  const m = document.getElementById('ai-target-story-mobile');
  if (d && d.value !== value) d.value = value;
  if (m && m.value !== value) m.value = value;
}

function getAiTargetStoryId() {
  const d = document.getElementById('ai-target-story');
  const m = document.getElementById('ai-target-story-mobile');
  return (d && d.value) || (m && m.value) || '';
}

function updateApplyDraftButtonUi() {
  const banner = document.getElementById('ai-draft-banner');
  const textEl = document.getElementById('ai-draft-banner-text');
  const fieldsEl = document.getElementById('ai-draft-banner-fields');
  const btn = document.getElementById('ai-apply-draft-btn');
  if (!latestAiDraft) {
    if (banner) { banner.classList.add('hidden'); banner.classList.remove('flex'); }
    if (btn) btn.disabled = true;
    return;
  }
  const resolvedId = latestAiDraftStoryId || getAiTargetStoryId() || '';
  const story = resolvedId ? getStoryById(resolvedId) : null;
  const labels = getDraftChangedFieldLabels(latestAiDraft);
  if (banner) { banner.classList.remove('hidden'); banner.classList.add('flex'); }
  if (textEl) {
    textEl.textContent = story
      ? ('Draft ready · ' + story.num + ' ' + story.title)
      : 'Draft ready — select a story above to apply';
  }
  if (fieldsEl) fieldsEl.textContent = labels.length ? ('Fields: ' + labels.join(' · ')) : '';
  if (btn) btn.disabled = !story;
}

function renderAiChatLocale() {
  const en = state.langMode === 'en';
  const h = document.getElementById('ai-welcome-heading');
  const sub = document.getElementById('ai-welcome-sub');
  const input = document.getElementById('ai-chat-input');
  const qp = document.getElementById('ai-chat-quick-prompts');
  if (h) h.textContent = en ? 'How can I help you prepare?' : '何でも相談してください';
  if (sub) {
    sub.textContent = en
      ? 'Ask anything across your stories, LP angles, Bar Raiser probes, TMAY, or English phrasing.'
      : '特定のストーリーや LP の評価、Bar Raiser の想定質問、英語表現のブラッシュアップまで自由に話しかけられます。';
  }
  if (input) {
    input.placeholder = en
      ? 'Ask anything about your stories, LP angles, or English phrasing...'
      : 'AI Coach に相談する（例: このストーリーの Frugality、今の文章で十分強い？）';
  }
  if (qp) {
    const prompts = en ? [
      { t: 'Audit Story Bank gaps', d: 'Find weak LPs & Bar Raiser blind spots across all stories', q: 'Review my entire Story Bank candidly. Which Amazon Leadership Principles have weak coverage or blind spots?' },
      { t: 'Critique LP alignment', d: 'Check whether my focused story truly proves the target LP', q: 'Does my focused story genuinely prove its target Leadership Principle, or what feels thin? Give concrete English upgrades.' },
      { t: 'Simulate Bar Raiser probes', d: 'Predict tough follow-ups & sharpest pushback answers', q: 'What are the toughest Bar Raiser follow-up probes on my focused story, and how should I answer them concisely in English?' },
      { t: 'Tighten English script', d: 'Polish to natural, crisp executive English + editor draft', q: 'Tighten my focused story into crisp, natural executive English (90-120s). Show the full revised English clearly and attach an editor draft.' }
    ] : [
      { t: 'ストーリー全体の弱点チェック', d: '16 LP カバー率と Bar Raiser 目線の穴を診断', q: '今のストーリー全体を見て、Amazon面接で弱いLPや穴があれば辛口で教えて' },
      { t: 'LP アングルの刺さり具合', d: '今の文章で本当に証明できているか辛口レビュー', q: '注目中のストーリーのLPアングル、今の文章で本当に刺さる？英語の改善案も具体的に出して' },
      { t: 'Bar Raiser 深掘り予想', d: '厳しい追撃質問と切り返し案をシミュレーション', q: 'Bar Raiser ならどのポイントを一番厳しく深掘りしてくる？英語の想定問答も出して' },
      { t: '英語スクリプトを自然に改善', d: 'ネイティブ表現へ磨き上げ＋エディタ反映案', q: 'もっと自然で簡潔なネイティブ英語にブラッシュアップして。修正後の英語全文を表示して、エディタ反映用ドラフトも作って' }
    ];
    qp.innerHTML = prompts.map(p =>
      '<button type="button" data-ai-quick="' + escapeHtml(p.q) + '" class="surface-subtle hover:opacity-90 rounded-2xl border p-3.5 text-left transition">' +
        '<div class="text-xs font-semibold ink-primary">' + escapeHtml(p.t) + '</div>' +
        '<div class="mt-0.5 text-[11px] ink-muted">' + escapeHtml(p.d) + '</div>' +
      '</button>'
    ).join('');
  }
  renderAiChatSidebar();
}

function startNewAiChat() {
  stopAiChatVoiceInput(true);
  aiChatRequestId += 1;
  if (aiRequestController) aiRequestController.abort();
  aiRequestController = null;
  setAiChatSendMode(false);
  activeAiChatId = null;
  aiChatHistory = [];
  latestAiDraft = null;
  latestAiDraftStoryId = null;
  activeHealthUpgradeContext = null;
  updateAiHealthModeBanner();
  const input = document.getElementById('ai-chat-input');
  if (input) { input.value = ''; autoResizeAiChatInput(); }
  document.getElementById('ai-chat-messages').replaceChildren();
  const welcome = document.getElementById('ai-chat-welcome');
  if (welcome) welcome.classList.remove('hidden');
  document.getElementById('ai-chat-status').textContent = '';
  updateApplyDraftButtonUi();
  renderAiChatSidebar();
  aiSidebarMobileOpen = false;
  syncAiSidebarVisibility();
  if (input && !document.getElementById('ai-chat-modal').classList.contains('hidden')) {
    input.focus();
  }
}

function clearAiChat(wipeInMemorySessions = false) {
  startNewAiChat();
  if (wipeInMemorySessions) {
    aiChatSessions = [];
    const listEl = document.getElementById('ai-chat-history-list');
    if (listEl) listEl.innerHTML = '';
  }
}

function openAiChat() {
  closeOverflowMenu();
  stopAllAudioOutput();
  stopAllMicrophones(true);
  if (typeof stopVrSelfCamera === 'function') stopVrSelfCamera();
  if (typeof stopVrRoomAmbience === 'function') stopVrRoomAmbience();
  stopPacer();
  stopProbeSprint();
  aiChatPrevFocus = document.activeElement;
  if (!aiChatSessions.length) loadAiChatSessions();

  const activeSess = activeAiChatId ? aiChatSessions.find(s => s.id === activeAiChatId) : null;
  const prevVal = getAiTargetStoryId();
  const drawerId = state.drawerStoryId || '';
  const selectedId = drawerId || (activeSess ? activeSess.storyId : prevVal) || '';

  ['ai-target-story', 'ai-target-story-mobile'].forEach(selId => {
    const el = document.getElementById(selId);
    if (!el) return;
    el.replaceChildren();
    const allOpt = document.createElement('option');
    allOpt.value = '';
    allOpt.textContent = 'All Stories (Full Bank)';
    el.appendChild(allOpt);
    state.stories.forEach(story => {
      const option = document.createElement('option');
      option.value = story.id;
      option.textContent = story.num + ' · ' + story.title;
      el.appendChild(option);
    });
    el.value = selectedId;
  });

  // If user opened AI Coach from a different story drawer, start a fresh thread for that story (previous thread stays saved in sidebar!)
  if (drawerId && activeSess && activeSess.storyId !== drawerId) {
    startNewAiChat();
    syncAiTargetSelects(drawerId);
  }

  aiSidebarMobileOpen = false;
  syncAiSidebarVisibility();
  renderAiChatLocale();
  if (!aiChatMic.recording) {
    aiChatMic.langIdx = state.langMode === 'en' ? 1 : 0;
    updateAiChatMicUi();
  }
  updateApplyDraftButtonUi();
  const modal = document.getElementById('ai-chat-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  modal.setAttribute('aria-hidden', 'false');
  syncBodyScrollLock();
  const welcome = document.getElementById('ai-chat-welcome');
  if (welcome) welcome.classList.toggle('hidden', aiChatHistory.length > 0);
  autoResizeAiChatInput();
  document.getElementById('ai-chat-input').focus();
}

function closeAiChat(wipe = false) {
  if (typeof stopAiChatVoiceInput === 'function') stopAiChatVoiceInput(true);
  stopAllAudioOutput();
  aiSidebarMobileOpen = false;
  syncAiSidebarVisibility();
  const modal = document.getElementById('ai-chat-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  modal.setAttribute('aria-hidden', 'true');
  if (wipe) clearAiChat(true);
  syncBodyScrollLock();
  if (aiChatPrevFocus && typeof aiChatPrevFocus.focus === 'function') {
    try { aiChatPrevFocus.focus(); } catch (e) {}
  }
  aiChatPrevFocus = null;
}

function buildFullBankContextForChat(focusedStoryId, userHint = '') {
  const hintLow = String(userHint || '').toLowerCase();
  const fullEntries = state.stories.map(s => ({
    id: s.id,
    num: s.num,
    title: s.title,
    metric: s.metric,
    hook: s.hook,
    context: s.context,
    beats: s.beats,
    close: s.close,
    lps: (s.lps || []).map(a => ({ lp: a.lp, role: a.role, jp: a.jp, leadEn: a.leadEn, closeEn: a.closeEn })),
    probes: (s.probes && typeof s.probes === 'object' && !Array.isArray(s.probes)) ? s.probes : {},
    script: s.script || {}
  }));
  const focused = focusedStoryId ? fullEntries.find(s => s.id === focusedStoryId) : null;
  const fullPayload = JSON.stringify({
    focusedStoryId: focused ? focused.id : null,
    focusedStoryTitle: focused ? focused.title : null,
    stories: fullEntries,
    tmay: state.tmay || {}
  });
  // Stay safely under Worker 100k text / 300k byte ceiling even with huge banks
  if (fullPayload.length <= 68000) return fullPayload;
  const compactStories = fullEntries.map(s => {
    const isHot = s.id === focusedStoryId ||
      (hintLow && (hintLow.includes(String(s.title || '').toLowerCase().slice(0, 12)) ||
        (s.lps || []).some(a => hintLow.includes(String(a.lp || '').toLowerCase()))));
    if (isHot) return s;
    return {
      id: s.id,
      num: s.num,
      title: s.title,
      metric: s.metric,
      hook: s.hook,
      beats: s.beats,
      lps: (s.lps || []).map(a => ({ lp: a.lp, role: a.role }))
    };
  });
  return JSON.stringify({
    focusedStoryId: focused ? focused.id : null,
    focusedStoryTitle: focused ? focused.title : null,
    stories: compactStories,
    tmay: state.tmay || {}
  });
}

function buildBudgetedChatHistory(systemCharLen) {
  const budget = Math.max(8000, 82000 - systemCharLen);
  let slice = aiChatHistory.slice(-16);
  // Ensure strict user-first role alternation
  while (slice.length && slice[0].role !== 'user') slice = slice.slice(1);
  let total = slice.reduce((sum, m) => sum + String(m.content || '').length, 0);
  while (slice.length > 2 && total > budget) {
    const removed = slice.shift();
    total -= String(removed.content || '').length;
    while (slice.length && slice[0].role !== 'user') {
      const r2 = slice.shift();
      total -= String(r2.content || '').length;
    }
  }
  return slice;
}

function applyDraftToEditor(draft, explicitStoryId = null) {
  if (!draft || typeof draft !== 'object') return;
  const story = resolveStoryFromDraft(draft, explicitStoryId || latestAiDraftStoryId || getAiTargetStoryId());
  if (!story) {
    showToast('Select a story in the top dropdown to apply this draft');
    return;
  }
  const script = (draft.script && typeof draft.script === 'object') ? draft.script : {};
  let firstEditedLp = (story.lps && story.lps[0]) ? story.lps[0].lp : null;
  if (Array.isArray(draft.lps) && draft.lps.length) {
    const firstValid = draft.lps.find(a => a && typeof a.lp === 'string' && a.lp.trim());
    if (firstValid) firstEditedLp = firstValid.lp.trim();
  }
  closeAiChat(false);
  openDrawer(story.id, firstEditedLp, 'edit');
  if (typeof draft.title === 'string' && draft.title.trim()) document.getElementById('edit-title').value = draft.title.trim();
  if (typeof draft.metric === 'string' && draft.metric.trim()) document.getElementById('edit-metric').value = draft.metric.trim();
  if (typeof draft.hook === 'string' && draft.hook.trim()) document.getElementById('edit-hook').value = draft.hook.trim();
  if (typeof draft.context === 'string' && draft.context.trim()) document.getElementById('edit-context').value = draft.context.trim();
  if (Array.isArray(draft.beats)) {
    draft.beats.slice(0, 3).forEach((beat, index) => {
      const el = document.getElementById('edit-beat-' + index);
      if (el && typeof beat === 'string' && beat.trim()) el.value = beat.trim();
    });
  }
  if (typeof draft.close === 'string' && draft.close.trim()) document.getElementById('edit-close').value = draft.close.trim();
  if (Array.isArray(draft.lps) && draft.lps.length && Array.isArray(state.editStashedAngles)) {
    draft.lps.forEach(item => {
      if (!item || typeof item !== 'object' || typeof item.lp !== 'string' || !item.lp.trim()) return;
      const lpName = item.lp.trim();
      let target = state.editStashedAngles.find(x => x.lp.toLowerCase() === lpName.toLowerCase());
      const canonicalLp = LP_ORDER.find(l => l.toLowerCase() === lpName.toLowerCase());
      if (!target && canonicalLp) {
        target = { lp: canonicalLp, role: 'Backup', jp: '', leadEn: '', closeEn: '' };
        state.editStashedAngles.push(target);
      }
      if (target) {
        if (typeof item.role === 'string' && ['Primary', 'Backup', 'Special'].includes(item.role)) target.role = item.role;
        if (typeof item.jp === 'string' && item.jp.trim()) target.jp = item.jp.trim();
        if (typeof item.leadEn === 'string' && item.leadEn.trim()) target.leadEn = item.leadEn.trim();
        if (typeof item.closeEn === 'string' && item.closeEn.trim()) target.closeEn = item.closeEn.trim();
        firstEditedLp = target.lp;
      }
    });
    const sel = document.getElementById('edit-angle-lp-select');
    if (sel) {
      sel.innerHTML = state.editStashedAngles.map(x => '<option value="' + escapeHtml(x.lp) + '" ' + (x.lp === firstEditedLp ? 'selected' : '') + '>' + escapeHtml(x.lp) + '</option>').join('');
    }
    state.drawerActiveLp = firstEditedLp;
    loadAngleIntoEditFields(firstEditedLp);
  }
  if (draft.probes && typeof draft.probes === 'object') {
    if (typeof draft.probes.iLine === 'string' && draft.probes.iLine.trim()) document.getElementById('edit-probe-i').value = draft.probes.iLine.trim();
    if (typeof draft.probes.tradeoff === 'string' && draft.probes.tradeoff.trim()) document.getElementById('edit-probe-tradeoff').value = draft.probes.tradeoff.trim();
    if (typeof draft.probes.data === 'string' && draft.probes.data.trim()) document.getElementById('edit-probe-data').value = draft.probes.data.trim();
    if (typeof draft.probes.diff === 'string' && draft.probes.diff.trim()) document.getElementById('edit-probe-diff').value = draft.probes.diff.trim();
  }
  if (typeof script.open === 'string' && script.open.trim()) document.getElementById('edit-script-open').value = script.open.trim();
  if (typeof script.st === 'string' && script.st.trim()) document.getElementById('edit-script-st').value = script.st.trim();
  if (typeof script.action === 'string' && script.action.trim()) document.getElementById('edit-script-action').value = script.action.trim();
  if (typeof script.result === 'string' && script.result.trim()) document.getElementById('edit-script-result').value = script.result.trim();
  drawerEditDirty = true;
  updateEditWordStats();
  latestAiDraft = null;
  latestAiDraftStoryId = null;
  activeHealthUpgradeContext = null;
  updateAiHealthModeBanner();
  updateApplyDraftButtonUi();
  showToast('Draft loaded into Edit — review and click Save Changes');
}

const headerAiChatBtn = document.getElementById('header-ai-chat-btn');
if (headerAiChatBtn) headerAiChatBtn.addEventListener('click', openAiChat);
document.getElementById('ai-chat-close').addEventListener('click', () => closeAiChat(false));
document.getElementById('ai-chat-backdrop').addEventListener('click', () => closeAiChat(false));
document.getElementById('ai-chat-clear-btn').addEventListener('click', startNewAiChat);
document.getElementById('ai-sidebar-new-btn').addEventListener('click', startNewAiChat);
document.getElementById('ai-sidebar-toggle-btn').addEventListener('click', () => {
  if (window.innerWidth >= 768) {
    aiSidebarDesktopOpen = !aiSidebarDesktopOpen;
  } else {
    aiSidebarMobileOpen = !aiSidebarMobileOpen;
  }
  syncAiSidebarVisibility();
});
document.getElementById('ai-sidebar-close-mobile').addEventListener('click', () => {
  aiSidebarMobileOpen = false;
  syncAiSidebarVisibility();
});
document.getElementById('ai-sidebar-backdrop').addEventListener('click', () => {
  aiSidebarMobileOpen = false;
  syncAiSidebarVisibility();
});
document.getElementById('ai-chat-history-list').addEventListener('click', (e) => {
  const delBtn = e.target.closest('[data-delete-chat-id]');
  if (delBtn) {
    e.stopPropagation();
    deleteAiChatSession(delBtn.dataset.deleteChatId);
    return;
  }
  const selBtn = e.target.closest('[data-select-chat-id]');
  if (selBtn) {
    selectAiChatSession(selBtn.dataset.selectChatId);
  }
});
document.getElementById('ai-draft-dismiss-btn').addEventListener('click', () => {
  latestAiDraft = null;
  latestAiDraftStoryId = null;
  updateApplyDraftButtonUi();
});

['ai-target-story', 'ai-target-story-mobile'].forEach(selId => {
  const el = document.getElementById(selId);
  if (!el) return;
  el.addEventListener('change', (e) => {
    const val = e.target.value;
    syncAiTargetSelects(val);
    if (activeAiChatId) {
      const sess = aiChatSessions.find(s => s.id === activeAiChatId);
      if (sess) { sess.storyId = val; saveAiChatSessions(); renderAiChatSidebar(); }
    }
    if (latestAiDraft && val) latestAiDraftStoryId = val;
    updateApplyDraftButtonUi();
  });
});

document.getElementById('ai-chat-quick-prompts').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-ai-quick]');
  if (!btn) return;
  const input = document.getElementById('ai-chat-input');
  input.value = btn.dataset.aiQuick;
  autoResizeAiChatInput();
  document.getElementById('ai-chat-form').requestSubmit();
});

const aiChatInputEl = document.getElementById('ai-chat-input');
aiChatInputEl.addEventListener('compositionend', () => { lastAiChatCompEndAt = Date.now(); });
aiChatInputEl.addEventListener('input', () => {
  autoResizeAiChatInput();
  if (aiChatMic.recording && !aiChatMic.programmaticWrite) {
    // User manually edited textarea while voice dictation is active: re-anchor prefix cleanly
    aiChatMic.committedPrefix = aiChatInputEl.value;
    if (aiChatMic.speechRec) {
      try { aiChatMic.speechRec.stop(); } catch (e) {}
    }
  }
});
aiChatInputEl.addEventListener('keydown', (e) => {
  // Gemini behavior: Enter sends (safely ignoring Japanese IME on Chrome AND macOS Safari), Shift+Enter inserts newline
  const recentlyComposed = (Date.now() - lastAiChatCompEndAt) < 65;
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && !recentlyComposed) {
    e.preventDefault();
    if (!aiChatStreaming) document.getElementById('ai-chat-form').requestSubmit();
  }
});

document.getElementById('ai-chat-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (aiChatStreaming) {
    if (aiRequestController) aiRequestController.abort();
    aiRequestController = null;
    setAiChatSendMode(false);
    document.getElementById('ai-chat-status').textContent = 'Stopped.';
    return;
  }

  // MediaRecorder fallback: transcribe first and auto-submit instead of dropping audio!
  if (aiChatMic.recording && aiChatMic.recorder) {
    aiChatMic.autoSendAfterTranscribe = true;
    stopAiChatVoiceInput(false, false);
    return;
  }
  if (aiChatMic.recording) {
    stopAiChatVoiceInput(false, true);
  }

  const input = document.getElementById('ai-chat-input');
  const status = document.getElementById('ai-chat-status');
  const userMessage = input.value.trim();
  if (!userMessage) return;

  const workerUrl = getWorkerUrlOrDefault();
  const targetId = getAiTargetStoryId();
  const healthDirective = activeHealthUpgradeContext ? [
    '',
    '=== ACTIVE MODE: HEALTH CHECKUP GRADE-A UPGRADE (STRICT ZERO-HALLUCINATION) ===',
    'Target Focus: ' + activeHealthUpgradeContext.storyTitle + (activeHealthUpgradeContext.storyId ? (' (id: ' + activeHealthUpgradeContext.storyId + ')') : ''),
    activeHealthUpgradeContext.diagnosis ? ('Diagnosis: ' + activeHealthUpgradeContext.diagnosis) : '',
    activeHealthUpgradeContext.targetOutcome ? ('Target Grade-A Outcome: ' + activeHealthUpgradeContext.targetOutcome) : '',
    'Clarifying Questions Already Asked: ' + JSON.stringify(activeHealthUpgradeContext.clarifyingQuestions || []),
    'NON-NEGOTIABLE ZERO-HALLUCINATION RULES:',
    '1. NEVER invent, estimate, or hallucinate any metric, baseline, headcount, cost, timeline, customer name, or technical detail that is NOT explicitly in the user’s Story Bank or the user’s messages in this chat.',
    '2. If the user’s reply still leaves a crucial fact unclear or missing, ask 1-2 short, specific follow-up questions in their language BEFORE producing the final rewrite—do NOT guess or insert fake numbers.',
    '3. As soon as you have enough verified facts from the user’s reply (whether spoken in Japanese or English), synthesize ONLY those verified facts into a Grade-A executive English upgrade: crystal-clear 5-second mental imagery, strong "I" ownership, concrete denominator baselines, and crisp non-repetitive Situation opening if fixing back-to-back loop redundancy.',
    '4. Display the COMPLETE upgraded English visibly in your reply AND append the ```story-draft JSON block at the end (matching storyId) so the user can listen (▶ Listen EN) and 1-click Apply to Editor.'
  ].filter(Boolean).join('\n') : '';

  const systemPrompt = [
    'You are a candid, sharp, supportive Amazon Bar Raiser & MBA behavioral interview coach having an open, general conversation with the candidate.',
    'Respond naturally in the user’s language (Japanese or English). Answer ANY question freely and directly: critiquing a specific story or LP angle, comparing multiple stories, suggesting sharper phrasing or tradeoffs, simulating Bar Raiser probes, reviewing TMAY, or giving general interview/career advice.',
    activeHealthUpgradeContext
      ? 'Follow the strict ZERO-HALLUCINATION Health Upgrade rules below.'
      : 'Do NOT be overly rigid or stall waiting for extra facts—always give honest, concrete, immediately actionable feedback and examples right away. Keep the candidate’s real facts intact; if suggesting a metric or detail not yet in their bank, mark it clearly as [例: ○○] or [e.g., X%].',
    'CRITICAL VISIBILITY RULE: Whenever you edit, rewrite, or propose English sentences, LP angles, or STAR scripts, ALWAYS display the complete revised English clearly in your visible conversational reply (never put the edited English ONLY inside the machine-readable story-draft block).',
    'You have the candidate’s Story Bank and TMAY below. Even if focusedStoryId is null or points to another story, always look up whichever story the user mentions by name or keyword.',
    'Write clean markdown (**bold**, bullets, blockquotes, or fenced blocks for English scripts). Do NOT wrap your normal conversational reply in JSON.',
    'ONLY when the user asks to rewrite, edit, or update a story for the editor (or once verified facts are ready in Health Upgrade mode), ALSO append ONE fenced block at the very end after your visible English text:',
    '```story-draft\n{"storyId":"S1","title":"...","metric":"...","hook":"...","context":"...","beats":["...","...","..."],"close":"...","lps":[{"lp":"Frugality","role":"Primary","jp":"...","leadEn":"...","closeEn":"..."}],"probes":{"iLine":"...","tradeoff":"...","data":"...","diff":"..."},"script":{"open":"...","st":"...","action":"...","result":"..."}}\n```',
    'Include only changed fields plus storyId matching the story’s id. Omit the ```story-draft block for normal Q&A or while still asking clarifying questions.'
  ].join('\n') + healthDirective;

  const systemContent = systemPrompt + '\n\nUSER STORY BANK DATA:\n' + buildFullBankContextForChat(targetId, userMessage);
  const conversation = buildBudgetedChatHistory(systemContent.length);

  createAiChatMessageRow('user', userMessage);
  input.value = '';
  autoResizeAiChatInput();
  status.textContent = '';
  setAiChatSendMode(true);

  const aiRow = createAiChatMessageRow('assistant', '', true);
  const requestId = ++aiChatRequestId;
  const controller = new AbortController();
  aiRequestController = controller;
  let fullStreamText = '';
  let streamErrorMsg = '';
  let streamFinishReason = '';

  try {
    const response = await fetch(workerUrl + '/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        plainText: true,
        stream: true,
        systemInstruction: { parts: [{ text: systemContent }] },
        contents: [
          ...conversation.map(message => ({
            role: message.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: message.content }]
          })),
          { role: 'user', parts: [{ text: userMessage }] }
        ]
      })
    });
    if (requestId !== aiChatRequestId) return;

    const ctype = (response.headers.get('Content-Type') || '').toLowerCase();
    if (!response.ok) {
      const errRaw = await response.text();
      let errJson = null;
      try { errJson = errRaw ? JSON.parse(errRaw) : null; } catch (err) {}
      throw new Error((errJson && errJson.error && errJson.error.message) || ('HTTP ' + response.status));
    }

    const renderProgress = () => {
      const parsed = extractStoryDraftBlock(fullStreamText, false);
      if (parsed.displayText) {
        aiRow.bodyEl.innerHTML = formatAiMarkdownSafe(parsed.displayText);
      }
      if (aiRow.draftStatusEl) {
        if (parsed.buildingDraft) {
          aiRow.draftStatusEl.className = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium pillar-indigo-chip border';
          aiRow.draftStatusEl.innerHTML = '<span class="h-1.5 w-1.5 animate-pulse rounded-full" style="background-color: var(--p-indigo-bar);"></span><span>' + (state.langMode === 'en' ? 'Preparing editor draft…' : 'エディタ反映用ドラフトを準備中…') + '</span>';
        } else {
          aiRow.draftStatusEl.className = 'hidden';
          aiRow.draftStatusEl.innerHTML = '';
        }
      }
      scrollAiChatToBottom(false);
    };

    const processSseLine = (rawLine) => {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) return;
      const payloadStr = line.slice(5).trim();
      if (!payloadStr || payloadStr === '[DONE]') return;
      try {
        const evt = JSON.parse(payloadStr);
        if (evt.error) streamErrorMsg = String(evt.error);
        if (evt.finishReason) streamFinishReason = String(evt.finishReason);
        if (evt.delta) {
          fullStreamText += evt.delta;
          renderProgress();
        }
      } catch (e) {}
    };

    if (ctype.includes('text/event-stream') && response.body && response.body.getReader) {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let lineBuf = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done || requestId !== aiChatRequestId) break;
        lineBuf += decoder.decode(value, { stream: true });
        const lines = lineBuf.split(/\r?\n/);
        lineBuf = lines.pop() || '';
        for (const l of lines) processSseLine(l);
      }
      lineBuf += decoder.decode();
      if (lineBuf.trim()) processSseLine(lineBuf);
    } else {
      const rawText = await response.text();
      let result = null;
      try { result = rawText ? JSON.parse(rawText) : null; } catch (err) {}
      fullStreamText = (result && result.text) ? result.text : rawText;
    }

    if (requestId !== aiChatRequestId) return;
    if (aiRow.draftStatusEl) { aiRow.draftStatusEl.className = 'hidden'; aiRow.draftStatusEl.innerHTML = ''; }
    if (streamErrorMsg && !fullStreamText.trim()) throw new Error(streamErrorMsg);
    if (!fullStreamText.trim()) throw new Error('Gemini returned an empty response.');

    let displayText = fullStreamText;
    let extractedDraft = null;
    if (fullStreamText.trim().startsWith('{')) {
      try {
        const legacy = JSON.parse(fullStreamText);
        if (typeof legacy.message === 'string') {
          displayText = legacy.message;
          extractedDraft = legacy.draft || null;
        }
      } catch (e) {}
    }
    if (!extractedDraft) {
      const res = extractStoryDraftBlock(displayText, true);
      displayText = res.displayText;
      extractedDraft = res.draft;
    }

    const resolvedStory = extractedDraft ? resolveStoryFromDraft(extractedDraft, targetId) : null;
    const fallbackNote = state.langMode === 'en' ? 'Prepared your edited draft below.' : '編集ドラフトを下に表示しました。';
    const finalDisplay = displayText || (extractedDraft ? fallbackNote : fullStreamText.trim());
    aiRow.bodyEl.innerHTML = formatAiMarkdownSafe(finalDisplay);

    if (streamFinishReason === 'MAX_TOKENS' || streamErrorMsg) {
      const warn = document.createElement('div');
      warn.className = 'mt-2 rounded-xl border px-3 py-2 text-xs pillar-terra-chip';
      warn.textContent = streamErrorMsg
        ? ('Stream interrupted: ' + streamErrorMsg)
        : (state.langMode === 'en' ? 'Response reached max length — reply "Continue" to see the rest.' : '出力上限に達しました。「続きを書いて」と送ると続きを生成します。');
      aiRow.draftSlot.appendChild(warn);
    } else if (streamFinishReason === 'SAFETY' || streamFinishReason === 'RECITATION') {
      const warn = document.createElement('div');
      warn.className = 'mt-2 rounded-xl border px-3 py-2 text-xs pillar-terra-chip';
      warn.textContent = 'Response stopped by safety filter (' + streamFinishReason + ').';
      aiRow.draftSlot.appendChild(warn);
    }

    if (extractedDraft && typeof extractedDraft === 'object') {
      latestAiDraft = extractedDraft;
      latestAiDraftStoryId = resolvedStory ? resolvedStory.id : (targetId || null);
      if (latestAiDraftStoryId) syncAiTargetSelects(latestAiDraftStoryId);
      aiRow.draftSlot.appendChild(renderInlineDraftPreviewCard(extractedDraft, resolvedStory));
      updateApplyDraftButtonUi();
    }

    if (aiRow.avatar) aiRow.avatar.classList.remove('animate-pulse');
    attachAssistantActions(aiRow.actionsEl, finalDisplay, extractedDraft);
    scrollAiChatToBottom(false);

    // Commit BOTH user + assistant turns into persistent session history!
    commitAiChatTurnToSession(
      userMessage,
      finalDisplay,
      extractedDraft && typeof extractedDraft === 'object' ? extractedDraft : null,
      latestAiDraftStoryId || targetId || null,
      targetId || ''
    );
  } catch (err) {
    if (requestId !== aiChatRequestId) return;
    if (aiRow.avatar) aiRow.avatar.classList.remove('animate-pulse');
    if (aiRow.draftStatusEl) { aiRow.draftStatusEl.className = 'hidden'; aiRow.draftStatusEl.innerHTML = ''; }
    if (err && err.name === 'AbortError') {
      if (fullStreamText.trim()) {
        const partial = extractStoryDraftBlock(fullStreamText, true).displayText || fullStreamText.trim();
        aiRow.bodyEl.innerHTML = formatAiMarkdownSafe(partial);
        attachAssistantActions(aiRow.actionsEl, partial, null);
        commitAiChatTurnToSession(userMessage, partial, null, null, targetId || '');
      } else {
        aiRow.bodyEl.innerHTML = '<span class="text-xs ink-muted">Stopped.</span>';
      }
      return;
    }
    const message = err && err.message ? err.message : 'Unknown error';
    aiRow.bodyEl.innerHTML = '<div class="rounded-xl border px-3 py-2 text-xs pillar-terra-chip">Error: ' + escapeHtml(message) + '</div>';
    status.textContent = 'Request failed.';
  } finally {
    if (requestId === aiChatRequestId) {
      aiRequestController = null;
      setAiChatSendMode(false);
      input.focus();
    }
  }
});

document.getElementById('ai-apply-draft-btn').addEventListener('click', () => {
  applyDraftToEditor(latestAiDraft, latestAiDraftStoryId);
});

// ==================== GEMINI-LIKE REAL-TIME STREAMING VOICE INPUT ====================
const aiChatMic = {
  recording: false,
  starting: false,
  wantRecording: false,
  transcribing: false,
  programmaticWrite: false,
  autoSendAfterTranscribe: false,
  sessionId: 0,
  speechRec: null,
  committedPrefix: '',
  restartTimer: null,
  consecutiveErrRestarts: 0,
  recorder: null,
  stream: null,
  chunks: [],
  transcribeCtrl: null,
  langModes: [
    { id: 'ja', label: 'JP', bcp: 'ja-JP' },
    { id: 'en', label: 'EN', bcp: 'en-US' }
  ],
  langIdx: 0
};

function updateAiChatMicUi() {
  const btn = document.getElementById('ai-chat-mic-btn');
  const lbl = document.getElementById('ai-chat-mic-label');
  const langBtn = document.getElementById('ai-chat-mic-lang');
  const status = document.getElementById('ai-chat-status');
  if (!btn || !lbl) return;
  if (langBtn) langBtn.textContent = aiChatMic.langModes[aiChatMic.langIdx].label;
  btn.setAttribute('aria-pressed', aiChatMic.recording ? 'true' : 'false');
  if (aiChatMic.recording) {
    btn.className = 'flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition animate-pulse';
    btn.style.backgroundColor = '#DC2626';
    btn.style.color = '#FFFFFF';
    lbl.textContent = 'Listening';
    lbl.classList.remove('hidden');
    btn.disabled = false;
    if (status) status.textContent = state.langMode === 'en' ? '🎙 Listening live…' : '🎙 話した内容がリアルタイムに入力されます…';
  } else if (aiChatMic.transcribing || aiChatMic.starting) {
    btn.className = 'btn-ghost flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition';
    btn.style.backgroundColor = '';
    btn.style.color = '';
    lbl.textContent = aiChatMic.starting ? 'Mic…' : 'Transcribing…';
    lbl.classList.remove('hidden');
    btn.disabled = true;
  } else {
    btn.className = 'btn-ghost flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition';
    btn.style.backgroundColor = '';
    btn.style.color = '';
    lbl.textContent = '';
    lbl.classList.add('hidden');
    btn.disabled = false;
  }
}

function stopAiChatVoiceInput(cancel = false, keepTextForSend = false) {
  aiChatMic.wantRecording = false;
  aiChatMic.starting = false;
  if (cancel) {
    aiChatMic.sessionId += 1;
    aiChatMic.autoSendAfterTranscribe = false;
    if (aiChatMic.transcribeCtrl) {
      try { aiChatMic.transcribeCtrl.abort(); } catch (e) {}
      aiChatMic.transcribeCtrl = null;
    }
  }
  if (aiChatMic.restartTimer) { clearTimeout(aiChatMic.restartTimer); aiChatMic.restartTimer = null; }
  if (aiChatMic.speechRec) {
    const sr = aiChatMic.speechRec;
    aiChatMic.speechRec = null;
    sr.onresult = null;
    sr.onerror = null;
    sr.onend = null;
    try { sr.stop(); } catch (e) {}
  }
  if (aiChatMic.recorder) {
    const rec = aiChatMic.recorder;
    aiChatMic.recorder = null;
    if (cancel) {
      rec.onstop = null;
      aiChatMic.chunks = [];
    }
    if (rec.state !== 'inactive') { try { rec.stop(); } catch (e) {} }
  }
  if (cancel && aiChatMic.stream) {
    aiChatMic.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
    aiChatMic.stream = null;
  }
  aiChatMic.recording = false;
  if (cancel) aiChatMic.transcribing = false;
  const status = document.getElementById('ai-chat-status');
  if (status && status.textContent.startsWith('🎙')) status.textContent = '';
  updateAiChatMicUi();
}

function startRealtimeSpeechSession() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return false;
  const input = document.getElementById('ai-chat-input');
  const langMeta = aiChatMic.langModes[aiChatMic.langIdx];
  const isMobileUa = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '');

  const launchRecognizer = () => {
    if (!aiChatMic.wantRecording) return;
    const sr = new SR();
    sr.lang = langMeta.bcp;
    // Mobile Safari/Chrome emits duplicated cumulative finals with continuous=true; single-utterance auto-restart avoids duplication
    sr.continuous = !isMobileUa;
    sr.interimResults = true;
    sr.maxAlternatives = 1;
    aiChatMic.speechRec = sr;
    let sessionFinal = '';
    let sessionInterim = '';
    let gotAnySpeech = false;

    sr.onresult = (ev) => {
      if (!aiChatMic.wantRecording) return;
      let finals = '';
      let interim = '';
      for (let i = 0; i < ev.results.length; i++) {
        const piece = ev.results[i][0] ? ev.results[i][0].transcript : '';
        if (ev.results[i].isFinal) finals += piece;
        else interim += piece;
      }
      sessionFinal = finals;
      sessionInterim = interim;
      if (finals || interim) {
        gotAnySpeech = true;
        aiChatMic.consecutiveErrRestarts = 0;
      }
      const prefix = aiChatMic.committedPrefix;
      const live = finals + interim;
      const sep = (prefix && live && !/[\s\n]$/.test(prefix) && !/^[\s、。,.!?]/.test(live)) ? ' ' : '';
      aiChatMic.programmaticWrite = true;
      input.value = prefix + sep + live;
      aiChatMic.programmaticWrite = false;
      autoResizeAiChatInput();
      input.scrollTop = input.scrollHeight;
    };

    sr.onerror = (ev) => {
      const code = ev && ev.error ? String(ev.error) : '';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        stopAiChatVoiceInput(true);
        showToast(state.langMode === 'en' ? 'Microphone permission required' : 'マイク権限を許可してください');
        return;
      }
      if (code === 'audio-capture' || code === 'network' || code === 'language-not-supported') {
        stopAiChatVoiceInput(true);
        showToast('Voice input stopped (' + code + ')');
        return;
      }
    };

    sr.onend = () => {
      if (aiChatMic.speechRec === sr) aiChatMic.speechRec = null;
      const toCommit = (sessionFinal || sessionInterim || '').trim();
      if (toCommit) {
        const prefix = aiChatMic.committedPrefix;
        const sep = (prefix && !/[\s\n]$/.test(prefix) && !/^[\s、。,.!?]/.test(toCommit)) ? ' ' : '';
        aiChatMic.committedPrefix = prefix + sep + toCommit;
        aiChatMic.programmaticWrite = true;
        input.value = aiChatMic.committedPrefix;
        aiChatMic.programmaticWrite = false;
        autoResizeAiChatInput();
      }
      if (aiChatMic.wantRecording) {
        if (!gotAnySpeech) aiChatMic.consecutiveErrRestarts += 1;
        if (aiChatMic.consecutiveErrRestarts >= 5) {
          stopAiChatVoiceInput(false);
          return;
        }
        aiChatMic.restartTimer = setTimeout(() => {
          aiChatMic.restartTimer = null;
          if (aiChatMic.wantRecording) launchRecognizer();
        }, 150);
      } else {
        aiChatMic.recording = false;
        updateAiChatMicUi();
      }
    };

    try {
      sr.start();
    } catch (e) {
      stopAiChatVoiceInput(true);
    }
  };

  aiChatMic.committedPrefix = input.value;
  aiChatMic.consecutiveErrRestarts = 0;
  aiChatMic.wantRecording = true;
  aiChatMic.recording = true;
  updateAiChatMicUi();
  launchRecognizer();
  return true;
}

async function toggleAiChatVoiceInput() {
  if (aiChatMic.transcribing || aiChatMic.starting) return;
  if (aiChatMic.recording) {
    stopAiChatVoiceInput(false);
    const input = document.getElementById('ai-chat-input');
    if (input) input.focus();
    return;
  }
  stopAllAudioOutput();
  stopAllMicrophones(true);

  if (startRealtimeSpeechSession()) return;

  // Fallback for browsers without SpeechRecognition (e.g. Firefox): MediaRecorder -> /transcribe
  const status = document.getElementById('ai-chat-status');
  const input = document.getElementById('ai-chat-input');
  const langMeta = aiChatMic.langModes[aiChatMic.langIdx];
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
    showToast('Voice input is unavailable in this browser');
    return;
  }
  const mySession = ++aiChatMic.sessionId;
  aiChatMic.starting = true;
  updateAiChatMicUi();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const modalOpen = !document.getElementById('ai-chat-modal').classList.contains('hidden');
    if (aiChatMic.sessionId !== mySession || !modalOpen) {
      stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      aiChatMic.starting = false;
      updateAiChatMicUi();
      return;
    }
    const mime = pickRecorderMimeType();
    let rec;
    try {
      rec = mime ? new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 32000 }) : new MediaRecorder(stream);
    } catch (e) {
      rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    }
    aiChatMic.starting = false;
    aiChatMic.stream = stream;
    aiChatMic.recorder = rec;
    aiChatMic.chunks = [];
    aiChatMic.recording = true;
    const track = stream.getAudioTracks()[0];
    if (track) track.onended = () => { if (aiChatMic.recording) stopAiChatVoiceInput(false); };
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) aiChatMic.chunks.push(ev.data); };
    rec.onstop = async () => {
      const shouldAutoSend = aiChatMic.autoSendAfterTranscribe;
      aiChatMic.autoSendAfterTranscribe = false;
      if (aiChatMic.stream) {
        aiChatMic.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
        aiChatMic.stream = null;
      }
      const blob = new Blob(aiChatMic.chunks, { type: rec.mimeType || mime || 'audio/mp4' });
      aiChatMic.chunks = [];
      if (aiChatMic.sessionId !== mySession || !blob || blob.size < 400) {
        aiChatMic.transcribing = false;
        updateAiChatMicUi();
        return;
      }
      if (blob.size > 3300000) {
        aiChatMic.transcribing = false;
        updateAiChatMicUi();
        showToast('Voice clip too long — keep under 2 minutes');
        return;
      }
      aiChatMic.transcribing = true;
      updateAiChatMicUi();
      if (status) status.textContent = 'Transcribing voice…';
      const ctrl = new AbortController();
      aiChatMic.transcribeCtrl = ctrl;
      try {
        const audioBase64 = await blobToBase64(blob);
        const res = await fetch(getWorkerUrlOrDefault() + '/transcribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ctrl.signal,
          body: JSON.stringify({
            audioBase64,
            mimeType: normalizeRecordedMime(blob.type || rec.mimeType || mime),
            langHint: langMeta.id
          })
        });
        if (aiChatMic.sessionId !== mySession) return;
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || !data.text) throw new Error((data && data.error && data.error.message) || ('HTTP ' + res.status));
        const transcript = data.text.trim();
        if (transcript) {
          input.value = input.value.trim() ? (input.value.trim() + ' ' + transcript) : transcript;
          autoResizeAiChatInput();
          input.focus();
        }
        if (status) status.textContent = '';
        if (shouldAutoSend && input.value.trim()) {
          document.getElementById('ai-chat-form').requestSubmit();
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        if (status) status.textContent = 'Voice transcription failed';
      } finally {
        if (aiChatMic.transcribeCtrl === ctrl) aiChatMic.transcribeCtrl = null;
        aiChatMic.transcribing = false;
        updateAiChatMicUi();
      }
    };
    rec.start();
    updateAiChatMicUi();
  } catch (err) {
    aiChatMic.starting = false;
    updateAiChatMicUi();
    showToast(state.langMode === 'en' ? 'Microphone permission required' : 'マイク権限を許可してください');
  }
}

document.getElementById('ai-chat-mic-btn').addEventListener('click', toggleAiChatVoiceInput);
document.getElementById('ai-chat-mic-lang').addEventListener('click', () => {
  const wasRec = aiChatMic.recording && aiChatMic.wantRecording;
  if (wasRec) stopAiChatVoiceInput(false);
  aiChatMic.langIdx = (aiChatMic.langIdx + 1) % aiChatMic.langModes.length;
  updateAiChatMicUi();
  showToast((state.langMode === 'en' ? 'Voice language: ' : '音声入力言語: ') + aiChatMic.langModes[aiChatMic.langIdx].label);
  if (wasRec) startRealtimeSpeechSession();
});
