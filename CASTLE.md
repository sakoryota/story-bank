# Castle Town: how it is made and what breaks easily

Read this before you change `js/17-…` to `js/27-…`, `js/31-…`, `js/34-…`, `js/37-…` to `js/44-…`, `js/castle/`, `tools/castle/`, `assets/castle/` or `styles/castle.css`. `ARCHITECTURE.md` covers the rest of Story Bank.

## What the game is for

Castle Town exists so that its owner practices interview stories. These rules follow from that, and the owner has agreed to each of them.

- Gold comes only from work on the stories: telling them aloud, knowing what is in them, improving their text, and raising their check-up. Pastimes, guests and gifts never pay gold. The gaming house is played with wooden tags.
- Work on a text (`edited`, `audited`, `js/33-text-work.js`) pays gold and lets houses go up, but no time passes and no gate is added: only a voice does that. The words of one story bring at most `CASTLE_TEXT.most` a day, and a check-up pays only for points beyond the best ones so far (`ct.health`).
- Nothing moves while the player is away. Ships, guests and seasons advance by one step per practice.
- Nothing is taken away. A voyage that goes badly brings a delay or a smaller profit.
- Every practice changes the town in a way that can be seen.
- An answer is paid for when it has been spoken, by its seconds of speech (`js/29-voice.js`), whether or not the AI is there to score it. Silence brings nothing: no gold, no gate, no step. Ten seconds of speech count as a practice, thirty bring the whole sum (`CASTLE_SPOKEN`). The score comes later and only adds: `spoken` then `scored`, and for a mock interview `turn` for each answer, `vr_mock` for the whole, `vr_scored` for the verdict. Only `spoken`, `vr_mock` and the drill count as a practice, so a score adds no gate and moves no ship.
- A new town starts nearly empty: 84 houses, 340 people, 180 gold and two plots. Keep that start.
- Whatever a screen says and whatever the rules do must read the same constant.

## Where things are

| File | What it holds |
| --- | --- |
| `js/17-castle-town.js` | Rules and saved state. No DOM and no 3D. Add a field in all three places: create, `sanitizeCastleTownState`, `mergeCastleTownStates`. |
| `js/18-castle-chart.js` | The sea charts, drawn as SVG. |
| `js/19-castle-talk.js` | What a townsperson says when the pointer rests on them. |
| `js/20-castle-ui.js` | The screens. `castleWorldState(ct)` turns the saved state into the small plain object that the 3D town is built from. |
| `js/21-castle-sound.js` | Music, effects, the outdoors and the street bands. |
| `js/22-castle-english.js` | The phrase book, and the reader that shows English beside or instead of the Japanese. |
| `js/23-castle-folk.js` | Who lives in the town: names, trades and every line they say, written `日本語 \| English`. |
| `js/24-castle-ground.js` | On foot: the E key, conversations, shops, tips. |
| `js/25-castle-play.js` | Even or odd, raising a horse, an evening at the theatre. |
| `js/26-castle-map.js` | The map, and going to the place that was pressed. |
| `js/27-castle-feel.js` | How a press is answered: ink, sound, gold that travels to the purse. |
| `js/31-castle-powers.js` | How the six powers and what a building does are drawn: marks, the table of all buildings, the hexagon. No rules. |
| `js/34-castle-dogu.js` | The errands and the seven tools: who asks for what, every line of it, the page 頼み, and using a tool. |
| `js/37-castle-mondo.js` | The townspeople ask what is in the stories: the rules, the questions made from the stories, every line of it, the page 問答. |
| `js/39-castle-katari.js` | A story told in the town: who it is told to, what one sees while speaking, what comes of it, the lines of the visitors and of the full house. |
| `js/40-castle-yokai.js` | The seven yokai: who they are and what they say, how the word of the god is kept, what a stroke is worth, the way to them and home again, the page 妖退治. |
| `js/42-castle-dochu.js` | Everything that is said on the seven roads, by whom, in both languages. No rules. |
| `js/43-castle-michi.js` | The seven roads: what happens at every stop, strength and the arts of the companions, the five pieces of a story, the tea houses, what is kept of a journey, the travel book. |
| `js/44-castle-koto.js` | What happens on one road and on no other, and the fires that burn again along all of them in the end. |
| `js/45-castle-kaiken.js` | The meeting with the envoy: who one is, three stories in a row, the last question, and his letter; and the day of the real interview. |
| `js/35-demo.js` | The door for visitors (`?demo=1`): twelve made-up stories, a town that has already grown, and the line in the corner that makes it grow. |
| `js/castle/main.js` | `World`, the only door from the screens into the 3D town. |
| `js/castle/engine.js`, `glsl.js`, `brew.js` | Renderer, light, shadows, the shader functions that every surface shares, and having all shaders ready before the town opens. |
| `js/castle/models.js`, `katachi.js` | The library of models and how many of one are drawn at once. How a shape is unpacked, which a worker does while somebody already walks. |
| `js/castle/ground.js`, `water.js`, `flora.js`, `grass.js`, `rice.js` | Land, water, trees, grass, rice. |
| `js/castle/plan.js`, `town.js`, `prune.js`, `works.js`, `shore.js`, `sato.js` | Where things stand, putting them there, trees that share small yards, the castle and harbour works, the river bank, the farmland the town grows out of. |
| `js/castle/yashiro.js`, `nagisa.js`, `garan.js` | The shrine at the foot of the mountain and its path of gates, the shrine on the beach with the gate in the sea, the temple of the great pagoda. |
| `js/castle/okumiya.js` | The shrine deep in the mountains with its lanterns, and the small shrines where the yokai stood. |
| `js/castle/ayakashi.js` | The seven yokai and the white dragon: their shapes, how they are cut, how the dragon flies. |
| `js/castle/michi.js` | Where the seven roads run, what stands beside them, the fires and the tea houses. |
| `js/castle/zako.js` | The seven kinds of small yokai, and what lies by the wayside: the fire, the chests, the scattered words and the light over them. |
| `js/castle/tomo.js` | The companions: how they walk along, turn to somebody and strike. |
| `js/castle/skyline.js` | What the houses near the walker hide, so that it is not drawn. |
| `js/castle/life.js`, `folk.js`, `shows.js`, `comers.js` | People and animals, how they move and look, street performers and stalls, customers. |
| `js/castle/guest.js` | Where a guest is met, and where everybody of the party stands. |
| `js/castle/gyoretsu.js` | The procession that comes with the envoys. |
| `js/castle/sights.js` | Where one stands to see a sight in full. |
| `js/castle/kikite.js` | The passers-by who stop to hear a story that is being told, and how listeners nod and bow. |
| `js/castle/walk.js`, `touch.js`, `insides.js`, `rooms.js`, `sail.js`, `stage.js`, `sheet.js` | Walking, what can be done here, which room is behind which door, going in, the boat, the theatre, the drawing under the map. |
| `js/castle/waza.js`, `shape.js` | What a body can do besides walking: leap, drop, swim, climb. And what is solid, read from the models, as high as they go. |
| `js/castle/dogu.js` | The hawk one flies with and the lantern one carries, models included. |

The numbered files are classic scripts and share one name space. Two `const` of the same name stop the page. Two `function` of the same name are worse: the later file silently replaces the earlier one.

## From a state to a town

`World.apply(state)` runs in this order: `rooms.fold`, `town.apply`, `setStage`, `touch.stale`, `shows.set`, `crowd`, `sail.keep`, `fleet.set`, `rooms.unfold`.

`Town.apply` runs `sato.rest`, the castle and harbour works when they change, `compose`, `works.items`, `prune`, `fairs`, `paint`, `sato.till`, and only then joins the lists. `fairs` adds stalls, mats and sunshades to the plan, so a list taken before it loses them.

Every item has a key that says where it stands (`plot|model|x|z`). An item whose key is new rises out of the ground with dust. The place is rounded to half a metre, so a change in `plan.js` that shifts a row of houses by more than that makes the row rise again.

One apply takes about a third of a second in a finished town, and nothing moves meanwhile. Whoever calls it often calls it while the camera is at rest. Most of the time goes into asking how much room there is for a stall: `Room.clear` passes over what is too far off by its reach alone, and stops as soon as the spot is too narrow.

`plan.js` imports only the three holy places, and they take `h1` back from it. The tests import all four in Node, so nothing there may ask for a browser.

## The six powers

Gold pays for everything. Beside it stand six powers (`CASTLE_POWERS` in js/17). Nobody spends them. Each of them changes one stream of gold and leaves the others alone.

| Power | What a point does |
| --- | --- |
| 商い trade | more gold for every practice |
| 武 arms | more gold for the first practice of a day |
| 文化 culture | a larger thanks for a story that a guest asked for |
| 技 craft | takes a share off buildings, works and ships |
| 南蛮 overseas | a larger profit from every voyage |
| 名声 fame | more gold for a score |

- `castlePowerParts` is the only place where points are added up, and the page 町の力 prints the same list: buildings, famous places, great works, treasures, scores, shops where one is known, friends.
- `castlePowerDoes(k, n)` turns points into what they do. The rules and the screens both ask it.
- Great works and far ports ask for powers. `castleAsks` says how much is there and how much is wanted. `castleAim` picks the nearest one for the line on the main screen.
- Every price goes through `castleCost`. A plot keeps what was paid for it (`paid`), and clearing the plot gives back that much and no more, so that no discount can be turned into gold.
- Works and ports that were open before there were powers stay open. `castleKept` notes them once, when a town without `ct.kept` is read.
- After changing a price or a number, run `node tools/castle/pace.mjs`. It plays 220 stories in three ways and prints when each work gets done and what the others wait for.

## Trade: contracts and trust

- Nobody sends ships by hand. A contract (`signCastleDeal`) gives one ship to one port, and `castleSetSail` sends it out again whenever it is home. Ships still move one leg per practice and by nothing else, so a town that is left alone stays as it was.
- `ct.deals` is `{ at, of: { ship: port } }`. `at` is the time of the last change made by hand, and of two devices the later one stands. One ship has one contract, and one port has one ship. A ship that serves another port can be signed over in one go: it brings home what it carries first, then it sails for the new port.
- Ending a contract takes nothing away. What is at sea comes home with its goods and its gold. A far port that was signed once stays open (`ct.kept`), even when the building that opened it is pulled down.
- The cargo and the escort are the best there are (`bestCastleCargo`, `bestCastleGuard`). The page shows them and does not ask.
- Every ship that comes home deepens the trust of its port (`ct.bonds`, 0 to 100) by `castleTrustGain`: a long trip brings more than a short one. `CASTLE_TRUST` holds the five steps and what each of them does, and every step adds `CASTLE_TRUST_POWER` to the power its port gives. The rules, the page and the goals read this one table. Trust never falls.
- Only a ship with something new gets a scene (`castleShipNews`): a treasure, a step of trust, the first one from a port. All others are a word under the gold of the day, because five ships at sea would otherwise hold the player up after every story.
- Friends call in turn. `castleFleetList` lays up to four ships of ports with the first step in the harbor, and other ones after every story. At the fifth step the flag of the port goes up along the water (`st.hata` in `plan.js`).
- In a save from before contracts, the ships that were at sea keep their ports as contracts.

## The great works

`CASTLE_WORKS` in js/17 is the only list of them. Each has steps, and a step holds its name, its price, what must stand before it, the powers it asks for, a sentence about it and the view from which it is shown. They carry the game after the town itself has been built: in a long run at three stories a day the last one, the golden keep, was paid for between the 155th and the 175th story.

- To add a work: the steps, a 0 for its level in the create function, the level in `castleWorldState`, a view in `VIEWS` and a place to land in `WALKS` (`main.js`), their names in `CASTLE_VIEW_NAMES`, `CASTLE_WALKS` and `CASTLE_THERE` (js/20), a name on the map in `CASTLE_MAP_NAMES` (js/26), and English for all of it in js/22. `node tests/castle.mjs` names the piece that is missing.
- Another stage of the keep also needs a model `tenshu_n`, a line in `DOORS` and in `TOP`, and a top room `in_yagura_n`. Without the room the walk stops at the last stair.
- One gate stands on the way to the shrine for every story that has been told, up to `CASTLE_GATES.max`. Its tablet names the story and the day. `gates` in `yashiro.js` fixes the order, and `gateAt` finds the gate one stands under.
- A holy place writes its paths to `plan.paths` as points and a width. They are painted, and people walk on them if there are more than 22 points. `course` turns a few points into a line without corners. A yard of white sand goes to `plan.grounds`, and the fields make room for it.
- `boards` in `nagisa.js` says where there is a floor over the tide. `works.floor` reads it for the walker, and the people of the beach keep to the sand beside it.
- When a work is done the camera stays until the last roof is up, and only then turns to the fireworks (`castleDoWork`). The very last work brings out the cranes and the rainbow as well.

## The errands and the seven tools

Seven rare tools, three people for each, one story for every person (`CASTLE_DOGU` in js/34). Each errand is the same three steps, so nothing has to be explained: go to somebody, answer the question they ask aloud, take what they hold out. The third person gives the tool itself and names nobody. The first two name the next one.

- An errand is only a reason to practise. It has no time limit, it cannot fail, and it pays no gold of its own.
- `ct.dogu[k]` counts the people who have given something for the tool `k`. `ct.tanomi[k]` holds the promise: which story, which question, and whether it has been told. Both are kept when the page is closed. When two devices meet, the higher count wins and a promise that has been settled is dropped.
- The story that was promised settles the errand wherever it is told. Told before the person who asked, any story does. An answer without ten seconds of voice settles nothing.
- What a tool adds to a power is read from `ct.dogu` in `castlePowerParts`. It is not written into `ct.boons`, which would count it twice when two devices meet.
- `CASTLE_BRINGS` says which building brings somebody to town. Everybody else comes as the town grows. `castleErrand` prefers people who are there, and the button on the page builds or goes, whichever leads on.
- One walks to them. The owner said that standing before somebody the moment the button is pressed leaves no room to breathe. `castleSeek` sets one down in a street 100 to 190 m off (`CASTLE_SEEK`, `castleSeekFrom`), with the name over their roof, the paces that are left and the small map for a guide. Somebody who stands within 420 m already is not moved at all.
- Pressing the name runs there (`walk.lead`). `Feet.way` looks for the way with every door shut and tries each step of it with the same `step` that the walker uses, so a way that is found can be walked. Held up, one looks again. Any key of one's own takes over.
- **Pressing the name ends with them talking.** Until 2027-01-01 it ended inside the shop, before a wall, with the host out of sight and no sign of what to do next. All 60 people who live behind an open front in six towns were reached that way, and it looked as if the game had frozen. `castleSeekOn` now looks at every picture where one is and does the next thing: out of another shop, along the street, in where the front stands open, off the horse, and then `castleTalkTo`. A shut door waits for E. Where no way leads one is set down nearer once, and then before them (`castleMeet`). A new way in must end the same way: the tests `seek14` … `seek160` walk to everybody until they speak.
- The front is the only way out of an open shop (`Rooms.step`). What closes off the back stands further back in some houses, and one could slip out between the two.
- `castleMeet(who)` still lands in front of the best house of that trade, goes in and begins to talk. Only the button for practice uses it (js/39), because somebody who presses that wants to speak now. The look-out has no house. He stands at the top of the keep.
- There is one promise to a guest at a time (`ct.wish`). When the story that somebody waits for is deleted from the book, he asks for another one (`castleAskAnew`).
- A story that has never been told has its turn soon: `castleNewTurn` says when, because nobody knows which one an interview will ask for.
- What lies ahead (`castleGoals`) is told by the people of the town, each in their own way: `say` holds what goes into their sentence, and `castleGoalSaid` writes it for a retainer or for a townsman. Every kind of goal needs a line for both, `[goal.karo.…]` and `[goal.machi.…]`.
- What each tool does: sandals make one faster (`w.swift`), the glass goes to the eye (`walk.peer`), the lantern lights what is ahead (`w.lamp`), the dumplings bring a dog that stays at heel (`shows.keep`), the firework goes up at any hour, the ash puts every tree in flower until the next story (`setStage(k, true)`), the hawk flies (`w.hawk`).
- By day the lantern and the firework borrow a night: `V.minute = Infinity` stops the clock and `castleOwnHour` gives it back. The hour on the screen comes from `castleHourNow`, so that it never says noon over a night sky.
- The pictures in `assets/castle/dogu/` are drawn from solid models by `tools/castle/dogu.py`. One that is still missing is shown as its own shadow.

## Telling a story in the town

The practice screen looks like an app. The owner said that jumping to it from the town broke the spell, so a story is now told where one stands, to somebody's face (js/39). The question, the recording, the prompter, the score and the pay are the ones of the practice screen. Nothing of them is written twice.

- `startCastlePractice(id)` is the one door. `castleKataGo` takes the story into the town when there is a town to walk in: to the person whose errand it is, to somebody near, to a house whose trade goes with the question, or to the street below the castle. Otherwise it gives false and the practice screen opens as before. A story that no question leads to opens its own page.
- `castleView.kata` holds the telling from the press that begins it to the last choice. `castleTelling()` says whether there is one, and `drillOnStage()` (js/04) whether the blind drill is before one's eyes, here or there. Code that asked for `state.view === 'practice'` asks for that.
- The town makes no sound while the microphone is open (`castleShizuka`). Music on the recording would reach the AI as words.
- js/04 calls `castleKataSync()` whenever a recording or a score changes, and `onCastlePracticed` brings the pay. A score of an earlier story that arrives while one speaks is paid at once and ends nothing.
- Someone joins the listeners after 20, 45, 70 and 95 seconds (`CASTLE_KATA.come`), and the one who asked nods when a breath follows a few words. The line of the brush is the voice itself, set against the loudest it has been.
- One gives thanks for ten seconds of speech or more, or for a judgement after the clock alone. Less than that, and silence, are told for what they are and cost nothing.
- A telling ends in many ways: a button, Escape, walking off, leaving the town, a locked page. All of them pass through `castleKataEnd`, which stops the recording, lifts the silence and lets go of `ct.asked`. Only the lock clears by itself, because nothing may stay on the screen.
- Whoever goes on afterwards rises above the town, sees what the story has made of it, and stands again where they stood (`castleKataLeave`). `castleBackToThem` does the same for a story that was begun here and told after a reload.
- Which story is asked for is decided by `castleStoryToTell`, and the review days of js/02 come first (`castleDue`): a story whose day has come leads, one that rests stays behind, and whatever was told a moment ago waits until two others have been told. The page says so beside the title (復習の日).
- The prompter ends on the line that answers the principle asked about (`prompterClose`), unless the script says it already.
- Afterwards whoever listened asks one thing more (`CASTLE_OI`): one's own part, the road not taken, where a number comes from, what one would do differently. The answer stays hidden until it is said, or until five seconds of silence bring it out. In the town it is offered, before a yokai it is part of the end, and from the fourth on there are two.
- The page after a telling says what was good, what was missing and what to try next. What the AI heard is behind a button, because it is long.
- The clock and the line of the voice stand under the part of the page that scrolls (`foot` of `castleSpeech`, `--ashi`), so a long line of help never pushes them away. The words 下へつづく can be dragged like the page itself (`castleMoreDraw`), and a page that has gone up fades at its upper edge (`is-sunk`).
- On a phone held upright the answers stand in two columns (`--retsu`), in two languages and in English always and in Japanese on a short screen. An answer too long for half a line takes a whole one, by the length of its Japanese (`is-hiro`) or of its English (`is-wide`). The last answer is the way out and stands in the last row: what would have let it slip up past a long one takes a whole row as well (`is-hitori`). While one tells, the title and the advice go away after nine seconds (`CASTLE_KATA.nori`), because only the question is still needed. `node tools/castle/chatfit.mjs 390x664 both` sets every first line of every shopkeeper and every visitor and says how high up the page the words reach. Keep them below the chin, which is at about a third of the height.
- A Japanese line breaks between phrases, and where those are the browser guesses. `castleKeep` (js/20) ties the letters of a word to one another, and particles and endings to the word before them, in what people say and in the captions. `node tools/castle/breaks.mjs` sets every line of the books and lists the breaks. A word that is cut in two there goes into `castleWhole`.
- `node tools/castle/fits.mjs` opens every page, asks every shopkeeper and visitor everything that can be asked, puts every kind of question, tells a story and shows all that can come of it, goes through the meeting and the seven roads, and sets every line that comes up between the signs over the town, on six sizes of screen and in three languages. It names letters that are cut, that lie on other letters or stand out of their button, English words that go on in the next line, and buttons that lie on each other. It draws nothing of the town. Run it after a change to `styles/castle.css` or to a word on a button; it should find nothing. On a phone the names of places and what is said on a road come up below the signs of the journey, whose height `castleMichiTall` (js/43) hands to the style sheet as `--mc-h`.
- The face of whoever listens stands above the words, on every shape of screen: `low`, `flat` and the line for children in `frame` (`walk.js`). Nobody stays between that face and the eye (`sight`, `across` in `life.js`), nor inside the ring in which a guest stands with his people.
- While a stroke is shown there is no page, and a press does nothing (`K.hold`).
- In the theatre one stands on the boards before a full house. The house is one listener, `role: 'stage'`, and `world.converse(p, view)` takes a view in place of a face. Visitors have `role: 'guest'` and the id `v<name>`. Both talk about nothing but the story.
- Visitors wait in the town itself (`castleCallers` in js/39). They stand where `meeting` finds room, they come and go only while nobody looks, their name hangs over them with the paces to go, and the menu leads to them instead of throwing one into the sky. From above the old page still opens, and whoever says "now" there is set down before the same people in the same clothes (`world.party`). What they say is their own (`koi…`); what comes of a choice is told by the narrator, unless the visitor is `aloud`.
- `castleSaid(who, 'ask.street')` looks for `ask.street.<id>`, then for the role, then for the kind of person. A new visitor who comes for a story needs the lines `ask.street.v<name>` and `thanks.street.v<name>`.
- A line that does not sit right is mended there and then (`castleKataMend`, or F). The listener waits, the writing desk (js/41) opens over the town in the town's own colours, and the story goes on from that line. The town may make a sound while one waits, because a line can be heard read aloud, and is silent again before the microphone opens. The teller's house (`ezoshi`) opens the same desk at any time.
- Nobody waits long at the desk. It asks with `quick: true`; while no word has come, one more model is asked as well every six seconds, whoever speaks first answers, and the page says which one and why. Those others are never light models: their advice turned out too poor to work on a story with, and they answer only whoever picked them. On the free tier the first word is a lottery all the same: 5 s in the best case, over a minute in the worst (2027-01-01, late evening in Japan). A line that has gone dead is noticed after `AI_HUSH_MS` and asked again. What is said meanwhile is in the language of the town, not of the site (`aiSays`). While the desk is open everything of the town but the scenery is hidden by one rule (`has-soudan-in`), so a new tag on the edge needs no line there; `PAGE=desk node tools/castle/fits.mjs` looks for anything that shows through.
- Nothing that was written is lost at the desk. Each line keeps the wording it had first and the last three after that (`state.kept`, on this device only), so "はじめの文" is always one press away, and every change can be taken back step by step (`D.steps`). A reply that stopped halfway cannot be chosen (`cut`). A line that another device has rewritten meanwhile is not written over (`soudanHold`).
- `tests/katari.mjs` presses every button of it, with a microphone that hears what it is told to.

## The meeting

An interview is not one question. Somebody who played the town for two hours said that there was nowhere in it to answer several in a row, no way to speak of oneself, and that it did not know when the interview was. So an envoy from across the sea hears all of that in the main street (js/45), and 通し稽古 in the corner of the screen leads to him. The live interviewer of the practice screen is one press further, and is what opens when there is no town to walk in (`castleKaikenCan`).

- The order is that of an interview: "Tell me about yourself", three questions, "Do you have any questions for me?", and then his letter to his king, in which everything stands: what was told, for how long, the points, and the one thing to try next.
- `castleView.kaiken` holds the meeting from the first press to the last, and `castleKaikenEnd` is the one way out of it. `castleTalkEnd` calls it, so walking off ends a meeting as well. What lies between two stories is here. The stories themselves are told as anywhere else, by js/39, which asks `castleView.kaiken` in the few places where a meeting differs: nobody who has stopped to listen goes between two questions, and the choices afterwards lead on.
- The three questions are about three stories, and about three principles as far as there are any (`castleKaikenAsks`). Which stories is decided by `castleStoryToTell`, as everywhere.
- Who one is, is only listened to (`castleMimi`), not recorded: js/04 records the introduction on its own screen and nowhere else. The parts of it stand there by name. The words of a part come out when one falls silent or asks for them, and the part one has reached is reckoned from the seconds of voice (`castleKaikenAt`).
- Nothing is lost by stopping. ここまでにする, and Escape, lead to the letter with what has been said until then. Fame and houses come with the letter, once, by the number of questions that were answered; the gold came with every story.
- A score that arrives late goes into the letter that is being read (`castleKaikenLate`).
- `ct.honban` is the day of the real interview: `{ d: yyyymmdd or 0, t: when that was said }`. Of two devices the one that was told last knows it. It is counted down among the things that lie ahead. When as many stories have never been told as days are left, each request is for one of those (`castleHurry`). From a week before, the envoy comes first and more often (`CASTLE_HONBAN`).

## The seven yokai

The owner wanted a quest with an aim that one sees at once: something is defeated, in a holy place far up in the forest, and what one does for it is the practice itself. So the words that people swallow in interviews have become seven yokai round the town. Each is a habit that stops one from speaking, and a story told aloud in front of it is a stroke of the sword (`CASTLE_YOKAI` in js/40).

- The first way leads to the shrine in the mountains. Its keeper says in three steps where one is, what has happened and what one can do. They are then met one after another, always in the same order.
- For each of them the god has one word, and it is the skill that the habit lacks: thirty seconds of voice, nothing read from the screen, a story that has rested, a whole minute, no more than two, the number named first. The dragon asks for the first five of these again, one for each stroke.
- Every story of ten seconds or more is one stroke, and two when the word was kept (`CASTLE_YO`). A stroke cannot miss. The story is paid as it would be anywhere else.
- The words on the screen, the line that fills below them and the count all read the same `rei`. What the screen says when the last word is said holds (`K.reiAt`). `castleKataFrame` judges nothing after the recording has stopped, because the prompter is gone by then and with it the memory of any help.
- `ct.tachi[k]` counts the strokes. Two devices add theirs together (`CASTLE_HEAPS`). `ct.yo` says before whom one stands and with which story, and lapses after an hour. What each of them gives back to the town is read from `ct.tachi` in `castlePowerParts`.
- Without a microphone the stroke comes once one has said how it went. Without 3D the page opens the practice screen, and the good news tells of the stroke.
- A story is paid the moment it ends, but the town grows before one's eyes. While there is news of a practice that nobody has seen (`castleOwed`), neither walking nor the map may call `apply`. `castleYoLeave` and `castleOffStreet` go and show it.
- Each of them leaves something to see: one more pair of lanterns on the way up, a small shrine where it stood, and after the last one the white dragon, which flies round above the town for good. Nothing may be built on the small shrines (`HOKORA`), whatever stands on the plots.
- Over the place where the next one waits hangs its name (`castleYoPlace`). On foot it hangs over the mouth of the road that leads there. It is pressed to go. Neither this name nor that of an errand ever lies on anything that is written on the screen (`castleWritten`). A column of black smoke was tried instead. It looked as if the town were on fire.
- They are met by night. `V.minute = Infinity` borrows it, and `castleYoLeave` gives the hour back while the picture is dark.
- When one is calmed the pages come in this order: its last words and the lantern that has been lit, its question, and then the gold.
- Before the last fight comes a sign of it (`castleMichiKizashi`): every sound goes out for a moment (`castleNoSound`), the flame in the hand shrinks (`Lamp.shrink`), and whoever goes along says what they noticed.
- They are not models. `ayakashi.js` has a formula for each that says how far a point is from its skin, and the picture is found by walking along every ray inside a box (`BODY`). Far from the skin the small ripples are left out. With them, the echo cost half as much again.
- `w.haunt(kind, look)` sets one up in front of the walker and gives the view. `lift` is a share of the height of the picture, so that the face stays above the words on a phone as well.
- They rise out of ink, and each is made of something: `HIDE` gives skin, scales, bark, plaster, fur. The ray is first walked in a coarse picture (`FEEL`), which is what pays for the finer skin.
- When one is cut, the part above the cut slides and the part below still stands (`sever`). What is left is a pale shade (`uShade`) that says its last words and goes. The faceless one gets a face then (`visage`).
- The companions turn round to the lord when it is over, and one sees him among them from the front (`greet`, `castleMichiAfter`). The lantern of the shrine is lit while one looks on (`castleYoLit`).
- The wall answers only what is asked for: before it the prompter stays silent until it is pressed (`prompter.mum`).
- `tests/yokai.mjs` checks all of it: the rules, a whole fight with the buttons that are there, and in the real town that one can stand before each of them and see its eyes.

## The seven roads

The owner found the fights too plain: one was set down in front of a yokai, spoke, and was done. Each of them is now the end of a road, with small ones on the way, companions, and strength that can run out. The road also does what the owner wanted most, which is to learn a story without noticing it. A yokai has carried one story off in five pieces (`CASTLE_KAKERA`: how it opens, where it happened, what was done, the number, how it ends). One gets a piece, carries it on foot, and is asked for it further on. At the end the pieces are whole, and the story is told aloud as in an interview.

- Each road is 650 to 1,020 m long and has eight stops in one order (`CASTLE_TABI.stops`): the sign, one small yokai, somebody on the road, the place to rest, words that lie scattered in the grass, several small yokai, the last of them, and the one the road belongs to.
- It grows harder along the way. At first one only chooses an answer. By the fire one says a line aloud. After the scattered words one puts in order what was done. At the end one tells the whole of it.
- `CASTLE_ASKS` says which kinds of question belong to which stop. A kind stands at one stop only, or an answer would be on the screen before it is asked for. The questions are made by js/37 and count there as well.
- What is said aloud has steps too. A line is first read, and the second time said from its first few words (`M.seen`). What was missed on the way waits in `M.owe` and comes back by the fire or before the last fight, asked by Sayo, where nothing can be lost over it.
- Whoever goes round one of the stops is not carried back in the dark. The small ones come out where one stands, and somebody one has passed comes running after (`castleMichiChase`).
- The card of the companions is a list while one walks. Before a question, and face to face with one of them, it is a row at the head of the picture with what each of them can do (`is-kake`), because in two languages the list lay on the question.
- Strength (`hp`) belongs to the journey and to nothing else. A wrong answer costs 20 to 30 of it, and silence before the yokai drains it, but never the last of it. At nothing one wakes by the last fire with all of it back. Gold, pieces, strokes, stories and the town are never touched. Nobody can lose a journey, only walk a part of it again.
- The companions are two people who have the same trouble with words, and two more who join at the ends of two roads (`CASTLE_TOMO`). Each of them has one art: to cross out two wrong answers, to take a blow, to give strength back, to read the English aloud. The first three can be used once between two fires.
- When the lord stops, each companion is given one place (`Tomo.settle`), goes there, and stays where they are as soon as they come no nearer to it. They used to choose again in every picture, and whoever had been held up by a post for a moment turned on the spot for good. `node tests/tabi.mjs rest` puts posts and walls in their way.
- A road that has been gone to its end can be gone again. Gold builds a tea house at its resting place, and the next journey may begin there (`ct.chaya`).
- A journey is kept stop by stop in `ct.michi[k]`, so one can go home at any moment and come back to the same place. `ct.michiTo[k]` counts how often a road was gone to its end. Of two devices the one that went on last is right (`castleMichiLater`), and a journey that has ended elsewhere is dropped (`castleMichiClean`).
- `V.michi` is what is on the stage while one is out there. It is null the moment one goes home, and that can happen during any `await`. Ask for `V.michi === M` after every one. `castleMichiDark` gives back whether one is still on the same journey when the eyes open.
- The sun follows the walker: the afternoon at the sign, dusk by the fire, night before the yokai, daybreak when it is over. It is a borrowed hour like any other night up there.
- Under trees at night the eye opens wider (`gaze` in `rooms.js`) and the companions' lanterns light the ground around (`uLit.w`). Without both, the floor of the forest was black, and nobody found the scattered words. Over each of them stands a faint shaft of light.
- Nothing may be built across a road (`across` in `michi.js`), and the scattered words lie where one can walk to them and see them from the road.
- The small yokai are found by walking along rays, like the large ones. Smooth skin looks like vinyl. Each has the grain of what it is made of: old paper, bamboo, bark, wet skin, fur.
- Each road has something that happens on no other, and it comes from the habit of whoever lives at its end (`CASTLE_KOTO` in js/44): lanterns that burn once they hear a voice, a wall of paper where nobody sees one, a mountain that has got one word wrong, three winds that cut whoever runs, threads that hold a line of another story, somebody who weeps and has no face, and, before the last road, everybody who got their voice back. What bars the way is `w.fence`, what makes one tread softly `w.softly`, what holds the feet `w.rooted`. All three are let go when a journey ends, however it ends.
- Whatever is lit on a road is lit while one looks on (`kindle`). The lanterns of a road that is at peace burn for good.
- A road that is gone again is another journey: other small ones (`castleMichiFoes`), other words (`futa`, `castleMichiLine`), and no line twice in one journey.
- A companion is heard from outside the picture as well: the words then stand at the edge on that side (`castlePin`). Nobody else speaks unless they can be seen.
- The road on the small scroll ends above the name of the next stop, and is drawn at the size at which it is shown (`castleMichiEzu`).
- `tests/waza.mjs` leaps, swims and climbs, at random as well, and counts whoever is caught, falls through the ground or loses his companions.
- `tests/tabi.mjs` goes the roads: the rules, one whole journey on foot, all seven from stop to stop, and what happens when one falls, turns back or goes home in the middle. Its part `feet` walks every metre of all seven.

## What the townspeople ask

The owner forgets what is in the stories, and asked for a quiz. Anybody in the street can put a question (`CASTLE_TOI` and `CASTLE_TOI_KINDS` in js/37). Nothing is sent to an AI: every question is cut from the text of the stories, so it is right as long as the story is.

- A question is one story and one of twelve kinds, `'<story>|<kind>'`: what set it off, the result, the next step, which story fits an interview question, a number, a strength, the first and the last line, and the four probes. `castleToiMake` returns it with exactly one right answer and no two alike, or null when the story lacks that part.
- A question grows with whoever answers it (`lv`, how often in a row it was known): at first the wrong answers come out of other stories, then out of the same one, and after that it is asked in English. What was missed comes back in the same shape.
- Who asks decides what is asked. Children ask for the steps, foreigners for the English, samurai for what was given up.
- A right answer brings gold, and every fifth one a point of fame. A wrong answer costs nothing: one reads the right one with the story in three lines, and the same question comes back a little later.
- What is known comes back after 1, 3, 7, 16 and 35 days. `ct.toi[key]` holds that as one number, ten times the day and how often in a row it was known, so that two devices are joined by taking the higher one (`CASTLE_GROWS`). A question is paid once a day.
- An answer is not a practice. No time passes, no gate is added, no ship moves. After every answer the story can be told on the spot.
- While a question is open no answer is marked, and E and Enter choose nothing: a marked answer would look like the right one.

## Two devices, two tabs, one ledger

The same town is played on a PC and a phone, in two tabs, and on a page that was left open over a release. Whatever is practised, built or sent to sea in any of them is in all of them afterwards, and once.

- Everything that is counted (`CASTLE_SUMS`, `CASTLE_HEAPS`) has a ledger, `ct.ledger`. Every device writes on its own page what it has added and what it has taken away. These numbers only rise, so two ledgers are joined by taking the higher of each, and joining them twice changes nothing.
- Change `ct.koku`, `ct.steps` and the rest directly, as ever. `savePersisted()` calls `signTown()`, which finds the difference and enters it. To have something new counted, add its name to one of the two lists.
- A page of a version without ledgers sends its town without one. What it has done is the way from the numbers the cloud had before (`syncMeta.base`) to the numbers that have come.
- What is not counted follows the device that has told more stories (`castleBlend`), and only when both have gone on. When only one has, its town stands as it is. `CASTLE_GROWS` lists what is always kept at its best.
- Gifts in the bag are joined one kind at a time, the larger number of each. Of eighty people one knows, the fifty closest and the thirty met last are kept (`castleFolkKept`). A practice counts for today even when the device has flown to another day (`castleDoneToday`).
- `castleAdopt()` puts the new town into the old object. A scene that is waiting for its next line goes on writing into the same town.
- `tests/sync.mjs` opens the whole site on pages of paper, three devices and a second tab against the real Worker code, and lets them do anything at random while the line comes and goes. It takes seven seconds. Run it after every change to the town's state or to `js/10-cloud-sync.js`.

## The picture

**Draw order.** `R.sortObjects` stays `false`; set to `true` it sorts by NaN. `E.frame` sorts by `renderOrder`.

| Order | What |
| --- | --- |
| 1 | depth only: opened houses and the rooms in them |
| 3 | faces of buildings without holes |
| 4, 5 | people, stone works |
| 8 | opened houses and rooms, in colour |
| 9 | faces with holes |
| 10, 11 | trees: depth only, then colour |
| 12 | cards of far trees |
| 15, 20 | grass and rice, ground |
| 30, 50 | birds, sky |
| 55, 60, 61, 62 | shadow under feet, water, hair laid softly over what is behind it |
| 70, 80, 88, 90 | frame lines, smoke, dust of the road, petals |

**What is hidden costs nothing.** Three things see to that, and all three are easy to undo by accident.

- A fragment shader with `discard` in it colours everything that lies hidden behind it too. So trees and opened rooms are drawn twice: first their depth, with all the holes, then their colour with `EqualDepth` or behind that depth. Both vertex shaders say `invariant gl_Position;`. Without it single pixels stay open.
- The people near the camera have two shaders. The one with `WHOLE` never lets a pixel go. The other draws the edge of the hair, and everything of a kind of which somebody is fading right now (`thin` in `life.js`).
- `skyline.js` leaves out houses, trees and people that stand wholly behind the houses of the street. It works from the solid core of each house, never from its outline, and does not count the house one is in, nor a house with an unpapered window at the side or the back. `quick` in `tests/castle-play.mjs` draws a line from the eye to everything that was left out and expects a wall on it.

**Nothing is made while somebody walks.** Sixteen milliseconds are one picture. Whatever takes longer is done before, or a little at a time.

- A shader is put together when it is first drawn, and the picture stands still meanwhile: up to a second on a computer that has never seen it. So every part names its shaders with `soon()`, next to where it writes them. `brew.js` has all of them made side by side while the shapes come down, and draws each once where nobody sees it. What is not ready yet is left out of the picture and counted in `R.late`. A shader that nobody has named works too, and halts the first walk. What it draws there must lie in memory as the real thing does, in a list of more than one (`MANY`), or the driver makes the shader once more for the first real list.
- A shader is as slow to make as it has calls of large functions, because every call is written out in full. For people close by, `made` therefore says what is there, `gather` asks for all the light that falls on it, once, and `lit` answers as skin, hair, coat or cloth. `shade` and the rest of `glsl.js` take the light from `gL` there (`ASK`). When the questions stood in every branch, the first person to come near cost 2.6 seconds.
- To measure it, change a word of each shader first. The browser and the driver both remember what they have made, and everything looks quick the second time.
- The light of the sky is worked out once, for 240 moments of a day (`almanac` in `engine.js`), and again for the snow. The four steps of the shadow are drawn in turns, two for one picture at most, unless something has really changed (`dirty` in `fitShadows`, `creep` in `setHour`).
- A long list of numbers goes to the card only when it has changed (`spare` in `engine.js`). Do not change one between two drawings of the same `render`.
- What is solid is read from the models two milliseconds at a time (`Shape.read`), and what lies ahead comes first (`ahead`, `foresee`). Whoever needs a shape at once still gets it, read to the end.
- Before anybody steps down, the map to carry along and the shapes round the great street are made ready in the same small steps (`World.beforehand`). A new chore belongs there, as a generator that yields often.
- To put the town up takes a quarter of a second (`Town.apply`). So it is done behind the curtain, in the dark, or once after something was built. `castleApply({ same: true })` only counts the people when nothing has changed. Whoever changes the town by hand, as `Michi.kindle` does, sets `town.handled`.
- What is put down in a room or changed by one house lies in `Instances` with `steps: 2`, and only the two nearest steps of the shadow are drawn again for it.

**How finely it is drawn.** Two sizes, set in `World.fit`. The canvas has as many points as the screen (`FINEST`, 5.2 million at most), because a browser that has to stretch a picture blurs it. The scene is drawn with `budget` points, a quarter to all of those, and the frames that follow fill in the rest (`TAA_F`). `World.step` watches how long the frames take and changes `budget`: it gives way at once and comes back slowly. When a machine grows hot the canvas shrinks with it, so that no point of it is ever made of less than a quarter of one that was drawn. Below a budget of 0.8 million people also take their plainer shapes earlier (`fewer` in `life.js`). `E.resize` carries over what earlier frames have gathered, so a change does not flash.

- Pictures on surfaces are read with `pic()`, as finely as the canvas shows them and not as the scene is drawn (`uMip`). Use it for every new picture; `texture()` there gives a soft surface.
- Several points of the canvas share one point of the scene. What the pass over time compares the past with is therefore weighed from the very point (`G`); a plain mean of the nine neighbours turns leaves into little squares.
- To measure: draw frames back to back and wait for the last one. Frames a second say little below 60 on a laptop that has warmed up; draw the two settings turn about.

**Close to the eye.** A picture of two to five metres has 512 points, which is one to a centimetre. Within a few steps the ground, the wood and the stone lay their own grain over it once more, four to seven times finer (`k` in `ground.js` and `models.js`). Clothes have the folds of a sheet that Blender hung up and pushed together (`linen.py`), on people in full, on what hangs in the street a little less, on a bolt on a shelf hardly, on a paper lantern not at all. Without them everybody wears plastic.

**Far trees.** They are flat pictures. A point with more leaves on the way to the sun is moved into the shade that the tree throws (`shy` in `flora.js`), which gives the crown its depth.

**Alpha carries motion.** In the main picture alpha is not opacity.

| Alpha | Meaning |
| --- | --- |
| 0 to 1 | an ordinary surface |
| −1 | do not use the previous frame here |
| above 1.5 | pixels moved since the last frame, for leaves, grass, rice, banners and cloth |
| below −1.5 | the same, for people and horses |

A transparent pass must leave alpha alone: `blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor`.

**Previous frame.** The matrix from this frame to the last is multiplied in JavaScript, in double precision (`uBack`). Never go through world coordinates in the shader; the picture swims. When the view jumps, `fitShadows` sets `E.keep = false` for one frame.

**Shadows.** Four steps share one 4096² picture, and each melts into the next over its last tenth. With `E.focus` set, the first step closes in on the person who walks or speaks, and buildings then cast from their near shape. `softSun` widens the edge of a shadow with the distance of what throws it. The map knows only what comes first on the way from the sun, so `under` asks the points round about when that is a far leaf.

**Lamps.** The light of the lanterns is added as squares and drawn as the root of the sum, in `lights()` of `town.js`. Added plainly, a market at night burns white.
A light that is carried does not blind whoever carries it (`borne`), and the lamp in the lord's hand gives less on white ground (`gando`). When a low sun falls straight on a face, the eye closes a little (`dazzled` in `rooms.js`). Outside a door that stands open at night it is night (`uYoru`), however bright the room is.

**Water round a body.** What is under the surface is drawn shorter and wavers (`uMizu`, `gSwim` in `folk.js`), and the foam round a swimmer is fine (`gLace` in `water.js`).

**Rooms.** `Rooms.relight` writes one row per open room into a table: what ceiling and floor throw back, the windows as glowing rectangles, the lamps. `roomLight` and `roomMirror` in `glsl.js` read it. In a lit room the eye takes `LAMPLIT` (`engine.js`) for white, or everybody turns orange. The blurred mirror of cloth looks like nothing worth computing, but the folds of a dark coat vanish without it.

**What moves.** One picture is laid over the last, so whatever moves by itself says how far it went. Those who walk a lane work that out from the time. Those who are led (`acts`: the lord, his horse, a dog, the players of a show) are told it by `People.stir`, from where they really stood; do not go back to guessing it from pace and heading, which leaves out slopes, runs and turns and smears the face. Whatever the shader makes depend on the walker (`feet`, `eye`, `talk`) has a twin for the last picture. Nobody looks at himself: the lord is the one everybody looks at, and his own head has to be left out.

**Edges.** They are smoothed over time (TAA). Pixels with little history, such as the legs of a runner, are smoothed by FXAA in the last pass, and only those: it takes the stripes out of a coat as readily as the steps out of an edge. The outline of whoever is on the move is always smoothed, and only the outline. Where somebody on the move has just been, what was remembered is let go at once (the 64 in the alpha of the history), or his outlines trail behind him. That pass steps by the size of a pixel as drawn (`uG`), not as shown (`uE`), or the steps stay.

**Textures.** The ground shader uses 16 pictures, which is the limit. The distance from the river's edge, −16 to 16 m, therefore lives in the alpha of `uBio`.

**Colour.** The last pass raises contrast by 1.8 and saturation by 1.2, so a strong tint turns fluorescent. Cloth is kept at 74 % saturation and lets neutral light through; leaves let yellow-green light through.

**No steps in colour.** Never give two parts of one wall, one garment or one body their own tint. Variation comes from noise in world coordinates. The owner noticed "one panel that is brown" at once.

**Shade.** The blue of shade by day, and how much colour skin takes from light around it, were settled with side-by-side pictures. Look at `setHour`, `shade`, `skinLit` and `limb` before touching them, and compare day, dusk and night afterwards.

## Models

`tools/castle/pack.py` builds every model from the `models_*.py` files. Metres, y up, the street side is +z, the ground is y = 0.

- A model has three levels of detail, `fn(q)` with q = 0, 1, 2. For people only the near one is written; `thinned` makes the others. A few steps away the parts are folded down one by one. Farther off the body is wrapped in one skin (`husked`), and `smooth` draws the lines between two materials along that skin first, or sashes and collars grow thorns. An umbrella keeps its own mesh there, because the skin would close the hollow under it.
- `box`, `cyl`, `lathe`, `quad`, `sweep`, `rail`, `ridge` and `grid` return the mesh, which counts as true. `box(…) or box(…)` therefore draws only the first of the two. Write `(box(…), box(…))`. Seven models had lost parts this way.
- Layer and colour numbers are positions in the tables of `jp.py`. Add new ones at the end only.
- A layer that is missing from `EARLY` in `models.js` is black until somebody goes for a walk. Outdoor models use early layers only. The three theatre faces are the exception.
- Nobody indoors wears cream, ochre or pink (`ROBE` and `SILK` in `insides.js`). By lamplight those are the colour of skin.
- Far people have no pictures of their own on them, only the average of each: `PFS` in `folk.js` reads a small step of the same texture. A layer painted by its colour number alone turns white in the distance.
- A colour may exceed 255. `michi` does, to lift dark earth to the colour of the street.
- A house that can be entered needs a line in `DOORS` in `insides.js`. A house that can be pointed at needs a name in `CASTLE_MODEL_NAMES` in js/20, and an English one in js/22.
- Gates on a street stand open. A closed one shuts people inside a yard.
- GitHub refuses files over 100 MB. Check the size of `hito.bin.gz`.
- `mesh.c` writes the shapes as differences, and `unpack` in `katachi.js` reads them. `models.json`, `models.bin.gz` and `hito.bin.gz` belong together, and so do the two files of the rooms. Commit all of them.
- People as one sees them from close by are two thirds of all there is to fetch, and nobody sees them from the air. `hito.mjs` puts them into `hito.bin.gz`, which comes once the town stands (`lib.near`), the lord first and then those one meets first. Until somebody's near shape is there, `People` draws him as if he were farther off. `pack.py` joins and parts the files by itself.
- Nothing that arrives during a walk is unpacked in the page. A worker does it (`read` in `models.js`), or the picture would stop for a quarter of a second in the first steps.
- Goods on shelves have plainer versions for afar, made by `coarser` in `pack.py`. Pictures of the group `gaku` are 2 wide to 3 high.
- What hangs over a street ends at least 1.80 m above it. Walkers are stopped by lower things, on a grid of 0.22 m.
- The number that every corner carries can also turn it: 117 is the wheel of a mill (`rolled` in `models.js`). The shaders for shadows are cut out of the one for surfaces, so anything that moves a corner has to stand before `vW = wp;`.
- Ships are built by `works` and `hull` in `models_ships.py`: a hull is a function of how far along the ship one is, and everything on deck stands where that function says. The colour of a house's sails and crest goes by the name of a dye, from `CASTLE_SEA_DYE` in js/17.

Trees come from `trees.py` and their leaf cards from `cards.py`. Far woods are kept as groves, several trees in one picture. Anything that looks through the tree list must call `F.each`, which hands out one tree at a time.

## People

- `People.at` says where somebody is and which way they face, five numbers for everybody: for whoever walks, stands, is led by hand or is being spoken to. One number that is none in a light makes the whole picture black, so the tests look at every shared number after every picture (`tests/castle-world.mjs`).
- `People.way` in `life.js` and `WALK` in `folk.js` are the same formula, once for the program and once for the shader. So are `berth` and `swerve`, and `skirt`. Change both or neither.
- `bends` notes whether the ground under a path rises or falls. Clear `p.bent` when a path changes.
- `mingle` lets people pass each other, `skirt` leads them round a performer's ring, `roomy` removes whoever stands inside somebody else.
- Performers keep time with the music. Their beats are written as seconds of `E.time` in `folk.js` and in `CASTLE_BAND` in js/21.
- `People.veil` makes whoever comes right before the camera fade out whole, so no cut-off sleeve hangs in a corner of the picture. Fading is a matter of time, not of distance. By distance, whoever stands just there is a ghost.
- Cloth is flat triangles, legs bend. What somebody wears underneath is named in `under` in `models_people.py`, and `folk.js` moves its depth back. Without that line, legs come through the skirts of a runner.
- Skin, neck and hand of one body are one colour in every light. `skinLit` therefore takes the darkness that is baked into the model at half strength.
- Every corner carries a number that says what moves it. A sleeve has 141 to 228 (`weights` in `robe.py`), a bare neck 229 (`NECKS` in `figures.py`). Both once had 229, and every sleeve that holds something was painted as skin.
- `wear` in `life.js` picks clothes. `KIN` lists dyes that look alike from across a street, so that robe and sash differ.
- What a kind of person says (child, swordsman, priest, foreigner) is `key.kind` in js/23, read by `castleSaid`. Without such a line everybody says the common one.
- People cross the street from one shop into another (`visits`), and no two homes of a row hold the same ones (`NEIGHBOURS`).
- Arms and sleeves of whoever sits follow the height of the body, not the step of the feet. Both read the same numbers, or the arm comes out of the sleeve.
- A seed of 9 is a lantern that nobody has lit, and 10 or more one that rocks on the water.
- By day a face in the sun keeps its colour (`bask` in `folk.js`). By night the sky over the town lights the shade (`bakeEnv`); out on the road it does not (`E.wild`).
- Children have four ways to wear their hair, and boys and girls are told apart by `People.girl`.
- The crest belongs to the lord's own household. Everybody else wears `PLAIN` cloth, merchants and guests included.
- No two people of one party share face, hair and age (`unlike`), neither the guests nor an audience.
- Under a round collar goes the collar of a second robe (`bust(…, under=)`).
- After dark the children are at home, except on a festival, and about half of those who walk carry a lantern, one for each group (`afterDark`, `torches`).
- A fire bell or a cannon makes the people near it turn round and, a moment later, go on (`startle`, `wonder` in `shows.js`). Performers, and whoever is held by something else, are left alone.

### Faces

Fifty-six people lend the town their faces. `tools/castle/people.py` describes each of them: age, weight, bones, nose, lids, mouth. `heads.py` shapes them all from one head, that of the MakeHuman project, and writes two files. `heads.npz` holds what they share, the mesh of 4,124 points, and goes into the models. `assets/castle/kao.bin.gz` holds how far every point is moved for each of them, and the graphics card moves the points (`FEATURES` in `folk.js`).

- `whose` in `folk.js` picks two people of the same age and sex and gives somebody all of the one and up to a third of the other. A crowd therefore does not repeat.
- Who has a name also has a fixed face: `FACE` in `folk.js`, a seed for each. Changing how many people a set has, or the share of a hair style or of a beard, changes who that seed is. Choose the seeds anew.
- After a change to `people.py` or `heads.py`, pack **every** person again, and `hanami`, `dashi` and `kago` with them. A head moved by the numbers of another mesh falls to pieces.
- `skins.py` paints ten skins from photographs of skin, and three sheets drawn hair by hair: `mayu` (brows), `hige` (beards) and `hada` (pores and fine lines, which repeat every 9 cm). What must stay sharp goes into the grey rows of the `_n` picture. The colour picture blurs when it is compressed.
- A face moves in five ways: the lids shut, the mouth opens, it smiles, the brows go up or down (`EXPRESS`, `stirred`). People smile when they notice the lord, each in their own measure (`gGlad`). A smile that never leaves a face looks like a mask.
- Judge a face from 1.8 m, the distance of a conversation, by day, at dusk and by lamplight. A long lens and a head without its hair both mislead.
- The owner refused, in this order: faces that were all alike and too ugly, flat ones without shape, and faces like plastic after surgery, with pointed chins, high sharp noses and skin without a mark. What cured the last was real proportions, uneven colour in the skin, dark eyes with one small light, a thick line of upper lashes, loose hairs at the hairline, and teeth.

## Land

- `PADDY` exists four times: `world.py`, `ground.js` as shader text, `soaked` in `ground.js`, and `bent`, `toRow`, `row` in `plan.js`. Change all of them.
- `DRAWN` in `ground.js` repeats the distances of `reach`. Change both.
- Do not make cliffs of one metre in `terrain.py`; use `ease`. They show as brown bands.
- Channels of the map of life (`uBio`, 6 m to a dot): paddy, wood, beach, distance from the river. Channels of the painted map (`uSplat`, 1 m to a dot): trodden earth, gravel of yards, town. Where the town is painted, neither paddy nor grass grows.
- `TRODDEN` in `ground.js` says how much a path is worn. `grass.js` reads the same formula.
- The outlines of fields are `wander`, `holding`, `ridge` in `ground.js`. `plan.js` and `sheet.js` read them too, so that huts stand on ridges and the map shows the fields that are there.
- The river bank is `shore.js`: all heights are counted from the water, all distances from its edge.
- In `Town.paint` the moss along temple walls comes after the sand of the yards, or the sand covers it.

## On foot

- `Feet` in `walk.js` reads what is solid, and what can be stood on, from the near shape of the very models that are drawn. There is no second set of walls.
- Nothing out of doors stops the lord for good. `Stroll` walks; where walking has no answer it asks `Waza`. Space leaps. In the air the hands take hold of any edge within `reach`; pressed against a wall of stone, or out of the water, one climbs. Heights and speeds are in `WAZA`, and the page and the tests read them there.
- Escape opens the menu (三) and closes it, Tab the map. The wheel moves the eye nearer and no further than it goes. Only F and the button lead up into the sky: nothing else may throw anybody out of the street.
- From wherever one looks down one can step down: over the sea, a moat or a roof it is the nearest place where one can stand (`castleDown`). Whoever asks for a sight by its name stands where it is seen in full (`sight`, `outlook`).
- Everything out of doors that looks as if one could use it can be used (`HANDS` in `touch.js`, `CASTLE_REACH` in js/24). Towers can be gone up, a seat is sat on until the first step (`Stroll.sit`), and the inn has a bed that sets the town's clock (`castleNap`).
- What somebody invites one to can be done. `CASTLE_MOTE` (js/24) has a scene for every house that says "come and sit": the bath, the tea room, the hearth of an inn, a lesson in breathing. While one sits there nobody else has anything to offer (`s.sat.still`), and the scene is over the moment one rises (`w.on.rise`).
- One enters the tea room on the knees and sees it from there (`low`, `KNEES` in `walk.js`).
- A palanquin asks where to, and the map is the answer (`castleKago`).
- Who came to see one can be spoken to from the doorway (`w.wanted`), and nobody calls up to a roof.
- The eye opens towards what is there: a sight is seen from a road or a ridge, never from the middle of a field (`vantage`, `afield` in `sights.js`), and the words for a view name only what stands in it (`castleNagame`).
- Over an edge one is not lost from sight on the way down (`soon` in `ease`), a horse finds its own way round what stands before it (`steer`), and the boat turns its bow to open water when it is called (`bow`, `clear` in `sail.js`).
- People of the town, the keeper of the map (`lead`) and horses keep to `Feet.step`, which knows nothing of all this. So a way that is shown can always be walked.
- `Feet.probe` looks up to where a body reaches, `Feet.free` from any height. A model is read to its full height only when somebody is up there (`rise`), a little at a time and ahead of time (`foresee`), or the first leap beside the keep costs a picture.
- In a paddy the lord and his companions sink in by the same rule (`WADE`).
- Companions go beside the lord, or the very way he went (`trail` in `tomo.js`): each point of it knows whether he walked, leapt, swam or climbed there. Nobody lands where another still stands. The dog swims, but waits below when he goes up.
- The province ends at `RIM`. Mist comes up, the pace goes down to nothing, and the page says why. The boat is turned round by its crew.
- Where there is no room behind the lord the eye looks over the other shoulder, or goes round (`ease` in `walk.js`), before it gives him up. `tests/waza.mjs` measures for how long he is out of sight.
- `Touch.scan` offers one thing at a time. Performers, stall keepers and market sellers come before the people who watch them. In `Touch`, `now = null` asks for the label again and `now = undefined` says that it has been shown.
- An open front lets one in at one place only (`WAY` in `insides.js`), and `threshold` leads there.
- Whoever mounts a horse, comes off a boat or leaps from the map is turned towards open ground (`clearing`, `gateway`, `aside`).
- A horse needs more room than a person: `steed` in `walk.js`.
- The light held up to the one spoken to (`held` in `glsl.js`) is a lantern out of doors after dark: warm and six times as strong, by `uLit.z`. By the moon alone a face is blue and grey. The gloss of the hair takes only a part of it.
- In a talk the eye stands where neither a wall nor somebody else is in front of the one spoken to (`frame` in `walk.js`). It goes through `People.list` and not `close`, for after a leap the camera is still on its way.
- A guest is met wherever `meeting` in `guest.js` finds dry, level ground for the whole party, with nothing between them and the eye and no roof over it. Never give a scene a fixed point: the shore moves with the harbour and the streets fill with houses. `callers` in `tests/castle-play.mjs` meets every kind of guest with every kind of harbour.
- The camera asks `Feet` anew in every frame, or it sinks into a wall that was built, opened or closed meanwhile.
- When the page is hidden, the town and its sound stop (`castleRest`) and go on where they were (`castleWake`).
- A leap from the map lands in front of the door that was pressed, or on the nearest spot from which one can walk away.
- A tip is thrown, caught and answered with a trick (`FEAT` in `shows.js`). The trick waits until the conversation has let go of the person.

## Screens and words

- Colours, three sizes of type, typefaces and movements are variables at the top of `styles/castle.css`. Nothing below strays from them.
- Vermilion marks only what to press next.
- While the town is fetched one sees a picture of it in ink, and the colour comes into it as the files arrive (`castleOpening`, `--iro` from 0 to 1). A newcomer reads in three lines what the game is; whoever has told a story before reads the title and first line of today's, so that the wait is practice as well. `?demo=1` shows the same picture from the first moment (`is-opening` in `index.html`), before any script has run.
- A Japanese line breaks between phrases (`--ori`). A page in English cannot do that, and breaks its Japanese titles after a comma.
- Words are written on thin ink over the landscape. No white boxes, rounded cards, emoji, purple gradients or `backdrop-filter`.
- What is written along the edges fades while one walks on, and is back as soon as one stands still or reaches for it (`CASTLE_SANPO`). It begins to fade only while one walks. Once it began on the last step, and what a companion was saying jumped to the top of the screen.
- Words never lie on words. A bubble (`castlePin`) and the name over a place (`castleSakiPut`) go round whatever `castleWritten` finds on the screen; a new card with words belongs in its list. What moves sits on whole dots (`castleDots`), or its letters swim.
- A bubble takes the nearest spot where nothing is written. Where there is none it waits, unseen (`is-lost`), until there is one.
- On the map whoever is sought has a tag even when they are beyond the edge. It stands at the rim and points, and on a small screen other names step aside for it (`castleMapRim`). On the sea chart the English under an upright tag counts as a place that is taken.
- With a finger one holds to walk, holds longer to run, and spreads two fingers to come closer. `CASTLE_YUBI` is the list that the screen shows, `castleYubi()` says whether there are fingers.
- The guide for the first steps (`castleTebiki`) keeps quiet while somebody speaks.
- When the graphics card drops the picture, the page says so and brings it back (`castleLostWorld`). The same happens when every step of a whole second has failed (`World.start`, `ill`): a town that stands still is never left that way.
- Distances are counted in paces (`castlePaces`), and the keys on the screen are those of what one is doing: on foot, on a horse, aboard, on a journey (`castleKeysNow`).
- A page that turns under a hand at rest chooses nothing: only a hand that moves does. What is ordered twice within `CASTLE_TWICE` is ordered once.
- There is time to look at what has come up, and a key for whoever has seen it (`castleDwell`).
- Nothing moves at an even speed.
- Whatever cannot be done says what is missing, and does not look like a button.
- One narrator speaks on every screen, the way a picture scroll or a strategy game does: short plain sentences (家が3軒、建った) and nouns (建設可能, 来訪中). です and ます sound like the notices of an app. They belong to people who speak: those in the street, the guests, the head clerk. `tests/castle.mjs` names any line that forgets this.
- The scroll (`ct.chronicle`) tells the whole life of the town. `castleFade` lets ships that came and went drop out after a while, then houses, then guests, and never the great works.
- The film made from it (`castleReplay`) is a row of pictures, `castlePictures`: from afar, then from close by wherever something great was finished. `world.cut` sets the camera down, `world.sight(name)` is a view by name, and the date changes in the frame that shows the new picture.
- Scenes are paced with `castleWait(ms)`, never with `setTimeout`. It counts the town's own time (`world.E.time`), which passes only as frames are drawn. On a machine short of memory the opening film once ran to its last words over the first picture. Now the words wait, for three times their length at most.
- Lines under `[name…]`, `[house…]`, `[cast…]`, `[tomo.…]` and `[hito.…]` are names, and get no "the" in English.
- Every Japanese line has an English one. The head of js/22 lists the holes that a phrase may have. Words of another phrase go into `{0}`, or `{_0}` in the middle of a sentence. A story's own title goes into `{=0}`, which leaves it alone.
- What the townspeople say has to be true at any hour. Lines for one hour belong in `CASTLE_TALK_WHEN` (js/19) or under a heading for the night. Somebody once wished a good morning at noon. And what somebody points at has to be on the screen.
- In English the five pieces of a story have numbers in the place of their letters (`data-e`).

## Sound

- The first bar in the menu (三) sets the loudness of everything; music and town have a bar each under it (`CASTLE_FADERS`). All three stand at .7 until they are moved, and there they change nothing (`castleLoud`).
- People speak English with Gemini's voices (`castleAloud`, `CASTLE_VOICES`), the same person always with the same one. A line is made once and kept on the device. When no voice comes, the line on the screen has to do: never fall back to the computer's own voice, which is why the owner asked for this.
The recordings are in the public domain, listed in `assets/castle/CREDITS.md`. The answers to a press (`CASTLE_AT_ONCE`) are made by Web Audio on the spot. One button silences all of it.

### Music

The owner wants what the great historical strategy games have: an orchestra with koto, shakuhachi, bamboo flute and drums, and melodies one can hum. What it should feel like is the music of an online game about that age: out on the plain one is on an adventure, in the town one is among people. We measured ten such pieces while they played (tempo, strokes a second, how long a note rings) and took over how they are made, and no melody. Every melody is the town's own, or a folk song old enough to belong to nobody. Never copy a tune from a game or a film.

- `tools/castle/music.py` holds the pieces, written out bar by bar. `sheet.py` explains the notation at its head and complains about a bar that does not add up or a melody note that rubs against its chord. `orchestra.py` plays the parts with recorded notes and puts them in a hall.
- **How a piece is made here:** one short figure that hardly changes, few chords, long notes over them, and room between the strokes. There are 4 to 6 dB between its soft and its loud bars. Seven older pieces left with v37: quick notes ran under everything in them, and they were too busy to live with. Out of doors a low pulse goes on and on (`myaku`), a far drum rings for three seconds every other bar (`doon`), and a flute holds a note for as long as it likes. In the town the drums are almost gone: a deep bass that slides (`soko`), strings, a veil of voices (`kasumi`), a koto now and then. No recording exists of these four, so `orchestra.py` makes them (`MADE`). `Sheet(open=True)` puts a piece under the sky.
- The theme is `emaki` (sol, do, re, mi, sol). The other pieces take a turn of it and hide it. A new one should too.
- `CASTLE_SCORES` names the files in `assets/castle/sound/kyoku/`. `CASTLE_PROGRAM` says what each place and hour plays. The day has four lists, one for each `castleGrowLevel`: a village hears strings that hardly move, a city has its great street first.
- Away from the town the music follows the place. `CASTLE_AFIELD` has a stand for the road by day, the mountains, the road by night, the fire, the tea house on the way, the shrine in the mountains and daybreak, and `castleAfield` says which of them somebody on foot is at. On the plain the pulse is a walk that does not tire. In the mountains a great drum strikes twice and the valley answers. At night hardly anything moves but the pulse and one flute. The fire is a lullaby. These do not wait for a piece to end: within four seconds of sitting down one hears the fire, and back in the town the piece that was left goes on. `CASTLE_RESTS` names the houses in the town that have the same calm (tea, lodging, farmhouse, temple, shrine).
- A leap on the map takes the music along, and before a god or the great pagoda the quiet piece is heard.
- A piece is played by an `<audio>` element (`castlePerform`), because decoded it would take 50 MB. Everything else is decoded and mixed by hand.
- Whose turn it is stays on the device (`castle_tunes`). A visit never begins with the piece the last one began with. The theme used to open every day; since v37 the piece of the hour does, and the theme belongs to the picture scroll and takes its turn in a town that has grown. A piece cut short by a visit to the practice page goes on from there within twenty minutes.
- No stroke in a piece stands more than about 8 dB over the two seconds before it (`leap` in `orchestra.py`; `music.py` prints it for each piece it writes). A tune that came in over a bare drum did, and grew in from a veil of strings after that.
- All files stand at -20 LUFS. `CASTLE_BATON` sets them beside the town, at about -22.
- The orchestra has four short calls (`CALLS`, in the bank `iwai`): a building stands, a great work stands, a best score, a rare thing received. `castleCall` hushes the piece that is playing. Small phrases (`CASTLE_GIVE_WAY`) keep quiet meanwhile.

### Everything else

- Nothing that comes round may hold a word. A stranger's "please step back" in a festival recording was all anyone heard. After changing a loop in `sound.py`, run `tools/castle/hear.swift` over the shipped file, in Japanese and in English. `hushed()` takes voices out of a flute and drums, `crowd()` turns talk into a murmur.
- The recorded band on the festival floats takes one turn between two pieces, then rests (`CASTLE_HAYASHI`). It never plays over the koto and never round and round. `tests/castle.mjs` plays twenty minutes to make sure.
- Things that sound by themselves are found where they stand: `castleMills` listens for the mills near the walker, `w.gyo.heard` for the procession.
- Nothing leaps at the ear. `castleMix` alone decides what is heard: nothing while the microphone is open, less while a voice speaks. Afterwards what the lord does is heard at once, and the music and the air take three seconds to come back (`castleLevel`). No sound that is made in between hurries them. The owner was startled by exactly this: a sword stroke 20 dB over the music, right after a minute of silence.
- No effect is louder than the music gets. `CASTLE_SOFTER` holds back those that would be, and `node tools/castle/listen.mjs loud` weighs all of them in ten seconds. Run it after a change to an effect. Voices arrive at different loudness, and `castleVoice` brings each to `CASTLE_VOICE`.
- Loudness is compared by numbers. `node tools/castle/listen.mjs <dir> '{"band":"suisha","d":4,"secs":8,"name":"m4"}' '{"fx":"te","secs":3,"name":"te"}'` writes a street sound from four metres away and the sound of a press, each alone.

## The door for visitors

The site opens with a passphrase, so somebody who gets the link sees nothing. `?demo=1` lets them in, with twelve stories that never happened.

- `?demo=1&town=60&lang=en&hour=dusk`: `town` is the number of stories told already (0 to 200), `lang` is `ja`, `en` or `both`, and without it the browser's language counts.
- **A visitor cannot reach the owner's data.** The first script of `index.html` puts a store in memory in the place of `localStorage`, before anything else runs. `initVault` never looks for the vault, and without a key nothing is synced or kept.
- **A visitor does not spend the owner's money.** `askAi` refuses before it asks. What was spoken is still paid for in the town, by the rule for a busy AI.
- The stories are invented and must stay so. Never put a real one here: this file is public.
- Each of the five pieces says the same in both languages, because a journey shows them side by side. Change one, and change the other.

**The page before the door** is `castle/index.html`, at `/castle/` on the site. It is the address to give away: it says what the town is before 40 MB are asked for, and 30 more once it stands, and a link to it shows a picture. It takes its colors, letters and brush from the town. Three things to keep:

- **Its numbers are the game's.** The five towns on the dial (answers, houses, people), the ten seconds, the four seconds and the twenty-six pieces are written into the page, and `node tests/castle-play.mjs quick` compares them with the rules. When the economy changes, correct the page and take its pictures again (`tools/castle/film/make.mjs`).
- **Every line is there twice**, `<span lang="en">` and `<span lang="ja">` side by side. The test names a line that has only one.
- **It promises nothing that is not so.** It says who wrote the code, that the stories in the demo are made up, and what is not known yet. It does not link to this repository, because the owner's encrypted stories are in it.

## Trying it and checking it

| To | Run |
| --- | --- |
| play with made-up stories, saving nothing | `node tools/castle/preview.mjs`, then `http://localhost:8930/` (`?town=0` for the start, `?hour=night` for a time of day, `?demo=1` for what a visitor gets) |
| check rules, words, screens and the town itself | `npm test`, about a minute |
| check every door, path and place on the map as well | `npm test -- --long`, several minutes |
| see how long the town keeps growing | `node tools/castle/pace.mjs` |
| run only one part | `node tests/castle.mjs`, `node tests/katari.mjs`, `node tests/yokai.mjs`, `node tests/tabi.mjs`, `node tests/waza.mjs`, or `node tests/castle-play.mjs quick`, `guests`, `paths`, `seek14` … `seek160`, `map1` … `map3`. `quick` also makes sure that everybody who stands in plain view is drawn |
| let somebody walk the town without a screen | `openWorld()` in `tests/castle-world.mjs`. It runs the page's own 3D code with a graphics card that draws nothing |
| hear it as WAV files | `node tools/castle/listen.mjs` |
| find words in a recording | `tools/castle/hear.swift`, its first lines say how |
| photograph the real page | `launch()` in `tools/castle/shot.mjs` |
| take the film and the pictures of `castle/index.html` again | `node tools/castle/film/make.mjs page`, about ten minutes (macOS, Chrome, `cwebp`). `wide` and `tall` make the film at full size. The scenes and the bars of music they are cut to are in `scenes.mjs`. `apart.mjs` draws the one that takes a frame apart. It reads what the engine has just worked with, so look at it again when a pass in `engine.js` changes |

**Measuring speed.** A Mac without a fan gets hot within minutes and then draws about half as fast (`notifyutil -g com.apple.system.thermalpressurelevel` says 0 when it is cool). Low Power Mode does the same. Two numbers taken one after the other therefore say nothing about each other. Draw the two versions in turn, a few frames each, several rounds, and compare the medians.

## Rebuilding what is generated

Run these from `tools/castle/`, with a Python that has numpy.

| What | Command |
| --- | --- |
| the C helper for soft corners | `cc -O3 -shared -o ao.dylib ao.c` |
| buildings, people, things | `python pack.py ../../assets/castle ao.dylib [name …]`. It ends with `node hito.mjs` |
| rooms and what stands in them | the same with `--rooms` |
| land | `cc -O3 -shared -o erode.dylib erode.c`, then `python terrain.py <dir> erode.dylib` |
| trees and leaf cards | `python trees.py <dir>`, `python cards.py <dir>` |
| pictures of the tools | `blender --background --python dogu.py -- ../../assets/castle/dogu [name …]`, with Blender 5 |
| pictures of the yokai | `node yokai.mjs [out folder] [name …]`, with Chrome and `cwebp`. The shader of the town draws them |
| pictures for surfaces | `textures_town.py`, `textures_rooms.py`, `textures_ground.py`, `leaves.py`, then `encode_tex.sh` |
| heads and what makes them differ | `python heads.py <makehuman/data> <unpacked assets> <work dir> data`, then `pack.py` with every person |
| skins, brows, beards | the same with `face_m … face_k hada hige` in place of `data`, then `encode_tex.sh`. The assets are MakeHuman's own pack, `makehuman_system_assets_cc0.zip`: every file of its `eyebrows` and `eyelashes` in one folder `brows/`, its `skins` as `skin/` |
| the folds of cloth | `blender --background --python linen.py -- <dir>`, then `encode_tex.sh` |
| sound | `python sound.py fetch <work dir>`, then `python sound.py build <work dir> <dir>` |
| music | the same `fetch`, a copy of [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) (1.5 GB), then `python music.py <work dir> <VSCO 2 CE> <dir> [name … or calls]`. Two minutes for a piece |

With names, `pack.py` replaces only those models. `GZ=1` packs faster and larger, for trying things out. After any change in `assets/castle/` run `node tools/castle/stamp.mjs`. It writes what every file holds into `js/36-castle-files.js`, `styles/castle.css` and `castle/index.html`, and a changed file is then asked for by another address. Ask for such files only through `castleFile()`, or `file()` and `json()` in `js/castle/engine.js`. An address without a stamp once gave the heads of one release to the scripts of the next, and everybody in town had a black bar over the face.

## The rider with good news

`js/castle/courier.js` plays the scene for a new personal best. The main street winds (`warp()` in `plan.js`) and fills up as the town grows, so the ride is never a fixed line: `route()` looks for a way through what stands in the street today, and `gather()` lines the townspeople up beside it. After changing the street, run `node tests/castle-play.mjs paths`: it rides through four towns and fails when he touches a wall or a person.
