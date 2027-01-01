// Module 24: Down in the streets. What the E key does, doors and stairs, faces across a counter, and everything that can be tried there.
// The town itself (js/castle) says what is within reach; this file gives it words, asks, and remembers.

const CASTLE_REACH = {
  climb: 'てっぺんへ上がる', descend: '下へ降りる', leave: '外へ出る', ride: '馬に乗る', dismount: '馬から降りる', board: '舟に乗る', ashore: '岸に上がる',
  irori: '火にあたる', teppo: '鉄砲を構える', kane: '鐘をつく', bonsho: '鐘をつく', ogamu: '手をあわせる', taiko: '太鼓を打つ', hakushu: '柏手をうつ', globe: '地球儀をまわす', shibai: '芝居を見る', dice: '丁半で遊ぶ', koto: '琴をひく', lord: '上段の座につく', senryo: '千両箱をのぞく', nagame: '城下をながめる', shina: '品を見る', uma: '馬をなでる', inu: '犬をなでる', neko: '猫をなでる', shishi: '獅子に頭を噛んでもらう'
};
const CASTLE_DEED_SOUND = { irori: 'fumi', teppo: 'tsuchi', kane: 'kane', bonsho: 'bonsho', ogamu: 'suzu', taiko: 'taiko', hakushu: 'suzu', globe: 'ni', koto: 'koto', senryo: 'ni', nagame: 'koe', lord: 'taiko', shina: 'fumi', uma: 'hidume', inu: 'inu', neko: 'neko', shishi: 'taiko' };
/** what can be carried as a present, and where it is sold: [name, gold, trades] */
const CASTLE_GIFTS = { dango: ['みたらし団子', 6, ['kashi']], manju: ['そば饅頭', 8, ['kashi']], konpeito: ['金平糖', 14, ['kashi', 'shokan']], cha: ['宇治の新茶', 12, ['cha']], sake: ['角樽の酒', 18, ['sake', 'sakagura']], nishiki: ['錦絵', 10, ['ezoshi']], kushi: ['つげの櫛', 16, ['gofuku', 'gofuku_o']], chawan: ['染付の湯呑', 15, ['yaki']], tsuru: ['鶴の飴細工', 7, ['ame']] };
/** what a few coins do in the street, by trade: [the words, gold] */
const CASTLE_COINS = { gei: ['おひねりを投げる', 5], saru: ['おひねりを投げる', 5], biwa: ['おひねりを投げる', 5], yomi: ['読売を一枚もらう', 2], yatai_a: ['串を一本もらう', 3], yatai_b: ['茶と団子をもらう', 2], yatai_c: ['煮込みを一杯もらう', 4] };
const CASTLE_NO_GOLD = 'お代は、またの稽古のあとで。いつでもお待ちしています。';
/** colours of a robe: [name, first colour, second colour, gold] */
const CASTLE_ROBES = { ai: ['藍に白', 'indigo', 'white', 0], sumi: ['墨に金', 'black', 'gold', 60], akane: ['茜に生成り', 'red', 'cream', 40], shikon: ['紫紺に銀鼠', 'plum', 'grey', 50], moegi: ['萌黄に山吹', 'green', 'ochre', 40], kaki: ['柿に墨', 'persim', 'black', 40], asagi: ['浅葱に白', 'patina', 'white', 45], sakura: ['桜に若葉', 'pink', 'moss', 50], shiro: ['白練に金', 'white', 'gold', 90], cha: ['利休茶に藍', 'tea', 'indigo', 35] };
const castleTagName = n => '木札' + n + '枚';

// ==================== WITHIN REACH ====================
/** the words for the thing in front of you */
function castleReachWords(q) {
  const ct = ensureCastleTownState(); if (!q) return ''; if (q.kind === 'talk') { const w = castleWho(q.p); return (w.known || castleBond(ct, w.id) > 0 ? w.name : w.rank) + 'に話しかける'; }
  if (q.kind === 'enter') { const h = castleHouse(q.it.k, q.trade); return (h.name || h.kind) + 'に入る'; } if (q.kind === 'ride' && q.h.mine) return ct.horse.name + 'に乗る'; if (q.kind === 'dismount' && q.h.mine) return ct.horse.name + 'から降りる'; return CASTLE_REACH[q.kind === 'use' ? q.use : q.kind] || '';
}
function castleReach(q) {
  const V = castleView, el = castleEl('castle-act'); V.reach = q; if (!el || el.classList.contains('is-used')) return; const t = q && !V.talk && !V.fading ? castleReachWords(q) : ''; el.hidden = !t; if (!t) return; castleNameOff(); el.querySelector('span').textContent = t; el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new');
  const g = V.wants; if (g && (g.p ? q.p && (q.p.of || q.p) === g.p : g.it && q.it === g.it) && performance.now() - g.at < 9000) { V.wants = null; castleAct(); }
}
/** the label that was pressed goes down under the finger before it is gone. Whatever has come within reach by then is written after it */
function castleUsed() { const el = castleEl('castle-act'); if (el.hidden || castleStill()) return; el.classList.remove('is-new'); el.classList.add('is-used'); setTimeout(() => { el.classList.remove('is-used'); castleReach(castleView.reach); }, 220); }
/** do the thing in front of you */
function castleAct() {
  const V = castleView, w = V.world, q = V.reach; if (!w || !w.walk || V.talk || V.fading || !q) return; castleUsed(); V.wants = null; castleEl('castle-keys').classList.add('is-gone');
  switch (q.kind) {
    case 'talk': castleTalkTo(q.p); break;
    case 'enter': castleEnter(q.it, q.u); break;
    case 'leave': castleLeaveRoom(); break;
    case 'climb': castleThrough(() => { w.enter(q.it, { top: true }); castleRoomTone(); }, 'kaidan'); break;
    case 'descend': castleThrough(() => { w.enter(q.it, { up: true }); castleRoomTone(); }, 'kaidan'); break;
    case 'ride': w.walk.mount(q.h); w.cast(); castlePlaySound('inanaki'); castleSay('W で進む　Shift で駆ける'); break;
    case 'dismount': w.walk.dismount(); w.cast(); castlePlaySound('hidume'); break;
    case 'board': w.sail.board(w.walk); castlePlaySound('ro'); castleSay('W で漕ぐ　A と D で舵をとる'); break;
    case 'ashore': if (w.sail.leave(w.walk)) castlePlaySound('fumi'); else castleRefuse('ここからは上がれない'); break;
    case 'use': castleTry(q); break;
  }
  w.touch.now = null; w.touch.at = 0; castleReach(null);
}
/** the screen goes dark, something changes behind it, and it comes back */
async function castleThrough(change, sound) {
  const V = castleView, f = castleEl('castle-fade'); if (V.fading) return; V.fading = true; castleReach(null); castleEl('castle-bubble').hidden = true; V.hover = null; f.classList.add('is-on'); castlePlaySound(sound); await castleWait(230);
  try { await V.world.rooms.load(); if (V.world.walk) change(); } catch (e) { console.warn('castle room:', e); castleSay('戸は、固くしまっている'); } const w = V.world, t = w && w.walk ? castleHere(w) : '', again = performance.now() - ((V.named || {})[t] ?? -1e9) < 9e3; if (t && !again) castleName(t, true); V.metAt = performance.now() + 2500; await castleWait(t && !again ? 210 : 120); f.classList.remove('is-on'); V.fading = false; if (w) { castleNameOpen(w); w.touch.now = null; }
}
/** the building with a door that is under the pointer */
function castlePointed(x, y) { const w = castleView.world, q = w.walk.target(x, y); return q && q.solid && q.d < 34 ? w.touch.doorAt(q.x, q.z) : null; }
/** pressed something on foot: talk to it, go in, or walk there; what cannot be reached yet is walked to first */
function castleTapWalk(x, y) {
  const V = castleView, w = V.world, s = w.walk; if (w.play) { castleSkipPlay(); return; } if (s.boat) { const g = w.ground(x, y); if (g && w.town.works.floor(g.x, g.z) < -.5) { w.sail.goal = { x: g.x, z: g.z }; w.poke(2); } return; } const p = w.people.pick(x, y, w.w, w.h, 26, s.me), pet = p && (p.pet || p.act);
  if (p && (pet || !w.L.man.models[p.m].horse) && (w.inner || s.sees(p))) { const q = w.people.at(p), d = Math.hypot(q[0] - s.x, q[2] - s.z); if (d < (pet && pet !== 'shishi' ? 2.1 : 3.4)) { if (pet) castleTry({ kind: 'use', use: pet, p }); else castleTalkTo(p); return; } V.wants = { p, at: performance.now() }; s.go({ x: q[0], z: q[2] }); return; }
  const t = w.inner ? null : s.target(x, y), h = t && t.d < 40 ? w.rooms.house(t.x, t.z, 1.2) : null; if (h !== (w.inner ? null : w.room) && (h || w.room)) { V.wants = null; const out = w.room ? w.rooms.way(w.room).reverse() : []; if (h) s.go(...out, ...w.rooms.way(h)); else if (t && !t.solid) s.go(...out, t); return; }
  const it = w.room || h ? null : castlePointed(x, y); if (it) { const d = w.touch.doorOf(it, s.x, s.z); if (V.reach && V.reach.it === it) { castleAct(); return; } V.wants = { it, at: performance.now() }; s.go(d); return; } V.wants = null; if (w.room && V.reach && V.reach.kind === 'use') { const q = s.target(x, y); if (q && q.solid && q.d < 4) { castleAct(); return; } } castleStep(x, y);
}
/** keys that mean something only on foot; true when one was used */
function castleGroundKey(e) {
  const V = castleView, w = V.world, k = e.key.toLowerCase(), use = () => { e.preventDefault(); e.stopPropagation(); return true; }; if (!w || !w.walk || /^(input|textarea|select)$/i.test(e.target.tagName)) return false;
  if (w.play) { if (k === 'escape' || k === 'e' || k === 'enter' || k === ' ') castleSkipPlay(); return use(); }
  if (V.kata) return castleKataKey(e);
  if (V.talk) { if (k === 'escape') { const T = V.talk; if (castleYoOf(T.who)) { if (!e.repeat) castleYoLeave(); return use(); } castleTalkEnd(); if (T.kata) castleKataLeave(); return use(); } return castlePickKey(e) || (k !== 'tab' && k !== 'enter' && k !== ' ' ? use() : false); }
  if (k === 'e' || k === 'enter' && V.reach && !(e.target.closest && e.target.closest('button'))) { if (!e.repeat) { castleKeyed(castleEl('castle-act')); castleAct(); } return use(); } if (k === 'v') { if (!w.walk.boat) w.walk.range(w.walk.back ? 0 : 3.4); return use(); } if (k === 'j') { castleCallHorse(); return use(); } if (k === 'r') { if (!e.repeat && !w.walk.boat) { w.walk.auto = !w.walk.auto; w.poke(1); } return use(); } return false;
}
function castleEnter(it, u = 0) { const V = castleView; return castleThrough(() => { V.world.enter(it, { u }); castleRoomTone(); }, /^(tenshu|goten|shibai|nanbanji|hondo)/.test(it.m) ? 'tobira' : 'to'); }
function castleLeaveRoom() { return castleThrough(() => { castleView.world.rooms.leave(); castleRoomTone(); }, 'to'); }
/** the sounds of the street go quiet behind a wall */
function castleRoomTone(out) { const w = out ? null : castleView.world; if (typeof castleIndoors === 'function') castleIndoors(w && w.room ? w.room.tag && (w.room.tag.top ? 'top' : w.room.tag.trade) || 'room' : '', Boolean(w && w.room && w.room.open)); }
/** over the threshold of a house that stands open: its curtain swings, the street falls back a little, and somebody looks up */
function castleCross(h) {
  const V = castleView, w = V.world, now = performance.now(); castleRoomTone(); castlePlaySound('noren'); V.whereAt = 0; if (!h || V.talk || V.fading) return; const p = h.folk.find(f => f.role === 'host'); if (!p || now < (h.met || 0)) return; h.met = now + 60e3; w.rooms.bow(p, undefined, .3); V.metAt = now + 6000; setTimeout(() => { if (V.world !== w || w.room !== h || V.talk || V.fading) return; castleSpeak(p, false); V.hover.met = true; V.greet = performance.now() + 3600; castlePin(); }, 650);
}
/** what a shop calls out to the street, and says to whoever steps in */
function castleCry(p, salt = 0) { const w = castleView.world, who = castleWho(p), r = castleHash((p.hid || p.seed) + ':' + salt), L = p.sells ? castleLines('yobi.' + p.sells) : p.role !== 'host' ? castleLines('me.' + p.role) : w && w.room && w.room === p.room && p.trade !== 'nagaya' ? [castleLines('irasshai.' + p.trade), castleLines('irasshai')].find(q => q.length) : castleLines('yobi.' + p.trade); return { who: who.known ? who.name : who.rank, line: castlePickBy(L.length ? L : castleLines('hello.street'), r) }; }
/** whoever keeps a shop, a stall or a show just ahead and has not called out yet */
function castleBarker(w) {
  const s = w.walk, a = s.yaw * Math.PI / 180, now = performance.now(); if (s.fast > .3) return null; let b = null, bd = 9; const hear = (h, L) => { const p = now < (h.cried || 0) ? null : L.find(f => f.role === 'host' || f.sells); if (!p) return; const [x, , z] = w.people.at(p), dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz); if (d < bd && (-dx * Math.sin(a) - dz * Math.cos(a)) / d > .5 && s.sees(p)) { b = [h, p]; bd = d; } };
  for (const h of w.rooms.homes.values()) if (h.k >= 1) hear(h, h.folk); for (const [, h] of w.shows.near) if (h.cast) hear(h, h.cast); for (const p of w.people.close) if (p.sells && !p.held) hear(p, [p]); if (!b) return null; b[0].cried = now + 9e4; return b[1];
}
/** what this place is called, for the line that floats up on arrival */
function castleRoomName(room) { const t = room.tag; if (!t) return ''; if (t.top) return t.item.m === 'tenshu_5' ? '金の間' : CASTLE_CAST.yagura[2]; const h = castleHouse(t.item.k, t.trade); return h.name ? h.name + '　' + h.kind : h.kind; }

// ==================== TRYING THINGS ====================
function castleTry(q) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(), k = q.use; if (k === 'shibai') { castleShowPlay(); return; } if (k === 'dice') { const h = (q.N || w.room).folk.find(p => p.role === 'host'); castleTalkTo(h || q.p, 'dice'); return; }
  if (k === 'shina') { const t = q.trade, h = (q.N || w.room).folk.find(p => p.role === 'host'); if (h && castleSells(t).length) { castleTalkTo(h, 'shop'); return; } const L = castleLines(t + '.shina'); castlePlaySound('fumi'); if (L.length) castleCaption(L[0], '', 5200); return; }
  castlePlaySound(CASTLE_DEED_SOUND[k] || 'fumi'); if (k === 'lord') castleAudience(q); const L = castleLines('deed.' + k), tell = () => { V.deed = (V.deed || 0) + 1; if (!L.length) return; V.hover = null; V.greet = 0; castleEl('castle-bubble').hidden = true; V.metAt = performance.now() + 6400; castleCaption(L[V.deed % L.length], '', 5600, /^(inu|neko|shishi)$/.test(k) ? 'high' : ''); };
  if (k === 'bonsho') { w.jolt(.35); for (let i = 0; i < 3; i++) setTimeout(() => { const h = w.project(q.it.x, q.it.y + 2.6, q.it.z), r = w.canvas.getBoundingClientRect(); if (h.front) castleRing(r.left + h.x, r.top + h.y, 2.4 + i * 1.5); }, i * 210); }   // the air itself is seen to ring
  if (k === 'shishi') { w.shows.ask(q.p, () => { castlePlaySound('suzu'); tell(); }); return; } if (k === 'inu' || k === 'neko') w.shows.fuss(q.p); tell();
}
/** the lord sits down: the retainers bow, and the hall reports what the town needs next */
function castleAudience(q) { const w = castleView.world, N = w.room, s = w.walk; if (!N) return; const p = N.at(q.spot[0], q.spot[1], N.R.spots.lord ? N.R.spots.lord[0][2] : q.spot[2]); Object.assign(s, { x: p[0], z: p[2], y: p[1], h: p[1], goal: null, v: [0, 0] }); s.yaw = s.gy = N.rot * 180 / Math.PI + 180; s.me.yaw = N.rot; s.pitch = s.gp = -7; castleReach(null); w.touch.now = null; w.touch.at = 3.6; w.blend(.9); for (const f of N.folk) if (f.role === 'retainer' || f.role === 'karo') w.rooms.bow(f, .62, .5 + castleHash(f.x + ':' + f.z) * .35); w.poke(3); const k = N.folk.find(f => f.role === 'karo'); if (k) setTimeout(() => { if (w.room === N && !castleView.talk) castleTalkTo(k, 'hyojo'); }, 3200); }

// ==================== FACE TO FACE ====================
/** the house of each trade where its best-known keeper lives: the one nearest the main street */
function castleBestHouse(trade) { const V = castleView, w = V.world; if (!V.bestAt || V.bestOf !== w.town.now) { V.bestOf = w.town.now; V.bestAt = {}; for (const it of w.town.items.values()) { const t = w.tradeOf(it); if (!t) continue; const d = Math.hypot(it.x - 20, it.z - 600), b = V.bestAt[t]; if (!b || d < b[1]) V.bestAt[t] = [it.k, d]; } } return (V.bestAt[trade] || [''])[0]; }
function castleWho(p) { const q = p.of || p, w = castleView.world; if (q.girl === undefined && /kodomo/.test(q.m)) q.girl = Boolean(w && w.people && w.people.girl(q)); return castlePerson(q, q.star ?? (q.home && q.trade ? ['', q.home].includes(castleBestHouse(q.trade)) : Boolean(q.trade))); }
/** start talking to somebody. step: go straight to one matter */
function castleTalkTo(p, step = '', stage = null) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!w || !w.walk || V.talk || !p) return; castleReach(null); castleEl('castle-bubble').hidden = true; V.cap++; castleEl('castle-caption').classList.remove('is-on'); V.hover = null; V.greet = 0; const who = stage ? stage.who : castleWho(p), q = w.converse(p, stage && stage.view), known = ct.folk && ct.folk[who.id], fresh = !known || known.at !== ct.steps; V.talk = { p, q, who, turn: 0, step: '' };
  castleEl('view-castle').classList.add('has-chat'); castlePlaySound('koe'); if (fresh) castleKnow(ct, who, known ? .1 : .3); castleSave();
  if (who.role === 'miyamori' && !step) step = 'yo:miya:-1'; if (step) castleTalkStep(step); else castleChat(castleGreeting(who, ct, { hour: castleHourNow(ct), salt: V.salt = (V.salt || 0) + 1 }), castleTopics());
}
/** what this person can be asked about */
function castleTopics() {
  const T = castleView.talk, { who, q } = T, ct = ensureCastleTownState(), L = [], tr = who.trade; if (who.role === 'guest') return [['ask', castleKataWish(who, ct) ? '約束の話を語る' : '英語の問いを受ける', T.ask ? '' : 'is-main'], ['bye', '失礼する', T.ask ? 'is-main' : '']]; if (castleRapt(who)) return [['about', 'もうすこし聞く', T.turn ? '' : 'is-main'], ['bye', '失礼する', T.turn ? 'is-main' : '']];
  if (who.lead && CASTLE_COINS[tr]) L.push(['coin', CASTLE_COINS[tr][0] + '　金 ' + CASTLE_COINS[tr][1]]); if (who.lead && castleSells(tr).length) L.push(['shop', tr === 'gofuku' || tr === 'gofuku_o' ? '着物をえらぶ' : '手土産をえらぶ']); if (tr === 'toba' && (who.lead || who.role === 'hand')) L.push(['dice', '丁半で遊ぶ']); if (tr === 'shibai' && who.lead) L.push(['play', '芝居を見る'], ['stage', '舞台で、自分の話を語る', 'is-main']); if (tr === 'maki' && who.lead || tr === 'umaya' && who.lead) L.push(['horse', ct.horse ? ct.horse.name + 'のようすを聞く' : '仔馬をえらぶ']); if (/nanban|bateren/.test(q.m) && who.lead) L.push(['english', '英語でおしゃべりする']);
  if (typeof BLIND_PROMPTS !== 'undefined' && BLIND_PROMPTS.length && (who.lead || castleHash(who.id + ct.steps) < .6)) L.push(['ask', '英語の問いを受ける']); L.push(['about', who.lead ? '仕事の話を聞く' : 'あなたのことを聞く'], ['news', '町のうわさを聞く']); if (Object.values(ct.bag || {}).some(n => n > 0) && who.role !== 'karo') L.push(['gift', '手土産をわたす']); const Q = castleToiTopic(who); if (Q) L.splice(who.lead ? L.findIndex(p => p[0] === 'about') : 0, 0, Q);
  const e = castleErrandWith(who), M = (e ? [castleErrandTopic(e), ...L.filter(p => p[0] !== 'ask').map(p => p.slice(0, 2))] : L).slice(0, castleSlim() ? 6 : 7), find = k => M.find(p => p[0] === k), ask = !T.ask && find('ask'), toi = !T.asked && find('toi'); M.push(['bye', '失礼する']); if (!M.some(p => p[2])) ((who.lead ? ask || toi : toi || ask) || (T.turn ? M[M.length - 1] : M[0]))[2] = 'is-main'; return M;   // whoever keeps a house asks for a story, whoever passes by has a question about one
}
/** put a line on the screen with what can be answered. body: extra markup between the two */
function castleChat(line, picks, body = '') {
  const V = castleView, T = V.talk; if (!T) return; const { who } = T, ct = ensureCastleTownState(), h = who.trade ? castleHouse(T.p.home || '', who.trade) : null, b = castleBond(ct, who.id); T.line = line; T.picks = picks;
  castleSpeech(castleEl('castle-chat'), { who: who.name, rank: [...new Set(h ? [h.name || h.kind, who.rank] : [who.rank])].join('・'), rankEn: castlePlaceEn(h && (h.name || h.kind), who.rank), hearts: Math.floor(b), lines: line ? [line] : [], body, picks });
  T.until = performance.now() + Math.min(5200, 700 + (line || '').length * 62); if (T.q && !T.q.gone) V.world.speak(T.until); castleAloud(line, T.q.m, T.q.seed);
}
/** somebody chose an answer */
function castleTalkStep(id) {
  const V = castleView, T = V.talk, ct = ensureCastleTownState(), w = V.world; if (!T) return; const { who } = T, back = () => castleTopics(), [k, a] = id.split(':'); T.step = k; T.turn++; castlePlaySound('fumi');
  switch (k) {
    case 'bye': if (castleYoOf(who) || who.role === 'miyamori' && castleOwed(ensureCastleTownState())) { castleYoLeave(); return; } castleTalkEnd(); if (T.kata && castleKataLeave()) return; if (!castleRapt(who) && who.role !== 'karo') { castleSpeak(T.p, true, castlePickBy(castleSaid(who, 'bye'), castleHash(who.id + ct.steps))); V.hover.met = V.hover.bye = true; V.greet = performance.now() + 2800; castlePin(); } return;      // a word over the shoulder as you part
    case 'top': castleChat('', castleTopics()); return;
    case 'about': castleKnow(ct, who, T.told ? 0 : .3); T.told = 1; castleChat(castleAbout(who, ct, T.turn), back()); break;
    case 'news': castleChat(castleRumour(who, ct, T.turn), back()); break;
    case 'ask': { const A = V.asks || castleKataWish(who, ct); V.asks = null; const q = T.ask = A ? A : castleQuestionFrom(who, ct, BLIND_PROMPTS, state.stories, state.mastery); T.own = Boolean(A); if (!q) { castleChat('いまは、聞きたいことを胸にしまっておきます。', back()); break; } castleKataAsk(castleAskLine(who, ct, q)); break; }
    case 'hint': T.own = true; castleKataAsk('「' + T.ask.title + '」が、ぴったりだと思います。', T.gift || ''); break;
    case 'kataru': { const p = T.ask && castlePromptFor(T.ask.storyId, T.ask.id); if (!p) { castleTalkEnd(); startCastlePractice(T.ask ? T.ask.storyId : ''); return; } V.asks = { id: p.id, q: p.q, lp: p.lp, storyId: T.ask.storyId, title: T.ask.title }; castleTalkStep('ask'); return; }
    case 'yo': castleYoStep(id); return;
    case 'tanomi': castleErrandAsk(); break;
    case 'toi': castleToiAsk(); break;
    case 'kotae': castleToiAnswer(Number(a)); break;
    case 'uketoru': castleErrandHand(); break;
    case 'next': castleTalkEnd(); castleErrandGo(); return;
    case 'dogu': castleTalkEnd(); castleDogu(a, true); return;
    case 'tell': castleKataBegin(); return;
    case 'coin': castleCoin(T); return;
    case 'shop': castleShop(who.trade); break;
    case 'buy': castleBuy(a); break;
    case 'robe': castleWear(a); break;
    case 'gift': castleChat('', [...Object.entries(ct.bag || {}).filter(([, n]) => n > 0).slice(0, 6).map(([g, n]) => ['give:' + g, CASTLE_GIFTS[g][0] + (n > 1 ? '（' + n + '）' : '')]), ['top', 'やめておく']]); break;
    case 'give': { if (!(ct.bag[a] > 0)) break; ct.bag[a]--; const f = ct.folk[who.id], again = f && f.g === ct.steps; castleKnow(ct, who, again ? .1 : .7, { g: ct.steps }); castlePlaySound('koto'); castleSave(); castleChat(castlePickBy(castleSaid(who, 'gift'), castleHash(who.id + a)), back()); break; }
    case 'english': castleEnglishChat(a); break;
    case 'dice': castleChohan(a); break;
    case 'play': castleTalkEnd(); castleShowPlay(); return;
    case 'stage': castleTalkEnd(); castleTellOnStage(); return;
    case 'horse': if (castlePickHorse(a)) castleHorse(); else castleHorse(a); break;
    case 'after': castleChat(castlePickBy(castleLines('shibai.near'), 0), castleTopics()); break;
    case 'hyojo': castleChat(castleCouncil(ct, T.turn), [['hyojo', 'ほかには'], ['ask', '英語の問いを受ける'], castleToiTopic(who), ['bye', 'あいわかった']].filter(Boolean)); break;
  }
}
function castleTalkEnd() { const V = castleView; if (!V.talk) return; if (V.kata) castleKataEnd(); V.talk = null; V.toi.only = ''; castleHush(); const el = castleEl('castle-chat'); el.hidden = true; el.innerHTML = ''; castleEl('view-castle').classList.remove('has-chat'); if (V.world) { V.world.hush(); V.world.touch.now = null; V.world.touch.at = .35; } V.metAt = performance.now() + 9000; castleSave(); }
/** the best news in town: what is nearly done, who is waiting, what would go well where */
function castleRumour(who, ct, turn) {
  const G = castleGoals(ct, state.stories).filter(g => g.t && g.k !== 'tanomi').slice(0, 4).map(g => g.t + '。' + (g.sub ? g.sub + '。' : '')), P = castleTalk({ ...castleRumourPlace(who), seed: castleHash(who.id + turn) }, ct, { hour: castleHour(ct), festival: castleIsFestival(ct), stories: state.stories || [], pop: castleView.shown.pop, salt: turn + ct.steps }).line; return turn % 3 === 1 && G.length ? G[Math.floor(turn / 3) % G.length] : P;
}
function castleRumourPlace(who) { const tag = { shibai: 'shibai', yado: 'yado', sakagura: 'sake', sake: 'sake', kaji: 'kaji', dojo: 'dojo', tera: 'tera', kuri: 'tera', jinja: 'jinja', buke: 'buke', bansho: 'mon', minka: 'ta', tonya: 'minato', sendo: 'minato', kura: 'minato', ohiroma: 'shiro', shoin: 'shiro', houzou: 'shiro', tenshu: 'shiro', yagura: 'yagura', chashitsu: 'niwa', kuge: 'kuge', maki: 'maki', umaya: 'maki', toba: 'toba', gofuku_o: 'akindo', yatai_a: 'ichi', yatai_b: 'ichi', yatai_c: 'sake', saru: 'ichi', ame: 'ichi', gei: 'shibai', biwa: 'tera' }[who.trade] || 'machi'; return { m: who.m.replace('k_', 'p_'), tag }; }
function castleCouncil(ct, turn) { const G = castleGoals(ct, state.stories).filter(g => g.t && g.k !== 'tanomi'); if (!G.length) return '城下は、いたって平穏にござりまする。'; const g = G[turn % G.length]; return g.t + '。' + (g.sub ? g.sub + '。' : ''); }

// ==================== A QUESTION, THEN THE STORY ====================
/** who is waiting for the story, and where: whoever closes the page in the middle of it finds them again */
function castleAsked(T, q) {
  const ct = ensureCastleTownState(), w = castleView.world, { who } = T, room = T.q.room || w.room; ct.asked = { id: who.id, name: who.name, m: T.q.m, trade: who.trade || '', role: who.role, ...castleStood(room), story: q.storyId, at: ct.steps, done: 0, t: Date.now() };
  const e = castleErrandWith(who); if (e && !e.done) castleErrandPromise(ct, e.k, q);
}
/** where one stands now, and in which room */
function castleStood(room = castleView.world.room) { const s = castleView.world.walk, t = room && room.tag; return { k: t ? t.item.k : '', u: t ? t.u || 0 : 0, top: t && t.top ? 1 : 0, x: Math.round(s.x * 10) / 10, z: Math.round(s.z * 10) / 10, yaw: Math.round(s.yaw) }; }
/** stand there again: through the dark, or, into the street, gliding down from above */
async function castleStandAgain(a, alive, glide = false) {
  const w = castleView.world, it = a.k ? w.town.items.get(a.k) : null; if (!it && glide) return castleWalk([a.x, a.z], a.yaw); const F = castleEl('castle-fade'); await w.rooms.load().catch(() => {}); if (!alive()) return false; F.classList.add('is-on'); await castleWait(260); if (!alive()) { F.classList.remove('is-on'); return false; }
  castleWalk(it ? [it.x, it.z] : [a.x, a.z]); if (!w.walk) { F.classList.remove('is-on'); return false; } w.mix = null; w.walk.yaw = w.walk.gy = a.yaw; if (it) { w.enter(it, { u: a.u, top: Boolean(a.top) }); castleRoomTone(); } await castleWait(150); F.classList.remove('is-on'); return true;
}
/** back from telling it: stand where you stood, and hear what they made of it */
async function castleBackToThem(alive) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(), a = ct.asked; if (!w || !a) return false; ct.asked = null; castleSave(); if (ct.steps - a.at > 12 || !a.done && Date.now() - a.t > 36e5) return false; const it = a.k ? w.town.items.get(a.k) : null;
  if (!await castleStandAgain(a, alive)) return false;
  const r = w.room, p = r ? r.folk.find(f => castleWho(f).id === a.id) || r.folk.find(f => f.role === a.role) || r.folk[0] : castleStillThere(a) || castleSummon(a); if (!a.done || !p) return true; await castleWait(500); if (!w.walk) return true; const own = castleErrandWith(castleWho(p)); if (own && own.done) { castleTalkTo(p, 'uketoru'); return true; } castleTalkTo(p); const T = V.talk; if (!T) return true; const who = T.who; castleKnow(ct, who, who.lead ? 1 : .6); castlePlaySound('koto'); castleSave(); castleChat(castleThanksLine(who, ct), castleTopics()); return true;
}
/** whoever works in the street has not gone anywhere */
function castleStillThere(a) { const w = castleView.world; return w.people.list.concat(w.shows.acts).find(p => { const q = w.people.at(p); return Math.hypot(q[0] - a.x, q[2] - a.z) < 6 && castleWho(p).id === a.id; }); }
/** anybody else met there is found again beside you */
function castleSummon(a) { const w = castleView.world, s = w.walk, t = -s.yaw * Math.PI / 180, x = s.x - Math.sin(-t) * 1.9, z = s.z - Math.cos(-t) * 1.9, P = w.L.pal, seed = castleHash(a.id); const p = { m: a.m, x, y: w.town.works.floor(x, z), z, yaw: Math.atan2(s.x - x, s.z - z), st: 0, go: 0, v: .01, s: 1.04, col: [P.indigo, P.tea, P.navy, P.plum, P.moss][Math.floor(seed * 5)] | P.cream << 6, seed, hid: '', back: 1 }; w.extras = (w.extras || []).filter(e => !e.back).concat(p); w.cast(); return p; }

// ==================== A FEW COINS ====================
/** a trick, something hot, or the news. A trick is not told in words: the talk closes, the coins fly, and the street watches */
function castleCoin(T) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(), { who, q } = T, k = who.trade, n = CASTLE_COINS[k][1]; if (ct.koku < n) { castleRefuse(); castleChat(CASTLE_NO_GOLD, castleTopics()); return; }
  castleSpend(ct, n); castleUkuHere('−' + castleNum(n)); castleKnow(ct, who, T.paid ? .1 : .5); T.paid = 1; castleSave(); renderCastleHud(); const given = castleLines('watasu.' + k)[0];
  if (given) { castlePlaySound(k === 'yomi' ? 'kami' : 'taberu', { k }); castleChat(given, castleTopics(), k === 'yomi' ? castleSheetHtml(ct) : `<p class="ct-chat-ja">${escapeHtml(castleLines('tabe.' + k)[0])}</p>`); return; }
  const p = q.of || q, L = castleLines('tip.' + k), line = castlePickBy(L.length ? L : castleLines('tip'), castleHash(who.id + ct.koku)); castleTalkEnd(); castlePlaySound('ohineri');
  w.shows.tip(p, (what, land) => { if (V.world !== w || !w.walk) return; if (what === 'caught') { castleSpeak(p, false, line); V.hover.met = true; V.greet = performance.now() + 4200; castlePin(); } else if (what === 'feat') castlePlaySound('misedokoro', { land }); else castlePlaySound(k === 'biwa' ? 'biwa' : 'kassai', { soft: 1 }); });
}
/** the sheet of a news seller: what was told last, the newest of each kind of thing that has happened here, and what everybody is waiting to hear */
function castleSheetHtml(ct) {
  const S = state.stories || [], last = Object.entries(ct.lastStoryStep).sort((a, b) => b[1] - a[1])[0], told = last && S.find(s => s && s.id === last[0]), next = castleStoryToTell(ct, S, state.mastery, told ? told.id : ''), seen = new Set(), L = ct.chronicle.slice().reverse().filter(e => !seen.has(e.k) && seen.add(e.k)).slice(0, 3), li = (m, t) => `<li><small>${m}</small>${escapeHtml(t)}</li>`;
  return `<p class="ct-yomi">${escapeHtml(told ? '殿の「' + told.title + '」、町じゅうの評判' : 'お殿さま、いよいよ語りはじめる')}</p><ol class="ct-scroll">${L.map(e => li(CASTLE_MONTHS[CASTLE_MONTH_OF_STAGE[e.n % 12]], e.t)).join('')}${next && next !== told ? li('次は', '「' + next.title + '」の語り、待たれる') : ''}</ol>`;
}

// ==================== OVER THE COUNTER ====================
/** what a trade has to sell */
const castleSells = t => t === 'gofuku' || t === 'gofuku_o' ? ['robe', ...Object.keys(CASTLE_GIFTS).filter(g => CASTLE_GIFTS[g][2].includes(t))] : Object.keys(CASTLE_GIFTS).filter(g => CASTLE_GIFTS[g][2].includes(t));
function castleShop(t) {
  const ct = ensureCastleTownState(), L = castleSells(t).filter(g => g !== 'robe').map(g => ['buy:' + g, CASTLE_GIFTS[g][0] + '　金 ' + CASTLE_GIFTS[g][1]]), say = castleLines(t + '.shina')[0] || '';
  if (t !== 'gofuku' && t !== 'gofuku_o') { castleChat(say, [...L, ['top', 'ほかの話をする', 'is-first']]); return; } const own = ct.robes || {}, now = ct.me && ct.me.robe || 'ai';
  const body = `<p class="ct-robes-h"><b>着物をえらぶ</b><span>手持ち　金 ${castleNum(ct.koku)}</span></p><div class="ct-robes">${Object.entries(CASTLE_ROBES).filter(([k, r]) => r[3] >= 0 || own[k]).map(([k, [n, a, b, g]]) => `<button type="button" data-act="say" data-id="robe:${k}" class="${k === now ? 'is-on' : ''}">${castleBolt(CASTLE_DYE[a], CASTLE_DYE[b])}<span>${n}</span><small>${k === now ? '着用中' : own[k] || !g ? castlePress('着がえる') : '金 ' + g + '　' + castlePress('買う')}</small></button>`).join('')}</div>`; castleChat(say, [['robe:_', (ct.me && ct.me.f) === 'hime' ? '殿の姿になる' : '姫の姿になる'], ...L, ['top', 'ほかの話をする', 'is-first']], body);
}
/** a bolt of cloth, the sash lying across it. Two threads show in the weave */
function castleBolt(a, b) { const thread = (y, x0, x1) => `<path d="M${x0} ${y}H${x1}" stroke="rgb(255 255 255 / .20)" stroke-width=".8" stroke-dasharray="1.1 1.3"/>`; return `<svg viewBox="0 0 52 40" aria-hidden="true"><path d="M7 14H43L48 37H2Z" fill="${a}"/><path d="M20 14H30L32 37H18Z" fill="${b}"/>${[19, 23, 27, 31, 35].map(y => thread(y, 7 - (y - 14) * .2, 43 + (y - 14) * .2)).join('')}<path d="M7 14H43L48 37H2Z" fill="none" stroke="rgb(0 0 0 / .35)" stroke-width=".8"/><rect x="5" y="3" width="38" height="13" rx="6.5" fill="${a}"/><rect x="5" y="3" width="38" height="13" rx="6.5" fill="rgb(0 0 0 / .20)"/>${thread(6.5, 9, 41)}${thread(9.5, 7, 41)}<rect x="20" y="3" width="10" height="13" fill="${b}"/><ellipse cx="43" cy="9.5" rx="4" ry="6.5" fill="#efe6d2"/><path d="M43 5.4a2.4 4.1 0 1 0 1.8 1.6M43 7.4a1.2 2.1 0 1 0 .9 .8" fill="none" stroke="${a}" stroke-width=".9"/></svg>`; }
const CASTLE_DYE = { indigo: '#2f4a6d', white: '#f3efe6', black: '#2a2724', gold: '#c39a3f', red: '#b03a2c', cream: '#e8dcc0', plum: '#5f3b63', grey: '#a5a49e', green: '#7c9a4a', ochre: '#c78f34', persim: '#c0602c', patina: '#5f9a92', pink: '#e6a9b4', moss: '#66753f', tea: '#7d6144' };
function castleBuy(g) { const ct = ensureCastleTownState(), T = castleView.talk, d = CASTLE_GIFTS[g]; if (!d) return; if (ct.koku < d[1]) { castleRefuse(); castleChat(CASTLE_NO_GOLD, castleTopics()); return; } castleSpend(ct, d[1]); ct.bag ||= {}; ct.bag[g] = Math.min(9, (ct.bag[g] || 0) + 1); castlePlaySound('dekita'); castleUkuHere('−' + castleNum(d[1])); castleSave(); renderCastleHud(); castleSay(d[0] + 'を買った'); castleShop(T.who.trade); }
function castleWear(k) {
  const ct = ensureCastleTownState(), T = castleView.talk, me = ct.me ||= { f: 'tono', robe: 'ai' }; if (k === '_') me.f = me.f === 'hime' ? 'tono' : 'hime'; else { const r = CASTLE_ROBES[k]; ct.robes ||= {}; if (!r || r[3] < 0 && !ct.robes[k]) return; if (r[3] && !ct.robes[k]) { if (ct.koku < r[3]) { castleRefuse(); castleChat(CASTLE_NO_GOLD, castleTopics()); return; } castleSpend(ct, r[3]); ct.robes[k] = 1; castleUkuHere('−' + castleNum(r[3])); } me.robe = k; }
  castleDress(); castlePlaySound('koto'); castleSave(); renderCastleHud(); castleShop(T.who.trade);
}
/** put the chosen clothes on the figure that walks about */
function castleDress() { const w = castleView.world, ct = ensureCastleTownState(), me = ct.me || {}, r = CASTLE_ROBES[me.robe] || CASTLE_ROBES.ai; if (w) w.dress(me.f === 'hime' ? 'p_hime' : 'p_tono', r[1], r[2]); }

// ==================== ENGLISH, FOR A MOMENT ====================
function castleSpeakEnglish(t, m = '', seed = 0) { castleAloud(t, m, seed, true); }
function castleEnglishChat(a) {
  const V = castleView, T = V.talk, ct = ensureCastleTownState(); if (a === undefined) { T.en = (T.en ?? ct.steps + Math.floor(castleHash(T.who.id) * 8)) + 1; const c = CASTLE_CHATS[T.en % CASTLE_CHATS.length], P = c.picks.map((p, i) => [p, i]).sort((x, y) => castleHash(x[0][0] + T.en) - castleHash(y[0][0] + T.en)); T.enc = c; castleChat(c.t, [...P.map(([p, i]) => ['english:' + i, p[0], 'is-en']), ['top', 'ほかの話をする']], `<blockquote class="ct-chat-q" lang="en" data-raw>${escapeHtml(c.q)}</blockquote><p class="ct-chat-ja" data-raw>${escapeHtml(c.ja)}</p>`); castleSpeakEnglish(c.q, T.q.m, T.q.seed); return; }
  const c = T.enc, p = c && c.picks[Number(a)]; if (!p) return; castleKnow(ct, T.who, .15); castlePlaySound(a === '0' ? 'koto' : 'suzu'); castleChat('', [['english', 'もうひとつ'], ['top', 'ほかの話をする']], `<blockquote class="ct-chat-q is-me" lang="en" data-raw>${escapeHtml(p[0])}</blockquote><p class="ct-chat-ja" data-raw>${escapeHtml(p[1])}</p>`); castleSpeakEnglish(p[0], 'p_tono', .3);
}
