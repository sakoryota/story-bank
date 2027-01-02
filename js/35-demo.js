// Module 35: The app without a passphrase, for somebody who only wants to look (?demo=1). Twelve stories that never happened stand in for the owner's.
// index.html gives the page a store of its own before anything else runs, so nothing a visitor does can reach a real vault, and it is forgotten with the page.
// tools/castle/preview.mjs and the tests start the town from here as well: castleDemo({ practise: 60 }).

// ==================== STORIES NOBODY LIVED ====================
/** both titles and results, then everything the practice screens show. open to result is the script that is read aloud, about a minute */
const DEMO_STORIES = [
  {
    ja: ['夜中に止まった配信を、朝までに戻した話', '4時間で復旧'], en: ['The night I brought the live stream back', 'Back in 4 hours'], cluster: 'Execution & Ownership', lp: 'Ownership',
    hook: '地球の裏側のチームの障害を、自分が引き受けた。', context: '土曜の深夜、4万人が見ていた中継の画面が止まった。', beats: ['その日に変わった設定をひとつ見つけた', '許可をもらって元に戻し、15分ごとに状況を書いた', '再発を防ぐ確認を仕組みにした'], close: '担当を待つより、はっきりした問いで誰かを起こす。',
    q: 'Tell me about a time you took ownership of something that was not yours.',
    open: 'I once took ownership of an outage that belonged to a team on the other side of the world.', st: 'It was a Saturday, around midnight. Forty thousand people were watching a concert on our service when the picture froze. The team that ran it was asleep in another time zone.',
    action: 'I looked at what had changed that day, and I found one setting that had been raised by hand. I called my manager and told her what I knew and what I did not know. I asked for permission to roll it back. While we waited, I wrote a short update every fifteen minutes, so the support team never had to guess.', result: 'We were back in four hours, before the second show. The next week I added a check that blocks that setting. It has not happened since.',
    end: 'I would rather wake someone up with a clear question than wait for the right owner.', probes: { iLine: 'I found the change, I asked for the rollback, and I wrote the check.', tradeoff: 'Restarting everything was faster, but it would have hidden the cause.', data: 'Four hours to recover, and one hour without errors before I left.', diff: 'I would set up someone on call before the event, not after it.' }
  },
  {
    ja: ['三つの部署の言い分を、一枚の図にまとめた話', '承認まで6週→9日'], en: ['One drawing for three departments', 'Approval in 9 days, not 6 weeks'], cluster: 'Leadership & Influence', lp: 'Earn Trust',
    hook: '三つの部署の心配ごとを、一枚の絵にして話をまとめた。', context: '新しい申し込み画面が、三つの部署の間で6週間止まっていた。', beats: ['一人ずつ会って、困りごとを聞いた', '全員の話を一枚の図に描いた', '図の上で、ずれている所だけを決めた'], close: '自分の心配が描いてある計画なら、人は信じてくれる。',
    q: 'Describe a time you brought people with different views together.',
    open: 'I got three departments to agree by drawing one picture of what each of them was worried about.', st: 'A new sign-up page had been stuck for six weeks. Sales wanted it short, legal wanted it complete, and support was afraid of the phone calls.',
    action: 'I stopped the meetings and saw each person alone for half an hour. I asked only one question: what goes wrong for you if we do this? Then I drew the whole journey on one sheet and marked every worry where it happened. When they saw it together, only two marks overlapped. We talked about those two and nothing else.', result: 'We had approval in nine days. The page went live the same month, and the drawing became the first step of every new project.',
    end: 'People trust a plan when they can find their own worry in it.', probes: { iLine: 'I met each person, and I drew the sheet myself.', tradeoff: 'I could have asked a director to decide. It would have been quick, and nobody would have believed in it.', data: 'Nine days for the approval, after six weeks without one.', diff: 'I would invite support on the first day.' }
  },
  {
    ja: ['誰も読まない報告書を、やめた話', '月40時間を削減'], en: ['Ending a report nobody read', '40 hours a month saved'], cluster: 'Execution & Ownership', lp: 'Invent and Simplify',
    hook: '毎週20ページの報告書を、三つの数字に置きかえた。', context: '4人がかりで、毎週10時間。頼んだ人は、二年前に辞めていた。', beats: ['読んでいる人を数えた', '一週だけ止めて、確かめた', '必要な数字3つだけを残した'], close: '直す前に、無くなって困る人がいるかを確かめる。',
    q: 'Tell me about something you simplified.',
    open: 'I replaced a weekly report of twenty pages with three numbers.', st: 'Four of us spent ten hours every week on it. It had been started for a manager who had left two years before.',
    action: 'I counted who opened the file, and it was three people out of sixty. I told my manager I wanted to try something. We skipped one week and waited. Nobody wrote to us. I then asked the three readers what they looked for, and each of them named one number. I put those three on a page that updates by itself.', result: 'We saved forty hours a month, and the three readers now see their numbers every morning instead of every Friday.',
    end: 'Before I improve something, I check whether anybody would miss it.', probes: { iLine: 'I counted the readers and suggested the week without a report.', tradeoff: 'I could have made it shorter. Then we would still be making it.', data: 'Three readers out of sixty, and forty hours a month.', diff: 'I would have asked who reads it in my first month there.' }
  },
  {
    ja: ['新人が三日で独り立ちした仕組みの話', '立ち上がり3週→3日'], en: ['New hires on their own in three days', 'Ramp-up in 3 days, not 3 weeks'], cluster: 'Leadership & Influence', lp: 'Hire and Develop the Best',
    hook: '新しい人が仕事を始めるまでの3週間を、3日に縮めた。', context: '毎月一人ずつ人が入り、道具の準備と許可待ちに、時間を取られていた。', beats: ['隣に座って、止まった所を全部書いた', '上から順に、止まらないように直した', '次の新人に、手順を直してもらった'], close: '教える前に、じゃまな物をどける。',
    q: 'How have you helped someone grow?',
    open: 'I cut the time a new colleague needed to start real work from three weeks to three days.', st: 'We were hiring one person a month, and each of them spent three weeks setting up tools and asking for access.',
    action: 'I sat next to the next new person for two days and wrote down every moment she had to stop. There were thirty-one. I sorted them by the time they cost and removed the first ten, one after another. Then I asked her to correct the guide herself, because she knew better than I did where it was unclear.', result: 'The person after her finished a real task on the third day. Now the newest member always owns the guide.',
    end: 'I try to remove what is in the way before I start teaching.', probes: { iLine: 'I watched, I made the list, and I fixed the first ten.', tradeoff: 'A mentor for everybody would have been kinder, but we did not have the people.', data: 'Thirty-one stops, three weeks before, three days after.', diff: 'I would measure the first week of every new person from the start.' }
  },
  {
    ja: ['お客さまの一言で、画面を作りなおした話', '問い合わせ -58%'], en: ['One customer, one sentence, one new screen', '58% fewer questions'], cluster: 'Execution & Ownership', lp: 'Customer Obsession',
    hook: 'お客さまの一言で、自慢の画面を捨てた。', context: '支払いの画面は整って見えたのに、毎月、何百もの問い合わせが来ていた。', beats: ['電話の録音を20件聞いた', '取り消せることを、押す前に見せた', '一週間、半分の人にだけ出して比べた'], close: '答えは、もうお客さまが言っていた。聞くだけでよかった。',
    q: 'Tell me about a time a customer changed your mind.',
    open: 'One sentence from a customer made me throw away a design I was proud of.', st: 'Our payment page looked clean, but we were getting hundreds of questions about it every month. I thought the text was the problem.',
    action: 'I listened to twenty support calls. In the seventh one, a man said, I am afraid to press it. That was it. Nobody could see that a payment can be cancelled. I put that line right above the button, and I moved my beautiful picture out of the way. We showed the new page to half of the visitors for a week.', result: 'Questions went down by fifty-eight percent, and more people finished paying. We kept it, and I now listen to calls before I draw anything.',
    end: 'The customer had already told us. I only had to listen.', probes: { iLine: 'I listened to the calls and changed the page.', tradeoff: 'Rewriting the help page was cheaper, but nobody reads it at that moment.', data: 'Twenty calls, half of the visitors, one week, fifty-eight percent.', diff: 'I would listen first and design second.' }
  },
  {
    ja: ['反対したうえで、全力でやりきった話', '期日どおり公開'], en: ['I disagreed, then gave it everything', 'Launched on the day'], cluster: 'Leadership & Influence', lp: 'Have Backbone; Disagree and Commit',
    hook: '公開の前倒しに反対した。通らなかった後は、成功させる側に回った。', context: '展示会に合わせて、公開を二週間早めたいと言われた。準備は足りなかった。', beats: ['危ない点を、数字で伝えた', '決まった後は、理由を探すのをやめた', '危ない点から順に、先に片づけた'], close: '反対した人が、いちばん危ない所を知っている。だから、いちばん手伝う。',
    q: 'Tell me about a time you disagreed with a decision.',
    open: 'I argued against moving a launch forward, and when I lost, I made sure it worked.', st: 'Our director wanted to open two weeks early because of a trade fair. I thought we were not ready, and I had numbers to show it.',
    action: 'I said so clearly, in the meeting and with the open defects on one page. She listened, and she decided to go. After that I did not mention my doubts again. I took my own list of risks and turned it into the work plan. We fixed the four worst ones first, and I prepared a way to switch the new part off in one minute.', result: 'We launched on the day, and we used the switch only once, for ten minutes. No customer wrote to us about it.',
    end: 'Whoever disagreed knows best what could go wrong, so that person should help the most.', probes: { iLine: 'I made the case, and then I owned the plan.', tradeoff: 'I could have kept arguing. It would have cost us the days we needed.', data: 'Two weeks earlier, four serious defects closed, ten minutes on the switch.', diff: 'I would bring the switch into the discussion. It might have changed how we talked.' }
  },
  {
    ja: ['半分の予算で、倍の速さにした話', '費用 -52%'], en: ['Half the budget, twice the speed', 'Cost down by 52%'], cluster: 'Scale & Architecture', lp: 'Frugality',
    hook: '機械を買い足さず、返すことで、夜の計算を倍の速さにした。', context: '夜の集計が朝に間に合わず、機械を増やす見積もりが出ていた。', beats: ['どこで待っているかを測った', '同じ計算を一度だけにした', '余った機械を返した'], close: 'お金の前に、順番を疑う。',
    q: 'Tell me about a time you did more with less.',
    open: 'I made a nightly job twice as fast by giving machines back instead of buying more.', st: 'The job had to finish before eight in the morning, and it kept missing. We had a quote on the table to double the machines.',
    action: 'I asked for one week before we signed. I measured where the time went, and most of it was waiting: the same table was being calculated nine times by nine different steps. I calculated it once and let the others read it. Then I ran old and new side by side for three nights and compared every number.', result: 'It finished at four in the morning on half the machines, and the cost went down by fifty-two percent.',
    end: 'I look at the order of the work before I look at the budget.', probes: { iLine: 'I measured it, I changed the order, and I proved the numbers were the same.', tradeoff: 'More machines would have been safe for a year. After that we would have had the same talk again.', data: 'Nine calculations became one, and three nights side by side.', diff: 'I would put the measurement in place for good, so that we see it coming.' }
  },
  {
    ja: ['数字のずれを、三日追いかけた話', '誤差 0.02%→0'], en: ['Three days after a number that was off', 'From 0.02% off to zero'], cluster: 'Scale & Architecture', lp: 'Dive Deep',
    hook: '0.02%のずれを、三日追いかけた。その値打ちはあった。', context: '二つの画面の売上が、いつもほんの少し合わなかった。みんな、それに慣れていた。', beats: ['一日ずつ、一件ずつに分けた', '夜中の0時をまたぐ注文だけが違った', '時計の扱いを一か所にまとめた'], close: '誰も説明できない小さな差は、小さくない。',
    q: 'Tell me about a time you had to look deep into a problem.',
    open: 'I spent three days on a difference of two hundredths of a percent, and it was worth it.', st: 'Two screens showed the same sales, and they never matched exactly. Everybody had learned to live with it.',
    action: 'I split the data by day, then by hour, and then by single order. Every wrong order had been placed within a few minutes of midnight. One system used the local clock and the other used London time. So I looked for other places with the same mistake, and I found five. I moved all of them to one shared function and wrote a test for midnight.', result: 'The gap went from two hundredths of a percent to zero. One of the five was a tax report, which would have been a much bigger problem in April.',
    end: 'A small difference that nobody can explain is not small.', probes: { iLine: 'I traced the orders and I found the other five.', tradeoff: 'I could have rounded the numbers. It would have hidden the tax report.', data: 'Six places, one cause, two hundredths of a percent.', diff: 'I would ask for help on the second day. A colleague knew about the clocks.' }
  },
  {
    ja: ['知らない分野に、二週間で飛びこんだ話', '試作を12日で'], en: ['Two weeks in a field I knew nothing about', 'A prototype in 12 days'], cluster: 'Execution & Ownership', lp: 'Learn and Be Curious',
    hook: '二週間で倉庫の道具を作ることになった。倉庫には、入ったこともなかった。', context: '詳しい人は辞めた後で、15日目には、お客さまが試作を見に来る。', beats: ['倉庫で三日、一緒に働いた', '毎日いちばん分からないことを一つ調べた', '紙の試作から始めた'], close: '現場で、分からないと言う。それがいちばん早い。',
    q: 'Tell me about a time you had to learn something quickly.',
    open: 'I had two weeks to design a tool for a warehouse, and I had never been inside one.', st: 'The person who knew the subject had left, and the customer was coming to see a prototype on the fifteenth day.',
    action: 'I asked if I could work there. For three days I carried boxes with the night team and asked questions all the time. Every evening I wrote down the one thing I understood least, and the next morning I started with it. On the fifth day I had a version on paper. The team laughed at it, and then they corrected it with a pen.', result: 'We had a working prototype on the twelfth day. The customer kept the button that the night team had drawn.',
    end: 'I learn fastest where the work is done, and by saying what I do not know.', probes: { iLine: 'I went there, I asked, and I drew the first version.', tradeoff: 'Reading would have been more comfortable, and I would have built the wrong thing.', data: 'Three days on site, five days to paper, twelve to a prototype.', diff: 'I would bring an engineer along on the first day.' }
  },
  {
    ja: ['失敗を最初に打ち明けた話', '返事11通、多くは「ありがとう」'], en: ['Being the first to say it was my mistake', '11 replies, most of them thanks'], cluster: 'Leadership & Influence', lp: 'Earn Trust',
    hook: '300人に間違った案内を送り、誰かが気づく前に、自分から言った。', context: '支払いのお知らせを、違う名簿に送っていた。気づいたのは、2分後。', beats: ['10分で、分かっていることだけを伝えた', '300人全員に、自分の名前で謝った', '同じ間違いができない形に変えた'], close: '悪い知らせは、抱えた時間だけ悪くなる。',
    q: 'Tell me about a mistake you made.',
    open: 'I sent the wrong message to three hundred customers, and I told everyone before anyone noticed.', st: 'It was a reminder about a payment, and I had picked the wrong list. I saw it two minutes after I pressed send.',
    action: 'My first thought was to check again. Instead, I wrote to my manager and to support within ten minutes and said what had happened, who was affected, and what I did not know yet. Then I wrote to all three hundred people, with my own name under it. The next day I changed the tool, so that it shows the list and asks for the number of people before it sends.', result: 'Eleven people answered, and most of them said thank you. The new step has stopped two wrong messages since then, and neither of them was mine.',
    end: 'Bad news gets worse with every hour that I keep it.', probes: { iLine: 'It was my mistake, my message, and my change to the tool.', tradeoff: 'We could have waited for complaints. I did not want people to find out by themselves.', data: 'Ten minutes to tell the team, three hundred letters, eleven replies.', diff: 'I would have built that step before I needed it.' }
  },
  {
    ja: ['十年後の形から逆算した話', '利用者 8倍'], en: ['Working back from ten years ahead', '8 times the users'], cluster: 'Scale & Architecture', lp: 'Think Big',
    hook: 'ボタンを一つ足してと言われて、十年後の話を持っていった。', context: '小さな予約の道具を、毎月つぎはぎで直していた。直すたびに、次が難しくなった。', beats: ['十年後の利用者の一日を、物語で書いた', 'そこから要らない物を消した', '最初の三か月ぶんだけを作った'], close: '遠くを決めると、今日やらないことが決まる。',
    q: 'Tell me about a time you thought bigger than the task.',
    open: 'I was asked to add a button, and I came back with a story set ten years from now.', st: 'We had a small booking tool for one city. Every month we patched it for one more clinic, and every patch made the next one harder.',
    action: 'I wrote two pages about one day of a patient ten years from now. She never calls, and she never fills in the same form twice. We read it together, and I asked which of our plans still made sense. Half of them did not. We dropped those, and we built only the first three months of the rest: one record that every clinic could share.', result: 'A new clinic now takes a day instead of a month. Two years later we had eight times as many users, and we have not had to start over.',
    end: 'Looking far ahead mostly tells me what I should not do today.', probes: { iLine: 'I wrote the story and I asked the question.', tradeoff: 'The button was wanted now. We built it as well, in two days, and we knew it would go away.', data: 'One day for a clinic instead of a month, and eight times the users.', diff: 'I would invite a real patient to read the story.' }
  },
  {
    ja: ['決めきれない会議を、五分で決めた話', '決定まで5分'], en: ['Five minutes to end a stuck meeting', 'Decided in 5 minutes'], cluster: 'Execution & Ownership', lp: 'Bias for Action',
    hook: '「間違えたら、いくらかかる？」と聞いて、三週間の会議を終わらせた。', context: '入口の画面の二つの案で、8人の意見が割れていた。公開は、それを待っていた。', beats: ['間違えた時に戻せるかを確かめた', '一週間だけ片方で出すと決めた', '戻す日を先に予定に入れた'], close: '戻せる決定は、早く決める。',
    q: 'Tell me about a time you had to act before you had all the information.',
    open: 'I ended a meeting that had lasted three weeks by asking what it would cost us to be wrong.', st: 'Eight people could not agree on one of two designs for our home page. Both had good arguments, and the launch was waiting.',
    action: 'I asked how long it would take to change it back. The answer was ten minutes. So I said, then we do not need to be right today. I suggested that we take the first design for one week, and I put the date to look at it again into the calendar before anyone could object. I also wrote down which number would make us switch.', result: 'We decided in five minutes. A week later the number was fine, nobody wanted to talk about it any more, and the launch was already over.',
    end: 'If we can undo it, I would rather decide today and look again next week.', probes: { iLine: 'I asked the question and I set the date.', tradeoff: 'We could have tested both first. It would have taken longer than being wrong.', data: 'Eight people, three weeks, five minutes.', diff: 'I would ask that question in the first meeting.' }
  }
];

/** the introduction every interview begins with */
const DEMO_INTRO = [
  { num: '1', tag: 'Hook', time: '20s', text: 'I turn things that people avoid into things they look forward to. For the last six years I have done that with software.' },
  { num: '2', tag: 'Path', time: '30s', text: 'I started in customer support, where I learned to listen. Then I moved into product, because I was tired of explaining the same screen every day and wanted to change it.' },
  { num: '3', tag: 'Proof', time: '35s', text: 'My last project was a booking tool for clinics. A new clinic used to take us a month. Now it takes a day, and eight times as many people use it.' },
  { num: '4', tag: 'Why here', time: '20s', text: 'I am looking for a team that works close to its customers, and that decides quickly when a decision can be undone.' }
];

function demoVault(lang = 'ja') {
  const k = lang === 'en' ? 'en' : 'ja', n = DEMO_STORIES.length;
  return {
    VAULT_UPDATED_AT: 1, DEFAULT_TMAY: { general: DEMO_INTRO, mobility: DEMO_INTRO },
    DEFAULT_STORIES: DEMO_STORIES.map((s, i) => ({
      id: 'D' + (i + 1), num: String(i + 1).padStart(2, '0'), cluster: s.cluster, title: s[k][0], metric: s[k][1], hook: k === 'en' ? s.open : s.hook, context: k === 'en' ? s.st : s.context, beats: k === 'en' ? s.action.match(/\S.*?[.?!](?= |$)/g).slice(0, 3) : s.beats, close: k === 'en' ? s.end : s.close,
      lps: [{ lp: s.lp, role: 'Primary', jp: s.hook, leadEn: s.open, closeEn: s.end }], probes: { ...s.probes }, script: { open: s.open, st: s.st, action: s.action, result: s.result }, memo: '', practiceHistory: []
    })),
    BLIND_PROMPTS: DEMO_STORIES.map((s, i) => ({ id: 'q' + (i + 1), lp: s.lp, q: s.q, hint: k === 'en' ? 'One thing that you decided yourself.' : '自分が決めたことを、ひとつ。', lead: 'D' + (i + 1), alts: ['D' + ((i + 3) % n + 1)] }))
  };
}

// ==================== STARTING ====================
/** the whole app with the made-up vault. practise: how many stories have been told already, build: false leaves the gold unspent, hour: a time of day in place of the clock, intro: true shows the opening */
window.castleDemo = (o = {}) => {
  bootAppWithPayload(demoVault(o.lang), null);
  if (o.practise) castleDemoPlay(o.practise, o.build !== false); if (o.koku) state.castleTown.koku = o.koku; if (o.hour) state.castleTown.lighting = o.hour; if (o.intro !== true) state.castleTown.introDone = true;
};
/** play n practices, spending sensibly along the way */
window.castleDemoPlay = (n, build = true) => {
  const ct = ensureCastleTownState(), hold = window.onCastlePracticed, him = CASTLE_KAIKEN.who; window.onCastlePracticed = undefined; ct.met[him] = 1e9; /* the envoy has never been here: whoever looks in meets him first */ for (let i = 0; i < n; i++) {
    const s = ct.wish ? ct.wish.storyId : 'D' + (i % DEMO_STORIES.length + 1); awardCastlePractice(i % 10 === 9 ? 'vr_mock' : 'drill', { storyId: s, storyTitle: (state.stories.find(q => q.id === s) || {}).title, level: i % 3 ? 2 : 1, score: 80 }); if (ct.visitor) answerCastleVisitor(ct, CASTLE_VISITORS[ct.visitor.id].story ? 'promise' : i % 2); if (!build) continue;
    for (let k = 0; k < 5; k++) { let did = false; for (const f of castleFreeShips(ct)) { const P = Object.keys(CASTLE_PORTS).filter(p => castlePortState(ct, p).open && !castlePortState(ct, p).busy && castleShipCan(f.type, p)), p = P[(i * 7 + k) % P.length]; if (p) did = launchCastleVoyage(ct, p, f.id, bestCastleCargo(ct, p, CASTLE_SHIPS[f.type].hold), bestCastleGuard(ct, p)).ok || did; } if (ct.ships.length < computeCastleTownMetrics(ct).shipSlots) for (const t of ['shuin', 'bezai']) if (buyCastleShip(ct, t).ok) { did = true; break; } for (const c of Object.keys(CASTLE_CLANS)) if (ct.koku > castlePactCost(ct, c) * 1.6 && signCastlePact(ct, c).ok) did = true; const W = Object.keys(CASTLE_WORKS).map(q => castleWorkState(ct, q)).filter(w => !w.done && w.open).sort((a, b) => a.cost - b.cost)[0]; if (W && W.cost < 260 + i * 26 && !W.can) break; const g = W && W.can ? { kind: 'work', id: W.key } : castleSuggestions(ct, 3).filter(q => q.can)[0]; if (g) did = (g.kind === 'work' ? upgradeCastleWork(ct, g.id) : buildCastlePlot(ct, g.id, g.type)).ok || did; if (!did) break; }
  } window.onCastlePracticed = hold; delete ct.met[him]; return ct;
};

// ==================== THE DOOR FOR VISITORS ====================
/** ?demo=1, with town=0…200 stories told already, lang=ja, en or both, and hour=morning, day, golden, dusk or night */
const DEMO_TOWNS = [0, 30, 60, 150];
function startDemo(q) {
  const n = Math.min(200, Math.max(0, parseInt(q.get('town') ?? '60', 10) || 0)), lang = ['ja', 'en', 'both'].includes(q.get('lang')) ? q.get('lang') : /^ja/.test(navigator.language || '') ? 'ja' : 'en';
  castleDemo({ practise: n, intro: n === 0, hour: q.get('hour') || 'auto', lang }); { const ct = state.castleTown; ct.news = ct.news.filter(n => n.k !== 'home'); /* no ship to wait for before the first step */ ct.koku = Math.max(ct.koku, ct.news.reduce((a, n) => a + Math.max(0, n.a), 0)); /* what the last stories have brought is in the purse, to be spent */ } setCastleLang(lang); if (n) castleView.hail = ['ここは、あなたの城下', '町へおりて、だれかに話しかける']; switchView('castle'); document.documentElement.classList.remove('is-opening');
  const el = document.createElement('p'), to = k => { const p = new URLSearchParams(q); p.set('town', k); return '?' + p; }; el.className = 'ct-mihon';
  el.innerHTML = `<span><u>見本の町　語った話</u>${DEMO_TOWNS.map(k => `<a href="${to(k)}"${k === n ? ' aria-current="page"' : ''} data-raw>${k}</a>`).join('')}</span><button type="button">1話、語ったことにする</button>`;
  el.querySelector('button').addEventListener('click', () => { const ct = state.castleTown, s = state.stories[ct.totalPractices % state.stories.length]; if (castleView.world && !castleView.skip) awardCastlePractice('drill', { storyId: ct.wish ? ct.wish.storyId : s.id, storyTitle: ct.wish ? '' : s.title, level: 2, score: 70 + Math.floor(Math.random() * 26) }); });
  document.querySelector('#view-castle .ct-info').append(el);
}
/** the town was asked to speak another language: the stories and the rest of the app follow it */
function demoSpeak(lang) {
  const en = lang === 'en'; state.langMode = en ? 'en' : 'bilingual'; document.getElementById('lang-label').textContent = en ? 'EN Only' : 'EN + JP';
  for (const told of demoVault(lang).DEFAULT_STORIES) { const s = state.stories.find(q => q.id === told.id); if (s) for (const k of ['title', 'metric', 'hook', 'context', 'beats', 'close']) s[k] = told[k]; }
  renderCastleHud();
}
/** the AI answers only the owner of a vault, who pays for it */
/** What the editor of the writing desk (js/41) would say about a few lines. It comes as the real one does, a piece at a time */
const DEMO_EDITOR = {
  'D6 script.open#1': `@@see
「負けた」で終わって聞こえる。反対した理由と、その後に何を引き受けたかが、ひと息に詰まっている。
@@try 二つに分けて、言い切る
I told them it was too early. When they went ahead anyway, I made sure it worked.
@@means
早すぎる、とはっきり伝えた。それでも進むと決まったので、必ずうまくいくようにした。
@@why
言いやすくなり、間が取れる。「公開日」の話だとは、次の文で分かる。
@@try 引き受けた事を先に
I made a launch work that I had argued against.
@@means
自分が反対した公開を、自分の手で成功させた。
@@why
いちばん短く、先が気になる。反対の中身は、あとの文にまかせる。
@@try 場面が見えるように
I lost the argument about a launch date, so I picked up my own list of risks and got to work.
@@means
公開日の議論には負けた。だから自分の心配ごとの表を手に、仕事にかかった。
@@why
姿が見える。すこし長いので、list of risks の前で息を継ぐ。
@@ask
会議で「早すぎる」と言ったとき、いちばん強く出した数字は何だった？`,
  'D6 script.action#1': `@@see
「はっきり言った」は自分の評価で、聞き手には姿が見えない。紙が一枚あったことのほうが強い。
@@try 見せた物から始める
I put the open defects on one page and showed it in the meeting.
@@means
残っている不具合を一枚にまとめて、会議で見せた。
@@why
何をしたかが見える。「はっきり言った」は言わなくても伝わる。
@@try 口にした言葉を入れる
I said it in the meeting: we're not ready, and here is the page that shows it.
@@means
会議で言った。「まだ準備ができていません。この一枚が証拠です」。
@@why
その場の声が聞こえる。here is the page をゆっくり言う。
@@try いちばん短く
I made my case once, with one page of open defects.
@@means
言い分は一度だけ、不具合の一枚と一緒に伝えた。
@@why
一度で引いた人だと分かり、次の「決まった後は言わなかった」につながる。`,
  'D6 script.open#1 en': `@@see
It sounds as if the story ends at “I lost”. The reason you disagreed and what you took on afterwards are squeezed into one breath.
@@try Two short sentences
I told them it was too early. When they went ahead anyway, I made sure it worked.
@@why
Easier to say, and it leaves room for a pause. That it is about a launch comes out in the next sentence.
@@try What you took on, first
I made a launch work that I had argued against.
@@why
The shortest, and it makes people curious. The argument itself can wait.
@@try So that one can see it
I lost the argument about a launch date, so I picked up my own list of risks and got to work.
@@why
One can see you do it. It is a little long, so breathe before “list of risks”.
@@ask
When you said it was too early, which number did you lean on most?`,
  'D6 script.action#1 en': `@@see
“Clearly” is your own verdict, and a listener cannot see it. The single page you brought is stronger.
@@try Begin with what you showed
I put the open defects on one page and showed it in the meeting.
@@why
One sees what you did. Nobody has to be told that you were clear.
@@try In your own words at the table
I said it in the meeting: we're not ready, and here is the page that shows it.
@@why
Your voice is in the room. Say “here is the page” slowly.
@@try As short as it gets
I made my case once, with one page of open defects.
@@why
It shows that you said it once and then let go, which leads straight to the next sentence.`,
  'D6 survey en': `@@see
What you did after you lost the argument stays with me. What you disagreed about is vague, so it is hard to see what you were up against.
@@spot script.open#1
It says three things in one breath. Cut in two, the opening stands.
@@spot script.action#1
“Clearly” is your own verdict. Show the one page first.`,
  'D6 survey': `@@see
反対した後の働きぶりは、よく残る。ただ、反対の中身がぼんやりしていて、何と戦ったのかが見えにくい。
@@spot script.open#1
ひと息に三つのことを言っている。二つに分けると、出だしが立つ。
@@spot script.action#1
「はっきり言った」は自分の評価。見せた一枚の紙を先に出す。`
};
async function demoEditor(where, hear) {
  const text = DEMO_EDITOR[soudan.id + ' ' + where + (soudanJa() ? '' : ' en')]; await aiSleep(.9); if (!text) return { text: '', error: aiSays('The AI is switched off in this demo. The opening of story 6 has an answer to look at.', 'この見本では、AIは動かない。6番の話の出だしだけ、返事の見本がある。') };
  for (let n = 0; n < text.length; n += 9) { hear(text.slice(0, n + 9)); await aiSleep(.016); } return { text, by: '', model: aiSays('A sample answer', '返事の見本'), thought: '', tokens: null };
}
const demoRefusal = () => new Response(JSON.stringify({ error: { message: aiSays('The AI is switched off in this demo.', 'この見本では、AIは動かない。'), retryable: false } }), { status: 403, headers: { 'Content-Type': 'application/json' } });
