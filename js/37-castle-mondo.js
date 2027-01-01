// Module 37: Questions about the lord's own stories. Whoever one meets in the street asks what a story came to, what was done first, how it begins in English.
// They are made from the stories as they are written, and no AI is asked: the right answer is a line of the story itself, the wrong ones are lines of the other stories.
// A right answer brings gold, and every fifth a point of fame. A wrong one takes nothing away: the answer is shown, and the question comes back a little later.

/** Who asks, and in what words. {=0} is the title of the story */
const CASTLE_MONDO_TEXT = `
[mondo.kikkake]
こんなふうに始まるお話でした。さて、どのお話でしょう。 | It begins like this. Now, which story is it?
[mondo.kikkake.man]
こいつは、どの話の出だしでしたっけね。 | Which story was it that started like this?
[mondo.kikkake.samurai]
事の起こりは、かようでござった。いずれの話にござりましょう。 | This is how it all began, my lord. Which story is it?
[mondo.kikkake.kodomo]
こうやってはじまるおはなし、どーれだ。 | Guess which story starts like this!
[mondo.kikkake.nanban]
コウ始マル話、ドレデスカ。 | Which story begins like this?
[mondo.kekka]
「{=0}」は、どんな結果になったのでしたか。 | How did “{=0}” turn out?
「{=0}」では、どれほどの成果が出たのですか。 | What came of “{=0}”?
[mondo.kekka.man]
「{=0}」の話、しまいは、どうなったんでしたっけ。 | How did “{=0}” end up, again?
「{=0}」は、結局どれほどのことになったんです？ | What did “{=0}” come to, in the end?
[mondo.kekka.samurai]
「{=0}」の一件、いかほどの成果にござりましたか。 | What did “{=0}” achieve, my lord?
[mondo.kekka.kodomo]
「{=0}」って、さいごは、どうなったの？ | What happened at the end of “{=0}”?
[mondo.kekka.nanban]
「{=0}」、結果ハ、ドウナリマシタカ。 | What was the result of “{=0}”?
[mondo.hajime]
「{=0}」では、まず何をなさったのですか。 | In “{=0}”, what did you do first?
[mondo.hajime.samurai]
「{=0}」にて、最初に打たれた手は。 | In “{=0}”, what was your first move, my lord?
[mondo.hajime.kodomo]
「{=0}」で、いちばんさいしょに、なにしたの？ | In “{=0}”, what did you do first of all?
[mondo.hajime.nanban]
「{=0}」、最初ニ、何ヲシマシタカ。 | In “{=0}”, what was the first thing you did?
[mondo.tsugi]
「{=0}」で、こうしたあとは、何をなさったのですか。 | In “{=0}”, what did you do after this?
[mondo.tsugi.samurai]
「{=0}」にて、この次に打たれた手は。 | In “{=0}”, what was your next move after this, my lord?
[mondo.tsugi.kodomo]
「{=0}」で、このつぎは、なにしたの？ | In “{=0}”, what did you do next?
[mondo.tsugi.nanban]
「{=0}」、コノアト、何ヲシマシタカ。 | In “{=0}”, what came after this?
[mondo.menzetsu]
異国の客に、こう聞かれたら。どのお話で答えますか。 | If a guest from abroad asked you this, which story would you tell?
[mondo.menzetsu.man]
湊の異人さんに、こう聞かれたら。どの話で答えます？ | If a foreigner at the harbor asked you this, which story would you tell?
[mondo.menzetsu.samurai]
異国の使者に、こう問われたなら。いずれの話でお答えになりますか。 | If a foreign envoy asked you this, my lord, which story would you tell?
[mondo.menzetsu.kodomo]
えいごでこう聞かれたら、どのおはなしする？ | If someone asked you this in English, which story would you tell?
[mondo.menzetsu.nanban]
コノ質問ニハ、ドノ話デ、答エマスカ。 | Which story would you tell to answer this?
[mondo.kazu]
「{=0}」の、英語の一節です。抜けている数は。 | A line from “{=0}”. What is the missing number?
[mondo.kazu.samurai]
「{=0}」の一節にござる。抜けた数を、お答えくだされ。 | A line from “{=0}”, my lord. Please tell me the missing number.
[mondo.kazu.kodomo]
「{=0}」のえいごだよ。ここの数、いくつだ？ | It's from “{=0}”. What number goes here?
[mondo.kazu.nanban]
「{=0}」ノ、英語デス。ココノ数字ハ、イクツデスカ。 | This is “{=0}” in English. What number belongs here?
[mondo.chikara]
「{=0}」は、どの力を示すお話ですか。 | Which strength does “{=0}” show?
[mondo.chikara.samurai]
「{=0}」が示すのは、いずれの力にござりますか。 | Which strength does “{=0}” show, my lord?
[mondo.chikara.kodomo]
「{=0}」は、どのちからのおはなし？ | Which strength is “{=0}” about?
[mondo.chikara.nanban]
「{=0}」ハ、ドノ力ノ話デスカ。 | “{=0}” is a story about which strength?
[mondo.kakidashi]
「{=0}」を英語で語るときの、出だしは。 | When you tell “{=0}” in English, how does it begin?
[mondo.kakidashi.samurai]
「{=0}」を英語で語られる折、最初のひとことは。 | When you tell “{=0}” in English, what do you say first, my lord?
[mondo.kakidashi.kodomo]
「{=0}」を、えいごではなすとき、さいしょは、なんていうの？ | When you tell “{=0}” in English, what do you say first?
[mondo.kakidashi.nanban]
「{=0}」、英語ノ出ダシハ、ドレデスカ。 | How does “{=0}” begin in English?
[mondo.shime]
「{=0}」の、締めのひとことは、どれでしたか。 | What was the closing line of “{=0}”?
[mondo.shime.man]
「{=0}」の、あの締めのひとこと。どれでしたっけ。 | That closing line of “{=0}”. Which one was it?
[mondo.shime.so]
「{=0}」は、どんなひとことで結ばれましたかな。 | And with what words did “{=0}” close?
[mondo.shime.samurai]
「{=0}」を、いかに結ばれましたか。 | How did you close “{=0}”, my lord?
[mondo.shime.kodomo]
「{=0}」の、さいごのひとこと、おぼえてる？ | Do you remember the last line of “{=0}”?
[mondo.shime.nanban]
「{=0}」、最後ノ言葉ハ、ドレデスカ。 | What are the last words of “{=0}”?
[mondo.hoka]
「{=0}」で、ほかのやり方を選ばなかったのは、なぜですか。 | In “{=0}”, why didn't you choose another way?
[mondo.hoka.man]
「{=0}」で、ほかの手を選ばなかったのは、どうしてです？ | In “{=0}”, what made you pass up the other way?
[mondo.hoka.samurai]
「{=0}」にて、ほかの策を捨てられたわけは。 | In “{=0}”, why did you set the other plan aside, my lord?
[mondo.hoka.kodomo]
「{=0}」で、どうして、べつのやりかたにしなかったの？ | In “{=0}”, why didn't you do it another way?
[mondo.hoka.nanban]
「{=0}」、ナゼ、別ノ方法ニ、シナカッタデスカ。 | In “{=0}”, why did you not take another way?
[mondo.jibun]
「{=0}」で、ご自身がなさったことは、どれですか。 | In “{=0}”, what did you do yourself?
[mondo.jibun.samurai]
「{=0}」にて、殿みずからなされたことは。 | In “{=0}”, what did you do with your own hands, my lord?
[mondo.jibun.kodomo]
「{=0}」で、おとのさまがしたのは、どれ？ | In “{=0}”, which part did you do yourself, my lord?
[mondo.jibun.nanban]
「{=0}」、トノサマガ、自分デシタコトハ。 | In “{=0}”, what did you do yourself, my lord?
[mondo.akashi]
「{=0}」の、裏づけになる数字は、どれですか。 | Which numbers stand behind “{=0}”?
[mondo.akashi.samurai]
「{=0}」の裏づけ、数にてお示しくだされ。 | Please show me the numbers behind “{=0}”, my lord.
[mondo.akashi.kodomo]
「{=0}」のしょうこの数、どーれだ。 | Guess which numbers prove “{=0}”!
[mondo.akashi.nanban]
「{=0}」ノ、証拠ノ数字ハ、ドレデスカ。 | Which numbers prove “{=0}”?
[mondo.naosu]
「{=0}」を、もう一度なさるなら、何を変えますか。 | If you could do “{=0}” again, what would you change?
[mondo.naosu.samurai]
「{=0}」を、いま一度なさるなら、何を改められますか。 | If you did “{=0}” once more, what would you change, my lord?
[mondo.naosu.kodomo]
「{=0}」を、もういっかいやるなら、なにをかえる？ | If you did “{=0}” again, what would you change?
[mondo.naosu.nanban]
「{=0}」、モウ一度ヤルナラ、何ヲ変エマスカ。 | If you did “{=0}” one more time, what would you change?
[mondo.hit]
そう、それです。よく覚えておいでですね。 | Yes, that's it. What a memory you have!
ご名答。胸のつかえが取れました。 | Exactly right. Now I can rest easy.
ああ、そうでした。聞いてよかった。 | Oh, that's right. I'm glad I asked.
間違いありません。わたしも、もう忘れません。 | No doubt about it. Now I won't forget it, either.
[mondo.hit.man]
当たり！　さすがはお殿さまだ。 | Right! That's our lord for you.
それそれ。のどまで出かかってたんですよ。 | That's the one! It was on the tip of my tongue.
お見事。今夜は、いい酒が飲めそうだ。 | Well done! My sake will taste good tonight.
そうこなくっちゃ。町のみんなに話してやろう。 | That's the spirit! I'm going to tell everyone in town.
[mondo.hit.samurai]
お見事にござりまする。 | Splendid, my lord.
寸分たがわず。恐れ入りました。 | Exact in every detail. I am humbled, my lord.
さすがは殿。よどみがござりませぬ。 | As I would expect, my lord. Not a moment's doubt.
[mondo.hit.so]
結構、結構。よく心に刻まれておいでですな。 | Good, good. You carry it in your heart.
その通り。覚えているとは、大事にしているということです。 | Just so. What we remember is what we hold dear.
[mondo.hit.kuge]
まあ、すらすらと。みごとなこと。 | My, how easily it came to you. Wonderful.
[mondo.hit.kodomo]
あったりー！　すごーい！ | You got it! Wow!
せいかい！　おとのさま、ものしり！ | Right! You know everything, my lord!
わあ、あたり！　つぎは、もっとむずかしいの出すよ。 | Wow, you got it! I'll make the next one harder.
[mondo.hit.nanban]
ソノトオリ！　スバラシイ記憶デス。 | That's right! You have a wonderful memory.
[mondo.miss]
おしい。正しくは、こうでした。 | So close. This is how it goes.
忘れることもあります。いま思い出せば、十分です。 | Everybody forgets. It's enough to remember it now.
では、いっしょに思い出しましょう。 | Then let's remember it together.
[mondo.miss.man]
おっと、惜しい！　答えは、こいつです。 | Oh, so close! Here's the answer.
なあに、いま覚えりゃいいんです。 | Never mind. You can learn it right now.
[mondo.miss.samurai]
惜しゅうござる。正しくは、かように。 | Very close, my lord. It goes like this.
なんの、これにて万全。次は、間違いありますまい。 | No matter, my lord. Now you are ready for the next time.
[mondo.miss.so]
忘れるは、覚えるの始まり。答えは、こちらです。 | To forget is where remembering begins. Here is the answer.
[mondo.miss.kuge]
おしいこと。答えは、こちらです。 | Such a near miss. This is the answer.
[mondo.miss.kodomo]
ざんねーん！　こたえは、これ！ | Too bad! This is the answer!
だいじょうぶ、あとで、もういっかい出してあげる！ | Don't worry, I'll ask you again later!
[mondo.miss.nanban]
オシイ！　答エハ、コレデス。 | So close! This is the answer.
[mondo.wasure]
では、お教えします。こうでしたよ。 | Then let me tell you. It goes like this.
[mondo.wasure.man]
なら、お教えしましょう。こうでしたよ。 | Then I'll tell you. It went like this.
[mondo.wasure.samurai]
では、それがしから申し上げまする。 | Then allow me to tell you, my lord.
[mondo.wasure.kodomo]
じゃあ、おしえてあげる！ | Then I'll tell you!
[mondo.wasure.nanban]
デハ、教エマス。 | Then I will tell you.
[mondo.yobi]
「{=0}」のお話、覚えておいでですか。 | Do you remember “{=0}”?
お殿さま、ひとつ伺ってもよろしいですか。 | My lord, may I ask you something?
「{=0}」のことで、教えてほしいことが。 | There's something I'd like to know about “{=0}”.
[mondo.yobi.man]
お殿さま、「{=0}」の話、覚えてますかい。 | My lord, do you still remember “{=0}”?
ちょいと、お知恵を。ひとつ聞いてもいいですかね。 | May I borrow your wits? I have one question.
[mondo.yobi.samurai]
殿。「{=0}」の一件、覚えておいでにござりますか。 | My lord, do you remember “{=0}”?
殿、ひとつ、うかがいたき儀が。 | My lord, I would like to ask you something.
[mondo.yobi.kodomo]
おとのさま、もんだい出していい？ | My lord, can I ask you a riddle?
ねえねえ、「{=0}」のおはなし、おぼえてる？ | Hey, do you remember “{=0}”?
[mondo.yobi.nanban]
トノサマ、質問ガ、アリマス。 | My lord, I have a question.
[mondo.all]
今日は、もう十分に伺いました。また明日。 | You've answered everything for today. See you tomorrow!
[mondo.all.samurai]
今日のところは、もう伺うことがござりませぬ。 | I have nothing more to ask you today, my lord.
[mondo.all.kodomo]
もう、もんだいがないや。またあしたね！ | I'm out of questions! See you tomorrow!
[mondo.all.nanban]
今日ハ、質問ガ、モウアリマセン。 | I have no more questions today.
`;
CASTLE_BOOKS.push(CASTLE_MONDO_TEXT);

// ==================== THE RULES ====================
/** gold: for an answer when its question is due; early: for one that was not due yet; every: so many answers make one point of fame, and as much growth; picks: answers to choose from; wait: days until a question comes back, by how many times in a row it has been answered; deeds: how many answers are worth a line in the scroll */
const CASTLE_TOI = { gold: 15, early: 5, every: 5, growth: 2, picks: 4, wait: [0, 1, 3, 7, 16, 35], deeds: [10, 25, 50, 100, 200, 300, 500, 1000] };
/** What can be asked about a story. by: who likes to ask it; step: what one learns first (0), next (1) and last (2) */
const CASTLE_TOI_KINDS = {
  kikkake: { by: ['woman', 'kodomo', 'musume', 'kuge', 'hime'], step: 0 }, kekka: { by: ['man', 'woman', 'so'], step: 0 }, tejun: { by: ['kodomo', 'musume', 'man', 'samurai'], step: 0 },
  menzetsu: { by: ['nanban', 'min', 'joseon', 'samurai'], step: 0 }, kazu: { by: ['man', 'nanban', 'min', 'joseon'], step: 1 }, chikara: { by: ['samurai', 'so'], step: 1 }, kakidashi: { by: ['nanban', 'min', 'joseon', 'hime'], step: 1 }, shime: { by: ['so', 'kuge', 'hime', 'woman'], step: 1 },
  hoka: { by: ['samurai'], step: 2 }, jibun: { by: ['samurai', 'kodomo'], step: 2 }, akashi: { by: ['man'], step: 2 }, naosu: { by: ['so', 'woman'], step: 2 }
};

/** A question is remembered as one number: ten times the day of the last answer, and how often in a row it has been known (0 to 5). So of two devices the later answer stands, and on the same day the better one, by taking the higher number (CASTLE_GROWS) */
const castleDayNo = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const castleToiCard = (ct, key) => { const v = ct.toi[key]; return v ? { box: v % 10, day: Math.floor(v / 10) } : null; };
/** 'new', 'due', 'early' (known, and not due yet), or '' when it has been answered today */
function castleToiState(ct, key, today = castleDayNo()) { const c = castleToiCard(ct, key); return !c ? 'new' : today >= c.day + CASTLE_TOI.wait[c.box] ? 'due' : c.day < today ? 'early' : ''; }
/** what a right answer to it brings now */
const castleToiGold = (ct, key) => { const s = castleToiState(ct, key); return s ? castleAsideGold(ct, s === 'early' ? CASTLE_TOI.early : CASTLE_TOI.gold) : 0; };
/** An answer has been given. Nothing is ever taken for a wrong one. Gives the gold and the fame it brought */
function castleToiKeep(ct, key, hit) {
  const today = castleDayNo(), c = castleToiCard(ct, key), s = castleToiState(ct, key, today), full = s === 'new' || s === 'due', r = { gold: 0, fame: 0 }; if (!s) return r;
  if (hit) { r.gold = castleEarn(ct, castleToiGold(ct, key)); if (full && ++ct.answers % CASTLE_TOI.every === 0) { r.fame = 1; castleBoon(ct, 'meisei', 1); ct.growth += CASTLE_TOI.growth; } if (full && CASTLE_TOI.deeds.includes(ct.answers)) castleNote(ct, 'toi', '町の人の問いに、' + ct.answers + '問答えた'); }
  ct.toi[key] = Math.max(ct.toi[key] || 0, today * 10 + (!hit ? 0 : full ? Math.min(CASTLE_TOI.wait.length - 1, (c ? c.box : 0) + 1) : c.box));
  if (r.gold) { const L = ct.recentLog, e = L[0] && L[0].label === '問答' ? L.shift() : { label: '問答', delta: 0 }; ct.recentLog = [{ ts: Date.now(), label: e.label, delta: e.delta + r.gold }, ...L].slice(0, 12); } ct.updatedAt = Date.now(); return r;
}

// ==================== THE STORIES AS QUESTIONS ====================
const castleTidy = t => String(t ?? '').replace(/\s+/g, ' ').trim();
/** two answers that differ only in this are the same to whoever reads them */
const castleBare = t => castleTidy(t).normalize('NFKC').toLowerCase().replace(/[\s.,;:!?'"()“”‘’「」『』、。・…~〜—–-]/g, '');
/** English, one sentence at a time. The dot of U.S. or of 3.5 ends none */
const castleSentences = t => (castleTidy(t).match(/.{12,}?[.?!]["”’)]?(?=\s+["“‘(]?[A-Z0-9]|$)|.+$/g) || []).map(s => s.trim());
/** no answer to choose from is longer than two lines */
function castleShort(t, n = CASTLE_JA.test(t) ? 64 : 128) { return t.length <= n ? t : (CASTLE_JA.test(t) ? t.slice(0, n - 1) : t.slice(0, n - 1).replace(/[\s,;:]+\S*$/, '')) + '…'; }

const CASTLE_ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), CASTLE_TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const castleInWords = n => n < 20 ? CASTLE_ONES[n] : CASTLE_TENS[Math.floor(n / 10)] + (n % 10 ? '-' + CASTLE_ONES[n % 10] : '');
/** a number in an English sentence: digits with the sign that belongs to them, or a word from two to ninety-nine. A year, a clock, a date and "one" are none */
const CASTLE_NUMBER = new RegExp(`(?<![\\w.,/:-])(?:([$€£¥]?)(\\d[\\d,]*(?:\\.\\d+)?)([%xkmb]?)(?![\\w/:]|[.,]\\d)|(${CASTLE_TENS.slice(2).join('|')})(?:-(${CASTLE_ONES.slice(1, 10).join('|')}))?(?!\\w)|(${CASTLE_ONES.slice(2).join('|')})(?!\\w))`, 'gi');
const castleWorth = t => { const [, , digits, , tens, ones, word] = new RegExp(CASTLE_NUMBER.source, 'i').exec(t) || [], at = (L, w) => w ? L.indexOf(w.toLowerCase()) : 0; return digits ? Number(digits.replace(/,/g, '')) : at(CASTLE_ONES, word) + at(CASTLE_TENS, tens) * 10 + at(CASTLE_ONES, ones); };
/** other numbers that could stand in its place, as round as it is */
function castleNear(m) {
  const [all, sign, digits, unit] = m, v = castleWorth(all); if (!(v > 0) || digits && !sign && !unit && v >= 1900 && v < 2100 && !digits.includes(',')) return [];
  const dec = (digits || '').split('.')[1]?.length || 0, steps = []; for (let k = -dec; k < 12; k++) steps.push(10 ** k, 5 * 10 ** k); const whole = g => Math.abs(v / g - Math.round(v / g)) < 1e-6, own = steps.filter(whole).at(-1) || 1, g = own <= v / 3 ? own : steps.filter(s => s <= v / 4 && (dec || s >= 1)).at(-1) || 1;
  const L = unit === '%' && v > 75 && v < 100 ? [2, 4, .5, 3, 8].map(f => Number((100 - (100 - v) * f).toFixed(dec))).filter(n => n > 0 && n < 100 && n !== v)   // of ninety-nine percent it is the last one that counts
    : [.5, 2, 1.5, .75, 3, .25].map(f => Math.round(v * f / g) * g).filter(n => n > 0 && Math.abs(n - v) > g / 2 && !(unit === '%' && v <= 100 && n > 100) && (digits || n < 100));
  return [...new Set(L.map(n => { const s = digits ? sign + (digits.includes(',') || n >= 1e4 && v < 1e4 ? n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : n.toFixed(dec)) + unit : castleInWords(n); return /^[A-Z]/.test(all) ? s[0].toUpperCase() + s.slice(1) : s; }))];
}
/** every number of a story that can be asked for: the sentence, where the number stands in it, and what else it might have been. The results come first */
function castleNumbers(s) {
  const p = s.script || {}, out = []; for (const line of [p.result, (s.probes || {}).data, p.action, p.st, p.open].flatMap(castleSentences)) {
    if (line.length > 220 || CASTLE_JA.test(line)) continue; for (const m of line.matchAll(CASTLE_NUMBER)) { const near = castleNear(m), rest = line.slice(0, m.index) + ' ' + line.slice(m.index + m[0].length); if (near.length > 1 && !castleBare(rest).includes(castleBare(m[0]))) out.push({ line, at: m.index, t: m[0], near }); }
  } return out;
}

/** What is asked, by kind. of(f): a line of every other story, mixed. n: how often this has been asked, so that a story with three numbers is not asked for the same one every time. right and wrong are the answers, cue is what one has to look at, more is what one hears afterwards, say is read aloud then. by: the answers stand in this order, not mixed */
const CASTLE_TOI_MAKE = {
  kikkake: (s, { of }) => { const cue = castleTidy(s.context || s.hook); return cue ? { cue, right: s.title, wrong: of(o => o.title), more: s.metric } : null; },
  kekka: (s, { of }) => ({ right: s.metric, wrong: of(o => o.metric), more: s.hook }),
  tejun: (s, { of, mix, n }) => {
    const B = (s.beats || []).map(castleTidy).filter(Boolean), i = n % Math.max(1, B.length), own = mix(B.filter((b, k) => k !== i && k !== i - 1).map(t => ({ t, of: s.title }))).slice(0, 2);
    return { ask: i ? 'tsugi' : 'hajime', cue: i ? B[i - 1] : '', right: B[i], wrong: [...own, ...mix([0, 1, 2].flatMap(k => of(o => (o.beats || [])[k])))], list: B };
  },
  menzetsu: (s, { D, of, n }) => {
    const L = D.prompts.filter(p => p.lead === s.id), p = L[n % Math.max(1, L.length)]; if (!p) return null; const fits = o => (p.alts || []).includes(o.id) || D.prompts.some(q => q.q === p.q && q.lead === o.id) || (o.lps || []).some(l => l.lp === p.lp);
    return { cue: p.q, ask_: p.id, right: s.title, wrong: of(o => fits(o) ? '' : o.title), more: s.metric };
  },
  kazu: (s, { n, mix }) => { const L = castleNumbers(s), q = L[n % Math.max(1, L.length)]; return q ? { cue: q.line, gap: [q.at, q.t.length], right: q.t, wrong: mix(q.near.map(t => ({ t }))), by: castleWorth, full: q.line, say: q.line } : null; },
  chikara: (s, { D, mix }) => {
    const own = (s.lps || []).map(l => l.lp).filter(Boolean), also = D.prompts.filter(p => p.lead === s.id || (p.alts || []).includes(s.id)).map(p => p.lp), g = typeof LP_GUIDE === 'object' && LP_GUIDE[own[0]] || {};
    return { right: own[0], wrong: mix(D.lps.filter(l => !own.includes(l) && !also.includes(l)).map(t => ({ t }))), more: g.ja, moreEn: g.en };
  },
  kakidashi: (s, { of }) => { const lead = o => castleSentences((o.script || {}).open || ((o.lps || [])[0] || {}).leadEn)[0]; return { right: lead(s), wrong: of(lead), more: s.hook, say: lead(s) }; },
  shime: (s, { of }) => { const end = castleTidy(((s.lps || [])[0] || {}).closeEn); return { right: s.close, wrong: of(o => o.close), more: end === castleTidy(s.close) ? '' : end, say: end }; },
  ...Object.fromEntries([['hoka', 'tradeoff'], ['jibun', 'iLine'], ['akashi', 'data'], ['naosu', 'diff']].map(([k, part]) => [k, (s, { of }) => { const t = castleTidy((s.probes || {})[part]); return { right: t, wrong: of(o => (o.probes || {})[part]), say: CASTLE_JA.test(t) ? '' : t }; }]))
};
/** the stories, the questions of an interview and the strengths there are */
function castleToiData() {
  const S = (Array.isArray(state.stories) ? state.stories : []).filter(s => s && s.id && castleTidy(s.title)), P = (typeof BLIND_PROMPTS !== 'undefined' && Array.isArray(BLIND_PROMPTS) ? BLIND_PROMPTS : []).filter(p => p && p.q && p.lead); return { stories: S, prompts: P, lps: typeof LP_ORDER !== 'undefined' ? LP_ORDER : [...new Set(S.flatMap(s => (s.lps || []).map(l => l.lp)))] };
}
/** One question: { key, id, title, kind, opts: [{ t, of }], right, … }, or null when the story does not have what it takes. Exactly one of the answers is right, and no two are the same. salt: another order and other wrong answers */
function castleToiMake(s, kind, D = castleToiData(), n = 0, salt = '') {
  const mix = L => L.map((o, i) => [castleHash(kind + s.id + salt + ':' + i + o.t), o]).sort((a, b) => a[0] - b[0]).map(q => q[1]), of = f => mix(D.stories.filter(o => o !== s).map(o => ({ t: castleTidy(f(o)), of: o.title }))), { right: r, wrong = [], ...q } = CASTLE_TOI_MAKE[kind](s, { D, n, of, mix }) || {}, right = castleTidy(r); if (!right) return null;
  const seen = new Set([castleBare(right)]), W = []; for (const o of wrong) { const b = castleBare(o.t); if (!b || seen.has(b)) continue; seen.add(b); W.push(o); if (W.length === CASTLE_TOI.picks - 1) break; } if (W.length < 2) return null;
  const all = [{ t: right, ok: 1 }, ...W], opts = q.by ? all.sort((a, b) => q.by(a.t) - q.by(b.t)) : mix(all); return { ask: kind, ...q, key: s.id + '|' + kind, id: s.id, title: s.title, kind, opts, right: opts.findIndex(o => o.ok) };
}
/** every question there is, one of each kind for each story that has what it takes. Kept for a few seconds */
const castleToiKept = { of: null, at: 0, L: [] };
function castleToiAll() {
  const C = castleToiKept, now = Date.now(); if (C.of === state.stories && now - C.at < 4000) return C.L; const D = castleToiData(); C.of = state.stories; C.at = now; return C.L = D.stories.flatMap(s => Object.keys(CASTLE_TOI_KINDS).filter(k => castleToiMake(s, k, D)).map(k => ({ key: s.id + '|' + k, id: s.id, kind: k })));
}
/** Which one to put now: first what was missed a moment ago, then what is due, then what is new, then what would be due later. by: the kind of person who asks. only: about this one story, and then also what has been answered today. asked: the keys of the last ones */
function castleToiNext(ct, { by = '', only = '', asked = [] } = {}) {
  const today = castleDayNo(), last = asked.slice(-3), [id0, kind0] = (asked.at(-1) || '|').split('|'), kinds = asked.slice(-2).map(k => k.split('|')[1]); let best = null, low = 1e9;
  for (const c of castleToiAll()) {
    if (only && c.id !== only || last.includes(c.key)) continue; const s = castleToiState(ct, c.key, today), k = castleToiCard(ct, c.key), rank = s === 'due' ? k.day === today ? 0 : 1 : s === 'new' ? 2 : s === 'early' ? 3 : only && !asked.includes(c.key) ? 4 : -1; if (rank < 0) continue;
    const q = CASTLE_TOI_KINDS[c.kind], v = rank * 1000 + (!only && c.id === id0 ? 350 : 0) + (kinds.includes(c.kind) ? 300 : 0) + (only || q.by.includes(by) ? 0 : 150) + q.step * (only ? 160 : 60) + castleHash(c.key + ct.answers + kind0) * 80; if (v < low) { low = v; best = { ...c, state: s }; }
  } return best;
}
/** the marks on the way to the next point of fame */
const castleToiMarks = n => castleShirushi(n, CASTLE_TOI.every, CASTLE_TOI.every + '問のうち' + n + '問');
/** how well a story is known, from 0 to 1, and how many of its questions wait for an answer today */
function castleToiOf(ct, id) { const today = castleDayNo(), L = castleToiAll().filter(c => c.id === id), sum = L.reduce((a, c) => a + ((castleToiCard(ct, c.key) || {}).box || 0), 0), waits = L.filter(c => /new|due/.test(castleToiState(ct, c.key, today))), next = Math.min(...L.map(c => { const k = castleToiCard(ct, c.key); return k ? k.day + CASTLE_TOI.wait[k.box] - today : 0; })); return { n: L.length, known: L.length ? sum / (L.length * (CASTLE_TOI.wait.length - 1)) : 0, waits: waits.length, fresh: L.every(c => !castleToiCard(ct, c.key)), next }; }

// ==================== FACE TO FACE ====================
const castleToiSaid = (who, key, title, salt = '') => castlePickBy(castleSaid(who, key), castleHash(who.id + key + salt)).replace('{=0}', () => title || '');
/** the topic in a conversation, with what a right answer brings. Null when there is nothing left to ask today */
function castleToiTopic(who) { const V = castleView, ct = ensureCastleTownState(), c = castleToiNext(ct, { by: who.kind, asked: V.toi.asked }); return c && ['toi', '問答をする　金 +' + castleToiGold(ct, c.key)]; }
/** somebody in the street wants to ask something: now and then, and only while a question is due */
function castleToiCall(p, salt) {
  const V = castleView; if (!V.world || !V.world.walk || p.pet || p.act || p.mute) return null; const who = castleWho(p); if (castleRapt(who) || castleHash((p.hid || p.seed) + 'toi' + salt) > (ensureCastleTownState().answers ? .4 : .75)) return null; const ct = ensureCastleTownState(), c = castleToiNext(ct, { by: who.kind, asked: V.toi.asked }), s = c && /new|due/.test(c.state) && state.stories.find(q => q && q.id === c.id); return s ? { who: who.known ? who.name : who.rank, line: castleToiSaid(who, 'mondo.yobi', castleShort(s.title, 30), salt), toi: 1 } : null;
}
/** the whole story in three lines, for whoever has just missed something of it: how it began, what was done, what came of it. Nothing that stands on the page already */
function castleToiSuji(q) {
  const s = state.stories.find(o => o && o.id === q.id) || {}, said = [q.cue, q.opts[q.right].t, q.full].map(castleBare), L = [['はじまり', s.context || s.hook], ['したこと', q.list ? '' : (s.beats || []).map(castleTidy).filter(Boolean).join('　→　')], ['結果', s.metric]].filter(([, t]) => castleTidy(t) && !said.includes(castleBare(t)));
  return L.length ? `<dl class="ct-suji">${L.map(([k, t]) => `<div><dt>${k}</dt><dd data-raw${CASTLE_JA.test(t) ? '' : ' lang="en"'}>${escapeHtml(castleTidy(t))}</dd></div>`).join('')}</dl>` : '';
}
const castleToiText = (t, cls = '') => { const en = !CASTLE_JA.test(t); return `<p class="ct-toi${en ? ' is-latin' : ''}${cls ? ' ' + cls : ''}"${en ? ' lang="en"' : ''} data-raw>${t}</p>`; };
/** the next question, put by whoever stands before us */
function castleToiAsk() {
  const V = castleView, T = V.talk, ct = ensureCastleTownState(), M = V.toi, D = castleToiData(); let c = castleToiNext(ct, { by: T.who.kind, only: M.only, asked: M.asked }); if (!c && M.only) { M.only = ''; c = castleToiNext(ct, { by: T.who.kind, asked: M.asked }); }
  const s = c && D.stories.find(q => q.id === c.id), card = c && castleToiCard(ct, c.key), q = T.toi = s ? castleToiMake(s, c.kind, D, card ? card.box + (card.day % 2) : 0, String(performance.now())) : null; if (!q) { castleChat(castleToiSaid(T.who, 'mondo.all', '', ct.steps), castleTopics()); return; }
  M.asked = M.asked.concat(q.key).slice(-60); const e = escapeHtml, cue = !q.cue ? '' : q.gap ? castleToiText(e(q.cue.slice(0, q.gap[0])) + '<u class="ct-ana"></u>' + e(q.cue.slice(q.gap[0] + q.gap[1])), 'is-cue') : castleToiText(e(q.cue), 'is-cue');
  castleChat(castleToiSaid(T.who, 'mondo.' + q.ask, q.title, ct.answers), [...q.opts.map((o, i) => ['kotae:' + i, castleShort(o.t), CASTLE_JA.test(o.t) ? 'is-fumi' : 'is-fumi is-en']), ['kotae:-1', '忘れた', 'is-wasure']], cue); if (q.kind === 'menzetsu') castleSpeakEnglish(q.cue, T.q.m, T.q.seed);
}
/** one of the answers was chosen, or none was remembered */
function castleToiAnswer(i) {
  const V = castleView, T = V.talk, ct = ensureCastleTownState(), q = T.toi, hit = i === q.right, now = castleToiState(ct, q.key), r = castleToiKeep(ct, q.key, hit); castleKnow(ct, T.who, hit ? .15 : .05); T.ask = { id: q.ask_ || '', q: '', lp: '', storyId: q.id, title: q.title }; T.toi = null; T.asked = 1;
  castleSave(); if (hit) castlePlaySound('suzu'); if (r.fame) { castlePlaySound('kassai', { soft: 1 }); castleUkuHere('名声 +1', 'gain'); } castleChat(castleToiSaid(T.who, hit ? 'mondo.hit' : i < 0 ? 'mondo.wasure' : 'mondo.miss', '', q.key + ct.answers), [['toi', '次の問い', 'is-main'], ['kataru', 'この話を、いま語る'], ['top', 'ほかの話をする'], ['bye', '失礼する']], castleToiHtml(ct, q, i, r, now)); renderCastleHud(); if (q.say) castleSpeakEnglish(q.say, 'p_tono', .3);
}
/** the answer, what belongs to it, and how far it is to the next point of fame */
function castleToiHtml(ct, q, i, r, state0) {
  const e = escapeHtml, hit = i === q.right, a = q.opts[q.right], b = q.opts[i], n = ct.answers % CASTLE_TOI.every, big = t => t.length <= (CASTLE_JA.test(t) ? 26 : 44) ? 'is-dai' : '', L = [];
  if (q.full) L.push(castleToiText(e(q.full.slice(0, q.gap[0])) + `<b>${e(a.t)}</b>` + e(q.full.slice(q.gap[0] + q.gap[1])), 'is-kotae')); else if (q.list) L.push(`<ol class="ct-toi-list" data-raw>${q.list.map(t => `<li${t === a.t ? ' class="is-now"' : ''}>${e(t)}</li>`).join('')}</ol>`); else L.push(castleToiText(e(a.t), 'is-kotae ' + big(a.t)));
  if (q.kind !== 'kikkake' && q.kind !== 'menzetsu' && !hit && b && b.of && b.of !== q.title) L.push(`<p class="ct-toi-note">${e('選んだのは、「' + b.of + '」の答え')}</p>`); const more = castleLang() === 'en' && q.moreEn || q.more; if (more && (hit || q.kind === 'chikara' || q.kind === 'shime')) L.push(castleToiText(e(more), 'is-more')); if (q.moreEn && castleLang() === 'both') L.push(castleToiText(e(q.moreEn), 'is-more')); if (!hit) L.push(castleToiSuji(q));
  const pay = hit ? `<span class="ct-got"><i>${r.gold ? '金 +' + r.gold : '今日は、もう答えた問い'}</i>${r.fame ? '<i>名声 +1</i>' : ''}</span>` : state0 ? '<small>少しあとに、もう一度出る</small>' : '';
  return `<div class="ct-kotae${hit ? ' is-hit' : ''}"><small class="ct-toi-mark">${hit ? '正解' : 'こたえ'}</small>${L.join('')}</div><div class="ct-toi-foot">${pay}${castleToiMarks(r.fame ? CASTLE_TOI.every : n)}<small>${r.fame ? '名声が上がった' : '名声まで、あと' + (CASTLE_TOI.every - n) + '問'}</small></div>`;
}

// ==================== THE PAGE ====================
/** what waits to be asked, and how well each story is known: what has been forgotten stands at the top */
function castleMondoHtml(ct, tabs = '') {
  const S = castleToiData().stories.map(s => ({ s, ...castleToiOf(ct, s.id) })).filter(q => q.n), all = S.reduce((a, q) => a + q.n, 0), known = castleToiAll().filter(c => (castleToiCard(ct, c.key) || {}).box > 0).length; S.sort((a, b) => a.fresh - b.fresh || (b.waits > 0) - (a.waits > 0) || a.known - b.known || a.next - b.next);
  const row = q => `<button type="button" class="ct-row ct-oboe" data-act="mondo" data-id="${escapeHtml(q.s.id)}"><span><b data-raw>${escapeHtml(q.s.title)}</b><small>${q.fresh ? 'まだ問われていない' : q.waits ? q.waits + '問が待っている' : 'つぎは、' + q.next + '日後'}</small></span><span class="ct-bar" aria-hidden="true"><i style="transform:scaleX(${q.known.toFixed(3)})"></i></span></button>`;
  return castlePage('問答', '町の人の問いに答えると、金と名声になる', S.length ? `<section class="ct-lead ct-mondo"><p class="ct-sum"><span>覚えている問い</span><b data-raw>${known} / ${all}</b></p><p class="ct-sum"><span>名声まで、あと${CASTLE_TOI.every - ct.answers % CASTLE_TOI.every}問</span>${castleToiMarks(ct.answers % CASTLE_TOI.every)}</p><button type="button" class="ct-do is-wide is-now" data-act="mondo" data-id="">町へ出て、問答をする</button><p class="ct-note">間違えても、減るものはない。答えを見て、少しあとにもう一度。</p></section><section><h3>話ごとの覚え</h3><div class="ct-list">${S.map(row).join('')}</div></section>` : '<section><p class="ct-note">話を三つ書きとめると、町の人が問いかけてくる。</p></section>', tabs);
}
/** Out into the street, to somebody who has something to ask. id: about this story only */
async function castleMondoGo(id = '') {
  const V = castleView, w = V.world; if (!w) { castleRefuse('絵が動く端末で使える'); return; } if (V.fading || V.replay) return; V.toi.only = id; if (id) V.toi.asked = V.toi.asked.filter(k => !k.startsWith(id + '|'));
  if (!w.walk || w.room || w.walk.boat || w.walk.horse || castleAtOku()) { if (!await castleJump('ote')) return; await castleWait(620); } else castleClosePanel(true); if (!w.walk || V.talk) return; castleTalkTo(castleToiFolk(), 'toi');
}
/** the nearest person on the street who has time for a question, or somebody who comes up */
function castleToiFolk() { const w = castleView.world, s = w.walk, L = w.people.close.filter(p => !p.held && !p.pet && !p.act && !p.mute && !w.L.man.models[p.m].horse && !castleRapt(castleWho(p)) && s.sees(p)).map(p => { const a = w.people.at(p); return [Math.hypot(a[0] - s.x, a[2] - s.z), p]; }).filter(q => q[0] < 7).sort((a, b) => a[0] - b[0]); return L.length ? L[0][1] : castleSummon({ id: 'toi' + Date.now(), m: ['p_chonin', 'p_onna', 'p_kodomo'][Date.now() % 3] }); }
