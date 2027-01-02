// How long the town keeps growing. Run it after changing a price, a power or what a practice pays:
//   node tools/castle/pace.mjs
// Three ways of practising, one story after another, always buying what the page recommends. It prints the story after which
// each great work was done, and now and then the purse and what the next works still wait for.
import { loadCastle } from '../../tests/castle-load.mjs';

const ways = {
  'spoken, scored 70 each time, marked': { score: () => 70 },
  'spoken, scores climbing from 58 to 96, marked': { score: n => Math.min(96, 58 + Math.round(n * .18) + (n * 7) % 17) },
  'only marked, nothing said aloud': { score: () => 0 },
  'spoken, scored 70, and ten questions answered between two stories': { score: () => 70, asked: 10 },
};

/** what somebody sensible does between two stories: a contract for every ship, a new one where trust is complete, then the best thing the purse allows */
function spend(X, ct, n) {
  if (ct.visitor) X.answerCastleVisitor(ct, X.CASTLE_VISITORS[ct.visitor.id].story ? 'promise' : n % 2);
  for (let k = 0; k < 6; k++) {
    for (const ship of ct.ships) { const on = ct.deals.of[ship.id], p = (!on || !X.castleTrustNext(ct, on)) && X.castleDealHint(ct, ship); if (p) { X.signCastleDeal(ct, p, ship.id); } }
    const best = X.castleSuggestions(ct, 3)[0]; if (best && best.can) best.kind === 'work' ? X.upgradeCastleWork(ct, best.id) : X.buildCastlePlot(ct, best.id, best.type);
  }
}

for (const [name, way] of Object.entries(ways)) {
  const { X, ctx, fresh, practise } = loadCastle(), ct = fresh(), rows = []; ctx.state.stories.length = 14; let full = 0, tools = 0; const trust = {};
  for (let n = 1; n <= 220; n++) {
    const storyId = 'S' + (1 + n % 14), score = way.score(n), e = n % 3 ? null : X.castleErrand(ct); if (e) X.castleErrandPromise(ct, e.k, { id: 'q', storyId });   // every third story is told for somebody
    if (score) { practise(ct, 'spoken', { secs: 60, storyId }); practise(ct, 'scored', { score, storyId }); }
    practise(ct, 'drill', { level: 1, spoken: Boolean(score), storyId }); if (e && X.castleErrandTake(ct, e.k) && !X.castleErrand(ct)) tools = n; for (let i = 0; i < (way.asked || 0); i++) { const k = `S${1 + (n * 10 + i) % 14}|${i % 12}`, day = X.castleDayNo(); X.castleToiKeep(ct, k, (n + i) % 5 > 0); if (ct.toi[k] >= day * 10) ct.toi[k] -= 400; } spend(X, ct, n);   // of ten answers eight are right, and a question is due again when it comes round
    for (const p of Object.keys(X.CASTLE_PORTS)) { const t = X.castleTrust(ct, p); if (t > (trust[p] || [0])[0]) trust[p] = [t, ...(trust[p] || [0]).slice(1), n]; }
    if (!full && Object.values(ct.plots).filter(b => b.level === 3).length === Object.keys(X.CASTLE_PLOTS).length) full = n;
    if (n % 40 === 0) { const m = X.computeCastleTownMetrics(ct); rows.push(`  ${n}: ${ct.koku} gold, ${Object.entries(m.power).map(([k, v]) => k + ' ' + v).join(', ')}\n     waits for ${Object.keys(X.CASTLE_WORKS).map(k => X.castleWorkState(ct, k, m)).filter(w => !w.done).map(w => w.step.ja + (w.lack.length ? `（${w.lack.join('、')}）` : ` 金${w.cost}`)).join('　') || 'nothing'}`); }
  }
  const done = Object.entries(X.CASTLE_WORKS).flatMap(([k, w]) => w.steps.map((step, i) => [(ct.worksAt[k] || [])[i] ?? Infinity, step.ja])).sort((a, b) => a[0] - b[0]);
  console.log(`\n${name}\n  ${done.map(([n, ja]) => (n === Infinity ? '—' : n) + ' ' + ja).join('　')}\n  every plot at its third stage after ${full || '—'}, all seven tools after ${tools || '—'}\n  trust with the ports, the story after which each step was reached: ${Object.entries(trust).map(([p, L]) => X.CASTLE_PORTS[p].ja + ' ' + L.slice(1).join(' ')).join('　')}\n${rows.join('\n')}`);
}
