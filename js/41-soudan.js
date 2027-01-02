// Module 41: The writing desk. One reads one's own story line by line, presses the line that does not sit right, says what is wrong with it, and gets it back three ways.
// It opens over the app, over the town, and in the middle of an answer: then the recording waits (holdAnswer in js/04) and goes on from the line that was mended.
// Nothing here is saved by the AI. A line changes only when it is taken, it can be put back, and the work brings gold like any other (js/33).

// ==================== ITS WORDS ====================
/** everything the desk says, in both languages. In the town the phrase book sets the English (js/22), elsewhere the app's own language decides */
const SOUDAN_TEXT = `
[soudan]
文の相談所 | The Writing Desk
語りを待たせて、文を直す | Mending a line while the answer waits
閉じる | Close
話をえらぶ | Choose a story
自己紹介 | Introducing yourself
原稿 | The script
骨組み | The beats
切り口 | The angles
深掘り | The follow-ups
出だし | The opening
場面 | The scene
したこと | What you did
結び | The close
話の題 | The title
話の数 | The number
ひとこと | In one line
背景 | The background
要点{%0} | Point {%0}
残す学び | The lesson
狙い | The aim
入り | Opening line
締め | Closing line
自分の受け持ち | Your part in it
選ばなかった道 | The road not taken
数の出どころ | Where the number comes from
いまなら変えること | What you would do differently
ぜんぶまとめて直す | Work on all of it
まだ無い。書き起こす | Nothing here yet. Write it
紙へ戻る | Back to the sheet
引っかかる文を押す | Press the line that bothers you
一文だけを取り出して、いっしょに直す。気に入るまで、何度でも頼める。 | You work on that line alone, and ask again until you like it.
どこが弱いか、見てもらう | Find the weak spots
前の講評 | Feedback from last time
{#0}文目 | Line {0}
ぜんぶ | All of it
声で聞く | Hear it
自分で直す | Mend it yourself
どこが引っかかる？ | What bothers you about it?
なんとなく、いまひとつ | Something feels off
長い、回りくどい | Long and winding
口で言いにくい | Hard to say
自分の言葉じゃない | Not my own words
すごさが伝わらない | It sells me short
ぼんやりしている | Vague
言いまわしが不自然 | Unnatural wording
ほかに気になること（書かなくてもよい） | Anything else (you can leave this empty)
相談する | Ask for help
読みかえしている | Reading it over
やめる | Stop
見立て | What is wrong
直し方 | Ways to mend it
これにする | Take this one
これにした | Using this one
ひとつ、聞きたいこと | One question for you
答える | Answer
もっと短く | Shorter
やさしい言葉で | In easier words
もっと力強く | Stronger
別の切り口で | From another angle
元の言い方に近く | Closer to what I had
ほかに頼むこと | Something else
頼む | Ask
この文にする | Use this line
この文を、見てもらう | Ask about this line
やめて戻る | Never mind
直した | Mended
金 +{0} | +{0} gold
もとに戻す | Put it back
もとに戻した | Put back as it was
前の文 | Earlier wordings
はじめの文 | The first wording
この文に戻す | Go back to this
この案は、途中まで | This line is not finished
返事が途中で切れた | The answer broke off
この文は、ほかの端末で書き直されている。もう一度、文を選ぶ | This line was changed on another device. Choose a line again
次の弱い所へ | On to the next weak spot
この行から、語りを続ける | Go on with the answer from this line
もう一度頼む | Ask again
返事が届かなかった | No answer came
弱い所は、見つからなかった | No weak spot was found
朱の点が、直すとよい所 | The red dots show what to mend
考えた案を、ここに書く | Write your own line here
`;
if (typeof CASTLE_BOOKS !== 'undefined') CASTLE_BOOKS.push(SOUDAN_TEXT);
const soudanInTown = () => state.view === 'castle' && typeof castleView !== 'undefined' && castleView.on;
const SOUDAN_EN = new Map(SOUDAN_TEXT.split('\n').filter(l => l.includes(' | ')).map(l => l.split(' | ')));
const SOUDAN_KAN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
/** one of the lines above. The town writes Japanese, and its reader sets the English beside it */
function sd(ja, n = '') {
  const put = t => t.replace(/\{%0\}/, soudanInTown() || state.langMode !== 'en' ? SOUDAN_KAN[n] || n : n).replace(/\{#?0\}/, n);
  return soudanInTown() || state.langMode !== 'en' ? put(ja) : put(SOUDAN_EN.get(ja) || ja);
}
/** does one read Japanese here? */
const soudanJa = () => soudanInTown() ? castleLang() !== 'en' : state.langMode !== 'en';

// ==================== A STORY, PART BY PART ====================
/** the sheet a part lies on, where it is kept in the story, what it is called, and the language it is written in while it is still empty */
const SOUDAN_PARTS = [
  ['script', 'script.open', '出だし', 'en'], ['script', 'script.st', '場面', 'en'], ['script', 'script.action', 'したこと', 'en'], ['script', 'script.result', '結び', 'en'],
  ['bones', 'title', '話の題', 'ja'], ['bones', 'metric', '話の数', 'ja'], ['bones', 'hook', 'ひとこと', 'ja'], ['bones', 'context', '背景', 'ja'], ['bones', 'beats', '要点{%0}', 'ja'], ['bones', 'close', '残す学び', 'ja'],
  ['angles', 'lps', '', ''],
  ['probes', 'probes.iLine', '自分の受け持ち', 'en'], ['probes', 'probes.tradeoff', '選ばなかった道', 'en'], ['probes', 'probes.data', '数の出どころ', 'en'], ['probes', 'probes.diff', 'いまなら変えること', 'en']
];
const SOUDAN_ANGLE = [['jp', '狙い', 'ja'], ['leadEn', '入り', 'en'], ['closeEn', '締め', 'en']];
const SOUDAN_SHEETS = { script: '原稿', bones: '骨組み', angles: '切り口', probes: '深掘り' };
/** All the parts of a story, or of the introduction when there is no id: { sheet, path, name, n, head, text, lang } */
function soudanParts(id) {
  const part = (sheet, path, name, text, lang, more = {}) => { text = String(text || ''); return { sheet, path, name, text, lang: text.trim() ? /[\u3040-\u30ff\u3400-\u9fff]/.test(text) ? 'ja' : 'en' : lang, ...more }; };
  if (!id) return (state.tmay[state.tmayVersion] || []).map((b, i) => part('script', 'tmay.' + i, b.tag || '', b.text, 'en', { own: true }));
  const s = getStoryById(id); if (!s) return [];
  return SOUDAN_PARTS.flatMap(([sheet, path, name, lang]) => {
    if (path === 'beats') return (s.beats || []).map((b, i) => part(sheet, 'beats.' + i, name, b, lang, { n: i + 1 }));
    if (path === 'lps') return (s.lps || []).flatMap((a, i) => SOUDAN_ANGLE.map(([k, t, l], j) => part(sheet, `lps.${i}.${k}`, t, a[k], l, { head: j ? '' : a.lp })));
    const [top, key] = path.split('.'); return [part(sheet, path, name, key ? (s[top] || {})[key] : s[top], lang)];
  });
}
const soudanPart = (id, path) => soudanParts(id).find(p => p.path === path);
/** what a part is called, by its path alone. '' where there is no such part */
function soudanCalled(path) { const [top, i, k] = String(path).split('.'), p = SOUDAN_PARTS.find(q => q[1] === path || top === 'beats' && q[1] === top), a = top === 'lps' && SOUDAN_ANGLE.find(q => q[0] === k); return p && p[2] ? sd(p[2], Number(i) + 1 || '') : a ? sd(a[1]) : ''; }
const soudanQuoted = name => soudanJa() ? '「' + name + '」' : '“' + name + '”';
/** A label such as [probes.iLine] is for the editor alone. Where one slips into what is said to the reader, the name of the part stands there, and one that is still being written waits */
const soudanUnlabel = t => t.replace(/[[［]\s*([a-z]\w*(?:\.\w+)*)\s*(?:#\s*\d+\s*)?[\]］]|\b((?:script|probes|beats|lps)\.\w+(?:\.\w+)?)(?:\s*#\s*\d+)?/g, (m, a, b) => { const n = soudanCalled(a || b); return n ? soudanQuoted(n) : m; }).replace(/「「([^「」]*)」」/g, '「$1」').replace(/[[［]\w*(?:\.\w*)*$/, '').trim();
/** the sentences of a part, and where each of them stands in it */
function soudanLines(text) {
  let from = 0; return splitScriptSentences(text).map(s => s.text.trim()).filter(Boolean).map(t => { const at = text.indexOf(t, from), a = at < 0 ? from : at; from = a + t.length; return { text: t, a, b: from }; });
}
/** what is in hand: n sentences from this one on, or at -1 all of the part */
const soudanHand = (text, at, n = 1) => { const L = soudanLines(text), a = L[at], b = L[Math.min(L.length, at + n) - 1]; return a ? text.slice(a.a, b.b) : at < 0 ? text.trim() : ''; };
/** the part with what is in hand exchanged. Where another sentence follows, a line that comes without its full stop gets the one that stood there, or the two would run into each other */
const SOUDAN_STOP = /([.!?。！？…])["'”’」』）)]*$/;
function soudanSwap(text, at, next, n = 1) {
  const L = soudanLines(text), a = L[at], b = L[Math.min(L.length, at + n) - 1]; let t = next.trim(); if (!a) return t; if (t && at + n < L.length && !SOUDAN_STOP.test(t)) t += (SOUDAN_STOP.exec(b.text) || ['', ''])[1]; return text.slice(0, a.a) + t + text.slice(b.b);
}
/** what has to be written into a story so that this part reads like this */
function soudanFields(story, path, text) {
  const [top, ...rest] = path.split('.'); if (!rest.length) return { [top]: text };
  const box = deepClone(story[top] || {}); let o = box; for (const k of rest.slice(0, -1)) o = o[k]; o[rest[rest.length - 1]] = text; return { [top]: box };
}

/** What the parts said before they were changed here: state.kept['story/part'] = [the first wording, …, the one before this]. It stays on this device. However often one takes another line, one's own first words are there to go back to */
const SOUDAN_KEEP = { each: 4, parts: 60 };
function soudanKeptOf(saved) {
  const K = saved && saved.kept && typeof saved.kept === 'object' ? saved.kept : {}, out = {};
  for (const [k, L] of Object.entries(K).slice(-SOUDAN_KEEP.parts)) { const T = Array.isArray(L) ? L.filter(t => typeof t === 'string' && t.trim()) : []; if (T.length) out[k] = T.length > SOUDAN_KEEP.each ? [T[0], ...T.slice(1 - SOUDAN_KEEP.each)] : T; } return out;
}
const soudanPlace = (id, path) => (id || 'TMAY ' + state.tmayVersion) + '/' + path;
/** what is kept of stories that are still there */
const soudanKeptNow = () => soudanKeptOf({ kept: Object.fromEntries(Object.entries(state.kept || {}).filter(([k]) => k.startsWith('TMAY ') || getStoryById(k.slice(0, k.lastIndexOf('/'))))) });
function soudanKeep(id, path, was) { const k = soudanPlace(id, path), K = state.kept ||= {}, L = K[k] || []; delete K[k]; K[k] = L.includes(was) || !was.trim() ? L : [...L, was]; state.kept = soudanKeptNow(); }
/** the other wordings of a part, the latest first: [{ text, first }] */
const soudanEarlier = (id, path) => { const L = (state.kept || {})[soudanPlace(id, path)] || [], p = soudanPart(id, path); return L.map((text, i) => ({ text, first: !i })).filter(t => p && t.text !== p.text).reverse(); };

/** Write a part, and be paid for it like for any other work on the text. back: it is only put back as it was. Gives the gold */
function soudanSave(id, path, text, back = false) {
  let work; const before = soudanPart(id, path); if (before) soudanKeep(id, path, before.text);
  if (!id) { const B = state.tmay[state.tmayVersion], was = tmayText(); B[Number(path.split('.')[1])].text = text; work = { storyId: '', storyTitle: 'TMAY', words: wordsChanged(was, tmayText()), was: {}, now: {} }; }
  else {
    const story = getStoryById(id); if (!story) return 0; const fields = soudanFields(story, path, text), [top, key] = path.split('.'); work = textWork(story, fields);
    if (top === 'script' && story.scriptLpMap && soudanLines(text).length !== soudanLines((story.script || {})[key] || '').length) for (const k of Object.keys(story.scriptLpMap)) if (k.startsWith(key + ':')) delete story.scriptLpMap[k];   // the marks belong to sentences by their number
    Object.assign(story, fields); story.updatedAt = Date.now();
  }
  const gold = !back && work.words && typeof castleTextGold === 'function' ? castleTextGold(ensureCastleTownState(), work).gold : 0;
  savePersisted(); soudanRedraw(id); if (!back) payForText(work); return gold;
}
/** every screen that shows the text shows it as it is now */
function soudanRedraw(id) {
  renderMemorize(); renderMatrix(); if (!id) renderTmay(); if (state.drawerStoryId && state.drawerStoryId === id) renderDrawer(); if (state.view === 'practice' && state.practiceMode === 'drill' && state.drillPhase !== 'speak') renderDrill();
  if (state.view === 'health' && typeof renderHealthView === 'function') renderHealthView(); if (soudanInTown()) renderCastleHud();
}

// ==================== WHAT THE EDITOR IS TOLD ====================
/** what one can say about a line, and how it is put to the editor */
const SOUDAN_WHY = {
  nantonaku: ['なんとなく、いまひとつ', 'It does not sit right and I cannot say why. Find the reason.'],
  nagai: ['長い、回りくどい', 'It is long and goes round in circles.'],
  iinikui: ['口で言いにくい', 'I stumble over it when I say it aloud.'],
  karimono: ['自分の言葉じゃない', 'It does not sound like me. It sounds borrowed.'],
  yowai: ['すごさが伝わらない', 'It does not get across what was hard or good about what I did.'],
  usui: ['ぼんやりしている', 'It is vague. Nobody can see anything in it.'],
  hen: ['言いまわしが不自然', 'The wording is not what a fluent speaker would say.']
};
const SOUDAN_MORE = {
  mijikaku: ['もっと短く', 'Shorter: about two thirds of the words, and still true.'],
  yasashiku: ['やさしい言葉で', 'In easier words, and easier to say for me.'],
  tsuyoku: ['もっと力強く', 'Stronger: plainer verbs, the decision or the number where it is heard. Add no facts.'],
  betsu: ['別の切り口で', 'From angles you have not tried yet.'],
  moto: ['元の言い方に近く', 'Closer to what I had. Repair it, do not replace it.']
};
/** the craft, and the form of the answer. talk: the language the person is spoken to in */
function soudanCraft(talk) {
  return `You are a line editor for spoken interview answers. You hear at once where a sentence drags, and you give it back better. The person is a Japanese professional who prepares stories for behavioural interviews in English and will SAY these lines from memory. You work on one line at a time, with the whole story in view.

THE FACTS
- Use only what stands in the story below, or what the person tells you here. Never invent or sharpen a number, name, date, place, reason, quote or feeling. Never leave a gap to fill in, such as [X%].
- If one missing fact would make the line clearly better, ask for that one fact, and still give lines that are good without it.
- Keep every number and name the line already has, unless the person asks to drop it.

A LINE IN ENGLISH
- One thought in a sentence, about 18 words at the most, in the order things happened. Two short sentences are better than one with a long middle.
- Words people say: short verbs, plain nouns, contractions. Nothing from a résumé or a press release: no leverage, spearhead, drive, robust, seamless, crucial, passionate, journey. No "not only ... but also", no "It was not X, it was Y", no groups of three for the sound of it, no dashes.
- Easy to say for a Japanese speaker: where a plainer word means the same, avoid pile-ups of consonants and of r, l, th and v.
- "I" for what the person did or decided. "We" only for what the team did together.
- What can be seen beats what is claimed: the action, the thing, the person in the room, the number. Do not say that something was hard or important when the story can show it.
- It has to join the sentences before and after it: same tense, same names, no word or idea repeated from a neighbour.

A LINE IN JAPANESE
- Where the part is written in Japanese, give natural Japanese of the same kind: as short as a note to oneself, nothing that reads like a translation, no です or ます unless the part already has them.

THE LINES YOU GIVE
- Three lines that aim at different things, not three wordings of one idea. For example: the shortest that still says it; one that begins with the decision or the number; one that lets the listener see the moment. Choose the aims this line needs, and put the one you would take first.
- If the line is already good, say so and give one alternative or none. Never change a line for the sake of changing it.
- Say plainly and exactly what is weak. No praise to open with, nothing to round it off.
- Call a part of the story by the name in quotes beside its label. The label in square brackets is for you alone: never say it.

ANSWER IN EXACTLY THIS FORM. Every mark begins its own line, nothing stands before the first mark, no markdown.
@@see
One or two sentences in ${talk}: where a listener trips in this line, and why.
@@try The aim of this line, in a few words of ${talk}
The new line itself, whole, ready to be said, and nothing else.
@@means
What it says, in natural Japanese. Only for a line in English${talk === 'Japanese' ? '' : ', and only if the person asks for it'}.
@@why
One short sentence in ${talk}: what this line gains, and what it gives up.
(the other lines follow, each with its own @@try, @@means and @@why)
@@ask
One question in ${talk}, only if its answer would make the line clearly better. Otherwise leave this mark out.`;
}
/** the form of the answer when the whole story is read for its weak spots */
function soudanSurvey(talk) {
  return `Read the whole story as an interviewer hears it once, at the speed of speech. Find the lines that cost it most: where a listener is lost, where a claim has nothing under it, where the person's own part cannot be seen, where the words are not words people say. Name three at the most, the costliest first. If fewer lines are weak, name fewer.

ANSWER IN EXACTLY THIS FORM. Every mark begins its own line, nothing stands before the first mark, no markdown.
@@see
Two sentences in ${talk}: what stays with the listener, and what is in the way.
@@spot the path of the part, #, and the number of the sentence, exactly as they stand in the story below, for example: script.action#3
One sentence in ${talk}: what is weak there, and which way to go. Call a part by the name in quotes beside its label, never by the label itself.`;
}

/** the story as the editor reads it: every part by its path, every sentence by its number; then how the person really speaks, and what was said about the last telling */
function soudanBrief(id) {
  const P = soudanParts(id).filter(p => p.text.trim()), s = id && getStoryById(id), q = s && BLIND_PROMPTS.filter(p => p.lead === id).slice(0, 3).map(p => `"${p.q}"`).join(' or '), H = s && Array.isArray(s.practiceHistory) ? s.practiceHistory[s.practiceHistory.length - 1] : null;
  const last = ['drill:', 'drawer:', 'tmay:'].map(k => speechCoach.lastResultByKey[k + (id || 'TMAY')]).find(r => r && r.evalData), said = last && String(last.evalData.transcript || '').trim();
  return [
    s ? `THE STORY${q ? `, told when somebody asks: ${q}` : ''}` : 'THE INTRODUCTION, told when somebody says: "Tell me about yourself."',
    ...P.map(p => `[${p.path}]${p.own || !p.name ? '' : ' ' + soudanQuoted(sd(p.name, p.n))}${p.head ? ` (for ${p.head})` : ''}\n` + soudanLines(p.text).map((l, i) => `#${i + 1} ${l.text}`).join('\n')),
    said ? `HOW THIS PERSON SAID IT THE LAST TIME (a recording, with its slips; it shows which words come easily):\n${said.slice(0, 1600)}` : '',
    H && (H.nextAction || H.topFix) ? `WHAT WAS SAID ABOUT THAT TELLING:\n${[H.topFix, H.nextAction].filter(Boolean).join('\n')}` : ''
  ].filter(Boolean).join('\n\n');
}
/** the first thing one asks about a line */
function soudanQuestion(D, talk) {
  const p = soudanPart(D.id, D.path), L = soudanLines(p.text), now = soudanHand(p.text, D.at, D.n), why = [...D.why].map(k => SOUDAN_WHY[k][1]), all = D.at < 0, mine = D.own !== null && D.own.trim(), what = mine || now;
  return [
    !p.text.trim() ? `Write [${p.path}] for me: there is nothing in it yet. Take it from the rest of the story.` : `Work on ${all ? 'the whole of' : `sentence #${D.at + 1} of`} [${p.path}]:\n"""\n${what}\n"""`,
    mine && mine !== now ? `That is my own new wording. Before, it was: "${now}"` : '',
    all || !L[D.at - 1] ? '' : `Before it: "${L[D.at - 1].text}"`, all || !L[D.at + D.n] ? '' : `After it: "${L[D.at + D.n].text}"`,
    all && p.text.trim() ? 'Give the whole part again in every line you offer, with as many sentences as it needs.' : '',
    'What bothers me: ' + ([...why, D.note.trim()].filter(Boolean).join(' ') || SOUDAN_WHY.nantonaku[1]),
    `Talk to me in ${talk}.`
  ].filter(Boolean).join('\n');
}

/** Read an answer, also while it is still being written: { see, tries: [{ name, text, means, why }], ask, spots: [{ path, at, why }] }. cut: it broke off, so that the line it was writing is no line to take */
function soudanRead(all, cut = false) {
  const R = { see: '', tries: [], ask: '', spots: [] }, last = L => L[L.length - 1]; let at = 'see';
  const put = t => {
    if (at === 'see' || at === 'ask') R[at] += t + '\n'; else if (at === 'spot') { if (last(R.spots)) last(R.spots).why += t + '\n'; } else if (last(R.tries)) last(R.tries)[at === 'try' ? 'text' : at] += t + '\n';
  };
  for (const raw of String(all || '').split('\n')) {
    if (/^\s*```/.test(raw)) continue; const m = /^[\s*#>-]*@@\s*(see|try|means|why|ask|spot)\b[:：]?\s*(.*)$/i.exec(raw); if (!m) { if (!/^\s*@{1,2}\w*$/.test(raw)) put(raw); continue; }   // a mark of which only the beginning is here waits
    at = m[1].toLowerCase(); const rest = m[2].replace(/[*`]+/g, '').trim();
    if (at === 'try') R.tries.push({ name: rest, text: '', means: '', why: '' });
    else if (at === 'spot') { const w = /([\w.]+)\s*(?:#\s*(\d+))?/.exec(rest); R.spots.push({ path: w ? w[1] : '', at: w && w[2] ? Number(w[2]) - 1 : 0, why: '' }); }
    else if (rest) put(rest);
  }
  const clean = t => t.replace(/\*\*/g, '').trim(), bare = t => clean(t).replace(/^(?:[-•]\s+|\d[.)]\s+)/, '').replace(/^["“「『]([^"“”「」『』]*)["”」』]$/, '$1').trim();
  const say = t => soudanUnlabel(clean(t)); R.see = say(R.see); R.ask = say(R.ask); for (const t of R.tries) { t.name = soudanUnlabel(t.name); t.text = bare(t.text); t.means = bare(t.means); t.why = say(t.why); } for (const s of R.spots) s.why = say(s.why);
  if (cut && at === 'try' && R.tries.length) last(R.tries).cut = true; return R;
}

// ==================== AT THE DESK ====================
/** While the desk is open:
 *  { id: the story ('' is the introduction), sheet, path, at: the sentence (-1 all of the part), n: how many of them, when one has become two, why: what bothers one, note, own: one's own wording while it is being written, or null,
 *    turns: what has been said so far, read: the last answer, busy, ctrl, error, last: what to ask again, by: who answered,
 *    taken: which of the lines was taken, hand: the words one has in hand, steps: [{ path, at, n, was, now }] the changes that can be taken back one by one, done: the last of them with its gold, cut: the answer broke off, gone: the line was changed elsewhere, marks: the weak spots that were found, said: the verdict on the whole, side: what a narrow screen shows,
 *    back: { path, at, go } when something waits for the desk to close, from: where the focus was } */
let soudan = null;
/** what was being written and not yet used, by its place */
const soudanHalf = new Map(), soudanSpot = D => soudanPlace(D.id, D.path) + '#' + D.at;
const soudanEl = id => document.getElementById(id), soudanTalk = () => soudanJa() ? 'Japanese' : 'English';

/** Open it. story: an id, '' for the introduction; path and at: a line that is already in hand; back: somebody waits, and go(path, at) is called when one is done */
function soudanOpen({ story, path = '', at = 0, back = null } = {}) {
  const id = story === undefined ? soudanStory() : story; if (id && !getStoryById(id) || !soudanParts(id).length) return false; if (soudan) soudanClose(true);
  const box = soudanEl('soudan'), town = soudanInTown(), p = path && soudanPart(id, path); (town ? soudanEl('view-castle') : document.body).appendChild(box);
  soudan = { id, sheet: p ? p.sheet : 'script', path: p ? path : '', at: p ? Math.min(at, soudanLines(p.text).length - 1) : 0, n: 1, why: new Set(), note: '', own: null, turns: [], read: null, busy: false, ctrl: null, error: '', last: null, by: null, taken: -1, hand: '', steps: [], done: null, cut: false, gone: false, marks: [], said: '', side: p ? 'desk' : 'paper', back, from: document.activeElement }; soudanGrip();
  box.hidden = false; box.dataset.town = town ? '1' : ''; document.body.classList.add('has-soudan'); soudanEl('view-castle').classList.toggle('has-soudan-in', town); if (town) { castleView.world && castleView.world.keys && castleView.world.keys.clear(); castleHush(); castleDuck(true); castlePlaySound('fumi'); }
  soudanDraw(); const on = box.querySelector('.sd-line.is-on'); if (on) on.scrollIntoView({ block: 'center' }); (box.querySelector('.sd-desk [data-first]') || box.querySelector('.sd-close')).focus({ preventScroll: true }); return true;
}
/** the story one is looking at, wherever one is */
function soudanStory() {
  if (soudanInTown()) { const V = castleView, s = V.kata ? getStoryById(V.kata.q.storyId) : castleTellStory(ensureCastleTownState()); return s ? s.id : (state.stories[0] || {}).id; }
  if (state.drawerStoryId) return state.drawerStoryId; if (state.view === 'practice' && state.practiceMode === 'tmay') return '';
  const s = state.view === 'practice' && state.practiceMode === 'drill' && state.drillPhase !== 'prompt' ? getActiveDrillStory() : null; return (s || state.stories.find(q => q.id === (soudan && soudan.id)) || state.stories[0] || {}).id;
}
/** again: another one opens at once, and whoever waits goes on waiting */
function soudanClose(again = false) {
  const D = soudan; if (!D) return; if (D.ctrl) D.ctrl.abort(); soudanLeave(); stopScriptTts(); soudan = null; const box = soudanEl('soudan'), town = box.dataset.town; box.hidden = true; box.querySelector('.sd-in').innerHTML = ''; document.body.appendChild(box); document.body.classList.remove('has-soudan'); soudanEl('view-castle').classList.remove('has-soudan-in');
  if (town && typeof castleDuck === 'function') castleDuck(false); if (again) return; if (D.from && D.from.isConnected) D.from.focus({ preventScroll: true }); if (D.back) D.back.go(D.path, D.at);
}

/** In the middle of an answer: it waits, the line one is at lies on the desk, and it goes on from the line one leaves it with. Gives false when nobody is answering. hold and go: what else stops and starts with it */
function soudanPause({ hold = () => {}, go = () => {} } = {}) {
  const l = prompterHere(prompter), id = prompter ? prompter.storyId : speechCoach.storyId; if (soudan || !holdAnswer()) return false; hold(); const on = () => { go(); releaseAnswer(); };
  if (!soudanOpen({ story: id === 'TMAY' ? '' : id, path: l ? l.path : '', at: l ? l.at : 0, back: { go(path, at) { prompterMend(path, at); on(); } } })) on(); return true;
}

/** the words one has in hand, to know them again */
function soudanGrip() { const D = soudan, p = D.path && soudanPart(D.id, D.path); D.hand = p ? soudanHand(p.text, D.at, D.n) : ''; }
/** Does the part still say them? Another device may have written meanwhile. The line is looked for where it has gone; if it is nowhere, one is told and chooses again */
function soudanHold() {
  const D = soudan, p = soudanPart(D.id, D.path); if (p && soudanHand(p.text, D.at, D.n) === D.hand) return true;
  const i = p && D.at >= 0 ? soudanLines(p.text).findIndex((l, i) => soudanHand(p.text, i, D.n) === D.hand) : -1; if (i >= 0) { D.at = i; return true; }
  soudanLeave(); if (D.ctrl) D.ctrl.abort(); Object.assign(D, { path: '', own: null, turns: [], read: null, busy: false, ctrl: null, error: '', by: null, done: null, gone: true, side: 'desk' }); soudanDraw(); return false;
}
/** what one was writing oneself is kept until one comes back to it */
function soudanLeave() { const D = soudan; if (!D || D.own === null) return; const k = soudanSpot(D); if (D.own.trim() && D.own.trim() !== D.hand) soudanHalf.set(k, D.own); else soudanHalf.delete(k); }

/** another line: what was said about the one before is over */
function soudanPick(path, at) {
  const D = soudan; if (D.ctrl) D.ctrl.abort(); soudanLeave(); const mark = D.marks.find(m => m.path === path && m.at === at);
  Object.assign(D, { path, at, n: 1, why: new Set(), note: mark ? mark.why : '', own: null, turns: [], read: null, busy: false, ctrl: null, error: '', by: null, taken: -1, cut: false, gone: false, side: 'desk' }); if (D.done && D.done.path !== path) D.done = null;
  const p = soudanPart(D.id, path); if (p) D.sheet = p.sheet; soudanGrip(); soudanDraw(); const on = soudanEl('soudan').querySelector('.sd-line.is-on'); if (on) on.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/** Ask. say: what goes on with the talk; without it the line is put to the editor for the first time. survey: the whole story is read */
async function soudanAsk(say = '', survey = false) {
  const D = soudan; if (!D || D.busy || !survey && !soudanHold()) return; const talk = soudanTalk(), ctrl = D.ctrl = new AbortController(), alive = () => soudan === D && D.ctrl === ctrl; if (!say && !survey) D.turns = [];
  const turns = survey ? [{ role: 'user', text: `Where is it weak? Talk to me in ${talk}.` }] : [...D.turns, { role: 'user', text: say || soudanQuestion(D, talk) }], craft = (survey ? soudanSurvey(talk) : soudanCraft(talk)) + '\n\n' + soudanBrief(D.id);
  Object.assign(D, { busy: survey ? 'survey' : 'line', error: '', read: null, by: null, taken: -1, cut: false, gone: false, last: [say, survey, D.turns], side: 'desk' }); soudanDraw();
  const wait = soudanEl('soudan').querySelector('.sd-wait'), status = soudanEl('soudan').querySelector('.sd-status'), thinking = aiThinking(wait), wanted = aiModelNow().name; let took = 0;
  const hear = all => { if (!alive()) return; took ||= thinking.stop(); D.read = soudanRead(all); soudanReply(); };
  try {
    const r = await (window.SB_DEMO ? demoEditor(survey ? 'survey' : D.path + '#' + (D.at + 1), hear) : askCoach({ quick: true, systemInstruction: { parts: [{ text: craft }] }, contents: turns.map(t => ({ role: t.role, parts: [{ text: t.text }] })) }, ctrl.signal, {
      wait: (...w) => { if (alive()) status.textContent = aiWaitLine(...w); }, model: name => { if (alive()) status.textContent = ''; thinking.who(name); }, thought: t => { if (!soudanJa()) thinking.about(t); /* they think in English */ }, text: hear
    })); if (!alive()) return; if (!r.text.trim()) throw new Error(r.error || aiSays('The answer was empty.', '返事が空だった。'));
    D.cut = Boolean(r.cut); D.read = soudanRead(r.text, D.cut); D.by = aiByline(r, wanted, took);
    if (survey) { const known = new Map(soudanParts(D.id).map(p => [p.path, soudanLines(p.text).length])); D.said = D.read.see; D.marks = D.read.spots.filter(s => known.get(s.path) > s.at).slice(0, 3); D.read = null; D.by = null; if (D.marks.length) D.sheet = soudanPart(D.id, D.marks[0].path).sheet; D.side = 'paper'; } else D.turns = [...turns, { role: 'model', text: r.text }];
  } catch (e) { if (!alive() || e.name === 'AbortError') return; D.error = String(e.message || e); if (D.read && D.read.tries.length && !survey) { D.cut = true; const T = D.read.tries; T[T.length - 1].cut = true; } else D.read = null; } finally { thinking.stop(); if (alive()) { D.busy = false; D.ctrl = null; soudanDraw(); const b = soudanEl('soudan').querySelector('.sd-desk [data-first]'); if (b && !(D.error && survey)) b.focus({ preventScroll: true }); } }
}

/** take a line: one of those offered, or one's own */
function soudanTake(text, n = -1) {
  const D = soudan; if (n < 0) soudanLeave(); if (!soudanHold()) return; const p = soudanPart(D.id, D.path), was = p.text, now = soudanSwap(was, D.at, text, D.n), whole = D.at < 0; if (!text.trim() || now === was) { D.own = null; soudanDraw(); return; }
  const gold = soudanSave(D.id, D.path, now), step = { path: D.path, at: D.at, n: D.n, was, now }; D.steps.push(step); D.done = { ...step, gold }; soudanHalf.delete(soudanSpot(D)); D.n = whole ? 1 : Math.max(1, soudanLines(text.trim()).length); D.taken = n; D.own = null; D.marks = D.marks.filter(m => !(m.path === D.path && m.at === D.at)); if (D.turns.length) D.turns.push({ role: 'user', text: `I took this line: "${text.trim()}"` }, { role: 'model', text: '@@see\nGood.' });
  soudanGrip(); if (soudanInTown()) castlePlaySound('koto'); soudanDraw(); const on = soudanEl('soudan').querySelector('.sd-line.is-on'); if (on) on.classList.add('is-new');
}
function soudanUndo() {
  const D = soudan, d = D.steps.pop(); if (!d) return; const p = soudanPart(D.id, d.path); if (!p || p.text !== d.now) { D.path = d.path; D.hand = null; soudanHold(); return; }   // written over on another device: nothing is claimed
  soudanSave(D.id, d.path, d.was, true); soudanBack(d.path, d.at, d.n, d);
}
/** to an earlier wording of the whole part */
function soudanReturn(i) { const D = soudan, t = soudanEarlier(D.id, D.path)[i]; if (!t) return; const was = soudanPart(D.id, D.path).text; soudanSave(D.id, D.path, t.text, true); D.steps.push({ path: D.path, at: D.at, n: D.n, was, now: t.text }); soudanBack(D.path, D.at < 0 ? -1 : 0, 1, {}); }
function soudanBack(path, at, n, d) {
  const D = soudan; Object.assign(D, { path, at, n, done: { ...d, path, back: true }, taken: -1, own: null }); soudanGrip(); if (D.turns.length) D.turns.push({ role: 'user', text: `I have put it back. It says again: "${D.hand}"` }, { role: 'model', text: '@@see\nGood.' }); soudanDraw();
}

// ==================== ON THE SCREEN ====================
const soudanBtn = (act, text, { id = '', kind = '', more = '' } = {}) => `<button type="button" class="sd-btn ${kind}" data-sd="${act}"${id === '' ? '' : ` data-id="${escapeHtml(String(id))}"`} ${more}>${escapeHtml(text)}</button>`;
/** a part by its name: the parts of the introduction have names of their own */
const soudanName = p => p.own ? `<span data-raw>${escapeHtml(p.name)}</span>` : `<span>${escapeHtml(sd(p.name, p.n))}</span>`;
function soudanDraw() {
  const D = soudan, box = soudanEl('soudan').querySelector('.sd-in'), typing = document.activeElement && document.activeElement.dataset.keep, paper = box.querySelector('.sd-paper'), top = paper ? paper.scrollTop : 0;
  const s = D.id && getStoryById(D.id), names = [...state.stories.map(q => [q.id, `${q.num ? q.num + '　' : ''}${q.title}`]), ['', soudanJa() ? '自己紹介' : SOUDAN_EN.get('自己紹介')]];
  box.dataset.side = D.side; box.innerHTML = `<header class="sd-head"><h2 id="sd-na">${escapeHtml(sd(D.back ? '語りを待たせて、文を直す' : '文の相談所'))}</h2>
    <label class="sd-story"><span class="sd-out">${escapeHtml(sd('話をえらぶ'))}</span><select data-sd-story ${D.back ? 'disabled' : ''} data-raw>${names.map(([id, t]) => `<option value="${escapeHtml(id)}"${id === D.id ? ' selected' : ''}>${escapeHtml(t)}</option>`).join('')}</select></label>
    <button type="button" class="sd-btn sd-close${D.back && !D.busy && (D.done || !D.read) ? ' is-main' : ''}" data-sd="close">${escapeHtml(sd(D.back ? 'この行から、語りを続ける' : '閉じる'))}</button></header>
    <div class="sd-body"><div class="sd-paper" tabindex="-1">${soudanPaper(D)}</div><div class="sd-desk">${soudanDesk(D, s)}</div></div>`;
  box.querySelector('.sd-paper').scrollTop = top; if (D.by) box.querySelector('.sd-by').replaceWith(D.by); const t = typing && box.querySelector(`[data-keep="${typing}"]`); if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); }
}
function soudanPaper(D) {
  const P = soudanParts(D.id), sheets = Object.keys(SOUDAN_SHEETS).filter(k => P.some(p => p.sheet === k));
  return (sheets.length > 1 ? `<nav class="sd-sheets">${sheets.map(k => `<button type="button" data-sd="sheet" data-id="${k}" aria-pressed="${k === D.sheet}"><span>${escapeHtml(sd(SOUDAN_SHEETS[k]))}</span>${D.marks.some(m => P.find(p => p.path === m.path).sheet === k) ? '<i class="sd-dot"></i>' : ''}</button>`).join('')}</nav>` : '')
    + (D.marks.length ? `<p class="sd-shu">${escapeHtml(sd('朱の点が、直すとよい所'))}</p>` : '')
    + P.filter(p => p.sheet === D.sheet).map(p => {
      const L = soudanLines(p.text), here = p.path === D.path;
      return `${p.head ? `<h3 data-raw>${escapeHtml(p.head)}</h3>` : ''}<section class="sd-part"><h4>${soudanName(p)}${L.length > 1 ? `<button type="button" data-sd="line" data-path="${p.path}" data-at="-1" aria-pressed="${here && D.at < 0}">${escapeHtml(sd('ぜんぶまとめて直す'))}</button>` : ''}</h4>`
        + (L.length ? `<p lang="${p.lang}" data-raw>${L.map((l, i) => `<span role="button" tabindex="0" class="sd-line${here && (D.at < 0 || i >= D.at && i < D.at + D.n) ? ' is-on' : ''}${D.marks.some(m => m.path === p.path && m.at === i) ? ' is-shu' : ''}" data-sd="line" data-path="${p.path}" data-at="${i}">${escapeHtml(l.text)}</span>`).join(p.lang === 'ja' ? '' : ' ')}</p>` : `<p><button type="button" class="sd-none" data-sd="line" data-path="${p.path}" data-at="-1">${escapeHtml(sd('まだ無い。書き起こす'))}</button></p>`) + '</section>';
    }).join('');
}
function soudanDesk(D, s) {
  const busy = `<div class="sd-wait ai-md"></div><p class="sd-status"></p>${soudanBtn('stop', sd('やめる'))}`;
  if (!D.path || D.busy === 'survey') {
    const H = s && Array.isArray(s.practiceHistory) ? s.practiceHistory[s.practiceHistory.length - 1] : null, last = H && (H.nextAction || H.topFix);
    return `<div class="sd-first">${D.gone ? `<p class="sd-err" role="alert">${escapeHtml(sd('この文は、ほかの端末で書き直されている。もう一度、文を選ぶ'))}</p>` : ''}<h3>${escapeHtml(sd('引っかかる文を押す'))}</h3><p class="sd-small">${escapeHtml(sd('一文だけを取り出して、いっしょに直す。気に入るまで、何度でも頼める。'))}</p>${D.said ? `<p class="sd-see" data-raw>${escapeHtml(D.said)}</p>` : ''}${D.said && !D.marks.length && !D.busy ? `<p class="sd-small">${escapeHtml(sd('弱い所は、見つからなかった'))}</p>` : ''}${D.busy ? busy : soudanError(D) + (D.marks.length ? soudanBtn('mark', sd('次の弱い所へ'), { kind: 'is-main', more: 'data-first' }) : soudanBtn('survey', sd('どこが弱いか、見てもらう'), { kind: 'is-main', more: 'data-first' }))}${last && !D.said ? `<h4>${escapeHtml(sd('前の講評'))}</h4><p class="sd-see" data-raw>${escapeHtml(last)}</p>` : ''}</div>`;
  }
  const p = soudanPart(D.id, D.path), L = soudanLines(p.text), text = soudanHand(p.text, D.at, D.n), own = D.own !== null, chips = (T, act, on) => Object.entries(T).map(([k, [t]]) => `<button type="button" class="sd-chip" data-sd="${act}" data-id="${k}"${on ? ` aria-pressed="${on.has(k)}"` : ''}>${escapeHtml(sd(t))}</button>`).join('');
  const now = `<button type="button" class="sd-btn sd-back" data-sd="paper">${escapeHtml(sd('紙へ戻る'))}</button><h4>${soudanName(p)}${L.length > 1 || D.at < 0 ? `<small>${escapeHtml(D.at < 0 ? sd('ぜんぶ') : sd('{#0}文目', D.at + 1))}</small>` : ''}</h4>`
    + (own ? `<textarea class="sd-own" data-keep="own" rows="4" lang="${p.lang}" placeholder="${escapeHtml(sd('考えた案を、ここに書く'))}">${escapeHtml(D.own)}</textarea><div class="sd-row">${soudanBtn('mine', sd('この文にする'), { kind: 'is-main' })}${soudanBtn('ask', sd('この文を、見てもらう'))}${soudanBtn('own', sd('やめて戻る'))}</div>`
      : `${text ? `<p class="sd-now${text.length > 260 ? ' is-long' : ''}" lang="${p.lang}" data-raw>${escapeHtml(text)}</p>` : ''}<div class="sd-row">${text && p.lang === 'en' ? soudanBtn('hear', sd('声で聞く'), { id: 'now' }) : ''}${soudanBtn('own', sd('自分で直す'))}</div>`);
  const done = D.done ? `<p class="sd-done" role="status"><b>${escapeHtml(sd(D.done.back ? 'もとに戻した' : '直した'))}</b>${D.done.gold && !D.done.back ? `<span class="sd-kin">${escapeHtml(sd('金 +{0}', D.done.gold.toLocaleString('en-US')))}</span>` : ''}${D.steps.length && D.steps[D.steps.length - 1].path === D.path ? soudanBtn('undo', sd('もとに戻す')) : ''}${D.marks.length ? soudanBtn('mark', sd('次の弱い所へ')) : ''}</p>` : '';
  const old = own ? [] : soudanEarlier(D.id, D.path), mae = old.length ? `<details class="sd-mae"><summary>${escapeHtml(sd('前の文'))}</summary>${old.map((t, i) => `<section>${t.first ? `<h4>${escapeHtml(sd('はじめの文'))}</h4>` : ''}<p lang="${p.lang}" data-raw>${escapeHtml(t.text)}</p>${soudanBtn('mae', sd('この文に戻す'), { id: i })}</section>`).join('')}</details>` : '';
  const ask = own ? '' : `<h4>${escapeHtml(sd('どこが引っかかる？'))}</h4><div class="sd-chips">${chips(SOUDAN_WHY, 'why', D.why)}</div><div class="sd-row"><textarea data-keep="note" rows="${D.note.length > 60 ? 3 : 1}" placeholder="${escapeHtml(sd('ほかに気になること（書かなくてもよい）'))}">${escapeHtml(D.note)}</textarea>${soudanBtn('ask', sd('相談する'), { kind: 'is-main', more: 'data-first' })}</div>`;
  return now + done + mae + (D.busy ? busy + '<div class="sd-reply"></div>' : D.read ? `<div class="sd-reply">${soudanTries(D)}</div><div class="sd-by"></div>` : soudanError(D) + ask);
}
const soudanError = D => D.error ? `<p class="sd-err" role="alert"><b>${escapeHtml(sd('返事が届かなかった'))}</b><span data-raw>${escapeHtml(D.error)}</span></p><div class="sd-row">${soudanBtn('again', sd('もう一度頼む'))}</div>` : '';
/** the answer, as far as it has come */
function soudanTries(D) {
  const R = D.read, lang = soudanPart(D.id, D.path).lang, over = !D.busy;
  return (R.see ? `<h4>${escapeHtml(sd('見立て'))}</h4><p class="sd-see" data-raw>${escapeHtml(R.see)}</p>` : '')
    + (R.tries.length ? `<h4>${escapeHtml(sd('直し方'))}</h4><ol class="sd-tries">${R.tries.map((t, i) => `<li class="${D.taken === i ? 'is-taken' : ''}"><b data-raw>${escapeHtml(t.name)}</b><p class="sd-try" lang="${lang}" data-raw>${escapeHtml(t.text)}</p>${t.means ? `<p class="sd-means" data-raw>${escapeHtml(t.means)}</p>` : ''}${t.why ? `<p class="sd-small" data-raw>${escapeHtml(t.why)}</p>` : ''}${over && t.cut ? `<p class="sd-small">${escapeHtml(sd('この案は、途中まで'))}</p>` : over && t.text ? `<div class="sd-row">${D.taken === i ? `<span class="sd-taken">${escapeHtml(sd('これにした'))}</span>` : soudanBtn('take', sd('これにする'), { id: i, kind: D.taken < 0 && !i ? 'is-main' : '', more: i ? '' : 'data-first' })}${lang === 'en' ? soudanBtn('hear', sd('声で聞く'), { id: i }) : ''}</div>` : ''}</li>`).join('')}</ol>` : '')
    + (R.ask ? `<h4>${escapeHtml(sd('ひとつ、聞きたいこと'))}</h4><p class="sd-see" data-raw>${escapeHtml(R.ask)}</p>${over ? `<div class="sd-row"><textarea data-keep="answer" rows="1"></textarea>${soudanBtn('answer', sd('答える'))}</div>` : ''}` : '')
    + (over && D.cut ? `<p class="sd-err" role="alert"><b>${escapeHtml(sd('返事が途中で切れた'))}</b></p><div class="sd-row">${soudanBtn('again', sd('もう一度頼む'), { kind: R.tries.some(t => !t.cut) ? '' : 'is-main' })}</div>` : '')
    + (over ? `<div class="sd-chips">${Object.entries(SOUDAN_MORE).map(([k, [t]]) => `<button type="button" class="sd-chip" data-sd="more" data-id="${k}">${escapeHtml(sd(t))}</button>`).join('')}</div><div class="sd-row"><textarea data-keep="say" rows="1" placeholder="${escapeHtml(sd('ほかに頼むこと'))}"></textarea>${soudanBtn('say', sd('頼む'))}</div>` : '');
}
/** while it is being written only the answer is drawn again */
let soudanPaint = 0;
function soudanReply() {
  if (soudanPaint) return; soudanPaint = requestAnimationFrame(() => { soudanPaint = 0; const D = soudan, box = soudanEl('soudan').querySelector('.sd-reply'); if (!D || !D.read || !box || D.busy !== 'line') return; box.innerHTML = soudanTries(D); const w = soudanEl('soudan').querySelector('.sd-wait'); if (w) w.hidden = true; });
}

// ==================== WHAT ONE PRESSES ====================
function soudanPress(b) {
  const D = soudan, k = b.dataset.sd, id = b.dataset.id, field = n => { const t = soudanEl('soudan').querySelector(`[data-keep="${n}"]`); return t ? t.value.trim() : ''; };
  switch (k) {
    case 'close': soudanClose(); break;
    case 'sheet': D.sheet = id; soudanDraw(); soudanEl('soudan').querySelector('.sd-paper').scrollTop = 0; break;
    case 'line': soudanPick(b.dataset.path, Number(b.dataset.at)); break;
    case 'paper': D.side = 'paper'; soudanDraw(); break;
    case 'survey': D.path = ''; soudanAsk('', true); break;
    case 'mark': { const m = D.marks[0]; if (m) soudanPick(m.path, m.at); break; }
    case 'why': if (!D.why.delete(id)) D.why.add(id); b.setAttribute('aria-pressed', String(D.why.has(id))); break;
    case 'ask': D.own = D.own !== null && D.own.trim() ? D.own : null; soudanAsk(); break;
    case 'more': soudanAsk(SOUDAN_MORE[id][1] + ' Same form as before.'); break;
    case 'say': case 'answer': { const t = field(k === 'say' ? 'say' : 'answer'); if (t) soudanAsk((k === 'answer' ? `To your question: ${t}\nNow give me the lines again with that in them where it helps.` : t) + ' Same form as before.'); break; }
    case 'again': { const [say, survey, turns] = D.last; D.turns = turns; soudanAsk(say, survey); break; }
    case 'stop': if (D.ctrl) D.ctrl.abort(); D.busy = false; D.ctrl = null; D.read = null; soudanDraw(); break;
    case 'own': if (D.own !== null) { soudanLeave(); D.own = null; } else if (soudanHold()) D.own = soudanHalf.get(soudanSpot(D)) ?? D.hand; else break; soudanDraw(); { const t = soudanEl('soudan').querySelector('.sd-own'); if (t) t.focus(); } break;
    case 'mine': soudanTake(D.own || ''); break;
    case 'take': soudanTake(D.read.tries[Number(id)].text, Number(id)); break;
    case 'undo': soudanUndo(); break;
    case 'mae': soudanReturn(Number(id)); break;
    case 'hear': speakShortSnippet(id === 'now' ? soudanEl('soudan').querySelector('.sd-now').textContent : D.read.tries[Number(id)].text); break;
  }
}
/** While the desk is open nothing behind it hears a key. Enter asks, 1 to 3 take a line, Escape closes one thing at a time */
function soudanKey(e) {
  const D = soudan; if (!D) return; const t = e.target, typing = /^(TEXTAREA|SELECT|INPUT)$/.test(t.tagName), box = soudanEl('soudan'), inside = box.contains(t); e.stopImmediatePropagation(); if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'Escape') { e.preventDefault(); if (typing && t.tagName === 'TEXTAREA' && t.value && t.dataset.keep !== 'own') t.blur(); else if (D.own !== null) { soudanLeave(); D.own = null; soudanDraw(); } else soudanClose(); return; }
  if (e.key === 'Tab') { const L = [...box.querySelectorAll('button:not(:disabled), select:not(:disabled), summary, textarea, [tabindex="0"]')].filter(q => q.offsetParent), i = L.indexOf(t), to = e.shiftKey ? i - 1 : i + 1; if (!inside || to < 0 || to >= L.length) { e.preventDefault(); const q = L[e.shiftKey ? L.length - 1 : 0]; if (q) q.focus(); } return; }
  if (!inside) { if (!e.metaKey && !e.ctrlKey) e.preventDefault(); return; } const go = { note: 'ask', answer: 'answer', say: 'say' }[t.dataset.keep];
  if (e.key === 'Enter' && go && !e.shiftKey) { e.preventDefault(); const b = box.querySelector(`.sd-btn[data-sd="${go}"]`); if (b && !e.repeat) soudanPress(b); return; }
  if (e.key === 'Enter' && t.dataset.keep === 'own' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); soudanPress(box.querySelector('[data-sd="mine"]')); return; }
  if ((e.key === 'Enter' || e.key === ' ') && t.getAttribute('role') === 'button') { e.preventDefault(); if (!e.repeat) soudanPress(t); return; }
  if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat && /^[1-9]$/.test(e.key)) { const b = box.querySelector(`[data-sd="take"][data-id="${Number(e.key) - 1}"]`); if (b) { e.preventDefault(); soudanPress(b); } }
}
window.addEventListener('keydown', soudanKey, true);
{
  const box = soudanEl('soudan');
  box.addEventListener('click', e => { const b = e.target.closest('[data-sd]'); e.stopPropagation(); if (b && soudan) soudanPress(b); });
  box.addEventListener('input', e => { const k = e.target.dataset.keep; if (!soudan || !k) return; if (k === 'own') soudan.own = e.target.value; if (k === 'note') soudan.note = e.target.value; });
  box.addEventListener('change', e => { if (soudan && e.target.matches('[data-sd-story]')) soudanOpen({ story: e.target.value }); });
  for (const t of ['pointerdown', 'pointerup', 'pointermove', 'pointerover', 'wheel', 'contextmenu']) box.addEventListener(t, e => e.stopPropagation(), { passive: true });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-soudan]'); if (!b) return; if (b.dataset.soudan === 'pause') { soudanPause(); return; }
    if (state.drawerStoryId && state.drawerTab === 'edit' && drawerEditDirty) commitDrawerEditForm(); soudanOpen(b.dataset.soudan === 'tmay' ? { story: '' } : {});   // what is being written in the editor is kept first
  });
}
/** the buttons elsewhere that lead here */
const soudanLabels = () => { for (const b of document.querySelectorAll('[data-soudan-label]')) b.textContent = aiSays('Polish', '文を直す'); };
SB.registerFeature({
  onUnlock: soudanLabels,
  onLockPre() { soudanClose(true); },
  onLockDomClear() { soudanEl('soudan').querySelector('.sd-in').innerHTML = ''; state.kept = {}; soudanHalf.clear(); },
  onLangChange() { soudanLabels(); if (soudan) soudanDraw(); },
  onDataSynced() {
    const D = soudan; if (!D) return; if (D.id && !getStoryById(D.id)) { soudanClose(true); if (D.back) D.back.go('', -1); return; }   // the story is gone: an answer that waits goes on all the same
    if ((!D.path || soudanHold()) && !D.busy && D.own === null) soudanDraw();
  }
});
