// Module 40: The seven yokai, and the shrine deep in the mountains. Words that were swallowed in an interview instead of said have become creatures, and seven of them stand round the town. Each one is a habit. A story told aloud before it is a stroke of the sword.
// What one does is the practice itself, told as in js/39 and paid as always by js/17. This page holds who the seven are, what the god of the shrine says against each, what a stroke is worth, and how it is seen.

/** yokai: its name, the habit it is, what it does, where it stands. rei: the word of the god, and how one keeps to it. ask, hit, sore, end: what it says when one comes, when it has been struck, when it has been struck although the word was not kept, and when it goes. In the same two languages as every book of js/23 */
const CASTLE_YOKAI_TEXT = `
[yokai.mikoshi]
見越し入道 | Mikoshi-nyudo
黙りこむ癖 | the habit of falling silent
人が黙るたびに、大きくなって見おろす。 | Each time you fall silent, it grows taller and looms over you.
宮の鳥居 | the gate of the shrine
[rei.mikoshi]
黙るな | Do not fall silent
声に出して、30秒より長く語る | Speak out loud for more than 30 seconds
[ask.yokai.mikoshi]
どうした。口が、きけぬのか。ならば、もっと見あげるがいい。 | What is it? Have you lost your tongue? Then look up at me, higher and higher.
[end.yokai.mikoshi]
なんだ……しゃべれるではないか。 | Well... so you can speak after all.

[yokai.nurikabe]
塗壁 | Nurikabe
原稿に頼る癖 | the habit of leaning on the script
覚えた文の外へ、一歩も出させない。 | It will not let you take one step outside the lines you learned.
古い関所の門 | the gate of the old barrier
[rei.nurikabe]
頼るな | Do not lean on the script
助けを見ずに、自分の言葉で語る | Tell it in your own words, without looking at the prompts
[ask.yokai.nurikabe]
ここは通さぬ。紙を見ねば、なにも言えまい。 | You shall not pass. Without your paper, you have nothing to say.
[hit.yokai.nurikabe]
ぐ……ひびが、入った。 | Ugh... I am cracking.
[toki.yokai]
刻だけは、たしかに流れた。……声のほうは、ここまで届いておらぬぞ。 | The time went by, I grant you that. ... But no voice has reached me here.
また、刻だけか。次は、その声を聞かせてみろ。 | Only the clock again? Next time, let me hear that voice of yours.
[sore.yokai.nurikabe]
紙を、見たな。……だが、いまの声は、効いた。 | You looked at your paper. ...But I felt that voice.
[end.yokai.nurikabe]
……くずれる。通れ。この道は、もうおまえのものだ。 | I am... falling. Go through. This road is yours now.

[yokai.yamabiko]
山彦 | Yamabiko
同じ話ばかりする癖 | the habit of telling the same story
どこで何を聞かれても、いつもの話をくり返す。 | Whatever you are asked, it repeats the same old story.
湖の北の谷 | the valley north of the lake
[rei.yamabiko]
くり返すな | Do not repeat yourself
しばらく語っていない話を語る | Tell a story you have not told for a while
[ask.yokai.yamabiko]
またあの話だろ。あの話だろ。あの話だろ。 | That story again, right? That story again? Again?
[hit.yokai.yamabiko]
あれ……知らない話だ。まねが、できない。 | Huh... I don't know this one. I can't copy it.
[sore.yokai.yamabiko]
その話なら、知ってる。知ってる。……なのに、痛い。 | I know that one. I know it... So why does it hurt?
[end.yokai.yamabiko]
話が、たくさん。たくさん。……こだまは、もう帰る。 | So many stories. So many... This echo is going home.

[yokai.kamaitachi]
鎌鼬 | Kamaitachi
早口になる癖 | the habit of rushing
あわてた言葉を、風に乗せて切り散らす。 | It cuts hurried words to pieces in the wind.
里の奥の風の原 | the windy fields beyond the village
[rei.kamaitachi]
急ぐな | Do not hurry
1分より長く、間をとって語る | Speak for more than a minute, and leave pauses
[ask.yokai.kamaitachi]
はやく、はやく。息をつく間に、斬ってしまうぞ。 | Faster, faster! Stop for breath, and I will cut you.
[hit.yokai.kamaitachi]
おまえ……この風の中で、急がないのか。 | You... do not hurry, even in this wind?
[sore.yokai.kamaitachi]
速い、速い。……それでも、いまのは、効いた。 | Quick, quick! ...And still, I felt that one.
[end.yokai.kamaitachi]
風が、やんだ。……いい声だった。 | The wind has dropped. ...That was a good voice.

[yokai.tsuchigumo]
土蜘蛛 | Tsuchigumo
話が長くなる癖 | the habit of going on too long
終わらない話の糸で、聞く人をからめとる。 | It ties up the listener in the thread of a story that never ends.
山奥の竹の道 | the bamboo road in the mountains
[rei.tsuchigumo]
結べ | Wrap it up
40秒から2分のあいだで、話を結ぶ | End the story between 40 seconds and 2 minutes
[ask.yokai.tsuchigumo]
もっと話せ、もっと。糸なら、いくらでもある。 | Tell me more, and more. I have all the thread in the world.
[hit.yokai.tsuchigumo]
わしの糸を……切ったな。 | You... cut my thread.
[sore.yokai.tsuchigumo]
糸は、まだ切れておらぬ。……だが、ゆるんだ。 | My thread still holds. ...But it is looser now.
[end.yokai.tsuchigumo]
糸が、尽きた。残りは、町の帯にでもするがいい。 | My thread has run out. Let the town weave the rest of it into a sash.

[yokai.nopperabo]
のっぺらぼう | Nopperabo
数をぼかす癖 | the habit of leaving out the numbers
顔も話も、つるりとして、なにも残らない。 | Its face and its story are both smooth and blank, and nothing stays with you.
東の浜 | the eastern beach
[rei.nopperabo]
数えよ | Name the number
話の数を言い当ててから語る | Name the number in the story, and then tell it
数をひとつ足して、語る | Put one number in, and tell it
[ask.yokai.nopperabo]
わたしの顔、なにも書いてないでしょう。あなたの話も、そう。……あの数は、いくつでしたか。 | There is nothing written on my face, is there? Your story is the same. So... what was that number?
[kazu.hit]
……ええ。その数です。 | ...Yes. That is the number.
[kazu.miss]
ほら、忘れている。では、いま覚えて、語りなさい。 | You see, you forgot. Then learn it now, and tell me.
[kazu.nai]
数のない話。……ひとつでいい。数を、足してください。 | A story without numbers. Just one will do. Please put a number in it.
[hit.yokai.nopperabo]
数が……顔に、しみてくる。 | The numbers... are sinking into my face.
[sore.yokai.nopperabo]
いま覚えた数でも……しみますね。 | Even a number you learned only now... sinks in.
[end.yokai.nopperabo]
見えます。あなたの話も、わたしの顔も。 | I can see them now. Your story, and my own face.

[yokai.kokuryu]
黒龍 | Kokuryu
言葉を飲みこむ癖 | the habit of swallowing your words
言えないままの言葉を、ぜんぶ飲みこんで育った。 | It grew by swallowing every word that was never said.
宮の御神木 | the sacred tree of the shrine
[rei.kokuryu]
語れ | Speak
[ask.yokai.kokuryu]
われは、おまえが飲みこんだ言葉。すべて、ここにある。 | I am every word you ever swallowed. They are all here.
[hit.yokai.kokuryu]
まだだ。のどの奥に、まだ残っている。 | Not yet. There is more, deep in your throat.
思い出したぞ。おまえは、これが言いたかったのだ。 | I remember now. This is what you wanted to say.
その声だ。その声を、待っていた。 | That voice. That is the voice I was waiting for.
[end.yokai.kokuryu]
語れ。これからは、われが聞いていよう。 | Speak. From now on, I will be listening.

[oku.1]
ようこそ、ここまで。ここは言霊の宮。声に出した言葉にだけ、力を貸す神さまがおられます。 | Welcome. You have come a long way. This is the Shrine of the Spoken Word. The god here lends strength only to words that are said aloud.
[oku.2]
ここ一番で飲みこまれた言葉が、七体の妖になり、町を囲んでおります。一体一体が、言葉につまる癖なのです。 | The words people swallowed when it mattered most have turned into seven yokai, and they surround the town. Each one is a habit that stops people from speaking.
[oku.3]
神さまのお告げは、いつもひとこと。それを守って、妖の前で殿の話を語られませ。その声が、太刀になります。 | The god always speaks in a few short words. Keep to them, and tell your own story in front of the yokai. Your voice will be the sword.
[oku.again]
お待ちしておりました。お告げが、ひとつ下りております。 | I have been waiting for you. The god has spoken.
[oku.koe]
殿、こちらへ。 | This way, my lord.
……森が、聞いております。 | ...The forest is listening.
[oku.all]
七体すべて、鎮まりました。あの龍は、いま、町の空を守っております。 | All seven are at peace. The dragon is watching over the town from the sky now.
`;
CASTLE_BOOKS.push(CASTLE_YOKAI_TEXT);

// ==================== THE RULES ====================
/** The seven, in the order in which they are met. tachi: how many strokes it takes; boon: the power that the town gets back with it ('' for all of them); rei: how the god's word is kept. koe: seconds of voice; from, to: the seconds the whole telling lasts, pauses and all; sora: nothing was read from the screen; betsu: a story that has rested; kazu: its number was named first. walk: where one stands, at the end of its road (js/castle/michi.js), as in WALKS of main.js; look: how it is seen from there (haunt of main.js) */
const CASTLE_YOKAI = {
  mikoshi: { tachi: 1, boon: 'bunka', rei: { koe: 30 }, walk: [-350, -1780, 0], look: { far: 11.6 } },
  nurikabe: { tachi: 2, boon: 'akinai', rei: { sora: 1 }, walk: [604, -1476, -.6], look: {} },
  yamabiko: { tachi: 2, boon: 'meisei', rei: { betsu: 1 }, walk: [-962.7, -858.1, -9.8], look: { far: 9, size: 1.35, lift: .36 } },
  kamaitachi: { tachi: 2, boon: 'bu', rei: { from: 60 }, walk: [1006, -770, .8], look: { far: 15.5, lift: .30 } },
  tsuchigumo: { tachi: 3, boon: 'waza', rei: { from: 40, to: 120 }, walk: [-813.1, -1218.5, 26.2], look: { far: 13 } },
  nopperabo: { tachi: 3, boon: 'nanban', rei: { kazu: 1 }, walk: [996, 780.5, -83.3], look: { far: 8.5, eye: [.9, 1.7, 2.6], lift: .40 }, near: { mid: 3.45, near: 1.2, eye: [.62, 2.75, 1.9], lift: .30, fov: 36 } },
  kokuryu: { tachi: 5, boon: '', rei: {}, walk: [-350, -1859.6, 0], look: { pos: [-350, -1882], size: 1.25, eye: [1.5, 1.7, 4.6], lift: .10, fov: 58 } }
};
/** kaishin: what a telling that keeps the god's word is worth, in strokes; one, all: the points of power for each of the first six, and for the dragon; growth: how the town takes a breath when one of them is gone; keep: milliseconds after which one no longer stands before it */
const CASTLE_YO = { kaishin: 2, one: 4, all: 3, growth: 8, keep: 36e5 };
const castleYoName = k => castleLines('yokai.' + k)[0];
/** how many strokes are still to come, who is next, and who is at peace */
const castleYoLeft = (ct, k) => Math.max(0, CASTLE_YOKAI[k].tachi - (ct.tachi[k] || 0));
const castleYoNow = ct => Object.keys(CASTLE_YOKAI).find(k => castleYoLeft(ct, k)) || '';
const castleYoCalm = ct => Object.keys(CASTLE_YOKAI).filter(k => !castleYoLeft(ct, k));
/** Whose word holds for the next stroke: each of them has its own. The dragon asks for what the others have taught, one thing after another */
const castleYoWord = (ct, k) => CASTLE_YOKAI[k].boon ? k : Object.keys(CASTLE_YOKAI)[Math.min(4, ct.tachi[k] || 0)];
/** what comes back to the town with it: [power, points] */
const castleYoBoon = k => CASTLE_YOKAI[k].boon ? [[CASTLE_YOKAI[k].boon, CASTLE_YO.one]] : Object.keys(CASTLE_POWERS).map(p => [p, CASTLE_YO.all]);
const castleYoGain = k => castleYoBoon(k).length > 1 ? '六つの力が、みな +' + CASTLE_YO.all : castleYoBoon(k).map(([p, n]) => CASTLE_POWERS[p].ja + ' +' + n).join('　');
/** has this story rested? One that has never been told has */
const castleYoRested = (ct, id) => { const at = ct.lastStoryStep[id]; return at === undefined || ct.steps - at >= Math.min(5, (state.stories || []).length - 1); };
/** the question about a number in a story, or null when there is none in it */
const castleYoKazu = (id, n = 0, salt = '') => { const D = castleToiData(), s = D.stories.find(q => q.id === id); return s ? castleToiMake(s, 'kazu', D, n, salt) : null; };
/** Was the word of the god kept? f: { secs: how long it took, voice: for how much of that one was heard, helped, story, kazu: the story whose number was named } */
const castleYoNeed = r => r.koe || r.from || CASTLE_SPOKEN.step;
function castleYoKept(ct, of, f) {
  const r = CASTLE_YOKAI[of].rei; return (r.koe ? f.voice : f.secs) >= castleYoNeed(r) && !(r.to && f.secs > r.to) && !(r.sora && f.helped) && !(r.betsu && !castleYoRested(ct, f.story)) && !(r.kazu && f.kazu !== f.story && castleYoKazu(f.story));
}
/** was anything read from the screen during the last answer, or during this one? (js/32) */
const castleYoHelped = () => Boolean(typeof prompter !== 'undefined' && prompter ? prompter.helped : state.drillHelped);
/** A story has been told (js/17, before it is counted). If one stands before a yokai, that is a stroke: always one, and two when the word was kept. What the screen said while one spoke holds (castleYoFrame); with no such screen it is worked out here. Gives null, or { k, of, kept, hit, left, slain } */
function castleYoTold(ct, sid, { secs, voice }) {
  const y = ct.yo, k = y && y.k; if (!k || castleYoNow(ct) !== k || Date.now() - y.t > CASTLE_YO.keep) return null; const K = castleView.kata, of = castleYoWord(ct, k), kept = Boolean(K && K.foe === k && K.reiAt === 'kept') || castleYoKept(ct, of, { secs, voice, helped: castleYoHelped(), story: sid, kazu: y.kazu }), hit = Math.min(castleYoLeft(ct, k), kept ? CASTLE_YO.kaishin : 1);
  ct.tachi[k] = (ct.tachi[k] || 0) + hit; y.t = Date.now(); y.kazu = ''; const left = castleYoLeft(ct, k), slain = !left; if (slain) { ct.yo = null; ct.growth += CASTLE_YO.growth; castleNews(ct, 'yokai', { id: k }); castleNote(ct, 'yokai', castleYoName(k) + 'を鎮めた'); } return { k, of, kept, hit, left, slain };
}
const castleYoLine = r => r.slain ? castleYoName(r.k) + 'が鎮まった' : castleYoName(r.k) + (r.kept ? 'に、会心の一太刀' : 'に、一太刀');
/** The story for the next stroke, and its question: whichever has its turn; before the echo one that has rested, and before the one without a face one with a number in it. skip: stories one would rather not tell just now */
function castleYoStory(ct, k, skip = []) {
  const all = (state.stories || []).filter(s => s && s.id && castlePromptFor(s.id)), some = all.filter(s => !skip.includes(s.id)), L = some.length ? some : all, { betsu, kazu } = CASTLE_YOKAI[castleYoWord(ct, k)].rei, fit = L.filter(s => (!betsu || castleYoRested(ct, s.id)) && (!kazu || castleYoKazu(s.id))), s = castleStoryToTell(ct, fit.length ? fit : L, state.mastery), p = s && castlePromptFor(s.id);
  return p ? { id: p.id, q: p.q, lp: p.lp, storyId: s.id, title: s.title } : null;
}
const castleYoVow = (k, q) => ({ k, story: q.storyId, ask: q.id, kazu: '', t: Date.now() });

// ==================== TO THEM, AND AWAY AGAIN ====================
/** which of the seven somebody is, or '' */
const castleYoOf = who => who && who.role === 'yokai' ? who.id.slice(1) : '';
const castleYoWho = k => ({ id: 'y' + k, name: castleYoName(k), rank: castleLines('yokai.' + k)[1], trade: '', known: true, lead: false, lp: '', role: 'yokai', sells: '', m: 'p_so', kind: 'so' });
/** they are met by night, whatever the clock says */
function castleYoNight() { const V = castleView, w = V.world; V.minute = Infinity; if (w.E.night < .7 || w.hour !== w.hourGoal) w.setHour(21, true); castleWhen(ensureCastleTownState()); }
/** To the one that is next. The first way leads past the shrine, where one hears what this is all about */
async function castleYoGo() {
  const V = castleView, w = V.world, ct = ensureCastleTownState(), k = castleYoNow(ct), q = k && castleYoStory(ct, k); if (!k) return false; if (!q) { castleRefuse('話をひとつ書きとめると、妖に挑める'); return false; }
  if (!w) { ct.yo = castleYoVow(k, q); castleSave(); startCastlePractice(q.storyId, q.id); return true; } if (V.fading || V.replay || V.skip) return false; if (V.talk) castleTalkEnd(); return ct.met.oku ? castleMichiGo(k) : castleOkuGo();
}
/** it rises before one's feet, while nobody sees it. Gives { p, view }, or null */
function castleYoRise(k) { const w = castleView.world; castleYoNight(); const H = w.haunt(k, CASTLE_YOKAI[k].look); if (H) { w.converse(H.p, H.view); w.mix = null; castleEl('view-castle').classList.add('has-chat'); } return H; }
/** a moment to look at it, its name, and then it speaks */
async function castleYoSpeak(k, H) {
  const V = castleView, w = V.world, alive = () => V.on && w.walk && w.yo.on === k && !V.talk; castlePlaySound('ayakashi'); await castleWait(1500); if (!alive()) return false; castleCaption(castleYoName(k), castleLines('yokai.' + k)[1], 2300, 'high'); await castleWait(1900); if (!alive()) return false; castleTalkTo(H.p, 'yo:ask', { who: castleYoWho(k), view: H.view }); return true;
}
/** where the next of them is waiting, for the name that hangs over the place; on foot, where the road to it begins */
function castleYoPlace(w) {
  const ct = ensureCastleTownState(), k = castleYoNow(ct); if (!k || castleOwed(ct)) return null; const Y = CASTLE_YOKAI[k], a = Y.walk[2] * Math.PI / 180, far = Y.look.far || 11, [x, z] = w.walk ? w.town.michi.road(k).line[0] : Y.look.pos || [Y.walk[0] - Math.sin(a) * far, Y.walk[1] - Math.cos(a) * far], g = w.town.works.floor(x, z);
  return { k: 'go', x, z, high: g + 14, low: g + 5, far: 3600, html: `<b>${escapeHtml(castleYoName(k))}</b>` };
}
/** back to the town: it is shown what has changed there */
async function castleYoLeave() {
  const V = castleView, w = V.world, ct = ensureCastleTownState(), F = castleEl('castle-fade'); if (V.fading) return; V.fading = true; F.classList.add('is-on'); await castleWait(260); ct.yo = null; castleWalkEnd(); if (V.minute === Infinity) V.minute = performance.now(); w.setHour(castleHour(ct), true); castleWhen(ct); w.view('machi', .01); w.mix = null; castleSave(); await castleWait(160); F.classList.remove('is-on'); V.fading = false; castleArrive();
}

/** What the town has of it: where it stood there is a small shrine now; for the first of them a light up in the mountains; and for the last, the dragon itself */
async function castleYoShow(k, alive) {
  const V = castleView, w = V.world, i = Object.keys(CASTLE_YOKAI).indexOf(k), name = castleYoName(k), [, , , where] = castleLines('yokai.' + k), get = castleYoGain(k);
  if (!CASTLE_YOKAI[k].boon) { /* over the mountains, past the keep, and then one flies beside it for a while */
    const C = castleEl('view-castle').classList, wait = async ms => { await castleWait(ms); if (alive()) return true; w.ryu.film(false); w.ryu.set(true); C.remove('is-story'); return false; }; C.add('is-story'); w.flyTo({ x: -40, z: 30, yaw: 14, pitch: 3.2, dist: 470, lift: 96 }, 2.8); if (!await wait(1700)) return; V.rising = false; w.ryu.set(true, true); castlePlaySound('ayakashi'); if (!await wait(4800)) return;
    w.blend(2); w.ryu.film(true); castlePlaySound('koto'); if (!await wait(1500)) return; castleCaption('黒龍が、白い龍になった', get, 4600, 'low'); if (!await wait(5400)) return; castleCaption('これからは、町の空を守る', '七体の妖は、みな鎮まった', 4600, 'low'); if (!await wait(5000)) return; w.ryu.film(false); w.cut({ ...w.c }); w.blend(2.6); C.remove('is-story'); return;
  }
  const at = w.hokora(i); if (!at) { w.view('shiro', 3); await castleWait(900); if (!alive()) return; castlePlaySound('suzu'); castleCaption(name + 'が、鎮まった', get + '　宮の石灯籠に、灯がともった', 4200); await castleWait(4400); return; }
  await w.flyTo(at, 2.4); if (!alive()) return; w.hokora(i, true); castlePlaySound('suzu'); await castleWait(900); if (!alive()) return; castleCaption(name + 'の祠が、立った', where + '　' + get, 4200, 'low'); await castleWait(4600);
}

// ==================== THE SHRINE ====================
/** up there, far from the town: nobody from the street comes by */
const castleAtOku = () => { const w = castleView.world; return Boolean(w && w.walk && /^(miya|okumichi)$/.test(w.holy(w.walk.x, w.walk.z))); };
/** Deep in the forest, by night. Whoever keeps the shrine stands at its gate */
async function castleOkuGo() {
  const V = castleView, w = V.world; if (!w) { castleRefuse('絵が動く端末で行ける'); return false; } if (V.fading || V.replay) return false; if (V.talk) castleTalkEnd(); if (!await castleJump('okumiya', { dark: castleYoNight })) return false; await castleWait(1500); if (!w.walk || V.talk) return false; const lit = castleYoCalm(ensureCastleTownState()).length; if (lit > (w.town.st.oku || 0)) { /* one more pair of lanterns on the way up, before anybody says a word */ w.apply({ ...w.town.st, oku: lit }, { animate: false }); castlePlaySound('suzu'); castleCaption('石灯籠に、灯がともった', lit + '体が鎮まった', 2600, 'high'); await castleWait(2900); if (!w.walk || V.talk) return false; } const p = w.people.list.find(q => q.role === 'miyamori'); if (p) castleTalkTo(p); return true;
}
/** What is said there. The first time in three steps: where one is, what has happened, and what one can do about it. Afterwards the word that holds now */
function castleOkuSay(n = -1) {
  const V = castleView, ct = ensureCastleTownState(), k = castleYoNow(ct), on = (i, t) => castleChat(castleLines('oku.' + (i + 1))[0], [['yo:miya:' + (i + 1), t, 'is-main'], ['bye', '失礼する']], i ? castleYoRow(ct) : ''); if (!k) { castleChat(castleLines('oku.all')[0], [['bye', '失礼する', 'is-main']], castleYoRow(ct)); return; }
  if (n < 0) n = ct.met.oku ? 3 : 0; if (n < 2) { on(n, n ? 'お告げを受ける' : '妖のことを聞く'); return; } if (!ct.met.oku) { ct.met.oku = 1; castleSave(); } castlePlaySound('suzu'); castleChat(castleLines(n > 2 ? 'oku.again' : 'oku.3')[0], [['yo:go', '「' + castleYoName(k) + '」のもとへ', 'is-main'], ['bye', 'またの機会に']], castleYoTsuge(ct, k, 'is-dai'));
}
/** all seven side by side */
const castleYoRow = ct => `<ol class="ct-yo-row">${Object.keys(CASTLE_YOKAI).map(k => `<li class="${castleYoLeft(ct, k) ? k === castleYoNow(ct) ? 'is-now' : '' : 'is-calm'}">${castleYoPic(k)}<b>${escapeHtml(castleYoName(k))}</b><small>${escapeHtml(castleLines('yokai.' + k)[1].replace(/(する)?癖$/, ''))}</small></li>`).join('')}</ol>`;
const castleYoPic = k => `<img class="ct-yo-e" src="${castleFile(`yokai/${k}.webp`)}" alt="" width="320" height="320" draggable="false">`;
const castleYoPips = (ct, k) => { const n = CASTLE_YOKAI[k].tachi, left = castleYoLeft(ct, k); return castleShirushi(n - left, n, left ? 'あと' + left + '太刀' : '鎮まった'); };

// ==================== FACE TO FACE ====================
/** The word of the god, and what it asks for. While one speaks, castleYoFrame fills the line under it */
function castleYoTsuge(ct, k, cls = '') { const of = castleYoWord(ct, k), [word, one, two] = castleLines('rei.' + of), how = CASTLE_YOKAI[of].rei.kazu && ct.yo && !castleYoKazu(ct.yo.story) ? two : one; /* there may be no number in it to name */ return `<div class="ct-tsuge ${cls}" id="ct-tsuge"><small>お告げ</small><b>${escapeHtml(word)}</b><p><span id="ct-tsuge-how">${escapeHtml(how)}</span><i><u></u></i></p></div>`; }
function castleYoStep(id) {
  const V = castleView, T = V.talk, [, k, a] = id.split(':');
  switch (k) {
    case 'ask': castleYoAsk(); break;
    case 'hoka': (T.skip ||= []).push(T.ask.storyId); castleYoAsk(); break;
    case 'kake': castleChat('', [['yo:muku', '語りに戻る', 'is-main']], castleMichiAll()); break;
    case 'muku': castleKataAsk('', castleYoOf(T.who) ? castleYoTsuge(ensureCastleTownState(), castleYoOf(T.who)) : ''); break;
    case 'su': castleYoAnswer(Number(a)); break;
    case 'miya': castleOkuSay(Number(a)); break;
    case 'oku': castleOkuGo(); break;
    default: castleYoGo();
  }
}
/** What it says, the word of the god, the question and the story. Before the one without a face the number comes first */
function castleYoAsk() {
  const V = castleView, T = V.talk, ct = ensureCastleTownState(), k = castleYoOf(T.who), q = T.ask = V.asks || castleYoStory(ct, k, T.skip); V.asks = null; if (!q) { castleTalkEnd(); return; } T.own = true; ct.yo = castleYoVow(k, q); castleSave();
  const of = castleYoWord(ct, k), n = ct.tachi[k] || 0, L = castleLines((n ? 'hit' : 'ask') + '.yokai.' + k), line = T.said ? '' : L[Math.min(L.length, n || 1) - 1] || ''; T.said = 1; if (!CASTLE_YOKAI[of].rei.kazu) { castleKataAsk(line, castleYoTsuge(ct, k)); return; }
  const Q = T.toi = castleYoKazu(q.storyId, n, String(performance.now())); if (!Q) { castleKataAsk(castleLines('kazu.nai')[0], castleYoTsuge(ct, k)); return; } const e = escapeHtml;
  castleChat(n ? castleLines('ask.yokai.nopperabo')[0].split('。').slice(-2)[0] + '。' : line, [...Q.opts.map((o, i) => ['yo:su:' + i, castleShort(o.t), CASTLE_JA.test(o.t) ? 'is-fumi' : 'is-fumi is-en']), ['yo:su:-1', '忘れた', 'is-wasure']], `<p class="ct-kata-t"><small>語る話</small><b data-raw>${e(q.title)}</b></p>` + castleToiText(e(Q.cue.slice(0, Q.gap[0])) + '<u class="ct-ana"></u>' + e(Q.cue.slice(Q.gap[0] + Q.gap[1])), 'is-cue'));
}
/** the number was named, or not: now one knows it either way, and can tell it. It counts like any other answer in the street (js/37) */
function castleYoAnswer(i) {
  const V = castleView, T = V.talk, ct = ensureCastleTownState(), k = castleYoOf(T.who), Q = T.toi, hit = i === Q.right, r = castleToiKeep(ct, Q.key, hit), e = escapeHtml; T.toi = null; if (hit && ct.yo) ct.yo.kazu = Q.id; castleSave(); if (hit) castlePlaySound('suzu'); if (r.gold) castleUkuHere('金 +' + r.gold, 'gain'); renderCastleHud();
  castleKataAsk(castleLines(hit ? 'kazu.hit' : 'kazu.miss')[0], `<div class="ct-kotae${hit ? ' is-hit' : ''}">${castleToiText(e(Q.full.slice(0, Q.gap[0])) + `<b>${e(Q.opts[Q.right].t)}</b>` + e(Q.full.slice(Q.gap[0] + Q.gap[1])), 'is-kotae')}</div>` + castleYoTsuge(ct, k));
}
/** what one can do after a telling */
function castleYoPicks(K, ct) {
  const r = K.yo, next = castleYoNow(ct); if (!r || !r.slain) return [['tsugi', 'つぎの一太刀', 'is-main'], ['kurikaesu', '同じ話で、もう一太刀'], ['bye', 'いまは退く']];
  return castleView.michi ? castleMichiPicks() : [...(next ? [['yo:go', '「' + castleYoName(next) + '」のもとへ', 'is-main']] : []), ['yo:oku', '宮の灯籠を見る', next ? '' : 'is-main'], ['bye', '町へ戻る']];
}
/** what it has come to, over the gold */
function castleYoHtml(K) {
  const r = K.yo; if (!K.foe) return ''; if (!r) return K.pay.length && K.pay.every(p => p.aside) ? `<p class="ct-yo-ato"><b>太刀は、届かなかった</b><span>${CASTLE_SPOKEN.step}秒より長く語ると、一太刀になる</span></p>` : K.pay.length || K.voice || K.rated !== null || K.secs < CASTLE_SPOKEN.step ? '' : `<p class="ct-yo-ato"><span>出来を答えると、語りが太刀になる</span></p>`; const ct = ensureCastleTownState(), name = castleYoName(r.k); if (!r.slain) return `<p class="ct-yo-ato"><b>${r.kept ? '会心の一太刀' : '一太刀'}</b><span>あと${r.left}太刀</span>${castleYoPips(ct, r.k)}</p>`;
  return `<p class="ct-yo-ato is-calm"><b>${escapeHtml(name)}、鎮まる</b><span>${castleYoGain(r.k)}</span></p>`;
}
/** the page before that one: it is over, and a light burns at the shrine. Nothing is counted on it */
const castleYoShizumaru = K => `<div class="ct-kata-ato"><p class="ct-yo-ato is-calm"><b>${escapeHtml(castleYoName(K.yo.k))}、鎮まる</b><span>宮の石灯籠に、灯がともった</span></p></div>`;

// ==================== WHILE ONE SPEAKS ====================
/** Once a picture, while a story is told to one of them: silence makes it swell, the voice throws light on it, and the line under the god's word fills until the word is kept */
function castleYoFrame(K, w, t, p) {
  const ct = ensureCastleTownState(), y = w.yo, of = K.rei ||= castleYoWord(ct, K.foe), r = CASTLE_YOKAI[of].rei, helped = Boolean(p && p.helped), voice = p ? p.spoken : t, need = castleYoNeed(r), at = r.koe ? voice : t; y.voice = K.voice ? K.level : .35 + .15 * Math.sin(t * 2.1); y.want = K.voice ? Math.max(0, Math.min(1, ((K.still || 0) - .9) / 4)) : 0;
  const kept = castleYoKept(ct, of, { secs: t, voice, helped, story: K.q.storyId, kazu: ct.yo ? ct.yo.kazu : '' }), lost = r.to && t > r.to ? 'long' : r.sora && helped ? 'read' : r.kazu && at >= need && !kept ? 'miss' : r.betsu && at >= need && !kept ? 'same' : '', left = Math.max(0, Math.ceil(need - at)), face = kept ? 'kept' : lost || String(left); if (K.reiAt === face) return; const el = castleEl('ct-tsuge'), how = castleEl('ct-tsuge-how'); if (!el || !how) return; const was = K.reiAt; K.reiAt = face;
  el.classList.toggle('is-kept', kept); el.classList.toggle('is-lost', Boolean(lost)); el.style.setProperty('--u', lost ? 1 : Math.min(1, at / need).toFixed(3)); const say = kept ? '会心' : { long: '2分をこえた。ひとことで結ぶ', read: '助けを見た。一太刀にはなる', miss: '一太刀にはなる', same: '一太刀にはなる' }[lost]; if (say) how.textContent = say; if (kept && was !== 'kept') y.hurt = 1;
}

// ==================== THE STROKE ====================
/** The voice that has just been heard becomes the blade: its loud and quiet places are the thick and thin of one stroke of the brush, which goes through the yokai and lets the night show between its halves. Then there is the word for it, and then the page with the gold */
async function castleYoBlow(K, r) {
  const V = castleView, w = V.world, y = r.yo, C = castleEl('view-castle').classList, alive = () => V.kata === K, still = castleStill(), up = (ensureCastleTownState().tachi[y.k] || 0) & 1, a = up ? .50 : -.58; K.yo = y; K.queue = []; castleHush(); C.add('has-tachi'); w.yo.want = 0; w.yo.voice = .9;
  await castleWait(still ? 60 : 520); if (!alive()) { C.remove('has-tachi'); return; } castlePlaySound('tachi', { hard: y.kept }); const c = w.project(w.yo.x, w.yo.y + w.yo.mid, w.yo.z); castleYoBrush(K.ink, { x: c.x, y: c.y, a, hard: y.kept, word: y.kept ? '会心' : '一太刀' }); await castleWait(still ? 0 : 150); if (!alive()) { C.remove('has-tachi'); return; }
  w.yo.strike(a, y.kept ? 1.45 : 1, y.slain); w.jolt(y.kept ? 1.6 : 1.15); castleYoSub(y.kept ? '会心の一太刀' : '一太刀', y.slain ? '' : 'あと' + y.left + '太刀'); if (y.slain) { await castleWait(900); if (alive()) castlePlaySound('suzu'); await castleWait(1500); if (alive()) { castlePlaySound('koto'); castleYoLit(w); castleYoNear(w, y.k); castleCaption(castleYoName(y.k) + '、鎮まる', '', 2400, 'high'); } await castleWait(2300); } else await castleWait(1550);
  C.remove('has-tachi'); if (!alive()) return; const sore = y.slain ? [] : !K.voice ? castleLines('toki.yokai') /* only the clock ran: it cannot speak of a voice */ : y.kept ? [] : castleLines('sore.yokai.' + y.k), L = sore.length ? sore : castleLines((y.slain ? 'end' : 'hit') + '.yokai.' + y.k); K.thanks = L[Math.min(L.length, ensureCastleTownState().tachi[y.k]) - 1] || L[0] || ''; K.hold = false; K.calm = Boolean(y.slain); castleKataDraw(); castleAloud(K.thanks, V.talk.q.m, V.talk.q.seed); if (!K.calm) castleKataGold(r.totalGain); renderCastleHud(); const Q = K.queue; K.queue = null; for (const q of Q) castleKataPaid(q);
}
/** one more pair of stone lanterns burns on the way up to the shrine: whoever stands there sees it happen */
function castleYoLit(w) { const n = castleYoCalm(ensureCastleTownState()).length - 1, L = [...w.town.items.values()].filter(it => it.k === `okto${n}-1` || it.k === `okto${n}1`); if (!w.walk || !L.length || Math.hypot(L[0].x - w.walk.x, L[0].z - w.walk.z) > 90) return; w.town.michi.kindle(L, true); castlePlaySound('tomoru', { i: Math.min(4, n) }); w.poke(3); }
/** whoever has just been given a face is looked at from near by */
function castleYoNear(w, k) { const near = CASTLE_YOKAI[k].near; if (!near || !w.chat) return; const s = w.walk, y = w.yo, a = Math.atan2(s.x - y.x, s.z - y.z); w.closer(w.against(y.x, y.y, y.z, { a, hid: 'yo:' + k, ...near }).view, 3.2); }
/** the size of that word */
const castleYoBig = (W, H) => Math.min(W * .17, H * .19);
/** what is left to do, under the word that the brush has written */
function castleYoSub(word, sub) { let el = castleEl('castle-ittou'); if (!el) { el = document.createElement('p'); el.id = 'castle-ittou'; el.className = 'ct-ittou'; el.setAttribute('role', 'status'); castleEl('view-castle').append(el); } el.textContent = [castleLang() === 'ja' ? '' : word, sub].filter(Boolean).join('　'); { const box = castleEl('view-castle'), H = box.clientHeight, big = castleYoBig(box.clientWidth, H); el.style.top = Math.round(H * .36 + big * (.52 * (word === '一太刀' ? 3 : 2) + .22)) + 'px'; el.style.right = Math.round(Math.max(box.clientWidth * .17, el.offsetWidth / 2 + 16)) + 'px'; /* under the characters, as long as it stays on the picture */ } el.classList.add('is-on'); const me = el._me = {}; castleWait(1500).then(() => { if (el._me === me) el.classList.remove('is-on'); }); }
/** A word as a wide brush writes it, from the top down: where the ink ran out the hairs leave streaks. It is drawn once, and then shown like a picture */
function castleYoSho(word, size, color) {
  const L = [...word], c = document.createElement('canvas'), W = c.width = Math.ceil(size * 1.3), H = c.height = Math.ceil(size * (1.04 * L.length + .3)), g = c.getContext('2d'); g.font = `600 ${size}px ${getComputedStyle(castleEl('view-castle')).getPropertyValue('--mincho')}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = color; g.lineWidth = size * .035; g.lineJoin = 'round'; L.forEach((ch, i) => { const y = size * (.66 + 1.04 * i); g.fillText(ch, W / 2, y); g.strokeText(ch, W / 2, y); });
  g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; for (let i = 0; i < 150; i++) { const r = k => castleHash('sho' + k + i), y = H * r('y'), x = W * r('x'), l = W * (.12 + .5 * r('l')); g.globalAlpha = .25 + .75 * r('a'); g.lineWidth = size * (.003 + .011 * r('w')); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y - l * .15 - size * .02, x + l, y - l * .22); g.stroke(); } return c;
}
/** One stroke of a wide brush through the point x, y of the picture, running at the angle a. ink: what was heard, as js/39 keeps it: [seconds, how loud, …]. Gold where the hairs hold ink, and the night where they run dry; what it cuts flies off it in drops. word: what is written beside it, if anything; scale: a smaller stroke for whoever is smaller */
function castleYoBrush(ink, { x, y, a, hard, word, scale = 1 }) {
  const box = castleEl('view-castle'), W = box.clientWidth, H = box.clientHeight; let c = castleEl('castle-tachi'); if (!c) { c = document.createElement('canvas'); c.id = 'castle-tachi'; c.className = 'ct-tachi'; c.setAttribute('aria-hidden', 'true'); box.append(c); } const k = Math.min(1.5, devicePixelRatio || 1); c.width = W * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k);
  const big = castleYoBig(W, H), sho = word && castleYoSho(word, Math.round(big * k), hard ? '#dcbd84' : '#f6eedd'), write = (s, al) => { if (!sho) return; const w = sho.width / k * s, h = sho.height / k * s; g.save(); g.globalAlpha = al; g.shadowColor = '#111214'; g.shadowBlur = 26 * k; g.translate(W * (W > 760 ? .83 : .80), H * .36); g.rotate(-.035); g.drawImage(sho, -w / 2, -h / 2, w, h); g.restore(); }; if (castleStill()) { write(1, 1); castleWait(1300).then(() => g.clearRect(0, 0, W, H)); return; }
  const R = (q, i) => castleHash(q + i), n = 72, last = ink.length ? ink[ink.length - 1][0] : 0, heard = ink.some(q => q[1] > .08), v = Array.from({ length: n + 1 }, (_, i) => { if (!heard) return .55 + .25 * Math.sin(i * .31) * Math.sin(i * .13 + 1); const q = ink.find(s => s[0] >= last * i / n) || ink[ink.length - 1]; return q[1]; }), vs = v.map((q, i) => { let t = 0; for (let j = -3; j <= 3; j++) t += v[Math.min(n, Math.max(0, i + j))] / 7; return t; }), top = Math.max(...vs, .01);
  const L = Math.min(Math.hypot(W, H) * .98, H * 1.75) * scale, dx = Math.cos(a), dy = -Math.sin(a), nx = -dy, ny = dx, size = Math.min(W * 1.4, H) * (hard ? .105 : .074) * (.35 + .65 * scale), P = Array.from({ length: n + 1 }, (_, i) => { const s = i / n, b = Math.sin(Math.PI * s) * L * .045 * (a > 0 ? -1 : 1); return [x + dx * (s - .46) * L + nx * b, y + dy * (s - .46) * L + ny * b, size * (.58 + .42 * vs[i] / top) * (.40 + .60 * Math.sin(Math.min(1, s * 5) * Math.PI / 2)) * (1 - s) ** .5]; });
  /* each hair: where it lies across the brush, how thick it is, and how much ink there is on it along the way: less and less, and in streaks */ const hn = hard ? 132 : 104, hairs = Array.from({ length: hn }, (_, i) => { const f = R('tk', i), p = R('tp', i) * 9, hold = .72 + .9 * R('th', i) - .25 * Math.abs(i / hn * 2 - 1); const o = ((i + .8 * (R('to', i) - .5)) / (hn - 1) - .5) * 2, q = R('tc', i); return { o, from: .030 * (1 - Math.sqrt(Math.max(0, 1 - o * o))) + .022 * R('tb', i), w: size / hn * (1.4 + 3.2 * R('tw', i) ** 2), f, p, c: q < .22 ? '#f6eedd' : q < .44 ? '#111214' : '#dcbd84', al: q < .22 ? .55 : q < .44 ? .34 : 1, wet: Array.from({ length: n + 1 }, (_, j) => Math.max(0, Math.min(1, (hold - .95 * j / n - .30 * Math.sin(j * .55 + p) * Math.sin(j * .21 + p * 2)) * 2.6))) }; });
  const near = Math.min(.42, H * .26 / L), drops = Array.from({ length: hard ? 90 : 56 }, (_, i) => { const s = .46 + (R('s', i) - .5) * 2 * near, side = R('d', i) < .5 ? -1 : 1, q = .25 + 1.1 * R('v', i) ** 2; return { s, side, vx: nx * side * 620 * q + dx * 900 * q, vy: ny * side * 620 * q + dy * 900 * q - 120 * q, r: .8 + 7 * R('r', i) ** 4, gold: R('g', i) < (hard ? .4 : .2) }; });
  const t0 = performance.now(), run = .17, me = c._me = {}, draw = () => {
    if (c._me !== me) return; const t = (performance.now() - t0) / 1000; g.clearRect(0, 0, W, H); if (t > (sho ? 1.6 : 1.2) || !castleView.on) return; const u = Math.min(1, (t / run) ** 1.5), gone = Math.max(0, (t - .30) / .85), e = Math.min(1, gone) ** 1.6, N = Math.ceil(u * n), at = (i, d) => { const p = P[i], q = p[2] * d; return [p[0] + nx * q, p[1] + ny * q]; };
    for (const q of drops) { const b = t - run * q.s - .01; if (b < 0) continue; const z = (1 - Math.exp(-b * 2.6)) / 2.6, i = Math.round(q.s * n), [px, py] = at(i, q.side * .6), vx = q.vx * Math.exp(-b * 2.6), vy = q.vy * Math.exp(-b * 2.6) + 900 * b, X = px + q.vx * z, Y = py + q.vy * z + 450 * b * b; g.globalAlpha = Math.max(0, 1 - b / 1.15) ** .7; g.strokeStyle = q.gold ? '#dcbd84' : '#111214'; g.lineCap = 'round'; g.lineWidth = q.r * (1 - .4 * b); g.beginPath(); g.moveTo(X, Y); g.lineTo(X - vx * .022, Y - vy * .022); g.stroke(); }
    if (N > 2 && e < 1) { /* where the brush is full the ground is covered, and that wears thin towards the end */ const a0 = P[0], a1 = P[n], G = g.createLinearGradient(a0[0], a0[1], a1[0], a1[1]); G.addColorStop(0, '#dcbd84'); G.addColorStop(.38, '#dcbd84'); G.addColorStop(.80, 'rgb(220 189 132 / 0)'); g.globalAlpha = .80 * (1 - Math.min(1, e * 1.8)) ** 1.5; g.fillStyle = G; g.beginPath(); for (let i = 2; i <= N; i++) { const [X, Y] = at(i, -.95); if (i > 2) g.lineTo(X, Y); else g.moveTo(X, Y); } for (let i = N; i >= 2; i--) { const [X, Y] = at(i, .95); g.lineTo(X, Y); } g.fill(); }
    g.lineCap = 'butt'; g.lineJoin = 'round'; for (const h of hairs) { const end = Math.min(N, Math.floor(u * n * (1 - .07 * h.f)) + 1), dry = e * (.9 + .9 * h.f); g.strokeStyle = h.c; for (let j = Math.round(h.from * n); j < end; j += 4) { const wet = h.wet[Math.min(n, j + 2)] - dry - .35 * e * (1 - j / n); if (wet <= .04) continue; g.globalAlpha = Math.min(1, wet) * (.62 + .38 * h.f) * h.al; g.lineWidth = h.w * (.55 + .45 * Math.min(1, wet)); g.beginPath(); for (let i = j; i <= Math.min(end, j + 4); i++) { const [X, Y] = at(Math.min(n, i), h.o * (1 + .35 * e) + .035 * Math.sin(i * .4 + h.p)); if (i > j) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); } }
    if (t < .5) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75 * Math.exp(-t * 9); g.strokeStyle = '#f6eedd'; g.lineWidth = size * .16; g.beginPath(); for (let i = 0; i <= N; i++) { const [X, Y] = at(i, 0); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); g.globalCompositeOperation = 'source-over'; }
    if (t > .22) { const b = Math.min(1, (t - .22) / .20), s = 1 + .55 * (1 - b) ** 3; write(s, Math.min(1, b * 2.2) * (1 - Math.max(0, (t - 1.15) / .45) ** 2)); } g.globalAlpha = 1; requestAnimationFrame(draw);
  }; draw();
}

// ==================== THE PAGE ====================
/** What it is for, how it goes, and all seven from the beginning: who stands next, what the god says, how far it is, and one thing to press */
function castleYokaiHtml(ct, tabs = '') {
  const V = castleView, K = Object.keys(CASTLE_YOKAI), next = castleYoNow(ct), k = CASTLE_YOKAI[V.yokai] ? V.yokai : next || K[K.length - 1], [name, kuse, does, where] = castleLines('yokai.' + k), e = escapeHtml, calm = !castleYoLeft(ct, k), m = castleView.world && ct.met.oku ? castleMichiNow(ct, k) : null, [word, how] = castleLines('rei.' + (calm ? k : castleYoWord(ct, k))), did = castleYoCalm(ct).length;
  const get = castleYoGain(k), go = !castleView.world ? '話を語って、斬る' : !ct.met.oku ? '山奥の宮へ' : m ? '旅の続き' : '旅に出る';
  const card = `<section class="ct-yo${calm ? ' is-calm' : k === next ? ' is-now' : ''}">${castleYoPic(k)}<h3 class="ct-yo-na">${e(name)}</h3><p class="ct-yo-kuse">${e(kuse)}</p><p class="ct-yo-say">${e(does)}</p><p class="ct-yo-tachi">${castleYoPips(ct, k)}<span>${calm ? '鎮まった' : 'あと' + castleYoLeft(ct, k) + '太刀'}</span></p><dl><div class="is-wide"><dt>お告げ</dt><dd><b>${e(word)}</b>${how ? `<span>${e(how)}</span>` : ''}</dd></div>${castleView.world ? `<div class="is-wide"><dt>旅の道</dt><dd><b>${e(castleLines('dochu.' + k)[0])}</b>${m ? castleMichiSigns(m.got) + `<span data-raw>${e(castleMichiStory(m).title)}</span>` : ''}</dd></div>` : ''}<div><dt>いる所</dt><dd>${e(where)}</dd></div><div><dt>${calm ? '得たもの' : '鎮めると'}</dt><dd>${get}</dd></div></dl>${k === next ? `<button type="button" class="ct-do is-wide is-now" data-act="yokai" data-id="go">${go}</button><p class="ct-note">語れば、かならず一太刀。お告げを守れば、会心の二太刀。</p>` : calm ? castleView.world ? `<button type="button" class="ct-do is-wide" data-act="yokai" data-id="tabi:${k}">${m ? '旅の続き' : 'もう一度、この道を行く'}</button>` : '' : `<p class="ct-note">「${e(castleYoName(next))}」を鎮めると、姿を現す</p>`}</section>`;
  const row = (q, i) => { const left = castleYoLeft(ct, q), L = castleLines('yokai.' + q); return `<button type="button" class="ct-row ct-yo-li${left ? '' : ' is-calm'}${q === k ? ' is-oi' : ''}" data-act="yokai" data-id="${q}">${castleYoPic(q)}<span><b>${e(L[0])}</b><small>${e(L[1])}</small></span>${castleYoPips(ct, q)}</button>`; };
  return castlePage('妖退治', '飲みこんだ言葉が、七体の妖になった', `<ol class="ct-yo-michi">${castleView.world ? '<li>道を行き、話のかけらを取り返す</li><li>妖の前で、話をまるごと語る</li>' : '<li>お告げを聞く</li><li>妖の前で話を語る</li>'}<li>声が太刀になる</li></ol>${card}<section><h3>七体の妖<small data-raw>${did} / ${K.length}</small></h3><div class="ct-list">${K.map(row).join('')}</div>${did ? '' : '<p class="ct-note">七体すべてを鎮めると、黒い龍が、町を守る白い龍になる。</p>'}</section>${castleView.world && ct.met.oku ? `<button type="button" class="ct-do is-wide" data-act="yokai" data-id="oku">山奥の宮へ参る</button>` : ''}`, tabs);
}
/** a press on that page */
function castleYoPress(id) { const V = castleView; if (id === 'go') { castleClosePanel(true); castleYoGo(); } else if (id === 'oku') { castleClosePanel(true); castleOkuGo(); } else if (id.startsWith('tabi:')) { castleClosePanel(true); castleMichiGo(id.slice(5)); } else if (CASTLE_YOKAI[id]) { V.yokai = id; castlePlaySound('fumi'); renderCastlePanel(); } }
