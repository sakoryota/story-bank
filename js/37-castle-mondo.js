// Module 37: Questions about the lord's own stories. Whoever one meets in the street asks what a story came to, what was done first, how it begins in English.
// They are made from the stories as they are written, and no AI is asked: the right answer is a line of the story itself, the wrong ones are lines of the other stories.
// A right answer brings gold, and every fifth a point of fame. A wrong one takes nothing away: the answer is shown, and the question comes back a little later.

/** Who asks, and in what words. {=0} is the title of the story */
const CASTLE_MONDO_TEXT = `
[mondo.kikkake]
こんなふうに始まるお話でした。さて、どのお話でしょう。 | It begins like this. Now, which story is it?
この出だし、どのお話でしたか。 | Which of your stories opens like this?
[mondo.kikkake.man]
こいつは、どの話の出だしでしたっけね。 | Which story was it that started like this?
こう始まる話が、ありましたよね。ええと、どれだったかな。 | You have one that starts like this. Now, which was it?
[mondo.kikkake.samurai]
事の起こりは、かようでござった。いずれの話にござりましょう。 | This is how it all began, my lord. Which story is it?
かような切り出しの話が、ござりましたな。いずれにござりましたか。 | You have a story that opens like this, my lord. Which one was it?
[mondo.kikkake.kodomo]
こうやってはじまるおはなし、どーれだ。 | Guess which story starts like this!
これ、なんのおはなし？　さいしょだけ、おぼえてるの。 | Which story is this? I only remember the start!
[mondo.kikkake.nanban]
コウ始マル話、ドレデスカ。 | Which story begins like this?
コンナ風ニ始マル話、聞イタコトガアリマス。ドレデスカ。 | I have heard a story that starts like this. Which one is it?
[mondo.kekka]
「{=0}」は、どんな結果になったのでしたか。 | How did “{=0}” turn out?
「{=0}」では、どれほどの成果が出たのですか。 | What came of “{=0}”?
[mondo.kekka.man]
「{=0}」の話、しまいは、どうなったんでしたっけ。 | How did “{=0}” end up, again?
「{=0}」は、結局どれほどのことになったんです？ | What did “{=0}” come to, in the end?
[mondo.kekka.samurai]
「{=0}」の一件、いかほどの成果にござりましたか。 | What did “{=0}” achieve, my lord?
「{=0}」は、いかなる実を結びましたか。 | What fruit did “{=0}” bear, my lord?
[mondo.kekka.kodomo]
「{=0}」って、さいごは、どうなったの？ | What happened at the end of “{=0}”?
「{=0}」って、それから、どうなったの？　おしえて！ | And what came of “{=0}”? Tell me!
[mondo.kekka.nanban]
「{=0}」、結果ハ、ドウナリマシタカ。 | What was the result of “{=0}”?
「{=0}」、最後ハ、ドウナッタノデショウ。 | How did “{=0}” turn out in the end?
[mondo.hajime]
「{=0}」では、まず何をなさったのですか。 | In “{=0}”, what did you do first?
「{=0}」の、はじめの一手は、何でしたか。 | What was your first step in “{=0}”?
[mondo.hajime.samurai]
「{=0}」にて、最初に打たれた手は。 | In “{=0}”, what was your first move, my lord?
「{=0}」にて、真っ先になされたことは、何にござりましたか。 | In “{=0}”, what did you do before anything else, my lord?
[mondo.hajime.kodomo]
「{=0}」で、いちばんさいしょに、なにしたの？ | In “{=0}”, what did you do first of all?
「{=0}」のとき、まず、どうしたの？ | What was the very first thing you did in “{=0}”?
[mondo.hajime.nanban]
「{=0}」、最初ニ、何ヲシマシタカ。 | In “{=0}”, what was the first thing you did?
「{=0}」ノ、一番目ノ仕事ハ、何デシタカ。 | What was your first job in “{=0}”?
[mondo.tsugi]
「{=0}」で、こうしたあとは、何をなさったのですか。 | In “{=0}”, what did you do after this?
「{=0}」の、この次の一手は、何でしたか。 | What was your next step in “{=0}”?
[mondo.tsugi.samurai]
「{=0}」にて、この次に打たれた手は。 | In “{=0}”, what was your next move after this, my lord?
「{=0}」の、この次の一手。お聞かせくだされ。 | Tell me your next move in “{=0}”, my lord.
[mondo.tsugi.kodomo]
「{=0}」で、このつぎは、なにしたの？ | In “{=0}”, what did you do next?
「{=0}」で、それから？　それから、どうしたの？ | And then? What did you do then in “{=0}”?
[mondo.tsugi.nanban]
「{=0}」、コノアト、何ヲシマシタカ。 | In “{=0}”, what came after this?
「{=0}」、ソレカラ、ドウシマシタカ。 | In “{=0}”, what did you do then?
[mondo.menzetsu]
異国の客に、こう聞かれたら。どのお話で答えますか。 | If a guest from abroad asked you this, which story would you tell?
旅の異人さんが、こう尋ねてまわっているそうです。どのお話がよろしいでしょう。 | They say a traveler from abroad is going around asking this. Which story would suit it?
[mondo.menzetsu.man]
湊の異人さんに、こう聞かれたら。どの話で答えます？ | If a foreigner at the harbor asked you this, which story would you tell?
こんなことを聞かれたら、こっちは黙っちまう。殿さまなら、どの話です？ | If somebody asked me this, I'd be lost for words. Which story would you tell, my lord?
[mondo.menzetsu.samurai]
異国の使者に、こう問われたなら。いずれの話でお答えになりますか。 | If a foreign envoy asked you this, my lord, which story would you tell?
かように問われたと、使者が申しておりまする。殿なら、いずれの話で。 | An envoy says that he was asked this. Which story would you choose, my lord?
[mondo.menzetsu.kodomo]
えいごでこう聞かれたら、どのおはなしする？ | If someone asked you this in English, which story would you tell?
いじんさんが、こうきいてたよ。おとのさまなら、どのおはなし？ | A man from abroad was asking this. Which story would you tell, my lord?
[mondo.menzetsu.nanban]
コノ質問ニハ、ドノ話デ、答エマスカ。 | Which story would you tell to answer this?
ワタシノ国デハ、コウ聞キマス。ドノ話ガ、合イマスカ。 | This is how we ask it in my country. Which story fits?
[mondo.kazu]
「{=0}」の、英語の一節です。抜けている数は。 | A line from “{=0}”. What is the missing number?
「{=0}」の英語です。ここに入る数、覚えていらっしゃいますか。 | This is from “{=0}”. Do you remember the number that goes here?
[mondo.kazu.samurai]
「{=0}」の一節にござる。抜けた数を、お答えくだされ。 | A line from “{=0}”, my lord. Please tell me the missing number.
「{=0}」の、この数。お忘れでは、ござりますまいな。 | The number here in “{=0}”. Surely you have not forgotten it, my lord?
[mondo.kazu.kodomo]
「{=0}」のえいごだよ。ここの数、いくつだ？ | It's from “{=0}”. What number goes here?
「{=0}」の、ここの数、おぼえてる？ | Do you remember the number here in “{=0}”?
[mondo.kazu.nanban]
「{=0}」ノ、英語デス。ココノ数字ハ、イクツデスカ。 | This is “{=0}” in English. What number belongs here?
「{=0}」ノ、英語デス。数字ガヒトツ、見エマセン。 | This is “{=0}” in English. One of the numbers is hidden.
[mondo.chikara]
「{=0}」は、どの力を示すお話ですか。 | Which strength does “{=0}” show?
「{=0}」で光っていたのは、どの力でしょう。 | Which of your strengths shines in “{=0}”?
[mondo.chikara.samurai]
「{=0}」が示すのは、いずれの力にござりますか。 | Which strength does “{=0}” show, my lord?
「{=0}」にて、ものを申したのは、いずれの力にござりましたか。 | Which of your strengths carried “{=0}”, my lord?
[mondo.chikara.kodomo]
「{=0}」は、どのちからのおはなし？ | Which strength is “{=0}” about?
「{=0}」では、どのちからを、つかったの？ | Which strength did you use in “{=0}”?
[mondo.chikara.nanban]
「{=0}」ハ、ドノ力ノ話デスカ。 | “{=0}” is a story about which strength?
「{=0}」ヲ聞クト、トノサマノ、ドンナ力ガ、ワカリマスカ。 | What strength of yours does “{=0}” tell me about, my lord?
[mondo.kakidashi]
「{=0}」を英語で語るときの、出だしは。 | When you tell “{=0}” in English, how does it begin?
「{=0}」を英語で。まず、何と言いますか。 | “{=0}”, in English. What do you say first?
[mondo.kakidashi.samurai]
「{=0}」を英語で語られる折、最初のひとことは。 | When you tell “{=0}” in English, what do you say first, my lord?
「{=0}」を英語にて。一の太刀は、いかに。 | “{=0}”, in English. How do you strike the first blow, my lord?
[mondo.kakidashi.kodomo]
「{=0}」を、えいごではなすとき、さいしょは、なんていうの？ | When you tell “{=0}” in English, what do you say first?
「{=0}」、えいごだと、どうやってはじまるの？ | How does “{=0}” start in English?
[mondo.kakidashi.nanban]
「{=0}」、英語ノ出ダシハ、ドレデスカ。 | How does “{=0}” begin in English?
「{=0}」ヲ、英語デ話シマス。最初ノ文ハ、ドレデスカ。 | You are telling “{=0}” in English. Which sentence comes first?
[mondo.shime]
「{=0}」の、締めのひとことは、どれでしたか。 | What was the closing line of “{=0}”?
「{=0}」は、最後に何と言って結ぶお話でしたか。 | What do you say to close “{=0}”?
[mondo.shime.man]
「{=0}」の、あの締めのひとこと。どれでしたっけ。 | That closing line of “{=0}”. Which one was it?
「{=0}」の、いちばん最後。びしっと決まる、あのひとことは。 | The very end of “{=0}”. What was that one line that nails it?
[mondo.shime.so]
「{=0}」は、どんなひとことで結ばれましたかな。 | And with what words did “{=0}” close?
[mondo.shime.samurai]
「{=0}」を、いかに結ばれましたか。 | How did you close “{=0}”, my lord?
「{=0}」の、とどめのひとことは、いずれにござりましたか。 | Which line deals the final blow in “{=0}”, my lord?
[mondo.shime.kodomo]
「{=0}」の、さいごのひとこと、おぼえてる？ | Do you remember the last line of “{=0}”?
「{=0}」って、さいごに、なんていうんだっけ？ | What do you say at the end of “{=0}”, again?
[mondo.shime.nanban]
「{=0}」、最後ノ言葉ハ、ドレデスカ。 | What are the last words of “{=0}”?
「{=0}」ハ、ドンナ言葉デ、終ワリマスカ。 | What words does “{=0}” end with?
[mondo.hoka]
「{=0}」で、ほかのやり方を選ばなかったのは、なぜですか。 | In “{=0}”, why didn't you choose another way?
「{=0}」には、べつの道もあったはずです。なぜ、そちらへ行かなかったのですか。 | There was another road in “{=0}”. Why didn't you take it?
[mondo.hoka.man]
「{=0}」で、ほかの手を選ばなかったのは、どうしてです？ | In “{=0}”, what made you pass up the other way?
「{=0}」で、べつの手も、あったんでしょう？　どうして、やめたんです。 | You had another option in “{=0}”, didn't you? Why did you drop it?
[mondo.hoka.samurai]
「{=0}」にて、ほかの策を捨てられたわけは。 | In “{=0}”, why did you set the other plan aside, my lord?
「{=0}」にて、退けられた策もござったはず。なにゆえに。 | There was another plan in “{=0}”, my lord. Why did you reject it?
[mondo.hoka.kodomo]
「{=0}」で、どうして、べつのやりかたにしなかったの？ | In “{=0}”, why didn't you do it another way?
「{=0}」で、ほかのやりかたも、あったんでしょ？　なんで、やめたの？ | You could have done it another way in “{=0}”, right? Why didn't you?
[mondo.hoka.nanban]
「{=0}」、ナゼ、別ノ方法ニ、シナカッタデスカ。 | In “{=0}”, why did you not take another way?
「{=0}」、ホカノ道モ、アリマシタネ。ナゼ、コチラデスカ。 | There was another way in “{=0}”. Why did you choose this one?
[mondo.jibun]
「{=0}」で、ご自身がなさったことは、どれですか。 | In “{=0}”, what did you do yourself?
「{=0}」の中で、ご自分の手でなさったのは、どこですか。 | In “{=0}”, which part was your own work?
[mondo.jibun.samurai]
「{=0}」にて、殿みずからなされたことは。 | In “{=0}”, what did you do with your own hands, my lord?
「{=0}」の手柄のうち、殿ご自身のものは、いずれにござりますか。 | Of all that was done in “{=0}”, which part was yours, my lord?
[mondo.jibun.kodomo]
「{=0}」で、おとのさまがしたのは、どれ？ | In “{=0}”, which part did you do yourself, my lord?
「{=0}」で、おとのさまが、ひとりでやったのって、どれ？ | Which part of “{=0}” did you do all by yourself, my lord?
[mondo.jibun.nanban]
「{=0}」、トノサマガ、自分デシタコトハ。 | In “{=0}”, what did you do yourself, my lord?
「{=0}」、ミンナノ仕事ト、トノサマノ仕事。トノサマノ仕事ハ、ドレデスカ。 | In “{=0}” there was everyone's work, and there was yours. Which was yours, my lord?
[mondo.akashi]
「{=0}」の、裏づけになる数字は、どれですか。 | Which numbers stand behind “{=0}”?
「{=0}」を信じてもらうには、どの数字を見せますか。 | Which numbers would you show to make people believe “{=0}”?
[mondo.akashi.samurai]
「{=0}」の裏づけ、数にてお示しくだされ。 | Please show me the numbers behind “{=0}”, my lord.
「{=0}」の証しとなる数は、いずれにござりましたか。 | Which numbers bear witness to “{=0}”, my lord?
[mondo.akashi.kodomo]
「{=0}」のしょうこの数、どーれだ。 | Guess which numbers prove “{=0}”!
「{=0}」って、ほんとう？　しょうこの数、みせて！ | Is “{=0}” really true? Show me the numbers!
[mondo.akashi.nanban]
「{=0}」ノ、証拠ノ数字ハ、ドレデスカ。 | Which numbers prove “{=0}”?
ワタシノ王様ハ、数字ガ好キデス。「{=0}」ナラ、ドレヲ見セマスカ。 | My king likes numbers. Which ones from “{=0}” would you show him?
[mondo.naosu]
「{=0}」を、もう一度なさるなら、何を変えますか。 | If you could do “{=0}” again, what would you change?
「{=0}」から学んで、次は、どこを変えますか。 | After “{=0}”, what would you do differently next time?
[mondo.naosu.samurai]
「{=0}」を、いま一度なさるなら、何を改められますか。 | If you did “{=0}” once more, what would you change, my lord?
「{=0}」より得られた教えは。次は、いかがなされますか。 | What did “{=0}” teach you, my lord? What would you do next time?
[mondo.naosu.kodomo]
「{=0}」を、もういっかいやるなら、なにをかえる？ | If you did “{=0}” again, what would you change?
「{=0}」みたいなことが、またあったら、つぎはどうする？ | If something like “{=0}” happened again, what would you do?
[mondo.naosu.nanban]
「{=0}」、モウ一度ヤルナラ、何ヲ変エマスカ。 | If you did “{=0}” one more time, what would you change?
「{=0}」、今ノトノサマナラ、ドコヲ変エマスカ。 | If you did “{=0}” today, my lord, where would you change it?
[mondo.okori]
「{=0}」は、どんなひとことで始まるお話でしたか。 | What is the opening line of “{=0}”?
「{=0}」は、まず、何と語りはじめるのでしたか。 | What do you say first when you tell “{=0}”?
[mondo.okori.samurai]
「{=0}」を、いかに切り出されましたか。 | How did you open “{=0}”, my lord?
「{=0}」の、口上のひとことめは、いかに。 | What are your first words in “{=0}”, my lord?
[mondo.okori.kodomo]
「{=0}」は、なんていって、はじまるの？ | How does “{=0}” start?
「{=0}」の、いちばんさいしょのことば、なあに？ | What are the very first words of “{=0}”?
[mondo.okori.nanban]
「{=0}」、始マリノ言葉ハ、ドレデスカ。 | What are the opening words of “{=0}”?
「{=0}」ヲ話ス時、最初ニ、何ト言イマスカ。 | When you tell “{=0}”, what do you say first?
[mondo.bamen]
「{=0}」は、どんな場面のお話でしたか。 | What was going on when “{=0}” began?
「{=0}」の、はじまりのころの様子は、どうでしたか。 | What were things like at the start of “{=0}”?
[mondo.bamen.man]
「{=0}」は、どういうときの話でしたっけ。 | “{=0}”... What was going on back then, again?
「{=0}」のころは、どんなあんばいだったんです？ | How were things around the time of “{=0}”?
[mondo.bamen.samurai]
「{=0}」の折、いかなるありさまにござりましたか。 | What was the situation in “{=0}”, my lord?
「{=0}」の幕開け、いかなる折にござりましたか。 | How did things stand when “{=0}” began, my lord?
[mondo.bamen.kodomo]
「{=0}」って、どんなときのおはなし？ | What was happening in “{=0}”?
「{=0}」のとき、なにがあったの？ | What was going on in “{=0}”?
[mondo.bamen.nanban]
「{=0}」、ドンナ場面デシタカ。 | What was the scene in “{=0}”?
「{=0}」、始マリノコロ、何ガ起キテイマシタカ。 | What was happening when “{=0}” began?
[mondo.tsuzuki]
「{=0}」の、英語の一節です。この次に来る文は。 | A line from “{=0}”. Which sentence comes next?
「{=0}」の英語です。このあと、どう続きますか。 | This is from “{=0}”. How does it go on?
[mondo.tsuzuki.samurai]
「{=0}」の一節にござる。この次は、何と語られましたか。 | A line from “{=0}”, my lord. What did you say next?
「{=0}」の、このあとを、お続けくだされ。 | Please carry on with “{=0}” from here, my lord.
[mondo.tsuzuki.kodomo]
「{=0}」のえいごだよ。このつぎは、なんていうの？ | It's from “{=0}”. What do you say next?
「{=0}」の、つづき、いえる？ | Can you say what comes next in “{=0}”?
[mondo.tsuzuki.nanban]
「{=0}」ノ、英語デス。コノ次ハ、ドレデスカ。 | This is “{=0}” in English. What comes next?
「{=0}」ノ、英語ノ文デス。続キヲ、教エテクダサイ。 | A line of “{=0}” in English. Please tell me how it goes on.
[mondo.ana]
「{=0}」の、英語の一節です。抜けている言葉は。 | A line from “{=0}”. Which word is missing?
「{=0}」の英語です。ひとこと、どこかへ行ってしまいました。 | This is from “{=0}”. One word has gone missing.
[mondo.ana.samurai]
「{=0}」の一節にござる。抜けた言葉を、お答えくだされ。 | A line from “{=0}”, my lord. Please tell me the missing word.
「{=0}」に、ひとつ穴がござる。お埋めくだされ。 | There is a hole in “{=0}”, my lord. Please fill it.
[mondo.ana.kodomo]
「{=0}」のえいごだよ。ここに、なんてはいる？ | It's from “{=0}”. What goes here?
「{=0}」の、ここ、あいちゃった。なんてことば？ | There's a gap in “{=0}”. What word was it?
[mondo.ana.nanban]
「{=0}」ノ、英語デス。ココノ言葉ハ、ドレデスカ。 | This is “{=0}” in English. What word belongs here?
「{=0}」ノ、英語ノ文デス。言葉ガヒトツ、逃ゲマシタ。 | A line of “{=0}” in English. One word has run away.
[mondo.hit]
そう、それです。よく覚えておいでですね。 | Yes, that's it. What a memory you have!
ご名答。胸のつかえが取れました。 | Exactly right. Now I can rest easy.
ああ、そうでした。聞いてよかった。 | Oh, that's right. I'm glad I asked.
間違いありません。わたしも、もう忘れません。 | No doubt about it. Now I won't forget it, either.
その通りです。お声に、迷いがございませんでした。 | That's right. There was no doubt in your voice.
ええ、ええ。すらすらと出てまいりますね。 | Yes, yes. It comes to you so easily.
[mondo.hit.man]
当たり！　さすがはお殿さまだ。 | Right! That's our lord for you.
それそれ。のどまで出かかってたんですよ。 | That's the one! It was on the tip of my tongue.
お見事。今夜は、いい酒が飲めそうだ。 | Well done! My sake will taste good tonight.
そうこなくっちゃ。町のみんなに話してやろう。 | That's the spirit! I'm going to tell everyone in town.
おっ、早い！　こっちが答えを思い出す前に、言われちまった。 | Whoa, that was fast! You got there before I did.
大当たりだ。ぐうの音も出ませんや。 | Bull's-eye. I've got nothing left to say.
[mondo.hit.samurai]
お見事にござりまする。 | Splendid, my lord.
寸分たがわず。恐れ入りました。 | Exact in every detail. I am humbled, my lord.
さすがは殿。よどみがござりませぬ。 | As I would expect, my lord. Not a moment's doubt.
一点の曇りもなき、お答えにござりました。 | An answer without a single cloud, my lord.
見事な一本にござる。 | A clean hit, my lord.
[mondo.hit.so]
結構、結構。よく心に刻まれておいでですな。 | Good, good. You carry it in your heart.
その通り。覚えているとは、大事にしているということです。 | Just so. What we remember is what we hold dear.
淀みなし。水の流れるような、お答えでした。 | No hesitation at all. Your answer flowed like water.
[mondo.hit.kuge]
まあ、すらすらと。みごとなこと。 | My, how easily it came to you. Wonderful.
ほほ、これは、まいりました。 | Ho ho, you win this one.
[mondo.hit.kodomo]
あったりー！　すごーい！ | You got it! Wow!
せいかい！　おとのさま、ものしり！ | Right! You know everything, my lord!
わあ、あたり！　つぎは、もっとむずかしいの出すよ。 | Wow, you got it! I'll make the next one harder.
えーっ、なんでわかったの？　すごいすごい！ | What? How did you know? Amazing!
あたりあたり！　おとのさまの、かちー！ | Yes, yes! You win, my lord!
[mondo.hit.nanban]
ソノトオリ！　スバラシイ記憶デス。 | That's right! You have a wonderful memory.
ブラボー！　ワタシモ、覚エマシタ。 | Bravo! Now I have learned it, too.
[mondo.miss]
おしい。正しくは、こうでした。 | So close. This is how it goes.
忘れることもあります。いま思い出せば、十分です。 | Everybody forgets. It's enough to remember it now.
では、いっしょに思い出しましょう。 | Then let's remember it together.
ほんのすこし、ちがいました。こちらです。 | Just a little off. It's this one.
迷うのは、似たお話をたくさんお持ちだからですよ。 | You hesitate because you have so many good stories to choose from.
[mondo.miss.man]
おっと、惜しい！　答えは、こいつです。 | Oh, so close! Here's the answer.
なあに、いま覚えりゃいいんです。 | Never mind. You can learn it right now.
ありゃ、ひっかかりましたね。まぎらわしいんだ、これが。 | Aha, it got you. It's a tricky one.
惜しいなあ。次は、きっと当たりますよ。 | So near. You'll get it next time, I'm sure.
[mondo.miss.samurai]
惜しゅうござる。正しくは、かように。 | Very close, my lord. It goes like this.
なんの、これにて万全。次は、間違いありますまい。 | No matter, my lord. Now you are ready for the next time.
弘法にも筆の誤り。正しくは、こちらにござる。 | Even a master's brush slips, my lord. This is the right one.
[mondo.miss.so]
忘れるは、覚えるの始まり。答えは、こちらです。 | To forget is where remembering begins. Here is the answer.
回り道も、道のうち。答えは、こちらでございます。 | A detour is part of the road, too. The answer is here.
[mondo.miss.kuge]
おしいこと。答えは、こちらです。 | Such a near miss. This is the answer.
おや、するりと逃げましたな。こちらでございます。 | Oh, it slipped away from you. It is this one.
[mondo.miss.kodomo]
ざんねーん！　こたえは、これ！ | Too bad! This is the answer!
だいじょうぶ、あとで、もういっかい出してあげる！ | Don't worry, I'll ask you again later!
ちがうよー。こっちだよ！ | Nope. It's this one!
あー、おしい！　もうちょっとだったのに！ | Oh, so close! You almost had it!
[mondo.miss.nanban]
オシイ！　答エハ、コレデス。 | So close! This is the answer.
チョット、チガイマス。コチラデス。 | Not quite. It is this one.
[mondo.wasure]
では、お教えします。こうでしたよ。 | Then let me tell you. It goes like this.
忘れるのも、稽古のうちです。こうでしたよ。 | Forgetting is part of practice, too. It went like this.
[mondo.wasure.man]
なら、お教えしましょう。こうでしたよ。 | Then I'll tell you. It went like this.
いいんですよ、そのために聞いてるんで。ほら、こう。 | Don't you worry, that's what I'm asking for. Here, it's this.
[mondo.wasure.samurai]
では、それがしから申し上げまする。 | Then allow me to tell you, my lord.
ご案じなさいますな。こうでござった。 | Do not trouble yourself, my lord. It went like this.
[mondo.wasure.kodomo]
じゃあ、おしえてあげる！ | Then I'll tell you!
こっちは、ちゃんとおぼえてるよ。これ！ | I remember it! It's this one!
[mondo.wasure.nanban]
デハ、教エマス。 | Then I will tell you.
ダイジョウブ。イッショニ、読ミマショウ。 | It is all right. Let us read it together.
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
聞きたいことは、みんな聞いてしまいました。続きは、また明日。 | I've asked everything I wanted to. More tomorrow!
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
  okori: { by: ['woman', 'kodomo', 'musume', 'hime', 'kuge'], step: 0 }, bamen: { by: ['man', 'samurai', 'so', 'woman'], step: 0 }, tsuzuki: { by: ['nanban', 'min', 'joseon', 'samurai'], step: 2 }, ...Object.fromEntries(['open', 'st', 'action', 'result'].map(p => ['ana.' + p, { by: ['nanban', 'min', 'joseon', 'kuge'], step: 1 }])),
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
    : [.5, 2, 1.5, .75, 3, .25].map(f => Math.round(v * f / g) * g).filter(n => n > 0 && Math.abs(n - v) > g / 2 && !(unit === '%' && v <= 100 && n > 100) && (digits || n < 100) && (n !== 1 || sign || unit)); /* one hours is no answer */
  return [...new Set(L.map(n => { const s = digits ? sign + (digits.includes(',') || n >= 1e4 && v < 1e4 ? n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : n.toFixed(dec)) + unit : castleInWords(n); return /^[A-Z]/.test(all) ? s[0].toUpperCase() + s.slice(1) : s; }))];
}
/** every number of a story that can be asked for: the sentence, where the number stands in it, and what else it might have been. The results come first */
function castleNumbers(s) {
  const p = s.script || {}, out = []; for (const line of [p.result, (s.probes || {}).data, p.action, p.st, p.open].flatMap(castleSentences)) {
    if (line.length > 220 || CASTLE_JA.test(line)) continue; for (const m of line.matchAll(CASTLE_NUMBER)) { const near = castleNear(m), rest = line.slice(0, m.index) + ' ' + line.slice(m.index + m[0].length); if (near.length > 1 && !castleBare(rest).includes(castleBare(m[0]))) out.push({ line, at: m.index, t: m[0], near }); }
  } return out;
}

/** The same sentence with another number in it: nobody can tell from the title of the story which of them is right. A day, an hour or a place in a row is left alone */
function castleTwist(text) { const t = castleTidy(text); for (const m of t.matchAll(CASTLE_NUMBER)) { const end = m.index + m[0].length; if (/^(月|日(?!間)|時(?!間)|年(?!間)|号|番|位|階|世紀)/.test(t.slice(end))) continue; const L = castleNear(m); if (L.length > 1) return L.map(n => t.slice(0, m.index) + n + t.slice(end)); } return []; }

/** English words that any sentence could have: to leave one of them out asks for nothing */
const CASTLE_COMMON = new Set(('about above after again against almost along already also although always among another anything around away back because become before began behind being below better between both came come comes coming could does doing done down during each early either else enough even every everybody everyone everything first followed found from full gave give given goes going gone good have having here herself himself however inside instead into itself just keep kept knew know known large later least less like little long longer look looked made make makes making many maybe might more most much must myself need needed never next nobody nothing often once only other others ourselves outside over people perhaps quite rather really right said same second seemed seven several should show simple simply since small some somebody someone something sometimes soon still such take taken than that their theirs them themselves then there these they thing things think this those though three through time together told took turned under until upon used using very want wanted well went were what whatever when where which while whole whom whose will with within without would wrote yesterday your yours yourself yourselves percent neither half hundred thousand million eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety third fourth fifth sixth seventh eighth ninth tenth fiftieth').split(' '));
/** the end of a word, so that what stands beside it in the choices is of its kind */
const castleTail = w => /ing$/.test(w) ? 'ing' : /ed$/.test(w) ? 'ed' : /ly$/.test(w) ? 'ly' : /(tion|sion|ment|ness|ity|ance|ence)s?$/.test(w) ? 'tion' : /[^s]s$/.test(w) ? 's' : '';
const castleWordsOf = t => [...new Set((String(t || '').match(/(?<![\w'’-])[a-z]{5,}(?![\w'’-])/g) || []))].filter(w => !CASTLE_COMMON.has(w)), castleScript = s => Object.values(s.script || {}).filter(t => typeof t === 'string').join(' ');
/** the sentences of a part of the script that can be read at a glance */
const castleLinesIn = (s, part) => castleSentences((s.script || {})[part]).filter(t => t.length > 24 && t.length <= 200 && !CASTLE_JA.test(t));
const castleFirst = (s, part, n = 1) => castleLinesIn(s, part).slice(0, n).join(' ');
/** What stands beside a word says what kind of word it is: after "a" comes a thing, after "to" something one does. Every long word of a script with its two neighbours, as letters */
const castleSide = w => !w ? '.' : /^(a|an|the|my|our|your|his|her|its|their|this|that|these|those|each|every|no|another)$/.test(w) ? 'd' : w === 'to' ? 't' : /^(in|on|of|for|with|at|by|from|into|about|after|before|over|under|without|through|between|until|against|across)$/.test(w) ? 'i' : /^(i|we|he|she|they|it|you)$/.test(w) ? 'p' : /^(was|were|is|are|am|be|been|being|had|have|has|did|do|does|could|would|should|can|will|may|might|must|not)$/.test(w) ? 'v' : /^(and|or|but|so|because|when|while|if|which|who|as|than|where)$/.test(w) ? 'c' : 'w';
const castleSlotKept = new Map();
function castleSlots(text) { let S = castleSlotKept.get(text); if (S) return S; S = new Map(); const T = (String(text).match(/[A-Za-z][\w'’-]*|[.,;:!?—–()"“”]/g) || []).map(t => /^[A-Za-z]/.test(t) ? t : ''); T.forEach((w, i) => { if (!/^[a-z]{5,}$/.test(w) || CASTLE_COMMON.has(w)) return; const at = castleSide((T[i - 1] || '').toLowerCase()) + castleSide((T[i + 1] || '').toLowerCase()); (S.get(w) || S.set(w, new Set()).get(w)).add(at); }); if (castleSlotKept.size > 200) castleSlotKept.clear(); castleSlotKept.set(text, S); return S; }
/** one word of every sentence in a part of a script: the longest that says something, and that stands there only once */
const castleGaps = (s, part) => castleLinesIn(s, part).flatMap(line => { const w = castleWordsOf(line).filter(t => castleBare(line).split(t).length === 2).sort((a, b) => b.length - a.length)[0]; return w ? [{ line, t: w, at: line.search(new RegExp(`(?<![\\w'’-])${w}(?![\\w'’-])`)) }] : []; });

/** the four that go deeper: where the answer stands in a story (probes), and what it is called at the writing desk (js/41) */
const CASTLE_FUKA = { jibun: ['iLine', '自分の受け持ち'], hoka: ['tradeoff', '選ばなかった道'], akashi: ['data', '数の出どころ'], naosu: ['diff', 'いまなら変えること'] };
/** What is asked, by kind. Of ana there is one for each part of the script: ana.open, ana.st and so on. of(f): a line of every other story, mixed. n: how often this has been asked, so that a story with three numbers is not asked for the same one every time. right and wrong are the answers (as: what a line of the same story is really from), cue is what one has to look at, more is what one hears afterwards, say is read aloud then. by: the answers stand in this order, not mixed.
 *  lv: how often in a row it has been known. A line of another story can be told from the title alone, so whoever has known it once chooses among lines of this very story, or between its numbers; and from the second time on it is asked in English */
const CASTLE_TOI_MAKE = {
  kikkake: (s, { of, lv }) => { const cue = lv > 1 && castleFirst(s, 'st', 2) || castleTidy(s.context || s.hook); return cue ? { cue, right: s.title, wrong: of(o => o.title), more: s.metric } : null; },
  kekka: (s, { of, mix, lv }) => { const en = castleFirst(s, 'result'), E = lv > 1 && en, right = E || s.metric; return { right, wrong: [...(lv ? mix(castleTwist(right).map(t => ({ t }))) : []), ...of(o => E ? castleFirst(o, 'result') : o.metric)], more: E ? s.metric : lv && en || s.hook, say: lv ? en : '' }; },
  tejun: (s, { of, mix, n, lv }) => {
    const E = lv > 1 ? castleLinesIn(s, 'action') : [], en = E.length > 2, B = en ? E : (s.beats || []).map(castleTidy).filter(Boolean), i = n % Math.max(1, B.length), own = mix(B.filter((b, k) => k !== i && k !== i - 1).map(t => ({ t, of: s.title }))).slice(0, lv ? 3 : 2);
    return { ask: i ? 'tsugi' : 'hajime', cue: i ? B[i - 1] : '', right: B[i], wrong: [...own, ...mix([0, 1, 2].flatMap(k => of(o => en ? castleLinesIn(o, 'action')[k] : (o.beats || [])[k])))], list: en ? null : B, say: en ? (i ? B[i - 1] + ' ' : '') + B[i] : '' };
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
  kakidashi: (s, { of, mix, lv }) => { const lead = o => castleSentences((o.script || {}).open || ((o.lps || [])[0] || {}).leadEn)[0], own = lv ? mix([['st', '場面'], ['action', 'したこと'], ['result', '結果']].map(([p, as]) => ({ t: castleFirst(s, p), of: s.title, as })).filter(q => q.t && q.t !== lead(s))) : []; return { right: lead(s), wrong: [...own, ...of(lead)], more: s.hook, say: lead(s) }; },
  shime: (s, { of, mix, lv }) => { const end = o => castleTidy(((o.lps || [])[0] || {}).closeEn), E = lv > 1 && !CASTLE_JA.test(end(s)) && end(s), own = E ? mix(castleLinesIn(s, 'result').filter(t => !castleBare(t).includes(castleBare(E))).map(t => ({ t, of: s.title, as: '結果' }))).slice(0, 2) : []; return { right: E || s.close, wrong: [...own, ...of(o => E ? end(o) : o.close)], more: E ? s.close : end(s) === castleTidy(s.close) ? '' : end(s), say: end(s) }; },
  okori: (s, { of, mix, lv }) => lv > 1 ? CASTLE_TOI_MAKE.kakidashi(s, { of, mix, lv }) : { right: s.hook, wrong: [...(lv ? mix(castleTwist(s.hook).map(t => ({ t }))) : []), ...of(o => o.hook)], more: s.context },
  bamen: (s, { of, mix, lv }) => { const en = castleFirst(s, 'st'), E = lv > 1 && en, right = E || s.context; return { right, wrong: [...(lv ? mix(castleTwist(right).map(t => ({ t }))) : []), ...of(o => E ? castleFirst(o, 'st') : o.context)], more: E ? s.context : lv && en || (s.beats || [])[0], say: lv ? en : '' }; },
  tsuzuki: (s, { D, mix, n, lv }) => {
    const L = ['open', 'st', 'action', 'result'].flatMap(p => castleLinesIn(s, p)), i = L.length > 3 ? (n + 1) % (L.length - 1) : -1; if (i < 0) return null;
    return { cue: L[i], right: L[i + 1], wrong: [...mix(L.filter((t, k) => Math.abs(k - i) > 1).map(t => ({ t, of: s.title }))).slice(0, lv ? 3 : 1), ...mix(D.stories.filter(o => o !== s).flatMap(o => castleLinesIn(o, 'action').slice(0, 3).map(t => ({ t, of: o.title }))))], say: L[i] + ' ' + L[i + 1] };
  },
  ana: (s, { D, mix, n, part }) => {
    const G = castleGaps(s, part), L = part === 'open' && G.length > 1 ? G.slice(1) : G /* the first sentence is asked for as a whole */, q = L[n % Math.max(1, L.length)]; if (!q) return null; const text = castleScript(s), own = new Set(castleWordsOf(text)), at = [...(castleSlots(text).get(q.t) || [])], W = new Map(); for (const o of D.stories) if (o !== s) for (const [t, S] of castleSlots(castleScript(o))) if (!own.has(t)) { const e = W.get(t); if (e) for (const k of S) e.S.add(k); else W.set(t, { t, of: o.title, S: new Set(S) }); }
    const like = (S, i) => at.some(a => [...S].some(b => a[i] === b[i])), near = ({ t, S }) => (like(S, 0) ? 0 : 6) + (like(S, 1) ? 0 : 3) + (castleTail(t) === castleTail(q.t) ? 0 : 4) + Math.min(3, Math.abs(t.length - q.t.length)); return { cue: q.line, gap: [q.at, q.t.length], right: q.t, wrong: mix([...W.values()]).sort((a, b) => near(a) - near(b)).map(({ t, of }) => ({ t, of })), full: q.line, say: q.line };
  },
  ...Object.fromEntries(Object.entries(CASTLE_FUKA).map(([k, [part]]) => [k, (s, { of, mix, lv }) => { const P = s.probes || {}, t = castleTidy(P[part]); return { right: t, wrong: [...(lv ? mix(Object.entries(CASTLE_FUKA).filter(([q]) => q !== k).map(([, [p, as]]) => ({ t: castleTidy(P[p]), of: s.title, as }))) : []), ...of(o => (o.probes || {})[part])], say: CASTLE_JA.test(t) ? '' : t }; }]))
};
/** the stories, the questions of an interview and the strengths there are */
function castleToiData() {
  const S = (Array.isArray(state.stories) ? state.stories : []).filter(s => s && s.id && castleTidy(s.title)), P = (typeof BLIND_PROMPTS !== 'undefined' && Array.isArray(BLIND_PROMPTS) ? BLIND_PROMPTS : []).filter(p => p && p.q && p.lead); return { stories: S, prompts: P, lps: typeof LP_ORDER !== 'undefined' ? LP_ORDER : [...new Set(S.flatMap(s => (s.lps || []).map(l => l.lp)))] };
}
/** One question: { key, id, title, kind, opts: [{ t, of }], right, … }, or null when the story does not have what it takes. Exactly one of the answers is right, and no two are the same. salt: another order and other wrong answers; lv: how often in a row it has been known. What a story does not have for that is asked as it was the first time */
function castleToiMake(s, kind, D = castleToiData(), n = 0, salt = '', lv = 0) { return castleToiMade(s, kind, D, n, salt, lv) || (lv ? castleToiMade(s, kind, D, n, salt, 0) : null); }
function castleToiMade(s, kind, D, n, salt, lv) {
  const [ask, part = ''] = kind.split('.'), mix = L => L.map((o, i) => [castleHash(kind + s.id + salt + ':' + i + o.t), o]).sort((a, b) => a[0] - b[0]).map(q => q[1]), of = f => mix(D.stories.filter(o => o !== s).map(o => ({ t: castleTidy(f(o)), of: o.title }))), { right: r, wrong = [], ...q } = CASTLE_TOI_MAKE[ask](s, { D, n, of, mix, part, lv }) || {}, right = castleTidy(r); if (!right) return null;
  const seen = new Set([castleBare(right)]), W = []; for (const o of wrong) { const b = castleBare(o.t); if (!b || seen.has(b)) continue; seen.add(b); W.push(o); if (W.length === CASTLE_TOI.picks - 1) break; } if (W.length < 2) return null;
  const all = [{ t: right, ok: 1 }, ...W], opts = q.by ? all.sort((a, b) => q.by(a.t) - q.by(b.t)) : mix(all); return { ask, ...q, key: s.id + '|' + kind, id: s.id, title: s.title, kind, n, lv, opts, right: opts.findIndex(o => o.ok) };
}
/** which of its questions a card brings now, and how hard: another one on the next day, and a harder one the better it is known */
function castleToiTurn(ct, key) { const c = castleToiCard(ct, key); return c ? { n: c.box + (c.day % 2), lv: c.box } : { n: 0, lv: 0 }; }
/** Every question there is, one of each kind for each story that has what it takes. Whether a story has it hangs on the other stories as well, so all of them are looked at again when one of them has changed: that is seen from the words themselves, every few seconds */
const castleToiKept = { of: null, at: 0, sign: '', L: [] };
function castleToiAll() {
  const C = castleToiKept, now = Date.now(); if (C.of === state.stories && now - C.at < 4000) return C.L; const D = castleToiData(), sign = castleToiSign(D); C.at = now; if (C.sign === sign) { C.of = state.stories; return C.L; } C.of = state.stories; C.sign = sign; return C.L = D.stories.flatMap(s => Object.keys(CASTLE_TOI_KINDS).filter(k => castleToiMake(s, k, D)).map(k => ({ key: s.id + '|' + k, id: s.id, kind: k })));
}
/** everything a question can be made of */
const castleToiSign = D => D.prompts.length + '|' + D.stories.map(s => [s.id, s.title, s.metric, s.hook, s.context, s.close, s.beats, s.lps, s.probes, s.script, s.scriptLpMap].map(v => typeof v === 'string' ? v : JSON.stringify(v)).join('\u0001')).join('\u0002');
/** Which one to put now: first what was missed a moment ago, then what is due, then what is new, then what would be due later. Every third time a new one goes before those that are due, or after a few days one would only ever be asked the same. by: the kind of person who asks. only: about this one story, and then also what has been answered today. asked: the keys of the last ones */
function castleToiNext(ct, { by = '', only = '', asked = [] } = {}) {
  const today = castleDayNo(), last = asked.slice(-3), [id0, kind0] = (asked.at(-1) || '|').split('|'), kinds = asked.slice(-2).map(k => k.split('|')[1]); let best = null, low = 1e9;
  for (const c of castleToiAll()) {
    if (only && c.id !== only || last.includes(c.key)) continue; const s = castleToiState(ct, c.key, today), k = castleToiCard(ct, c.key), rank = s === 'due' ? k.day === today ? 0 : 1 : s === 'new' ? ct.answers % 3 === 2 ? .5 : 2 : s === 'early' ? 3 : only && !asked.includes(c.key) ? 4 : -1; if (rank < 0) continue;
    const q = CASTLE_TOI_KINDS[c.kind], v = rank * 1000 + (!only && c.id === id0 ? 350 : 0) + (kinds.includes(c.kind) ? 300 : 0) + (only || q.by.includes(by) ? 0 : 150) + q.step * (only ? 160 : 60) + castleHash(c.key + ct.answers + kind0) * 80; if (v < low) { low = v; best = { ...c, state: s }; }
  } return best;
}
/** the marks on the way to the next point of fame */
const castleToiMarks = n => castleShirushi(n, CASTLE_TOI.every, CASTLE_TOI.every + '問のうち' + n + '問');
/** how well a story is known, from 0 to 1, and how many of its questions wait for an answer today */
function castleToiOf(ct, id) { const today = castleDayNo(), L = castleToiAll().filter(c => c.id === id), sum = L.reduce((a, c) => a + ((castleToiCard(ct, c.key) || {}).box || 0), 0), waits = L.filter(c => /new|due/.test(castleToiState(ct, c.key, today))), next = Math.min(...L.map(c => { const k = castleToiCard(ct, c.key); return k ? k.day + CASTLE_TOI.wait[k.box] - today : 0; })); return { n: L.length, known: L.length ? sum / (L.length * (CASTLE_TOI.wait.length - 1)) : 0, waits: waits.length, fresh: L.every(c => !castleToiCard(ct, c.key)), next }; }

// ==================== FACE TO FACE ====================
const castleToiSaid = (who, key, title, salt = '') => { const L = castleSaid(who, key), mum = title ? L : L.filter(t => !t.includes('{=0}')); return castleUnheard(mum.length ? mum : L, castleHash(who.id + key + salt), who.id + key + salt).replace('{=0}', () => title || ''); };
/** the topic in a conversation, with what a right answer brings. Null when there is nothing left to ask today */
function castleToiTopic(who) { const V = castleView, ct = ensureCastleTownState(), c = castleToiNext(ct, { by: who.kind, asked: V.toi.asked }); return c && ['toi', '問答をする　金 +' + castleToiGold(ct, c.key)]; }
/** somebody in the street wants to ask something: now and then, and only while a question is due */
function castleToiCall(p, salt) {
  const V = castleView; if (!V.world || !V.world.walk || p.pet || p.act || p.mute) return null; const who = castleWho(p); if (castleRapt(who) || castleHash((p.hid || p.seed) + 'toi' + salt) > (ensureCastleTownState().answers ? .4 : .75)) return null; const ct = ensureCastleTownState(), c = castleToiNext(ct, { by: who.kind, asked: V.toi.asked }), s = c && /new|due/.test(c.state) && state.stories.find(q => q && q.id === c.id); return s ? { who: who.known ? who.name : who.rank, line: castleToiSaid(who, 'mondo.yobi', /^(kikkake|menzetsu)$/.test(c.kind) ? '' /* which story it is, is the question */ : castleShort(s.title, 30), salt), toi: 1 } : null;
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
  const s = c && D.stories.find(q => q.id === c.id), { n, lv } = c && (M.missed ||= {})[c.key] || castleToiTurn(ct, c ? c.key : ''), q = T.toi = s ? castleToiMake(s, c.kind, D, n, String(performance.now()), lv) : null; /* what was missed comes back as it was */ if (!q) { castleChat(castleToiSaid(T.who, 'mondo.all', '', ct.steps), castleTopics()); return; }
  M.asked = M.asked.concat(q.key).slice(-60); const e = escapeHtml, cue = !q.cue ? '' : q.gap ? castleToiText(e(q.cue.slice(0, q.gap[0])) + '<u class="ct-ana"></u>' + e(q.cue.slice(q.gap[0] + q.gap[1])), 'is-cue') : castleToiText(e(q.cue), 'is-cue');
  castleChat(castleToiSaid(T.who, 'mondo.' + q.ask, q.title, ct.answers), [...q.opts.map((o, i) => ['kotae:' + i, castleShort(o.t), CASTLE_JA.test(o.t) ? 'is-fumi' : 'is-fumi is-en']), ['kotae:-1', '忘れた', 'is-wasure']], cue); if (q.kind === 'menzetsu') castleSpeakEnglish(q.cue, T.q.m, T.q.seed);
}
/** one of the answers was chosen, or none was remembered */
function castleToiAnswer(i) {
  const V = castleView, T = V.talk, ct = ensureCastleTownState(), q = T.toi, hit = i === q.right, now = castleToiState(ct, q.key), r = castleToiKeep(ct, q.key, hit); { const L = V.toi.missed ||= {}; if (hit) delete L[q.key]; else L[q.key] = { n: q.n, lv: q.lv }; } castleKnow(ct, T.who, hit ? .15 : .05); T.ask = { id: q.ask_ || '', q: '', lp: '', storyId: q.id, title: q.title }; T.toi = null; T.asked = 1;
  castleSave(); if (hit) castlePlaySound('suzu'); if (r.fame) { castlePlaySound('kassai', { soft: 1 }); castleUkuHere('名声 +1', 'gain'); } castleChat(castleToiSaid(T.who, hit ? 'mondo.hit' : i < 0 ? 'mondo.wasure' : 'mondo.miss', '', q.key + ct.answers), [['toi', '次の問い', 'is-main'], ['kataru', 'この話を、いま語る'], ['top', 'ほかの話をする'], ['bye', '失礼する']], castleToiHtml(ct, q, i, r, now)); renderCastleHud(); if (q.say) castleSpeakEnglish(q.say, 'p_tono', .3);
}
/** the answer, what belongs to it, and how far it is to the next point of fame */
function castleToiHtml(ct, q, i, r, state0) {
  const e = escapeHtml, hit = i === q.right, a = q.opts[q.right], b = q.opts[i], n = ct.answers % CASTLE_TOI.every, big = t => t.length <= (CASTLE_JA.test(t) ? 26 : 44) ? 'is-dai' : '', L = [];
  if (q.full) L.push(castleToiText(e(q.full.slice(0, q.gap[0])) + `<b>${e(a.t)}</b>` + e(q.full.slice(q.gap[0] + q.gap[1])), 'is-kotae')); else if (q.list) L.push(`<ol class="ct-toi-list" data-raw>${q.list.map(t => `<li${t === a.t ? ' class="is-now"' : ''}>${e(t)}</li>`).join('')}</ol>`); else L.push(castleToiText(e(a.t), 'is-kotae ' + big(a.t)));
  const road = castleView.michi && !castleView.michi.over; if (q.kind !== 'kikkake' && q.kind !== 'menzetsu' && !hit && b && (b.as || b.of && b.of !== q.title)) L.push(`<p class="ct-toi-note">${e(b.as ? '選んだのは、この話の「' + b.as + '」' : '選んだのは、「' + b.of + '」の答え')}</p>`); const more = castleLang() === 'en' && q.moreEn || q.more; if (more && (hit && !road || q.kind === 'chikara' || q.kind === 'shime')) L.push(castleToiText(e(more), 'is-more')); if (q.moreEn && castleLang() === 'both') L.push(castleToiText(e(q.moreEn), 'is-more')); if (!hit && !road) L.push(castleToiSuji(q)); /* on the road the rest of the story is what one is still looking for */
  const pay = hit ? `<span class="ct-got"><i>${r.gold ? '金 +' + r.gold : '今日は、もう答えた問い'}</i>${r.fame ? '<i>名声 +1</i>' : ''}</span>` : state0 ? '<small>少しあとに、もう一度出る</small>' : '';
  return `<div class="ct-kotae${hit ? ' is-hit' : ''}"><small class="ct-toi-mark">${hit ? '正解' : 'こたえ'}</small>${L.join('')}</div><div class="ct-toi-foot">${pay}${castleView.michi ? r.fame ? '<small>名声が上がった</small>' : '' : castleToiMarks(r.fame ? CASTLE_TOI.every : n) + `<small>${r.fame ? '名声が上がった' : '名声まで、あと' + (CASTLE_TOI.every - n) + '問'}</small>`}</div>`;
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
