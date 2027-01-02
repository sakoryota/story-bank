// Module 38: Which Gemini answers in the AI Coach, and what one sees until it does. The strong ones take their time: the page says who was
// asked, for how long, and what they are thinking about. Below every answer stands who gave it, because that is not always the one that was chosen.

// ==================== WHO THERE IS ====================
/** The strongest first. The ids are the server's (CHAT_MODELS in cloudflare/src/config.js), which knows the exact models. paid: Google answers only a key with billing */
const AI_MODELS = [
  { id: 'carbon', name: 'Carbon', paid: true, en: 'The strongest. Thinks hard before it answers', ja: 'いちばん賢い。答えるまでによく考える' },
  { id: 'neon', name: 'Neon', paid: true, en: 'Nearly as strong, and quicker', ja: 'Carbonに次ぐ賢さで、もう少し速い' },
  { id: 'helium', name: 'Helium', en: 'Clever and quick', ja: '賢さと速さの両立' },
  { id: 'hydrogen', name: 'Hydrogen', en: 'A little lighter than Helium', ja: 'Heliumより少し軽い' },
  { id: 'flash', name: '3.8 Flash', en: 'The best of the generation before', ja: 'ひとつ前の世代で、いちばん賢い' },
  { id: 'lite', name: 'Flash-Lite', en: 'The quickest, for light questions', ja: 'いちばん速い。軽い質問に' }
];
const AI_BILLING = 'https://aistudio.google.com/billing';

/** Who answers until somebody chooses: the strongest that a key without billing may use. The ones above it cost money on every question, so they answer only when they are chosen */
const AI_DEFAULT = 'helium';
const aiModelOf = saved => saved && AI_MODELS.some(m => m.id === saved.aiModel) ? saved.aiModel : AI_DEFAULT;
const aiModelNow = () => AI_MODELS.find(m => m.id === aiModelOf(state));

// ==================== ASKING ====================
/** The server gives a sign of life every four seconds (CHAT_BEAT_MS in cloudflare/src/config.js). When five of them are missing the line is dead, and nobody would ever say so */
const AI_HUSH_MS = 20000;
/** the next piece of an answer. Gives null when the line is dead; who presses Stop is no dead line */
async function aiPiece(reader) {
  let timer; const hush = new Promise(done => { timer = setTimeout(() => done(null), AI_HUSH_MS); });
  try { const got = await Promise.race([reader.read(), hush]); if (!got) reader.cancel().catch(() => {}); return got; } catch (e) { if (e.name === 'AbortError') throw e; return null; } finally { clearTimeout(timer); }
}

/** Read one answer while it is written. on.model(name), on.thought(all of it so far), on.text(all of it so far). `by` stays null when the server is one from before the models could be chosen */
async function readCoach(res, on) {
  const r = { text: '', thought: '', by: null, model: '', why: '', end: '', error: '', retryable: false, lost: false, tokens: null, cut: false }; let whole = false;   // cut: it broke off, for whatever reason; lost: because the line went dead
  if (!/text\/event-stream/i.test(res.headers.get('Content-Type') || '') || !res.body) {
    const raw = await res.text();
    try { r.text = JSON.parse(raw).text || ''; } catch (e) { r.text = raw; }
    return r;
  }
  const reader = res.body.getReader(), decoder = new TextDecoder();
  for (let rest = '', over = false; !over;) {
    const got = await aiPiece(reader); if (!got) { r.error = aiSays('The connection broke off.', '通信が途切れた。'); r.retryable = r.lost = true; break; }
    const { value, done } = got;
    const lines = (rest + (done ? decoder.decode() : decoder.decode(value, { stream: true }))).split(/\r?\n/);
    over = done; rest = done ? '' : lines.pop();
    for (const line of lines) {
      let e = null; if (/^data:\s*\[DONE\]/.test(line)) whole = true;
      try { e = line.startsWith('data:') && JSON.parse(line.slice(5)); } catch (err) { /* the mark at the end */ }
      if (!e) continue;
      if (e.model) { r.model = String(e.model); r.by = String(e.by || ''); r.why = String(e.why || ''); if (r.thought) on.thought(r.thought = ''); on.model(r.model); }   // the thoughts of somebody who broke off are not those of whoever answers
      if (e.thought) { r.thought += e.thought; on.thought(r.thought); }
      if (e.delta) { r.text += e.delta; on.text(r.text); }
      if (e.finishReason) r.end = String(e.finishReason);
      if (e.tokens) r.tokens = e.tokens;
      if (e.error) { r.error = String(e.error); r.retryable = Boolean(e.retryable); }
    }
  }
  r.cut = !whole || Boolean(r.error) || Boolean(r.end); return r;
}

/** Ask the coach with the model that is chosen. body.quick: somebody waits for one line, so the model is not to think long. While everybody is busy it asks again; an answer that has begun is never asked for twice */
async function askCoach(body, signal, on) {
  for (let n = 1, tries = 3; ; n++) {
    const res = await askAi('/chat', { ...body, plainText: true, stream: true, model: state.aiModel, deep: state.aiDeep }, { signal, tries: 4, each: 20000, onWait: on.wait });
    if (!res.ok) { const error = await aiErrorOf(res); throw new Error((error && error.message) || 'HTTP ' + res.status); }
    const r = await readCoach(res, on);
    if (r.text.trim() || !r.retryable || n >= tries) return r;
    const seconds = aiWaitSeconds(n, r.error);
    on.wait(Math.ceil(seconds), n + 1, tries, r.lost);
    await aiSleep(seconds, signal);
  }
}

// ==================== WHILE IT THINKS ====================
/** what the thoughts are about right now: Gemini puts a short title above each of them */
function aiThoughtTitle(thought) {
  const titles = [...String(thought || '').matchAll(/\*\*([^*\n]+)\*\*/g)];
  return titles.length ? titles[titles.length - 1][1].trim() : '';
}

const aiSeconds = ms => { const s = Math.round(ms / 1000); return s < 60 ? aiSays(`${s}s`, `${s}秒`) : aiSays(`${Math.floor(s / 60)}m ${s % 60}s`, `${Math.floor(s / 60)}分${s % 60}秒`); };

/** what one is told after so many ms: that nobody is waited for alone (CHAT_JOIN_MS in cloudflare/src/config.js), and then that it may last */
const AI_LONG_MS = [7000, 20000];
const aiLongLine = ms => ms > AI_LONG_MS[1] ? aiSays('It is crowded now. It can take more than a minute.', 'いまは混んでいる。1分を超えることもある') : ms > AI_LONG_MS[0] ? aiSays('If it is slow, others are asked too. Whoever speaks first answers.', '遅ければ、ほかのモデルにも聞く。先に話したほうが答える') : '';
/** The line that stands in for the answer until its first word. Gives a handle: who(name), about(thought), stop() */
function aiThinking(el) {
  const from = performance.now(), chosen = aiModelNow().name;
  el.innerHTML = '<p class="ai-wait"><span class="ai-wait-dot"></span><span class="ai-wait-who"></span><span class="ai-wait-secs" data-raw></span></p><p class="ai-wait-about"></p>';
  const [who, secs, about] = ['who', 'secs', 'about'].map(k => el.querySelector('.ai-wait-' + k));
  let told = '';   // a title of its thoughts is worth more, and stays
  const tick = () => { if (!secs.isConnected) { clearInterval(timer); return; } const ms = performance.now() - from; secs.textContent = aiSeconds(ms); if (about.textContent === told) about.textContent = told = aiLongLine(ms); };
  const timer = setInterval(tick, 1000);
  who.textContent = aiSays(`Asking ${chosen}`, `${chosen}に聞いている`); tick();
  return {
    who(name) { who.textContent = aiSays(`${name} is thinking`, `${name}が考えている`); },
    about(thought) { const t = aiThoughtTitle(thought); if (t) about.textContent = t; },
    stop() { clearInterval(timer); return performance.now() - from; }
  };
}

// ==================== WHO GAVE THE ANSWER ====================
/** why it was not the one that was chosen */
function aiWhyLine(why, wanted, name) {
  const L = {
    plan: [`${wanted} needs a Gemini key with billing, so ${name} answered.`, `${wanted}は有料枠のモデル。いまの鍵では使えず、${name}が答えた。`],
    quota: [`${wanted} has reached its limit for now, so ${name} answered.`, `${wanted}はいまの使用上限に達した。${name}が答えた。`],
    busy: [`${wanted} is busy, so ${name} answered.`, `${wanted}は混雑中。${name}が答えた。`],
    slow: [`${wanted} took too long, so ${name} answered.`, `${wanted}の返事が遅く、${name}が答えた。`]
  }[why] || [`${wanted} did not answer, so ${name} did.`, `${wanted}からは返事がなく、${name}が答えた。`];
  return aiSays(...L);
}

const aiShortName = r => (AI_MODELS.find(m => m.id && m.id === r.by) || { name: r.model }).name;

/** The line below an answer. r: what readCoach gave, or only { model } for an answer from an old chat. took: ms until its first word */
function aiByline(r, wanted, took) {
  const el = document.createElement('div'); el.className = 'ai-by';
  const say = (text, cls) => { const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; el.appendChild(p); return p; };
  if (r.by === null) say(aiSays('This server cannot choose a model. A light one answered.', 'いまのサーバーではモデルを選べない。軽いモデルが答えた。'), 'ai-by-note');
  else if (r.model) {
    if (r.why) { const p = say(aiWhyLine(r.why, wanted, aiShortName(r)), 'ai-by-note'); if (r.why === 'plan') { const a = document.createElement('a'); a.href = AI_BILLING; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = aiSays('Set up billing', '支払いの設定'); p.append(' ', a); } }
    const t = r.tokens, p = say([r.model, took && aiSays(`answered in ${aiSeconds(took)}`, `返事まで${aiSeconds(took)}`)].filter(Boolean).join(aiSays(' · ', '・')));
    if (t) p.title = aiSays(`Tokens: read ${t.read} (${t.known} of them known already), thought ${t.thought}, wrote ${t.said}`, `読んだ ${t.read}（うち覚えていた ${t.known}）・考えた ${t.thought}・書いた ${t.said} トークン`);
  }
  if (r.thought && r.thought.trim()) {
    const d = document.createElement('details'), s = document.createElement('summary'), body = document.createElement('div');
    s.textContent = aiSays('What it thought', '考えたこと'); body.className = 'ai-md'; body.innerHTML = formatAiMarkdownSafe(r.thought.trim()); d.append(s, body); el.appendChild(d);
  }
  return el;
}

// ==================== CHOOSING ====================
const aiModelEl = id => document.getElementById(id);

function aiModelDraw() {
  const now = aiModelNow(), btn = aiModelEl('ai-model-btn'), menu = aiModelEl('ai-model-menu');
  aiModelEl('ai-model-name').textContent = now.name + (state.aiDeep ? aiSays(' · Extended', '・じっくり') : '');
  btn.title = aiSays('Choose the model', 'モデルを選ぶ'); btn.setAttribute('aria-label', aiSays(`Model: ${now.name}`, `モデル: ${now.name}`));
  const tick = '<svg class="ai-mm-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  menu.setAttribute('aria-label', aiSays('Model', 'モデル'));
  menu.innerHTML = AI_MODELS.map(m => `<button type="button" role="menuitemradio" tabindex="-1" aria-checked="${m.id === now.id}" data-ai-model="${m.id}"><span><b>${m.name}</b>${m.paid ? `<i>${aiSays('Paid key', '有料枠')}</i>` : ''}<small>${aiSays(m.en, m.ja)}</small></span>${tick}</button>`).join('')
    + `<button type="button" role="menuitemcheckbox" tabindex="-1" aria-checked="${Boolean(state.aiDeep)}" data-ai-deep><span><b>${aiSays('Extended thinking', 'じっくり考える')}</b><small>${aiSays('For hard questions. The answer takes longer', '難しい相談に。返事は遅くなる')}</small></span><span class="ai-mm-switch" aria-hidden="true"></span></button>`;
}

/** open or shut the list; back: give the focus back to the button */
function aiModelMenu(open, back) {
  const btn = aiModelEl('ai-model-btn'), menu = aiModelEl('ai-model-menu');
  if (open === !menu.hidden) return;
  menu.hidden = !open; btn.setAttribute('aria-expanded', String(open));
  if (open) { aiModelDraw(); menu.querySelector('[aria-checked="true"]').focus(); } else if (back) btn.focus();
}

function aiModelChoose(choice) {
  Object.assign(state, choice); savePersisted({ skipCloudSync: true });
  const menu = aiModelEl('ai-model-menu'), at = [...menu.children].indexOf(document.activeElement);
  aiModelDraw(); if (menu.children[at]) menu.children[at].focus();
}

aiModelEl('ai-model-btn').addEventListener('click', () => aiModelMenu(aiModelEl('ai-model-menu').hidden, true));
aiModelEl('ai-model-menu').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.aiModel) { aiModelChoose({ aiModel: b.dataset.aiModel }); aiModelMenu(false, true); if (matchMedia('(pointer: fine)').matches) aiModelEl('ai-chat-input').focus(); /* on a phone that would call up the keyboard */ } else aiModelChoose({ aiDeep: !state.aiDeep });
});
aiModelEl('ai-model-menu').addEventListener('keydown', e => {
  const L = [...aiModelEl('ai-model-menu').children], at = L.indexOf(document.activeElement), to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: L.length - 1 }[e.key];
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); aiModelMenu(false, true); } else if (e.key === 'Tab') aiModelMenu(false); else if (to !== undefined) { e.preventDefault(); L[(to + L.length) % L.length].focus(); }
});
document.addEventListener('pointerdown', e => { if (!e.target.closest('#ai-model-menu, #ai-model-btn')) aiModelMenu(false); });

SB.registerFeature({ onUnlock: aiModelDraw, onLangChange: aiModelDraw, onLockPre: () => aiModelMenu(false) });
