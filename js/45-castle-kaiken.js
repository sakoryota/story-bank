// Module 45: The meeting. Nobody is asked one thing in an interview and then goes home: one says who one is, answers several questions in a row, and is asked at the end whether one has any.
// An envoy from across the sea hears all of that in the main street, among the people of the town, and writes of it to his king. Each story is told, scored, judged and paid as anywhere else in the town (js/39). What is here is what lies between them.

/** asks: how many questions. self: while one speaks of oneself, the seconds of voice that fill the line, at least and at most, and without a text; the part of them that will do; the silence that ends it. come: seconds after which one more stops to listen. gives: what the letter brings when every question has been answered. days: how far away the real interview may be, to choose from */
const CASTLE_KAIKEN = { who: 'shisetsu', asks: 3, self: { need: [30, 80], free: 45, part: .8, least: .35, rest: 3.2 }, come: [12, 35, 60], gives: { fame: 3, growth: 9 }, days: [3, 7, 14, 30], q: 'Tell me about yourself.' };

/** The meeting that is going on, castleView.kaiken. L: the questions; i: the one that is asked, -1 before the first; told: what has been answered, by question: { t: the story, secs, key, ts, voice }; self: seconds one has spoken of oneself; K: who listens meanwhile (castleMimi, js/39); gold: what all of it has brought; got: what else; calls: how many have stopped to listen; sent: the letter is written, line: what he says with it, rows: its lines as they stand on the page; read: the answer whose judgement is open */
const castleKaikenNew = (ct, got = [], past = []) => ({ L: castleKaikenAsks(ct, past), i: -1, told: [], self: 0, K: null, gold: 0, got: [...got], calls: 0, sent: false, line: '', rows: '', read: null });

/** The questions. Each is about another story and, as far as there are any, about another principle. What is due or was never told comes first, as everywhere (js/17). past: the stories he has heard already */
function castleKaikenAsks(ct, past = []) {
  const L = [], all = (state.stories || []).filter(s => s && s.id && s.title), no = new Set(), P = s => castlePromptsFor(s.id).filter(p => !L.some(q => q.id === p.id)), other = s => P(s).filter(p => !L.some(q => q.lp === p.lp));
  while (L.length < CASTLE_KAIKEN.asks) {
    const left = all.filter(s => !no.has(s.id)), fresh = left.filter(s => !past.includes(s.id)), s = castleStoryToTell(ct, [fresh.filter(q => other(q).length), fresh, left].find(q => q.length) || [], state.mastery); if (!s) break; no.add(s.id);
    const from = other(s).length ? other(s) : P(s), p = from[Math.floor(Math.random() * from.length)]; if (p) L.push({ id: p.id, q: p.q, lp: p.lp, storyId: s.id, title: s.title });
  }
  return L;
}
/** there is a town to walk in, and somebody with a story in it. Without either, the live interview of the practice screen is what there is */
const castleKaikenCan = () => Boolean(castleView.on && castleView.world && !castleView.michi && typeof BLIND_PROMPTS !== 'undefined' && BLIND_PROMPTS.length && (state.stories || []).some(s => s && s.id && s.title));
const castleKaikenOut = () => { state.practiceMode = 'mock'; switchView('practice'); };

// ==================== GOING THERE ====================
/** Out of the dark one stands before him. step: where it begins; got: what has come of it already when it was he who had asked for the meeting */
async function castleKaikenGo(step = '', got = null) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!castleKaikenCan() || state.view !== 'castle' || V.fading || V.replay || V.skip) return false; if (V.talk) castleTalkEnd(); castleClosePanel(true); castleMapClose(true);
  if (!got && ct.visitor && ct.visitor.id === CASTLE_KAIKEN.who) got = answerCastleVisitor(ct, 0).got; const M = V.kaiken = castleKaikenNew(ct, got || []), C = castleCallersAt(w, CASTLE_KAIKEN.who); castleSave();
  const there = await castleJump([...C.at, C.yaw], { dark: () => castleCallers(w, true) }); if (there) await castleWait(620); if (V.kaiken !== M) return false; if (!there || !w.walk || V.talk) { V.kaiken = null; return false; } castleTalkTo((V.callers || C).folk[0], 'kai:' + step); return true;
}
/** it is over, whichever way */
function castleKaikenEnd() { const V = castleView, M = V.kaiken; if (!M) return; if (M.K) castleMimiShut(M.K); castleKaikenShut(M); V.kaiken = null; }

// ==================== WHAT HE SAYS ====================
/** a line of his, and not the one he said last time */
const castleKaikenSaid = key => { const ct = ensureCastleTownState(), L = castleLines('kaiken.' + key); return L[((ct.met.kaiken || 0) + Math.floor(castleHash(key) * L.length)) % L.length] || ''; };
const castleKaikenQ = (q, me = '') => `<blockquote class="ct-chat-q${me}" lang="en" data-raw>${escapeHtml(q)}</blockquote>`, castleKaikenNote = t => `<p class="ct-toi-note">${t}</p>`;
/** how long it is until the real interview, as it is said everywhere */
const castleKaikenLeft = d => d ? `本番まで、あと${d}日` : 'きょうが、本番の日';

function castleKaikenHello() {
  const ct = ensureCastleTownState(), M = castleView.kaiken, d = castleHonban(ct);
  castleChat(d === 0 ? castleKaikenSaid('kyou') : castleKaikenSaid(ct.met.kaiken ? 'mata' : 'mae'), [['kai:jiko', '会見をはじめる', 'is-main'], ['kai:hi', d < 0 ? '本番の日を決めておく' : '本番の日を変える'], ['kai:soto', '町を出て、AIの面接官と話す'], ['bye', 'またの機会に']], castleKaikenNote(`自己紹介と、問いが${M.L.length}つ。途中でやめてもよい`) + (d < 0 ? '' : castleKaikenNote(castleKaikenLeft(d))));
}
/** The day of the real interview. From then on the town counts the days, and whatever has never been told comes first as soon as they are few (castleHurry, js/17). how: so many days from now, '+' or '-' one of them, or 'none' */
function castleKaikenDay(how) {
  const ct = ensureCastleTownState(), now = castleHonban(ct); if (how !== undefined) { castleSetHonban(ct, how === 'none' ? -1 : how === '+' ? Math.max(0, now) + 1 : how === '-' ? Math.max(0, now - 1) : Number(how)); castleSave(); renderCastleHud(); } const d = castleHonban(ct), n = ct.honban && ct.honban.d;
  if (d < 0) { castleChat(castleKaikenSaid(how === 'none' ? 'hi.nashi' : 'hi'), [...CASTLE_KAIKEN.days.map((q, i) => ['kai:hi:' + q, `${q}日あと`, i === 1 ? 'is-main' : '']), ['kai:mae', 'まだ決まっていない']]); return; }
  castleChat(castleKaikenSaid(d ? 'hi.kimari' : 'kyou'), [['kai:mae', 'これでよい', 'is-main'], ...(d ? [['kai:hi:-', '1日早く']] : []), ['kai:hi:+', '1日遅く'], ['kai:hi:none', '日を取り消す']], `<p class="ct-kai-hi"><b>${Math.floor(n / 100) % 100}月${n % 100}日</b><span>${castleKaikenLeft(d)}</span></p>`);
}

// ==================== WHO ONE IS ====================
/** one's own words for it, as they stand on the practice screen, and how long each part of them takes to say */
const castleKaikenSelf = () => ((state.tmay || {})[state.tmayVersion] || []).filter(b => b && String(b.text || '').trim()).map(b => { const text = String(b.text).trim(); return { tag: String(b.tag || '').trim() || castleShort(text, 28), text, secs: Math.max(3, text.split(/\s+/).length / PROMPTER.words) }; });
/** the part one has come to, reckoned in seconds of voice from the last one that is known for certain (K.from) */
function castleKaikenAt(K) { let [i, from] = K.from, left = K.spoken - from; while (i < K.B.length - 1 && left >= K.B[i].secs * PROMPTER.near) left -= K.B[i++].secs; return i; }
function castleKaikenJiko() {
  const { talk: T, kaiken: M } = castleView, B = castleKaikenSelf(), { need: [low, high], free, part, least, rest } = CASTLE_KAIKEN.self; M.K = { B, from: [0, 0], here: 0, need: B.length ? Math.max(low, Math.min(high, B.reduce((a, b) => a + b.secs, 0) * part)) : free, least, rest, hide: true, step: 'mae', spoken: 0 }; castleKaikenDraw(castleKaikenSaid('jiko')); castleSpeakEnglish(CASTLE_KAIKEN.q, T.q.m, T.q.seed);
}
/** The parts of it by name, and the words of the one that has been reached once somebody asks for them or falls silent */
function castleKaikenDraw(line = '') {
  const { talk: T, kaiken: M } = castleView, K = M && M.K; if (!T || !K) return; const on = K.step === 'kiku', e = escapeHtml, B = K.B, see = !B.length ? [] : K.hide ? [['kai:miru', on ? '文を出す' : '自分の文を見る']] : on && K.here < B.length - 1 ? [['kai:miru', '次のくだりへ']] : [];
  const body = castleKaikenQ(CASTLE_KAIKEN.q) + (B.length ? `<ol class="ct-toi-list ct-kai-hone">${B.map((b, i) => `<li${on && i === K.here ? ' class="is-now"' : ''}><div><b data-raw>${e(b.tag)}</b>${K.hide || on && i !== K.here ? '' : castleToiText(e(b.text), 'is-koe is-naga')}</div></li>`).join('')}</ol>` : castleKaikenNote('名、いまの役目、いちばんの働き、これからしたいこと。この順に、ひとことずつ')) + (K.err ? castleKaikenNote('声が届いていない。刻だけ計る') : '');
  if (on) castleSpeech(castleEl('castle-chat'), { who: T.who.name, rank: T.who.rank, body, foot: castleMimiHtml(K), picks: [['kai:ieta', '言いおえた', 'is-main'], ...see, ['kai:yame', 'やめる']] });
  else castleChat(line, [['kai:koe', '声に出して答える', 'is-main'], ...see, ...(B.length && !K.hide ? [['kai:naosu', '自己紹介の文を直す']] : []), ['kai:tobasu', '自己紹介はとばす'], ['bye', 'またの機会に']], body);
}
/** once a picture while one speaks of oneself: he nods now and then, people stop, and the part one has reached is the one in sight */
function castleKaikenFrame(w) {
  const M = castleView.kaiken, K = M.K; if (!K) return; if (K.mend && !soudan) { K.mend = false; K.B = castleKaikenSelf(); castleKaikenDraw(); } if (K.step !== 'kiku') return; w.poke(.3);
  const done = castleMimiFrame(K); if (K.spoken > (K.bow ||= 6)) { K.bow = K.spoken + 7 + 6 * Math.random(); w.nod(.1); } while (M.calls < CASTLE_KAIKEN.come.length && K.spoken >= CASTLE_KAIKEN.come[M.calls]) { M.calls++; w.hearers.call(); }
  if (done) { castleKaikenStep('ieta'); return; } const i = K.B.length ? castleKaikenAt(K) : 0; if (i !== K.here) { K.here = i; castleKaikenDraw(); }
}

// ==================== THE QUESTIONS ====================
/** The next question, or the last words when there is none. line: what he says to what came before, if anything */
function castleKaikenNext(line = '') {
  const { talk: T, kaiken: M } = castleView, n = M.L.length, q = M.L[++M.i]; M.K = null; if (!q) { castleKaikenLast(); return; }
  T.ask = { ...q }; T.own = false; castleKataAsk(line || castleKaikenSaid(M.i && M.i === n - 1 ? 'toi.owari' : M.i ? 'toi' : 'toi.hajime'));
}
/** which question it is, over the question */
const castleKaikenMark = () => { const M = castleView.kaiken; return M ? `<small class="ct-toi-mark ct-kai-toi">問い　${M.i + 1}／${M.L.length}</small>` : ''; };
const castleKaikenOn = () => { const M = castleView.kaiken; return ['kai:tsugi', M.i < M.L.length - 1 ? '次の問いへ' : '最後の挨拶へ']; };
/** what can be done before a story, and once it has been told and judged */
const castleKaikenAsk = own => { const M = castleView.kaiken; return [['tell', '語りはじめる', 'is-main'], own ? ['naosu', '先に、文を直す'] : ['hint', 'どの話が合うか聞く'], M.told[M.i] ? castleKaikenOn() : ['kai:tobasu', 'この問いはとばす'], ['kai:koko', 'ここまでにする']]; };
const castleKaikenPicks = (K, ct) => [[...castleKaikenOn(), 'is-main'], ...(K.rated > 0 && !K.asked && castleOiOf(ct, K.q.storyId) ? [['oi:mae', '聞き返しに答える']] : []), ['kurikaesu', 'もう一度語る'], ['naosu', 'いまの話の文を直す'], ['kai:koko', 'ここまでにする']];
/** An answer is over: what will stand in the letter. Whoever tells the same one again is remembered for the later one */
function castleKaikenKeep(K) { const M = castleView.kaiken; M.gold += K.pay.reduce((a, p) => a + p.gold, 0); if (M.i >= 0 && K.thanks) M.told[M.i] = { t: K.q.title, secs: K.secs, key: K.key, ts: K.ended, voice: K.voice }; }
/** Every interview ends with this question, and there is a better answer than none. a: the one that was chosen */
function castleKaikenLast(a) {
  const { talk: T, kaiken: M } = castleView, ct = ensureCastleTownState(), c = CASTLE_CHATS.find(q => /questions for me/.test(q.q)), p = c.picks[Number(a)];
  if (a !== undefined && p) { castlePlaySound(a === '0' ? 'koto' : 'suzu'); castleChat('', [['kai:fumi', M.self || M.told.some(Boolean) ? '書状を読んでもらう' : '失礼する', 'is-main']], castleKaikenQ(p[0], ' is-me') + `<p class="ct-chat-ja">${escapeHtml(p[1])}</p>`); castleSpeakEnglish(p[0], 'p_tono', .3); return; }
  castleChat(castleKaikenSaid('saigo'), c.picks.map((q, i) => [q, i]).sort((x, y) => castleHash(x[0][0] + ct.steps) - castleHash(y[0][0] + ct.steps)).map(([q, i]) => ['kai:kotae:' + i, q[0], 'is-en']), castleKaikenQ(c.q) + `<p class="ct-chat-ja is-yaku" data-raw>${escapeHtml(c.ja)}</p>`); castleSpeakEnglish(c.q, T.q.m, T.q.seed);
}

// ==================== THE LETTER ====================
/** the judgement of an answer, once it has come */
const castleKaikenGot = r => { const s = speechCoach.lastResultByKey[r.key]; return s && s.ts >= r.ts - 4000 && s.evalData ? s : null; };
/** who was asked what, for how long it was answered, and what was made of it: the points, and the one thing to try next */
function castleKaikenRows(M) {
  const e = escapeHtml, time = s => { s = Math.round(s); return `<span data-raw>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</span>`; };
  return (M.self ? `<li><b>自己紹介</b>${time(M.self)}</li>` : '') + M.told.map((r, i) => {
    const s = castleKaikenGot(r), d = s && s.evalData, next = d && (d.nextAction || d.summaryJa), wait = r.voice && !s && (speechCoach.evaluatingByKey[r.key] || typeof takesFor === 'function' && takesFor(r.key).length);
    return `<li><b data-raw>${e(r.t)}</b>${time(r.secs)}${d ? `<em>${Math.round(d.totalScore || 0)}点</em>` : ''}${next ? `<p data-raw>${e(next)}</p>` : ''}${d ? `<button type="button" class="ct-kata-btn" data-act="say" data-id="kai:yomu:${i}">講評を読む</button>` : wait ? '<small>講評を待つ</small>' : ''}</li>`;
  }).filter(Boolean).join('');
}
const castleKaikenSum = M => [...(M.gold ? [`金 +${castleNum(M.gold)}`] : []), ...M.got].map(t => `<i>${escapeHtml(t)}</i>`).join('');
/** The letter is written once, and brings its thanks then. Afterwards it can be read again */
function castleKaikenFumi() {
  const V = castleView, M = V.kaiken, T = V.talk, ct = ensureCastleTownState(), n = M.told.filter(Boolean).length, all = n > 0 && n === M.L.length; castleKaikenShut(M); M.K = null; if (!n && !M.self) { castleTalkStep('bye'); return; }
  if (!M.sent) {
    M.sent = true; M.line = castleKaikenSaid(all ? 'fumi' : 'fumi.nakaba'); if (n) { const { fame, growth } = CASTLE_KAIKEN.gives; M.got.push(castleBoon(ct, 'meisei', all ? Math.min(fame, n) : 1), '家が増える'); ct.growth += Math.round(growth * n / CASTLE_KAIKEN.asks); ct.met.kaiken = (ct.met.kaiken || 0) + 1; ct.met[CASTLE_KAIKEN.who] = ct.steps; castleNote(ct, 'visitor', `南蛮の使節との会見で、${n}つの話をつづけて語った`); T.kata = true; }
    castlePlaySound(all ? 'dekita' : 'koto'); if (V.world.hearers.on.length) castlePlaySound('kassai', { soft: 1 }); V.world.nod(.35); V.world.speak(performance.now() + 2600); castleSave(); renderCastleHud(); castleAloud(M.line, T.q.m, T.q.seed);
  }
  const d = castleHonban(ct); castleSpeech(castleEl('castle-chat'), { who: T.who.name, rank: T.who.rank, lines: [M.line], body: `<section class="ct-kai-fumi"><header><h4>王への書状</h4>${d < 0 ? '' : `<small>${castleKaikenLeft(d)}</small>`}</header><ol id="ct-kai-l">${M.rows = castleKaikenRows(M)}</ol><p>${castleLines(all ? 'kaiken.bun' : 'kaiken.bun.nakaba')[0]}</p></section><p class="ct-got" id="ct-kai-k">${castleKaikenSum(M)}</p>`, picks: [['bye', '使節を見送る', 'is-main'], ['kai:mou', 'べつの問いで、もう一度'], ['kai:hi', d < 0 ? '本番の日を決めておく' : '本番の日を変える']] });
}
/** the whole judgement of one answer: the page of js/39, whose buttons ask M.read which one it is */
function castleKaikenYomu(i) { const { talk: T, kaiken: M } = castleView, r = M.told[i], s = r && castleKaikenGot(r); if (!s) return; M.read = { key: r.key, step: 'ato' }; castleSpeech(castleEl('castle-chat'), { who: T.who.name, rank: T.who.rank, body: `<p class="ct-kata-t"><small>語った話</small><b data-raw>${escapeHtml(r.t)}</b></p><div class="ct-kata-ato" id="ct-kata-ato">${castleKataScore(s)}</div>`, picks: [['kai:fumi', '書状に戻る', 'is-main']] }); }
function castleKaikenShut(M) { if (M.read && M.read.sound) M.read.sound.pause(); M.read = null; }
/** A judgement has come in while nobody is telling a story, and gold with it, or not. It goes into the letter that is being read */
function castleKaikenLate(gold = 0) {
  const M = castleView.kaiken; if (!M) return; if (gold) { M.gold += gold; renderCastleHud(); } const L = castleEl('ct-kai-l'), sum = castleEl('ct-kai-k'), rows = L && M.sent ? castleKaikenRows(M) : ''; if (!rows) return; if (gold && sum) sum.innerHTML = castleKaikenSum(M); if (M.rows !== rows) { M.rows = rows; L.innerHTML = rows; castlePlaySound('suzu'); castleMoreSoon(); }
}

// ==================== A BUTTON OF IT ====================
function castleKaikenStep(id = '') {
  const V = castleView, T = V.talk; if (!T) return; const M = V.kaiken ||= castleKaikenNew(ensureCastleTownState()), K = M.K, [k, a] = id.split(':');
  switch (k) {
    case 'hi': castleKaikenDay(a); return;
    case 'soto': castleTalkEnd(); castleKaikenOut(); return;
    case 'jiko': castleKaikenJiko(); return;
    case 'naosu': K.mend = true; soudanOpen({ story: '' }); return;
    case 'miru': if (K.hide) K.hide = false; else { K.from = [Math.min(K.B.length - 1, K.here + 1), K.spoken]; K.here = K.from[0]; } castleKaikenDraw(); return;
    case 'koe': Object.assign(K, { from: [0, 0], here: 0, bow: 0 }); V.world.attend(true); castleMimi(K, () => V.kaiken === M && M.K === K, castleKaikenDraw); return;
    case 'yame': castleMimiShut(K); V.world.attend(false); castleKaikenDraw(); return;
    case 'ieta': { const secs = castleMimiDone(K); if (!secs) return; M.self = secs; M.gold += castleMimiPay(secs, '自己紹介'); V.world.attend(false); V.world.nod(.35); castleKaikenNext(castleKaikenSaid('jiko.ato')); return; }
    case 'tobasu': case 'tsugi': castleKaikenNext(); return;
    case 'kotae': castleKaikenLast(a); return;
    case 'koko': case 'fumi': castleKaikenFumi(); return;
    case 'yomu': castleKaikenYomu(Number(a)); return;
    case 'mou': V.kaiken = { ...castleKaikenNew(ensureCastleTownState(), [], M.L.map(q => q.storyId)), calls: M.calls }; castleKaikenNext(); return;
    default: if (M.sent) castleKaikenFumi(); else castleKaikenHello();
  }
}
/** Escape stops what is going on and nothing more: first the listening, then the meeting, and what has been told until then is still written down. Gives false when there is nothing left to stop */
function castleKaikenEsc() { const M = castleView.kaiken, K = M && M.K; if (!M) return false; if (K && K.step === 'kiku') castleKaikenStep('yame'); else if (M.read || !M.sent && (M.self || M.told.some(Boolean))) castleKaikenStep('fumi'); else return false; return true; }

// ==================== THE WORDS ====================
const CASTLE_KAIKEN_TEXT = `
[ask.street.vshisetsu]
わたしの国では、人を知りたいとき、まずこう問います。 | Where I come from, this is what we ask when we want to know a person.
[thanks.street.vshisetsu]
いまのお話、ひとつのこらず書きとめました。 | I have written down every word of that.
場面が、目に浮かびました。王も、きっと身を乗りだすでしょう。 | I could see it all before me. My king will lean forward in his chair.
よく分かりました。殿が、ご自分で決めて動かれたのですね。 | I understand. So it was you who decided, my lord, and you who acted.
このお話だけでも、海をこえてきた甲斐がありました。 | That story alone was worth crossing the sea for.
[bye.vshisetsu]
よい風を待って、また参ります。 | I will wait for a good wind, and come again.
[koi.ato.vshisetsu]
潮を待っています。この町は、何度歩いても、あたらしい。 | I am waiting for the tide. However often I walk through this town, there is always something new.
[kaiken.mae]
殿のことを、王に書き送る役目です。町の人のいる、ここでうかがいたい。 | I am to write to my king about you, my lord, and I would like to hear you here, among your people.
[kaiken.mata]
またお会いできて、うれしい。べつの問いを、持ってきました。 | It is good to see you again. I have brought other questions with me.
前の書状は、王がとても喜びました。つづきを、と申しております。 | My last letter pleased the king very much. He wishes to hear more.
[kaiken.kyou]
きょうが、その日ですね。殿の声は、もう道を知っています。 | So today is the day. Your voice already knows the way.
[kaiken.jiko]
まず、殿ご自身のことから。 | First, please tell me about yourself, my lord.
はじめに、殿がどんな方なのかを。 | To begin with, I would like to know who you are.
[kaiken.jiko.ato]
なるほど。町の人が、殿を慕うわけです。 | I see. No wonder your people are so fond of you.
よく分かりました。もう、殿の顔が忘れられません。 | Now I know who you are. I shall not forget your face.
[kaiken.toi.hajime]
では、一つ目の問いです。 | Now, my first question.
[kaiken.toi]
つぎの問いに、うつりましょう。 | Let us go on to the next question.
[kaiken.toi.owari]
これが、わたしの最後の問いです。 | This is my last question.
[kaiken.saigo]
わたしの問いは、これで全部です。こんどは、殿からどうぞ。 | That is all I wanted to ask. Now it is your turn, my lord.
[kaiken.fumi]
書状ができました。読んで差しあげましょう。 | The letter is ready. Let me read it to you.
[kaiken.fumi.nakaba]
では、うかがった所までを、書状にしました。 | Then I have put down what I have heard so far.
[kaiken.bun]
殿は、どの問いにもつづけて答えた。聞いていた者は、だれも立ち去らなかった。 | The lord answered every question, one after another, and nobody who was listening walked away.
[kaiken.bun.nakaba]
殿の言葉は、たしかであった。のこりの問いは、つぎの船で。 | The lord spoke with a steady voice. The other questions will have to wait for the next ship.
[kaiken.hi]
大切な面接の日は、もうお決まりですか。 | Has the day of your interview been set?
[kaiken.hi.kimari]
では、その日までに、どの話も一度は声に出しておきましょう。 | Then let us see to it that every story has been spoken aloud at least once by then.
[kaiken.hi.nashi]
日が決まったら、いつでもどうぞ。 | Once the day is set, tell me whenever you like.
`;
CASTLE_BOOKS.push(CASTLE_KAIKEN_TEXT);
