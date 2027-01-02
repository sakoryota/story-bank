// Where the Japanese lines of the town break: everything anybody says, set at the widths of a phone and of a PC. It prints every break between two hiragana, where the browser guesses wrong most easily. Nothing is drawn of the town, so it takes twenty seconds and no graphics card.
//   node tools/castle/breaks.mjs
// Read them through. A word that is cut in two goes into castleWhole in js/20-castle-ui.js.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, serve } from './shot.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const server = await serve(ROOT), b = await launch({ w: 390, h: 844, dpr: 1, flags: ['--disable-3d-apis'] });
await b.send('Network.enable');
await b.send('Network.setBlockedURLs', { urls: ['*workers.dev*', '*generativelanguage*'] });
await b.send('Page.navigate', { url: `http://localhost:${server.address().port}/?demo=1&town=60&hour=day&lang=ja` });
for (let i = 0; i < 200; i++) { try { if (await b.js(`typeof castleView !== 'undefined' && !!state.castleTown && typeof castleSpeech === 'function' && !!document.getElementById('castle-chat')`)) break; } catch { /* loading */ } await new Promise(r => setTimeout(r, 150)); }
await new Promise(r => setTimeout(r, 2500));

/** runs in the page */
async function look() {
  const HIDDEN = '\u2060', root = castleEl('view-castle'), chat = castleEl('castle-chat'), load = castleEl('castle-load'), title = state.stories[0].title, L = new Set(), found = new Map(), r = document.createRange(); let n = 0;
  for (const c of ['is-flat', 'is-opening', 'hidden']) root.classList.remove(c); root.classList.add('has-chat', 'has-walk'); chat.hidden = false; if (load) load.style.display = 'none';
  for (const book of CASTLE_BOOKS) for (const row of String(book).split('\n')) { const m = row.match(/^([^|\[#][^|]*?)\s*\|/); if (m && /[ぁ-ん]/.test(m[1])) L.add(m[1].trim()); }
  const deep = v => typeof v === 'string' ? /[ぁ-ん]/.test(v) && v.length > 9 && L.add(v) : v && typeof v === 'object' && Object.values(v).forEach(deep); [CASTLE_VISITORS, CASTLE_TALK, CASTLE_TALK_CHILD, CASTLE_TALK_WHEN].forEach(deep);
  castleSpeech(chat, { who: '町人', lines: ['はい'], picks: [['a', 'はい']] }); await new Promise(f => setTimeout(f, 300)); const P = chat.querySelector('.ct-chat-line');
  for (const w of [350, 320, 560, 780]) {
    P.style.width = w + 'px';
    for (const line of L) {
      const span = document.createElement('span'); span.innerHTML = castleKeep(escapeHtml(line.replace(/\{[^}]*\}/g, title))); P.replaceChildren(span); const N = span.firstChild; if (!N || P.offsetHeight < 40) continue; n++;
      for (let i = 0, top = null; i < N.data.length; i++) { r.setStart(N, i); r.setEnd(N, i + 1); const c = r.getClientRects()[0]; if (!c || !c.width) continue; if (top !== null && c.top > top + 8) { const a = N.data.slice(0, i).replaceAll(HIDDEN, ''), z = N.data.slice(i).replaceAll(HIDDEN, ''); if (/[ぁ-ん]$/.test(a) && /^[ぁ-ん]/.test(z)) found.set(a.slice(-7) + '／' + z.slice(0, 7), line); } top = c.top; }
    }
  }
  return { lines: L.size, n, breaks: [...found.keys()] };
}
const R = await b.js(`(${look})()`);
console.log(`${R.lines} lines, set ${R.n} times on more than one line: ${R.breaks.length} different breaks between two hiragana`);
for (let i = 0; i < R.breaks.length; i += 5) console.log(R.breaks.slice(i, i + 5).join('　　'));
b.close(); server.close(); setTimeout(() => process.exit(0), 300);
