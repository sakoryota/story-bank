# Castle Town: how it is made and what breaks easily

Read this before you change `js/17-…` to `js/27-…`, `js/castle/`, `tools/castle/`, `assets/castle/` or `styles/castle.css`. `ARCHITECTURE.md` covers the rest of Story Bank.

## What the game is for

Castle Town exists so that its owner practices interview stories. These rules follow from that, and the owner has agreed to each of them.

- Gold comes from practice only. Pastimes, guests and gifts never pay gold. The gaming house is played with wooden tags.
- Nothing moves while the player is away. Ships, guests and seasons advance by one step per practice.
- Nothing is taken away. A voyage that goes badly brings a delay or a smaller profit.
- Every practice changes the town in a way that can be seen.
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
| `js/castle/main.js` | `World`, the only door from the screens into the 3D town. |
| `js/castle/engine.js`, `glsl.js` | Renderer, light, shadows, and the shader functions that every surface shares. |
| `js/castle/ground.js`, `water.js`, `flora.js`, `grass.js`, `rice.js` | Land, water, trees, grass, rice. |
| `js/castle/plan.js`, `town.js`, `prune.js`, `works.js`, `shore.js`, `sato.js` | Where things stand, putting them there, trees that share small yards, the castle and harbour works, the river bank, the farmland the town grows out of. |
| `js/castle/yashiro.js`, `nagisa.js`, `garan.js` | The shrine at the foot of the mountain and its path of gates, the shrine on the beach with the gate in the sea, the temple of the great pagoda. |
| `js/castle/skyline.js` | What the houses near the walker hide, so that it is not drawn. |
| `js/castle/life.js`, `folk.js`, `shows.js`, `comers.js` | People and animals, how they move and look, street performers and stalls, customers. |
| `js/castle/walk.js`, `touch.js`, `insides.js`, `rooms.js`, `sail.js`, `stage.js`, `sheet.js` | Walking, what can be done here, which room is behind which door, going in, the boat, the theatre, the drawing under the map. |

The numbered files are classic scripts and share one name space. Two `const` of the same name stop the page. Two `function` of the same name are worse: the later file silently replaces the earlier one.

## From a state to a town

`World.apply(state)` runs in this order: `rooms.fold`, `town.apply`, `setStage`, `touch.stale`, `shows.set`, `crowd`, `sail.keep`, `fleet.set`, `rooms.unfold`.

`Town.apply` runs `sato.rest`, the castle and harbour works when they change, `compose`, `works.items`, `prune`, `fairs`, `paint`, `sato.till`, and only then joins the lists. `fairs` adds stalls, mats and sunshades to the plan, so a list taken before it loses them.

Every item has a key that says where it stands (`plot|model|x|z`). An item whose key is new rises out of the ground with dust. The place is rounded to half a metre, so a change in `plan.js` that shifts a row of houses by more than that makes the row rise again.

One apply takes about a third of a second in a finished town, and nothing moves meanwhile. Whoever calls it often calls it while the camera is at rest. Most of the time goes into asking how much room there is for a stall: `Room.clear` passes over what is too far off by its reach alone, and stops as soon as the spot is too narrow.

`plan.js` imports only the three holy places, and they take `h1` back from it. The tests import all four in Node, so nothing there may ask for a browser.

## The great works

`CASTLE_WORKS` in js/17 is the only list of them. Each has steps, and a step holds its name, its price, what must stand before it, a sentence about it and the view from which it is shown. They carry the game after the town itself has been built: in a long run at three stories a day the last one, the golden keep, was paid for at about the 155th story.

- To add a work: the steps, a 0 for its level in the create function, the level in `castleWorldState`, a view in `VIEWS` and a place to land in `WALKS` (`main.js`), their names in `CASTLE_VIEW_NAMES`, `CASTLE_WALKS` and `CASTLE_THERE` (js/20), a name on the map in `CASTLE_MAP_NAMES` (js/26), and English for all of it in js/22. `node tests/castle.mjs` names the piece that is missing.
- Another stage of the keep also needs a model `tenshu_n`, a line in `DOORS` and in `TOP`, and a top room `in_yagura_n`. Without the room the walk stops at the last stair.
- One gate stands on the way to the shrine for every story that has been told, up to `CASTLE_GATES.max`. Its tablet names the story and the day. `gates` in `yashiro.js` fixes the order, and `gateAt` finds the gate one stands under.
- A holy place writes its paths to `plan.paths` as points and a width. They are painted, and people walk on them if there are more than 22 points. `course` turns a few points into a line without corners. A yard of white sand goes to `plan.grounds`, and the fields make room for it.
- `boards` in `nagisa.js` says where there is a floor over the tide. `works.floor` reads it for the walker, and the people of the beach keep to the sand beside it.
- When a work is done the camera stays until the last roof is up, and only then turns to the fireworks (`castleDoWork`). The very last work brings out the cranes and the rainbow as well.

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
- The people near the camera have two shaders, with and without `VEIL`. Only a kind of which somebody is fading right now uses the one that may let pixels go.
- `skyline.js` leaves out houses, trees and people that stand wholly behind the houses of the street. It works from the solid core of each house, never from its outline, and does not count the house one is in, nor a house with an unpapered window at the side or the back. `quick` in `tests/castle-play.mjs` draws a line from the eye to everything that was left out and expects a wall on it.

**How finely it is drawn.** `World.step` watches how long the frames take and changes `budget`, the number of pixels drawn; the last pass brings the picture to the size of the screen. It gives way at once and comes back slowly. Below a budget of 0.8 million the canvas itself shrinks to 1.7 million points (`outCap`), and people take their plainer shapes earlier (`fewer` in `life.js`). `E.resize` then carries over what earlier frames have gathered, so the change does not flash.

**Alpha carries motion.** In the main picture alpha is not opacity.

| Alpha | Meaning |
| --- | --- |
| 0 to 1 | an ordinary surface |
| −1 | do not use the previous frame here |
| above 1.5 | pixels moved since the last frame, for leaves, grass, rice, banners and cloth |
| below −1.5 | the same, for people and horses |

A transparent pass must leave alpha alone: `blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor`.

**Previous frame.** The matrix from this frame to the last is multiplied in JavaScript, in double precision (`uBack`). Never go through world coordinates in the shader; the picture swims. When the view jumps, `fitShadows` sets `E.keep = false` for one frame.

**Shadows.** Four steps share one 4096² picture. With `E.focus` set, the first step closes in on the person who walks or speaks, and buildings then cast from their near shape. `softSun` widens the edge of a shadow with the distance of what throws it. The map knows only what comes first on the way from the sun, so `under` asks the points round about when that is a far leaf.

**Lamps.** The light of the lanterns is added as squares and drawn as the root of the sum, in `lights()` of `town.js`. Added plainly, a market at night burns white.

**Rooms.** `Rooms.relight` writes one row per open room into a table: what ceiling and floor throw back, the windows as glowing rectangles, the lamps. `roomLight` and `roomMirror` in `glsl.js` read it. In a lit room the eye takes `LAMPLIT` (`engine.js`) for white, or everybody turns orange. The blurred mirror of cloth looks like nothing worth computing, but the folds of a dark coat vanish without it.

**What moves.** One picture is laid over the last, so whatever moves by itself says how far it went. Those who walk a lane work that out from the time. Those who are led (`acts`: the lord, his horse, a dog, the players of a show) are told it by `People.stir`, from where they really stood; do not go back to guessing it from pace and heading, which leaves out slopes, runs and turns and smears the face. Whatever the shader makes depend on the walker (`feet`, `eye`, `talk`) has a twin for the last picture. Nobody looks at himself: the lord is the one everybody looks at, and his own head has to be left out.

**Edges.** They are smoothed over time (TAA). Pixels with little history, such as the legs of a runner, are smoothed by FXAA in the last pass, and only those. That pass steps by the size of a pixel as drawn (`uG`), not as shown (`uE`), or the steps stay.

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
- GitHub refuses files over 100 MB. Check the size of `models.bin.gz`.
- `mesh.c` writes the shapes as differences, and `shape` in `models.js` reads them. `models.json` and `models.bin.gz` belong together, and so do the two files of the rooms. Commit both.
- Goods on shelves have plainer versions for afar, made by `coarser` in `pack.py`. Pictures of the group `gaku` are 2 wide to 3 high.
- What hangs over a street ends at least 1.80 m above it. Walkers are stopped by lower things, on a grid of 0.22 m.
- Ships are built by `works` and `hull` in `models_ships.py`: a hull is a function of how far along the ship one is, and everything on deck stands where that function says. The colour of a house's sails and crest goes by the name of a dye, from `CASTLE_SEA_DYE` in js/17.

Trees come from `trees.py` and their leaf cards from `cards.py`. Far woods are kept as groves, several trees in one picture. Anything that looks through the tree list must call `F.each`, which hands out one tree at a time.

## People

- `People.way` in `life.js` and `WALK` in `folk.js` are the same formula, once for the program and once for the shader. So are `berth` and `swerve`, and `skirt`. Change both or neither.
- `bends` notes whether the ground under a path rises or falls. Clear `p.bent` when a path changes.
- `mingle` lets people pass each other, `skirt` leads them round a performer's ring, `roomy` removes whoever stands inside somebody else.
- Who has a name also has a fixed face: `FACE` in `folk.js`. Changing the share of a hair style changes the faces of named people.
- Performers keep time with the music. Their beats are written as seconds of `E.time` in `folk.js` and in `CASTLE_BAND` in js/21.
- `People.veil` makes whoever comes right before the camera fade out whole, so no cut-off sleeve hangs in a corner of the picture. Fading is a matter of time, not of distance. By distance, whoever stands just there is a ghost.
- Cloth is flat triangles, legs bend. What somebody wears underneath is named in `under` in `models_people.py`, and `folk.js` moves its depth back. Without that line, legs come through the skirts of a runner.
- Skin, neck and hand of one body are one colour in every light. `skinLit` therefore takes the darkness that is baked into the model at half strength.
- Faces are settled: the owner refused pointed chins, high sharp noses, thin far brows, fixed smiles and skin without a mark, and before that faces that were all alike. Compare with the street before you change `faces.py`.
- `wear` in `life.js` picks clothes. `KIN` lists dyes that look alike from across a street, so that robe and sash differ.
- What a kind of person says (child, swordsman, priest, foreigner) is `key.kind` in js/23, read by `castleSaid`. Without such a line everybody says the common one.
- Children have four ways to wear their hair, and boys and girls are told apart by `People.girl`.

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
- `Touch.scan` offers one thing at a time. Performers, stall keepers and market sellers come before the people who watch them. In `Touch`, `now = null` asks for the label again and `now = undefined` says that it has been shown.
- An open front lets one in at one place only (`WAY` in `insides.js`), and `threshold` leads there.
- Whoever mounts a horse, comes off a boat or leaps from the map is turned towards open ground (`clearing`, `gateway`, `aside`).
- A horse needs more room than a person: `steed` in `walk.js`.
- The camera asks `Feet` anew in every frame, or it sinks into a wall that was built, opened or closed meanwhile.
- When the page is hidden, the town and its sound stop (`castleRest`) and go on where they were (`castleWake`).
- A leap from the map lands in front of the door that was pressed, or on the nearest spot from which one can walk away.
- A tip is thrown, caught and answered with a trick (`FEAT` in `shows.js`). The trick waits until the conversation has let go of the person.

## Screens and words

- Colours, three sizes of type, typefaces and movements are variables at the top of `styles/castle.css`. Nothing below strays from them.
- Vermilion marks only what to press next.
- Words are written on thin ink over the landscape. No white boxes, rounded cards, emoji, purple gradients or `backdrop-filter`.
- Nothing moves at an even speed.
- Whatever cannot be done says what is missing, and does not look like a button.
- One narrator speaks on every screen, the way a picture scroll or a strategy game does: short plain sentences (家が3軒、建った) and nouns (建設可能, 来訪中). です and ます sound like the notices of an app. They belong to people who speak: those in the street, the guests, the head clerk. `tests/castle.mjs` names any line that forgets this.
- The scroll (`ct.chronicle`) tells the whole life of the town. `castleFade` lets ships that came and went drop out after a while, then houses, then guests, and never the great works.
- The film made from it (`castleReplay`) is a row of pictures, `castlePictures`: from afar, then from close by wherever something great was finished. `world.cut` sets the camera down, `world.sight(name)` is a view by name, and the date changes in the frame that shows the new picture.
- Scenes are paced with `castleWait(ms)`, never with `setTimeout`. It counts the town's own time (`world.E.time`), which passes only as frames are drawn. On a machine short of memory the opening film once ran to its last words over the first picture. Now the words wait, for three times their length at most.
- Every Japanese line has an English one. The head of js/22 lists the holes that a phrase may have. Words of another phrase go into `{0}`, or `{_0}` in the middle of a sentence. A story's own title goes into `{=0}`, which leaves it alone.

## Sound

Music and the outdoors are recordings in the public domain, listed in `assets/castle/CREDITS.md`. The answers to a press (`CASTLE_AT_ONCE`) are made by Web Audio on the spot. One button silences all of it.

- Nothing that comes round may hold a word. A stranger's "please step back" in a festival recording was all anyone heard. After changing a loop in `sound.py`, run `tools/castle/hear.swift` over the shipped file, in Japanese and in English. `hushed()` takes voices out of a flute and drums, `crowd()` turns talk into a murmur.
- The recorded band on the festival floats takes one turn between two pieces, then rests (`CASTLE_HAYASHI`). It never plays over the koto and never round and round. `tests/castle.mjs` plays twenty minutes to make sure.

## Trying it and checking it

| To | Run |
| --- | --- |
| play with made-up stories, saving nothing | `node tools/castle/preview.mjs`, then `http://localhost:8930/` (`?town=0` for the start, `?hour=night` for a time of day) |
| check rules, words, screens and the town itself | `npm test`, about a minute |
| check every door, path and place on the map as well | `npm test -- --long`, several minutes |
| run only one part | `node tests/castle.mjs`, or `node tests/castle-play.mjs quick`, `paths`, `map1` … `map3`. `quick` also makes sure that everybody who stands in plain view is drawn |
| let somebody walk the town without a screen | `openWorld()` in `tests/castle-world.mjs`. It runs the page's own 3D code with a graphics card that draws nothing |
| hear it as WAV files | `node tools/castle/listen.mjs` |
| find words in a recording | `tools/castle/hear.swift`, its first lines say how |
| photograph the real page | `launch()` in `tools/castle/shot.mjs` |

**Measuring speed.** A Mac without a fan gets hot within minutes and then draws about half as fast (`notifyutil -g com.apple.system.thermalpressurelevel` says 0 when it is cool). Low Power Mode does the same. Two numbers taken one after the other therefore say nothing about each other. Draw the two versions in turn, a few frames each, several rounds, and compare the medians.

## Rebuilding what is generated

Run these from `tools/castle/`, with a Python that has numpy.

| What | Command |
| --- | --- |
| the C helper for soft corners | `cc -O3 -shared -o ao.dylib ao.c` |
| buildings, people, things | `python pack.py ../../assets/castle ao.dylib [name …]` |
| rooms and what stands in them | the same with `--rooms` |
| land | `cc -O3 -shared -o erode.dylib erode.c`, then `python terrain.py <dir> erode.dylib` |
| trees and leaf cards | `python trees.py <dir>`, `python cards.py <dir>` |
| pictures for surfaces | `textures_town.py`, `textures_rooms.py`, `textures_ground.py`, `leaves.py`, then `encode_tex.sh` |
| sound | `python sound.py fetch <work dir>`, then `python sound.py build <work dir> <dir>` |

With names, `pack.py` replaces only those models. `GZ=1` packs faster and larger, for trying things out. When a file in `assets/castle/` changes after the game has been published, raise `CASTLE_CACHE` in `sw.js`, or returning players keep the old one.
