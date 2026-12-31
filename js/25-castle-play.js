// Module 25: Pastimes. Even or odd with wooden tags, a foal to bring up, and an evening at the theatre. None of them pays gold: only telling a story does that.

/** the tags that one practice brings, as people say the number */
const castleFudaWord = [CASTLE_KANJI_NUM[CASTLE_FUDA.practice], ['no', 'one', 'two', 'three', 'four', 'five'][CASTLE_FUDA.practice]];

const CASTLE_PLAY_TEXT = `
[toba.play]
さあ、張った張った。丁か、半か。 | Place your bets! Even or odd?
壺をふりやす。丁か、半か。 | Here goes the cup. Even or odd?
運は、口に出した方へ転がりやす。さあ、丁か半か。 | Luck rolls toward the side you say out loud. Even or odd?
[toba.win]
お見事。木札をお持ちなせえ。 | Well called! Take your tags.
へえ、目がいい。いや、度胸がいい。 | You’ve got a good eye. No, make that nerves of steel.
[toba.lose]
おしい。次の目は、だれにも分かりやせん。 | So close. Nobody knows the next roll.
流れやした。すぐに切りかえるのが、粋ってもんでござんす。 | Not this time. Moving on quickly is what we call style.
[toba.empty]
木札がなくなりやした。稽古をひとつなされば、また${castleFudaWord[0]}枚お渡ししやす。 | You’re out of tags. Tell one story, and I’ll hand you ${castleFudaWord[1]} more.
[toba.prize]
どうぞ、お好きなものを。みな、金では買えねえ品でござんす。 | Choose what you like. None of these can be bought with gold.
[horse.pick]
今年生まれの仔が、三頭いるよ。目が合ったやつにしな。名は、もうついてる。 | We have three foals this year. Take the one that looks you in the eye. They already have names.
[horse.koma]
まだ乳くさいが、いい脚だ。殿が話をするたび、背がのびるよ。 | Still a baby, but look at those legs. It grows every time you tell a story.
[horse.waka]
もう鞍を置けるよ。最初は、あんたのほうがこわいだろうけどな。 | It can take a saddle now. At first, you'll be the nervous one.
[horse.shun]
見なよ、この肩。天下に二頭といねえ。もう、あんたの声だけで曲がるだろ。 | Look at those shoulders. There isn't another like it. It turns at the sound of your voice, doesn't it?
[play.kei]
城下誉の石垣 | The Pride of the Castle Wall
やあやあ、遠からん者は音に聞け。近くば寄って、目にも見よ。 | Hear me, you who are far away! Come and see me, you who are near!
この石ひとつ、動かせるものなら、動かしてみよ。 | Move this one stone, if you can!
おのれ、こしゃくな。その石垣、麿の扇のひとあおぎで、崩してくれようぞ。 | How dare you! With one wave of my fan, I will bring down your wall.
石は、ひとつでは石。千の人が積めば、城となる。 | One stone is only a stone. Laid by a thousand hands, it becomes a castle.
お待ちあそばせ。争うよりも、ひとつの石を、ともに積みましょう。 | Wait, both of you! Instead of fighting, let us lay one stone together.
[play.nami]
朱印船波路の誉 | The Red Seal Ship
帆を上げい。風を待つ者に、海はひらかぬ。 | Raise the sail! The sea does not open to those who wait for the wind.
愚かな。その先には、地図もない。 | Fool. There is no map beyond this point.
なければ、描く。白いところは、まだだれも失敗しておらぬところよ。 | Then I will draw one. A blank space is where nobody has failed yet.
わたくしの櫛を、お持ちください。帰る道の、目じるしに。 | Please take my comb. Let it mark your way home.
見よ、朝日が、海に道を敷いておるわ。 | Look! The morning sun has laid a road across the sea.
[play.uma]
春駒恋の手綱 | The Spring Colt
この仔馬、だれにも乗れぬと申すか。 | You say that no one can ride this colt?
力で乗れぬものは、斬りすてるまで。 | What I cannot master by force, I cut down.
待たれよ。こわがっておるのは、馬ではない。そなたのほうじゃ。 | Stop. The horse is not the one who is afraid. You are.
名を、呼んであげてくださいませ。きっと、こちらを向きます。 | Call it by its name. I am sure it will turn to you.
春風。さあ、ともに行こう。 | Harukaze. Come, let us go together.
[play.shout]
千両屋！ | Senryoya!
待ってました！ | We've been waiting for this!
日本一！ | Best in Japan!
[play.cast]
石川主馬 | Ishikawa Shume
大伴の左大弁 | Lord Otomo
雪姫 | Princess Yuki
[uma.name]
疾風 | Hayate
朝霧 | Asagiri
墨染 | Sumizome
夕凪 | Yunagi
白露 | Shiratsuyu
雷光 | Raiko
千里 | Senri
春風 | Harukaze
[uma.coat]
鹿毛 | Bay
栗毛 | Chestnut
青毛 | Black
月毛 | Golden
葦毛 | Grey
`;
CASTLE_BOOKS.push(CASTLE_PLAY_TEXT);

// ==================== EVEN OR ODD ====================
/** what wooden tags can be traded for: [name, tags, what it is] */
const CASTLE_PRIZES = { kompeito: ['金平糖をひと包み', 8, 'gift:konpeito'], shuro: ['漆黒に朱の羽織', 20, 'robe:shuro'], murasaki: ['金襴に紫の羽織', 40, 'robe:murasaki'] };
Object.assign(CASTLE_ROBES, { shuro: ['漆黒に朱', 'black', 'red', -1], murasaki: ['金襴に紫', 'gold', 'plum', -1] });
const CASTLE_PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
/** a die of ivory as it came to rest: seen from above, turned its own way, two of its sides showing. Every pip is a touch of the brush, no two alike */
function castleDie(n, i) {
  const a = (i ? -1 : 1) * (.24 + .34 * Math.random()), c = Math.cos(a), s = Math.sin(a), S = .86, C = .51, K = 16, f = v => (v * K).toFixed(2), m = (...q) => `matrix(${q.map(v => v.toFixed(3)).join(' ')})`, near = [0, 2, 3, 1, 2, 1, 3][n], far = 6 - near - (n < 4 ? n : 7 - n);
  const at = (x, y, z) => f(x * c + z * s) + ' ' + f((z * c - x * s) * S - y * C), out = s > 0 ? [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1], [-1, -1, 1], [-1, -1, -1]] : [[1, 1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1], [1, -1, 1], [1, -1, -1]], side = s > 0 ? -1 : 1;
  const pips = q => CASTLE_PIPS[q].map(([x, y]) => { const r = (q === 1 ? .36 : .2) * (.94 + .16 * Math.random()), t = Math.random() * 180, off = v => (v * .52 + (Math.random() - .5) * .05).toFixed(3); return `<path d="M-1 0C-1 -.72 -.5 -1 .06 -1S1 -.46 1 .1S.42 1 -.1 .96S-1 .5 -1 0Z" transform="translate(${off(x)} ${off(y)}) rotate(${t.toFixed(0)}) scale(${r.toFixed(3)})"/>`; }).join('');
  const face = (cls, M, q) => `<g class="${cls}" transform="${M}"><rect x="-.95" y="-.95" width="1.9" height="1.9" rx=".24"/>${pips(q)}</g>`;
  return `<svg class="ct-die" style="--i:${i}" viewBox="-30 -30 60 60" role="img" aria-label="${n}"><path class="is-edge" d="M${out.map(p => at(...p)).join('L')}Z"/>${face('is-side', m(side * -s * K, side * -c * S * K, 0, C * K, side * c * K, side * -s * S * K), far)}${face('is-front', m(c * K, -s * S * K, 0, C * K, s * K, c * S * K), near)}${face('is-top', m(c * K, -s * S * K, s * K, c * S * K, 0, -C * K), n)}</svg>`;
}
function castleChohan(a) {
  const V = castleView, T = V.talk, ct = ensureCastleTownState(), say = k => castlePickBy(castleLines('toba.' + k), Math.random()), n = ct.fuda, bets = [['dice:cho', '丁　偶数', 'is-main'], ['dice:han', '半　奇数', 'is-main'], ['dice:prize', '木札を品と替える'], ['top', 'やめておく']], tags = `<p class="ct-fuda"><span>木札</span><b>${n}枚</b></p>`;
  if (a === 'cho' || a === 'han') {
    if (n < 1) { castleChat(say('empty'), [['dice:prize', '木札を品と替える'], ['ask', '英語の問いを受ける'], ['top', 'ほかの話をする']], tags); return; } const d = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)], even = (d[0] + d[1]) % 2 === 0, won = even === (a === 'cho'); T.run = won ? (T.run || 0) + 1 : 0; const got = won ? Math.min(CASTLE_FUDA.win, T.run) : -CASTLE_FUDA.lose; ct.fuda = Math.max(0, Math.min(CASTLE_FUDA.max, n + got)); castleSave(); castlePlaySound('saikoro', { won });
    castleChat(say(won ? 'win' : 'lose'), bets, `<div class="ct-dice ${won ? 'is-won' : ''}">${d.map(castleDie).join('')}<p><b>${even ? '丁' : '半'}</b><span>${won ? '木札 +' + got : '木札 −' + -got}</span></p></div><p class="ct-fuda"><span>木札</span><b>${ct.fuda}枚</b></p>`); return;
  }
  if (a === 'prize') { castleChat(say('prize'), [...Object.entries(CASTLE_PRIZES).filter(([, p]) => !(p[2].startsWith('robe:') && (ct.robes || {})[p[2].slice(5)])).map(([k, p]) => ['dice:get-' + k, p[0] + '　' + castleTagName(p[1])]), ['dice', '丁半にもどる'], ['top', 'ほかの話をする']], tags); return; }
  if (a && a.startsWith('get-')) { const p = CASTLE_PRIZES[a.slice(4)]; if (!p) return; if (n < p[1]) { castleRefuse('木札があと' + (p[1] - n) + '枚いる'); castleChohan('prize'); return; } ct.fuda -= p[1]; const [kind, id] = p[2].split(':'); if (kind === 'robe') { (ct.robes ||= {})[id] = 1; (ct.me ||= { f: 'tono' }).robe = id; castleDress(); } else (ct.bag ||= {})[id] = Math.min(9, ((ct.bag || {})[id] || 0) + 1); castlePlaySound('koto'); castleSave(); castleSay(p[0] + 'を受けとった'); castleChohan('prize'); return; }
  castleChat(n < 1 ? say('empty') : say('play'), n < 1 ? [['dice:prize', '木札を品と替える'], ['ask', '英語の問いを受ける'], ['top', 'ほかの話をする']] : bets, tags);
}

// ==================== A HORSE OF ONE'S OWN ====================
const CASTLE_COATS = [['kage', 'black'], ['kuri', 'kuri'], ['aoge', 'black'], ['tsuki', 'white'], ['ashi', 'grey']], CASTLE_HORSE_AGE = [['仔馬', 0], ['若駒', 6], ['駿馬', 15]];
/** 0 a foal, 1 old enough for a saddle, 2 the fastest in the province */
function castleHorseAge(ct) { const a = ct.horse ? ct.steps - ct.horse.born : 0; return Math.max(0, CASTLE_HORSE_AGE.findLastIndex(q => a >= q[1])); }
/** what the world needs to know to draw and ride it */
function castleSteed(ct) { const w = castleView.world, h = ct.horse; if (!w || !h) return null; const P = w.L.pal, a = castleHorseAge(ct), [c, m] = CASTLE_COATS[h.coat] || CASTLE_COATS[0]; return { m: a ? 'u_uma' : 'u_koma', name: h.name, foal: a ? 0 : 1, s: [1, .97, 1.05][a], gallop: [0, 14, 18][a], col: P.deepred | P.gold << 6 | P[c] << 12 | P[m] << 18 }; }
function castleHorse(a) {
  const ct = ensureCastleTownState(), names = castleLines('uma.name'), coats = castleLines('uma.coat'), h = ct.horse; const line = k => castleLines('horse.' + k)[0];
  if (!h || a === 'new') { const r = i => Math.floor(castleHash('koma' + ct.steps + i) * 997), L = [0, 1, 2].map(i => [(r(0) + i * 2) % 5, (r(1) + i * 3) % names.length]); if (h && castleHorseAge(ct) < 2) return; castleChat(line('pick'), [...L.map(([c, n]) => ['horse:' + c + '-' + n, coats[c] + 'の「' + names[n] + '」']), ['top', 'もうすこし考える']]); return; }
  const g = castleHorseAge(ct), left = g < 2 ? CASTLE_HORSE_AGE[g + 1][1] - (ct.steps - h.born) : 0; castleChat(line(['koma', 'waka', 'shun'][g]), [...(g === 2 ? [['horse:new', '新しい仔馬を育てる']] : []), ['about', '仕事の話を聞く'], ['top', 'ほかの話をする']], `<p class="ct-horse"><b>${escapeHtml(h.name)}</b><span>${CASTLE_HORSE_AGE[g][0]}</span>${g < 2 ? `<small>${g ? 'あと' + left + '話で、天下の駿馬に' : 'あと' + left + '話で、鞍を置ける'}</small>` : ''}<small>J で呼ぶと、どこへでも来る</small></p>`);
}
function castlePickHorse(a) { const ct = ensureCastleTownState(), m = /^(\d)-(\d)$/.exec(a || ''); if (!m) return false; ct.horse = { name: castleLines('uma.name')[Number(m[2])] || '春風', coat: Number(m[1]) % 5, born: ct.steps }; const w = castleView.world; w.steed = castleSteed(ct); w.touch.stable(w.steed); castlePlaySound('inanaki'); castleSave(); castleSay('「' + ct.horse.name + '」が、あなたの馬になった'); return true; }
/** whistle for the horse */
function castleCallHorse() { const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!w || !w.walk || w.inner || V.talk) return; if (!ct.horse) { castleSay('まだ、自分の馬がいない。厩か牧で、仔馬をえらべる'); return; } if (w.walk.boat || w.walk.horse) return; castlePlaySound('kuchibue'); if (!w.touch.call()) castleSay('ここへは、馬が来られない'); else castleSay('「' + ct.horse.name + '」を呼んだ'); }

// ==================== AT THE THEATRE ====================
const CASTLE_PLAYS = { kei: [1, 1, 0, 1, 2], nami: [1, 0, 1, 2, 1], uma: [1, 0, 1, 2, 1] }; // whose line is it: 0 the villain, 1 the hero, 2 the princess
/** the curtain opens, a hero comes up the walkway, words are had, and everybody freezes at the right moment */
async function castleShowPlay() {
  const V = castleView, w = V.world, N = w && w.room, ct = ensureCastleTownState(); if (!N || w.play || !N.folk.some(f => f.role === 'actor')) return; const k = Object.keys(CASTLE_PLAYS)[(ct.steps + (V.plays = (V.plays || 0) + 1)) % 3], [title, ...L] = castleLines('play.' + k), names = castleLines('play.cast'), root = castleEl('view-castle'), P = w.perform(), alive = () => w.play === P && w.room === N && V.on, shout = i => { const s = castleLines('play.shout')[i % 3]; castleCaption('「' + s + '」', '', 2300); castlePlaySound('kassai'); }; if (!P) return;
  const voiceOf = who => [who === 2 ? 'p_hime' : 'p_samurai', who * .37]; L.forEach((l, i) => castleAhead(l, ...voiceOf(CASTLE_PLAYS[k][i])));      // the voices are fetched while the curtain is still shut
  castleReach(null); castleEl('castle-bubble').hidden = true; V.hover = null; root.classList.add('is-story', 'has-play'); const end = () => { root.classList.remove('is-story', 'has-play'); if (w.play === P) w.curtain(); if (typeof castleTheme === 'function') castleTheme(''); if (V.world && w.touch) w.touch.now = null; };
  try {
    castlePlaySound('ki'); await P.wait(1.2); if (!alive()) return; castleCaption(title, '', 4200); await P.open(); if (!alive()) return; if (typeof castleTheme === 'function') castleTheme('matsuri'); await P.enter(1); if (!alive()) return; castlePlaySound('ki', { short: 1 }); await P.mie(1); if (!alive()) return; shout(0); await P.wait(1.7);
    for (let i = 0; i < L.length && alive(); i++) { const who = CASTLE_PLAYS[k][i], ms = 1500 + L[i].length * 78; P.say(who, ms / 1000); castleCaption(L[i], names[[1, 0, 2][who]], ms + 300); const says = castleAloud(L[i], ...voiceOf(who)); await P.wait(ms / 1000 + .5); await says; while (performance.now() < castleSpeaks.until && alive()) await P.wait(.2); if (i === 2 && alive()) { castlePlaySound('ki', { short: 1 }); await P.mie(1); if (alive()) { shout(1); await P.wait(1.5); } } }
    if (!alive()) return; castlePlaySound('ki', { short: 1 }); await P.finale(); if (!alive()) return; shout(2); await P.wait(2.4); if (!alive()) return; castlePlaySound('ki'); await P.close(); await P.wait(.5);
  } finally { end(); }
  if (V.on && w.room === N) { castleSay('芝居が、はねた'); const h = N.folk.find(f => f.role === 'host'); if (h) castleTalkTo(h, 'after'); }
}
function castleSkipPlay() { const w = castleView.world; if (w && w.play) { castleHush(); w.curtain(); } }
/** tell one's own story from the boards */
function castleTellOnStage() {
  const V = castleView, w = V.world, N = w && w.room, ct = ensureCastleTownState(); if (!N) return; const q = castleQuestionFrom({ id: '@stage', lp: CASTLE_CAST.shibai[1] }, ct, BLIND_PROMPTS, state.stories, state.mastery); if (!q) return; const s = N.R.spots.stage[0], p = N.at(s[0], s[1], s[2] + 1.2);
  ct.asked = { id: '@shibai', name: CASTLE_CAST.shibai[0], m: 'p_banto', trade: 'shibai', role: 'stage', k: N.tag.item.k, u: 0, top: 0, x: Math.round(p[0] * 10) / 10, z: Math.round(p[2] * 10) / 10, yaw: 0, story: q.storyId, at: ct.steps, done: 0, t: Date.now() }; castleSave(); startCastlePractice(q.storyId, q.id);
}
/** the house rises */
async function castleOvation() {
  const V = castleView, w = V.world, N = w && w.room, ct = ensureCastleTownState(); if (!N || !w.walk) return; const s = N.R.spots.stage[0], p = N.at(s[0], s[1], s[2] + 1.4), me = w.walk; Object.assign(me, { x: p[0], y: p[1], h: p[1], z: p[2], goal: null, v: [0, 0], back: 3.1 }); me.yaw = me.gy = N.rot * 180 / Math.PI + 180; me.me.yaw = N.rot; me.pitch = me.gp = -9; for (const f of N.folk) if (f.role === 'actor') f.hide = true; w.poke(3);
  castlePlaySound('kassai'); castlePlaySound('matsuri'); castleCaption('満場の喝采', '「' + ((state.stories || []).find(q => q && q.id === (V.told || '')) || { title: 'あなたの話' }).title + '」が、城下の語り草になった', 6000); N.folk.filter(f => f.role === 'crowd').forEach((f, i) => { w.rooms.bow(f, .34, .3 + (i * .37) % 1.6); }); castleKnow(ct, castlePerson({ m: 'p_banto', role: 'host', trade: 'shibai', home: N.tag.item.k, hid: '' }, true), 1); castleSave(); await castleWait(6200); for (const f of N.folk) if (f.role === 'actor') f.hide = false;
}
