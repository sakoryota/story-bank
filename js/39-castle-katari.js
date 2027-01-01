// Module 39: A story told in the town. Whoever asked for it stands before one, listens, nods, and says what they made of it; passers-by stop to hear it, and when one goes on the town grows before one's eyes.
// The practice stays where it was: the question, the recording, the prompter, the score and the pay belong to js/04, 05, 06 and 32. This is its other face, so that nobody has to leave the town to speak.

/** While somebody tells a story:
 *  { q: { id, q, lp, storyId, title },  what is asked, and the story that answers it
 *    step: 'katari' while one speaks, 'ato' afterwards,
 *    key: where js/04 keeps what belongs to this story ('drill:<story>'), voice: recorded, or only timed,
 *    began: when the words began (performance.now), 0 until then; ended: when they ended (Date.now), secs: how long they were,
 *    err: why it cannot be recorded, pay: [{ gold, lines, aside }] what it has brought, thanks: what they said, rated: 0 1 2 once one has judged oneself, or null,
 *    and what moves from frame to frame: level, run, calls, ink, sec, face, line } */
const CASTLE_KATA = {
  /** the three parts of an answer: their name, and what belongs in them. How long each is comes from js/32, as on the practice screen */
  parts: [['場面', 'いつ、どこで、何を任されたか'], ['したこと', '自分がどう決め、どう動いたか'], ['結び', '数で締め、学びをひとこと']],
  /** the line of the voice: two minutes of it take this much of the width, and what is beyond them the rest */
  two: .88,
  /** seconds after which one more stops to listen; seconds in which a key that begins does not also end */
  come: [20, 45, 70, 95], hold: 2,
  /** the marks of a score, and their name */
  axes: [['lpAlignment', '問いに合っているか'], ['starStructure', '話の骨組み'], ['pronunciationFluency', '発音となめらかさ'], ['pacingTiming', '間と長さ'], ['impactSpecificity', '数と具体']],
  /** how one judges one's own telling: the same three marks as on the practice screen */
  rate: ['もう一度', 'まずまず', '身についた'],
  /** the boards of the theatre, measured from the middle of its floor: where one stands, what one looks at, and how wide */
  stage: { eye: [0, 2.8, -3.1], at: [0, -.35, 3.0], fov: 48 }
};
const castleTelling = () => Boolean(castleView.kata);
/** when each part of an answer ends, in seconds */
function castleKataEnds() { let t = 0; return ['st', 'action', 'result'].map(k => t += PROMPTER_PARTS[k][1]); }
/** how long one has been speaking */
function castleKataTime(K) { return K.step === 'ato' ? K.secs : !K.began ? 0 : K.voice ? Math.max(0, (Date.now() - speechCoach.startMs) / 1000) : state.pacerElapsed; }

// ==================== BEFORE THE FIRST WORD ====================
/** They ask in English, and one sees everything that can be set before speaking. line: what they say, body: what belongs over the question */
function castleKataAsk(line, body = '') {
  const T = castleView.talk, q = T && T.ask; if (!q) return; castleChat(line, castleYoOf(T.who) ? [['tell', '太刀をとって、語る', 'is-main'], ['yo:hoka', 'ほかの話にする'], ['bye', 'いまは退く']] : [['tell', '語りはじめる', 'is-main'], ...(T.own ? [] : [['hint', '合う話を教えてもらう']]), [castleKataStay(T.who) ? 'top' : 'bye', 'またの機会に']], body + castleKataQ(q, T.own) + castleKataSets()); castleSpeakEnglish(q.q, T.q.m, T.q.seed);
}
/** somebody of the town has other things to talk about. A visitor came for the story, and a full house for nothing else */
const castleKataStay = who => !/^(guest|stage|yokai)$/.test(who.role);
/** the story a visitor was promised, as the question that asks for it */
function castleKataWish(who, ct) { const W = ct.wish, s = who.role === 'guest' && W && 'v' + W.from === who.id && (state.stories || []).find(q => q && q.id === W.storyId), p = s && castlePromptFor(s.id); return p ? { id: p.id, q: p.q, lp: p.lp, storyId: s.id, title: s.title } : null; }
/** the question, and under it the story that answers it once one knows which */
const castleKataQ = (q, own) => `<blockquote class="ct-chat-q" lang="en" data-raw>${escapeHtml(q.q)}</blockquote>${own ? `<p class="ct-kata-t"><small>語る話</small><b data-raw>${escapeHtml(q.title)}</b></p>` : ''}`;
/** what helps while one speaks, and whether one is recorded */
function castleKataSets() { const aid = DRILL_AIDS[state.drillAid], b = (id, t, v) => `<button type="button" data-act="kata" data-id="${id}"><small>${t}</small><b>${v}</b></button>`; return `<div class="ct-kata-set">${b('aid', '話す間の助け', aid.ja)}${b('mic', '声', state.drillMicOn ? '録って、講評を受ける' : '録らずに、刻だけ計る')}</div>`; }
function castleKataSet(k) {
  if (k === 'aid') { const L = Object.keys(DRILL_AIDS); setDrillAid(L[(L.indexOf(state.drillAid) + 1) % L.length]); } else { state.drillMicOn = !state.drillMicOn; savePersisted({ skipCloudSync: true }); }
  const el = castleEl('castle-chat').querySelector('.ct-kata-set'); if (!el) return; const at = document.activeElement, id = at && el.contains(at) ? at.dataset.id : ''; el.outerHTML = castleKataSets(); const b = id && castleEl('castle-chat').querySelector(`.ct-kata-set [data-id="${id}"]`); if (b) b.focus();
}

// ==================== TELLING IT ====================
/** The question has been asked: the story begins. Everything that belongs to a practice is set up first, then the town falls silent, and only then does the microphone open */
async function castleKataBegin() {
  const V = castleView, T = V.talk, w = V.world, q = T && T.ask; if (!q || V.kata || !w) return; const p = castleDrillSet(q.storyId, q.id); if (!p) { castleTalkEnd(); startCastlePractice(q.storyId); return; } Object.assign(q, { id: p.id, q: p.q, lp: p.lp }); const foe = castleYoOf(T.who); if (!foe) castleAsked(T, q);
  const K = V.kata = { q, foe, step: 'katari', key: 'drill:' + q.storyId, voice: Boolean(state.drillMicOn), began: 0, ended: 0, secs: 0, err: '', pay: [], thanks: '', rated: null, level: 0, run: 0, calls: 0, ink: [], sec: -1, face: '', line: -2 };
  castleEl('view-castle').classList.add('has-kata'); w.hearers.leave(); w.attend(true); castleHush(); castleSave(); await castleKataOpen(K);
}
/** the town falls silent, and the recording or the clock starts */
async function castleKataOpen(K) { if (K.voice) castleShizuka(true); else castleDuck(true); castleKataDraw(); await castleWait(K.voice ? 600 : 300); if (castleView.kata !== K || K.step !== 'katari') return; K.err = ''; speechCoach.errorByKey[K.key] = ''; castleDrillSet(K.q.storyId, K.q.id); const mic = state.drillMicOn; state.drillMicOn = K.voice; handleDrillPrimaryAction(); state.drillMicOn = mic; castleKataSync(); }   // whoever goes on by the clock does so this once
/** whatever changes in the recording or in its score changes here too (js/04 calls it) */
function castleKataSync() {
  const V = castleView, K = V.kata; if (!K || !V.on) return; const C = speechCoach;
  if (K.step !== 'katari') { castleKataKohyo(); return; }
  const on = K.voice ? C.recording && C.mode === 'drill' && C.storyId === K.q.storyId : state.drillPhase === 'speak';
  if (on && !K.began) { K.began = performance.now(); castleKataDraw(); return; } if (on || K.voice && C.starting) return;
  if (!K.began) { if (K.voice && C.errorByKey[K.key]) { K.err = C.errorByKey[K.key]; castleShizuka(false); castleKataDraw(); } return; }
  castleKataDone();
}
/** the last word is said */
function castleKataFinish() { const K = castleView.kata; if (!K || K.step !== 'katari' || !K.began) return; if (K.voice) stopAndEvaluateRecording(); else { handleDrillPrimaryAction(); castleKataSync(); } }
function castleKataDone() {
  const V = castleView, K = V.kata; K.secs = castleKataTime(K); K.ended = Date.now(); K.step = 'ato'; castleShizuka(false); castleDuck(false); castleKataDraw();
}

// ==================== WHAT COMES OF IT ====================
/** Gold, a gate, a ship on its way: js/17 pays, and here it is said. A score that belongs to an earlier story, coming while one speaks, waits for the end */
function castleKataPaid(r) {
  const V = castleView, K = V.kata, T = V.talk, w = V.world, ct = ensureCastleTownState(); if (K.queue) { K.queue.push(r); return; } const cut = K.foe && r.yo; if (cut) { K.hold = true; r.lines = r.lines.filter(l => l !== castleYoLine(r.yo)); } K.pay.push({ gold: r.totalGain, lines: r.lines, best: r.best, aside: r.aside }); if (K.step === 'katari') { if (!K.began || (K.voice ? speechCoach.recording : state.drillPhase === 'speak')) return; castleKataDone(); }
  if (cut) { T.kata = true; castleYoBlow(K, r); return; }
  if (!r.aside && !K.thanks) { const who = T.who; K.thanks = castleThanksLine(who, ct); T.kata = true; castleKnow(ct, who, who.lead ? 1 : .6); ct.asked = null; castlePlaySound('koto'); w.nod(.35); if (who.role === 'stage') { castlePlaySound('kassai'); castlePlaySound('matsuri'); } else if (w.hearers.on.length) castlePlaySound('kassai', { soft: 1 }); castleSave(); castleKataDraw(); castleAloud(K.thanks, T.q.m, T.q.seed); } else { castlePlaySound(r.best ? 'koto' : 'kane'); castleKataKohyo(); }
  castleKataGold(r.totalGain); renderCastleHud();
}
/** the gold comes over from whoever listened, to the line where it is counted */
function castleKataGold(n) {
  const w = castleView.world, q = castleView.talk.q, sum = () => { const el = castleEl('ct-kata-ato'); return el && el.querySelector('.ct-kata-gold i'); }, r = n > 0 && sum() && sum().getBoundingClientRect(); if (!r || !r.width || castleStill()) return; const c = w.project(q.x, q.y + 1, q.z);
  castleFlakes([Math.max(40, Math.min(w.w - 40, c.x)), Math.max(60, Math.min(r.top - 90, c.y))], [r.left + r.width * .6, r.top + r.height * .5], n, () => { const el = sum(); if (el) el.animate([{ scale: 1 }, { scale: 1.16, offset: .3 }, { scale: 1 }], { duration: 280, easing: 'cubic-bezier(.16, 1, .3, 1)' }); });
}
/** One's own judgement. It decides when the story comes back, and brings its gold; with the clock alone it is what the practice is paid by */
function castleKataRate(lv) { const K = castleView.kata; if (!K || K.rated !== null) return; K.rated = lv; rateCurrentDrill(lv); castleKataDraw(); }
/** somebody asks for the next story at once, or for the same one again */
function castleKataNext() {
  const V = castleView, K = V.kata, T = V.talk, ct = ensureCastleTownState(), s = castleStoryToTell(ct, state.stories || [], state.mastery, K.q.storyId), p = s && castlePromptFor(s.id); castleKataEnd(); if (K.foe) { T.skip = [K.q.storyId]; castleYoAsk(); return; } if (!p) { castleTalkStep('top'); return; } T.ask = { id: p.id, q: p.q, lp: p.lp, storyId: s.id, title: s.title }; T.own = true; castleKataAsk(castleAskLine(T.who, ct, T.ask));
}
function castleKataAgain() { const V = castleView, K = V.kata, T = V.talk; castleKataEnd(); if (K.foe) { V.asks = K.q; castleYoAsk(); return; } T.ask = K.q; T.own = true; castleKataAsk(''); }

/** The telling is over, whichever way: silence is lifted, whatever still records is let go, and nobody waits for it any more */
function castleKataEnd() {
  const V = castleView, K = V.kata; if (!K) return;
  if (K.step === 'katari') { if (speechCoach.recording || speechCoach.starting) cancelSpeechRecording(true); else if (state.drillPhase === 'speak') { stopPacer(); state.drillPhase = 'prompt'; } }
  const ct = state.castleTown; if (ct && ct.asked && !ct.asked.done) ct.asked = null;
  V.kata = null; castleEl('view-castle').classList.remove('has-kata'); castleShizuka(false); castleDuck(false); if (K.sound) K.sound.pause(); if (V.world && V.world.chat && !V.world.chat.out) { V.world.hearers.leave(); V.world.attend(false); }
}
/** One goes on from there: up from the street, the town grows with what was told, and one stands again where one stood */
function castleKataLeave() { const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!w || !w.walk || !castleOwed(ct)) return false; const at = castleStood(); if (at.k) { (async () => { const F = castleEl('castle-fade'); F.classList.add('is-on'); await castleWait(260); F.classList.remove('is-on'); if (!w.walk) return; castleWalkEnd(); w.mix = null; castleArrive(at); })(); return true; } castleWalkEnd(); castleArrive(at); return true; }

// ==================== WHERE ONE GOES TO TELL IT ====================
/** A story asked for from above, or from a page: one goes to somebody who wants to hear it. Gives false when there is no town to walk in, and the practice screen takes over */
function castleKataGo(id, prompt = '') {
  const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!V.on || state.view !== 'castle' || !w || V.replay || V.fading || V.skip) return false; const s = (state.stories || []).find(q => q && q.id === id), p = s && castlePromptFor(id, prompt); if (!p) return false; if (V.talk) castleTalkEnd(); castleClosePanel(true);
  const e = castleErrands(ct).find(q => q.here && !q.done && q.story === id); if (e) { castleMeet(e.who, 'tanomi'); return true; } V.asks = { id: p.id, q: p.q, lp: p.lp, storyId: s.id, title: s.title }; if (castleAtOku() && castleYoNow(ct)) castleYoGo().then(ok => { if (!ok) V.asks = null; }); /* up at the shrine it is the next of the seven who is waiting */ else castleKataMeet(p.lp); return true;
}
/** Somebody who cares about what the question is about: in a house of theirs when the town has one, else whoever is near on the street */
async function castleKataMeet(lp) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(), near = w.walk && !w.room && !w.walk.boat && !w.walk.horse, host = w.walk && w.room && w.room.folk.find(p => castleWho(p).lead);
  if (host) { castleTalkTo(host, 'ask'); return; } if (near) { castleTalkTo(castleToiFolk(), 'ask'); return; }
  const L = Object.keys(CASTLE_CAST).filter(k => CASTLE_CAST[k][1] === lp && k !== 'yagura' && castleBestHouse(k)).sort((a, b) => castleHash(a + ct.steps) - castleHash(b + ct.steps)); if (L.length && await castleMeet(L[0], 'ask')) return; if (V.talk || V.kata || !V.asks) return;
  if (!w.walk || w.room || w.walk.boat || w.walk.horse) { if (!await castleJump('ote')) { V.asks = null; return; } await castleWait(620); } if (w.walk && !V.talk) castleTalkTo(castleToiFolk(), 'ask');
}
/** A visitor who is promised the story hears it at once: one comes down and stands before him, his people beside him */
async function castleKataGuest(from, id) {
  const V = castleView, w = V.world, G = w && w.callers(), s = (state.stories || []).find(q => q && q.id === id), p = s && castlePromptFor(id); if (!G || !p || !CASTLE_VISITORS[from]) return false; if (!castleWalk(G.at, G.yaw)) return false; const q = G.folk[0]; q.guest = from; w.extras = (w.extras || []).filter(e => !e.back).concat(G.folk); w.cast(); V.asks = { id: p.id, q: p.q, lp: p.lp, storyId: s.id, title: s.title }; await castleWait(700); if (w.walk && !V.talk) castleTalkTo(q, 'ask'); return true;
}

/** On the boards of the theatre: out of the dark, and there is a full house. It is told to all of them; the face in the middle of the front rows is the one that answers */
async function castleTellOnStage() {
  const V = castleView, w = V.world, N = w && w.room, ct = ensureCastleTownState(), L = N ? N.folk.filter(p => p.role === 'crowd') : [], q = L.length && castleQuestionFrom({ id: '@stage', lp: CASTLE_CAST.shibai[1] }, ct, BLIND_PROMPTS, state.stories, state.mastery); if (!q || V.fading) return;
  const { eye, at, fov } = CASTLE_KATA.stage, mid = N.at(0, 1, 0), far = p => Math.hypot(p.x - mid[0], p.z - mid[2]), p = L.reduce((a, b) => far(b) < far(a) ? b : a), who = { id: '@shibai', name: '満員の客席', rank: CASTLE_CAST.shibai[2], trade: '', known: true, lead: true, lp: '', role: 'stage', sells: '', m: p.m, kind: 'man' };
  (V.named ||= {})[castleHere(w)] = performance.now(); await castleThrough(() => { w.rooms.fill(); V.asks = q; castleTalkTo(p, 'ask', { who, view: { eye: N.at(...eye), at: N.at(...at), fov } }); w.mix = null; }, 'ki');
}

// ==================== WHAT THEY SAY ====================
/** the visitors who come for a story, and the house on the evening one stands on the boards: what they ask, what they make of it, and how they part. In the same two languages as every book of js/23 */
const CASTLE_KATA_TEXT = `
[ask.street.vdangi]
弦をはずして、耳だけになりましょう。旅の空で、こう問われましてな。 | I will lay down my lute and be all ears. On the road, someone asked me this.
[thanks.street.vdangi]
よいお声でございました。この話、琵琶にのせて、つぎの町まで運びましょう。 | You have a fine voice. I will carry this story to the next town with my lute.
[ask.street.vmiyako]
都では、こう問われて言葉に詰まるは、恥とされておじゃる。そなたなら、いかに。 | In the capital, it is a shame to have no answer to this. How would you answer it?
[thanks.street.vmiyako]
ほほ、みごと、みごと。この話、都へのよい土産になりまする。 | Ho ho, splendid! This story will make a fine gift to take back to the capital.
[ask.street.vpadre]
国ノ友ダチハ、ミンナ、コレヲ聞キマス。トノサマノ答エ、聞カセテクダサイ。 | Everybody at home asks this. Please let me hear your answer, my lord.
[thanks.street.vpadre]
アリガトウ。トノサマノ「ナゼ」、ココロニ、トドキマシタ。 | Thank you. I can feel the “why” in your story, my lord.
[bye.vpadre]
マタ、会イマショウ。 | We will meet again.
[ask.street.vkabuki]
舞台でも、幕あきのひとことが、いちばん難しゅうございます。こう問われたら、何から語りなさいますか。 | On the stage too, the first line is the hardest. If you were asked this, how would you begin?
[thanks.street.vkabuki]
いただきました。つぎの芝居の筋は、これで決まりでございます。 | I'll take it! That settles the plot of our next play.
[ask.street.vhinawa]
異国の鉄砲鍛冶に、こう聞かれてな。ひとつ、打って見せてくんな。 | A gunsmith from abroad asked me this. Go on, hammer it out for me.
[thanks.street.vhinawa]
いい音がしたぜ。いまの話は、そう簡単にゃ折れねえ。 | That rang true. A story like that won't break easily.
[ask.street.vjushoku]
寺に参った異国の僧が、こう問いましてな。拙僧も、いまだ考えておるところで。 | A monk from abroad asked me this at the temple. I am still thinking about it myself.
[thanks.street.vjushoku]
よい話は、鐘の音に似ておりますな。やんだあとも、胸に残る。 | A good story is like the sound of a bell. It stays in your heart after it stops.
[ask.street.vkodomo]
せんせいがね、えいごで聞いてきたの。おとのさまのお話で、答えて！ | Our teacher asked us this in English. Answer it with your story!
[thanks.street.vkodomo]
わあ、すごい！　あしたも、そのお話がいい！ | Wow, amazing! Tell us that one again tomorrow!
[bye.vkodomo]
またね！　やくそくだよ！ | See you! Promise!
[ask.street.vhoshi]
異国の学者と文を交わしておりますと、きまって、この問いに行きつくのです。 | When I write to scholars abroad, we always end up at this question.
[thanks.street.vhoshi]
おなじ星も、語る人しだいで光り方が変わります。よい光を、見せていただきました。 | Even the same star shines differently, depending on who speaks of it. Thank you for showing me a fine light.
[bye.guest]
では、またの折に。 | Another time, then.
[ask.street.stage]
いよっ、待ってました！　今日は、どんな話を聞かせてくれるんだい。 | We've been waiting for you! What story will you tell us today?
[thanks.street.stage]
日本一！　これは、城下の語り草になるぞ。 | Best in Japan! The whole town will be talking about this.
[bye.stage]
もう一幕！　もう一幕！ | One more act! One more act!
`;
CASTLE_BOOKS.push(CASTLE_KATA_TEXT);

// ==================== ON THE SCREEN ====================
/** The whole of it. What changes from moment to moment is written into it by castleKataFrame, and the score by castleKataKohyo */
function castleKataDraw() {
  const V = castleView, K = V.kata, T = V.talk; if (!K || !T || K.hold) return; const { who } = T, ct = ensureCastleTownState(), stay = castleKataStay(who), h = who.trade ? castleHouse(T.p.home || '', who.trade) : null, e = castleErrandWith(who), head = { who: who.name, rank: [...new Set(h ? [h.name || h.kind, who.rank] : [who.rank])].join('・'), rankEn: castlePlaceEn(h && (h.name || h.kind), who.rank), hearts: Math.floor(castleBond(ct, who.id)), act: 'kata' }; K.face = ''; K.line = -2; K.sec = -1; K.html = '';
  if (K.step === 'katari' && K.err) castleSpeech(castleEl('castle-chat'), { ...head, body: castleKataQ(K.q, true) + `<p class="ct-chat-ja">声を録れない。ブラウザの設定で、マイクを許すと使える。</p>`, picks: [['mata', 'もう一度試す', 'is-main'], ['toki', '録らずに、刻だけ計って語る'], [stay ? 'top' : 'bye', 'またの機会に']] });
  else if (K.step === 'katari') { castleSpeech(castleEl('castle-chat'), { ...head, body: (K.foe ? castleYoTsuge(ct, K.foe, 'is-run') : '') + castleKataQ(K.q, true) + `<div class="ct-kata-aid" id="ct-kata-aid"></div>` + castleKataFudeHtml(), picks: K.began ? [['owari', '語りおえる', 'is-main'], ...(state.drillAid === 'stuck' ? [['tasuke', '次のひとこと']] : []), ['yameru', 'やめる']] : [['yameru', 'やめる']] }); castleKataFudeOpen(); }
  else {
    const taken = K.voice && speechCoach.retryByKey[K.key], silent = taken && taken.silent || K.voice && !K.pay.length && speechCoach.errorByKey[K.key], rate = K.rated === null && !silent && (K.pay.length || !K.voice && K.secs >= CASTLE_SPOKEN.step), give = e && e.done;
    const picks = silent ? [['kurikaesu', 'もう一度語る', 'is-main'], ['toki', '録らずに、刻だけ計って語る'], [stay ? 'top' : 'bye', 'またの機会に']] : rate ? CASTLE_KATA.rate.map((t, i) => ['rate:' + i, t, i === 1 ? 'is-main' : '']) : K.foe ? castleYoPicks(K, ct) : [...(give ? [['uketoru', '礼の品を受けとる', 'is-main']] : []), ['tsugi', '次の話を語る', give ? '' : 'is-main'], ['kurikaesu', 'もう一度語る'], ...(stay ? [['top', 'ほかの話をする']] : []), ['bye', who.role === 'stage' ? '舞台を降りる' : '失礼する']];
    castleSpeech(castleEl('castle-chat'), { ...head, lines: silent ? [] : K.thanks ? [K.thanks] : [], body: `<div class="ct-kata-ato" id="ct-kata-ato"></div>`, picks }); if (rate) castleEl('castle-chat').querySelector('.ct-chat-picks').insertAdjacentHTML('afterbegin', `<small class="ct-kata-rate">いまの語りは、どうだった？</small>`); castleKataKohyo();
  }
}
/** Gold, and then the judgement on the words when it comes: while it is awaited, the queue it waits in, why it did not come, or what it says */
function castleKataKohyo() {
  const K = castleView.kata, el = castleEl('ct-kata-ato'); if (!K || K.step !== 'ato' || !el) return; const C = speechCoach, e = escapeHtml, r = C.lastResultByKey[K.key], got = r && r.ts >= K.ended - 4000 ? r : null, take = C.retryByKey[K.key], err = C.errorByKey[K.key], wait = typeof takesFor === 'function' && takesFor(K.key).length, gold = K.pay.reduce((a, p) => a + p.gold, 0), notes = [...new Set(K.pay.flatMap(p => p.lines || []))].slice(0, 4);
  const pay = gold ? `<p class="ct-got ct-kata-gold"><i>金 +${castleNum(gold)}</i>${notes.map(t => `<span>${e(t)}</span>`).join('')}</p>` : ''; let body = '';
  if (K.voice && (take && take.silent || err && !K.pay.length && !C.evaluatingByKey[K.key] && !got)) body = `<p class="ct-kata-kara"><b>${take && take.silent ? '声が、聞こえなかった' : '短くて、語りにならなかった'}</b><small>${take && take.silent ? 'もう一度、相手に届く声で。減るものは、何もない。' : '3秒よりも長く、声に出して語る。'}</small></p>`;
  else if (got) body = castleKataScore(got);
  else if (K.voice && wait) body = `<p class="ct-kata-kara"><b>講評は、あとで届く</b><small>採点のAIが混んでいる。届いたら、町に知らせが入る。次の話に進んでよい。</small></p>`;
  else if (K.voice && err && K.pay.length) body = `<p class="ct-kata-kara"><b>講評が、届かなかった</b><small>語りの金は、もう受けとっている。</small></p><button type="button" class="ct-kata-btn" data-act="kata" data-id="kohyo">もう一度、講評を頼む</button>`;
  else if (K.voice && K.pay.length) body = `<p class="ct-kata-kara is-machi"><b>講評を待つ</b><small>声を聞きかえしている。そのあいだに、自分で出来を決めてよい。</small></p>`;
  else if (K.voice) body = `<p class="ct-kata-kara is-machi"><b>声を聞いている</b></p>`;
  else if (K.secs < CASTLE_SPOKEN.step) body = `<p class="ct-kata-kara"><b>10秒に届かない</b><small>10秒よりも長く語ると、稽古になる。</small></p>`;
  const html = castleYoHtml(K) + pay + body; if (K.html === html) return; K.html = html; el.innerHTML = html; castleMoreSoon();
}
/** the judgement: one number large, five marks as strokes of the brush, one thing that was good, one to do next, and three words to say again */
function castleKataScore({ evalData: d, prevScore, audioUrl }) {
  const e = escapeHtml, S = d.scores || {}, n = Math.round(d.totalScore || 0), up = Number.isFinite(prevScore) && n !== prevScore ? n - prevScore : 0, bar = ([k, t]) => { const v = Math.max(0, Math.min(20, Number(S[k]) || 0)); return `<li><span>${t}</span><i style="--v:${(v / 20).toFixed(2)}"></i><b data-raw>${v}</b></li>`; }, text = t => `<p class="ct-kata-say" data-raw>${e(t)}</p>`;
  const part = (t, h, wide) => `<section${wide ? ' class="is-wide"' : ''}><h4>${t}</h4>${h}</section>`, fixes = (d.pronunciationFixes || []).filter(f => f && f.phrase).slice(0, 3), next = d.nextAction || d.summaryJa;
  return `<div class="ct-kata-kohyo"><div class="ct-kata-ten"><p><b data-raw>${n}</b><small>点</small>${up ? `<em class="${up > 0 ? 'is-up' : ''}" data-raw>${up > 0 ? '+' : '−'}${Math.abs(up)}</em>` : ''}</p>${audioUrl ? `<button type="button" class="ct-kata-btn" data-act="kata" data-id="jibun">自分の語りを聞く</button>` : ''}</div><ul class="ct-kata-bo">${CASTLE_KATA.axes.map(bar).join('')}</ul>`
    + (d.goodPoints && d.goodPoints[0] ? part('よかった所', text(d.goodPoints[0])) : '') + (next ? part('次のひと工夫', text(next)) : '')
    + (fixes.length ? part('言いなおすとよい所', `<ul class="ct-kata-hatsuon">${fixes.map(f => `<li><button type="button" class="ct-kata-btn" data-act="kata" data-id="kiku:${d.pronunciationFixes.indexOf(f)}">聞く</button><b lang="en" data-raw>${e(f.phrase)}</b><span data-raw>${e(f.tip || f.issue || '')}</span></li>`).join('')}</ul>`, true) : '') + '</div>';
}
/** a button of the page */
function castleKataStep(id) {
  const V = castleView, K = V.kata, T = V.talk, [k, a] = String(id).split(':'); if (k === 'aid' || k === 'mic') { castlePlaySound('fumi'); castleKataSet(k); return; } if (!K || !T) return; if (K.step === 'ato') castlePlaySound('fumi');
  switch (k) {
    case 'owari': castleKataFinish(); return;
    case 'tasuke': askPrompter(); return;
    case 'yameru': castleKataAgain(); return;
    case 'mata': case 'toki': { const voice = k === 'mata'; K.step = 'katari'; K.voice = voice; Object.assign(K, { began: 0, ended: 0, err: '', pay: [], rated: null, ink: [], calls: 0, sec: -1, html: '' }); castleKataOpen(K); return; }
    case 'rate': castleKataRate(Number(a)); return;
    case 'tsugi': castleKataNext(); return;
    case 'kurikaesu': castleKataAgain(); return;
    case 'kohyo': retryFailedEvaluation(K.key); castleKataKohyo(); return;
    case 'kiku': { const r = speechCoach.lastResultByKey[K.key], f = r && (r.evalData.pronunciationFixes || [])[Number(a)]; if (f && f.phrase) castleSpeakEnglish(f.phrase, 'p_tono', .3); return; }
    case 'jibun': { const r = speechCoach.lastResultByKey[K.key]; if (!r || !r.audioUrl) return; if (K.sound && !K.sound.paused) { K.sound.pause(); return; } castleHush(); K.sound = new Audio(r.audioUrl); castleDuck(true); K.sound.onended = K.sound.onpause = () => castleDuck(false); K.sound.play().catch(() => castleDuck(false)); return; }
    default: castleKataEnd(); castleTalkStep(id);
  }
}
/** the keys while a story is told, and after it. Space ends it, but not the press that began it */
function castleKataKey(e) {
  const V = castleView, K = V.kata, k = e.key.toLowerCase(), use = () => { e.preventDefault(); e.stopPropagation(); return true; }; if (k === 'tab') return false; if (K.queue) return use(); if (k === 'escape') { if (!e.repeat) { if (K.step === 'katari') castleKataStep('yameru'); else if (K.foe) castleYoLeave(); else { const T = V.talk; castleTalkEnd(); if (T.kata) castleKataLeave(); } } return use(); }
  if (K.step === 'katari' && K.began) { if (k === 'e' || k === 'enter' || k === ' ') { const b = e.target.closest && e.target.closest('button'); if (b && k !== 'e' && b.dataset.id !== 'owari') return false; if (!e.repeat && castleKataTime(K) > CASTLE_KATA.hold) castleKataStep('owari'); return use(); } if (prompterKey(e.key)) return use(); return use(); }
  return castlePickKey(e) || (k !== 'enter' && k !== ' ' ? use() : false);
}

// ==================== WHAT MOVES WHILE ONE SPEAKS ====================
/** once a picture: the voice, the time, the help, whoever nods, and whoever comes to listen. When the last word is said everything stands still: what is on the screen then is what is paid for */
function castleKataFrame(w) {
  const K = castleView.kata; if (!K || K.step !== 'katari' || !K.began || K.voice && !speechCoach.recording) return; const now = performance.now(), dt = Math.min(.1, (now - (K.at || now)) / 1000), t = castleKataTime(K), p = prompter, an = K.voice && speechCoach.micHandle && speechCoach.micHandle.analyser; K.at = now; let lv = 0;
  if (an) { K.buf = K.buf && K.buf.length === an.fftSize ? K.buf : new Float32Array(an.fftSize); an.getFloatTimeDomainData(K.buf); let s = 0; for (const v of K.buf) s += v * v; const db = 10 * Math.log10(s / K.buf.length + 1e-9); K.top = Math.max(-34, db, (K.top ?? -34) - dt * .6); lv = Math.max(0, Math.min(1, (db - K.top + 30) / 30)); }
  K.level += (lv - K.level) * (1 - Math.exp(-dt * (lv > K.level ? 16 : 7)));
  // a pause after a few words: they nod, as people do who follow somebody. With the clock alone nobody can hear the pauses
  if (an && p) { const talks = p.quiet < .35 && p.spoken > 0; if (talks) { K.run += dt; K.still = 0; } else { K.still = (K.still || 0) + dt; if (K.run >= 3 && K.still > .45 && K.still < 1.3) { K.run = 0; if (!K.foe) w.nod(.09 + .09 * Math.random()); } } } else { K.run += dt; if (K.run > (K.next ||= 9 + 7 * Math.random())) { K.run = 0; K.next = 0; if (!K.foe) w.nod(.1); } }
  while (K.calls < CASTLE_KATA.come.length && t >= CASTLE_KATA.come[K.calls]) { K.calls++; if (K.foe) w.yo.hurt = .8; else w.hearers.call(); }
  const sec = Math.floor(t); if (sec !== K.sec) { K.sec = sec; const el = castleEl('ct-kata-jikan'), b = castleEl('ct-kata-bu'), E = castleKataEnds(), i = E.findIndex(q => t < q); if (el) { el.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); el.classList.toggle('is-over', i < 0); } if (b) { const [n, s] = CASTLE_KATA.parts[i < 0 ? 2 : i]; b.innerHTML = i < 0 ? `<b>2分をこえた</b><span>ひとことで、結ぶ</span>` : `<b>${n}</b><span>${s}</span>`; } }
  castleKataAid(p); castleKataFude(K, t, p); if (K.foe) castleYoFrame(K, w, t, p);
}
/** the help under the question, as it stands in js/32: a hint how to call it, the line that is next, or the whole script */
function castleKataAid(p) {
  const K = castleView.kata, box = castleEl('ct-kata-aid'); if (!box) return; const L = p ? p.lines : [], page = p && p.aid !== 'stuck', kind = !L.length ? 'none' : page ? 'page' : p.shown ? 'line' : 'wait', at = kind === 'line' || kind === 'page' ? Math.min(L.length - 1, p.shown === 'quiet' ? p.from.line : prompterAt(p)) : -1, face = [kind, p && p.aid, p && p.storyId, castleLang()].join('|'); if (K.face === face && K.line === at) return;
  const kept = K.face === face, ln = (i, c) => L[i] ? `<p class="${c}"${CASTLE_JA.test(L[i].text) ? '' : ' lang="en"'} data-raw>${escapeHtml(L[i].text)}</p>` : ''; K.face = face; K.line = at;
  if (kind === 'none') { box.innerHTML = ''; return; } if (kind === 'wait') { box.innerHTML = `<p class="ct-kata-wait">${K.voice ? `${PROMPTER.quiet}秒黙ると、次のひとことが出る` : '「次のひとこと」を押すと、次の行が出る'}</p>`; return; }
  if (kind === 'line') { box.innerHTML = `<div class="ct-kata-line${kept ? '' : ' is-new'}">${ln(at - 1, 'is-past')}${ln(at, 'is-now')}${ln(at + 1, 'is-next')}</div>`; return; }
  if (!kept) box.innerHTML = `<div class="ct-kata-page">${L.map((l, i) => ln(i, '')).join('')}</div>`; const sheet = box.firstElementChild, rows = [...sheet.children]; rows.forEach((r, i) => { r.className = i < at ? 'is-past' : i === at ? 'is-now' : 'is-next'; }); const now = rows[at]; if (now) sheet.scrollTo({ top: Math.max(0, now.offsetTop - sheet.clientHeight * .3), behavior: kept && !castleStill() ? 'smooth' : 'auto' });
}
/** the brush: the voice, written from left to right over the two minutes, with the three parts of an answer under it */
function castleKataFudeHtml() { const E = castleKataEnds(), x = s => (Math.min(s, 120) / 120 * CASTLE_KATA.two * 100).toFixed(1); return `<div class="ct-kata-kata"><div class="ct-kata-when"><b id="ct-kata-jikan" data-raw>0:00</b><p id="ct-kata-bu"></p></div><canvas class="ct-kata-fude" id="ct-kata-fude" aria-hidden="true"></canvas><div class="ct-kata-ma" aria-hidden="true">${CASTLE_KATA.parts.map(([n], i) => `<span style="left:${i ? x(E[i - 1]) : 0}%">${n}</span>`).join('')}<span class="is-end" style="left:${x(120)}%" data-raw>2:00</span></div></div>`; }
function castleKataFudeOpen() { const K = castleView.kata, c = castleEl('ct-kata-fude'); if (!c || !K) return; const r = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * r), H = Math.round(c.clientHeight * r); if (!W || !H) return; c.width = W; c.height = H; K.fude = { W, H, r, drawn: 0 }; }
/** ink: [seconds, how loud, whether one was stuck there]. Only what is new is drawn; after a change of size, all of it */
function castleKataFude(K, t, p) {
  const c = castleEl('ct-kata-fude'); if (!c) return; const L = K.ink, last = L[L.length - 1], stuck = p && p.shown === 'quiet' && K.shown !== 'quiet'; K.shown = p ? p.shown : ''; K.sum = (K.sum || 0) + K.level; K.cnt = (K.cnt || 0) + 1; if (!last || t - last[0] > .32 || stuck) { const v = K.sum / K.cnt; L.push([t, last ? last[1] * .35 + v * .65 : v, stuck ? 1 : 0]); K.sum = K.cnt = 0; }
  if (!K.fude || Math.round(c.clientWidth * K.fude.r) !== K.fude.W) { castleKataFudeOpen(); if (!K.fude) return; } const F = K.fude, x = s => (s <= 120 ? s / 120 * CASTLE_KATA.two : CASTLE_KATA.two + Math.min(1, (s - 120) / (SPEECH_MOST - 120)) * (1 - CASTLE_KATA.two)) * F.W; if (F.drawn >= L.length - 1) return;
  const g = c.getContext('2d'), mid = F.H * .5, n = 17, hair = i => ({ o: (i / (n - 1) - .5) * 2, a: .35 + .6 * castleHash('fude' + i), w: .6 + .9 * castleHash('hoso' + i) }); K.hairs ||= Array.from({ length: n }, (_, i) => hair(i)); g.lineCap = 'round';
  for (let k = Math.max(1, F.drawn); k < L.length; k++) {
    const [t0, a] = L[k - 1], [t1, b, s] = L[k], x0 = x(t0), x1 = x(t1), half = v => (v < .08 ? .012 : .05 + .40 * v ** 1.25) * F.H; if (x1 <= x0) continue;
    for (const [i, h] of K.hairs.entries()) { const e = Math.abs(h.o); if (Math.max(a, b) >= .08 && e > .4 && castleHash(i + ':' + Math.floor(t1 / 2.6 + i * .37)) < (e - .32) * 1.15) continue; if (Math.max(a, b) < .08 && e > .3) continue; g.globalAlpha = h.a * (1 - e * .35); g.lineWidth = h.w * F.r; g.strokeStyle = i % 5 === 2 ? '#f6eedd' : '#dcbd84'; g.beginPath(); g.moveTo(x0, mid + h.o * half(a)); g.lineTo(x1, mid + h.o * half(b)); g.stroke(); }
    if (s) { g.globalAlpha = .95; g.fillStyle = '#b5301f'; g.beginPath(); g.arc(x1, F.H * .9, 3.2 * F.r, 0, 7); g.fill(); }
  } g.globalAlpha = 1; F.drawn = L.length - 1;
}
window.addEventListener('resize', () => { const K = castleView.kata; if (K && K.fude) K.fude.W = 0; });
