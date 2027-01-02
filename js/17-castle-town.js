// Module 17: Castle town rules. State, economy, building, voyages, navy pacts, visitors, goals and the practice reward hook.
// No DOM and no 3D here (js/20-castle-ui.js draws it). Gold and time both move only when a story is practised.

// ==================== DEFINITIONS ====================
const CASTLE_STATE_VERSION = 2;
const CASTLE_STARTER_GRANT = 180;
/** numbers that the screens say out loud as well. Each is written here once, and both the rule and its wording read it:
    per cent that a treasure and a level of the dojo add, ships that one widening of the harbor makes room for, imports in one lot at the market, and the wooden tags */
const CASTLE_TREASURE_PCT = 1, CASTLE_DOJO_PCT = 3, CASTLE_WARE_PCT = 5, CASTLE_BERTHS = 2, CASTLE_LOT = 3, CASTLE_FUDA = { start: 5, practice: 3, win: 3, lose: 1, max: 99 };
/** until this many facilities stand, the first thing on the list of goals is what can be built right now */
const CASTLE_FIRST_STEPS = 5;
/** extra gold for the first story of a day, when that is the nth day in a row */
const castleStreakGold = days => 50 + Math.min(50, (days - 1) * 10);

/** What a plot can hold. gain = gold added to every practice, goods = what the town can then export. */
/** The six things a town can be strong in, and the stream of gold that each of them widens: of, sign and unit say which stream; en where the word means something else in the phrase book; rate = what one point does to it, up to cap; full = a town grown to its end, which sets the size of the figure. Buildings, famous places, great works, treasures, good scores and the favour of guests all give points. castlePowerParts() counts them, and whatever pays, costs or opens reads that count */
const CASTLE_POWERS = {
  akinai: { ja: '商い', of: '稽古ごとの金', sign: '+', unit: '', rate: 1, cap: 9999, full: 520 },
  bu: { ja: '武', of: 'その日はじめの稽古の金', sign: '+', unit: '', rate: 1, cap: 9999, full: 240 },
  bunka: { ja: '文化', of: '客の頼みの礼', sign: '+', unit: '%', rate: 1, cap: 150, full: 150 },
  waza: { ja: '技', of: '普請と船の値', sign: '−', unit: '%', rate: .3, cap: 30, full: 120 },
  nanban: { ja: '南蛮', en: 'Overseas', of: '船のもうけ', sign: '+', unit: '%', rate: .5, cap: 75, full: 160 },
  meisei: { ja: '名声', of: '採点でもらう金', sign: '+', unit: '%', rate: .5, cap: 100, full: 200 }
};
/** what a town knows about you besides its buildings: a point for a best score from 60 on, and one more for every ten above that; then for every step of a great work, every treasure, every level of a famous place and every guest who was told the story they asked for */
const castleScoreFame = best => Math.max(0, Math.floor(best / 10) - 5), CASTLE_FAME = { work: 2, treasure: 1, meisho: 1, wish: 1 };
const castlePowerDoes = (k, n) => Math.min(CASTLE_POWERS[k].cap, Math.floor(n * CASTLE_POWERS[k].rate + 1e-9));
const CASTLE_BUILDINGS = {
  rakuichi:  { ja: '楽市', cost: [100, 220, 440], power: { akinai: [3, 5, 8], meisei: [1, 1, 2] }, goods: [['tanmono'], ['shikki'], []], names: ['露店の市', '楽市楽座', '大店の通り'], desc: '市が立てば銭がまわる。町の稼ぎのかなめ。' },
  sake:      { ja: '酒蔵', cost: [120, 240, 460], power: { akinai: [2, 4, 6], waza: [1, 2, 3] }, goods: [['sake'], [], []], names: ['小さな酒蔵', '酒蔵', '銘酒の蔵元'], desc: '酒は堺でも京でもよく売れる。' },
  yado:      { ja: '宿場', cost: [110, 220, 430], power: { akinai: [2, 3, 5], meisei: [1, 2, 3] }, goods: [[], [], []], names: ['旅籠', '宿場', '本陣宿'], desc: '旅人が足をとめる。来客が早く訪れるようになる。' },
  shibai:    { ja: '芝居町', cost: [140, 280, 520], power: { akinai: [2, 4, 6], bunka: [1, 2, 3], meisei: [2, 3, 5] }, goods: [['ezoshi'], [], []], names: ['芝居小屋', '芝居町', '大芝居'], desc: '町いちばんの賑わい。祭りには、遠くの村からも人が来る。' },
  teppo:     { ja: '鍛冶町', cost: [140, 280, 540], power: { akinai: [2, 4, 6], bu: [1, 2, 3], waza: [2, 4, 6] }, goods: [['katana'], [], ['teppo']], names: ['鍛冶場', '鍛冶町', '名工の町'], desc: '一日じゅう槌の音がする。技のかなめ。普請も安くあがる。' },
  buke:      { ja: '武家屋敷', cost: [125, 250, 480], power: { akinai: [1, 2, 4], bu: [3, 6, 9] }, goods: [[], [], []], names: ['侍屋敷', '武家町', '家老屋敷'], desc: '侍が暮らし、朝は槍の稽古の声がする。武のかなめ。' },
  dojo:      { ja: '道場', cost: [120, 240, 460], power: { akinai: [1, 2, 4], bu: [2, 4, 6] }, goods: [[], [], []], names: ['町道場', '道場', '藩校と道場'], desc: '竹刀の音が絶えない。語る稽古にも、身が入る。' },
  ishigaki:  { ja: '櫓', cost: [110, 220, 430], power: { akinai: [1, 2, 3], bu: [2, 4, 7], waza: [1, 1, 2] }, goods: [[], [], []], names: ['見張り櫓', '石垣と櫓', '三重櫓'], desc: '城下を見わたす櫓と石垣。石を積む職人の腕も上がる。' },
  jinja:     { ja: '神社', cost: [130, 260, 500], power: { akinai: [1, 3, 5], bunka: [2, 4, 6], meisei: [1, 2, 3] }, goods: [[], [], []], names: ['鎮守の社', '神社', '大社'], desc: '祭りがひらけるようになる。' },
  tera:      { ja: '寺', cost: [130, 260, 500], power: { akinai: [1, 3, 5], bunka: [3, 6, 9] }, goods: [['washi'], ['byobu'], []], names: ['山寺', '寺', '五重塔の大寺'], desc: '学びと書の場。寺の紙と屏風は、遠い国で珍重される。' },
  niwa:      { ja: '庭園', cost: [110, 220, 430], power: { akinai: [1, 2, 4], bunka: [2, 4, 6], meisei: [1, 1, 2] }, goods: [['cha'], [], []], names: ['茶庭', '池の庭', '大名庭園'], desc: '花見と紅葉の名所。茶がとれる。' },
  ta:        { ja: '田畑', cost: [85, 170, 340], power: { akinai: [1, 2, 4], bu: [1, 2, 3] }, goods: [['kome'], [], []], names: ['新田', '水車の田', '黄金の田'], desc: '米は城下のいのち。兵糧が、侍たちを支える。' },
  minato:    { ja: '蔵屋敷', cost: [135, 270, 500], power: { akinai: [2, 3, 5], nanban: [1, 2, 4] }, goods: [['shio'], [], []], names: ['荷揚げ場', '蔵屋敷', '船大工町'], desc: '白壁の蔵に、積荷が濡れずにならぶ。船のもうけが増える。' },
  nanban:    { ja: '南蛮町', cost: [160, 330, 620], power: { akinai: [3, 5, 8], waza: [1, 2, 3], nanban: [3, 6, 9] }, goods: [[], ['biidoro'], []], names: ['南蛮商館', '南蛮町', '南蛮寺のある町'], desc: '赤い屋根の商館。南蛮船が湊に錨をおろし、見知らぬ技を伝える。' },
  chinatown: { ja: '唐人町', cost: [150, 310, 590], power: { akinai: [3, 5, 7], bunka: [1, 2, 3], nanban: [2, 4, 6] }, goods: [['kinu'], [], []], names: ['唐人屋敷', '牌楼の町', '媽祖廟の町'], desc: '牌楼と赤い提灯。絹を織る人が住む。' },
  koreatown: { ja: '高麗町', cost: [145, 300, 570], power: { akinai: [3, 5, 7], waza: [1, 2, 3], nanban: [2, 4, 6] }, goods: [['yakimono'], [], []], names: ['高麗屋敷', '登り窯の町', '通信使の館'], desc: '登り窯の煙がのぼる。器は茶人の憧れ。' },
  shonin:    { ja: '商人町', cost: [130, 270, 520], power: { akinai: [4, 7, 11] }, goods: [['momen'], [], []], names: ['日よけのれんの大店', '問屋町', '豪商の大路'], desc: '紺の日よけをおろした大店と、黒い土蔵。荷が休む間もない。' },
  kuge:      { ja: '公家町', cost: [140, 280, 530], power: { akinai: [2, 3, 5], bunka: [3, 5, 8], meisei: [1, 2, 3] }, goods: [['ogi'], [], []], names: ['公家の館', '公家町', '寝殿の大路'], desc: '白い筋の入った塀と、桧皮ぶきの御殿。庭で蹴鞠の声がする。' },
  toba:      { ja: '盛り場', cost: [120, 240, 460], power: { akinai: [2, 3, 5], meisei: [2, 4, 6] }, goods: [[], [], []], names: ['裏町の賭場', '提灯横丁', '不夜の盛り場'], desc: '赤い提灯と、丁半の声。賭けるのは木札だけ。' },
  maki:      { ja: '馬の牧', cost: [105, 210, 420], power: { akinai: [1, 2, 4], bu: [2, 4, 6] }, goods: [['uma'], [], []], names: ['馬の牧', '馬場のある牧', '流鏑馬の里'], desc: '草の上を馬が駆ける。歩いて行けば、自分の馬をえらべる。' }
};

/** what a facility does besides its points, by the stage from which it does so */
const CASTLE_PERKS = {
  yado: [[1, '客が1話早く訪れる']], shibai: [[1, '祭りで、家がさらに増える']], dojo: [[1, '稽古の金 +' + CASTLE_DOJO_PCT + '%／段']], jinja: [[1, '祭りをひらける']], minato: [[1, '船のもうけ +' + CASTLE_WARE_PCT + '%／段'], [3, '船をもう1隻泊められる']],
  nanban: [[1, '南蛮船が湊に泊まる']], chinatown: [[1, '唐船が湊に泊まる']], koreatown: [[1, '高麗船が湊に泊まる']], toba: [[1, '丁半で遊べる']], maki: [[1, '自分の馬をえらべる']]
};
/** id: [zone, name, suggested facility]. The rectangles live in js/castle/plan.js under the same ids. */
const CASTLE_PLOTS = {
  P01: ['town', '大手通 東一番町', 'rakuichi'], P02: ['town', '大手通 西一番町', 'rakuichi'], P03: ['town', '東堀端', 'ishigaki'], P04: ['buke', '西堀端', 'buke'], P05: ['tera', '鬼門の森', 'jinja'], P06: ['buke', '北西 侍町', 'teppo'], P07: ['town', '東大手 本町', 'sake'], P08: ['town', '西大手 職人町', 'teppo'], P09: ['river', '東川 船着場', 'minato'], P10: ['field', '西郷の田', 'ta'], P11: ['tera', '山麓の丘', 'tera'], P12: ['buke', '城の北', 'buke'], P13: ['field', '北西 水車の里', 'ta'], P14: ['river', '南川湊', 'minato'],
  N01: ['castle', '二の丸 東郭', 'ishigaki'], N02: ['castle', '二の丸 西郭', 'buke'], N03: ['castle', '二の丸 北東郭', 'teppo'], N04: ['castle', '二の丸 北西郭', 'niwa'], N05: ['castle', '二の丸 南東郭', 'dojo'], N06: ['castle', '二の丸 南西郭', 'niwa'],
  S01: ['castle', '三の丸 大手馬場', 'buke'], S02: ['castle', '三の丸 大手東', 'dojo'], S03: ['castle', '三の丸 南西郭', 'teppo'], S04: ['castle', '三の丸 南東郭', 'minato'], S05: ['castle', '三の丸 西郭', 'buke'], S06: ['castle', '三の丸 北東郭', 'jinja'], S07: ['castle', '三の丸 北西郭', 'buke'], S08: ['castle', '三の丸 西門脇', 'ishigaki'],
  G01: ['town', '西街道 宿場町', 'yado'], G02: ['town', '西街道 茶屋町', 'yado'], G03: ['buke', '西 侍町', 'buke'], G04: ['field', '西郷 大田', 'ta'], G05: ['buke', '西 公家小路', 'kuge'], G06: ['field', '湖北の里', 'ta'], G07: ['tera', '北西 紅葉の寺', 'tera'], G08: ['town', '南西 番所町', 'ishigaki'], G09: ['town', '大手通 西三番町', 'shibai'], G10: ['town', '大手通 東三番町', 'shonin'], G11: ['town', '南西 鍛冶町', 'teppo'], G12: ['field', '南西 馬の牧', 'maki'], G13: ['town', '大手通 西五番町', 'yado'], G14: ['town', '大手通 東五番町', 'sake'], G15: ['town', '南西 裏町', 'toba'], G16: ['town', '港口 番所町', 'ishigaki'],
  G17: ['buke', '北大手 西屋敷', 'buke'], G18: ['buke', '北大手 東屋敷', 'dojo'], G19: ['tera', '北山 大伽藍', 'tera'], G20: ['tera', '北東 大社', 'jinja'], G21: ['tera', '東岸 門前町', 'tera'], G22: ['river', '東岸 河岸蔵', 'minato'], G23: ['field', '東岸 黄金の田', 'ta'], G24: ['town', '東岸 川湊市場', 'rakuichi'],
  H01: ['port', '海関', 'ishigaki'], H02: ['port', '南蛮商館通り', 'nanban'], H03: ['port', '河口 造船所', 'minato'], H04: ['port', '唐人 白糸蔵', 'chinatown'], H05: ['port', '唐人町 牌楼通り', 'chinatown'], H06: ['port', '湊の大市', 'rakuichi'], H07: ['port', '東岬 青磁の窯', 'koreatown'], H08: ['port', '東岬 燈明台', 'minato'], H09: ['port', '高麗町 商館', 'koreatown'], H10: ['port', '通信使の館', 'koreatown'],
  H11: ['isle', '出島 天主堂', 'nanban'], H12: ['isle', '出島 学林', 'nanban'], H13: ['isle', '出島 媽祖廟', 'chinatown'], H14: ['isle', '出島 陶磁商館', 'chinatown'], H15: ['isle', '出島 黒船泊', 'nanban'], H16: ['isle', '出島 万国市', 'rakuichi'], H17: ['isle', '出島 迎賓楼', 'koreatown'], H18: ['isle', '出島 船大工', 'minato'], H19: ['isle', '出島 東の燈台', 'minato'], H20: ['isle', '出島 望楼', 'ishigaki']
};
/** facilities each kind of land welcomes, best first; the first three earn a little more there */
const CASTLE_ZONES = {
  town:   { ja: '町人地', fit: ['rakuichi', 'sake', 'yado', 'shibai', 'teppo', 'minato', 'jinja', 'tera', 'niwa', 'ishigaki', 'dojo', 'shonin', 'toba', 'kuge'] },
  buke:   { ja: '武家地', fit: ['buke', 'dojo', 'teppo', 'niwa', 'ishigaki', 'jinja', 'kuge', 'maki'] },
  tera:   { ja: '山ぎわ', fit: ['tera', 'jinja', 'niwa', 'yado', 'dojo', 'kuge', 'maki'] },
  field:  { ja: '田園', fit: ['ta', 'sake', 'jinja', 'niwa', 'yado', 'maki'] },
  river:  { ja: '川べり', fit: ['minato', 'rakuichi', 'sake', 'yado', 'ta', 'niwa', 'shonin', 'toba'] },
  castle: { ja: '城内', fit: ['buke', 'dojo', 'ishigaki', 'niwa', 'teppo', 'jinja', 'minato', 'kuge'] },
  port:   { ja: '湊', fit: ['nanban', 'chinatown', 'koreatown', 'minato', 'rakuichi', 'yado', 'sake', 'shibai', 'ishigaki', 'shonin', 'toba'] },
  isle:   { ja: '出島', fit: ['nanban', 'chinatown', 'koreatown', 'minato', 'rakuichi', 'ishigaki', 'niwa', 'shonin'] }
};

/** Great works: each is a field on the state, with its steps in order. need = [field, level] pairs, built = facilities standing, power = how strong the town has to be; was = the facilities it took before there were powers (castleKept). */
const CASTLE_WORKS = {
  castleTier: { ja: '天守', base: 1, steps: [
    { ja: '石垣の城', cost: 280, built: 3, desc: '土塁を石垣に積みかえ、二層の天守をあげる。', view: 'shiro' },
    { ja: '三層の天守', cost: 820, built: 9, desc: '白壁の三層天守。海からも見える城になる。', view: 'shiro' },
    { ja: '五層の大天守', cost: 2200, was: 22, power: { bu: 90 }, need: [['ninomaruLevel', 1]], desc: '小天守を従えた五層の大天守。', view: 'shiro' },
    { ja: '黄金の大天守', cost: 30000, built: 72, was: 72, power: { akinai: 400, bu: 170, bunka: 85, waza: 70, nanban: 110, meisei: 150 }, need: [['yashiroLevel', 3], ['umiLevel', 3], ['daitoLevel', 3]], desc: '朱の八角の間に、金の間をかさねる。城下のすべてがそろった、その時にだけ建つ天守。', view: 'kin' }] },
  ninomaruLevel: { ja: '二の丸', base: 0, steps: [
    { ja: '二の丸', cost: 460, built: 6, need: [['castleTier', 2]], desc: '本丸のまわりに石垣と内堀をめぐらせ、城内に六つの区画をひらく。', view: 'ninomaru' },
    { ja: '二の丸御殿', cost: 1200, was: 16, power: { bunka: 24 }, need: [['castleTier', 3]], desc: '多聞櫓が立ち並び、御殿が建つ。', view: 'ninomaru' }] },
  sannomaruLevel: { ja: '三の丸', base: 0, steps: [
    { ja: '三の丸', cost: 980, was: 14, power: { bu: 40 }, need: [['ninomaruLevel', 1]], desc: '外堀と大手門を築き、城内に八つの区画をひらく。', view: 'sannomaru' },
    { ja: '三の丸の総石垣', cost: 1900, was: 30, power: { bu: 110, waza: 36 }, need: [['ninomaruLevel', 2]], desc: '外堀の石垣に櫓を連ね、城の守りが仕上がる。', view: 'sannomaru' }] },
  harborLevel: { ja: '湊', base: 0, steps: [
    { ja: '湊びらき', cost: 520, built: 7, desc: '岸壁を築いて湊をひらく。船が増え、異国の町づくりが始まる。', view: 'minato' },
    { ja: '出島', cost: 1800, was: 24, power: { nanban: 34 }, need: [['castleTier', 3]], desc: '沖に出島を築く。南蛮船が横づけできる大きな湊になる。', view: 'dejima' }] },
  sogamaeLevel: { ja: '町割り', base: 0, steps: [
    { ja: '西と南の町割り', cost: 760, was: 16, power: { akinai: 60 }, need: [['castleTier', 2]], desc: '街道ぞいと大手通の先に、十六の区画をひらく。', view: 'nishi' },
    { ja: '東岸と北山の町割り', cost: 1600, was: 34, power: { akinai: 190 }, need: [['sogamaeLevel', 1], ['sannomaruLevel', 1]], desc: '川のむこうと北の山すそに、八つの区画をひらく。', view: 'higashi' }] },
  chisuiLevel: { ja: '治水', base: 0, steps: [
    { ja: '川の堤', cost: 220, built: 4, desc: '大川に堤を築く。川ぞいに家が建つようになる。', view: 'kawa' },
    { ja: '石の護岸と大橋', cost: 620, was: 12, power: { waza: 8 }, need: [['castleTier', 2]], desc: '石積みの護岸を築き、舟の行き来を増やす。', view: 'kawa' },
    { ja: '桜堤', cost: 1200, was: 26, power: { bunka: 34 }, need: [['castleTier', 3]], desc: '両岸に桜を植え、常夜灯をともす。', view: 'kawa' }] },
  yashiroLevel: { ja: '語りの社', base: 0, steps: [
    { ja: '語りの社', cost: 380, built: 10, desc: '北の山すそに社をひらく。いままでに語った話の数だけ、参道に朱の鳥居がならぶ。', view: 'sando' },
    { ja: '朱の楼門', cost: 3200, was: 40, power: { bunka: 56 }, need: [['castleTier', 3]], desc: '石段の上に楼門と拝殿、ふもとに能舞台を建てる。', view: 'yashiro' },
    { ja: '語りの大社', cost: 9000, was: 60, power: { bunka: 90 }, desc: '檜皮ぶきの大きな社に、朱の回廊をめぐらせる。', view: 'yashiro' }] },
  umiLevel: { ja: '渚の社', base: 0, steps: [
    { ja: '海の大鳥居', cost: 2800, was: 34, power: { meisei: 90 }, need: [['harborLevel', 1]], desc: '西の浜の沖に、朱の大鳥居を立てる。根もとは、いつも波の中にある。', view: 'oki' },
    { ja: '海の回廊', cost: 6800, was: 52, power: { bunka: 72 }, need: [['castleTier', 4]], desc: '波の上に床をわたし、朱の回廊と舞の舞台をつくる。', view: 'nagisa' },
    { ja: '千の海灯籠', cost: 12000, was: 64, power: { meisei: 130 }, desc: '沖へむかって灯籠を流す。語った話が多いほど、灯もふえる。', view: 'oki' }] },
  daitoLevel: { ja: '大塔', base: 0, steps: [
    { ja: '三重の塔', cost: 5200, was: 44, power: { waza: 46 }, need: [['castleTier', 3]], desc: '城の西の田に寺をひらき、三重の塔をあげる。', view: 'daito' },
    { ja: '五重の大塔', cost: 10500, was: 60, power: { waza: 62 }, desc: '塔を五重に建てかえ、三門をかまえる。', view: 'daito' },
    { ja: '七重の大塔', cost: 18000, was: 68, power: { waza: 78 }, desc: '天守と高さをきそう、七重の塔。朱の回廊が寺をかこむ。', view: 'daito' }] }
};
/** the gates before the shrine, one for every practice: how many stand in each of the two rows (js/castle/yashiro.js, ROW; the tests compare the two) */
const CASTLE_GATES = { row: 224, max: 448 }, castleGateMark = n => n === CASTLE_GATES.row || n % 50 === 0;

/** price is per hold; from = where it comes from (for the hint) */
const CASTLE_GOODS = {
  zaimoku:  { ja: '材木', price: 20, from: 'はじめから積める' }, himono: { ja: '干物', price: 20, from: 'はじめから積める' },
  kome:     { ja: '米', price: 30, from: '田畑' }, sake: { ja: '酒', price: 36, from: '酒蔵' }, tanmono: { ja: '反物', price: 36, from: '楽市' }, cha: { ja: '茶', price: 34, from: '庭園' }, washi: { ja: '和紙', price: 34, from: '寺' }, shio: { ja: '塩', price: 28, from: '蔵屋敷' }, ezoshi: { ja: '絵草紙', price: 38, from: '芝居町' },
  katana:   { ja: '刀', price: 48, from: '鍛冶町' }, shikki: { ja: '漆器', price: 50, from: '楽市 二段' }, kinu: { ja: '絹織物', price: 52, from: '唐人町' }, yakimono: { ja: '焼き物', price: 50, from: '高麗町' }, byobu: { ja: '屏風', price: 60, from: '寺 二段' }, biidoro: { ja: 'びいどろ', price: 62, from: '南蛮町 二段' }, teppo: { ja: '鉄砲', price: 66, from: '鍛冶町 三段' },
  momen:    { ja: '木綿', price: 40, from: '商人町' }, ogi: { ja: '扇', price: 46, from: '公家町' }, uma: { ja: '良馬', price: 54, from: '馬の牧' }
};

/** what comes home. gift = opens or deepens something, shown as a stock the visitors ask for */
const CASTLE_IMPORTS = {
  meibutsu: { ja: '堺の茶器' }, ougi: { ja: '京の扇' }, konbu: { ja: '昆布' }, benibana: { ja: '紅花' }, tokei: { ja: '南蛮時計' }, garasu: { ja: 'びいどろの杯' }, budoshu: { ja: '葡萄酒' }, kiito: { ja: '白い生糸' }, hakuji: { ja: '白磁' }, ninjin: { ja: '高麗人参' }, seiji: { ja: '高麗青磁' }, kokuto: { ja: '黒砂糖' }, bingata: { ja: '紅型' }, tsubo: { ja: '呂宋壺' }, koboku: { ja: '伽羅の香木' }, samegawa: { ja: '鮫皮' }, karamono: { ja: '唐物' }, mentai: { ja: '博多の織帯' }, nishikie: { ja: '江戸の錦絵' }
};

/** xy are degrees (lon, lat) for the sea chart. steps = practices there and back. want: 2 = 大いに, 1 = よく. gives: the power that grows with the trust between the two. boat: what calls here from there, if it is not a coaster */
const CASTLE_PORTS = {
  sakai:    { ja: '堺', land: '国内', gives: 'akinai', xy: [135.47, 34.58], steps: 1, want: { sake: 2, tanmono: 1, himono: 1, kome: 1 }, back: ['meibutsu'], sea: 'seto', say: '商人の町。茶の湯がさかん。' },
  osaka:    { ja: '大坂', land: '国内', gives: 'akinai', xy: [135.2, 34.75], steps: 1, need: { castleTier: 2 }, want: { kome: 2, zaimoku: 1, shio: 1, washi: 1, momen: 1 }, back: ['ougi'], sea: 'seto', say: '天下の台所。米がよく動く。' },
  kyoto:    { ja: '京', land: '国内', gives: 'bunka', xy: [135.76, 35.02], steps: 1, need: { chisuiLevel: 1 }, want: { cha: 2, himono: 2, tanmono: 1, kinu: 1, uma: 1 }, back: ['ougi'], sea: 'seto', say: '川舟でのぼる都。目の肥えた客が多い。' },
  hakata:   { ja: '博多', land: '国内', gives: 'nanban', xy: [130.4, 33.6], steps: 2, need: { castleTier: 2 }, want: { katana: 2, sake: 1, washi: 1, shio: 1 }, back: ['mentai', 'karamono'], sea: 'seto', say: '海のむこうに近い、古い湊町。' },
  edo:      { ja: '江戸', land: '国内', gives: 'waza', xy: [139.77, 35.6], steps: 2, need: { harborLevel: 1 }, want: { sake: 2, ezoshi: 2, zaimoku: 2, uma: 2, momen: 1, cha: 1, shio: 1 }, back: ['nishikie'], sea: 'kumano', say: 'いつも普請中の、にぎやかな町。' },
  nagasaki: { ja: '長崎', land: '国内', gives: 'nanban', xy: [129.87, 32.74], steps: 2, need: { harborLevel: 1 }, want: { himono: 2, shikki: 1, katana: 1, yakimono: 1 }, back: ['karamono', 'garasu'], sea: 'goto', say: '南蛮船が錨をおろす坂の町。' },
  sakata:   { ja: '酒田', land: '国内', gives: 'bunka', xy: [139.8, 38.92], steps: 2, need: { harborLevel: 1 }, want: { shio: 2, tanmono: 2, momen: 1, ezoshi: 1 }, back: ['benibana'], sea: 'kumano', say: '北前船の湊。紅花が咲く。' },
  matsumae: { ja: '松前', land: '国内', gives: 'akinai', xy: [140.1, 41.43], steps: 3, need: { harborLevel: 1 }, want: { kome: 2, sake: 2, momen: 2, tanmono: 1, cha: 1 }, back: ['konbu'], sea: 'kumano', say: '北の果ての湊。昆布が山と積まれる。' },
  ryukyu:   { ja: '琉球', land: '世界', gives: 'nanban', boat: 'ryukyu', xy: [127.68, 26.2], steps: 3, need: { harborLevel: 1 }, want: { katana: 2, ogi: 1, kome: 1, washi: 1, sake: 1, ezoshi: 1 }, back: ['kokuto', 'bingata'], sea: 'goto', say: '赤い城と、あおい珊瑚の海。' },
  joseon:   { ja: '朝鮮', land: '世界', gives: 'waza', boat: 'chosen', xy: [129.05, 35.1], steps: 3, need: { harborLevel: 1 }, want: { katana: 2, ogi: 1, shikki: 1, himono: 1, tanmono: 1 }, back: ['seiji', 'ninjin'], sea: 'tsushima', say: '釜山の倭館。白い器の国。' },
  ming:     { ja: '明', land: '世界', gives: 'bunka', boat: 'junk', xy: [121.6, 29.9], steps: 4, need: { harborLevel: 1 }, ship: 3, want: { katana: 2, ogi: 2, himono: 2, uma: 1, shikki: 1, byobu: 1 }, back: ['kiito', 'hakuji'], sea: 'goto', say: '寧波の湊。白い生糸が光る。' },
  luzon:    { ja: '呂宋', land: '世界', gives: 'nanban', boat: 'shuin', xy: [120.97, 14.6], steps: 5, need: { harborLevel: 2 }, power: { nanban: 40 }, ship: 3, want: { kome: 2, shikki: 2, katana: 1, kinu: 1 }, back: ['tsubo', 'kokuto'], sea: 'goto', say: '石の城壁と、南の風。' },
  siam:     { ja: 'シャム', land: '世界', gives: 'bu', boat: 'shuin', xy: [100.57, 13.7], steps: 6, need: { harborLevel: 2 }, power: { nanban: 60 }, ship: 3, want: { katana: 2, yakimono: 2, tanmono: 1, teppo: 1 }, back: ['koboku', 'samegawa'], sea: 'south', say: 'アユタヤに日本人の町がある。' },
  nanban:   { ja: '南蛮', land: '世界', gives: 'meisei', boat: 'kurofune', xy: [98.0, 8.0], steps: 8, need: { harborLevel: 2 }, power: { nanban: 90 }, ship: 4, want: { byobu: 2, shikki: 2, ogi: 2, yakimono: 1, katana: 1, kinu: 1 }, back: ['tokei', 'garasu', 'budoshu'], sea: 'south', say: 'はるか西の海のむこう。' }
};

/** Trust with a port, in five steps. It grows with every ship that comes home from there, and what a step opens stays open. at: the points it takes, of 100; the rest is what the rules read, and `does` is what the harbor page says of it */
const CASTLE_TRUST = [
  { at: 20, ja: '顔なじみ', does: 'あちらの船も、この湊に泊まる', calls: 1 },
  { at: 40, ja: '得意先', does: '持ち帰る品が、1つ増える', more: 1 },
  { at: 60, ja: '心やすい仲', does: '水先の舟がつき、海が荒れない', calm: 1 },
  { at: 80, ja: '盟友', does: '船のもうけが、2割増える', gain: 20 },
  { at: 100, ja: '兄弟の湊', does: '岸に、あちらの旗がひるがえる', flag: 1 }
], CASTLE_TRUST_POWER = 2;
/** something rare that a friend gives away, and the steps of trust that bring the first, the second and the third */
const CASTLE_PORT_GIFTS = { sakai: ['tsukumo', 'hirano'], kyoto: ['kemari'], edo: ['hokusai'], nagasaki: ['megane'], sakata: ['beni'], matsumae: ['ezo'], ryukyu: ['shinju'], joseon: ['seijiko'], ming: ['hakutaku'], luzon: ['ruson'], siam: ['kyara'], nanban: ['tokeidai', 'chikyu', 'organ'] }, CASTLE_GIFT_STEPS = [2, 4, 5];
/** what one ship home from a port so many practices away adds */
const castleTrustGain = steps => 3 + steps * 2;

const CASTLE_SHIPS = {
  kobune: { ja: '小早船', cost: 120, hold: 1, rank: 1, harbor: 0, model: 'takase', desc: '近くの湊まで。' },
  bezai:  { ja: '弁才船', cost: 340, hold: 2, rank: 2, harbor: 1, model: 'bezai_b', desc: '国内の湊と、琉球・朝鮮まで。' },
  shuin:  { ja: '朱印船', cost: 860, hold: 3, rank: 3, harbor: 1, model: 'shuin', desc: '明や呂宋、シャムまで行ける。' },
  kaibune: { ja: '南蛮造りの大船', cost: 1900, hold: 4, rank: 4, harbor: 2, model: 'kurofune', desc: '世界のどこへでも。' }
};

/** navy houses: pact level 0-3. each guards one sea, and their ships show up in the bay */
const CASTLE_CLANS = {
  murakami: { ja: '村上水軍', sea: 'seto', seaJa: '瀬戸内', head: '村上の頭領', cost: [240, 520, 980], need: { castleTier: 2 }, ship: 'sekibune', desc: '瀬戸の潮を読む海の民。堺・大坂・京・博多への船を守る。', sworn: '盟約はかたい。瀬戸の早船が、いつも先に立つ。' },
  kuki:     { ja: '九鬼水軍', sea: 'kumano', seaJa: '熊野灘から北の海', head: '九鬼の頭領', cost: [300, 620, 1150], need: { harborLevel: 1 }, ship: 'atake', desc: '鉄甲船をあやつる志摩の水軍。江戸や北国への船を守る。', sworn: '兄弟の間柄。荒れる熊野灘も、鉄甲船が連れだつ。' },
  matsuura: { ja: '松浦党', sea: 'goto', seaJa: '五島灘と東の海', head: '松浦の当主', cost: [320, 660, 1200], need: { harborLevel: 1 }, ship: 'sekibune', desc: '平戸の海の一族。長崎・琉球・明・呂宋への船を守る。', sworn: '同じ海を分けあう仲。平戸の水先が、外海の風を教える。' },
  tsushima: { ja: '対馬衆', sea: 'tsushima', seaJa: '対馬の海', head: '対馬の使い', cost: [280, 580, 1080], need: { harborLevel: 1 }, ship: 'sekibune', desc: '海峡の島の人びと。朝鮮への船を守る。', sworn: '家族のような付き合い。島の船頭が、朝鮮までの潮を読む。' }
};
const CASTLE_SEAS = { seto: { ja: '瀬戸内', rough: .16, by: ['murakami'] }, kumano: { ja: '熊野灘', rough: .24, by: ['kuki'] }, goto: { ja: '五島灘', rough: .28, by: ['matsuura'] }, tsushima: { ja: '対馬の海', rough: .24, by: ['tsushima'] }, south: { ja: '南の海', rough: .34, by: ['matsuura', 'kuki'] } };

/** rare things that stay in the storehouse. each adds one percent to every practice */
const CASTLE_TREASURES = {
  tsukumo: ['九十九の茄子茶入', '堺の茶人がゆずってくれた小さな茶入。'], hirano: ['平野の釜', '湯のわく音が松風に似る。'], kemari: ['公家の鞠', '京からの礼の品。'], nishiki: ['錦の御旗袋', '村上の頭領が、友のしるしにとくれた。'], tekko: ['鉄甲船のひな型', '九鬼の船大工が彫った一尺の船。'], hirado: ['平戸の南蛮絵', '黒船の来た日を描いた一枚。'], tsushimaya: ['対馬の海図', '潮の道が細い筆で記されている。'],
  seijiko: ['青磁の香炉', '雨あがりの空の色。'], hakutaku: ['白沢の図', '明の絵師が描いた、話を好む獣。'], ruson: ['真壺「千歳」', '呂宋から来た大きな壺。茶人が息をのんだ。'], kyara: ['伽羅「初音」', 'ひとかけらで部屋が静まる香木。'], shinju: ['琉球の真珠', '那覇の王府からの贈り物。'], tokeidai: ['南蛮の置時計', '刻を打つたび、子どもが集まってくる。'], chikyu: ['地球儀', '世界は丸いのだと、宣教師は笑った。'], megane: ['遠眼鏡', '沖の船の帆の紋まで見える。'], organ: ['小さなオルガン', '天主堂から、ときおり聞こえてくる。'],
  ezo: ['蝦夷錦', '北の海をわたってきた、龍の織物。'], beni: ['最上の紅', '紅花千輪で、ほんのひと匙。'], hokusai: ['大波の絵', '江戸の絵師が、この湊を見て描いた。'], biwa: ['琵琶「小夜」', '旅の法師が、語りの礼に置いていった。'], sumi: ['南都の古墨', '寺の住職が、字を習う子らへと。'], tatara: ['名刀「語り丸」', '鍛冶町の親方が、あなたのために打った。'], tane: ['千年杉の種', '山の古老がくれた。まだ、誰も育てたことがない。'], fumi: ['城下の寄せ書き', '町じゅうの人が、ひと言ずつ書いた帳面。']
};

const CASTLE_SEASONS = ['春', '夏', '秋', '冬'];
const CASTLE_MONTHS = ['睦月', '如月', '弥生', '卯月', '皐月', '水無月', '文月', '葉月', '長月', '神無月', '霜月', '師走'];
/** the twelve steps of a town year start in spring */
const CASTLE_MONTH_OF_STAGE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];
const CASTLE_RANKS = [[0, '浜の小さな砦'], [420, '城下のめばえ'], [800, '石垣の城下'], [1200, 'にぎわう城下'], [2600, '名の知れた城下'], [4600, '海の見える大城下'], [7200, '天下に聞こえた城下'], [10500, '天下一の城下']];

// ==================== STATE ====================
function castleInt(v, lo, hi, d = 0) { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; }

function createDefaultCastleTownState(stories, masteryMap, vrList) {
  const list = Array.isArray(stories) ? stories : [], m = masteryMap && typeof masteryMap === 'object' ? masteryMap : {}, storyXp = {};
  let past = Array.isArray(vrList) ? vrList.length * 2 : 0;
  for (const s of list) {
    if (!s || !s.id) continue;
    const h = Array.isArray(s.practiceHistory) ? s.practiceHistory.length : 0, lv = Number(m[s.id]) || 0;
    if (h || lv) storyXp[s.id] = lv * 60 + h * 80;
    past += h + (lv ? 1 : 0);
  }
  past = Math.min(24, past);
  const koku = CASTLE_STARTER_GRANT + past * 30, now = Date.now();
  return {
    v: CASTLE_STATE_VERSION, koku, totalEarned: koku, totalSpent: 0, growth: 58 + past * 7, trail: Array.from({ length: past + 1 }, (_, i) => 58 + i * 7), totalPractices: past, steps: past,
    castleTier: 1, ninomaruLevel: 0, sannomaruLevel: 0, sogamaeLevel: 0, harborLevel: 0, chisuiLevel: 0, yashiroLevel: 0, umiLevel: 0, daitoLevel: 0, worksAt: {}, hono: [],
    plots: { P01: { type: 'rakuichi', level: 1, builtAt: now, at: [0] }, P10: { type: 'ta', level: 1, builtAt: now, at: [0] } },
    ships: [{ id: 'f1', type: 'kobune', name: '初風' }], voyages: [], deals: { at: 0, of: {} }, voyageCount: 0, bonds: {}, pacts: {}, stock: {}, treasures: {}, boons: {}, kept: {}, health: {}, visitor: null, nextVisit: past + 1, met: {}, wish: null,
    festivalCount: 0, festivalUntil: 0, milestone: 0, news: [], chronicle: [], seen: null, dailyRehearseMap: {}, storyXp, lastStoryStep: {}, best: {}, famed: {},
    folk: {}, asked: null, honban: null, bag: {}, robes: {}, me: { f: 'tono', robe: 'ai' }, horse: null, fuda: CASTLE_FUDA.start, dogu: {}, tanomi: {}, oi: '', off: {}, hana: -1, toi: {}, answers: 0, tachi: {}, yo: null, michi: {}, michiTo: {}, chaya: {},
    practiceStreakDays: 0, lastPracticeDay: '', lighting: 'auto', lang: 'ja', soundOn: true, volume: .7, musicVol: .7, townVol: .7, introDone: false, recentLog: [], updatedAt: now
  };
}

/** The people one knows, when there are too many to keep: the fifty one knows best, and of the others those one met last */
function castleFolkKept(folk) { const num = v => Number(v) || 0, L = Object.entries(folk).sort((a, b) => num((b[1] || {}).b) - num((a[1] || {}).b)); return [...L.slice(0, 50), ...L.slice(50).sort((a, b) => num((b[1] || {}).t) - num((a[1] || {}).t)).slice(0, 30)]; }
function sanitizeCastleTownState(raw) {
  const c = typeof stripProtoKeys === 'function' ? stripProtoKeys(raw) : raw;
  if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
  const int = castleInt, obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), arr = v => (Array.isArray(v) ? v : []), str = (v, n) => String(v == null ? '' : v).slice(0, n), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const old = Number(c.v) !== CASTLE_STATE_VERSION, now = Date.now();
  const plots = {}; let levels = 0;
  for (const [id, b] of Object.entries(obj(c.plots))) {
    if (!has(CASTLE_PLOTS, id) || !b || !has(CASTLE_BUILDINGS, b.type)) continue;
    const level = int(b.level, 1, 3, 1); levels += level;
    plots[id] = { type: b.type, level, builtAt: Number.isFinite(Number(b.builtAt)) ? Number(b.builtAt) : now, at: arr(b.at).slice(0, 3).map(n => int(n, 0, 999999)) }; if (Number.isFinite(b.paid)) plots[id].paid = int(b.paid, 0, castleFullPrice(b.type, level));
  }
  const out = { v: CASTLE_STATE_VERSION };
  out.koku = int(c.koku, 0, 9999999); out.totalEarned = Math.max(out.koku, int(c.totalEarned, 0, 99999999, out.koku)); out.totalSpent = out.totalEarned - out.koku;
  out.totalPractices = int(c.totalPractices, 0, 999999); out.steps = int(c.steps, 0, 999999, out.totalPractices);
  out.growth = old ? 58 + out.totalPractices * 7 + levels * 4 : int(c.growth, 0, 99999, 58);
  out.trail = arr(c.trail).slice(0, 1200).map(n => int(n, 0, 99999, 58)); if (!out.trail.length) out.trail = Array.from({ length: Math.min(1200, out.steps + 1) }, (_, i) => Math.round(58 + (out.growth - 58) * i / Math.max(1, out.steps)));
  for (const [k, w] of Object.entries(CASTLE_WORKS)) out[k] = int(c[k], w.base, w.base + w.steps.length, w.base);
  out.worksAt = {}; for (const [k, v] of Object.entries(obj(c.worksAt))) if (has(CASTLE_WORKS, k)) out.worksAt[k] = arr(v).slice(0, 4).map(n => int(n, 0, 999999));
  out.hono = arr(c.hono).filter(h => Array.isArray(h) && int(h[0], 0, 999999)).slice(-CASTLE_GATES.max).map(h => [int(h[0], 1, 999999, 1), str(h[1], 64), int(h[2], 0, 99999999)]);
  out.plots = plots;
  out.ships = arr(c.ships).filter(s => s && has(CASTLE_SHIPS, s.type)).slice(0, 6).map((s, i) => ({ id: str(s.id || 'f' + (i + 1), 12), type: s.type, name: str(s.name, 12) }));
  if (!out.ships.length) out.ships = [{ id: 'f1', type: 'kobune', name: '初風' }];
  const shipIds = new Set(out.ships.map(s => s.id));
  out.voyages = arr(c.voyages).filter(v => v && has(CASTLE_PORTS, v.port) && shipIds.has(v.ship)).slice(0, 6).map(v => ({ id: str(v.id, 16), ship: str(v.ship, 12), port: v.port, goods: arr(v.goods).filter(g => has(CASTLE_GOODS, g)).slice(0, 4), guard: has(CASTLE_CLANS, v.guard) ? v.guard : '', left: int(v.left, 0, 20), total: int(v.total, 1, 20, 1), event: ['calm', 'fair', 'storm', 'pirate'].includes(v.event) ? v.event : 'calm', late: v.late ? 1 : 0, est: int(v.est, 0, 99999), seed: int(v.seed, 0, 999999), log: arr(v.log).slice(-6).map(x => str(x, 80)) }));
  out.voyageCount = int(c.voyageCount, 0, 999999);
  { const D = obj(c.deals); out.deals = { at: int(D.at, 0, 9e15), of: {} }; for (const [s, p] of D.of ? Object.entries(obj(D.of)) : out.voyages.map(v => [v.ship, v.port])) if (shipIds.has(s) && has(CASTLE_PORTS, p) && !Object.values(out.deals.of).includes(p)) out.deals.of[s] = p; }   // before there were contracts a ship was sent out by hand: the one that is at sea goes on between the two
  out.bonds = {}; for (const [k, v] of Object.entries(obj(c.bonds))) if (has(CASTLE_PORTS, k)) out.bonds[k] = int(v, 0, 100);
  out.pacts = {}; for (const [k, v] of Object.entries(obj(old ? c.suigunPacts : c.pacts))) if (has(CASTLE_CLANS, k)) out.pacts[k] = int(v === true ? 1 : v, 0, 3);
  if (old) for (const [k, v] of Object.entries(obj(c.connectedCities))) if (v && has(CASTLE_PORTS, k)) out.bonds[k] = 20;
  out.stock = {}; for (const [k, v] of Object.entries(obj(c.stock))) if (has(CASTLE_IMPORTS, k)) out.stock[k] = int(v, 0, 999);
  out.treasures = {}; for (const [k, v] of Object.entries(obj(c.treasures))) if (has(CASTLE_TREASURES, k) && v) out.treasures[k] = int(v, 0, 999999, 1) || 1;
  out.boons = {}; for (const [k, v] of Object.entries(obj(c.boons))) if (has(CASTLE_POWERS, k) && int(v, 0, 999)) out.boons[k] = int(v, 0, 999);
  const vis = obj(c.visitor); out.visitor = vis.id ? { id: str(vis.id, 24), step: int(vis.step, 0, 999999), storyId: str(vis.storyId, 64), why: str(vis.why, 64) } : null;
  out.nextVisit = int(c.nextVisit, 0, 999999, out.steps + 1);
  out.met = {}; for (const [k, v] of Object.entries(obj(c.met)).slice(0, 80)) out.met[str(k, 24)] = int(v, 0, 999999, 1);
  const w = obj(c.wish); out.wish = w.storyId ? { storyId: str(w.storyId, 64), from: str(w.from, 24), step: int(w.step, 0, 999999), why: str(w.why, 64), reward: int(w.reward, 0, 9999), treasure: has(CASTLE_TREASURES, w.treasure) ? w.treasure : '' } : null;
  out.festivalCount = int(c.festivalCount, 0, 9999); out.festivalUntil = int(c.festivalUntil, 0, 999999); out.milestone = int(c.milestone, 0, 99);
  out.news = arr(c.news).slice(-24).map(n => ({ k: str(n && n.k, 16), id: str(n && n.id, 24), n: int(n && n.n, 0, 999999), a: int(n && n.a, -99999, 99999), t: str(n && n.t, 90) }));
  out.chronicle = castleFade(arr(c.chronicle).map(e => ({ n: int(e && e.n, 0, 999999), ts: Number(e && e.ts) || now, k: str(e && e.k, 16), t: str(e && e.t, 90) })));
  const s = obj(c.seen); out.seen = Number.isFinite(Number(s.growth)) ? { growth: int(s.growth, 0, 99999), steps: int(s.steps, 0, 999999), pop: int(s.pop, 0, 999999), houses: int(s.houses, 0, 99999) } : null;
  const day = {}; for (const [k, v] of Object.entries(obj(c.dailyRehearseMap))) if (k.length <= 70 && typeof v === 'string') day[k] = v.slice(0, 16);
  out.dailyRehearseMap = day;
  out.storyXp = {}; for (const [k, v] of Object.entries(obj(c.storyXp))) if (k.length <= 64 && Number(v) > 0) out.storyXp[k] = int(v, 0, 999999);
  out.lastStoryStep = {}; for (const [k, v] of Object.entries(obj(c.lastStoryStep))) if (k.length <= 64) out.lastStoryStep[k] = int(v, 0, 999999);
  out.famed = {}; for (const [k, v] of Object.entries(obj(c.famed))) if (has(CASTLE_MEISHO, k)) out.famed[k] = int(v, 0, 999999);
  out.best = {}; for (const [k, v] of Object.entries(obj(c.best))) if (k.length <= 64) out.best[k] = int(v, 0, 100);
  out.health = {}; for (const [k, v] of Object.entries(obj(c.health)).slice(-400)) if (k.length <= 67) out.health[k] = int(v, 0, 100);
  const word = k => /^[a-z]{1,16}$/.test(k), tenth = v => Math.round(Math.max(0, Math.min(5, Number(v) || 0)) * 10) / 10, me = obj(c.me), h = obj(c.horse), q = obj(c.asked);
  out.folk = {}; for (const [k, v] of castleFolkKept(obj(c.folk))) { const f = obj(v); if (/^[@a-z0-9_]{1,24}$/.test(k)) { out.folk[k] = { b: tenth(f.b), n: int(f.n, 0, 9999), at: int(f.at, -1, 999999, -1), t: Number.isFinite(Number(f.t)) ? Number(f.t) : 0, name: str(f.name, 24) }; if (f.g !== undefined) out.folk[k].g = int(f.g, 0, 999999); } }
  out.asked = q.id ? { id: str(q.id, 24), name: str(q.name, 24), m: str(q.m, 16), trade: str(q.trade, 16), role: str(q.role, 12), k: str(q.k, 40), u: Math.max(-12, Math.min(12, Number(q.u) || 0)), top: q.top ? 1 : 0, x: Math.max(-2000, Math.min(2000, Number(q.x) || 0)), z: Math.max(-2000, Math.min(2000, Number(q.z) || 0)), yaw: int(q.yaw, -99999, 99999), story: str(q.story, 64), at: int(q.at, 0, 999999), done: q.done ? 1 : 0, t: Number.isFinite(Number(q.t)) ? Number(q.t) : 0 } : null;
  { const a = obj(c.honban), d = int(a.d, 0, 99999999, 0), m = Math.floor(d / 100) % 100, day = d % 100; out.honban = Number(a.t) > 0 ? { d: d > 20000000 && m > 0 && m < 13 && day > 0 && day < 32 ? d : 0, t: Number(a.t) } : null; }
  out.bag = {}; for (const [k, v] of Object.entries(obj(c.bag))) if (word(k) && int(v, 0, 9)) out.bag[k] = int(v, 0, 9);
  out.robes = {}; for (const [k, v] of Object.entries(obj(c.robes))) if (word(k) && v) out.robes[k] = 1;
  out.me = { f: me.f === 'hime' ? 'hime' : 'tono', robe: word(str(me.robe, 16)) ? str(me.robe, 16) : 'ai' }; out.horse = h.name ? { name: str(h.name, 12), coat: int(h.coat, 0, 4), born: int(h.born, 0, 999999) } : null; out.fuda = int(c.fuda, 0, CASTLE_FUDA.max, CASTLE_FUDA.start);
  out.dogu = {}; for (const [k, v] of Object.entries(obj(c.dogu))) if (has(CASTLE_DOGU, k) && int(v, 0, CASTLE_DOGU[k].from.length)) out.dogu[k] = int(v, 0, CASTLE_DOGU[k].from.length);
  out.tanomi = {}; for (const [k, v] of Object.entries(obj(c.tanomi))) { const t = obj(v), n = out.dogu[k] || 0; if (has(CASTLE_DOGU, k) && t.story && int(t.n, 0, 9) === n && n < CASTLE_DOGU[k].from.length) out.tanomi[k] = { n, story: str(t.story, 64), ask: str(t.ask, 64), done: t.done ? 1 : 0 }; }
  out.oi = has(CASTLE_DOGU, c.oi) ? c.oi : ''; out.off = {}; for (const [k, v] of Object.entries(obj(c.off))) if (has(CASTLE_DOGU, k) && v) out.off[k] = 1; out.hana = int(c.hana, -1, 999999, -1);
  out.answers = int(c.answers, 0, 999999); out.toi = {}; for (const [k, v] of Object.entries(obj(c.toi)).slice(-4000)) { const n = int(v, 0, 9999999); if (n > 9 && k.length <= 80) out.toi[k] = n - Math.max(0, n % 10 - 5); }
  out.tachi = {}; for (const [k, v] of Object.entries(obj(c.tachi))) if (has(CASTLE_YOKAI, k) && int(v, 0, 99)) out.tachi[k] = int(v, 0, 99); { const y = obj(c.yo); out.yo = has(CASTLE_YOKAI, y.k) ? { k: y.k, story: str(y.story, 64), ask: str(y.ask, 64), kazu: str(y.kazu, 64), t: Number.isFinite(Number(y.t)) ? Number(y.t) : 0 } : null; }
  for (const [k, most] of [['michiTo', 9999], ['chaya', CASTLE_TABI.roof.length]]) { out[k] = {}; for (const [q, v] of Object.entries(obj(c[k]))) if (has(CASTLE_YOKAI, q) && int(v, 0, most)) out[k][q] = int(v, 0, most); } out.michi = castleMichiClean(obj(c.michi), out.michiTo, { int, str, obj, has });
  out.practiceStreakDays = int(c.practiceStreakDays, 0, 9999); out.lastPracticeDay = str(c.lastPracticeDay, 16);
  out.lighting = ['auto', 'morning', 'day', 'golden', 'dusk', 'night'].includes(c.lighting) ? c.lighting : 'auto'; out.lang = ['ja', 'both', 'en'].includes(c.lang) ? c.lang : 'ja';
  out.soundOn = c.soundOn !== false; for (const k of ['volume', 'musicVol', 'townVol']) out[k] = Number.isFinite(Number(c[k])) && c[k] !== null ? Math.max(0, Math.min(1, Number(c[k]))) : .7; out.introDone = Boolean(c.introDone) || old;
  out.recentLog = arr(c.recentLog).filter(x => x && typeof x === 'object').slice(0, 12).map(x => ({ ts: Number(x.ts) || now, label: str(x.label, 120), delta: int(x.delta, -99999, 99999) }));
  out.updatedAt = Number.isFinite(Number(c.updatedAt)) && c.updatedAt ? Number(c.updatedAt) : now;
  if (c.kept && typeof c.kept === 'object') { out.kept = {}; for (const [k, v] of Object.entries(obj(c.kept))) if (has(CASTLE_WORKS, k) || has(CASTLE_PORTS, k)) out.kept[k] = int(v, 0, 9); } else out.kept = castleKept(out);
  const book = old ? null : castleCleanLedger(c.ledger); if (book) out.ledger = book;
  if (!old) for (const k of Object.keys(c)) if (!(k in out) && k !== 'ledger') out[k] = c[k]; // written by a later version: carried along, so that a page still open on this one cannot erase it
  return out;
}

// ==================== TWO DEVICES, TWO TABS ====================
/** Everything that is counted. The town keeps a ledger of it, with a page for each device that only this device writes: what it has added (steps, stock.kiito) and what it has taken away (-stock.kiito). These numbers only ever rise. So two ledgers become one by taking the higher of each, however often and in whatever order they meet, and nothing is lost or counted twice. The page `old` holds what the town had when its ledger was opened, and what pages on a version without ledgers have done since */
const CASTLE_SUMS = ['totalEarned', 'totalSpent', 'totalPractices', 'steps', 'growth', 'voyageCount', 'festivalCount', 'answers'], CASTLE_HEAPS = ['stock', 'boons', 'bonds', 'storyXp', 'tachi'];
/** never lower than before. A town in which one of them is higher has gone on */
const CASTLE_ONWARD = ['totalEarned', 'totalPractices', 'steps', 'voyageCount'];
/** not counted, and only ever better: of two the best stands */
const CASTLE_GROWS = ['pacts', 'treasures', 'kept', 'met', 'lastStoryStep', 'best', 'famed', 'health', 'dogu', 'toi', 'michiTo', 'chaya'];
const castleHigher = (a, b) => { const o = Object.assign({}, a); for (const [k, v] of Object.entries(b || {})) o[k] = Math.max(o[k] || 0, v); return o; };

/** what a town counts, by flat names */
function castleCounts(t) {
  const n = v => castleInt(v, 0, 99999999), o = {}; for (const k of CASTLE_SUMS) o[k] = n(t[k]); o.totalEarned = Math.max(o.totalEarned, n(t.koku)); o.totalSpent = o.totalEarned - n(t.koku);
  for (const h of CASTLE_HEAPS) for (const [k, v] of Object.entries(t[h] || {})) o[h + '.' + k] = n(v); return o;
}
const CASTLE_MOST = { bonds: 100, stock: 999, boons: 999, tachi: 99 };
/** what the pages of a ledger come to, within the bounds a town has */
function castleTally(L) {
  const o = {}; for (const page of Object.values(L.by)) for (const [k, v] of Object.entries(page)) { const less = k[0] === '-', q = less ? k.slice(1) : k; o[q] = (o[q] || 0) + (less ? -v : v); }
  for (const k of Object.keys(o)) o[k] = Math.max(0, Math.min(CASTLE_MOST[k.split('.')[0]] || 99999999, o[k])); return o;
}
/** the counts go back into the town. more: what has been done here and is on no page yet */
function castleLay(t, sum, more = {}) {
  const all = {}; for (const k of Object.keys(Object.assign({}, sum, more))) all[k] = Math.max(0, (sum[k] || 0) + (more[k] || 0)); for (const k of CASTLE_SUMS) t[k] = all[k] || 0; t.koku = Math.max(0, t.totalEarned - t.totalSpent);
  for (const h of CASTLE_HEAPS) t[h] = {}; for (const [k, v] of Object.entries(all)) { const i = k.indexOf('.'); if (i > 0 && v) t[k.slice(0, i)][k.slice(i + 1)] = v; }
}
/** how far one set of counts is from another */
const castleWay = (to, from) => { const o = {}; for (const k of Object.keys(Object.assign({}, to, from))) if ((to[k] || 0) !== (from[k] || 0)) o[k] = (to[k] || 0) - (from[k] || 0); return o; }, castleSome = o => Object.keys(o).length > 0;
const castlePen = (page, k, d) => { if (d) { const q = d < 0 ? '-' + k : k; page[q] = (page[q] || 0) + Math.abs(d); } };
const castleLedger = t => { if (t.ledger) return t.ledger; const old = {}; for (const [k, v] of Object.entries(castleCounts(t))) castlePen(old, k, v); return { id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7), by: { old } }; };
/** a ledger off the line or out of a file */
function castleCleanLedger(raw) {
  const is = v => Boolean(v) && typeof v === 'object' && !Array.isArray(v), out = { id: '', by: { old: {} } }; if (!is(raw) || !is(raw.by) || !/^[\w-]{1,40}$/.test(raw.id)) return null; out.id = raw.id;
  for (const [p, page] of Object.entries(raw.by)) if (p.length <= 90 && is(page)) { out.by[p] = {}; for (const [k, v] of Object.entries(page)) { const m = /^-?(\w+)(\..+)?$/.exec(k); if (m && k.length <= 90 && (m[2] ? CASTLE_HEAPS : CASTLE_SUMS).includes(m[1]) && castleInt(v, 0, 99999999)) out.by[p][k] = castleInt(v, 0, 99999999); } } return out;
}
/** enters what has been done here since the last time on the page of this device. It is called whenever the town is saved (js/02) */
function castleSign(t, device) {
  const L = t.ledger = castleLedger(t), way = castleWay(castleCounts(t), castleTally(L)), me = device + '.' + L.id; if (castleSome(way)) { const page = L.by[me] = Object.assign({}, L.by[me]); for (const [k, d] of Object.entries(way)) castlePen(page, k, d); } return t;
}
const castleBothPages = (a, b) => Object.fromEntries([...new Set(Object.keys(a).concat(Object.keys(b)))].map(p => [p, castleHigher(a[p] || {}, b[p])]));
/** does a hold anything that b has not heard of? */
const castleAbove = (a, b) => Object.entries(a.by).some(([p, page]) => Object.entries(page).some(([k, v]) => v > ((b.by[p] || {})[k] || 0)));
/** Two towns, one ledger. raw: the other town as it came. mark: what the town in the cloud counted when this device last heard of it. mine, theirs: which of them has gone on */
function castleJoin(here, there, raw, mark) {
  const H = castleLedger(here), T = there.ledger, had = castleTally(H), sent = castleCounts(there), more = castleWay(castleCounts(here), had), above = (a, b) => CASTLE_ONWARD.some(k => (a[k] || 0) > (b[k] || 0)); let L;
  if (T && T.id === H.id) L = { id: T.id, by: castleBothPages(H.by, T.by) };
  else if (T) { // opened on two devices apart: the one that came stands. Everything written here is added to it, and what was here before counts where it is more
    const { old, ...own } = H.by, was = castleTally({ by: { old } }), theirs = castleTally(T); L = { id: T.id, by: castleBothPages(T.by, own) }; if (above(was, theirs)) for (const [k, v] of Object.entries(was)) castlePen(L.by.old, k, Math.max(0, v - (theirs[k] || 0)));
  } else { // from a page that knows no ledger: what it has done is the way from the mark to where it stands now
    const from = mark && CASTLE_ONWARD.every(k => sent[k] >= (mark[k] || 0)) ? mark : null; L = { id: H.id, by: castleBothPages(H.by, {}) };
    for (const k of Object.keys(Object.assign({}, sent, from))) if (!k.includes('.') || raw && raw[k.split('.')[0]]) castlePen(L.by.old, k, from ? (sent[k] || 0) - (from[k] || 0) : Math.max(0, (sent[k] || 0) - (had[k] || 0)));
  }
  const sum = castleTally(L); return { L, more, mine: castleSome(more) || (T ? castleAbove(L, T) : castleSome(castleWay(sum, sent))), theirs: T && T.id === H.id ? castleAbove(L, H) : castleSome(castleWay(sum, had)) };
}
/** More spent than earned: the same gold went out on two devices. The debt is struck off, on a page that comes out alike wherever it is reckoned */
function castleForgive(L) { const t = castleTally(L), debt = (t.totalSpent || 0) - (t.totalEarned || 0); if (debt > 0) castlePen(L.by['back.debt'] = Object.assign({}, L.by['back.debt']), 'totalSpent', -debt); }

/** A page on an older version sends the town without what it has never heard of. There the word of the other side stands */
function castleFill(raw, other) {
  const is = t => Boolean(t) && typeof t === 'object' && !Array.isArray(t) && Number(t.v) === CASTLE_STATE_VERSION; if (!is(raw) || !is(other)) return raw;
  const out = Object.assign({}, other, raw), Q = other.plots || {}; for (const k of ['kept', 'ledger']) if (!raw[k]) delete out[k]; // what was open before the powers came is worked out from the town that knows nothing of them, and a ledger belongs to the town it was written in
  out.plots = Object.fromEntries(Object.entries(raw.plots || {}).map(([id, b]) => { const q = Q[id], same = b && q && b.type === q.type && b.level === q.level && b.paid === undefined && q.paid !== undefined; return [id, same ? Object.assign({}, b, { paid: q.paid }) : b]; })); return out;
}
/** a promise that `from` knows and `out` does not, or knows less far. One that has been settled is dropped when the town is read again */
function castlePromises(out, from) { for (const [k, t] of Object.entries(from.tanomi)) { const o = out.tanomi[k]; if (!o || t.n > o.n || t.n === o.n && t.done > o.done) out.tanomi[k] = Object.assign({}, t); } }

/** Both devices have gone on. `out` is the town that has told more stories. It takes in what the other one has built, bought, met and sent to sea, under numbers that follow its own. What was paid for twice is given back, on a page named after the thing, so that it is given back only once */
function castleBlend(out, back, L) {
  const sum = castleTally(L), on = k => (sum[k] || 0) - out[k], legs = on('steps'), sailed = back.voyageCount - on('voyageCount'), told = back.totalPractices - on('totalPractices'), told0 = out.totalPractices, copy = v => JSON.parse(JSON.stringify(v)), repay = (what, page) => { L.by['back.' + what] = page; };
  for (const [id, b] of Object.entries(back.plots)) {
    const a = out.plots[id]; if (!a) { out.plots[id] = copy(b); continue; } const wins = a.type === b.type && a.level !== b.level ? b.level > a.level : b.builtAt > a.builtAt, lost = wins ? a : b; if (a.builtAt !== b.builtAt) repay(id + '.' + lost.builtAt, { '-totalSpent': castleSunk(lost) }); if (wins) out.plots[id] = copy(b);
  }
  for (const [k, w] of Object.entries(CASTLE_WORKS)) { const A = out.worksAt[k] || [], B = back.worksAt[k] || []; w.steps.forEach((s, i) => { if (A[i] !== undefined && B[i] !== undefined && A[i] !== B[i]) repay(k + '.' + i, { '-totalSpent': s.cost }); }); if (back[k] > out[k]) { out[k] = back[k]; if (back.worksAt[k]) out.worksAt[k] = B.slice(); } }
  const sails = {}; for (const s of back.ships) { if (out.ships.some(q => q.id === s.id && q.type === s.type && q.name === s.name)) sails[s.id] = s.id; else if (out.ships.length < 6) { let id = s.id, i = 1; while (out.ships.some(q => q.id === id)) id = 'f' + i++; sails[s.id] = id; out.ships.push(Object.assign({}, s, { id })); } }
  back.deals.of = Object.fromEntries(Object.entries(back.deals.of).filter(([s]) => sails[s]).map(([s, p]) => [sails[s], p]));
  for (const v of out.voyages) v.left = Math.max(1, v.left - legs); // the stories told over there have carried these ships as well
  for (const v of back.voyages) { const n = Number(v.id.slice(1)) - sailed, ship = sails[v.ship]; if (!(n > 0)) continue; if (ship && !out.voyages.some(q => q.ship === ship || q.port === v.port)) out.voyages.push(Object.assign(copy(v), { id: 'v' + (out.voyageCount + n), ship, left: Math.max(1, v.left - (sum.steps - back.steps)) })); else repay(v.port + '.' + v.seed, { totalEarned: v.est }); } // its ship or its port is taken here: it is paid at once
  for (const k of ['festivalUntil', 'milestone', 'nextVisit', 'practiceStreakDays', 'updatedAt']) out[k] = Math.max(out[k], back[k]); out.lastPracticeDay = out.lastPracticeDay > back.lastPracticeDay ? out.lastPracticeDay : back.lastPracticeDay; out.introDone = out.introDone || back.introDone;
  for (const [k, f] of Object.entries(back.folk)) { const g = out.folk[k]; if (!g || f.b > g.b || f.b === g.b && f.t > g.t) out.folk[k] = Object.assign({}, f); } out.robes = Object.assign({}, back.robes, out.robes); out.horse = out.horse || back.horse; for (const k in back.bag) out.bag[k] = Math.max(out.bag[k] || 0, back.bag[k]);
  for (const [k, v] of Object.entries(back.dailyRehearseMap)) if (!(out.dailyRehearseMap[k] >= v)) out.dailyRehearseMap[k] = v;
  const keep = (a, b, n, key, cmp) => { const s = new Set(), o = []; for (const e of a.concat(b)) { const q = key(e); if (!s.has(q)) { s.add(q); o.push(e); } } return o.sort(cmp).slice(-n); };
  out.chronicle = castleFade(keep(out.chronicle, back.chronicle, 9999, e => e.n + e.t, (a, b) => a.n - b.n || a.ts - b.ts)); out.news = keep(out.news, back.news, 24, JSON.stringify, (a, b) => a.n - b.n); out.recentLog = keep(out.recentLog, back.recentLog, 12, e => e.ts + e.label, (a, b) => a.ts - b.ts).reverse();
  out.hono = keep(out.hono, back.hono.map(h => h[0] > told ? [h[0] - told + told0, h[1], h[2]] : h), CASTLE_GATES.max, h => h[0], (a, b) => a[0] - b[0]);
}
/** One town of two: never lose a building, a bond or gold earned. When only one of them has gone on, that one stands as it is, so what was cleared away there stays away. heard: the second one has just arrived, and stands when neither has */
function mergeCastleTownStates(locRaw, remRaw, mark = null, heard = false) {
  const loc = sanitizeCastleTownState(castleFill(locRaw, remRaw)), rem = sanitizeCastleTownState(castleFill(remRaw, locRaw)); if (!loc || !rem) return loc || rem || null;
  const { L, more, mine, theirs } = castleJoin(loc, rem, remRaw, mark), later = rem.updatedAt > loc.updatedAt, ahead = mine && theirs ? (rem.steps === loc.steps ? later : rem.steps > loc.steps) : theirs || !mine && (heard || later), lead = ahead ? rem : loc, back = ahead ? loc : rem, out = JSON.parse(JSON.stringify(lead));
  if (mine && theirs) castleBlend(out, back, L); castleForgive(L); castleLay(out, castleTally(L), more); out.ledger = L; for (let i = out.trail.length; i <= Math.min(1199, out.steps); i++) out.trail[i] = out.growth;
  for (const k of CASTLE_GROWS) out[k] = castleHigher(out[k], back[k]); castlePromises(out, back); if (castleHonbanAt(back) > castleHonbanAt(out)) out.honban = Object.assign({}, back.honban); if (back.deals.at > out.deals.at) out.deals = { at: back.deals.at, of: Object.assign({}, back.deals.of) }; out.michi = castleMichiLater(out.michi, back.michi); return sanitizeCastleTownState(out);
}

/** The town as the cloud or another tab sends it. A sender who has not heard of the last practices here is joined, not believed. exact: the owner has asked for that very copy. more: this device knows something the sender does not, so it has to be sent on */
function castleReceive(raw, here, { mark = null, exact = false } = {}) {
  const sent = sanitizeCastleTownState(castleFill(raw, here)); if (!sent || !here || exact) return { town: sent || here || null, more: false };
  const town = mergeCastleTownStates(here, raw, mark, true);
  return { town, more: !sent.ledger || castleAbove(town.ledger, sent.ledger) || castleSome(castleWay(castleCounts(town), castleTally(town.ledger))) || Object.keys(here).some(k => !(k in raw)) || CASTLE_GROWS.some(k => Object.entries(town[k]).some(([q, v]) => v > ((raw[k] || {})[q] || 0))) || Object.keys(town.tanomi).some(k => !(raw.tanomi || {})[k]) || castleMichiAhead(town.michi, raw.michi) || castleHonbanAt(town) > castleHonbanAt(raw) || town.deals.at > ((raw.deals || {}).at || 0) };
}
/** The town of this page from now on. It stays the same object: a scene that is waiting for its next line goes on writing into it */
function castleAdopt(town) {
  const t = state.castleTown; if (t && town && t !== town) { for (const k of Object.keys(t)) if (!(k in town)) delete t[k]; Object.assign(t, town); } else state.castleTown = town;
  if (state.castleTown) state.castleTown.ledger = castleLedger(state.castleTown); return state.castleTown;
}

function ensureCastleTownState() {
  if (!state.castleTown || typeof state.castleTown !== 'object') { state.castleTown = null; castleAdopt(createDefaultCastleTownState(state.stories, state.mastery, typeof vrHistory !== 'undefined' ? vrHistory : [])); }
  else if (state.castleTown.v !== CASTLE_STATE_VERSION) state.castleTown = sanitizeCastleTownState(state.castleTown);
  return state.castleTown;
}

// ==================== READING THE TOWN ====================
function castleRand(seed) { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function castleDayKey(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function castleCalendar(ct) { const stage = ct.steps % 12; return { stage, season: Math.floor(stage / 3), month: CASTLE_MONTHS[CASTLE_MONTH_OF_STAGE[stage]], year: 1 + Math.floor(ct.steps / 12) }; }
function castlePlotOpen(id, ct) { const z = id[0]; if (!CASTLE_PLOTS[id]) return false; return z === 'P' ? true : z === 'N' ? ct.ninomaruLevel > 0 : z === 'S' ? ct.sannomaruLevel > 0 : z === 'G' ? ct.sogamaeLevel > (id > 'G16' ? 1 : 0) : ct.harborLevel > (id > 'H10' ? 1 : 0); }
function castleFits(id, type) { return CASTLE_ZONES[CASTLE_PLOTS[id][0]].fit.indexOf(type); }

/** the points a building gives where it stands: a quarter more on land that suits it well */
function castlePowerAt(id, type, lv) { const f = castleFits(id, type), o = {}; for (const [k, L] of Object.entries(CASTLE_BUILDINGS[type].power)) o[k] = f >= 0 && f < 3 ? Math.ceil(L[lv - 1] * 1.25) : L[lv - 1]; return o; }
/** where the points of a town come from: [what, points by power] */
function castlePowerParts(ct, meisho = castleMeisho(ct)) {
  const S = {}, add = (what, k, n) => { if (n) { const o = S[what] ||= {}; o[k] = (o[k] || 0) + n; } };
  for (const [id, b] of Object.entries(ct.plots)) if (CASTLE_BUILDINGS[b.type] && castlePlotOpen(id, ct)) for (const [k, n] of Object.entries(castlePowerAt(id, b.type, b.level))) add('施設', k, n);
  for (const q of Object.values(meisho)) { add('名所', 'akinai', q.gain); add('名所', 'meisei', q.level * CASTLE_FAME.meisho); }
  for (const [k, w] of Object.entries(CASTLE_WORKS)) add('大普請', 'meisei', (ct[k] - w.base) * CASTLE_FAME.work); add('宝物', 'meisei', Object.keys(ct.treasures).length * CASTLE_FAME.treasure);
  for (const v of Object.values(ct.best)) add('話の出来', 'meisei', castleScoreFame(v)); for (const [k, f] of Object.entries(ct.folk || {})) if (k[0] === '@') add('なじみの店', 'akinai', f.b >= 5 ? 4 : f.b >= 3 ? 2 : 0); for (const [id, p] of Object.entries(CASTLE_PORTS)) add('湊の信頼', p.gives, castleTrust(ct, id) * CASTLE_TRUST_POWER); for (const [k, n] of Object.entries(ct.boons)) add('人の縁', k, n); for (const [k, d] of Object.entries(CASTLE_DOGU)) if (castleDoguHave(ct, k)) add('殿の道具', ...d.boon); for (const k of castleYoCalm(ct)) for (const b of castleYoBoon(k)) add('妖退治', ...b); return Object.entries(S);
}
/** everything the screens and the reward need to know, from the state alone */
function computeCastleTownMetrics(ct) {
  const count = {}, best = {}, power = {}; let built = 0, levels = 0;
  for (const [id, b] of Object.entries(ct.plots)) { if (!CASTLE_BUILDINGS[b.type] || !castlePlotOpen(id, ct)) continue; built++; levels += b.level; count[b.type] = (count[b.type] || 0) + 1; best[b.type] = Math.max(best[b.type] || 0, b.level); }
  const meisho = castleMeisho(ct), parts = castlePowerParts(ct, meisho), does = {}; for (const k of Object.keys(CASTLE_POWERS)) { power[k] = parts.reduce((a, [, o]) => a + (o[k] || 0), 0); does[k] = castlePowerDoes(k, power[k]); }
  const goods = ['zaimoku', 'himono']; for (const [t, lv] of Object.entries(best)) for (let i = 0; i < lv; i++) goods.push(...CASTLE_BUILDINGS[t].goods[i]);
  const treasures = Object.keys(ct.treasures).length, dojo = best.dojo || 0, bonusPct = treasures * CASTLE_TREASURE_PCT + dojo * CASTLE_DOJO_PCT, pactSum = Object.values(ct.pacts).reduce((a, b) => a + b, 0), shipSlots = 1 + ct.harborLevel * CASTLE_BERTHS + (best.minato >= 3 ? 1 : 0);
  let rank = CASTLE_RANKS[0][1], next = null; const pop = ct.seen ? ct.seen.pop : 0; for (const [n, name] of CASTLE_RANKS) { if (pop >= n) rank = name; else { next = [n, name]; break; } }
  return { count, best, built, levels, meisho, power, does, parts, gain: does.akinai, goods, treasures, bonusPct, pactSum, navy: pactSum >= 6 ? 3 : pactSum >= 3 ? 2 : pactSum > 0 ? 1 : 0, shipSlots, rank, nextRank: next, pop };
}
/** what something built costs in this town: good craftsmen make it cheaper */
function castleCost(ct, n, m = computeCastleTownMetrics(ct)) { return Math.round(n * (1 - m.does.waza / 100)); }

/** what telling a story in the drill is worth by itself, by how it went: again, solid, locked */
const CASTLE_DRILL = [75, 115, 160];
/** a story told now: how many days in a row that makes, and the extra gold when it is the first one today: more in a town of warriors */
/** One has practised today already. After a flight to the west today may be yesterday once more: that is no new day, and no day is lost by it */
function castleDoneToday(ct) { return ct.lastPracticeDay >= castleDayKey() && ct.lastPracticeDay <= castleDayKey(new Date(Date.now() + 864e5)); }
function castleToday(ct) { if (castleDoneToday(ct)) return { days: ct.practiceStreakDays, gold: 0 }; const days = ct.lastPracticeDay === castleDayKey(new Date(Date.now() - 86400000)) ? ct.practiceStreakDays + 1 : 1; return { days, gold: castleStreakGold(days) + computeCastleTownMetrics(ct).does.bu }; }
/** the gold that the next story brings: for half a minute of speech alone, and with the best score and the best rating on top */
function castleNextGold(ct) { const { gold } = castleToday(ct), [now, more] = castleSpokenGold(ct); return [now + gold, now + gold + more + castleAsideGold(ct, CASTLE_RATED[2])]; }
/** what one story brings on an ordinary day: enough speech and a fair score */
function castleUsualGold(ct) { return castlePracticeGold(ct, CASTLE_SPOKEN.gold) + castleScorePay(ct, 70); }
/** what a practice would pay right now, before the first-of-the-day bonus */
function castlePracticeGold(ct, base) { const m = computeCastleTownMetrics(ct); return Math.round(base * (1 + m.bonusPct / 100)) + m.gain; }
/** what is added to a practice that has been paid for already: the town's own share came with that */
function castleAsideGold(ct, base, m = computeCastleTownMetrics(ct), more = 0) { return Math.round(base * (1 + (m.bonusPct + more) / 100)); }
/** what a score adds: more where the speaker has a name */
function castleScorePay(ct, score) { const m = computeCastleTownMetrics(ct); return castleAsideGold(ct, castleScoreGold(score), m, m.does.meisei); }
/** what a guest gives for the story they asked for: more in a town that knows its manners */
function castleWishGold(ct) { return Math.round(ct.wish.reward * (1 + computeCastleTownMetrics(ct).does.bunka / 100)); }

/** The powers a step or a port asks for: [power, points there are, points it takes]. What was open before the powers came stays open (ct.kept) */
function castleAsks(ct, key, power, lv, m) { return !power || ct.kept[key] === lv ? [] : Object.entries(power).map(([k, n]) => [k, m.power[k], n]); }
const castleAskLack = asks => asks.filter(([, has, to]) => has < to).map(([k, has, to]) => CASTLE_POWERS[k].ja + 'があと' + (to - has));
function castleWorkState(ct, key, m = computeCastleTownMetrics(ct)) {
  const w = CASTLE_WORKS[key], lv = ct[key], step = w.steps[lv - w.base]; if (!step) return { key, done: true, ja: w.ja, level: lv - w.base, max: w.steps.length };
  const lack = [], asks = castleAsks(ct, key, step.power, lv, m), cost = castleCost(ct, step.cost, m); if (m.built < (step.built || 0)) lack.push('施設があと' + (step.built - m.built) + 'つ'); lack.push(...castleAskLack(asks)); const far = lack.length; for (const [k, v] of step.need || []) if (ct[k] < v) lack.push(CASTLE_WORKS[k].steps[v - 1 - CASTLE_WORKS[k].base].ja + 'が先');
  return { key, done: false, ja: w.ja, level: lv - w.base, max: w.steps.length, step, cost, asks, lack, near: far > 0 && far === lack.length && !step.built, open: !lack.length, can: !lack.length && ct.koku >= cost };
}
/** what a power opens, by the points it takes: { ja, to, done } */
function castleOpens(ct, k, m = computeCastleTownMetrics(ct)) {
  const L = Object.entries(CASTLE_WORKS).flatMap(([key, w]) => w.steps.map((s, i) => ({ ja: s.ja, to: (s.power || {})[k], done: ct[key] > w.base + i }))), P = Object.entries(CASTLE_PORTS).map(([id, p]) => ({ ja: p.ja + 'への船', to: (p.power || {})[k], done: Boolean(ct.kept[id]) || m.power[k] >= (p.power || {})[k] }));
  return [...L, ...P].filter(q => q.to).sort((a, b) => a.to - b.to);
}
/** a town from before the powers: whatever could be built or reached in it then can still be */
function castleKept(ct) {
  const built = Object.keys(ct.plots).filter(id => castlePlotOpen(id, ct)).length, has = L => L.every(([k, v]) => (ct[k] || 0) >= v), out = {};
  for (const [k, w] of Object.entries(CASTLE_WORKS)) { const s = w.steps[ct[k] - w.base]; if (s && s.power && built >= s.was && has(s.need || [])) out[k] = ct[k]; } for (const [k, p] of Object.entries(CASTLE_PORTS)) if (p.power && has(Object.entries(p.need || {}))) out[k] = 1; return out;
}

// ==================== FAMOUS PLACES ====================
/** which plots stand side by side on the map. Worked out from the rectangles in js/castle/plan.js; the tests compare the two */
const CASTLE_BESIDE = 'G01-G02 G01-G03 G02-G03 G03-P04 G04-G12 G04-P10 G05-P06 G05-P13 G06-P13 G07-G19 G07-P06 G08-G11 G08-P08 G09-G10 G09-G13 G09-G14 G09-P01 G09-P02 G10-G13 G10-G14 G10-P01 G10-P02 G11-G15 G12-P10 G13-G14 G13-G16 G14-G16 G15-H10 G16-H01 G16-H04 G16-H05 G17-G19 G17-P12 G17-S07 G18-G20 G18-P05 G18-P11 G18-S06 G19-P12 G20-P05 G21-G22 G22-G23 G22-G24 G23-G24 G24-P09 H01-H02 H01-H06 H02-H06 H03-H06 H04-H05 H04-H09 H07-H08 H09-H10 H11-H12 H11-H15 H11-H16 H12-H13 H12-H15 H12-H16 H12-H17 H13-H14 H13-H16 H13-H17 H13-H18 H14-H17 H14-H18 H14-H19 H14-H20 H15-H16 H16-H17 H17-H18 H18-H19 H18-H20 H19-H20 N01-N03 N01-N05 N02-N04 N02-N06 N02-S05 N03-S06 N04-S07 N05-S02 N06-S01 N06-S08 P01-P02 P03-P09 P04-S05 P05-S06 P06-P13 P07-P14 P07-S02 P07-S04 P08-S03 P11-P12 S01-S03 S02-S04 S03-S08 S05-S08';
/** two trades side by side make a famous place: [one, the other, its name, what goes on there]. Each counts once, at its finest spot */
const CASTLE_MEISHO = {
  meishu: ['sake', 'yado', '名酒の宿場', 'この一杯のために、旅人が一日早くやって来る。'],
  monzen: ['jinja', 'shibai', '門前の芝居小路', 'お参りの帰りに芝居を見て、笑って帰る。'],
  teppo: ['teppo', 'nanban', '鉄砲鍛冶の町', '海をこえて来た技と、町の槌が出会った。'],
  asaichi: ['rakuichi', 'minato', '湊の朝市', '船からおりた荷が、そのまま朝の店先にならぶ。'],
  momiji: ['tera', 'niwa', '紅葉の名庭', '鐘の音とともに、葉が一枚ずつ落ちてくる。'],
  bunbu: ['buke', 'dojo', '文武の学び舎', '朝は竹刀の音、夕べは素読の声。'],
  shinmai: ['ta', 'sake', '新米の酒蔵', '田んぼのとなりで醸す、その年いちばんの酒。'],
  tanokami: ['ta', 'jinja', '田の神の社', '田植えの日は、笛と太鼓で神さまを迎える。'],
  chakai: ['koreatown', 'niwa', '高麗茶碗の茶庭', '焼きたての茶碗で、庭を見ながらの一服。'],
  ikoku: ['nanban', 'chinatown', '異国通り', '角をひとつ曲がるたびに、ちがう国の言葉が聞こえる。'],
  junrei: ['tera', 'yado', '巡礼の宿', '旅の話が、囲炉裏のまわりに集まる。'],
  joyato: ['ishigaki', 'minato', '常夜灯の湊', '夜でも迷わず帰れる、船乗りたちの目じるし。'],
  senryo: ['shibai', 'rakuichi', '千両役者の通り', '役者の似顔絵が、飛ぶように売れる。'],
  nankin: ['chinatown', 'rakuichi', '南京町', '湯気のむこうから、いい匂いが呼んでいる。'],
  kenzen: ['dojo', 'tera', '剣禅の道場', '打ちこむ前の、しずかな一呼吸をまなぶ。'],
  sakura: ['buke', 'niwa', '桜の武家屋敷', '塀ごしの桜に、道ゆく人も足をとめる。'],
  tsuji: ['chinatown', 'koreatown', '通詞の町', 'ことばをつなぐ人たちが、国と国をつなぐ。'],
  meito: ['teppo', 'dojo', '名刀の里', '打つ者と振るう者が、毎日顔を合わせる。'],
  miyabi: ['kuge', 'niwa', '雅の庭', '歌の会がはねると、庭から鞠をける声が聞こえる。'],
  goyo: ['shonin', 'kuge', '御用達の大店', '店の奥で、姫君の小袖がえらばれている。'],
  sengoku: ['shonin', 'minato', '千石船の問屋', '朝に着いた荷が、昼には町じゅうへ散っていく。'],
  yomise: ['toba', 'shibai', '夜見世の二丁町', '芝居がはねると、横丁の提灯に灯が入る。'],
  yabusame: ['maki', 'buke', '流鏑馬の馬場', '駆ける馬の上から、三つの的を射ぬく。'],
  kurabe: ['maki', 'jinja', '競べ馬の社', '神さまの前を、二頭の馬が風のように駆けぬける。']
};
const castleNextTo = (() => { const o = {}; for (const p of CASTLE_BESIDE.split(' ')) { const [a, b] = p.split('-'); (o[a] = o[a] || []).push(b); (o[b] = o[b] || []).push(a); } return o; })();
/** {key: {k, ids, level, gain}} for the town as it stands */
function castleMeisho(ct, plots = ct.plots) {
  const out = {}; for (const [k, m] of Object.entries(CASTLE_MEISHO)) for (const [id, A] of Object.entries(plots)) { if (A.type !== m[0] || !castlePlotOpen(id, ct)) continue; for (const q of castleNextTo[id] || []) { const B = plots[q]; if (!B || B.type !== m[1] || !castlePlotOpen(q, ct)) continue; const lv = Math.min(A.level, B.level); if (!out[k] || out[k].level < lv) out[k] = { k, ids: [id, q], level: lv, gain: [3, 5, 8][lv - 1] }; } } return out;
}
/** the famous places that would appear if this trade stood on this plot */
function castleMeishoIf(ct, id, type) { const now = castleMeisho(ct); return Object.keys(castleMeisho(ct, Object.assign({}, ct.plots, { [id]: { type, level: 1 } }))).filter(k => !now[k]); }
/** trades that would make a famous place with this one if they stood next to it, and are still missing from the town */
function castleMeishoWish(ct, id) { const b = ct.plots[id], now = castleMeisho(ct), room = b && (castleNextTo[id] || []).filter(q => castlePlotOpen(q, ct) && !ct.plots[q]), out = []; for (const [k, m] of Object.entries(b && room.length ? CASTLE_MEISHO : {})) { const t = m[0] === b.type ? m[1] : m[1] === b.type ? m[0] : '', q = t && !now[k] && room.find(p => castleFits(p, t) >= 0); if (q) out.push({ k, type: t, id: q }); } return out; }

/** the great work that waits for nothing but strength, the one nearest to it first: { k: the power, key, ja, has, to } */
function castleAim(ct, m = computeCastleTownMetrics(ct)) {
  return Object.keys(CASTLE_WORKS).map(k => castleWorkState(ct, k, m)).filter(w => !w.done && w.near).map(w => { const [k, has, to] = w.asks.filter(([, a, b]) => a < b).sort((a, b) => (b[2] - b[1]) - (a[2] - a[1]))[0]; return { k, key: w.key, ja: w.step.ja, has, to }; }).sort((a, b) => (a.to - a.has) - (b.to - b.has))[0] || null;
}
/** the plots worth offering first: open, empty and suited, or the cheapest rises */
function castleSuggestions(ct, n = 3) {
  const m = computeCastleTownMetrics(ct), o = [], next = castleAim(ct, m), aim = (id, type, lv) => next && castlePowerAt(id, type, lv)[next.k] ? next : null;
  for (const id of Object.keys(CASTLE_PLOTS)) {
    if (!castlePlotOpen(id, ct)) continue; const b = ct.plots[id], z = CASTLE_ZONES[CASTLE_PLOTS[id][0]];
    if (!b) { const type = CASTLE_PLOTS[id][2], d = CASTLE_BUILDINGS[type]; o.push({ kind: 'build', id, type, level: 1, cost: castleCost(ct, d.cost[0], m), for: aim(id, type, 1), score: 60 - (m.count[type] || 0) * 9 - d.cost[0] / 16 + (m.count[type] ? 0 : 16) + (castleMeishoIf(ct, id, type).length ? 13 : 0) + castleRand(id.charCodeAt(1) * 7 + id.charCodeAt(2)) * 5 }); }
    else if (b.level < 3) { const d = CASTLE_BUILDINGS[b.type]; o.push({ kind: 'raise', id, type: b.type, level: b.level + 1, cost: castleCost(ct, d.cost[b.level], m), for: aim(id, b.type, b.level + 1), score: 44 - d.cost[b.level] / 14 + (z.fit[0] === b.type ? 5 : 0) }); }
  }
  for (const x of o) if (x.for) x.score += Math.min(24, castlePowerAt(x.id, x.type, x.level)[next.k] * 6);
  for (const k of Object.keys(CASTLE_WORKS)) { const w = castleWorkState(ct, k, m); if (!w.done && w.open) o.push({ kind: 'work', id: k, ja: w.step.ja, cost: w.cost, score: 70 - w.cost / 40 }); }
  return o.map(x => Object.assign(x, { can: ct.koku >= x.cost })).sort((a, b) => (b.can - a.can) * 40 + b.score - a.score).slice(0, n);
}

// ==================== CHANGING THE TOWN ====================
/** The scroll is the whole story of the town, first day to last. Ships that come and go are told of while the news is fresh and then no more; when even so there is too much to tell, the houses go first, then the guests. What the town is proud of stays */
const CASTLE_SCROLL = { cap: 300, fresh: 24, passing: new Set(['sail', 'home']), fades: ['deal', 'build', 'visitor', 'wish', 'best', 'treasure', 'fame', 'trust'] };
function castleFade(L) {
  const S = CASTLE_SCROLL; L = L.filter((e, i) => i >= L.length - S.fresh || !S.passing.has(e.k)); while (L.length > S.cap) { const old = L.slice(0, -S.fresh), k = S.fades.find(k => old.some(e => e.k === k)); L.splice(Math.max(0, old.findIndex(e => e.k === k)), 1); } return L;
}
function castleNote(ct, k, t) { ct.chronicle.push({ n: ct.steps, ts: Date.now(), k, t: String(t).slice(0, 90) }); ct.chronicle = castleFade(ct.chronicle); }
function castleNews(ct, k, o = {}) { ct.news.push(Object.assign({ k, id: '', n: ct.steps, a: 0, t: '' }, o)); if (ct.news.length > 24) ct.news.splice(0, ct.news.length - 24); }
function castleSpend(ct, n) { if (ct.koku < n) return false; ct.koku -= n; ct.totalSpent += n; ct.updatedAt = Date.now(); return true; }
function castleEarn(ct, n) { const v = Math.max(0, Math.round(n)); ct.koku += v; ct.totalEarned += v; ct.updatedAt = Date.now(); return v; }
/** a treasure in a sentence. A name with its own quotation marks is not put in a second pair */
function castleTreasureJa(id) { const t = CASTLE_TREASURES[id][0]; return t.includes('「') ? '宝物の' + t : '宝物「' + t + '」'; }
function castleTreasure(ct, id) { if (!CASTLE_TREASURES[id] || ct.treasures[id]) return false; ct.treasures[id] = ct.steps || 1; castleNote(ct, 'treasure', castleTreasureJa(id) + 'を蔵に納めた'); return true; }

const CASTLE_FESTIVAL_COST = 160;
function buildCastlePlot(ct, id, type) {
  const b = ct.plots[id]; if (!castlePlotOpen(id, ct)) return { ok: false, why: 'まだひらけていない土地' };
  if (b && b.level >= 3) return { ok: false, why: 'これ以上は建て増せない' }; const t = b ? b.type : type, d = CASTLE_BUILDINGS[t]; if (!d || castleFits(id, t) < 0) return { ok: false, why: 'この土地には向かない' };
  const lv = b ? b.level + 1 : 1, cost = castleCost(ct, d.cost[lv - 1]); if (!castleSpend(ct, cost)) return { ok: false, why: '金が' + (cost - ct.koku) + '足りない', short: cost - ct.koku };
  if (b) { b.paid = castleSunk(b) + cost; b.level = lv; b.at = (b.at || []).concat(ct.steps).slice(0, 3); } else ct.plots[id] = { type: t, level: 1, builtAt: Date.now(), at: [ct.steps], paid: cost };
  ct.growth += 2 + lv; const name = d.names[lv - 1]; castleNote(ct, 'build', CASTLE_PLOTS[id][1] + 'に「' + name + '」ができた');
  const fame = Object.keys(castleMeisho(ct)).filter(k => ct.famed[k] === undefined); for (const k of fame) { ct.famed[k] = ct.steps; ct.growth += 10; castleNote(ct, 'fame', '名所「' + CASTLE_MEISHO[k][2] + '」が生まれた'); }
  const newGoods = d.goods[lv - 1].filter(() => !Object.entries(ct.plots).some(([k, q]) => k !== id && q.type === t && q.level >= lv));
  return { ok: true, id, type: t, level: lv, cost, name, goods: newGoods, fame };
}

const castleFullPrice = (type, lv) => CASTLE_BUILDINGS[type].cost.slice(0, lv).reduce((a, c) => a + c, 0), castleSunk = b => b.paid ?? castleFullPrice(b.type, b.level);
/** clearing a plot gives back everything that was paid: trying things out costs nothing */
function clearCastlePlot(ct, id) {
  const b = ct.plots[id]; if (!b) return { ok: false, why: '' }; const back = castleSunk(b);
  delete ct.plots[id]; for (let l = 1; l <= b.level; l++) ct.growth -= 2 + l; ct.growth = Math.max(0, ct.growth); ct.koku += back; ct.totalSpent = Math.max(0, ct.totalSpent - back); ct.updatedAt = Date.now(); return { ok: true, back };
}

function upgradeCastleWork(ct, key) {
  const w = castleWorkState(ct, key); if (w.done) return { ok: false, why: 'もう完成している' }; if (!w.open) return { ok: false, why: w.lack.join('、') };
  if (!castleSpend(ct, w.cost)) return { ok: false, why: '金が' + (w.cost - ct.koku) + '足りない', short: w.cost - ct.koku };
  ct[key]++; (ct.worksAt[key] ||= []).push(ct.steps); ct.growth += 8; castleNote(ct, 'work', w.step.ja + 'が完成した'); ct.festivalUntil = Math.max(ct.festivalUntil, ct.steps + 1); ct.festivalCount++;
  return { ok: true, key, name: w.step.ja, view: w.step.view, desc: w.step.desc };
}

function holdCastleFestival(ct) {
  const m = computeCastleTownMetrics(ct), cost = CASTLE_FESTIVAL_COST; if (!m.count.jinja) return { ok: false, why: '神社ができると、祭りをひらける' }; if (ct.festivalUntil > ct.steps) return { ok: false, why: 'いまは祭りのさなか' };
  if (!castleSpend(ct, cost)) return { ok: false, why: '金が' + (cost - ct.koku) + '足りない', short: cost - ct.koku };
  ct.festivalCount++; ct.festivalUntil = ct.steps + 1; ct.growth += 8 + (m.best.shibai || 0) * 3; castleNote(ct, 'festival', ['花の祭り', '夏祭り', '実りの祭り', '雪灯りの祭り'][castleCalendar(ct).season] + 'をひらいた'); return { ok: true };
}

// ==================== THE SEA ====================
function castlePortState(ct, id) {
  const p = CASTLE_PORTS[id], lack = []; for (const [k, v] of Object.entries(p.need || {})) if ((ct[k] || 0) < v) lack.push(CASTLE_WORKS[k].steps[v - 1 - CASTLE_WORKS[k].base].ja + 'が先'); const asks = p.power ? castleAsks(ct, id, p.power, 1, computeCastleTownMetrics(ct)) : []; lack.push(...castleAskLack(asks));
  return { id, open: !lack.length, lack, asks, bond: ct.bonds[id] || 0, heart: castleTrust(ct, id), busy: ct.voyages.some(v => v.port === id) };
}
/** how far trust with a port has come: 0 to 5 steps. what: has the step been reached that brings this? */
const castleTrust = (ct, id) => CASTLE_TRUST.filter(t => (ct.bonds[id] || 0) >= t.at).length;
const castleTrusted = (ct, id, what) => CASTLE_TRUST.some(t => t[what] && (ct.bonds[id] || 0) >= t.at);
/** the next step with a port, and how many ships have to come home from there before it. null when there is none left */
function castleTrustNext(ct, id) { const i = castleTrust(ct, id), t = CASTLE_TRUST[i]; return t ? { i, ...t, trips: Math.ceil((t.at - (ct.bonds[id] || 0)) / castleTrustGain(CASTLE_PORTS[id].steps)) } : null; }
function castleShipCan(type, port) { const s = CASTLE_SHIPS[type], p = CASTLE_PORTS[port]; return s.rank >= (p.ship || (p.land === '世界' ? 2 : p.steps > 1 ? 2 : 1)); }
function castleFreeShips(ct) { const out = new Set(ct.voyages.map(v => v.ship)); return ct.ships.filter(s => !out.has(s.id)); }

/** what the trip is expected to pay, and how it splits */
function estimateCastleVoyage(ct, port, goods, shipType, guard) {
  const p = CASTLE_PORTS[port], m = computeCastleTownMetrics(ct), hold = CASTLE_SHIPS[shipType].hold; let sum = 0; const seen = {};
  goods.slice(0, hold).forEach(g => { const w = p.want[g] || 0, again = seen[g] || 0; seen[g] = again + 1; sum += CASTLE_GOODS[g].price * [.8, 1.25, 1.7][w] * [1, .72, .55, .45][again]; });
  const far = [0, .9, 1.45, 1.9, 2.35, 2.8, 3.2, 3.6, 4.2][p.steps] || p.steps * .5, bond = (1 + (ct.bonds[port] || 0) * .003) * (1 + CASTLE_TRUST.reduce((a, t) => a + (castleTrusted(ct, port, 'gain') && t.gain || 0), 0) / 100), ware = 1 + (m.best.minato || 0) * CASTLE_WARE_PCT / 100 + m.does.nanban / 100; const gold = Math.round(sum * [1, .92, .82, .74][hold - 1] * far * bond * ware), g = guard ? ct.pacts[guard] || 0 : 0, sea = CASTLE_SEAS[p.sea], safe = g && sea.by.includes(guard) ? [0, .55, .8, .97][g] : 0;
  const calm = castleTrusted(ct, port, 'calm'); return { gold, fee: g ? Math.round(gold * .06) : 0, risk: calm ? 0 : sea.rough * (1 - safe), rough: calm ? 0 : sea.rough, safe, steps: p.steps };
}

/** the best load the town can put together for a port */
function bestCastleCargo(ct, port, hold) {
  const p = CASTLE_PORTS[port], goods = computeCastleTownMetrics(ct).goods, pick = [], v = (g, n) => CASTLE_GOODS[g].price * [.8, 1.25, 1.7][p.want[g] || 0] * [1, .72, .55, .45][n];
  for (let i = 0; i < hold; i++) { let b = null, bv = -1; for (const g of goods) { const n = pick.filter(x => x === g).length, q = v(g, n); if (q > bv) { bv = q; b = g; } } pick.push(b); }
  return pick;
}
function bestCastleGuard(ct, port) { return CASTLE_SEAS[CASTLE_PORTS[port].sea].by.filter(k => ct.pacts[k]).sort((a, b) => ct.pacts[b] - ct.pacts[a])[0] || ''; }

function launchCastleVoyage(ct, port, shipId, goods, guard = '') {
  const ps = castlePortState(ct, port), ship = castleFreeShips(ct).find(s => s.id === shipId), m = computeCastleTownMetrics(ct);
  if (!ps.open) return { ok: false, why: ps.lack.join('、') }; if (!ship) return { ok: false, why: '船はみな海の上' }; if (!castleShipCan(ship.type, port)) return { ok: false, why: 'この船では届かない' };
  const load = goods.filter(g => m.goods.includes(g)).slice(0, CASTLE_SHIPS[ship.type].hold); if (!load.length) return { ok: false, why: '積荷がまだ決まっていない' }; const g = guard && ct.pacts[guard] ? guard : '', e = estimateCastleVoyage(ct, port, load, ship.type, g), seed = (ct.voyageCount * 97 + ct.steps * 13 + port.length * 7) % 9973, r = castleRand(seed), storm = r < e.risk * .5, pirate = !storm && r < e.rough;
  ct.voyageCount++; const v = { id: 'v' + ct.voyageCount, ship: ship.id, port, goods: load, guard: g, left: e.steps, total: e.steps, event: storm ? 'storm' : pirate ? 'pirate' : r > .72 ? 'fair' : 'calm', late: 0, est: e.gold - e.fee, seed, log: [] };
  ct.voyages.push(v); ct.updatedAt = Date.now(); return { ok: true, voyage: v };
}

// ==================== CONTRACTS ====================
/** One contract, one ship, one port. The ship goes to and fro by itself for as long as the contract stands: with every practice it gets further, and once home it loads the best the town has and leaves again. ct.deals.of: the port by the id of the ship; at: when it was last changed by hand, for two devices */
const castleDealAt = (ct, port) => ct.ships.find(s => ct.deals.of[s.id] === port);
/** the ships without a contract that can reach a port, the largest first */
const castleDealShips = (ct, port, busy = false) => ct.ships.filter(s => busy === Boolean(ct.deals.of[s.id]) && ct.deals.of[s.id] !== port && castleShipCan(s.type, port)).sort((a, b) => (busy ? Boolean(castleTrustNext(ct, ct.deals.of[a.id])) - Boolean(castleTrustNext(ct, ct.deals.of[b.id])) : 0) || CASTLE_SHIPS[b.type].hold - CASTLE_SHIPS[a.type].hold); /* busy: those that serve another port, first the ones whose trust there is complete */
/** where a ship would do most good: an open port without a contract that it can reach, the one that pays best for each practice */
function castleDealHint(ct, ship) { const pay = id => { const e = estimateCastleVoyage(ct, id, bestCastleCargo(ct, id, CASTLE_SHIPS[ship.type].hold), ship.type, bestCastleGuard(ct, id)); return (e.gold - e.fee) / e.steps; }; return Object.keys(CASTLE_PORTS).filter(id => castleShipCan(ship.type, id) && !castleDealAt(ct, id) && castlePortState(ct, id).open && (!ct.deals.of[ship.id] || castleTrustNext(ct, id))).sort((a, b) => pay(b) - pay(a))[0] || ''; }
/** the next step of trust that the ships at sea are on their way to, and how many stories it takes: { id: the port, left, ja, does } */
function castleTrustSoon(ct) { return ct.voyages.map(v => { const n = castleTrustNext(ct, v.port); return n && (n.trips < 2 || ct.deals.of[v.ship] === v.port) ? { ...n, id: v.port, left: v.left + (n.trips - 1) * v.total } : null; }).filter(Boolean).sort((a, b) => a.left - b.left)[0] || null; }
function signCastleDeal(ct, port, shipId) {
  const ps = castlePortState(ct, port), ship = ct.ships.find(s => s.id === shipId), was = castleDealAt(ct, port), from = ship && ct.deals.of[ship.id] || ''; if (!ps.open) return { ok: false, why: ps.lack.join('、') }; if (!ship || from === port) return { ok: false, why: '空いている船がない' }; if (!castleShipCan(ship.type, port)) return { ok: false, why: 'この船では届かない' };
  if (was) delete ct.deals.of[was.id]; ct.deals.of[ship.id] = port; if (CASTLE_PORTS[port].power) ct.kept[port] = 1; /* what has been signed is not closed again by a building that is pulled down */ ct.deals.at = Math.max(ct.deals.at + 1, Date.now());
  castleNote(ct, 'deal', from ? '「' + ship.name + '」を、' + CASTLE_PORTS[from].ja + 'から' + CASTLE_PORTS[port].ja + 'へまわした' : was ? CASTLE_PORTS[port].ja + 'へ通う船を、「' + ship.name + '」にかえた' : CASTLE_PORTS[port].ja + 'と契約を結んだ。通うのは「' + ship.name + '」'); castleSetSail(ct); ct.updatedAt = Date.now(); return { ok: true, ship, was, from, voyage: ct.voyages.find(v => v.ship === ship.id && v.port === port) };
}
/** what is at sea still comes home, with all it carries */
function endCastleDeal(ct, port) { const ship = castleDealAt(ct, port); if (!ship) return { ok: false, why: '' }; delete ct.deals.of[ship.id]; ct.deals.at = Math.max(ct.deals.at + 1, Date.now()); ct.updatedAt = Date.now(); castleNote(ct, 'deal', CASTLE_PORTS[port].ja + 'との契約を解いた'); return { ok: true, ship }; }
/** every ship that has a contract and lies at home goes out */
function castleSetSail(ct) { for (const s of ct.ships) { const port = ct.deals.of[s.id]; if (port && !ct.voyages.some(v => v.ship === s.id || v.port === port)) launchCastleVoyage(ct, port, s.id, bestCastleCargo(ct, port, CASTLE_SHIPS[s.type].hold), bestCastleGuard(ct, port)); } }

/** one practice carries every ship one leg further */
function advanceCastleVoyages(ct, legs = 1) {
  const home = [];
  for (const v of ct.voyages) {
    const p = CASTLE_PORTS[v.port], sea = CASTLE_SEAS[p.sea].ja, ship = ct.ships.find(s => s.id === v.ship) || { name: '船' };
    for (let i = 0; i < legs && v.left > 0; i++) {
      v.left--; const done = v.total - v.left, half = Math.ceil(v.total / 2);
      if (v.event === 'storm' && !v.late && done >= half && v.left === 0) { v.left = 1; v.late = 1; v.log.push(sea + 'が荒れ、島かげで一夜を待った。'); continue; }
      if (v.left === 0) break; v.log.push(done < half ? sea + 'を、よい風で進んでいる。' : done === half ? p.ja + 'に着いた。荷をおろしている。' : '帰りの帆をあげた。');
    }
    if (v.left === 0) home.push({ v, p, ship });
  }
  const arrived = [];
  for (const { v, p, ship } of home) {
    const guarded = v.guard && CASTLE_SEAS[p.sea].by.includes(v.guard); let gold = v.est, text;
    if (v.event === 'pirate') { if (guarded) { gold = Math.round(gold * 1.15); text = CASTLE_CLANS[v.guard].ja + 'が海賊を追いはらい、名をあげて帰ってきた。'; } else { gold = Math.round(gold * .75); text = '海賊に荷を少し分けて、みな無事に帰ってきた。'; } }
    else if (v.event === 'storm') text = '時化で一日おくれたが、みな無事に帰ってきた。'; else if (v.event === 'fair') { gold = Math.round(gold * 1.2); text = '追い風にのり、いい値で売れた。'; } else text = 'おだやかな海を、予定どおりに帰ってきた。';
    castleEarn(ct, gold); const got = p.back[Math.floor(castleRand(v.seed + 5) * p.back.length)], n = Math.max(1, CASTLE_SHIPS[ship.type || 'kobune'].hold - 1) + (castleTrusted(ct, v.port, 'more') ? 1 : 0), first = !ct.bonds[v.port], was = castleTrust(ct, v.port); ct.stock[got] = (ct.stock[got] || 0) + n; ct.bonds[v.port] = Math.min(100, (ct.bonds[v.port] || 0) + castleTrustGain(v.total)); ct.growth += 1 + v.total; const up = castleTrust(ct, v.port) > was ? castleTrust(ct, v.port) : 0;
    const tr = castlePortTreasure(ct, v.port), rec = { id: v.id, port: v.port, ship: ship.name, shipType: ship.type, gold, got, n, text, event: v.event, treasure: tr, up, first }; arrived.push(rec);
    castleNews(ct, 'home', { id: v.port, a: gold, t: JSON.stringify([ship.name, got, n, v.event, guarded ? 1 : 0, tr || '', up, first ? 1 : 0]) }); if (tr || first || guarded && v.event === 'pirate') /* the scroll tells what was new, not every ship that comes and goes */ castleNote(ct, 'home', '「' + ship.name + '」が' + p.ja + 'から戻った。' + CASTLE_IMPORTS[got].ja + 'と、金 ' + gold); if (up) castleNote(ct, 'trust', p.ja + 'と「' + CASTLE_TRUST[up - 1].ja + '」になった');
  }
  ct.voyages = ct.voyages.filter(v => v.left > 0); castleSetSail(ct); return arrived;
}
/** a deep bond with a port brings out something that was not for sale */
function castlePortTreasure(ct, port) { const T = CASTLE_PORT_GIFTS[port] || [], i = T.findIndex(t => !ct.treasures[t]); return i >= 0 && castleTrust(ct, port) >= CASTLE_GIFT_STEPS[i] && castleTreasure(ct, T[i]) ? T[i] : ''; }
function buyCastleShip(ct, type) {
  const s = CASTLE_SHIPS[type], m = computeCastleTownMetrics(ct); if (!s) return { ok: false, why: '' }; const cost = castleCost(ct, s.cost, m); if (ct.harborLevel < s.harbor) return { ok: false, why: CASTLE_WORKS.harborLevel.steps[s.harbor - 1].ja + 'が先' }; if (ct.ships.length >= m.shipSlots) return { ok: false, why: '船を泊める場所がない。湊をひろげるのが先' };
  if (!castleSpend(ct, cost)) return { ok: false, why: '金が' + (cost - ct.koku) + '足りない', short: cost - ct.koku }; const N = ['初風', '千鳥', '白波', '住吉', '宝珠', '朝凪', '夕凪', '龍王', '天神', '末広', '若竹', '明星'], used = new Set(ct.ships.map(x => x.name)), name = N.find(x => !used.has(x)) || '船', ids = new Set(ct.ships.map(x => x.id)); let i = 1; while (ids.has('f' + i)) i++;
  const ship = { id: 'f' + i, type, name }; ct.ships.push(ship); castleNote(ct, 'ship', s.ja + '「' + name + '」が進水した'); return { ok: true, ship };
}
/** meeting the head of a house beforehand makes the first pact cheaper */
function castlePactCost(ct, id) { const lv = ct.pacts[id] || 0; return Math.round((CASTLE_CLANS[id].cost[lv] || 0) * (!lv && ct.met['d_' + id] ? .7 : 1)); }
function signCastlePact(ct, id) {
  const c = CASTLE_CLANS[id], lv = ct.pacts[id] || 0; if (!c || lv >= 3) return { ok: false, why: 'これ以上ない、固い盟約' }; for (const [k, v] of Object.entries(c.need)) if (ct[k] < v) return { ok: false, why: CASTLE_WORKS[k].steps[v - 1 - CASTLE_WORKS[k].base].ja + 'が先' };
  const cost = castlePactCost(ct, id); if (!castleSpend(ct, cost)) return { ok: false, why: '金が' + (cost - ct.koku) + '足りない', short: cost - ct.koku }; ct.pacts[id] = lv + 1; ct.growth += 6; castleNote(ct, 'pact', c.ja + 'と' + ['盟約をむすんだ', '兄弟の盃をかわした', '海を分かちあう誓いを立てた'][lv]); const t = { murakami: 'nishiki', kuki: 'tekko', matsuura: 'hirado', tsushima: 'tsushimaya' }[id], got = lv + 1 >= 2 && castleTreasure(ct, t) ? t : ''; return { ok: true, id, level: lv + 1, treasure: got };
}

/** the gate at place i of the approach: which practice it stands for, what was told and when. Past the last place the oldest gate gives way to the newest */
function castleGateAt(ct, i, stories) {
  const M = CASTLE_GATES.max, n = i + 1 + Math.max(0, Math.floor((ct.totalPractices - 1 - i) / M)) * M, h = ct.hono.find(q => q[0] === n) || [n, '', 0], s = (stories || []).find(q => q && q.id === h[1]);
  return { n, told: s ? '「' + s.title + '」' : h[1] === '_vr' ? '通し稽古' : h[1] === '_tmay' ? '「TMAY」' : '', day: h[2] ? Math.floor(h[2] / 100) % 100 + '月' + h[2] % 100 + '日' : '' };
}
/** the town as it stood after n practices, for the picture scroll */
function castleTownAt(ct, n) {
  const T = ct.trail, plots = {}, out = { n, growth: n >= ct.steps ? ct.growth : T[Math.min(n, T.length - 1)] ?? ct.growth }; for (const [id, b] of Object.entries(ct.plots)) { const at = b.at && b.at.length ? b.at : [0], level = n >= ct.steps ? b.level : Math.min(b.level, at.filter(s => s <= n).length); if (level > 0) plots[id] = { type: b.type, level }; }
  for (const [k, w] of Object.entries(CASTLE_WORKS)) { const at = ct.worksAt[k] || [], done = at.filter(s => s <= n).length, early = Math.max(0, ct[k] - w.base - at.length); out[k] = n >= ct.steps ? ct[k] : Math.min(ct[k], w.base + early + done); } out.plots = plots; return out;
}

/** the dye of the crest, the streamers and the shields each house sails under */
const CASTLE_SEA_DYE = { own: 'deepred', murakami: 'indigo', kuki: 'persim', matsuura: 'green', tsushima: 'plum' };
/** ships to draw in the bay for this state */
function castleFleetList(ct) {
  const L = [], m = computeCastleTownMetrics(ct), h = ct.harborLevel, away = new Map(ct.voyages.map(v => [v.ship, v])), push = (model, role, key, of) => L.push({ m: model, role, key, col: CASTLE_SEA_DYE[of] || 'none' });
  for (const s of ct.ships) { const v = away.get(s.id), mod = CASTLE_SHIPS[s.type].model; if (!v) push(mod, 'berth', s.id, 'own'); }
  for (let i = 0; i < 2 + h * 2; i++) push(...(i % 3 ? ['kobune', 'fish'] : ['umi_tori', 'flock']), 'fi' + i); for (let i = 0; i < 2 + h + Math.min(3, m.count.ta || 0); i++) push(i % 2 ? 'takase' : 'kobune', 'river', 'ri' + i); for (let i = 0; i < 2 + (ct.sogamaeLevel || 0); i++) push('kobune', 'lake', 'la' + i);
  if (h) { push('bezai_a', 'berth', 'g1'); push('bezai_c', 'berth', 'g2'); if (m.levels > 24) push('bezai_a', 'berth', 'g3'); } if (m.count.chinatown) push('junk', 'berth', 'wj'); if (m.count.koreatown) push('chosen', 'berth', 'wk'); if (m.count.nanban) push('kurofune', 'berth', 'wn');
  /* friends call in turn, four at a time at most, and others with every story */ const F = Object.keys(CASTLE_PORTS).filter(id => castleTrusted(ct, id, 'calls')), turn = Math.max(1, Math.ceil(F.length / 4)); F.forEach((id, i) => { if ((i + ct.steps) % turn === 0) push(CASTLE_PORTS[id].boat || (i % 2 ? 'bezai_c' : 'bezai_a'), 'berth', 'fr_' + id); });
  const P = ct.pacts; if (P.murakami) { push('sekibune', 'patrol', 'n1', 'murakami'); if (P.murakami > 1) push('sekibune', 'patrol', 'n2', 'murakami'); } if (P.kuki) push(P.kuki > 1 ? 'tekko' : 'atake', 'patrol', 'n3', 'kuki'); if (P.matsuura) push('sekibune', 'patrol', 'n4', 'matsuura'); if (P.tsushima > 1) push('sekibune', 'patrol', 'n5', 'tsushima'); return L;
}

// ==================== VISITORS ====================
/** where = camera view, who = figure drawn, when(ct, m) = may come, picks = [label, what comes of it, effect]. aloud: he says himself what comes of it; of everybody else it is told */
const CASTLE_VISITORS = {
  roushi:   { who: '山の古老', where: 'machi', once: 1, aloud: 1, when: ct => ct.steps < 6, say: ['ほう、この浜に灯がともるのは何十年ぶりかの。', '町というのはな、石や木で建つのではない。語る者と、聞く者で建つのじゃ。'], picks: [['知恵を借りる', 'まずは市と田を育てなされ。人が人を呼ぶ。', { growth: 6 }], ['米をわける', 'ありがたい。山の者にも声をかけておこう。', { boon: ['meisei', 2] }]] },
  gyoshi:   { who: '浜の漁師', where: 'umi', when: () => true, say: ['今朝はいい鯛が揚がりました。', '沖で見ると、この町の灯が日に日に増えていくのがわかるんですよ。'], picks: [['鯛で祝う', '今夜は、どの長屋も鯛の膳。うわさを聞いて、人が越してくる。', { growth: 6 }], ['市に出す', '市で飛ぶように売れた。', { boon: ['akinai', 1] }]] },
  dangi:    { who: '旅の琵琶法師', where: 'tera', when: ct => ct.steps > 3, story: 1, treasure: 'biwa', say: ['目は見えませぬが、耳は達者でございます。', 'よい語りがあると聞いて、遠まわりをして参りました。'] },
  sakaimono: { who: '堺の商人', where: 'otemichi', port: 'sakai', when: ct => ct.steps > 1, say: ['ええ町や。通りを歩けば、だいたい分かりますねん。', 'どうです、うちと長いおつきあいをしませんか。'], picks: [['手をむすぶ', '堺との縁が深まった。', { bond: ['sakai', 16], boon: ['akinai', 1] }], ['茶をふるまう', '商人はすっかりくつろいで、堺じゅうに評判を広めた。', { bond: ['sakai', 10], growth: 7 }]] },
  miyako:   { who: '京の公家', where: 'shiro', port: 'kyoto', when: ct => ct.castleTier > 1, story: 1, say: ['ほほ、海の見えるお城とは、めずらしいこと。', '都では、近ごろ話の上手なお方がもてはやされておじゃる。'] },
  tougei:   { who: '焼き物師の親子', where: 'sato', when: (ct, m) => m.built > 4, say: ['土がいい。この浜の土は、いい器になります。', '窯をひらく場所をさがしております。'], picks: [['窯の場所をゆずる', '登り窯に火が入った。煙が町の名物になる。', { growth: 10 }], ['器を買いあげる', '親子は深く頭をさげた。その手つきを、町の職人たちも見て覚えた。', { boon: ['waza', 2] }]] },
  murakami: { who: '村上の頭領', where: 'suigun', clan: 'murakami', when: ct => ct.castleTier > 1 && !ct.pacts.murakami, say: ['あんたが、この浜の主か。', '潮の流れは銭では動かん。だが、男の約束なら、わしらは動く。'], picks: [['盟約の話をする', '頭領はにやりと笑い、盟約の礼金を負けてくれた。', { discount: 'murakami', growth: 4 }], ['酒をくみかわす', '夜どおし海の話を聞いた。浜の者たちとも打ちとけた。', { boon: ['bu', 1], growth: 6 }]] },
  kuki:     { who: '九鬼の船大将', where: 'minato', clan: 'kuki', when: ct => ct.harborLevel > 0 && !ct.pacts.kuki, say: ['鉄の板を張った船を見たことは？　矢も火も通さん。', 'この湊になら、泊めてみてもいい。'], picks: [['湊に招く', '九鬼の船が湊に入り、子どもらが歓声をあげた。', { discount: 'kuki', growth: 5 }], ['船の修理をひきうける', '船大工たちの腕が知れわたった。', { boon: ['waza', 2] }]] },
  matsuura: { who: '松浦の当主', where: 'minato', clan: 'matsuura', when: ct => ct.harborLevel > 0 && !ct.pacts.matsuura, say: ['平戸では、異国の船は珍しくもない。', '要は、相手の目を見て話せるかどうか。それだけのことです。'], picks: [['海の道を教わる', '五島から明への道が、ぐっと近くなった。', { discount: 'matsuura', bond: ['ming', 8] }], ['ともに膳をかこむ', '「あなたの声は、よく通る」と当主は言った。', { boon: ['meisei', 1], growth: 5 }]] },
  tsushima: { who: '対馬の使い', where: 'minato', clan: 'tsushima', when: ct => ct.harborLevel > 0 && !ct.pacts.tsushima, say: ['島では、海のむこうの灯が見えます。', '橋のない海に、橋をかけるのが、わたしどもの役目でございます。'], picks: [['文を託す', '釜山から、ていねいな返事がとどいた。', { discount: 'tsushima', bond: ['joseon', 10] }], ['島の話を聞く', '使いの者は、子どもらに島の唄を教えて帰った。', { growth: 8 }]] },
  tsushinshi: { who: '朝鮮通信使', where: 'otemichi', port: 'joseon', when: (ct, m) => (m.count.koreatown || 0) > 0 || (ct.bonds.joseon || 0) > 15, festival: 1, say: ['はるばる参りました。笛と太鼓も、ともに。', 'この町の人は、よく笑う。よい殿がおられるのだと、すぐに分かりました。'], picks: [['行列で迎える', '大手通を楽の音がとおり、町じゅうが道に出た。', { festival: 1, bond: ['joseon', 18] }], ['書をかわす', '夜がふけるまで、筆だけで語りあった。', { bond: ['joseon', 22], boon: ['bunka', 2] }]] },
  minshou:  { who: '明の船主', where: 'dejima', port: 'ming', when: (ct, m) => ct.harborLevel > 0 && (m.count.chinatown || 0) > 0, say: ['ニイハオ。この湊、水が深くて、とてもよろしい。', '生糸あります。白い器もあります。まず、あなたの話、聞きたい。'], picks: [['荷をぜんぶ引きうける', '市に白い生糸があふれた。', { stock: ['kiito', 2], bond: ['ming', 14] }], ['町に家を用意する', '船主の一家が、唐人町に住むことになった。', { boon: ['nanban', 1], growth: 6, bond: ['ming', 8] }]] },
  padre:    { who: '南蛮の宣教師', where: 'dejima', port: 'nanban', when: (ct, m) => (m.count.nanban || 0) > 0, story: 1, treasure: 'organ', say: ['コンニチハ。ワタシ、日本ノ話、大好キデス。', '人ノ心ヲ動カス話ニハ、カナラズ「ナゼ」ガアリマス。'] },
  capitan:  { who: '南蛮船の船長', where: 'dejima', port: 'nanban', when: ct => ct.harborLevel > 1, say: ['やあ、友よ！　三つの海をこえて来たぞ。', '嵐の夜、舵をにぎって何を考えていたと思う？　この町の灯のことさ。'], picks: [['葡萄酒で乾杯する', '船長は、とっておきの一樽をあけた。', { stock: ['budoshu', 1], bond: ['nanban', 16] }], ['時計を見せてもらう', '刻を打つ音に、町の子らが集まってきた。', { boon: ['nanban', 2], bond: ['nanban', 8] }]] },
  ryukyu:   { who: '琉球の使者', where: 'minato', port: 'ryukyu', when: ct => ct.harborLevel > 0, say: ['はいさい。南の風といっしょに参りました。', '黒砂糖をひとかけ、どうぞ。長い話には、甘いものがいります。'], picks: [['黒砂糖を町にくばる', '子どもらの声で、通りがにぎわった。', { growth: 10, bond: ['ryukyu', 14] }], ['三線を聞かせてもらう', '湊に、ゆるやかな音がながれた。', { bond: ['ryukyu', 22] }]] },
  kabuki:   { who: '旅の一座の座頭', where: 'otemichi', when: (ct, m) => m.built > 5, story: 1, say: ['一座そろって、旅から旅でございます。', '次の芝居の筋を、さがしておりましてね。'] },
  daiku:    { who: '大工の棟梁', where: 'machi', when: (ct, m) => m.built > 3, say: ['いい町になってきやした。', '若いのを二十人ばかり連れてきたんですが、仕事はありますかい。'], picks: [['町家を建ててもらう', '槌の音がひびき、家なみがのびた。', { growth: 14 }], ['城の修繕をたのむ', '石垣のゆるみが締まり、城の守りがかたくなった。', { boon: ['bu', 2] }]] },
  ishaku:   { who: '町医者', where: 'machi', when: (ct, m) => m.built > 7, say: ['風邪がはやる前に、井戸を増やしておきたいのです。', '人が多くなると、水がいちばんの薬でしてね。'], picks: [['井戸を掘る', '町の水がよくなり、移り住む人が増えた。', { growth: 13 }], ['薬草園をつくる', '薬草がよく売れ、病人もへった。', { boon: ['akinai', 1], growth: 5 }]] },
  hinawa:   { who: '鍛冶の親方', where: 'otemichi', when: (ct, m) => (m.best.teppo || 0) > 1, story: 1, treasure: 'tatara', say: ['鉄はな、打つたびに強くなる。', '話もおんなじよ。百ぺん打った話は、刃こぼれしねえ。'] },
  jushoku:  { who: '寺の住職', where: 'tera', when: (ct, m) => (m.count.tera || 0) > 0, story: 1, treasure: 'sumi', say: ['ようお参りくださった。', '人の一生は、つまるところ、いくつかの話でできておりましてな。'] },
  kodomo:   { who: '町の子どもたち', where: 'machi', when: ct => ct.steps > 7, story: 1, say: ['ねえねえ、お殿さま。', 'きのうのお話のつづき、聞かせて！'] },
  matsumae: { who: '松前の船頭', where: 'minato', port: 'matsumae', when: ct => ct.harborLevel > 0, say: ['北の海は、いま凪いでおります。', '昆布は、だしの国の宝でさあ。'], picks: [['昆布を仕入れる', '京の料理人が、飛びあがって喜んだ。', { stock: ['konbu', 2], bond: ['matsumae', 12] }], ['冬の海の話を聞く', '船頭の話に、番屋がしんと静まった。', { bond: ['matsumae', 18] }]] },
  eshi:     { who: '江戸の絵師', where: 'umi', port: 'edo', when: ct => ct.harborLevel > 0, say: ['この景色は、いけません。描かずには帰れない。', '波のむこうに城があって、そのむこうに富士がある。できすぎです。'], picks: [['一枚描いてもらう', '絵は江戸で評判になり、旅人が増えた。', { growth: 14, bond: ['edo', 10] }], ['版木をいっしょに彫る', '錦絵が飛ぶように売れた。', { boon: ['bunka', 2], bond: ['edo', 10] }]] },
  hanami:   { who: '花見の人びと', where: 'kawa', when: ct => ct.steps % 12 < 3, say: ['殿さま、こちらへどうぞ。いちばんいい枝の下です。', '一年でいちばん、みんなの声が明るい日です。'], picks: [['いっしょに座る', 'その日は、いつまでも笑い声がたえなかった。', { growth: 10 }], ['酒をさしいれる', '川ぞいは、夜まで花見客でうまった。', { boon: ['meisei', 1], growth: 6 }]] },
  shisetsu: { who: '南蛮の使節', where: 'otemichi', port: 'nanban', when: ct => ct.steps > 8 && Object.keys(ct.lastStoryStep).length > 3, say: ['海のむこうで、この町のうわさを聞きました。', '殿がどのように問いに答える方なのか、この目と耳でたしかめたい。'], picks: [['会見にのぞむ', '使節は、殿の言葉をひとつのこらず書きとめた。', { bond: ['nanban', 10] }], ['茶でもてなす', '使節は湯のみを両手で持ち、しばらく黙っていた。', { bond: ['nanban', 8], growth: 5 }]] },
  hoshi:    { who: '暦の学者', where: 'shiro', when: ct => ct.castleTier > 2, story: 1, treasure: 'chikyu', say: ['星は、毎晩おなじ話を、すこしずつ角度を変えて語ります。', 'くりかえしの中にしか、見えないものがあるのです。'] }
};

function castleVisitorPool(ct) { const m = computeCastleTownMetrics(ct); return Object.entries(CASTLE_VISITORS).filter(([id, v]) => !(v.once && ct.met[id]) && !(v.story && ct.wish) /* one promise at a time */ && v.when(ct, m) && (ct.steps - (ct.met[id] ?? -99)) > (castleHonbanNear(ct, id) ? CASTLE_HONBAN.rest : 9)).map(([id]) => id); }
/** in the days before the real interview the envoy comes first, and more often */
const castleHonbanNear = (ct, id) => { const d = id === 'shisetsu' ? castleHonban(ct) : -1; return d >= 0 && d <= CASTLE_HONBAN.near; };

/** what the interview itself needs told: the only story behind a leadership principle, or one the health check marked down.
 *  by: {storyId: {w: how badly, why: 'lp:Name' | 'health'}}, gaps: principles nobody can speak to yet */
let castleWeak = { at: 0 };
function castleWeakSpots(stories, audit) {
  const c = castleWeak; if (c.of === stories && c.n === (stories && stories.length) && c.audit === audit && Date.now() - c.at < 60000) return c.r; const r = castleFindWeakSpots(stories, audit); castleWeak = { of: stories, n: stories && stories.length, audit, at: Date.now(), r }; return r;
}
function castleFindWeakSpots(stories, audit) {
  const by = {}, up = (id, w, why) => { if (id && (!by[id] || by[id].w < w)) by[id] = { w, why }; }; let gaps = []; if (typeof computeLocalPortfolioHealth !== 'function' || !Array.isArray(stories) || !stories.length) return { by, gaps };
  let h; try { h = computeLocalPortfolioHealth(stories); } catch (e) { return { by, gaps }; }
  for (const [id, m] of Object.entries(h.perStory)) if (m.localScore < 82) up(id, Math.min(12, (86 - m.localScore) / 2.5), 'health'); for (const c of (audit && audit.storyCards) || []) if (c.score > 0 && c.score < 82) up(c.storyId, Math.min(16, 5 + (82 - c.score) / 2), 'health');
  for (const lp of h.spofLps || []) { const s = h.lpCounts[lp][0], id = s && s.id || s; up(id, 11, 'lp:' + lp); } gaps = (h.missingLps || []).slice(); return { by, gaps };
}
/** What the review days (js/02) say of a story: 1 when its day has come, -1 while it rests, 0 when nobody has judged it yet. Whatever was told a moment ago rests too, however badly it went: two others come between */
function castleDue(ct, id, now = Date.now()) {
  const r = typeof state === 'object' && state && state.srs && state.srs[id], last = ct.lastStoryStep[id]; if (!r || !r.dueAt) return 0; return now < r.dueAt || last !== undefined && ct.steps - last < 3 && now - (r.lastReviewedAt || 0) < 36e5 ? -1 : 1;
}
/** The day of the real interview, when its owner has named one: { d: yyyymmdd, or 0 for none, t: when that was said }. Of two devices the one that was told last knows it. near: from so many days before it the envoy comes with his questions (js/45), rest: and so many steps lie between two of his visits */
const CASTLE_HONBAN = { near: 7, rest: 3 }, castleHonbanAt = ct => Number(ct && ct.honban && ct.honban.t) || 0;
/** how many days away it is: 0 on the day itself, -1 when none lies ahead */
function castleHonban(ct, now = new Date()) { const d = ct.honban && ct.honban.d; return d ? Math.max(-1, Math.round((new Date(Math.floor(d / 1e4), Math.floor(d / 100) % 100 - 1, d % 100) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5)) : -1; }
/** it is so many days from now; less than none: there is no such day */
function castleSetHonban(ct, days, now = new Date()) { ct.honban = { d: days < 0 ? 0 : Number(castleDayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days)).replace(/-/g, '')), t: now.getTime() }; ct.updatedAt = now.getTime(); }
/** the stories this town has never heard, and whether there are as many of them as days are left: then there is one more to tell every time */
const castleUntold = (ct, stories) => (Array.isArray(stories) ? stories : []).filter(s => s && s.id && s.title && ct.lastStoryStep[s.id] === undefined);
function castleHurry(ct, stories) { const d = castleHonban(ct); return d >= 0 && castleUntold(ct, stories).length >= Math.max(1, d); }
/** Nobody knows which story an interview will ask for, so none of them waits for long until it has been told once. It is the turn of a new one when the last one told was not new and today has not had a new one yet, or when two in a row were not */
function castleNewTurn(ct) {
  if (ct.hono.length >= CASTLE_GATES.max) return true; const L = ct.hono.filter(h => h[1] && h[1][0] !== '_'), first = new Map(); L.forEach((h, i) => { if (!first.has(h[1])) first.set(h[1], i); }); const last = first.size ? Math.max(...first.values()) : -1, since = L.length - 1 - last; return since > 1 || since === 1 && L[last][2] !== Number(castleDayKey().replace(/-/g, ''));
}
/** The story most worth telling now: one whose day has come before one that nobody has heard, and that before one that rests. Among equals the longest untold, the weakest. Between those whose day has come, the new ones have their turn (castleNewTurn) */
function castleStoryToTell(ct, stories, mastery, skip = '', weak = {}) {
  const L = (Array.isArray(stories) ? stories : []).filter(s => s && s.id && s.title && s.id !== skip); if (!L.length) return null;
  const turn = castleNewTurn(ct) || castleHurry(ct, stories), score = s => { const last = ct.lastStoryStep[s.id], rest = last === undefined ? 40 : Math.min(40, ct.steps - last), worn = Math.min(20, (ct.storyXp[s.id] || 0) / 60), due = castleDue(ct, s.id); return (turn && !due && last === undefined ? 60 : 0) + (due > 0 ? 62 + Math.min(10, (Date.now() - state.srs[s.id].dueAt) / 864e5) : due < 0 ? rest / 2 - 20 - worn : rest - worn) + (2 - (Number(mastery && mastery[s.id]) || 0)) * 9 + (weak[s.id] ? weak[s.id].w : 0) + castleRand(ct.steps * 3 + s.id.length + s.id.charCodeAt(s.id.length - 1)) * 6; };
  return L.map(s => [score(s), s]).sort((a, b) => b[0] - a[0])[0][1];
}
/** A story somebody waits for is gone from the book: he asks for another one, and what he would give stays as it was */
function castleAskAnew(ct, stories, mastery) {
  if (!Array.isArray(stories) || !stories.length) return; for (const c of [ct.wish, ct.visitor]) if (c && c.storyId && !stories.some(s => s && s.id === c.storyId)) { const s = castleStoryToTell(ct, stories, mastery); if (s) { c.storyId = s.id; c.why = ''; } }
}
/** told: the story that has brought him. He wants another one */
function inviteCastleVisitor(ct, stories, mastery, told = '') {
  if (ct.visitor || ct.steps < ct.nextVisit) return null; const pool = castleVisitorPool(ct); if (!pool.length) { ct.nextVisit = ct.steps + 2; return null; }
  const fresh = pool.filter(id => !ct.met[id]), now = pool.filter(id => castleHonbanNear(ct, id)), P = now.length ? now : fresh.length ? fresh : pool, id = P[Math.floor(castleRand(ct.steps * 5.3 + ct.nextVisit) * P.length)], v = CASTLE_VISITORS[id]; let storyId = '', why = ''; if (v.story) { const weak = castleWeakSpots(stories, typeof state === 'object' && state.healthAudit).by, s = castleStoryToTell(ct, stories, mastery, told, weak) || castleStoryToTell(ct, stories, mastery, '', weak); if (s) { storyId = s.id; why = weak[s.id] ? weak[s.id].why : ''; } else return null; }
  ct.visitor = { id, step: ct.steps, storyId, why }; castleNews(ct, 'visitor', { id }); return ct.visitor;
}
/** a point or two of strength that somebody leaves behind, and how that is said */
function castleBoon(ct, k, n) { ct.boons[k] = (ct.boons[k] || 0) + n; return CASTLE_POWERS[k].ja + ' +' + n; }
/** choice: index into picks, or 'promise' / 'later' for someone who asks for a story */
function answerCastleVisitor(ct, choice) {
  const cur = ct.visitor, v = cur && CASTLE_VISITORS[cur.id]; if (!v) return { ok: false }; const m = computeCastleTownMetrics(ct), done = () => { ct.met[cur.id] = ct.steps; ct.visitor = null; ct.nextVisit = ct.steps + (m.best.yado ? 2 : 3); ct.updatedAt = Date.now(); };
  if (v.story) { if (choice === 'promise') { const old = ct.wish || { reward: 0, treasure: '' }; /* two devices may have promised: what the first was to bring is added to the second */ ct.wish = { storyId: cur.storyId, from: cur.id, step: ct.steps, why: cur.why || '', reward: Math.min(9999, old.reward + Math.round((90 + Math.min(120, ct.steps * 2)) * (cur.why ? 1.3 : 1))), treasure: v.treasure && !ct.treasures[v.treasure] ? v.treasure : old.treasure }; done(); return { ok: true, promise: true }; } done(); return { ok: true }; }
  const p = v.picks[choice]; if (!p) return { ok: false }; const e = p[2], got = []; if (e.boon) got.push(castleBoon(ct, ...e.boon)); if (e.growth) { ct.growth += e.growth; got.push('家が増える'); } if (e.bond) { ct.bonds[e.bond[0]] = Math.min(100, (ct.bonds[e.bond[0]] || 0) + e.bond[1]); got.push(CASTLE_PORTS[e.bond[0]].ja + 'との縁 +' + e.bond[1]); } if (e.stock) { ct.stock[e.stock[0]] = (ct.stock[e.stock[0]] || 0) + e.stock[1]; got.push(CASTLE_IMPORTS[e.stock[0]].ja + ' ×' + e.stock[1]); } if (e.festival) { ct.festivalUntil = ct.steps + 1; ct.festivalCount++; got.push('祭り'); }
  if (e.discount) { ct.met['d_' + e.discount] = 1; got.push(CASTLE_CLANS[e.discount].ja + 'と縁ができた'); } castleNote(ct, 'visitor', v.who + 'が訪れた。' + p[1]); done(); return { ok: true, line: p[1], got };
}

// ==================== GOALS ====================
/** why a guest asked for this story, in a few words for the goal list */
function castleWhy(why) { return !why ? '' : why === 'health' ? 'いちばん伸びる話' : '「' + why.slice(3) + '」を語れるただひとつの話'; }
/** the one thing the very next practice would bring, for a single quiet line over the practice screen. null when nothing is that close */
function castlePull(ct, stories) {
  if (!ct || !ct.introDone) return null; const L = [], title = id => { const s = (stories || []).find(q => q && q.id === id); return s ? s.title : ''; }, who = id => CASTLE_VISITORS[id] ? CASTLE_VISITORS[id].who : '客人', next = castleNextGold(ct)[0];
  if (ct.wish && title(ct.wish.storyId)) L.push({ k: 'wish', p: 9, t: who(ct.wish.from) + 'が「' + title(ct.wish.storyId) + '」を待っている', storyId: ct.wish.storyId }); else if (ct.visitor && title(ct.visitor.storyId)) L.push({ k: 'guest', p: 8, t: who(ct.visitor.id) + 'が「' + title(ct.visitor.storyId) + '」を聞きに来ている', storyId: ct.visitor.storyId });
  { const e = castleErrand(ct); if (e && e.story && !e.done && title(e.story)) L.push({ k: 'tanomi', p: 7.5, t: e.name + 'に「' + title(e.story) + '」を語ると、「' + castleShinaJa(e) + '」が手に入る', storyId: e.story }); }
  { const T = castleTrustSoon(ct), V = ct.voyages.slice().sort((a, b) => a.left - b.left)[0], ship = V && ct.ships.find(q => q.id === V.ship); if (T && T.left < 3) L.push({ k: 'trust', p: T.left < 2 ? 7 : 3, t: 'あと' + T.left + '話で、' + CASTLE_PORTS[T.id].ja + 'と「' + T.ja + '」になる' }); else if (V && V.left < 2) L.push({ k: 'ship', p: 1, t: 'あと' + V.left + '話で、' + (ship ? '「' + ship.name + '」' : '船') + 'が' + CASTLE_PORTS[V.port].ja + 'から戻る' }); }
  const w = Object.keys(CASTLE_WORKS).map(k => castleWorkState(ct, k)).filter(q => !q.done && q.open && !q.can && q.cost - ct.koku <= next).sort((a, b) => b.cost - a.cost)[0]; if (w) L.push({ k: 'save', p: 6, t: 'あと1話で、「' + w.step.ja + '」の普請にとりかかれる' });
  const { days, gold } = castleToday(ct); if (gold) L.push(days > 1 ? { k: 'streak', p: 5, t: '今日も語れば' + days + '日つづけて、金 +' + gold } : { k: 'streak', p: 2, t: '今日の一話めは、金 +' + gold });
  if (ct.yashiroLevel && castleGateMark(ct.totalPractices + 1)) L.push({ k: 'gate', p: 6, t: ct.totalPractices + 1 === CASTLE_GATES.row ? 'あと1話で、鳥居の道が社までつながる' : 'あと1話で、' + (ct.totalPractices + 1) + '基めの鳥居が立つ' });
  if (ct.steps % 3 === 2) L.push({ k: 'season', p: 4, t: 'あと1話で、' + ['夏が来る', '山が色づく', '雪の季節が来る', '花の季節が来る'][Math.floor(ct.steps % 12 / 3)] }); return L.sort((a, b) => b.p - a.p)[0] || null;
}
/** a sum of gold as somebody names it who has no ledger before him */
const castleRoundly = n => n < 20 ? n : n < 200 ? Math.round(n / 10) * 10 : n < 2000 ? Math.round(n / 50) * 50 : Math.round(n / 500) * 500;
/** what to look forward to, nearest first. go = what the button does; say = what goes into the words of whoever speaks of it ([goal.karo.…] and [goal.machi.…] in js/23) */
function castleGoals(ct, stories) {
  const G = [], gold = castleUsualGold(ct);
  if (ct.wish) { const s = (stories || []).find(x => x && x.id === ct.wish.storyId), v = CASTLE_VISITORS[ct.wish.from]; if (s) G.push({ k: 'wish', who: v ? v.who : '客人', t: (v ? v.who : '客人') + 'に「' + s.title + '」を語る', sub: '語ると 金 +' + castleWishGold(ct), why: castleWhy(ct.wish.why), left: 1, storyId: s.id, say: [v ? v.who : '客人', s.title, castleRoundly(castleWishGold(ct))] }); }
  { const e = castleErrand(ct), s = e && e.story && !e.done ? (stories || []).find(x => x && x.id === e.story) : null; if (e && (e.done || s)) G.push(e.done ? { k: 'tanomi', t: e.name + 'が「' + castleShinaJa(e) + '」を用意した', sub: '会いに行って、受けとる', left: .5, id: e.k } : { k: 'tanomi', who: e.name, t: e.name + 'に「' + s.title + '」を語る', sub: '語ると「' + castleShinaJa(e) + '」', left: 1, id: e.k, storyId: s.id }); else if (e) G.push({ k: 'tanomi', t: '「' + castleDoguJa(e.k) + '」　' + (e.here ? e.name + 'に会いに行く' : castleComes(e.who)), sub: castleLines('dogu.' + e.k)[1], left: 1.5, id: e.k }); }
  { const k = castleYoNow(ct); if (k) G.push({ k: 'yokai', t: '「' + castleYoName(k) + '」を鎮める', sub: ct.met.oku || castleView.failed ? 'お告げは「' + castleLines('rei.' + castleYoWord(ct, k))[0] + '」' : '山奥の宮で、お告げを聞く', left: .9, id: k, say: [castleYoName(k)] }); }
  { const d = castleHonban(ct), n = castleUntold(ct, stories).length; if (d >= 0) G.push({ k: 'honban', t: d ? '本番まで、あと' + d + '日' : 'きょうが、本番の日', sub: n ? 'まだ語っていない話が' + n + 'つ' : '会見で、つづけて語っておく', left: d <= CASTLE_HONBAN.near ? .8 : 5, ...(d ? { say: [d] } : {}) }); }
  { const idle = ct.steps > 0 && ct.ships.find(q => !ct.deals.of[q.id]), s = idle || ct.ships.find(q => ct.deals.of[q.id] && !castleTrustNext(ct, ct.deals.of[q.id])), id = s && castleDealHint(ct, s); if (id) G.push({ k: idle ? 'deal' : 'mawasu', t: CASTLE_PORTS[id].ja + 'と契約を結ぶ', sub: '「' + s.name + '」' + (idle ? 'が空いている' : 'をまわせる'), left: idle ? .7 : 2.5, id, say: [CASTLE_PORTS[id].ja, s.name] }); }
  { const T = castleTrustSoon(ct); if (T) G.push({ k: 'trust', t: CASTLE_PORTS[T.id].ja + 'と「' + T.ja + '」になるまで、あと' + T.left + '話', sub: T.does, left: T.left, id: T.id, say: [CASTLE_PORTS[T.id].ja, T.left, T.ja] }); }
  const S = castleSuggestions(ct, 8), can = S.filter(x => x.can)[0], w = Object.keys(CASTLE_WORKS).map(k => castleWorkState(ct, k)).filter(q => !q.done && q.open && !q.can).sort((a, b) => a.cost - b.cost).map(q => ({ kind: 'work', id: q.key, ja: q.step.ja, cost: q.cost }))[0]; const nm = x => x.kind === 'work' ? x.ja : CASTLE_BUILDINGS[x.type].names[x.level - 1];
  if (can) G.push({ k: 'build', t: '「' + nm(can) + (can.kind === 'work' ? '」を築く' : '」を建てる'), sub: '金 ' + can.cost, left: 0, id: can.id, kind: can.kind, say: [nm(can), can.cost] });
  if (w) { const lack = w.cost - ct.koku; G.push({ k: 'save', t: '「' + nm(w) + '」まで、あと金 ' + lack, sub: 'あと' + Math.max(1, Math.ceil(lack / gold)) + '話ほど', left: Math.max(1, Math.ceil(lack / gold)), id: w.id, kind: 'work', pct: Math.round(ct.koku / w.cost * 100), say: [nm(w), castleRoundly(lack), Math.max(1, Math.ceil(lack / gold))] }); }
  const aim = castleAim(ct); if (aim) G.push({ k: 'aim', t: '「' + aim.ja + '」まで、' + CASTLE_POWERS[aim.k].ja + 'があと' + (aim.to - aim.has), sub: '施設を建てると上がる', left: Math.min(97, Math.ceil((aim.to - aim.has) / 4)), id: aim.k, pct: Math.round(aim.has / aim.to * 100), say: [aim.ja, CASTLE_POWERS[aim.k].ja, aim.to - aim.has] });
  if (ct.yashiroLevel && ct.totalPractices < CASTLE_GATES.row) { const left = CASTLE_GATES.row - ct.totalPractices; G.push({ k: 'gate', t: '鳥居の道が社に届くまで、あと' + left + '基', sub: '1話語るたびに、1基ふえる', left: Math.min(98, left), say: [left] }); }
  const gap = castleWeakSpots(stories, typeof state === 'object' && state.healthAudit).gaps[0]; if (gap) G.push({ k: 'gap', t: '「' + gap + '」の話を書き足す', sub: 'どんな問いにも、答えられるように', left: 99, say: [gap] });
  return G.sort((a, b) => a.left - b.left);
}

// ==================== PRACTICE -> TOWN ====================
const CASTLE_MILESTONES = [100, 300, 800, 1500, 3000, 5000, 8000, 12000];

/** An answer is paid by the seconds of voice in it (js/29), as soon as it has been spoken. Half a minute is a whole one. From ten seconds on it is a practice, for which time goes by and a gate is added; less brings its share of the gold and nothing else. Whoever scores it may be away, so a score only ever adds. turn: one answer inside a mock interview; mock: the seconds that make a whole interview */
const CASTLE_SPOKEN = { gold: 120, turn: 60, full: 30, step: 10, mock: 60 };
/** what the speaker's own rating adds to an answer that has been paid for: again, solid, locked */
const CASTLE_RATED = [20, 30, 40];
const castleSpokenPart = (secs, whole = CASTLE_SPOKEN.full) => Math.min(1, secs / whole), castleScoreGold = score => Math.round(score * score / 80);
/** what a whole answer pays now, and the most its score can add to that */
function castleSpokenGold(ct) { return [castlePracticeGold(ct, CASTLE_SPOKEN.gold), castleScorePay(ct, 100)]; }
/** Work on the text of a story (js/33). word: gold for a word put in, taken out or replaced, up to most a day for one story. point and whole: for each point by which the check-up of a story, or the AI's of all of them, beats the best one so far */
const CASTLE_TEXT = { word: 1, most: 90, point: 6, whole: 30 };
/** the gold that the words of one story have brought today */
function castleEdited(ct, id) { const [day, n] = String(ct.dailyRehearseMap['e_' + id] || '').split(':'); return day === castleDayKey() ? Number(n) || 0 : 0; }
/** what such work brings. now, was: points by what was checked ('ai' for all stories together, 'ai:' and the story, or the story alone for the check-up on this device). What has no earlier points starts from these */
function castleTextGold(ct, { storyId = '', words = 0, now = {}, was = {} }) {
  const said = Math.min(words * CASTLE_TEXT.word, Math.max(0, CASTLE_TEXT.most - castleEdited(ct, storyId))); let points = 0, whole = 0;
  for (const [k, v] of Object.entries(now)) { const old = Math.max(ct.health[k] ?? -1, was[k] ?? -1), up = old < 0 ? 0 : Math.max(0, v - old); if (k === 'ai') whole += up; else points += up; }
  return { words: said, points, whole, gold: said + points * castleAsideGold(ct, CASTLE_TEXT.point) + whole * castleAsideGold(ct, CASTLE_TEXT.whole) };
}
/** the one place where gold is earned and time goes by. 'scored', 'turn', 'vr_scored', 'edited', 'audited', the rating of an answer that has been spoken (meta.spoken) and a few words only belong to a practice that is counted elsewhere or to none: they pay, and houses go up, but no day passes and no gate is added. quiet: tell nobody now; before: gold already earned quietly, told together with this */
function awardCastlePractice(reason, meta = {}) {
  const ct = ensureCastleTownState(), today = castleDayKey(), score = castleInt(meta.score, 0, 100, 72), lv = castleInt(meta.level, 0, 2, 1), secs = castleInt(meta.secs, 0, 900, 900), scored = reason === 'scored' || reason === 'vr_scored', brief = (reason === 'spoken' || reason === 'vr_mock') && secs < CASTLE_SPOKEN.step, rated = reason === 'drill' && Boolean(meta.spoken), text = reason === 'edited' || reason === 'audited' ? castleTextGold(ct, meta) : null, aside = scored || brief || rated || reason === 'turn' || Boolean(text); let base = 60, xp = 55, legs = 1, part = 1, label = '稽古';
  const once = key => { if (ct.dailyRehearseMap[key] === today) return false; ct.dailyRehearseMap[key] = today; return true; }, none = { totalGain: 0, kokuGain: 0, streakBonus: 0, xpGain: 0, koku: ct.koku, lines: [] };
  if (text) {
    const id = meta.storyId || '', was = meta.was || {}; for (const [k, v] of Object.entries(meta.now || {})) ct.health[k] = Math.max(ct.health[k] ?? 0, was[k] ?? 0, v); if (text.words) ct.dailyRehearseMap['e_' + id] = today + ':' + String(castleEdited(ct, id) + text.words).padStart(3, '0');
    if (!text.gold) { if (typeof savePersisted === 'function') savePersisted(); return none; } xp = Math.round(text.gold / 3); legs = 0; label = reason === 'edited' ? '原稿の手直し' : '話の診断';
  }
  else if (reason === 'drill') { base = (rated ? CASTLE_RATED : CASTLE_DRILL)[lv]; xp = rated ? 20 : [60, 80, 110][lv]; legs = rated ? 0 : 1; label = '話の稽古'; }
  else if (reason === 'spoken') { base = CASTLE_SPOKEN.gold; part = castleSpokenPart(secs); xp = Math.round(110 * part); legs = brief ? 0 : 1; label = '声の稽古'; }
  else if (reason === 'scored') { base = castleScoreGold(score); xp = Math.round(score * .5); legs = 0; label = '声の稽古（' + score + '点）'; }
  else if (reason === 'turn') { base = CASTLE_SPOKEN.turn; part = castleSpokenPart(secs); xp = 0; legs = 0; label = meta.label || '通し稽古の受け答え'; }
  else if (reason === 'vr_mock') { base = 260; part = castleSpokenPart(secs, CASTLE_SPOKEN.mock); xp = Math.round(160 * part); legs = brief ? 0 : Math.ceil(3 * part); label = '通し稽古'; }
  else if (reason === 'vr_scored') { base = Math.round(score * 1.2); xp = 0; legs = 0; label = '通し稽古（' + score + '点）'; }
  else if (reason === 'mastery_update') { if (!once('m_' + (meta.storyId || '_any'))) return none; base = [45, 65, 90][lv]; xp = 60; legs = 0; label = '話の見直し'; }
  else if (reason === 'quick_rehearsal') { if (!once(meta.storyId || '_any')) return none; base = 80; xp = 70; label = '音読'; }
  const kokuGain = text ? text.gold : Math.round((scored ? castleAsideGold(ct, base, undefined, computeCastleTownMetrics(ct).does.meisei) : aside && !brief ? castleAsideGold(ct, base) : castlePracticeGold(ct, base)) * part); let streakBonus = 0;
  if (!scored && !text && !castleDoneToday(ct)) { const first = castleToday(ct); ct.practiceStreakDays = first.days; ct.lastPracticeDay = today; streakBonus = first.gold; }
  const m = computeCastleTownMetrics(ct), lines = [], totalGain = castleEarn(ct, kokuGain + streakBonus), sid = typeof meta.storyId === 'string' ? meta.storyId : '';
  const yo = legs ? castleYoTold(ct, sid, { voice: meta.secs === undefined ? 0 : secs, secs: castleInt(meta.length, 0, 9999, meta.secs === undefined ? 0 : secs) }) : null; if (yo) lines.push(castleYoLine(yo));
  const road = legs ? castleMichiTold(ct, sid, yo) : null; if (road) lines.push('道のみやげ　' + CASTLE_GIFTS[road.gift][0]);
  if (!aside) { ct.totalPractices++; ct.hono.push([ct.totalPractices, sid || (reason === 'vr_mock' ? '_vr' : reason === 'spoken' ? '_tmay' : ''), Number(today.replace(/-/g, ''))]); if (ct.hono.length > CASTLE_GATES.max) ct.hono.shift(); } ct.steps += legs; ct.growth += aside ? 2 : [4, 6, 6, 12][legs] + (lv === 2 ? 1 : 0); if (legs) { ct.fuda = Math.min(CASTLE_FUDA.max, (ct.fuda || 0) + CASTLE_FUDA.practice); if (ct.asked) ct.asked.done = 1; const e = castleErrandTold(ct, sid); if (e) lines.push(e.name + 'が「' + castleShinaJa(e) + '」を用意した'); } if (sid) { ct.storyXp[sid] = (ct.storyXp[sid] || 0) + xp; if (!aside) ct.lastStoryStep[sid] = ct.steps; }
  for (let i = ct.trail.length; i <= Math.min(1199, ct.steps); i++) ct.trail[i] = ct.growth;
  castleNews(ct, aside ? 'extra' : 'practice', { id: scored ? String(score) : '', a: totalGain, t: castleShort(String(meta.storyTitle || ''), 40) }); let best = null;
  if (scored) { // a personal best is not the first score, it is the one that beats every earlier score
    const key = reason === 'vr_scored' ? '_vr' : sid || '_tmay', old = Math.max(ct.best[key] ?? -1, Number.isFinite(meta.best) ? Math.round(meta.best) : -1); ct.best[key] = Math.max(old, score);
    if (old >= 0 && score > old) { best = { from: old, to: score, gold: castleEarn(ct, 60 + Math.min(140, (score - old) * 7)) }; ct.growth += 8; const name = reason === 'vr_scored' ? '' : castleShort(String(meta.storyTitle || 'TMAY'), 40); castleNews(ct, 'best', { a: best.gold, t: JSON.stringify([name, old, score]) }); castleNote(ct, 'best', (name ? '「' + name + '」の稽古' : '通し稽古') + 'が、いままででいちばんの出来になった'); lines.push('自己ベスト ' + old + ' → ' + score + '　+' + best.gold); }
  }
  if (!aside && !ct.wish && ct.visitor && sid && ct.visitor.storyId === sid) answerCastleVisitor(ct, 'promise'); // told before being asked
  if (!aside && ct.wish && sid && ct.wish.storyId === sid) { const w = ct.wish, v = CASTLE_VISITORS[w.from], g = castleEarn(ct, castleWishGold(ct)); ct.wish = null; ct.growth += 8; castleBoon(ct, 'meisei', CASTLE_FAME.wish); if (v && v.port) ct.bonds[v.port] = Math.min(100, (ct.bonds[v.port] || 0) + 18); const tr = w.treasure && castleTreasure(ct, w.treasure) ? w.treasure : ''; const who = v ? v.who : '客人', face = castleKataTo() === w.from, title = castleShort(String(meta.storyTitle || ''), 40); castleNews(ct, face ? 'wish' : 'uwasa', { id: w.from, a: g, t: tr }); castleNote(ct, 'wish', face ? who + 'に「' + title + '」を語った' : '「' + title + '」が、人づてに' + who + 'へ届いた'); lines.push(who + (face ? 'が喜んだ +' : 'の耳にも、この話が届いた +') + g); }
  if (text) { const q = castleShort(String(meta.storyTitle || ''), 30), id = meta.storyId, up = k => (meta.now || {})[k] > (meta.was || {})[k]; lines.push(reason === 'audited' ? (text.whole ? '総合の診断 ' + meta.was.ai + ' → ' + meta.now.ai : '話の診断が、あわせて' + text.points + '点上がった') : text.points && up(id) ? '「' + q + '」の診断 ' + meta.was[id] + ' → ' + meta.now[id] : '「' + q + '」の手直し'); }
  const home = legs ? advanceCastleVoyages(ct, legs) : []; for (const h of home) if (h.up) lines.push(CASTLE_PORTS[h.port].ja + 'と「' + CASTLE_TRUST[h.up - 1].ja + '」になった'); if (home.length) lines.push((home.length > 1 ? '船が' + home.length + '隻戻った +' : CASTLE_PORTS[home[0].port].ja + 'から船が戻った +') + home.reduce((a, h) => a + h.gold, 0)); if (!aside && ct.yashiroLevel) lines.push('鳥居が1基ふえた（' + ct.totalPractices + '基め）'); if (!home.length && ct.voyages.length && legs) { const v = ct.voyages.slice().sort((a, b) => a.left - b.left)[0]; lines.push('あと' + v.left + '話で' + CASTLE_PORTS[v.port].ja + 'の船が着く'); }
  if (legs && inviteCastleVisitor(ct, state.stories, state.mastery, sid)) lines.push(CASTLE_VISITORS[ct.visitor.id].who + 'が訪ねてきた');
  if (!lines.length) lines.push(brief ? CASTLE_SPOKEN.step + '秒話すと、稽古1回になる' : rated ? 'つぎに語る日が決まった' : !scored ? '城下に新しい家が建つ' : meta.late && meta.storyTitle ? '「' + castleShort(String(meta.storyTitle), 30) + '」の採点は' + score + '点' : score + '点の採点が届いた'); ct.recentLog = [{ ts: Date.now(), label: label + (meta.storyTitle ? ' · ' + castleShort(String(meta.storyTitle), 30) : ''), delta: totalGain }, ...ct.recentLog].slice(0, 12); ct.updatedAt = Date.now();
  if (typeof savePersisted === 'function') savePersisted(); if (!meta.quiet && typeof onCastlePracticed === 'function') onCastlePracticed({ totalGain: totalGain + (meta.before || 0), lines, home, best, aside, yo });
  return { yo, best, totalGain, kokuGain, streakBonus, xpGain: xp, koku: ct.koku, lines, label };
}

/** population has been counted by the 3D town: remember it, and celebrate the round numbers once */
function recordCastleCensus(ct, houses, pop) {
  if (!ct.seen) while (ct.milestone < CASTLE_MILESTONES.length && pop >= CASTLE_MILESTONES[ct.milestone]) ct.milestone++; // the first count is only a count
  ct.seen = { growth: ct.growth, steps: ct.steps, pop, houses }; let hit = 0; while (ct.milestone < CASTLE_MILESTONES.length && pop >= CASTLE_MILESTONES[ct.milestone]) { hit = CASTLE_MILESTONES[ct.milestone]; ct.milestone++; }
  if (hit) { castleNote(ct, 'people', '城下に暮らす人が' + hit + '人をこえた'); ct.festivalUntil = Math.max(ct.festivalUntil, ct.steps + 1); if (hit >= 1500) castleTreasure(ct, hit >= 5000 ? 'fumi' : 'tane'); } return hit;
}
