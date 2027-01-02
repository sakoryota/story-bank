// Module 22: The castle town in English. A phrase book, a reader that sets the English beside (or in place of) the Japanese on screen, and a voice.
// The other castle modules write Japanese only. Each line of the book is "Japanese | English", with holes for what changes:
//   {0} a name found in this same book, {_0} that name in the middle of a sentence, {a0} one of them (a tea garden, warehouses), {#0} a number, {#0|story|stories} a number of things,
//   {%0} a number in kanji, {=0} words kept exactly as they are (the titles of your own stories),
//   {~0} somebody or something: a person or a house by name (Raita), anything else with its article (the bathhouse).
const CASTLE_PHRASES = `
# what can be built
楽市 | Free Market
露店の市 | Open-air Stalls
楽市楽座 | Free Guild Market
大店の通り | Street of Great Shops
市が立てば銭がまわる。町の稼ぎのかなめ。 | On market days money goes round. The heart of the town’s earnings.
酒蔵 | Sake Brewery
小さな酒蔵 | Small Sake Brewery
銘酒の蔵元 | Famous Sake House
酒は堺でも京でもよく売れる。 | Good sake sells well in both Sakai and Kyoto.
宿場 | Post Town
旅籠 | Travelers’ Inn
本陣宿 | Grand Inn
旅人が足をとめる。来客が早く訪れるようになる。 | Travelers stop to rest here, so guests arrive more often.
芝居町 | Theater District
芝居小屋 | Playhouse
大芝居 | Grand Theater
町いちばんの賑わい。祭りには、遠くの村からも人が来る。 | The liveliest place in town. On festival days people come from far-off villages.
鍛冶町 | Smiths’ Quarter
鍛冶場 | Forge
鍛冶屋 | Blacksmith
名工の町 | Master Smiths’ Quarter
一日じゅう槌の音がする。技のかなめ。普請も安くあがる。 | Hammers ring all day long. The heart of the town’s craft, and building costs less for it.
武家屋敷 | Samurai Residence
侍屋敷 | Samurai House
武家町 | Samurai Quarter
家老屋敷 | Chief Retainer’s Mansion
侍が暮らし、朝は槍の稽古の声がする。武のかなめ。 | Samurai live here, and you can hear them drilling with spears in the morning. The heart of the town’s arms.
道場 | Dojo
町道場 | Town Dojo
藩校と道場 | Clan School and Dojo
竹刀の音が絶えない。語る稽古にも、身が入る。 | The clack of bamboo swords never stops. It puts heart into your own practice too.
櫓 | Watchtower
見張り櫓 | Lookout Tower
石垣と櫓 | Stone Walls and Tower
三重櫓 | Three-story Tower
城下を見わたす櫓と石垣。石を積む職人の腕も上がる。 | A tower and stone walls that look out over the town. The masons get better with every stone.
神社 | Shrine
鎮守の社 | Guardian Shrine
大社 | Grand Shrine
祭りがひらけるようになる。 | Lets you hold festivals.
寺 | Temple
山寺 | Mountain Temple
五重塔の大寺 | Great Temple with a Pagoda
学びと書の場。寺の紙と屏風は、遠い国で珍重される。 | A place of learning and letters. Its paper and folding screens are treasured in faraway lands.
庭園 | Garden
茶庭 | Tea Garden
池の庭 | Pond Garden
大名庭園 | Lord’s Garden
花見と紅葉の名所。茶がとれる。 | Famous for its blossoms and autumn leaves. It also grows tea.
田畑 | Rice Fields
新田 | New Paddies
水車の田 | Watermill Paddies
黄金の田 | Golden Paddies
米は城下のいのち。兵糧が、侍たちを支える。 | Rice is the town’s lifeblood, and it keeps the samurai fed.
蔵屋敷 | Warehouses
荷揚げ場 | Landing Dock
船大工町 | Shipwrights’ Quarter
白壁の蔵に、積荷が濡れずにならぶ。船のもうけが増える。 | Cargo stays dry in the white-walled storehouses, and ships earn more.
南蛮町 | European Quarter
南蛮商館 | European Trading House
南蛮寺のある町 | Quarter with a Church
赤い屋根の商館。南蛮船が湊に錨をおろし、見知らぬ技を伝える。 | A trading house with a red roof. European ships drop anchor here and bring skills nobody has seen before.
唐人町 | Chinatown
唐人屋敷 | Chinese Residence
牌楼の町 | Quarter of the Painted Gate
媽祖廟の町 | Quarter of the Sea Goddess Temple
牌楼と赤い提灯。絹を織る人が住む。 | A painted gate and red lanterns. Silk weavers live here.
高麗町 | Korean Quarter
高麗屋敷 | Korean Residence
登り窯の町 | Climbing-Kiln Quarter
通信使の館 | Envoys’ Guesthouse
登り窯の煙がのぼる。器は茶人の憧れ。 | Smoke rises from the climbing kiln. Tea masters dream of these bowls.
# land
大手通 東一番町 | Main Street, East 1st Block
大手通 西一番町 | Main Street, West 1st Block
大手通 東三番町 | Main Street, East 3rd Block
大手通 西三番町 | Main Street, West 3rd Block
大手通 東五番町 | Main Street, East 5th Block
大手通 西五番町 | Main Street, West 5th Block
東堀端 | East Moatside
西堀端 | West Moatside
鬼門の森 | Northeast Guardian Grove
北西 侍町 | Northwest Samurai Block
東大手 本町 | East Gate, Central Block
西大手 職人町 | West Gate, Craftsmen’s Block
東川 船着場 | East River Landing
西郷の田 | Western Village Paddies
山麓の丘 | Hill below the Mountains
城の北 | North of the Castle
北西 水車の里 | Northwest Watermill Village
南川湊 | South River Harbor
二の丸 東郭 | Second Bailey, East
二の丸 西郭 | Second Bailey, West
二の丸 北東郭 | Second Bailey, Northeast
二の丸 北西郭 | Second Bailey, Northwest
二の丸 南東郭 | Second Bailey, Southeast
二の丸 南西郭 | Second Bailey, Southwest
三の丸 大手馬場 | Third Bailey, Riding Ground
三の丸 大手東 | Third Bailey, East of the Main Gate
三の丸 南西郭 | Third Bailey, Southwest
三の丸 南東郭 | Third Bailey, Southeast
三の丸 西郭 | Third Bailey, West
三の丸 北東郭 | Third Bailey, Northeast
三の丸 北西郭 | Third Bailey, Northwest
三の丸 西門脇 | Third Bailey, West Gate
西街道 宿場町 | West Highway, Post Town
西街道 茶屋町 | West Highway, Teahouse Block
西 侍町 | West Samurai Block
西郷 大田 | Western Village, Great Paddies
西 鍛冶屋敷 | West Forge Yard
湖北の里 | Village North of the Lake
北西 紅葉の寺 | Northwest Maple Temple
南西 番所町 | Southwest Guardhouse Block
南西 鍛冶町 | Southwest Smiths’ Block
南西 新田 | Southwest New Paddies
南西 大工町 | Southwest Carpenters’ Block
港口 番所町 | Harbor Mouth, Guardhouse Block
北大手 西屋敷 | North Gate, West Residence
北大手 東屋敷 | North Gate, East Residence
北山 大伽藍 | North Hills, Great Monastery
北東 大社 | Northeast Grand Shrine
東岸 門前町 | East Bank, Temple Gate
東岸 河岸蔵 | East Bank, Riverside Storehouses
東岸 黄金の田 | East Bank, Golden Paddies
東岸 川湊市場 | East Bank, River Market
海関 | Customs House
南蛮商館通り | European Merchants’ Street
河口 造船所 | River Mouth Shipyard
唐人 白糸蔵 | Chinese Silk Storehouse
唐人町 牌楼通り | Chinatown, Painted Gate Street
湊の大市 | Great Harbor Market
東岬 青磁の窯 | East Cape, Celadon Kiln
東岬 燈明台 | East Cape, Beacon
高麗町 商館 | Korean Quarter, Trading House
出島 天主堂 | Dejima, Church
出島 学林 | Dejima, College
出島 媽祖廟 | Dejima, Sea Goddess Temple
出島 陶磁商館 | Dejima, Porcelain House
出島 黒船泊 | Dejima, Black Ship Berth
出島 万国市 | Dejima, Market of All Nations
出島 迎賓楼 | Dejima, Reception Hall
出島 船大工 | Dejima, Shipwrights
出島 東の燈台 | Dejima, East Lighthouse
出島 望楼 | Dejima, Lookout
町人地 | Townspeople’s land
武家地 | Samurai land
山ぎわ | Foot of the hills
田園 | Farmland
川べり | Riverside
城内 | Inside the castle
湊 | Harbor
出島 | Dejima Island
# great works
天守 | Castle Keep
石垣の城 | Castle of Stone
土塁を石垣に積みかえ、二層の天守をあげる。 | Replace the earthworks with stone walls and raise a two-story keep.
三層の天守 | Three-story Keep
白壁の三層天守。海からも見える城になる。 | A white-walled keep that can be seen from the sea.
五層の大天守 | Great Five-story Keep
小天守を従えた五層の大天守。 | A great five-story keep with a smaller one at its side.
二の丸 | Second Bailey
本丸のまわりに石垣と内堀をめぐらせ、城内に六つの区画をひらく。 | Ring the main bailey with stone walls and an inner moat, and open six plots inside the castle.
二の丸御殿 | Second Bailey Palace
多聞櫓が立ち並び、御殿が建つ。 | Long gallery towers line the walls, and a palace is built.
三の丸 | Third Bailey
外堀と大手門を築き、城内に八つの区画をひらく。 | Dig the outer moat, build the main gate, and open eight more plots inside the castle.
三の丸の総石垣 | Third Bailey in Full Stone
外堀の石垣に櫓を連ね、城の守りが仕上がる。 | Line the outer walls with towers and complete the castle’s defenses.
湊びらき | Opening the Harbor
岸壁を築いて湊をひらく。船が増え、異国の町づくりが始まる。 | Build a stone quay and open the harbor. More ships come, and foreign quarters can begin.
沖に出島を築く。南蛮船が横づけできる大きな湊になる。 | Build an island in the bay, so that big European ships can dock.
町割り | Town Planning
西と南の町割り | Planning the West and South
街道ぞいと大手通の先に、十六の区画をひらく。 | Open sixteen plots along the highway and at the end of Main Street.
東岸と北山の町割り | Planning the East Bank and North Hills
川のむこうと北の山すそに、八つの区画をひらく。 | Open eight plots across the river and at the foot of the northern hills.
治水 | River Works
川の堤 | River Banks
大川に堤を築く。川ぞいに家が建つようになる。 | Build banks along the great river, so people can live beside it.
石の護岸と大橋 | Stone Embankment and Great Bridge
石積みの護岸を築き、舟の行き来を増やす。 | Face the banks with stone and bring more boats to the river.
桜堤 | Cherry Tree Banks
両岸に桜を植え、常夜灯をともす。 | Plant cherry trees on both banks and light the lanterns.
語りの社 | Shrine of Told Stories
北の山すそに社をひらく。いままでに語った話の数だけ、参道に朱の鳥居がならぶ。 | Found a shrine at the foot of the northern hills. A red gate goes up on the path for every story you have told so far.
朱の楼門 | Red Tower Gate
石段の上に楼門と拝殿、ふもとに能舞台を建てる。 | Build a tower gate and a hall of worship at the top of the steps, and a Noh stage at the bottom.
語りの大社 | Grand Shrine of Told Stories
檜皮ぶきの大きな社に、朱の回廊をめぐらせる。 | Build the great hall, roofed in cypress bark, with a red gallery all around it.
渚の社 | Shrine by the Sea
海の大鳥居 | Great Gate in the Sea
西の浜の沖に、朱の大鳥居を立てる。根もとは、いつも波の中にある。 | Raise a great red gate off the western beach. Its feet are always in the waves.
海の回廊 | Galleries over the Sea
波の上に床をわたし、朱の回廊と舞の舞台をつくる。 | Lay a floor over the waves, with red galleries and a stage for dancing.
千の海灯籠 | A Thousand Sea Lanterns
沖へむかって灯籠を流す。語った話が多いほど、灯もふえる。 | Float lanterns out to sea. The more stories you have told, the more lights there are.
大塔 | Great Pagoda
大塔の寺 | Temple of the Great Pagoda
三重の塔 | Three-story Pagoda
城の西の田に寺をひらき、三重の塔をあげる。 | Found a temple in the fields west of the castle, and raise a pagoda of three stories.
五重の大塔 | Great Five-story Pagoda
塔を五重に建てかえ、三門をかまえる。 | Rebuild the pagoda with five stories, and add a great front gate.
七重の大塔 | Great Seven-story Pagoda
天守と高さをきそう、七重の塔。朱の回廊が寺をかこむ。 | A pagoda of seven stories, as tall as the keep, with a red gallery around the whole temple.
舞の舞台 | Dance stage
黄金の大天守 | Great Golden Keep
金の間 | The Golden Room
城下のすべてが、あなたの語りで建った | Every part of this town now stands, and your stories built it
これまでに語った話　{#0} | {#0|story|stories} told so far
朱の八角の間に、金の間をかさねる。城下のすべてがそろった、その時にだけ建つ天守。 | A red room of eight sides, and a golden one above it. This keep can only be built when everything else in the town is finished.
# the gates on the way to the shrine
鳥居の道 | Path of Gates
門前町 | Shrine Town
楼門 | Tower gate
大社 | Grand shrine
{#0}基め | Gate {#0}
{#0}基めの鳥居 | Gate {#0}
{#0}基めの鳥居が立った | Gate {#0} is up
{#0}基の鳥居が立った | {#0} new gates are up
鳥居の道が、社までつながった | The path of gates now reaches the shrine
鳥居が1基ふえた（{#0}基め） | One more gate on the path, number {#0}
あと1話で、鳥居の道が社までつながる | One more story, and the path of gates reaches the shrine
あと1話で、{#0}基めの鳥居が立つ | One more story, and gate {#0} goes up
鳥居の道が社に届くまで、あと{#0}基 | {#0|more gate|more gates} and the path reaches the shrine
1話語るたびに、1基ふえる | Every story you tell adds one
{#0}月{#1}日 | {#0}/{#1}
「{=0}」 | “{=0}”
# goods
材木 | Timber
はじめから積める | Yours from the start
干物 | Dried Fish
米 | Rice
酒 | Sake
反物 | Cloth
茶 | Tea
和紙 | Japanese Paper
塩 | Salt
絵草紙 | Picture Books
刀 | Swords
漆器 | Lacquerware
絹織物 | Silk
焼き物 | Pottery
屏風 | Folding Screens
びいどろ | Glassware
鉄砲 | Matchlock Guns
楽市 二段 | Free Market, level 2
寺 二段 | Temple, level 2
南蛮町 二段 | European Quarter, level 2
鍛冶町 三段 | Smiths’ Quarter, level 3
堺の茶器 | Tea Ware from Sakai
京の扇 | Fans from Kyoto
昆布 | Kelp
紅花 | Safflower
南蛮時計 | European Clock
びいどろの杯 | Glass Goblets
葡萄酒 | Wine
白い生糸 | White Raw Silk
白磁 | White Porcelain
高麗人参 | Ginseng
高麗青磁 | Korean Celadon
黒砂糖 | Brown Sugar
紅型 | Bingata Cloth
呂宋壺 | Luzon Jars
伽羅の香木 | Fragrant Aloeswood
鮫皮 | Sharkskin
唐物 | Chinese Treasures
博多の織帯 | Hakata Sashes
江戸の錦絵 | Color Prints from Edo
# ports
堺 | Sakai
国内 | Japan
商人の町。茶の湯がさかん。 | A city of merchants who love the way of tea.
大坂 | Osaka
天下の台所。米がよく動く。 | The nation’s kitchen. Rice moves fast here.
京 | Kyoto
川舟でのぼる都。目の肥えた客が多い。 | The capital, reached by riverboat. Its people have a sharp eye for quality.
博多 | Hakata
海のむこうに近い、古い湊町。 | An old port town, close to the lands across the sea.
江戸 | Edo
いつも普請中の、にぎやかな町。 | A lively city that is always building something.
長崎 | Nagasaki
南蛮船が錨をおろす坂の町。 | A city of slopes, where European ships drop anchor.
酒田 | Sakata
北前船の湊。紅花が咲く。 | A port on the northern trade route, where safflowers bloom.
松前 | Matsumae
北の果ての湊。昆布が山と積まれる。 | A port in the far north, piled high with kelp.
琉球 | Ryukyu
世界 | World
赤い城と、あおい珊瑚の海。 | A red castle and a blue coral sea.
朝鮮 | Korea
釜山の倭館。白い器の国。 | The Japanese house in Busan, in the land of white porcelain.
明 | Ming China
寧波の湊。白い生糸が光る。 | The port of Ningbo, where raw silk shines white.
呂宋 | Luzon
石の城壁と、南の風。 | Stone ramparts and a southern breeze.
シャム | Siam
アユタヤに日本人の町がある。 | There is a Japanese town in Ayutthaya.
南蛮 | Europe
はるか西の海のむこう。 | Far beyond the western ocean.
# ships
小早船 | Swift Boat
近くの湊まで。　荷を{#0}つ積める | Sails to nearby ports with room for {#0|cargo|cargoes}.
弁才船 | Coastal Trader
国内の湊と、琉球・朝鮮まで。　荷を{#0}つ積める | Sails anywhere in Japan, and to Ryukyu and Korea, with room for {#0|cargo|cargoes}.
朱印船 | Red Seal Ship
明や呂宋、シャムまで行ける。　荷を{#0}つ積める | Can reach China, Luzon and Siam with room for {#0|cargo|cargoes}.
南蛮造りの大船 | Great Ship, European-built
世界のどこへでも。　荷を{#0}つ積める | Goes anywhere in the world with room for {#0|cargo|cargoes}.
初風 | Hatsukaze
千鳥 | Chidori
白波 | Shiranami
住吉 | Sumiyoshi
宝珠 | Hoju
朝凪 | Asanagi
夕凪 | Yunagi
龍王 | Ryuo
天神 | Tenjin
末広 | Suehiro
若竹 | Wakatake
明星 | Myojo
# sea clans
村上水軍 | Murakami Navy
瀬戸内 | the Inland Sea
村上の頭領 | Chief of the Murakami
瀬戸の潮を読む海の民。堺・大坂・京・博多への船を守る。 | Sea people who read the tides of the Inland Sea. They guard ships bound for Sakai, Osaka, Kyoto and Hakata.
九鬼水軍 | Kuki Navy
熊野灘から北の海 | the Kumano coast and the northern seas
九鬼の頭領 | Chief of the Kuki
鉄甲船をあやつる志摩の水軍。江戸や北国への船を守る。 | The navy of Shima, with ships clad in iron. They guard ships bound for Edo and the north.
松浦党 | Matsura Clan
五島灘と東の海 | the Goto coast and the East China Sea
松浦の当主 | Head of the Matsura
平戸の海の一族。長崎・琉球・明・呂宋への船を守る。 | A sea clan from Hirado. They guard ships bound for Nagasaki, Ryukyu, China and Luzon.
対馬衆 | People of Tsushima
対馬の海 | the Tsushima Strait
対馬の使い | Envoy from Tsushima
海峡の島の人びと。朝鮮への船を守る。 | Islanders of the strait. They guard ships bound for Korea.
熊野灘 | the Kumano coast
五島灘 | the Goto coast
南の海 | the southern seas
# treasures
九十九の茄子茶入 | The “Tsukumo” Tea Caddy
堺の茶人がゆずってくれた小さな茶入。 | A tiny tea caddy, a gift from a tea master in Sakai.
平野の釜 | The Hirano Kettle
湯のわく音が松風に似る。 | When it boils, it sounds like wind in the pines.
公家の鞠 | A Noble’s Kickball
京からの礼の品。 | A thank-you gift from Kyoto.
錦の御旗袋 | Brocade Banner Case
村上の頭領が、友のしるしにとくれた。 | The Murakami chief gave it as a sign of friendship.
鉄甲船のひな型 | Model of an Ironclad
九鬼の船大工が彫った一尺の船。 | A foot-long ship carved by a Kuki shipwright.
平戸の南蛮絵 | Hirado Painting of the Europeans
黒船の来た日を描いた一枚。 | It shows the day the black ship arrived.
対馬の海図 | Sea Chart of Tsushima
潮の道が細い筆で記されている。 | The paths of the tides, drawn with a fine brush.
青磁の香炉 | Celadon Incense Burner
雨あがりの空の色。 | The color of the sky just after rain.
白沢の図 | Picture of the Hakutaku
明の絵師が描いた、話を好む獣。 | A wise beast that loves stories, painted by a Ming artist.
真壺「千歳」 | The Great Jar “Chitose”
呂宋から来た大きな壺。茶人が息をのんだ。 | A huge jar from Luzon. It took the tea masters’ breath away.
伽羅「初音」 | The Aloeswood “Hatsune”
ひとかけらで部屋が静まる香木。 | One sliver of this wood brings a whole room to silence.
琉球の真珠 | Pearl of Ryukyu
那覇の王府からの贈り物。 | A gift from the royal court in Naha.
南蛮の置時計 | European Table Clock
刻を打つたび、子どもが集まってくる。 | Children come running every time it strikes.
地球儀 | Globe
世界は丸いのだと、宣教師は笑った。 | “The world is round,” the missionary said with a smile.
遠眼鏡 | Telescope
沖の船の帆の紋まで見える。 | You can even see the crests on the sails offshore.
小さなオルガン | Small Organ
天主堂から、ときおり聞こえてくる。 | Now and then you can hear it from the church.
蝦夷錦 | Ezo Brocade
北の海をわたってきた、龍の織物。 | Dragon brocade that came across the northern sea.
最上の紅 | Finest Safflower Rouge
紅花千輪で、ほんのひと匙。 | A thousand flowers make a single spoonful.
大波の絵 | Print of the Great Wave
江戸の絵師が、この湊を見て描いた。 | An artist from Edo drew it after seeing this harbor.
琵琶「小夜」 | The Lute “Sayo”
旅の法師が、語りの礼に置いていった。 | A traveling lute player left it as thanks for your story.
南都の古墨 | Old Ink from Nara
寺の住職が、字を習う子らへと。 | From the head priest, for the children learning to write.
名刀「語り丸」 | The Sword “Katarimaru”
鍛冶町の親方が、あなたのために打った。 | The master smith forged it just for you.
千年杉の種 | Seed of a Thousand-year Cedar
山の古老がくれた。まだ、誰も育てたことがない。 | A gift from the old man of the mountain. No one has ever grown one.
城下の寄せ書き | Messages from the Whole Town
町じゅうの人が、ひと言ずつ書いた帳面。 | A book in which everyone in town wrote you a few words.
# seasons
春 | Spring
夏 | Summer
秋 | Autumn
冬 | Winter
睦月 | January
如月 | February
弥生 | March
卯月 | April
皐月 | May
水無月 | June
文月 | July
葉月 | August
長月 | September
神無月 | October
霜月 | November
師走 | December
浜の小さな砦 | A Small Fort by the Shore
城下のめばえ | A Town Takes Root
石垣の城下 | A Town with Stone Walls
にぎわう城下 | A Bustling Castle Town
名の知れた城下 | A Well-known Castle Town
海の見える大城下 | A Great Town by the Sea
天下に聞こえた城下 | Famous across the Land
天下一の城下 | The Finest Town in the Land
# reasons and notes
施設があと{#0}つ | {#0|more building|more buildings} needed
{0}が先 | {0} comes first
宝物「{0}」を蔵に納めた | Placed a treasure in the storehouse: {0}
宝物の{0}を蔵に納めた | Placed a treasure in the storehouse: {0}
まだひらけていない土地 | This land isn’t open yet
これ以上は建て増せない | This is already as fine as it gets
この土地には向かない | It wouldn’t suit this land
{0}に「{1}」ができた | You built the {1} at {0}
「{0}」ができた | You built the {0}
もう完成している | This is already complete
{0}が完成した | Work complete: {0}
神社ができると、祭りをひらける | Build a shrine and you can hold festivals
いまは祭りのさなか | The festival is on right now
{0}をひらいた | Held the {0}
花の祭り | Blossom Festival
夏祭り | Summer Festival
実りの祭り | Harvest Festival
雪灯りの祭り | Festival of Snow Lanterns
船はみな海の上 | All your ships are at sea
この船では届かない | That is too far for this ship
積荷がまだ決まっていない | Choose a cargo first
{0}が{1}を積み、{2}へ発った | The {0} left for {2} with {_1}
{0}が荒れ、島かげで一夜を待った。 | Storms on {0}. They waited out the night behind an island.
{0}を、よい風で進んでいる。 | Sailing {0} with a good wind.
{0}に着いた。荷をおろしている。 | Arrived in {0}. Unloading the cargo.
帰りの帆をあげた。 | Raised the sails and turned for home.
{0}が海賊を追いはらい、名をあげて帰ってきた。 | {0} drove off the pirates and came home with honor.
海賊に荷を少し分けて、みな無事に帰ってきた。 | They gave the pirates a small share of the cargo, and everyone came home safe.
時化で一日おくれたが、みな無事に帰ってきた。 | A storm held them up for a day, but everyone came home safe.
追い風にのり、いい値で売れた。 | The wind was with them, and everything sold at a good price.
おだやかな海を、予定どおりに帰ってきた。 | Calm seas, and home right on schedule.
「{0}」が{1}から戻った。{2} | The {0} is back from {1}. {2}
「{0}」が{1}を積み、{2}へ発った | The {0} left for {2} with {_1}
「{0}」が{1}から戻った。{2}と、金 {#3} | The {0} is back from {1} with {_2} and {#3} gold
{0}と金{#1} | {0} and {#1} gold
船を泊める場所がない。湊をひろげるのが先 | There is nowhere to moor it. Expand the harbor first
「{0}」が進水した | Launched the {0}
これ以上ない、固い盟約 | This alliance could not be stronger
{0}と盟約をむすんだ | Formed an alliance with the {0}
{0}と兄弟の盃をかわした | Became sworn brothers with the {0}
{0}と海を分かちあう誓いを立てた | Vowed to share the seas with the {0}
# guests
山の古老 | Old Man of the Mountain
ほう、この浜に灯がともるのは何十年ぶりかの。 | Well, well. It must be decades since I last saw lights on this shore.
町というのはな、石や木で建つのではない。語る者と、聞く者で建つのじゃ。 | You know, a town isn’t built with stone and wood. It’s built by people who tell stories, and people who listen.
知恵を借りる | Ask for his advice
まずは市と田を育てなされ。人が人を呼ぶ。 | Start with a market and some rice fields. People bring more people.
米をわける | Share some rice
ありがたい。山の者にも声をかけておこう。 | That’s very kind. I’ll spread the word up in the mountains.
浜の漁師 | Local Fisherman
今朝はいい鯛が揚がりました。 | We landed some beautiful sea bream this morning.
沖で見ると、この町の灯が日に日に増えていくのがわかるんですよ。 | From out at sea, I can see your town lights growing day by day.
鯛で祝う | Celebrate with the fish
今夜は、どの長屋も鯛の膳。うわさを聞いて、人が越してくる。 | There is sea bream on every table tonight. Word gets round, and people move in.
市に出す | Send it to the market
市で飛ぶように売れた。 | It sold out in no time.
旅の琵琶法師 | Traveling Lute Player
目は見えませぬが、耳は達者でございます。 | I cannot see, but my ears are as sharp as ever.
よい語りがあると聞いて、遠まわりをして参りました。 | I heard there was a good storyteller here, so I came the long way around.
堺の商人 | Merchant from Sakai
ええ町や。通りを歩けば、だいたい分かりますねん。 | This is a good town. I can tell just by walking down the street.
どうです、うちと長いおつきあいをしませんか。 | So, how about building a long-term relationship with us?
手をむすぶ | Shake hands on it
堺との縁が深まった。 | Your friendship with Sakai grew stronger.
茶をふるまう | Serve him tea
商人はすっかりくつろいで、堺じゅうに評判を広めた。 | He relaxed completely, and then praised you all over Sakai.
京の公家 | Noble from Kyoto
ほほ、海の見えるお城とは、めずらしいこと。 | My, my. A castle with a view of the sea. How unusual.
都では、近ごろ話の上手なお方がもてはやされておじゃる。 | In the capital these days, everyone admires a good speaker.
焼き物師の親子 | Potter and His Child
土がいい。この浜の土は、いい器になります。 | This is good clay. The earth here will make fine bowls.
窯をひらく場所をさがしております。 | We’re looking for a place to build our kiln.
窯の場所をゆずる | Give them the land
登り窯に火が入った。煙が町の名物になる。 | They lit the kiln, and its smoke became a local landmark.
器を買いあげる | Buy their bowls
親子は深く頭をさげた。その手つきを、町の職人たちも見て覚えた。 | They bowed deeply. The town’s craftsmen watched their hands and learned.
あんたが、この浜の主か。 | So you’re the one who runs this shore.
潮の流れは銭では動かん。だが、男の約束なら、わしらは動く。 | Money can’t move the tide. But give us your word, and we’ll move for you.
盟約の話をする | Discuss an alliance
頭領はにやりと笑い、盟約の礼金を負けてくれた。 | The chief grinned, and took something off the price of an alliance.
酒をくみかわす | Share a drink
夜どおし海の話を聞いた。浜の者たちとも打ちとけた。 | You listened to sea stories all night, and his crew warmed to the locals.
九鬼の船大将 | Captain of the Kuki
鉄の板を張った船を見たことは？　矢も火も通さん。 | Ever seen a ship covered in iron plates? Arrows and fire can’t touch it.
この湊になら、泊めてみてもいい。 | I wouldn’t mind mooring one in this harbor.
湊に招く | Invite the ship in
九鬼の船が湊に入り、子どもらが歓声をあげた。 | The Kuki ship sailed in, and the children cheered.
船の修理をひきうける | Offer to repair it
船大工たちの腕が知れわたった。 | Word spread about how skilled your shipwrights are.
平戸では、異国の船は珍しくもない。 | In Hirado, foreign ships are nothing new.
要は、相手の目を見て話せるかどうか。それだけのことです。 | It all comes down to one thing. Can you look the other person in the eye when you speak?
海の道を教わる | Learn the sea routes
五島から明への道が、ぐっと近くなった。 | The route to China suddenly feels much shorter.
ともに膳をかこむ | Share a meal together
「あなたの声は、よく通る」と当主は言った。 | “Your voice carries well,” he told you.
島では、海のむこうの灯が見えます。 | From our island, we can see the lights on the other side.
橋のない海に、橋をかけるのが、わたしどもの役目でございます。 | There is no bridge across this sea, so it is our job to be the bridge.
文を託す | Send a letter
釜山から、ていねいな返事がとどいた。 | A very polite reply arrived from Busan.
島の話を聞く | Ask about the island
使いの者は、子どもらに島の唄を教えて帰った。 | Before leaving, the envoy taught the children an island song.
朝鮮通信使 | Envoy from Korea
はるばる参りました。笛と太鼓も、ともに。 | We have come a long way, and we brought our flutes and drums.
この町の人は、よく笑う。よい殿がおられるのだと、すぐに分かりました。 | People here laugh a lot. I knew at once that they had a good leader.
行列で迎える | Welcome them with a parade
大手通を楽の音がとおり、町じゅうが道に出た。 | Music filled Main Street, and the whole town came out to watch.
書をかわす | Talk in writing
夜がふけるまで、筆だけで語りあった。 | You talked late into the night, using only your brushes.
明の船主 | Ship Owner from Ming China
ニイハオ。この湊、水が深くて、とてもよろしい。 | Ni hao. The water in this harbor is deep. Very good.
生糸あります。白い器もあります。まず、あなたの話、聞きたい。 | I have silk. I have white porcelain. But first, I want to hear your story.
荷をぜんぶ引きうける | Buy the whole cargo
市に白い生糸があふれた。 | The market overflowed with white silk.
町に家を用意する | Offer him a home in town
船主の一家が、唐人町に住むことになった。 | The ship owner’s family is moving into Chinatown.
南蛮の宣教師 | European Missionary
コンニチハ。ワタシ、日本ノ話、大好キデス。 | Hello! I love stories from Japan.
人ノ心ヲ動カス話ニハ、カナラズ「ナゼ」ガアリマス。 | A story that moves people always has a “why” in it.
南蛮の使節 | Envoy from Europe
海のむこうで、この町のうわさを聞きました。 | I heard of this town far across the sea.
殿がどのように問いに答える方なのか、この目と耳でたしかめたい。 | I want to see and hear for myself how its lord answers a question.
会見にのぞむ | Meet the envoy
使節は、殿の言葉をひとつのこらず書きとめた。 | The envoy wrote down every word you said.
茶でもてなす | Offer him tea
使節は湯のみを両手で持ち、しばらく黙っていた。 | The envoy held the cup in both hands and said nothing for a while.
南蛮船の船長 | Captain of a European Ship
やあ、友よ！　三つの海をこえて来たぞ。 | Hello, my friend! I crossed three oceans to get here.
嵐の夜、舵をにぎって何を考えていたと思う？　この町の灯のことさ。 | One stormy night, my hands on the wheel, what do you think was on my mind? The lights of this town.
葡萄酒で乾杯する | Drink a toast with wine
船長は、とっておきの一樽をあけた。 | The captain opened a barrel he had been saving.
時計を見せてもらう | Ask to see his clock
刻を打つ音に、町の子らが集まってきた。 | The clock struck, and children came running from all over town.
琉球の使者 | Envoy from Ryukyu
はいさい。南の風といっしょに参りました。 | Haisai! I came here with the south wind.
黒砂糖をひとかけ、どうぞ。長い話には、甘いものがいります。 | Please, have a piece of brown sugar. A long story needs something sweet.
黒砂糖を町にくばる | Share the sugar with the town
子どもらの声で、通りがにぎわった。 | The streets filled with children’s voices.
三線を聞かせてもらう | Ask for a song on the sanshin
湊に、ゆるやかな音がながれた。 | A gentle melody drifted across the harbor.
旅の一座の座頭 | Head of a Traveling Theater
一座そろって、旅から旅でございます。 | My whole company lives on the road.
次の芝居の筋を、さがしておりましてね。 | I’m looking for a story for our next play.
大工の棟梁 | Master Carpenter
いい町になってきやした。 | This is turning into a fine town.
若いのを二十人ばかり連れてきたんですが、仕事はありますかい。 | I brought about twenty young workers with me. Got any jobs for us?
町家を建ててもらう | Have them build townhouses
槌の音がひびき、家なみがのびた。 | Hammers rang out, and the rows of houses grew longer.
城の修繕をたのむ | Ask them to repair the castle
石垣のゆるみが締まり、城の守りがかたくなった。 | The loose stones were set tight again, and the castle is safer for it.
町医者 | Town Doctor
風邪がはやる前に、井戸を増やしておきたいのです。 | I’d like to dig more wells before the cold season starts.
人が多くなると、水がいちばんの薬でしてね。 | When a town gets crowded, clean water is the best medicine.
井戸を掘る | Dig the wells
町の水がよくなり、移り住む人が増えた。 | The water improved, and more people moved in.
薬草園をつくる | Plant an herb garden
薬草がよく売れ、病人もへった。 | The herbs sold well, and fewer people got sick.
鍛冶の親方 | Master Smith
鉄はな、打つたびに強くなる。 | Iron gets stronger every time you strike it.
話もおんなじよ。百ぺん打った話は、刃こぼれしねえ。 | Stories are the same. Work on one a hundred times and it won’t chip.
寺の住職 | Head Priest
ようお参りくださった。 | Thank you for coming to our temple.
人の一生は、つまるところ、いくつかの話でできておりましてな。 | In the end, a life is made of just a few stories.
町の子どもたち | Children of the Town
ねえねえ、お殿さま。 | Hey, my lord! Hey!
きのうのお話のつづき、聞かせて！ | Tell us the rest of yesterday’s story!
松前の船頭 | Skipper from Matsumae
北の海は、いま凪いでおります。 | The northern sea is calm right now.
昆布は、だしの国の宝でさあ。 | In a land that loves good broth, kelp is a real treasure.
昆布を仕入れる | Buy some kelp
京の料理人が、飛びあがって喜んだ。 | A chef in Kyoto jumped for joy.
冬の海の話を聞く | Ask about the winter sea
船頭の話に、番屋がしんと静まった。 | The whole room fell silent as the skipper spoke.
江戸の絵師 | Artist from Edo
この景色は、いけません。描かずには帰れない。 | This view is just not fair. I can’t go home without drawing it.
波のむこうに城があって、そのむこうに富士がある。できすぎです。 | Waves, then a castle, and then Mount Fuji behind it. It’s almost too perfect.
一枚描いてもらう | Ask for a picture
絵は江戸で評判になり、旅人が増えた。 | The print was a hit in Edo, and more travelers came.
版木をいっしょに彫る | Carve the woodblock together
錦絵が飛ぶように売れた。 | The color prints flew off the shelves.
花見の人びと | Blossom Viewers
殿さま、こちらへどうぞ。いちばんいい枝の下です。 | Over here, my lord! We saved you the best spot under the tree.
一年でいちばん、みんなの声が明るい日です。 | This is the day of the year when everyone sounds happiest.
いっしょに座る | Sit down with them
その日は、いつまでも笑い声がたえなかった。 | There was no end to the laughter that day.
酒をさしいれる | Bring them some sake
川ぞいは、夜まで花見客でうまった。 | The riverside was packed until late at night.
暦の学者 | Calendar Scholar
星は、毎晩おなじ話を、すこしずつ角度を変えて語ります。 | Every night the stars tell the same story, each time from a slightly different angle.
くりかえしの中にしか、見えないものがあるのです。 | Some things can only be seen through repetition.
金 +{#0} | +{#0} gold
{#0}秒で　金 +{#1}〜{#2} | {#0} s: +{#1}–{#2} gold
金 {#0} | {#0} gold
金{#0} | {#0} gold
家が増える | more houses
{0}との縁 +{#1} | Friendship with {0} +{#1}
{0} ×{#1} | {0} ×{#1}
祭り | Festival
{0}と縁ができた | You now know the {0}
{0}が訪れた。{1} | A visit from the {_0}. {1}
客人 | Guests
{0}に「{=1}」を語る | Tell {~0} “{=1}”
語ると 金 +{#0} | +{#0} gold when you tell it
{#0}秒話すと、稽古1回になる | Speak for {#0} seconds and it counts as a practice
つぎに語る日が決まった | Your next practice day is set
見込み 金 +{#0} | about +{#0} gold
「{0}」を建てる | Build this: {0}
「{0}」を築く | Build this: {0}
「{0}」まで、あと金 {#1} | {#1} more gold for: {0}
{0}と約束した話 | The story you promised {~0}
{#0}話ほど | about {#0|story|stories}
# rewards
稽古 | Practice
話の稽古 | Story practice
声の稽古 | Speaking practice
声の稽古（{#0}点） | Speaking practice ({#0} points)
通し稽古の受け答え | An answer in the rehearsal
{#0}点の採点が届いた | The score is in: {#0} points
「{=0}」の採点は{#1}点 | “{=0}” scored {#1} points
{=0}に聞いている | Asking {=0}
{=0}が考えている | {=0} is thinking
遅ければ、ほかのモデルにも聞く。先に話したほうが答える | If it is slow, others are asked too. Whoever speaks first answers
いまは混んでいる。1分を超えることもある | It is crowded now. It can take more than a minute
AIが混雑中。{#0}秒後にもう一度（{#1}回中{#2}回目） | The AI is busy. Trying again in {#0} s ({#2} of {#1})
つながらない。{#0}秒後にもう一度（{#1}回中{#2}回目） | No connection. Trying again in {#0} s ({#2} of {#1})
通し稽古（{#0}点） | Full rehearsal ({#0} points)
話の見直し | Story review
原稿の手直し | Work on a script
話の診断 | Story check-up
「{=0}」の手直し | “{=0}” reads better now
「{=0}」の診断 {#1} → {#2} | Check-up of “{=0}”: {#1} → {#2}
総合の診断 {#0} → {#1} | Overall check-up {#0} → {#1}
話の診断が、あわせて{#0}点上がった | The stories’ check-ups rose by {#0|point|points} in all
音読 | Reading aloud
{0}「{=1}」 | {0}: “{=1}”
「{=0}」を語った | You told “{=0}”
{0}が喜んだ +{#1} | You made the {_0} very happy, +{#1}
{0}の耳にも、この話が届いた +{#1} | Word of it reached the {_0} too, +{#1}
{0}の耳にも、話が届いた | Word of it reached the {_0} too
「{=0}」が、人づてに{1}へ届いた | Word of “{=0}” reached the {_1}
{0}から船が戻った +{#1} | A ship is back from {0}, +{#1}
あと1話で{0}の船が着く | One more story, and the ship from {0} is in
あと{#0}話で{1}の船が着く | {#0|more story|more stories}, and the ship from {1} is in
{0}が訪ねてきた | The {_0} came to visit
城下に新しい家が建つ | New houses are going up
城下に暮らす人が{#0}人をこえた | More than {#0} people now live here
# people in the streets
町人 | Townsman
町の人 | Townswoman
日傘の人 | Lady with a Parasol
侍 | Samurai
足軽 | Foot Soldier
棒手振り | Street Vendor
荷運び | Porter
百姓 | Farmer
お坊さん | Monk
町の子 | Child
南蛮の商人 | European Merchant
明の商人 | Chinese Merchant
高麗の学士 | Korean Scholar
騎馬の侍 | Samurai on Horseback
やあ、どうも。今日はどの家の普請だい。 | Hello there! Whose house are we building today?
隣に新しい家が建ちましてね。引っ越しそばをいただきました。 | A new house went up next door. They brought us noodles to say hello.
この通り、去年は草っぱらだったんですよ。 | Last year, this street was nothing but grass.
軒先に燕が来ました。いい町のしるしです。 | Swallows are nesting under our roof. That’s the sign of a good town.
井戸端で、殿さまの話が出ない日はありませんよ。 | Not a day goes by at the well without someone mentioning you.
人が{#0}人ですって。もう顔をおぼえきれません。 | They say {#0} people live here now. I can’t keep track of all the faces.
槌の音を聞くと、朝だなあと思うんです。 | When I hear the hammers, I know it’s morning.
うちの子が、大きくなったら語り手になるって言うんです。 | My kid says, “I’m going to be a storyteller when I grow up.”
夕飯の匂いで、どの家だか分かるようになりました。 | I can tell which house is which by the smell of dinner.
ここに越してきて、よかったなあ。 | I’m so glad we moved here.
瓦の色がそろうと、通りがきりっとしますね。 | When the roof tiles match, the whole street looks sharp.
素振り千本、終えたところでござる。 | I have just finished a thousand practice swings.
殿の語りは、間がよい。剣も同じでござる。 | You pause at just the right moments, my lord. It’s the same with a sword.
門前の松を植えかえ申した。十年後が楽しみでござる。 | I planted a new pine by the gate. I look forward to seeing it in ten years.
静かな日でござるな。こういう日に、よく稽古が進む。 | A quiet day. I always make good progress on days like this.
武士も近ごろは、人前で話す稽古をいたす。 | Even samurai practice public speaking these days.
長屋の若い者が、殿のまねをして語っておりますぞ。 | The young men in the row houses are trying to speak like you, my lord.
一日一話。それだけで、一年後には見える景色が違います。 | One story a day. That alone will change your view a year from now.
鐘の音は、急いでは鳴りませぬ。 | A temple bell never rushes.
掃いても掃いても葉が落ちる。よいことです。木が生きている。 | I sweep and sweep, and still the leaves fall. That’s good. It means the tree is alive.
よい話は、聞いた人の中で、もう一度育ちます。 | A good story keeps growing inside the person who heard it.
本堂の軒で、猫が子を産みました。 | A cat had kittens under the temple roof.
言葉につまるのは、心がそこにあるからですよ。 | You get stuck for words because your heart is in it.
この坂を上るたび、天守が大きく見えるんだ。 | Every time I climb this hill, the castle looks bigger.
道の真ん中を歩くと、偉くなった気がするね。 | Walking down the middle of the road makes me feel important.
今日の大手通は、えらい人出だ。 | Main Street is packed today!
遠い国の人もふえたなあ。みんな笑ってら。 | More people from faraway places now, and they’re all smiling.
城が見えると、帰ってきたって思うよ。 | When I see the castle, I know I’m home.
旅の衆に道を聞かれてね。自慢しながら教えてやったよ。 | Some travelers asked me for directions. I showed off a little while I told them.
ここから海まで、まっすぐ見えるんだぜ。 | You can see straight down to the sea from here.
峠を越えたら、この町の灯が見えてね。ほっとしたよ。 | I came over the pass and saw the lights of this town. What a relief.
馬の足どりが軽いや。道がいいからな。 | My horse has a spring in its step. Good roads, that’s why.
街道の松が、いい日陰をくれるんだ。 | The pines along the highway give us nice shade.
荷はかるくなったが、土産話はずっしりだ。 | My bags are lighter now, but I’m loaded with stories to tell.
となりの国でも、ここの噂でもちきりだよ。 | Everyone in the next province is talking about this place.
もう一足で城下だ。湯屋が待ってる。 | Almost there. A hot bath is waiting for me.
さあ見てって、触ってって。今朝入ったばかりだよ。 | Come take a look! Go ahead, touch it! It just came in this morning.
市の日は、声の大きいほうが勝ちさ。 | On market day, the loudest voice wins.
おまけしとくよ。いい顔してるから。 | I’ll throw in a little extra. You’ve got a nice smile.
売り声もな、三日も言えば体が覚えるんだ。 | Call it out for three days and your body remembers the words.
今日は店じまいが早いや。売り切れちまった。 | Closing early today. We’re sold out!
値切り上手が多くて困るよ。でも、楽しいんだな、これが。 | Too many people here know how to bargain. I have to admit, though, it’s fun.
楽市はいいねえ。だれでも店が出せるんだから。 | I love the free market. Anyone can open a shop.
今年の米は、いい酒になるよ。 | This year’s rice will make great sake.
樽の前で話すと、だれでも名人になるんだ。 | Everyone’s a great storyteller in front of a barrel of sake.
麹はね、話しかけると機嫌がよくなるのさ。 | You know, the yeast is happier when you talk to it.
堺の船が、うちの酒をぜんぶ積んでったよ。 | A ship from Sakai took every barrel we had.
蔵の中は、いつも春みたいな匂いがするんだ。 | It always smells like spring inside the brewery.
お泊まりですか。二階から城がよく見えますよ。 | Staying the night? You get a great view of the castle from upstairs.
旅の人の話を聞くのが、宿屋のいちばんの楽しみです。 | Hearing travelers’ stories is the best part of running an inn.
お風呂がわいてますよ。 | The bath is ready.
昨日のお客さんは、海のむこうから来たんですって。 | Yesterday’s guest came from across the sea.
足を洗って、熱いお茶をどうぞ。 | Wash your feet and have some hot tea.
長居する人が増えました。この町が好きになるんですね。 | More people are staying longer. I guess they fall in love with the town.
あの役者、昨日とは泣きどころが違ったねえ。 | That actor made us cry at a different part today.
同じ芝居を三度見たよ。三度とも泣いた。 | I’ve seen the same play three times, and I cried every time.
幕があく前の、このざわざわが好きなんだ。 | I love the buzz just before the curtain opens.
見得を切るにはね、その前の静けさが大事なのよ。 | If you want a big moment, the silence before it is what counts.
次の演目は、お殿さまの話だって噂だよ。 | Rumor has it the next play is about you.
台詞は覚えるもんじゃない。なじむもんだってさ。 | They say you don’t memorize your lines. You let them sink in.
鉄は熱いうち、話は心が動いたうちだ。 | Strike iron while it’s hot. Tell a story while your heart is still in it.
百ぺん打って、やっと形が見えてくる。 | It takes a hundred strikes before you start to see the shape.
火の色を見りゃ、今日の出来が分かる。 | One look at the color of the fire and I know how the day will go.
親方がほめたよ。年に一度のことだ。 | The master praised me! That happens once a year.
いい音だろう。迷いがないと、こういう音になる。 | Nice sound, isn’t it? That’s what you hear when there’s no doubt in the hand.
面！　……失礼、稽古に身が入りまして。 | Strike! …Excuse me. I got carried away with my practice.
型は守るもの。守りきったら、自分の型になる。 | First you follow the form. Follow it long enough and it becomes your own.
まいりました、と言えた日から強くなりました。 | I started getting stronger the day I could say, “You win.”
子どもらの声が、いちばんの励みでござる。 | The children’s voices encourage me more than anything.
一本とる話には、かならず間合いがござる。 | A story that lands always keeps the right distance.
沖に帆が見えます。あれは、うちの船だ。 | I see a sail out there. That’s one of ours!
見張りは退屈しません。毎日、町が変わりますから。 | Guard duty is never boring. The town changes every day.
櫓の上は風がいい。殿もいちど、どうぞ。 | The breeze is lovely up in the tower. You should come up sometime, my lord.
異状なし。灯がひとつ増えました。 | All clear. One more light than yesterday.
夜になると、町の灯が天の川みたいですよ。 | At night, the town lights look like the Milky Way.
お賽銭、奮発しちゃった。船が無事に着くように。 | I made a big offering, so the ships get home safely.
おみくじ、大吉でした。 | My fortune says “great luck”!
祭りの太鼓、もう練習が始まってますよ。 | They’ve already started practicing the festival drums.
御神木に耳をあててごらんなさい。水の音がします。 | Put your ear against the sacred tree. You can hear water.
お宮の石段で、話の稽古をしている人がいましたよ。 | I saw someone practicing a story on the shrine steps.
あの大鳥居はね、自分の重さだけで、波の中に立っているんですよ。 | That great gate stands in the waves by nothing but its own weight, you know.
波の音を聞いていると、言葉がゆっくり出てきます。 | When I listen to the waves, my words come slowly.
うちの人は、あの鳥居に手を合わせてから、沖へ出るんです。 | My husband always says a prayer to that gate before he sails out.
貝をひろいました。耳にあてると、海の音がしますよ。 | I found a shell. Hold it to your ear and you can hear the sea.
船の上からあの朱が見えたら、もう帰ったも同じだそうです。 | They say once you see that red from the ship, you are as good as home.
沖の島が、鳥居の中にちょうど収まる場所があるんですよ。 | There is a spot where the island fits exactly inside the gate.
水の音だけで、一日いられます。 | I could spend all day here just listening to the water.
花の盛りも、散りぎわも、どちらもよいものですね。 | Blossoms are lovely in full bloom, and lovely when they fall.
ここでお茶をいただくと、せかせかした気持ちがほどけます。 | When I have tea here, all the rush goes out of me.
鯉が、足音をおぼえてくれたんです。 | The carp have learned the sound of my footsteps.
借景の山が、今日は近く見えますね。 | The mountains look so close today.
稲が風になびくと、海みたいだろう。 | When the wind blows through the rice, it looks like the sea, doesn’t it?
今年は出来がいい。水を引いてもらったおかげだ。 | It’s a good crop this year, thanks to the water you brought in.
案山子に名前をつけたよ。 | I gave the scarecrow a name.
腰は痛いが、気分はいい。 | My back hurts, but I feel great.
田んぼに城が映るんだ。朝いちばんに見においで。 | You can see the castle reflected in the paddies. Come first thing in the morning.
雨の日は雨の仕事、晴れの日は晴れの仕事だ。 | Rain or shine, there’s always work that suits the day.
握り飯、ひとつ食うかい。 | Want a rice ball?
おーい、荷がゆれるぞ。そっと、そっと。 | Hey, watch the load! Easy, easy!
潮の匂いがすると、腹がへるんだ。 | The smell of the sea always makes me hungry.
次の船には、南の国の砂糖が乗ってるって話だ。 | I hear the next ship is bringing sugar from the south.
船乗りはな、話がうまいやつほど長生きなんだ。 | The better a sailor tells stories, the longer he lives.
今日の海は、油を流したみたいに静かだ。 | The sea is as smooth as glass today.
蔵がもう一杯だ。うれしい悲鳴だよ。 | The storehouse is full already. That’s a nice problem to have.
帆があがる音は、何度聞いてもいいねえ。 | I never get tired of the sound of a sail going up.
コノ町、トテモ好キデス。 | I like this town very much.
ガラス、キレイデショウ。海ノ色ト、オナジ。 | Beautiful glass, no? It is the same color as the sea.
ワタシノ国デモ、ヨイ話ハ、三ツノ幕デデキテイマス。 | In my country too, a good story has three acts.
アナタノ声、昨日ヨリ、ズット堂々トシテイマス。 | You sound much more confident than yesterday.
時計ノ音ト、鐘ノ音、イッショニ鳴ルト、美シイ。 | When the clock and the temple bell ring together, it is beautiful.
家族ニ手紙ヲ書キマシタ。コノ町ノコトヲ。 | I wrote to my family about this town.
生糸は、朝の光で見るのがいちばん。 | Silk looks its best in the morning light.
好（ハオ）。この町の茶は、とてもよい。 | Hao! The tea in this town is excellent.
遠くから来た友と話す。これより楽しいことはありません。 | Talking with a friend from far away. Nothing is more fun than that.
牌楼の朱を塗りなおしました。きれいでしょう。 | We gave the gate a fresh coat of red. Pretty, isn’t it?
商いの半分は、耳でするものです。 | Half of doing business is listening.
月餅が焼けましたよ。ひとつ、いかが。 | The mooncakes are ready. Would you like one?
この器は、土と火と、あとは待つことでできています。 | This bowl is made of earth, fire, and patience.
詩をひとつ書きました。この町の夕焼けの詩です。 | I wrote a poem about the sunset in this town.
アンニョンハシムニカ。今日はよい風ですね。 | Annyeong hasimnikka. What a pleasant breeze today.
学ぶことに、遅すぎるということはありません。 | It is never too late to learn.
窯をあける朝は、いまでも胸が鳴ります。 | My heart still races on the morning we open the kiln.
言葉が違っても、よい話はちゃんと届くものですよ。 | Even in another language, a good story still gets through.
お通りください。今日も異状ございません。 | Please go ahead. All is well today.
門番というのは、町でいちばん多く挨拶をする役目なんです。 | A gatekeeper says hello more often than anyone else in town.
殿、いってらっしゃいませ。 | Have a good day, my lord.
槍は重いですが、胸を張れますので。 | The spear is heavy, but it makes me stand tall.
本日も登城つかまつる。 | Reporting to the castle, as always.
御殿の廊下が、鶯のように鳴きまする。 | The palace floors sing like nightingales.
石垣は、小さな石があってこそ崩れぬのです。 | It’s the small stones that keep a stone wall standing.
殿の一話ごとに、城下の灯が増えてまいりました。 | With every story you tell, there are more lights in the town.
天守からの眺め、日ごとに広うなりますな。 | The view from the keep gets wider every day.
評定の前に、ひとつ語りの稽古をいたしました。 | I practiced my speech before the council meeting.
鬼ごっこしてるの。お城まで競走！ | We’re playing tag. Race you to the castle!
ねえ、船みた？　すっごく大きいの！ | Hey, did you see the ship? It’s HUGE!
あのね、きのう虹が出たんだよ。 | Guess what! There was a rainbow yesterday.
大きくなったら、船にのって遠くへ行くんだ。 | When I grow up, I’m going to sail far, far away.
お話ききたい！　こわくないやつ！ | Tell me a story! Not a scary one!
石けり、五つまでできたよ。 | I got up to five in hopscotch!
ねこ、あっちに行ったよ。 | The cat went that way.
花がいっぺんに咲きましたねえ。 | The blossoms all came out at once.
花びらが、おちょこに入りました。 | A petal landed in my sake cup.
土筆を摘んできたんです。佃煮にしますよ。 | I've been out picking horsetails. I'll simmer them in soy sauce.
つい、陽だまりで寝ちまって。春のせいです。 | I dozed off in a sunny spot. Blame it on spring.
燕が、去年とおなじ軒に帰ってきました。 | The swallows came back to the same eaves as last year.
桜餅の葉っぱ、食べる派ですか。むく派ですか。 | Do you eat the leaf on a sakura mochi, or peel it off?
山のほうは、まだ雪が残ってるそうですよ。 | They say there's still snow up in the mountains.
風鈴を吊ったら、風が通るようになった気がします。 | Now that I've hung a wind chime, it feels as if there's more of a breeze.
打ち水をすると、風まで涼しくなりますね。 | Sprinkle a little water on the street, and even the wind turns cool.
子どもらは、一日じゅう川から上がってきやしません。 | There's no getting the children out of the river all day long.
西瓜は、叩いた音で選ぶんですよ。ぽん、とね。 | You choose a watermelon by its sound. It should go 'pon.'
虫の声で、夜が長くなったのがわかります。 | You can tell the nights are getting longer by the insects.
さんまの煙で、通りがいい匂いだ。 | The whole street smells good from the grilled fish.
稲刈りの手伝いで、腰がいたた。でも、いい気分です。 | I helped with the rice harvest, and my back aches. It feels good, though.
栗を拾ってきたんです。おひとつ、どうぞ。 | I've been gathering chestnuts. Please have one.
お城の屋根が白いと、町じゅう静かですねえ。 | When the castle roof is white, the whole town goes quiet.
甘酒、あったまりますよ。 | Sweet sake will warm you right up.
つららが、軒に七本。数えるのが朝の楽しみで。 | Seven icicles on the eaves. Counting them is the best part of my morning.
梅のつぼみが、ひとつ、ふくらんでいました。 | One of the plum buds has started to swell.
戸をあけたら、朝の匂いがしました。 | I opened the door, and it smelled like morning.
一番鶏より早く起きましたよ。ちょっと自慢です。 | I was up before the first rooster. I'm a little proud of that.
さあ、今日は何が建つかな。 | Now, I wonder what they'll build today.
夕餉の煙が、あちこちから上がってますね。 | There's supper smoke rising everywhere.
子どもを呼ぶ声がすると、ああ夕方だなって思います。 | When I hear parents calling their children, I know the day is ending.
影が、背たけの三倍になりました。 | My shadow is three times as tall as I am.
窓の灯をひとつずつ見て歩くのが、好きなんです。 | I like to walk along and look at the lights in the windows, one by one.
夜の町は、足音がよく聞こえますね。 | You can really hear footsteps in town at night.
屋台のそば、汁まで飲んじゃいました。 | I had noodles at the stall, and I drank every drop of the soup.
お囃子が聞こえると、足が勝手に動くんです。 | When I hear the festival music, my feet move on their own.
今日ばかりは、店を閉めて出てきました。 | Just for today, I closed the shop and came out.
お面、似合います？　……どっちが顔か、わからないって？ | Does this mask suit me? ...You can't tell which one is my face?
ねえねえ、かげふみしよう！ | Hey, let's play shadow tag!
あのお船、あたしのおとうが、のってるの！ | My dad's on that ship!
お団子、はんぶんこ、する？ | Do you want half of my dumpling?
おっきい雲だよ。くじらみたい！ | Look at that big cloud! It looks like a whale!
てんてんてんまり、てんてまり！ | Bounce, bounce, bounce the ball!
お城のてっぺんって、雲にさわれる？ | Can you touch the clouds from the top of the castle?
春の海は、ひねもすのたりのたり、ですな。 | The spring sea, rolling gently, all day long.
冷やし瓜、いかがです。 | How about some chilled melon?
夕立が来そうだ。いい匂いがする。 | Smells like rain. A shower’s on its way.
今夜は川べりが涼しいですよ。 | It’ll be nice and cool by the river tonight.
蝉のやつ、朝から晩まで元気だねえ。 | Those cicadas are at it from morning till night.
山が燃えるようですね。 | The mountains look like they’re on fire.
新米が炊けましたよ。 | The first rice of the season is ready!
月がきれいな夜がつづきますね。 | The moon has been beautiful night after night.
柿をもらいすぎて、配ってあるいてるんです。 | Someone gave me too many persimmons, so I’m handing them out.
雪の日の城は、また格別です。 | The castle looks extra special in the snow.
火鉢にあたっていきませんか。 | Come in and warm yourself by the fire.
息が白いや。鍋にしよう、鍋に。 | I can see my breath. Let’s have hot pot tonight.
雪かき、みんなでやると早いんですよ。 | Shoveling snow goes fast when we all pitch in.
おはようございます。 | Good morning.
朝もやの中の城、見ましたか。 | Did you see the castle in the morning mist?
朝いちばんの豆腐だよ。 | Fresh tofu, made this morning!
夕焼けで、海が金色ですよ。 | The sunset has turned the sea to gold.
そろそろ灯をいれますか。 | Time to light the lanterns.
今日も、いい一日でした。 | Another good day.
提灯の道は、いつもよりゆっくり歩きたくなりますね。 | A street lit by lanterns makes you want to walk more slowly.
星がこぼれそうですよ。 | There are so many stars, they might spill over.
今夜の月に、帆がよく映えます。 | The sails look lovely in tonight’s moonlight.
火の用心。……ああ、いい夜だ。 | Mind your fires! …Ah, what a lovely night.
祭りだ、祭りだ！ | It’s festival time!
花火、どこから見ます？　やっぱり湊かな。 | Where should we watch the fireworks? The harbor, I guess.
山車の綱を、引かせてもらいました！ | They let me pull the rope on the festival float!
太鼓が、腹の底までひびきますね。 | You can feel those drums deep in your gut.
聞きましたよ、「{=0}」。続きが気になります。 | I heard “{=0}.” I really want to know what happens next.
市で「{=0}」をまねしてる人がいましたよ。 | Someone at the market was retelling “{=0}.”
「{=0}」、わたしはあそこが好きだな。最後のところ。 | You know what I love about “{=0}”? The ending.
船乗りが「{=0}」を、よその湊で話してるそうですよ。 | I hear sailors are telling “{=0}” in other ports.
こんどは「{=0}」を聞いてみたいなあ。 | Next time, I’d love to hear “{=0}.”
「{=0}」は、まだみんな知らない話ですね。楽しみです。 | Nobody here has heard “{=0}” yet. I can’t wait.
{#0}日つづけて灯がともっていますね。みんな、気づいていますよ。 | Your light has been on for {#0} days in a row. Everyone has noticed.
毎日すこしずつ。この町と、おなじですね。 | A little every day. Just like this town.
# the screen
眺め | View
刻 | Time
音 | Sound
町を出る | Leave
建てる | Build
見る | Look
たたむ | Show less
くわしく | Details
見にいく | Go and see
造る | Build
縁 | Friendship
喜ぶ | liked
とくに | above all
ほかに | also
失礼する | Say goodbye
着物をえらぶ | Choose a kimono
手持ち　金 {#0} | You have {#0} gold
{%0}の段 | Level {%0}
普請 | Build
町づくり | build the town
建設可能 | ready to build
来訪中 | a guest is here
船と交易 | ships and trade
もてなし | welcome them
蔵 | Storehouse
宝と品 | treasures
絵巻 | Scroll
町のあゆみ | the town’s story
稽古へ | Practice
別の話 | Another story
通し稽古 | Full rehearsal
語る話をえらぶ | Choose a story and tell it
金 | gold
人 | people
城下 | Town
大手通 | Main Street
大川 | River
湖 | Lake
里 | Villages
寺町 | Temples
水軍の島 | Navy Island
沖から | From the sea
空から | From above
いまの時刻 | Real time
朝 | Morning
昼 | Midday
夕 | Afternoon
宵 | Dusk
夜 | Night
暁九つ | midnight
暁八つ | 2 a.m.
暁七つ | 4 a.m.
明け六つ | dawn
朝五つ | 8 a.m.
朝四つ | 10 a.m.
昼九つ | noon
昼八つ | 2 p.m.
夕七つ | 4 p.m.
暮れ六つ | dusk
夜五つ | 8 p.m.
夜四つ | 10 p.m.
元年 | Year 1
{%0}年目 | Year {%0}
ゆっくり回る | Turn slowly
回るのをとめる | Stop turning
景色だけにする | Hide the controls
ドラッグ | Drag
右ドラッグ | Right-drag
ホイール | Scroll
動かす | Move
回す | Turn
近づく | Zoom
進む | Move
回る | Turn
見回す | Look around
旗をおろす | Take the flags down
千里鏡をおろす | Lower the spyglass
旗を押して、建てる物をえらぶ | Press a flag to choose what to build there
{#0}か所の空き地 | {#0|empty plot|empty plots}
指で動かす・二本の指で回す、近づく | Move with one finger. Turn and zoom with two.
音をとめる | Turn sound off
音をだす | Turn sound on
全体 | Everything
音楽 | Music
町の音 | The town
音量 | Volume
Esc で戻る | Press Esc to come back
とじる | Close
描画が止まった | The picture stopped
町の絵が止まった。語りは、この頁で続く | The picture of the town has stopped. Your story goes on here.
絵が止まった。いちど町を出て入りなおすと、元に戻る。 | The picture stopped. Leave the town and come back in, and it returns.
# language
日本語 | Japanese
オフライン。声は届かない | You're offline. No voice can come
声が届かない。少し待って、もう一度 | No voice came. Wait a little and try again
声で聞く | Listen
# buildings seen from outside
町家 | Townhouse
長屋 | Row House
湯屋 | Bathhouse
火の見櫓 | Fire Watchtower
本堂 | Main Hall
五重塔 | Five-story Pagoda
墓所 | Graveyard
市の店 | Market Stall
屋台 | Food Stall
拝殿 | Shrine Hall
農家 | Farmhouse
納屋 | Barn
水車 | Watermill
舟屋 | Boathouse
灯台 | Lighthouse
南蛮寺 | Church
商館 | Trading House
南蛮屋 | European Shop
唐人会館 | Chinese Assembly Hall
唐物屋 | Chinese Goods Shop
高麗の家 | Korean House
登り窯 | Climbing Kiln
御殿 | Palace
能舞台 | Noh Stage
鐘楼 | Bell Tower
太鼓橋 | Arched Bridge
# on foot
歩く | Walk
空へ戻る | Back to the sky
天守の下 | Below the keep
湊の岸 | Along the quay
出島の橋 | The Dejima bridge
川べりの桜 | Riverside cherry trees
山ぎわ | The foot of the hills
里の田 | Village rice fields
湖のほとり | The lakeshore
大川のほとり | By the great river
本丸 | Inner Bailey
いまの眺め | Where I am looking
この町を歩く | Walk through this quarter
走る | Run
走りつづける | Keep running
跳ぶ・登る | Jump, climb
駆ける | Gallop
駆けつづける | Keep galloping
話す・降りる | Talk, get off
力いっぱい漕ぐ | Row hard
岸に上がる | Go ashore
漕ぐ | Row
舵をとる | Steer
さがる | Back
潮が速い | A strong current
ここから沖へは、泳いで出られない | Nobody swims out past here
霧が深い | Thick mist
この先は、隣の国 | Beyond here lies the next province
この先は潮が速い。舵を戻しますぜ。 | The current runs hard out there. I'm bringing her about.
跳ぶ | Jump
話す・乗る | Talk or ride
話す・拾う | Talk or pick up
馬を呼ぶ | Call your horse
自分の目線 | Through your own eyes
絵図 | Map
絵図をひらく | Open the map
行き先 | Where to go
押した場所へ、ひと飛び | Pick a place and you’re there
店と屋敷 | Shops and houses
舟でこぎだす | Take the boat out
{#0}か所 | {#0|place|places}
{0}が待っている | {0} is waiting for you
約束した話を、聞かせにいく | Go and tell the story you promised
ドラッグで動かす・ホイールで大きく | Drag to move, scroll to zoom
M でひらく・とじる | M to open or close
東の里 | East Village
西の里 | West Village
山ぎわの道 | Hill Road
海 | Sea
浜 | Beach
舟で、ここへ | Go there by boat
ここへ行く | Go here
地面を押すと、そこまで歩く | Press the ground to walk there
この旅の話は、もう帳面にない | The story of this journey is no longer in the book
ここには降りられない | You can’t land here
鳥居の前では、馬を降りる | Riders dismount before the gates
{0}　{1}に完成 | {0}, finished in {_1}
{0}　名所「{1}」 | {0}　famous for: {1}

# famous places
名酒の宿場 | The Post Town of Fine Sake
この一杯のために、旅人が一日早くやって来る。 | Travelers arrive a day early just for one cup.
門前の芝居小路 | Theater Lane at the Shrine Gate
お参りの帰りに芝居を見て、笑って帰る。 | People pray, see a play and go home laughing.
鉄砲鍛冶の町 | The Gunsmiths’ Quarter
海をこえて来た技と、町の槌が出会った。 | Skills from across the sea meet the hammers of the town.
湊の朝市 | Morning Market on the Docks
船からおりた荷が、そのまま朝の店先にならぶ。 | Goods come off the ships and straight onto the stalls.
紅葉の名庭 | The Maple Garden
鐘の音とともに、葉が一枚ずつ落ちてくる。 | Leaves fall one by one to the sound of the bell.
文武の学び舎 | The School of Pen and Sword
朝は竹刀の音、夕べは素読の声。 | Practice swords in the morning, reading aloud at dusk.
新米の酒蔵 | The New Rice Brewery
田んぼのとなりで醸す、その年いちばんの酒。 | The first brew of the year, made right beside the paddies.
田の神の社 | Shrine of the Rice God
田植えの日は、笛と太鼓で神さまを迎える。 | On planting day, flutes and drums welcome the god.
高麗茶碗の茶庭 | Tea Garden of the Korean Bowls
焼きたての茶碗で、庭を見ながらの一服。 | A bowl fresh from the kiln, and the garden in front of you.
異国通り | The Street of Far Countries
角をひとつ曲がるたびに、ちがう国の言葉が聞こえる。 | Turn any corner and you hear another language.
巡礼の宿 | The Pilgrims’ Inn
旅の話が、囲炉裏のまわりに集まる。 | Stories from the road gather around the hearth.
常夜灯の湊 | The Harbor Light
夜でも迷わず帰れる、船乗りたちの目じるし。 | Sailors find their way home by it, even at night.
千両役者の通り | Star Actors’ Row
役者の似顔絵が、飛ぶように売れる。 | Portraits of the actors sell as fast as they are printed.
南京町 | Nankin Town
湯気のむこうから、いい匂いが呼んでいる。 | Something delicious is calling through the steam.
剣禅の道場 | The Dojo of Sword and Zen
打ちこむ前の、しずかな一呼吸をまなぶ。 | They learn the quiet breath before the strike.
桜の武家屋敷 | The Cherry Tree Residence
塀ごしの桜に、道ゆく人も足をとめる。 | Passers-by stop for the blossoms over the wall.
通詞の町 | The Interpreters’ Quarter
ことばをつなぐ人たちが、国と国をつなぐ。 | Those who join languages join countries, too.
名刀の里 | The Home of Fine Blades
打つ者と振るう者が、毎日顔を合わせる。 | The smith and the swordsman meet every day.
名所 | Landmarks
名所　{#0}／{#1} | Landmarks　{#0} of {#1}
隣りあう施設の組み合わせで、名所が生まれる。 | Put the right two buildings side by side, and they become a landmark.
名所「{0}」になる | Makes a landmark: {0}
まだ見ぬ名所 | Not found yet
{0}と{1}を隣どうしに | {0} and {1}, side by side
{0}＋{1} | {0} + {1}
となりに{0}ができると、名所になる | {a0} next door would make a landmark
名所「{0}」が生まれた | A new landmark: {0}

# what happens
家が{#0}軒、建った | {#0|new house has|new houses have} gone up
城下に活気がみちる | The town is full of life
{#0}話の稽古で　金 +{#1} | +{#1} gold for {#0|story|stories}
{#0}話の稽古で　金 +{#1}　船から +{#2} | +{#1} gold for {#0|story|stories}, and +{#2} from the ships
金 +{#0}　船から +{#1} | +{#0} gold, and +{#1} from the ships
春、花のころ | Spring, and the cherry trees are in bloom
夏、青葉のころ | Summer, and the leaves are green
秋、山が色づくころ | Autumn, and the mountains are turning red
冬、雪のころ | Winter, and the snow has come
今夜は祭り | There’s a festival tonight
{0}が、深くうなずいた | The {_0} nodded deeply
謝礼　金 +{#0} | A thank-you gift of {#0} gold
謝礼　金 +{#0}　宝物「{1}」 | A thank-you gift: {#0} gold and a treasure, {1}
謝礼　金 +{#0}　宝物の{1} | A thank-you gift: {#0} gold and a treasure, {1}
時化をしのいで、{0}から「{1}」が戻った | The {1} came through a storm and is back from {0}
海賊を追いはらって、{0}から「{1}」が戻った | The {1} drove off pirates and is back from {0}
海賊をやりすごして、{0}から「{1}」が戻った | The {1} got past the pirates and is back from {0}
追い風にのって、{0}から「{1}」が戻った | With the wind behind her, the {1} is back from {0}
{0}から「{1}」が戻った | The {1} is back from {0}
宝物「{0}」 | Treasure: {0}
宝物の{0} | Treasure: {0}
海と山のあいだに、小さな砦があった | Between the sea and the mountains stood a small fort
話をひとつ語るたび、家が建ち、船が進む | Every story you tell builds a house and moves a ship
ここを、天下一の城下に | Turn it into the finest town in the land
「客人」をひらくと会える | Open Guests to meet them
{0}で待っている | Waiting at {~0}
「{0}」が建った | You built the {0}!
{0}を船に積めるようになった | Your ships can now carry {_0}
{#0}話で戻る | Back after {#0|story|stories}
祭りがはじまった | The festival has begun
祭りの夜 | It’s festival night
次の稽古がすむまで、灯がともる | The lanterns stay lit until your next practice
更地に戻した　金 +{#0} | Cleared the land, +{#0} gold
一枚、のこした | Saved the picture
{0}と海を分かちあう仲になった | You and the {0} now share the seas
{0}の船は、いっそう安全になる | Ships in {0} will be even safer
{0}を行く船に、もう憂いはない | Ships in {0} have nothing left to fear
{0}の船は、これより守られる | Ships in {0} will be protected
{0}が市で評判になった | Everyone at the market talked about the {_0}
家が{#0}軒、増えた | {#0|more house|more houses} in town
ここまで、{#0}話 | {#0|story|stories} so far
# building
施設ごとに、伸びる力がちがう | Every building makes the town strong in its own way
おすすめの普請 | Good things to build now
{%0}の段へ | to level {%0}
{%0}の段 | Level {%0}
{%0}の段「{1}」 | Level {%0}: {1}
{0}の空き地 | Empty plot, {_0}
城下は、すべて建ちそろった。 | Everything in town has been built.
空き地 {#0}か所から、場所をえらぶ | Mark all {#0|empty plot|empty plots} with flags
大普請 | Great works
{0}まで完成 | Finished up to: {0}
金が{#0}足りない | {#0} more gold needed
築く | Build it
町じゅうに灯をともし、山車を引く。人が集まり、家が増える。 | Light the whole town and pull the festival floats. People gather, and more houses go up.
いまは祭りのさなか。次の稽古がすむまで、灯がともりつづける。 | The festival is on. The lanterns stay lit until your next practice.
祭りをひらく　金 {#0} | Hold a festival, {#0} gold
建てる　金 {#0} | Build, {#0} gold
建て増す　金 {#0} | Upgrade, {#0} gold
技の力で、値が{#0}%引き | Craft takes {#0}% off the price
{0}を船に積める | ships can carry {_0}
これ以上ない、立派な普請。 | It could not be finer.
更地に戻す（使った金はすべて戻る） | Clear this land (you get all your gold back)
よく合う | Good match
この土地に建つもの | What you can build here
あと{#0}話 | {#0|more story|more stories}
# the six powers of the town
町の力 | Strengths
施設 | Buildings
どの施設が、どの力を伸ばすか | What each building makes the town strong in
力が伸びるほど、できることが増える | The stronger the town, the more you can do
施設を建てると上がる | Buildings raise it
稽古ごとの金 | Gold for every practice
その日はじめの稽古の金 | Gold for the first practice of the day
客の頼みの礼 | Thanks from guests for a story
普請と船の値 | Price of buildings and ships
船のもうけ | Profit from ships
採点でもらう金 | Gold for scores
内訳 | Comes from
上がる施設 | Raised by
ひらく物 | Opens
まだない | nothing yet
値 | Price
よく合う土地 | Good land for it
の段 | level
一 | 1
二 | 2
三 | 3
施設 {#0} | buildings {#0}
名所 {#0} | landmarks {#0}
大普請 {#0} | great works {#0}
宝物 {#0} | treasures {#0}
話の出来 {#0} | how well you tell stories {#0}
なじみの店 {#0} | shops that know you {#0}
人の縁 {#0} | friends {#0}
{0}への船 | Ships to {0}
「{0}」まで | Next: {0}
「{0}」まで、あと{#1} | {#1} more until {0}
空き地「{0}」へ | See the empty plot: {0}
いまは、建てられる空き地がない。 | There is no empty plot for it now.
客が1話早く訪れる | Guests come one story sooner
祭りで、家がさらに増える | Festivals bring even more houses
稽古の金 +{#0}%／段 | +{#0}% practice gold per level
祭りをひらける | You can hold festivals
船のもうけ +{#0}%／段 | +{#0}% ship profit per level
船をもう1隻泊められる | Room for one more ship
南蛮船が湊に泊まる | A European ship stays in the harbor
唐船が湊に泊まる | A Chinese ship stays in the harbor
高麗船が湊に泊まる | A Korean ship stays in the harbor
丁半で遊べる | You can play dice here
自分の馬をえらべる | You can choose your own horse
商い | Trade
武 | Arms
文化 | Culture
技 | Craft
名声 | Fame
商い +{#0} | Trade +{#0}
商いがあと{#0} | {#0} more Trade needed
「{0}」まで、商いがあと{#1} | {#1} more Trade until {0}
商いの上がる施設をくらべる | Compare the buildings that raise Trade
武 +{#0} | Arms +{#0}
武があと{#0} | {#0} more Arms needed
「{0}」まで、武があと{#1} | {#1} more Arms until {0}
武の上がる施設をくらべる | Compare the buildings that raise Arms
文化 +{#0} | Culture +{#0}
文化があと{#0} | {#0} more Culture needed
「{0}」まで、文化があと{#1} | {#1} more Culture until {0}
文化の上がる施設をくらべる | Compare the buildings that raise Culture
技 +{#0} | Craft +{#0}
技があと{#0} | {#0} more Craft needed
「{0}」まで、技があと{#1} | {#1} more Craft until {0}
技の上がる施設をくらべる | Compare the buildings that raise Craft
南蛮 +{#0} | Overseas +{#0}
南蛮があと{#0} | {#0} more Overseas needed
「{0}」まで、南蛮があと{#1} | {#1} more Overseas until {0}
名声 +{#0} | Fame +{#0}
名声があと{#0} | {#0} more Fame needed
「{0}」まで、名声があと{#1} | {#1} more Fame until {0}
名声の上がる施設をくらべる | Compare the buildings that raise Fame
# the harbor
契約を結べば、船はひとりでに行き来する | Sign a contract, and the ship comes and goes by itself
船が戻るたび、仲が深まる | Every ship that comes home brings you closer
信頼 | Trust
信頼 {#0} | Trust {#0} of 5
これから | not yet begun
顔なじみ | Acquaintances
得意先 | Valued partners
心やすい仲 | Good friends
盟友 | Firm allies
兄弟の湊 | Brother ports
あちらの船も、この湊に泊まる | Their ships anchor in your harbor too
持ち帰る品が、1つ増える | Your ship brings home one more of everything
水先の舟がつき、海が荒れない | Pilot boats lead the way, and the sea stays calm
船のもうけが、2割増える | Ships earn 20% more
岸に、あちらの旗がひるがえる | Their flag flies on your quay
秘蔵の品も届く | and they give you something rare
あと{#0}往復 | {#0|more trip|more trips}
一段ごとに、{0} +{#1} | Each step: {0} +{#1}
次は「{0}」 | Next: “{0}”
契約 | Contract
「{0}」は、{1}との契約を終えて、こちらへまわる。 | The {0} ends its contract with {1} and sails here instead.
この海には、もっと大きな船がいる。 | This sea needs a bigger ship.
一往復（{#0}話）で | Every round trip of {#0|story|stories}
一話ごとに | With every story
「{0}」が通う | The {0} sails there
{0}がつく | escorted by the {0}
「{0}」にかえる（荷{#1}つ） | Switch to the {0} ({#1|cargo|cargoes})
契約を解く | End the contract
通う船 | Ship
契約を結ぶ | Sign the contract
いつでも解ける。荒れても、船と人はかならず帰る。 | You can end it at any time. Even in a storm, the ship and crew always come home.
契約なし | No contract
往復{#0}話 | round trip in {#0|story|stories}
{0}へ通う | Serving {0}
あと{#0}話で戻る | Back in {#0|story|stories}
空いている | Free
契約へ | Find a contract
契約可能 | a ship is free
{0}から来た船 | Ship from {0}
空いている船がない | No ship is free
{0}と契約を結ぶ | Sign a contract with {0}
「{0}」が空いている | The {0} is free
「{0}」をまわせる | The {0} can be sent there
{0}と「{1}」になるまで、あと{#2}話 | {#2|more story|more stories} until you and {0} are “{1}”
あと{#0}話で、{1}と「{2}」になる | {#0|more story|more stories}, and you and {1} are “{2}”
{0}と「{1}」になった | You and {0} are now “{1}”
船が{#0}隻戻った +{#1} | {#0|ship|ships} came home, +{#1}
{0}と契約を結んだ | You have signed a contract with {0}
「{0}」、船出。{#1}話で戻り、また出ていく | The {0} sets sail. It is back after {#1|story|stories}, and goes again
「{0}」、船出。語るたびに行き来する | The {0} sets sail, and comes and goes with every story
荷を積みかえて、また{0}へ向かう | It loads again and heads back to {0}
契約があるあいだ、語るたびに行き来する | For as long as the contract stands, it moves with every story
「{0}」が戻りしだい、「{1}」が発つ | The {1} leaves as soon as the {0} is back
「{0}」が戻りしだい、{1}へ発つ | Once it is back, the {0} leaves for {1}
「{0}」は、いまの荷を届けて湊に戻る | The {0} brings its cargo home and stays
「{0}」は、湊に残る | The {0} stays in the harbor
{0}へ通う船を、「{1}」にかえた | The {1} now sails to {0}
「{0}」を、{1}から{2}へまわした | The {0} moved from {1} to {2}
{0}と契約を結んだ。通うのは「{1}」 | A contract with {0}. The {1} sails there
{0}との契約を解いた | Ended the contract with {0}
湊の信頼 | trust of the ports
湊の信頼 {#0} | ports {#0}
航路 | Routes
船 | Ships
水軍 | Navies
持ち船 {#0}隻　湊には{#1}隻まで | You have {#0|ship|ships}, with room for {#1}
盟約をむすぶと、海が静かになる | Make allies, and the seas grow calm
{0}　往復{#1}話 | {0}, round trip in {#1|story|stories}
よろこぶ品 | They want
持ち帰る品 | You bring back
{0}◎ | {0} ◎
{0}○ | {0} ○
南蛮の上がる施設をくらべる | Compare the buildings that raise Overseas
まだ船を出せない | No ships there yet
帆をあげて、沖へ出たところ。 | Sails up, and heading out to sea.
帰港まで | Time to return
見込み | Expected
おだやか | Calm
ときどき荒れる | Sometimes rough
荒れやすい | Often rough
荷{#0}つ | {#0|cargo|cargoes}
荷を{#0}つ積める | room for {#0|cargo|cargoes}
買う | Buy
なし | None
積荷 | Cargo
荒れても、船と人はかならず帰る。 | Even in a storm, the ship and crew always come home.
{0}　あと{#1}話 | {0}, {#1|more story|more stories}
湊はいっぱい。 | The harbor is full.
湊はいっぱい。ひろげるたび、{#0}隻ずつ多く泊められる。 | The harbor is full. Each expansion makes room for {#0|more ship|more ships}.
湊をひろげるには、金が{#0}足りない（あと{#1}話） | You need {#0} more gold to expand the harbor ({#1|more story|more stories})
湊をひろげるには、{0} | To expand the harbor: {0}
湊をひろげる　金 {#0} | Expand the harbor for {#0} gold
持ち船 | Your ships
船を造る | Build a ship
盟約はかたい。瀬戸の早船が、いつも先に立つ。 | A firm alliance. Their fast boats always lead the way through the Inland Sea.
兄弟の間柄。荒れる熊野灘も、鉄甲船が連れだつ。 | You are like brothers. Their ironclads sail beside you even off stormy Kumano.
同じ海を分けあう仲。平戸の水先が、外海の風を教える。 | You share one sea. The pilots of Hirado teach your crews the ocean winds.
家族のような付き合い。島の船頭が、朝鮮までの潮を読む。 | You are like family. The islanders read the tides for you all the way to Korea.
「{0}」ができると、盟約をむすべる。 | You can form an alliance once you build this: {0}
盟約をむすぶ | Form an alliance
兄弟の盃をかわす | Become sworn brothers
海を分かちあう | Share the seas
{0}　金 {#1} | {0}, {#1} gold
頭領とは顔なじみ。礼金が安くすむ。 | You have met their chief, so it costs less.
頭領とは顔なじみ。礼金が安くすむ | You have met their chief, so it costs less
# guests and storehouse
番頭 | Head Clerk
いまは、だれも訪ねてきていない。あと{#0}話ほど語るころ、だれか来る | No one is visiting now. Someone will come after about {#0|more story|more stories}
いまは、どなたもお見えではございません。あと{#0}話ほど語るころ、どなたか訪ねてまいりましょう。 | No one is visiting at the moment. After about {#0|more story|more stories}, someone is sure to stop by.
いま語る | Tell it now
あとで語ると約束する | Promise to tell it later
またの機会に | Maybe later
見送る | See them off
宝物ひとつで、稽古の実入り +{#0}% | Each treasure adds {#0}% to what a practice earns
宝物 {0} | Treasures {0}
舶来の品 | Imports
積める品 | Exports
まだ見ぬ宝 | Not found yet
{%0}つを市に並べる | Put {%0} on the market
市に並べると評判になり、人が越してくる。 | Put them on the market and word gets around. New people move in.
船が戻ると、ここに異国の品がならぶ。 | When ships come home, goods from abroad appear here.
船に積める | Ready to ship
{0}ができると積める | Needs: {0}
語った話　{#0} | Stories told: {#0}
ここに、城下のあゆみが書きとめられる。 | The story of your town will be written here.
はじまりから今日までを見る | Watch it from the beginning
いまの景色を一枚のこす | Save a picture of this view
# what the next story would bring, and a personal best
{0}が「{=1}」を待っている | The {_0} would love to hear “{=1}”
{0}が「{=1}」を聞きに来ている | The {_0} came to hear “{=1}”
あと1話で、「{0}」が{1}から戻る | One more story, and the {0} is back from {1}
あと{#0}話で、「{1}」が{2}から戻る | {#0|more story|more stories}, and the {1} is back from {2}
あと1話で、船が{0}から戻る | One more story, and the ship is back from {0}
あと{#0}話で、船が{1}から戻る | {#0|more story|more stories}, and the ship is back from {1}
あと1話で、「{0}」の普請にとりかかれる | One more story, and work can begin on the {_0}
今日も語れば{#0}日つづけて、金 +{#1} | Tell one today for {#0} days in a row and +{#1} gold
今日の一話めは、金 +{#0} | Your first story today brings {#0} extra gold
あと1話で、夏が来る | One more story, and summer is here
あと1話で、山が色づく | One more story, and the hills turn red and gold
あと1話で、雪の季節が来る | One more story, and the snow begins
あと1話で、花の季節が来る | One more story, and the cherry trees bloom
この話を稽古する | Practice this story
いちばん伸びる話 | Your story with the most room to grow
「{=0}」を語れるただひとつの話 | Your only story about “{=0}”
「{=0}」の話を書き足す | Write a story about “{=0}”
どんな問いにも、答えられるように | So that no question can surprise you
自己ベスト {#0} → {#1} | Personal best {#0} → {#1}
自己ベスト {#0} → {#1}　+{#2} | Personal best {#0} → {#1}　+{#2}
吉報の早馬が、城下へ向かう | A rider is taking the good news to town
吉報の早馬 | A rider brings good news
通し稽古　自己ベスト {#0} → {#1} | Full rehearsal, personal best {#0} → {#1}
「{=0}」　自己ベスト {#1} → {#2} | “{=0}”, personal best {#1} → {#2}
鶴が舞い、城に虹がかかった | Cranes take wing, and a rainbow stands over the castle
夜空いっぱいに、大輪の花が咲いた | Great flowers of fire fill the night sky
町じゅうの評判　金 +{#0} | The whole town is talking about it　+{#0} gold
通し稽古が、いままででいちばんの出来になった | That was your best full rehearsal yet
「{=0}」の稽古が、いままででいちばんの出来になった | “{=0}” went better than ever before

# after practice
城下を見る | See the town
城下町 | Castle Town
海路図 | Sea chart
北 | N
東 | E
南 | S
西 | W
# whole sentences put together on the spot
あと{#0}話ほど | about {#0|more story|more stories}
ここは、あなたの城下 | This town is yours
町へおりて、だれかに話しかける | Walk in and talk to anyone
ようこそ、城下へ | Welcome to your town
声に出して一話語ると、町が育つ | Tell one story aloud, and the town grows
{0}「{1}」が進水した | Launched the {1} ({0})
{0}に「{=1}」を語った | You told “{=1}” to the {_0}
{0}が{1}から戻った。{2} | The {0} is back from {1}. {2}
金が{#0}足りない。あと{#1}話で届く | {#0} more gold. {#1|more story|more stories} and you’ll have it
金が{#0}足りない（あと{#1}話） | {#0} more gold ({#1|more story|more stories})
{0}（{%1}の段） | {0}, level {%1}
空き地 | empty plot
語った話　{#0}　／　元年 | {#0|story|stories} told, Year 1
語った話　{#0}　／　{%1}年目 | {#0|story|stories} told, Year {%1}
「{0}」{1} | The {0}, {1}
「{0}」と「{1}」ができると、盟約をむすべる。 | You can form an alliance once you build these: {0} and {1}
{0}をおろす | Unload {_0}
{#0}段のうち{#1}段 | {#1} of {#0}
縁 {#0} | Friendship {#0} of 5
英語を出すと、町の人の声も聞ける | With English on, people in town speak aloud
城下町の景色。ドラッグで動かし、ホイールで近づく | View of the castle town. Drag to move, scroll to zoom
眺めと設定 | View and settings
メニュー | Menu
ことば | Language
操作 | Controls
城下の仕事 | Things to do in town
墨をすっている | Grinding the ink
色をのせている | Laying on the colors
きょうの話 | Today's story
人を呼んでいる | Calling the people together
話を声に出すと、金が入る | Tell a story aloud, and gold comes in
金で家が建ち、町が広がる | Gold builds houses, and the town grows
町の外には、言葉を奪う妖が七つ | Beyond the town, seven yokai steal people's words
町の絵を取りよせている。長くかかるのは、はじめの一度だけ | Fetching the pictures of the town. Only the first time takes this long
水軍の関船 | Navy warship
九鬼の安宅船 | Kuki battleship
九鬼の鉄甲船 | Kuki ironclad
明の商船 | Chinese merchant ship
朝鮮の使節船 | Korean envoy ship
南蛮船 | European ship
琉球の船 | Ryukyu ship
諸国の廻船 | Cargo ship from another port
川舟 | Riverboat
かもめ | Gulls
漁の舟 | Fishing boat
見本の町　語った話 | Demo town. Stories told:
1話、語ったことにする | Pretend I told one
いまの曲 | Now playing
次の曲へ | Next piece
伝わる唄 | Traditional tune
祭りのお囃子 | Festival Flutes and Drums
朝の庭 | Morning Garden
市のにぎわい | Market Day
里の風 | Wind over the Fields
夕映え | Evening Glow
月の庭 | Moonlit Garden
さくらさくら | Sakura, Sakura
お江戸日本橋 | Nihonbashi, Old Edo
うさぎ | The Rabbit and the Moon
雪あかり | Snowlight
江戸子守唄 | Edo Lullaby
船出 | Setting Sail
南蛮の風 | Wind from the West
茉莉花 | Jasmine Flower
アリラン | Arirang
城下絵巻 | The Town on a Scroll
花霞 | Blossom Haze
大路 | The Great Street
宵の町 | Town at Nightfall
潮路 | Sea Lanes
野を行く | Across the Plain
山路 | Mountain Road
夜をゆく | Into the Night
火のそば | By the Fire
茶の香 | The Scent of Tea
# the quarters one can walk through
商人町 | Merchants’ Quarter
日よけのれんの大店 | Great Shop with Long Awnings
問屋町 | Wholesalers’ Row
豪商の大路 | Avenue of the Great Merchants
紺の日よけをおろした大店と、黒い土蔵。荷が休む間もない。 | Great shops behind indigo awnings, and black storehouses. The goods never stop moving.
公家町 | Nobles’ Quarter
公家の館 | Court Noble’s House
寝殿の大路 | Avenue of Palace Halls
白い筋の入った塀と、桧皮ぶきの御殿。庭で蹴鞠の声がする。 | White-striped walls and halls roofed in cypress bark. In the garden, someone is keeping a ball in the air.
盛り場 | Lantern Quarter
裏町の賭場 | Backstreet Gaming House
提灯横丁 | Lantern Alley
不夜の盛り場 | The Quarter That Never Sleeps
赤い提灯と、丁半の声。賭けるのは木札だけ。 | Red lanterns, and voices calling odd or even. Wooden tags are all anyone bets.
馬の牧 | Horse Ranch
馬場のある牧 | Ranch with a Riding Ground
流鏑馬の里 | Village of Mounted Archers
草の上を馬が駆ける。歩いて行けば、自分の馬をえらべる。 | Horses run across the grass. Walk there, and you can choose one of your own.
西 公家小路 | West, Nobles’ Lane
南西 馬の牧 | Southwest, Horse Ranch
南西 裏町 | Southwest, Back Streets
木綿 | Cotton
扇 | Folding Fans
良馬 | Fine Horses
近くの湊まで。 | Sails to nearby ports.
国内の湊と、琉球・朝鮮まで。 | Sails to every port in Japan, and to Ryukyu and Korea.
明や呂宋、シャムまで行ける。 | Can reach Ming China, Luzon and Siam.
世界のどこへでも。 | Sails anywhere in the world.
雅の庭 | The Courtly Garden
歌の会がはねると、庭から鞠をける声が聞こえる。 | When the poetry gathering ends, you can hear a ball being kicked in the garden.
御用達の大店 | Purveyor to the Court
店の奥で、姫君の小袖がえらばれている。 | At the back of the shop, a kimono is being chosen for a princess.
千石船の問屋 | House of the Great Ships
朝に着いた荷が、昼には町じゅうへ散っていく。 | Goods that land in the morning are all over town by noon.
夜見世の二丁町 | Two Blocks of Night Lights
芝居がはねると、横丁の提灯に灯が入る。 | When the play ends, the lanterns in the alley are lit.
流鏑馬の馬場 | Mounted Archery Ground
駆ける馬の上から、三つの的を射ぬく。 | Riders hit three targets from the back of a galloping horse.
競べ馬の社 | Shrine of the Horse Races
神さまの前を、二頭の馬が風のように駆けぬける。 | Two horses race past the shrine like the wind.
姫君 | Princess
商人 | Merchant
女形 | Onnagata Actor
大店 | Great Shop
寝殿 | Main Hall
対の屋 | Side Hall
釣殿 | Pond Pavilion
牛車 | Ox Carriage
四足門 | Four-pillar Gate
# what is said there
毎度ありがとう存じます。今日は紬がおすすめで。 | Thank you, as always. Today I recommend the raw silk.
帳面と話は、合わせてみるまで分かりません。 | An account book is like a story. You never know until you check that it adds up.
日よけのれんが風をはらむと、いい日になるんです。 | When the wind fills our awning, it’s going to be a good day.
うちの番頭は、三年前のお客の顔もおぼえてますよ。 | Our head clerk remembers the face of a customer from three years ago.
蔵から蔵へ、荷が休む間もありませんや。 | From storehouse to storehouse, the goods never get a rest.
現金、かけ値なし。話も、そうありたいもので。 | Cash only, fixed prices. I wish every story were that honest.
まろの鞠、まだ地に落としておりませぬぞ。 | My ball has not touched the ground yet, you see.
今日の歌の題は「初霞」におじゃる。 | Today’s poem is to be about the first mist of spring.
牛車のきしむ音も、雅なものよのう。 | Even the creak of an ox carriage has a certain elegance.
言の葉は、ひと晩寝かせると、ようなります。 | Words improve if you let them sleep for a night.
御簾のむこうで、どなたかが笛を吹いておいでです。 | Someone is playing the flute behind the bamboo blinds.
そなたの語り、都でも評判におじゃる。 | They speak of your stories even in the capital.
さあさあ、丁か半か。賭けるのは木札だけだよ。 | Come on, even or odd? We only bet wooden tags here.
勝った話より、負けた話のほうが面白いのさ。 | A story about losing is more fun than one about winning.
ツキってのはね、よく笑うやつに寄ってくる。 | Luck, you know, comes to people who laugh a lot.
灯が入ると、ここは昼より明るいよ。 | Once the lanterns are lit, it’s brighter here than at noon.
煮込みのうまい店、教えてやろうか。 | Want to know who makes the best stew around here?
近ごろは、となり町の旦那衆も来てるってさ。 | I hear gentlemen from the next town have started coming, too.
この子は今朝、はじめて走ったんですよ。 | This little one ran for the first time this morning.
馬はね、乗り手の声で、気持ちが分かるんです。 | A horse can tell how its rider feels from the voice.
草の匂いがすると、よく眠れます。 | I sleep well when I can smell the grass.
たてがみを梳いてやると、目を細めるんです。 | When I comb its mane, it half closes its eyes.
流鏑馬の的、今日は三つとも割れました。 | All three archery targets were split today.
急がせないこと。そうすりゃ、どこまでも走ります。 | Don’t rush it. Then it will run as far as you like.
しっ、いまから大技だよ。 | Shh, here comes the big trick.
投げ銭、多めに入れちゃった。 | I threw in more coins than I meant to.
子どものころも、ここで見てたんです。 | I used to watch from this very spot as a child.
拍手しすぎて、手が赤くなりました。 | I clapped so hard that my hands turned red.
見てるこっちが、息を止めちまう。 | I’m the one holding my breath.
もう一回！　もう一回！ | Again! Again!
（尻尾をふって、こちらを見ている） | (It wags its tail and looks at you.)
（地面の匂いを、ていねいに読んでいる） | (It is reading the ground, very carefully, with its nose.)
（耳だけ、こちらを向いた） | (Only its ears turn toward you.)
（薄目をあけて、また閉じた） | (It opens its eyes a little and closes them again.)
（しっぽの先だけが、動いた） | (Only the tip of its tail moves.)
（何も聞いていない、という顔をしている） | (It looks as if it hasn’t heard a thing.)
（かちり、と歯を鳴らした） | (It clacks its teeth.)
（金色の目が、こちらを見ている） | (Its golden eyes are looking at you.)
# within reach
{0}に話しかける | Talk to {~0}
{0}のいる{1}に入る | Go in to see {0}
{0}に入る | Enter {~0}
{0}にのぼる | Climb {~0}
{0}の上 | Top of {~0}
{0}に乗る | Ride {0}
{0}から降りる | Get off {0}
てっぺんへ上がる | Climb to the top
下へ降りる | Go down
井戸の水を飲む | Drink from the well
半鐘の綱をひく | Pull the rope of the fire bell
駕籠に乗る | Take the palanquin
「へい、どちらまで」 | “Where to, my lord?”
牛車の簾をあげる | Lift the blind of the ox carriage
水車の音をきく | Listen to the water wheel
天水桶をのぞく | Look into the rain barrel
酒樽をたたく | Knock on the sake casks
手をたたいて鯉をよぶ | Clap to call the carp
舞台の板をたたく | Knock on the boards of the stage
舟べりをなでる | Run a hand along the boat
舟底をたたく | Knock on the hull
鎧の重さをたしかめる | Feel the weight of the armor
刀に手をかける | Put a hand to the sword
手を清める | Wash your hands
絵馬を読む | Read the wishes
地蔵に手をあわせる | Pray to the Jizo
的に小石を投げる | Throw a pebble at the target
薪を割る | Split some wood
空砲を撃つ | Fire a blank
案山子にあいさつする | Greet the scarecrow
窯をのぞく | Look into the kiln
戸に手をかける | Try the door
腰をおろす | Sit down
立ちあがる | Stand up
隅櫓 | Corner Turret
部屋で休む | Rest in a room
湯につかる | Get into the bath
一服いただく | Have a cup of tea
座って、茶をいただく | Sit down for tea
ひとつ、いただく | Have one
ひと皿もらう | Have a plate of it
器を手にとる | Pick up a bowl
息をととのえる | Steady your breath
泡の音を聞く | Listen to the bubbles
ならんで坐る | Sit beside the priest
庭を見せてもらう | See the garden
床にすわってみる | Sit on the warm floor
椅子にかけてみる | Try the chair
四つ数えて、吸う | Breathe in for four
六つ数えて、吐く | Breathe out for six
じゃんけんをする | Play rock, paper, scissors
ぐう | Rock
ちょき | Scissors
ぱあ | Paper
もう一回 | Once more
殿 | You
朝まで眠る | Sleep until morning
夕方まで休む | Rest until evening
夜まで休む | Rest until night
外へ出る | Go outside
馬に乗る | Get on the horse
馬から降りる | Get off the horse
舟に乗る | Get on the boat
岸に上がる | Go ashore
火にあたる | Warm yourself at the fire
鉄砲を構える | Take aim with the matchlock
鐘をつく | Ring the bell
手をあわせる | Put your hands together
太鼓を打つ | Beat the drum
柏手をうつ | Clap twice and pray
地球儀をまわす | Spin the globe
芝居を見る | Watch the play
丁半で遊ぶ | Play odd or even
琴をひく | Play the koto
上段の座につく | Take the seat of honor
千両箱をのぞく | Look into the gold chest
城下をながめる | Look out over the town
品を見る | Look at the goods
馬をなでる | Stroke the horse
犬をなでる | Pet the dog
猫をなでる | Stroke the cat
獅子に頭を噛んでもらう | Let the lion bite your head for luck
てっぺん | The Top
会話 | Conversation
城下絵図 | Castle Town Map
つづき | Go on
下へつづく | More
つぎの一手 | The next move
ほか{#0}点 | {#0} more
英語 | English
海の上 | Out at Sea
W で進む　Shift で駆ける | W to move, Shift to gallop
W で漕ぐ　A と D で舵をとる | W to row, A and D to steer
ここからは上がれない | There is no place to land here
戸は、固くしまっている | The door is shut tight
馬 | Horse
舟 | Boat
# those who lend a hand in a house
おかみさん | Lady of the House
見習い | Apprentice
仲居 | Waitress
売り子 | Shop Assistant
巫女 | Shrine Maiden
番士 | Guard
厩番 | Stable Hand
蔵人 | Brewer
侍女 | Attendant
猿まわしに話しかける | Talk to the monkey trainer
# a little English with the captain: what each exchange is good for
はじめの挨拶 | Breaking the Ice
聞きとれなかったとき | When You Didn’t Catch the Question
少し考えたいとき | When You Need a Moment to Think
話しすぎを防ぐ | Keeping It Short
数字を聞かれたとき | When They Ask for Numbers
自分の役わり | Explaining Your Own Role
最後の質問 | Your Questions at the End
おわりの挨拶 | Wrapping Up
# talking
もうすこし聞く | Tell me more
手土産をえらぶ | Choose a gift
手土産をわたす | Give a gift
舞台で、自分の話を語る | Tell my own story on stage
{0}のようすを聞く | Ask how {0} is doing
仔馬をえらぶ | Choose a foal
英語でおしゃべりする | Chat in English
英語の問いを受ける | Answer a question in English
仕事の話を聞く | Ask about work
あなたのことを聞く | Get to know them
町のうわさを聞く | Ask for news
いまは、聞きたいことを胸にしまっておきます。 | For now, I’ll keep my question to myself.
どの話が合うか聞く | Which story fits?
満員の客席 | A Full House
舞台を降りる | Step down from the stage
約束の話を語る | Tell the story I promised
語りはじめる | Begin
語る話 | The story
話す間の助け | Help while you speak
詰まった時だけ | Only when stuck
骨組み | The beats
原稿 | The script
声 | Voice
録って、講評を受ける | Record it for a review
録らずに、刻だけ計る | Just the clock, no recording
語りおえる | Finish
次のひとこと | Next line
止めて、文を直す | Stop and edit a line
いまの話の文を直す | Edit this story
先に、文を直す | Edit a line first
文を直す | Edit a line
自分の話の文を、直してもらう | Have my own lines edited
やめる | Stop
声が、まだ町に届いていない。 | The town can't hear you yet.
マイクが閉じている。アドレスの横の印で許すと、届く。 | Your microphone is off. Turn it on with the icon in the address bar, then try again.
もう一度試す | Try again
録らずに、刻だけ計って語る | Just time me, don't record
いまの語りは、どうだった？ | How do you feel that went?
もう一度 | Once more
まずまず | Not bad
身についた | I know it by heart
次の話を語る | Tell the next story
もう一度語る | Tell it again
礼の品を受けとる | Take their gift
声が、聞こえなかった | Your voice could not be heard
短くて、語りにならなかった | Too short to be a story
もう一度、相手に届く声で。減るものは、何もない。 | Once more, loud enough to reach them. Nothing is lost.
3秒よりも長く、声に出して語る。 | Speak aloud for longer than three seconds.
講評は、あとで届く | The review comes later
書き役の手がふさがっている。届いたら、町に知らせが入る。次の話に進んでよい。 | The one who writes them has their hands full. Word reaches the town when it is ready, and you can go on to the next story.
講評が、届かなかった | The review did not come
この見本では、講評は止めてある | There are no reviews in this demo
自分の町では、点数と、よかった所と、次のひと工夫が、ここに出る。 | In your own town, your score comes here, with what was good and what to try next.
声は録っていない。刻だけで数えた | Nothing was recorded. Only the time was counted
語りの金は、もう受けとっている。 | The gold for telling it is already yours.
もう一度、講評を頼む | Ask for the review again
講評を待つ | Waiting for the review
声を聞きかえしている。そのあいだに、自分で出来を決めてよい。 | They are going over your answer. While you wait, decide for yourself how it went.
声を聞いている | Listening to your voice
10秒に届かない | Less than ten seconds
10秒よりも長く語ると、稽古になる。 | Tell it for longer than ten seconds and it is a practice.
点 | pts
自分の語りを聞く | Listen to yourself
聞く | Listen
よかった所 | What was good
次のひと工夫 | What to try next
言いなおすとよい所 | Words to say again
問いに合っているか | Relevance
話の骨組み | Structure
発音となめらかさ | Pronunciation
間と長さ | Pacing
数と具体 | Specifics
場面 | Scene
結び | Close
いつ、どこで、何を任されたか | When, where, and what was yours to do
自分がどう決め、どう動いたか | What you decided, and what you did
数で締め、学びをひとこと | A number, and one thing you learned
2分をこえた | Past two minutes
ひとことで、結ぶ | Close it in one sentence
{0}秒黙ると、次のひとことが出る | Pause for {0} seconds and the next line appears
「次のひとこと」を押すと、次の行が出る | Press “Next line” and it appears
「{=0}」が、ぴったりだと思います。 | I think “{=0}” would be just right.
やめておく | Not now
ほかには | Anything else?
あいわかった | Understood
ほかの話をする | Talk about something else
城下は、いたって平穏にござりまする。 | All is quiet in the town, Your Lordship.
もうひとつ | One more
短く明るく。二文で十分。 | Short and warm. Two sentences are enough.
通じるけれど、少しそっけない。「thank you」をひとつ添えると柔らかくなる。 | They will understand, but it sounds a little cold. Add a “thank you” and it softens.
正直でよい。最後に「but I made it!」と明るく閉じると、もっとよい。 | Honest, and that is good. End on a bright “but I made it!” and it is even better.
聞きなおす理由まで言えると、丁寧で頼もしい。 | You say why you are asking again. That is polite, and it gives confidence.
自分の言葉で言いかえて確かめる。とても強いやり方。 | You check it in your own words. A very strong move.
一度なら大丈夫。二度めは、何を聞きたいのかまで言おう。 | Once is fine. The second time, say what it is you want to hear again.
黙るより、ひとこと置いてから考える。五秒もらえる。 | Better than silence. Say a few words, then think. It gives you five seconds.
選んで話す、という落ちつきが伝わる。 | It shows that you are calm enough to choose.
終わってしまう。「Let me think」に置きかえて、時間をもらおう。 | That ends the talk. Say “Let me think” instead, and take the time.
結果から。数字がひとつ入ると、続きを聞きたくなる。 | The result comes first. One number, and they want to hear the rest.
問題と、自分のしたこと。二つだけにしぼれている。 | The problem, and what you did. Two things and no more.
長い前置きは後まわし。結果をひとこと言ってから戻ろう。 | Keep the long opening for later. Say the result in a few words, then go back.
「roughly」で正直に、測り方で信用を。 | “Roughly” is honest, and how you measured it earns their trust.
覚えていない時の、いちばん誠実な言い方。 | The most honest thing to say when you do not remember.
大きさだけだと弱い。割合、時間、人数のどれかひとつを。 | “Big” alone is weak. Give a share, a length of time or a number of people.
「I」で始めて、動詞を二つ。これで十分伝わる。 | It begins with “I” and has two verbs. That is all it takes.
仲間を立てつつ、自分の分をはっきり。 | You give the team its due and still make your own part clear.
美しいけれど、面接官は困る。自分の動詞をひとつ探そう。 | Kind words, but they tell the interviewer nothing. Find one verb that is yours.
入ったあとの自分を考えている、と伝わる。 | It shows that you already see yourself in the job.
相手が笑顔になる質問。空気がやわらぐ。 | A question that makes people smile. The room warms up.
もったいない。ひとつだけ、いつも用意しておこう。 | A chance missed. Always have one question ready.
時間へのお礼と、楽しかったこと。これで締まる。 | Thanks for their time, and that you enjoyed it. A good way to close.
話の中身にひとつ触れると、覚えてもらえる。 | Mention one thing from the talk, and they will remember you.
元気でよい。前に「Thank you so much」を。 | Cheerful, and that is good. Put “Thank you so much” in front of it.
# coins and what they buy
おひねりを投げる | Throw some coins
読売を一枚もらう | Buy a news sheet
串を一本もらう | Have a skewer
茶と団子をもらう | Have tea and dumplings
煮込みを一杯もらう | Have a bowl of stew
お代は、またの稽古のあとで。いつでもお待ちしています。 | Pay me after your next practice. We’re always here.
みたらし団子 | Sweet Soy Dumplings
そば饅頭 | Buckwheat Buns
金平糖 | Konpeito Candy
宇治の新茶 | New Tea from Uji
角樽の酒 | A Keg of Sake
錦絵 | Color Print
つげの櫛 | Boxwood Comb
染付の湯呑 | Blue-and-White Cup
鶴の飴細工 | Candy Crane
{0}を買った | You bought: {0}
藍に白 | Indigo and White
墨に金 | Ink Black and Gold
茜に生成り | Madder Red and Cream
紫紺に銀鼠 | Deep Violet and Silver Gray
萌黄に山吹 | Spring Green and Marigold
柿に墨 | Persimmon and Ink Black
浅葱に白 | Pale Teal and White
桜に若葉 | Cherry Pink and Young Leaf
白練に金 | White Silk and Gold
利休茶に藍 | Rikyu Brown and Indigo
漆黒に朱 | Lacquer Black and Vermilion
金襴に紫 | Gold Brocade and Purple
着用中 | You’re wearing it
着がえる | Put it on
殿の姿になる | Dress as a lord
姫の姿になる | Dress as a princess
殿の「{=0}」、町じゅうの評判 | “{=0}” Is the Talk of the Town
お殿さま、いよいよ語りはじめる | The Storytelling Is About to Begin
「{=0}」の語り、待たれる | The town is waiting to hear “{=0}”
次は | Next
# pastimes
丁　偶数 | Cho, even
半　奇数 | Han, odd
丁 | Even
半 | Odd
木札 | Wooden Tags
木札{#0}枚 | {#0|wooden tag|wooden tags}
{#0}枚 | {#0}
木札 +{#0} | Tags +{#0}
木札 −{#0} | Tags −{#0}
木札を品と替える | Trade tags for prizes
木札があと{#0}枚いる | {#0|more tag|more tags} needed
丁半にもどる | Back to odd or even
{0}を受けとった | You received: {0}
金平糖をひと包み | A Bag of Konpeito Candy
漆黒に朱の羽織 | Black and Vermilion Coat
金襴に紫の羽織 | Gold Brocade and Purple Coat
仔馬 | Foal
若駒 | Young Horse
駿馬 | Champion Horse
{0}の「{1}」 | {1}, {_0}
もうすこし考える | Think a little longer
新しい仔馬を育てる | Raise a new foal
あと{#0}話で、天下の駿馬に | {#0|more story|more stories}, and it is the finest horse in the land
あと{#0}話で、鞍を置ける | {#0|more story|more stories}, and it can take a saddle
J で呼ぶと、どこへでも来る | Press J, and it comes to you anywhere
「{0}」が、あなたの馬になった | {0} is your horse now
まだ、自分の馬がいない。厩か牧で、仔馬をえらべる | You don’t have a horse yet. You can choose a foal at a stable or at the ranch
ここへは、馬が来られない | A horse can’t come here
「{0}」を呼んだ | You called {0}
# the seven tools of the lord, and the people who help with them
頼み | Errands
七つ道具 | Seven tools
受取可能 | Ready to collect
持ち物 | What you carry
殿の道具 | Your tools
話をひとつ語ると、町の人が品をひとつくれる | Tell a story, and somebody in town gives you something
{#0}人のうち{#1}人 | {#1} of {#0} people
{0}が「{1}」を用意した | {0} has it ready: {_1}
会いに行って、受けとる | Go and collect it
{0}に「{=1}」を語ると、「{2}」が手に入る | Tell {0} “{=1}” and receive: {_2}
語ると「{0}」 | You receive: {_0}
「{0}」　{1}に会いに行く | {0}: go and see {1}
「{0}」　「{1}」が建つと、{2}が来る | {0}: build {a1}, and {2} comes to town
「{0}」　家が増えると、{1}が来る | {0}: {1} comes as the town grows
「{0}」が建つと、{1}が来る | Build {a0}, and {1} comes to town
家が増えると、{0}が来る | {0} comes as the town grows
{0}に会いに行く | Go and see {0}
{0}のもとへ行く | Go and see the {_0}
{0}は、この先 | {0} is up ahead
あと{#0}歩 | {#0|pace|paces} to go
待っている　あと{#0}歩 | Waiting for you, {#0|pace|paces} away
{#0}歩 | {#0|pace|paces}
すぐそこ | right here
名札を押すと、そちらへ走る | Press the name to run towards it
名札を押すと、そちらへ走る　J で馬を呼ぶ | Press the name to run towards it, or J to call your horse
{0}から受けとる | Collect it from {0}
{0}を待つ | Wait for {0}
「{0}」を受けとる | Receive: {_0}
「{0}」をゆずってもらう | Ask for {_0}
「{0}」を仕上げてもらう | Have it finished: {_0}
「{0}」を受けとった | You received: {_0}
「{0}」を手に入れた | You now have: {_0}
語る礼に | In return for a story
語る話を、まずひとつ書きとめる。 | First, write down a story to tell.
殿の七つ道具が、すべてそろった | All of the lord’s seven tools are complete
待っている | Waiting for you
道具を使う | Use a tool
地上に降りる | Come down to the ground
絵が動く端末で使える | This needs a device that can show the moving town
いまだけ、夜の城下 | Night over the town, just for now
空へ戻ると、もとの時刻 | Go back up to the sky, and the clock is right again
Shift で走る | Hold Shift to run
馬や舟の上では、像がゆれる | On a horse or in a boat, the picture shakes too much
なぞると、向きが変わる | Drag to turn
ホイールで、もっと遠くまで | Scroll to see farther still
大輪の花が、夜空にひらく | Great flowers open in the night sky
町じゅうの木に、花が咲いた | Every tree in town is in flower
「{0}」まで、あと{1}人 | {#1|more person|more people} until you have {_0}
次に話を語るまで | Until you tell your next story
もとの季節に戻った | The season is its own again
W A S D で向きを変える　Shift で急ぐ | Steer with W A S D, hold Shift to go faster
芝居が、はねた | The play is over
金 −{#0} | Gold −{#0}
問答 | Questions
問答をする | Answer questions
{0}問のうち{1}問 | {1} of {0} questions
問答をする　金 +{#0} | Answer a question: +{#0} gold
次の問い | Next question
この話を、いま語る | Tell this story now
忘れた | I forgot
正解 | Right
こたえ | Answer
選んだのは、「{=0}」の答え | The one you chose belongs to “{=0}”
自分の受け持ち | Your part in it
選ばなかった道 | The road not taken
数の出どころ | Where the number comes from
いまなら変えること | What you would do differently
選んだのは、この話の「{0}」 | That line is from this same story, but it belongs to “{0}”
名声が上がった | Your fame has grown
名声まで、あと{#0}問 | {#0|more right answer|more right answers} to a point of fame
今日は、もう答えた問い | Already answered today
少しあとに、もう一度出る | It comes up again in a little while
町の人の問いに、{0}問答えた | {0} questions from the townspeople answered
町の人が、あなたの話の中身を聞いてくる | The townspeople ask you what is in your stories
答えると、金と名声になる | A right answer brings gold and fame
町の人の問いに答えると、金と名声になる | Answer what people ask, and earn gold and fame
覚えている問い | Known by heart
はじまり | How it began
したこと | What you did
結果 | What came of it
町へ出て、問答をする | Go into town and take some questions
間違えても、減るものはない。答えを見て、少しあとにもう一度。 | A wrong answer costs nothing. You see the right one, and the question comes back a little later.
話ごとの覚え | How well you know each story
まだ問われていない | Not asked yet
{#0}問が待っている | {#0|question|questions} waiting
つぎは、{#0}日後 | Next in {#0|day|days}
話を三つ書きとめると、町の人が問いかけてくる。 | Write down three stories, and people in town will begin to ask about them.
妖と道具 | Yokai and tools
{#0}問のうち{#1}問 | {#1} of {#0} questions
# the seven yokai, and the shrine deep in the mountains
妖退治 | Yokai hunt
七体の妖 | The seven yokai
妖 | Yokai
祠 | Small shrine
飲みこんだ言葉が、七体の妖になった | The words you swallowed have become seven yokai
お告げを聞く | Hear the god’s word
妖の前で話を語る | Tell a story in front of the yokai
声が太刀になる | Your voice becomes the sword
「{0}」を鎮める | Calm {0}
{0}を鎮めに行く | Go and calm {0}
{0}を鎮めた | You calmed {0}
{0}が鎮まった | {0} is at peace
{0}が、鎮まった | {0} is at peace
{0}、鎮まる | {0} is at peace
鎮まった | At peace
「{0}」を鎮めると、姿を現す | It appears once you have calmed {0}
七体すべてを鎮めると、黒い龍が、町を守る白い龍になる。 | Calm all seven, and the black dragon turns into a white one that guards the town.
お告げは「{0}」 | The god says: “{0}”
お告げ | The god’s word
山奥の宮で、お告げを聞く | Hear the god’s word at the mountain shrine
言霊の宮 | Shrine of the Spoken Word
宮の参道 | Path to the shrine
宮守 | Shrine keeper
山奥の宮へ | To the mountain shrine
山奥の宮へ参る | Visit the mountain shrine
「{0}」のもとへ | Go to {0}
妖のことを聞く | Ask about the yokai
お告げを受ける | Hear the god’s word
話を語って、斬る | Tell a story, and strike
話をひとつ書きとめると、妖に挑める | Write down a story first, and then you can face the yokai
絵が動く端末で行ける | You can go there on a device that shows the moving town
いる所 | Where it is

# the journeys
旅の道 | The road
旅に出る | Set out
旅の続き | Go on with the journey
もう一度、この道を行く | Take this road again
道を行き、話のかけらを取り返す | Walk the road and win back the pieces of your story
妖の前で、話をまるごと語る | Tell the whole story in front of the yokai
旅の支度 | On the road
道のみやげ | From the road
茶屋 | Teahouse
五つのかけらを見る | Look at the five pieces
語りに戻る | Back to the telling
出 | open
場 | scene
行 | action
数 | The number
結 | end
出だし | The opening
場面 | The scene
したこと | What you did
結び | The ending
「{0}」の道を、終わりまで歩いた | You walked “{0}” to its end
英語を聞く | Hear the English
この話には、まだ書かれていない | Your story does not have this part yet
火のそばで休む | Rest by the fire
つづらを開ける | Open the chest
灯籠に声をかける | Speak to the lanterns
声をかける | Speak to her
足もとを払う | Sweep at its foot
山へ呼びかける | Call out to the mountain
糸を斬る | Cut the threads
屋台の主に話す | Tell the man at the stall
あとにする | Later
道なりに進む | Follow the road
絵巻に、つぎの場所が出る | The scroll shows where to go next
右上の絵巻に、つぎの場所が出る | The scroll at the upper right shows where to go next
画面を押すと、戻る | Press the picture to come back
画面を押すか、Esc で戻る | Press the picture or Esc to come back
押した所へ進む　押しつづけると駆ける | Tap to ride there. Hold to gallop
海を押すと、そこへ漕ぐ | Tap the water to row there
「馬」を押すと、どこへでも来る | Tap the horse, and it comes to you anywhere
押しつづけると走る | Hold to run
つまむと、もっと遠くまで | Pinch to see farther
なでると、向きが変わる | Drag to turn
押す | Tap
2度押す | Double-tap
押しつづける | Hold
なでる | Drag
つまむ | Pinch
海を押す | Tap the water
絵巻を押す | Tap the scroll
2本でひねる | Twist
そこまで歩く | Walk there
そこまで走る | Run there
前へ進む | Keep going
近づく・離れる | Closer, farther
そこまで進む | Ride there
そこへ漕ぐ | Row there
まっすぐ漕ぐ | Row straight on
取り返す話 | The story to win back
手下の問いに答えると、かけらが戻る。まちがえると体力が減る。尽きても、火のそばで目が覚めるだけで、金も話も減らない。 | Answer the questions of its servants, and the pieces come back. A wrong answer costs strength. Run out of it, and you simply wake up by the fire. You never lose gold or stories.
道を行く | On along the road
茶屋から始める | Start from the teahouse
この言葉を覚えて、休み所まで運ぶ | Remember these words, and carry them to the next fire
握り飯 +{#0} | Rice ball +{#0}
お守り +{#0} | Charm +{#0}
覚えた。道を行く | I have them. Let’s go on
体力と技が戻った | Your strength is back, and so are everyone’s skills
灯とのれんをつけると、休むたびに握り飯がひとつ。体力 +{#0} | With lanterns and a curtain, you get a rice ball at every rest. Strength +{#0}
建てると、つぎの旅をここから始められる。体力 +{#0} | Build it, and your next journey can start from here. Strength +{#0}
ここに建つ茶屋 | A teahouse could stand here
旅を続ける | Go on
茶屋を立派にする　金 {#0} | Improve the teahouse, {#0} gold
茶屋を建てる　金 {#0} | Build the teahouse, {#0} gold
{0}に、灯とのれんがついた | {0} got its lanterns and a curtain
{0}が建った | {0} was built
灯とのれんがついた | It has lanterns and a curtain now
つぎの旅は、ここから始められる | Your next journey can start from here
いったん退く | Step back for now
隼人が、代わりに受けた | Hayato took the blow for you
お守りが、身代わりになった | The charm took the blow for you
体力 −{#0} | Strength −{#0}
体力 +{#0} | Strength +{#0}
雲海の経　体力 +{#0} | Unkai’s sutra: strength +{#0}
体力が尽きた | You have no strength left
目を閉じる | Close your eyes
かけらを取り返す | Take back the piece
声に出して言う | Say it aloud
全文を見る | Show all of it
声を出さずに、選んで答える | Answer without speaking
声が届いていない。刻だけ計る | Your voice does not come through. Only the time is counted
聞き返しに答える | Take a follow-up question
答えの文を見る | Show my written answer
声に出して答える | Answer out loud
いまは答えない | Not now
会見をはじめる | Begin the meeting
自己紹介と、問いが{#0}つ。途中でやめてもよい | An introduction and {#0|question|questions}. Stop at any time
本番の日を決めておく | Set the day of my interview
本番の日を変える | Change the day of my interview
町を出て、AIの面接官と話す | Leave town and talk to the AI interviewer
本番まで、あと{#0}日 | {#0|day|days} to your interview
きょうが、本番の日 | Your interview is today
まだ語っていない話が{#0}つ | {#0|story|stories} never told yet
会見で、つづけて語っておく | Tell them in a row, at a meeting
{#0}日あと | In {#0} days
まだ決まっていない | Not set yet
これでよい | That is right
1日早く | One day earlier
1日遅く | One day later
日を取り消す | Remove the date
自己紹介 | About yourself
自分の文を見る | Show my own words
文を出す | Show the words
次のくだりへ | Next part
自己紹介の文を直す | Mend my introduction
自己紹介はとばす | Skip the introduction
名、いまの役目、いちばんの働き、これからしたいこと。この順に、ひとことずつ | Your name, what you do now, your best work, and what you want to do next. A few words on each, in that order
問い　{#0}／{#1} | Question {#0} of {#1}
次の問いへ | Next question
最後の挨拶へ | On to the closing words
この問いはとばす | Skip this question
ここまでにする | Stop here
書状を読んでもらう | Hear the letter
王への書状 | Letter to the king
{#0}点 | {#0} points
講評を読む | Read the feedback
語った話 | Story you told
書状に戻る | Back to the letter
使節を見送る | See the envoy off
べつの問いで、もう一度 | Once more, with other questions
南蛮の使節との会見で、{#0}つの話をつづけて語った | At a meeting with the envoy from Europe, you told {#0|story|stories} in a row
帳面の答え | The answer in your book
答えは、帳面にある。まず、思い出して言う | The answer is in your book. First, try to say it from memory
聞き返しへの答え | Answered a follow-up question
自分の言葉で、英語にする | Put it into English in your own words
声が届くのを待っている | Waiting for your voice to come through
声は聞くだけで、録らない | Your voice is only listened to. Nothing is recorded
言いおえたら、押す | Press when you are done
言いおえた | Done
届いた | They heard you
最後まで言ったら、終わり | Finish your sentence, and that is it
道中の語り | Telling on the road
みんなに、語る | Tell it to all of them
妖の前に立つ | Stand before the yokai
まだ、歩く | Walk a little more
夜が明ける | Day breaks
{0}が、仲間に加わった | {0} joins you
つづらが開いた | The chest is open
握り飯 | Rice ball
お守り | Charm
体力 | Strength
宿 | inn
主 | lair
箱 | chest
道の口 | Where the road begins
妖の手下 | Its servants
人影 | Somebody on the road
休み所 | A place to rest
散った言葉 | Scattered words
道の果て | the end of the road
夜明け | Daybreak
つぎ | Next
旅の帳 | Travel book
かけら | Pieces
仲間 | Companions
荷 | In the bag
食べると、体力が{#0}戻る | Eat it, and you get {#0} strength back
まちがえたとき、一撃を防いでくれる | Takes one blow when an answer is wrong
町へ帰る | Go back to town
旅は、ここまでのところから続けられる | You can go on from here whenever you like
まだ、取り返していない | You have not won it back yet
体力は、減っていない | You are at full strength
握り飯は、もうない | There are no rice balls left
小夜の技は、火のそばで戻る | Sayo can do this again after the next rest
問いを受けているときに使う | Use it while there is a question to answer
聞かせる英語が、いまはない | There is no English to read just now
鎮めると | If you calm it
得たもの | What you gained
語れば、かならず一太刀。お告げを守れば、会心の二太刀。 | Every story you tell is a stroke. Keep to the god’s word, and it is a perfect one, worth two.
あと{#0}太刀 | {#0|stroke|strokes} to go
太刀をとって、語る | Take up the sword, and speak
ほかの話にする | Choose another story
いまは退く | Withdraw
一太刀 | One stroke
会心 | Perfect
会心の一太刀 | A perfect stroke
{0}に、一太刀 | One stroke at {0}
{0}に、会心の一太刀 | A perfect stroke at {0}
つぎの一太刀 | The next stroke
同じ話で、もう一太刀 | Another stroke, same story
宮の灯籠を見る | See the lanterns at the shrine
町へ戻る | Back to the town
太刀は、届かなかった | The sword did not reach it
出来を答えると、語りが太刀になる | Say how it went, and your story becomes the stroke
{#0}秒より長く語ると、一太刀になる | Speak for more than {#0} seconds, and it counts as a stroke
2分をこえた。ひとことで結ぶ | Over 2 minutes. End it in one sentence
助けを見た。一太刀にはなる | You looked at the prompts. It still counts as one stroke
一太刀にはなる | It still counts as one stroke
六つの力が、みな +{#0} | All six powers +{#0}
石灯籠に、灯がともった | The stone lanterns are lit
宮の石灯籠に、灯がともった | The stone lanterns at the shrine are lit
{#0}体が鎮まった | {#0|yokai is|yokai are} at peace
{0}の祠 | Small shrine of {0}
{0}の祠が、立った | A small shrine of {0} now stands here
黒龍が、白い龍になった | The black dragon has turned white
これからは、町の空を守る | From now on, it guards the sky over the town
七体の妖は、みな鎮まった | All seven yokai are at peace
復習の日 | Due for review
足りない所 | What was missing
聞きとった言葉 | What was heard
黙りこむ | Falling silent
原稿に頼る | Leaning on the script
同じ話ばかり | Always the same story
早口になる | Rushing
話が長くなる | Going on too long
数をぼかす | Leaving out the numbers
言葉を飲みこむ | Swallowing your words
`;

const CASTLE_LANGS = { ja: '日本語', both: '日本語と英語', en: 'English' };
const CASTLE_JA = /[\u3040-\u30ff\u3400-\u9fff]/;
/** names that keep their capital in the middle of a sentence */
const CASTLE_PROPER = new Set('Sakai Osaka Kyoto Hakata Edo Nagasaki Sakata Matsumae Ryukyu Korea Korean Ming China Chinese Chinatown Luzon Siam Europe European Japan Japanese Murakami Kuki Matsura Tsushima Hirado Naha Nara Ezo Bingata Fuji Dejima Noh Hakutaku Chihaya'.split(' '));
const castleReader = { mode: 'ja', book: null, watch: null, from: new WeakMap(), miss: new Set() };

function castlePhraseBook() {
  if (castleReader.book) return castleReader.book;
  let named = false; const exact = new Map(), names = new Set(), forms = [], hole = /^\{([#%=]?)(\d)\}$/, wide = { '#': '(\\d[\\d,.]*)', '%': '([元一二三四五六七八九十]+)', '=': '(.+?)', '': '([^　]+?)' };
  for (const line of [CASTLE_PHRASES, ...(typeof CASTLE_BOOKS === 'undefined' ? [] : CASTLE_BOOKS)].join('\n').split('\n')) {
    if (line[0] === '[') named = /^\[(name|house|cast|tomo\.|hito\.)/.test(line);
    const cut = line.indexOf(' | '), ja = line.slice(0, cut), en = line.slice(cut + 3);
    if (cut < 0) continue;
    if (!ja.includes('{')) { exact.set(ja, en); if (named) names.add(ja); continue; }
    const parts = ja.split(/(\{[#%=]?\d\})/).filter(Boolean), holes = parts.map(p => hole.exec(p)).filter(Boolean).map(m => ({ kind: m[1], n: m[2] }));
    const re = parts.map(p => { const m = hole.exec(p); return m ? wide[m[1]] : p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('');
    forms.push({ re: new RegExp('^' + re + '$'), holes, en, fixed: ja.replace(/\{[^}]*\}/g, '').length });
  }
  forms.sort((a, b) => b.fixed - a.fixed); // the most particular sentence wins
  return castleReader.book = { exact, forms, names };
}
function castleKanjiValue(s) { if (s === '元') return 1; const d = c => '一二三四五六七八九'.indexOf(c) + 1, i = s.indexOf('十'); return i < 0 ? d(s) : (i ? d(s[0]) : 1) * 10 + (s[i + 1] ? d(s[i + 1]) : 0); }
function castleListEn(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1); }
const castleOneOf = s => (/[^s]s$/.test(s) ? '' : /^(?!eu|uni|one)[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
const castleMidSentence = s => s.replace(/[A-Za-z]+/g, w => CASTLE_PROPER.has(w) ? w : w.toLowerCase());

/** the English for a line of the town's Japanese, or '' when the book does not have it */
function castleEn(text) {
  const ja = String(text).replace(/\u2060/g, '').trim(); if (!CASTLE_JA.test(ja)) return ja;
  const { exact, forms, names } = castlePhraseBook(), known = exact.get(ja); if (known !== undefined) return known;
  for (const f of forms) {
    const m = f.re.exec(ja); if (!m) continue;
    const got = {}, raw = {}; f.holes.forEach((h, i) => { raw[h.n] = m[i + 1]; got[h.n] = h.kind === '' ? castleEn(m[i + 1]) : h.kind === '%' ? String(castleKanjiValue(m[i + 1])) : m[i + 1]; }); if (Object.values(got).some(v => !v)) continue;
    const said = f.en.replace(/\{([_#%=~a]?)(\d)(?:\|([^|}]*)\|([^}]*))?\}/g, (_, kind, n, one, many) => many !== undefined ? got[n] + ' ' + (got[n] === '1' ? one : many) : kind === '_' ? castleMidSentence(got[n]) : kind === 'a' ? castleOneOf(castleMidSentence(got[n])) : kind === '~' && !names.has(raw[n]) ? 'the ' + castleMidSentence(got[n]) : got[n]);
    return f.en.startsWith('{a') ? said[0].toUpperCase() + said.slice(1) : said;
  }
  if (ja.includes('。')) { const S = ja.split('。').map(s => s.trim()).filter(Boolean).map(castleEn); if (S.length && S.every(Boolean)) return S.map(t => /[.?!…]$/.test(t) ? t : t + '.').join(' '); }   // more than one sentence: each by itself
  for (const [mark, join] of [['　', a => a.join(', ')], ['、', castleListEn], ['・', castleListEn], ['と', castleListEn]]) { const a = ja.split(mark).filter(Boolean); if (a.length < 2) continue; const e = a.map(castleEn); if (e.every(Boolean)) return join(e); }
  return '';
}

// ==================== ON THE SCREEN ====================
function castleLang() { const ct = state.castleTown; return ct && Object.hasOwn(CASTLE_LANGS, ct.lang) ? ct.lang : 'ja'; }
/** one piece of text: add the English under it, or put the English in its place and keep the Japanese as a tooltip */
function castleReadNode(n) {
  const box = n.parentElement, ja = n.data.trim(), mode = castleReader.mode; if (mode === 'ja' || !box || !CASTLE_JA.test(ja) || box.closest('[data-raw], .ct-en, svg')) return;
  if (mode === 'both' && /^(金 [+−]?[\d,]+|[\d,]+枚)$/.test(ja)) return; // a number is read once, whatever the language
  const en = box.dataset.en || castleEn(ja); if (!en) { castleReader.miss.add(ja); return; }
  if (mode === 'en') { castleReader.from.set(n, n.data); n.data = n.data.replace(ja, () => en); box.title = ja; return; }
  const old = n.nextSibling, tag = old && old.nodeType === 1 && old.classList.contains('ct-en') ? old : document.createElement('i'); tag.className = 'ct-en'; tag.lang = 'en'; tag.textContent = en; if (tag !== old) n.after(tag);
}
function castleTexts(root) { const L = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) L.push(w.currentNode); return L; }
function castleReadAll(root) {
  castleTexts(root).forEach(castleReadNode); if (castleReader.mode !== 'en') return;
  for (const el of [root, ...root.querySelectorAll('[aria-label]')]) { const ja = el.getAttribute('aria-label'), en = ja && CASTLE_JA.test(ja) ? castleEn(ja) : ''; if (en) { el.dataset.jaLabel = ja; el.setAttribute('aria-label', en); } }
}
/** back to plain Japanese */
function castleUnread(root) {
  root.querySelectorAll('.ct-en').forEach(el => el.remove()); for (const n of castleTexts(root)) if (castleReader.from.has(n)) { n.data = castleReader.from.get(n); castleReader.from.delete(n); n.parentElement.removeAttribute('title'); }
  root.querySelectorAll('[data-ja-label]').forEach(el => { el.setAttribute('aria-label', el.dataset.jaLabel); delete el.dataset.jaLabel; });
}
/** show a part of the page in the chosen language, now and whenever it changes */
function castleReadIn(root, follow) {
  const R = castleReader; if (R.watch && follow) { R.watch.disconnect(); R.watch = null; } castleUnread(root); R.mode = castleLang(); root.dataset.lang = R.mode; root.lang = R.mode === 'en' ? 'en' : 'ja'; const b = castleEl('castle-lang'); if (root.id === 'view-castle') for (const t of document.querySelectorAll('[data-castle-tab]')) t.textContent = R.mode === 'en' ? 'Castle Town' : '城下町'; /* the way in is named in the language that is spoken inside */ if (b) b.innerHTML = R.mode === 'en' ? '日本語' : R.mode === 'both' ? '英語<span class="ct-en">English</span>' : '英語'; if (R.mode === 'ja') return; castleReadAll(root); if (!follow) return;
  R.watch = new MutationObserver(list => { for (const m of list) { if (m.type === 'characterData') castleReadNode(m.target); else for (const n of m.addedNodes) { if (n.nodeType === 3) castleReadNode(n); else if (n.nodeType === 1 && !n.classList.contains('ct-en')) castleReadAll(n); } } }); R.watch.observe(root, { subtree: true, childList: true, characterData: true });
}
function setCastleLang(lang) { const ct = ensureCastleTownState(); if (!Object.hasOwn(CASTLE_LANGS, lang)) return; ct.lang = lang; ct.updatedAt = Date.now(); castleSave(); castleHush(); if (window.SB_DEMO) demoSpeak(lang); castleReadIn(castleEl('view-castle'), true); if (castleView.panel === 'minato') renderCastleSea(); }

// ==================== OUT LOUD ====================
const CASTLE_VOICES = { woman: ['Kore', 'Aoede', 'Zephyr'], man: ['Puck', 'Orus', 'Umbriel', 'Fenrir', 'Charon'] };
const castleSpeaks = { ctrl: null, until: 0 };
/** a line in English and who says it. The same person always has the same voice */
function castleVoiceOf(lines, model = '', seed = 0) { const L = CASTLE_VOICES[/onna|kasa|kodomo|hime/.test(model) ? 'woman' : 'man']; return { en: [].concat(lines).map(castleEn).filter(Boolean).join(' '), voice: L[Math.floor(seed * 97) % L.length] }; }
const castleHears = force => (force || castleLang() !== 'ja') && ensureCastleTownState().soundOn;
/** Say a line in English with a natural voice, from its first sound on, and keep it: the next time it is there at once. Gives the seconds still to go when all of it is here, 0 when nothing is heard: the line is on the screen in any case. force: English to be answered is heard in every language setting */
async function castleAloud(lines, model = '', seed = 0, force = false) {
  castleHush(); const S = castleSpeaks, V = castleView, { en, voice } = castleVoiceOf(lines, model, seed), child = model === 'p_kodomo'; if (!en || !castleHears(force)) return 0; const { signal } = S.ctrl = new AbortController(); let P = null;
  try {
    if (isLocalNeuralTtsPreferred() || await hasCachedNeuralTts(en, voice)) { const wav = (await fetchNeuralTtsBuffer(en, voice, signal)).buffer, { sampleRate, dataOffset, dataLength } = parseWavInfo(wav); if (signal.aborted) return 0; P = castleVoice(sampleRate, child); P.push(floatsOfPcm(new Uint8Array(wav, dataOffset, dataLength))); }
    else { const wav = await fetchVoice({ text: en, voice, model: TTS_QUICK_MODEL, signal, tries: 2, onSamples: (x, rate) => { if (!signal.aborted) (P ||= castleVoice(rate, child)).push(x); } }); persistTtsBufferToCache(en, voice, wav); }
    if (signal.aborted) return 0; P.end(); const secs = P.left(); S.until = performance.now() + secs * 1000; if (V.talk && V.world) V.world.speak(S.until); return secs;
  } catch (e) { if (P && !signal.aborted) castleQuiet(); return 0; }
}
/** fetch a line before it is needed */
function castleAhead(lines, model, seed) { const { en, voice } = castleVoiceOf(lines, model, seed); if (en && castleHears()) fetchNeuralTtsBuffer(en, voice).catch(() => {}); }
function castleHush() { const S = castleSpeaks; if (S.ctrl) S.ctrl.abort(); S.ctrl = null; S.until = 0; if (typeof castleQuiet === 'function') castleQuiet(); }
