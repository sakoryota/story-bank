// Module 31: The six powers of a town as the eye sees them: notches on a line of a page, the table of what every facility is good for, the page of the powers, and the figure that stands beside the building pages.
// Every number is counted in js/17 (castlePowerAt, castlePowerParts, castleOpens). Nothing in here has a rule of its own.

const castlePowerTag = (k, tag = 'small') => `<${tag}${CASTLE_POWERS[k].en ? ` data-en="${CASTLE_POWERS[k].en}"` : ''}>${CASTLE_POWERS[k].ja}</${tag}>`;
/** points as notches, one for each. was: the points before a step, so that the new ones stand out */
function castlePts(o, was = null) {
  return `<span class="ct-pts">${Object.entries(CASTLE_POWERS).filter(([k]) => o[k]).map(([k]) => { const n = o[k], w = was ? was[k] || 0 : n; return `<span>${castlePowerTag(k)}<span class="ct-ko" style="--n:${n};--w:${w}"></span><var>${w && w < n ? w + '→' + n : n}</var></span>`; }).join('')}</span>`;
}
/** the way to something: the points there are, out of the points it takes */
function castleAsksHtml(asks) { return asks.length ? `<span class="ct-asks">${asks.map(([k, has, to]) => `<span class="${has < to ? '' : 'is-met'}">${castlePowerTag(k)}<span class="ct-sen" style="--v:${Math.min(1, has / to).toFixed(3)}"></span><var>${Math.min(has, to)} / ${to}</var></span>`).join('')}</span>` : ''; }
/** what a row would add to the town, for the figure to show while a hand is on it */
const castleAdds = (o, was = {}) => `data-adds="${Object.entries(o).map(([k, n]) => k + ':' + (n - (was[k] || 0))).join(' ')}"`;
const castlePlus = (o, was = {}) => Object.keys(CASTLE_POWERS).filter(k => (o[k] || 0) > (was[k] || 0)).map(k => CASTLE_POWERS[k].ja + ' +' + (o[k] - (was[k] || 0))).join('　');
/** what a facility does besides its points: its own gift and the goods it makes, up to a stage or, with from, only what that stage brings. load: tell of the goods too */
function castlePerks(type, lv, from = 1, load = true) {
  const d = CASTLE_BUILDINGS[type], goods = d.goods.slice(from - 1, lv).flat().map(g => CASTLE_GOODS[g].ja); return [...(CASTLE_PERKS[type] || []).filter(([n]) => n >= from && n <= lv).map(([, t]) => t), ...(load && goods.length ? [goods.join('・') + 'を船に積める'] : [])].map(t => `<small>${t}</small>`).join('');
}

// ==================== WHAT EVERY FACILITY IS GOOD FOR ====================
const castleStageKeys = [1, 2, 3];
function castleKindsHead() { const V = castleView; return `<div class="ct-hyo is-head"><span class="ct-dan">${castleStageKeys.map(n => `<button type="button" data-act="stage" data-id="${n}" aria-pressed="${V.stage === n}" aria-label="${CASTLE_KANJI_NUM[n]}の段">${CASTLE_KANJI_NUM[n]}</button>`).join('')}<small>の段</small></span>${Object.entries(CASTLE_POWERS).map(([k, p]) => `<button type="button" data-act="by" data-id="${k}" aria-pressed="${V.by === k}"${p.en ? ` data-en="${p.en}"` : ''}>${p.ja}</button>`).join('')}</div>`; }
function castleKindsHtml(ct, m) {
  const V = castleView, lv = V.stage, K = Object.keys(CASTLE_POWERS), T = Object.entries(CASTLE_BUILDINGS), at = d => V.by && d.power[V.by] ? d.power[V.by][lv - 1] : 0; if (V.by) T.sort((a, b) => at(b[1]) - at(a[1]));
  return `<div class="ct-list">${T.map(([type, d]) => {
    const open = V.pick === type, own = m.count[type] || 0; return `<div class="ct-work${open ? ' is-open' : ''}"><button type="button" class="ct-row ct-hyo${V.by && !at(d) ? ' is-far' : ''}" data-act="kind" data-id="${type}" aria-expanded="${open}"><span><b>${d.ja}</b>${own ? `<small>${own}か所</small>` : ''}${castlePerks(type, lv, 1, false)}</span>${K.map(k => { const n = d.power[k] ? d.power[k][lv - 1] : 0; return n ? `<i class="${V.by === k ? 'is-by' : ''}" style="--n:${n}">${n}</i>` : '<i></i>'; }).join('')}</button>${open ? castleKindHtml(ct, type, m) : ''}</div>`;
  }).join('')}</div>`;
}
/** one facility in full: what it is, what it does besides its points, what it costs, and where it would stand well */
function castleKindHtml(ct, type, m) {
  const d = CASTLE_BUILDINGS[type], fit = Object.values(CASTLE_ZONES).filter(z => z.fit.indexOf(type) >= 0 && z.fit.indexOf(type) < 3).map(z => z.ja), rank = id => castleFits(id, type), spot = castleBarePlots(ct).filter(id => rank(id) >= 0).sort((a, b) => rank(a) - rank(b))[0], by = castleStageKeys.map(n => [n, castlePerks(type, n, n)]).filter(([, t]) => t);
  return `<div class="ct-more"><p>${escapeHtml(d.desc)}</p><dl class="ct-toku">${by.map(([n, t]) => `<dt>${CASTLE_KANJI_NUM[n]}の段</dt><dd>${t}</dd>`).join('')}<dt>値</dt><dd><small>${d.cost.map(c => '金 ' + castleNum(castleCost(ct, c, m))).join('　')}</small></dd>${fit.length ? `<dt>よく合う土地</dt><dd><small>${fit.join('・')}</small></dd>` : ''}</dl>${spot ? `<button type="button" class="ct-line" data-act="plot" data-id="${spot}">空き地「${CASTLE_PLOTS[spot][1]}」へ</button>` : '<p class="ct-note">いまは、建てられる空き地がない。</p>'}</div>`;
}

// ==================== THE SIX POWERS ====================
function castlePowersHtml(ct, m) {
  const V = castleView; return `<div class="ct-katachi">${castleFigureHtml(m.power)}</div><div class="ct-list">${Object.entries(CASTLE_POWERS).map(([k, p]) => {
    const n = m.power[k], open = V.pick === k, L = castleOpens(ct, k, m), next = L.find(q => !q.done && q.to > n), from = m.parts.filter(([, o]) => o[k]), T = Object.entries(CASTLE_BUILDINGS).filter(([, d]) => d.power[k]).sort((a, b) => b[1].power[k][2] - a[1].power[k][2]).slice(0, 4);
    return `<div class="ct-work${open ? ' is-open' : ''}"><button type="button" class="ct-row ct-chikara-row" data-act="power" data-id="${k}" aria-expanded="${open}"><span>${castlePowerTag(k, 'b')}<small><span>${p.of}</span> <u data-raw>${p.sign}${m.does[k]}${p.unit}</u></small></span><strong class="ct-su">${n}</strong>${next ? `<span class="ct-next-to"><span class="ct-sen" style="--v:${(n / next.to).toFixed(3)}"></span><small>「${next.ja}」まで、あと${next.to - n}</small></span>` : ''}</button>${open ? `<div class="ct-more"><dl class="ct-toku"><dt>内訳</dt><dd><small>${from.map(([t, o]) => t + ' ' + o[k]).join('・') || 'まだない'}</small></dd><dt>上がる施設</dt><dd><small>${T.map(([, d]) => d.ja).join('・')}</small></dd>${L.length ? `<dt>ひらく物</dt><dd>${L.map(q => `<small class="${q.done ? 'is-met' : ''}"><span>${q.ja}</span> <u data-raw>${q.to}</u></small>`).join('')}</dd>` : ''}</dl><button type="button" class="ct-line" data-act="by" data-id="${k}">${p.ja}の上がる施設をくらべる</button></div>` : ''}</div>`;
  }).join('')}</div>`;
}

// ==================== THE FIGURE ====================
/* a hexagon with a corner for each power, the first at the top and the rest round by the right. The distance from the middle is the root of the share of a town grown to its end, so that a young town has a shape too */
const CASTLE_CORNERS = [[0, -1], [.866, -.5], [.866, .5], [0, 1], [-.866, .5], [-.866, -.5]], castleSpan = (k, n) => Math.min(1, Math.sqrt(n / CASTLE_POWERS[k].full));
const castleOutline = R => 'M' + CASTLE_CORNERS.map(([x, y], i) => (x * R[i] * 56).toFixed(1) + ' ' + (y * R[i] * 56).toFixed(1)).join('L') + 'Z';
function castleFigureHtml(power) {
  const K = Object.keys(CASTLE_POWERS), R = K.map(k => castleSpan(k, power[k])); return `<svg viewBox="-60 -60 120 120" aria-hidden="true"><path class="ami" d="${[1 / 3, 2 / 3].map(r => castleOutline(Array(6).fill(r))).join('')}M0 -56V56M-48.5 -28L48.5 28M-48.5 28L48.5 -28"/><path class="waku" d="${castleOutline(Array(6).fill(1))}"/><path class="nochi" d=""/><path class="ima" d="${castleOutline(R)}"/><path class="hishi" d="${castleDiamonds(R)}"/></svg>${K.map((k, i) => `<span class="is-${i}" data-k="${k}">${castlePowerTag(k, 'b')}<em>${power[k]}</em></span>`).join('')}`;
}
const castleDiamonds = R => CASTLE_CORNERS.map(([x, y], i) => `M${(x * R[i] * 56).toFixed(1)} ${(y * R[i] * 56 - 2.6).toFixed(1)}l2.6 2.6l-2.6 2.6l-2.6 -2.6Z`).join('');
/** the figure beside the building pages: it moves to the powers of the town as they are now, and numbers rise from the corners that grew */
function castleKatachi() {
  const V = castleView, el = castleEl('castle-chikara'), on = V.panel === 'fushin' || V.panel === 'plot'; el.hidden = !on; if (!on) { V.shape = null; return; } const K = Object.keys(CASTLE_POWERS), to = computeCastleTownMetrics(ensureCastleTownState()).power, from = V.shape; V.adds = '';
  if (!from || castleStill() || K.every(k => from[k] === to[k])) { V.shape = to; el.innerHTML = castleFigureHtml(to); return; }
  const run = V.shapeRun = {}, t0 = performance.now(); V.shape = to; el.innerHTML = castleFigureHtml(from);
  for (const k of K) if (to[k] > from[k]) { const s = el.querySelector(`[data-k="${k}"]`), r = s.getBoundingClientRect(); s.classList.add('is-up'); if (r.width) castleUku('+' + (to[k] - from[k]), r.left + r.width / 2 - 8, r.top - 6); }
  const step = now => { if (V.shapeRun !== run || el.hidden) return; const u = Math.max(0, Math.min(1, (now - t0) / 900)), e = 1 - Math.pow(1 - u, 3), at = {}; for (const k of K) { at[k] = from[k] + (to[k] - from[k]) * e; el.querySelector(`[data-k="${k}"] em`).textContent = Math.round(at[k]); } castleShape(el, at); if (u < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
function castleShape(el, power) { const R = Object.keys(CASTLE_POWERS).map(k => castleSpan(k, power[k])); el.querySelector('.ima').setAttribute('d', castleOutline(R)); el.querySelector('.hishi').setAttribute('d', castleDiamonds(R)); }
/** a hand on something that can be built: the figure shows the town as it would be */
function castleForesee(b) {
  const V = castleView, el = castleEl('castle-chikara'), adds = b ? b.dataset.adds : ''; if (el.hidden || !V.shape || V.adds === adds) return; V.adds = adds; const o = Object.fromEntries(adds.split(' ').filter(Boolean).map(s => s.split(':')).map(([k, n]) => [k, Number(n)]));
  for (const k of Object.keys(CASTLE_POWERS)) { const s = el.querySelector(`[data-k="${k}"]`); if (!s) return; s.classList.toggle('is-up', o[k] > 0); s.querySelector('em').textContent = o[k] > 0 ? V.shape[k] + '→' + (V.shape[k] + o[k]) : V.shape[k]; }
  el.querySelector('.nochi').setAttribute('d', adds ? castleOutline(Object.keys(CASTLE_POWERS).map(k => castleSpan(k, V.shape[k] + (o[k] || 0)))) : '');
}
