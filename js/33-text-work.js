// Module 33: Work on the text of a story. Whoever improves a script, or raises its check-up, earns gold for the castle town, and the editor says how much before it is saved.
// The sums themselves are in js/17 (CASTLE_TEXT, castleTextGold).

// ==================== WHAT HAS CHANGED ====================
/** everything one says when telling a story, or learns it by. Notes, tags and scores are not part of it */
function storyText(s) {
  const p = s.probes || {}, c = s.script || {};
  return [s.title, s.metric, s.hook, s.context, ...(s.beats || []), s.close, ...(s.lps || []).flatMap(a => [a.jp, a.leadEn, a.closeEn]), p.iLine, p.tradeoff, p.data, p.diff, c.open, c.st, c.action, c.result].filter(Boolean).join('\n');
}
/** Words put in, taken out or replaced. A sentence that only moved counts as one, and two Japanese letters are a word */
function wordsChanged(before, after) {
  if (before === after) return 0;
  const count = new Map(), add = (text, by) => { for (const w of text.match(/[\u3040-\u30ff\u3400-\u9fff]|[^\s\u3000-\u30ff\u3400-\u9fff.,;:!?"“”()]+/g) || []) count.set(w, (count.get(w) || 0) + by); };
  add(after, 1); add(before, -1);
  let put = 0, cut = 0;
  for (const [w, n] of count) { const weight = /[\u3040-\u30ff\u3400-\u9fff]/.test(w) ? 0.5 : 1; if (n > 0) put += n * weight; else cut -= n * weight; }
  return Math.max(1, Math.ceil(Math.max(put, cut)));
}
/** what the check-up on this device gives every story */
function localPoints(stories) {
  return Object.fromEntries(Object.entries(computeLocalPortfolioHealth(stories).perStory).map(([id, m]) => [id, m.localScore]));
}
/** a story and what is about to be written into it, as something that can be paid for */
function textWork(story, fields) {
  const next = { ...story, ...fields }, words = wordsChanged(storyText(story), storyText(next));
  const work = { storyId: story.id, storyTitle: next.title, words, was: {}, now: {} };
  return words ? { ...work, was: localPoints(state.stories), now: localPoints(state.stories.map(s => s === story ? next : s)) } : work;
}
const payForText = work => { if (work.words && typeof awardCastlePractice === 'function') awardCastlePractice('edited', work); };

/** The AI's points wander a little by themselves: only what has been rewritten since the last check-up can bring gold, the rest is remembered */
function auditWork(prev, next) {
  const points = a => Object.fromEntries(a ? [['ai', a.overallScore], ...(a.storyCards || []).map(c => ['ai:' + c.storyId, c.score])] : []);
  const rewritten = id => Boolean(prev) && ((getStoryById(id) || {}).updatedAt || 0) > (prev.auditedAt || 0), any = state.stories.some(s => rewritten(s.id));
  const was = points(prev), now = points(next);
  for (const k of Object.keys(now)) if (k === 'ai' ? !any : !rewritten(k.slice(3))) was[k] = Math.max(was[k] ?? 0, now[k]);
  return { was, now };
}

// ==================== ON THE SCREEN ====================
let editGoldTimer = null;
/** beside the save button: what these changes will bring */
function previewEditGold() {
  clearTimeout(editGoldTimer);
  editGoldTimer = setTimeout(() => {
    const el = document.getElementById('edit-gold'), story = getStoryById(state.drawerStoryId);
    if (!el || !story || state.drawerTab !== 'edit' || typeof castleTextGold !== 'function') return;
    stashCurrentAngleEditFields();
    const work = textWork(story, readDrawerEditForm(story)), pay = castleTextGold(ensureCastleTownState(), work), id = story.id;
    const rise = pay.points && work.now[id] > work.was[id] ? aiSays(` (check-up ${work.was[id]} → ${work.now[id]})`, `（即時診断 ${work.was[id]} → ${work.now[id]}）`) : '';
    el.textContent = !work.words ? aiSays('Improve the text and it brings gold', '手直しすると、金が入る')
      : pay.gold ? aiSays(`These changes: +${pay.gold} gold`, `この手直しで　金 +${pay.gold}`) + rise
        : aiSays('This story has brought its gold for today', 'この話の手直しの金は、きょうはここまで');
  }, 250);
}
document.getElementById('dpanel-edit').addEventListener('input', previewEditGold);
document.getElementById('dpanel-edit').addEventListener('change', previewEditGold);

/** the introduction is saved letter by letter, so it is paid for when the box is left */
let tmayBefore = null;
const tmayText = () => (state.tmay[state.tmayVersion] || []).map(b => b.text).join('\n');
document.getElementById('tmay-beats').addEventListener('focusin', () => { tmayBefore = tmayText(); });
document.getElementById('tmay-beats').addEventListener('change', () => {
  const now = tmayText();
  if (tmayBefore !== null) payForText({ storyId: '', storyTitle: 'TMAY', words: wordsChanged(tmayBefore, now), was: {}, now: {} });
  tmayBefore = now;
});

/** how a check-up pays, in one line */
function healthGoldText() {
  if (typeof castleAsideGold !== 'function') return '';
  const ct = ensureCastleTownState(), one = castleAsideGold(ct, CASTLE_TEXT.point), all = castleAsideGold(ct, CASTLE_TEXT.whole);
  return aiSays(`Raise the points and gold comes in: +${one} for each point of a story, +${all} for each point of the AI’s overall score.`, `点が上がると金が入る。話の点は1点で +${one}、AIの総合点は1点で +${all}。`);
}
