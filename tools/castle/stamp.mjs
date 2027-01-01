// What every file of the town holds, in eight letters. They are a part of the address it is asked for by (castleFile in js/36, file in js/castle/engine.js):
// a browser that has kept the file of an earlier release, or its offline worker, cannot hand that one to a page of a later release.
// The scripts, the modules of the town and the style sheets of the app carry the number of the release (APP_RELEASE in js/01) in the same way. A browser may use
// what it has kept for ten minutes without asking, and then a page loaded again right after a release would run old scripts beside new ones.
// node tools/castle/stamp.mjs    after any change in assets/castle, and after raising APP_RELEASE. The tests say so when it has been forgotten
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), DIR = path.join(REPO, 'assets/castle');
/** pages and styles that name such files themselves */
export const NAMING = ['styles/castle.css', 'castle/index.html'];
export function stamps() {
  const out = {}, walk = at => { for (const e of fs.readdirSync(path.join(DIR, at), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) { const n = at + e.name; if (e.isDirectory()) walk(n + '/'); else if (!/^\.|\.md$/.test(e.name)) out[n] = crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, n))).digest('hex').slice(0, 8); } };
  walk(''); return out;
}
export const script = S => `// Written by tools/castle/stamp.mjs: what every file of the town holds. Do not edit.\nconst CASTLE_FILES = ${JSON.stringify(S, null, 1).replaceAll('\n ', '\n  ')};\n/** the address of a file in assets/castle. A page that asks this way never gets the file of another release */\nconst castleFile = name => './assets/castle/' + name + (CASTLE_FILES[name] ? '?v=' + CASTLE_FILES[name] : '');\n`;
/** the addresses in a style sheet or a page, each with what its file holds */
export const named = (src, S) => src.replace(/(\.\.\/assets\/castle\/)([\w./-]+?\.\w+)(\?v=\w+)?(?=["')])/g, (all, at, n) => S[n] ? `${at}${n}?v=${S[n]}` : all);

/** the number of this release, and the two files that repeat it */
export const release = () => Number(/APP_RELEASE = (\d+)/.exec(fs.readFileSync(path.join(REPO, 'js/01-constants.js'), 'utf8'))[1]);
export const worker = (src, n) => src.replace(/story-bank-pwa-v\d+/, 'story-bank-pwa-v' + n);
export const page = (src, n) => { const M = fs.readdirSync(path.join(REPO, 'js/castle')).filter(f => f.endsWith('.js')).sort(); return src.replace(/((?:src|href)="\.\/(?:js|styles)\/[\w.-]+\.(?:js|css))(?:\?v=\d+)?"/g, `$1?v=${n}"`).replace(/<script type="importmap">[\s\S]*?<\/script>/, () => `<script type="importmap">${JSON.stringify({ imports: Object.fromEntries(M.map(f => ['./js/castle/' + f, `./js/castle/${f}?v=${n}`])) })}</script>`); };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const S = stamps(), put = (f, s) => { const p = path.join(REPO, f), was = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; if (was !== s) { fs.writeFileSync(p, s); console.log('written', f); } };
  put('js/36-castle-files.js', script(S)); for (const f of NAMING) put(f, named(fs.readFileSync(path.join(REPO, f), 'utf8'), S)); for (const [f, say] of [['sw.js', worker], ['index.html', page]]) put(f, say(fs.readFileSync(path.join(REPO, f), 'utf8'), release())); console.log('release', release() + ',',Object.keys(S).length, 'files');
}
