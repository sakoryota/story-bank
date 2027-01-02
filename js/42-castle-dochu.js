// Module 42: What is said on the seven roads. Each of the seven has carried a story of the lord's off in five pieces, and lives at the end of a road of its own. Who goes along, who is met on the way, what they have swallowed themselves.
// Only words stand here, in the two languages of every book of js/23. What happens on the road is in js/43 and js/44, and where the road runs in js/castle/michi.js.

/** tomo.*: a name, who that is, what they can do, and what it does. hito.*: a name, and who that is. dochu.*: one chapter for each road. Its first two lines are its title and the name its tea house goes by; sign is said where the road begins, way while one walks, hito by whoever needs to hear how the story begins, rei by the same person afterwards, mata when one comes that way again, yado by the fire, and nushi before the end */
const CASTLE_DOCHU_TEXT = `
[tomo.sayo]
小夜 | Sayo
物売りの娘 | a street seller's daughter
見抜く | Keen Eye
まちがいの答えを、二つ消す | Takes away two wrong answers
[tomo.hayato]
隼人 | Hayato
口べたの足軽 | a foot soldier of few words
身代わり | Shield
まちがえたとき、一撃を代わりに受ける | Takes one blow for you when an answer is wrong
[tomo.unkai]
雲海 | Unkai
経をなくした僧 | a monk who lost his scriptures
経 | Sutra
体力が減ると、ひとりでに唱える。体力が30戻る | Chants when your strength runs low, and gives back 30
[tomo.maruko]
マルコ | Marco
流れ着いた船乗り | a sailor washed ashore
手本 | Read Aloud
英語の文を、何度でも読んで聞かせる | Reads the English aloud, as often as you like

[hito.mikoshi]
お澄 | Osumi
参道の娘 | a girl of the path
[hito.nurikabe]
市之丞 | Ichinojo
旅の役者 | a traveling actor
[hito.yamabiko]
権六 | Gonroku
湖の渡し守 | the ferryman of the lake
[hito.kamaitachi]
早太 | Hayata
飛脚 | a courier
[hito.tsuchigumo]
長兵衛 | Chobei
旅の商人 | a traveling merchant
[hito.nopperabo]
数右衛門 | Kazuemon
浜の帳付け | the bookkeeper of the beach
[hito.kokuryu]
お澄 | Osumi
参道の娘 | a girl of the path

[dochu.mikoshi]
声の消えた参道 | The Path of Lost Voices
声待ち茶屋 | The Waiting Voice Teahouse
[dochu.mikoshi.sign]
この先の参道では、だれも口をききません。話しかけても、みな下を向いてしまうのです。 | On the path ahead, nobody speaks. Talk to them, and they only look at the ground.
見越し入道が、殿の話を五つに割り、手下の妖に持たせました。ひとつずつ、取り返しましょう。 | Mikoshi-nyudo broke your story into five pieces and gave them to its servants. Let's win them back, one by one.
話は殿。槍はおれ。行こう。 | You do the talking. I'll handle the spear. Let's go.
[dochu.mikoshi.way]
静かすぎる。鳥の声もない。 | It's too quiet. Not even a bird.
石灯籠の火が、消えています。声を聞くと灯る火なのに。 | The stone lanterns are out. They are supposed to light up when they hear a voice.
あれは、黙るほど大きくなります。ひとことでも、声を。 | The longer you are silent, the bigger it gets. Say something, even if it's only one word.
[dochu.mikoshi.hito]
……。（口だけが、動いている） | ... (Only her lips are moving.)
声が、出ないのですね。殿、出だしを聞かせてあげてください。 | She has lost her voice. My lord, let her hear how your story begins.
[dochu.mikoshi.rei]
……あ。声が、出ました。ひと月ぶりです。 | ...Oh. My voice is back. After a whole month!
お礼に、これを。道で拾った、殿の話の続きです。握り飯も、どうぞ。 | Please take this in return. It's the next part of your story. I found it on the path. And here is a rice ball.
[dochu.mikoshi.mata]
お帰りなさい。声は、もう、なくしません。 | Welcome back. I won't lose my voice again.
[dochu.mikoshi.yado]
お、人の声じゃ。ひさしぶりに聞いたわい。わしは雲海。経を忘れて、ここに座っておる。 | Ah, a human voice. It has been a while. I am Unkai. I forgot my scriptures, so I sit here.
黙っておれば、まちがえることはない。じゃが、だれにも届かん。 | If you stay silent, you make no mistakes. But you reach nobody, either.
入道が鎮まったら、わしも連れていってくれんか。まちがえてもよい旅なら、ついて行ける。 | Once the giant is at peace, will you take me along? If it is a journey where mistakes are allowed, I can keep up.
[dochu.mikoshi.futa]
わしはの、この先に、黙って座っておった。殿の声を聞くまではな。 | Up ahead is where I used to sit without a word. Until I heard your voice.
灯籠は、夜ごとに消えて、殿の声を待っています。 | The lanterns go out every night, and wait for your voice.
前は、足音がひとつ多かった。……今夜は、数が合う。 | Last time there was one footstep too many. ...Tonight the number is right.
この火のそばで、雲海さんに会ったのですね。 | It was by this fire that we met Unkai.
あのときは、経も出なんだ。いまは、まちがえながら唱えておる。まちがえても、経は経じゃ。 | Back then, not one sutra would come. Now I chant them, mistakes and all. A sutra with mistakes is still a sutra.
[dochu.mikoshi.kizashi]
足音が、ひとつ多い。……殿、声を。 | There is one footstep too many. ...My lord, say something.
[dochu.mikoshi.nushi]
この先です。黙りこむたびに、体力を削られます。つまっても、声を止めないでください。 | It is just ahead. Every silence will cost you strength. Even if you get stuck, keep your voice going.

[dochu.mikoshi.ato]
……見あげなくても、よくなりましたね。ほら、灯が。 | ...We don't have to look up any more. See, the lanterns are lit.
[dochu.mikoshi.owari]
里のほうから、声が聞こえます。笑い声も。 | I hear voices from the village. Laughter, too.
お、経がひとつ、口から出たわい。……約束じゃ。わしも、連れていってくれ。 | Oh! A sutra just came out of my mouth. ...You promised. Take me along.

[dochu.nurikabe]
紙の関所 | The Paper Barrier
関守茶屋 | The Barrier Keeper's Teahouse
[dochu.nurikabe.sign]
この街道に、紙の関所ができました。台本を見せないと、通れないそうです。 | They've set up a paper checkpoint on this road. They say no one gets through without showing a script.
紙をなくした者は、一歩も動けん。みょうな関所だ。 | Lose your paper, and you can't take a single step. Strange sort of checkpoint.
経もな、読むより、覚えて唱えるほうが、よう響くんじゃがの。 | Scriptures, too, sound better from the heart than from the page.
[dochu.nurikabe.way]
わしゃ、経をなくしてから、かえって身が軽うての。 | You know, since I lost my scriptures, I have felt lighter.
見ろ。案山子まで、紙を持っている。 | Look. Even the scarecrow is holding a sheet of paper.
丸ごと覚えた文は、ひとつ飛ぶと止まります。筋で覚えた話は、止まりません。 | Learn it word for word, and one lost word will stop you. Learn how the story goes, and nothing will.
[dochu.nurikabe.hito]
雨で、台本が流れちまった。あしたが初日なのに、ひとことも出てこねえ。 | The rain washed my script away. We open tomorrow, and I can't say a single line.
殿は、紙なしで語れます。出だしを、聞かせてあげてください。 | My lord can speak without any paper. Please, let him hear how your story begins.
[dochu.nurikabe.rei]
そうか。文じゃなくて、話を覚えてるのか。……おれにも、できそうだ。 | I see. You remember the story, not the sentences. ...Maybe I can do that, too.
礼だ。関所の壁に貼ってあった紙さ。殿の話の続きらしいぜ。握り飯も、持っていきな。 | Take this for your trouble. It was stuck to the wall of the barrier. It looks like the next part of your story. Have a rice ball, too.
[dochu.nurikabe.mata]
初日は、大入りだったぜ。台本？　持ってねえよ。 | Opening night was packed. My script? I don't have one.
[dochu.nurikabe.yado]
おれは口べただ。戦の前の口上も、紙に書いてもらっていた。 | I am no talker. Even my speech before a battle was written for me.
ある朝、その紙を落とした。しかたなく、「行くぞ」とだけ言った。……みんな、ついてきた。 | One morning I dropped the paper. All I could say was, “Let's go.” ...And everybody followed.
いまも、その「行くぞ」ですね。わたしは、好きですよ。 | You still say it. I like that about you.
[dochu.nurikabe.futa]
前に落とした口上の紙が、出てきた。……読んだら、つまらん文だった。 | I found the speech I dropped that time. ...I read it. It was dull.
壁はの、来るたびに立ちよる。足もとじゃぞ。 | That wall stands up every time we come. Remember: at its foot.
地図を見なくても、足が道を覚えています。話も、きっと同じです。 | My feet know this road without a map. I'm sure it's the same with a story.
「行くぞ」。……あれから、ひとこと足した。「ついて来い」だ。 | “Let's go.” ...I've added a line since then. “Follow me.”
前より、長くなりましたね。 | Your speeches are getting longer.
[dochu.nurikabe.kizashi]
紙が一枚、立っている。風も、ないのに。 | A sheet of paper is standing up by itself. And there is no wind.
[dochu.nurikabe.nushi]
壁と思うて紙を探すから、壁になるんじゃ。顔を上げて、語りなされ。 | It is a wall because you keep looking for your paper. Lift your head, and tell it.

[dochu.nurikabe.ato]
ほう。壁のむこうは、こんなに広かったんじゃな。 | Well, well. So there was all this space behind the wall.
[dochu.nurikabe.owari]
壁が、ただの野原になった。……紙は、要らなかったな。 | The wall is just a field now. ...You never needed the paper.
はい。殿は、話の筋を覚えておいででした。 | No. You knew the thread of your story, my lord.

[dochu.yamabiko]
おなじ話の湖 | The Lake of One Story
渡し場茶屋 | The Ferry Teahouse
[dochu.yamabiko.sign]
湖の里では、どの家でも、毎晩おなじ話をしているそうです。 | In the villages by the lake, every house tells the same story every night, they say.
ほかの話は、みな山彦が持っていってしもうた。 | Yamabiko carried off all the others.
おれの話でよければ、くれてやる。……二つしかないが。 | It can have mine, if it wants. ...I only have two.
[dochu.yamabiko.way]
やっほー。……返ってこん。知らぬ声は、返さんらしい。 | Yoo-hoo! ...No answer. It seems it does not return a voice it doesn't know.
殿。山に、出だしを聞かせてみんか。今度は、返すかもしれん。 | My lord, why not let the mountain hear how your story begins? This time it may answer.
同じ道ばかり歩くと、同じ話しかできん。 | Walk only one road, and you'll have only one story.
[dochu.yamabiko.hito]
乗っていくかい。その前に、四十年前の大なまずの話を。……ああ。また、この話をしちまった。 | Need a ride? But first, let me tell you about the giant catfish, forty years ago. ...Ah. There I go again.
この方の知らない話を、ひとつ。殿、出だしをお願いします。 | Let's give him a story he has never heard. My lord, how does it begin?
[dochu.yamabiko.rei]
へえ。はじめて聞いた。……あしたの客には、おれも、ほかの話をしてみるか。 | Well, well. That's a new one. ...Maybe I'll tell tomorrow's passengers something else.
この紙、櫂にひっかかってた。殿の話の続きだろ。握り飯と、持っていきな。 | This paper was caught on my oar. It's the next part of your story, isn't it? Take it, and a rice ball, too.
[dochu.yamabiko.mata]
聞いてくれよ。きのうの客に、ちがう話をしたんだ。 | Listen to this. Yesterday I told my passengers a different story!
[dochu.yamabiko.yado]
コンバンハ。ワタシ、マルコ。コノ国ノ言葉デ、話セル話ハ、ヒトツダケ。三年、ソノ話ダケデス。 | Good evening. I am Marco. I know only one story in the language of this country. For three years, I have told only that one.
アナタノ話ハ、ヒトツズツ、チガイマス。ツヅキガ、聞キタイ。 | Each of your stories is different. I want to hear what comes next.
山彦ガ静カニナッタラ、一緒ニ行ッテモ、イイデスカ。英語ナラ、手伝エマス。 | When Yamabiko is quiet again, may I come with you? I can help with the English.
[dochu.yamabiko.futa]
新シイ話ガ、マタ、フエマシタ。イマ、五ツデス。 | I have more new stories now. There are five of them.
山に、また聞かせてみんか。今度は、どこをまちがえるかの。 | Shall we let the mountain hear it again? I wonder which word it gets wrong this time.
おれの話も、三つになった。……あとで話す。 | I have three stories now, too. ...I'll tell you later.
三つ目の話だ。……殿が、山に話を聞かせた話だ。 | Here's my third story. ...It's about you, telling a story to a mountain.
わたしたちの話が、増えていきますね。 | The stories we share keep growing.
[dochu.yamabiko.kizashi]
わしの口笛が、返ってきた。……吹いておらんのに。 | My whistle came back to me. ...I never whistled.
[dochu.yamabiko.nushi]
山彦がまねできるのは、聞いたことのある声だけです。いまの殿の声で、語ってください。 | Yamabiko can only copy a voice it has heard. Speak with the voice you have now.

[dochu.yamabiko.ato]
……静かだな。山が黙るのを、はじめて聞いた。 | ...It is quiet. I have never heard the mountain hold its tongue before.
[dochu.yamabiko.owari]
山が、静かに聞いています。もう、まねはしません。 | The mountain is listening quietly. It no longer copies us.
ワタシモ、新シイ話ガ、デキマシタ。今日ノ、コノ夜ノ話デス。一緒ニ、行キマス。 | Now I have a new story, too. It is about tonight. I am coming with you.

[dochu.kamaitachi]
千切れた文 | The Torn Letters
風待ち茶屋 | The Wind-Waiting Teahouse
[dochu.kamaitachi.sign]
里の田を渡る風が、文を切ります。急いだ文ほど、細かく。 | The wind over the fields cuts letters apart. The more hurried the letter, the smaller the pieces.
ワタシノ国ノ言葉モ、速イト、ダレモ、ワカリマセン。 | In my language, too, nobody understands you when you go too fast.
走るのは、足だけでいい。口は、ゆっくりだ。 | Only your feet need to run. Take your time with your mouth.
[dochu.kamaitachi.way]
止まれ。……風の音が、変わった。走るな。歩いて行け。 | Stop. ...The sound of the wind has changed. Don't run. Walk.
息を吐けば、次の言葉は、ひとりでに来るものじゃ。 | Breathe out, and the next word will come by itself.
黙リコムノト、間ヲトルノハ、チガイマス。間ハ、相手ノタメニ、アリマス。 | Falling silent and taking a pause are not the same. A pause is for the listener.
[dochu.kamaitachi.hito]
急ぎの文だ、どいてくれ！……ああ、また切れた。走るほど、文が千切れていく。 | Urgent letter, out of the way! ...Oh no, it tore again. The faster I run, the more it falls apart.
ひと息、入れていきませんか。殿、出だしを、ゆっくりと。 | Why not catch your breath? My lord, tell us how your story begins. Slowly.
[dochu.kamaitachi.rei]
……ぜんぶ、聞こえた。そうか。ゆっくりのほうが、先に届くのか。 | ...I heard every word. So that's it. Slow gets there first.
これ、風に舞ってた紙だ。殿の話の続きだろう。握り飯も、ひとつやる。 | This was blowing in the wind. It must be the next part of your story. And here, have a rice ball.
[dochu.kamaitachi.mata]
歩いて届けるようになってから、文が一枚も切れないんだ。 | Ever since I started walking my letters there, not one of them has torn.
[dochu.kamaitachi.yado]
父は、早口で知られた物売りでした。町でいちばん、口上が速かったのです。 | My father sold things in the street, and he was famous for how fast he talked. Nobody in town was faster.
みごとな口上でした。でも、何を売っているのか、だれも覚えていませんでした。 | It was a wonderful show. But nobody could remember what he was selling.
……何を、売っていたんだ。 | ...What was he selling?
飴です。ゆっくりなめる、飴。 | Candy. The kind you enjoy slowly.
[dochu.kamaitachi.futa]
風の音が、変わった。ここは、歩く。覚えているな。 | The sound of the wind has changed. We walk here. You remember.
前ヨリ、ユックリ話セルヨウニナリマシタ。ソウシタラ、町ノ人ガ、ワカッテクレマシタ。 | I can speak more slowly now. And then the people in town understood me.
間というのはの、何もせんことではない。聞いておることじゃ。 | A pause is not doing nothing, you know. It is listening.
父の口上を、ゆっくり言ってみました。……飴の味が、しました。 | I tried my father's sales pitch, slowly. ...I could almost taste the candy.
飴は、まだあるか。 | Is there any of that candy left?
[dochu.kamaitachi.kizashi]
草が、先に倒れた。風は、あとから来たぞ。 | The grass went down first. The wind came after it.
[dochu.kamaitachi.nushi]
一文言ッタラ、息ヲヒトツ。ソレダケデス。 | One sentence, one breath. That is all.

[dochu.kamaitachi.ato]
風ガ、ヤサシイ。コレナラ、ロウソクモ消エマセン。 | The wind is gentle now. It would not put out a candle.
[dochu.kamaitachi.owari]
風が、やんだ。 | The wind has stopped.
殿の間に、里の人の息づかいが聞こえました。みんな、聞いていたのですね。 | In your pauses, I could hear the villagers breathing. They were all listening.

[dochu.tsuchigumo]
結べない糸 | The Thread Without an End
竹の子茶屋 | The Bamboo Shoot Teahouse
[dochu.tsuchigumo.sign]
この竹の道で、旅の人が三日も足を止められています。話が、終わらないのだそうです。 | Travelers have been stuck on this bamboo road for three days. There is a story that won't end, they say.
長い説法はの、仏さまも居眠りなさる。 | When a sermon goes on too long, even the Buddha nods off.
荷は、軽いほうがいい。要るところだけ持っていけ。 | Travel light. Take only the parts you need.
[dochu.tsuchigumo.way]
糸だ。触るな。……おい坊主、触るなと言った。 | Threads. Don't touch them. ...Hey, monk, I said don't touch them.
ほっほ。からまってしもうた。長話も、はじめはこんなに細い糸じゃ。 | Ho ho, I am all tangled up. Even the longest story starts with a thread this thin.
終ワリヲ、先ニ決メマス。ソウスルト、道ニ迷イマセン。 | Decide on the ending first. Then you will not lose your way.
[dochu.tsuchigumo.hito]
しっ。いま、いいところなんです。……三日前から、ずっと、いいところなんです。 | Shh. This is the good part. ...It has been the good part for three days.
殿、短い出だしで、目を覚ましてあげてください。 | My lord, wake him up with a short opening.
[dochu.tsuchigumo.rei]
……はっ。そうか、話というのは、終わってもいいのですね。 | ...Oh! So a story is allowed to end.
これで、家に帰れます。糸にからまっていた、殿の話の続きです。握り飯と一緒に、お持ちください。 | Now I can go home. This was caught in the threads. It is the next part of your story. Take it, with a rice ball.
[dochu.tsuchigumo.mata]
いまは、なんでも三つまでにしています。荷も、話も。 | These days I carry three of anything, at most. Goods and stories alike.
[dochu.tsuchigumo.yado]
わしの師匠は、説法の終わりに、かならず鐘をついた。 | My master always rang a bell at the end of a sermon.
長うなりすぎた日は、鐘のほうが先に鳴ったがの。……小僧のわしが、ついたのじゃ。 | On days when he went on too long, the bell rang first. ...It was me, the little novice, who rang it.
師匠は、怒ったか。 | Was he angry?
ほめてくれたわい。「よいところで結んでくれた」とな。 | He praised me. “You ended it at just the right place,” he said.
[dochu.tsuchigumo.futa]
糸だ。今度は、だれもからまるな。 | Threads. This time, nobody gets tangled up.
わしは、からまっておらんぞ。……ほっほ、袖だけじゃ。 | I am not tangled up. ...Ho ho, only my sleeve.
マタ、ヨソノ話ガ、混ザッテイマス。ヨク、見テクダサイ。 | Another story has got mixed in again. Please look closely.
師匠は、しまいに言うた。「終わるから、また始められる」とな。 | My master told me this at the end: “Because things end, we can begin again.”
では、今夜の話も、いいところで結びましょう。 | Then let's end tonight's story at a good place, too.
[dochu.tsuchigumo.kizashi]
灯に、糸がかかっておる。払うても、払うても、じゃ。 | There is a thread across the light. I brush it away, and it is there again.
[dochu.tsuchigumo.nushi]
糸は、結んでから切る。最後のひとことを、いま決めておけ。 | Tie the thread before you cut it. Decide on your last line now.

[dochu.tsuchigumo.ato]
殿、袖に糸が一本。……取らずにおくか。今夜の、しるしに。 | My lord, there is one thread on your sleeve. ...Let us leave it there, to remember tonight by.
[dochu.tsuchigumo.owari]
見事な結びじゃった。わしが鐘をつくまでもなかったの。 | A splendid ending. There was no need for me to ring the bell.
糸が、みんなほどけた。道が、まっすぐ見える。 | All the threads have come loose. Now the road runs straight.

[dochu.nopperabo]
数の消えた帳面 | The Ledger Without Numbers
汐見茶屋 | The Tide-View Teahouse
[dochu.nopperabo.sign]
浜の帳面から、数が消えました。「たくさん」としか、書けないのだそうです。 | The numbers have vanished from the ledgers on the beach. All they can write is “many.”
「タクサン」ハ、船ニ積メマセン。 | You cannot load “many” onto a ship.
敵は大勢、と言われても、兵は出せん。何人か、だ。 | If they tell me the enemy is “many,” I can't send a single soldier. I need a number.
[dochu.nopperabo.way]
わしの歳も、消えたかの。……もとから、わからんのじゃが。 | Has my age vanished, too? ...Well, I never knew it to begin with.
……だれか、泣いています。 | ...Someone is crying.
数は、話の目鼻です。ひとつあるだけで、顔が覚えられます。 | A number gives a story its eyes and nose. With just one, people remember its face.
[dochu.nopperabo.hito]
「魚、たくさん。銭、いくらか」……これで、どうやって帳面をつけろと。 | “Fish, many. Coins, some.” ...How am I supposed to keep a ledger like this?
殿の話の出だしを、聞いてみてください。筆が、動くかもしれません。 | Listen to how my lord's story begins. It may get your brush moving.
[dochu.nopperabo.rei]
お。筆が、動く。……鯛、十二。鰯、三百四十。ああ、数だ。 | Oh! My brush is moving. ...Sea bream, twelve. Sardines, three hundred and forty. Ah, numbers!
帳面に、これが挟まっていました。殿の話の続きです。握り飯を、ひとつ、どうぞ。 | This was between the pages. It is the next part of your story. And here is a rice ball. Exactly one.
[dochu.nopperabo.mata]
また、お見えになりましたな。ちゃんと、数えてありますよ。 | You have come again. I have been keeping count.
[dochu.nopperabo.yado]
ワタシノ船ニハ、二十三人、イマシタ。コノ浜ニ着イタノハ、十一人デス。 | There were twenty-three of us on my ship. Eleven reached this beach.
「タクサン失ッタ」ト言ウト、ミンナ、スグニ忘レマス。 | When I say, “We lost many,” everybody soon forgets.
十二人。ソウ言ウト、ダレモ忘レマセン。ワタシモ。 | Twelve. When I say that, nobody forgets. And neither do I.
[dochu.nopperabo.futa]
歩イタ歩数ヲ、数エテイマシタ。……忘レマシタ。ハジメカラ、デス。 | I was counting my steps. ...I lost count. I will start again.
……また、だれか泣いています。今度は、驚きません。 | ...Someone is crying again. This time I won't be frightened.
わしの歳じゃがの。数えてもろうたら、六十八じゃった。 | About my age. I had somebody count. It is sixty-eight.
十二人ノ名前ヲ、ヒトリズツ、言エマス。今夜モ、言イマス。 | I can say the names of all twelve, one by one. I will say them tonight, too.
聞かせてください。数えながら、聞きます。 | Please tell us. We will count along as we listen.
[dochu.nopperabo.kizashi]
水ニ、ワタシノ顔ガ、ウツリマセン。 | My face does not show in the water.
[dochu.nopperabo.nushi]
数をひとつ、胸に置いてください。つるりとした顔に、目が開きます。 | Keep one number in your heart. It will open an eye in that blank face.

[dochu.nopperabo.ato]
見たか。あの顔、話を聞き終えた者の顔じゃ。 | Did you see that face? It was the face of someone who has heard a story to its end.
[dochu.nopperabo.owari]
顔ガ、見エマシタ。目ガフタツ、口ガヒトツ。笑ッテイマシタ。 | I saw its face. Two eyes, one mouth. It was smiling.
浜の帳面に、今夜のことが書いてあります。「話、ひとつ。聞いた者、五人と、妖ひとり」。 | Tonight is already in the ledger of the beach. “Stories, one. Listeners, five, and one yokai.”

[dochu.kokuryu]
飲みこんだ言葉 | The Swallowed Words
灯り茶屋 | The Lantern Teahouse
[dochu.kokuryu.sign]
道で会った人たちが、見送りに来てくれました。 | The people we met on the roads have come to see us off.
七つ目は、癖ではない。飲みこまれた言葉、そのものじゃ。 | The seventh is not a habit. It is the swallowed words themselves.
語らずにきた話が、いちばん重い。……行こう。 | The story you never told is the heaviest. ...Let's go.
[dochu.kokuryu.way]
ワタシガ飲ミコンダ言葉ハ、「助ケテクダサイ」。船ノ上デ、言エマセンデシタ。 | The words I swallowed were “Please help me.” I could not say them on the ship.
わしは、「わからぬ」じゃ。坊主が、そうは言えなんだ。 | Mine were “I don't know.” How could a monk say that?
おれは、「あれは、おれのしくじりだ」。……いま、やっと言えた。 | Mine were “That was my mistake.” ...There. I finally said it.
[dochu.kokuryu.hito]
ここで、お待ちしていました。殿の出だしを、もう一度、聞きたくて。 | I have been waiting here. I wanted to hear how your story begins once more.
あの日と同じ、殿の声で。お願いします。 | With the same voice as that day, my lord. Please.
[dochu.kokuryu.rei]
ありがとうございます。わたし、いまは、町の子どもたちに話を聞かせているんです。 | Thank you. These days I tell stories to the children in town.
みんなで拾い集めた、殿の話の続きです。握り飯も、みんなから。 | This is the next part of your story. We gathered it together. The rice ball is from all of us.
[dochu.kokuryu.mata]
何度でも、聞かせてください。わたしは、ここにいます。 | Tell me as many times as you like. I will be here.
[dochu.kokuryu.yado]
わたしは、いつも「みんなで、やりました」と言ってきました。 | I have always said, “We did it together.”
ほんとうは、「わたしが、やりました」と、言いたかったのです。一度でいいから。 | But I wanted to say, “I did it.” Just once.
殿は、もう言えます。ご自分の話ですから。 | You can say it now, my lord. It is your own story.
[dochu.kokuryu.futa]
今夜は、見送りがいない。町で待っていると、言っていた。 | Nobody is seeing us off tonight. They said they'd wait for us in town.
「助ケテクダサイ」。……モウ、言エマス。助ケテクレル人ガ、イマスカラ。 | “Please help me.” ...I can say it now. There are people here who will.
「わからぬ」と言うてみたらの、みなが教えてくれる。楽しいものじゃ。 | Once I said “I don't know,” everybody began to teach me. It is a delight.
「わたしが、やりました」。……言えました。 | “I did it.” ...There, I said it.
聞いた。みんな、聞いたぞ。 | I heard it. We all did.
[dochu.kokuryu.kizashi]
星が、ひとつずつ消えていきます。……上に、います。 | The stars are going out, one by one. ...It is above us.
[dochu.kokuryu.nushi]
のどの奥に残っている言葉を、ぜんぶ。わたしたちは、ここで聞いています。 | Say everything that is left in your throat. We are right here, listening.

[dochu.kokuryu.ato]
殿。声ガ、カレテイマスヨ。ヨク、ゼンブ言イマシタ。 | My lord, your voice is hoarse. You said it all, every word.
[dochu.kokuryu.owari]
飲みこんだ言葉は、ぜんぶ、空へ返りました。 | All the swallowed words have gone back to the sky.
次の話も、聞かせてくれ。……おれも、ひとつ話す。 | Tell us the next story, too. ...I'll tell one of mine.
では、参ろうかの。町の衆が、待っておる。 | Shall we go, then? The people of the town are waiting.

[michi.mata]
また、この道ですね。今度は、別の話を取り返しましょう。 | This road again. This time, let's win back a different story.
道は覚えた。あとは、話だけだ。 | I know the road. All that's left is the story.
この道も、だいぶ歩き慣れましたね。今日は、どの話でしょう。 | We are getting used to this road. Which story will it be today?
行くぞ。……ついて来い。 | Let's go. ...Follow me.
今夜も、みんな揃っています。話の支度は、よろしいですか。 | Everyone is here again tonight. Is your story ready?
荷は、まとめた。いつでも出られる。 | Everything is packed. Ready when you are.
[michi.modori]
おかえりなさい。つづきから、参りましょう。 | Welcome back. Let's go on from where we were.
お待ちしていました。道は、そのままです。 | We have been waiting. The road is just as you left it.
つづきですね。みんな、ここにいます。 | Picking up where we left off. We are all here.
[michi.yasumi]
火のそばで、ひと息入れましょう。 | Let's rest by the fire for a while.
ここまで、よく歩きました。温まっていきましょう。 | We have come a long way. Let's warm up a little.
足を、休めましょう。話は、逃げません。 | Rest your feet. The story isn't going anywhere.
[michi.hakobu]
運んできた言葉を、聞かせてください。 | Please tell us the words you have been carrying.
途中で、落としませんでしたか。預かった言葉は、何でしたか。 | You didn't drop it on the way, did you? What were the words you were given?
火に当たりながら、思い出しましょう。さっき、渡された言葉です。 | Let's remember, here by the fire. The words you were handed back there.
[michi.hakonda]
覚えていましたね。これで、場面が戻りました。 | You remembered. Now we have the scene back.
はい、その言葉です。場面が、目に浮かびます。 | Yes, those are the words. I can see the scene.
ひとつも、こぼれていません。場面の印も、そろいました。 | Not one was lost. The sign of the scene is yours now, too.
[michi.toshi]
火があるうちに、頭から通しで聞かせてくれ。 | While the fire lasts, let me hear it from the top.
出だしから、いまの場面まで。つなげて言えるか。 | From the opening to the scene you just got back. Can you say it in one go?
見張りは、おれがする。殿は、はじめから話してくれ。 | I'll keep watch. You start from the beginning, my lord.
飯の前に、ひと息で頼む。はじまりから、場面まで。 | Before we eat, in one breath. From the start, up to the scene.
[michi.toshi.ato]
……目に浮かんだ。この先は、これから拾いに行くんだな。 | ...I could see it. And the rest is still out there, waiting for us.
そこまで聞くと、つづきが気になる。早く取り返そう。 | Now I want to know what happened next. Let's go and get it back.
いつ、どこの話か、これでわかった。あとは、殿がどうしたかだ。 | Now I know when it was, and where. What's missing is what you did about it.
[michi.tsunagu]
順がわかれば、もう語れます。声に出して、つないでください。 | You know the order now, so you can tell it. Say it aloud, one step after another.
並べた順のまま、声にしてください。一枚ずつで、かまいません。 | Say them aloud, just as you laid them out. One slip at a time is fine.
ここが、話のいちばん長いところです。ゆっくり、ひとつずつ。 | This is the longest part of your story. Slowly, one step at a time.
[michi.tsunagu.ato]
真ん中が、つながりました。残るは、数と、結びです。 | The middle holds together now. Only the number and the ending are left.
よく通りました。あとは、数と、結びだけです。 | That came through clearly. Now only the number and the ending are left.
いまの調子です。次は、数を取り返しに行きましょう。 | Keep it just like that. Next, let's go and win back the number.
[michi.owe]
さきほどの問いが、まだ残っています。もう一度だけ。 | One question from before is still open. Just once more.
さっき、つまずいた所を、もう一度。 | Let's go back to where you stumbled.
ひとつだけ、置いてきた問いがあります。 | There is one question we left behind.
[michi.owe.hit]
もう、こぼれません。 | It won't slip away again.
はい。拾えました。 | Yes. You have it now.
今度は、ちゃんと持ち帰れます。 | This time you can take it home with you.
[michi.owe.miss]
だいじょうぶ。何度でも、聞きます。 | It's all right. I'll ask as many times as you need.
町へ帰ってからも、また聞きますね。 | I'll ask you again when we are back in town.
まちがえた所ほど、あとに残ります。 | The places where you slip are the ones that stay with you.
[michi.mou]
だいじょうぶ。もう一度、見ておきましょう。 | It's all right. Let's look at it once more.
惜しいところです。もう一度、見てください。 | So close. Have another look.
ゆっくりで、いいのです。ここに、もう一度。 | There is no hurry. Here it is once more.
[michi.chiru]
この先で、殿の言葉が、風に散っています。光る紙を、拾い集めてください。 | Up ahead, your words have been scattered by the wind. Look for the shining slips of paper.
道の両側に、光る紙が見えますか。あれは、殿のなさったことです。 | Do you see the shining slips on both sides of the road? They tell what you did.
風が、話の真ん中を散らしていきました。光る紙を、探しましょう。 | The wind has scattered the middle of your story. Let's look for the shining slips.
[michi.hi]
提灯に、火をうつしました。これで、足もとが見えます。 | I have lit the lantern from the fire. Now we can see where we step.
[michi.hikaru]
いま、光った。道の外だ。 | Something shone. Off the road.
紙が、光っている。拾っていこう。 | There's a slip of paper shining. Let's get it.
あれだ。道から、少し外れた所だ。 | There. A little way off the road.
[michi.sorou]
これで、ぜんぶです。順に並べてみましょう。 | That's all of them. Let's put them in order.
みんな、見つかりました。どの順でしたか。 | We found them all. What order did they go in?
拾ったままでは、ばらばらです。順に、つないでください。 | They are still in pieces. Put them in order for us.
[michi.nokori]
残りは、おれたちで拾っておいた。並べてくれ。 | We picked up the rest. You put them in order.
ほら、落とし物だ。ぜんぶある。順番は、殿が知っている。 | Here, you dropped these. They're all there. Only you know the order.
先に行くと思って、拾っておいた。並べるのは、任せる。 | I picked them up along the way. Putting them in order is up to you.
[michi.naranda]
「したこと」が、戻りました。殿が、ご自分の手でなさったことです。 | “What you did” is back. This is what you did with your own hands, my lord.
順番どおりです。これが、殿のなさったことです。 | All in order. This is what you did.
並べてみると、ひとつの道になりますね。殿が歩いた道です。 | Laid out like this, it makes a road. The road you walked.
[michi.tsuzura]
あっちに、つづらがある。 | There's a wicker chest over there.
見ろ。つづらだ。 | Look. A wicker chest.
道の脇に、箱がある。 | There's a box off the side of the road.
[michi.hazure]
道から、離れてしまいましたね。 | We have wandered off the road.
こちらには、何もなさそうです。 | There doesn't seem to be anything this way.
戻りましょうか。絵図では、道はあちらです。 | Shall we go back? The map shows the road over there.
[michi.yowai]
殿、お顔の色が。……つづらに、食べる物があるかもしれません。 | My lord, you look pale. ...There may be something to eat in a chest.
[michi.taore]
気がついたか。火のそばまで、かついできた。 | Awake? I carried you back to the fire.
取り返したかけらは、ここにあります。だれにも渡していません。 | The pieces you won are right here. We didn't let anyone take them.
[michi.sorotta]
五つ、そろいました。あとは、つなげて語るだけです。 | All five pieces are back. Now you only have to put them together and tell it.
出、場、行、数、結。五つとも、ここにあります。 | Opening, scene, action, number, ending. All five are here.
もう、欠けたところはありません。ひとつの話に、戻しましょう。 | Nothing is missing now. Let's make it one story again.
[michi.got.mae]
話の出だしです。声に出しておくと、道みち忘れません。 | This is how your story begins. Say it aloud, and you won't lose it on the way.
取り返しました。話は、ここから始まります。 | We have it back. This is where your story begins.
出だしです。これが言えれば、口は、ひとりでに動きます。 | Your opening. Once you can say this, the rest will follow.
[michi.got.naka]
数だ。ひとつ言えれば、それで伝わる。 | The number. Say just one, and they will get it.
数が戻った。「たくさん」では、だれも驚かん。 | The number is back. “A lot” never surprised anyone.
軽いが、いちばん効く。数は、そういうものだ。 | Light to carry, and it hits the hardest. That's what a number does.
[michi.got.saki]
話の結びです。ここで、きっぱり止めてください。 | This is how it ends. Stop right here, and mean it.
最後のひとことです。言いおえたら、もう何も足さないでください。 | Your last line. Once you have said it, add nothing more.
結びが、戻りました。ここまで来れば、話は終われます。 | The ending is back. Now your story has somewhere to stop.
[michi.dare]
妖の前に立つ前に、五つをもう一度、見ておきましょう。 | Before you stand in front of it, let's look at all five once more.
[michi.kiku]
今夜は、わたしたちに聞かせてください。妖のためではなく。 | Tonight, tell it for us. Not for any yokai.
[michi.kiita]
聞きました。はじめから終わりまで、ぜんぶ届きました。 | I heard it all. Every word reached us, from beginning to end.
[michi.koe]
声に出してみろ。 | Say it aloud.
目で読むだけなら、だれでもできる。声にしろ。 | Anyone can read it with their eyes. Use your voice.
聞こえんな。はっきり言え。 | I can't hear you. Speak up.
[michi.iu]
どう始まる話でしたか。声に出して、聞かせてください。 | How does the story begin? Say it aloud for us.
最初のひとことだけで、いいのです。声に出して、どうぞ。 | Just the first line will do. Go ahead, say it aloud.
出だしを、いつもの声で。聞きたい人が、ここにいます。 | Your opening, in your usual voice. There is someone here who wants to hear it.
[michi.matsu]
声が、まだ届かない。ゆっくりでいい。 | Nothing heard yet. Take all the time you need.
[michi.tsugi]
はじめの言葉は、どれでしょう。 | Which words come first?
そのつぎは。 | And then?
[michi.tsugi.hayato]
はじめの言葉は、どれだ。 | Which words come first?
次は、どれだ。 | Which one's next?
[michi.saki]
その前に、もうひとつあります。 | Something else comes before that.
[michi.saki.hayato]
その前に、ひとつある。 | There's one before that.
[michi.kagi]
普請も買い物も、帰ってからだ。 | Building and buying can wait until we're home.
それは、町でやることだ。いまは、道を見ろ。 | That's for the town. Watch the road now.
町は、なくならん。いまは、先へ行こう。 | The town will still be there. Let's keep moving.
[michi.tabi]
町を出るたびに、話がひとつ、近くなりますね。 | Each time we leave the town, one more story feels closer.
荷は軽いほうがいい。話は、重くてかまわん。 | Travel light. But a heavy story is fine.
足が覚えると、口も覚える。歩くとは、ようできたものじゃ。 | When the feet remember, the mouth does, too. Walking is a wonderful thing.
今日ノ話ハ、ドンナ話デスカ。楽シミデス。 | What kind of story is it today? I am looking forward to it.
出、場、行、数、結。歩く調子に、ちょうど合います。 | Opening, scene, action, number, ending. It goes well with our steps.
何か出たら、答えるのは殿だ。おれは、槍を振るだけだ。 | If something jumps out, you do the answering. I just swing the spear.
前に来たときより、殿の声が、よう通る。 | Your voice carries better than it did last time.
夜ノ道ハ、海ニ似テイマス。灯ヲ見テ、進ミマス。 | A road at night is like the sea. You steer by the light.
忘れたところだけ、もう一度、拾えばいいのです。 | You only need to pick up the parts you forgot.
同じ道でも、同じ話にはならん。 | Same road, but never the same story.
いま、腹が鳴ったのは、わしじゃ。 | That rumbling just now was my stomach.
短イ文ヲ、ヒトツ、覚エマシタ。「行クゾ」。 | I learned a short sentence. “Let's go.”
[michi.yobanashi]
火を見ていると、言葉が、ゆっくり出てきます。 | When I watch the fire, the words come slowly.
見張りは、いい。殿は、座っていろ。 | I'll take the watch. You sit, my lord.
火というのは、よい聞き手じゃ。口をはさまん。 | A fire is a good listener. It never interrupts.
火ノ前デハ、ドノ国ノ人モ、同ジ顔ニナリマス。 | In front of a fire, people from every country have the same face.
[michi.asa]
いい朝ですね。町の人にも、聞かせてあげてください。 | What a good morning. Let the people in town hear it, too.
帰るぞ。……いい話だった。 | Let's go home. ...That was a good story.
朝の粥が、待っておる。 | Morning porridge is waiting for us.
夜ガ明ケマシタ。話ハ、残リマス。 | The night is over. The story stays.
[michi.uma]
馬は、道の口で待っている。この道は、足で行く。 | The horse is waiting where the road begins. This road, we walk.
この先は、道が細い。馬は、ここで待たせておこう。 | The path gets narrow from here. Let's leave the horse behind.
犬は、ここで待たせておこう。妖のにおいを、いやがる。 | Let's leave the dog here. It hates the smell of yokai.
馬も犬も、ここで待たせておこう。この先は、道が細い。 | Let's leave the horse and the dog here. The path gets narrow.
[michi.yobu]
もし、そこのお方。しばし、お待ちを。 | Excuse me, you there! Wait a moment, please.
[michi.yane]
屋根ができた。雨の日も、休めるな。 | Now it has a roof. We can rest here even when it rains.
のれんも、灯りもついた。もう、立派な茶屋だ。 | A curtain, and lanterns, too. Now it's a proper teahouse.

[koto.mikoshi.yobu]
灯籠に、声を聞かせてください。あの方から受け取った言葉を、ひとこと。 | Let the lanterns hear your voice. Say the words she gave you.
[koto.mikoshi.ato]
灯りました。殿の声が、届いています。 | They are burning. Your voice has reached them.
[koto.mikoshi.kawari]
わたしが、代わりに声にしました。……灯りましたね。 | I said it aloud for you. ...Look, they are burning.
[koto.nurikabe]
……壁だ。何も見えんのに、進めん。 | ...A wall. I can't see a thing, but I can't go on.
紙の壁か。上を叩いても、消えぬ。足もとを払え。昔から、そう言うての。 | A wall of paper. It is no use striking at the top. Sweep at its foot. That is what the old people say.
[koto.nurikabe.ato]
ほれ。上は紙、足もとは空じゃ。話も、出だしのひとことで開くものよ。 | There. Paper on top, and nothing at the foot. A story, too, opens with its first line.
[koto.yamabiko.yobu]
腹の底から、出だしをひとこと。山は、待っておるぞ。 | From the belly now, how your story begins. The mountain is waiting.
[koto.yamabiko.kaesu]
返ってきた。……じゃが、ひとこと、ちがわんか。 | It came back. ...But isn't one word different?
[koto.yamabiko.hit]
それじゃ。山のやつ、言いなおしおった。 | That's the one. Listen, the mountain has corrected itself.
[koto.yamabiko.miss]
ちがうのは、ここじゃ。山は、うろ覚えでの。 | It was this one. The mountain only half remembers.
[koto.yamabiko.onaji]
返ってきた。ひとことも、ちがわん。……気に入ったらしい。 | It came back, word for word. ...It seems the mountain likes it.
[koto.kamaitachi.fuda]
走ると、斬られる | Run, and you will be cut
[koto.kamaitachi.ichi]
一匹目が、足をすくった | The first one trips you
[koto.kamaitachi.ni]
二匹目が、斬った | The second one cuts
[koto.kamaitachi.san]
三匹目が、薬を塗った | The third one puts medicine on the wound
[koto.kamaitachi.aruku]
歩いて抜けたな。風も、斬るところがなかった。 | You walked right through. The wind found nothing to cut.
[koto.kamaitachi.hashiru]
転ばせて、斬って、薬を塗る。……三匹で、ひと組か。 | One trips you, one cuts, one heals. ...So they come in threes.
[koto.tsuchigumo]
糸ニ、ヨソノ話ガ、ヒトツ、カラマッテイマス。コノ話ニ、ナイ文ハ、ドレデスカ。 | Another story is caught in the threads. Which line does not belong to this one?
[koto.tsuchigumo.miss]
ソレハ、コノ話ノ文デス。切ルト、痛イ。 | That line belongs to this story. It would hurt to cut it.
[koto.tsuchigumo.ato]
切れた。先が見える。 | Cut through. I can see the road again.
やれやれ、助かった。話も、からんだら、切るに限る。 | Phew, that's better. When a story gets tangled, cut it.
ヨソノ話ヲ切ルト、コノ話ガ、ヨク見エマス。 | Cut away the other story, and you can see this one better.
[koto.nopperabo]
もし。どうなさいました。 | Excuse me. What is the matter?
ご主人。いま、そこで……顔のない人が。 | Sir, just now, back there... there was someone without a face.
へえ。それは、こんな顔でございましたか。 | Oh? Did it look like this?
[koto.nopperabo.nige]
……灯が見えます。あそこまで、急ぎましょう。 | ...I can see a light. Let's hurry over there.
[koto.nopperabo.suji]
ワタシノ話ニモ、顔ノナイ所ガアリマス。……数字、デス。 | My story has a place without a face, too. ...The numbers.
[koto.kokuryu]
紙は、置いてきたぜ。殿も、そのまま行ってきな。 | I left my script at home. Go just as you are, my lord.
帰ったら、はじめての話を聞かせてくれよ。 | When you get back, tell me one I haven't heard.
急がなくていい。ちゃんと、届くから。 | No need to hurry. It will get there.
短くて、けっこうです。終わりまで、行ってらっしゃい。 | Short is fine. Go all the way to the end.
お見送り、五人。……ちゃんと、数えております。 | Here to see you off: five people. ...I counted.

[hanashi.sayo]
言葉につまったら、五つの印を思い出してください。出、場、行、数、結。 | If you get stuck, think of the five signs: opening, scene, action, number, ending.
歩きながら、口の中で言ってみるのが、いちばん覚えます。 | Saying it under your breath as you walk is the best way to remember.
まちがえた言葉ほど、あとで忘れません。 | The words you got wrong are the ones you never forget.
町の灯が、小さくなりましたね。 | The lights of the town have grown small behind us.
[hanashi.hayato]
足もとを見ろ。いや、前もだ。 | Watch your step. And watch ahead, too.
腹が減ったら、握り飯だ。 | When you get hungry, have a rice ball.
うしろは、おれが見ている。殿は、話だけ見ていろ。 | I've got your back. You just look after the story.
一撃なら、引き受ける。 | I can take one blow for you.
[hanashi.unkai]
急がぬ旅は、よい旅じゃ。 | A journey without hurry is a good journey.
まちがえてもよい。わしの経も、まちがいだらけじゃ。 | You may make mistakes. My sutras are full of them.
星が、よう見えるのう。 | How clearly one sees the stars tonight.
[hanashi.maruko]
英語ハ、耳カラ入リマス。何度デモ、読ミマス。 | English comes in through the ears. I will read it as many times as you like.
短イ文ガ、ヨク届キマス。 | Short sentences travel far.
海ノ上デモ、コンナ夜ガ、アリマシタ。 | There were nights like this at sea, too.

[mondo.okori.zako]
「{=0}」は、どう始まる。言ってみろ。 | How does “{=0}” begin? Go on, say it.
「{=0}」の、口火を切れ。まちがえるなよ。 | Open “{=0}”. And get it right.
[mondo.bamen.zako]
「{=0}」は、どんな場面だった。 | What was the scene in “{=0}”?
「{=0}」は、何が起きていた時の話だ。 | What was happening when “{=0}” began?
[mondo.hajime.zako]
「{=0}」で、いちばん先にしたことは、何だ。 | What did you do first in “{=0}”?
「{=0}」で、まず、どう動いた。 | What was your first move in “{=0}”?
[mondo.tsugi.zako]
「{=0}」で、そのつぎにしたことは、何だ。 | And what did you do next in “{=0}”?
「{=0}」で、それから、どう動いた。 | And what was your next move in “{=0}”?
[mondo.tsuzuki.zako]
「{=0}」の一節だ。つぎの文は、どれだ。 | A line from “{=0}”. Which sentence comes next?
「{=0}」を、途中でちぎってやった。続きは、どれだ。 | I tore “{=0}” off in the middle. What comes after this?
[mondo.ana.zako]
「{=0}」の一節だ。言葉をひとつ、飲みこんでやった。どれだ。 | A line from “{=0}”. I swallowed one word of it. Which one?
「{=0}」に、穴をあけてやった。ふさいでみろ。 | I bit a hole in “{=0}”. Go on, fill it.
[mondo.kekka.zako]
「{=0}」は、けっきょく、どうなった。 | So how did “{=0}” turn out?
「{=0}」の、しまいを言え。 | Tell me how “{=0}” ended.
[mondo.kazu.zako]
「{=0}」の数を、飲みこんでやった。いくつだ。 | I swallowed a number from “{=0}”. What was it?
「{=0}」の数が、ひとつ消えた。言えるか。 | A number is gone from “{=0}”. Can you say it?
[mondo.akashi.zako]
「{=0}」が、ほんとうだという証は、どれだ。 | What proves that “{=0}” is true?
「{=0}」など、作り話だろう。ちがうなら、数を出せ。 | You made up “{=0}”, didn't you? If not, show me the numbers.
[mondo.shime.zako]
「{=0}」の最後のひとことは、どれだ。 | What is the last line of “{=0}”?
「{=0}」を、どう結ぶ。 | How do you close “{=0}”?
[mondo.kakidashi.zako]
「{=0}」を、英語で始めてみろ。 | Begin “{=0}” in English. Go on.
「{=0}」の英語の、ひとことめは、どれだ。 | What are the first words of “{=0}” in English?
[mondo.kikkake.zako]
これは、どの話の始まりだ。 | Which story begins like this?
この出だしに、聞きおぼえはあるか。どの話だ。 | Does this opening ring a bell? Which story is it?
[mondo.chikara.zako]
「{=0}」が見せる力は、どれだ。 | Which strength does “{=0}” show?
「{=0}」を語って、何の力を見せる気だ。 | You tell “{=0}”. To show which strength?
[mondo.menzetsu.zako]
大事な席で、こう聞かれたら、どの話をする。 | If they ask you this when it counts, which story do you tell?
こう問われて、だまった者を、山ほど見た。おまえは、どの話だ。 | I have seen many fall silent at this one. Which story is yours?
[mondo.hoka.zako]
「{=0}」で、手放したものは、何だ。 | What did you give up in “{=0}”?
「{=0}」には、べつの手もあった。なぜ、捨てた。 | There was another way in “{=0}”. Why did you throw it away?
[mondo.jibun.zako]
「{=0}」で、自分でしたことは、どれだ。 | What did you do yourself in “{=0}”?
「{=0}」は、だれかの手柄ではないのか。おまえは、何をした。 | Wasn't “{=0}” somebody else's work? What did you do yourself?
[mondo.naosu.zako]
「{=0}」を、もう一度やるなら、どうする。 | What would you do differently in “{=0}”?
「{=0}」に、悔いはないか。いまなら、どうする。 | Any regrets about “{=0}”? What would you do now?

[mondo.okori.hayato]
「{=0}」は、何と切り出す。 | How do you open “{=0}”?
「{=0}」の、ひとことめは。 | Your first words in “{=0}”?
[mondo.bamen.hayato]
「{=0}」は、いつの、どこの話だ。 | When and where does “{=0}” take place?
「{=0}」。まず、場を思い出せ。 | “{=0}”. Call the scene to mind first.
[mondo.hajime.hayato]
「{=0}」で、まず、何をした。 | In “{=0}”, what did you do first?
「{=0}」の、はじめの一手は。 | Your first move in “{=0}”?
[mondo.tsugi.hayato]
「{=0}」で、次は、何をした。 | In “{=0}”, what did you do after that?
「{=0}」。そこから、どう動いた。 | “{=0}”. Where did you go from there?
[mondo.tsuzuki.hayato]
「{=0}」だ。次の文は、どれだ。 | This is “{=0}”. Which sentence comes next?
「{=0}」が、途中で切れている。続きは。 | “{=0}” breaks off here. How does it go on?
[mondo.ana.hayato]
「{=0}」の文だ。ひとこと、抜けている。 | A line from “{=0}”. One word is missing.
「{=0}」の文に、穴がある。何が入る。 | There is a hole in this line from “{=0}”. What goes in it?
[mondo.kekka.hayato]
「{=0}」は、どう片づいた。 | How did “{=0}” work out?
「{=0}」。で、どうなった。 | “{=0}”. So, what came of it?
[mondo.kazu.hayato]
「{=0}」の数だ。いくつだった。 | A number from “{=0}”. What was it?
「{=0}」の、ここの数。言えるか。 | This number, in “{=0}”. Can you name it?
[mondo.akashi.hayato]
「{=0}」の、証しになる数は。 | Which numbers prove “{=0}”?
「{=0}」を疑う者に、どの数を見せる。 | Someone doubts “{=0}”. Which numbers do you show them?
[mondo.shime.hayato]
「{=0}」の、最後のひとことは。 | And the last line of “{=0}”?
「{=0}」は、何と言って終わる。 | What do you say to end “{=0}”?
[mondo.kakidashi.hayato]
「{=0}」の、英語の出だしは。 | How does “{=0}” begin in English?
「{=0}」を英語で。はじめの文は、どれだ。 | “{=0}”, in English. Which sentence comes first?
[mondo.chikara.hayato]
「{=0}」は、何の力を見せる話だ。 | Which strength does “{=0}” show?
「{=0}」で、相手に伝わるのは、何の力だ。 | Which strength do they see in “{=0}”?
[mondo.hoka.hayato]
「{=0}」で、何を捨てた。 | What did you leave behind in “{=0}”?
「{=0}」で、ほかの手を選ばなかったのは、なぜだ。 | Why did you go no other way in “{=0}”?
[mondo.jibun.hayato]
「{=0}」で、殿が自分でやったのは、どれだ。 | In “{=0}”, which part did you do yourself?
「{=0}」は、ひとりの手柄ではないはずだ。殿のぶんは、どれだ。 | “{=0}” was not the work of one person. Which part was yours?
[mondo.naosu.hayato]
「{=0}」を、もう一度やるなら。 | And if you did “{=0}” again?
「{=0}」で、いまなら変える所は。 | What would you change in “{=0}” today?

[zako.chochin]
提灯お化け | Chochin-obake
言葉につまると、灯を吹き消す | blows out your light when you lose your words
[zako.chochin.ask]
言葉につまると、灯が消えるぞ。 | Lose your words, and your light goes out.
ゆらゆら。その話、どこまで覚えている。 | Flicker, flicker. How much of that story do you still know?
[zako.chochin.hit]
あち、あちち。 | Ow! Hot, hot!
[zako.chochin.miss]
ふっ。……ほら、暗くなった。 | Pff. ...See? It's darker already.
[zako.chochin.end]
……灯を、返す。いい話だった。 | ...Have your light back. That was a good story.
[zako.karakasa]
から傘小僧 | Karakasa
紙がなければ言えまいと、舌を出す | sticks out its tongue at anybody without a paper
[zako.karakasa.ask]
紙がなけりゃ、言えないだろ。べろべろ。 | You can't say a thing without your paper. Bleh!
くるくる。目が回って、忘れちゃえ。 | Round and round! Get dizzy and forget it all.
[zako.karakasa.hit]
あっ。穴があいた。 | Hey! You made a hole in me!
[zako.karakasa.miss]
べろーん。ほら、言えない。 | Bleeeh! See, you can't.
[zako.karakasa.end]
もう、たたむ。たたむってば。 | All right, I'm folding up. I said I'm folding up!
[zako.hitotsume]
一つ目小僧 | Hitotsume-kozo
言いまちがいを、じっと待つ | stares, and waits for your mistake
[zako.hitotsume.ask]
見てるよ。言いまちがえるとこ、見てるよ。 | I'm watching. I'm watching for your mistake.
目が泳いだ。忘れたんだ。 | Your eyes moved. You forgot it.
[zako.hitotsume.hit]
わっ。まぶしい。 | Ah! Too bright!
[zako.hitotsume.miss]
見ーちゃった。 | I saw that!
[zako.hitotsume.end]
ちゃんと、言えるんだ。……もう、見ない。 | So you can say it. ...I'll look away now.
[zako.kodama]
木霊 | Kodama
言えずにいる言葉を、くり返す | repeats the words you cannot find
[zako.kodama.ask]
……いって。……いって。……いえない？ | ...Say it... say it... can't you?
……つぎは。……つぎは。 | ...What next... what next...
[zako.kodama.hit]
……いえた。 | ...You said it.
[zako.kodama.miss]
……いえない。……いえない。 | ...Can't... can't...
[zako.kodama.end]
……いえた。……いえた。 | ...You said it... you said it...
[zako.kappa]
河童 | Kappa
言葉をひとつ、置いていかせる | makes everybody leave a word behind
[zako.kappa.ask]
言葉をひとつ、置いてけ。でなきゃ、通さん。 | Leave one word with me, or you don't pass.
さあ、相撲だ。言葉の相撲だ。 | Come on, let's wrestle. With words!
[zako.kappa.hit]
おっと、皿の水が。 | Whoa, the water in my dish!
[zako.kappa.miss]
ちがう。きゅうりのほうが、ましだ。 | Wrong. I'd rather have a cucumber.
[zako.kappa.end]
まいった。通れ、通れ。 | You win. Go on, go on.
[zako.tanuki]
化け狸 | Bake-danuki
うその話を混ぜて、化かす | mixes in other people's stories to fool you
[zako.tanuki.ask]
さて、ほんとの話は、どれかな。ぽん。 | Now then, which one is the real story? Pom!
おまえの話を、わしのほうがうまく話せるぞ。 | I can tell your story better than you can.
[zako.tanuki.hit]
む、見破ったか。 | Hm, you saw through it.
[zako.tanuki.miss]
化かされたな。ぽんぽん。 | Fooled you! Pom-pom!
[zako.tanuki.end]
腹も鳴らんわ。持っていけ。 | My belly won't even drum. Take it.
[zako.onibi]
鬼火 | Onibi
言葉も灯も、飲みこんで燃える | burns on swallowed words
[zako.onibi.ask]
消えろ。言葉も、灯も。 | Go out, words and light alike.
ひとつ、飲みこめ。楽になるぞ。 | Swallow just one. You will feel better.
[zako.onibi.hit]
ぐ……まぶしい。 | Ugh... so bright.
[zako.onibi.miss]
……ひとつ、消えた。 | ...One more gone.
[zako.onibi.end]
……あたたかい。 | ...Warm.
[zako.naku]
泣いている女 | A weeping woman
柳の下に、うずくまっている | Crouching under the willow
[zako.sobaya]
屋台の主 | The man at the stall
夜道の串焼き | Skewers on the night road
`;
CASTLE_BOOKS.push(CASTLE_DOCHU_TEXT);
