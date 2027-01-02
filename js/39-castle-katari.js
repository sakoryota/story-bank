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
  /** and after which, on a phone, what was only worth reading before one began makes room for the face of whoever listens */
  nori: 9,
  /** the marks of a score, and their name */
  axes: [['lpAlignment', '問いに合っているか'], ['starStructure', '話の骨組み'], ['pronunciationFluency', '発音となめらかさ'], ['pacingTiming', '間と長さ'], ['impactSpecificity', '数と具体']],
  /** seconds of silence after which covered words are shown, when nothing is recorded and somebody only listens */
  stuck: 5,
  /** how one judges one's own telling: the same three marks as on the practice screen */
  rate: ['もう一度', 'まずまず', '身についた'],
  /** the boards of the theatre, measured from the middle of its floor: where one stands, what one looks at, and how wide */
  stage: { eye: [0, 2.8, -3.1], at: [0, -.35, 3.0], fov: 48 }
};
const castleTelling = () => Boolean(castleView.kata);
/** when each part of an answer ends, in seconds */
function castleKataEnds() { let t = 0; return ['st', 'action', 'result'].map(k => t += PROMPTER_PARTS[k][1]); }
/** how long one has been speaking */
function castleKataTime(K) { return K.step === 'ato' ? K.secs : !K.began ? 0 : K.voice ? speechSecs() : state.pacerElapsed; }

// ==================== BEFORE THE FIRST WORD ====================
/** They ask in English, and one sees everything that can be set before speaking. line: what they say, body: what belongs over the question */
function castleKataAsk(line, body = '') {
  const T = castleView.talk, q = T && T.ask; if (!q) return; const five = castleMichiSame(q.storyId) && ['yo:kake', '五つのかけらを見る']; castleChat(line, castleYoOf(T.who) ? [['tell', '太刀をとって、語る', 'is-main'], five || ['yo:hoka', 'ほかの話にする'], ['bye', 'いまは退く']] : castleView.kaiken ? castleKaikenAsk(T.own) : [['tell', '語りはじめる', 'is-main'], five || (T.own ? ['naosu', '先に、文を直す'] : ['hint', 'どの話が合うか聞く']), [castleKataStay(T.who) ? 'top' : 'bye', 'またの機会に']], castleKaikenMark() + body + castleKataQ(q, T.own) + castleKataSets()); castleSpeakEnglish(q.q, T.q.m, T.q.seed);
}
/** somebody of the town has other things to talk about. A visitor came for the story, and a full house for nothing else */
const castleKataStay = who => !/^(guest|stage|yokai|tomo)$/.test(who.role);
/** the story a visitor was promised, as the question that asks for it */
function castleKataWish(who, ct) { const W = ct.wish, s = who.role === 'guest' && W && 'v' + W.from === who.id && (state.stories || []).find(q => q && q.id === W.storyId), p = s && castlePromptFor(s.id); return p ? { id: p.id, q: p.q, lp: p.lp, storyId: s.id, title: s.title } : null; }
/** the day has come to tell this one again */
const castleDueNote = id => castleDue(ensureCastleTownState(), id) > 0 ? '<em>復習の日</em>' : '';
/** the question, and under it the story that answers it once one knows which */
const castleKataQ = (q, own) => `<blockquote class="ct-chat-q" lang="en" data-raw>${escapeHtml(q.q)}</blockquote>${own ? `<p class="ct-kata-t"><small>語る話</small><b data-raw>${escapeHtml(q.title)}</b>${castleDueNote(q.storyId)}</p>` : ''}`;
/** what helps while one speaks, and whether one is recorded */
function castleKataSets() { const aid = DRILL_AIDS[state.drillAid], b = (id, t, v) => `<button type="button" data-act="kata" data-id="${id}"><small>${t}</small><b>${v}</b></button>`; return `<div class="ct-kata-set">${b('aid', '話す間の助け', aid.ja)}${b('mic', '声', state.drillMicOn ? '録って、講評を受ける' : '録らずに、刻だけ計る')}</div>`; }
function castleKataSet(k) {
  if (k === 'aid') { const L = Object.keys(DRILL_AIDS); setDrillAid(L[(L.indexOf(state.drillAid) + 1) % L.length]); } else { state.drillMicOn = !state.drillMicOn; savePersisted({ skipCloudSync: true }); }
  const el = castleEl('castle-chat').querySelector('.ct-kata-set'); if (!el) return; const at = document.activeElement, id = at && el.contains(at) ? at.dataset.id : ''; el.outerHTML = castleKataSets(); const b = id && castleEl('castle-chat').querySelector(`.ct-kata-set [data-id="${id}"]`); if (b) b.focus();
}

// ==================== TELLING IT ====================
/** The question has been asked: the story begins. Everything that belongs to a practice is set up first, then the town falls silent, and only then does the microphone open */
async function castleKataBegin() {
  const V = castleView, T = V.talk, w = V.world, q = T && T.ask; if (!q || V.kata || !w) return; const p = castleDrillSet(q.storyId, q.id); if (!p) { castleTalkEnd(); startCastlePractice(q.storyId); return; } Object.assign(q, { id: p.id, q: p.q, lp: p.lp }); const foe = castleYoOf(T.who); if (!foe && T.who.role !== 'tomo' && !V.kaiken) castleAsked(T, q);
  const K = V.kata = { q, foe, step: 'katari', key: 'drill:' + q.storyId, voice: Boolean(state.drillMicOn), began: 0, ended: 0, secs: 0, err: '', pay: [], thanks: '', rated: null, level: 0, run: 0, calls: 0, ink: [], sec: -1, face: '', line: -2 };
  castleEl('view-castle').classList.add('has-kata'); if (!V.kaiken) w.hearers.leave(); /* whoever has stopped to hear a meeting stays to its end */ w.attend(true); castleHush(); castleSave(); await castleKataOpen(K);
}
/** the town falls silent, and the recording or the clock starts */
async function castleKataOpen(K) { const yo = K.foe && ensureCastleTownState().yo; if (yo) yo.t = Date.now(); /* it is now that one stands before it, however long one has been thinking */ if (K.voice) castleShizuka(true); else castleDuck(true); castleKataDraw(); await castleWait(K.voice ? 600 : 300); if (castleView.kata !== K || K.step !== 'katari') return; K.err = ''; speechCoach.errorByKey[K.key] = ''; castleDrillSet(K.q.storyId, K.q.id); const mic = state.drillMicOn; state.drillMicOn = K.voice; handleDrillPrimaryAction(); state.drillMicOn = mic; castleKataSync(); }   // whoever goes on by the clock does so this once
/** whatever changes in the recording or in its score changes here too (js/04 calls it) */
function castleKataSync() {
  const V = castleView, K = V.kata; if (!K) castleKaikenLate(); if (!K || !V.on) return; const C = speechCoach;
  if (K.step !== 'katari') { castleKataKohyo(); return; }
  const on = K.voice ? C.recording && C.mode === 'drill' && C.storyId === K.q.storyId : state.drillPhase === 'speak';
  if (on && !K.began) { K.began = performance.now(); castleKataDraw(); return; } if (on || K.voice && C.starting) return;
  if (!K.began) { if (K.voice && C.errorByKey[K.key]) { K.err = C.errorByKey[K.key]; castleShizuka(false); castleKataDraw(); } return; }
  castleKataDone();
}
/** The line one is at does not sit right: whoever listens waits, it is mended at the writing desk (js/41), and the story goes on from there. Afterwards, or before the first word, the desk opens with the same story */
function castleKataMend() {
  const V = castleView, K = V.kata, T = V.talk, id = K ? K.q.storyId : T && T.ask && T.ask.storyId; if (!K || K.step !== 'katari' || !K.began) { if (id) soudanOpen({ story: id }); return; }
  soudanPause({ hold() { if (K.voice) castleShizuka(false); }, go() { if (V.kata !== K) return; if (K.voice) castleShizuka(true); else castleDuck(true); K.face = ''; K.line = -2; } });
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
  if (!r.aside && !K.thanks) { const who = T.who; K.thanks = castleThanksLine(who, ct); T.kata = true; castleKnow(ct, who, who.lead ? 1 : .6); ct.asked = null; w.nod(.35); if (who.role === 'stage') { castlePlaySound('kassai'); castlePlaySound('matsuri'); } else { castlePlaySound('koto'); if (w.hearers.on.length) castlePlaySound('kassai', { soft: 1 }); } castleSave(); castleKataDraw(); castleAloud(K.thanks, T.q.m, T.q.seed); } else { castlePlaySound(r.best ? 'koto' : 'kane'); castleKataKohyo(); }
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
  const V = castleView, K = V.kata; if (!K) return; if (K.oi) castleMimiShut(K.oi);
  if (K.step === 'katari') { if (speechCoach.recording || speechCoach.starting) cancelSpeechRecording(true); else if (state.drillPhase === 'speak') { stopPacer(); state.drillPhase = 'prompt'; } }
  const ct = state.castleTown; if (ct && ct.asked && !ct.asked.done) ct.asked = null;
  if (V.kaiken) castleKaikenKeep(K); V.kata = null; castleEl('view-castle').classList.remove('has-kata', 'is-nori'); castleShizuka(false); castleDuck(false); if (K.sound) K.sound.pause(); if (V.world && V.world.chat && !V.world.chat.out) { if (!V.kaiken) V.world.hearers.leave(); V.world.attend(false); }
}
/** One goes on from there: up from the street, the town grows with what was told, and one stands again where one stood */
function castleKataLeave() { const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!w || !w.walk || V.michi || !castleOwed(ct)) return false; const at = castleStood(); if (at.k) { (async () => { const F = castleEl('castle-fade'); F.classList.add('is-on'); await castleWait(260); F.classList.remove('is-on'); if (!w.walk) return; castleWalkEnd(); w.mix = null; castleArrive(at); })(); return true; } castleWalkEnd(); castleArrive(at); return true; }

// ==================== WHERE ONE GOES TO TELL IT ====================
/** A story asked for from above, or from a page: one goes to somebody who wants to hear it. Gives false when there is no town to walk in, and the practice screen takes over */
function castleKataGo(id, prompt = '') {
  const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!V.on || state.view !== 'castle' || !w || V.replay || V.fading || V.skip) return false; const s = (state.stories || []).find(q => q && q.id === id), p = s && castlePromptFor(id, prompt); if (!p) return false; if (V.talk) castleTalkEnd(); castleClosePanel(true);
  const e = castleErrands(ct).find(q => q.here && !q.done && q.story === id); if (e) { castleMeet(e.who, 'tanomi'); return true; } V.asks = { id: p.id, q: p.q, lp: p.lp, storyId: s.id, title: s.title }; const k = castleYoNow(ct), m = k && castleMichiNow(ct, k); if (castleAtOku() && k && (!m || !m.at || m.sid === id)) castleYoGo().then(ok => { if (!ok) V.asks = null; }); /* up at the shrine it is the next of the seven who is waiting, unless one is on the way to it with another story */ else castleKataMeet(p.lp); return true;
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
  const V = castleView, w = V.world, s = (state.stories || []).find(q => q && q.id === id), p = s && castlePromptFor(id); if (!w || !p || !CASTLE_VISITORS[from]) return false; const C = castleCallersAt(w, from); if (!castleWalk(C.at, C.yaw)) return false; castleCallers(w, true); V.asks = { id: p.id, q: p.q, lp: p.lp, storyId: s.id, title: s.title }; await castleWait(700); if (w.walk && !V.talk) castleTalkTo(C.folk[0], 'ask'); return true;
}

// ==================== A VISITOR IN THE TOWN ====================
/** who waits for a word with the lord: the visitor of the day, or else the one who was promised a story */
/** which visitor is listening to the story that is being told, if one is */
const castleKataTo = () => { const V = castleView, w = V.kata && V.talk && V.talk.who; return w && w.role === 'guest' ? String(w.id).slice(1) : ''; };
const castleCallersId = ct => { const id = castleView.kaiken ? CASTLE_KAIKEN.who : ct.visitor ? ct.visitor.id : ct.wish ? ct.wish.from : ''; return CASTLE_VISITORS[id] ? id : ''; };
/** the place where they would be met from above (js/castle/guest.js), everybody in it, and where one stands to face them */
function castleCallersAt(w, id) {
  const V = castleView, was = V.callersAt; if (was && was.id === id && was.now === w.town.now) return was; const P = w.party(castleGuestFigure(id), CASTLE_VISITORS[id].where, castleHash('kyaku' + id)), q = P.folk[0];
  P.folk.forEach((p, i) => Object.assign(p, { st: 0, go: 0, v: .01, hid: 'kyaku:' + i, mute: i > 0 })); q.guest = id; return V.callersAt = { id, now: w.town.now, x: q.x, y: q.y, z: q.z, at: [q.x + Math.sin(q.yaw) * 2.2, q.z + Math.cos(q.yaw) * 2.2], yaw: q.yaw * 180 / Math.PI, folk: P.folk };
}
/** They stand there with their people for as long as one walks in the town, and neither come nor go under anybody's eyes. dark: nobody sees anything now. Gives the ones who wait, or null */
function castleCallers(w, dark = false) {
  const V = castleView, s = w.walk, t = performance.now(), ct = ensureCastleTownState(), id = s && !V.michi ? castleCallersId(ct) : ''; if (!s || V.michi) return null; if (!dark && t < (V.callAt || 0)) return V.callers && V.callers.id === id ? V.callers : null; V.callAt = t + 400;
  const a = s.yaw * Math.PI / 180, seen = C => !dark && !w.inner && (V.talk || Math.hypot(C.x - s.x, C.z - s.z) < 90 && (s.x - C.x) * Math.sin(a) + (s.z - C.z) * Math.cos(a) > -4), on = V.callers && (w.extras || []).includes(V.callers.folk[0]) ? V.callers : null;
  if (on && on.id === id && on.now === w.town.now) return on; if (on) { if (seen(on)) return on.id === id ? on : null; w.extras = w.extras.filter(e => !on.folk.includes(e)); w.cast(); } V.callers = null; if (!id) return null;
  const C = castleCallersAt(w, id); if (seen(C)) return null; w.extras = (w.extras || []).concat(C.folk); w.cast(); return V.callers = C;
}
/** to the visitor: on foot when he is near enough and one is in the street already, or else one is put down before him */
async function castleCallersGo(run = false) {
  const V = castleView, w = V.world, id = castleCallersId(ensureCastleTownState()); if (!w || !id || V.fading || V.replay || V.michi) return false; const C = castleCallersAt(w, id), s = w.walk; castleMapClose(true); if (V.talk) castleTalkEnd();
  if (run && s && !w.room && !s.boat && Math.hypot(C.x - s.x, C.z - s.z) < CASTLE_SEEK.on && s.lead(...C.at)) { castlePlaySound('fumi'); return true; } return castleJump([...C.at, C.yaw], { dark: () => castleCallers(w, true) });
}
/** in his own voice. {=0} is the title of a story, {=1} the principle that only this one story can tell */
const castleCallersSaid = (id, key, title = '', why = '') => castleSaid({ id: 'v' + id, role: 'guest' }, key)[0].replace('{=0}', () => title).replace('{=1}', () => why.slice(3));
/** what a visitor has come to say, what he says while he waits for the story he was promised, and once he has nothing more to ask; null from anybody else */
function castleCallersWord(who, ct) {
  if (who.role !== 'guest') return null; const id = who.id.slice(1), cur = ct.visitor && ct.visitor.id === id ? ct.visitor : null, W = ct.wish && ct.wish.from === id ? ct.wish : null, v = CASTLE_VISITORS[id], s = (state.stories || []).find(q => q && q.id === (cur || W || {}).storyId);
  if (cur) return v.story && s ? [...v.say, castleCallersSaid(id, cur.why === 'health' ? 'koi.nobi' : cur.why ? 'koi.hitotsu' : 'koi', s.title, cur.why)] : v.say; return [W && s ? castleCallersSaid(id, 'koi.matsu', s.title) : castleCallersSaid(id, 'koi.ato')];
}
/** what one can say to him */
function castleCallersPicks(who, ct) { const v = ct.visitor && who.id === 'v' + ct.visitor.id && CASTLE_VISITORS[ct.visitor.id]; return !v ? who.id === 'v' + CASTLE_KAIKEN.who && castleKaikenCan() ? [['kai:', '会見をはじめる', 'is-main'], ['bye', '失礼する']] : null : v.story ? [['kyaku:promise-now', 'いま語る', 'is-main'], ['kyaku:promise', 'あとで語ると約束する'], ['kyaku:later', 'またの機会に']] : [...v.picks.map((p, i) => ['kyaku:' + i, p[0]]), ['bye', 'またの機会に']]; }
function castleCallersAnswer(a) {
  const ct = ensureCastleTownState(), id = castleView.talk.who.id.slice(1), now = a === 'promise-now', r = answerCastleVisitor(ct, now ? 'promise' : /^\d$/.test(a) ? Number(a) : a); if (!r.ok) { castleTalkStep('bye'); return; } castleSave(); renderCastleHud(); if (now) { castleTalkStep('ask'); return; } if (id === CASTLE_KAIKEN.who && a === '0' && castleKaikenCan()) { castleView.kaiken = castleKaikenNew(ct, r.got); castleKaikenJiko(); return; }
  if (id === 'tsushinshi' && r.got && r.got.includes('祭り') && castleView.world && castleView.world.walk) { castleGyoretsu(r); return; } const line = castleCallersReply(id, r); if (line) { castleChat(line, [['bye', '失礼する', 'is-main']], castleCallersGot(r)); if (r.got) { castlePlaySound('koto'); castleApply({ animate: true }); } } else { castleTalkEnd(); castleCallersTold(r); }
}
/** what he answers himself; nothing when it is told of him */
const castleCallersReply = (id, r) => CASTLE_VISITORS[id].story ? castleCallersSaid(id, r.promise ? 'koi.yes' : 'koi.no') : CASTLE_VISITORS[id].aloud ? r.line : '';
const castleCallersGot = r => r.got && r.got.length ? `<p class="ct-got">${r.got.map(g => `<i>${escapeHtml(g)}</i>`).join('')}</p>` : '';
/** what comes of it is told, and shows at once all around */
function castleCallersTold(r) { const got = r.got.join('　'); castleApply({ animate: true }); if (r.got.includes('祭り')) castleCelebrate(r.line, got); else { castlePlaySound('koto'); castleCaption(r.line, got, 6800); } }

/** The envoys are met with a procession. It gets into line in the dark, and there one stands at the side of the street and sees it come: flutes, drums, the envoy and his people, and everybody in town */
async function castleGyoretsu(r) {
  const V = castleView, w = V.world, folk = castleCallersAt(w, 'tsushinshi').folk; let at = null;
  if (!w.walk) { castleApply({ animate: true }); at = w.gyo.start(folk); if (!at) { castleCallersTold(r); return; } castlePlaySound('matsuri'); castleCaption(r.line, r.got.join('　'), 7200); const e = w.gyo.list[4]; w.flyTo({ x: e.x, z: e.z - 9, yaw: 196, pitch: 9, dist: 30, lift: 2.4 }, 2.8); return; }
  castleTalkEnd(); (V.named ||= {})[castleHere(w)] = performance.now();
  await castleThrough(() => { castleApply({ animate: false }); castleCallers(w, true); at = w.gyo.start(folk); if (!at) return; const s = w.walk; if (s.horse) s.dismount(); s.land(at[0], at[1], at[2]); s.pitch = s.gp = -4; w.mix = null; V.named[castleHere(w)] = performance.now(); w.poke(4); }, 'taiko');
  if (at) castleCaption(r.line, r.got.join('　'), 7200); else castleCallersTold(r);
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
都では、こう問われて言葉に詰まるは、恥とされておじゃる。そなたなら、いかに。 | In the capital, it is a disgrace to have no answer to this. How would you reply?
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
[koi]
「{=0}」を、聞かせていただけませんか。 | Would you tell me your story, “{=0}”?
[koi.vmiyako]
「{=0}」を、聞かせてたもれ。 | Do tell me your story, “{=0}.”
[koi.vpadre]
「{=0}」ヲ、聞カセテクダサイ。 | Please tell me your story, “{=0}.”
[koi.vhinawa]
「{=0}」を、ひとつ聞かせてくんな。 | Let me hear your story, “{=0}.”
[koi.vjushoku]
「{=0}」を、お聞かせくださらんか。 | Would you share your story, “{=0}”?
[koi.vkodomo]
「{=0}」がいい！　聞かせて！ | “{=0}”! Tell us that one!
[koi.nobi]
「{=0}」は、これからいちばん伸びる話とうかがいました。聞かせていただけませんか。 | I hear “{=0}” has the most room to grow. Would you tell it to me?
[koi.nobi.vmiyako]
「{=0}」は、これからいちばん伸びる話とか。聞かせてたもれ。 | I hear “{=0}” has the most room to grow. Do tell it to me.
[koi.nobi.vpadre]
「{=0}」ハ、イチバン伸ビル話ト聞キマシタ。聞カセテクダサイ。 | I hear “{=0}” has the most room to grow. Please tell it to me.
[koi.nobi.vhinawa]
「{=0}」は、打てばまだまだ伸びる話だ。ひとつ聞かせてくんな。 | “{=0}” has plenty of room to grow. Let me hear it.
[koi.nobi.vjushoku]
「{=0}」は、これからいちばん伸びる話とか。お聞かせくださらんか。 | I hear “{=0}” has the most room to grow. Would you share it with me?
[koi.nobi.vkodomo]
「{=0}」って、もっとすごくなるんでしょ？　聞かせて！ | “{=0}” is going to get even better, isn't it? Tell us!
[koi.hitotsu]
「{=1}」を語れる話は、「{=0}」ひとつきりとうかがいました。聞かせていただけませんか。 | I hear “{=0}” is your only story about “{=1}”. Would you tell it to me?
[koi.hitotsu.vmiyako]
「{=1}」を語れる話は、「{=0}」ひとつきりとか。聞かせてたもれ。 | I hear “{=0}” is your only story about “{=1}”. Do tell it to me.
[koi.hitotsu.vpadre]
「{=1}」ヲ語レル話ハ、「{=0}」ダケト聞キマシタ。聞カセテクダサイ。 | I hear “{=0}” is your only story about “{=1}”. Please tell it to me.
[koi.hitotsu.vhinawa]
「{=1}」を語れる話は、「{=0}」ひとつきりだとな。ひとつ聞かせてくんな。 | I hear “{=0}” is your only story about “{=1}”. Let me hear it.
[koi.hitotsu.vjushoku]
「{=1}」を語れる話は、「{=0}」ひとつきりとか。お聞かせくださらんか。 | I hear “{=0}” is your only story about “{=1}”. Would you share it with me?
[koi.hitotsu.vkodomo]
「{=1}」のお話は、「{=0}」しかないんだって！　聞かせて！ | They say “{=0}” is your only story about “{=1}”! Tell us!
[koi.yes]
楽しみにお待ちしております。 | I look forward to it.
[koi.yes.vmiyako]
ほほ、楽しみに待っておじゃる。 | Ho ho, I shall look forward to it.
[koi.yes.vpadre]
楽シミニ、待ッテイマス。 | I will look forward to it.
[koi.yes.vhinawa]
おう、楽しみに待ってるぜ。 | Right, I'll look forward to it.
[koi.yes.vkodomo]
やったあ！　やくそくだよ！ | Hooray! It's a promise!
[koi.no]
では、またの折に。 | Another time, then.
[koi.no.vmiyako]
では、またの折を待つといたそう。 | Then I shall wait for another time.
[koi.no.vpadre]
デハ、マタ、コンド。 | Another time, then.
[koi.no.vhinawa]
そうかい。気が向いたら、いつでも言ってくんな。 | Fair enough. Just say so when you feel like it.
[koi.no.vkodomo]
うん、わかった。また、こんどね！ | OK. Next time, then!
[koi.matsu]
「{=0}」を、楽しみにお待ちしております。 | I look forward to hearing “{=0}.”
[koi.matsu.vmiyako]
「{=0}」を、待っておじゃりました。 | I have been waiting to hear “{=0}.”
[koi.matsu.vpadre]
「{=0}」ヲ、待ッテイマシタ。 | I have been waiting to hear “{=0}.”
[koi.matsu.vhinawa]
「{=0}」を聞けるのを、待ってたぜ。 | I've been waiting to hear “{=0}.”
[koi.matsu.vjushoku]
「{=0}」を、お待ちしておりましたぞ。 | I have been waiting to hear “{=0}.”
[koi.matsu.vkodomo]
「{=0}」、楽しみにしてたの！ | We've been looking forward to “{=0}”!
[koi.ato]
お世話になりました。もうじき、発つところです。 | Thank you for everything. We will be on our way soon.
[koi.ato.vroushi]
わしは、もうすこし、この町を見ていくよ。 | I think I will look around the town a little longer.
[koi.ato.vmurakami]
いい浜だ。潮がかわったら、船を出す。 | It's a fine beach. We sail when the tide turns.
[koi.ato.vkuki]
いい湊だ。潮がかわったら、船を出す。 | It's a fine harbour. We sail when the tide turns.
[koi.ato.vmiyako]
よい折でおじゃった。そろそろ、都へ戻るといたそう。 | It was a pleasure. I shall soon be returning to the capital.
[koi.ato.vpadre]
アリガトウゴザイマシタ。モウスグ、船ニ戻リマス。 | Thank you very much. I will go back to the ship soon.
[koi.ato.vhinawa]
邪魔したな。もうじき、仕事場に戻る。 | Thanks for having me. I'll be getting back to the forge soon.
[koi.ato.vjushoku]
どうぞ、ゆるりとしていきなされ。 | Please stay as long as you like.
[koi.ato.vkodomo]
もうすこし遊んだら、帰るね！ | We'll play a bit longer, then go home!
[koi.ato.vishaku]
おかげで助かります。お体を、どうぞお大事に。 | Thank you, that is a great help. Do look after yourself.
[koi.ato.vtougei]
ありがとうございます。きっと、いい器を焼きます。 | Thank you. We will make you some fine pots.
[koi.ato.vminshou]
ありがとう。とても、いい町です。 | Thank you. This is a very good town.
[koi.ato.vryukyu]
よい風を待って、島へ帰ります。 | We will wait for a good wind, then sail home to the islands.
[koi.ato.vcapitan]
世話になったな、友よ！　風がかわったら、船を出すぞ。 | Thank you, my friend! We sail when the wind turns.
[koi.ato.vmatsumae]
世話になりやした。凪のうちに、北へ帰りやす。 | Thanks for everything. I'll head back north while the sea is calm.
[koi.ato.vdaiku]
ありがとうごぜえやす。さっそく、取りかかりやす。 | Much obliged. We'll get right to work.
[koi.ato.vhanami]
花は、まだ散りませんよ。ごゆっくり。 | The blossoms aren't falling yet. Take your time.
[bye.guest]
では、またの折に。 | Another time, then.
[hint.street]
この問いなら、あのお話が、ぴったりではありませんか。 | For a question like this, I think that story of yours is a perfect fit.
あのお話はいかがです。この問いに、よく合いますよ。 | How about that story of yours? It goes well with this question.
[hint.street.man]
その問いなら、あの話がぴったりでさあ。 | For that one, you've got just the story, my lord.
あの話はどうです。ここで語るには、もってこいだ。 | How about that story? It's just right for this.
[hint.street.samurai]
この問いには、あの話こそふさわしゅうござる。 | That story of yours is the right answer to this, my lord.
[hint.street.so]
その問いには、あのお話がよう響きましょう。 | I believe that story will ring true with this question.
[hint.street.kuge]
それならば、あの話がよろしゅうおじゃる。 | In that case, that story would do very well.
[hint.street.nanban]
ソノ問イナラ、アノ話、ピッタリデス。 | For that question, that story is perfect.
[hint.street.kodomo]
あのお話がいい！　いちばん合うよ！ | That story! It fits the best!
[hint.street.guest]
それなら、あの話がよい。聞かせてもらえまいか。 | Then that story would be right. Will you tell it to me?
[hint.street.stage]
いよっ、あの話でたのむ！ | Hey, give us that one!
[ask.street.stage]
いよっ、待ってました！　今日は、どんな話を聞かせてくれるんだい。 | We've been waiting for you! What story will you tell us today?
[thanks.street.stage]
日本一！　これは、城下の語り草になるぞ。 | Best in Japan! The whole town will be talking about this.
[oi.street]
ひとつ、聞いてもよろしいですか。 | May I ask you one thing?
[oi.street.man]
ひとつ、聞いてもいいですかい。 | Mind if I ask you one thing?
[oi.street.samurai]
ひとつ、うかがってもよろしいか。 | May I put one question to you?
[oi.street.so]
ひとつ、お尋ねしてもよろしいかな。 | Might I ask you one thing?
[oi.street.kuge]
ひとつ、尋ねてもよろしゅうおじゃるか。 | Might one ask you something?
[oi.street.nanban]
ヒトツ、聞イテモ、イイデスカ。 | Can I ask you one thing?
[oi.street.kodomo]
ねえねえ、ひとつ聞いていい？ | Hey, can I ask you something?
[oi.street.guest]
では、ひとつだけ聞かせてほしい。 | Then let me ask you just one thing.
[oi.street.stage]
いよっ、そこんとこ、もうちょい聞かせてくれ！ | Hey, tell us a bit more about that part!
[oi.yokai]
……待て。ひとつだけ、聞かせてくれ。 | ...Wait. Let me ask you one thing.
……まだ、聞きたいことがある。 | ...There is still something I want to know.
……行く前に、教えてくれ。 | ...Before I go, tell me this.
[oi.yokai.nopperabo]
……お待ちなさい。ひとつだけ、聞かせてください。 | ...Wait, please. Let me ask you just one thing.
この顔に書いておきたいことが、まだひとつあります。 | There is one more thing I want written on this face.
[oi.yokai.yamabiko]
もうひとつ。もうひとつだけ。聞いたことのない話、して。 | One more. Just one more. Tell me something I have never heard.
[oi.ato]
なるほど。それで、よくわかりました。 | I see. Now it all makes sense.
[oi.ato.man]
なるほどねえ。腑に落ちやした。 | Right. Now I get it.
[oi.ato.samurai]
得心いたした。 | Now I am satisfied.
[oi.ato.so]
よう、わかりました。 | I understand it well now.
[oi.ato.kuge]
ほほ、そういうことでおじゃったか。 | Ho ho, so that is how it was.
[oi.ato.nanban]
ヨク、ワカリマシタ。 | Now I understand.
[oi.ato.kodomo]
そっかあ。そういうことだったんだ！ | Oh, so that's how it was!
[oi.ato.guest]
よくわかった。聞いてよかった。 | That makes it clear. I'm glad I asked.
[oi.ato.stage]
なるほど！　そうこなくっちゃ！ | There you go! That's what we wanted to hear!
[oi.ato.yokai]
……そうか。それが、聞きたかった。 | ...I see. That is what I wanted to hear.
……それなら、よい。 | ...Then all is well.
[oi.ato.yokai.nopperabo]
……ええ。忘れないように、書いておきます。 | ...Yes. I will write it down, so that I don't forget.
[oi.ato.yokai.yamabiko]
はじめて聞いた。はじめて、聞いた。 | That is new to me. That is new to me.
[bye.stage]
もう一幕！　もう一幕！ | One more act! One more act!
`;
CASTLE_BOOKS.push(CASTLE_KATA_TEXT);

// ==================== SOMEBODY ONLY LISTENS ====================
/** One is listened to: nothing is recorded, and nothing leaves the page. All that is asked is whether somebody speaks, and for how long. K.need: how many seconds of voice; K.least: the part of it that will do; K.rest: how long a silence ends it; K.hide: the words are covered. same(): is this still what one is doing? draw(): its page. While K.step is 'kiku', K holds spoken and still (seconds), voice, mic (is there one), ready and err */
async function castleMimi(K, same, draw) {
  castleHush(); const me = K.turn = (K.turn || 0) + 1, on = () => same() && K.step === 'kiku' && K.turn === me; Object.assign(K, { step: 'kiku', spoken: 0, still: 0, mic: false, ready: false, full: false, told: false, draw, p: { levels: [] }, at: performance.now() }); castleShizuka(true); draw();
  if (state.drillMicOn && typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); if (!on()) { s.getTracks().forEach(t => t.stop()); return; } K.stream = s; const c = getOrCreateTtsAudioCtx(); if (c.state !== 'running') await c.resume().catch(() => {}); K.an = c.createAnalyser(); K.an.fftSize = 2048; K.src = c.createMediaStreamSource(s); K.src.connect(K.an); K.rate = c.sampleRate; K.buf = new Float32Array(K.an.fftSize); K.mic = true; } catch { if (!on()) return; K.err = true; K.mic = false; } if (!on()) return; K.ready = true; K.at = performance.now(); draw();
}
/** the line that fills while one is heard */
const castleMimiHtml = K => `<div class="ct-tsuge is-run ct-mc-koe${K.full ? ' is-kept' : ''}" id="ct-mc-koe"><small>${K.mic || !K.ready ? '声' : '刻'}</small><b id="ct-mc-nokori">${K.full ? '届いた' : '声に出して言う'}</b><p><span id="ct-mc-how">${!K.ready && state.drillMicOn ? '声が届くのを待っている' : K.full ? '最後まで言ったら、終わり' : K.mic ? '声は聞くだけで、録らない' : '言いおえたら、押す'}</span><i><u></u></i></p></div>`;
/** once a picture while one speaks. Gives true once enough has been said and it has been quiet for a while */
function castleMimiFrame(K, now = performance.now()) {
  if (!K.ready) return false; const dt = Math.min(.1, (now - K.at) / 1000); K.at = now; K.voice = !K.mic; if (K.mic) { K.an.getFloatTimeDomainData(K.buf); K.voice = prompterHears(K.p, K.buf, K.rate); } if (K.voice) { K.spoken += dt; K.still = 0; } else { K.still += dt; if (K.spoken && K.still < VOICE.breath) K.spoken += dt; }
  const u = Math.min(1, K.spoken / K.need), full = u >= 1, el = castleEl('ct-mc-koe'), how = castleEl('ct-mc-how'); if (el) { el.style.setProperty('--u', u.toFixed(3)); if (full && !K.full) { K.full = true; el.classList.add('is-kept'); castleEl('ct-mc-nokori').textContent = '届いた'; how.textContent = '最後まで言ったら、終わり'; } } if (K.mic && !K.spoken && K.still > 8 && !K.told) { K.told = true; if (how) how.textContent = castleLines('michi.matsu')[0]; }
  if (K.hide && K.mic && !full && K.still > CASTLE_KATA.stuck) { K.hide = false; K.draw(); } /* whoever is stuck sees the words again */ return full && K.mic && K.still > K.rest;
}
/** the last word is said. Gives how many seconds were heard, or 0 as long as it was too little: then it goes on */
function castleMimiDone(K) { if (K.step !== 'kiku' || !K.ready) return 0; if (K.spoken < K.need * K.least) { castlePlaySound('dame'); const h = castleEl('ct-mc-how'); if (h) h.textContent = castleLines('michi.matsu')[0]; return 0; } const secs = Math.max(1, Math.round(K.spoken)); castleMimiShut(K); return secs; }
/** it is paid like any small thing one says */
function castleMimiPay(secs, label) { const ct = ensureCastleTownState(), r = awardCastlePractice('turn', { secs, label, quiet: true }); ct.news = ct.news.filter(n => n.k !== 'extra'); castleSave(); castlePlaySound('suzu'); if (r.totalGain) castleUkuHere('金 +' + r.totalGain, 'gain'); renderCastleHud(); return r.totalGain; }
/** nobody listens any more */
function castleMimiShut(K) { if (K.stream) { K.stream.getTracks().forEach(t => t.stop()); K.stream = null; } if (K.src) { K.src.disconnect(); K.src = null; } if (K.step === 'kiku') castleShizuka(false); K.step = 'mae'; K.ready = false; K.full = false; }

// ==================== WHAT THEY ASK BACK ====================
/** Whoever has heard a story to its end asks one thing more, as they do in an interview: about one's own part, the road not taken, where the number comes from, or what one would do differently. The answers are those that are written down with the story (its probes), and each has a card of its own (js/37). need: seconds of voice that are asked for, at least and at most; ask: the same question in other words */
const CASTLE_OI = {
  need: [4, 12],
  ask: {
    jibun: ['What was your own part in this?', 'Which part of this was yours, and not the team’s?', 'What did you yourself decide?'],
    hoka: ['What else did you consider, and why didn’t you do that?', 'What was the other option, and what would it have cost?', 'Why this way, and not the obvious one?'],
    akashi: ['How do you know it worked?', 'Where does that number come from?', 'What did you look at to be sure?'],
    naosu: ['What would you do differently today?', 'If you had to do it again, what would you change first?', 'Looking back, what did you miss at the time?']
  }
};
/** What is asked back about a story: of the things written down with it the one that is known least. done: those that have been asked already. Null when there is nothing (more) to ask */
function castleOiOf(ct, sid, done = []) {
  const s = (state.stories || []).find(q => q && q.id === sid), P = s && s.probes || {}, box = k => { const c = castleToiCard(ct, sid + '|' + k); return c ? c.box : -1; }, k = Object.keys(CASTLE_OI.ask).filter(q => !done.includes(q) && castleTidy(P[CASTLE_FUKA[q][0]])).sort((a, b) => box(a) - box(b) || castleHash(sid + a + ct.steps) - castleHash(sid + b + ct.steps))[0]; if (!k) return null;
  const A = CASTLE_OI.ask[k], a = castleTidy(P[CASTLE_FUKA[k][0]]), words = CASTLE_JA.test(a) ? 0 : a.split(' ').length, [low, high] = CASTLE_OI.need; return { k, q: A[(ct.steps + (ct.tachi && Object.keys(ct.tachi).length || 0)) % A.length], a, need: Math.max(low, Math.min(high, words * .28)), least: .6, rest: 1.6, hide: true, step: 'mae', spoken: 0 };
}
/** two of the seven ask in a way of their own */
const castleOiYo = (key, k) => { const L = castleLines(key + '.' + k); return L.length ? L : castleLines(key); };
/** n: how many of them, one after another. Gives false when there is nothing to ask */
function castleOiBegin(K, n = 1) { const T = castleView.talk, O = T && castleOiOf(ensureCastleTownState(), K.q.storyId, K.asked ||= []); if (!O) return false; K.asked.push(O.k); K.oi = O; O.left = n - 1; O.line = castlePickBy(K.foe ? castleOiYo('oi.yokai', K.foe) : castleSaid(T.who, 'oi.street'), castleHash(K.q.storyId + O.k)); castleKataDraw(); castleSpeakEnglish(O.q, T.q.m, T.q.seed); return true; }
function castleOiDraw(K, head) {
  const O = K.oi, q = `<blockquote class="ct-chat-q" lang="en" data-raw>${escapeHtml(O.q)}</blockquote>`, a = castleToiText(escapeHtml(O.a), 'is-koe is-naga'), el = castleEl('castle-chat'), see = O.hide ? [['oi:miru', '答えの文を見る']] : [];
  if (O.step === 'kiku') castleSpeech(el, { ...head, body: q + (O.hide ? '' : a) + castleMimiHtml(O), picks: [['oi:ieta', '言いおえた', 'is-main'], ...see, ['oi:yame', 'やめる']] });
  else if (O.step === 'ato') castleSpeech(el, { ...head, lines: [O.line], body: `<div class="ct-kotae is-hit"><small class="ct-toi-mark">帳面の答え</small>${castleToiText(escapeHtml(O.a), 'is-kotae')}</div>${O.gold ? `<div class="ct-toi-foot"><span class="ct-got"><i>金 +${O.gold}</i></span></div>` : ''}`, picks: [['oi:on', 'つづき', 'is-main']] });
  else castleSpeech(el, { ...head, lines: [O.line], body: q + (O.hide ? '<p class="ct-toi-note">答えは、帳面にある。まず、思い出して言う</p>' : a) + (O.err ? '<p class="ct-toi-note">声が届いていない。刻だけ計る</p>' : ''), picks: [['oi:koe', '声に出して答える', 'is-main'], ...see, ['oi:yame', 'いまは答えない']] });
}
function castleOiStep(a) {
  const V = castleView, K = V.kata, O = K && K.oi, T = V.talk; if (!O || !T) return; const on = () => { castleMimiShut(O); K.oi = null; if (a === 'on' && O.left > 0 && castleOiBegin(K, O.left)) return; if (K.calm) castleKataAto(K); else { castleKataDraw(); castleKataGold(O.gold || 0); } };
  switch (a) {
    case 'koe': castleMimi(O, () => V.kata === K && K.oi === O, castleKataDraw); break;
    case 'miru': O.hide = false; castleKataDraw(); break;
    case 'ieta': {
      const own = O.hide, heard = O.mic, secs = castleMimiDone(O); if (!secs) break; let gold = castleMimiPay(secs, '聞き返しへの答え'); const ct = ensureCastleTownState(); if (own && heard) { const r = castleToiKeep(ct, K.q.storyId + '|' + O.k, true); gold += r.gold; castleSave(); } /* said without the page: that is known */ K.pay.push({ gold, lines: [], aside: true });
      O.gold = gold; O.step = 'ato'; O.line = castlePickBy(K.foe ? castleOiYo('oi.ato.yokai', K.foe) : castleSaid(T.who, 'oi.ato'), castleHash(O.k + K.q.storyId)); if (!K.foe) V.world.nod(.35); castleKataDraw(); castleAloud(O.line, T.q.m, T.q.seed); break;
    }
    case 'yame': if (O.step === 'kiku') { castleMimiShut(O); castleKataDraw(); } else on(); break;
    default: on();
  }
}

// ==================== ON THE SCREEN ====================
/** The whole of it. What changes from moment to moment is written into it by castleKataFrame, and the score by castleKataKohyo */
function castleKataDraw() {
  const V = castleView, K = V.kata, T = V.talk; if (!K || !T || K.hold) return; const { who } = T, ct = ensureCastleTownState(), stay = castleKataStay(who), h = who.trade ? castleHouse(T.p.home || '', who.trade) : null, e = castleErrandWith(who), head = { who: who.name, rank: [...new Set(h ? [h.name || h.kind, who.rank] : [who.rank])].join('・'), rankEn: castlePlaceEn(h && (h.name || h.kind), who.rank), hearts: Math.floor(castleBond(ct, who.id)), act: 'kata' }; K.face = ''; K.line = -2; K.sec = -1; K.html = '';
  if (K.oi) { castleOiDraw(K, head); return; }
  if (K.calm) { castleSpeech(castleEl('castle-chat'), { ...head, lines: K.thanks ? [K.thanks] : [], body: castleYoShizumaru(K), picks: [['miru', 'つづき', 'is-main']] }); return; }   /* what it has come to is told on the page after this one */
  if (K.step === 'katari' && K.err) castleSpeech(castleEl('castle-chat'), { ...head, body: castleKataQ(K.q, true) + `<p class="ct-chat-ja">声が、まだ町に届いていない。<small>マイクが閉じている。アドレスの横の印で許すと、届く。</small></p>`, picks: [['mata', 'もう一度試す', 'is-main'], ['toki', '録らずに、刻だけ計って語る'], V.kaiken ? ['kai:koko', 'ここまでにする'] : [stay ? 'top' : 'bye', 'またの機会に']] });
  else if (K.step === 'katari') { castleSpeech(castleEl('castle-chat'), { ...head, body: (K.foe ? castleYoTsuge(ct, K.foe, 'is-run') : '') + castleKataQ(K.q, true) + `<div class="ct-kata-aid" id="ct-kata-aid"></div>`, foot: castleKataFudeHtml(), picks: K.began ? [['owari', '語りおえる', 'is-main'], ...(state.drillAid === 'stuck' ? [['tasuke', '次のひとこと']] : []), ['naosu', '止めて、文を直す'], ['yameru', 'やめる']] : [['yameru', 'やめる']] }); castleKataFudeOpen(); }
  else {
    const taken = K.voice && speechCoach.retryByKey[K.key], silent = taken && taken.silent || K.voice && !K.pay.length && speechCoach.errorByKey[K.key], rate = K.rated === null && !silent && (K.pay.length || !K.voice && K.secs >= CASTLE_SPOKEN.step), give = e && e.done;
    const picks = silent ? [['kurikaesu', 'もう一度語る', 'is-main'], ['toki', '録らずに、刻だけ計って語る'], V.kaiken ? castleKaikenOn() : [stay ? 'top' : 'bye', 'またの機会に']] : rate ? CASTLE_KATA.rate.map((t, i) => ['rate:' + i, t, i === 1 ? 'is-main' : '']) : K.foe ? castleYoPicks(K, ct) : V.kaiken ? castleKaikenPicks(K, ct) : castleMichiHolds(who) ? castleMichiPicks() : give ? [['uketoru', '礼の品を受けとる', 'is-main'], ['naosu', 'いまの話の文を直す']] : [['tsugi', '次の話を語る', 'is-main'], ...(K.rated > 0 && !K.asked && castleOiOf(ct, K.q.storyId) ? [['oi:mae', '聞き返しに答える']] : []), ['kurikaesu', 'もう一度語る'], ['naosu', 'いまの話の文を直す'], ['bye', who.role === 'stage' ? '舞台を降りる' : '失礼する']];
    const A = K.after; castleSpeech(castleEl('castle-chat'), { ...head, ...(A ? { who: A.who.name, rank: A.who.rank, rankEn: castlePlaceEn('', A.who.rank), hearts: 0 } : {}), lines: silent ? [] : A ? [A.line] : K.thanks ? [K.thanks] : [], body: `<div class="ct-kata-ato" id="ct-kata-ato"></div>`, picks }); if (rate) castleEl('castle-chat').querySelector('.ct-chat-picks').insertAdjacentHTML('afterbegin', `<small class="ct-kata-rate">いまの語りは、どうだった？</small>`); castleKataKohyo();
  }
}
/** The page with what it has brought, and the gold flying to it. On the road the shade goes first, and then somebody who came along says what there is to say */
async function castleKataAto(K) {
  if (K.hold) return; const V = castleView, w = V.world; K.calm = false; if (K.foe && V.michi) { const C = castleEl('view-castle').classList; K.hold = true; C.add('is-blow'); w.yo.leave(); castlePlaySound('suzu'); await castleWait(castleStill() ? 60 : 1500); C.remove('is-blow'); K.hold = false; if (V.kata !== K || !V.talk) return; K.after = castleMichiAfter(K.foe); }
  castleKataDraw(); castleKataGold(K.pay.reduce((a, p) => a + p.gold, 0));
}
/** Gold, and then the judgement on the words when it comes: while it is awaited, the queue it waits in, why it did not come, or what it says */
function castleKataKohyo() {
  const K = castleView.kata, el = castleEl('ct-kata-ato'); if (!K || K.step !== 'ato' || !el) return; const C = speechCoach, e = escapeHtml, r = C.lastResultByKey[K.key], got = r && r.ts >= K.ended - 4000 ? r : null, take = C.retryByKey[K.key], err = C.errorByKey[K.key], wait = typeof takesFor === 'function' && takesFor(K.key).length, gold = K.pay.reduce((a, p) => a + p.gold, 0), notes = [...new Set(K.pay.flatMap(p => p.lines || []))].slice(0, K.foe ? 2 : 4);
  const pay = gold ? `<p class="ct-got ct-kata-gold"><i>金 +${castleNum(gold)}</i>${notes.map(t => `<span>${e(t)}</span>`).join('')}</p>` : ''; let body = '';
  if (K.voice && (take && take.silent || err && !K.pay.length && !C.evaluatingByKey[K.key] && !got)) body = `<p class="ct-kata-kara"><b>${take && take.silent ? '声が、聞こえなかった' : '短くて、語りにならなかった'}</b><small>${take && take.silent ? 'もう一度、相手に届く声で。減るものは、何もない。' : '3秒よりも長く、声に出して語る。'}</small></p>`;
  else if (got) body = castleKataScore(got);
  else if (K.voice && window.SB_DEMO && K.pay.length) body = `<p class="ct-kata-kara"><b>この見本では、講評は止めてある</b><small>自分の町では、点数と、よかった所と、次のひと工夫が、ここに出る。</small></p>`;
  else if (K.voice && wait) body = `<p class="ct-kata-kara"><b>講評は、あとで届く</b><small>書き役の手がふさがっている。届いたら、町に知らせが入る。次の話に進んでよい。</small></p>`;
  else if (K.voice && err && K.pay.length) body = `<p class="ct-kata-kara"><b>講評が、届かなかった</b><small>語りの金は、もう受けとっている。</small></p><button type="button" class="ct-kata-btn" data-act="kata" data-id="kohyo">もう一度、講評を頼む</button>`;
  else if (K.voice && K.pay.length) body = `<p class="ct-kata-kara is-machi"><b>講評を待つ</b><small>声を聞きかえしている。そのあいだに、自分で出来を決めてよい。</small></p>`;
  else if (K.voice) body = `<p class="ct-kata-kara is-machi"><b>声を聞いている</b></p>`;
  else if (K.secs < CASTLE_SPOKEN.step) body = `<p class="ct-kata-kara"><b>10秒に届かない</b><small>10秒よりも長く語ると、稽古になる。</small></p>`;
  else if (!K.voice && K.pay.length) body = `<p class="ct-toi-note">声は録っていない。刻だけで数えた</p>`;
  const html = castleYoHtml(K) + pay + body; if (K.html === html) return; K.html = html; el.innerHTML = html; castleMoreSoon();
}
/** The judgement: one number large, five marks as strokes of the brush, one thing that was good, one that was missing, one to do next, and three words to say again. Under it, for whoever wants to read it, what was heard */
function castleKataScore({ evalData: d, prevScore, audioUrl }) {
  const e = escapeHtml, S = d.scores || {}, n = Math.round(d.totalScore || 0), up = Number.isFinite(prevScore) && n !== prevScore ? n - prevScore : 0, bar = ([k, t]) => { const v = Math.max(0, Math.min(20, Number(S[k]) || 0)); return `<li><span>${t}</span><i style="--v:${(v / 20).toFixed(2)}"></i><b data-raw>${v}</b></li>`; }, text = t => `<p class="ct-kata-say" data-raw>${e(t)}</p>`;
  const part = (t, h, wide) => `<section${wide ? ' class="is-wide"' : ''}><h4>${t}</h4>${h}</section>`, fixes = (d.pronunciationFixes || []).filter(f => f && f.phrase).slice(0, 3), next = d.nextAction || d.summaryJa, good = (d.goodPoints || []).find(Boolean), gap = (d.contentGaps || []).find(Boolean), heard = String(d.transcript || '').trim();
  return `<div class="ct-kata-kohyo"><div class="ct-kata-ten"><p><b data-raw>${n}</b><small>点</small>${up ? `<em class="${up > 0 ? 'is-up' : ''}" data-raw>${up > 0 ? '+' : '−'}${Math.abs(up)}</em>` : ''}</p>${audioUrl ? `<button type="button" class="ct-kata-btn" data-act="kata" data-id="jibun">自分の語りを聞く</button>` : ''}</div><ul class="ct-kata-bo">${CASTLE_KATA.axes.map(bar).join('')}</ul>`
    + (good ? part('よかった所', text(good)) : '') + (gap ? part('足りない所', text(gap)) : '') + (next ? part('次のひと工夫', text(next), good && gap) : '')
    + (fixes.length ? part('言いなおすとよい所', `<ul class="ct-kata-hatsuon">${fixes.map(f => `<li><button type="button" class="ct-kata-btn" data-act="kata" data-id="kiku:${d.pronunciationFixes.indexOf(f)}">聞く</button><b lang="en" data-raw>${e(f.phrase)}</b><span data-raw>${e(f.tip || f.issue || '')}</span></li>`).join('')}</ul>`, true) : '')
    + (heard ? `<section class="is-wide ct-kata-kiki"><button type="button" class="ct-kata-btn" data-act="kata" data-id="kiki" aria-expanded="false">聞きとった言葉</button><p class="ct-kata-say" lang="en" data-raw hidden>${e(heard)}</p></section>` : '') + '</div>';
}
/** a button of the page */
function castleKataStep(id) {
  const V = castleView, K = V.kata || V.kaiken && V.kaiken.read, T = V.talk, [k, a] = String(id).split(':'); if (k === 'aid' || k === 'mic') { castlePlaySound('fumi'); castleKataSet(k); return; } if (!K || !T || K.hold) return; /* the page is away for a moment, and what was on it is not to be pressed */ if (K.step === 'ato') castlePlaySound('fumi');
  switch (k) {
    case 'owari': castleKataFinish(); return;
    case 'miru': if (!castleOiBegin(K, Object.keys(CASTLE_YOKAI).indexOf(K.foe) < 3 ? 1 : 2)) castleKataAto(K); return; /* the further one has come, the more like an interview it is */
    case 'oi': if (a === 'mae') castleOiBegin(K); else castleOiStep(a); return;
    case 'tasuke': if (prompter && prompter.shown) movePrompter(1); else askPrompter(); return; /* a line is there already: the one after it */
    case 'naosu': castleKataMend(); return;
    case 'yameru': castleKataAgain(); return;
    case 'mata': case 'toki': { const voice = k === 'mata'; K.step = 'katari'; K.voice = voice; Object.assign(K, { began: 0, ended: 0, err: '', pay: [], rated: null, ink: [], calls: 0, sec: -1, html: '' }); castleKataOpen(K); return; }
    case 'rate': castleKataRate(Number(a)); return;
    case 'tsugi': castleKataNext(); return;
    case 'kurikaesu': castleKataAgain(); return;
    case 'kohyo': retryFailedEvaluation(K.key); castleKataKohyo(); return;
    case 'kiku': { const r = speechCoach.lastResultByKey[K.key], f = r && (r.evalData.pronunciationFixes || [])[Number(a)]; if (f && f.phrase) castleSpeakEnglish(f.phrase, 'p_tono', .3); return; }
    case 'kiki': { const b = castleEl('ct-kata-ato').querySelector('.ct-kata-kiki button'), p = b && b.nextElementSibling; if (p) { p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); castleMoreSoon(); } return; }
    case 'jibun': { const r = speechCoach.lastResultByKey[K.key]; if (!r || !r.audioUrl) return; if (K.sound && !K.sound.paused) { K.sound.pause(); return; } castleHush(); K.sound = new Audio(r.audioUrl); castleDuck(true); K.sound.onended = K.sound.onpause = () => castleDuck(false); K.sound.play().catch(() => castleDuck(false)); return; }
    default: castleKataEnd(); castleTalkStep(id);
  }
}
/** the keys while a story is told, and after it. Space ends it, but not the press that began it */
function castleKataKey(e) {
  const V = castleView, K = V.kata, k = e.key.toLowerCase(), use = () => { e.preventDefault(); e.stopPropagation(); return true; }; if (k === 'tab') return false; if (K.queue) return use(); if (k === 'escape') { if (!e.repeat) { if (K.oi) { castleOiStep(K.oi.step === 'ato' ? 'on' : 'yame'); return use(); } if (K.step === 'katari') castleKataStep('yameru'); else if (K.foe || castleMichiHolds(V.talk.who)) castleMichiAway(); else if (V.kaiken) castleKataStep('kai:koko'); else { const T = V.talk; castleTalkEnd(); if (T.kata) castleKataLeave(); } } return use(); }
  if (K.step === 'katari' && K.began) { if (k === 'e' || k === 'enter' || k === ' ') { const b = e.target.closest && e.target.closest('button'); if (b && k !== 'e' && b.dataset.id !== 'owari') return false; if (!e.repeat && castleKataTime(K) > CASTLE_KATA.hold) castleKataStep('owari'); return use(); } if (k === 'f') { if (!e.repeat) castleKataMend(); return use(); } if (/^[1-9]$/.test(k) && castleKataTime(K) > CASTLE_KATA.hold) { castlePickKey(e); return use(); } /* the numbers on the buttons */ prompterKey(e.key); return use(); }
  return castlePickKey(e) || (k !== 'enter' && k !== ' ' ? use() : false);
}

// ==================== WHAT MOVES WHILE ONE SPEAKS ====================
/** once a picture: the voice, the time, the help, whoever nods, and whoever comes to listen. When the last word is said everything stands still: what is on the screen then is what is paid for */
function castleKataFrame(w) {
  const K = castleView.kata; if (K && K.oi) { if (K.oi.step === 'kiku' && castleMimiFrame(K.oi)) castleOiStep('ieta'); return; } if (!K || K.step !== 'katari' || !K.began || K.voice && !speechCoach.recording || speechCoach.heldAt) return; const now = performance.now(), dt = Math.min(.1, (now - (K.at || now)) / 1000), t = castleKataTime(K), p = prompter, an = K.voice && speechCoach.micHandle && speechCoach.micHandle.analyser; K.at = now; let lv = 0;
  if (an) { K.buf = K.buf && K.buf.length === an.fftSize ? K.buf : new Float32Array(an.fftSize); an.getFloatTimeDomainData(K.buf); let s = 0; for (const v of K.buf) s += v * v; const db = 10 * Math.log10(s / K.buf.length + 1e-9); K.top = Math.max(-34, db, (K.top ?? -34) - dt * .6); lv = Math.max(0, Math.min(1, (db - K.top + 30) / 30)); }
  K.level += (lv - K.level) * (1 - Math.exp(-dt * (lv > K.level ? 16 : 7)));
  // a pause after a few words: they nod, as people do who follow somebody. With the clock alone nobody can hear the pauses
  if (an && p) { const talks = p.quiet < .35 && p.spoken > 0; if (talks) { K.run += dt; K.still = 0; } else { K.still = (K.still || 0) + dt; if (K.run >= 3 && K.still > .45 && K.still < 1.3) { K.run = 0; if (!K.foe) w.nod(.09 + .09 * Math.random()); } } } else { K.run += dt; if (K.run > (K.next ||= 9 + 7 * Math.random())) { K.run = 0; K.next = 0; if (!K.foe) w.nod(.1); } }
  while (K.calls < CASTLE_KATA.come.length && t >= CASTLE_KATA.come[K.calls]) { K.calls++; if (K.foe) w.yo.hurt = .8; else if (!castleView.michi) w.hearers.call(); }
  const sec = Math.floor(t); if (sec !== K.sec) { K.sec = sec; castleEl('view-castle').classList.toggle('is-nori', sec >= CASTLE_KATA.nori); const el = castleEl('ct-kata-jikan'), b = castleEl('ct-kata-bu'), E = castleKataEnds(), i = E.findIndex(q => t < q); if (el) { el.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); el.classList.toggle('is-over', i < 0); } if (b) { const [n, s] = CASTLE_KATA.parts[i < 0 ? 2 : i]; b.innerHTML = i < 0 ? `<b>2分をこえた</b><span>ひとことで、結ぶ</span>` : `<b>${n}</b><span>${s}</span>`; } }
  if (p) p.mum = Boolean(K.foe && CASTLE_YOKAI[K.rei ||= castleYoWord(ensureCastleTownState(), K.foe)].rei.sora); castleKataAid(p); castleKataFude(K, t, p); if (K.foe) { castleYoFrame(K, w, t, p); castleMichiStill(K); }
}
/** the help under the question, as it stands in js/32: a hint how to call it, the line that is next, or the whole script */
function castleKataAid(p) {
  const K = castleView.kata, box = castleEl('ct-kata-aid'); if (!box) return; const L = p ? p.lines : [], page = p && p.aid !== 'stuck', kind = !L.length ? 'none' : page ? 'page' : p.shown ? 'line' : 'wait', at = kind === 'line' || kind === 'page' ? Math.min(L.length - 1, p.shown === 'quiet' ? p.from.line : prompterAt(p)) : -1, face = [kind, p && p.aid, p && p.storyId, p && p.mum, castleLang()].join('|'); if (K.face === face && K.line === at) return;
  const kept = K.face === face, ln = (i, c) => L[i] ? `<p class="${c}"${CASTLE_JA.test(L[i].text) ? '' : ' lang="en"'} data-raw>${escapeHtml(L[i].text)}</p>` : ''; K.face = face; K.line = at;
  if (kind === 'none') { box.innerHTML = ''; return; } if (kind === 'wait') { box.innerHTML = `<p class="ct-kata-wait">${K.voice && !p.mum ? `${PROMPTER.quiet}秒黙ると、次のひとことが出る` : '「次のひとこと」を押すと、次の行が出る'}</p>`; return; }
  if (kind === 'line') { box.innerHTML = `<div class="ct-kata-line${kept ? '' : ' is-new'}">${ln(at - 1, 'is-past')}${ln(at, 'is-now')}${ln(at + 1, 'is-next')}</div>`; return; }
  if (!kept) box.innerHTML = `<div class="ct-kata-page">${L.map((l, i) => ln(i, '')).join('')}</div>`; const sheet = box.firstElementChild, rows = [...sheet.children]; rows.forEach((r, i) => { r.className = i < at ? 'is-past' : i === at ? 'is-now' : 'is-next'; }); const now = rows[at]; if (now) sheet.scrollTo({ top: Math.max(0, now.offsetTop - sheet.clientHeight * .3), behavior: kept && !castleStill() ? 'smooth' : 'auto' });
}
/** the brush: the voice, written from left to right over the two minutes, with the three parts of an answer under it */
function castleKataFudeHtml() { const E = castleKataEnds(), x = s => (Math.min(s, 120) / 120 * CASTLE_KATA.two * 100).toFixed(1); return `<div class="ct-kata-kata"><div class="ct-kata-when"><b id="ct-kata-jikan" data-raw>0:00</b><p id="ct-kata-bu"></p></div><canvas class="ct-kata-fude" id="ct-kata-fude" aria-hidden="true"></canvas><div class="ct-kata-ma" aria-hidden="true">${CASTLE_KATA.parts.map(([n], i) => `<span data-en="${['Scene', 'What you did', 'Close'][i]}" style="left:${i ? x(E[i - 1]) : 0}%">${n}</span>`).join('')}<span class="is-end" style="left:${x(120)}%" data-raw>2:00</span></div></div>`; }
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
