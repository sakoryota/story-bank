// Module 34: The lord's seven tools. Three people of the town give one thing each for a story told aloud; three things make a tool, and every tool opens something new to do.
// An errand is always the same: go and see somebody, tell a story, take what they hold out, and hear who comes next. Nothing runs out and nothing can be lost.

const CASTLE_DOGU_TEXT = `
[dogu.waraji]
韋駄天の草鞋 | Swift-Foot Sandals
走ると、風のように速い | You run like the wind
はく | Put on
ぬぐ | Take off
はいて、大手通を走る | Put them on and run down the main street
[dogu.waraji.0]
町を駆ける草鞋をお探しか。切れねえ藁なら、ことしいちばんのがある。代わりに、殿の話をひとつ聞かせてくれ。 | So you want sandals you can run through town in? I’ve got straw that won’t tear, the best of this year’s harvest. In return, tell me one of your stories.
いい話だった。ほれ、持っていきな。緒は、傘張りの浪右衛門に頼むといい。 | That was a good one. Here, take it. For the cord, ask Namiemon, the umbrella maker.
[dogu.waraji.1]
傘の骨をつなぐ糸を撚れば、切れぬ緒になる。金はいらぬ。話をひとつ、所望いたす。 | Twist the thread that binds umbrella ribs, and you get a cord that never breaks. I want no gold. I want a story.
うむ、胸に残った。この緒を持ってゆけ。編むのは、長屋の仁助がいちばん早い。 | Yes, that one stays with me. Take this cord. Nobody weaves faster than Nisuke in the row house.
[dogu.waraji.2]
藁に、緒。へえ、草鞋ですね。話を聞きながらだと、手がよく動くんでさあ。 | Straw and cord. Sandals, is it? My hands work faster when I’m listening to a story.
できました。はいてみてくだせえ。足が、勝手に前へ出ますぜ。 | There, finished. Try them on. Your feet will run ahead of you.
[dogu.tomegane]
千里鏡 | Thousand-Mile Glass
遠くの山も船も、目の前に見える | Far mountains and ships stand right before your eyes
のぞく | Look through
おろす | Put down
のぞいてみる | Look through it
[dogu.tomegane.0]
水晶でしたら、棚の奥にひとつ。帳面につけますね。お代の欄は「お話ひとつ」と。 | Rock crystal? There is one piece at the back of the shelf. I will write it in the book. Under price: one story.
たしかに、お代をいただきました。磨くのでしたら、研ぎ師の兼光どのがよろしいかと。 | Paid in full. If you want it polished, I would go to Kanemitsu, the sword polisher.
[dogu.tomegane.1]
石を、刀のように磨けと言うか。おもしろい。研ぐあいだ、話を聞かせてくれ。 | You want a stone polished like a blade? Interesting. Tell me a story while I work.
一点の曇りもない。筒は、桶の丸太郎に頼め。あの男の仕事は、髪の毛ひとすじの隙もない。 | Not one cloud in it. Ask Marutaro the cooper for the tube. His work has no gap, not even for a hair.
[dogu.tomegane.2]
この玉に、筒を一本だな。まかせな、すきまなしに組んでやらあ。そのあいだ、何か聞かせてくれよ。 | A tube for this lens? Leave it to me, I’ll make it tight. Tell me something while I work.
のぞいてみな。山のてっぺんの松が、手でつかめるぜ。 | Take a look. You could reach out and grab the pine on top of that mountain.
[dogu.gando]
龕灯 | Gando Lantern
夜の道も、向いた先が明るい | At night it lights whatever you face
ともす | Light it
消す | Put it out
ともして、夜道を歩く | Light it and walk the night streets
[dogu.gando.0]
朝までもつ蝋燭なら、お客さまのために取ってございます。お礼は、お話をひとつだけ。 | I keep candles that last until morning for my guests. All I ask in return is one story.
灯がともるようなお話でした。火の倒れない輪は、鍛冶の源蔵さんにご相談を。 | That story was like a lamp being lit. For a ring that keeps the flame upright, ask Genzo at the forge.
[dogu.gando.1]
振りまわしても、火がまっすぐ立つ輪だと？　作ってやる。鉄が赤いうちに、話せ。 | A ring that keeps the flame straight, however you swing it? I’ll make it. Talk while the iron is red.
見ろ、逆さにしても火は上を向く。仕上げは番所だ。大森の旦那が、使い方を知ってる。 | Look, turn it upside down and the flame still points up. The guard post will finish it. Omori knows how it’s used.
[dogu.gando.2]
蝋燭と輪、そろいましたな。胴は、番所のものをお使いくだされ。組むあいだ、一話うかがいたい。 | The candle and the ring, both here. Please use a case from our post. While I put it together, I would like to hear a story.
龕灯にござる。向けた先だけが、明るうなる。今夜の見まわり、殿におまかせいたそうか。 | A gando lantern, my lord. It lights only what it faces. Shall I leave tonight’s patrol to you?
[dogu.dango]
きびだんご | Millet Dumplings
犬が一匹、どこまでもついてくる | A dog follows you wherever you go
連れて歩く | Walk with the dog
帰す | Send it home
犬を連れて歩く | Go for a walk with the dog
[dogu.dango.0]
きびだんご？　いいねえ、犬がついてくるってやつだ。黍ならあるよ。話ひとつと取りかえだ。 | Millet dumplings? The kind that makes a dog follow you! I’ve got millet. One story and it’s yours.
あいよ、黍ひと袋。粉にするなら、茶の宗円さんだ。あそこの石臼は、きめが違う。 | Here you go, a bag of millet. For flour, go to Soen the tea man. Nobody’s millstone grinds finer.
[dogu.dango.1]
臼は、ゆっくり回すほど、よい粉になります。回すあいだ、お話をひとつ。 | The slower the millstone turns, the finer the flour. One story while it turns, please.
急がぬ話は、香りが立ちますな。さ、菓子屋のお福さんへ。あの手つきには、かないません。 | A story told without hurry has such fragrance. Now, take this to Ofuku at the sweet shop. No one has hands like hers.
[dogu.dango.2]
まあ、いい粉。すぐに丸めますね。犬にやるお団子には、いいお話も、ひとつまみ。 | Oh, what lovely flour. I’ll roll them right away. Dumplings for a dog need a pinch of a good story, too.
はい、日本一のきびだんご。町の犬が、みんな殿を好きになりますよ。 | Here they are, the best millet dumplings in Japan. Every dog in town will love you.
[dogu.hanabi]
花火の大玉 | Grand Firework
昼でも夜でも、好きなときに花火が上がる | Fireworks whenever you like, day or night
打ち上げる | Set it off
打ち上げる | Set it off
打ち上げてみる | Set one off
[dogu.hanabi.0]
硝石は、薬にも花火にもなる。どちらに使うかは、話を聞いて決めようかの。 | Saltpeter can be medicine, and it can be fireworks. Let me hear a story first, and then decide.
これは、空に上げるがよい薬じゃ。包む紙は、絵草紙の蔦吉に。あの紙は、濡れても破れん。 | This medicine belongs in the sky. For the wrapping, ask Tsutakichi at the print shop. His paper won’t tear, even wet.
[dogu.hanabi.1]
花火の玉に貼る紙か。十枚重ねでどうだい。うまい話が聞けりゃ、もう一枚おまけだ。 | Paper for a firework shell? How about ten layers? Give me a good story and I’ll add one more.
十一枚だ、持ってきな。玉に仕込むのは、芝居小屋の文六さんだよ。音も光も、あの人の商売さ。 | Eleven layers, take it. Bunroku at the playhouse will load it. Noise and light are his trade.
[dogu.hanabi.2]
空いっぱいの大仕掛け！　やりましょう。その前に、客席をわかせる話をひとつ！ | A show that fills the whole sky! I’m in. But first, a story that brings the house down!
できましたよ、花火の大玉だ！　殿の合図ひとつで、どーんと上げてごらんに入れます。 | Here it is, the great firework! Give the sign, and up it goes. Boom!
[dogu.hai]
花咲かの灰 | Blossom Ash
どの季節でも、町じゅうの木に花が咲く | Every tree in town comes into flower, whatever the season
まく | Scatter it
もとの季節に戻す | Bring back the season
まいて、花を咲かせる | Scatter it and make the trees bloom
[dogu.hai.0]
割れた臼を？　ああ、物置にある。花咲かじいさんでもあるめえし。まあ、話しだいだな。 | A cracked mortar? There’s one in the shed. What are you, the old man who made the trees bloom? Well, it depends on your story.
ようし、持っていきなせえ。焚くなら、寺の円順さまのところで。よい灰は、よい火からだ。 | All right, take it. Burn it at Enjun’s temple. Good ash comes from a good fire.
[dogu.hai.1]
長くはたらいた臼ですな。ねんごろに焚きましょう。火のそばで、話をひとつ手向けてくだされ。 | This mortar worked for many years. I will burn it with care. Please offer it a story beside the fire.
やさしい火でした。この灰を、社の守彦どのへ。祝詞をあげてもらうとよろしい。 | It was a gentle fire. Take these ashes to Morihiko at the shrine, and have him say a prayer over them.
[dogu.hai.2]
この灰、まだ温かいですね。言葉を添えると、花が目をさまします。どうぞ、一話。 | These ashes are still warm. Words will wake the flowers. Please, one story.
御神木が、いま、つぼみをつけました。ひとつまみで、いつでも春にございます。 | The sacred tree has just put out buds. One pinch, and it is spring whenever you wish.
[dogu.taka]
鷹の千早 | Chihaya the Hawk
鷹の目で、町の空を飛ぶ | Fly over the town with the eyes of a hawk
飛ばす | Let her fly
呼びもどす | Call her back
鷹と飛ぶ | Fly with the hawk
[dogu.taka.0]
鷹を据えたいと仰せか。父ゆずりの手甲がござる。お渡しする前に、殿の胆力をうかがいたい。 | You wish to carry a hawk? I have my father’s glove. Before I hand it over, let me hear what you are made of.
お見事。これを左の手に。鈴は、牧の駒吉が作ると聞きまする。 | Splendid. Wear this on your left hand. I hear Komakichi at the ranch makes the bells.
[dogu.taka.1]
鷹の鈴か。馬の鈴より、うんと小せえ。作るあいだ、馬どもに話を聞かせてやってくれ。 | A hawk’s bell? Much smaller than a horse’s. While I make it, tell the horses a story.
ほら、いい音だろ。鷹は高いとこが好きだ。天守のてっぺんの、小源太のところへ行きな。 | There, hear that? Hawks like high places. Go and see Kogenta at the very top of the keep.
[dogu.taka.2]
殿、あの影、見えますか。三日前から、ずっと上を回ってるんです。話を聞かせたら、降りてくるかも。 | My lord, do you see that shadow? It’s been circling up there for three days. It might come down if you tell it a story.
来た……！　殿の腕に、まっすぐ。名は千早。今日から、殿の目です。 | It’s coming! Straight to your arm. Her name is Chihaya. From today she is your eyes.
[shina.wara]
藁ひと束 | A Bundle of Straw
[shina.himo]
切れない緒 | An Unbreakable Cord
[shina.suisho]
水晶のかけら | A Piece of Rock Crystal
[shina.tama]
曇りのない玉 | A Flawless Lens
[shina.rosoku]
朝までもつ蝋燭 | A Candle That Lasts till Morning
[shina.wakka]
倒れない輪 | A Ring That Never Tips
[shina.kibi]
黍ひと袋 | A Bag of Millet
[shina.kona]
挽きたての粉 | Freshly Ground Flour
[shina.shoseki]
硝石ひと包み | A Packet of Saltpeter
[shina.kami]
十一枚重ねの紙 | Eleven-Layer Paper
[shina.usu]
割れた臼 | A Cracked Mortar
[shina.moe]
臼を焚いた灰 | The Ashes of the Mortar
[shina.tekko]
鷹匠の手甲 | A Falconer’s Glove
[shina.suzu]
鷹の鈴 | A Hawk’s Bell
`;
CASTLE_BOOKS.push(CASTLE_DOGU_TEXT);

// ==================== THE RULES ====================
/** from: who gives something, in this order, and what. The third hands over the tool itself. boon: the power it adds to the town. kind: worn (it goes along until it is put away), held (up and down again), once (used, and over) */
const CASTLE_DOGU = {
  waraji:   { from: [['minka', 'wara'], ['kasa', 'himo'], ['nagaya', '']], boon: ['akinai', 3], kind: 'worn' },
  tomegane: { from: [['kura', 'suisho'], ['katana', 'tama'], ['oke', '']], boon: ['nanban', 3], kind: 'held' },
  gando:    { from: [['yado', 'rosoku'], ['kaji', 'wakka'], ['bansho', '']], boon: ['waza', 3], kind: 'worn' },
  dango:    { from: [['niuri', 'kibi'], ['cha', 'kona'], ['kashi', '']], boon: ['meisei', 3], kind: 'worn' },
  hanabi:   { from: [['kusuri', 'shoseki'], ['ezoshi', 'kami'], ['shibai', '']], boon: ['meisei', 3], kind: 'once' },
  hai:      { from: [['sakagura', 'usu'], ['tera', 'moe'], ['jinja', '']], boon: ['bunka', 3], kind: 'worn' },
  taka:     { from: [['buke', 'tekko'], ['maki', 'suzu'], ['yagura', '']], boon: ['bu', 3], kind: 'held' }
};
/** who is not in town on the first day, and the building (with its stage) that brings them. Whoever is not named here comes by himself as the town grows */
const CASTLE_BRINGS = { yado: ['yado', 1], kaji: ['teppo', 1], bansho: ['ishigaki', 1], kashi: ['shonin', 1], shibai: ['shibai', 1], sakagura: ['sake', 1], tera: ['tera', 1], jinja: ['jinja', 2], maki: ['maki', 1] };
const castleDoguJa = k => castleLines('dogu.' + k)[0], castleDoguHave = (ct, k) => (ct.dogu[k] || 0) >= CASTLE_DOGU[k].from.length, castleDoguAll = ct => Object.keys(CASTLE_DOGU).every(k => castleDoguHave(ct, k));
/** what an errand brings: the thing by its name, or the tool itself */
const castleShinaJa = e => e.gift ? castleLines('shina.' + e.gift)[0] : castleDoguJa(e.k);
/** the house where somebody is to be found. The look-out has none of his own: he is at the top of the keep */
const castleErrandHouse = who => castleView.world ? castleBestHouse(who === 'yagura' ? 'tenshu' : who) : '';
/** is that person in town? As long as there is no town to look at, yes */
const castleLives = who => !castleView.world || Boolean(castleErrandHouse(who));
/** the next errand for every tool that is not whole yet. story, ask: what has been promised for it; done: it has been told, and the thing is waiting */
function castleErrands(ct) {
  return Object.entries(CASTLE_DOGU).filter(([k]) => !castleDoguHave(ct, k)).map(([k, d]) => { const n = ct.dogu[k] || 0, [who, gift] = d.from[n], t = ct.tanomi[k]; return { k, n, who, gift, name: CASTLE_CAST[who][0], here: castleLives(who), story: t ? t.story : '', ask: t ? t.ask : '', done: Boolean(t && t.done) }; });
}
/** the one to speak of: what is waiting to be fetched, then what has been promised, then the tool that was begun or chosen last, then the first whose keeper is in town */
function castleErrand(ct) { const L = castleErrands(ct), H = L.filter(e => e.here); return H.find(e => e.done) || H.find(e => e.story) || H.find(e => e.k === ct.oi) || H[0] || L.find(e => e.k === ct.oi) || L[0] || null; }
/** a story is about to be told for somebody */
function castleErrandPromise(ct, k, q) { ct.tanomi[k] = { n: ct.dogu[k] || 0, story: q.storyId, ask: q.id, done: 0 }; ct.oi = k; }
/** A story has been told aloud. The one that was asked for settles the errand wherever it was told; any story does that was begun before their eyes. Answers the errand it settled */
function castleErrandTold(ct, sid) { const L = castleErrands(ct).filter(e => e.story && !e.done), e = L.find(q => ct.asked && ct.asked.id === '@' + q.who) || L.find(q => sid && q.story === sid); if (e) ct.tanomi[e.k].done = 1; return e || null; }
/** the story that has been promised for an errand, while it has not been told yet; and the question it answers */
function castleErrandStory(ct) { const e = castleErrand(ct); return e && e.story && !e.done && (state.stories || []).find(s => s && s.id === e.story) || null; }
function castleErrandAsked(ct, s) { const e = castleErrand(ct); return s && e && !e.done && e.story === s.id ? e.ask : ''; }
/** down in the streets or up with the hawk: news waits until one is back */
const castleAway = () => Boolean(castleView.world && (castleView.world.walk || castleView.world.hawk.on));
/** take what they hold out */
function castleErrandTake(ct, k) {
  const t = ct.tanomi[k], d = CASTLE_DOGU[k]; if (!t || !t.done || castleDoguHave(ct, k)) return null; const n = ct.dogu[k] = (ct.dogu[k] || 0) + 1, whole = n >= d.from.length; delete ct.tanomi[k]; ct.oi = whole ? '' : k; let got = '';
  if (whole) { got = CASTLE_POWERS[d.boon[0]].ja + ' +' + d.boon[1]; castleNote(ct, 'dogu', '「' + castleDoguJa(k) + '」を手に入れた'); if (castleDoguAll(ct)) { ct.festivalUntil = Math.max(ct.festivalUntil, ct.steps + 1); castleNote(ct, 'dogu', '殿の七つ道具が、すべてそろった'); } } ct.updatedAt = Date.now(); return { n, whole, got, all: whole && castleDoguAll(ct) };
}
/** the ash works for the day it is scattered: until the next story */
const castleBlooms = ct => ct.hana === ct.steps && castleDoguHave(ct, 'hai');
/** is a tool in use at this moment? */
function castleDoguOn(ct, k) { const w = castleView.world; return castleDoguHave(ct, k) && (k === 'hai' ? castleBlooms(ct) : k === 'tomegane' ? Boolean(w && w.walk && w.walk.glass) : k === 'taka' ? Boolean(w && w.hawk.on) : CASTLE_DOGU[k].kind === 'worn' && !ct.off[k]); }

// ==================== FACE TO FACE ====================
/** what the person before us has to do with it, if it is their turn */
const castleErrandWith = who => who.id[0] === '@' && castleErrands(ensureCastleTownState()).find(e => '@' + e.who === who.id) || null;
/** the matter as one brings it up oneself */
const castleErrandTopic = e => e.done ? ['uketoru', '「' + castleShinaJa(e) + '」を受けとる', 'is-main'] : ['tanomi', '「' + castleShinaJa(e) + '」を' + (e.gift ? 'ゆずってもらう' : '仕上げてもらう'), 'is-main'];
const castlePic = (id, cls = '') => `<img class="ct-e${cls ? ' ' + cls : ''}" src="${castleFile(`dogu/${id}.webp`)}" alt="" width="256" height="256" draggable="false">`;
/** they say what they have, and what they would like for it: a story, in answer to a question of theirs. It stays the same question until it has been answered */
function castleErrandAsk() {
  const T = castleView.talk, ct = ensureCastleTownState(), e = castleErrandWith(T.who); if (!e) { castleChat('', castleTopics()); return; } if (e.done) { castleErrandHand(); return; }
  const P = typeof BLIND_PROMPTS === 'undefined' ? [] : BLIND_PROMPTS, had = P.find(p => p.id === e.ask), s = had && (state.stories || []).find(q => q && q.id === e.story), q = T.ask = s ? { id: had.id, q: had.q, lp: had.lp, storyId: s.id, title: s.title } : castleQuestionFrom(T.who, ct, P, state.stories, state.mastery);
  const line = castleLines('dogu.' + e.k + '.' + e.n)[0], gift = `<p class="ct-rei">${castlePic(e.gift || e.k)}<span><small>語る礼に</small><b>${escapeHtml(castleShinaJa(e))}</b></span></p>`; if (!q) { castleChat(line, castleTopics().filter(p => p[0] !== 'tanomi'), gift + '<p class="ct-chat-ja">語る話を、まずひとつ書きとめる。</p>'); return; }
  T.own = false; T.gift = gift; castleKataAsk(line, gift);
}
/** they hold it out, and one takes it. Then comes the next name, or the first use of a tool that is whole */
function castleErrandHand() {
  const T = castleView.talk, ct = ensureCastleTownState(), e = castleErrandWith(T.who), r = e && castleErrandTake(ct, e.k); if (!r) { castleChat('', castleTopics()); return; }
  castleKnow(ct, T.who, 1); castlePlaySound(r.whole ? 'sazukari' : 'koto'); castleSave(); renderCastleHud(); castleGear(); const next = castleErrand(ct), on = next && next.here && !next.done ? [['next', next.name + 'に会いに行く', r.whole ? '' : 'is-main']] : [], use = r.whole ? [['dogu:' + e.k, castleLines('dogu.' + e.k)[4], 'is-main']] : [];
  castleChat(castleLines('dogu.' + e.k + '.' + e.n)[1], [...use, ...on, ['bye', 'またの機会に', use.length || on.length ? '' : 'is-main']], castleGotHtml(ct, e, r)); requestAnimationFrame(() => { const i = castleEl('castle-chat').querySelector('.ct-got-it img'), b = i && i.getBoundingClientRect(); if (b && b.width) for (let j = 0; j < (r.whole ? 3 : 1); j++) setTimeout(() => castleRing(b.left + b.width / 2, b.top + b.height / 2, 1.7 + j, '#dcbd84'), 120 + j * 190); });
}
/** the thing itself, large, with what it is a part of or what it lets one do */
function castleGotHtml(ct, e, r) {
  const next = r.whole ? null : castleErrands(ct).find(q => q.k === e.k), small = [r.got, r.all ? '殿の七つ道具が、すべてそろった' : '', next && !next.here ? castleComes(next.who) : ''].filter(Boolean).map(t => `<small>${escapeHtml(t)}</small>`).join('');
  return `<figure class="ct-got-it${r.whole ? ' is-whole' : ''}">${castlePic(e.gift || e.k)}<figcaption><b>${escapeHtml(castleShinaJa(e))}</b>${r.whole ? `<span>${escapeHtml(castleLines('dogu.' + e.k)[1])}</span>` : `<span>「${escapeHtml(castleDoguJa(e.k))}」まで、あと${CASTLE_DOGU[e.k].from.length - r.n}人</span>${castleShirushi(r.n, CASTLE_DOGU[e.k].from.length)}`}${small}</figcaption></figure>`;
}
/** one mark for each of the people, filled once they have been seen */
const castleShirushi = (n, max, said = max + '人のうち' + n + '人') => `<span class="ct-pips" aria-label="${said}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'is-on' : ''}"></i>`).join('')}</span>`;
/** what brings somebody to town */
function castleComes(who) { const b = CASTLE_BRINGS[who], name = CASTLE_CAST[who][0]; return b ? '「' + CASTLE_BUILDINGS[b[0]].names[b[1] - 1] + '」が建つと、' + name + 'が来る' : '家が増えると、' + name + 'が来る'; }
/** go to somebody, wherever in town they live, and stand before them. step: the matter one has come about; '' only goes there */
async function castleMeet(who, step = 'tanomi') {
  const V = castleView, w = V.world, f = castleEl('castle-fade'), top = who === 'yagura', it = w && w.town.items.get(castleErrandHouse(who)); if (!it || V.fading || V.replay) return false;
  V.fading = true; f.classList.add('is-on'); castlePlaySound('tobu'); const h = castleHouse(it.k, top ? 'tenshu' : who); castleName(top ? CASTLE_CAST.yagura[2] : h.name ? h.name + '　' + h.kind : h.kind, true); let ok = false;
  try { await Promise.all([w.rooms.load(), castleWait(260)]); castleMapClose(true); castleLetGo(); ok = castleWalk([it.x, it.z]); if (ok) { w.mix = null; w.enter(it, { top }); castleRoomTone(); } } catch (e) { console.warn('castle meet:', e); ok = false; }
  await castleWait(200); f.classList.remove('is-on'); V.fading = false; castleNameOpen(w); V.metAt = performance.now() + 9000; w.touch.now = null; if (!ok || !step) return ok; await castleWait(420); const p = w.walk && w.room && !V.talk && w.room.folk.find(q => castleWho(q).id === '@' + who); if (p) castleTalkTo(p, step); return true;
}
/** Whoever is looked for is not simply there: one is set down in a street some way off and walks, with the name over their roof and the small map for a guide. near, far: how far off; on: from how far away one sets out from where one stands. All in metres. pace: one step */
const CASTLE_SEEK = { near: 100, far: 190, on: 420, pace: .75 };
const castlePaces = m => 'あと' + Math.max(10, Math.round(m / CASTLE_SEEK.pace / 10) * 10) + '歩';
/** A place from which one walks to this door, as [x, z, yaw]: where people go along already, rather on the side of the main street and not the same one every time, or somewhere round about where nobody is on the road. The way has been looked for, and leads there */
function castleSeekFrom(w, d) {
  const S = CASTLE_SEEK, M = w.L.man.models, n = ensureCastleTownState().steps, F = w.scout, ok = (x, z, near) => { const p = F.spot(x, z, near, true); return p && F.way(p[0], p[1], p[2], d.x, d.z) ? [p[0], p[1], Math.atan2(p[0] - d.x, p[1] - d.z) * 180 / Math.PI] : null; };
  const q = w.people.list.filter(p => p.sp > .01 && !M[p.m].horse).map(p => { const x = (p.a[0] + p.b[0]) / 2, z = (p.a[2] + p.b[2]) / 2; return [x, z, Math.hypot(x - d.x, z - d.z), Math.hypot(x - 20, z - 600) * .5 + castleHash(p.seed + ':' + n) % 70]; }).filter(p => p[2] > S.near && p[2] < S.far).sort((a, b) => a[3] - b[3]);
  for (let i = 0; i < 3 && i * 9 < q.length; i++) { const at = ok(q[i * 9][0], q[i * 9][1], 4); if (at) return at; } for (let i = 0; i < 12; i++) { const a = (n + i * 5) * .5236, r = i < 6 ? 130 : 80, at = ok(d.x + Math.sin(a) * r, d.z + Math.cos(a) * r, 16); if (at) return at; } return null;
}
/** Go to somebody. Whoever is on foot already, and not too far away, sets off at once; from the sky or from the other end of town one is first set down in a street some way off, with their name over the roof */
async function castleSeek(e) {
  const V = castleView, w = V.world, it = w.town.items.get(castleErrandHouse(e.who)); if (!it || V.fading || V.replay) return false; const d = w.touch.doorOf(it, it.x, it.z); castleMapClose(true); if (V.talk) castleTalkEnd(); V.seek = null;
  if (w.walk && !w.walk.boat && (w.inner && w.room.hide === it || Math.hypot(d.x - w.walk.x, d.z - w.walk.z) < CASTLE_SEEK.on)) { if (w.inner && w.room.hide !== it) await castleLeaveRoom(); if (!w.walk) return false; V.seek = { e, it, d, n: 0, step: e.done ? 'uketoru' : 'tanomi' }; castlePlaySound('fumi'); castleSeekOn(w); return true; }
  const at = castleSeekFrom(w, d); if (!await castleJump(at || [d.x, d.z, 0])) return false; if (!at) w.walk.turnTo(it.x, it.z);
  castleCaption(e.name + 'は、この先', ensureCastleTownState().horse && !castleYubi() ? '名札を押すと、そちらへ走る　J で馬を呼ぶ' : '名札を押すと、そちらへ走る', 5200, 'high'); return true;
}
/** Led all the way, one step after another from wherever one happens to be: out of a shop, along the street, in where the front stands open, and as soon as one is there they begin to talk. A door that is shut waits for E, and behind it the way goes on. A front that is still opening is waited for. Where no way leads, or something stands in it, one is set down nearer by, and in the end before them: whoever pressed the name always arrives. Whoever takes over the reins, or turns to something else, is led no further */
function castleSeekOn(w) {
  const V = castleView, k = V.seek, s = w.walk; if (!k || V.fading) return; if (!s || s.boat || s.glass || V.talk || V.michi || V.kata || V.skip || V.panel || V.pop || V.map && V.map.on || w.play || w.hawk.on || ['w', 'a', 's', 'd', 'arrowup', 'arrowdown'].some(q => w.keys.has(q))) { V.seek = null; return; } if (s.goal) return;
  const N = w.room, them = q => q.folk.find(f => castleWho(f).id === '@' + k.e.who), p = N && them(N), meet = () => { V.seek = null; castleMeet(k.e.who, k.step); };
  if (p) { if (!k.in) { const [x, y, z] = w.people.at(p); k.in = w.E.time; s.turnTo(x, z, Math.atan2(y + 1.2 - s.y - 1.5, Math.hypot(x - s.x, z - s.z)) * 180 / Math.PI); } if (w.E.time - k.in < .4) return; V.seek = null; castleTalkTo(p, k.step); return; }
  if (w.inner) { if (N.hide === k.it) meet(); else V.seek = null; return; }   /* the watch stands at the top of the stairs */ const off = Math.hypot(k.d.x - s.x, k.d.z - s.z), h = [...w.rooms.homes.values()].find(q => q.hide === k.it && !q.going && them(q)); if (s.horse && (off < 9 || k.n > 1)) { s.dismount(); w.cast(); castlePlaySound('hidume'); }
  const near = off < 2.6 || off < 4.6 && (h || k.n > 1);   /* goods may stand before the door */
  if (N || h || !near) { if (++k.n > 6) { meet(); return; } if (N) { s.go(...w.rooms.way(N).reverse()); return; } if (near) { s.go(...w.rooms.way(h)); return; } if (k.n !== 3 && s.lead(k.d.x, k.d.z)) return; const at = k.hop ? null : castleSeekFrom(w, k.d); if (!at) { meet(); return; } k.hop = true; castleJump(at); V.seek = k; return; }
  if (!k.at) { const a = k.it.rot || 0, q = w.touch.doorOf(k.it, s.x, s.z); k.at = w.E.time; s.turnTo(q.x - Math.sin(a) * 3, q.z - Math.cos(a) * 3); } if (V.reach && V.reach.it === k.it) k.door = true; if (!k.door && w.E.time - k.at > 1.6) meet();
}
/** the button that leads on: on foot to them, to what brings them to town, or, where there is no town to walk in, straight to the story */
function castleErrandGo(k) {
  const V = castleView, ct = ensureCastleTownState(), e = castleErrands(ct).find(q => q.k === k) || castleErrand(ct); if (!e) return; ct.oi = e.k; if (V.world) { if (e.here) castleSeek(e); else castleBringThem(e.who); return; }
  if (e.done) { const r = castleErrandTake(ct, e.k); castleSave(); renderCastleHud(); renderCastlePanel(); castlePlaySound('koto'); if (r) castleSay('「' + castleShinaJa(e) + '」を受けとった'); return; } const q = castleQuestionFrom({ id: '@' + e.who, lp: CASTLE_CAST[e.who][1] }, ct, typeof BLIND_PROMPTS === 'undefined' ? [] : BLIND_PROMPTS, state.stories, state.mastery); if (!q) return; castleErrandPromise(ct, e.k, q); castleSave(); startCastlePractice(q.storyId, q.id);
}
/** open the page of the building that would bring somebody here */
function castleBringThem(who) { const V = castleView, b = CASTLE_BRINGS[who]; if (V.panel !== 'fushin') castleOpenPanel('fushin'); V.page = b ? 'kinds' : 'build'; V.by = ''; if (b) V.stage = b[1]; V.pick = b ? b[0] : ''; renderCastlePanel(); const row = castleEl('castle-panel').querySelector('.is-open'); if (row) row.scrollIntoView({ block: 'center' }); }

// ==================== THE PAGE ====================
/** one tool, the three people it takes, and what each of them gives */
function castleTabiHtml(ct, e) {
  const s = e.story && !e.done && (state.stories || []).find(q => q && q.id === e.story), b = e.here ? null : CASTLE_BRINGS[e.who], say = e.here ? s ? e.name + 'に「' + s.title + '」を語る' : '' : castleComes(e.who);
  return `<section class="ct-tabi"><div class="ct-tabi-h">${castlePic(e.k, 'is-kage')}<div><b class="ct-su">${escapeHtml(castleDoguJa(e.k))}</b><p>${escapeHtml(castleLines('dogu.' + e.k)[1])}</p></div></div><ol>${CASTLE_DOGU[e.k].from.map(([who, gift], i) => `<li class="${i < e.n ? 'is-done' : i === e.n ? 'is-next' : ''}">${castlePic(gift || e.k, i < e.n || i === e.n && e.done ? '' : 'is-kage')}<em>${escapeHtml(castleShinaJa({ k: e.k, gift }))}</em><b>${escapeHtml(CASTLE_CAST[who][0])}</b><small>${escapeHtml(CASTLE_CAST[who][2])}</small></li>`).join('')}</ol>${say ? `<p class="ct-note">${escapeHtml(say)}</p>` : ''}<button type="button" class="ct-do is-wide is-now" data-act="errand" data-id="${e.k}" ${!e.here && !b ? 'disabled' : ''}>${b ? '「' + CASTLE_BUILDINGS[b[0]].ja + '」を建てる' : escapeHtml(e.name) + (!e.here ? 'を待つ' : e.done ? 'から受けとる' : 'に会いに行く')}</button></section>`;
}
/** the two things the town asks of its lord: a story for a thing they make, and an answer about one. V.errand is the page that is open */
function castleTanomiHtml(ct) { const V = castleView, tabs = castleTabs('tanomi', [['yokai', '妖退治'], ['dogu', '七つ道具'], ['mondo', '問答']], V.errand); return V.errand === 'yokai' ? castleYokaiHtml(ct, tabs) : V.errand === 'mondo' ? castleMondoHtml(ct, tabs) : castleDoguHtml(ct, tabs); }
function castleDoguHtml(ct, tabs = '') {
  const now = castleErrands(ct).find(e => e.k === castleView.tabi) || castleErrand(ct), K = Object.keys(CASTLE_DOGU), n = K.filter(k => castleDoguHave(ct, k)).length;
  const row = (k, i) => { const have = castleDoguHave(ct, k), L = castleLines('dogu.' + k), here = now && now.k === k; return `<button type="button" class="ct-row ct-dogu${have ? ' is-have' : ''}${here ? ' is-oi' : ''}" data-act="${have ? 'dogu' : 'oi'}" data-id="${k}">${castlePic(k, have ? '' : 'is-kage')}<span><b>${escapeHtml(L[0])}</b><small>${escapeHtml(L[1])}</small></span>${have ? `<i class="ct-press">${escapeHtml(castleDoguDo(ct, k))}</i><kbd data-raw>${i + 1}</kbd>` : castleShirushi(ct.dogu[k] || 0, CASTLE_DOGU[k].from.length)}</button>`; };
  return castlePage('七つ道具', '話をひとつ語ると、町の人が品をひとつくれる', (now ? castleTabiHtml(ct, now) : '<section><p class="ct-note">殿の七つ道具が、すべてそろった</p></section>') + `<section><h3>殿の道具<small data-raw>${n} / ${K.length}</small></h3><div class="ct-list">${K.map(row).join('')}</div></section>`, tabs);
}
/** what a press on it does now */
const castleDoguDo = (ct, k) => castleLines('dogu.' + k)[castleDoguOn(ct, k) ? 3 : 2];

// ==================== WHAT THEY LET ONE DO ====================
/** hand the town what goes along on foot, and show what is carried */
function castleGear() { const w = castleView.world, ct = ensureCastleTownState(); if (!w) return; w.swift = castleDoguOn(ct, 'waraji') ? 1.5 : 1; w.lamp.on = castleDoguOn(ct, 'gando'); w.shows.keep(castleDoguOn(ct, 'dango')); castleShelf(); }
/** the tools down the side of the picture while one is on foot */
function castleShelf() {
  const el = castleEl('castle-tana'), ct = ensureCastleTownState(), w = castleView.world, K = Object.keys(CASTLE_DOGU), L = K.filter(k => castleDoguHave(ct, k)); el.hidden = !L.length || !w || !w.walk; if (el.hidden) return; const t = L.map(k => k + castleDoguOn(ct, k)).join(); if (el.dataset.t === t) return; el.dataset.t = t;
  el.innerHTML = L.map(k => { const on = castleDoguOn(ct, k); return `<button type="button" data-act="dogu" data-id="${k}" class="${on ? 'is-on' : ''}" aria-pressed="${on}">${castlePic(k)}<kbd data-raw>${K.indexOf(k) + 1}</kbd><span><b>${escapeHtml(castleDoguJa(k))}</b><small>${escapeHtml(castleDoguDo(ct, k))}</small></span></button>`; }).join('');
}
/** Use one of them, or put it away. first: it has only just been received, and one goes where it shows best */
async function castleDogu(k, first = false) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!CASTLE_DOGU[k] || !castleDoguHave(ct, k) || V.fading || V.replay || w && w.play) return; if (!w) { castleRefuse('絵が動く端末で使える'); return; } if (V.talk) castleTalkEnd();
  if (k === 'hanabi') { castleFireworks(); return; } if (k === 'hai') { castleBloom(first || !castleDoguOn(ct, k)); return; } if (k === 'taka') { castleHawk(!w.hawk.on); return; }
  if (k === 'tomegane') { if (first || !w.walk) { if (!await castleMeet('yagura', '')) return; castleWindow(); await castleWait(500); if (w.walk) castleGlass(true); } else castleGlass(!w.walk.glass); return; }
  const on = first || !castleDoguOn(ct, k); if (on) delete ct.off[k]; else ct.off[k] = 1; castleSave(); if (first && !await castleJump('ote')) return; castleGear(); castlePlaySound({ waraji: 'fumi', gando: 'kachi', dango: 'inu' }[k]); if (V.panel === 'dogu') renderCastlePanel();
  if (k === 'gando' && on && w.walk && w.E.night < .5 && first) { V.minute = Infinity; w.setHour(21, false, 4); castleWhen(ct); castleCaption('いまだけ、夜の城下', '空へ戻ると、もとの時刻', 5200, 'high'); } else if (on && w.walk) castleCaption(castleLines('dogu.' + k)[1], k === 'waraji' ? castleYubi() ? '押しつづけると走る' : 'Shift で走る' : '', 4200, 'high');
}
/** at the top of the keep one steps up to the open window, and looks down the main street */
function castleWindow() { const w = castleView.world, s = w.walk, N = w.room, q = N && N.R.spots.use_nagame && N.R.spots.use_nagame[0]; if (!s || !q) return; const p = N.at(q[0], q[1], q[2]); Object.assign(s, { x: p[0], z: p[2], y: p[1], h: p[1], goal: null, v: [0, 0], push: 0, auto: false /* the step through the door ends here */ }); s.turnTo(20, 620, -7); s.yaw = s.gy; s.pitch = s.gp; w.poke(3); }
/** Looking out from the top of a keep. One steps up to the open window, everything written goes, and what is said is about what one sees: this way, at this hour. Turning the head sends off what was said of the other side and brings the next. It lasts until one moves */
async function castleNagame() {
  const V = castleView, w = V.world, s = w.walk, N = w.room, q = N && N.R.spots.use_nagame && N.R.spots.use_nagame[0]; if (!s || !q) return; const had = V.nagame, out = (N.rot + (q[3] || 0)) * 180 / Math.PI + 180, off = a => Math.abs(((a - out) % 360 + 540) % 360 - 180); castleWindow(); if (off(s.yaw) > 50) { s.gy = s.yaw = out; s.gp = s.pitch = -7; }
  const me = V.nagame = { x: s.x, z: s.z, back: had ? had.back : s.back, done: new Set(), at: -1e9, d: '' }; s.range(0); V.hover = null; V.greet = 0; castleEl('castle-bubble').hidden = true; V.metAt = performance.now() + 8000; castleReach(null); castleCaptionOff(); V.bare = true; renderCastleHud(); await castleWait(700); if (V.nagame === me) me.go = true;
}
function castleNagameFrame(w) {
  const V = castleView, n = V.nagame, s = w.walk; if (!n) return; if (!s || !w.room || s.glass || V.talk || V.panel || V.pop || !V.bare || w.keys.size || Math.hypot(s.x - n.x, s.z - n.z) > .4) { V.nagame = null; if (s && !s.glass) s.range(n.back); if (n.go) castleCaptionOff(); if (V.bare) castleUnbare(); return; }
  const now = performance.now(), d = ['n', 'w', 's', 'e'][(Math.round(s.yaw / 90) % 4 + 4) % 4], keep = w.room.tag && w.room.tag.trade === 'yagura'; if (keep && n.d && d !== n.d && !n.off) { n.off = true; castleCaptionOff(); } if (!n.go || now < n.at + (d === n.d ? 7200 : 2800) || Math.abs(s.gy - s.yaw) > 10) return; const L = castleLines('deed.nagame' + (keep ? d === 's' ? '' : '.' + d : '.to') + (w.E.night > .55 ? '.yoru' : '')).filter(t => !n.done.has(t)); if (!L.length) return;   /* only from the keep does one see as far as the river and the lake */ n.done.add(L[0]); n.at = now; n.d = d; n.off = false; castleCaption(L[0], '', 6000, 'low');
}
/** the glass goes to the eye, and all but one round piece of the world is dark */
function castleGlass(on) { const V = castleView, w = V.world, s = w && w.walk; if (!s || Boolean(s.glass) === on) return; if (on && (s.boat || s.horse)) { castleRefuse('馬や舟の上では、像がゆれる'); return; } s.peer(on); if (on && !w.room && s.gp < -4) s.gp = 1; castlePlaySound(on ? 'kachi' : 'fumi'); if (on) { castleReach(null); castleCaption(castleYubi() ? 'つまむと、もっと遠くまで' : 'ホイールで、もっと遠くまで', '', 3600, 'low'); } }
/** Fireworks at any hour. By day the sky goes dark for them, and it is light again afterwards */
async function castleFireworks() {
  const V = castleView, w = V.world, ct = ensureCastleTownState(); if (V.volleyT) return; const me = V.volleyT = {}, day = w.E.night < .5; castleClosePanel(true); castleMapClose(true); if (w.hawk.on) castleHawk(false); if (w.room && !(w.room.tag && w.room.tag.top)) castleWalkEnd(); V.minute = Infinity; if (day) { w.setHour(20.4, false, 2.6); castleWhen(ct); }
  if (w.walk) { if (w.walk.glass) castleGlass(false); w.walk.turnTo(40, 1120, 13); } else { castleLead(); w.view('hanabi', 3); } const far = Math.abs((w.hourGoal - w.hour + 36) % 24 - 12); await castleWait(700 + (day ? far / 2.6 * 1000 : 0)); if (V.on && V.world === w && V.volleyT === me) { w.fire.show(30); castlePlaySound('hanabi', { n: 30 }); castleCaption('大輪の花が、夜空にひらく', '', 5200, 'high'); await castleWait((w.fire.until - w.E.time) * 1000 - 1500); }
  if (V.volleyT !== me) return; V.volleyT = null; castleOwnHour(3);
}
/** the clock of the town is its own again, after a night that was only borrowed */
function castleOwnHour(pace) { const V = castleView, w = V.world; if (V.minute !== Infinity || V.skip || V.volleyT) return; V.minute = performance.now(); if (V.on && w && !V.replay) { const ct = ensureCastleTownState(); w.setHour(castleHour(ct), false, pace); castleWhen(ct); } }
/** a pinch of ash on the wind: spring in the whole town until the next story */
function castleBloom(on) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(); ct.hana = on ? ct.steps : -1; castleSave(); castlePlaySound(on ? 'koto' : 'fumi'); if (V.panel) castleClosePanel(true); if (w.inner) castleWalkEnd(); if (!w.walk && !w.hawk.on) { castleLead(); w.view('kawa', 2.6); } { const st = castleWorldState(ct); w.setStage(st.stage, st.hana); } w.poke(4); castleShelf(); castleCaption(on ? '町じゅうの木に、花が咲いた' : 'もとの季節に戻った', on ? '次に話を語るまで' : '', 4600, 'high');
}
/** up from the arm and over the roofs, or down to the ground below */
function castleHawk(on) {
  const V = castleView, w = V.world; if (!on) { const at = w.hawk.on && w.hawk.land(); if (at) { castlePlaySound('fumi'); castleWalk([at[0], at[1]], at[2]); } return; }
  castleClosePanel(true); castleMapClose(true); castleLetGo(); const s = w.walk, from = s && [s.x, s.y, s.z, s.yaw]; if (s) castleWalkEnd(); castleLead(); w.hawk.fly(from); castleHeld('taka'); castlePlaySound('taka'); V.whereAt = performance.now() + 5400; V.place = null; castleCaption(castleDoguJa('taka'), castleYubi() ? 'なでると、向きが変わる' : 'W A S D で向きを変える　Shift で急ぐ', 5200, 'low');
}
/** the one word at the foot of the picture that puts away what is in one's hand: down to the ground with the hawk, or the glass down from the eye */
function castleHeld(k) { const C = castleEl('view-castle').classList, b = castleEl('castle-oriru'); C.toggle('has-taka', k === 'taka'); C.toggle('has-tsutsu', k === 'tomegane'); if (k) { b.dataset.id = k; b.textContent = k === 'taka' ? '地上に降りる' : '千里鏡をおろす'; } }
/** the flight is over, whoever ended it */
function castlePerch() { castleHeld(''); castleNameOff(); castleShelf(); if (castleView.on) renderCastleHud(); }
/** every picture: the screen follows what the town is doing, whoever began or ended it */
function castleDoguFrame(w) { const C = castleEl('view-castle').classList, glass = Boolean(w.walk && w.walk.glass); if (C.contains('has-tsutsu') !== glass) { castleHeld(glass ? 'tomegane' : w.hawk.on ? 'taka' : ''); castleShelf(); } if (w.hawk.on) castleSoar(w); castleNagameFrame(w); castleSeekOn(w); castleSaki(w); }
/** every frame of a flight: the name of what lies below */
function castleSoar(w) { const V = castleView, now = performance.now(); if (now - (V.whereAt || 0) < 500) return; V.whereAt = now; const t = castleWhere(w.hawk.x, w.hawk.z, ensureCastleTownState()); if (!t || t === V.place) return; V.place = t; if (now - ((V.named ||= {})[t] ?? -1e9) > 9e4) castleName(t); }
/** keys for what is carried; true when one was used */
function castleDoguKey(e) {
  const V = castleView, w = V.world, k = e.key.toLowerCase(), use = () => { e.preventDefault(); e.stopPropagation(); return true; }; if (!w || /^(input|textarea|select)$/i.test(e.target.tagName)) return false;
  if (w.hawk.on) { if (/^(escape|e|enter|7)$/.test(k)) { if (!e.repeat) castleHawk(false); return use(); } return /^[a-z]$/.test(k) && !/^[wasdmhl]$/.test(k) || k === ' ' ? use() : false; } if (!w.walk || V.talk || w.play) return false; if (w.walk.glass && /^(escape|e|enter)$/.test(k)) { castleGlass(false); return use(); }
  const id = Object.keys(CASTLE_DOGU)[Number(k) - 1]; if (!id || !castleDoguHave(ensureCastleTownState(), id)) return false; if (!e.repeat) { castleKeyed(castleEl('castle-tana').querySelector(`[data-id="${id}"]`)); castleDogu(id); } return use();
}

// ==================== WHERE THEY ARE ====================
/** the house of whoever comes next, looked up twice a second */
function castleErrandPlace() { const V = castleView, w = V.world, now = performance.now(); if (now < (V.sakiAt || 0) && V.sakiOf === w.town.now) return V.saki; V.sakiAt = now + 500; V.sakiOf = w.town.now; const e = castleErrand(ensureCastleTownState()), it = e && e.here ? w.town.items.get(castleErrandHouse(e.who)) : null; return V.saki = it ? { ...e, it, x: it.x, z: it.z, y: it.y + w.L.man.models[it.m].max[1] * (it.s || 1) } : null; }
/** what is written over the picture, looked up three times a second. On a narrow screen the lower right corner lies in the shade right across */
function castleWritten(w) {
  const V = castleView, now = performance.now(); if (V.writ && now < (V.writAt || 0)) return V.writ; V.writAt = now + 300; const slim = castleSlim(), root = castleEl('view-castle'), dark = root.classList.contains('is-story') ? '.ct-menu, .ct-next, .ct-tools' : root.classList.contains('has-guest') ? '.ct-menu, .ct-next' : ''; /* what is faded out while the town tells something is not written anywhere */
  return V.writ = [...root.querySelectorAll('.ct-place.is-on, .ct-caption.is-on, .ct-pop, .ct-oriru' + (V.sanpo && V.sanpo.on ? V.michi ? '' : ', .ct-keys' : ', .ct-date, .ct-info, .ct-mihon, .ct-tools, #castle-goals, #castle-go, .ct-go-sub, .ct-fee, .ct-menu, .ct-tana, .ct-keys, .ct-mini, .ct-mc, .ct-mc-kake'))].filter(e => !e.hidden && !(dark && e.closest(dark)) && getComputedStyle(e).visibility !== 'hidden' && !((slim || w.h < 500) && e.id === 'castle-keys') /* on a phone the table of keys gives way to whoever speaks */).map(e => [e.getBoundingClientRect(), slim && !w.walk && Boolean(e.closest('.ct-next')), e.classList.contains('ct-mc') ? 20 : e.classList.contains('ct-caption') ? 13 : 0]).filter(([r]) => r.width && r.height).map(([r, across, ink]) => ({ x0: across ? 0 : r.left - 6, x1: across ? w.w : r.right + 6 + ink * 2, y0: r.top - 6, y1: r.bottom + 6 + ink }));
}
/** a name over a place, seen from the sky and on foot. It is pressed to go there. high, low: how far up it hangs, for the one and for the other; far: from how far away one still sees it from the sky. It never lies on anything that is written: from the sky it goes, on foot it comes down below it */
function castleSakiPut(w, el, q) {
  const s = w.walk; if (!q) { el.hidden = true; return null; } const far = s ? Math.hypot(q.x - s.x, q.z - s.z) : 0, p = w.project(q.x, s ? q.low : q.high, q.z); if (!p.ok || (s ? far <= (q.near || 5) || far >= CASTLE_SEEK.on + 40 || p.y <= -260 : p.d >= q.far)) { el.hidden = true; return null; }
  el.hidden = false; if (el.dataset.t !== q.html) { el.dataset.t = q.html; el.dataset.id = q.k; el.innerHTML = q.html; } const half = el.offsetWidth / 2 + 8, h = el.offsetHeight, x = Math.max(half, Math.min(w.w - half, p.x)), W = castleWritten(w), on = r => x + half > r.x0 && x - half < r.x1 && y - 34 > r.y0 && y - 34 - h < r.y1; let y = p.y;
  for (const b of q.under || []) if (b && Math.abs(x - b.x) < half + b.half && Math.abs(y - b.y) < Math.max(h, b.h) + 10) y = b.y - b.h - 16; if (s) { y = Math.max(y, h + 40); for (const r of [...W].sort((m, n) => m.y0 - n.y0)) if (r.y1 < w.h * .5 && on(r)) y = r.y1 + h + 35; }
  if (y - 34 - h < 4 || y > w.h - 6 || W.some(on)) { el.hidden = true; return null; } el.style.transform = `translate(${castleDots(x)}px, ${castleDots(y)}px)`; return { x, y, half, h };
}
/** whoever is waiting: over their roof or their door the one who has a tool to give, and over its place the next of the seven */
function castleSaki(w) {
  const V = castleView, s = w.walk, off = V.talk || V.michi || V.fading || V.replay || V.skip || V.panel || V.flags || V.bare || V.map && V.map.on || w.play || w.hawk.on || s && (s.glass || s.boat) || castleEl('view-castle').classList.contains('is-story'), e = off ? null : castleErrandPlace(), N = w.room, p = e && N && N.tag && N.tag.item.k === e.it.k && !(V.hover && V.hover.p) ? N.folk.find(f => f.role === 'host' && f.trade === e.who) : null, q = p || w.inner ? null : e; w.wanted = e ? e.it.k : '';
  if (p) { const a = w.people.at(p); castleSakiPut(w, castleEl('castle-saki'), { k: e.k, x: a[0], z: a[2], low: a[1] + w.L.man.models[p.m].max[1] * (p.s || 1) + .1, near: 1, html: `<b>${escapeHtml(e.name)}</b>` }); castleEl('castle-kage').hidden = castleEl('castle-kyaku').hidden = true; return; }   /* in the same room: over their head */
  const under = castleSakiPut(w, castleEl('castle-saki'), q && { k: q.k, x: q.x, z: q.z, high: q.y + 1.5, low: Math.min(q.y, q.it.y + 4.4) + .6, far: 2600, html: `<b>${escapeHtml(q.name)}</b>${q.done || s ? `<small>${q.done ? '待っている' : ''}${q.done && s ? '　' : ''}${s ? castlePaces(Math.hypot(q.x - s.x, q.z - s.z)) : ''}</small>` : ''}` }), y = off || w.inner ? null : castleYoPlace(w); const over = castleSakiPut(w, castleEl('castle-kage'), y && { ...y, under: [under] }), c = castleCallers(w), g = off || w.inner ? null : c;
  castleSakiPut(w, castleEl('castle-kyaku'), g && { k: g.id, x: g.x, z: g.z, low: g.y + 2, near: 6, under: [under, over], html: `<b>${escapeHtml(CASTLE_VISITORS[g.id].who)}</b><small>客人　${castlePaces(Math.hypot(g.x - s.x, g.z - s.z))}</small>` });
}
