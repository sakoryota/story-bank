// People are seen in five degrees of nearness. The two nearest are two thirds of everything there is to fetch, and from the air, where every visit begins, nobody sees any of it.
// This takes them out of models.bin.gz and puts them into hito.bin.gz, in the order in which one meets people: first the lord himself, then whoever fills the streets, and last those who sit indoors.
// The page fetches it once the town stands (near in js/castle/models.js). A shape that lies there has `near` in models.json, its length, and `o` counts from the start of hito.bin.gz; `hito` is the length of all of it.
//   node tools/castle/hito.mjs [DIR]           takes them out. pack.py does this at the end; twice changes nothing
//   node tools/castle/hito.mjs --join [DIR]    puts them back. pack.py does this first, when it packs only a few models anew
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const FIRST = ['p_tono', 'p_hime', 'p_onna', 'p_chonin', 'p_kodomo', 'p_samurai', 'p_ashigaru', 'p_so', 'p_shonin', 'p_botefuri', 'p_ninsoku', 'p_hyakusho', 'p_kasa', 'p_shokunin', 'p_banto', 'p_uma', 'p_nanban', 'q_inu', 'q_neko', 'k_onna', 'k_chonin'];
const rank = k => { const i = FIRST.indexOf(k); return i >= 0 ? i : k.startsWith('p_') ? 50 : 99; };

/** every model with the bytes of each of its shapes. Shapes that two degrees share are one piece */
export function pieces(J, far, near) {
  const M = J.models, ends = [...new Set(Object.values(M).flatMap(m => m.lod.filter(l => !l.near).map(l => m.at + l.o)))].sort((a, b) => a - b); ends.push(far.length);
  const out = {}; for (const [k, m] of Object.entries(M)) { const seen = new Map(); out[k] = m.lod.map(l => { const id = (l.near ? 'n' : 'f') + l.o; if (!seen.has(id)) { const from = l.near ? l.o : m.at + l.o; seen.set(id, l.near ? near.subarray(from, from + l.near) : far.subarray(from, ends[ends.indexOf(from) + 1])); } return seen.get(id); }); } return out;
}
/** writes them down again. apart: what is only seen from close by goes into a file of its own */
export function written(J, P, apart) {
  const far = [], near = [], models = {}; let a = 0, b = 0; const out = {};
  for (const [k, m] of Object.entries(J.models)) { const at = a, put = new Map(), lod = m.lod.map((l, i) => { const { near: _, ...q } = l, B = P[k][i]; if (apart && m.person && i > 2 && !P[k].slice(0, 3).includes(B)) return { ...q, o: -1, near: B.length }; if (!put.has(B)) { put.set(B, a - at); far.push(B); a += B.length; } return { ...q, o: put.get(B) }; }); out[k] = { ...m, at, lod }; }
  for (const k of Object.keys(out).sort((x, y) => rank(x) - rank(y))) { const put = new Map(); out[k].lod.forEach((l, i) => { if (!l.near) return; const B = P[k][i]; if (!put.has(B)) { put.set(B, b); near.push(B); b += B.length; } l.o = put.get(B); }); }
  Object.assign(models, out); const { hito: _, ...rest } = J; return { J: { ...rest, ...(b ? { hito: b } : {}), models }, far: Buffer.concat(far), near: Buffer.concat(near) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const join = process.argv.includes('--join'), DIR = process.argv.slice(2).find(q => !q.startsWith('--')) || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../assets/castle'), f = n => path.join(DIR, n), open = n => zlib.gunzipSync(fs.readFileSync(f(n))), J = JSON.parse(fs.readFileSync(f('models.json'), 'utf8'));
  if (Boolean(J.hito) === !join) { console.log('nothing to do'); process.exit(0); }
  const P = pieces(J, open('models.bin.gz'), J.hito ? open('hito.bin.gz') : Buffer.alloc(0)), W = written(J, P, !join), Q = pieces(W.J, W.far, W.near); for (const k of Object.keys(P)) P[k].forEach((B, i) => { if (Buffer.compare(B, Q[k][i])) throw new Error(`${k} ${i} is not what it was`); });
  const pack = B => zlib.gzipSync(B, { level: 9 }); fs.writeFileSync(f('models.bin.gz'), pack(W.far)); if (W.near.length) fs.writeFileSync(f('hito.bin.gz'), pack(W.near)); else fs.rmSync(f('hito.bin.gz'), { force: true }); fs.writeFileSync(f('models.json'), JSON.stringify(W.J));
  const mb = n => (fs.existsSync(f(n)) ? fs.statSync(f(n)).size / 1e6 : 0).toFixed(1); console.log(`models ${mb('models.bin.gz')} MB, people from close by ${mb('hito.bin.gz')} MB`);
}
