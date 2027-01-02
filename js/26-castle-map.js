// Module 26: The map of the castle town. js/castle/sheet.js draws the sheet from the town itself; this file writes the names on it, lists where one can go,
// and puts you there the moment you press. A small piece of the same sheet stays in the corner while you are on foot.

/** names written straight onto the sheet: [name, x, z, hand, where one is set down, whether it is there yet] */
const CASTLE_MAP_NAMES = [
  ['天守', 26, 34, 'ward', 'shiro'], ['二の丸', 0, 128, 'ward', [36, 122], ct => ct.ninomaruLevel > 0], ['三の丸', 30, 236, 'ward', [36, 216], ct => ct.sannomaruLevel > 0], ['大手通', 20, 574, 'road', 'ote'],
  ['湊', 70, 900, 'water', 'minato'], ['出島', 45, 1036, 'water', 'dejima', ct => ct.harborLevel > 1], ['大川', 588, 96, 'water', 'kawa'], ['湖', -1040, -330, 'water', 'mizuumi'], ['海', 330, 1230, 'water', ''],
  ['東の里', 1030, 40, 'land', 'sato'], ['西の里', -1010, 560, 'land', [-1000, 446]], ['山ぎわ', 26, -560, 'land', 'tera', ct => !ct.yashiroLevel], ['門前町', 22, -560, 'land', [22.4, -508, 0], ct => ct.yashiroLevel > 0], ['鳥居の道', -34, -776, 'land', 'sando', ct => ct.yashiroLevel > 0], ['語りの社', -160, -1046, 'land', 'yashiro', ct => ct.yashiroLevel > 0], ['渚の社', -720, 816, 'land', 'nagisa', ct => ct.umiLevel > 0], ['大塔', -506, -398, 'land', 'daito', ct => ct.daitoLevel > 0], ['水軍の島', -560, 1584, 'land', [-560, 1500], ct => computeCastleTownMetrics(ct).navy > 0]
];
/** The seven round the town, all at once: who is next, who is still to come, and where a small shrine stands now. The great one lies beyond the upper edge of the sheet, so its name stands at that edge, and so do those who wait further up than the sheet goes */
function castleMapYokai(w, ct, add) {
  const now = castleYoNow(ct), top = w.sheet.size.z0, K = Object.keys(CASTLE_YOKAI), [ox, oz] = CASTLE_YOKAI.mikoshi.walk, up = k => { const [x, z] = CASTLE_YOKAI[k].walk; return Math.hypot(x - ox, z - oz) < 200; }; if (!now || !up(now)) add(ox, top, 'is-land is-oku', castleMapLabel('言霊の宮'), 7, { to: 'okumiya', label: '言霊の宮' });
  for (const [i, k] of K.entries()) {
    const [x, z] = CASTLE_YOKAI[k].walk, name = castleYoName(k); if (k === now) { add(x, z, 'is-yo', castleMapLabel(name), 9, { to: 'yokai', label: name, pin: true }); continue; } if (up(k)) continue; if (castleYoLeft(ct, k)) { add(x, Math.max(z, top + 16), 'is-kage', castleMapLabel('妖'), 8, { to: 'yokai:' + k, label: name }); continue; }
    const q = w.hokora(i), a = q ? (q.yaw - 22) * Math.PI / 180 : 0; if (q) add(q.x, q.z, 'is-hokora', castleMapLabel('祠'), 6.5, { to: [q.x + Math.sin(a) * 6, q.z + Math.cos(a) * 6, q.yaw], label: name + 'の祠' });
  }
}
const castleMapSea = (w, x, z) => z > 780 && w.town.works.floor(x, z) < -.55;

// ==================== BEING THERE ====================
/** let go of whatever one is in the middle of: a play, a talk, a room, a boat. A horse comes along */
function castleLetGo() { const V = castleView, w = V.world; if (!w || !w.walk) return; if (w.play) w.curtain(); if (V.talk) castleTalkEnd(); if (w.room) { w.rooms.shut(); castleRoomTone(true); } if (w.walk.boat) w.sail.leave(w.walk, true); }
/** a blink of the eyes, and you are standing there. to: a named place, a plot or [x, z, yaw] */
async function castleJump(to, { name: as = '', dark = null, kago = false } = {}) {
  const V = castleView, w = V.world, f = castleEl('castle-fade'); if (!w || V.fading || V.replay) return false; V.fading = true; V.seek = null; f.classList.add('is-on'); const at0 = Array.isArray(to) ? to : null; if (at0 && castleMapSea(w, at0[0], at0[1])) kago = false; castlePlaySound(kago ? 'kago' : 'tobu'); const name = as || castleNameOf(to); castleName(name, true); await castleWait(kago ? 2700 : 230); let ok = false;
  try {
    castleMapClose(true); castleLetGo(); const at = Array.isArray(to) ? to : null, sea = at && castleMapSea(w, at[0], at[1]);
    if (sea) { ok = castleWalk('minato'); if (ok) { w.walk.dismount(); w.sail.put(at[0], at[1]); w.sail.board(w.walk); w.walk.yaw = w.walk.gy; } } else { ok = castleWalk(at ? [at[0], at[1]] : to, at ? at[2] : undefined); }
    if (ok) { w.mix = null; (V.named ||= {})[name] = performance.now(); if (dark) dark(); castleHop(); } w.poke(4);
  } catch (e) { console.warn('castle jump:', e); } await castleWait(190); f.classList.remove('is-on'); V.fading = false; castleNameOpen(w); if (w.touch) w.touch.now = null; V.metAt = performance.now() + 4000; if (ok && kago) { V.deed = (V.deed || 0) + 1; const L = castleLines('deed.kago'); castleCaption(L[V.deed % L.length], '', 5600, 'low'); } return ok;
}
/** what a place one is about to be put down at is called */
function castleNameOf(to) {
  const w = castleView.world, ct = ensureCastleTownState(), q = typeof to === 'string' && CASTLE_WALKS.find(v => v[0] === to); if (q) return q[1]; if (typeof to === 'string') { const c = ct.plots[to] ? w.plotCentre(to) : null; return c ? castleWhere(c[0], c[2], ct) : ''; }
  const [x, z, , it] = to; if (it) { const h = castleHouse(it.k, w.tradeOf(it)); return h.name ? h.name + '　' + h.kind : h.kind; } return castleMapSea(w, x, z) ? '海の上' : castleWhere(x, z, ct);
}
/** where a place on the sheet would put you: in front of the door for a house, on the spot otherwise */
function castleMapAim(x, z) { const w = castleView.world, it = w.touch.doorAt(x, z); if (!it) return [...w.dry(x, z), 0]; const q = w.touch.doorOf(it, x, z), a = it.rot || 0; return [q.x + Math.sin(a) * 1.5, q.z + Math.cos(a) * 1.5, a * 180 / Math.PI, it]; }
/** go down from the sky: to what is being looked at when that is close, otherwise to the main street, and there as well when nobody could stand where one looks */
function castleDown() { const V = castleView, w = V.world; return castleWalk(V.plot || (w && w.aim.dist < 330 && !(V.tour && V.tour === V.scene) /* the town itself leads the eye about, to a ship that comes in or a new house: nobody has chosen that place */ ? 'here' : 'ote'), undefined, true) || castleWalk('ote'); }

// ==================== THE SHEET ====================
function castleMapToggle() { if (castleView.map && castleView.map.on) castleMapClose(); else castleMapOpen(); }
function castleMapOpen() {
  const V = castleView, w = V.world; if (!w || V.fading || V.replay || castleEl('view-castle').classList.contains('is-story')) return; castlePop(''); castleClosePanel(true); if (V.talk) castleTalkEnd(); const ct = ensureCastleTownState(); if (!castleOwed(ct) && ct.seen && ct.seen.growth !== ct.growth) castleApply();
  const M = V.map ||= { on: false, x: 0, z: 0, k: .5, marks: [], P: new Map() }, el = castleEl('castle-ezu'); if (!M.cv) castleMapWire(M, el); M.on = true; M.drag = null; M.P.clear(); M.aim = null; el.hidden = false; castleEl('view-castle').classList.add('has-map'); w.stop(); castleHush(); castleMapSize(M); castleMapFit(M); castleMapFill(M); castleMapDraw(); castleMapTitle(); castlePlaySound('kami'); castleEl('castle-ezu-box').focus({ preventScroll: true });
}
/** the day in the corner of the sheet and the letters round the needle, in the language that is on */
function castleMapTitle() { const c = castleCalendar(ensureCastleTownState()), d = castleEl('castle-ezu-day'), en = castleLang() === 'en'; d.dataset.en = castleEn(CASTLE_SEASONS[c.season]) + ', Year ' + c.year; d.textContent = castleYearJa(c.year) + '　' + c.month; for (const t of castleEl('castle-ezu').querySelectorAll('.ez-rose text')) t.textContent = en ? castleEn(t.dataset.ja) : t.dataset.ja; const p = castleEl('castle-ezu').querySelector('.ez-side .ct-ph p'); if (p) p.textContent = castleView.kago ? '「へい、どちらまで」' : '押した場所へ、ひと飛び'; }
function castleMapClose(quiet) { const V = castleView, M = V.map; if (!M || !M.on) return; M.on = false; V.kago = false; cancelAnimationFrame(M.raf); M.raf = 0; castleEl('castle-ezu').hidden = true; castleEl('castle-ezu-marks').innerHTML = ''; M.marks = []; castleEl('view-castle').classList.remove('has-map'); if (V.world && V.on) { V.world.start(); V.world.poke(3); V.world.canvas.focus({ preventScroll: true }); } if (!quiet) castlePlaySound('fumi'); }
function castleMapSize(M) { const b = castleEl('castle-ezu-box'), d = Math.min(2, window.devicePixelRatio || 1), w = Math.max(80, b.clientWidth), h = Math.max(80, b.clientHeight); M.w = w; M.h = h; M.d = d; if (M.cv.width !== Math.round(w * d) || M.cv.height !== Math.round(h * d)) { M.cv.width = Math.round(w * d); M.cv.height = Math.round(h * d); } const S = castleView.world.sheet.size; M.min = Math.max(w / (S.x1 - S.x0), h / (S.z1 - S.z0)); M.max = 3.4; }
/** the whole of what has been built, and a little of what has not */
function castleMapFit(M) {
  const w = castleView.world; let a = -330, b = 380, c = -90, d = 900; for (const i of w.town.items.values()) if (/^(m|b|t|ungreat|grgreat)/.test(i.k) || i.plot) { if (i.z > 1040 || Math.abs(i.x) > 760) continue; a = Math.min(a, i.x); b = Math.max(b, i.x); c = Math.min(c, i.z); d = Math.max(d, i.z); }
  M.k = M.tk = Math.max(M.min, Math.min(1.1, Math.min(M.w / (b - a + 150), M.h / (d - c + 130)))); M.x = (a + b) / 2; M.z = (c + d) / 2; castleMapClamp(M);
}
function castleMapClamp(M) { const S = castleView.world.sheet.size, u = M.w / 2 / M.k, v = M.h / 2 / M.k, f = (t, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, t)); M.x = f(M.x, S.x0 + u, S.x1 - u); M.z = f(M.z, S.z0 + v, S.z1 - v); }
const castleMapAt = (M, px, py) => [M.x + (px - M.w / 2) / M.k, M.z + (py - M.h / 2) / M.k];
function castleMapDraw() { const M = castleView.map; if (M && M.on && !M.raf) M.raf = requestAnimationFrame(castleMapFrame); }
function castleMapFrame(t) {
  const M = castleView.map, w = castleView.world; M.raf = 0; if (!M.on || !w) return; const dt = Math.min(.05, (t - (M.t || t)) / 1000) || .016; M.t = t; let more = false;
  if (Math.abs(Math.log(M.tk / M.k)) > .002) { const e = 1 - Math.exp(-dt * 15), [px, py, wx, wz] = M.pin; M.k *= Math.pow(M.tk / M.k, e); M.x = wx - (px - M.w / 2) / M.k; M.z = wz - (py - M.h / 2) / M.k; more = true; } else M.k = M.tk; castleMapClamp(M);
  w.sheet.draw(M.cv.getContext('2d'), { x: M.x, z: M.z, k: M.k * M.d, w: M.cv.width, h: M.cv.height, dpr: M.d }); castleMapLay(M); if (more) castleMapDraw(); else M.t = 0;
}
function castleMapZoom(M, f, px = M.w / 2, py = M.h / 2) { M.tk = Math.max(M.min, Math.min(M.max, M.tk * f)); const [wx, wz] = castleMapAt(M, px, py); M.pin = [px, py, wx, wz]; castleMapDraw(); }

// ==================== NAMES ====================
/** a name as it is written on the sheet: upright in Japanese, lying down in English, or both */
function castleMapLabel(ja, sub = '') { const L = castleLang(), t = s => (L === 'en' ? '' : `<b>${escapeHtml(s)}</b>`) + (L === 'ja' ? '' : `<i lang="en">${escapeHtml(castleEn(s) || s)}</i>`); return t(ja) + (sub ? `<small>${escapeHtml(L === 'en' ? castleEn(sub) || sub : sub)}</small>` : ''); }
function castleMapFill(M) {
  const V = castleView, w = V.world, ct = ensureCastleTownState(), box = castleEl('castle-ezu-marks'), s = w.walk, F = Object.values(castleMeisho(ct)), out = [], add = (x, z, cls, html, pri, o = {}) => out.push({ x, z, cls, html, pri, ...o });
  for (const [t, x, z, hand, to, there] of CASTLE_MAP_NAMES) if (!there || there(ct)) add(x, z, 'is-' + hand, castleMapLabel(t), hand === 'ward' || hand === 'road' ? 6 : 5, { to: to || null, label: t });
  for (const p of w.town.now.plots) { const b = ct.plots[p.id]; if (!b) continue; const fame = F.find(m => m.ids.includes(p.id)), d = CASTLE_BUILDINGS[b.type]; add(p.x, p.z, 'is-plot' + (/^(tera|jinja)$/.test(b.type) ? ' is-tera' : '') + (fame ? ' is-fame' : ''), castleMapLabel(d.ja), 1 + b.level * .3 + (fame ? 1 : 0), { to: p.id, type: b.type, label: d.names[b.level - 1] }); }
  castleMapYokai(w, ct, add);
  const a = ct.asked, h = w.touch.own; if (a) { const it = a.k ? w.town.items.get(a.k) : null, [x, z] = it ? [it.x, it.z] : [a.x, a.z]; add(x, z, 'is-ask', castleMapLabel(a.name), 9, { to: 'asked', label: a.name }); }
  { const g = castleErrandPlace(); if (g && !(a && a.id === '@' + g.who)) add(g.x, g.z, 'is-ask', castleMapLabel(g.name), 9, { to: 'errand', label: g.name }); }
  { const g = castleMapCaller(ct); if (g) add(g.x, g.z, 'is-ask', castleMapLabel(g.who), 9, { to: 'kyaku', label: g.who }); }
  if (h && !h.on && !h.away && ct.horse) add(h.x, h.z, 'is-horse', castleMapLabel('馬'), 7, { to: [h.x + 1.5, h.z + 1.5], label: ct.horse.name }); if (w.sail.ship && !(s && s.boat)) add(w.sail.ship.x + 30, w.sail.ship.z + 14, 'is-boat', castleMapLabel('舟'), 7, { to: 'boat', label: '舟でこぎだす' });
  const me = s || w.c; add(me.x, me.z, s ? 'is-me' : 'is-eye', `<svg viewBox="-30 -30 60 60" aria-hidden="true" style="transform:rotate(${-(s ? s.yaw : w.c.yaw)}deg)"><path class="fan" d="M0 0L-15 -25A29 29 0 0 1 15 -25Z"/><path class="ya" d="M0 -15L10 11L0 5.5L-10 11Z"/></svg>`, 99, { free: true });
  box.innerHTML = out.map((m, i) => m.free ? `<span class="ez-m ${m.cls}" data-i="${i}">${m.html}</span>` : `<button type="button" class="ez-m ${m.cls}" data-act="jump" data-i="${i}" data-raw aria-label="${escapeHtml(castleLang() === 'en' ? castleEn(m.label) || m.label : m.label)}"${m.to ? '' : ' disabled'}>${m.html}</button>`).join('');
  M.marks = out.map((m, i) => { const el = box.children[i]; return { ...m, el, w: el.offsetWidth, h: el.offsetHeight }; }).sort((p, q) => q.pri - p.pri); castleMapList(M, ct);
}
/** the visitor who waits somewhere in the town, unless he has asked for a story already and is marked for that */
function castleMapCaller(ct) { const id = castleCallersId(ct), a = ct.asked; if (!id || a && a.id === 'v' + id) return null; const C = castleCallersAt(castleView.world, id); return { x: C.x, z: C.z, who: CASTLE_VISITORS[id].who, mine: !ct.visitor }; }
/** where a name may stand when its own place is taken: a little up, down, right or left, in parts of its own size */
const CASTLE_MAP_ASIDE = [[0, 0], [0, -.55], [0, .55], [.62, 0], [-.62, 0], [0, -1.04], [0, 1.04]];
/** put the names where they belong, clear of one another and of your own mark. One that finds no room, or would be cut by the edge or lie under the title or the needle, waits until the sheet is larger or drawn aside */
function castleMapLay(M) {
  const k = M.k, ox = M.w / 2 - M.x * k, oy = M.h / 2 - M.z * k, C = castleEl('castle-ezu-marks'); C.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
  if (M.laid !== k || M.laidFor !== M.marks) {
    M.laid = k; M.laidFor = M.marks; const B = castleEl('castle-ezu-box').getBoundingClientRect(); M.still = [...castleEl('castle-ezu').querySelectorAll('.ez-title > *, .ez-rose')].map(e => e.getBoundingClientRect()).filter(q => q.width).map(q => [q.left - B.left, q.top - B.top, q.right - B.left, q.bottom - B.top]); const T = [], top = castleView.world.sheet.size.z0 * k + 8; for (const m of M.marks) { const X = m.x * k, Y = m.pin ? m.z * k : Math.max(m.z * k, top + m.h / 2), f = m.cls === 'is-ward' ? 6 : 2, w = m.w / 2 + f, h = m.h / 2 + f; let at = m.free || m.pri >= 9 ? [X, Y] : null; if (!at) for (const [u, v] of CASTLE_MAP_ASIDE) { const x = X + u * m.w, y = Y + v * m.h; if (T.some(q => q[0] < x + w && q[2] > x - w && q[1] < y + h && q[3] > y - h)) continue; at = [x, y]; break; }
      m.at = at; if (at) T.push(m.free ? [X - 13, Y - 16, X + 13, Y + 12] : [at[0] - w, at[1] - h, at[0] + w, at[1] + h]); m.el.classList.toggle('is-out', !at); const [x, y] = at || [X, Y]; m.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; }
  }
  const wide = M.w > 760, size = m => [m.at[0] + ox, m.at[1] + oy, m.w / 2 + 3, m.h / 2 + 3], seen = M.still.map(q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, (q[2] - q[0]) / 2, (q[3] - q[1]) / 2]);
  for (const m of M.marks) if (m.at && !m.pin) { const [x, y, w, h] = size(m); if (m.free) { seen.push([x, y - 2, 13, 14, m]); continue; } m.off = x < w || x > M.w - w - (wide ? 46 : 0) || y < h || y > M.h - h || M.still.some(q => q[0] < x + w && q[2] > x - w && q[1] < y + h && q[3] > y - h); if (!m.off) seen.push([x, y, w - 3, h - 3, m]); }
  const pins = M.marks.filter(m => m.at && m.pin).map(m => [m, size(m)]), here = ([, [x, y, w, h]]) => x > w && x < M.w - w && y > h && y < M.h - h; for (const [m, s] of pins.sort((a, b) => here(b) - here(a))) castleMapRim(M, m, s, seen, ox, oy);
  for (const m of M.marks) if (m.off !== undefined && m.off !== m.cut) { m.cut = m.off; m.el.classList.toggle('is-cut', m.off); }
}
/** One that is sought is never out of sight: when it lies beyond the edge it waits at the rim, in the nearest place where no name stands, and points to where it is. On a small screen there may be no such place: then it stands where it is least in the way, and the name under it gives way */
function castleMapRim(M, m, [x, y, w, h], seen, ox, oy) {
  const [l, r] = M.w > 760 ? [76, 56] : [14, 14], in_ = (X, Y) => [Math.max(w + l, Math.min(M.w - w - r, X)), Math.max(h + 16, Math.min(M.h - h - 16, Y))], A = in_(x, y), far = Math.hypot(x - A[0], y - A[1]) > 1, under = q => seen.filter(s => Math.abs(s[0] - q[0]) < s[2] + w && Math.abs(s[1] - q[1]) < s[3] + h); let at = A, least = Infinity;
  if (far) look: for (let d = 0; d < 300; d += 6) for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const q = [A[0] + u * d, A[1] + v * d], k = in_(...q); if (k[0] !== q[0] || k[1] !== q[1]) continue; const U = under(q), cost = U.reduce((n, s) => n + (!s[4] || s[4].pin ? 999 : s[4].free ? 90 : 120 + 30 * (s[4].pri || 0)), d); if (cost < least) { least = cost; at = q; } if (!U.length) break look; }
  for (const s of under(at)) if (s[4] && !s[4].free && !s[4].pin) s[4].off = true; seen.push([at[0], at[1], w, h, m]);
  const dx = x - at[0], dy = y - at[1], L = m.el.style; L.transform = `translate(${(at[0] - ox).toFixed(1)}px, ${(at[1] - oy).toFixed(1)}px) translate(-50%, -50%)`; m.el.classList.toggle('is-far', far);
  if (far) { L.setProperty('--a', (Math.atan2(dx, -dy) * 180 / Math.PI).toFixed(1) + 'deg'); L.setProperty('--r', (Math.abs(dy) * m.w > Math.abs(dx) * m.h ? m.h / 2 + 9 : m.w / 2 + 9).toFixed(1) + 'px'); }
}

// ==================== WHERE TO ====================
function castleMapList(M, ct) {
  const V = castleView, a = ct.asked, own = {}; for (const [id, b] of Object.entries(ct.plots)) if (castlePlotOpen(id, ct) && CASTLE_BUILDINGS[b.type]) (own[b.type] ||= []).push([id, b.level]); const b = (id, t, extra = '', sub = '') => `<button type="button" data-act="jump" data-id="${id}" ${extra}><b>${escapeHtml(t)}</b>${sub ? `<small>${escapeHtml(sub)}</small>` : ''}</button>`;
  castleEl('castle-ezu-list').innerHTML = (a ? `<section class="ez-ask">${b('asked', a.name + 'が待っている', '', '約束した話を、聞かせにいく')}</section>` : '') + (() => { const g = castleErrandPlace(); return g && !(a && a.id === '@' + g.who) ? `<section class="ez-ask">${b('errand', g.name + (g.done ? 'から受けとる' : 'に会いに行く'), '', castleShinaJa(g))}</section>` : ''; })() + (() => { const g = castleMapCaller(ct); return g ? `<section class="ez-ask">${b('kyaku', g.who + 'のもとへ行く', '', g.mine ? '約束した話を、聞かせにいく' : '客人')}</section>` : ''; })() + (castleYoNow(ct) ? `<section class="ez-ask is-yo">${b('yokai', castleYoName(castleYoNow(ct)) + 'を鎮めに行く', '', ct.met.oku ? 'お告げは「' + castleLines('rei.' + castleYoWord(ct, castleYoNow(ct)))[0] + '」' : '山奥の宮で、お告げを聞く')}</section>` : '') + `<section><h3>名所</h3><div class="ez-grid">${CASTLE_WALKS.filter(([v]) => castleThere(ct, v)).map(([v, t]) => b(v, t)).join('')}${b('boat', '舟でこぎだす')}${V.world.walk ? '' : b('here', 'いまの眺め')}</div></section>` + (Object.keys(own).length ? `<section><h3>店と屋敷</h3><div class="ez-grid">${Object.keys(CASTLE_BUILDINGS).filter(t => own[t]).map(t => { const L = own[t].sort((p, q) => q[1] - p[1]); return b('type:' + t, CASTLE_BUILDINGS[t].ja, `data-type="${t}"`, L.length > 1 ? L.length + 'か所' : ''); }).join('')}</div></section>` : ''); castleMoreSoon();
}
/** a button on the map or in its list was pressed */
function castleMapGo(id, i) {
  const V = castleView, w = V.world, M = V.map, ct = ensureCastleTownState(), m = i !== undefined ? castleView.map.marks.find(q => q.el.dataset.i === String(i)) : null, to = m ? m.to : id, kago = V.kago; if (!to || !M) return;
  if (to === 'asked') { castleMapClose(true); castleJumpToThem(); return; } if (to === 'errand') { castleMapClose(true); castleErrandGo(); return; } if (to === 'kyaku') { castleCallersGo(); return; } if (to === 'yokai') { castleMapClose(true); castleYoGo(); return; } if (typeof to === 'string' && to.startsWith('yokai:')) { castleMapClose(true); castleView.errand = 'yokai'; castleView.yokai = to.slice(6); castleOpenPanel('dogu'); return; } if (to === 'okumiya') { castleMapClose(true); castleOkuGo(); return; } if (to === 'boat') { const q = w.sail.ship; castleJump([q.x, Math.max(q.z + 34, 900)]); return; }
  if (typeof to === 'string' && to.startsWith('type:')) { const t = to.slice(5), s = w.walk || { x: 1e9, z: 1e9 }, L = w.town.now.plots.filter(p => p.type === t).sort((p, q) => q.lv - p.lv), n = (M.turn ||= {})[t] || 0, near = L.filter(p => Math.hypot(p.x - s.x, p.z - s.z) > 90), p = (near.length ? near : L)[n % (near.length || L.length)]; M.turn[t] = n + 1; if (p) castleJump(p.id, { kago }); return; } castleJump(to, { kago });
}
/** back to whoever is waiting for a story, without having told it yet */
async function castleJumpToThem() { const V = castleView, w = V.world, a = ensureCastleTownState().asked, it = a && a.k ? w.town.items.get(a.k) : null; if (!a) return; if (a.id === 'v' + castleCallersId(ensureCastleTownState())) { castleCallersGo(); return; } if (!await castleJump(it ? castleMapAim(it.x, it.z) : [a.x, a.z, a.yaw])) return; if (it) { const u = a.u; await castleThrough(() => { w.enter(it, { u, top: Boolean(a.top) }); castleRoomTone(); }, 'to'); } else castleSummon(a); }
/** what lies under the pointer, in a few words */
function castleMapTip(M, px, py) {
  const V = castleView, w = V.world, T = castleEl('castle-ezu-tip'), [x, z] = castleMapAt(M, px, py), ct = ensureCastleTownState(); let a = '', b = ''; if (castleMapSea(w, x, z)) { a = '海'; b = '舟で、ここへ'; } else { const it = M.k > .8 ? w.touch.doorAt(x, z) : null, h = it && w.L.man.models[it.m] ? castleHouse(it.k, w.tradeOf(it)) : null; if (h) { a = h.name || h.kind; b = h.name ? h.kind : ''; } else { a = castleWhere(x, z, ct) || '城下'; b = 'ここへ行く'; } }
  T.innerHTML = `<b>${escapeHtml(a)}</b>${b ? `<small>${escapeHtml(b)}</small>` : ''}`; T.hidden = false; const right = px > M.w - 210; T.style.transform = `translate(${px + (right ? -16 : 18)}px, ${py + 16}px)${right ? ' translateX(-100%)' : ''}`;
}
function castleMapWire(M, el) {
  const box = castleEl('castle-ezu-box'), tip = castleEl('castle-ezu-tip'), P = M.P, pos = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; M.cv = box.querySelector('canvas'); let pinch = null;
  box.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('.ct-x')) return; P.set(e.pointerId, pos(e)); M.moved = 0; M.press = e.target.closest('[data-act]'); pinch = null; tip.hidden = true; });
  box.addEventListener('pointermove', e => { const q = pos(e), o = P.get(e.pointerId); if (!o) { if (e.pointerType === 'mouse') { if (e.target.closest('.ez-m:not(.is-me):not(.is-eye)')) { const m = M.marks.find(v => v.el === e.target.closest('.ez-m')); castleMapTip(M, ...q); if (m) tip.innerHTML = `<b>${escapeHtml(m.label)}</b>${m.to ? '<small>ここへ行く</small>' : ''}`; } else castleMapTip(M, ...q); } return; }
    const dx = q[0] - o[0], dy = q[1] - o[1]; M.moved += Math.abs(dx) + Math.abs(dy); P.set(e.pointerId, q); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pinch) { M.x -= (c[0] - pinch.c[0]) / M.k; M.z -= (c[1] - pinch.c[1]) / M.k; const [wx, wz] = castleMapAt(M, ...c); M.k = M.tk = Math.max(M.min, Math.min(M.max, M.k * d / pinch.d)); M.x = wx - (c[0] - M.w / 2) / M.k; M.z = wz - (c[1] - M.h / 2) / M.k; } pinch = { d, c }; castleMapDraw(); return; } if (M.moved > 5) { if (!box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId); box.classList.add('is-drag'); M.tk = M.k; M.x -= dx / M.k; M.z -= dy / M.k; castleMapDraw(); } });
  const up = e => { if (!P.has(e.pointerId)) return; const q = pos(e); P.delete(e.pointerId); pinch = null; box.classList.remove('is-drag'); if (P.size || M.moved > 5 || e.type !== 'pointerup' || M.press) return; const [x, z] = castleMapAt(M, ...q), r = castleEl('castle-ezu-ping'); r.style.transform = `translate(${q[0]}px, ${q[1]}px)`; r.classList.remove('is-on'); void r.offsetWidth; r.classList.add('is-on'); castleJump(castleMapSea(castleView.world, x, z) ? [x, z] : castleMapAim(x, z), { kago: castleView.kago }); };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); box.addEventListener('pointerleave', () => { tip.hidden = true; }); box.addEventListener('click', e => { if (M.moved > 5) { e.stopPropagation(); e.preventDefault(); } }, true);
  box.addEventListener('wheel', e => { e.preventDefault(); const u = e.deltaMode ? 24 : 1; castleMapZoom(M, Math.exp(-Math.max(-160, Math.min(160, e.deltaY * u)) * (e.ctrlKey ? .010 : .0024)), ...pos(e)); }, { passive: false });
  const lit = t => M.marks.forEach(m => m.el.classList.toggle('is-lit', Boolean(t) && m.type === t)), L = castleEl('castle-ezu-list'); L.addEventListener('pointerover', e => { const q = e.target.closest('[data-type]'); lit(q && q.dataset.type); }); L.addEventListener('pointerleave', () => lit('')); addEventListener('resize', () => { if (M.on) { castleMapSize(M); M.tk = M.k = Math.max(M.min, M.k); castleMapClamp(M); castleMapDraw(); } });
}
/** true when a key was meant for the open map */
function castleMapKey(e) {
  const M = castleView.map, k = e.key.toLowerCase(); if (!M || !M.on) return false; if (k === 'escape' || k === 'm' || k === 'tab' && castleView.world.walk && (!e.target.closest || !e.target.closest('button'))) { e.preventDefault(); e.stopPropagation(); castleMapClose(); return true; } if (k === '+' || k === ';' || k === '=') castleMapZoom(M, 1.35); else if (k === '-') castleMapZoom(M, 1 / 1.35); else if (k.startsWith('arrow')) { const s = 90 / M.k; M.x += k === 'arrowleft' ? -s : k === 'arrowright' ? s : 0; M.z += k === 'arrowup' ? -s : k === 'arrowdown' ? s : 0; e.preventDefault(); castleMapDraw(); } else if (k === 'l') return false; return k !== 'tab' && k !== 'enter' && k !== ' ';
}

// ==================== THE CORNER ====================
/** a piece of the sheet under one's feet, north up; the paper slides, it is not drawn again until its edge comes near */
function castleMini(w) {
  const V = castleView, s = w.walk, el = castleEl('castle-mini'), N = V.mini ||= { cv: el.querySelector('canvas'), slide: el.querySelector('.cm-slide'), me: el.querySelector('.cm-me'), k: 0 }, k = s.boat ? .17 : s.horse ? .30 : .44, W = el.clientWidth, H = el.clientHeight, d = Math.min(2, window.devicePixelRatio || 1), off = s.z < w.sheet.size.z0; if (!W) return; el.classList.toggle('is-off', off); if (off) return; /* the mountains behind are on no map */
  const X = w.inner ? w.inner.x : s.x, Z = w.inner ? w.inner.z : s.z, far = !N.k || N.k !== k || N.now !== w.town.now && !w.chores || N.w !== W || Math.abs(X - N.x) * k > W * .62 || Math.abs(Z - N.z) * k > H * .62; if (far) { const cw = Math.round(W * 2.3), ch = Math.round(H * 2.3); N.cv.width = cw * d; N.cv.height = ch * d; N.cv.style.width = cw + 'px'; N.cv.style.height = ch + 'px'; Object.assign(N, { x: X, z: Z, k, w: W, cw, ch, now: w.town.now }); w.sheet.draw(N.cv.getContext('2d'), { x: X, z: Z, k: k * d, w: N.cv.width, h: N.cv.height, dpr: d, plain: true }); }
  N.slide.style.transform = `translate(${(W / 2 - N.cw / 2 - (X - N.x) * k).toFixed(1)}px, ${(H / 2 - N.ch / 2 - (Z - N.z) * k).toFixed(1)}px)`; N.me.style.transform = `rotate(${(-s.yaw).toFixed(1)}deg)`;
  if (performance.now() > (N.at || 0)) { N.at = performance.now() + 400; el.classList.toggle('is-yoru', w.E.night > .5); const ct = ensureCastleTownState(), a = ct.asked, it = a && a.k ? w.town.items.get(a.k) : null, h = w.touch.own, pin = (q, x, z) => { q.hidden = false; const u = (x - X) * k, v = (z - Z) * k, r = Math.min(1, (W / 2 - 34) / Math.max(1, Math.abs(u)), (H / 2 - 30) / Math.max(1, Math.abs(v))); q.style.transform = `translate(${(W / 2 + u * r).toFixed(1)}px, ${(H / 2 + v * r).toFixed(1)}px)`; q.classList.toggle('is-far', r < 1); }, [A, B, C] = [el.querySelector('.cm-ask'), el.querySelector('.cm-horse'), el.querySelector('.cm-kyaku')], c = V.callers && V.callers.id === castleCallersId(ct) && !(a && a.id === 'v' + V.callers.id) ? V.callers : null; if (c) pin(C, c.x, c.z); else C.hidden = true; const g = a ? null : castleErrandPlace(); if (a) pin(A, it ? it.x : a.x, it ? it.z : a.z); else if (g) pin(A, g.x, g.z); else A.hidden = true; if (h && !h.on && !h.away && !w.inner) pin(B, h.x, h.z); else B.hidden = true; }
}
