// Paints the pictures of paintings.js in Chrome and writes <out>/<name>.png with its relief in <name>_h.png.   node paint.mjs <outdir> [name ...]
import fs from 'node:fs'; import path from 'node:path'; import { launch, serve } from './shot.mjs';
const [out, ...only] = process.argv.slice(2), dir = path.dirname(new URL(import.meta.url).pathname), s = await serve(dir, 0), b = await launch({ w: 640, h: 400 });
fs.writeFileSync(path.join(out, 'blank.html'), '<!doctype html><meta charset=utf-8>'); await b.send('Page.navigate', { url: `http://127.0.0.1:${s.address().port}/paintings.js` }); await new Promise(r => setTimeout(r, 500));
const names = only.length ? only : JSON.parse(await b.js(`import('/paintings.js').then(m => JSON.stringify(Object.keys(m.PAINT)))`));
for (const k of names) { const [a, h] = JSON.parse(await b.js(`import('/paintings.js').then(m => m.paint('${k}')).then(r => JSON.stringify(r))`)); fs.writeFileSync(path.join(out, k + '.png'), Buffer.from(a, 'base64')); if (h) fs.writeFileSync(path.join(out, k + '_h.png'), Buffer.from(h, 'base64')); console.log(k); }
b.close(); s.close(); setTimeout(() => process.exit(0), 200);
