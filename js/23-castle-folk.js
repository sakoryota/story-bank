// Module 23: Who lives in the castle town. Names, trades and what each of them has to say, written side by side as "Japanese | English" so nobody ever speaks a line the reader cannot follow.

/** trade → [the name of the one who keeps the best-known house of that trade, the interview theme they care about, the trade, what they are there] */
const CASTLE_CAST = {
  gofuku: ['お絹', 'Customer Obsession', '呉服', 'おかみ'], gofuku_o: ['宗右衛門', 'Customer Obsession', '大呉服店', '主人'], ezoshi: ['蔦吉', 'Learn and Be Curious', '絵草紙', '版元'], kusuri: ['道庵', 'Dive Deep', '薬種', '薬師'], katana: ['兼光', 'Insist on the Highest Standards', '刀剣', '研ぎ師'], kashi: ['お福', 'Earn Trust', '菓子', 'おかみ'],
  cha: ['宗円', 'Are Right, A Lot', '茶', '主人'], kome: ['俵兵衛', 'Deliver Results', '米', '主人'], sake: ['お銚', 'Customer Obsession', '酒', 'おかみ'], ryogae: ['銭之助', 'Are Right, A Lot', '両替', '主人'], yaki: ['藍之丞', 'Invent and Simplify', '焼き物', '主人'], kasa: ['浪右衛門', 'Frugality', '傘張り', '浪人'],
  oke: ['丸太郎', 'Invent and Simplify', '桶', '職人'], niuri: ['お末', 'Bias for Action', '煮売屋', 'おかみ'], nagaya: ['仁助', 'Frugality', '長屋', '住人'], yado: ['お澄', 'Earn Trust', '旅籠', '女将'], sakagura: ['杜の作', 'Deliver Results', '酒蔵', '杜氏'], kaji: ['源蔵', 'Insist on the Highest Standards', '鉄砲鍛冶', '親方'],
  shibai: ['千両屋文六', 'Think Big', '芝居小屋', '座元'], yuya: ['おせん', "Strive to Be Earth's Best Employer", '湯屋', '番台'], dojo: ['榊一心斎', 'Hire and Develop the Best', '道場', '師範'], tera: ['円順', 'Success and Scale Bring Broad Responsibility', '寺', '住職'], jinja: ['守彦', 'Ownership', '社', '宮司'], kuri: ['了海', 'Learn and Be Curious', '庫裏', '学僧'],
  buke: ['早川主水', 'Have Backbone; Disagree and Commit', '武家屋敷', '当主'], minka: ['庄左衛門', 'Ownership', '農家', '庄屋'], kura: ['蔵之助', 'Dive Deep', '蔵', '蔵番'], bansho: ['大森十兵衛', 'Ownership', '番所', '与力'], umaya: ['弥助', 'Bias for Action', '厩', '馬方'], chashitsu: ['宗寂', 'Are Right, A Lot', '茶室', '茶人'],
  nanbanji: ['マテウス', 'Learn and Be Curious', '南蛮寺', 'パードレ'], shokan: ['ルイス', 'Think Big', '南蛮商館', 'カピタン'], tang: ['陳士元', 'Customer Obsession', '唐物', '大人'], hanok: ['李夢窓', 'Learn and Be Curious', '高麗館', '学士'], ohiroma: ['青山内膳', 'Have Backbone; Disagree and Commit', '御殿', '家老'], shoin: ['青山内膳', 'Have Backbone; Disagree and Commit', '御殿', '家老'],
  houzou: ['勘定小平太', 'Frugality', '御金蔵', '勘定方'], tenshu: ['矢島鉄之介', 'Dive Deep', '天守', '組頭'], yagura: ['小源太', 'Think Big', '天守のてっぺん', '物見'], kuge: ['雲居の少将', 'Earn Trust', '公家屋敷', '公家'], toba: ['お竜', 'Bias for Action', '賭場', '壺振り'], tonya: ['大黒屋徳兵衛', 'Deliver Results', '廻船問屋', '主人'],
  maki: ['駒吉', 'Hire and Develop the Best', '牧', '牧の親方'], sendo: ['浜五郎', 'Deliver Results', '御座船', '船頭'], ame: ['飴六', 'Customer Obsession', '飴売り', '飴売り'], gei: ['雷太', 'Bias for Action', '大道芸', '芸人'], saru: ['猿若源五', 'Earn Trust', '猿まわし', '猿まわし'], yomi: ['早耳の辰', 'Dive Deep', '読売', '読売'], biwa: ['澄一', 'Insist on the Highest Standards', '琵琶法師', '琵琶法師'],
  yatai_a: ['権八', 'Bias for Action', '串焼き', '屋台の主'], yatai_b: ['お千代', 'Customer Obsession', '茶と団子', '屋台の主'], yatai_c: ['寅吉', 'Frugality', '煮込みと酒', '屋台の主'], street: ['', '', '', '']
};
/** lines by trade: hello, work (what they know), near (once you are friends), heart (once you are close), ask (before a question in English), thanks (after you told it), shina (what is on the shelf) */
const CASTLE_SCRIPT = `
[gofuku.hello]
いらっしゃいませ。まあ、お殿さま。どうぞ、反物は手でさわってごらんくださいな。 | Welcome! Oh, my lord. Please, touch the cloth and see for yourself.
あら、お殿さま。いま、お嫁入りのお客さまが帰られたところ。店じゅう、まだ、にこにこしております。 | Oh, my lord. A bride-to-be has just left, and the whole shop is still smiling.
お待ちしておりましたよ。裏地の話を、だれかに聞いていただきたくて。見えないところほど、凝りたくなりましてねえ。 | I was hoping you would come. I've been longing to talk to somebody about linings. The parts nobody sees are the ones I fuss over.
[gofuku.work]
お客さまは「藍がほしい」とおっしゃるけれど、ほんとうは「若く見えたい」のです。そこを聞きだすのが商いです。 | Customers say "I want indigo." What they really mean is "I want to look younger." My work is to hear that part.
絹は、光の下で見て、耳のそばでこすって、それから値を言うんですよ。いい絹は、鳴くんです。 | With silk, you look at it in the light, rub it by your ear, and only then name a price. Good silk sings.
帯ひとつで、同じ着物が三枚に見えます。話も、締めくくりひとつで変わりますでしょう。 | One sash can make one kimono look like three. A story changes with its ending in the same way, doesn't it?
[gofuku.near]
お殿さまの声が、うちの店先まで届くようになりましたよ。お客さまが、手を止めて聞いておいでです。 | Your voice reaches our shop front these days. Customers stop what they are doing to listen.
[gofuku.heart]
じつは、店をたたもうと思った年があるんです。最後のお客さまが「また来るよ」と言ってくださって、それで二十年。 | To tell the truth, one year I nearly closed the shop. My last customer said, "I'll be back." That was twenty years ago.
[gofuku.ask]
南蛮のお客さまに、こう聞かれて困ってしまいました。お殿さまなら、どうお答えになります？ | A customer from Europe asked me this, and I was lost for words. How would you answer, my lord?
店の若い子が、異国の方にこう聞かれて、わたしに泣きついてまいりました。お客さまを思った時のお話を、ひとつ。 | One of my girls was asked this by a foreign customer and came running to me. Tell me of a time you thought of the customer first.
[gofuku.thanks]
すっと胸に入りました。いいお話は、いい反物と同じ。余りの糸が、どこにもありません。 | That went straight to my heart. A good story is like good cloth. There isn't one loose thread.
聞いているあいだ、鋏を持つ手が止まっておりました。いい布を裁つ前と、おんなじです。 | My scissors stopped in midair the whole time. It was just like the moment before you cut good cloth.
[gofuku.shina]
友禅の反物でございます。川の水で糊を洗い流すと、柄がぱっと浮かぶんですよ。 | Rolls of hand-painted silk. When we rinse the paste out in the river, the pattern leaps to life.
[gofuku_o.hello]
ようこそお運びくださいました。当店は、現銀、掛け値なし。どなたにも同じ値でお売りいたします。 | You honor us. We take cash and never haggle. Everyone pays the same price here.
これは、お殿さま。ただいま、手代がひとり、はじめてのお客さまをお見送りしたところで。声が、まだ震えております。 | My lord. One of my clerks has just seen off his very first customer. His voice is still shaking.
いらっしゃいませ。お求めがなくとも結構。布の名前をひとつ、覚えてお帰りくださいませ。 | Welcome. You need not buy a thing. Just take the name of one cloth home with you.
[gofuku_o.work]
昔は、お屋敷へ反物を担いでまいりました。店でお待ちするほうが、もっと多くの方に着ていただけると気づきましてな。 | We used to carry cloth to the great houses. Then I saw that if we waited in a shop, far more people could wear it.
一寸でも切り売りいたします。巾着ひとつ分の布でも、立派なお客さまです。 | We will cut you a single inch. A customer who needs cloth for one small pouch is still a fine customer.
雨の日は、お帰りの方に傘をお貸しします。返しにいらした時に、また布を見てくださる。 | On rainy days we lend umbrellas. When people bring them back, they look at the cloth again.
[gofuku_o.near]
手代たちが、お殿さまの語り口をまねしております。「まず、いきさつから」と。 | My clerks have started to copy the way you tell a story. "First, the situation," they say.
[gofuku_o.heart]
わたくしは、行商の子です。戸口で断られた日の足の重さを、いまもわすれません。 | I am a peddler's son. I still remember how heavy my feet were after each closed door.
[gofuku_o.ask]
奉公人をえらぶ時、わたくしはかならずこう尋ねます。お手本を聞かせてやってはくださいませんか。 | When I take on staff, I always ask them this. Would you show them how it is done?
長崎より、商いの手引きがとどきましてな。その書き出しが、この問いでございます。 | A handbook of trade has come from Nagasaki. It begins with this very question.
[gofuku_o.thanks]
一同、筆をとって書きとめておりました。店の教えにいたします。 | Everyone was writing it down. We will make it a lesson for the whole shop.
掛け値のないお話でした。値札をつけるなら、正札のまま。一文も、引けませぬ。 | An honest story, with nothing added to the price. I could not take a single coin off it.
[ezoshi.hello]
へい、らっしゃい。刷りたての錦絵だよ。まだ少し、絵の具の匂いがするだろ。 | Hello there! Fresh color prints. You can still smell the ink, can't you?
おっ、殿。ちょうど、ためし摺りが上がったとこだ。どこが変か、遠慮なく言ってくんな。 | Hey, my lord! The test print is just out. Tell me what's wrong with it, and don't be polite.
へい、らっしゃい。立ち読みも大歓迎だよ。続きが気になったら、こっちの勝ちさ。 | Come in! Read as long as you like for free. If you need to know what happens next, I win.
[ezoshi.work]
絵師と、彫師と、摺師。一枚の絵に三人の名人がいる。だれか一人でも急ぐと、絵がだめになる。 | A painter, a carver and a printer. There are three masters in every picture. If one of them hurries, it is ruined.
売れる絵はね、遠くから見て分かって、近くで見ておどろくんだ。 | A print that sells is clear from far away and surprising up close.
昨日は船乗りに、くじらの描き方を教わったよ。知らないことを聞くのは、ただで本を読むようなもんさ。 | Yesterday a sailor taught me how to draw a whale. Asking about what you don't know is like reading a book for free.
[ezoshi.near]
殿の話を絵にしたら、三日で売り切れた。続きを出せって、店の前に列ができてるよ。 | I made a print of your story, and it sold out in three days. There is a line outside asking for the next part.
[ezoshi.heart]
おれは字が読めなかったんだ。十九の時、お客の子どもに教わった。ひとつ習うたびに、町の看板がしゃべりだした。 | I couldn't read until I was nineteen. A customer's child taught me. With every letter I learned, one more shop sign began to speak.
[ezoshi.ask]
次の絵草紙に、問答をのせたいんだ。こんな問いに、殿ならどう答える？ | I want a page of questions and answers in my next book. How would you answer this one?
異国の版元と、文をやりとりしててね。向こうじゃ、物好きかどうかを、こうやって見分けるんだとさ。 | I write to a publisher overseas. Over there, he says, this is how they find out who is truly curious.
[ezoshi.thanks]
こいつはいい。見開きで三枚、もう絵が浮かんでるよ。 | This is good. I can already see it, three full pages.
待った待った、いまのところ、もう一回！　……いや、いい。頭の中で、もう刷れてらあ。 | Wait, wait, say that part again! ...No, never mind. It's already printed inside my head.
[ezoshi.shina]
役者絵と、名所絵だよ。空の青は、海をわたってきた新しい絵の具さ。 | Prints of actors and famous places. The blue of the sky is a new color from across the sea.
[kusuri.hello]
どれ、お顔の色はよろしい。声もよく出ておる。さて、今日はどうなさった。 | Let me see. Your color is good and your voice is strong. So, what brings you here today?
おお、殿か。具合がわるくなくても来てくれるのが、いちばんよい患者じゃ。 | Ah, my lord. The best patient is the one who drops in when nothing is wrong.
ちょうどよい。苦い薬を、甘く飲ませる工夫をしておった。ひと口、どうかな。……いや、逃げるでない。 | Good timing. I was finding a way to make bitter medicine taste sweet. One sip? ...Now, now, don't run away.
[kusuri.work]
頭が痛いと言う者の足を診ると、冷えきっておる。痛むところと、わるいところは、たいてい別じゃ。 | A man says his head hurts, and I find his feet are ice cold. Where it hurts and what is wrong are usually two different places.
引き出しは百と八つ。どれに何が入っておるか、目をつぶっても分かる。分からぬのは、人の心だけじゃ。 | A hundred and eight drawers, and I know each one with my eyes shut. Only the human heart I cannot find.
「いつから」「どんな時に」「何をすると楽か」。三つ聞けば、たいてい見えてくる。 | "Since when?" "At what times?" "What makes it better?" Ask those three, and most things become clear.
[kusuri.near]
殿の話には、薬が入っておるな。聞いた者の背が、すっと伸びる。 | There is medicine in your stories. People sit up straighter when they hear them.
[kusuri.heart]
若いころ、見立てをひとつ、まちがえた。それから四十年、あの日の帳面を、毎朝ひらいておる。 | When I was young, I got one diagnosis wrong. For forty years I have opened that day's notebook every morning.
[kusuri.ask]
長崎の医者と文をかわしておってな、こう問われた。根っこまで掘った話が、おありかな。 | I write to a doctor in Nagasaki, and he asked me this. Do you have a story of digging right down to the root?
薬が効かぬ時は、もとに戻って、こう問うことにしておる。殿にも、もとまで戻った話があろう。 | When a medicine does not work, I go back to the beginning and ask this. You must have gone back to the beginning once yourself, my lord.
[kusuri.thanks]
うむ、よい見立てじゃ。上っ面で止まらず、よく根まで降りられた。 | Yes, a fine diagnosis. You did not stop at the surface. You went down to the root.
ふむ。効き目の早い話じゃ。聞いた者の顔に、もう血の色がさしておる。 | Hm. That story works fast. The listeners have more color in their cheeks already.
[kusuri.shina]
薬研に、乾いた桂皮がひと握り。甘くて、すこし辛い匂いがするじゃろう。 | A handful of dry cinnamon in the grinder. It smells sweet, with a little heat.
[katana.hello]
……静かに。いま、光を見ておる。　うむ、もうよい。ようこそ。 | ...Quiet, please. I am reading the light. Yes, that will do. Welcome.
……来たか。水の音だけで、どの砥石かを聞きわけるようになったら、一人前だ。 | ...You came. When you can tell which stone it is from the sound of the water alone, you have learned the trade.
床が濡れておる。足もとに、気をつけてくれ。……刃物は、敬う者には噛みつかん。 | The floor is wet, so watch your feet. ...A blade does not bite those who respect it.
[katana.work]
研ぎは、砥石を七つ使う。六つめで切れる刀にはなる。七つめで、美しい刀になる。 | Sharpening takes seven stones. After the sixth, the blade will cut. After the seventh, it is beautiful.
「これでいい」と思ったところから、もう一日おく。朝の光で見ると、かならず直すところがある。 | When I think it is finished, I wait one more day. In the morning light there is always something left to fix.
刀は抜かずにすむのがいちばんよい。それでも、抜いた時のために研いでおく。稽古と同じだ。 | A sword is best never drawn. Still, I keep it ready for the day it is. Practice is the same.
[katana.near]
言葉の角がとれて、刃だけが残ってきた。よい研ぎだ。 | The rough corners of your words are gone, and only the edge is left. That is good sharpening.
[katana.heart]
師に「なまくら」と呼ばれて十年。最後の日に、何も言わずに自分の砥石をくださった。 | For ten years my master called me "Dull Blade". On his last day, without a word, he gave me his own stone.
[katana.ask]
客人が、こう尋ねていった。妥協せなんだ話を、ひとつ聞かせてくれ。 | A guest left me with this question. Tell me of a time you refused to settle.
弟子入りを願う者には、まずこれを聞く。その前に、殿の答えを耳に入れておきたい。 | I ask this of anyone who wants to learn from me. I would like to have your answer in my ear before I hear theirs.
[katana.thanks]
よい切れ味だった。鞘におさめるのが、惜しいほどだ。 | That had a fine edge. It is almost a shame to put it back in its sheath.
むだな言葉は、鉄くずと同じ。よく落とした。地金の色が、きれいに出ておる。 | Wasted words are like metal filings. You brushed them off well, and the true color of the steel shows.
[katana.shina]
刃文は、丁子の花の乱れ。息がかからぬように、袖で口をおさえて見てくれ。 | The temper line looks like a row of clove blossoms. You cover your mouth with your sleeve, so your breath won't touch the steel.
[kashi.hello]
あら、いいところに。ちょうど、お饅頭がふけましたよ。湯気ごと召しあがれ。 | Oh, perfect timing! The buns have just finished steaming. Have one, steam and all.
いらっしゃいまし。いま、形のわるいのを、自分で食べちゃったところなんです。内緒ですよ。 | Welcome! I've just eaten the ones that came out crooked. Don't tell anyone.
あら、お殿さま。小さいのと大きいの、どっちになさいます？　……ふふ、両方ですね。 | Oh, my lord. A small one or a big one? ...Ha, both, of course.
[kashi.work]
菓子はね、口に入れるまでが半分なんです。色と、名前と、季節。それで、もう甘い。 | Half of a sweet happens before you taste it. The color, the name, the season. By then it is already sweet.
あんこは、急かすと焦げます。のんびりすると固まります。人づきあいみたいでしょう。 | Hurry the bean paste and it burns. Leave it and it goes hard. It's a lot like people, isn't it?
約束した数より、ひとつ多く包むんです。二十年、それだけで続いています。 | I always wrap one more than I promised. That is the whole secret of twenty years.
[kashi.near]
お殿さまのお好きなものは、もう覚えました。こしあん、皮は薄め、でしょう？ | I know what you like by now. Smooth bean paste with a thin skin, right?
[kashi.heart]
看板の字は、亡くなった亭主の字です。下手でしょう。でも、これを直したら、うちの味じゃなくなります。 | My late husband painted that sign. It's not good, is it? But if I fixed it, we wouldn't taste the same.
[kashi.ask]
お得意さまに聞かれたんです。信じてもらうまでの話って、いいですよねえ。こんな問いですって。 | A regular asked me this one. I do love a story about winning someone's trust.
出島へお届けに行ったら、こう聞かれましてね。わたし、お菓子をもう一つ出して、逃げてきちゃったんです。 | I was delivering to Dejima when somebody asked me this. I put down one more sweet and ran.
[kashi.thanks]
ああ、いいお話。おなかの真ん中が、あったかくなりました。 | Oh, what a lovely story. I feel warm right in the middle.
まあ……。あとから、じんわり甘いお話ですねえ。今日は、だれかにおまけしたい気分です。 | Oh my... That one turns sweet slowly, after you have swallowed it. It makes me want to give somebody an extra bun today.
[kashi.shina]
桜の練り切りに、若葉の葛。食べてしまうのが惜しいけれど、惜しむと固くなるんですよ。 | Cherry blossom sweets and jelly in a green leaf. It's a shame to eat them, but if you wait, they go hard.
[cha.hello]
まあ、一服。お話は、それからでも遅うございません。 | First, a cup of tea. There will still be time to talk after that.
いらっしゃいませ。いま、湯が、松風の音になりました。ちょうどよい頃でございます。 | Welcome. The kettle has just begun to sound like wind in the pines. You are right on time.
これは、お殿さま。苦いのと、渋いのと、甘いの。今日のお心は、どれにいたしましょう。 | My lord. Bitter, sharp, or sweet. Which one suits your heart today?
[cha.work]
葉を見て、香りをきいて、湯の色を見る。三つがそろって「よし」と言います。ひとつでは言いません。 | I look at the leaf, take in the scent, and check the color. Only when all three agree do I say "Good". Never on one alone.
みなが買う時に買わず、みなが忘れたころに買う。胆が冷えますが、当たると気持ちがよいもので。 | I don't buy when everyone buys. I buy when they have forgotten. It is frightening, but it feels wonderful to be right.
外したことも、帳面に書いてございます。当たりだけ書くと、目がくもりますので。 | I write down my mistakes, too. If you only record your wins, your eye goes cloudy.
[cha.near]
お殿さまは、間を置くのがお上手になられた。茶も、注いでから少し待つのがよろしい。 | You have learned how to pause, my lord. Tea is the same. Pour it, then wait a little.
[cha.heart]
一度だけ、全財産を一つの茶箱に賭けたことがございます。家内は、いまでもその話で笑います。 | Only once, I bet everything I had on a single chest of tea. My wife still laughs about it.
[cha.ask]
茶の席で、このように問われました。お殿さまの見立てを、うかがいたい。 | I was asked this at a tea gathering. I would like to hear your judgment.
迷うた時の見きわめを、異国の方は、このようにお尋ねになるとか。一服のあいだに、お聞かせください。 | This, I am told, is how they ask about a hard judgment abroad. Let me hear it over a bowl of tea.
[cha.thanks]
よい香りの残るお話でした。茶を入れかえるのも忘れておりました。 | That story leaves a good scent behind. I forgot to pour the second cup.
最初の一煎より、あとから味の深まるお話でした。二煎めも、いつか、うかがいとうございます。 | Your story grew deeper after the first cup. Some day I should like to hear the second pouring.
[cha.shina]
宇治の新茶でございます。壺の口を切ると、店じゅうが五月になります。 | New tea from Uji. Open the jar, and the whole shop turns into May.
[kome.hello]
へい、まいど！　今年の米は、粒がそろって、そりゃあ見事なもんです。 | Good day to you! This year's rice is a sight, every grain the same size.
おっ、殿さま！　いま、ひと山、届けてきたとこでさ。この汗が、うめえんだ。 | Hey, my lord! I've just come back from a big delivery. Nothing beats this sweat.
へい、まいど。腹がへっちゃ、いい声は出ませんぜ。ちゃんと食ってますかい。 | Good to see you! You can't get a good voice out of an empty stomach. Are you eating properly?
[kome.work]
米屋は、足りないと言っちゃいけねえ商いです。だから、足りなくなる前の月に走ります。 | A rice dealer can never say "We've run out." So I do my running the month before.
一俵、十六貫。若いころは、二俵かついで橋を渡ったもんでさ。 | One bale is sixty kilos. When I was young, I crossed the bridge with two of them.
川があふれた年も、荷を止めませんでした。舟がだめなら牛、牛がだめなら、人の背中です。 | Even in the flood year, the rice kept moving. No boats, then oxen. No oxen, then people's backs.
[kome.near]
殿が語ると、町の人が飯をよく食う。うちは大もうけですよ。 | When you tell a story, the whole town eats more. Business is very good.
[kome.heart]
親父の口ぐせは「届けてから泣け」。親父の葬式の朝も、おれは米を届けました。 | My father always said, "Deliver first, then cry." On the morning of his funeral, I delivered rice.
[kome.ask]
仲間うちの寄り合いで出た問いでね。最後までやりきった話、あるでしょう？ | This came up when the rice dealers met. You must have a story about seeing something through.
米はね、期日に着いてなんぼなんで。そう言ったら、異人さんが、こう切り返してきたんですよ。 | Rice is no good unless it comes on time. I said so to a foreigner, and this is what he came back with.
[kome.thanks]
いやあ、最後まで運びきりましたな。胸のすく話だ。 | You carried it all the way to the door. That was a satisfying story.
ずしりと来ましたぜ。こりゃあ、ごまかしなしの一俵だ。 | That one had some weight to it. An honest full bale, no short measure.
[kome.shina]
一合の升に、白い山。すりきりにして、もうひとつまみ足すのが、うちの流儀です。 | A small white hill in a wooden cup. We level it off, then add one more pinch. That is our way.
[sake.hello]
はい、いらっしゃい。今日は辛口？　それとも、だれかと仲直りする甘口？ | Come in, come in. Something dry today? Or something sweet, to make up with a friend?
いらっしゃい。いい声ねえ、今日は。お酒を出す前から、上機嫌じゃないの。 | Come in! You sound good today. You're in high spirits, and I haven't even poured yet.
いらっしゃい。入口で迷った人は、たいてい、二杯めで長居するのよ。 | Come in! The ones who hesitate at the door always stay for a second cup.
[sake.work]
お祝いのお酒と、さびしい日のお酒は、同じ樽でも注ぎ方が違うのよ。 | A drink for a celebration and a drink for a lonely day come from the same barrel. I just pour them differently.
名前を覚えるのは苦手だけど、だれが何を飲むかは、ぜんぶ覚えてるの。 | I'm terrible with names, but I remember what every single person drinks.
新しい酒を入れる時は、いちばん口のわるい常連さんに、最初に飲んでもらうの。 | When a new sake comes in, my rudest regular gets the first cup.
[sake.near]
殿の話は、二口めがうまいのよねえ。はじめより、あとから効いてくる。 | Your stories are better on the second sip. They work on you slowly.
[sake.heart]
前は、よその町で店をしくじったの。お客の顔を見ないで、樽ばかり見てたのね。 | I had a shop in another town, and it failed. I was watching the barrels instead of the faces.
[sake.ask]
常連の船乗りが、異国でこう聞かれたんですって。殿なら、なんて答える？ | One of my sailors was asked this in a foreign port. What would you say?
この問いにうまく答えた方には、一本おつけするって言ってあるの。まだ、だれにもおつけしてないのよ。 | I have promised a free flask to whoever answers this one well. Nobody has had it yet.
[sake.thanks]
いいわあ。これは、とっておきの樽を開けなくちゃ。 | Lovely. I'll have to open the special barrel for that one.
ああ、いけない、注ぐ手を忘れてた。お客さんも、みんな、盃を持ったまま止まってるわ。 | Oh dear, I forgot to pour. Look at them, all sitting there with their cups in the air.
[sake.shina]
杉の香りの樽酒よ。栓を抜く音で、奥のお客さんがふり向くの。 | Sake that smells of cedar. At the sound of the stopper, the guests in the back all turn around.
[ryogae.hello]
いらっしゃいませ。金一両は銀で五十九匁と八分。今朝より、二分ほど上がりましてございます。 | Welcome. One gold piece is fifty-nine and eight-tenths in silver, up two-tenths since this morning.
これは、お殿さま。ちょうど、帳面の一文合わぬところが、見つかりまして。いや、すっきりいたしました。 | My lord. I have just found the one coin that was missing from my books. What a relief.
いらっしゃいませ。重い財布も、軽い財布も、ここでは同じお客さまでございます。 | Welcome. Heavy purse or light, every customer is the same here.
[ryogae.work]
天秤は、うそをつきません。うそをつくのは、いつも、天秤を見る前の期待でございます。 | The scale never lies. What lies is always the hope you had before you looked.
堺の相場は、早馬で三日。その三日のあいだに決めるのが、手前どもの仕事です。 | Prices take three days from Sakai by fast horse. Our work is deciding during those three days.
耳で音を聞くと、小判の良し悪しが分かります。……はい、これは良い子です。 | I can judge a gold coin by its ring. ...Yes, this one is a good child.
[ryogae.near]
お殿さまのお話は、目方がございますな。軽い言葉がまじっておりません。 | Your stories have weight, my lord. There is no light metal mixed in.
[ryogae.heart]
若いころ、数字ばかり見て、人を見ずに貸しました。取り立てに行った家の、子どもの目を覚えております。 | When I was young, I lent by the numbers and never looked at the person. I still remember a child's eyes in the house where I went to collect.
[ryogae.ask]
決めねばならぬのに、材料が足りぬ。そんな時の話を、こう問われましてございます。 | You must decide, but you don't have enough to go on. I was asked for a story like that.
異国の取引先が、帳面のすみに、こう書いてよこしまして。目利きの話を、と存じます。 | A partner overseas wrote this in the corner of an account. I take it he wants a story about good judgment.
[ryogae.thanks]
お見事。割り引くところが、ひとつもございません。 | Splendid. There is nothing in it I would discount.
ひとことずつ、天秤にかけて聞いておりました。……はい、どれも、目方どおりでございます。 | I was weighing every word as you spoke. ...Yes, each one was worth exactly what it claimed.
[ryogae.shina]
磨きぬいた天秤に、銀の小さなおもり。ひと息で、皿がふれてしまいます。 | A polished scale with tiny silver weights. One breath is enough to move it.
[yaki.hello]
どうぞ、手にとって。器は、見るもんやのうて、持つもんですさかい。 | Go on, pick it up. Pottery isn't for looking at. It's for holding.
おいでやす。今日は、どれと目が合いましたか。器のほうが、お客さんを選びますのや。 | Welcome. Which one caught your eye today? It's the pots that choose the customers, you know.
ああ、お殿さま。ええとこに。今度の窯は、音がようてねえ。冷めるとき、ちりんちりん鳴りましたんや。 | Ah, my lord, perfect timing. The last firing sounded lovely. The pots rang like little bells as they cooled.
[yaki.work]
取っ手をつけたら重い。ほな、胴をへこませたらええ。指が入って、軽うなりました。 | A handle made it heavy. So I pressed a dent in the side instead. Fingers fit, and it got lighter.
割れた茶碗を金で継いだら、もとの倍の値がつきましてな。しくじりも、見せ方です。 | I mended a broken cup with gold, and it sold for twice the price. Even a failure depends on how you show it.
藍ひと色で、空も海も描けます。色を増やすのは、いちばんあとでよろしい。 | With only blue you can paint the sky and the sea. Adding colors can wait until last.
[yaki.near]
お殿さまの話、だんだん軽うなってきましたな。中身は増えてるのに。 | Your stories are getting lighter, my lord. And yet there is more inside them.
[yaki.heart]
窯をひとつ、丸ごと割ったことがあります。灰の中から出てきた一枚が、いまの店の看板です。 | I once lost a whole kiln. One plate came out of the ashes, and it made this shop's name.
[yaki.ask]
唐津の仲間からの文に、こうありました。ややこしいもんを、すっきりさせた話を、と。 | A friend in Karatsu wrote to me with this. He wants a story of making something complicated simple.
窯を開けるまでは、することがありません。その間、いつもこの問いを考えております。 | Until the kiln is opened there is nothing to do. I always spend the time on this question.
[yaki.thanks]
はあ、うまいこと削らはった。残ったとこだけで、ちゃんと立ってます。 | My, you cut that down beautifully. What's left stands up all by itself.
ええ話は、指ではじいたら、澄んだ音がしますのや。……ほら、まだ鳴ってます。 | Flick a good story with your finger, and it rings clear. ...Listen, it's still ringing.
[yaki.shina]
染付の大皿です。鶴が一羽、余白の中を飛んでますやろ。 | A large blue-and-white plate. One crane is flying through the empty space.
[kasa.hello]
……ああ、これは失礼。糊が乾く前でな。そこの傘は、またいで通ってくれ。 | ...Ah, forgive me. The glue is still wet. Please step over the umbrellas.
おお、殿か。茶も出せぬが、風だけは、よく通る。 | Oh, my lord. I have no tea to offer, but the breeze is good.
来られたか。手は、とめぬぞ。糊も骨も、待ってはくれんのでな。話は、このまま聞く。 | You came. I won't stop my hands. Glue and ribs will not wait. But I am listening.
[kasa.work]
竹は一本を、割って、割って、五十に割る。捨てるところは、節だけだ。 | You split one stick of bamboo, then again, until you have fifty ribs. The knots are all you throw away.
古い傘は、骨だけもらって張りなおす。新しいものより、よく開く。癖がとれておるからな。 | I take old umbrellas for their bones and put on new paper. They open better than new ones. They have lost their bad habits.
仕官の口は、三度ことわられた。だが雨の日に、町じゅうでおれの傘が開く。悪くない。 | Three lords turned me away. But on rainy days my umbrellas open all over town. Not bad.
[kasa.near]
おぬしの話は、骨がしっかりしておる。だから、紙がきれいに張れるのだ。 | Your stories have good bones. That is why the paper goes on so smoothly.
[kasa.heart]
刀は質に入れてある。だが鞘だけは、まだ腰にさしておる。竹光だ。……だれにも言うなよ。 | My sword is at the pawnshop. I still wear the sheath, with bamboo inside. ...Tell no one.
[kasa.ask]
無いなら無いなりに、やりようはある。そういう話を、異人がこう尋ねておった。 | When you have little, you find a way. A foreigner was asking for just that kind of story.
傘の骨を一本へらせぬかと、三年考えた男がここにおる。この問いは、胸に刺さった。答えを聞きたい。 | You see a man who has wondered for three years if an umbrella could do with one rib less. This question went right through me. I want to hear it answered.
[kasa.thanks]
はは、少ない骨で、よく開いた。見事な傘だ。 | Ha! So few ribs, and it opened so wide. A fine umbrella.
……うむ。浪人暮らしも、わるくない。こういう話を、ただで聞ける。 | ...Yes. A life without a master is not so bad, when I can hear a story like that for nothing.
[oke.hello]
おう、すまねえ、木くずだらけで。座るとこ、いま空けるからよ。 | Hey, sorry about the wood shavings. Let me clear you a seat.
よう、殿さま。いい音だろ。たがが締まると、桶が、こーんと鳴くんだ。 | Hey, my lord. Good sound, eh? When the hoop is tight, the bucket sings.
おう、来たかい。手が空いてんなら、ここ押さえててくれ。……冗談だよ。殿さまに、そんな。 | Hey, you're here. If your hands are free, hold this for me. ...Just kidding. You're the lord!
[oke.work]
桶には釘を一本も使わねえ。板と板が、たがひとつで押しあって、水をもらさねえんだ。 | There's not a single nail in a tub. The boards push against each other inside one hoop, and no water gets out.
むずかしい継ぎ手を考えたこともあるがね、親方に「丸けりゃ済む」って言われたよ。 | I once invented a very clever joint. My master just said, "Make it round, and you're done."
水を張って、ひと晩おく。にじんだところが、おれの手ぬきだ。桶は正直だねえ。 | Fill it with water and leave it overnight. Where it leaks is where I cut a corner. Tubs are honest.
[oke.near]
殿の話も、たががきっちりはまってきたねえ。水、もれてねえよ。 | Your stories have a tight hoop on them now. Not a drop gets out.
[oke.heart]
息子が、船を造るって言いだしてね。「でっけえ桶だと思え」って教えてやったよ。 | My son says he wants to build ships. I told him, "Think of it as a really big tub."
[oke.ask]
南蛮の樽屋に会ったら、こう聞かれたんだ。うまい工夫の話、頼むよ。 | I met a European barrel maker, and he asked me this. Give me a story about a clever idea.
たがを締める手が、思わず止まった問いがあるんだ。殿なら、どんな工夫の話をする？ | There's a question that stopped my hands in the middle of a hoop. What clever idea would you tell them about, my lord?
[oke.thanks]
へえ、そいつはすっきりした。丸くて、もれねえ話だ。 | Well, that was neat. A round story with no leaks.
水を張っても、もらねえな。どこを押しても、びくともしねえや。いい仕事だ。 | You could fill that with water and not lose a drop. Push it anywhere you like, it won't budge. Nice work.
[niuri.hello]
はい、いらっしゃい！　大根が、いま、いちばんしみてるよ。迷ってる間に冷めちまうよ。 | Hello! The radish is at its very best right now. It'll get cold while you make up your mind.
あら、殿さま！　なにも言わなくていいよ。その顔は、腹ぺこの顔だ。 | Oh, my lord! Don't say a word. That's a hungry face if I ever saw one.
はい、ごめんよ、熱いのが通るよ！　……って、殿さまかい。びっくりさせないでおくれ。 | Coming through, hot pot! ...Oh, it's you, my lord. Don't scare me like that!
[niuri.work]
味見してから考えるの。鍋の前で考えてるだけじゃ、焦げるからね。 | I taste first and think later. If you only stand there thinking, the pot burns.
雨が降ってきたら、すぐ熱い汁にかえる。空を見て決めるの。帳面を見てたら、間に合わないよ。 | When it starts to rain, I switch to hot soup at once. I decide by the sky. If I checked the books, I'd be too late.
しょっぱくなったら、水を足しゃいいの。たいていのしくじりは、足せば直るわよ。 | Too salty? Add water. Most mistakes can be fixed by adding something.
[niuri.near]
あんた、来るなり話しだすようになったねえ。いいよ、その勢い。汁が冷めないうちにね。 | You start talking the moment you walk in now. I like that. Tell it while the soup is hot.
[niuri.heart]
この店、三日で開けたんだよ。銭も看板もなくてさ。鍋ひとつと、やかましい口だけはあったの。 | I opened this place in three days. No money, no sign. I had one pot and a loud mouth.
[niuri.ask]
さっきのお客が、こんなこと聞いてきたよ。えいやっと動いた話、あるんだろ？ | A customer just asked me this. You've got a story about jumping in, haven't you?
鍋が煮えるまで、ちょいと付きあって。隣の亭主は、これに答えられなくて逃げてったのさ。 | Keep me company till the pot boils. The fellow next door couldn't answer this one and ran off.
[niuri.thanks]
いいねえ、湯気が立ってるよ、その話！　はい、大根おまけ。 | Good! That story is still steaming. Here, a radish on the house.
あははっ、気持ちいいねえ！　聞いてたら、あたしまで何か始めたくなっちまったよ。 | Ha ha, that felt good! Now I want to go and start something myself.
[nagaya.hello]
おや、こんな狭いところへ。どうぞどうぞ、立って半畳、寝て一畳でさあ。 | Oh my, visiting a little place like this? Come in. Half a mat to stand on, one mat to sleep on. That's us.
おや、お殿さま。さっきから、隣と言いあってたんですよ。今日は来るか、来ないかって。……わたしの勝ちだ。 | Oh, my lord. My neighbor and I were just arguing about whether you'd come today. ...I win.
どうも、散らかってますが。なに、片づけたって、この広さですからね。 | Sorry about the mess. Mind you, it would be this small even if I tidied up.
[nagaya.work]
醤油がきれたら隣、味噌がきれたら向かい。うちの物置は、長屋じゅうにあるんです。 | Out of soy sauce, we go next door. Out of miso, across the way. My storeroom is the whole row of houses.
着物はほどいて子どもに、それからおむつに、最後は雑巾。灰になったら、畑にまきます。 | A kimono becomes the child's, then a diaper, and then a rag. When it's ash, we spread it on the field.
壁がうすいから、夫婦げんかも稽古も、みんなに聞こえます。だから、けんかが短い。 | The walls are thin, so everyone hears our fights and our practice. That's why our fights are short.
[nagaya.near]
お殿さまの声だと、うちの子が泣きやむんです。毎晩でもお願いしたいくらいで。 | Our baby stops crying when he hears your voice. I wish you could come every night.
[nagaya.heart]
田舎をたたんで出てきた日、大家さんが鍋をひとつ貸してくれましてね。まだ返せてないんです。返すなって言うから。 | The day we left the country and came here, the landlord lent us a pot. I still haven't given it back. He won't let me.
[nagaya.ask]
寺子屋で、こんな問いが出たそうで。うちの子に、答えを聞かせてやってくれませんか。 | They asked this at the children's school. Could you show our little one how to answer?
井戸端で、こんな問いがはやってましてね。うちのやりくりの話じゃ、どうも格好がつかねえんで。 | Everybody at the well is asking this one. My own stories about scraping by don't do it justice.
[nagaya.thanks]
となりも、そのとなりも、壁に耳をつけて聞いてましたよ。みんな、にこにこしてます。 | Next door and the door after that had their ears to the wall. They are all smiling.
ありがたいねえ。今夜の晩めしは、おかずがいらないや。この話で、三杯いけます。 | Thank you, my lord. We won't need any side dishes tonight. That story alone is good for three bowls of rice.
[yado.hello]
お疲れさまでございました。さ、おみ足を。熱いお茶も、すぐに。 | You must be tired. Here, let me wash your feet. Hot tea is on its way.
お帰りなさいませ。そう申しあげますと、みなさま、肩の力がふっと抜けるんです。 | Welcome home. When I say that, my guests always let their shoulders drop a little.
いらっしゃいませ。風の通るお部屋と、にぎやかなお部屋と。今日は、どちらのご気分でしょう。 | Welcome. One room has the breeze, and another has the bustle. Which would you like today?
[yado.work]
お名前を呼んでお迎えするんです。去年いちど泊まっただけのお方が、ほっとしたお顔をなさる。 | I greet people by name. A guest who stayed just once last year looks so relieved.
草履のへり方を見れば、どれだけ歩いてこられたか分かります。その日は、布団を一枚ふやします。 | I can tell how far a guest has walked by how worn the sandals are. On those nights I add another quilt.
雨もりをかくしたことがあります。すぐ知れました。それからは、わるいことほど先に申しあげます。 | I once hid a leak in the roof. The guests found out at once. Since then, I tell people the bad news first.
[yado.near]
お殿さまのお話を聞きに、もう一晩泊まるというお客さまが増えました。 | More and more guests stay one extra night to hear your stories.
[yado.heart]
戦で主をなくした夜、ここの先代が、宿代はいらないと泊めてくださいました。わたしは、その続きをしているだけです。 | The night I lost my husband in the war, the old mistress here let me stay for nothing. I am only carrying that on.
[yado.ask]
昨夜のお客さまに、こう尋ねられました。信じてもらえた時のお話を、どうか。 | A guest asked me this last night. Please tell me about a time you earned someone's trust.
宿帳のうしろに、こう書き残してお発ちになった方がおいでです。お返事を、いっしょに考えてくださいませんか。 | A guest wrote this at the back of our register before leaving. Would you help me think of a reply?
[yado.thanks]
目のふちが熱くなりました。今夜は、いちばんよいお部屋を空けておきますね。 | You brought tears to my eyes. I will keep our best room open for you tonight.
旅のお客さまは、よいお話をひとつ、荷物に入れて発たれます。今のは、きっと遠くまで行きますよ。 | My guests like to pack one good story before they leave. That one will travel a long way, I'm sure.
[yado.tomaru]
お二階の、いちばん静かなお部屋が空いております。いつ、お起こししましょう。 | The quietest room upstairs is free. When shall I wake you?
[yado.okiru.morning]
おはようございます。よく眠っておいででしたよ。お味噌汁が、できております。 | Good morning. You were sound asleep. The miso soup is ready.
[yado.okiru.golden]
日が、かたむいてまいりました。熱いお茶を、一杯どうぞ。 | The sun is getting low. Here, have some hot tea.
[yado.okiru.night]
もう、すっかり夜でございます。表の提灯に、灯が入りましたよ。 | It is quite dark now. They have lit the lanterns out front.
[mote.yuya]
ざくろ口をくぐると、なかは暗い。湯気と、柚子の匂い。 | You duck under the low gate. Inside it is dark, all steam and the smell of yuzu.
肩まで、湯につかる。どこかで、だれかが、低くうたっている。 | In up to your shoulders. Somewhere, somebody is singing under their breath.
湯あがりの縁台に、風がとおる。のどの奥まで、ほどけている。 | On the bench afterwards, a breeze comes through. Your throat has let go, all the way down.
[mote.yuya.ato]
いいお顔になって。のどには、湯あがりの白湯が、いちばんですよ。 | You look better already. After a bath, nothing is kinder to the throat than warm water.
語る前の日は、熱い湯より、ぬるい湯。よく眠れますからね。 | The day before you speak, take it lukewarm, not hot. You will sleep better.
[mote.chashitsu]
釜の鳴る音。茶人は、あれを松風と呼ぶ。 | The kettle is singing. Tea masters call that sound the wind in the pines.
さし出された茶碗を、両手でうける。熱い。 | You take the bowl in both hands. It is hot.
ひと口めは苦く、ふた口めは、あまい。 | The first sip is bitter. The second is sweet.
[mote.chashitsu.ato]
……話すまえに、ひと呼吸。それだけで、人は、聞く耳をもちます。 | ...One breath before you speak. That alone, and people are ready to listen.
間をおそれぬこと。茶も、話も、同じでございます。 | Do not fear the pause. It is the same with tea and with talk.
[mote.cha]
湯のみから、新しい葉の香りが立つ。 | The smell of new leaves rises from the cup.
ひと口。青いあまさが、舌の奥に、しばらく残る。 | One sip. A green sweetness stays for a while at the back of the tongue.
[mote.cha.ato]
いそいで淹れた茶は、渋うなります。お話も、同じでございましょう。 | Tea made in a hurry turns bitter. I think it is the same with a story.
[mote.tang]
蓋をずらすと、白い花の香りが、ふわりと立つ。 | You slide the lid aside, and the scent of white flowers comes up.
棗の菓子は、ずしりと重い。海のむこうの、祭りの味。 | The date cake is heavy in the hand. It tastes of a festival across the sea.
[mote.tang.ato]
商いの話は、茶のあと。座った友は、遠くへ行っても、友です。 | Business comes after the tea. A friend who has sat here stays a friend, however far away.
[mote.kashi]
湯気ごと、ほおばる。皮はふっくら、あんは、まだ熱い。 | You take a bite, steam and all. The bun is soft, and the bean paste is still hot.
あまさが、ゆっくり、おなかへ降りていく。 | The sweetness goes down slowly, and stays.
[mote.kashi.ato]
語りのまえに、甘いものをひと口。声に、張りが出ますよ。 | A bite of something sweet before you speak. It puts a spring in the voice.
[mote.niuri]
湯気のむこうから、大根がひと切れ。だしの色が、芯までしみている。 | Out of the steam comes one piece of radish, brown with broth right to the middle.
箸を入れると、音もなく割れた。 | It falls apart at the touch of the chopsticks, without a sound.
[mote.niuri.ato]
ね、いまがいちばんでしょ。話だって、しみたころが、いちばん旨いの。 | See? It's at its best right now. Stories are the same. They taste best once they've had time to soak in.
[mote.yaki]
見た目より、ずっと重い。それなのに、手のひらに、すっとなじむ。 | It is far heavier than it looks, and yet it settles into your palm at once.
ふちに、作り手の指のあとが、ひとつ残っている。 | On the rim, one fingerprint of the maker is still there.
[mote.yaki.ato]
手がおぼえたもんは、忘れしまへん。お話も、口がおぼえるまで、どうぞ。 | What the hand has learned, it never forgets. With a story, go on until your mouth has learned it.
[mote.minka]
薪が、ぱちりとはぜる。手のひらから、あたたまる。 | The wood snaps. The warmth starts in the palms of your hands.
鍋の湯気が、屋根裏の闇へ、ゆっくりのぼっていく。 | Steam from the pot climbs slowly into the dark under the roof.
[mote.minka.ato]
火を見てるときだ、ほんとの話が出てくるのは。……で、殿は、どうだね。 | It's when folk look at a fire that the true stories come out. ...So, how about you, my lord?
[mote.dojo.ato]
よし。息がととのえば、声は、おのずと通る。語るまえに、いつでも来られよ。 | Good. When the breath is in order, the voice carries by itself. Come here any time before you speak.
胸でなく、腹で吸う。緊張は、消さずともよい。息に乗せて、吐けばよい。 | Breathe with the belly, not the chest. You need not get rid of your nerves. Let them ride out on the breath.
[mote.sakagura]
桶に、耳をよせる。ふつ、ふつ、ふつ。小さな泡が、生まれては消える。 | You put an ear to the vat. Pip, pip, pip. Small bubbles are born and gone again.
暗い蔵のなかで、酒だけが、しゃべっている。 | In the dark of the brewery, only the sake is talking.
[mote.sakagura.ato]
せかすと、すねる。ほっとくと、腐る。毎日ちょっとずつ声をかけるのが、こつでさあ。 | Rush it and it sulks. Leave it and it spoils. The trick is a few kind words every day.
[mote.tera]
鐘がひとつ。音は、畳をつたって、体のなかまで来る。 | One stroke of the bell. It comes through the floor and into your body.
うすれて、うすれて、もう聞こえない。 | It fades, and fades, and is gone.
聞こえないのに、まだ、鳴っている。 | It is gone, and it is still ringing.
[mote.tera.ato]
言いおえたあとの、静けさ。あれも、お話のうちでございます。 | The quiet after the last word. That, too, is part of the story.
[mote.buke]
縁側に、腰をおろす。風が、葉を鳴らして通りすぎる。 | You sit down at the edge of the veranda. A wind goes by through the leaves.
だれも、口をきかない。それが、この家の、いちばんのもてなし。 | Nobody says a word. In this house, that is the best they can offer a guest.
[mote.buke.ato]
見てくださる方があると、庭も、背すじが伸びるようでござる。 | When somebody comes to look at it, even a garden seems to stand up straighter.
[mote.hanok]
床の下を、煙がとおっていく。足の裏から、ぬくもりがのぼってくる。 | Smoke is passing under the floor. The warmth climbs up from the soles of your feet.
障子のむこうの冷たい空気まで、やわらかく思える。 | Even the cold air beyond the paper screens seems softer from here.
[mote.hanok.ato]
あたたまるまで、急がないのです。家も、人も。 | We do not hurry until we are warm. Houses are like that, and people too.
[mote.shokan]
背もたれのある椅子。足のうらが、床に着いたり、着かなかったり。 | A chair with a back to it. Your feet reach the floor, and then they do not.
卓のむこうに、見たこともない果物と、ぎやかんの瓶。 | Across the table, fruit you have never seen, and bottles of glass.
[mote.shokan.ato]
殿サマ、ヨク似合イマス。椅子デ話ストキハ、背中ヲ、ツケナイ。声ガ、前ニ出マス。 | My lord, it suits you. When you speak from a chair, keep your back off it. The voice comes forward.
[jan]
さいしょは、ぐう！　じゃん、けん…… | Ready? Rock, paper, scissors...
いくよ！　じゃん、けん…… | Here we go! Rock, paper, scissors...
[jan.kachi]
わあ、まけたー！　おとのさま、つよい！ | Aww, I lost! You're good at this, my lord!
あーっ、いまの、ずるい！　……うそ。おとのさまの勝ち！ | Hey, no fair! ...Just kidding. You win, my lord!
[jan.make]
やったあ！　おとのさまに、かった！　みんなに言おうっと！ | Yes! I beat the lord! I'm telling everybody!
へへーん、おいらの勝ち！　もういっぺん、やる？ | Ha! I win! Want to go again?
[jan.aiko]
あいこで…… | A tie! And again...
わ、おんなじ！　あいこで…… | Oh, the same! And again...
[sakagura.hello]
足もとに気をつけなせえ。いま、もろみが湧いとる。ほれ、耳をすますと、ふつふつ言うとるで。 | Mind your step. The mash is working. Listen. You can hear it bubbling.
おお、殿。声は小さめに、たのむ。いま、もろみが、眠りかけとるでな。 | Ah, my lord. Keep your voice down, please. The mash is just falling asleep.
よう来なさった。いい匂いじゃろう。わしは、もう四十年、この匂いで飯を食うとる。 | Good of you to come. Smells fine, eh? I've made my living on this smell for forty years.
[sakagura.work]
百日のあいだ、毎晩起きて、かき混ぜる。一晩ぬかすと、舌には分かるんじゃ。 | For a hundred days I get up every night to stir it. Miss one night, and the tongue will know.
仕込みは寒の内。遅れたら、来年まで待つしかねえ。だから、段取りがぜんぶよ。 | We brew in the coldest weeks. If you're late, you wait a year. So planning is everything.
唄をうたいながら混ぜるのは、時をはかるためさ。二番まで歌うと、ちょうどええ。 | We sing while we stir, to keep the time. Two verses are just right.
[sakagura.near]
殿の話も、よう寝かせてあるなあ。角がとれて、まるうなっとる。 | You've let your stories rest well, too. They've gone round and smooth.
[sakagura.heart]
樽を十五本、だめにした冬がある。泣きながら、十六本めを仕込んだ。それが、いまの銘酒じゃ。 | One winter I lost fifteen barrels. I cried and started the sixteenth. That is the sake we're famous for.
[sakagura.ask]
蔵人の寄り合いで、こう聞かれてな。やりとげた話を、ひとつ頼む。 | They asked me this at the brewers' meeting. Tell me about something you finished.
仕込みの最中に、異人が蔵をのぞきに来てな。こう聞くんだ。最後まで運んだ話を、頼む。 | A foreigner looked in on us in the middle of the brewing, and this is what he asked. Tell me of something you carried all the way.
[sakagura.thanks]
ようし、いい仕上がりだ。樽に、殿の名を書かせてくだせえ。 | Now that is well finished. Let me write your name on a barrel.
うむ、雑味がねえ。ようく寝かせた話じゃ。口の中で、まだほどけとる。 | Hm, no rough taste at all. That story has been aged well. It's still opening up in my mouth.
[kaji.hello]
おう、下がってな、火の粉がとぶぞ。……よし、いい赤だ。で、殿、何のご用で？ | Stand back, the sparks fly! ...Good, that's the red I want. Now, my lord, what can I do for you?
おう、殿。そこで止まってくれ。……よし。いまの一打ちで、音が変わった。聞こえたかい。 | Hold it there, my lord. ...Good. The sound changed with that last blow. Did you hear it?
来たな。熱いだろう。夏も冬も、ここだけは、ずっと夏よ。 | There you are. Hot, eh? Summer or winter, it's always summer in here.
[kaji.work]
筒は、板を芯に巻いて、継ぎ目をわかして着ける。継ぎ目がひと筋でも残りゃ、撃った者の指がとぶ。 | You wrap an iron sheet around a rod and weld the seam. If even a hair of the seam is left, the man who fires it loses his fingers.
百挺つくって、おれが気に入ったのは三挺だ。のこりの九十七も、よそじゃ名品で通るがな。 | I've made a hundred guns, and I like three of them. Anywhere else, the other ninety-seven would pass for masterpieces.
ねじってもんは、種子島で初めて見た。鉄に、らせんの道がついてやがる。ありゃ、うなったねえ。 | I saw my first screw in Tanegashima. A road going round and round in iron! That one made me groan.
[kaji.near]
近ごろの殿の話は、叩いた跡が見えねえ。何べんも叩いた鉄ほど、つるりとしてるもんだ。 | I can't see the hammer marks in your stories anymore. The more you strike the iron, the smoother it gets.
[kaji.heart]
弟子が一人、指をやった。おれの継ぎ目だった。……それからだ。人のつくった筒まで、三べん見るようになったのは。 | One of my boys lost a finger. It was my seam. ...Since then I check every barrel three times, no matter who made it.
[kaji.ask]
堺から来た商人がな、こんなことを聞きやがる。手をぬかなかった話だ。あるだろう、殿なら。 | A merchant from Sakai asked me this. He wants a story about not cutting corners. You've got one, my lord.
火の番をしてると、つい考えちまう。これに、胸を張って答えられるか、ってな。殿、先にやってくれ。 | Minding the fire, a man gets to thinking. Could I answer this with my head up? You go first, my lord.
[kaji.thanks]
……いい音だ。濁りがねえ。おい、みんな手を止めて、いまの聞いたか！ | ...That rings true. Not one dull note. Hey, everyone, did you hear that?
継ぎ目が、見えねえ。どこで足したか、おれの目でも分からなかった。……たいしたもんだ。 | I can't find the seam. Even I couldn't tell where you joined it. ...That's something.
[shibai.hello]
さあさあ、いらっしゃい！　本日も大入り、花道のそばが空いております！ | Step right up! A full house again today, but there's a seat by the runway!
お待ちしておりました！　殿がお見えになると、役者の声が、一段、大きくなるんです。 | We've been waiting for you! Whenever you come, my lord, the actors get a little louder.
さあ、どうぞどうぞ。泣けて、笑えて、しまいに腹がへる。いい芝居でございますよ。 | Come in, come in! You'll cry, you'll laugh, and you'll go home hungry. That's a good play.
[shibai.work]
見得というのは、止まることです。千人が息を止める。そのひと息のために、三幕あるんです。 | A mie pose is the art of stopping. A thousand people hold their breath. All three acts exist for that one breath.
小屋は、いまの倍にいたします。客が入るから建てるんじゃない。建てるから、入るんです。 | I'm going to make this theater twice as big. You don't build because people come. They come because you build.
大道具が倒れた日、役者が倒れた松を持って踊った。いちばんの喝采でしたよ。 | One day the scenery fell over. The actor picked up the fallen pine tree and danced with it. It was the best applause of the year.
[shibai.near]
お殿さま、一度、うちの舞台に立っちゃくれませんか。いや、本気で。 | My lord, won't you stand on our stage just once? No, I'm serious.
[shibai.heart]
初日の客は、七人でした。その七人の顔は、いまも全員言えます。 | Seven people came on our opening night. I can still describe every one of their faces.
[shibai.ask]
次の芝居の筋書きに、この問いを使いたい。でっかい話を、ひとつ聞かせてください。 | I want to use this question in our next play. Tell me a story on a grand scale.
うちでは、役をもらう前に、だれもがこれを聞かれるんです。殿のお答えなら、主役は決まりですな。 | In my theater everyone is asked this before they get a part. With your answer, my lord, the lead is yours.
[shibai.thanks]
いよっ、日本一！　幕を引くのが、もったいないくらいだ。 | Bravo! Best in Japan! It's a shame to close the curtain.
……いけません、座元が泣いちゃ。これは、千秋楽まで大入りまちがいなしの筋だ。 | ...The owner isn't supposed to cry. With a story like that, we'd be full to the very last day.
[yuya.hello]
いらっしゃい、ごゆっくり。今日のお湯は、柚子を浮かべてありますよ。 | Hello, take your time. We have yuzu floating in the bath today.
あら、殿さま。お顔に「つかれた」って書いてありますよ。ちゃんと、流してってくださいな。 | Oh, my lord. It says "tired" all over your face. Go and wash it off.
いらっしゃい。今日はね、鼻歌のうまいお客さんが来てるんですよ。わたしまで、うたいそう。 | Hello! Somebody in there hums beautifully today. I nearly joined in.
[yuya.work]
湯に入れば、お侍も魚屋も、みんな裸。ここがいちばん、ほんとうの話が出ますよ。 | In the bath, a samurai and a fishmonger are both naked. This is where the true stories come out.
釜焚きの子が続かなくてね。焚き口を高くして、風の通る腰掛けを置いたら、もう三年いてくれてます。 | I couldn't keep a boiler boy. So I raised the fire door and gave him a stool in the breeze. He's been here three years now.
働く人の背中を先に流す日を、月に一度つくりました。お客さまより先に、ですよ。 | Once a month, the people who work here have their backs washed first. Before the customers!
[yuya.near]
お殿さまの声、湯気の中だとよく響くの。みんな、のぼせるまで聞いてますよ。 | Your voice sounds so good in the steam. People listen until they turn red.
[yuya.heart]
わたしも、もとは釜焚きです。熱くて、暗くて、だれも名前を呼んでくれなかった。だから、呼ぶんです。 | I started at the boiler, too. It was hot and dark, and nobody ever used my name. So I use theirs.
[yuya.ask]
番台にいると、いろんなことを聞かれるの。人を大事にした話、って言ったらいいかしら。 | You hear all kinds of questions up here. This one is about looking after people, I think.
湯あがりの異人さんがね、これを置き土産に帰ってったの。ねえ、どう答えたらいいと思う？ | A foreigner fresh out of the bath left me this to remember him by. So, what do you think I should say?
[yuya.thanks]
いいお話で、すっかりのぼせちゃった。湯あがりの麦茶、いかがです。 | What a story. I'm quite flushed. How about some cold barley tea?
肩まで、あったまりました。いいお話って、湯ざめしないんですねえ。 | I'm warm right up to my shoulders. A good story doesn't let you catch a chill afterwards, does it?
[dojo.hello]
ようこそ。素足が冷たかろう。すぐに慣れる。まずは、息をひとつ。 | Welcome. The floor is cold on bare feet, but you will get used to it. First, one breath.
来たか。よい足音じゃ。この前より、かかとが静かになっておる。 | You came. Good footsteps. Your heels are quieter than last time.
おお、殿。ひと声聞けば、調子は分かる。うむ、腹から出ておる。 | Ah, my lord. One word is enough to tell me how you are. Yes, it comes from the belly.
[dojo.work]
弟子の手を直すのは、十日に一度でよい。九日は、よいところを数えておる。 | I correct a student's grip once in ten days. On the other nine, I count what they do well.
強い者より、伸びる者をえらぶ。昨日の自分と比べておる目は、見れば分かる。 | I choose the ones who grow over the ones who are strong. You can see it in their eyes when they measure themselves against yesterday.
わしより強い弟子が、三人出た。これが、わしのいちばんの自慢じゃ。 | Three of my students are now better than I am. Nothing makes me prouder.
[dojo.near]
構えが消えたな。語る前に肩が下りておる。よい兆しじゃ。 | You have stopped bracing yourself. Your shoulders drop before you speak. A good sign.
[dojo.heart]
叱って、つぶした弟子がおる。名は、忘れぬ。いまも門に、その者の札を掛けておる。 | I once broke a student with harsh words. I will not forget the name. The nameplate still hangs at our gate.
[dojo.ask]
人を育てた話は、おありか。客人がこう尋ねて、門弟が誰も答えられなんだ。 | Have you a story of helping someone grow? A guest asked this, and none of my students could answer.
竹刀を置き、言葉で立ち合う日もある。その一本目は、いつもこの問いと決めておる。 | Some days we put down the swords and fight with words. The first bout is always this question.
[dojo.thanks]
一本！　門弟どもにも、よい手本となった。 | A clean hit! You have set my students a fine example.
間合いが、よかった。踏みこむ所で、迷わず踏みこんでおる。 | Your distance was good. Where you had to step in, you stepped in without a doubt.
[tera.hello]
ようお参りくださいました。鐘の余韻が消えるまで、ご一緒にすわりましょう。 | Welcome to our temple. Let us sit together until the bell fades away.
ようお越しで。掃いても掃いても、葉は落ちます。それで、毎日、どなたかにお目にかかれるわけです。 | Welcome. However much I sweep, the leaves keep falling. That is how I get to meet somebody every day.
これは、お殿さま。静かでしょう。静かな場所というものは、みなで静かにして、こしらえるのです。 | My lord. Quiet, is it not? A quiet place is something we all make together, by being quiet.
[tera.work]
寺が大きくなると、屋根も大きくなる。すると、雨宿りできる人もふえる。大きくなるとは、そういうことです。 | When a temple grows, so does its roof. Then more people can shelter from the rain. That is what growing is for.
井戸は、使う者よりあとに来る者のために掘ります。 | You dig a well for the people who come after you.
鐘をつくのは一人ですが、聞くのは町じゅうです。だから、心をととのえてからつきます。 | One person rings the bell, but the whole town hears it. So I settle my heart before I strike.
[tera.near]
殿の一話は、池に落ちる石ですな。輪が、思わぬ岸まで届いております。 | Each of your stories is a stone in a pond. The rings reach shores you would not expect.
[tera.heart]
わたしは、もと侍です。斬った数を忘れぬために、毎朝、その数だけ掃きます。 | I was a samurai once. Every morning I sweep one stroke for each man I cut down, so I will not forget.
[tera.ask]
旅の僧が、この問いを置いてゆかれました。力を持つ者のつとめ、とでも申しましょうか。 | A traveling monk left this question behind. It is about the duty of those with power, I think.
檀家の商人が、海のむこうでこう問われて、帰ってまいりました。大きくなった者の、足もとの話でございましょう。 | One of our merchants came home from across the sea with this question. It is about what the great may tread on, I think.
[tera.thanks]
よい功徳をいただきました。鐘を、ひとつ余分につきましょう。 | That was a gift to us all. I will ring the bell one extra time.
合掌して、うかがいました。大きな力を、やわらかく使われたのですね。 | I listened with my palms together. You had great power, and you used it gently.
[jinja.hello]
ようこそのお参りで。さきほど、御神木の梢に鳩が戻りました。吉いしるしです。 | Welcome to the shrine. A dove has just come back to the top of the sacred tree. A good sign.
ようこそお参りで。鈴は、思いきり鳴らしてくださいませ。遠慮した音は、神さまも聞きとりにくうございます。 | Welcome to the shrine. Please ring the bell with all your might. Even the gods can hardly hear a shy one.
お殿さま、ようこそ。先ほど、子どもがひとり、「ありがとう」だけ言って帰りました。よいお参りでした。 | Welcome, my lord. A child came just now, said only "thank you", and went home. It was a fine prayer.
[jinja.work]
石段の苔を、だれに頼まれるでもなく掃く方がいます。お宮を支えているのは、そういう手です。 | Someone sweeps the moss off our steps without being asked. Hands like that hold up a shrine.
お札は紙と墨です。けれど、守ると決めた人の手に渡ると、力を持ちます。 | A charm is only paper and ink. But it has power in the hands of someone who has decided to protect something.
社は二十年ごとに建てかえます。古い柱は、よその橋になって、また働きます。 | We rebuild the shrine every twenty years. The old pillars become a bridge somewhere and go on working.
[jinja.near]
殿が町を歩かれると、社の鈴がひとりでに鳴ることがあります。ほんとうですよ。 | When you walk through town, the shrine bell sometimes rings by itself. It's true!
[jinja.heart]
父の代に、社は一度焼けました。灰の中から、わたしが見つけたのは、柄杓一本でした。いまも、使っております。 | The shrine burned down in my father's time. In the ashes I found one water ladle. We still use it today.
[jinja.ask]
絵馬に、こんな問いを書いた方がいました。頼まれずとも引き受けた話を、聞かせてください。 | Someone wrote this question on a votive plaque. Tell me about something you took on without being asked.
おみくじに、ときどき異国の言葉をまぜております。ちかごろ、よく引かれるのが、この問いです。 | I slip a few foreign words in among the fortunes. This is the question people keep drawing these days.
[jinja.thanks]
言霊が、たしかに宿っておりました。……ほら、いま、鈴が鳴りましたでしょう。 | There was a spirit in those words. ...There, did you hear the bell just now?
お話のあいだ、風がぴたりとやみました。木々も、聞きたかったのでしょう。 | While you spoke, the wind stopped altogether. I believe the trees wanted to hear it, too.
[kuri.hello]
これはこれは。写しものの途中で、手が墨だらけです。失礼、お茶もまっ黒かもしれません。 | Oh, hello! I was copying a book, and my hands are covered in ink. Forgive me if the tea is black, too.
ああ、お殿さま。いま、ひとつ分かって、ふたつ分からなくなったところです。得をしました。 | Ah, my lord. I have just understood one thing and lost track of two. I call that a profit.
ようこそ。本が多くて、すみません。踏まないでさえいただければ、どこへでもどうぞ。 | Welcome. Sorry about all the books. Go anywhere you like, as long as you don't step on one.
[kuri.work]
わからない字は、三日ほうっておくと、向こうから教えてくれることがあります。 | If you leave a character you can't read for three days, sometimes it tells you what it is.
蘭学の本に、心の臓の絵がありました。わたしどもが心と呼ぶものは、描いてありませんでした。 | A Dutch book had a picture of the heart. What we call "the heart" was not in it.
小僧の「なぜですか」が、わたしの先生です。毎日十ぺん、教わっています。 | The little novices ask "Why?" all day. They are my teachers. I have about ten lessons a day.
[kuri.near]
殿のお話を写させていただきました。三度写して、三度とも違うところに線を引きました。 | I copied out your story. I did it three times, and each time I underlined a different part.
[kuri.heart]
学問がきらいで、寺に入れられたのです。逃げようとして開けた戸が、書庫でした。 | They sent me to the temple because I hated study. I opened a door to escape. It was the library.
[kuri.ask]
異国の本の、余白に書いてあった問いです。学びの話、とお見うけしました。 | This was written in the margin of a foreign book. I believe it asks for a story about learning.
お経のあいまに、異国の問答集を写しております。この一行で、筆が止まってしまいました。 | Between sutras I am copying out a foreign book of questions. My brush stopped at this line.
[kuri.thanks]
ああ、また知りたいことが増えてしまいました。ありがとうございます。 | Ah, now I have even more I want to know. Thank you.
余白に、書きこみたくなるお話でした。……もう、書いております。手が勝手に。 | It was the kind of story that makes you want to write in the margins. ...I already am. My hand won't wait for me.
[buke.hello]
ようこそ、おいでくだされた。むさくるしいところでござるが、庭だけは見てやってくだされ。 | You honor my house. It is a humble place, but please, do look at the garden.
これは、殿。なんの前ぶれもなく……。妻があわてて、座布団の裏と表を、三度まちがえておりまする。 | My lord, what a surprise... My wife is in such a flurry that she has turned the cushion over three times.
ようこそ。拙者のいれる茶は、苦うござる。話が、甘くならぬように、でござる。 | Welcome. The tea I make is bitter. It keeps the talk from getting too sweet.
[buke.work]
主君に「お考えちがいでござる」と申したことが、二度ござる。二度とも、よう寝られなんだ。 | Twice I have told my lord, "You are mistaken." I did not sleep either time.
反対は、評定の場でいたす。決まったあとは、いちばん先に駆ける。それが武士でござる。 | I object in the council. Once it is decided, I am the first to run. That is a warrior.
茶の間の話は妻が強い。拙者、家では一度も勝ったことがござらぬ。 | In this house, my wife wins every argument. I have never once beaten her.
[buke.near]
殿の語りには、腹がすわってまいった。声が、畳の下から来るようでござる。 | Your stories come from the belly now. Your voice seems to rise from under the floor.
[buke.heart]
異を唱えて、三年、城に呼ばれなんだ。その三年に植えた松が、あれでござる。よい枝ぶりでござろう。 | I once spoke against a plan, and for three years I was not called to the castle. I planted that pine in those three years. It has a good shape, does it not?
[buke.ask]
若侍どもに出した問いでござる。筋を通した話を、ひとつお聞かせ願いたい。 | I put this question to the young samurai. Please tell us of a time you stood your ground.
せがれが、こう尋ねてまいってな。父の答えより先に、殿のお答えを聞かせてやりとうござる。 | My son came to me with this. I would have him hear your answer, my lord, before he hears mine.
[buke.thanks]
……見事。刀を抜かずに、これほど斬れるものか。 | ...Well done. To think that words can cut so deep with no sword drawn.
殿、いまのお言葉、床の間に掛けとうござる。字は、妻に書かせまする。拙者の字では、台なしゆえ。 | My lord, I should like to hang those words in the alcove. My wife shall write them. My own hand would spoil them.
[minka.hello]
おう、よう来た、よう来た。泥足でかまわねえ、上がって火にあたってくれ。 | Well, come in, come in! Never mind the mud. Sit by the fire.
おう、殿さま。ちょうど、芋がゆであがったとこだ。熱いから、ふうふうして食ってくれ。 | Hey, my lord! The potatoes are just boiled. They're hot, so blow on them first.
よう来たな。土の匂いがするだろ。これが、うちの香だ。 | Good to see you. You can smell the soil, eh? That's our kind of incense.
[minka.work]
隣の田の水が止まりゃ、おれが見に行く。頼まれちゃいねえ。だが水は、つながってっからな。 | If my neighbor's water stops, I go and look. Nobody asks me to. But water is all connected.
種もみは、腹がへっても食わねえ。来年の村が、そこに入ってんだ。 | We don't eat the seed rice, however hungry we are. Next year's village is inside it.
雨を待つより、溝を掘る。掘ってるうちに、降ってくるもんだ。 | I'd rather dig a ditch than wait for rain. It tends to come while you're digging.
[minka.near]
殿の話を、苗にも聞かせてるんだ。ことしのは、ちいっと背が高え。 | I tell your stories to the seedlings, too. They're a bit taller this year.
[minka.heart]
堤が切れた晩、村のもんが、戸板をかついで集まってくれた。だれの田かなんて、だれも聞かなかった。 | The night the bank broke, the whole village came running with their own doors to plug it. Nobody asked whose field it was.
[minka.ask]
検見のお役人が、こんなことを聞いてったよ。自分で背負った話だと。あんた、あるだろ。 | The inspector asked me this. A story about taking something on your own shoulders. You must have one.
水番を決める寄り合いで、これを聞くことにしたんだ。人まかせにしねえ者が、すぐ分かる。 | We ask this now when we choose who minds the water. You can tell at once who won't leave it to others.
[minka.thanks]
うん、うん。よう実った話だ。頭がたれてらあ。 | Yes, yes. That story has ripened well. See how its head bows.
雨の音みてえに、しみたなあ。種が、ほっとしてる音だ、ありゃ。 | It soaked in like rain. You know that sound, when the seeds breathe easy? It was like that.
[kura.hello]
足もとが暗うございます。お気をつけて。……はい、三百二十一、三百二十二。 | It's dark, please be careful. ...Yes, three hundred twenty-one, three hundred twenty-two.
お殿さま。いらっしゃるまでに、あと一列、と思っておりました。……間に合いました。 | My lord. I wanted to finish one more row before you came. ...I made it.
どうぞ。戸は、すぐ閉めます。湿り気は、あいさつもなしに入ってくるので。 | Please come in. I'll shut the door at once. Damp air never says hello before it enters.
[kura.work]
帳面と荷が、ひとつ合わない。そのひとつを探して、ねずみの抜け穴を見つけました。 | The books and the bales were off by one. I looked for that one and found the hole the rats were using.
数が合っている日こそ、奥まで見ます。合っているのに、匂いが違うことがありますから。 | I look hardest on the days when the numbers match. Sometimes they match, and yet the smell is wrong.
蔵の壁は一尺。火事の時は、目地に味噌をぬるんです。あとで、いい匂いがします。 | These walls are a foot thick. In a fire, we seal the cracks with miso. It smells wonderful afterwards.
[kura.near]
お殿さまの話は、荷札がきちんとついております。どこに何があるか、すぐ分かる。 | Every part of your story has a label on it. I can find anything at once.
[kura.heart]
暗いところが、こわかったんです。だから、隅まで数えました。数えたところは、もうこわくない。 | I used to be afraid of the dark. So I counted every corner. Once I've counted it, it isn't scary anymore.
[kura.ask]
荷にはさまっていた文に、こうありました。細かく調べた話を、お持ちではありませんか。 | I found this in a letter packed with the cargo. Have you a story about looking very closely?
棚おろしで、どうしても数が一つ合いませんで。探しておりましたら、こんな書きつけが出てまいりました。 | At stocktaking one thing would not add up. While I was hunting for it, this note turned up.
[kura.thanks]
ぴたりと合いました。ひとつも余らず、ひとつも足りぬところなし。 | It balances exactly. Nothing left over and nothing missing.
いちばん奥の棚にしまいます。たいせつな物だけ、置くところです。 | I'll keep that on the shelf at the very back. Only the precious things go there.
[bansho.hello]
これは殿。お見まわり、恐れいりまする。本日は、迷子が一人、迷い犬が二匹。いたって平穏にござる。 | My lord. Thank you for coming by. Today we have one lost child and two lost dogs. All is quiet.
殿、ご足労、恐れいりまする。ただいま、迷子の親が見つかりましてござる。泣いておったのは、親のほうで。 | My lord, thank you for coming. We have just found the parents of a lost child. It was the parents who were crying.
これは殿。本日の届けは、「隣の猫が、うちに居ついた」の一件のみ。まことに、よい町にござる。 | My lord. We have one report today. "The neighbor's cat has moved in with us." This is truly a good town.
[bansho.work]
「それは、どちらの役目でござるか」と問う間に、火は回りまする。気づいた者の役目でござる。 | While you ask whose job it is, the fire spreads. It is the job of whoever saw it first.
落とし物は、持ち主が来るまで、毎朝みがいておきます。そういうお役目と、心得ております。 | I polish lost things every morning until the owner comes. That is how I understand my duty.
盗人を捕らえるより、盗まずにすむ仕事を世話するほうが、早うござる。 | It is quicker to find a thief honest work than to catch him.
[bansho.near]
殿の話を聞いた者は、いさかいが減りまする。おかげで、書き物がはかどります。 | People who hear your stories quarrel less. It gives me time to do my paperwork.
[bansho.heart]
見て見ぬふりを、一度だけいたした。その家の前を通るたび、いまも足が止まりまする。 | Just once, I pretended not to see. My feet still stop whenever I pass that house.
[bansho.ask]
お取り調べではござらぬ。ただ、引き受けた話をうかがいたい。問いは、これにて。 | This is not an interrogation. I would only like to hear of something you took charge of. Here is the question.
町の者に、一度は考えてほしい問いでござる。お触れに書く前に、まず殿のお答えを。 | Everyone in town should think about this once. Before I put it in a notice, let me have your answer, my lord.
[bansho.thanks]
しかと、うけたまわった。調書には「あっぱれ」とだけ書きまする。 | I have heard it all. In my report I shall write one word: "Splendid."
番所の者、みな聞いておりました。人の荷を黙って背負うとは、ああいうことでござるな。 | The whole guardhouse was listening. So that is what it means to take up a load without being asked.
[umaya.hello]
しっ、静かに。……ほら、耳がこっち向いた。殿の足音、もう覚えてますぜ、こいつ。 | Shh, quiet. ...See, the ears turned this way. This one already knows your footsteps.
おっ、殿。いま、こいつら、飯の最中でさ。食ってる馬の音は、いいもんでしょう。 | Hey, my lord. They're in the middle of their meal. Nice sound, horses eating, isn't it?
来ましたね、殿。足音が近づいたら、しっぽの振りかたが変わりましたよ。 | There you are, my lord. As soon as you got close, the tails began to swing differently.
[umaya.work]
馬は、乗り手が迷うと止まります。行く先はまちがっててもいい。迷ってなきゃ、走るんです。 | A horse stops when the rider hesitates. You can be going the wrong way. If you're sure, it runs.
藁を替える手が早いと、馬も落ちつく。のろのろやると、向こうが心配しやがる。 | Change the straw quickly, and the horse stays calm. Do it slowly, and it starts to worry about you.
早馬は、つぎの宿に着く前に、もう次の馬に鞍がのってなきゃいけねえ。 | With a relay horse, the next one must be saddled before the first arrives.
[umaya.near]
殿が来ると、いちばん奥のあばれ馬まで、首をのばしやがる。妬けますねえ。 | When you come in, even the wild one at the back stretches out its neck. I'm a little jealous.
[umaya.heart]
嵐の晩、柵が切れて、十二頭が山へ逃げた。考えるより先に走った。朝には、十三頭で帰ってきたよ。 | One stormy night the fence broke, and twelve horses ran for the hills. I was running before I could think. By morning I was back with thirteen.
[umaya.ask]
飛脚の寄り合いで聞いた問いでさ。待たずに動いた話、ひとつ頼みます。 | I heard this question from the couriers. Give me a story about not waiting.
鞍を置きながら、こいつを言いあうのが、はやりでしてね。つぎは、殿の番ですぜ。 | We throw this one at each other while we saddle up. Your turn next, my lord.
[umaya.thanks]
うはあ、いい走りだ！　聞いてるこっちまで、息が切れちまった。 | Ha! What a gallop! I'm out of breath just from listening.
手綱を、ゆるめっぱなしでしたね。見てるほうが、ひやひやだ。でも、落ちねえ。 | You never once pulled in the reins. It made my heart race, and you still didn't fall off.
[chashitsu.hello]
……どうぞ、にじってお入りください。ここでは、殿も、ただの客です。 | ...Please, come in on your knees. In this room, even a lord is just a guest.
……お待ちしておりました。湯を、一杯ぶんだけ、多くわかしてあります。 | ...I was expecting you. I have boiled enough water for one more cup.
どうぞ。急ぐ用は、外へ置いていらっしゃい。帰るころには、軽くなっております。 | Please. Leave your hurry outside. By the time you go home, it will weigh less.
[chashitsu.work]
花は、一輪あればよいのです。庭の花は、今朝みな摘んでしまいました。 | One flower is enough. I cut all the others in the garden this morning.
迷ったら、減らします。減らして困ったら、戻せばよい。困ったことは、まだありません。 | When in doubt, I take something away. If I miss it, I can put it back. I have never had to.
この茶碗は、わたしが選んで、皆に笑われたものです。十年たって、だれも笑わなくなりました。 | Everyone laughed when I chose this bowl. After ten years, nobody laughs.
[chashitsu.near]
間を、こわがらなくなりましたね。釜の音が、お話の中に入っていました。 | You are no longer afraid of silence. The sound of the kettle was part of your story.
[chashitsu.heart]
わたしは若いころ、道具を三百も持っておりました。いま残ったのは、五つ。やっと、手が足りるようになりました。 | When I was young, I owned three hundred tea things. Now I have five. At last, my two hands are enough.
[chashitsu.ask]
床の掛け物を替えました。異国の言葉で、こう書いてあります。 | I have changed the scroll in the alcove. It is written in a foreign tongue, and it says this.
にじり口をくぐった方には、ひとつだけ伺うことにしております。お答えは、湯がわくまでお待ちします。 | I ask one thing of whoever comes in through the little door. I will wait for the answer until the water boils.
[chashitsu.thanks]
……結構なお点前でした。 | ...That was beautifully served.
……言葉のあとの、あの静けさ。あれが、いちばんのご馳走でした。 | ...That silence after the last word. That was the finest thing you served.
[nanbanji.hello]
ヨク、イラッシャイマシタ。色ガラスノ光、朝ト夕方デ、違ウ絵ニナリマス。 | Welcome. The light through the colored glass paints a different picture in the morning and in the evening.
オオ、トノサマ。チョウド、歌ノ稽古デス。高イ声ガ、屋根マデ、届キマシタ。 | Oh, my lord. We were just practicing a song. The high notes went all the way up to the roof.
イラッシャイマシ。新シイ言葉、ヒトツ、覚エマシタ。「オカゲサマ」。使イ方、合ッテイマスカ。 | Welcome. I have learned a new word, "okagesama". It means "thanks to you". Am I using it right?
[nanbanji.work]
日本ノ言葉、最初ニ覚エタノハ「モッタイナイ」デス。トテモ、美シイ考エデス。 | The first Japanese word I learned was "mottainai". It means "too good to waste". It is a beautiful idea.
オルガンノ音、大工サンガ直シテクレマシタ。見タコトモナイノニ、三日デ、分カッテシマッタ。 | A local carpenter fixed our organ. He had never seen one, and he understood it in three days.
ワタシ、マチガエルト、子ドモタチガ笑イマス。ダカラ、早ク上手ニナリマシタ。 | When I make mistakes, the children laugh. That is why I learned so fast.
[nanbanji.near]
アナタノ話、手紙ニ書イテ、リスボンヘ送リマシタ。返事ハ、二年後デス。 | I wrote down your story and sent it to Lisbon. The answer will come in two years.
[nanbanji.heart]
船デ、九カ月。友ダチヲ、三人、海ニ残シテキマシタ。鐘ハ、三ツ鳴ラシマス。 | Nine months by ship. I left three friends in the sea. So I ring the bell three times.
[nanbanji.ask]
ワタシノ国デハ、人ヲ知リタイ時、コウ聞キマス。 | In my country, this is what we ask when we want to know someone.
ワタシノ先生モ、昔、コレヲ聞キマシタ。ワタシハ、三日、考エマシタ。 | My own teacher asked me this, long ago. I thought about it for three days.
[nanbanji.thanks]
スバラシイ。言葉ノ中ニ、窓ガアリマシタ。光ガ、入ッテキマシタ。 | Wonderful. There was a window in your words, and the light came in.
トノサマノ言葉、歌ニ、似テイマス。終ワッテモ、耳ノ中デ、続イテイマス。 | Your words are like a song, my lord. It is over, but it goes on in my ears.
[shokan.hello]
オオ、殿サマ！　ドウゾ、椅子ヘ。タタミモ好キデスガ、足ガ、泣キマス。 | Oh, my lord! Please, take a chair. I love your tatami, but my legs weep.
トノサマ、ヨク来テクレマシタ。船ガ着クト、ミンナ、荷ヲ見マス。ワタシハ、手紙ヲ先ニ、サガシマス。 | My lord, I'm glad you came. When a ship arrives, everybody looks at the cargo. I look for the letters first.
イラッシャイ！　風ガ変ワリマシタ。ワタシノ国デハ、コレヲ、良イ知ラセト言イマス。 | Welcome! The wind has changed. In my country, we call that good news.
[shokan.work]
コノ玉ガ、世界デス。日本ハ、ココ。リスボンハ、裏側。デモ、海ハ、ヒトツ。 | This ball is the world. Japan is here. Lisbon is on the other side. But there is only one sea.
地図ノ白イトコロ、ミンナ怖ガリマス。ワタシハ、白イトコロガ、イチバン好キ。 | Everyone fears the white parts of the map. I like the white parts best.
一隻デ来ル人ハ、商人。十隻ノ道ヲツクル人ガ、カピタンデス。 | A man who brings one ship is a merchant. A man who opens a road for ten ships is a captain.
[shokan.near]
殿ト話スト、英語ガ、日本語ミタイニ聞コエマス。イイ意味デス！ | When you speak English, it sounds as natural as your Japanese. I mean that as praise!
[shokan.heart]
ホントウハ、船酔イシマス。誰ニモ、言ワナイデクダサイ。カピタンデスカラ。 | The truth is, I get seasick. Please tell nobody. I am the captain, after all.
[shokan.ask]
イギリスノ商人ト、取リ引キシマス。彼ハ、カナラズ、コレヲ聞キマス。練習シマショウ。 | I trade with an English merchant. He always asks this. Let's practice.
船ガ出ル前ニ、新シイ水夫ニ、コレヲ聞キマス。大キナ夢ノアル者ト、海ニ出タイ。 | I ask every new sailor this before we sail. I like to go to sea with people who have a big dream.
[shokan.thanks]
ブラボー！　ソノ話、ワタシノ船ニ乗セタイ。関税ナシデ！ | Bravo! I want to put that story on my ship. No customs duty!
オオキイ話ダ！　地図ノ端ヲ、モウ少シ、広ゲナイト、入リマセン。 | That was a big story! I have to unroll more of the map to fit it in.
[tang.hello]
歓迎、歓迎。茶は茉莉、菓子は棗。遠来の客も、近くの友も、まず座ってから。 | Welcome, welcome. We have jasmine tea and date cakes. From far or near, everyone sits down first.
お殿さま、歓迎。いま、算盤を置いたところです。友が来たら、商いは、あと。 | Welcome, my lord. I have just put my abacus down. When a friend comes, business can wait.
歓迎、歓迎。福という字は、逆さに貼ると「福が来た」になるのです。……ほら、来ました。 | Welcome, welcome. If you hang the word for luck upside down, it means that luck has arrived. ...And here you are.
[tang.work]
絹を売る前に、相手の祖父の話を聞きます。急ぐ商いは、一度で終わります。 | Before I sell silk, I ask about the customer's grandfather. Business in a hurry happens only once.
生薬、陶器、砂糖、本。いちばん売れるのは、じつは本です。知りたい人の多い町は、栄えます。 | Medicine, pottery, sugar, books. The best seller is actually books. A town full of curious people will prosper.
赤は、めでたい色。値札だけは、赤で書きません。お客さまが、びっくりしますから。 | Red is a lucky color. But I never write prices in red. It frightens the customers.
[tang.near]
殿の話を、福州の兄に書き送りました。「その町に支店を出せ」と返事が来ましたよ。 | I wrote to my brother in Fuzhou about your story. He answered, "Open a branch in that town."
[tang.heart]
嵐で、船を三隻なくしました。それでも、待っていてくれたお客さまが一人いた。いまの店は、その一人のための店です。 | I lost three ships in storms. One customer still waited for me. This shop was built for that one person.
[tang.ask]
バタビアの客から、こんな文が来ました。お客さまを思う話、ひとつ教えてください。 | A customer in Batavia wrote to me with this. Please teach me a story about thinking of the customer.
はじめての店を出す時、恩人からこう聞かれました。いまでも、毎朝、自分に聞いております。 | When I opened my first shop, the man who had helped me asked me this. I still ask myself every morning.
[tang.thanks]
好極了！　実にけっこう。爆竹を鳴らしたいくらいです。 | Excellent! Truly excellent. I feel like setting off firecrackers.
お客さまの心を、先に見ておいでだ。うちの若い者にも、聞かせてよろしいですか。 | You saw into the customer's heart first. May I tell this one to my young clerks?
[hanok.hello]
アンニョンハシムニカ。床が温かいでしょう。下に、煙の道があるのです。 | Annyeong hasimnikka. The floor is warm, isn't it? The smoke has a road of its own underneath.
ようこそ、お殿さま。ちょうど、分からない字がひとつありまして。一緒に悩んでくださいますか。 | Welcome, my lord. I was stuck on one character. Will you puzzle over it with me?
アンニョンハシムニカ。お食事は、なさいましたか。故郷では、これも挨拶なのです。 | Annyeong hasimnikka. Have you eaten? Where I come from, that is another way to say hello.
[hanok.work]
書物は、三度読みます。一度めは目で、二度めは声で、三度めは、人に教えて。 | I read a book three times. First with my eyes, then with my voice, and the third time by teaching it.
土をこねる人に、詩を習いました。詩をつくる人に、土を習いました。どちらも、待つのが大事でした。 | I learned poetry from a potter, and clay from a poet. Both were mostly about waiting.
使節の船で来て、帰るはずでした。まだ読んでいない本があって、もう七年になります。 | I came with the envoy's ship and meant to go home. But there was a book I hadn't read. That was seven years ago.
[hanok.near]
あなたの英語には、余白があります。余白のある字は、美しいものです。 | There is space in your English. Writing with space in it is beautiful.
[hanok.heart]
故郷の母に、まだ帰らないわけを書けずにいます。……あなたのお話のように、まっすぐ書いてみます。 | I have not been able to tell my mother why I stay. ...I will write it plainly, the way you tell your stories.
[hanok.ask]
科挙では出ない問いです。けれど、こちらのほうが、ずっとむずかしい。 | This would never appear in our state examination. Yet it is far harder.
友と三晩、この問いを語りあいました。まだ、答えが出ません。あなたなら、どうお答えになりますか。 | A friend and I have talked about this for three nights, and still have no answer. What would you say?
[hanok.thanks]
学ばせていただきました。今日の日記は、長くなりそうです。 | You have taught me something. My diary will be long tonight.
ひとつ、うかがって、三つ、気づきました。よい師に会った日の、帰り道のような心持ちです。 | I heard one thing and noticed three. It feels like the walk home after meeting a good teacher.
[goal.karo.wish]
{0}が、「{=1}」を待ちかねておりまする。お聞かせになれば、金 {#2} ほどにはなりましょう。 | Word is that {~0} can hardly wait to hear “{=1}”. Tell it, my lord, and it should bring in about {#2} gold.
[goal.karo.yokai]
山には、まだ「{0}」がおりまする。鎮められるのは、殿のお声だけにござりまする。 | {0} is still out there in the hills. Nothing but your voice will put it to rest, my lord.
[goal.karo.trust]
あと{#1}話お語りになれば、{0}とは「{2}」と呼べる間柄にござりまする。船が、よう働いておりますゆえ。 | {#1|more story|more stories}, my lord, and {0} will count us among its {_2}. Our ship is doing fine work.
[goal.karo.deal]
「{1}」が、湊で遊んでおりまする。{0}と契約を結ばれてはいかがか。あとは、ひとりでに通いましょう。 | The {1} lies idle in the harbor, my lord. Why not sign a contract with {0}? After that it will come and go by itself.
[goal.karo.honban]
大切な面接まで、あと{#0}日にござりまする。声に出したぶんだけ、舌が道を覚えましょう。 | {#0|day|days} to your interview, my lord. Every time you say it aloud, your tongue learns the way a little better.
[goal.karo.build]
「{0}」なら、いますぐ普請にかかれまする。金 {#1} でいかがにござりましょう。 | We could start on this today, my lord: {0}. It would take {#1} gold.
[goal.karo.save]
「{0}」には、あと金 {#1} ほど足りませぬ。{#2}話もお語りになれば、届きましょう。 | We are about {#1} gold short, my lord, for this: {0}. {#2|more story|more stories} should do it.
[goal.karo.aim]
「{0}」をお望みなら、{1}があと{#2}足りませぬ。なんぞ、ひとつお建てなされませ。 | If you want this, my lord, we are {#2} short in {_1}: {0}. Put up another building or two.
[goal.karo.gate]
鳥居の道は、あと{#0}基で社に届きまする。1話につき、1基ずつにござりまする。 | {#0|more gate|more gates} and the path reaches the shrine, my lord. One goes up for every story.
[goal.karo.gap]
「{=0}」のお話が、まだ手薄にござりまする。ひとつ、書き足されてはいかがか。 | We are still thin on stories about “{=0}”, my lord. Might you write one more?
[goal.machi.wish]
{0}が、「{=1}」を聞きたがってるってさ。うらやましいねえ。 | I hear {~0} wants to be told “{=1}”. Lucky them.
[goal.machi.yokai]
山には、まだ「{0}」が出るんだってね。日が暮れたら、もう出歩けやしない。 | They say {0} still haunts the hills. Nobody goes out there after dark.
[goal.machi.trust]
{0}の人らとは、ずいぶん親しくなったねえ。船が、しょっちゅう行き来してるもの。 | We've grown close with the people of {0}, haven't we? Our ship is there and back all the time.
[goal.karo.mawasu]
「{1}」の通う先とは、もはや兄弟も同じ。次は{0}へまわされてはいかがか。新しい縁が生まれましょう。 | Where the {1} sails now, they are like brothers to us, my lord. Why not send it to {0} next? We would make new friends.
[goal.machi.mawasu]
「{1}」の行く先とは、もう身内みたいなものさ。今度は{0}へまわしてごらんよ。 | They're like family to us where the {1} goes. Try sending it to {0} next.
[goal.machi.deal]
「{1}」が、つながれたままだよ。{0}へでも通わせてやればいいのに。 | The {1} just sits there on its ropes. Why not send it to and fro to {0}?
[goal.machi.honban]
殿さまの大事な日まで、あと{#0}日だってさ。みんな、うまくいくと思ってるよ。 | Only {#0|day|days} until the lord's big day, they say. Everyone here thinks it will go well.
[goal.machi.build]
「{0}」ができるって、もっぱらのうわさだよ。 | It's the talk of the town. They say we're getting this: {0}.
[goal.machi.save]
いつか「{0}」も建つんだろう。楽しみに待ってるよ。 | One day we'll have this too, won't we? {0}. I can't wait.
[goal.machi.aim]
「{0}」まで、あとひと息だって聞いたよ。足りないのは{1}だってさ。 | I hear we're nearly there: {0}. All that's missing is {_1}.
[goal.machi.gate]
鳥居の道、あと{#0}基で社まで届くんだってね。 | That path of gates is only {#0|gate|gates} short of the shrine now, isn't it?
[goal.machi.gap]
そういえば、「{=0}」の話は、まだ聞いたことがないねえ。 | Come to think of it, I've never heard a story about “{=0}”.
[ohiroma.hello]
殿、お戻りをお待ちしておりました。城下は日ごとに、にぎわいを増しておりまする。 | My lord, we have been waiting for you. The town grows livelier every day.
殿。お叱りを申しあげる支度をしておりましたが……お顔を見たら、忘れ申した。 | My lord. I had a scolding all prepared, but the sight of your face has made me forget it.
お待ち申しておりました。本日の書付は、これだけ。……いや、これだけ、ではござりませぬ。 | We have been waiting, my lord. This is all the paperwork for today. ...No, that is not quite all.
[ohiroma.work]
耳に痛いことを申すのが、家老の役目。甘い言葉は、ほかの者がいくらでも申しましょう。 | It is a chief retainer's duty to say what is hard to hear. Others will gladly bring you sweet words.
決まるまでは、ぞんぶんに言い争う。決まったら、一枚岩。それが、よい評定にござる。 | We argue freely until it is decided. Then we are one rock. That is a good council.
石垣のいちばん下の石は、だれも褒めませぬ。拙者は、毎朝あれに礼をしておりまする。 | Nobody praises the stone at the bottom of the wall. I bow to it every morning.
[ohiroma.near]
殿の語り、先代にも聞かせとうござった。……いや、目にごみが。 | I wish your father could have heard you speak. ...No, no, there is something in my eye.
[ohiroma.heart]
じつは、天守を建てる話には反対でござった。いまは、毎晩ながめておりまする。……まちがえて、よかった。 | I was against building the keep, to tell the truth. Now I look at it every night. ...I am glad I was wrong.
[ohiroma.ask]
異国の使者が、かならずこれを問うてまいりまする。いま一度、お稽古を。 | The foreign envoy will surely ask you this. Let us practice once more.
評定の席で、若い者がこう問うてまいりました。どうぞ、殿のお言葉で、お示しくださりませ。 | One of the young men asked this in council. Pray show them with your own words, my lord.
[ohiroma.thanks]
……お見事にござりまする。一同、しばし顔を上げられませなんだ。 | ...Magnificent, my lord. For a while, none of us could lift our heads.
殿。異を唱える所も、退く所も、見事でござった。この内膳、申しあげる小言が、ござりませぬ。 | My lord. You knew when to object, and you knew when to give way. For once, I have nothing to scold you for.
[houzou.hello]
殿、ここだけの話、千両箱は、底に藁を敷いておりまする。音を立てぬための、倹約の知恵で。 | Between you and me, my lord, we line the money chests with straw. They make no noise, and it costs nothing.
殿、足音はお静かに。金は、にぎやかな所が好きで、すぐ出ていきたがりまする。 | Quietly, my lord. Money loves a noisy place. It will want to go out at once.
おお、殿。ただいま、数えなおしておりました。百ぺん数えて、百ぺん同じ。よいものにござる。 | Ah, my lord. I was counting it again. A hundred times over, and the same every time. It never gets old.
[houzou.work]
金は、使えば減りまする。されど、よいところへ使えば、町になって返ってまいりまする。 | Gold gets smaller when you spend it. But spend it in the right place, and it comes back as a town.
蝋燭は、二本を一本に。ただし、書物をする部屋だけは、三本。けちと倹約は、別ものにござる。 | We cut two candles to one. But in the writing room, we burn three. Being stingy and being careful are different things.
この金は、みな、殿がお話しになって入ったもの。一枚ずつに、題がついておりまする。 | All this gold came in because you told your stories. Every coin has a title.
[houzou.near]
殿のお話は、無駄がのうて、勘定方として、まことに気持ちがようござる。 | Nothing is wasted in your stories. As an accountant, I find it very soothing.
[houzou.heart]
嫁入りの娘に、帯を買ってやれなんだ年がござった。それを、娘はいまも自慢にしておるのです。妙なもので。 | One year I could not buy my daughter a sash for her wedding. And she is still proud of it. People are strange.
[houzou.ask]
少ない元手で、大きなことをなさった話を。異国の勘定方が、こう尋ねておりまする。 | A story of doing much with little. A foreign accountant asks it this way.
一文を笑う者は一文に泣く、と申しまする。異国では、それをこう問うそうにござりまする。 | Whoever laughs at a penny will cry for one, as we say. Abroad, it seems, they make a question of it.
[houzou.thanks]
帳尻が、ぴたりと合いました。いやあ、気持ちがよい。 | The books balance to the last coin. Ah, that feels good.
ほう、それだけの元手で、それだけの実りとは。……この帳面、家宝にいたしまする。 | My word, so much fruit from so small a seed. ...This page of the ledger shall be a family treasure.
[tenshu.hello]
御成りとは存じませず。鎧の手入れの最中にござった。どうぞ、上は風がようござりますぞ。 | I did not know you were coming, my lord. I was seeing to the armor. Do go up. The breeze is fine.
殿。ここの番は静かすぎて、己の腹の音が、敵の太鼓に聞こえまする。 | My lord. It is so quiet on watch here that my own stomach sounds like an enemy drum.
お上がりでござりますか。段を、数えてみてくだされ。上りと下りで数が違う、ともっぱらの噂にて。 | Going up, my lord? Do count the steps. They say the number is different on the way down.
[tenshu.work]
柱は三百六十本。きしむ音で、どの柱か分かりまする。昨夜は、二階の北から四本めでござった。 | There are three hundred sixty pillars. I know each one by its creak. Last night it was the fourth from the north, second floor.
敵がおらぬ日も、武具はみがく。さびは、だれも見ておらぬ時に進みますゆえ。 | I polish the weapons even with no enemy in sight. Rust moves when nobody is looking.
階段が急なのは、攻め手をはばむため。それがしの膝も、はばまれておりまするが。 | The stairs are steep to slow the enemy down. They slow my knees down, too.
[tenshu.near]
殿のお声は、最上階まで上がってまいりまする。櫓の鳩も、静かに聞いております。 | Your voice reaches the top floor. Even the pigeons are quiet for it.
[tenshu.heart]
梁の裏に、大工の落書きがござる。「よき城なり」と。知っておるのは、それがしと、殿だけにて。 | Behind a beam there is a carpenter's scribble. It says, "A good castle." Only you and I know.
[tenshu.ask]
柱一本まで調べた話、とでも申しますか。巻物に、こう記されておりました。 | You might call it a story of checking every last pillar. It was written like this on a scroll.
見回りの帳面に、毎日ひとつ、問いを書いております。今日のは、細かい所を見る目の問いでございます。 | I write one question a day in the watch book. Today's is about an eye for detail.
[tenshu.thanks]
一本のゆるみもござらぬ。よき普請にござった。 | Not one joint is loose. That was well built.
隅の隅まで、灯を当てておられた。見張りも、かくありたいものにござる。 | You held the lamp to every last corner. A watchman should be no different.
[yagura.hello]
殿！　ちょうどよいところに。あの帆、見えますか。今朝から、もう四つめです！ | My lord! Perfect timing. Can you see that sail? It's the fourth one since this morning!
殿！　さっき、町のどこかで、だれかが大笑いしたんです。ここまで、聞こえました！ | My lord! Somebody down in the town just burst out laughing. I could hear it all the way up here!
殿。ここの風には、下より先に、次の季節が来ます。もう、匂いがしますよ。 | My lord. Up here the wind gets the next season first. I can smell it already.
[yagura.work]
高いところにいると、町が一枚の絵に見えます。次に何を描けばいいかも、見えてきます。 | From up here the town looks like one picture. You start to see what should be drawn next.
あそこの空き地、わたしには、もう灯がついて見えるんです。 | That empty lot over there? To me, it already looks lit up.
遠くばかり見ていると、鼻の頭のとんぼに気づきません。さっき、笑われました。 | If you only look far away, you miss the dragonfly on your nose. They were laughing at me just now.
[yagura.near]
殿が一話語るたびに、灯がふえるのを、ここで数えてるんです。わたしだけの楽しみです。 | Every time you tell a story, I count the new lights from up here. It's my own private pleasure.
[yagura.heart]
いつか、あの水平線の向こうへ行きます。でも、いちばん最初の手紙は、この町に書きます。 | One day I'll go beyond that horizon. But my very first letter will be to this town.
[yagura.ask]
沖の船から、手旗で問いかけてきました。大きな夢の話をせよ、だそうです。 | A ship out at sea is asking by flag. It says, tell us a story about a big dream.
ここから海を見ておりますと、こんな問いが浮かびます。殿が、いちばん遠くを見た時の話を、ぜひ。 | Looking out at the sea from up here, this is what I wonder about. Please, tell me of the time you looked the farthest.
[yagura.thanks]
すごい……。いまの話、水平線まで届きましたよ、きっと。 | Wow... I'm sure that one reached the horizon.
殿の話を聞くと、手すりを越えて、飛んでいきそうになります。……あっ、大丈夫、つかまってます。 | When I listen to you, I feel like flying off over the railing. ...Oh, don't worry, I'm holding on.
[kuge.hello]
ようこそおじゃる。蹴鞠のさなかでの、息が少々……ほほ、はしたないことを。 | Welcome. We were at our kickball game, and one is a little out of breath... How unseemly. Ho ho.
おお、よいところへ。下の句だけができて、上の句が迷子でおじゃる。 | Ah, you come at a good time. I have the end of a poem, but its beginning is lost.
ようこそおじゃる。殿が見えると、屋敷の者が、みな早足になる。めずらしいことよ。 | Welcome. When you visit, everyone in this house begins to walk faster. A rare sight.
[kuge.work]
歌は三十一文字。言いたいことの十のうち、九つまで捨てる。残ったひとつが、千年のこるのでおじゃる。 | A poem has thirty-one syllables. Throw away nine of the ten things you wish to say. The one left behind lasts a thousand years.
都は、うわさでできておる。まことを言う者は、めずらしがられて、やがて頼られる。 | The capital is made of gossip. One who tells the truth is thought odd at first, and is relied on later.
香をたいて、名を当てる遊びをいたす。鼻より、心がすなおでないと当たらぬ。 | We burn incense and guess its name. An honest heart matters more than a good nose.
[kuge.near]
そなたの話は、香のようじゃ。帰ったあとで、袖に残っておる。 | Your stories are like incense. After you leave, they stay in one's sleeves.
[kuge.heart]
都で、恋文の代筆をしておった。他人の恋ばかり、うまくいっての。……ほほ、昔のことよ。 | In the capital I used to write love letters for other people. Everyone's romance went well but mine. ...Ho ho, it was long ago.
[kuge.ask]
御所で、このような問いが流行っておる。人の信を得た話を、聞かせてたもれ。 | This question is quite the fashion at court. Tell us how you won someone's faith.
歌合の題に、異国の問いを出した者がおってな。まだ、だれも返しを詠めておらぬ。 | Someone set a foreign question at our poetry contest. Nobody has found a reply to it yet.
[kuge.thanks]
みやびなことよ。扇のかげで、少し泣いてしもうた。 | How elegant. One shed a small tear behind one's fan.
飾りのない言葉が、いちばん袖をぬらすとは。歌よみとして、くやしいことでおじゃる。 | To think that plain words should wet my sleeve the most. As a poet, I am quite jealous.
[toba.hello]
ようござんす、お入りなせえ。ここは金はご法度。木札で、きれいに遊ぶ賭場でござんす。 | Very well, come in. No money changes hands here. We play for wooden tags, nice and clean.
おや、殿。いい目が出そうな顔を、していなさる。 | Well, my lord. You have a lucky look about you.
おひかえなすって。……なんてね。堅い挨拶は、抜きでござんす。さ、どうぞ。 | I hereby present myself to you, sir... Just kidding. We can skip the formal greeting. Come in.
[toba.work]
壺を伏せたら、もう誰にも変えられねえ。あとは、腹をくくるだけでござんす。 | Once the cup is down, nobody can change it. All that's left is to make up your mind.
丁か半か。どちらも同じ目方。だから、迷うだけ損なんでござんすよ。 | Even or odd, they weigh the same. So you only lose by hesitating.
負けっぷりのいいお客ほど、次の日にいい顔で来なさる。 | The guest who loses with grace comes back smiling the next day.
[toba.near]
殿は、張るのが早くなりやした。語りだしも、近ごろ早うござんすね。 | You place your bets quickly now. And I hear you start your stories quickly, too.
[toba.heart]
この背中の竜は、逃げなかった日の、しるしでござんす。二度とは、彫りやせん。 | The dragon on my back marks the day I didn't run. I won't need another one.
[toba.ask]
流れの客人が、こんな問いを残していきやした。えいと決めた話、聞かせておくんなせえ。 | A drifter left this question on the mat. Let me hear about a time you made the call.
ひとつ、賭けやしょうか。銭じゃござんせん。この問いに、つまらずに答えられるかどうか。 | Shall we have a wager? Not for money. Only on whether you can answer this without a stumble.
[toba.thanks]
……丁。いや、大当たりでござんす。いい啖呵を聞かせてもらいやした。 | ...Even! No, that's the jackpot. You spoke like someone with nerve.
迷わず張った、その一瞬。……背中の竜が、ぞくりとしやしたよ。 | The moment you put it all down without a doubt... The dragon on my back shivered.
[tonya.hello]
さあさ、奥へ。いま、大坂ゆきの荷が出るところでしてな。やかましくて、すみませんなあ。 | Come in, come in. A cargo for Osaka is just leaving. Sorry about all the noise!
おお、お殿さま。荷ほどきの最中ですねん。ええ匂いでっしゃろ。遠い海の匂いですわ。 | Oh, my lord! We're just unpacking. Smells good, eh? That's the smell of a faraway sea.
まいど、おおきに。船が戻ると、人が増えて、飯も増えて、笑い声まで増えますのや。 | Always a pleasure! When a ship comes back, we get more people, more food, and more laughter too.
[tonya.work]
船は風待ち、人は荷待ち、銭は人待ち。どれかひとつ動かすのが、問屋の腕ですわ。 | The ship waits for wind, the men wait for cargo, and the money waits for the men. My skill is getting one of them moving.
嵐の日に運ぶのは、阿呆です。嵐の前の日に運びおわるのが、商人です。 | Only a fool ships in a storm. A merchant is done the day before it.
菱垣の船は、樽と綿を一緒に積む。重いもんと軽いもん、組みあわせたら、海が静かになります。 | Our ships carry barrels and cotton together. Mix the heavy and the light, and even the sea is calmer.
[tonya.near]
殿の話は、積み荷の順がええ。先に出すもんが、いちばん上に来てますわ。 | You load your stories in the right order. What comes out first is right on top.
[tonya.heart]
初荷は、借りた小舟に大根二十本でした。半分くさりましてな。くさらんかった十本が、この店です。 | My first cargo was twenty radishes in a borrowed boat. Half of them rotted. The ten that didn't became this shop.
[tonya.ask]
長崎の出店から、こんな問いが来ました。期日どおりに届けた話、ありますやろ。 | Our branch in Nagasaki sent this question. You must have a story about delivering on time.
船が遅れた時、番頭にこう聞きますねん。言い訳やのうて、やりきった話が聞きたいんですわ。 | When a ship is late, I ask my clerk this. I don't want excuses, I want to hear how it got done.
[tonya.thanks]
着荷、相違なし！　傷ひとつない、ええ荷でしたわ。 | Cargo received in full! Not a scratch on it.
嵐も凪も、ぜんぶ越えて、荷が着いた。……そんな話でしたな。ええもん、聞かせてもろた。 | Through storm and calm, the cargo got there. ...That's the kind of story it was. Thank you for that.
[maki.hello]
おう、風上から来ちゃいけねえよ。馬がびっくりすらあ。……そうそう、そっちから、ゆっくり。 | Hey, don't come at them from upwind. You'll startle them. ...That's it. From that side, slowly.
おう、殿。仔馬がいっぴき、さっき、はじめて自分で駆けたんだ。見せたかったなあ。 | Hey, my lord. One of the foals just ran on its own for the first time. I wish you'd seen it.
よく来たな。いい風だろ。この風がありゃ、馬も人も、長生きすらあ。 | Good to see you. Nice breeze, eh? With a breeze like this, horses and people live long.
[maki.work]
仔馬は、押しても動かねえ。先に立って歩いてやると、ついてくる。 | You can't push a foal. Walk ahead of it, and it follows.
びりっけつの仔が、三年たって先頭を走る。だから、最初の順番は書いとかねえんだ。 | The last foal of the bunch may lead the field in three years. So I never write down the first order.
鞍をのせるのは、鞍の匂いに慣れてから。急がねえのが、いちばん早い。 | Let them get used to the smell of the saddle first. Not hurrying is the fastest way.
[maki.near]
殿が話すと、馬どもが寄ってくらあ。言葉は分からねえが、息は分かるんだな。 | The horses come over when you talk. They don't know the words, but they know the breath.
[maki.heart]
おれも、捨て子だったんだ。先代の親方が、仔馬と一緒に乳をくれた。だから、馬はみんな兄弟さ。 | I was left here as a baby. The old boss fed me with the foals. So every horse here is my brother.
[maki.ask]
馬じゃなくて、人の話だとさ。だれかを育てた話、聞かせてくれよ。 | This one's about people, not horses. Tell me about someone you helped to grow.
若い衆を雇う時は、これを聞くんだ。馬より先に、人を見なくちゃならねえからな。 | I ask this when I take on a new hand. You've got to look at the person before you look at the horse.
[maki.thanks]
いいねえ。その若いの、きっと遠くまで走るよ。 | That's good. I bet that youngster will run far.
ちゃんと、待ってやったんだな。……それができるやつは、少ねえんだ。 | So you waited for them to be ready. ...Not many people can do that.
[sendo.hello]
お乗りくださいやし。潮はよし、風もよし。どこへでも、お供しやす。 | Step aboard. The tide is good and so is the wind. I'll take you anywhere.
殿、お待ちしてやした。舟も、揺れながら、待ってやしたぜ。 | I've been waiting, my lord. So has the boat, rocking all the while.
へい、殿。沖の風が、やわらかくなりやした。いい海になりやすぜ。 | Hello, my lord. The wind offshore has gone soft. The sea will be kind today.
[sendo.work]
櫓は、力じゃありやせん。八の字を、水に書くんです。急ぐと、字が乱れやす。 | You don't scull with strength. You write a figure eight in the water. Hurry, and your writing goes bad.
沖へ出るほど、魚はでかくなる。帰りも、長くなる。どこで引き返すかが、船頭の腕でさ。 | The farther out, the bigger the fish, and the longer the way home. Knowing when to turn back is the skill.
波の下に、昔の舟が沈んでやす。だからおれは、あそこを通る時、櫓をとめるんです。 | There's an old boat on the bottom here. When I pass over it, I rest my oar.
[sendo.near]
殿の話を聞きながら漕ぐと、いつもより遠くまで来ちまう。 | When I row to your stories, I always end up farther out than I meant to go.
[sendo.heart]
むかし、約束の刻に、一度だけ遅れやした。間に合ってりゃ、会えた人がいる。それから、一度も遅れてやせん。 | Once in my life I was late. There was someone I could have seen. I have never been late since.
[sendo.ask]
こないだ乗せた異人さんが、こう聞いてきやした。やりとげた話だと思いやすが。 | A foreigner I carried the other day asked me this. I think it's about getting things done.
舵をわたす前に、若いのにこう聞くんでさ。最後まで離さねえやつかどうか、よく分かりやす。 | I ask the young ones this before I hand them the rudder. It tells me who'll hold on to the end.
[sendo.thanks]
……いい追い風でした。櫓がいらねえくらいでさ。 | ...That was a fair wind. I hardly needed the oar.
約束の刻に、ぴたりと着きやしたね。船頭は、ああいう話に弱いんでさ。 | You got there right on the promised hour. We boatmen have a soft spot for a story like that.
[ame.hello]
さあさ、よってらっしゃい！　鳥でも兎でも、息ひとつで飴になるよ！ | Gather round! A bird, a rabbit, anything! One breath, and it's candy!
あっ、殿さまだ！　殿さまの顔の飴、つくっていい？　……似ないよ、たぶん。 | Oh, it's the lord! Can I make a candy of your face? ...It won't look like you, probably.
よってらっしゃい！　しーっとすると、飴がのびる音まで聞こえるよ。 | Gather round! If you keep really quiet, you can even hear the candy stretch.
[ame.work]
飴はね、熱いうちの、ひと息だけなんだ。やり直しは、きかないよ。だから、おもしろい。 | With candy you get one breath while it's hot. You can't do it over. That's the fun of it.
「何がほしい」って聞かずに、子どもの目を見るの。見てるものが、ほしいものさ。 | I don't ask a child, "What do you want?" I watch the eyes. What they're looking at is what they want.
唐人の笛を吹くと、三町先から走ってくる。足音で、何人来るか分かるんだ。 | When I play this pipe, they come running from three blocks away. I can tell how many by the footsteps.
[ame.near]
殿さまの飴は、いつも鶴にしてるんだ。気づいてた？ | I always make you a crane. Had you noticed?
[ame.heart]
おいらの最初の飴はね、だれも買わなかった。妹だけが、ぜんぶ食べてくれたんだ。 | Nobody bought my first candies. My little sister ate every one of them.
[ame.ask]
飴ひとつと引きかえに、教えてくれよ。異人の子に、こう聞かれたんだ。 | I'll trade you a candy for an answer. A foreign child asked me this.
あたりの飴には、異国の問いをつけてるんだ。ほら、これが出た。答えとくれよ。 | The lucky candies come with a question from abroad. Look, you've got this one! Go on, answer it.
[ame.thanks]
わあ、甘いねえ、その話！　おいらの飴、負けちゃったよ。 | Wow, that was a sweet one! Sweeter than my candy.
ねえ、いまの話の形の飴、考えちゃった。明日、つくってみるよ！ | Hey, I've thought of a candy shaped like your story. I'll try it tomorrow!
[gei.hello]
とざい、とーざーい！　これより傘の上で、枡をまわしてごらんにいれます！ | Ladies and gentlemen! Watch me spin a wooden box on top of this umbrella!
おっ、殿さま！　ちょうどいい。いちばんむずかしいのを、これからやりますよ！ | Hey, my lord! Perfect timing. I'm about to do the hardest one of all!
毎度どうも！　拍手は、落とす前でも、落とした後でも、ありがたく頂戴します！ | Thank you, thank you! Clap before I drop it or after. I'll take both!
[gei.work]
落としたら、おじぎをするんです。落とす前より、大きな拍手がもらえますよ。 | When I drop something, I take a bow. The applause is even bigger than before.
こわい時は、足から先に出しちまうんです。そうすりゃ、体がついてきます。 | When I'm scared, I put my foot out first. The rest of me follows.
毎朝、千回まわします。人前で一回まわすためにね。 | I spin it a thousand times every morning, so I can do it once in front of people.
[gei.near]
殿、いまの間、いただきました。明日の口上で使います。 | That pause of yours, my lord. I'm stealing it for my act tomorrow.
[gei.heart]
綱から落ちて、半年寝ました。起きた日に、いちばん高い綱を張りました。 | I fell from the rope once and lay in bed for half a year. The day I got up, I hung the highest rope I had.
[gei.ask]
お代はいりません。かわりに、この問いに答えていただきましょう！ | No charge today. Instead, I'll ask you to answer this!
さあさあ、お立ち会い！　つぎの出し物は、この問いにお答えになる、お殿さまだ！ | Step right up, everybody! Our next act is my lord himself, answering this very question!
[gei.thanks]
大喝采！　みなさん、お殿さまに、もうひとつ拍手を！ | A standing ovation! One more round of applause for our lord, everyone!
いやあ、息をするのを忘れました。あたしの綱渡りより、はらはらしましたよ。 | Phew, I forgot to breathe. That was more thrilling than my tightrope.
[ame.shina]
棒の先で、鶴がもう羽をひろげている。兎は、まだ耳だけだ。 | On the end of a stick, a crane is already spreading its wings. The rabbit is only ears so far.
[gei.hello.p_houka]
お手玉が五つ、ひとつ落ちれば四つの芸。……今日は、まだ五つです！ | Five balls. Drop one, and it's a four-ball act. ...Today it's still five!
おや、お殿さま。目をはなさないでくださいよ。はなした時に、いちばんいいのが決まるんです。 | Oh, my lord. Don't look away now. The best one always happens when you look away.
[gei.hello.p_taiko]
どん、と鳴らせば人が寄る。とん、と止めれば息をのむ。それが太鼓でさ。 | One boom and people gather. One sudden stop and they hold their breath. That's a drum for you.
お殿さま、腹にひびくでしょう。耳じゃなくて、腹で聞いてくださいよ。 | You feel it in your belly, don't you, my lord? That's where you should listen, not with your ears.
[gei.hello.p_fue]
笛は、息の長さで気持ちが出ます。今日は、よく吹けていますよ。 | A flute tells you how the player feels, by the length of the breath. Today it's going well.
あっ、お殿さま。……すみません、うれしくて、音がひとつ、はずみました。 | Oh, my lord. ...Sorry, I was so pleased that one of my notes skipped.
[gei.work.p_taiko]
太鼓は、打たないところが聞かせどころ。間がないと、ただの音になっちまう。 | With a drum, it's the beats you don't play that people hear. Without the gaps, it's only noise.
獅子が跳ぶ前に、ひとつ強く打つんです。あれで、獅子も客も目がさめる。 | I hit one hard just before the lion leaps. It wakes up the lion and the crowd.
[gei.work.p_fue]
高い音は、力をぬくと出るんです。ふしぎでしょう。 | The high notes come when you relax. Strange, isn't it?
お客さんの顔を見て、節を変えます。笑っていたら、もう一回り。 | I watch the faces and change the tune. If they're smiling, I go around once more.
[saru.hello]
さあさ、この子は次郎丸。人を見る目は、おれより確かでね。 | Come, come! This is Jiromaru. He's a better judge of people than I am.
おや、殿さま。次郎丸が、さっきから、そわそわしてたわけだ。 | Oh, my lord. So that's why Jiromaru has been so restless.
さあさ、こちらへ。笑いたい人も、笑いたくない人も。次郎丸は、どっちも笑わせるよ。 | Come, come, whether you want to laugh or not. Jiromaru gets you either way.
[saru.work]
猿は、嘘がきらいでね。こっちが上の空だと、すぐに背中を向けちまう。 | A monkey hates a lie. If my mind is elsewhere, he turns his back on me at once.
芸をしこむんじゃない。この子が勝手にやった面白いことを、忘れずにほめるんだ。 | I don't teach him tricks. He does something funny on his own, and I remember to praise it.
太鼓の間をあけると、この子が自分で跳ぶ。待つのも、芸のうちだよ。 | I leave a gap in the drumming, and he jumps on his own. Waiting is part of the act.
[saru.near]
殿さまが来ると、次郎丸のやつ、烏帽子をかぶりなおすんだよ。 | When you come by, my lord, Jiromaru straightens his hat.
[saru.heart]
先代の猿が死んだ晩、この子が、おれの膝で眠ってくれた。それから、ずっと二人でやってる。 | The night my first monkey died, this little one fell asleep on my lap. It's been the two of us ever since.
[saru.ask]
次郎丸が、あんたを信用してる。だから聞くよ。南蛮の客から、こう尋ねられてね。 | Jiromaru trusts you, so I'll ask. A foreign customer put this to me.
次郎丸に人の言葉を教えるなら、まずこの問いからだね。あんた、手本を聞かせてやっとくれ。 | If I ever teach Jiromaru to talk, I'll start with this question. Let him hear how it's answered.
[saru.thanks]
見なよ、この子が拍手してる。めったにないことだよ。 | Look at that. He's clapping. You don't see that often.
次郎丸が、ずっとあんたを見てた。うそのない話の時だけ、ああするんだ。 | Jiromaru never took his eyes off you. He only does that when a story is honest.
[yomi.hello]
さあさあ、出たばかり！　町の噂から海のむこうの珍聞まで、この一枚に！ | Fresh off the press! Town gossip and wonders from over the sea, all on one sheet!
おっ、殿さま。いいとこに。いま、いちばん売れる種は、殿さまの話なんで。 | Hey, my lord! Good timing. Nothing sells like news about you these days.
さあ、読んだ読んだ！　……おっと、殿さま。声がでかいのは、商売柄でして。 | Read all about it! ...Oh, my lord. Sorry for shouting. It comes with the job.
[yomi.work]
火事だと聞いたら、まず走る。書くのは、この目で見てからさ。 | When I hear of a fire, I run there first. I only write once I've seen it with my own eyes.
三人に聞いて、話がそろったら半分信じる。足跡まで見て、もう半分。 | If three people tell me the same story, I half believe it. When I've seen the footprints, I believe the rest.
見出しは、息がつづく長さまで。通りすがりの人は、立ちどまってくれないからね。 | A headline should last one breath. People passing by won't stop for more.
[yomi.near]
殿の話だけは、盛らずに書くことにしてる。そのままで、いちばん売れるからね。 | I never exaggerate your stories. They sell best just as they are.
[yomi.heart]
昔、聞いたままを刷って、人をひとり泣かせた。その一枚は、いまも懐に入れてある。 | Once I printed what I'd heard without checking, and it made someone cry. I still carry that sheet with me.
[yomi.ask]
ネタに困っててね。ひとつ、取材させとくれ。こいつを聞かれたら、なんと答える？ | I'm short of news today, so let me interview you. How would you answer this?
うわさの裏をとる時は、かならずこいつを聞くのさ。答えを聞けば、ほんとかどうか、すぐ分かる。 | Whenever I check a rumor, I ask this. One answer, and you know if it's true.
[yomi.thanks]
いただき！　明日の一面は、これで決まりだ。 | Got it! That's tomorrow's front page.
裏をとる手間が、はぶけたよ。数も、名前も、ちゃんと入ってる。いい種だ。 | You've saved me the trouble of checking. The numbers and the names are all in there. That's good copy.
[biwa.hello]
……足音で、わかりますぞ。よい話をたくさんお持ちの方ですな。 | ...I can tell by your footsteps. You carry many good stories.
……殿、でございますな。衣ずれの音が、この前より軽うございます。 | ...It is you, my lord. Your robe sounds lighter than last time.
……どうぞ、そのままで。いまの音が、すっかり消えますまで。 | ...Please, stay as you are, until that last note has quite gone.
[biwa.work]
目が見えぬぶん、聞き手の息をきいております。息がとまったら、そこが山。 | I cannot see, so I listen to the audience breathe. When the breath stops, that is the peak of the story.
おなじ合戦を、千度かたりました。千度とも、はじめての朝のように語りはじめます。 | I have told the same battle a thousand times. Each time I begin as if it were the first morning.
絃を一本鳴らしたら、あとは黙る。余韻が、続きを語ってくれます。 | I pluck one string and fall silent. The echo tells the rest.
[biwa.near]
近ごろは、あなたさまの語りを、宿でまねておりましてな。 | These days I practice your way of telling, back at the inn.
[biwa.heart]
師は、最期に一言だけ申しました。「急ぐな」と。まだ、できておりませぬ。 | My teacher said only one thing at the end: "Do not hurry." I have not managed it yet.
[biwa.ask]
旅の異人に、語りの腕を試されましてな。あなたさまなら、どう語られます。 | A traveler from abroad tested me with this. How would you tell it?
弦を張りかえるたび、この問いに戻ってまいります。手をぬかぬとは、どういうことか、と。 | Every time I change a string, I come back to this question, and to what it means never to cut a corner.
[biwa.thanks]
……よい間でした。最後の静けさまで、あなたさまの話でございました。 | ...The pauses were beautiful. Even the silence at the end belonged to your story.
声の奥に、その日の空が見えました。目の見えぬわたくしに、でございますよ。 | Behind your voice I could see the sky of that day. I, who cannot see.
[yatai_a.hello]
へい、らっしゃい！　炭がいい具合だ。いま焼けるよ！ | Come in, come in! The coals are just right. It'll be ready in a moment!
おっ、殿さま！　煙いだろ。こっちこっち、煙は向こうへ流れるから！ | Hey, my lord! Smoky, eh? Over here, over here! The smoke blows the other way!
へい、いらっしゃい！　いい音だろ。腹が鳴ったら、食べごろだ。 | Come in! Nice sizzle, eh? When your stomach growls, it's ready.
[yatai_a.work]
串はね、返すのは一度きり。何度もさわると、うまい汁が逃げちまう。 | You turn a skewer just once. Fuss with it, and the good juices run away.
匂いが看板さ。風上に店を出すのが、こつだよ。 | The smell is my signboard. The trick is to set up shop upwind.
[yatai_a.near]
殿さまの分は、いつもいちばん端で、じっくり焼いてるんだ。 | I always cook yours at the edge, my lord, nice and slow.
[yatai_a.heart]
火事で店をなくしてね。残ったのが、この焼き台ひとつ。なに、これがありゃ十分だった。 | I lost my shop in a fire. This grill was all that was left. It turned out to be enough.
[yatai_a.ask]
焼けるまでの間に、ひとつ聞かせとくれ。異人さんに、こう言われてさ。 | While it cooks, help me out. A foreigner asked me this.
炭の番ってのは、手は熱くて、頭はひまでね。こんな問いばっかり考えてる。殿なら、どう動いた？ | Minding the coals, your hands are hot and your head's got nothing to do. I keep turning this one over. What did you do, my lord?
[yatai_a.thanks]
いけねえ、聞きいって焦がすところだった！　うまい話だねえ。 | Whoa, I nearly let it burn, I was listening so hard! That was a tasty one.
いい焼き加減だ。外はこうばしくて、中は熱い。そういう話だよ、いまのは。 | Done just right. Crisp outside and hot in the middle. That's the kind of story it was.
[yatai_a.shina]
味噌をぬった豆腐と、川魚の串。炭の上で、じゅうっと音がする。 | Skewers of river fish, and tofu brushed with miso. They hiss over the coals.
[yatai_b.hello]
いらっしゃいまし。熱いお茶に、できたてのお団子。どうぞ、ひと休み。 | Welcome. Hot tea and fresh dumplings. Do sit and rest a while.
あら、お殿さま。ちょうど、鉄瓶が鳴りはじめたところです。 | Oh, my lord. The kettle has just begun to sing.
いらっしゃいまし。甘いのと、香ばしいのと。迷っている間も、おいしいものですよ。 | Welcome. Sweet or toasted? Even making up your mind is delicious.
[yatai_b.work]
お茶は、その人の顔を見てからいれます。急いでいる人には、ぬるめに。 | I look at your face before I pour. For someone in a hurry, I make it a little cooler.
お団子は四つ。五つめが食べたいと思うところで、おしまいにするんです。 | Four dumplings to a stick. I stop just where you'd wish for a fifth.
[yatai_b.near]
お殿さまのお湯呑、こちらに取ってあるんですよ。 | I keep a cup here just for you, my lord.
[yatai_b.heart]
母が、この道ばたで三十年、お茶を出しておりました。同じ場所に、同じ湯気を立てていたくて。 | My mother served tea on this roadside for thirty years. I want the same steam rising from the same place.
[yatai_b.ask]
お茶のおかわりのあいだに、ひとつだけ。旅の方に、こう聞かれましてね。 | Just one thing, while I refill your cup. A traveler asked me this.
いつかお客さまに、こう聞かれたらうれしいな、と思っていて。練習のお相手を、お願いできますか。 | I'd be so happy if a customer asked me this one day. Would you practice with me?
[yatai_b.thanks]
まあ、お茶が冷めるのも忘れて、聞いてしまいました。 | Oh my, I listened until the tea went cold.
母に聞かせたかった。そう思うお話は、めったにございません。 | I wish my mother could have heard that. I don't often think so.
[yatai_b.shina]
みたらし、よもぎ、あん。湯気のむこうで、鉄瓶がしゅんしゅんと鳴いている。 | Soy glaze, mugwort and red bean. Behind the steam, an iron kettle hums.
[yatai_c.hello]
おう、寒いか、腹がへったか。どっちでも、これ一杯でなおるよ。 | Hey! Cold? Hungry? Either way, one bowl of this will fix it.
おう、殿さまかい。あわてなくていいぜ。鍋は、逃げやしねえ。 | Hey, my lord. No rush. The pot isn't going anywhere.
へい、らっしゃい。今日のは、うめえぞ。……まあ、昨日も、そう言ったけどな。 | Come in! Today's is a good one. ...Mind you, I said that yesterday too.
[yatai_c.work]
この鍋の汁は、十年つぎ足してる。一日だって、空にしたことはねえ。 | I've been topping up this broth for ten years. The pot has never been empty, not for a day.
捨てるところなんて、ねえんだよ。大根の皮だって、いちばんいい漬物になる。 | Nothing gets thrown away. Even the radish peel makes the best pickles.
[yatai_c.near]
殿の話、となりの客にも聞かせてやったよ。泣きながら、おかわりしてたぜ。 | I told your story to the fellow next to you. He cried, and then he asked for seconds.
[yatai_c.heart]
飲めねえんだ、おれは。でもな、人が飲んで、ほどける顔が好きでよ。 | I can't drink, you know. But I love how people's faces loosen when they do.
[yatai_c.ask]
酔ったついでに、異人さんがこう聞いてきてね。おれの頭じゃ、答えが出ねえ。 | A foreigner who'd had a few asked me this. It's too much for my head.
鍋の底まできれいに食った客が、こう言い残してった。足りねえなりに、なんとかした話、あるかい。 | A fellow who ate right down to the bottom of the pot left me with this. Got a story about making do?
[yatai_c.thanks]
くうっ、しみるねえ。鍋より熱いや。 | Ahh, that goes right through me. Hotter than the stew!
ありもので、そこまでやったか。……おれの鍋と、気が合いそうだ。 | You did all that with what you had? ...You and my pot would get along.
[yatai_c.shina]
大根、こんにゃく、貝の煮込み。となりで、徳利が湯につかっている。 | Radish, konjac and clams, simmering together. Beside them, sake bottles warm in hot water.
`;
/** everybody else: what people of each kind say about themselves, and the small phrases of any conversation */
const CASTLE_SMALL_TALK = `
[me.p_chonin]
おれかい。裏の長屋で建具をやってる。戸がきしんだら、呼んでくんな。 | Me? I make doors and screens, back in the row houses. Call me if one creaks.
越してきて二年めです。やっと、ただいまって言う相手ができました。 | This is my second year here. I finally have someone to say "I'm home" to.
使いの途中なんです。でも、旦那には黙っててくださいね。もうちょっと、しゃべってたい。 | I'm on an errand. Don't tell my master, will you? I'd like to chat a bit longer.
火消しの纏持ちをやってます。火事のないのが、いちばんの手柄でさ。 | I carry the standard for the fire brigade. Our best nights are the ones with no fires.
彫師の修業中です。今日は朝から、鼻ばっかり三十も彫りました。 | I'm learning to cut woodblocks. I've carved thirty noses since this morning, and nothing else.
貸本を背負って歩いてます。いいところで「つづく」なんで、毎度しかられるんですよ。 | I carry books from door to door and lend them. They always stop at the good part, and I'm the one who gets scolded.
豆腐屋の二代めです。親父の味には、あと十年だそうで。 | I'm taking over my father's tofu shop. He says I need ten more years to match his.
釣りの帰りです。え、魚ですか。……逃がしてやったんですよ。 | I'm on my way home from fishing. The fish? ...I let them go.
飛脚の見習いでさ。京まで六日。いつか、五日で走ってみせます。 | I'm training to be a courier. It's six days to Kyoto. Someday I'll do it in five.
大家をやってます。家賃の話より、夫婦げんかの仲裁のほうが多いねえ。 | I'm a landlord. I spend less time on rent than on settling quarrels.
じつは、歌をよむんです。五七五までは、すっと出る。そのあとが、出ない。 | The truth is, I write poems. The first three lines come easily. The last two never do.
植木屋です。松の枝は、十年先の形を思いながら切るんですよ。 | I'm a gardener. When I cut a pine branch, I picture how it will look in ten years.
湯屋の釜焚きです。熱い、ぬるいと言いながら、みんな笑って帰ります。 | I heat the water at the bathhouse. Too hot, too cold, they say, and then they all go home smiling.
傘の張り替えに行くところです。破れても、骨がしっかりしてりゃ直るんです。 | I'm off to have an umbrella repaired. Even a torn one can be fixed if the ribs are good.
迷ったんじゃないですよ。この町が、来るたびに大きくなるんです。 | I'm not lost. This town just gets bigger every time I come.
似顔絵かきです。お殿さま、ちょいと右を向いて。……うん、いい耳だ。 | I draw portraits. Turn a little to the right, my lord. ...Yes, good ears.
[me.p_onna]
お豆腐を買いに出て、もう三人と立ち話。帰るころには、お鍋が冷めてますねえ。 | I came out for tofu, and I've already stopped to chat three times. The pot will be cold when I get home.
髪結いをしています。頭をさわると、その人の悩みがだいたい分かるんですよ。 | I'm a hairdresser. When I touch someone's head, I can usually tell what worries them.
機織りをしています。縞を一本まちがえると、三日前まで戻るんですよ。 | I'm a weaver. One wrong stripe, and I have to go back three days.
三味線を習いはじめました。となりの猫だけは、最後まで聞いてくれます。 | I've started learning the shamisen. The cat next door is the only one who stays to the end.
うちの子が寺子屋へ通いだしましてね。わたしも、こっそり一緒に習っているんです。 | My child has just started school. I'm secretly learning along with him.
漬物なら、まかせてください。うちのぬか床は、おばあちゃんの代からです。 | Leave the pickles to me. Our rice-bran bed goes back to my grandmother's day.
仕立物をしています。人の着物ばかり縫って、自分のは、まだ袖がありません。 | I'm a seamstress. I'm always sewing for other people, and my own kimono still has no sleeves.
お団子を三串だけ、と思って出てきたんですけどねえ。五串になりました。 | I came out for just three sticks of dumplings. ...Well, now it's five.
産婆をしています。この通りの子は、ほとんど、わたしが最初に抱いたんですよ。 | I'm a midwife. I was the first to hold almost every child on this street.
妹に文を書くんです。この町に越しておいでって、もう四度め。 | I'm writing to my little sister. It's the fourth time I've told her to move here.
朝いちばんに井戸へ行くとね、水が甘いんです。 | If you go to the well first thing in the morning, the water tastes sweet.
傘を忘れて出てきても、だれかが半分、入れてくれるんです。そういう町なんですよ。 | When I forget my umbrella, somebody always shares theirs. It's that kind of town.
うちの人は無口でね。でも、お味噌汁のおかわりだけは、かならず言うんです。 | My husband hardly speaks. But he never forgets to ask for more miso soup.
そろばんを習っています。いつか、小さなお店を持ちたくて。 | I'm learning the abacus. I want to have a little shop of my own someday.
[me.p_kasa]
照る日も、雪の日も、これがないと。この傘、井戸端で評判なんですよ。 | Sun or snow, I can't go out without it. Everyone at the well admires this parasol.
お芝居の帰りなんです。まだ胸がどきどきしています。 | I'm on my way home from the theater. My heart is still racing.
舟遊びの帰りです。川風が気持ちよくて、つい長居をしました。 | I've been out on the river. The breeze was so nice that I stayed longer than I meant to.
踊りのお稽古の帰りなんです。扇をひらくだけで、半年かかりました。 | I'm coming home from my dance lesson. It took me half a year just to learn to open the fan.
呉服屋を三軒まわって、結局、最初のお店のに決めました。 | I went to three kimono shops, and in the end I chose the one from the first.
日傘の下って、小さなお部屋みたいでしょう。考えごとに、ちょうどいいんです。 | Under a parasol is like a little room of your own, isn't it? It's perfect for thinking.
お琴の先生が、きびしくて。でも、よく弾けた日は、ちゃんとほめてくださるんです。 | My koto teacher is strict. But on the days I play well, she tells me so.
文を届けに行くところです。自分で渡すって言ったのに、足がすすまなくて。 | I'm taking a letter to someone. I said I'd hand it over myself, but my feet won't move.
[me.p_samurai]
非番でござる。非番の日にかぎって、甘いものが食いとうなる。 | I am off duty. It is always on my day off that I want something sweet.
算盤のほうが、刀より得意でござる。大きな声では申せぬが。 | I am better with an abacus than with a sword. I do not say so loudly.
国元の母へ文を書いておるが、書き出しで、もう三日でござる。 | I am writing to my mother back home. I have been stuck on the first line for three days.
剣の師に「力みが抜けた」とほめられ申した。……じつは、寝不足でござった。 | My teacher praised me for losing my stiffness. ...In truth, I had not slept.
祖父の刀を差しておりまする。抜いたことは、いちどもござらぬ。それが誇りで。 | I carry my grandfather's sword. I have never once drawn it, and I am proud of that.
近ごろ、異国の言葉を習うておる。「サンキュー」。……いかがでござる。 | I have been learning a foreign language. "Thank you." ...How was that?
評定で、はじめて意見を申した。声は裏返り申したが、通り申した。 | I spoke up in council for the first time. My voice cracked, but they agreed with me.
娘に凧を作ると約束いたした。兵法より、よほどむずかしい。 | I promised to make my daughter a kite. It is much harder than military strategy.
道を覚えるのが苦手でござる。……いや、迷うてはおらぬ。見回りでござる。 | I am not good with directions. ...No, I am not lost. I am on patrol.
稽古より、早起きのほうが、よほどこたえまする。 | Training is nothing. It is getting up early that is hard.
[me.p_ashigaru]
足軽組の、いちばん若いもんです。足だけは、だれにも負けません。 | I'm the youngest foot soldier. Nobody beats me at running, though.
旗持ちです。風の強い日は、旗のほうが、こっちを持ってます。 | I carry a banner. On windy days, the banner carries me.
槍の稽古で、今日は二百ぺん突きました。もう、腕がひとの腕みたいです。 | I did two hundred thrusts with the spear today. My arms feel like somebody else's.
田んぼの手伝いと、足軽の掛け持ちです。どっちも、足腰ですから。 | I work in the paddies, and I'm a foot soldier too. Both are all about strong legs.
陣笠に雨のあたる音がね、けっこう好きなんです。 | I really like the sound of rain on my war hat.
夜番のとき、城の上の星が、いちばんきれいです。 | The stars over the castle are at their best when I'm on night watch.
初めての給金で、おふくろに櫛を買いました。 | With my first pay, I bought my mother a comb.
[me.p_botefuri]
朝は豆腐、昼は金魚、夕方は風鈴。一日で三つの声を使いわけるんでさ。 | Tofu in the morning, goldfish at noon, wind chimes in the evening. I need three voices a day.
天秤棒ってのは、肩じゃなくて腰でかつぐんです。三年かかって、わかりました。 | You carry the pole with your hips, not your shoulders. It took me three years to work that out.
声を聞けば、どこの角にいるかわかるって言われます。ちょいと自慢でさ。 | People say they can tell which corner I'm on by my voice. I'm a little proud of that.
しじみは、朝のうちに売りきるんでさ。昼に残ってたら、うちの晩めしです。 | I have to sell the clams in the morning. Whatever's left at noon is our supper.
売り声が小さい日は、腹がへってる日。すぐ、ばれちまう。 | When my voice is small, it means I'm hungry. Everybody can tell.
雨の日は売れねえけど、軒下で、知らない人と仲よくなれるんでさ。 | I don't sell much in the rain, but I make friends under the eaves.
昼までに荷が空っぽになるとね、空まで軽く見えるんです。 | When my load is empty by noon, even the sky looks light.
[me.p_ninsoku]
米俵なら二つ、噂話なら百でも運ぶぜ。 | I can carry two bales of rice, or a hundred bits of gossip.
でかい石は、声をそろえて引くんだ。ばらばらの十人より、そろった五人だぜ。 | When we pull a big stone, we call out together. Five men in step beat ten on their own.
仕事のしまいに、きゅっと一杯。それだけ考えて歩いてるよ。 | A good drink at the end of the day. That's all I'm thinking about.
城の石垣の、下から三段めの丸いやつ。あれ、おれが運んだんだ。 | See the castle wall? The round stone, third row from the bottom. I carried that one.
力はな、入れるより、抜くほうがむずかしいんだ。 | Using your strength is easy. Letting go of it is the hard part.
おれの掛け声で、十人が一度に動くんだぜ。気持ちいいだろ。 | One shout from me, and ten men move at once. Feels good, you know.
草鞋は三日で一足だめになる。でも、運んだもんは残るからな。 | I go through a pair of straw sandals in three days. But the things I've carried are still standing.
[me.p_hyakusho]
町へ出るのは、月に三度でさ。帰ったら、子どもらに町の話をせがまれるんで。 | I come to town three times a month. When I get home, the kids beg me for news.
大根を売りにきました。土つきのほうが、日もちしますよ。 | I'm here to sell radishes. They keep longer with the dirt still on.
雨のつぎの朝は、田んぼが鏡になるんです。いちど、見にいらしてください。 | The morning after rain, the paddies turn into mirrors. Come and see them sometime.
うちの牛は、わしより道を知ってる。帰りは、まかせっきりでさ。 | My ox knows the road better than I do. I let him take us home.
今年の茄子は、だれかに見せたいくらいの器量よしでね。 | This year's eggplants are so handsome that I want to show them to somebody.
蛙が鳴くと、あしたは雨。これ、まず外れません。 | When the frogs sing, it rains the next day. They're hardly ever wrong.
稲は足音を聞いて育つ、って言いましてね。毎日、歩くんです。 | They say rice grows by listening to footsteps. So I walk the paddies every day.
[me.p_shonin]
近江から来ました。天秤棒一本で始めて、今は蔵が二つ。つぎは、船がほしい。 | I came from Omi with nothing but a carrying pole. Now I have two storehouses. Next, I want a ship.
算盤は嘘をつきません。つくのは、たいてい、はじく指のほうでして。 | An abacus never lies. It's usually the fingers that do.
値を下げるより、訳を話すほうが、よく売れます。 | I sell more by explaining the price than by lowering it.
得意先を一軒まちがえましてね。ところが、そこがまた、いいお客になりまして。 | I knocked on the wrong door once. That house became one of my best customers.
仕入れの帰りです。いい品は、触る前に、もう分かるんですよ。 | I'm back from buying stock. With good things, you know before you even touch them.
帳面を閉じたあとの、お茶の一杯。商いは、そのためにやってるようなもんです。 | A cup of tea after I close the books. That's really why I'm in business.
[me.p_shokunin]
桶を作ってます。水がもれないのは当たり前。持って軽いのが、いい桶なんです。 | I make buckets. Not leaking is the least you can ask. A good one is light in the hand.
左官です。壁は、乾くまでが仕事。急がせると、ひびが入るんでね。 | I'm a plasterer. The job isn't over until the wall is dry. Rush it, and it cracks.
屋根屋です。上から見ると、この町、ほんとにきれいなんですよ。 | I'm a roofer. This town is beautiful from up there.
鑿を研ぐのに半日。削るのは、あっという間。それで、いいんです。 | I spend half a day sharpening the chisel, and the cutting takes no time. That's how it should be.
親方に「もういっぺん」と言われなくなったら、それはそれで、さびしくてね。 | When the master stopped saying "do it again," I actually missed it.
釘を一本も使わずに組んだ門があるんです。どこかって？　見つけてみてくださいよ。 | There's a gate in town built without a single nail. Where? See if you can find it.
[me.p_so]
托鉢の途中です。今日は、握り飯を三つと、よい話を二ついただきました。 | I am collecting alms. Today I have been given three rice balls and two good stories.
鐘をつく前に、ひと呼吸おきます。その間が、いちばん難しいのです。 | I take one breath before I strike the bell. That pause is the hardest part.
庭を掃くそばから、葉が落ちてまいります。それで、よいのです。 | Leaves fall where I have only just swept. That is as it should be.
経を忘れた日は、空を見ます。すると、思いだします。 | On days when I forget the words of a sutra, I look at the sky. Then they come back.
若いころは話し下手でしてな。今もそうですが、聞き上手にはなりました。 | I was a poor speaker when I was young. I still am, but I have become a good listener.
門前の小僧に、わたしのほうが習うております。 | I find that I am the one learning from the boys at the gate.
[me.p_kodomo]
ひみつきち、見る？　……やっぱりだめ。ひみつだもん。 | Want to see my secret base? ...No, you can't. It's a secret.
[me.kodomo]
おいら、七つ！　こんど、町でいちばん高く凧をあげるんだ。 | I'm seven! I'm going to fly my kite higher than anybody in town.
いろはの「ぬ」まで書けるようになったよ。「ぬ」って、むずかしいんだ。 | I can write my letters as far as "nu" now. "Nu" is really hard.
きのう、川でこーんな大きい魚を見た！　ほんとだってば！ | Yesterday I saw a fish THIS big in the river! I'm not making it up!
大きくなったら、船のりになるんだ。おとのさまに、おみやげ買ってくるね。 | When I grow up, I'm going to be a sailor. I'll bring you a present, my lord.
雨がふると、みずたまりで船のきょうそうするんだ！ | When it rains, we race boats in the puddles!
おいら、はしるの、はやいよ。きのう、犬にかった！ | I'm a fast runner. I beat a dog yesterday!
せんせいがね、まちがえた字は宝ものだって。おいら、宝ものだらけだ。 | My teacher says every letter you get wrong is a treasure. I have a LOT of treasure.
じいちゃんが、こま回し教えてくれるの。じいちゃん、すっごくうまいんだ。 | Grandpa's teaching me to spin tops. He's amazing at it.
[me.musume]
あたい、六つ！　おとのさまって、ほんとに毎日お話ししてるの？ | I'm six! Do you really tell a story every day, my lord?
お手玉、三つまでできるよ。おっかさんは五つ！ | I can juggle three beanbags. My mom can do five!
この髪、おねえちゃんが結ってくれたの。かわいいでしょ。 | My big sister did my hair. Isn't it cute?
大きくなったら、船にのって、えいごでおしゃべりするの。 | When I grow up, I'm going to sail on a ship and talk to everyone in English.
お人形のおなまえ、考えてるの。おとのさまなら、なんてつける？ | I'm thinking of a name for my doll. What would you call her, my lord?
きのうね、にじの足、さがしにいったの。もうちょっとだったのに。 | Yesterday I went to find the end of the rainbow. I almost got there.
おっかさんのお店、てつだってるの。「いらっしゃいませ」って、言えるんだよ。 | I help at my mom's shop. I can say "Welcome!" all by myself.
妹ができたの！　ちっちゃくて、ずっとねてるの。 | I have a baby sister now! She's tiny, and she sleeps all the time.
[me.p_nanban]
ワタシ、船デ、コック、シテイマス。味噌、トテモ、難シイ。 | I cook on the ship. Miso is very difficult.
星ヲ見テ、船ヲ進メマス。日本ノ星モ、同ジ星デス。ウレシイ。 | I steer by the stars. The stars over Japan are the same ones. That makes me happy.
オ箸、三日デ、覚エマシタ。豆ハ、マダ、無理デス。 | I learned to use chopsticks in three days. Beans are still too much for me.
[me.p_bateren]
ワタシ、本ヲ一冊、抱エテ来マシタ。イマハ、日本ノ言葉ノ帳面ガ、十二冊デス。 | I came with one book in my arms. Now I have twelve notebooks full of Japanese words.
遠イ国ノ母ニ、手紙ヲ書キマス。届クノハ、二年アト。ソレデモ、書キマス。 | I write letters to my mother, far away. They take two years to reach her. I write them all the same.
[me.p_min]
茶を売りに来て、お茶を習っています。おかしいでしょう。 | I came to sell tea, and now I'm studying it. Funny, isn't it?
この町の絵を、故郷の母に送りました。「ほんとうに？」と返事が来ました。 | I sent my mother back home a picture of this town. She wrote back, "Really?"
[me.p_joseon]
通詞をしております。三つの国の言葉で、同じ冗談を言えます。笑うところは、違いますが。 | I am an interpreter. I can tell the same joke in three languages. People laugh in different places, though.
この町の歌を、ひとつ覚えて帰りたいのです。みなさん、よく歌いますね。 | I would like to learn one song before I go home. People here sing so much.
[me.guest]
ここのなじみでね。家にいるより、長くいるよ。 | I'm a regular. I spend more time here than at home.
はじめて来たんです。いい店ですねえ。 | It's my first time. Nice place, isn't it?
ひとりで来たのに、帰りはいつも三人連れですよ。ここは、そういう店です。 | I always come alone and leave with two friends. It's that kind of place.
待ちあわせなんです。……もう半刻、待ってますけどね。 | I'm meeting someone. ...I've been waiting an hour, mind you.
[me.hand]
奉公にあがって三年です。やっと、奥の棚をさわらせてもらえました。 | This is my third year in service. They finally let me touch the back shelf.
いつか、自分の店を持ちたいんです。……あ、いまのは内緒で。 | I want my own shop one day. ...Oh, please don't repeat that.
掃除は、すみからやるんです。まんなかは、みんなが見てますからね。 | I clean the corners first. Everybody looks at the middle anyway.
お客さんの名前、もう百人おぼえました。顔とは、まだ合いませんけど。 | I've learned a hundred customers' names. I just can't match them to the faces yet.
[me.retainer]
殿の御前、恐れ多うござります。……が、昨日のお話、まことに面白うござりました。 | I hardly dare to speak before you, my lord. ...But your story yesterday was wonderful.
末席の者にござります。いつか、殿のように話してみとうござります。 | I sit in the lowest place. One day I would like to speak the way you do.
[me.crowd]
しっ、いま、いいところ！ | Shh! This is the good part!
お弁当、半分いかが？　長丁場ですからね。 | Would you like half my lunch? It's a long play.
[me.actor]
（役者は、見得を切ったまま、目だけでこちらに笑いかけた） | (Holding the pose, the actor smiles at you with nothing but the eyes.)
[irasshai]
いらっしゃいませ。 | Welcome!
へい、いらっしゃい。 | Come in, come in!
どうぞ、ごゆっくり。 | Please take your time.
ようこそ。手にとって、ごらんください。 | Welcome. Feel free to pick things up and look.
[irasshai.niuri]
いらっしゃい。あいてる所へ、どうぞ。 | Welcome! Sit anywhere you like.
お、いいところへ。ちょうど煮えたよ。 | Perfect timing! It's just come off the fire.
[irasshai.yado]
ようこそ、おいでなさいませ。 | Welcome to our inn.
お疲れでしょう。まずは、お足もとから。 | You must be tired. Let's see to your feet first.
[yobi.ezoshi]
さあさ、今朝あがったばかりの錦絵だよ。 | Come and see! Color prints, fresh off the blocks this morning!
続きものの三巻め、本日売り出しでございます。 | Volume three of the series goes on sale today!
[yobi.kusuri]
頭の痛み、腹の痛み、ようく効きますよ。 | For headaches and stomachaches, this works wonders.
季節の変わり目は、のどから来ます。お気をつけて。 | When the season turns, it starts in the throat. Take care.
[yobi.katana]
鍔に目貫、よいものが入っております。 | We have some fine sword guards and fittings in.
お腰のもの、ただで拝見いたします。 | May I look over your blade? There's no charge.
[yobi.kashi]
焼きたてのお団子、いかがですか。 | How about some dumplings, hot off the grill?
お茶うけに、饅頭はいかがです。 | Some buns to go with your tea?
[yobi.cha]
新茶でございます。香りだけでも、どうぞ。 | This is the new tea. Do stop, if only for the scent.
一服、いれましょうか。 | Shall I make you a cup?
[yobi.gofuku]
京から届いたばかりの反物ですよ。 | These fabrics have just arrived from Kyoto.
お似合いの色が、きっとございます。 | I'm sure we have a color that suits you.
[yobi.kome]
新米、入りました。よく炊けますよ。 | The new rice is in. It cooks up beautifully.
一升から、お届けにあがります。 | We deliver, even for a single measure.
[yobi.sake]
樽の口を、あけたところです。 | We've just tapped a fresh cask.
今年の酒は、できがいいですよ。 | This year's sake turned out well.
[yobi.ryogae]
重い銭を、軽い小判に。お替えしますよ。 | Trade your heavy coppers for light gold. We'll change them for you.
本日の相場は、こちらに出ております。 | Today's rate is posted right here.
[yobi.yaki]
ひとつずつ、絵がちがうんですよ。 | Each one is painted differently.
湯呑ひとつで、お茶がうまくなります。 | The right cup makes the tea taste better.
[yobi.kasa]
雨がふってからじゃ、遅いですよ。 | Don't wait until it rains!
きれいに張れました。見ていってください。 | This one turned out nicely. Come and have a look.
[yobi.oke]
たがの締めなおし、すぐやるよ。 | I can tighten those hoops right away.
水の漏らねえ桶なら、うちだ。 | If you want a bucket that never leaks, this is the place.
[yobi.niuri]
煮えたよ、煮えたよ。あったかいうちに、どうぞ。 | It's ready! Come and eat while it's hot!
おひとりですか。あいてますよ。 | Just yourself? We have room.
[yobi.nagaya]
おや、殿さま。ちらかってますが、あがってって。 | Oh, my lord! It's a mess in here, but do come in.
戸は、いつもあけっぱなしなんですよ。 | We always leave the door open.
[yobi.yado]
お泊まりは、お早めに。湯もわいております。 | Rooms fill up early! The bath is hot, too.
足をすすいで、ひと息ついてくださいな。 | Rinse your feet and rest a while.
[hello.street]
あっ、お殿さま。いいお日和で。 | Oh, my lord. Lovely weather today.
これはこれは、お殿さま。お散歩ですか。 | Well, well, my lord. Out for a walk?
わっ、本物だ。……あ、いや、ごきげんよう。 | Whoa, it's really you. ...I mean, good day.
お殿さま、ちょうど噂をしていたところですよ。 | My lord! We were just talking about you.
いい風が吹いてますねえ、お殿さま。 | What a nice breeze, my lord.
おや、お殿さま。今日は、お供なしですか。 | Oh, my lord. No attendants today?
お殿さま、足もとにお気をつけて。荷車が通りますよ。 | Watch your step, my lord. There's a cart coming through.
こんにちは、お殿さま。町が、また少しにぎやかになりましたね。 | Hello, my lord. The town is getting a little livelier, isn't it?
お殿さま、あの角の団子屋、もう行きました？　焼きたてですよ。 | My lord, have you tried the dumpling shop on the corner? They're fresh off the grill.
おっと、失礼を。空を見ながら歩いてたもんで。 | Oh, pardon me! I was looking up at the sky as I walked.
お殿さまも、こういう道を歩くんですねえ。なんだか、うれしいや。 | So you walk on streets like this too, my lord. That makes me happy, somehow.
ちょいと、そこのお方……って、お殿さまじゃないですか！ | Excuse me, sir... wait, you're the lord!
いらっしゃい……じゃなかった。つい、くせで。こんにちは、お殿さま。 | Welcome, what can I get... sorry, habit. Hello, my lord.
お殿さま、いま、そこの猫がおじぎしましたよ。ほんとですって。 | My lord, that cat just bowed to you. I'm serious.
ああ、よかった。だれかに話したくて、うずうずしてたんです。 | Oh, good. I've been dying to talk to somebody.
お殿さまに会ったって、隣のかみさんに言っても、信じないだろうなあ。 | If I tell my neighbor that I met the lord, she'll never believe me.
おや、いい顔してますねえ。なにか、いいことありました？ | You look cheerful, my lord. Did something good happen?
海を見に行くなら、南ですよ。潮の匂いのするほうへ。 | If you want to see the sea, go south. Just follow the smell of salt.
[hello.street.kodomo]
あっ、おとのさまだ！　ほんものだ！ | Look, it's the lord! It's really him!
おとのさま、こんにちは！　いま、かくれんぼしてるの。 | Hello, my lord! We're playing hide-and-seek.
ねえねえ、おとのさま。あのお城に、ほんとに住んでるの？ | Hey, my lord. Do you really live in that castle?
おとのさま、かけっこしよう！　あの角まで！ | Let's race, my lord! To that corner!
しーっ。いま、鬼から隠れてるところ。 | Shh! I'm hiding. Don't tell them.
おとのさま、これ見て！　まんまるの石、みつけた！ | Look at this, my lord! I found a perfectly round stone!
おとのさま、せがたかーい！　お空、さわれる？ | My lord, you're so tall! Can you touch the sky?
いま、お城ごっこしてるの。わたしが、おとのさま！ | We're playing castle. And I'm the lord!
ねえ、おとのさま。いちばんすきなお話って、どれ？ | Hey, my lord. Which story do you like best?
[hello.street.samurai]
これは、殿。町は、いたって静かにございます。 | My lord. All is quiet in the town.
殿、おひとりでございますか。お供いたしましょう。 | My lord, are you alone? Allow me to walk with you.
殿のお姿を見ると、背すじが伸びまする。 | I stand a little straighter when I see you, my lord.
おお、殿。……こほん。いや、団子など、食うてはおりませぬ。 | Oh, my lord. ...Ahem. No, I was not eating a dumpling.
殿。この辻は、それがしがお守りいたしておりまする。 | My lord. I keep watch over this corner.
殿、城下の見回りでございますか。ご精が出ますな。 | Looking around the town, my lord? You work hard.
殿の足どりの軽いこと。ついてまいるのが、ひと苦労にございます。 | You walk so lightly, my lord. It is hard to keep up with you.
[hello.street.so]
これは、お殿さま。よいお日和でございますな。 | Ah, my lord. A fine day, is it not?
足の向くまま、でございますか。それも、よい修行です。 | Walking where your feet take you? That is good training, too.
お殿さま。よい声は、よい呼吸からでございますな。 | My lord. A good voice begins with a good breath.
お寺から猫がいっぴき、ついてきてしまいましてな。 | A cat has followed me all the way from the temple.
[hello.street.kuge]
おや、殿。このようなところで、お目にかかろうとは。 | Why, my lord. I did not expect to meet you here.
殿も、そぞろ歩きでございますか。わたくしも、風に誘われまして。 | Out for a stroll, my lord? The breeze called me out as well.
殿の町は、物音までが、どこか雅でございますな。 | Even the sounds of your town have something graceful about them, my lord.
[hello.street.nanban]
オー、トノサマ！　コンニチハ。ニホンゴ、スコシ、デキマス。 | Oh, my lord! Hello. I speak a little Japanese.
トノサマ、コノ町、トテモ、キレイデス。 | My lord, this town is very beautiful.
[hello.street.min]
お殿さま、ごきげんよう。唐人町の饅頭が、ちょうど蒸しあがりましたよ。 | Good day, my lord. The steamed buns in the Ming quarter are just ready.
お殿さま。この町の人は、よそから来た者にも、よく声をかけてくれますね。 | My lord, people here have a word even for those who come from far away.
いま、この国のことわざを、ひとつ覚えました。「話し上手は、聞き上手」。故郷でも、おなじことを言います。 | I have just learnt one of your proverbs, my lord: "A good talker is a good listener." We say the same back home.
[hello.street.joseon]
お目にかかれて光栄です、お殿さま。 | It is an honor to meet you, my lord.
お殿さま。この町の人は、よく話して、よく笑いますね。 | My lord, the people of this town talk a great deal, and laugh a great deal.
窯の火ばかり見ておりましたら、外の風が恋しくなりまして。 | I had been watching the kiln for so long that I missed the wind, my lord.
[hello.night]
こんな夜ふけに、お供もつけずに。提灯、お持ちしましょうか。 | Out so late, and all alone? Shall I hold the lantern for you?
いい月ですねえ、お殿さま。 | Isn't the moon lovely, my lord?
お殿さま、そっちは暗いですよ。こちらの灯のほうへ。 | It's dark over there, my lord. Come closer to the light.
まだ起きてる家が、けっこうありますねえ。なんだか、ほっとします。 | There are still quite a few houses awake. It's comforting, somehow.
夜鳴きそばの匂いに、つられちまって。 | The smell of the late-night noodle stall pulled me outside.
しーっ。いま、波の音を聞いてたんです。 | Shh. I was listening to the waves.
眠れなくてね。ちょいと、星をかぞえてました。 | I couldn't sleep, so I was counting the stars.
[hello.night.kodomo]
もう寝なさいって言われたけど、おとのさまが見えたから、出てきちゃった。 | They told me to go to bed, but I saw you and came out!
おつかいの帰りだよ。ぜんぜん、こわくないもん。……ちょっとだけ。 | I'm coming back from an errand. I'm not scared at all. ...Just a little.
おとのさま、お星さま、いくつまでかぞえた？ | My lord, how many stars have you counted?
[hello.night.samurai]
殿、夜道は冷えまする。お羽織を、お召しくだされ。 | My lord, the night is cold. Please put on your jacket.
夜回りの最中にございます。火の用心は、ぬかりなく。 | I am on night patrol, my lord. We are keeping a careful watch for fire.
殿。月明かりの城も、よいものにございますな。 | My lord. The castle is beautiful in the moonlight too, is it not?
[hello.night.so]
月を見ておりました。お殿さまも、でございますか。 | I was looking at the moon. Were you doing the same, my lord?
[hello.night.kuge]
今宵の月は、もう歌になっておりますな。殿も、一首いかがです。 | Tonight's moon is a poem already, my lord. Will you add a verse to it?
夜の町は、墨絵のようでございますな。灯のところだけが、金泥で。 | By night the town is like an ink painting, with gold only where the lamps are.
[hello.night.min]
よい晩です、お殿さま。故郷でも、いまごろは同じ月を見ております。 | Good evening, my lord. Back home they are looking at the same moon now.
[hello.night.joseon]
よい晩です、お殿さま。静かな夜は、遠くの声まで、よく聞こえます。 | Good evening, my lord. On a quiet night one hears even the voices far away.
[hello.night.nanban]
トノサマ、コンバンハ。提灯ノ町、夢ミタイデス。 | Good evening, my lord. All these lanterns are like a dream.
[hello.again]
やあ、また会いましたね。うれしいなあ。 | Oh, we meet again. I'm so glad.
お待ちしてましたよ。今日は来てくださる気がしてたんです。 | I've been waiting. I had a feeling you'd come today.
お顔を見ると、ほっとしますよ。 | It's a relief to see your face.
ほら、やっぱり来てくれた。さっき、そう言ってたところなんです。 | See? You came. I was just saying you would.
あら、もう、すっかり顔なじみですねえ。 | Well, we're old friends by now.
このあいだの続き、まだ話し足りなかったんです。 | I still had more to tell you from last time.
覚えていてくだすったんですね。ありがとうございます。 | You remembered me. Thank you.
[hello.again.kodomo]
あっ、また来てくれた！　おとのさま、あそぼ！ | You came back! Play with me, my lord!
おとのさま、きのうのお話、もういっぺん聞きたい！ | My lord, I want to hear that story one more time!
おっかさんに、おとのさまとお友だちって言ったら、ひっくりかえってた！ | I told my mom that you and I are friends, and she almost fell over!
[hello.again.samurai]
殿。また、お声をかけていただけるとは。 | My lord. You honor me by speaking to me again.
おお、殿。今日あたり、お会いできる気がしておりました。 | Ah, my lord. I had a feeling I would see you today.
殿。先日のお言葉、いまも胸にございまする。 | My lord. I still carry the words you gave me the other day.
[hello.again.so]
またお目にかかれましたな。ご縁でございます。 | We meet again. There must be a bond between us.
おや、また。道というものは、ちゃんとつながっておりますな。 | Ah, you again. Roads really do meet, don't they?
[hello.again.nanban]
トノサマ！　マタ会エテ、ウレシイデス。 | My lord! I am happy to see you again.
[ask.street]
寺子屋の先生に、こう聞かれて困っております。お殿さまなら、なんとお答えになりますか。 | The teacher asked me this, and I don't know what to say. How would you answer it?
湊で異人さんに聞かれたんですけどね。どう答えたらいいんでしょう。 | A foreigner at the harbor asked me this. What should I have said?
旅の人に、こんなことを聞かれましてね。うまく言えなくて、くやしくて。 | A traveler asked me this. I couldn't put it well, and it's been bothering me.
息子の稽古を手伝っていたら、この問いが出たんです。お手本を聞かせてもらえませんか。 | I was helping my son practice, and this question came up. Would you show us how it's done?
これ、むずかしくありません？　みんなで考えたんですけど、答えがばらばらで。 | Isn't this a hard one? We all thought about it, and everyone had a different answer.
[ask.street.kodomo]
せんせいに、えいごでこう聞かれたの。おとのさま、わかる？ | My teacher asked me this in English. Do you know the answer, my lord?
ねえ、これ、えいごでなんて答えるの？　おしえて！ | Hey, how do you answer this in English? Tell me!
[ask.street.samurai]
異国の使者に、こう問われたとき。殿なら、いかがお答えになりますか。 | If a foreign envoy asked you this, my lord, how would you answer?
評定の場で、こう問われたら。それがし、いまだ答えが定まりませぬ。 | If someone asked me this in council... I still have no answer, my lord.
[ask.street.so]
ひとつ、問答をいたしましょう。お殿さまなら、なんとお答えになりますかな。 | Let me put one question to you. How would you answer it, my lord?
[ask.street.nanban]
トノサマ、英語デ、ヒトツ、聞イテモ、イイデスカ。 | My lord, may I ask you something in English?
[thanks.street]
なるほどなあ。わたしも、明日だれかに話してみます。 | I see! I'll tell someone about it tomorrow.
いやあ、立ち話で聞くには、もったいない話でした。 | That was too good a story to hear standing in the street.
目に浮かびましたよ。まるで、そこにいたみたいに。 | I could picture it. It was as if I'd been there.
最後のひとことで、ぐっときました。 | That last line really got me.
うちの者にも、聞かせてやりたい話でした。 | I wish my family could have heard that.
[thanks.street.kodomo]
すっごーい！　あした、みんなに話していい？ | Wow! Can I tell everyone tomorrow?
おとのさま、えいご、じょうず！　もういっかい！ | My lord, your English is so good! One more time!
[thanks.street.samurai]
お見事にございます。しかと、胸に刻みました。 | Splendid, my lord. I will remember every word.
短くとも、芯のあるお話。見習いとうございます。 | Short, and yet strong at the core. I would like to learn from that.
[thanks.street.so]
よいお話でございました。お声に、まことがございます。 | A fine story. There is truth in your voice.
[thanks.street.nanban]
スバラシイ！　トノサマノ話、国ノ友ダチニ、書キマス。 | Wonderful! I will write to my friends at home about your story.
[bye]
またいらしてくださいね。 | Please come again.
それじゃ、またね。 | Well then, see you.
お気をつけて。 | Take care.
寄り道、いいのが見つかるといいですね。 | I hope you find something good along the way.
今日のこと、うちの者にも話してやります。 | I'll tell my family all about this.
じゃ、わたしも、もうひと仕事。 | Well, I'd better get back to work, too.
[bye.kodomo]
またね、おとのさま！　あしたも来てね！ | See you, my lord! Come back tomorrow!
ばいばーい！　……あ、鬼に見つかっちゃう！ | Bye-bye! ...Oh no, they'll find me!
つぎは、おとのさまが鬼だからね！ | Next time you're it, my lord!
[bye.samurai]
はっ。道中、お気をつけて。 | Yes, my lord. Please take care on your way.
それがしも、持ち場へ戻りまする。 | I shall return to my post.
殿のお背中、ここからお見守りいたしまする。 | I will watch over you from here, my lord.
[bye.so]
お気をつけて。よい道中を。 | Take care, my lord. May your road be a good one.
[bye.kuge]
では、また。ごきげんよう。 | Until next time, then. Farewell.
[bye.nanban]
アリガトウ、トノサマ。サヨウナラ！ | Thank you, my lord. Goodbye!
[gift]
まあ、わたしに？　ありがとうございます。大事にいただきます。 | Oh, for me? Thank you. I'll enjoy every bit of it.
こいつはうれしい。お殿さまから手土産とは、孫の代まで自慢できます。 | This makes me happy. A gift from the lord! My grandchildren will hear about it.
[gift.kodomo]
わあっ、いいの？　おっかさんに見せてくる！ | Wow, can I really have it? I'm going to show my mom!
[gift.samurai]
もったいのうございます。家宝にいたします。 | I am not worthy, my lord. It will be a family treasure.
[gift.so]
ありがたく頂戴いたします。みなで、分けていただきましょう。 | I accept it gratefully. We will all share it.
[gift.nanban]
オオ、アリガトウ！　大切ニ、シマス。 | Oh, thank you! I will take good care of it.
[yobi.ame]
飴だよ、飴細工だよ！　鶴に、兎に、金魚もできるよ！ | Candy, candy! I can make a crane, a rabbit, even a goldfish!
ひと息で、命がはいるよ。見ておいで！ | One breath, and it comes alive. Come and watch!
[yobi.gei]
さあさあ、見ていっておくれ！　お代は、見てのお帰り！ | Come and watch! Pay what you like on the way out!
いつもより、よけいにまわしております！ | We're spinning it extra long today!
[yobi.saru]
さあ、次郎丸の宙返りだよ。まばたきしなさんな！ | Here comes Jiromaru's somersault. Don't blink!
ちびっこは、前へ、前へ。 | Little ones to the front, please!
[yobi.yomi]
読売、読売！　今朝のできごとが、もう載ってるよ！ | News, news! This morning's events, already in print!
大きな声じゃ言えないが、買えば書いてあるよ！ | I can't say it out loud, but it's all in here!
[yobi.biwa]
……祇園精舎の鐘の声。諸行無常の、響きあり。 | ...The bells of the Gion temple ring. In them, we hear that all things pass.
立ちどまった足音が、三つ。では、もう一段。 | Three pairs of feet have stopped. Then I shall play one more part.
[yobi.yatai_a]
焼けたよ、焼けたよ！　一本、どうだい！ | Hot off the grill! How about one?
[yobi.yatai_b]
お茶がはいりましたよ。 | The tea is ready.
[yobi.yatai_c]
煮えてるよ！　立ったままで、どうぞ！ | It's ready! You can eat standing up!
[yobi.stall_a]
大根に葉もの、朝どりだよ！ | Radishes and greens, picked this morning!
干し柿はいらんかね。甘いよ。 | Dried persimmons! Sweet as they come.
曲がった茄子ほど、うまいんだ。 | The crooked eggplants always taste the best.
[yobi.stall_b]
割れ物だから、そおっとね。 | Easy now. It all breaks.
ふちの欠けたのは、まけとくよ。 | I'll knock a bit off for a chipped rim.
この壺、指ではじいてごらん。いい音がするよ。 | Flick this jar with your finger. Hear that lovely note?
[yobi.stall_c]
藍は、洗うほどいい色になるよ。 | Indigo gets better every time you wash it.
はぎれもあるよ。見るだけでもどうぞ。 | We have offcuts, too. Looking is free.
触ってごらん。木綿は、あったかいよ。 | Feel this. Cotton keeps you warm.
[yobi.stall_d]
今朝あがった鯛だよ！　目が澄んでるだろ。 | Sea bream, landed this morning! Look how clear the eyes are.
干物なら、旅のおともにもなるよ。 | Dried fish travels well. Take some on the road.
よしずの下は、いい居心地だろ。ゆっくり見てって。 | Nice under the reeds, eh? Take your time.
[yobi.stall_e]
笠に草履、かごもあるよ。ぜんぶ、冬のあいだに編んだんだ。 | Hats, sandals, baskets. I wove every one of them over the winter.
日よけに一枚、どうだい。 | How about a hat for the sun?
丈夫だよ。おいらも、これで峠を三つ越えてきた。 | They last. I crossed three mountain passes in a pair of these.
[yobi.stall_f]
米に麦、小豆に黒豆。一合から量るよ。 | Rice, barley, red beans, black beans. I'll sell you as little as a cup.
枡はすりきり。ごまかしなしだ。 | Filled level to the brim, and no tricks.
今年の米は、粒がそろってるよ。 | This year's rice is even, grain for grain.
[tip]
おひねり、ちょうだいいたしました！　さあ、とっておきをごらんあれ！ | Thank you kindly! Now, watch my very best trick!
お殿さまから、おひねりだ！　腕が鳴ります！ | A tip from the lord himself! Now I have to outdo myself!
ありがたや。今日の一番を、あなたさまへ。 | Much obliged. The best one today is for you.
[tip.saru]
ほら次郎丸、おひねりだ！　いいところ、見せな！ | Look, Jiromaru, a tip! Show them what you can do!
[tip.biwa]
……よい音のおひねりですな。では、心をこめて。 | ...What a fine sound those coins make. Then let me play this from the heart.
[watasu.yatai_a]
へい、お待ち！　熱いから、気をつけて。 | Here you go! Careful, it's hot.
[watasu.yatai_b]
はい、どうぞ。ゆっくり、召しあがれ。 | Here you are. Take your time.
[watasu.yatai_c]
ほいよ。汁まで、飲んどくれ。 | There you go. Drink the broth, too.
[watasu.yomi]
へい、毎度！　刷りたてだから、指に墨がつくよ。 | Thank you! It's fresh off the block, so mind the ink.
[tabe.yatai_a]
あつっ。味噌のこげた匂いが、鼻の奥まで抜けていった。 | Hot! The smell of toasted miso goes right up your nose.
[tabe.yatai_b]
団子は、まだ温かい。お茶をひと口。肩の力が、すっと抜けた。 | The dumplings are still warm. One sip of tea, and your shoulders drop.
[tabe.yatai_c]
大根が、舌の上でほどけた。腹の底から、あったまってくる。 | The radish falls apart on your tongue. The warmth rises from deep inside.
[me.mimono]
今、話しかけちゃだめ！　……あ、お殿さま。ごめんなさい、いいところなの。 | Not now! ...Oh, my lord. I'm sorry, it's the best part.
もう三べん見てるんです。三べんとも、同じところで息をのみます。 | This is my third time watching. I gasp at the same spot every time.
落とすかな。落とさないかな。……落としたほうが、好きだな。 | Will he drop it? Won't he? ...I kind of like it when he does.
[me.kyaku]
立って食べると、どうしてこんなにうまいんでしょうね。 | Why does food taste so good when you eat it standing up?
奥さんには内緒だよ。夕飯の前なんだ。 | Don't tell my wife. It's almost dinnertime.
`;
/** things around a room that can be tried: [what the button says, sound, then lines] */
const CASTLE_DEEDS_TEXT = `
[deed.irori]
灰をならして、手をかざす。鉄瓶が、ちん、と鳴いた。 | You smooth the ash and hold out your hands. The iron kettle goes "ting".
炭がはぜて、火の粉がひとつ、天井の煤へ消えた。 | The charcoal pops, and one spark vanishes into the sooty ceiling.
[deed.teppo]
ずしりと重い。火皿に、かすかに火薬の匂いが残っている。 | It is heavy. A faint smell of powder still clings to the pan.
構えると、照星の先に、天守がぴたりと乗った。 | You raise it, and the keep sits exactly on the front sight.
[deed.kane]
ごおん。……音が消えるまで、ずいぶん長い。その間に、頭が静かになった。 | Gonnng. ...It takes a long time to fade. By then, your mind is quiet.
[deed.bonsho]
ごおーん……。塀をこえ、屋根をこえて、城のほうまで渡っていく。 | Gonnng... It goes over the wall, over the roofs, and off toward the castle.
撞いた手のひらに、まだ響きが残っている。 | The note is still there in the palm of your hand.
いい音だ。きょうの話も、これくらい遠くまで届かせたい。 | A fine note. Today's story ought to carry as far.
[deed.ogamu]
手をあわせる。何を願うかより、だれを思い出すかのほうが、先に来た。 | You put your hands together. Before any wish comes, you think of someone.
[deed.taiko]
どん。腹の底まで響いた。遠くで、だれかが同じ拍子で返してきた。 | Boom. You feel it in your stomach. Far away, somebody answers with the same beat.
[deed.hakushu]
二礼、二拍手、一礼。鈴の音が、社の奥へ吸いこまれていった。 | Two bows, two claps, one bow. The sound of the bell is drawn deep into the shrine.
[deed.globe]
指で押すと、世界が回る。日本は、爪の先ほどの大きさだった。 | One push, and the world turns. Japan is about the size of your fingernail.
[deed.senryo]
小判の山が、灯をうけて、ほの暗い蔵を照らしている。みな、語って集めたものだ。 | The hill of gold catches the lamp and lights the dim storehouse. Every piece of it came from telling stories.
[deed.nagame]
大通りが、湊へむかってまっすぐにのびている。その先は、空とおなじ色の海。 | The great street runs straight down to the harbour. Beyond it lies a sea the colour of the sky.
風が、海の匂いをはこんでくる。屋根の波が、岸の際まで続いている。 | The wind brings the smell of the sea. The waves of rooftops run all the way down to the shore.
[deed.nagame.yoru]
城下の灯が、足もとに広がっている。あのひとつひとつに、暮らしがある。 | The lights of the town lie spread at your feet. In every one of them, somebody is living a life.
海は、もう見えない。波の音だけが、ここまで上がってくる。 | The sea can no longer be seen. Only the sound of the waves climbs up this far.
[deed.nagame.n]
山が、いくえにも重なっている。奥へゆくほど、色がうすい。 | The mountains stand one behind another, paler the further they go.
雲の影が、山の背をわたっていく。あの奥にも、道がある。 | The shadow of a cloud crosses the backs of the mountains. In there, too, a road goes on.
[deed.nagame.n.yoru]
山は、空よりも黒い。あの奥で、だれかが灯を待っている。 | The mountains are blacker than the sky. Somewhere in there, somebody is waiting for a light.
[deed.nagame.e]
川がひとすじ、田のあいだをぬけて、海へくだっていく。 | A single river slips between the fields on its way down to the sea.
[deed.nagame.e.yoru]
里は、もう眠っている。川だけが、空をうつして細く光る。 | The villages are asleep. Only the river shines, one thin thread of sky.
[deed.nagame.w]
西のはずれで、湖がほそく光っている。岩山が、その水ぎわまで下りている。 | Far to the west the lake gleams, thin as a blade. A rocky mountain comes right down to its shore.
岩肌のあらわな山が、ついたてのように立っている。夕方には、日があの向こうへ沈む。 | Mountains of bare rock stand there like a folding screen. In the evening the sun goes down beyond them.
[deed.nagame.w.yoru]
湖は、空よりも暗い。風がわたると、そこだけが、かすかに光る。 | The lake is darker than the sky. Where the wind crosses it, it gives back a little light.
[deed.nagame.to]
瓦の波のむこうに、山が青くかすんでいる。 | Beyond the waves of roof tiles the mountains stand, blue with haze.
窓を抜ける風が、ひゅうと鳴る。ここまで上がると、町の声は届かない。 | The wind whistles through the window. Up here the voices of the town no longer reach you.
[deed.nagame.to.yoru]
瓦が、夜の空の色に沈んでいる。灯りが、ぽつり、ぽつり。 | The roof tiles have sunk into the colour of the night sky. A light here, a light there.
夜の窓辺は、風の音ばかり。耳が、さとくなる。 | At a window by night there is only the sound of the wind. The ear grows sharp.
[deed.koto]
絃をひとつ、はじいてみる。音が、庭の池のほうへ、まるく転がっていった。 | You pluck one string. The note rolls away, round and slow, toward the pond in the garden.
[deed.uma]
鼻づらをなでると、温かい息が手のひらにかかった。 | You stroke its nose, and warm breath fills your palm.
[deed.lord]
上段の座につく。一同が、いっせいに頭をさげた。衣ずれの音が、波のように引いていく。 | You take the lord's seat. Everyone bows as one. The rustle of silk draws back like a wave.
[deed.ido]
釣瓶を引きあげて、ひとくち。冷たさが、喉をまっすぐ下りていった。 | You haul up the bucket and take a sip. The cold goes straight down your throat.
のぞくと、丸い空がひとつ、底で揺れていた。 | You look down. One round piece of sky is trembling at the bottom.
話しつづけた喉に、しみる。もう一話、いけそうだ。 | It soothes a throat tired from talking. You could manage one more story.
[deed.temizu]
左手、右手、口、もういちど左手。頭のなかまで、静かになった。 | Left hand, right hand, mouth, left hand again. Even your head has gone quiet.
柄杓の水が、指のあいだを落ちていく。 | The water from the ladle runs down between your fingers.
[deed.ema]
「人前で、声がふるえませんように」　墨が、まだ新しい。 | "May my voice not shake in front of people." The ink is still fresh.
「言いたいことを、短く言えますように」　まわりの絵馬より、だいぶ字が多い。 | "May I learn to say things briefly." It is a good deal longer than the tablets around it.
「猫が見つかりますように」　その下に、別の筆で「見つかりました」とある。 | "Please let my cat be found." Below it, in another hand: "Found her."
「異国の言葉が、すらすら出ますように」　絵は、なぜか鯛。 | "May foreign words come easily to me." For some reason the picture is a sea bream.
「おとうが、はやく旅から帰りますように」　子どもの字だ。 | "Please let Papa come home soon." It is a child's handwriting.
「殿の話の続きが、早く聞けますように」　……これは、がんばるしかない。 | "May we soon hear the rest of our lord's story." ...Well. There is only one thing to do about that.
[deed.jizo]
花と、まだやわらかい団子が供えてある。だれかが毎朝、ここへ来ている。 | Flowers, and dumplings that are still soft. Somebody comes here every morning.
手をあわせる。赤い前掛けが、風にすこし揺れた。 | You put your hands together. The red bibs stir a little in the wind.
[deed.tsubute]
こつん。まん中だ。だれも見ていないのが、惜しい。 | Tock. Dead center. A pity nobody was watching.
いい音がした。話も、これくらい真っすぐ届けたい。 | That made a good sound. A story ought to fly as straight as that.
[deed.tsubute.hazure]
すこし右へ流れた。力が入りすぎたらしい。 | It drifted to the right. Too much force in it.
手前の土が、ぽこんとはねた。もう一歩、近くから。 | It kicked up the dirt in front. One step closer, then.
[deed.maki]
ぱかん。まっすぐに割れた。木の匂いが、ふわっと立つ。 | Crack. It splits dead straight, and the smell of fresh wood rises.
二つに割って、また二つ。今夜の風呂が沸く。 | In two, and in two again. That will heat tonight's bath.
[deed.taiho]
どん……。音が、山にあたって返ってくる。 | Boom... The sound goes out to the mountains and comes back.
耳の奥が、きーんと鳴っている。玉は、入れていない。 | Your ears are ringing. There was no ball in it.
煙が、ゆっくり晴れていく。……癖になりそうだ。 | The smoke slowly clears. ...You could get used to this.
[deed.kakashi]
へのへのもへじと、目があった。先にそらしたのは、こちらだった。 | Your eyes meet the scarecrow's. You are the one who looks away first.
一礼すると、袖が風にゆれて、返事のように見えた。 | You bow. The wind lifts its sleeve, and it looks like an answer.
[deed.kama]
火は落ちている。灰のなかで、茶碗が、ちり、ちりと鳴っている。 | The fire is out. Deep in the ashes, tea bowls are ticking as they cool.
[deed.hansho]
じゃん。「火事かい」　「いや、殿だ」　みな、ほっとした顔で、また歩きだす。 | Clang. "Is it a fire?" "No, only our lord." They all look relieved and walk on.
じゃん。通りの顔が、いっせいにふり向いた。……なんでもない、と手をふっておく。 | Clang. Every face in the street turns round. ...You wave a hand. It is nothing, nothing.
[deed.hansho.hitori]
じゃん。ひとつ鳴って、空に消えた。だれも来ない。平和な町だ。 | Clang. One note, and it is gone into the sky. Nobody comes. It is a peaceful town.
[deed.kago]
「着きやしたぜ、殿」　簾をあげると、もう別の町かど。 | "Here we are, my lord." You lift the blind on quite another corner of the town.
えっほ、えっほ。揺られるうちに、すこし眠っていたらしい。 | Heave, ho. Heave, ho. Somewhere along the way you must have dozed off.
「お代は、話をひとつで結構で」　揺れが、ふっととまった。 | "No fare, my lord. One story will do." And the swaying stops.
[deed.gissha]
なかは、からっぽ。香の匂いだけが、まだ座っている。 | Nobody inside. Only the scent of incense is still sitting there.
[deed.suisha]
ごとん、ごとん。川が、一日じゅう米をついている。 | Thud. Thud. All day long the river pounds the rice.
急がず、休まず。話の稽古も、これでいいのかもしれない。 | Never hurrying, never stopping. Perhaps that is all there is to practice.
[deed.tensui]
水は、ふちまで張ってある。火の用心。 | It is full to the brim, in case of fire.
のぞくと、自分の顔がゆれていた。……すこし、笑う練習もしておく。 | Your own face is wavering down there. ...You practice a smile while you are at it.
[deed.taru]
こん、こん。よく詰まった音がする。祭りまで、がまん。 | Tock, tock. It sounds good and full. It will have to wait for the festival.
藁の匂いと、ほんのすこし、酒の匂い。 | It smells of straw, and just a little of sake.
[deed.koi]
ぱん、ぱん。水のおもてが、ふっと動いた。 | Clap, clap. Something stirs under the surface.
餌はない。かわりに話をひとつ聞かせると、鯉はじっとしていた。 | You have no food for them, so you tell them a story. The carp hold perfectly still.
赤いのが一匹、こちらを見た気がする。 | The red one, you could swear, just looked at you.
[deed.butai]
とん。床の下で、埋めた甕が低くこたえた。 | Tock. Under the floor a buried jar answers, deep and low.
だれもいない舞台ほど、声が出しやすい。 | There is no easier place to speak up than an empty stage.
[deed.agebune]
板は、からからに乾いている。つぎの潮を待つ舟だ。 | The planks are bone dry. She is waiting for the next tide.
[deed.fusebune]
こん、こん。継ぎ目には、木の皮がきっちり詰めてある。 | Tock, tock. Every seam is packed tight with bark.
[deed.yoroi]
ずしりと重い。これを着て走った人がいる。 | It is heavier than you thought. Somebody once ran in this.
組紐の一本一本が、きつく結んである。支度が、人を守る。 | Every cord is tied tight. What protects you is the work done beforehand.
[deed.katana]
鯉口を切ると、細い光がすっと走った。……もどしておく。 | You ease it a finger's breadth from the sheath, and a thin light runs along it. ...Best put it back.
抜くより、納めるほうがむずかしい。話の結びと、おなじだ。 | Putting it away is harder than drawing it. So it is with the end of a story.
[deed.suwaru]
腰をおろす。人の声も、風も、すこし遠くなった。 | You sit down. The voices and the wind seem a little farther off.
草履をぬいで、足をのばす。急ぐ用は、なにもない。 | You slip off your sandals and stretch your legs. There is nothing to hurry for.
[deed.jo]
戸には、錠がおりている。 | The door is locked.
[deed.jo.naya]
中は、鍬と藁でいっぱいだ。人の入るすきまもない。 | It is all hoes and straw inside. There is no room for a person.
[deed.jo.honden]
扉のむこうは、神の座。人が入れるのは、ここまで。 | Beyond these doors is the seat of the god. People go no farther.
[deed.jo.kuge_b]
御簾のむこうで、だれかが琴をさらっている。きょうは、客をとらないらしい。 | Behind the blinds somebody is practicing the koto. They seem to be seeing no one today.
[deed.jo.tamon]
槍と具足の置き場だ。戸には、錠がおりている。 | Spears and armor are kept here. The door is locked.
[deed.inu]
くるくる回って、ぱたんと座った。尻尾が、地面を掃いている。 | It spins around and plops down. Its tail sweeps the ground.
手のひらに、湿った鼻。「ついていってもいい？」という目をしている。 | A wet nose in your palm. Its eyes are asking, "May I come with you?"
[deed.neko]
目を細めて、のどを鳴らした。……なでさせてやっている、という顔だ。 | It narrows its eyes and purrs. ...The look says you may consider yourself lucky.
指の匂いをかいで、額をこつんとぶつけてきた。 | It sniffs your fingers, then bumps its forehead against them.
[deed.shishi]
がぶ、がぶ、がぶ。三べん噛まれて、厄が落ちた。頭の中まで、すっきりした。 | Chomp, chomp, chomp. Three bites, and the bad luck is gone. Even your head feels clear.
`;
/** names: men, women, warriors, monks, nobles, far countries, houses */
const CASTLE_NAMES_TEXT = `
[name.man]
佐吉 | Sakichi
喜八 | Kihachi
甚兵衛 | Jinbei
権六 | Gonroku
太吉 | Takichi
又八 | Matahachi
伝蔵 | Denzo
市松 | Ichimatsu
久兵衛 | Kyubei
平次 | Heiji
新八 | Shinpachi
善六 | Zenroku
彦七 | Hikoshichi
庄吉 | Shokichi
与七 | Yoshichi
長次 | Choji
伊之助 | Inosuke
清八 | Seihachi
留吉 | Tomekichi
松五郎 | Matsugoro
半次 | Hanji
勘太 | Kanta
文吉 | Bunkichi
音松 | Otomatsu
金蔵 | Kinzo
宇之吉 | Unokichi
七兵衛 | Shichibei
竹蔵 | Takezo
弥平 | Yahei
六助 | Rokusuke
定吉 | Sadakichi
利助 | Risuke
巳之助 | Minosuke
徳次 | Tokuji
[name.woman]
お春 | Oharu
おみつ | Omitsu
お蝶 | Ocho
お咲 | Osaki
おりん | Orin
お初 | Ohatsu
お袖 | Osode
お梅 | Oume
おこう | Oko
お鈴 | Osuzu
おたね | Otane
お滝 | Otaki
お里 | Osato
お藤 | Ofuji
お菊 | Okiku
お浜 | Ohama
お秋 | Oaki
お駒 | Okoma
お糸 | Oito
お町 | Omachi
お豊 | Otoyo
お沢 | Osawa
お常 | Otsune
お文 | Ofumi
お露 | Otsuyu
お鶴 | Otsuru
[name.samurai]
北川新左衛門 | Kitagawa Shinzaemon
沢田又四郎 | Sawada Matashiro
小野寺平八 | Onodera Heihachi
村瀬数馬 | Murase Kazuma
堀江源之丞 | Horie Gennojo
高木左近 | Takagi Sakon
西尾勘助 | Nishio Kansuke
宇野半蔵 | Uno Hanzo
三浦源八郎 | Miura Genpachiro
大沢左門 | Osawa Samon
黒川伊織 | Kurokawa Iori
秋山小五郎 | Akiyama Kogoro
杉本弥十郎 | Sugimoto Yajuro
永井喜三郎 | Nagai Kisaburo
松田勝之進 | Matsuda Katsunoshin
[name.so]
智徹 | Chitetsu
玄海 | Genkai
覚心 | Kakushin
恵空 | Eku
道円 | Doen
慈海 | Jikai
宗玄 | Sogen
良念 | Ryonen
[name.kuge]
綾の中納言 | Counselor Aya
朧の侍従 | Chamberlain Oboro
橘の蔵人 | Chamberlain Tachibana
萩の少納言 | Counselor Hagi
[name.hime]
澪の君 | Lady Mio
藤の局 | Lady Fuji
楓の君 | Lady Kaede
霞の君 | Lady Kasumi
[name.yakusha]
雲井松之丞 | Kumoi Matsunojo
花房雪弥 | Hanabusa Yukiya
鳴海竜之助 | Narumi Ryunosuke
白鷺紫苑 | Shirasagi Shion
[name.kodomo]
小太 | Kota
千代松 | Chiyomatsu
次郎 | Jiro
三吉 | Sankichi
亀吉 | Kamekichi
鶴松 | Tsurumatsu
梅吉 | Umekichi
弥一 | Yaichi
正太 | Shota
豆助 | Mamesuke
虎丸 | Toramaru
竹丸 | Takemaru
[name.musume]
おまつ | Omatsu
おはな | Ohana
おゆき | Oyuki
おみよ | Omiyo
おかよ | Okayo
おさよ | Osayo
おとき | Otoki
おひな | Ohina
おなつ | Onatsu
おちか | Ochika
こはる | Koharu
[name.nanban]
シモン | Simão
ドゥアルテ | Duarte
トメ | Tomé
ペドロ | Pedro
ジョアン | João
ディオゴ | Diogo
[name.min]
林文海 | Lin Wenhai
呉子明 | Wu Ziming
沈嘉文 | Shen Jiawen
楊春生 | Yang Chunsheng
[name.joseon]
朴松庵 | Park Songam
崔星湖 | Choi Seongho
金仁浩 | Kim Inho
尹明載 | Yun Myeongjae
[house]
井筒屋 | Izutsu-ya
鶴屋 | Tsuru-ya
亀屋 | Kame-ya
松葉屋 | Matsuba-ya
梅鉢屋 | Umebachi-ya
扇屋 | Ogi-ya
桔梗屋 | Kikyo-ya
恵比寿屋 | Ebisu-ya
山城屋 | Yamashiro-ya
河内屋 | Kawachi-ya
菱屋 | Hishi-ya
升屋 | Masu-ya
若狭屋 | Wakasa-ya
播磨屋 | Harima-ya
美濃屋 | Mino-ya
吉野屋 | Yoshino-ya
住吉屋 | Sumiyoshi-ya
千歳屋 | Chitose-ya
常盤屋 | Tokiwa-ya
朝日屋 | Asahi-ya
伊勢屋 | Ise-ya
近江屋 | Omi-ya
越前屋 | Echizen-ya
丹波屋 | Tamba-ya
但馬屋 | Tajima-ya
讃岐屋 | Sanuki-ya
大和屋 | Yamato-ya
桜屋 | Sakura-ya
藤屋 | Fuji-ya
竹屋 | Take-ya
笹屋 | Sasa-ya
柏屋 | Kashiwa-ya
橘屋 | Tachibana-ya
巴屋 | Tomoe-ya
鍵屋 | Kagi-ya
丸屋 | Maru-ya
角屋 | Sumi-ya
福屋 | Fuku-ya
寿屋 | Kotobuki-ya
富士見屋 | Fujimi-ya
[cast]
お絹 | Okinu
宗右衛門 | Soemon
蔦吉 | Tsutakichi
道庵 | Doan
兼光 | Kanemitsu
お福 | Ofuku
宗円 | Soen
俵兵衛 | Hyobei
お銚 | Ocho
銭之助 | Zeninosuke
藍之丞 | Ainojo
浪右衛門 | Namiemon
丸太郎 | Marutaro
お末 | Osue
仁助 | Nisuke
お澄 | Osumi
杜の作 | Mori no Saku
源蔵 | Genzo
千両屋文六 | Senryoya Bunroku
おせん | Osen
榊一心斎 | Sakaki Isshinsai
円順 | Enjun
守彦 | Morihiko
了海 | Ryokai
早川主水 | Hayakawa Mondo
庄左衛門 | Shozaemon
蔵之助 | Kuranosuke
大森十兵衛 | Omori Jubei
弥助 | Yasuke
宗寂 | Sojaku
マテウス | Mateus
ルイス | Luís
陳士元 | Chen Shiyuan
李夢窓 | Yi Mongchang
青山内膳 | Aoyama Naizen
勘定小平太 | Kanjo Koheita
矢島鉄之介 | Yajima Tetsunosuke
小源太 | Kogenta
雲居の少将 | Captain Kumoi
お竜 | Oryu
大黒屋徳兵衛 | Daikokuya Tokubei
駒吉 | Komakichi
浜五郎 | Hamagoro
飴六 | Ameroku
雷太 | Raita
猿若源五 | Saruwaka Gengo
早耳の辰 | Hayamimi no Tatsu
澄一 | Choichi
権八 | Gonpachi
お千代 | Ochiyo
寅吉 | Torakichi
[trade]
呉服 | Kimono
大呉服店 | Great Kimono Store
絵草紙 | Prints and Books
薬種 | Medicines
刀剣 | Swords
菓子 | Sweets
茶 | Tea
米 | Rice
酒 | Sake
両替 | Money Changer
焼き物 | Pottery
傘張り | Umbrellas
桶 | Tubs and Buckets
煮売屋 | Eating House
長屋 | Row House
旅籠 | Inn
酒蔵 | Sake Brewery
鉄砲鍛冶 | Gunsmith
芝居小屋 | Theater
湯屋 | Bathhouse
道場 | Dojo
寺 | Temple
社 | Shrine
庫裏 | Temple Quarters
武家屋敷 | Samurai House
農家 | Farmhouse
蔵 | Storehouse
番所 | Guardhouse
厩 | Stable
茶室 | Tearoom
南蛮寺 | European Church
南蛮商館 | European Trading House
唐物 | Chinese Goods
高麗館 | Korean House
御殿 | Palace
御金蔵 | Treasury
天守 | Castle Keep
天守のてっぺん | Top of the Keep
公家屋敷 | Court Noble's House
賭場 | Gaming House
廻船問屋 | Shipping House
牧 | Horse Ranch
御座船 | Lord's Boat
飴売り | Candy Seller
大道芸 | Street Performance
猿まわし | Monkey Show
読売 | News Seller
琵琶法師 | Biwa Priest
串焼き | Skewers
茶と団子 | Tea and Dumplings
煮込みと酒 | Stew and Sake
[rank]
おかみ | Shopkeeper
主人 | Owner
版元 | Publisher
薬師 | Physician
研ぎ師 | Sword Polisher
浪人 | Masterless Samurai
職人 | Craftsman
住人 | Tenant
女将 | Innkeeper
杜氏 | Master Brewer
親方 | Master
座元 | Theater Manager
番台 | Bath Attendant
師範 | Instructor
住職 | Head Priest
宮司 | Chief Priest
学僧 | Scholar Monk
当主 | Head of the House
庄屋 | Village Head
蔵番 | Storekeeper
与力 | Officer
馬方 | Groom
茶人 | Tea Master
パードレ | Padre
カピタン | Captain
大人 | Merchant Prince
学士 | Scholar
家老 | Chief Retainer
勘定方 | Accountant
組頭 | Head Guard
物見 | Lookout
公家 | Court Noble
壺振り | Dice Thrower
牧の親方 | Ranch Master
船頭 | Boatman
芸人 | Performer
手代 | Clerk
客 | Customer
家臣 | Retainer
見物人 | Spectator
役者 | Actor
囃子方 | Musician
弟子 | Apprentice
日傘の人 | Lady with a Parasol
屋台の主 | Stallkeeper
青物売り | Greengrocer
焼き物売り | Pottery Seller
反物売り | Cloth Seller
魚売り | Fishmonger
笠と草履売り | Hat and Sandal Seller
米と豆売り | Grain Seller
傘まわし | Umbrella Spinner
放下師 | Juggler
太鼓打ち | Drummer
笛吹き | Flute Player
飴細工師 | Candy Artist
獅子 | Lion
犬 | Dog
猫 | Cat
`;
const CASTLE_BOOKS = [CASTLE_SCRIPT, CASTLE_SMALL_TALK, CASTLE_DEEDS_TEXT, CASTLE_NAMES_TEXT];
let castleScriptIndex = null;
/** every line under a heading, in Japanese */
function castleLines(key) { if (!castleScriptIndex) { castleScriptIndex = {}; let L = null; for (const t of CASTLE_BOOKS) for (const line of t.split('\n')) { const h = /^\[(.+)\]$/.exec(line); if (h) L = castleScriptIndex[h[1]] = []; else if (L && line.includes(' | ')) L.push(line.slice(0, line.indexOf(' | '))); } } return castleScriptIndex[key] || castleScriptIndex[key.replace(/^shoin\./, 'ohiroma.')] || []; }
const castleHash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const castlePickBy = (L, r) => L.length ? L[Math.floor(r * L.length) % L.length] : '';

/** what was said lately and by whom. A street where the next person says the same thing again is a street of dolls */
const CASTLE_HEARD = 90, castleHeard = [];
/** the line at r, or the next one along that nobody else has said lately. The same person keeps to their own words */
function castleUnheard(L, r, id) {
  if (!L.length) return ''; const n = L.length, i = Math.floor(r * n) % n, age = t => castleHeard.findLastIndex(h => h[0] === t && h[1] !== id); let at = i; for (let k = 0; k < n; k++) { const j = (i + k) % n; if (age(L[j]) < age(L[at])) at = j; if (age(L[at]) < 0) break; }
  castleHeard.push([L[at], id]); if (castleHeard.length > CASTLE_HEARD) castleHeard.shift(); return L[at];
}

/** the house at this door: what it is called and what it does. Only shops have a name over the door */
const CASTLE_SHOPS = new Set(['gofuku', 'gofuku_o', 'ezoshi', 'kusuri', 'katana', 'kashi', 'cha', 'kome', 'sake', 'ryogae', 'yaki', 'yado', 'sakagura', 'tonya']);
/** the finest shop of each trade has a name that no other shop in town uses */
function castleHouse(key, trade) { const c = CASTLE_CAST[trade] || CASTLE_CAST.street, L = castleLines('house'), i = [...CASTLE_SHOPS].indexOf(trade), best = i >= 0 && castleBestHouse(trade) === key; if (String(key).endsWith('chaya')) return { trade, kind: '茶屋', name: castleLines('dochu.' + key.slice(2, -5))[1] || '' }; return { trade, kind: c[2], name: i < 0 ? '' : best ? L[i] : castlePickBy(L.slice(CASTLE_SHOPS.size), castleHash('yago' + key)) }; }

/** who this is: the same person always answers to the same name. p: somebody of the town (people.list) or of a room (with trade, role and home) */
/** who keeps which stall on market day */
const CASTLE_STALLS = { stall_a: '青物売り', stall_b: '焼き物売り', stall_c: '反物売り', stall_d: '魚売り', stall_e: '笠と草履売り', stall_f: '米と豆売り' };
/** the walking figure of the same kind as somebody who sits */
const castleFigure = m => m.replace(/^k_/, 'p_').replace(/_c$/, '').replace('shosei', 'chonin').replace('_hi_', '_');
/** what those who lend a hand in a house are called there: [a man, a woman when it differs]. In any other house a clerk, or a waitress */
const CASTLE_HANDS = { dojo: ['弟子'], kaji: ['弟子'], nagaya: ['見習い', 'おかみさん'], minka: ['見習い', 'おかみさん'], kasa: ['見習い', 'おかみさん'], oke: ['見習い', 'おかみさん'], gofuku: ['手代', '売り子'], gofuku_o: ['手代', '売り子'], jinja: ['巫女'], tera: ['お坊さん'], bansho: ['番士'], umaya: ['厩番'], maki: ['厩番'], sakagura: ['蔵人'], hanok: ['侍女'], kuge: ['侍女'] };
function castlePerson(p, best) {
  if (/^(tomo|hito|zako)$/.test(p.role)) return castleMichiWho(p); const m = p.m, trade = p.trade && CASTLE_CAST[p.trade] ? p.trade : '', lead = p.role === 'host' || p.role === 'karo', known = Boolean(trade && lead && best), r = castleHash(p.hid || m.replace('_hi_', '_') + ':' + (p.seed || 0).toFixed(5));
  const kind = /onna|kasa$/.test(m) ? 'woman' : /samurai|ashigaru|uma|haya/.test(m) ? 'samurai' : /_so|biwa/.test(m) ? 'so' : /hime/.test(m) ? 'hime' : /kuge/.test(m) ? 'kuge' : /kodomo/.test(m) ? p.girl ? 'musume' : 'kodomo' : /nanban|bateren/.test(m) ? 'nanban' : /min$/.test(m) ? 'min' : /joseon/.test(m) ? 'joseon' : 'man';
  if (p.role === 'miyamori') return { id: '@miya', name: '宮守', rank: '言霊の宮', trade: '', known: true, lead: false, lp: '', role: 'miyamori', sells: '', m, kind };
  const caller = p.guest && CASTLE_VISITORS[p.guest]; if (caller) return { id: 'v' + p.guest, name: caller.who, rank: '', trade: '', known: true, lead: true, lp: '', role: 'guest', sells: '', m, kind };
  const name = known ? CASTLE_CAST[trade][0] : p.role === 'actor' ? castleLines('name.yakusha')[{ p_ara: 0, p_aka: 1, p_aku: 2 }[m] ?? 3] : castlePickBy(castleLines('name.' + kind), r);
  const hand = CASTLE_HANDS[trade] || ['手代', '仲居'], rank = p.sells ? CASTLE_STALLS[p.sells] : trade && lead ? trade === 'gei' && CASTLE_FOLK[m] || CASTLE_CAST[trade][3] : { hand: trade ? kind === 'woman' && hand[1] || hand[0] : '', guest: '客', retainer: '家臣', crowd: '見物人', mimono: '見物人', kyaku: '客', actor: '役者', band: '囃子方' }[p.role] || CASTLE_FOLK[castleFigure(m)] || '町人';
  return { id: known ? '@' + trade : p.hid ? 'h' + Math.floor(r * 1e9).toString(36) : 's' + Math.floor(r * 1e9).toString(36), name, rank, trade, known, lead, lp: trade && lead ? CASTLE_CAST[trade][1] : '', role: p.role || 'street', sells: p.sells, m, kind };
}
/** how well you know somebody: 0 a stranger … 5 close */
function castleBond(ct, id) { const f = ct.folk && ct.folk[id]; return f ? f.b : 0; }
/** remember a meeting. bond: how much closer it brings you */
function castleKnow(ct, who, bond = 0, extra = {}) {
  const F = ct.folk ||= {}, f = F[who.id] || (F[who.id] = { b: 0, n: 0, at: -1, t: 0, name: who.name }); if (f.at !== ct.steps) f.n++; f.at = ct.steps; f.t = Date.now(); f.b = Math.min(5, Math.round((f.b + bond) * 10) / 10); Object.assign(f, extra);
  const L = Object.entries(F); if (L.length > 60) L.sort((a, b) => (a[0][0] === '@') - (b[0][0] === '@') || a[1].b - b[1].b || a[1].t - b[1].t).slice(0, L.length - 60).forEach(([k]) => delete F[k]); return f;
}
/** what somebody of a trade says of a kind. Those who share a trade but not a craft, a drummer and a juggler, have words of their own */
function castleOwn(who, kind) { const L = castleLines(who.trade + '.' + kind + '.' + who.m); return L.length ? L : castleLines(who.trade + '.' + kind); }
/** the small phrases of any conversation, in the words of whoever says them: a child, a swordsman, a priest; the rest talk like townsfolk */
const CASTLE_KIN = { musume: 'kodomo', hime: 'kuge' };
function castleSaid(who, key) { for (const k of /^(guest|stage|miyamori)$/.test(who.role) ? [who.id, who.role] : [...(who.role === 'tomo' ? [who.id.slice(1)] : []), CASTLE_KIN[who.kind] || who.kind]) { const L = castleLines(key + '.' + k); if (L.length) return L; } return castleLines(key); }
/** somebody with eyes for the stage only */
const castleRapt = who => /^(crowd|actor|mimono)$/.test(who.role);
/** said only while it is light, and of fine weather only while no snow is falling */
const CASTLE_BY_DAY = /日和|こんにち|コンニチ/, CASTLE_FAIR = /日和/;
/** what they say on meeting you. Whoever keeps a house begins with the first of their greetings and has the others for later; no one hears the same one twice running */
function castleGreeting(who, ct, { hour = 12, salt = 0 } = {}) {
  const f = ct.folk && ct.folk[who.id], b = f ? f.b : 0, r = castleHash(who.id + ct.steps + salt); if (castleRapt(who)) return castlePickBy(castleLines('me.' + who.role), r); const keeps = who.lead && who.trade; if (!keeps && f && f.n > 1 && b >= 1 && r < .55) return castleUnheard(castleSaid(who, 'hello.again'), r * 1.8, who.id + ':' + salt);
  if (who.role === 'guest') return castlePickBy(CASTLE_VISITORS[who.id.slice(1)].say, r); if (who.sells) return castlePickBy(castleLines('yobi.' + who.sells), r); if (keeps) return castleUnheard(castleOwn(who, 'hello'), f && f.n > 1 ? r : 0, who.id + ':' + salt); const dark = hour < 5 || hour >= 18.8, L = castleSaid(who, dark && r < .6 ? 'hello.night' : 'hello.street'), not = dark ? CASTLE_BY_DAY : castleCalendar(ct).season === 3 ? CASTLE_FAIR : null; return castleUnheard(not ? L.filter(t => !not.test(t)) : L, r * 7 % 1, who.id + ':' + salt);
}
/** about themselves or their work; opens up as you grow closer */
function castleAbout(who, ct, turn = 0) {
  const b = castleBond(ct, who.id); if (who.lead && who.trade) { const L = castleOwn(who, 'work').slice(); if (b >= 2) L.unshift(...castleLines(who.trade + '.near')); if (b >= 4) L.unshift(...castleLines(who.trade + '.heart')); return L[(ct.steps + turn) % L.length]; }
  const L = castleLines('me.' + (who.role === 'street' ? castleFigure(who.m) : who.role)).concat(who.role === 'street' ? [] : castleLines('me.' + castleFigure(who.m)), castleLines('me.' + who.kind)); return castleUnheard(L.length ? L : castleLines('me.p_chonin'), castleHash(who.id) + turn / (L.length || 1), who.id + ':' + turn);
}
/** a question in English for this person to put: one that suits what they care about, and that leads to the story most in need of telling */
function castleQuestionFrom(who, ct, prompts, stories, mastery) {
  const P = (Array.isArray(prompts) ? prompts : []).filter(p => p && p.q && p.lead), S = (Array.isArray(stories) ? stories : []).filter(s => s && s.id && s.title); if (!P.length || !S.length) return null; const mine = P.filter(p => p.lp === who.lp), pool = mine.length ? mine : P, ids = new Set(pool.map(p => p.lead)), s = castleStoryToTell(ct, S.filter(q => ids.has(q.id)), mastery); if (!s) return null;
  const L = pool.filter(p => p.lead === s.id), q = L[Math.floor(castleHash(who.id + ct.steps) * L.length)]; return { id: q.id, q: q.q, lp: q.lp, storyId: s.id, title: s.title };
}
const castleAskLine = (who, ct, q) => who.lead && who.trade && (!q || q.lp === who.lp) ? castleUnheard(castleLines(who.trade + '.ask'), 0, who.id + '?' + ct.steps) : castlePickBy(castleSaid(who, 'ask.street'), castleHash(who.id + ct.steps));
const castleThanksLine = (who, ct) => who.role === 'tomo' ? castleLines('michi.kiita')[0] : who.lead && who.trade ? castleUnheard(castleLines(who.trade + '.thanks'), 0, who.id + '>' + ct.steps) : castlePickBy(castleSaid(who, 'thanks.street'), castleHash(who.id + ct.steps));

// ==================== A LITTLE ENGLISH WITH THE CAPTAIN ====================
/** short exchanges of the kind that open and close an interview. Every answer is a real one; the first is the one worth keeping. {q, ja, picks: [[reply, what it does]]} */
const CASTLE_CHATS = [
  { t: 'はじめの挨拶', q: "Thank you for coming in today. How was your trip here?", ja: '今日はお越しくださってありがとう。道中はいかがでしたか。', picks: [["It was smooth, thank you. I'm glad to be here.", '短く明るく。二文で十分。'], ["Fine.", '通じるけれど、少しそっけない。「thank you」をひとつ添えると柔らかくなる。'], ["The train was late and I was worried.", '正直でよい。最後に「but I made it!」と明るく閉じると、もっとよい。']] },
  { t: '聞きとれなかったとき', q: "So, could you walk me through your rationale for the re-org, and how you socialized it?", ja: 'その組織替えの理由と、まわりへの伝え方を順に話してもらえますか。', picks: [["Could you say that again, please? I want to be sure I answer the right question.", '聞きなおす理由まで言えると、丁寧で頼もしい。'], ["Do you mean why I changed the team, and how I told people?", '自分の言葉で言いかえて確かめる。とても強いやり方。'], ["Sorry?", '一度なら大丈夫。二度めは、何を聞きたいのかまで言おう。']] },
  { t: '少し考えたいとき', q: "What's the hardest decision you've made in your career?", ja: 'これまでで、いちばん難しかった決断は何ですか。', picks: [["That's a good question. Let me think for a moment.", '黙るより、ひとこと置いてから考える。五秒もらえる。'], ["There are two that come to mind. I'll take the more recent one.", '選んで話す、という落ちつきが伝わる。'], ["I don't know.", '終わってしまう。「Let me think」に置きかえて、時間をもらおう。']] },
  { t: '話しすぎを防ぐ', q: "Could you give me the short version first?", ja: 'まず、短くまとめて話してもらえますか。', picks: [["Sure. In short, we cut the wait time in half in three months.", '結果から。数字がひとつ入ると、続きを聞きたくなる。'], ["Of course. The problem was speed, and I fixed it with a small team.", '問題と、自分のしたこと。二つだけにしぼれている。'], ["It's a long story, but it started in spring...", '長い前置きは後まわし。結果をひとこと言ってから戻ろう。']] },
  { t: '数字を聞かれたとき', q: "What was the actual impact? Do you remember the numbers?", ja: '実際の効果は、どれくらいでしたか。数字は覚えていますか。', picks: [["Roughly thirty percent. I can explain how we measured it.", '「roughly」で正直に、測り方で信用を。'], ["I don't remember the exact number, but it was about a third.", '覚えていない時の、いちばん誠実な言い方。'], ["It was very big.", '大きさだけだと弱い。割合、時間、人数のどれかひとつを。']] },
  { t: '自分の役わり', q: "You said 'we' a lot. What did YOU do, exactly?", ja: '「わたしたち」とよく言いましたね。あなた自身は、何をしたのですか。', picks: [["Good point. I wrote the plan, and I ran the tests myself.", '「I」で始めて、動詞を二つ。これで十分伝わる。'], ["The team built it, but the idea and the first version were mine.", '仲間を立てつつ、自分の分をはっきり。'], ["We worked together on everything.", '美しいけれど、面接官は困る。自分の動詞をひとつ探そう。']] },
  { t: '最後の質問', q: "Do you have any questions for me?", ja: '最後に、わたしに聞きたいことはありますか。', picks: [["Yes. What does success look like in the first six months?", '入ったあとの自分を考えている、と伝わる。'], ["What do you enjoy most about working here?", '相手が笑顔になる質問。空気がやわらぐ。'], ["No, I'm fine.", 'もったいない。ひとつだけ、いつも用意しておこう。']] },
  { t: 'おわりの挨拶', q: "Well, we're out of time. It was great talking with you.", ja: 'さて、時間になりました。お話しできてよかったです。', picks: [["Thank you for your time. I really enjoyed our conversation.", '時間へのお礼と、楽しかったこと。これで締まる。'], ["Thank you. Your question about teamwork gave me a lot to think about.", '話の中身にひとつ触れると、覚えてもらえる。'], ["Bye!", '元気でよい。前に「Thank you so much」を。']] }
];
