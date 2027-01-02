// The castle town's rules, words and screens (js/17 … js/27) without a page. They run here exactly as they ship; a page that is not there answers every question and does nothing.
// const { X, ctx, fresh, practise, live } = loadCastle();  X holds every function and table by name
// The scripts of the practice screens can be loaded with it: loadCastle(page, ['04-speech-coach.js']).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), JA = /[\u3040-\u30ff\u3400-\u9fff]/;
export const read = p => fs.readFileSync(path.join(REPO, p), 'utf8');
/** the town's scripts in the order the page loads them, and what is written in them */
export const SCRIPTS = [...read('index.html').matchAll(/<script\b[^>]*\bsrc="\.\/js\/(\d+-castle-[\w-]+\.js)(?:\?v=\d+)?"/g)].map(m => m[1]), CODE = Object.fromEntries(SCRIPTS.map(f => [f, read('js/' + f)]));
/** the names of what a script puts within reach of all the others */
export const namesIn = src => [...src.matchAll(/^(?:async )?function\*? (\w+)|^(?:const|let|class) (\w+)/gm)].map(m => m[1] || m[2]);

/** an element, or a whole page, that is not there: whatever is asked of it, nothing happens */
export const nobody = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () {} : nobody(), apply: () => nobody(), construct: () => nobody(), set: () => true });

/** a page on which every element that is asked for exists and keeps what is written into it. el(id) reads it back */
export function paperPage() {
  const all = new Map(), none = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }, buttons = html => [...html.matchAll(/<button[^>]*data-act="([\w-]+)"[^>]*data-id="([^"]*)"[^>]*>(.*?)<\/button>/g)].map(m => element({ dataset: { act: m[1], id: m[2] }, textContent: m[3].replace(/<kbd.*?<\/kbd>|<[^>]*>/g, '') }));
  const classes = () => { const S = new Set(); return { add: (...a) => a.forEach(c => S.add(c)), remove: (...a) => a.forEach(c => S.delete(c)), contains: c => S.has(c), toggle: (c, on = !S.has(c)) => { S[on ? 'add' : 'delete'](c); return on; } }; };
  const element = own => { const parts = {}, t = { classList: classes(), innerHTML: '', textContent: '', hidden: false, dataset: {}, isConnected: true, clientWidth: 0, clientHeight: 0, offsetWidth: 0, offsetHeight: 0, getBoundingClientRect: () => none, querySelector: q => parts[q] ||= element({}), querySelectorAll: q => /button/.test(q) ? buttons(t.innerHTML) : [], ...own }; return new Proxy(t, { get: (o, k) => k in o ? o[k] : nobody(), set: (o, k, v) => { o[k] = k === 'innerHTML' ? String(v).replaceAll('\u2060', '') : v; return true; } }); };   /* the sign that ties the letters of a word together (castleKeep) shows nothing */
  const el = id => all.get(id) || all.set(id, element({ id })).get(id); return { el, document: new Proxy({ getElementById: el, querySelectorAll: () => [], hidden: false }, { get: (o, k) => k in o ? o[k] : nobody() }) };
}

/** page: what of a browser there is, over the nothing there is otherwise. more: scripts of the site that are wanted as well, with the registry they sign up in */
export function loadCastle(page = {}, more = []) {
  const src = [...more.length ? [/^const SB = \{[\s\S]*?^\};/m.exec(read('js/02-vault-state.js'))[0]] : [], ...SCRIPTS.map(f => CODE[f]), ...more.map(f => read('js/' + f))].join('\n'), names = [...new Set(namesIn(src))], helper = (f, n) => new RegExp(`^function ${n}\\([\\s\\S]*?^\\}`, 'm').exec(read('js/' + f))[0];
  const ctx = vm.createContext({ state: { stories: [], mastery: {}, castleTown: null, view: 'castle', drillAid: 'stuck', drillMicOn: true }, savePersisted() {}, console, Date, Math, JSON, URL, performance, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {} }), innerWidth: 1280, innerHeight: 800, SB: nobody(), document: nobody(), navigator: nobody(), localStorage: nobody(), ...page });
  ctx.window = ctx; vm.runInContext(`${helper('09-backup-shortcuts.js', 'stripProtoKeys')}\n${helper('02-vault-state.js', 'escapeHtml')}\n${src}\nthis.X = {${names.join(',')}}`, ctx, { filename: 'castle.js' });
  const X = ctx.X; ctx.onCastlePracticed = undefined;   // what the practice screen does with the good news belongs to the page
  ctx.state.stories = Array.from({ length: 14 }, (_, i) => ({ id: 'S' + (i + 1), title: 'Story ' + (i + 1), practiceHistory: [] }));
  const fresh = () => ctx.state.castleTown = X.createDefaultCastleTownState(ctx.state.stories, {}, []);
  const practise = (ct, kind = 'drill', o = {}) => X.awardCastlePractice(kind, Object.assign({ storyId: ct.wish ? ct.wish.storyId : 'S' + (1 + ct.steps % 14), storyTitle: 'Story', level: 1, score: 80 }, o));
  /** the town after n practices of a lord who spends sensibly, played the way the demo page plays it (js/35-demo.js), with its made-up stories and questions and with the check-up of the stories (js/11), which decides what the townspeople ask for */
  const live = n => { if (!ctx.castleDemo) { ctx.bootAppWithPayload = p => { Object.assign(ctx.state, { stories: p.DEFAULT_STORIES, castleTown: null }); ctx.BLIND_PROMPTS = p.BLIND_PROMPTS; X.ensureCastleTownState(); }; vm.runInContext((ctx.computeLocalPortfolioHealth ? [] : ['01-constants', '11-health-checkup']).concat('35-demo').map(f => read(`js/${f}.js`)).join('\n'), ctx); } ctx.castleDemo({ practise: n }); return X.ensureCastleTownState(); };
  return { X, ctx, names, fresh, practise, live };
}

/** runs every check even when an earlier one fails, and keeps the list of those that did */
export function tally() {
  const bad = []; return { bad, async check(name, run) { const t0 = performance.now(), took = () => ` [${((performance.now() - t0) / 1000).toFixed(1)} s]`; try { console.log(`PASS: ${await run() || name}.${took()}`); } catch (e) { const why = String(e && e.message || e).split('\n').filter(l => l.trim()).slice(0, 40).join('\n      '); bad.push(`${name}: ${why.split('\n')[0]}`); console.log(`FAIL: ${name}${took()}\n      ${why}`); if (!(e && e.code === 'ERR_ASSERTION')) console.log(String(e && e.stack).split('\n').slice(1, 5).join('\n')); } } };
}
