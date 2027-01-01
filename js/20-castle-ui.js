// Module 20: Castle town screens. HUD, building, the sea chart, visitors, the storehouse, the picture scroll, and the road back to practice.
// Rules live in js/17, the 3D town in js/castle/main.js (loaded only when this view opens), sound in js/21.

const castleView = {
  world: null, opening: null, failed: '', on: false, built: false, panel: '', pop: '', plot: '', pick: '', flags: false, bare: false,
  tab: 'route', errand: 'yokai', yokai: '', toi: { asked: [], only: '' }, chart: 'near', port: 'sakai', load: null, store: 'treasure', page: 'build', tabi: '', stage: 1, by: '', shape: null, shown: { koku: 0, pop: 0 }, said: null, hover: null, storyId: '', scene: 0, replay: null, away: null, cap: 0, fest: 0
};
const CASTLE_VIEW_NAMES = [['machi', '城下'], ['shiro', '天守'], ['otemichi', '大手通'], ['minato', '湊'], ['kawa', '大川'], ['mizuumi', '湖'], ['sato', '里'], ['tera', '寺町'], ['sando', '鳥居の道'], ['yashiro', '語りの社'], ['oki', '海の大鳥居'], ['nagisa', '渚の社'], ['daito', '大塔'], ['suigun', '水軍の島'], ['dejima', '出島'], ['umi', '沖から'], ['zenkei', '空から']];
/** some places are not there until they are built */
const CASTLE_THERE = { dejima: ['harborLevel', 2], sando: ['yashiroLevel', 1], yashiro: ['yashiroLevel', 1], oki: ['umiLevel', 1], nagisa: ['umiLevel', 1], daito: ['daitoLevel', 1] }, castleThere = (ct, v) => !CASTLE_THERE[v] || ct[CASTLE_THERE[v][0]] >= CASTLE_THERE[v][1];
const CASTLE_HOURS = { auto: ['いまの時刻', null], morning: ['朝', 6.7], day: ['昼', 12.6], golden: ['夕', 17.1], dusk: ['宵', 18.8], night: ['夜', 22] };
const CASTLE_OLD_HOURS = ['暁九つ', '暁八つ', '暁七つ', '明け六つ', '朝五つ', '朝四つ', '昼九つ', '昼八つ', '夕七つ', '暮れ六つ', '夜五つ', '夜四つ'];
const CASTLE_KANJI_NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

const castleEl = id => document.getElementById(id);
const castleNum = n => Math.round(n).toLocaleString('ja-JP');
/** wait for so much of the town's own time, so that the words never run ahead of a picture that comes slowly. At most three times as long by the clock on the wall */
const castleWait = ms => { const w = castleView.world, late = performance.now() + ms * 3, end = w && w.running ? w.E.time + ms / 1000 : 0; return new Promise(r => { const look = () => { const left = end ? end - w.E.time : 0; if (left < .02 || !w.running || performance.now() > late) r(); else setTimeout(look, left * 1000); }; setTimeout(look, ms); }); };
/** the year of the town: 元年, 二年目, 三年目 */
function castleYearJa(n) { return n === 1 ? '元年' : castleKanjiYear(n) + '年目'; }
function castleKanjiYear(n) { return n <= 10 ? (n === 1 ? '元' : CASTLE_KANJI_NUM[n]) : (n >= 20 ? CASTLE_KANJI_NUM[Math.floor(n / 10)] : '') + '十' + CASTLE_KANJI_NUM[n % 10]; }
function castleClock() { const d = new Date(); return d.getHours() + d.getMinutes() / 60; }
function castleHour(ct) { return (CASTLE_HOURS[ct.lighting] || CASTLE_HOURS.auto)[1] ?? castleClock(); }
function castleSave() { if (typeof savePersisted === 'function') savePersisted(); updateCastleHeaderBadge(); }
function castlePlaySound(kind, o) { if (typeof castleSound === 'function') castleSound(kind, o); }
function castleIsFestival(ct) { return ct.festivalUntil > ct.steps; }

/** the state in the words of the 3D town */
function castleWorldState(ct, at) {
  const s = at || ct, pacts = computeCastleTownMetrics(ct).navy; return { tier: s.castleTier, ni: s.ninomaruLevel, san: s.sannomaruLevel, so: s.sogamaeLevel, harbor: s.harborLevel, chisui: s.chisuiLevel, yashiro: s.yashiroLevel, umi: s.umiLevel, daito: s.daitoLevel, gates: at && at.n < ct.steps ? Math.round(ct.totalPractices * at.n / Math.max(1, ct.steps)) : ct.totalPractices, suigun: at && at.n < ct.steps ? Math.min(pacts, Math.round(pacts * at.n / Math.max(1, ct.steps))) : pacts, oku: at ? 0 : castleYoCalm(ct).length, hokora: at ? 0 : castleYoCalm(ct).length, plots: s.plots, fame: at ? [] : [...new Set(Object.values(castleMeisho(ct)).flatMap(q => q.ids))], growth: s.growth, hana: !at && castleBlooms(ct), stage: !at && castleBlooms(ct) ? 1 : (at && at.stage !== undefined ? at.stage : (at ? at.n : ct.steps)) % 12, festival: !at && castleIsFestival(ct) ? 1 : 0 };
}

// ==================== OPEN / CLOSE ====================
async function openCastleTownView() {
  const V = castleView, ct = ensureCastleTownState(), root = castleEl('view-castle'); if (!root) return; if (!V.built) buildCastleDom(root); root.classList.remove('hidden'); if (typeof syncBodyScrollLock === 'function') syncBodyScrollLock(); V.on = true; hideCastleReturn(); castleReadIn(root, true); renderCastleHud(true);
  if (typeof startCastleMusic === 'function') startCastleMusic(ct);
  /* a load cut short or a picture that stopped gets a fresh canvas and another try, now and each time the view is opened */
  if (!V.world) { castleEl('castle-load').classList.remove('is-gone'); root.classList.remove('is-flat'); for (let i = 0; i < 2 && V.on && !V.world; i++) try { if (V.failed) { const c = castleEl('castle-canvas'); c.replaceWith(c.cloneNode(false)); V.failed = ''; } V.opening ||= castleOpenWorld(); await V.opening; } catch (e) { V.failed = String(e && e.message || e).slice(0, 160); V.opening = null; console.warn('castle town:', e); } }
  if (!V.on) return; if (V.failed) { castleEl('castle-load').classList.add('is-gone'); root.classList.add('is-flat'); renderCastleHud(true); castleArrive(); return; }
  V.world.start(); V.world.setHour(castleHour(ct), true); castleEl('castle-load').classList.add('is-gone'); castleArrive();
}

/** The town is fetched when it is first opened. On a page that has been open since before a release it would be the new town under old scripts. Such a page is loaded again, once, and opens the town as soon as it is unlocked */
async function castleOutdated() {
  const v = await fetch('./sw.js', { cache: 'no-store' }).then(r => r.text()).then(t => Number((/story-bank-pwa-v(\d+)/.exec(t) || [])[1]), () => 0); if (!(v > APP_RELEASE)) return false;
  try { if (sessionStorage.getItem('castle-again') === String(v)) return false; sessionStorage.setItem('castle-again', v); sessionStorage.setItem('castle-reopen', '1'); } catch { return false; } location.reload(); return true;
}
async function castleOpenWorld() {
  const V = castleView, ct = ensureCastleTownState(), bar = castleEl('castle-load-bar'), [M, old] = await Promise.all([import(new URL('./js/castle/main.js', document.baseURI).href), castleOutdated()]); if (old) await new Promise(() => {});
  let far = 0; const slow = setTimeout(() => { if (far < .5) castleEl('castle-load').querySelector('.ct-load-s').textContent = '町の絵を取りよせている。長くかかるのは、はじめの一度だけ'; }, 3500);      // a slow line: say what the wait is for
  const w = await M.World.open(castleEl('castle-canvas'), { base: new URL('./assets/castle/', document.baseURI).href, onProgress: k => { far = k; bar.style.transform = 'scaleX(' + k.toFixed(3) + ')'; } }).finally(() => clearTimeout(slow));
  V.world = w; w.lead = castleBestHouse; w.festival = castleIsFestival(ct); const s = ct.seen || { growth: ct.growth, steps: ct.steps }, first = castleWorldState(ct); first.growth = Math.min(ct.growth, s.growth); first.hana = castleBlooms(ct) && s.steps === ct.steps; first.stage = first.hana ? 1 : s.steps % 12; first.festival = 0; first.gates -= ct.news.filter(n => n.k === 'practice').length; w.setHour(castleHour(ct), true); const r = w.apply({ ...first, ships: castleFleetList(ct) }, { animate: false }); V.shown.pop = r.pop; V.lastHouses = r.houses; w.view('machi', .01);
  w.on = { touch: () => { castleHideHint(); V.replay && stopCastleReplay(); }, hover: castleHover, tap: castleTap, frame: castleFrame, leave: castleWalkEnd, reach: castleReach, door: () => { if (!castleView.fading && !castleView.talk) castleLeaveRoom(); }, cross: castleCross, hoof: (far, run) => castlePlaySound('hidume', { run, far }), came: () => castlePlaySound('inanaki'), bump: () => castlePlaySound('kishimi'), clack: () => castlePlaySound('kachi'), perch: castlePerch }; w.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); castleLostWorld(); }); renderCastleHud(true);
}
function castleLostWorld() { const V = castleView; if (V.world) V.world.stop(); V.world = null; V.opening = null; V.failed = '描画が止まった'; castleEl('view-castle').classList.add('is-flat'); castleSay('絵が止まった。画面を開きなおすと、元に戻る。'); }

function pauseCastleTownView() {
  const V = castleView, root = castleEl('view-castle'); V.resting = false; if (!V.on) return; V.on = false; V.scene++; if (V.skip) V.skip(); stopCastleReplay(true); castleMapClose(true); if (V.world && V.world.walk) { castleWalkEnd(); V.world.mix = null; } if (V.world) { V.world.hawk.end(); V.world.stop(); } castleClosePanel(); if (typeof stopCastleMusic === 'function') stopCastleMusic(); castleHush(); if (root && state.view !== 'castle') root.classList.add('hidden'); if (typeof syncBodyScrollLock === 'function') syncBodyScrollLock();
}
/** another tab is in front: the town holds its breath, and goes on from the same step once it is looked at again */
function castleRest() { const V = castleView, w = V.world; if (!V.on || !w || V.replay) { pauseCastleTownView(); return; } V.resting = true; w.stop(); if (typeof stopCastleMusic === 'function') stopCastleMusic(); castleHush(); }
function castleWake() { const V = castleView, ct = ensureCastleTownState(); if (!V.resting || !V.world) { openCastleTownView(); return; } V.resting = false; V.world.start(); if (!V.skip) V.world.setHour(castleHour(ct), true); if (typeof startCastleMusic === 'function') startCastleMusic(ct); const late = V.late; V.late = false; if ((late || ct.news.length) && !castleAway()) castleArrive(); else if (late) castleApply(); else renderCastleHud(); }
function leaveCastleTown() { switchView('memorize'); }

/** Saved, unless this is word for word what another tab or device has just sent. Two windows side by side would answer each other without end */
function castleSaveOwn(ct) { const V = castleView, heard = V.heard === JSON.stringify(ct); V.heard = ''; if (heard) updateCastleHeaderBadge(); else castleSave(); }
/** a story told on the way, and not yet answered by the town: until it has been seen from above (castleArrive), nothing is built behind anybody's back */
const castleOwed = ct => ct.news.some(n => n.k === 'practice');
/** put the current state on the ground, count the people, and tell the numbers */
function castleApply(o = {}) {
  const V = castleView, ct = ensureCastleTownState();
  if (!V.world) { const n = Math.min(ct.growth, 1900); recordCastleCensus(ct, n, Math.round(n * 5.9)); castleSaveOwn(ct); renderCastleHud(); return null; } // no 3D here: count by rule of thumb
  V.world.festival = castleIsFestival(ct); V.world.ryu.set(!castleYoNow(ct) && !V.rising); const r = V.world.apply({ ...castleWorldState(ct), ships: castleShipsNow(ct) }, o), hit = recordCastleCensus(ct, r.houses, r.pop); r.more = r.houses - (V.lastHouses ?? r.houses); V.lastHouses = r.houses; r.hit = hit; if (o.animate) castleTagNew(r.fresh); castleSaveOwn(ct); renderCastleHud(); return r;
}
const CASTLE_MODEL_NAMES = { machi: '町家', nagaya: '長屋', hatago: '旅籠', kura: '蔵', sakaya: '酒蔵', kajiya: '鍛冶屋', shibai: '芝居小屋', yuya: '湯屋', hinomi: '火の見櫓', buke: '武家屋敷', dojo: '道場', hondo: '本堂', bochi: '墓所', stall: '市の店', yatai: '屋台', pagoda: '五重塔', haiden: '拝殿', minka: '農家', naya: '納屋', suisha: '水車', funaya: '舟屋', todai: '灯台', nanbanji: '南蛮寺', shokan: '商館', nanban_shop: '南蛮屋', tang_hall: '唐人会館', tang_shop: '唐物屋', hanok: '高麗の家', noborigama: '登り窯', oodana: '大店', toba: '賭場', kuge_a: '寝殿', kuge_b: '対の屋', tsuridono: '釣殿', gissha: '牛車', yotsuashi: '四足門', tenshu: '天守', goten: '御殿', nohbutai: '能舞台', shoro: '鐘楼', taikobashi: '太鼓橋', roumon: '楼門', taisha: '大社', otorii: '海の大鳥居', kaijo: '海の回廊', takabutai: '舞の舞台', daito: '大塔' };
/** small paper tags over what has just been built, for a few seconds */
function castleTagNew(fresh) {
  const V = castleView, box = castleEl('castle-new'), t = V.world.E.time, L = []; for (const it of fresh || []) { const k = it.m.replace(/_(\d|[a-z])$/, '').replace(/\d$/, ''), n = CASTLE_MODEL_NAMES[k]; if (n && !L.some(q => Math.hypot(q.it.x - it.x, q.it.z - it.z) < 17) && L.length < 8) L.push({ it, n }); }
  box.innerHTML = L.map(q => `<span class="ct-newtag">${q.n}</span>`).join(''); V.fresh = L.map((q, i) => ({ el: box.children[i], x: q.it.x, y: q.it.y + (V.world.L.man.models[q.it.m].max[1] || 6) * (q.it.s || 1) + 1, z: q.it.z, t: q.it.t0 + q.it.dur * .55 })); V.freshEnd = L.length ? Math.max(...V.fresh.map(q => q.t)) + 5 : t;
}
function castlePlaceNew() { const V = castleView, w = V.world, t = w.E.time; if (!V.fresh || !V.fresh.length) return; if (t > V.freshEnd + 1) { castleEl('castle-new').innerHTML = ''; V.fresh = []; return; } const put = [], over = ['castle-panel', 'castle-chikara'].map(castleEl).filter(e => !e.hidden).map(e => e.getBoundingClientRect()); for (const q of V.fresh) { const s = w.project(q.x, q.y, q.z), half = q.half ||= q.el.offsetWidth / 2 + 3, on = s.ok && s.d < 520 && s.x > half && s.x < w.w - half && t > q.t && t < V.freshEnd && !over.some(r => s.x + half > r.left && s.x - half < r.right && s.y > r.top && s.y - 64 < r.bottom) && !put.some(p => Math.abs(p[0] - s.x) < p[2] + half && Math.abs(p[1] - s.y) < 32); if (on) put.push([s.x, s.y, half]); if (on && !q.rung) { q.rung = 1; castlePlaySound('tsuchi', { soft: 1 }); } q.el.classList.toggle('is-on', on); q.el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`; } }
/** the fleet, with one ship shown leaving or coming in */
function castleShipsNow(ct) { const L = castleFleetList(ct), a = castleView.away; if (a) { const i = L.findIndex(s => s.key === a.key); if (i >= 0) L.splice(i, 1); L.push(a); } return L; }

// ==================== ARRIVING: WHAT CHANGED SINCE LAST TIME ====================
/** at: where one stood before the town was seen from above; one stands there again at the end */
async function castleArrive(at = null) {
  const V = castleView, ct = ensureCastleTownState(), w = V.world, me = ++V.scene, alive = () => V.on && V.scene === me, news = ct.news.splice(0), practised = news.filter(n => n.k === 'practice'), extra = news.filter(n => n.k === 'extra'), told = practised.length + extra.length, best = news.filter(n => n.k === 'best'), home = news.filter(n => n.k === 'home'), calm = news.filter(n => n.k === 'yokai'), wish = news.filter(n => n.k === 'wish'), came = news.some(n => n.k === 'visitor'), gold = [...practised, ...extra].reduce((a, n) => a + n.a, 0), seen = ct.seen, before = seen ? seen.steps % 12 : ct.steps % 12, moved = !seen || seen.growth !== ct.growth || seen.steps !== ct.steps;
  castleTalkEnd(); /* the eye leaves whoever was speaking */ if (!ct.introDone) { await castleIntro(ct, alive); if (!alive()) return; }
  if (!w) { castleApply(); return; }
  if (!moved || !seen) castleApply(); // nothing to show being built: just count the people
  V.rising = calm.some(n => n.id === 'kokuryu');
  if (best.length) { await castleShowBest(best[best.length - 1], alive); if (!alive()) return; }
  if (moved && (seen || practised.length)) {
    await castleWait(350); if (!alive()) return; const r = castleApply({ animate: true, delay: 1.9, hold: told > 0 }); if (r.hub) await w.flyTo({ x: r.hub.x, z: r.hub.z, dist: 112 + r.hub.n * 5, pitch: 16, lift: 5, yaw: w.c.yaw + 18 }, 2); if (!alive()) return; if (told) castleCaption(r.more > 0 ? '家が' + r.more + '軒、建った' : '城下に活気がみちる', (practised.length > 1 ? practised.length + '話の稽古で　' : '') + '金 +' + castleNum(gold));
    if (Math.floor(before / 3) !== Math.floor(ct.steps % 12 / 3)) { await castleWait(3400); if (!alive()) return; castleCaption(['春、花のころ', '夏、青葉のころ', '秋、山が色づくころ', '冬、雪のころ'][castleCalendar(ct).season], castleCalendar(ct).month); } if (r.hit) { await castleWait(3400); if (!alive()) return; castleCelebrate('城下に暮らす人が' + castleNum(r.hit) + '人をこえた', '今夜は祭り'); }
    await castleWait(told ? 3200 : 900); if (!alive()) return; if (practised.length && r.gates.length) { await castleShowGates(ct, r.gates, alive); if (!alive()) return; }
  }
  for (const n of calm) { await castleYoShow(n.id, alive); if (!alive()) return; }
  const waiting = ct.asked && ct.asked.done; if (waiting) V.later = home.slice(-3); // whoever asked for the story is thanked first; the ships are shown once the walk is over
  else for (const n of home.slice(-3)) { await castleShowHome(ct, n, alive); if (!alive()) return; }
  for (const n of wish) { const v = CASTLE_VISITORS[n.id]; castlePlaySound('koto'); castleCaption((v ? v.who : '客人') + 'が、深くうなずいた', '謝礼　金 +' + castleNum(n.a) + (n.t && CASTLE_TREASURES[n.t] ? '　' + castleTreasureJa(n.t) : '')); await castleWait(3600); if (!alive()) return; }
  if (ct.asked) { const back = await castleBackToThem(alive); if (!alive()) return; if (back) { renderCastleHud(); return; } }
  if (at) { if (await castleStandAgain(at, alive, true)) { renderCastleHud(); if (came && ct.visitor) castleGuestArrives(); return; } if (!alive()) return; }
  if (moved && (home.length || told || calm.length)) { w.view('machi', 3.4); await castleWait(came ? 2600 : 0); if (!alive()) return; } if (came && ct.visitor) castleGuestArrives(); renderCastleHud();
}
/** for every story told a gate is set up on the way to the shrine. Seen from beyond it, with the row and the town behind */
async function castleShowGates(ct, L, alive) {
  const w = castleView.world, q = L[L.length - 1], g = castleGateAt(ct, q.gate, state.stories), whole = L.some(i => castleGateAt(ct, i.gate).n === CASTLE_GATES.row), round = whole || L.some(i => castleGateMark(castleGateAt(ct, i.gate).n));
  castleView.fresh = []; castleEl('castle-new').innerHTML = ''; L.forEach((i, k) => { i.t0 = Math.min(i.t0, w.E.time + 1.9 + k * .5); }); await w.flyTo({ x: q.x, z: q.z, yaw: q.rot * 180 / Math.PI + 204, pitch: 9, dist: 23, lift: 2.1 }, 2.1); if (!alive()) return;
  await castleWait(250 + L.length * 500); if (!alive()) return; castlePlaySound(round ? 'matsuri' : 'suzu'); castleCaption(whole ? '鳥居の道が、社までつながった' : L.length > 1 ? L.length + '基の鳥居が立った' : g.n + '基めの鳥居が立った', [g.told, whole || L.length > 1 ? g.n + '基め' : '', g.day].filter(Boolean).join('　'), 4200, 'low');
  if (!whole) { await castleWait(4400); return; } w.view('sando', 3.4); w.crowd(); await castleWait(6000);
}
/** a score better than every earlier one: a rider with the news, then cranes and a rainbow by day or the largest fireworks by night */
async function castleShowBest(n, alive) {
  let d; try { d = JSON.parse(n.t); } catch (e) { return; } const w = castleView.world, root = castleEl('view-castle'), night = !!w && w.E.night > .35, end = () => { root.classList.remove('is-story', 'is-herald'); if (w) w.courier.end(); }; root.classList.add('is-story', 'is-herald');
  const secs = w ? w.herald() : 0; if (secs) castlePlaySound('hayauma'); castleCaption('吉報の早馬', (d[0] ? '「' + d[0] + '」' : '通し稽古') + '　自己ベスト ' + d[1] + ' → ' + d[2], 6000); await castleWait(secs * 1000 || 2400); if (!alive()) { end(); return; }
  if (w) { if (night) { w.view('hanabi', 2.4); w.fire.show(46); castlePlaySound('hanabi', { n: 46 }); } else { w.view('iwai', 2.6); w.rejoice(); } } castlePlaySound('kippo'); await castleWait(1500); end(); if (!alive()) return;
  castleCaption(night ? '夜空いっぱいに、大輪の花が咲いた' : '鶴が舞い、城に虹がかかった', '町じゅうの評判　金 +' + castleNum(n.a), 7000); await castleWait(night ? 9500 : 10500);
}
async function castleShowHome(ct, n, alive) {
  let d; try { d = JSON.parse(n.t); } catch (e) { return; } const w = castleView.world, s = ct.ships.find(q => q.name === d[0]), p = CASTLE_PORTS[n.id]; if (!p) return;
  if (s) { castleView.away = { m: CASTLE_SHIPS[s.type].model, role: 'come', near: 1, key: s.id, col: CASTLE_SEA_DYE.own }; w.fleet.set(castleShipsNow(ct)); castleView.away = null; } if (s && w.follow(s.id, { secs: 8, yaw: 26 })) await castleWait(2200); else await w.view('minato', 2.2); if (!alive()) return; castlePlaySound('fune'); const how = { storm: '時化をしのいで', pirate: d[4] ? '海賊を追いはらって' : '海賊をやりすごして', fair: '追い風にのって', calm: '' }[d[3]] || ''; castleCaption(how + (how ? '、' : '') + p.ja + 'から「' + d[0] + '」が戻った', '金 +' + castleNum(n.a) + '　' + (CASTLE_IMPORTS[d[1]] ? CASTLE_IMPORTS[d[1]].ja + ' ×' + d[2] : '') + (d[5] && CASTLE_TREASURES[d[5]] ? '　' + castleTreasureJa(d[5]) : ''), 3600, 'low');
  await castleWait(4300);
}

async function castleIntro(ct, alive) {
  const V = castleView, w = V.world, root = castleEl('view-castle'); let cut = false, next = null; V.skip = () => { cut = true; if (next) next(); };      // a press goes straight to the end of the story
  const rest = ms => cut ? null : new Promise(r => { next = r; castleWait(ms).then(r); }), say = async (t, s, ms) => { castleCaption(t, s, ms); await rest(ms); }, on = () => alive() && !cut; root.classList.add('is-story', 'is-first');
  /* the story opens on a misty morning, whatever the clock says. The mist lifts as it goes on, and at the end the day runs to the hour it really is */
  if (w) { V.minute = Infinity; w.setHour(6.6, true); w.view('umi', .01); w.drift = 1.1; await rest(700); if (on()) { w.setHour(10.5, false, .32); await say('海と山のあいだに、小さな砦があった', '', 3600); } if (on()) { w.view('machi', 5); await say('話をひとつ語るたび、家が建ち、船が進む', '', 4600); } if (on()) { w.view('shiro', 4); await say('ここを、天下一の城下に', '', 3200); } w.drift = 0; }
  V.skip = null; root.classList.remove('is-story', 'is-first'); ct.introDone = true; castleSave(); V.minute = performance.now(); if (w && alive()) { const h = castleHour(ct); if (cut) w.view('shiro', 2.4); w.setHour(h, false, Math.max(1.5, ((h - w.hour + 24) % 24) / 4), true); castleCaption('ようこそ、城下へ', '音も、刻も、英語も、右上の「三」から', 5200); await castleWait(5200); }
}

/** see: how long to look at what has just been built before the eyes go up to the fireworks. all: nothing is left to build, so the whole sky joins in */
async function castleCelebrate(t, sub, see = 0, all = false) {
  const V = castleView, w = V.world, me = V.scene, night = !!w && w.E.night > .35; castlePlaySound('matsuri'); castleCaption(t, sub, 5200); if (!w) return; w.crowd(); if (!night && !all) return; if (see) await castleWait(see); if (!V.on || V.scene !== me || w.walk) return;
  if (night) { w.view('hanabi', 3); w.fire.show(all ? 46 : 22); castlePlaySound('hanabi', { n: all ? 46 : 22 }); } else { w.view('iwai', 2.6); w.rejoice(); castlePlaySound('koto'); } if (!all) return; await castleWait(1500); if (V.on && V.scene === me) castleCaption('城下のすべてが、あなたの語りで建った', 'これまでに語った話　' + castleNum(ensureCastleTownState().totalPractices), 8000);
}

// ==================== HUD ====================
/** the three faders, at the top of the menu (三) */
const CASTLE_FADERS = { volume: '全体', musicVol: '音楽', townVol: '町の音' };
const castleFader = (k, v) => `<input type="range" class="ct-vol" data-vol="${k}" min="0" max="1" step="0.02" value="${v}" style="--v:${v}" aria-label="${k === 'volume' ? '音量' : CASTLE_FADERS[k]}">`;
function castleShowVolume(ct, but) { for (const i of castleEl('view-castle').querySelectorAll('.ct-vol')) { const v = ct[i.dataset.vol]; if (i !== but) i.value = v; i.style.setProperty('--v', v); i.classList.toggle('is-off', !ct.soundOn); } }
/** 三: three strokes of a brush */
const CASTLE_SAN = '<svg class="ct-san" viewBox="0 0 30 24" aria-hidden="true"><path d="M4.6 3.9C4 3.2 4.3 2.2 5.3 2.3C10 3 16.6 2.7 23 1.4C24.5 1.1 26.3 2.1 26.2 3.3C26.1 4.4 24.8 4.7 23.3 4.6C17.2 4.3 10.6 4.9 7 5.4C5.8 5.5 5.2 4.6 4.6 3.9Z"/><path d="M7.4 11.9C6.9 11.2 7.2 10.4 8.1 10.5C11.9 11 16.4 10.8 20.8 9.9C22.1 9.6 23.6 10.5 23.5 11.6C23.4 12.6 22.2 12.9 20.9 12.8C16.7 12.5 12.4 12.9 9.6 13.3C8.5 13.4 7.9 12.6 7.4 11.9Z"/><path d="M1.9 20.9C1.2 20 1.6 19 2.7 19.1C9 19.8 18 19.4 25.4 18.1C27.2 17.8 29 19 28.8 20.4C28.6 21.7 27.2 21.9 25.6 21.7C18.1 20.9 9.7 21.6 4.7 22.5C3.3 22.7 2.6 21.8 1.9 20.9Z"/></svg>';
function buildCastleDom(root) {
  castleView.built = true; const t = (act, label, extra = '') => `<button type="button" data-act="${act}" ${extra}>${label}</button>`;
  root.innerHTML = `
  <canvas id="castle-canvas" tabindex="0" aria-label="城下町の景色。ドラッグで動かし、ホイールで近づく"></canvas>
  <div class="ct-shade" aria-hidden="true"></div><div id="castle-flags"></div><button type="button" class="ct-up ct-oroshi" data-act="flags-off">旗をおろす</button><div id="castle-new" aria-hidden="true"></div><div id="castle-mark" class="ct-mark" hidden></div><div id="castle-bubble" class="ct-bubble" hidden role="status"></div>
  <header class="ct-top"><div class="ct-date"><span id="castle-month" class="ct-month" data-raw></span><span id="castle-season" class="ct-season" data-raw></span></div>
    <div class="ct-info"><p id="castle-rank" class="ct-rank"></p><p class="ct-nums"><span><i>金</i><b id="castle-koku">0</b></span><span><i>人</i><b id="castle-pop">0</b></span></p><p id="castle-when" class="ct-when"></p></div>
    <nav class="ct-tools" aria-label="眺めと設定">${t('pop', '眺め', 'data-id="view" aria-haspopup="true"')}${t('walk', '歩く', 'class="is-walk"')}${t('ezu', '絵図', 'id="castle-ezu-open"')}${t('leave', '<span class="is-wide">Story Bank へ</span><span class="is-slim">町を出る</span>', 'class="is-leave"')}${t('pop', `<span class="ct-label">メニュー</span>${CASTLE_SAN}`, 'class="is-san" data-id="menu" aria-haspopup="true"')}</nav></header>
  <div id="castle-pop-box" class="ct-pop" hidden></div>
  <div id="castle-caption" class="ct-caption" aria-live="polite"></div>
  <nav class="ct-menu" aria-label="城下の仕事">${[['fushin', '普請', '町づくり'], ['minato', '湊', '船と交易'], ['kyaku', '客人', 'もてなし'], ['dogu', '頼み', '妖と道具'], ['kura', '蔵', '宝と品'], ['emaki', '絵巻', '町のあゆみ']].map(([k, a, b]) => `<button type="button" data-act="panel" data-id="${k}" id="castle-menu-${k}"><b${k === 'kura' ? ' data-en="Treasury"' : ''}>${a}</b><small>${b}</small><i class="ct-dot" hidden></i></button>`).join('')}</nav>
  <p id="castle-place" class="ct-place"></p><button type="button" id="castle-saki" class="ct-saki" data-act="errand" hidden></button><button type="button" id="castle-kage" class="ct-saki is-yo" data-act="yokai" hidden></button><nav id="castle-tana" class="ct-tana" aria-label="持ち物" hidden></nav><button type="button" id="castle-oriru" class="ct-up ct-oriru" data-act="dogu"></button><div id="castle-walk" class="ct-walk" hidden><p id="castle-keys" class="ct-keys">${castleKeysHtml()}</p><button type="button" id="castle-mini" class="ct-mini" data-act="ezu" aria-label="絵図をひらく"><span class="cm-slide"><canvas></canvas></span><i class="cm-horse" hidden></i><i class="cm-ask" hidden></i><svg class="cm-me" viewBox="-30 -30 60 60" aria-hidden="true"><path class="fan" d="M0 0L-15 -25A29 29 0 0 1 15 -25Z"/><path class="ya" d="M0 -15L10 11L0 5.5L-10 11Z"/></svg></button><button type="button" class="ct-up" data-act="unwalk">空へ戻る</button></div><i id="castle-foot" class="ct-foot" hidden></i>
  <button type="button" id="castle-act" class="ct-act" data-act="reach" hidden><kbd data-raw>E</kbd><span></span></button><section id="castle-chat" class="ct-chat" hidden aria-label="会話"></section><div id="castle-fade" class="ct-fade" aria-hidden="true"></div>
  <aside class="ct-next"><div id="castle-goals"></div><button type="button" id="castle-go" class="ct-go is-now" data-act="practice"><span>稽古へ</span></button><p id="castle-go-sub" class="ct-go-sub"></p></aside>
  <aside id="castle-panel" class="ct-panel" hidden></aside><button type="button" id="castle-chikara" class="ct-chikara" data-act="fushin-tab" data-id="power" aria-label="町の力" hidden></button><section id="castle-sea" class="ct-sea" hidden aria-label="湊"></section><section id="castle-ezu" class="ct-ezu" hidden aria-label="城下絵図"><div id="castle-ezu-box" class="ez-box" tabindex="-1"><div class="ez-paper"><canvas></canvas></div><div id="castle-ezu-marks" class="ez-marks"></div><div class="ez-title"><b>城下絵図</b><small id="castle-ezu-day"></small></div><svg class="ez-rose" viewBox="-46 -46 92 92" aria-hidden="true"><circle r="30"/><circle r="19"/><path d="M0 -30V-24M21.2 -21.2L17 -17M30 0H24M21.2 21.2L17 17M0 30V24M-21.2 21.2L-17 17M-30 0H-24M-21.2 -21.2L-17 -17"/><path class="needle" d="M0 -18L4 0L0 18L-4 0Z"/><text y="-34" data-ja="北">北</text><text y="43" data-ja="南">南</text><text x="40" y="4" data-ja="東">東</text><text x="-40" y="4" data-ja="西">西</text></svg><i id="castle-ezu-ping" class="ez-ping" aria-hidden="true"></i><div id="castle-ezu-tip" class="ez-tip" hidden></div></div><aside class="ct-side ez-side">${castlePage('行き先', '押した場所へ、ひと飛び', '<div id="castle-ezu-list"></div><p class="ez-hint"><span>ドラッグで動かす・ホイールで大きく</span><span>M でひらく・とじる</span></p>', '', 'ezu')}</aside></section><section id="castle-guest" class="ct-guest" hidden aria-label="客人"></section>
  <canvas id="castle-kona" class="ct-kona" aria-hidden="true"></canvas><div id="castle-load" class="ct-load"><div class="ct-load-in"><p class="ct-load-t">城下町</p><span class="ct-load-line"><i id="castle-load-bar"></i></span><p class="ct-load-s">墨をすっている</p></div></div>`;
  root.addEventListener('pointerdown', castleMet, true); root.addEventListener('click', castleClick); root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('g[data-act]')) { e.preventDefault(); castleClick(e); } }); root.addEventListener('input', castleInput); root.addEventListener('change', castleFaderRest); root.addEventListener('pointerup', castleFaderRest, true); root.addEventListener('pointerover', e => { const b = e.target.closest('.ct-chat-picks button'), F = castleView.frame; if (b && F) castlePickAt(F.B.indexOf(b)); castleForesee(e.target.closest('[data-adds]')); }); root.addEventListener('focusin', e => castleForesee(e.target.closest('[data-adds]'))); document.addEventListener('keydown', castleKey, true); root.addEventListener('scroll', castleMore, true); root.addEventListener('touchstart', () => {}, { passive: true }); /* without a listener Safari on a phone never shows a button going down */ addEventListener('resize', castleMoreSoon);
}

function renderCastleHud(snap) {
  const V = castleView; if (!V.built) return; const ct = ensureCastleTownState(), m = computeCastleTownMetrics(ct), c = castleCalendar(ct); castleEl('castle-month').textContent = c.month; castleEl('castle-season').textContent = CASTLE_SEASONS[c.season]; castleEl('castle-rank').textContent = m.rank; castleWhen(ct, c.year, c.season);
  castleCount('castle-koku', 'koku', ct.koku, snap); castleCount('castle-pop', 'pop', ct.seen ? ct.seen.pop : V.shown.pop, snap); const dot = (k, on, t, now) => { const b = castleEl('castle-menu-' + k), s = b.querySelector('small'); b.querySelector('.ct-dot').hidden = !on; if (s.dataset.t !== (on ? now : t)) s.textContent = s.dataset.t = on ? now : t; }; dot('fushin', castleSuggestions(ct, 1).some(s => s.can), '町づくり', '建設可能'); dot('minato', castleFreeShips(ct).length > 0 && ct.steps > 0, '船と交易', '出航可能'); dot('kyaku', Boolean(ct.visitor), 'もてなし', '来訪中'); dot('dogu', castleErrands(ct).some(e => e.done && e.here), '妖と道具', '受取可能');
  const s = castleTellStory(ct), wish = ct.wish && s && ct.wish.storyId === s.id; castleEl('castle-goals').innerHTML = castleGoals(ct, state.stories).filter(g => g.k !== 'build' || m.built < CASTLE_FIRST_STEPS).slice(0, 2).map(g => { const this_ = s && g.storyId === s.id, under = g.k === 'wish' ? g.why : g.k === 'ship' ? '' : g.sub; return `<button type="button" class="ct-goal" data-act="goal" data-k="${g.k}" data-id="${escapeHtml(g.id || '')}"><b>${escapeHtml(this_ ? g.who + 'と約束した話' : g.t)}</b>${g.pct !== undefined ? `<span class="ct-bar"><i style="transform:scaleX(${Math.min(1, g.pct / 100)})"></i></span>` : under ? `<small>${escapeHtml(under)}</small>` : ''}</button>`; }).join('');
  castleEl('castle-go-sub').innerHTML = s ? `<b>${escapeHtml(s.title)}</b><span><u class="ct-fee">${CASTLE_SPOKEN.full}秒で　金 +${castleNextGold(ct).map(g => castleNum(g + (wish ? castleWishGold(ct) : 0))).join('〜')}</u>　<button type="button" data-act="other">別の話</button><button type="button" data-act="mock">通し稽古</button></span>` : '<span>語る話をえらぶ</span>'; castleEl('view-castle').classList.toggle('is-bare', V.bare); castleShowVolume(ct, document.activeElement);
}
/** the hour one is looking at: the town's own, or the night that was borrowed for a lantern or for fireworks */
const castleHourNow = ct => { const V = castleView; return V.minute === Infinity && V.world ? V.world.hourGoal : castleHour(ct); };
/** year and old-style hour; the season joins them in English, where the month's name says little */
function castleWhen(ct, year = castleCalendar(ct).year, season = castleCalendar(ct).season, clock = true) { const el = castleEl('castle-when'), h = CASTLE_OLD_HOURS[Math.floor(((castleHourNow(ct) + 1) % 24) / 2)]; el.dataset.en = castleEn(CASTLE_SEASONS[season]) + ', Year ' + year + (clock ? ', ' + castleEn(h) : ''); el.textContent = castleYearJa(year) + (clock ? '　' + h : ''); }
function castleCount(id, key, to, snap) {
  const V = castleView, el = castleEl(id), from = V.shown[key]; V.shown[key] = to; if (snap || from === to || !V.on) { el.textContent = castleNum(to); return; } const wait = key !== 'koku' ? 0 : to > from ? castleGold(to - from) : castlePaid(from - to) || 0, t0 = performance.now() + wait, run = V['run_' + key] = {}, d = 1100; setTimeout(() => { if (V['run_' + key] === run) el.parentElement.classList.add('is-up'); }, wait); const f = () => { if (V['run_' + key] !== run) return; const k = Math.max(0, Math.min(1, (performance.now() - t0) / d)), e = 1 - Math.pow(1 - k, 3); el.textContent = castleNum(from + (to - from) * e); if (k < 1) requestAnimationFrame(f); else el.parentElement.classList.remove('is-up'); }; f();
}
function castleTellStory(ct) { const V = castleView; if (ct.wish) { const s = (state.stories || []).find(q => q && q.id === ct.wish.storyId); if (s && !V.storyId) return s; } if (!V.storyId) { const s = castleErrandStory(ct); if (s) return s; } return (V.storyId && (state.stories || []).find(q => q && q.id === V.storyId)) || castleStoryToTell(ct, state.stories, state.mastery); }

/** a line across the picture. at: 'low' leaves the town free, 'high' leaves free what one looks down at */
function castleCaption(t, sub = '', ms = 3600, at = '') { const el = castleEl('castle-caption'), k = ++castleView.cap; el.classList.toggle('is-low', at === 'low'); el.classList.toggle('is-high', at === 'high'); el.innerHTML = `<p>${escapeHtml(t)}</p>${sub ? `<small>${escapeHtml(sub)}</small>` : ''}`; el.classList.remove('is-on'); void el.offsetWidth; el.classList.add('is-on'); castleWait(ms).then(() => { if (castleView.cap === k) el.classList.remove('is-on'); }); }
/** the reader has taken the lead: whatever was being told or shown stops where it is */
function castleLead() { castleView.scene++; castleCaptionOff(); }
function castleCaptionOff() { castleView.cap++; castleEl('castle-caption').classList.remove('is-on'); }
function castleSay(t) { castleCaption(t, '', 2600); }
function castleHideHint() {}

// ==================== SOMEBODY SPEAKS ====================
/** the one frame everybody speaks in, across a counter or on a visit. picks: [id, words, kind, what pressing it does]. One pick is lit: E takes it, the arrows and the pointer move the light */
/** a person's place, as Japanese writes it (house, then role) and as English does (role, then house) */
const castlePlaceEn = (house, role) => [role, house].filter(Boolean).map(castleEn).filter((t, i, L) => t && L.indexOf(t) === i).join(', ');
/** a polite ending stays on the line of its verb */
const castleKeep = t => t.replace(/(?<=[うくでにはも])(?=ござ)/g, '\u2060');
function castleSpeech(el, { who, rank = '', rankEn = '', hearts = 0, lines = [], body = '', picks = [], act = 'say', listen = false }) {
  const V = castleView; el.hidden = false; el.innerHTML = `<div class="ct-chat-in"><div class="ct-chat-box"><div class="ct-chat-say"><header><b>${escapeHtml(who)}</b>${rank ? `<span${rankEn ? ` data-en="${escapeHtml(rankEn)}"` : ''}>${escapeHtml(rank)}</span>` : ''}${hearts ? castleHearts(hearts) : ''}${listen ? '<button type="button" class="ct-listen" data-act="listen">声で聞く</button>' : ''}</header>${lines.length ? `<p class="ct-chat-line">${lines.map(l => `<span>${castleKeep(escapeHtml(l))}</span>`).join('')}</p>` : ''}${body}</div>${CASTLE_MORE}</div><nav class="ct-chat-picks">${picks.map(([id, t, kind, does], i) => `<button type="button" data-act="${does || act}" data-id="${escapeHtml(String(id))}" class="${kind || ''}" style="--i:${i}"><kbd data-raw>${i + 1}</kbd><span${/is-fumi/.test(kind) ? ' data-raw' : ''}>${escapeHtml(t)}</span></button>`).join('')}</nav></div>`;
  V.frame = { el, B: [...el.querySelectorAll('.ct-chat-picks button')], at: -1, since: performance.now() }; if (!picks.some(p => /is-fumi/.test(p[2] || ''))) castlePickAt(Math.max(0, picks.findIndex(p => /is-(main|first)/.test(p[2] || ''))), true); castleMoreSoon();   // the answers to a question: none of them is held out, or it would look like the right one
}
function castlePickAt(i, quiet) { const F = castleView.frame; if (!F || !F.B.length || i < -1) return; i = (i + F.B.length) % F.B.length; if (i === F.at) return; F.at = i; F.B.forEach((b, k) => b.classList.toggle('is-at', k === i)); if (!quiet) castlePlaySound('erabu'); }
/** keys while somebody waits for an answer; true when one was used */
function castlePickKey(e) {
  const F = castleView.frame, k = e.key.toLowerCase(), n = Number(k), on = e.target.closest && e.target.closest('button'), use = () => { e.preventDefault(); e.stopPropagation(); return true; }; if (!F || F.el.hidden || !F.B.length || k === 'tab') return false;
  if (n >= 1 && n <= F.B.length) { if (!e.repeat) { castlePickAt(n - 1, true); castleKeyed(F.B[n - 1]); F.B[n - 1].click(); } return use(); } if (k === 'arrowdown' || k === 's') { castlePickAt(F.at + 1); return use(); } if (k === 'arrowup' || k === 'w') { castlePickAt(F.at < 0 ? F.B.length - 1 : F.at - 1); return use(); }
  if (k !== 'e' && k !== 'enter' && k !== ' ' || k !== 'e' && on && F.el.contains(on) && !F.B.includes(on)) return false; const b = F.B[F.at] || F.B.includes(on) && on; if (b && !e.repeat && performance.now() - F.since > 350) { castleKeyed(b); b.click(); } return use();
}

// ==================== POINTING AT THE TOWN ====================
let castleHoverT = 0, castleHoverQ = null;
function castleHover(x, y) { castleHoverQ = x === null || x === undefined ? null : [x, y]; const now = performance.now(); if (now - castleHoverT < 70) return; castleHoverT = now; castleLook(); }
/** somebody of the town says a line: shown over their head, and read aloud when they were pressed */
function castleSpeak(p, aloud, line = '') { const V = castleView, ct = ensureCastleTownState(), B = castleEl('castle-bubble'); V.salt = (V.salt || 0) + 1; const s = line ? { who: castleWho(p).name, line } : p.role === 'miyamori' ? { who: castleWho(p).name, line: castlePickBy(castleLines('oku.koe'), castleHash('oku' + V.salt)) } : p.trade && p.role || p.sells ? castleCry(p, V.salt) : castleToiCall(p, V.salt) || castleTalk(p, ct, { hour: castleHour(ct), festival: castleIsFestival(ct), stories: state.stories || [], pop: V.shown.pop, salt: V.salt }); castleNameOff(); B.innerHTML = `<b>${escapeHtml(s.who)}</b><span>${escapeHtml(s.line)}</span>`; B.hidden = false; V.hover = { p }; if (aloud) { castlePlaySound('koe'); castleAloud(s.line, p.m, p.seed); } if (s.toi && !ct.met.toi && !ct.answers) { ct.met.toi = 1; castleSave(); castleCaption('町の人が、あなたの話の中身を聞いてくる', '答えると、金と名声になる', 5200, 'high'); } }
function castleLook(tapped) {
  const V = castleView, w = V.world, q = castleHoverQ, ct = ensureCastleTownState(), B = castleEl('castle-bubble'), M = castleEl('castle-mark'); if (!w || V.replay || V.skip) return; if (!q) { M.hidden = true; if (!(V.hover && V.hover.met)) { B.hidden = true; V.hover = null; } if (!V.plot) w.mark(null); return; }
  if (V.talk || w.play || w.hawk.on || w.walk && w.walk.glass) { M.hidden = true; return; } const p = w.pickPerson(q[0], q[1]); if (p) { if (!V.hover || V.hover.p !== p || tapped) castleSpeak(p, tapped); B.hidden = false; M.hidden = true; if (!V.plot) w.mark(null); castlePin(); w.canvas.style.cursor = 'help'; return; }
  if (w.walk) { if (!(V.hover && V.hover.met)) { B.hidden = true; V.hover = null; } V.over = V.ship = null; const it = V.talk || w.inner || w.play || w.walk.boat ? null : castlePointed(q[0], q[1]); if (it) { const h = castleHouse(it.k, w.tradeOf(it)); castleLabel(h.name ? h.kind + '　' + h.name : h.kind, q); } else { const p = V.talk || w.inner || w.play || w.walk.boat || w.holy(w.walk.x, w.walk.z) !== 'sando' ? null : w.walk.target(q[0], q[1]), i = p && p.d < 24 ? w.gateAt(p.x, p.z) : -1; if (i >= 0) castleLabel(castleGateSaid(ct, i), q); else M.hidden = true; } w.canvas.style.cursor = it ? 'pointer' : ''; return; }
  B.hidden = true; V.hover = V.over = V.ship = null; V.great = ''; const s = w.pickShip(q[0], q[1]);   /* a press must never answer for what was pointed at before */ if (s) { const own = ct.ships.find(f => f.id === s.key), clan = { sekibune: '水軍の関船', atake: '九鬼の安宅船', tekko: '九鬼の鉄甲船' }[s.m]; castleLabel(own ? '「' + own.name + '」' + CASTLE_SHIPS[own.type].ja : clan || { junk: '明の商船', chosen: '朝鮮の使節船', kurofune: '南蛮船', ryukyu: '琉球の船', bezai_a: '諸国の廻船', bezai_c: '諸国の廻船', takase: '川舟', umi_tori: 'かもめ' }[s.m] || '漁の舟', q); if (!V.plot) w.mark(null); w.canvas.style.cursor = own ? 'pointer' : ''; V.ship = own ? s : null; return; }
  const great = w.great(q[0], q[1]), work = V.great = great ? CASTLE_GREAT[great.k.slice(0, 2)] : ''; if (great) { castleLabel(castleGreatSaid(ct, work, great.m), q); w.canvas.style.cursor = castleWorkState(ct, work).done ? '' : 'pointer'; if (!V.plot) w.mark(null); return; }
  const id = w.c.dist < 1700 ? w.plotAt(w.ground(q[0], q[1])) : null; if (id && id !== V.plot) { const b = ct.plots[id], P = CASTLE_PLOTS[id]; w.mark(id, b ? [1, .93, .78] : [1, .72, .26]); castleLabel(b ? CASTLE_BUILDINGS[b.type].names[b.level - 1] + (b.level < 3 ? '（' + CASTLE_KANJI_NUM[b.level] + 'の段）' : '') + Object.values(castleMeisho(ct)).filter(m => m.ids.includes(id)).slice(0, 1).map(m => '　名所「' + CASTLE_MEISHO[m.k][2] + '」').join('') : P[1] + '　空き地', q); w.canvas.style.cursor = 'pointer'; V.over = id; } else { const g = w.c.dist < 420 ? w.gateUnder(q[0], q[1]) : -1; if (g >= 0) castleLabel(castleGateSaid(ct, g), q); else M.hidden = true; w.canvas.style.cursor = ''; if (V.plot) w.mark(V.plot, [1, .72, .26]); else w.mark(null); }
}
/** the great works one can point at, by how the keys of their pieces begin (works.js, yashiro.js, nagisa.js, garan.js) */
const CASTLE_GREAT = { te: 'castleTier', ys: 'yashiroLevel', un: 'umiLevel', gr: 'daitoLevel' };
/** what it is called by now, and since when it has stood */
function castleGreatSaid(ct, k, model) {
  const W = CASTLE_WORKS[k], at = ct.worksAt[k] || [], i = model === 'otorii' ? 0 : Math.min(k === 'umiLevel' ? 1 : 9, ct[k] - W.base - 1), n = at[i - (ct[k] - W.base - at.length)]; return i < 0 ? W.ja : W.steps[i].ja + (n === undefined ? '' : '　' + castleYearJa(1 + Math.floor(n / 12)) + 'に完成');
}
/** what one reads on the back of a gate */
function castleGateSaid(ct, i) { const g = castleGateAt(ct, i, state.stories); return [g.n + '基め', g.told, g.day].filter(Boolean).join('　'); }
function castleLabel(t, q) { const M = castleEl('castle-mark'); M.textContent = t; M.hidden = false; M.style.transform = `translate(${q[0]}px, ${q[1]}px)`; }
/** keep the bubble over the walker's head */
function castlePin() { const V = castleView, w = V.world, B = castleEl('castle-bubble'); if (!V.hover || !w) return; const p = V.hover.p, a = w.people.at(p), s = w.project(a[0], a[1] + w.L.man.models[p.m].max[1] * (p.s || 1) + .26, a[2]); if (!s.ok && !(s.front && (w.shows.toss || V.hover.bye))) { B.hidden = true; V.hover = null; return; } const m = castleSlim() && w.walk && castleEl('castle-mini'), top = m ? m.offsetTop + m.offsetHeight + 14 : s.x < 420 ? 162 : 74; const half = B.offsetWidth / 2 + 44; B.style.transform = `translate(${Math.max(half, Math.min(w.w - half, s.x)).toFixed(1)}px, ${Math.max(B.offsetHeight + top, Math.min(w.h - 190, s.y)).toFixed(1)}px)`; }   /* who has just caught the coins goes on speaking while one looks at the trick, and who says goodbye while one steps back from them */
function castleTap(x, y) { castleHoverQ = [x, y]; const V = castleView; if (V.pop) { castlePop(''); return; } if (V.talk || V.fading) return; castleRing(x, y); castlePlaySound('osu', { soft: 1 }); if (V.skip) { V.skip(); return; } if (V.world && V.world.hawk.on) { V.world.hawk.toward(x, y); return; } if (V.world && V.world.walk) { if (!V.world.walk.glass) castleTapWalk(x, y); return; } castleLook(true); if (V.hover) return; if (V.ship) { castleOpenPanel('minato'); V.tab = 'ship'; renderCastleSea(); return; } if (V.great && !castleWorkState(ensureCastleTownState(), V.great).done) castleToWork(V.great); else if (V.over) castleSelectPlot(V.over); else if (V.plot) castleClosePanel(); else if (V.flags) castleSetFlags(false); else if (V.pop) castlePop(''); }
function castleFrame() {
  const V = castleView, w = V.world; castlePin(); castlePlaceNew(); if (w.walk) castleStroll(w); castleDoguFrame(w); if (V.kata) castleKataFrame(w); if (V.flags) castleMoveFlags(); if (V.replay) return; const now = performance.now(); if (now - (V.minute || 0) > 20000) { V.minute = now; const ct = ensureCastleTownState(); w.setHour(castleHour(ct)); castleWhen(ct); if (castleIsFestival(ct) && w.E.night > .5 && !(V.volley = ((V.volley ?? 2) + 1) % 3)) { w.fire.show(14); castlePlaySound('hanabi', { n: 14 }); } }  // once a minute: a night of nothing but fireworks is noise
}
/** every banner stands on its own plot. Where two would cover each other, each other's poles, or the screen's own words, one hangs on the other side of its pole, or higher */
function castleMoveFlags() {
  const w = castleView.world, cloth = [], pole = [], hit = (a, b, m) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m, said = [...castleEl('view-castle').querySelectorAll('.ct-info, .ct-tools, .ct-panel:not([hidden]), .ct-pop:not([hidden])')].map(e => e.getBoundingClientRect()).map(r => [r.left, r.top, r.right, r.bottom]);
  const F = [...castleEl('castle-flags').children].map(el => { const c = el._at ||= w.plotCentre(el.dataset.id); return { el, s: w.project(c[0], c[1] + 1, c[2]), W: el.offsetWidth, H: el.offsetHeight }; }).sort((a, b) => a.s.d - b.s.d);
  F.forEach(({ el, s, W, H }, i) => {
    let at = null; if (s.ok) for (const clear of [true, false]) for (let y = s.y - 34; !at && y > s.y - 270; y -= 13) for (const L of el._left ? [1, 0] : [0, 1]) {
      const r = [s.x - L * W, y - H, s.x + W - L * W, y]; if (r[0] < 4 || r[2] > w.w - 4 || r[1] < 4 || said.some(q => hit(r, q, 4)) || cloth.some(q => hit(r, q, 4))) continue;
      if (clear && (cloth.some(q => hit([s.x - 2, y, s.x + 2, s.y], q, 2)) || pole.some(q => hit(r, q, 2)) || F.some((o, j) => j > i && o.s.ok && hit(r, [o.s.x - 2, o.s.y - 40 - o.H, o.s.x + 2, o.s.y], 2)))) continue; at = r; el._left = L; break;
    }
    el.style.visibility = at ? '' : 'hidden'; if (!at) return; cloth.push(at); pole.push([s.x - 2, at[3], s.x + 2, s.y]); el.classList.toggle('is-left', Boolean(el._left)); el.style.zIndex = F.length - i; el.style.setProperty('--sao', (s.y - at[3]).toFixed(1) + 'px'); el.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px)`;
  });
}
// ---------------------------------------------------------------- on foot
const CASTLE_WALKS = [['ote', '大手通'], ['shiro', '天守の下'], ['minato', '湊の岸'], ['dejima', '出島の橋'], ['kawa', '川べりの桜'], ['tera', '山ぎわ'], ['sato', '里の田'], ['mizuumi', '湖のほとり'], ['sando', '鳥居の道'], ['yashiro', '語りの社'], ['nagisa', '渚の社'], ['daito', '大塔の寺'], ['okumiya', '言霊の宮']];
/** what a facility answers with when it is pressed on foot */
const CASTLE_ANSWERS = { tera: 'kane', jinja: 'suzu', teppo: 'tsuchi', minato: 'ni', shibai: 'matsuri', ishigaki: 'taiko', niwa: 'koto', sake: 'ni', dojo: 'taiko', shonin: 'koe', kuge: 'koto', toba: 'saikoro', maki: 'inanaki' };
function castleWalk(from, yaw) {
  const V = castleView, w = V.world; if (!w || V.replay) return false; V.scene++; castlePop(''); castleClosePanel(true); const ct = ensureCastleTownState(); if (!castleOwed(ct) && (!ct.seen || ct.seen.growth !== ct.growth || ct.seen.steps !== ct.steps)) castleApply(); castleDress(); w.steed = castleSteed(ct); const ok = w.stroll(from === 'here' ? undefined : from, yaw); if (!ok) { castleRefuse('ここには降りられない'); return false; }
  V.bare = false; V.place = null; V.named = {}; castleEl('castle-mark').hidden = true; V.steps = w.walk.steps; V.metAt = performance.now() + 5000; castleEl('castle-walk').hidden = false; castleEl('view-castle').classList.add('has-walk'); { const n = ct.met.aruki || 0; castleEl('castle-keys').classList.toggle('is-gone', n >= 5); if (n < 5) { ct.met.aruki = n + 1; castleSave(); } } clearTimeout(V.keysT); V.keysT = setTimeout(() => castleEl('castle-keys').classList.add('is-gone'), 12000);   /* the first five times one comes down; after that it is under 眺め */
  castlePlaySound('fumi'); w.canvas.focus({ preventScroll: true }); castleMini(w); castleGear(); return true;
}
/** back up into the air; what was told on the way is seen to now */
function castleOffStreet() { const ct = ensureCastleTownState(); castleWalkEnd(); if (castleOwed(ct)) castleArrive(); }
function castleWalkEnd() { const V = castleView, w = V.world; if (V.talk) castleTalkEnd(); castleReach(null); V.wants = null; castleNameOff(); castleRoomTone(true); castleEl('castle-walk').hidden = castleEl('castle-foot').hidden = castleEl('castle-bubble').hidden = true; V.hover = null; castleEl('view-castle').classList.remove('has-walk'); if (w && w.walk) w.unwalk(); castleGear(); castleOwnHour(4); if (V.later && V.on && !V.map) castleLaterShips(V.later.splice(0)); }
/** the ships that came in while one was on foot */
async function castleLaterShips(L) { const V = castleView, me = ++V.scene, alive = () => V.on && V.scene === me && !(V.world && V.world.walk); V.later = null; if (L.length) await castleWait(1500); for (const n of L) { if (!alive()) return; await castleShowHome(state.castleTown, n, alive); } }
/** the name of the ground underfoot */
function castleWhere(x, z, ct) {
  const w = castleView.world, id = w.plotAt({ x, z }), holy = w.holy(x, z); { const q = Object.keys(CASTLE_YOKAI)[w.hokoraBy(x, z)]; if (q) return castleYoName(q) + 'の祠'; } if (holy) return { yashiro: '語りの社', sando: '鳥居の道', nagisa: '渚の社', daito: '大塔の寺', miya: '言霊の宮', okumichi: '宮の参道' }[holy]; if (ct.yashiroLevel && z < -474 && z > -636 && Math.abs(x - 22) < 134) return '門前町'; if (id) { const b = ct.plots[id], f = Object.values(castleMeisho(ct)).find(m => m.ids.includes(id)); return b ? CASTLE_BUILDINGS[b.type].names[b.level - 1] + (f ? '　名所「' + CASTLE_MEISHO[f.k][2] + '」' : '') : CASTLE_PLOTS[id][1]; }
  if (ct.harborLevel > 1 && z > 892 && z < 1012 && x > -130 && x < 220) return '出島'; if (Math.hypot(x + 560, z - 1500) < 150) return '水軍の島'; if (z > 816 && x > -390 && x < 480) return '湊'; if (z > 780 && w.town.works.floor(x, z) < 3.4) return '浜'; if (Math.abs(x - 20) < 12 && z > 322) return '大手通'; if (x > -70 && x < 72 && z > -68 && z < 58) return '本丸'; if (ct.ninomaruLevel && Math.abs(x) < 146 && z > -114 && z < 152) return '二の丸'; if (ct.sannomaruLevel && Math.abs(x) < 285 && z > -208 && z < 270) return '三の丸'; if (Math.hypot(x - 588, 0) < 74) return '大川のほとり'; if (Math.hypot((x + 1010) / 1.35, (z + 260) / 1.25) < 380) return '湖のほとり'; if (x > 700 || x < -700) return '里'; if (z < -250) { for (const l of w.town.now.on.keys()) if (l.kind === 'tera' && Math.hypot(l.x - x, l.z - z) < 62) return '寺町'; return '山ぎわ'; } return '';
}
/** the name of wherever one is: a room, the water, the ground underfoot */
const castleHere = w => w.room ? castleRoomName(w.room) : w.walk.boat ? '海の上' : castleWhere(w.walk.x, w.walk.z, ensureCastleTownState());
/** write the name of a place across the head of the picture. dark: the eyes are still closed, and it is read on the dark */
function castleName(t, dark) { const V = castleView, P = castleEl('castle-place'); V.toName = ''; if (!t) return; (V.named ||= {})[t] = V.nameAt = performance.now(); P.textContent = t; P.classList.toggle('is-dark', Boolean(dark)); P.classList.remove('is-on'); void P.offsetWidth; P.classList.add('is-on'); clearTimeout(V.nameT); if (!dark) V.nameT = setTimeout(castleNameOff, 2900); }
/** it goes as soon as there is something to press; one that had no time to be read comes back later */
function castleNameOff() { const V = castleView, P = castleEl('castle-place'); clearTimeout(V.nameT); if (!P.classList.contains('is-on')) return; P.classList.remove('is-on'); V.metAt = Math.max(V.metAt || 0, performance.now() + 1100); if (!P.classList.contains('is-dark') && performance.now() - V.nameAt < 1100) V.toName = V.place; }
/** the eyes open: the name stays a moment longer, unless a door or a wall is right in front of them */
function castleNameOpen(w) { const V = castleView; V.whereAt = performance.now(); V.place = w.walk ? castleHere(w) : ''; V.toName = ''; clearTimeout(V.nameT); if (w.walk && castleNameFree(w, true)) V.nameT = setTimeout(castleNameOff, 1150); else castleNameOff(); }
/** is the place where a name is written free: nobody within reach, no door ahead, nothing standing close behind the words */
function castleNameFree(w, opening) { const V = castleView, P = castleEl('castle-place'); if (V.reach || V.talk || V.hover || w.play || !opening && (V.fading || w.mix)) return false; const q = w.walk.target(w.w / 2, P.offsetTop + P.offsetHeight / 2); return !q || q.d > (w.room ? 2.6 : 12); }
/** every frame on foot: footsteps, a greeting now and then, and the name of the quarter as one walks into it */
function castleStroll(w) {
  const V = castleView, s = w.walk, now = performance.now(), F = castleEl('castle-foot'); if (s.steps !== V.steps) { V.steps = s.steps; castlePlaySound(s.horse ? 'hidume' : 'ashi', { run: s.quick, left: s.steps & 1, wade: s.soak > .4, floor: Boolean(w.room && (w.inner || s.y > w.room.y + .25)) }); }
  if (now > (V.gateT || 0) && !V.talk && !w.room && !s.boat) { const i = w.gateAt(s.x, s.z); if (i < 0) V.gate = -1; else if ((V.gate ?? -1) === -1) { V.gate = -2; V.gateT = now + 3200; } else if (i !== V.gate) { V.gate = i; const g = castleGateAt(ensureCastleTownState(), i, state.stories); V.gateT = now + 3300; castleCaption(g.told || g.n + '基めの鳥居', [g.told ? g.n + '基め' : '', g.day].filter(Boolean).join('　'), 3000, 'high'); } }
  if (s.horse && now > (V.bowAt || 0)) { const a = s.yaw * Math.PI / 180; if (w.gateAt(s.x - Math.sin(a) * 1.5, s.z - Math.cos(a) * 1.5) >= 0) { V.bowAt = now + 15000; castleCaption('鳥居の前では、馬を降りる', '', 3200, 'high'); } }   /* its lower beam is no higher than a rider */
  castleMini(w); if (s.fast > .35 && now > (V.windAt || 0)) { V.windAt = now + 430; castlePlaySound('hayate', { k: s.fast }); }
  if (s.boat && Math.abs(s.boat.v) > .5 && now > (V.oarAt || 0)) { V.oarAt = now + 2500 - 160 * Math.abs(s.boat.v); castlePlaySound('ro'); }
  if (s.goal) { const q = w.project(s.goal.x, w.town.works.floor(s.goal.x, s.goal.z) + .02, s.goal.z); F.hidden = !q.ok || now < V.quiet; F.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) scale(${Math.max(.3, Math.min(1.15, 8 / q.d)).toFixed(3)})`; } else F.hidden = true;
  if (now - (V.whereAt || 0) > 500) { V.whereAt = now; const t = castleHere(w); if (t !== V.place) { V.place = t; V.toName = now - ((V.named || {})[t] ?? -1e9) > 9e4 ? t : ''; V.nameBy = now + (w.room ? 6e3 : 1e9); } if (V.toName && now < V.nameBy && castleNameFree(w)) castleName(V.toName); }
  if (V.greet && (now > V.greet || !V.hover)) { V.greet = 0; V.metAt = now + 6500; if (V.hover && V.hover.met) { V.hover = null; castleEl('castle-bubble').hidden = true; } }
  if (!V.hover && !V.greet && now > V.metAt && !w.mix && !w.room && !s.glass && !V.talk && !V.reach && !castleEl('castle-place').classList.contains('is-on')) { V.metAt = now + 700; const p = castleBarker(w) || s.meet(); if (p && p !== V.last) { V.last = p; castleSpeak(p, false); V.hover.met = true; V.greet = now + 5200; castlePin(); } }
}
/** pressed something on foot: a building answers, open ground is walked to */
function castleStep(x, y) {
  const V = castleView, w = V.world, q = w.walk.target(x, y), ct = ensureCastleTownState(); if (!q) return; const id = q.solid && q.d < 40 ? w.plotAt(q) : null, b = id && ct.plots[id]; if (b) { const d = CASTLE_BUILDINGS[b.type], f = Object.values(castleMeisho(ct)).find(m => m.ids.includes(id)); castlePlaySound(CASTLE_ANSWERS[b.type] || 'koe', { soft: 1 }); castleCaption(f ? CASTLE_MEISHO[f.k][2] : d.names[b.level - 1], f ? CASTLE_MEISHO[f.k][3] : d.desc, 4200); V.quiet = performance.now() + 4400; }
  if (q.d > 2) w.walk.go(q);
}
/** the plots that stand open and empty */
const castleBarePlots = ct => Object.keys(CASTLE_PLOTS).filter(id => castlePlotOpen(id, ct) && !ct.plots[id]);
/** a banner on every empty plot, with the picture drawn back until all of them are in it */
function castleRaiseFlags() { const V = castleView, w = V.world, ids = castleBarePlots(ensureCastleTownState()); if (!w || !ids.length) return; const top = Math.min(.42, 250 / w.h); castleLead(); castleClosePanel(true); castlePop(''); castleSetFlags(true); w.takeIn(ids.map(id => w.plotCentre(id)), w.h > w.w ? [.08, top, .92, .74] : [.05, top, .95, .74], w.h > w.w ? 90 : 0); castleCaption('旗を押して、建てる物をえらぶ', ids.length + 'か所の空き地', 5600, 'low'); }
function castleSetFlags(on) { const V = castleView, ct = ensureCastleTownState(); V.flags = Boolean(on && V.world); castleEl('view-castle').classList.toggle('has-flags', V.flags); castleEl('castle-flags').innerHTML = V.flags ? castleBarePlots(ct).map(id => `<button type="button" class="ct-flag" data-act="plot" data-id="${id}"><b>${escapeHtml(CASTLE_BUILDINGS[CASTLE_PLOTS[id][2]].ja)}</b></button>`).join('') : ''; if (V.flags) castleMoveFlags(); }

// ==================== PANELS ====================
function castleOpenPanel(k) { const V = castleView; castlePop(''); castleLead(); V.tabi = ''; if (V.world) V.world.hawk.end(); if (V.world && V.world.walk) castleWalkEnd(); if (V.panel === k && k !== 'plot') { castleClosePanel(); return; } castleClosePanel(true); V.panel = k; if (k === 'kyaku') { castleMeetGuest(); return; } if (k === 'minato') { castleEl('castle-sea').hidden = false; castlePickPort(V.port); } else { castleEl('castle-panel').hidden = false; renderCastlePanel(); } castleEl('view-castle').classList.add('has-panel'); castlePlaySound('fumi'); castleMenuState(); }
function castleClosePanel(quiet) { const V = castleView; if (!V.built) return; const had = V.panel; V.panel = ''; V.plot = ''; V.pick = ''; castleSetFlags(false); for (const id of ['castle-panel', 'castle-sea', 'castle-guest', 'castle-chikara']) castleEl(id).hidden = true; V.shape = null; if (V.world) { V.world.mark(null); V.world.unguest(); } castleEl('view-castle').classList.remove('has-panel', 'has-guest'); if (had && !quiet) castlePlaySound('fumi'); castleMenuState(); }
function castleMenuState() { for (const k of ['fushin', 'minato', 'kyaku', 'dogu', 'kura', 'emaki']) castleEl('castle-menu-' + k).setAttribute('aria-pressed', castleView.panel === k || (k === 'fushin' && castleView.panel === 'plot') ? 'true' : 'false'); }
/** a page of writing: its heading and tabs stay put, the body scrolls under them */
function castlePage(t, sub, body, tabs = '', close = 'close', head = '') { return `<header class="ct-ph"><h2>${escapeHtml(t)}</h2>${sub ? `<p>${escapeHtml(sub)}</p>` : ''}<button type="button" class="ct-x" data-act="${close}">とじる</button></header>${tabs ? `<div class="ct-tabs" role="tablist">${tabs}</div>` : ''}${head}<div class="ct-body">${body}</div>${CASTLE_MORE}`; }
/** what stands at the foot of a page that goes on below its edge. It is there only while something is left to see */
const CASTLE_MORE = `<button type="button" class="ct-tsuzuki" data-act="more" tabindex="-1"><span>つづき</span><svg viewBox="0 0 14 9" aria-hidden="true"><path d="M.6 .9Q5.2 6.2 7 6.4Q8.8 6.2 13.4 .9Q8.9 8.6 7 8.7Q5.1 8.6 .6 .9Z"/></svg></button>`;
/** look at every scrolling page: does it go on? Called after a page is drawn, scrolled or given another size. Robes that are out of sight are counted */
function castleMore() {
  for (const el of castleEl('view-castle').querySelectorAll('.ct-body, .ct-chat-say')) {
    if (!el.clientHeight) continue; const on = el.scrollHeight - el.scrollTop - el.clientHeight > 12; el.classList.toggle('is-more', on); if (!on) continue;
    const foot = el.getBoundingClientRect().bottom - 26, n = [...el.querySelectorAll('.ct-robes button')].map(b => b.getBoundingClientRect()).filter(r => r.top + r.height * .6 > foot).length, t = n ? 'ほか' + n + '点' : 'つづき', s = el.nextElementSibling.firstChild; if (s.dataset.t !== t) { s.dataset.t = t; s.textContent = t; }
  }
}
let castleMoreT = 0;
const castleMoreSoon = () => { const look = () => { if (castleView.built) castleMore(); }; requestAnimationFrame(look); clearTimeout(castleMoreT); castleMoreT = setTimeout(look, 750); };      // at once, and again when what slides in has come to rest
const castleTabs = (act, L, on) => L.map(([k, t]) => `<button type="button" role="tab" aria-selected="${on === k}" data-act="${act}" data-id="${k}">${t}</button>`).join('');
function renderCastlePanel() { const V = castleView, el = castleEl('castle-panel'); if (el.hidden) return; const B = () => el.querySelector('.ct-body'), y = B() && el.dataset.k === V.panel + V.plot + V.page + V.errand ? B().scrollTop : 0, ct = ensureCastleTownState(); el.dataset.k = V.panel + V.plot + V.page + V.errand; el.dataset.page = V.panel === 'fushin' ? V.page : V.panel; el.innerHTML = V.panel === 'plot' ? castlePlotHtml(ct, V.plot) : V.panel === 'fushin' ? castleFushinHtml(ct) : V.panel === 'kura' ? castleKuraHtml(ct) : V.panel === 'dogu' ? castleTanomiHtml(ct) : castleEmakiHtml(ct); if (B()) B().scrollTop = y; castleKatachi(); castleMoreSoon(); }
const castlePips = (n, max) => `<span class="ct-pips" aria-label="${max}段のうち${n}段">${n ? `<small>${CASTLE_KANJI_NUM[n]}の段</small>` : ''}${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'is-on' : ''}"></i>`).join('')}</span>`;

const castlePress = t => `<i class="ct-press">${t}</i>`, castleLack = n => '金が' + castleNum(n) + '足りない';
function castleFushinHtml(ct) {
  const V = castleView, m = computeCastleTownMetrics(ct), tabs = castleTabs('fushin-tab', [['build', '普請'], ['kinds', '施設'], ['power', '町の力']], V.page), page = (sub, body, head) => castlePage('町づくり', sub, body, tabs, 'close', head);
  if (V.page === 'kinds') return page('どの施設が、どの力を伸ばすか', castleKindsHtml(ct, m), castleKindsHead()); if (V.page === 'power') return page('力が伸びるほど、できることが増える', castlePowersHtml(ct, m));
  const S = castleSuggestions(ct, 14).filter(s => s.kind !== 'work').slice(0, 4), empty = castleBarePlots(ct).length, aim = castleAim(ct, m);
  return page('施設ごとに、伸びる力がちがう', `<section><h3>おすすめの普請${m.does.waza ? `<small>技の力で、値が${m.does.waza}%引き</small>` : ''}</h3>${aim ? `<p class="ct-aim"><small>「${aim.ja}」まで</small>${castleAsksHtml([[aim.k, aim.has, aim.to]])}</p>` : ''}<div class="ct-list">${S.map(s => { const d = CASTLE_BUILDINGS[s.type], o = castlePowerAt(s.id, s.type, s.level), was = s.level > 1 ? castlePowerAt(s.id, s.type, s.level - 1) : null; return `<button type="button" class="ct-row${s.can ? '' : ' is-far'}" data-act="plot" data-id="${s.id}" ${castleAdds(o, was || {})}><span><b>${escapeHtml(d.names[s.level - 1])}</b><small>${escapeHtml(CASTLE_PLOTS[s.id][1])}${s.level > 1 ? '　' + CASTLE_KANJI_NUM[s.level] + 'の段へ' : ''}</small>${castlePts(o, was)}</span><em>${castleNum(s.cost)}</em>${castlePress(s.can ? '建てる' : '見る')}</button>`; }).join('') || '<p class="ct-none">城下は、すべて建ちそろった。</p>'}</div>${empty ? `<button type="button" class="ct-line" data-act="flags">空き地 ${empty}か所から、場所をえらぶ</button>` : ''}</section>
  <section><h3>大普請</h3><div class="ct-list">${Object.keys(CASTLE_WORKS).map(k => { const w = castleWorkState(ct, k, m), open = V.pick === k; if (w.done) return `<div class="ct-row is-done"><span><b>${w.ja}</b><small>${escapeHtml(CASTLE_WORKS[k].steps.at(-1).ja)}まで完成</small></span>${castlePips(w.level, w.max)}</div>`; const other = w.lack.filter(t => !castleAskLack(w.asks).includes(t)); return `<div class="ct-work${open ? ' is-open' : ''}"><button type="button" class="ct-row${w.can ? '' : ' is-far'}" data-act="work" data-id="${k}" aria-expanded="${open}"><span><b>${escapeHtml(w.step.ja)}</b><small>${w.open ? w.ja + (w.can ? '　建設可能' : '　' + castleLack(w.cost - ct.koku)) : escapeHtml(other.join('、') || w.ja)}</small>${w.open ? '' : castleAsksHtml(w.asks)}</span>${castlePips(w.level, w.max)}<em>${castleNum(w.cost)}</em>${castlePress(open ? 'たたむ' : w.can ? '築く' : 'くわしく')}</button>${open ? `<div class="ct-more"><p>${escapeHtml(w.step.desc)}</p>${castlePts({ meisei: CASTLE_FAME.work })}${w.can ? `<button type="button" class="ct-do is-now" data-act="do-work" data-id="${k}">築く</button>` : ''}</div>` : ''}</div>`; }).join('')}</div></section>
  ${castleFameHtml(ct)}
  ${m.count.jinja ? `<section><h3>祭り</h3><div class="ct-more is-flat"><p>${castleIsFestival(ct) ? 'いまは祭りのさなか。次の稽古がすむまで、灯がともりつづける。' : '町じゅうに灯をともし、山車を引く。人が集まり、家が増える。'}</p>${castleIsFestival(ct) ? '' : `<button type="button" class="ct-do" data-act="festival" ${ct.koku < CASTLE_FESTIVAL_COST ? 'disabled' : ''}>祭りをひらく　金 ${CASTLE_FESTIVAL_COST}</button>`}</div></section>` : ''}`);
}
function castlePlotHtml(ct, id) {
  const P = CASTLE_PLOTS[id]; if (!P) return ''; const b = ct.plots[id], Z = CASTLE_ZONES[P[0]], m = computeCastleTownMetrics(ct);
  if (b) { const d = CASTLE_BUILDINGS[b.type], up = b.level < 3, cost = up ? castleCost(ct, d.cost[b.level], m) : 0, can = ct.koku >= cost, now = castlePowerAt(id, b.type, b.level), then = up ? castlePowerAt(id, b.type, b.level + 1) : null, more = up ? castlePerks(b.type, b.level + 1, b.level + 1) : ''; return castlePage(d.names[b.level - 1], P[1], `<section class="ct-lead"><p>${escapeHtml(d.desc)}</p>${castlePts(now)}<div class="ct-perks">${castlePerks(b.type, b.level)}</div>${castlePips(b.level, 3)}</section>${castleFameHere(ct, id)}${up ? `<section><h3>${CASTLE_KANJI_NUM[b.level + 1]}の段「${escapeHtml(d.names[b.level])}」</h3><div class="ct-more is-flat">${castlePts(then, now)}${more ? `<div class="ct-perks">${more}</div>` : ''}<button type="button" class="ct-do is-now" data-act="build" data-id="${id}" data-type="${b.type}" ${castleAdds(then, now)} ${can ? '' : 'disabled'}>${can ? '建て増す　金 ' + castleNum(cost) : castleLack(cost - ct.koku) + '（' + castleTalesFor(ct, cost - ct.koku) + '）'}</button></div></section>` : '<section><p class="ct-none">これ以上ない、立派な普請。</p></section>'}${castleView.world ? `<button type="button" class="ct-line" data-act="walk" data-id="${id}">この町を歩く</button>` : ''}<button type="button" class="ct-line is-quiet" data-act="clear" data-id="${id}">更地に戻す（使った金はすべて戻る）</button>`); }
  return castlePage(P[1], Z.ja + 'の空き地', `<section><h3>この土地に建つもの</h3><div class="ct-list">${[...new Set([P[2], ...Z.fit])].map(t => { const d = CASTLE_BUILDINGS[t], cost = castleCost(ct, d.cost[0], m), can = ct.koku >= cost, o = castlePowerAt(id, t, 1); return `<button type="button" class="ct-row is-build${can ? '' : ' is-far'}" data-act="build" data-id="${id}" data-type="${t}" ${castleAdds(o)} ${can ? '' : 'aria-disabled="true"'}><span><b>${escapeHtml(d.names[0])}${castleFits(id, t) < 3 ? '<u>よく合う</u>' : ''}</b>${castlePts(o)}${castlePerks(t, 1)}${castleMeishoIf(ct, id, t).map(k => `<small class="is-fame">名所「${CASTLE_MEISHO[k][2]}」になる</small>`).join('')}</span><em>${castleNum(cost)}</em>${castlePress(can ? '建てる' : '')}</button>`; }).join('')}</div></section>`);
}
/** the famous places a facility belongs to, and one that a neighbour could still make */
function castleFameHere(ct, id) { const L = Object.values(castleMeisho(ct)).filter(q => q.ids.includes(id)), W = castleMeishoWish(ct, id).slice(0, L.length ? 1 : 2); return L.length || W.length ? `<section><h3>名所</h3>${L.map(q => `<div class="ct-fame"><b>${CASTLE_MEISHO[q.k][2]}</b><p>${CASTLE_MEISHO[q.k][3]}</p>${castlePts({ akinai: q.gain, meisei: q.level * CASTLE_FAME.meisho })}</div>`).join('')}${W.map(q => `<button type="button" class="ct-line is-hint" data-act="plot" data-id="${q.id}">となりに${CASTLE_BUILDINGS[q.type].ja}ができると、名所になる</button>`).join('')}</section>` : ''; }
function castleFameHtml(ct) {
  const now = castleMeisho(ct), all = Object.keys(CASTLE_MEISHO), can = t => Object.values(CASTLE_ZONES).some(z => z.fit.includes(t)), rest = all.filter(k => !now[k]), near = rest.filter(k => CASTLE_MEISHO[k].slice(0, 2).some(t => Object.values(ct.plots).some(b => b.type === t)) && CASTLE_MEISHO[k].slice(0, 2).every(can)).slice(0, 3);
  return `<section><h3>名所　${Object.keys(now).length}／${all.length}</h3><p class="ct-note">隣りあう施設の組み合わせで、名所が生まれる。</p><div class="ct-list">${Object.values(now).map(q => `<button type="button" class="ct-row" data-act="fame" data-id="${q.k}"><span><b>${CASTLE_MEISHO[q.k][2]}</b><small>${CASTLE_BUILDINGS[CASTLE_MEISHO[q.k][0]].ja}＋${CASTLE_BUILDINGS[CASTLE_MEISHO[q.k][1]].ja}</small></span>${castlePips(q.level, 3)}${castlePress('見にいく')}</button>`).join('')}${near.map(k => `<div class="ct-row is-far is-riddle"><span><b>まだ見ぬ名所</b><small>${CASTLE_BUILDINGS[CASTLE_MEISHO[k][0]].ja}と${CASTLE_BUILDINGS[CASTLE_MEISHO[k][1]].ja}を隣どうしに</small></span></div>`).join('')}</div></section>`;
}
/** the camera takes in both halves of a famous place */
function castleGoFame(k, dur = 2.2) { const w = castleView.world, q = castleMeisho(ensureCastleTownState())[k]; if (!w || !q) return false; const a = w.plotCentre(q.ids[0]), b = w.plotCentre(q.ids[1]), d = Math.hypot(a[0] - b[0], a[2] - b[2]); w.flyTo({ x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, dist: 150 + d * 1.15, pitch: 20, lift: 4 }, dur); return true; }
function castleTalesFor(ct, lack) { return 'あと' + Math.max(1, Math.ceil(lack / castleUsualGold(ct))) + '話'; }
function castleSelectPlot(id) { const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!castlePlotOpen(id, ct)) return; castleLead(); if (V.panel !== 'plot') { castleClosePanel(true); V.panel = 'plot'; castleEl('castle-panel').hidden = false; castleEl('view-castle').classList.add('has-panel'); castlePlaySound('fumi'); } castleSetFlags(false); V.plot = id; renderCastlePanel(); castleMenuState(); castleEl('castle-mark').hidden = true; if (w) { w.mark(id, [1, .72, .26]); const c = w.plotCentre(id); if (Math.hypot(c[0] - w.c.x, c[2] - w.c.z) > w.c.dist * .3 || w.c.dist > 420) w.toPlot(id, 1.7); } }

/** the page of a great work, opened at that work, with the place where it will stand behind it */
function castleToWork(id) { const V = castleView, q = castleWorkState(ensureCastleTownState(), id); castleClosePanel(true); V.page = 'build'; castleOpenPanel('fushin'); V.pick = id; renderCastlePanel(); if (V.world && !q.done) V.world.view(q.step.view, 2.4);
  requestAnimationFrame(() => { const row = castleEl('castle-panel').querySelector('.ct-work.is-open'), box = row && row.closest('.ct-body'); if (box) box.scrollTop += row.getBoundingClientRect().top - box.getBoundingClientRect().top - Math.max(0, box.clientHeight - row.offsetHeight) / 2; });      // when the English is in. Not scrollIntoView: that moves the whole screen as well
}
/** the page of the powers, opened at one of them */
function castleToPower(k) { const V = castleView; castleClosePanel(true); V.page = 'power'; castleOpenPanel('fushin'); V.pick = k; renderCastlePanel(); }
async function castleBuild(id, type) {
  const V = castleView, ct = ensureCastleTownState(), r = buildCastlePlot(ct, id, type); if (!r.ok) { castleRefuse(r.short ? castleLack(r.short) + '。' + castleTalesFor(ct, r.short) + 'で届く' : r.why); return; }
  const lv = ct.plots[id].level, grew = castlePlus(castlePowerAt(id, ct.plots[id].type, lv), lv > 1 ? castlePowerAt(id, ct.plots[id].type, lv - 1) : {}); V.scene++; castlePlaySound('tsuchi'); if (V.world) { const c = V.world.plotCentre(id); V.world.mark(null); const up = castleApply({ animate: true, focus: { x: c[0], z: c[2] } }), t = V.world.E.time; castleWell(1000 * Math.min(3.6, Math.max(1.9, ...up.fresh.filter(it => Math.hypot(it.x - c[0], it.z - c[2]) < 40).map(it => it.t0 + it.dur - t)))); } else { castleApply(); castleWell(1900); } castleCaption('「' + r.name + '」が建った', grew + (r.goods.length ? '　' + r.goods.map(g => CASTLE_GOODS[g].ja).join('・') + 'を船に積めるようになった' : '')); renderCastlePanel(); castleMenuState();
  for (const k of r.fame) { const me = ++V.scene; await castleWait(2600); if (!V.on || V.scene !== me) return; castlePlaySound('koto'); castleGoFame(k); castleCaption('名所「' + CASTLE_MEISHO[k][2] + '」が生まれた', CASTLE_MEISHO[k][3], 5200); await castleWait(3000); }
}
async function castleDoWork(k) {
  const V = castleView, ct = ensureCastleTownState(), me = ++V.scene, r = upgradeCastleWork(ct, k); if (!r.ok) { castleRefuse(r.why); return; } castleClosePanel(true); if (V.world) await V.world.view(r.view, 2.6); if (!V.on) return; castlePlaySound('taisei'); const w = V.world, up = castleApply({ animate: true, focus: w ? { x: w.c.x, z: w.c.z } : null }), last = up ? Math.max(3, ...[...up.fresh, ...up.gates].filter(i => Math.hypot(i.x - w.c.x, i.z - w.c.z) < 260).map(i => i.t0 + i.dur - w.E.time)) : 0;
  if (V.scene === me) castleCelebrate(r.name + 'が完成した', r.desc + '　名声 +' + CASTLE_FAME.work, Math.min(11, last + 4) * 1000, Object.keys(CASTLE_WORKS).every(q => castleWorkState(ct, q).done));
}

// ---------------------------------------------------------------- the sea
function castlePickPort(id) { const V = castleView, ct = ensureCastleTownState(); V.port = id; const p = CASTLE_PORTS[id]; if (V.tab === 'route') V.chart = p.land === '国内' ? 'near' : 'far'; castleBestLoad(ct); renderCastleSea(); }
/** fill in ship, load and escort with the best on hand, so one press sends a ship out */
function castleBestLoad(ct) { const V = castleView, F = castleFreeShips(ct).filter(s => castleShipCan(s.type, V.port)).sort((a, b) => CASTLE_SHIPS[b.type].hold - CASTLE_SHIPS[a.type].hold), s = F[0]; V.load = { ship: s ? s.id : '', goods: s ? bestCastleCargo(ct, V.port, CASTLE_SHIPS[s.type].hold) : [], guard: bestCastleGuard(ct, V.port) }; }
const castleSlim = () => matchMedia('(max-width: 760px)').matches;
function renderCastleSea() {
  const V = castleView, el = castleEl('castle-sea'), slim = castleSlim(); if (el.hidden) return; const ct = ensureCastleTownState(), old = el.querySelector('.ct-body'), y = old && el.dataset.k === V.tab + V.port ? old.scrollTop : 0; el.dataset.k = V.tab + V.port;
  el.innerHTML = `<div class="ct-sea-map">${renderCastleChart(ct, V.chart, V.tab === 'route' ? V.port : '', slim)}<div class="ct-seg" role="tablist">${castleTabs('chart', [['near', '国内'], ['far', '世界']], V.chart)}</div></div>
  <div class="ct-side">${castlePage('湊', V.tab === 'route' ? '一話語るたび、船が進む' : V.tab === 'ship' ? '持ち船 ' + ct.ships.length + '隻　湊には' + computeCastleTownMetrics(ct).shipSlots + '隻まで' : '盟約をむすぶと、海が静かになる', V.tab === 'route' ? castleRouteHtml(ct) : V.tab === 'ship' ? castleShipsHtml(ct) : castleNavyHtml(ct), castleTabs('sea-tab', [['route', '航路'], ['ship', '船'], ['navy', '水軍']], V.tab))}</div>`; el.querySelector('.ct-body').scrollTop = y;
  const busy = Boolean(el.querySelector('.ct-side .ct-do.is-now:enabled')), out = V.tab === 'route' ? ct.voyages : [], sea = out.length ? `<h3>海の上の船</h3>${out.map(v => { const q = ct.ships.find(f => f.id === v.ship); return `<p class="ct-sum"><span>「${escapeHtml(q ? q.name : '')}」${CASTLE_PORTS[v.port].ja}</span><b>あと${v.left}話</b></p>`; }).join('')}` : ''; if (slim && sea) el.querySelector(castleFreeShips(ct).length ? '.ct-body > :last-child' : '.ct-port-h').insertAdjacentHTML('afterend', `<section>${sea}</section>`); el.querySelector('.ct-side').insertAdjacentHTML('beforeend', `<footer class="ct-side-foot">${slim ? '' : sea}<button type="button" class="ct-do is-wide${busy ? '' : ' is-now'}" data-act="practice">稽古へ</button></footer>`); castleMoreSoon();
}
const castleHearts = n => `<span class="ct-hearts" aria-label="縁 ${n}"><small>縁</small>${Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'is-on' : ''}"></i>`).join('')}</span>`;
function castleRouteHtml(ct) {
  const V = castleView, id = V.port, p = CASTLE_PORTS[id], s = castlePortState(ct, id), m = computeCastleTownMetrics(ct), L = V.load, goods = Object.keys(p.want), sorted = m.goods.slice().sort((a, b) => (p.want[b] || 0) - (p.want[a] || 0) || CASTLE_GOODS[b].price - CASTLE_GOODS[a].price), mk = g => ['', '喜ぶ', 'とくに喜ぶ'][p.want[g] || 0]; const other = s.lack.filter(t => !castleAskLack(s.asks).includes(t)), shut = s.open ? '' : `<div class="ct-shut"><b>まだ船を出せない</b>${other.length ? `<small>${escapeHtml(other.join('、'))}</small>` : ''}${castleAsksHtml(s.asks)}${castleAskLack(s.asks).length ? '<button type="button" class="ct-line" data-act="by" data-id="nanban">南蛮の上がる施設をくらべる</button>' : ''}</div>`, head = `<section class="ct-port-h"><h3>${escapeHtml(p.ja)}<small>${p.land}　往復${p.steps}話</small></h3>${castleHearts(s.heart)}<p>${escapeHtml(p.say)}</p>${shut}<dl><dt>よろこぶ品</dt>${[[2, 'とくに'], [1, 'ほかに']].map(([n, t]) => [goods.filter(g => (p.want[g] > 1 ? 2 : 1) === n), t]).filter(([L]) => L.length).map(([L, t], i) => `<dd${i ? ' class="is-next"' : ''}><small>${t}</small>${L.map(g => `<span class="${m.goods.includes(g) ? '' : 'is-lack'}">${CASTLE_GOODS[g].ja}</span>`).join('')}</dd>`).join('')}<dt>持ち帰る品</dt><dd>${p.back.map(g => `<span>${CASTLE_IMPORTS[g].ja}</span>`).join('')}</dd></dl></section>`;
  if (!s.open) return head; const run = ct.voyages.find(v => v.port === id); if (run) { const ship = ct.ships.find(q => q.id === run.ship); return head + `<section><h3>「${escapeHtml(ship ? ship.name : '')}」が航海中</h3><p class="ct-none">${escapeHtml(run.log.at(-1) || '帆をあげて、沖へ出たところ。')}</p><p class="ct-sum"><span>帰港まで</span><b>あと${run.left}話</b></p><p class="ct-sum"><span>見込み</span><b>金 +${castleNum(run.est)}</b></p></section>`; }
  const F = castleFreeShips(ct), ok = F.filter(q => castleShipCan(q.type, id)); if (!F.length) return castleSlim() ? head : head + '<section><p class="ct-none">船はみな海の上。一話語るたび、湊へ近づく。</p></section>'; if (!ok.length || !L.ship) return head + '<section><p class="ct-none">この海には、もっと大きな船がいる。「船」で造れる。</p></section>';
  const type = ct.ships.find(q => q.id === L.ship).type, hold = CASTLE_SHIPS[type].hold, e = estimateCastleVoyage(ct, id, L.goods, type, L.guard), G = Object.keys(ct.pacts), rough = e.risk < .06 ? 'おだやか' : e.risk < .17 ? 'ときどき荒れる' : '荒れやすい';
  return head + `<section><h3>船</h3><div class="ct-chips">${ok.map(q => `<button type="button" data-act="load-ship" data-id="${q.id}" aria-pressed="${q.id === L.ship}">${escapeHtml(q.name)}<small>荷${CASTLE_SHIPS[q.type].hold}つ</small></button>`).join('')}</div></section><section><h3>積荷<small>${L.goods.length} / ${hold}</small></h3><div class="ct-hold">${Array.from({ length: hold }, (_, i) => L.goods[i] ? `<button type="button" data-act="unload" data-id="${i}" aria-label="${CASTLE_GOODS[L.goods[i]].ja}をおろす">${CASTLE_GOODS[L.goods[i]].ja}</button>` : '<span></span>').join('')}</div><div class="ct-chips is-goods">${sorted.map(g => `<button type="button" data-act="load" data-id="${g}">${CASTLE_GOODS[g].ja}<small>${mk(g)}</small></button>`).join('')}</div></section>
  ${G.length ? `<section><h3>護衛</h3><div class="ct-chips"><button type="button" data-act="guard" data-id="" aria-pressed="${!L.guard}">なし</button>${G.map(g => `<button type="button" data-act="guard" data-id="${g}" aria-pressed="${L.guard === g}">${CASTLE_CLANS[g].ja}<small class="is-say">${CASTLE_SEAS[p.sea].by.includes(g) ? 'この海に強い' : ''}</small></button>`).join('')}</div></section>` : ''}<section class="ct-send"><p class="ct-sum"><span>見込み</span><b>金 +${castleNum(e.gold - e.fee)}</b></p><p class="ct-sum"><span>${CASTLE_SEAS[p.sea].ja}</span><b>${rough}</b></p><button type="button" class="ct-do is-wide is-now" data-act="sail" ${L.goods.length ? '' : 'disabled'}>帆をあげる</button><p class="ct-note">荒れても、船と人はかならず帰る。</p></section>`;
}
function castleShipsHtml(ct) {
  const m = computeCastleTownMetrics(ct), full = ct.ships.length >= m.shipSlots, h = castleWorkState(ct, 'harborLevel'); return `<section><h3>持ち船</h3><div class="ct-list">${ct.ships.map(s => { const v = ct.voyages.find(q => q.ship === s.id); return `<div class="ct-row is-plain"><span><b>${escapeHtml(s.name)}</b><small>${CASTLE_SHIPS[s.type].ja}　荷を${CASTLE_SHIPS[s.type].hold}つ積める</small></span><em>${v ? CASTLE_PORTS[v.port].ja + '　あと' + v.left + '話' : '湊に停泊'}</em></div>`; }).join('')}</div></section><section><h3>船を造る</h3>${full ? `<p class="ct-note">湊はいっぱい。${h.done ? '' : 'ひろげるたび、' + CASTLE_BERTHS + '隻ずつ多く泊められる。'}</p>${h.done ? '' : h.can ? `<button type="button" class="ct-line" data-act="to-work" data-id="harborLevel">湊をひろげる　金 ${castleNum(h.cost)}</button>` : `<p class="ct-note">${h.open ? '湊をひろげるには、' + castleLack(h.cost - ct.koku) + '（' + castleTalesFor(ct, h.cost - ct.koku) + '）' : escapeHtml('湊をひろげるには、' + h.lack.join('、'))}</p>`}` : ''}<div class="ct-list">${Object.entries(CASTLE_SHIPS).map(([k, s]) => { const why = ct.harborLevel < s.harbor ? CASTLE_WORKS.harborLevel.steps[s.harbor - 1].ja + 'が先' : '', cost = castleCost(ct, s.cost, m), can = !why && !full && ct.koku >= cost; return `<button type="button" class="ct-row${can ? '' : ' is-far'}" data-act="buy-ship" data-id="${k}" ${can ? '' : 'aria-disabled="true"'}><span><b>${s.ja}</b><small>${why || s.desc + '　荷を' + s.hold + 'つ積める'}</small></span><em>${castleNum(cost)}</em>${castlePress(can ? '造る' : '')}</button>`; }).join('')}</div></section>`;
}
function castleNavyHtml(ct) { let first = true; const now = can => can && first ? (first = false, ' is-now') : ''; return `<section><div class="ct-list">${Object.entries(CASTLE_CLANS).map(([k, c]) => { const lv = ct.pacts[k] || 0, lack = Object.entries(c.need).filter(([q, v]) => ct[q] < v).map(([q, v]) => CASTLE_WORKS[q].steps[v - 1 - CASTLE_WORKS[q].base].ja), off = ct.met['d_' + k] && !lv, cost = castlePactCost(ct, k), can = !lack.length && lv < 3 && ct.koku >= cost; return `<div class="ct-clan"><h3>${c.ja}${castlePips(lv, 3)}</h3><p>${c.desc}</p>${lv >= 3 ? `<p class="ct-note">${c.sworn}</p>` : lack.length ? `<p class="ct-note">「${lack.join('」と「')}」ができると、盟約をむすべる。</p>` : `<button type="button" class="ct-do${now(can)}" data-act="pact" data-id="${k}" ${can ? '' : 'disabled'}>${['盟約をむすぶ', '兄弟の盃をかわす', '海を分かちあう'][lv]}　金 ${castleNum(cost)}</button>${off ? '<p class="ct-note">頭領とは顔なじみ。礼金が安くすむ。</p>' : ''}`}</div>`; }).join('')}</div></section>`; }
/** what is said when a pact is made, made closer, and made for good */
function castlePactSaid(c, level) { return [[c.ja + 'と盟約をむすんだ', c.seaJa + 'の船は、これより守られる'], [c.ja + 'と兄弟の盃をかわした', c.seaJa + 'の船は、いっそう安全になる'], [c.ja + 'と海を分かちあう仲になった', c.seaJa + 'を行く船に、もう憂いはない']][level - 1]; }
async function castleSail() {
  const V = castleView, ct = ensureCastleTownState(), L = V.load, s = ct.ships.find(q => q.id === L.ship), r = launchCastleVoyage(ct, V.port, L.ship, L.goods, L.guard); if (!r.ok) { castleRefuse(r.why); return; } const p = CASTLE_PORTS[V.port], me = ++V.scene; ct.news = ct.news.filter(n => n.k !== 'sail'); castleSave(); castleClosePanel(true); V.away = { m: CASTLE_SHIPS[s.type].model, role: 'go', key: s.id, col: CASTLE_SEA_DYE.own };
  if (V.world) { V.world.fleet.set(castleShipsNow(ct)); V.away = null; if (!V.world.follow(s.id, { secs: 11 })) V.world.view('minato', 2.4); } renderCastleHud(); await castleWait(1500); if (!V.on || V.scene !== me) return; castlePlaySound('fune'); castleCaption('「' + s.name + '」、' + p.ja + 'へ船出', p.steps > 1 ? p.steps + '話で戻る' : '次の稽古で戻る', 4200, 'low');
}

// ---------------------------------------------------------------- visitors
function castleGuestArrives() { const ct = ensureCastleTownState(), v = ct.visitor && CASTLE_VISITORS[ct.visitor.id]; if (!v || castleView.panel) return; castlePlaySound('suzu'); castleCaption(v.who + 'が訪ねてきた', '「客人」をひらくと会える'); renderCastleHud(); }
function castleMeetGuest() {
  const V = castleView, ct = ensureCastleTownState(), el = castleEl('castle-guest'), cur = ct.visitor, v = cur && CASTLE_VISITORS[cur.id]; castleEl('view-castle').classList.add('has-guest'); el.hidden = false; castleMenuState(); const meet = (id, where) => { if (V.world) V.world.guest(castleGuestFigure(id), where, 2.2, castleHash('kyaku' + id)); }; if (!v) { const wish = ct.wish, w = wish && CASTLE_VISITORS[wish.from], s = wish && (state.stories || []).find(q => q.id === wish.storyId); meet(w ? wish.from : 'banto', w ? w.where : 'machi'); castleSpeech(el, { who: wish ? w ? w.who : '客人' : '番頭', lines: [s ? '「' + s.title + '」を、楽しみにお待ちしております。' : 'いまは、どなたもお見えではございません。あと' + Math.max(1, ct.nextVisit - ct.steps) + '話ほど語るころ、どなたか訪ねてまいりましょう。'], picks: [...(s ? [['', 'いま語る', 'is-main', 'practice']] : []), ['', 'とじる', '', 'close']] }); return; }
  meet(cur.id, v.where); castlePlaySound('suzu'); const s = cur.storyId && (state.stories || []).find(q => q.id === cur.storyId); V.saying = v.story && s ? [...v.say, castleAsk(s.title, cur.why)] : v.say; castleSpeech(el, { who: v.who, lines: V.saying, listen: true, act: 'guest', picks: v.story ? [['promise-now', 'いま語る', 'is-main'], ['promise', 'あとで語ると約束する'], ['later', 'またの機会に']] : v.picks.map((p, i) => [i, p[0]]) });
}
/** how a guest asks: for the story the interview needs most, they say why */
function castleAsk(title, why) { return why === 'health' ? '「' + title + '」は、これからいちばん伸びる話とうかがいました。聞かせていただけませんか。' : why ? '「' + why.slice(3) + '」を語れる話は、「' + title + '」ひとつきりとうかがいました。聞かせていただけませんか。' : '「' + title + '」を、聞かせていただけませんか。'; }
/** [model, how many stand behind, colours] for the 3D stage */
function castleGuestFigure(id) { return { roushi: ['p_hyakusho', 0], gyoshi: ['p_botefuri', 1, 'p_onna'], dangi: ['p_so', 0], sakaimono: ['p_shonin', 1, 'p_banto'], miyako: ['p_kuge', 2, 'p_samurai'], tougei: ['p_shokunin', 1, 'p_kodomo'], murakami: ['p_samurai', 2], kuki: ['p_samurai', 2], matsuura: ['p_samurai', 1], tsushima: ['p_shonin', 1, 'p_chonin'], tsushinshi: ['p_joseon', 4], minshou: ['p_min', 2], padre: ['p_bateren', 1], capitan: ['p_nanban', 3], ryukyu: ['p_min', 2, 'p_kasa'], kabuki: ['p_shonin', 3, 'p_kasa'], daiku: ['p_shokunin', 3, 'p_ninsoku'], ishaku: ['p_so', 0], hinawa: ['p_shokunin', 1], jushoku: ['p_so', 2], kodomo: ['p_kodomo', 3], matsumae: ['p_ninsoku', 1], eshi: ['p_chonin', 0], hanami: ['p_onna', 3, 'p_kasa'], hoshi: ['p_so', 0], banto: ['p_banto', 0] }[id] || ['p_chonin', 0]; }
async function castleAnswer(id) {
  const V = castleView, ct = ensureCastleTownState(), now = id === 'promise-now', story = ct.visitor && ct.visitor.storyId, r = answerCastleVisitor(ct, now ? 'promise' : id === 'promise' || id === 'later' ? id : Number(id)); if (!r.ok) { castleClosePanel(); return; } if (now) { castleSave(); if (!await castleKataGuest(ct.wish ? ct.wish.from : '', story)) startCastlePractice(story); return; } castlePlaySound(r.got && r.got.length ? 'koto' : 'fumi'); V.saying = [r.line]; castleSpeech(castleEl('castle-guest'), { who: r.who || castleEl('castle-guest').querySelector('header b').firstChild.data, lines: V.saying, listen: true, body: r.got && r.got.length ? `<p class="ct-got">${r.got.map(g => `<i>${escapeHtml(g)}</i>`).join('')}</p>` : '', picks: [['', '見送る', '', 'close']] }); const f = castleIsFestival(ct); castleApply({ animate: true }); if (f && r.got && r.got.includes('祭り')) castleCelebrate('通信使の行列', '町じゅうが道に出た');
}

// ---------------------------------------------------------------- the storehouse and the picture scroll
function castleKuraHtml(ct) {
  const V = castleView, T = Object.entries(CASTLE_TREASURES), n = Object.keys(ct.treasures).length, m = computeCastleTownMetrics(ct), stock = Object.entries(ct.stock).filter(([, q]) => q > 0); return castlePage('蔵', '宝物ひとつで、稽古の実入り +' + CASTLE_TREASURE_PCT + '%', V.store === 'treasure' ? `<section><ul class="ct-treasure">${T.map(([k, [a, b]]) => ct.treasures[k] ? `<li><b>${escapeHtml(a)}</b><small>${escapeHtml(b)}</small></li>` : '<li class="is-none"><b>まだ見ぬ宝</b></li>').join('')}</ul></section>` : V.store === 'import' ? `<section>${stock.length ? `<ul class="ct-stock">${stock.map(([k, q]) => `<li><b>${CASTLE_IMPORTS[k].ja}</b><em>${q}</em>${q >= CASTLE_LOT ? `<button type="button" data-act="gift" data-id="${k}">${CASTLE_KANJI_NUM[CASTLE_LOT]}つを市に並べる</button>` : ''}</li>`).join('')}</ul><p class="ct-note">市に並べると評判になり、人が越してくる。</p>` : '<p class="ct-none">船が戻ると、ここに異国の品がならぶ。</p>'}</section>` : `<section><ul class="ct-stock">${Object.entries(CASTLE_GOODS).map(([k, g]) => `<li class="${m.goods.includes(k) ? '' : 'is-lack'}"><b>${g.ja}</b><small>${m.goods.includes(k) ? '船に積める' : g.from + 'ができると積める'}</small></li>`).join('')}</ul></section>`, castleTabs('store', [['treasure', '宝物 ' + n + '/' + T.length], ['import', '舶来の品'], ['goods', '積める品']], V.store));
}
function castleEmakiHtml(ct) {
  const L = ct.chronicle.slice().reverse(); let y = 0, mo = -1; return castlePage('絵巻', '語った話　' + castleNum(ct.totalPractices) + '　／　' + castleYearJa(castleCalendar(ct).year), `<section class="ct-lead"><button type="button" class="ct-do is-wide" data-act="replay" ${castleView.world && ct.steps > 0 ? '' : 'disabled'}>はじまりから今日までを見る</button><button type="button" class="ct-line" data-act="photo" ${castleView.world ? '' : 'disabled'}>いまの景色を一枚のこす</button></section><section><ol class="ct-scroll">${L.map(e => { const yr = 1 + Math.floor(e.n / 12), h = yr !== y ? `<li class="is-year">${castleYearJa(yr)}</li>` : ''; y = yr; const m = h || mo !== e.n % 12 ? `<small>${CASTLE_MONTHS[CASTLE_MONTH_OF_STAGE[e.n % 12]]}</small>` : ''; mo = e.n % 12; return h + `<li>${m}${escapeHtml(e.t)}</li>`; }).join('') || '<li>ここに、城下のあゆみが書きとめられる。</li>'}</ol></section>`);
}
/** the story of the town in pictures: its first day, then nine stretches of its life, each seen from afar and, where something great was finished in it, once more from close by; and today. n: the step a picture shows */
function castlePictures(ct) {
  const W = Object.entries(CASTLE_WORKS).flatMap(([k, w]) => (ct.worksAt[k] || []).map((n, i, L) => ({ n, work: w.steps[ct[k] - w.base - L.length + i] }))).filter(q => q.work), P = Math.min(9, ct.steps), out = [{ n: 0 }], far = n => { if (n > out[out.length - 1].n) out.push({ n }); };
  for (let p = 1, a = -1; p <= P; p++) { const b = Math.round(ct.steps * p / P), great = W.filter(q => q.n > a && q.n <= b).sort((x, y) => y.work.cost - x.work.cost)[0]; if (great) { far(great.n - 1); out.push(great); } else far(b); a = b; }
  out.push({ n: ct.steps }); return out;
}
/** The town is laid out anew only between two pictures: that takes a moment, and the camera is at rest then */
async function castleReplay() {
  const V = castleView, w = V.world, ct = ensureCastleTownState(); if (!w || V.replay) return; castleLead(); const me = V.replay = {}, back = { ...w.c }, far = k => ({ x: 20 - 60 * k, z: 400 - 90 * k, yaw: -24 + 78 * k, pitch: 20 + 8 * k, dist: 520 * Math.pow(3.1, k), lift: 10 }); let was = -.08; castleClosePanel(true); castleEl('view-castle').classList.add('is-story'); w.setHour(13.5); w.festival = false; if (typeof castleTheme === 'function') castleTheme('emaki');
  for (const { n, work } of castlePictures(ct)) {
    const at = castleTownAt(ct, n), m = at.stage = n % 12, r = w.apply(castleWorldState(ct, at), { animate: n > 0, focus: work ? w.sight(work.view) : null, span: 1.1 }), to = work ? w.sight(work.view) : far(n / Math.max(1, ct.steps)); w.cut(work ? { ...to, yaw: to.yaw - 11, pitch: to.pitch + 2, dist: to.dist * 1.22 } : far(was)); if (!work) was = n / Math.max(1, ct.steps);
    requestAnimationFrame(() => {   /* the date and the numbers change with the picture, which is drawn just before this */
      if (V.replay !== me) return; castleEl('castle-month').textContent = CASTLE_MONTHS[CASTLE_MONTH_OF_STAGE[m]]; castleEl('castle-season').textContent = CASTLE_SEASONS[Math.floor(m / 3)]; castleEl('castle-pop').textContent = castleNum(r.pop); castleEl('castle-rank').textContent = CASTLE_RANKS.filter(q => r.pop >= q[0]).at(-1)[1]; castleWhen(ct, 1 + Math.floor(n / 12), Math.floor(m / 3), false);
      if (work) { castlePlaySound('taiko'); castleCaption(work.ja, '', 2500); } else if (n) castlePlaySound('tsuchi', { soft: 1 }); });
    await w.flyTo(to, work ? 2.8 : 1.8); if (V.replay !== me) return;
  }
  castleCaption('ここまで、' + castleNum(ct.totalPractices) + '話', '', 3600); await castleWait(3200); if (V.replay === me) stopCastleReplay(false, back);
}
function stopCastleReplay(quiet, back) { const V = castleView; if (!V.replay) return; V.replay = null; castleEl('view-castle').classList.remove('is-story'); if (typeof castleTheme === 'function') castleTheme(''); const ct = ensureCastleTownState(); if (V.world) { V.world.setHour(castleHour(ct)); castleApply({ animate: false }); if (!quiet && back) V.world.flyTo(back, 2.4); } renderCastleHud(true); }
function castlePhoto() { const w = castleView.world; if (!w) return; const c = w.shot(2560); c.convertToBlob({ type: 'image/png' }).then(b => { const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = '城下町_' + castleDayKey() + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); castlePlaySound('fumi'); castleSay('一枚、のこした'); }); }

// ---------------------------------------------------------------- small boxes at the top right
function castleLangHtml(b) { return `<div class="ct-list-3">${Object.entries(CASTLE_LANGS).map(([k, t]) => b('lang', k, t, castleLang() === k)).join('').replaceAll('<button', '<button data-raw')}</div><p>英語を出すと、町の人の声も聞ける</p>`; }
/** the line stays where it is between two pieces, so that nothing under it moves */
function castleNowHtml() { const n = typeof castleNowPlaying === 'function' && castleNowPlaying(); return n ? `<span>いまの曲</span><b>${n.ja}</b>${n.old ? '<span>伝わる唄</span>' : ''}` : ''; }
function castleShowPiece() { const at = castleView.pop === 'menu' && castleEl('castle-pop-box').querySelector('.ct-now'); if (at) at.innerHTML = castleNowHtml(); }
/** What is set once and then left alone, on one page: sound, hour, language, keys. One press on 三 shows all of it */
function castleMenuHtml(ct, b) {
  const part = (k, name, html) => `<h3 class="is-${k}">${name}</h3><div class="is-${k}">${html}</div>`;
  return `<div class="ct-okite">${part('oto', '音', Object.entries(CASTLE_FADERS).map(([f, name]) => `<label><span>${name}</span>${castleFader(f, ct[f])}</label>`).join('') + `<div class="ct-line2">${b('sound', '', ct.soundOn ? '音をとめる' : '音をだす')}${b('tune', '', '次の曲へ', undefined, !ct.soundOn)}</div><p class="ct-now">${castleNowHtml()}</p>`)}${part('toki', '刻', `<div class="ct-grid">${Object.entries(CASTLE_HOURS).map(([v, [t]]) => b('hour', v, t, ct.lighting === v)).join('')}</div>`)}${part('kotoba', 'ことば', castleLangHtml(b))}${part('keys', '操作', `<div class="ct-keys is-here">${castleKeysHtml(castleView.world && castleView.world.walk ? 'walk' : 'sky')}</div>`)}</div>`;
}
/** what the keys do on foot, key by key */
const CASTLE_KEYS = { walk: [['W A S D', '歩く'], ['Shift', '走る'], ['R', '走りつづける'], ['E', '話す・乗る'], ['M', '絵図'], ['J', '馬を呼ぶ'], ['V', '自分の目線'], ['ドラッグ', '見回す'], ['1-7', '道具を使う']], sky: [['ドラッグ', '動かす'], ['右ドラッグ', '回す'], ['ホイール', '近づく'], ['W A S D', '進む'], ['Q E', '回る']] };
function castleKeysHtml(where = 'walk') { const ct = ensureCastleTownState(); return CASTLE_KEYS[where].filter(([k]) => k !== '1-7' || Object.keys(CASTLE_DOGU).some(d => castleDoguHave(ct, d))).map(([k, t]) => `<span><u${/^[ -~]+$/.test(k) ? ' data-raw' : ''}>${k}</u>${t}</span>`).join(''); }
function castlePop(k) {
  const V = castleView, el = castleEl('castle-pop-box'); V.pop = V.pop === k ? '' : k; for (const b of document.querySelectorAll('.ct-tools [data-act="pop"]')) b.setAttribute('aria-expanded', String(b.dataset.id === V.pop)); el.hidden = !V.pop; el.dataset.k = V.pop; castlePopFill();
}
/** writes the open box anew. The button that has just been pressed keeps the keys */
function castlePopFill() {
  const V = castleView, el = castleEl('castle-pop-box'), ct = ensureCastleTownState(), at = document.activeElement, held = V.pop && at && at.dataset && at.dataset.act && el.contains(at) ? `[data-act="${at.dataset.act}"][data-id="${at.dataset.id || ''}"]` : '', b = (act, id, t, on, off) => `<button type="button" data-act="${act}" data-id="${id}"${on === undefined ? '' : ` aria-pressed="${Boolean(on)}"`}${off ? ' hidden' : ''}>${t}</button>`;
  el.innerHTML = V.pop === 'menu' ? castleMenuHtml(ct, b) : V.pop === 'view' ? `<div class="ct-grid is-go">${CASTLE_VIEW_NAMES.filter(([v]) => castleThere(ct, v)).map(([v, t]) => b('view', v, t)).join('')}</div><div class="ct-line2">${b('drift', '', V.world && V.world.drift ? '回るのをとめる' : 'ゆっくり回る')}${b('bare', '', '景色だけにする')}</div>` : '';
  const again = held && el.querySelector(held); if (again) again.focus({ preventScroll: true });
}

// ==================== TO PRACTICE AND BACK ====================
/** the question this story is to answer: the one asked for when it goes with the story, else any that does. Null for a story no question leads to */
function castlePromptFor(id, prompt = '') { const L = BLIND_PROMPTS.filter(p => p.lead === id), A = L.length ? L : BLIND_PROMPTS.filter(p => (p.alts || []).includes(id)); return A.find(q => q.id === prompt) || A[Math.floor(Math.random() * A.length)] || null; }
/** the blind drill stands ready with this story and its question */
function castleDrillSet(id, prompt = '') {
  const p = castlePromptFor(id, prompt); if (!p) return null; state.practiceMode = 'drill'; state.drillWeakOnly = false; buildDrillQueue(); const i = state.drillQueue.indexOf(p.id); if (i >= 0) state.drillQueue.splice(i, 1); state.drillQueue.unshift(p.id);
  Object.assign(state, { currentPromptId: p.id, drillPhase: 'prompt', drillHintVisible: false, drillScriptVisible: false, drillScriptFocusLp: null, pacerElapsed: 0, drillPickedStoryId: p.lead === id ? null : id }); return p;
}
/** to the practice of a story: in the town, before somebody who asked for it, when the town is before one's eyes; on the practice screen otherwise */
function startCastlePractice(id, prompt = '') {
  const story = typeof getStoryById === 'function' ? getStoryById(id) : null; castleView.storyId = ''; if (!story) { state.practiceMode = 'drill'; switchView('practice'); return; } if (castleKataGo(id, prompt)) return;
  if (!castleDrillSet(id, prompt)) { switchView('memorize'); openDrawer(id); return; } switchView('practice'); window.scrollTo(0, 0);
}
/** a quiet strip over the practice screen: what that story just did for the town */
function onCastlePracticed({ totalGain, lines, best, aside, yo }) {
  updateCastleHeaderBadge(); const V = castleView; if (V.kata && state.view === 'castle') { castleKataPaid({ totalGain, lines, best, aside, yo }); return; } if (state.view === 'castle' && aside) { // a score may come at any time, also in the middle of a walk or a scene: it is told in one line, and nobody is carried away for it
    if (V.skip || V.replay || V.talk || castleEl('view-castle').classList.contains('is-story')) return; const walks = castleAway(), ct = state.castleTown;
    if (!best || walks) { ct.news = ct.news.filter(n => n.k !== 'extra'); castlePlaySound(best ? 'koto' : 'kane'); renderCastleHud(); castleCaption(lines[0], '金 +' + castleNum(totalGain)); return; }
  }
  castlePlaySound(best ? 'koto' : 'kane'); if (state.view === 'castle') { castleArrive(); return; } let el = document.getElementById('castle-return'); if (!el) { el = document.createElement('div'); el.id = 'castle-return'; el.className = 'ct-return'; el.setAttribute('role', 'status'); el.addEventListener('click', e => { if (e.target.closest('[data-go]')) switchView('castle'); else if (e.target.closest('[data-hide]')) hideCastleReturn(); }); document.body.appendChild(el); }
  el.innerHTML = `<b>${best ? '自己ベスト ' + best.from + ' → ' + best.to : '金 +' + castleNum(totalGain)}</b><span>${escapeHtml(best ? '吉報の早馬が、城下へ向かう' : lines[0] || '')}</span><button type="button" class="is-now" data-go>城下を見る</button><button type="button" data-hide aria-label="とじる">×</button>`; castleReadIn(el); el.classList.toggle('is-side', Boolean(state.drawerStoryId)); el.classList.add('is-on'); el._at = performance.now(); clearTimeout(el._t); // under the header, where nobody is at work. With a story open it lies at the foot, beside the story if there is room
  el._t = setTimeout(hideCastleReturn, innerWidth > 760 ? 14000 : 8000);
}
function hideCastleReturn() { const el = document.getElementById('castle-return'); if (el) el.classList.remove('is-on'); }
/** whoever goes on with something else has read it */
for (const k of ['pointerdown', 'keydown']) document.addEventListener(k, e => { const el = document.getElementById('castle-return'); if (el && el.classList.contains('is-on') && !el.contains(e.target) && performance.now() - el._at > 1200) hideCastleReturn(); }, true);
/** a small red dot on the tab while something waits in town */
function updateCastleHeaderBadge() { const el = document.getElementById('tab-castle'), ct = state.castleTown; if (!el) return; if (ct && (ct.visitor || ct.news.some(n => n.k === 'home') || castleErrands(ct).some(e => e.done && e.here))) el.dataset.news = '1'; else delete el.dataset.news; renderCastlePull(); }
/** one quiet line over the study and practice screens: what the very next story would bring */
function renderCastlePull() {
  const p = state.castleTown ? castlePull(state.castleTown, state.stories) : null, q = state.view === 'practice' && state.practiceMode === 'drill' && typeof BLIND_PROMPTS !== 'undefined' ? BLIND_PROMPTS.find(x => x.id === state.currentPromptId) : null, now = q ? state.drillPickedStoryId || q.lead : '';
  for (const el of document.querySelectorAll('[data-castle-pull]')) { el.hidden = !p; el.innerHTML = p ? `<i data-raw>城下</i><span>${escapeHtml(p.t)}</span>${p.storyId ? p.storyId === now ? '' : `<button type="button" data-id="${escapeHtml(p.storyId)}">この話を稽古する</button>` : el.dataset.castlePull === 'practice' ? '' : '<button type="button" data-id="">稽古へ</button>'}` : ''; if (p) castleReadIn(el); }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-castle-pull] button'); if (b) startCastlePractice(b.dataset.id); });

// ==================== INPUT ====================
function castleClick(e) { const b = e.target.closest('[data-act]'); if (!b) return; castleClicked(b); castleStamp(b, b.dataset.act, () => castleDo(b, e)); }
function castleDo(b, e) {
  const V = castleView, ct = ensureCastleTownState(), id = b.dataset.id || '', w = V.world;
  switch (b.dataset.act) {
    case 'leave': leaveCastleTown(); break;
    case 'panel': castleOpenPanel(id); break;
    case 'close': castleClosePanel(); renderCastleHud(); break;
    case 'pop': castlePop(id); break;
    case 'practice': { const s = castleTellStory(ct); startCastlePractice(s ? s.id : '', castleErrandAsked(ct, s)); break; }
    case 'other': { const c = castleTellStory(ct), L = (state.stories || []).filter(s => s && s.id && s.title), i = L.findIndex(s => c && s.id === c.id); V.storyId = (L[(i + 1) % L.length] || {}).id || ''; renderCastleHud(); break; }
    case 'mock': state.practiceMode = 'mock'; switchView('practice'); break;
    case 'goal': if (b.dataset.k === 'gap') switchView('health'); else if (b.dataset.k === 'wish') startCastlePractice(ct.wish.storyId); else if (b.dataset.k === 'tanomi') { const s = castleErrandStory(ct); if (s) startCastlePractice(s.id, castleErrandAsked(ct, s)); else castleErrandGo(id); } else if (b.dataset.k === 'yokai') { V.errand = 'yokai'; V.yokai = ''; castleOpenPanel('dogu'); } else if (b.dataset.k === 'ship') { V.tab = 'ship'; castleOpenPanel('minato'); } else if (b.dataset.k === 'aim') castleToPower(id); else if (b.dataset.k === 'gate') { castleClosePanel(true); castlePlaySound('suzu'); if (w) w.view('sando', 2.6); } else if (CASTLE_PLOTS[id]) castleSelectPlot(id); else castleToWork(id); break;
    case 'errand': castleErrandGo(id); break;
    case 'yokai': castleYoPress(id); break;
    case 'tanomi': V.errand = id; castlePlaySound('fumi'); renderCastlePanel(); break;
    case 'mondo': castleMondoGo(id); break;
    case 'dogu': castleDogu(id); break;
    case 'oi': ct.oi = V.tabi = id; castleSave(); castlePlaySound('fumi'); renderCastlePanel(); castleEl('castle-panel').querySelector('.ct-body').scrollTo({ top: 0, behavior: castleStill() ? 'auto' : 'smooth' }); break;
    case 'plot': castleSelectPlot(id); break;
    case 'fushin-tab': V.page = id; V.pick = ''; if (V.panel !== 'fushin') { V.panel = 'fushin'; V.plot = ''; if (w) w.mark(null); } castlePlaySound('fumi'); renderCastlePanel(); break;
    case 'stage': V.stage = Number(id); renderCastlePanel(); break;
    case 'by': if (V.panel === 'fushin' && V.page === 'kinds') V.by = V.by === id ? '' : id; else { V.by = id; V.page = 'kinds'; if (V.panel !== 'fushin') castleOpenPanel('fushin'); } V.pick = ''; renderCastlePanel(); break;
    case 'kind': case 'power': V.pick = V.pick === id ? '' : id; renderCastlePanel(); break;
    case 'flags': castleRaiseFlags(); break;
    case 'flags-off': castleSetFlags(false); castlePlaySound('fumi'); break;
    case 'build': castleBuild(id, b.dataset.type); break;
    case 'fame': castleGoFame(id); castleCaption(CASTLE_MEISHO[id][2], CASTLE_MEISHO[id][3], 4600); break;
    case 'clear': { const r = clearCastlePlot(ct, id); if (r.ok) { castleApply({ animate: true }); renderCastlePanel(); castleSay('更地に戻した　金 +' + castleNum(r.back)); } break; }
    case 'work': { V.pick = V.pick === id ? '' : id; renderCastlePanel(); const q = castleWorkState(ct, id); if (V.pick && w && !q.done) w.view(q.step.view, 2.4); break; }
    case 'do-work': castleDoWork(id); break;
    case 'festival': { const r = holdCastleFestival(ct); if (!r.ok) { castleRefuse(r.why); break; } castleClosePanel(true); castleApply({ animate: true }); if (w) w.view(w.E.night > .35 ? 'hanabi' : 'otemichi', 2.6); castleCelebrate('祭りがはじまった', '次の稽古がすむまで、灯がともる'); break; }
    case 'port': V.tab = 'route'; castlePlaySound('fumi'); castlePickPort(id); break;
    case 'chart': V.chart = id; renderCastleSea(); break;
    case 'sea-tab': V.tab = id; if (id === 'route') castleBestLoad(ct); renderCastleSea(); break;
    case 'load-ship': { const s = ct.ships.find(q => q.id === id); V.load.ship = id; V.load.goods = bestCastleCargo(ct, V.port, CASTLE_SHIPS[s.type].hold); renderCastleSea(); break; }
    case 'load': { const h = CASTLE_SHIPS[ct.ships.find(q => q.id === V.load.ship).type].hold; if (V.load.goods.length >= h) V.load.goods.shift(); V.load.goods.push(id); castlePlaySound('ni'); renderCastleSea(); break; }
    case 'unload': V.load.goods.splice(Number(id), 1); renderCastleSea(); break;
    case 'guard': V.load.guard = id; renderCastleSea(); break;
    case 'sail': castleSail(); break;
    case 'buy-ship': { const r = buyCastleShip(ct, id); if (!r.ok) { castleRefuse(r.why); break; } castlePlaySound('taiko'); castleWell(1150); castleApply({ animate: true }); renderCastleSea(); castleSay(CASTLE_SHIPS[id].ja + '「' + r.ship.name + '」が進水した'); break; }
    case 'pact': { const r = signCastlePact(ct, id); if (!r.ok) { castleRefuse(r.why); break; } castleClosePanel(true); if (w) w.view('suigun', 2.6); castlePlaySound('horagai'); castleWell(2600); castleApply({ animate: true, focus: { x: -560, z: 1500 } }); const [t, sub] = castlePactSaid(CASTLE_CLANS[id], r.level); castleCaption(t, sub + (r.treasure ? '　' + castleTreasureJa(r.treasure) : ''), 5000); break; }
    case 'guest': castleAnswer(id); break;
    case 'to-work': castleToWork(id); break;
    case 'store': V.store = id; renderCastlePanel(); break;
    case 'gift': if ((ct.stock[id] || 0) >= CASTLE_LOT) { ct.stock[id] -= CASTLE_LOT; ct.growth += 8; castlePlaySound('koto'); castleNote(ct, 'market', CASTLE_IMPORTS[id].ja + 'が市で評判になった'); castleClosePanel(true); const r = castleApply({ animate: true, delay: 1.6 }); if (r && r.hub) w.flyTo({ x: r.hub.x, z: r.hub.z, dist: 140, pitch: 16, lift: 5 }, 1.8); castleCaption(CASTLE_IMPORTS[id].ja + 'が市で評判になった', r && r.more > 0 ? '家が' + r.more + '軒、増えた' : ''); } break;
    case 'replay': castleReplay(); break;
    case 'photo': castlePhoto(); break;
    case 'walk': castleDown(); break;
    case 'ezu': castleMapToggle(); break;
    case 'jump': castleMapGo(id, b.dataset.i); break;
    case 'unwalk': castleOffStreet(); break;
    case 'reach': castleAct(); break;
    case 'say': castleTalkStep(id); break;
    case 'kata': castleKataStep(id); break;
    case 'more': { const el = b.previousElementSibling; el.scrollBy({ top: el.clientHeight - 64, behavior: castleStill() ? 'auto' : 'smooth' }); break; }
    case 'view': if (w && w.walk) castleWalkEnd(); if (w) w.view(id, 2.6); castlePop(''); break;
    case 'drift': if (w) w.drift = w.drift ? 0 : 2.4; castlePop(''); break;
    case 'bare': castlePop(''); castleClosePanel(true); V.bare = true; renderCastleHud(); castleSay('Esc で戻る'); break;
    case 'hour': ct.lighting = id; castleSave(); if (w) w.setHour(castleHour(ct)); castlePopFill(); renderCastleHud(); break;
    case 'tune': if (typeof castleNextPlease === 'function') castleNextPlease(); castleShowPiece(); break;
    case 'lang': setCastleLang(id); castlePopFill(); break;
    case 'listen': castleAloud(V.saying || [], '', .2, true).then(secs => { if (!secs && ct.soundOn && V.on) castleSay(isOffline() ? 'オフライン。声は届かない' : '声が届かない。少し待って、もう一度'); }); break;
    case 'sound': ct.soundOn = !ct.soundOn; castleSave(); renderCastleHud(); if (typeof castleSetVolume === 'function') castleSetVolume(ct); castlePopFill(); break;
  }
}
function castleInput(e) {
  const k = e.target.dataset.vol, V = castleView; if (!Object.hasOwn(CASTLE_FADERS, k)) return; const ct = ensureCastleTownState(), was = ct.soundOn; ct[k] = Number(e.target.value); ct.soundOn = true; castleShowVolume(ct, e.target); if (typeof castleSetVolume === 'function') castleSetVolume(ct);
  if (!was) { const el = castleEl('castle-pop-box'), b = el.querySelector('[data-act="sound"]'), n = el.querySelector('[data-act="tune"]'); if (b) b.textContent = '音をとめる'; if (n) n.hidden = false; renderCastleHud(); } clearTimeout(V.volT); V.volT = setTimeout(castleSave, 500);
}
/** let go of a fader: one knock tells how loud it is now, and the keys belong to the town again */
function castleFaderRest(e) { if (!e.target.matches || !e.target.matches('.ct-vol')) return; if (e.type === 'pointerup') e.target.blur(); else if (e.target.dataset.vol !== 'musicVol') castlePlaySound('erabu'); }
function castleKey(e) {
  const V = castleView; if (!V.on || state.view !== 'castle' || e.metaKey || e.ctrlKey || e.altKey) return; const modal = ['cmdk-modal', 'ai-chat-modal', 'data-modal'].some(id => { const m = document.getElementById(id); return m && !m.classList.contains('hidden'); }); if (modal) return; if (V.skip) { if (/^(Escape|Enter| )$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); V.skip(); } return; } if (castleMapKey(e) || castleDoguKey(e) || castleGroundKey(e) || V.panel === 'kyaku' && castlePickKey(e)) return;
  if (e.key === 'Escape') { e.stopPropagation(); if (V.bare) { V.bare = false; renderCastleHud(); } else if (!V.pop && V.world && V.world.walk) castleOffStreet(); else if (V.replay) stopCastleReplay(); else if (V.pop) castlePop(''); else if (V.panel) { castleClosePanel(); renderCastleHud(); } else if (V.flags) castleSetFlags(false); return; } if (/^(input|textarea|select)$/i.test(e.target.tagName)) return; const k = { b: 'fushin', n: 'minato', g: 'kyaku', t: 'dogu', k: 'kura', r: 'emaki' }[e.key.toLowerCase()]; if (k) { e.preventDefault(); castleKeyed(castleEl('castle-menu-' + k)); castleOpenPanel(k); } else if (e.key.toLowerCase() === 'l') { const L = Object.keys(CASTLE_LANGS); setCastleLang(L[(L.indexOf(castleLang()) + 1) % L.length]); castlePop(''); } else if (e.key.toLowerCase() === 'f') { if (V.world && V.world.walk) castleWalkEnd(); else castleDown(); } else if (e.key.toLowerCase() === 'm') { e.preventDefault(); castleMapToggle(); } else if (e.key.toLowerCase() === 'h') { V.bare = !V.bare; renderCastleHud(); } else if (e.key === '/') e.stopPropagation();
}

SB.registerFeature({
  modalId: 'view-castle',
  onUnlock() { try { if (!sessionStorage.getItem('castle-reopen')) return; sessionStorage.removeItem('castle-reopen'); } catch { return; } switchView('castle'); }, // the page has just been loaded again for the sake of the town
  onLockPre() { pauseCastleTownView(); hideCastleReturn(); },
  onLockDomClear() { const V = castleView; V.storyId = ''; if (V.built) { castleEl('castle-goals').innerHTML = ''; castleEl('castle-go-sub').innerHTML = ''; castleEl('castle-guest').innerHTML = ''; castleEl('castle-panel').innerHTML = ''; castleEl('castle-bubble').innerHTML = ''; castleEl('castle-chat').innerHTML = ''; castleEl('castle-chat').hidden = true; for (const k of ['castle-tana', 'castle-saki', 'castle-kage']) { const el = castleEl(k); el.innerHTML = ''; el.hidden = true; delete el.dataset.t; } V.talk = null; if (V.kata) { V.kata = null; castleShizuka(false); castleEl('view-castle').classList.remove('has-kata'); } } const r = document.getElementById('castle-return'); if (r) r.innerHTML = ''; document.querySelectorAll('[data-castle-pull]').forEach(p => { p.hidden = true; p.innerHTML = ''; }); V.saying = null; castleReader.miss.clear(); castleHush(); state.castleTown = null; },
  onDataSynced() { const V = castleView, ct = state.castleTown; if (!ct) return; updateCastleHeaderBadge(); if (!V.on || state.view !== 'castle') return; V.heard = JSON.stringify(ct); if (document.hidden) { V.late = true; return; } castleAway() ? castleApply() : castleArrive(); } // out of sight it waits for castleWake
});
