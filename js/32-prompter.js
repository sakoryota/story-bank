// Module 32: A hand for somebody who is stuck in the middle of an answer. The next line of the script, the bones of the story, or the whole script,
// beside the running recording. Looking costs nothing: an answer that was helped along is worth more than one that was given up.

// ==================== WHAT IT KNOWS ====================
const PROMPTER = {
  quiet: 4, // seconds without a voice before the next line comes by itself
  first: 8, // and before the very first one: choosing a story takes a moment
  gone: 5, // seconds of voice after which that line goes away again
  words: 2.3, // words one says in a second
  room: 3, // nobody talks this many seconds without a gap: the softest moment in them is the room
  near: 0.85, // this much of a line has been said: whoever stops there wants the next one
  look: 125 // ms between two looks at the microphone
};
const DRILL_AIDS = {
  stuck: { en: 'When I’m stuck', ja: '詰まった時だけ', tellEn: `Go quiet for ${PROMPTER.quiet} seconds and the next line appears.`, tellJa: `${PROMPTER.quiet}秒黙ると、次のひとことが出る。` },
  beats: { en: 'Beats', ja: '骨組み', tellEn: 'The opening, the three beats and the closing stay in view.', tellJa: '出だしと三つの要点、結びを出したまま話す。' },
  script: { en: 'Full script', ja: '原稿', tellEn: 'The whole script stays in view and moves along with your voice.', tellJa: '原稿をぜんぶ出したまま話す。声に合わせて進む。' }
};
const PROMPTER_PARTS = { st: ['S/T', 25], action: ['Action', 70], result: ['Result', 25] };

const hasScript = story => Boolean(story && story.script && ['open', 'st', 'action', 'result'].some(k => String(story.script[k] || '').trim()));

/** The sentence an answer ends with, for the principle that is asked about. Many a script stops at the result, and then nobody hears what came of it */
function prompterClose(story, lp) {
  const L = story.lps || [], i = Math.max(0, L.findIndex(a => a && a.lp === lp)), t = String((L[i] || {}).closeEn || '').trim(), flat = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return !flat(t) || flat(Object.values(story.script).join(' ')).includes(flat(t)) ? [] : [['lps.' + i + '.closeEn', 'result', t]];
}
/** The lines somebody has to say, in order, with the seconds each of them takes, and where each stands in the story (js/41 finds it there again). A story without a script has its beats */
function prompterLines(story, bones = false, lp = '') {
  if (!story) return [];
  if (!bones && hasScript(story)) {
    return [...[['open', 'st'], ['st', 'st'], ['action', 'action'], ['result', 'result']].map(([key, part]) => ['script.' + key, part, story.script[key]]), ...prompterClose(story, lp)].flatMap(([path, part, text]) =>
      splitScriptSentences(text || '').map(s => s.text.trim()).filter(Boolean).map((text, at) => ({ part, text, secs: Math.max(1, text.split(/\s+/).length / PROMPTER.words), path, at })));
  }
  const L = [['st', story.hook, 'hook'], ['st', story.context, 'context'], ...(story.beats || []).map((b, i) => ['action', b, 'beats.' + i]), ['result', story.close || story.metric, story.close ? 'close' : 'metric']].filter(([, t]) => String(t || '').trim());
  return L.map(([part, text, path]) => ({ part, text: String(text).trim(), secs: PROMPTER_PARTS[part][1] / L.filter(([p]) => p === part).length, path, at: 0 }));
}

/** a prompter at the start of an answer */
const newPrompter = (lines, aid) => ({ lines, aid, from: { line: 0, spoken: 0 }, spoken: 0, since: 9, quiet: 0, back: 0, levels: [], shown: '', stuck: [], helped: aid !== 'stuck' });

/** the line one is about to say, reckoned from the seconds of voice since the last line that is known for certain */
function prompterAt(p) {
  let i = p.from.line, left = p.spoken - p.from.spoken;
  while (i < p.lines.length && left >= p.lines[i].secs * PROMPTER.near) { left -= p.lines[i].secs; i++; }
  return i;
}

/** put the finger on one line: from here on the voice is counted from its beginning */
function prompterPoint(p, line) { p.from = { line: Math.max(0, Math.min(p.lines.length - 1, line)), spoken: p.spoken }; p.back = 0; }

/** show the next line: 'quiet' when silence called it, 'asked' when a key or a press did, and then it stays until it is sent away */
function prompterShow(p, why) {
  if (!p.lines.length) return false;
  prompterPoint(p, prompterAt(p)); p.shown = why; p.helped = true;
  const line = p.lines[p.from.line]; if (p.aid === 'stuck' && !p.stuck.includes(line.text)) p.stuck.push(line.text);
  return true;
}

/** What a moment of voice or of silence changes. A sound that stands alone is a knock on the desk: a voice is heard again within a breath. mum: silence calls for nothing, and a line comes only when it is asked for */
function prompterStep(p, heard, secs) {
  p.since += secs; p.quiet = heard && p.since <= VOICE.breath ? 0 : p.quiet + secs; if (heard) p.since = 0;
  if (heard || (p.spoken && p.quiet < VOICE.breath)) { p.spoken += secs; p.back += secs; }
  if (p.aid !== 'stuck') return;
  if (p.shown === 'quiet' && p.back >= PROMPTER.gone) p.shown = '';
  else if (!p.shown && !p.mum && p.quiet >= (p.spoken ? PROMPTER.quiet : PROMPTER.first) && prompterAt(p) < p.lines.length) prompterShow(p, 'quiet');
}

/** Is somebody speaking at this moment? */
function prompterHears(p, samples, rate) {
  const level = loudness(samples); p.levels.push(level); if (p.levels.length > PROMPTER.room * 1000 / PROMPTER.look) p.levels.shift();
  return isVoice(samples, rate, level, Math.min(...p.levels));
}

// ==================== ON THE SCREEN ====================
let prompter = null; // the one that is running, while somebody answers in the blind drill

const drillAidOf = saved => (saved && Object.hasOwn(DRILL_AIDS, saved.drillAid) ? saved.drillAid : 'stuck');
const inDrillAnswer = () => drillOnStage() && state.drillPhase === 'speak';

/** it runs exactly as long as somebody is answering, and meanwhile the screen holds what the answer needs and nothing else */
function syncPrompter() {
  const on = inDrillAnswer(), view = document.getElementById('view-practice'), began = on && !view.classList.contains('is-answering'); view.classList.toggle('is-answering', on);
  if (!on) stopPrompter(); else if (!prompter) { state.drillStuck = null; startPrompter(); }
  if (began) window.scrollTo(0, 0);
}
function startPrompter() {
  const story = getActiveDrillStory(); if (!story) return;
  const p = prompter = { ...newPrompter(prompterLines(story, state.drillAid === 'beats', getPromptById(state.currentPromptId).lp), state.drillAid), storyId: story.id, spoken: state.pacerElapsed, at: performance.now() };
  p.timer = setInterval(() => {
    if (!inDrillAnswer()) { stopPrompter(); return; }
    const now = performance.now(), secs = Math.min(2, (now - p.at) / 1000); p.at = now; if (speechCoach.heldAt) return;
    prompterStep(p, prompterListens(p), secs); renderPrompter();
  }, PROMPTER.look);
}
/** With the microphone on it hears the voice. With only the clock running, somebody who says the answer under their breath is taken to be speaking all the time */
function prompterListens(p) {
  const an = speechCoach.recording && speechCoach.mode === 'drill' && speechCoach.micHandle && speechCoach.micHandle.analyser;
  if (!an) return state.pacerRunning;
  if (!p.samples || p.samples.length !== an.fftSize) p.samples = new Float32Array(an.fftSize);
  an.getFloatTimeDomainData(p.samples); return prompterHears(p, p.samples, an.context.sampleRate);
}
function stopPrompter() {
  if (!prompter) return;
  clearInterval(prompter.timer); state.drillHelped = prompter.helped;
  if (prompter.stuck.length) state.drillStuck = { id: state.currentPromptId, storyId: prompter.storyId, lines: prompter.stuck };
  prompter = null; renderPrompter();
}
/** another kind of help, also in the middle of an answer: the place in the story is kept */
function setDrillAid(aid) {
  if (!Object.hasOwn(DRILL_AIDS, aid)) return;
  const p = prompter; state.drillAid = aid; savePersisted({ skipCloudSync: true });
  if (p && p.aid !== aid) {
    const bones = aid === 'beats', done = prompterAt(p) / Math.max(1, p.lines.length), lines = prompterLines(getStoryById(p.storyId), bones, getPromptById(state.currentPromptId).lp);
    const same = bones === (p.aid === 'beats'); Object.assign(p, { aid, lines, shown: '', helped: p.helped || aid !== 'stuck' }); prompterPoint(p, same ? prompterAt(p) : Math.floor(done * lines.length));
  }
  renderDrillAids(); renderPrompter();
}
/** H, or the button: the next line comes and stays, or goes */
function askPrompter() {
  if (!prompter || prompter.aid !== 'stuck') return;
  if (prompter.shown) prompter.shown = ''; else prompterShow(prompter, 'asked');
  renderPrompter();
}
/** one line on or back; whoever turns the pages wants to keep them */
function movePrompter(by) {
  const p = prompter; if (!p || !p.lines.length) return;
  const now = p.aid === 'stuck' && p.shown === 'quiet' ? p.from.line : prompterAt(p); prompterPoint(p, now + by);
  if (p.aid === 'stuck') { p.shown = 'asked'; p.helped = true; }
  renderPrompter();
}

/** the line one is at, or the one that was called for */
const prompterHere = p => p && p.lines.length ? p.lines[Math.min(p.lines.length - 1, p.shown === 'quiet' ? p.from.line : prompterAt(p))] : null;
/** The text was mended while the answer waited: the lines are read again, and the answer goes on from this one, which stays in view */
function prompterMend(path, at) {
  const p = prompter, s = p && getStoryById(p.storyId); if (!s) return; p.lines = prompterLines(s, p.aid === 'beats', getPromptById(state.currentPromptId).lp); if (!p.lines.length) return;
  const i = p.lines.findIndex(l => l.path === path && l.at === Math.max(0, at)); prompterPoint(p, i < 0 ? prompterAt(p) : i); p.quiet = 0; if (p.aid === 'stuck' && i >= 0) { p.shown = 'asked'; p.helped = true; }
  document.getElementById('drill-prompter').dataset.face = ''; renderPrompter();
}

/** what the chosen kind of help does, in one or two sentences */
function drillAidTells() {
  const aid = DRILL_AIDS[state.drillAid];
  if (state.drillAid === 'script' && !hasScript(getActiveDrillStory())) return aiSays('This story has no script yet, so its beats stay in view.', 'この話には原稿がまだ無い。骨組みを出したまま話す。');
  if (state.drillAid === 'stuck' && !state.drillMicOn) return aiSays('Press “Next line” and it appears. It costs no gold.', '「次のひとこと」を押すと、次の行が出る。見ても金は減らない。');
  return aiSays(aid.tellEn + ' It costs no gold.', aid.tellJa + '見ても金は減らない。');
}
/** the three kinds of help, before and during an answer */
function renderDrillAids() {
  const phase = state.drillPhase;
  document.getElementById('drill-aid').classList.toggle('hidden', phase === 'reveal');
  document.getElementById('drill-aid-kinds').innerHTML = Object.entries(DRILL_AIDS).map(([k, a]) => `<button type="button" data-drill-aid="${k}" aria-pressed="${k === state.drillAid}" class="${k === state.drillAid ? 'tab-pill-active' : 'tab-pill-idle'} h-8 rounded-lg px-3 text-xs font-semibold transition">${escapeHtml(aiSays(a.en, a.ja))}</button>`).join('');
  document.getElementById('drill-aid-label').textContent = aiSays('Help while speaking', '話す間の助け');
  document.getElementById('drill-aid-note').textContent = drillAidTells();
  document.getElementById('drill-keys').textContent = (phase === 'prompt' ? ['Space: start', 'H: LP hint'] : phase === 'reveal' ? ['1 / 2 / 3: rate', 'S: script', 'E: open card'] : ['Space: ' + (state.drillMicOn ? 'stop & score' : 'done'), ...(state.drillAid === 'stuck' ? ['H: next line'] : []), 'F: pause & polish', '← →: move', 'S: script', ...(state.drillMicOn ? [] : ['P: pause'])]).join(' · ');
}

const prompterMendButton = () => prompterButton('mend', aiSays('Pause & polish', '止めて、文を直す'), 'F', 'The answer waits while you mend this line', 'この文を直す間、語りは待っている');
const prompterButton = (act, sign, key, en, ja) => `<button type="button" data-prompter="${act}" class="btn-ghost h-9 rounded-lg px-3 text-xs font-semibold" title="${escapeHtml(aiSays(en, ja))}" aria-label="${escapeHtml(aiSays(en, ja))}">${escapeHtml(sign)}${key ? `<span class="kbd-hint">（${key}）</span>` : ''}</button>`;
/** the script takes the height that the rest of the card leaves, so that the button that stops the recording stays in sight */
function fitPrompterPage() {
  const sheet = document.querySelector('#drill-prompter .prompter-page'); if (!sheet) return;
  const card = sheet.closest('article').getBoundingClientRect(), below = innerWidth < 768 ? 74 : 10;
  sheet.style.maxHeight = Math.max(150, innerHeight - below - (card.top + scrollY) - (card.height - sheet.offsetHeight)) + 'px';
}
window.addEventListener('resize', fitPrompterPage);
/** The box under the question. It keeps its size while it waits, so that nothing jumps when a line comes */
function renderPrompter() {
  const box = document.getElementById('drill-prompter'), p = prompter, L = p ? p.lines : [], page = p && p.aid !== 'stuck', kind = !L.length ? '' : page ? 'page' : p.shown ? 'line' : 'wait';
  const at = kind === 'line' || kind === 'page' ? Math.min(L.length - 1, p.shown === 'quiet' ? p.from.line : prompterAt(p)) : -1, face = kind && [kind, p.aid, p.storyId, state.langMode, state.drillMicOn].join('|');
  if (box.dataset.face === face && box.dataset.at === String(at)) return;
  const was = box.dataset.face, kept = was === face; box.dataset.face = face; box.dataset.at = at; box.classList.toggle('hidden', !kind); if (!kind) { box.innerHTML = ''; return; }
  if (kind === 'wait') {
    box.innerHTML = `<div class="prompter-wait"><p>${escapeHtml(drillAidTells())}</p><div>${prompterButton('ask', aiSays('Next line', '次のひとこと'), 'H', 'Show the next line', '次のひとことを出す')}${prompterMendButton()}</div></div>`; return;
  }
  const story = getStoryById(p.storyId), prompt = getPromptById(state.currentPromptId), name = `${story.num}　${story.title}`;
  const head = `<header>${(prompt.alts || []).length ? `<button type="button" data-prompter="story" title="${escapeHtml(aiSays('Telling another story?', '別の話をしている時'))}"><span>${escapeHtml(name)}</span> ▾</button>` : `<span>${escapeHtml(name)}</span>`}<div>${prompterMendButton()}${prompterButton('back', '←', '', 'One line back', '前の行へ')}${prompterButton('on', '→', '', 'One line on', '次の行へ')}${page ? '' : prompterButton('hide', aiSays('Hide', 'しまう'), 'H', 'Hide the line', '行をしまう')}</div></header>`;
  if (!page) {
    const line = (i, cls) => L[i] ? `<p class="${cls}">${escapeHtml(L[i].text)}</p>` : '';
    box.innerHTML = `${head}<div class="prompter-line${kept ? '' : ' is-new'}">${line(at - 1, 'is-past')}${line(at, 'is-now')}${line(at + 1, 'is-next')}</div>`; return;
  }
  if (!kept) {
    let part = ''; box.innerHTML = `${head}<div class="prompter-page">${L.map((l, i) => { const top = l.part === part ? '' : `<h4>${PROMPTER_PARTS[part = l.part][0]}</h4>`; return `${top}<p data-prompter-line="${i}">${escapeHtml(l.text)}</p>`; }).join('')}</div>`;
  }
  const sheet = box.querySelector('.prompter-page'); if (!kept) fitPrompterPage();
  const rows = [...sheet.querySelectorAll('p')], now = rows[at]; rows.forEach((r, i) => { r.className = i < at ? 'is-past' : i === at ? 'is-now' : 'is-next'; });
  sheet.scrollTo({ top: Math.max(0, now.offsetTop - sheet.clientHeight * 0.28), behavior: kept ? 'smooth' : 'auto' });
}

/** after the answer: the places where a line was needed, to say them once more */
function renderDrillStuck() {
  const el = document.getElementById('drill-stuck'), s = state.drillStuck; if (!el) return;
  const on = state.drillPhase === 'reveal' && s && s.id === state.currentPromptId && s.storyId === (getActiveDrillStory() || {}).id; el.classList.toggle('hidden', !on); if (!on) return;
  el.innerHTML = `<div class="text-xs font-semibold ink-secondary">${escapeHtml(aiSays('Where a line was needed. Say it once more:', '詰まった所。もう一度、声に出す'))}</div>${s.lines.map(t => `<div class="flex items-start justify-between gap-3"><p class="text-sm leading-relaxed ink-primary">${escapeHtml(t)}</p><button type="button" data-speak-phrase="${escapeHtml(t)}" class="btn-ghost flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[11px]" title="${escapeHtml(aiSays('Listen', '聞く'))}" aria-label="${escapeHtml(aiSays('Listen', '聞く'))}">▶</button></div>`).join('')}`;
}

function toggleDrillStories(on) { const list = document.getElementById('drill-story-pick-list'), show = typeof on === 'boolean' ? on : list.classList.contains('hidden'); list.classList.toggle('hidden', !show); list.classList.toggle('flex', show); }
/** The story one is going to tell, or is telling. The recording has to know as well: it is scored against the story it belongs to */
function pickDrillStory(id) {
  state.drillPickedStoryId = id; const story = getActiveDrillStory();
  if (story && speechCoach.recording && speechCoach.mode === 'drill') speechCoach.storyId = story.id;
  if (prompter && story && prompter.storyId !== story.id) { const { spoken, levels } = prompter; stopPrompter(); startPrompter(); Object.assign(prompter, { spoken, levels }); }
  if (state.drillPhase === 'speak') toggleDrillStories(false);
  renderDrill();
}

/** the keys while somebody is answering; true when one of them was for the prompter */
function prompterKey(key) {
  if (!prompter) return false; const k = key.toLowerCase();
  if (k === 'h' && prompter.aid === 'stuck') askPrompter(); else if (k === 's') setDrillAid(state.drillAid === 'script' ? 'stuck' : 'script'); else if (k === 'arrowleft') movePrompter(-1); else if (k === 'arrowright') movePrompter(1); else if (k === 'f') soudanPause(); else return false;
  return true;
}

document.getElementById('panel-drill').addEventListener('click', e => {
  const aid = e.target.closest('[data-drill-aid]'), act = e.target.closest('[data-prompter]'), line = e.target.closest('[data-prompter-line]'); if (!aid && !act && !line) return;
  if (aid) setDrillAid(aid.dataset.drillAid); else if (line) { if (prompter) { prompterPoint(prompter, Number(line.dataset.prompterLine)); renderPrompter(); } } else ({ ask: askPrompter, hide: askPrompter, back: () => movePrompter(-1), on: () => movePrompter(1), story: toggleDrillStories, mend: () => soudanPause() })[act.dataset.prompter]();
  if (e.detail) document.activeElement.blur(); // the space bar belongs to the recording, not to the button that was just pressed
});
