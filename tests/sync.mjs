// Two devices, two tabs, one cloud. Every tab is the whole site (all scripts of index.html) on a page of paper; the cloud is the real server code (cloudflare/worker.js). The vault and its passphrase are made up.
// Whatever is practised, built or sent to sea anywhere, with or without a line, is there on every device afterwards, and once.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { nobody, paperPage, read, tally } from './castle-load.mjs';
import worker from '../cloudflare/worker.js';

const PASS = 'seven paper lanterns, made up for a trial', ORIGIN = 'https://home.test', wait = ms => new Promise(r => setTimeout(r, ms)), plain = v => JSON.parse(JSON.stringify(v));
const ALL = [...read('index.html').matchAll(/<script\b[^>]*\bsrc="\.\/(js\/[^"?]+)[^"]*"/g)].map(m => new vm.Script(read(m[1]), { filename: m[1] }));

function world() {
  const kv = new Map(), yes = { limit: async () => ({ success: true }) }, env = { ALLOWED_ORIGIN: ORIGIN, SYNC_LIMITER: yes, AI_LIMITER: yes, SYNC_KV: { get: async k => kv.has(k) ? JSON.parse(kv.get(k)) : null, put: async (k, v) => void kv.set(k, v), delete: async k => void kv.delete(k) } };
  /** a browser: its storage, its lock and the tabs that are open in it. off: no line. deaf: the next upload arrives, its answer does not */
  function device() {
    const store = new Map(), D = { store, tabs: [], off: false, deaf: false, writes: 0, queue: Promise.resolve() };
    const storage = me => ({ getItem: k => store.has(k) ? store.get(k) : null, removeItem: k => void store.delete(k), setItem: (k, v) => { const was = store.get(k); store.set(k, String(v)); D.writes++; if (was !== String(v)) for (const t of D.tabs) if (t !== me() && !t.asleep) setTimeout(() => t.hear('storage', { key: k, newValue: String(v) })); } });
    const net = async (u, o = {}) => { const url = String(u && u.url || u); if (D.off || !url.includes('/sync')) throw new TypeError('Failed to fetch'); const r = await worker.fetch(new Request('https://cloud/sync', { method: o.method || 'GET', headers: { ...o.headers, Origin: ORIGIN, 'cf-connecting-ip': '10.0.0.1' }, body: o.body }), env, {}); if (D.deaf && o.method === 'PUT') { D.deaf = false; throw new TypeError('Failed to fetch'); } return r; };
    /** opens the site and unlocks it. asleep: a tab that is told nothing about the others. old: a page of the time before the ledger */
    D.open = async ({ asleep = false, old = false } = {}) => {
      const ears = {}, page = paperPage(), T = { device: D, asleep, hear: (k, e) => (ears[k] || []).forEach(f => f(e)) }, listen = (k, f) => void (ears[k] ||= []).push(f);
      const ctx = vm.createContext({ console: { ...console, warn() {} }, performance, clearTimeout, setInterval: () => 0, clearInterval() {}, setTimeout: (f, ms = 0, ...a) => setTimeout(f, ms > 1000 && ms < 5000 ? 5 : ms, ...a), requestAnimationFrame: () => 0, cancelAnimationFrame() {}, crypto, TextEncoder, TextDecoder, btoa, atob, AbortController, Response, Request, Headers, Blob, URL, structuredClone, fetch: net, localStorage: storage(() => T), sessionStorage: storage(() => T), navigator: { onLine: true, userAgent: 'paper', language: 'ja', locks: { request: (n, o, f) => D.queue = D.queue.catch(() => {}).then(f) }, mediaDevices: nobody() }, document: new Proxy(page.document, { get: (o, k) => k === 'createTreeWalker' ? () => ({ nextNode: () => null }) : o[k] }), NodeFilter: {}, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener: listen, removeEventListener() {}, innerWidth: 1280, innerHeight: 800, location: { href: ORIGIN + '/', search: '', hash: '', origin: ORIGIN, reload() {} }, Audio: nobody(), Worker: nobody(), Image: nobody(), HTMLElement: class {}, customElements: nobody(), speechSynthesis: nobody(), SpeechSynthesisUtterance: nobody(), IntersectionObserver: nobody(), ResizeObserver: nobody(), MutationObserver: nobody(), AudioContext: nobody(), OfflineAudioContext: nobody() });
      ctx.window = ctx.self = ctx; ctx.DEFAULT_STORIES = []; for (const s of ALL) s.runInContext(ctx); T.js = e => vm.runInContext(e, ctx);
      if (old) T.js(`castleSign = t => t; castleAdopt = t => { state.castleTown = t; return t; }; { const bare = t => { const s = sanitizeCastleTownState(t); if (s) delete s.ledger; return s; }; castleReceive = raw => ({ town: bare(raw), more: false }); mergeCastleTownStates = (a, b) => bare(!b || a && a.steps >= b.steps ? a : b); }`);
      T.still = async () => { for (let i = 0; i < 1500; i++) { if (T.js(`Boolean(syncSession.encKey && !syncSession.inflight && !syncSession.debounceTimer && (/offline|error/.test(syncSession.status) || syncSession.status === 'synced' && !syncMeta.dirty))`)) return; await wait(4); } assert.fail('The sync does not come to rest: ' + T.js('JSON.stringify([syncSession.status, syncSession.lastError, syncMeta.rev, syncMeta.dirty])')); };
      T.sync = async () => { T.js(`pullAndSyncCloud({ interactive: false, mode: 'sync' }); 1`); await wait(2); await T.still(); }; T.town = () => JSON.parse(T.js('JSON.stringify(state.castleTown)')); T.counts = () => JSON.parse(T.js('JSON.stringify(castleCounts(state.castleTown))'));
      /** something is done in this tab and saved; what the town counts for it */
      T.does = js => JSON.parse(T.js(`(() => { const ct = ensureCastleTownState(), a = castleCounts(ct), save = savePersisted; savePersisted = () => true; try { ${js} } finally { savePersisted = save; } const b = castleCounts(ct), d = {}; for (const k of Object.keys({ ...a, ...b })) if (a[k] !== b[k]) d[k] = (b[k] || 0) - (a[k] || 0); savePersisted(); return JSON.stringify(d); })()`)); T.tells = (n = 1, story = 'D3') => T.does(`for (let i = 0; i < ${n}; i++) awardCastlePractice('drill', { storyId: '${story}', storyTitle: 'x', level: 2, score: 80 })`); T.close = () => { D.tabs.splice(D.tabs.indexOf(T), 1); T.js('wipeSyncSessionOnLock(); 1'); };
      D.tabs.push(T); T.js(`bootAppWithPayload(demoVault('ja'), null); initSyncSessionFromPassphrase(${JSON.stringify(PASS)}); 1`); await T.still(); return T;
    };
    return D;
  }
  return { kv, device };
}
/** every device hears of the others, and all of them have the same town */
const settle = async tabs => { for (const D of new Set(tabs.map(t => t.device))) D.off = D.deaf = false; for (let i = 0; i < 3; i++) for (const t of tabs) await t.sync(); const [first, ...rest] = tabs.map(t => { const c = t.town(); for (const k of ['updatedAt', 'seen', 'recentLog', 'news']) delete c[k]; return c; }); for (const c of rest) assert.deepEqual(c, first, 'The devices do not have the same town'); for (const t of tabs) assert.equal(t.js('JSON.stringify(castleWay(castleCounts(state.castleTown), castleTally(state.castleTown.ledger)))'), '{}', 'The town and its ledger do not agree'); return tabs[0].counts(); };
const plus = (...L) => L.reduce((o, d) => { for (const [k, v] of Object.entries(d)) o[k] = (o[k] || 0) + v; return o; }, {}), like = (has, wants, keys, why) => { for (const k of keys) assert.equal(has[k] || 0, wants[k] || 0, `${why}: ${k}`); }, MAIN = ['totalEarned', 'totalPractices', 'steps', 'growth', 'storyXp.D3', 'voyageCount'];

export default async function sync() {
  const T = tally();
  await T.check('No line', async () => {
    const { device } = world(), pc = device(), phone = device(), a = await pc.open(); let all = plus(a.counts(), a.tells(3)); await a.still(); const b = await phone.open(); like(b.counts(), all, MAIN, 'The phone gets the town over the cloud');
    pc.off = phone.off = true; all = plus(all, a.tells(2), b.tells(3)); await a.still(); await b.still(); like(await settle([a, b]), all, MAIN, 'Two stories on the PC and three on the phone'); assert.deepEqual(a.town().hono.map(h => h[0]), Array.from({ length: all.totalPractices }, (_, i) => i + 1), 'A gate for every story, each with its own number');
    return 'What is practised on two devices without a line counts on both, once';
  });
  await T.check('An answer that is lost', async () => {
    const { device } = world(), pc = device(), phone = device(), a = await pc.open(), b = await phone.open(); let all = a.counts(); pc.deaf = true; all = plus(all, a.tells(1)); await a.still(); assert(!pc.deaf, 'The upload has gone out'); pc.off = true; all = plus(all, a.tells(1)); await a.still(); await b.sync(); all = plus(all, b.tells(1)); await b.still(); like(await settle([a, b]), all, MAIN, 'The upload arrived, its answer did not, and both went on');
    return 'An upload whose answer never came back is not counted a second time';
  });
  await T.check('Two tabs', async () => {
    const { device } = world(), pc = device(), one = await pc.open(); let all = plus(one.counts(), one.tells(2)); await one.still(); const two = await pc.open(), deaf = await pc.open({ asleep: true }); all = plus(all, one.tells(1)); await wait(20); like(two.counts(), all, MAIN, 'The second tab follows the first'); all = plus(all, two.tells(1), deaf.tells(1)); for (const t of [one, two, deaf]) await t.still(); await wait(20); like(one.counts(), all, MAIN, 'A tab that was told nothing has saved over the others');
    for (const t of [one, two]) t.js(`castleView.on = true; state.view = 'castle'; 1`); all = plus(all, one.tells(1)); await one.still(); await wait(120); const quiet = pc.writes; await wait(120); assert.equal(pc.writes, quiet, 'Two windows with the town open answer each other without end'); like(two.counts(), all, MAIN, 'With the town open in both');
    for (const t of [one, two, deaf]) t.close(); like((await pc.open()).counts(), all, MAIN, 'After opening the site again'); return 'Tabs of one browser do not write over each other, not even one that has slept';
  });
  await T.check('An older page', async () => {
    const { device } = world(), pc = device(), phone = device(), a = await pc.open(); let all = plus(a.counts(), a.tells(2)); await a.still(); const was = await phone.open({ old: true }); all = plus(all, a.tells(1)); await a.still(); await was.sync(); assert(!was.town().ledger); all = plus(all, was.tells(2)); await was.still(); pc.off = true; all = plus(all, a.tells(1)); await a.still(); pc.off = false; await a.sync(); like(a.counts(), all, MAIN, 'Two stories on a page of an older version');
    was.close(); const now = await phone.open(); all = plus(all, now.tells(1)); like(await settle([a, now]), all, MAIN, 'The same phone on the new version'); return 'A page left open on an older version costs nothing, and its stories count as well';
  });
  await T.check('A new version', async () => {
    const { device } = world(), pc = device(), phone = device(), was = await pc.open({ old: true }); was.tells(3); await was.still(); const too = await phone.open({ old: true }); let all = too.counts(); for (const t of [was, too]) t.close(); for (const D of [pc, phone]) for (const [k, v] of D.store) if (v.includes('ledger')) assert.fail(`${k} is not from an older version`);
    pc.off = phone.off = true; const a = await pc.open(), b = await phone.open(); all = plus(all, a.tells(2), b.tells(3)); await a.still(); await b.still(); like(await settle([a, b]), all, MAIN, 'Two ledgers that were opened apart'); return 'Two devices that get the new version apart from each other lose nothing either';
  });
  await T.check('The same gold twice', async () => {
    const { device } = world(), pc = device(), phone = device(), a = await pc.open(); a.does(`castleEarn(ct, 700 - ct.koku); ct.introDone = true`); await a.still(); const b = await phone.open(); pc.off = phone.off = true; const build = (id, t) => `const r = buildCastlePlot(ct, '${id}', '${t}'); if (!r.ok) throw new Error(r.why)`, B = JSON.parse(a.js(`JSON.stringify(Object.keys(CASTLE_PLOTS).filter(id => !state.castleTown.plots[id] && castlePlotOpen(id, state.castleTown)).slice(0, 3).map(id => [id, Object.keys(CASTLE_BUILDINGS).filter(t => castleFits(id, t) >= 0).sort((p, q) => CASTLE_BUILDINGS[q].cost[0] - CASTLE_BUILDINGS[p].cost[0])]))`));
    a.does(build(B[0][0], B[0][1][0])); b.does(build(B[1][0], B[1][1][0])); await wait(5); a.does(build(B[2][0], B[2][1][0])); const first = a.town().plots[B[2][0]]; await wait(5); b.does(build(B[2][0], B[2][1][1])); const second = b.town().plots[B[2][0]], spent = plus(a.counts(), b.counts()).totalSpent; const c = await settle([a, b]), P = a.town().plots; assert(P[B[0][0]] && P[B[1][0]], 'What either has built stands'); assert.equal(P[B[2][0]].type, second.type, 'On the same land the later house stands'); assert.equal(c.totalSpent, Math.min(c.totalEarned, spent - first.paid), 'What was paid for the other one comes back');
    { const M = a.js(`(() => { const t = plainTown => JSON.parse(plainTown), A = ${JSON.stringify(JSON.stringify(a.town()))}, x = t(A), y = t(A); castleSpend(x, x.koku); castleSpend(y, y.koku); castleSign(x, 'x'); castleSign(y, 'y'); const p = mergeCastleTownStates(x, y), q = mergeCastleTownStates(y, x); castleSign(p, 'x'); castleSign(q, 'y'); const both = mergeCastleTownStates(p, q); castleEarn(both, 100); return [x.koku, p.koku, q.koku, both.koku].join(); })()`); assert.equal(M, '0,0,0,100', 'A debt that is struck off on both devices is struck off once'); }
    a.does(`ct.koku = 0; ct.totalSpent = ct.totalEarned`); await a.still(); await b.sync(); pc.off = phone.off = true; a.does('castleEarn(ct, 100)'); await a.still(); pc.off = phone.off = false; await a.sync(); await b.sync(); pc.off = phone.off = true; a.does('castleSpend(ct, 100)'); b.does('castleSpend(ct, 90)'); await settle([a, b]); assert.equal(a.town().koku, 0); const won = b.tells(1); await settle([a, b]); assert.equal(a.town().koku, won.totalEarned, 'The gold of the next story is there to be spent');
    return 'Gold spent on two devices at once leaves no debt, and what was paid for twice comes back';
  });
  await T.check('Cleared land', async () => {
    const { device } = world(), pc = device(), phone = device(), a = await pc.open(), b = await phone.open(), was = a.town(); a.does(`clearCastlePlot(ct, 'P01')`); await a.still(); await b.sync(); assert(!b.town().plots.P01 && !a.town().plots.P01); assert.equal(b.town().koku, was.koku + 0 + (a.town().koku - was.koku)); b.tells(1); await settle([a, b]); assert(!a.town().plots.P01, 'A house that was cleared away is back'); return 'What is cleared away on one device stays away on the other';
  });
  await T.check('Anything, anywhere', async () => {
    let told = 0, homes = 0, asked = 0; for (const seed of [1, 2, 3, 4]) {
      let x = seed * 7919; const rand = n => (x = x * 48271 % 2147483647) % n, { device } = world(), L = [device(), device(), device()], tabs = [await L[0].open()]; tabs[0].js('castleDemoPlay(34); savePersisted(); 1'); await tabs[0].still(); let all = tabs[0].counts(); tabs.push(await L[1].open(), await L[2].open(), await L[0].open({ asleep: seed % 2 > 0 }));
      for (let i = 0; i < 70; i++) {
        const j = rand(tabs.length), t = tabs[j], D = t.device; switch (rand(11)) {
          case 0: D.off = !D.off; break; case 1: D.deaf = true; break; case 2: await t.sync(); break; case 3: t.close(); tabs[j] = await D.open({ asleep: t.asleep }); break;
          case 4: all = plus(all, t.does(`{ const id = Object.keys(ct.plots)[${rand(20)}]; if (id) clearCastlePlot(ct, id); }`)); break; case 5: await wait(rand(12)); break; case 6: case 7: { const d = t.does(`{ const L = castleToiAll(); castleToiKeep(ct, L[${rand(500)} % L.length].key, ${rand(4) > 0}); }`); asked += d.answers || 0; all = plus(all, d); break; } default: all = plus(all, t.does('castleDemoPlay(1)')); told++;
        }
      }
      const c = await settle(tabs.slice(0, 3)), pages = Object.entries(tabs[0].town().ledger.by).filter(([p]) => p.startsWith('back.')).map(([, v]) => v), paid = pages.reduce((s, v) => s + (v.totalEarned || 0), 0); homes += pages.length; all.totalEarned += paid; const D3 = [...new Set(Object.keys(all).concat(Object.keys(c)))].filter(k => /^(totalEarned|totalPractices|steps|voyageCount|festivalCount|answers)$|^(storyXp|boons|stock)\./.test(k)); like(c, all, D3, `Seed ${seed}`);
    }
    return `${told} stories told and ${asked} questions answered at random on three devices and a second tab, with the line coming and going: every one of them counts once, and the ${homes} things paid for twice were paid back`;
  });
  return T.bad;
}
