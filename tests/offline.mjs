// The offline worker (sw.js) and the files of the castle town, across releases: nobody may get a file of another release than the page they are on.
// It went wrong once. After v30 the worker of v29 handed out the old heads to the new page, and everybody in town had a black bar over the face until the page was loaded a second time.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCastle, read, tally } from './castle-load.mjs';
import { NAMING, named, page as numbered, release as current, script, stamps, worker as versioned } from '../tools/castle/stamp.mjs';

const HOME = 'https://home.test/story-bank/';
/** sw.js as it ships, with a net and caches made of paper. net: address without its query → what the server holds now */
function worker(net, stores = new Map()) {
  const on = {}, asked = [], bare = u => String(u).split('?')[0], key = r => new URL(typeof r === 'string' ? r : r.url, HOME).href;
  class Paper { constructor(url, o = {}) { this.url = key(url); this.method = 'GET'; this.mode = o.mode || (url.mode ?? 'cors'); this.cache = o.cache || 'default'; } }
  const answer = text => ({ status: 200, type: 'basic', text, clone() { return answer(text); } }), store = name => { const m = stores.get(name) || stores.set(name, new Map()).get(name); return { match: async r => m.get(key(r)), put: async (r, a) => void m.set(key(r), a), add: async r => { m.set(key(r), await fetch(r)); }, keys: async () => [...m.keys()].map(u => new Paper(u)), delete: async (r, o = {}) => { let n = 0; for (const u of [...m.keys()]) if (o.ignoreSearch ? bare(u) === bare(key(r)) : u === key(r)) { m.delete(u); n++; } return n > 0; } }; };
  let line = true; const fetch = async r => { const u = key(r); asked.push(u); if (!line || !(bare(u) in net)) throw new Error('not on the net: ' + u); return answer(net[bare(u)]); }, caches = { open: async n => store(n), keys: async () => [...stores.keys()], delete: async n => stores.delete(n) };
  vm.runInContext(read('sw.js'), vm.createContext({ self: { addEventListener: (k, f) => on[k] = f, skipWaiting: async () => {}, clients: { claim: async () => {} }, location: new URL(HOME + 'sw.js') }, caches, fetch, Request: Paper, Response: class { constructor(t, o) { Object.assign(this, o); } }, URL, Set, Promise }));
  const run = async k => { let w; on[k]({ waitUntil: p => w = p }); await w; };
  return { stores, asked, run, off: () => { line = false; }, get: async (u, o) => { let a; on.fetch({ request: new Paper(HOME + u, o), respondWith: p => a = p }); const r = a && await a; await new Promise(f => setTimeout(f)); return r && r.text; }, held: name => [...(stores.get(name) || new Map()).keys()].map(u => u.slice(HOME.length)) };
}

export default async function offline() {
  const T = tally(), src = read('sw.js'), S = stamps(), TOWN = /CASTLE_CACHE = '([^']+)'/.exec(src)[1], shell = [...src.slice(0, src.indexOf('];')).matchAll(/'(\.\/[^']*)'/g)].map(m => m[1]), net = Object.fromEntries(shell.map(f => [new URL(f, HOME).href, 'now'])), at = n => HOME + 'assets/castle/' + n;
  await T.check('Stamps', () => {
    assert.equal(read('js/36-castle-files.js'), script(S), 'A file in assets/castle has changed: run node tools/castle/stamp.mjs'); for (const f of NAMING) assert.equal(read(f), named(read(f), S), `${f} names a file by an old stamp: run node tools/castle/stamp.mjs`);
    return `Each of the ${Object.keys(S).length} files of the town is asked for by an address that says what it holds`;
  });
  await T.check('Release', async () => {
    const n = current(), html = read('index.html'); assert.equal(html, numbered(html, n), 'index.html names scripts of another release: run node tools/castle/stamp.mjs'); assert.equal(src, versioned(src, n), 'sw.js has the number of another release: run node tools/castle/stamp.mjs'); for (const m of html.matchAll(/(?:src|href)="(\.\/(?:js|styles)\/[^"]+)"/g)) assert(m[1].endsWith('?v=' + n), `${m[1]} goes without the number of the release`);
    const map = JSON.parse(/<script type="importmap">([^<]+)</.exec(html)[1]).imports, F = Object.keys(map); assert(F.length > 25 && F.includes('./js/castle/main.js') && F.every(f => map[f] === f + '?v=' + n)); assert(html.indexOf('type="importmap"') < html.indexOf('src="./js/'), 'The map has to stand before the first script');
    const w = worker({ ...net }); await w.run('install'); const f = './js/20-castle-ui.js'; assert.equal(await w.get(f.slice(2) + '?v=' + n).then(String), 'now'); assert.deepEqual(w.held(`story-bank-pwa-v${n}`).filter(k => k.includes('20-castle-ui')), [f.slice(2)], 'A script is kept once, by its bare name'); w.off(); assert.equal(await w.get(f.slice(2) + '?v=' + n).then(String), 'now', 'Without a line the script comes from the worker');
    return `Release ${n}: the page asks for its scripts, ${F.length} modules and styles by that number, and without a line the worker has them`;
  });
  await T.check('Offline worker', async () => {
    const w = worker({ ...net, [at('models.json')]: 'new heads', [at('world.json')]: 'land' }, new Map([['story-bank-pwa-v1', new Map([['x', 1]])], [TOWN, new Map([[at('models.json'), 'old heads']])], ['transformers-cache', new Map()], ['story-bank-tts-1', new Map()]]));
    assert.equal(await w.get('assets/castle/models.json?v=new').then(String), 'new heads', 'The old file of the same name was handed out');
    await w.run('install'); await w.run('activate'); assert.deepEqual([...w.stores.keys()].sort(), [TOWN, /CACHE_NAME = '([^']+)'/.exec(src)[1], 'story-bank-tts-1', 'transformers-cache'].sort(), 'The caches after a release'); assert.deepEqual(w.held(TOWN), ['assets/castle/models.json?v=new'], 'What was kept by its bare name has to go, and what has just been fetched has to stay');
    const n = w.asked.length; await w.get('assets/castle/models.json?v=new'); assert.equal(w.asked.length, n, 'A file that is kept is fetched again'); await w.get('assets/castle/world.json?v=1'); await w.get('assets/castle/models.json?v=newer'); assert.deepEqual(w.held(TOWN).sort(), ['assets/castle/models.json?v=newer', 'assets/castle/world.json?v=1'], 'Of a file that has changed only the last one is kept');
    return 'The offline worker keeps one of every file, and never gives a page the file of another release';
  });
  await T.check('A page left open', async () => {
    const release = Number(/story-bank-pwa-v(\d+)/.exec(src)[1]), said = {}; let loads = 0, there = release; const page = { fetch: async () => ({ text: async () => `const CACHE_NAME = 'story-bank-pwa-v${there}';` }), sessionStorage: { getItem: k => said[k] ?? null, setItem: (k, v) => { said[k] = String(v); }, removeItem: k => { delete said[k]; } }, location: { reload: () => { loads++; } }, APP_RELEASE: Number(/APP_RELEASE = (\d+)/.exec(read('js/01-constants.js'))[1]) };
    assert.equal(page.APP_RELEASE, release, 'APP_RELEASE in js/01 and CACHE_NAME in sw.js name the same release'); const { X } = loadCastle(page);
    assert.equal(await X.castleOutdated(), false); there = release + 1; assert.equal(await X.castleOutdated(), true); assert.equal(await X.castleOutdated(), false, 'It must not be loaded again and again'); assert.equal(loads, 1); page.fetch = async () => { throw new Error('no line'); };
    return 'A page that has been open since before a release is loaded again, once, before it opens the town';
  });
  return T.bad;
}
