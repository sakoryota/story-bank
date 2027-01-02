// How far up the page the words of a conversation reach: everything the people who keep a house say on their first page, and every visitor. Nothing is drawn of the town, so it takes ten seconds and no graphics card.
//   node tools/castle/chatfit.mjs [390x844] [both|ja|en] [limit, in % of the height]
// The chin of whoever speaks is at about 37 % of the height on 390x664 and at 42 % on 390x844; words that begin higher up lie over the face. SHOT=file.jpg PAGE=gofuku.hello keeps a picture of one page.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, serve } from './shot.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [size = '390x844', lang = 'both', limit = '37'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const server = await serve(ROOT), b = await launch({ w: W, h: H, dpr: 1, flags: ['--disable-3d-apis'] });
if (W < 900) { await b.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true }); await b.send('Emulation.setTouchEmulationEnabled', { enabled: true }); }
await b.send('Network.enable');
await b.send('Network.setBlockedURLs', { urls: ['*workers.dev*', '*generativelanguage*'] });
await b.send('Page.navigate', { url: `http://localhost:${server.address().port}/?demo=1&town=60&hour=day&lang=${lang}` });
for (let i = 0; i < 200; i++) { try { if (await b.js(`typeof castleView !== 'undefined' && !!state.castleTown && typeof castleSpeech === 'function' && !!document.getElementById('castle-chat')`)) break; } catch { /* loading */ } await new Promise(r => setTimeout(r, 150)); }
await new Promise(r => setTimeout(r, 2500));

/** runs in the page: [what is said, by whom, where the words begin in % of the height, how much of them is below the edge, how many answers, the words, whether the last answer, which is the way out, stands above another] */
async function look(page) {
  const V = castleView, root = castleEl('view-castle'), chat = castleEl('castle-chat'), load = castleEl('castle-load'), ct = ensureCastleTownState(), L = [], nap = () => new Promise(r => setTimeout(r, 0));
  for (const c of ['is-flat', 'is-opening', 'hidden']) root.classList.remove(c); root.classList.add('has-chat', 'has-walk'); chat.hidden = false; if (load) load.style.display = 'none'; V.world ||= { speak() {}, people: {}, walk: null, room: null };
  const TOPICS = [['shop', '手土産をえらぶ'], ['ask', '英語の問いを受ける', 'is-main'], ['toi', '問答をする'], ['about', '仕事の話を聞く'], ['news', '町のうわさを聞く'], ['gift', '手土産をわたす'], ['bye', '失礼する']];
  const see = async (who, p, said, picks, what) => {
    V.talk = { p, q: { ...p, gone: true }, who, turn: 1 }; const kind = who.trade ? CASTLE_CAST[who.trade][2] : '', lines = [].concat(said);
    castleSpeech(chat, { who: who.name, rank: kind ? kind + '・' + who.rank : who.rank, rankEn: castlePlaceEn(kind, who.rank), hearts: 3, lines, picks }); await nap(); await nap();
    const head = chat.querySelector('header').getBoundingClientRect(), say = chat.querySelector('.ct-chat-say'); L.push([what, who.name, Math.round(Math.min(head.top, say.getBoundingClientRect().top) / innerHeight * 100), say.scrollHeight - say.clientHeight, picks.length, lines.join(' ').slice(0, 34), (B => B.length > 1 && B.slice(0, -1).some(t => t > B.at(-1) + 4) ? 1 : 0)([...chat.querySelectorAll('.ct-chat-picks button')].map(e => e.getBoundingClientRect().top))]);
  };
  const host = k => { const p = { role: 'host', trade: k, m: 'p_onna', seed: .5, home: '' }; return [castlePerson(p, {}), p]; };
  for (const k of Object.keys(CASTLE_CAST)) if (k !== 'street') for (const s of ['hello', 'work', 'near', 'heart', 'thanks', 'shina']) for (const line of castleLines(k + '.' + s)) await see(...host(k), line, TOPICS, k + '.' + s);
  for (const [id, v] of Object.entries(CASTLE_VISITORS)) { const p = { role: 'guest', guest: id, m: castleGuestFigure(id)[0], seed: .5 }, who = castlePerson(p, {}); ct.visitor = { id, step: ct.steps, storyId: v.story ? state.stories[0].id : '', why: '' }; await see(who, p, castleCallersWord(who, ct), castleCallersPicks(who, ct), 'guest.' + id); }
  ct.visitor = null; if (page) { const n = L.length; await see(...host(page.split('.')[0]), castleLines(page)[0], TOPICS, page); L.length = n; await new Promise(r => setTimeout(r, 900)); } return L;
}
const all = await b.js(`(${look})(${JSON.stringify(process.env.PAGE || '')})`), high = all.filter(q => q[2] < +limit || q[3] > 8), early = all.filter(q => q[6]), by = new Map();
for (const q of all) { const k = q[0].startsWith('guest') ? 'guest' : q[0].split('.')[1]; by.set(k, [...(by.get(k) || []), q]); }
console.log(`${all.length} pages at ${size}, ${lang}: ${high.length} begin above ${limit} % or go on below their edge`);
if (early.length) console.log(`  on ${early.length} the last answer does not stand last: ${[...new Set(early.map(q => q[0].split('.')[1]))].join(', ')}`);
for (const [k, L] of by) { const t = L.map(q => q[2]).sort((a, c) => a - c); console.log(`  ${k.padEnd(7)} the highest at ${t[0]} %, the one in the middle at ${t[t.length >> 1]} %`); }
for (const q of high.sort((a, c) => a[2] - c[2]).slice(0, 12)) console.log('    ' + q.join(' | '));
if (process.env.SHOT) fs.writeFileSync(process.env.SHOT, Buffer.from((await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
b.close(); server.close(); setTimeout(() => process.exit(0), 300);
