// Module 28: What to do while the AI is busy. A call is asked again before anybody is told it failed, and an answer
// that has been spoken waits on this device, sealed, until it has its score. Practice never has to stop for either.

// ==================== ASKING AGAIN ====================
/** seconds before each new try, longer every time, as Google asks of its callers */
const AI_WAITS = [2, 5, 12, 30, 60, 120, 240];

/** Would it help to ask again? status and error are what the worker answered; status 0 means no answer came at all */
function isAiBusy(status, error) {
  if (error && typeof error.retryable === 'boolean') return error.retryable;
  if (!status || status === 429) return true;
  return status >= 500 && !/not configured|api key|permission|billing|blocked|MAX_TOKENS/i.test((error && error.message) || '');
}

/** how long to wait before try n + 1: what the service asks for, or a little longer every time, and never exactly the same */
function aiWaitSeconds(n, message = '') {
  const said = /retry in ([\d.]+)\s*s/i.exec(message);
  const base = said ? Math.min(900, Number(said[1]) + 1) : /in a minute/i.test(message) ? 62 : n > 20 ? 1800 : AI_WAITS[Math.min(Math.max(1, n), AI_WAITS.length) - 1];
  return base * (0.9 + 0.2 * Math.random());
}

function aiSleep(seconds, signal) {
  return new Promise((done, stop) => {
    const end = () => { clearTimeout(timer); stop(new DOMException('Aborted', 'AbortError')); };
    const timer = setTimeout(() => { if (signal) signal.removeEventListener('abort', end); done(); }, seconds * 1000);
    if (signal && signal.aborted) end();
    else if (signal) signal.addEventListener('abort', end, { once: true });
  });
}

/** what the worker says went wrong, read from a copy so that the caller can still read the answer itself */
async function aiErrorOf(res) {
  try { const data = await res.clone().json(); return (data && data.error) || null; } catch (e) { return null; }
}

/** Ask the AI worker, and while it is busy wait and ask again. Gives the last answer, good or bad.
 *  each: ms that one try may take. onWait(seconds, next try, tries, lost) lets a screen say what is going on; lost: nobody answered at all. */
async function askAi(path, body, { signal, tries = 3, each = 45000, onWait } = {}) {
  if (window.SB_DEMO) return demoRefusal();
  const text = JSON.stringify(body);
  for (let n = 1; ; n++) {
    const ctrl = new AbortController(), stop = () => ctrl.abort();
    let late = false, why = '', lost = false;
    if (signal) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      signal.addEventListener('abort', stop, { once: true });
    }
    const timer = setTimeout(() => { late = true; ctrl.abort(); }, each);
    try {
      const res = await fetch(getWorkerUrlOrDefault() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal, body: text });
      if (res.ok || n >= tries) return res;
      const error = await aiErrorOf(res);
      if (!isAiBusy(res.status, error)) return res;
      why = (error && error.message) || '';
    } catch (err) {
      if (signal && signal.aborted) throw err;
      if (n >= tries) throw new Error(late ? aiSays('The AI did not answer in time.', 'AIからの返事が、時間内に届かなかった。') : aiSays('There is no connection to the AI. Check the network and ask again.', 'AIにつながらない。通信を確かめて、もう一度。'));
      lost = true;
    } finally {
      clearTimeout(timer);
    }
    const seconds = aiWaitSeconds(n, why);
    if (onWait) onWait(Math.ceil(seconds), n + 1, tries, lost);
    await aiSleep(seconds, signal);
  }
}

/** in the language of the place one is in: the town has a choice of its own */
const aiSays = (en, ja) => (state.view === 'castle' && typeof castleView !== 'undefined' && castleView.on ? castleLang() : state.langMode) === 'en' ? en : ja;
/** one line for any screen that waits on the AI */
const aiWaitLine = (seconds, n, tries, lost = false) => lost ? aiSays(`No connection. Trying again in ${seconds}s (${n} of ${tries})…`, `つながらない。${seconds}秒後にもう一度（${tries}回中${n}回目）`) : aiSays(`The AI is busy. Trying again in ${seconds}s (${n} of ${tries})…`, `AIが混雑中。${seconds}秒後にもう一度（${tries}回中${n}回目）`);

// ==================== ANSWERS WAITING FOR A SCORE ====================
/** list: oldest first. A take is { id, ts, key, mode, storyId, targetLp, question, durationSec, mimeType, blob, audioUrl, tries, dueAt, scoring, kept } */
const speechTakes = { list: [], timer: 0, clock: 0, most: 20 };

const takesFor = key => speechTakes.list.filter(t => t.key === key);
const appIsLocked = () => document.getElementById('app-shell').classList.contains('hidden');

function takesStore(mode, run) {
  return new Promise((ok, no) => {
    const open = indexedDB.open('story-bank-takes', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('takes', { keyPath: 'id' });
    open.onerror = () => no(open.error);
    open.onsuccess = () => {
      const db = open.result, tx = db.transaction('takes', mode), asked = run(tx.objectStore('takes'));
      tx.oncomplete = () => { db.close(); ok(asked && asked.result); };
      tx.onerror = tx.onabort = () => { db.close(); no(tx.error); };
    };
  });
}

/** Seal a take with the key that only the passphrase gives, and keep it on this device. Without that key nothing is written: a voice is never stored in the clear */
async function keepTake(take) {
  const key = syncSession.encKey;
  if (!key || !window.indexedDB) return;
  try {
    const { blob, audioUrl, scoring, dueAt, kept, ...told } = take;
    const head = new TextEncoder().encode(JSON.stringify(told)), voice = new Uint8Array(await blob.arrayBuffer()), plain = new Uint8Array(4 + head.length + voice.length);
    new DataView(plain.buffer).setUint32(0, head.length);
    plain.set(head, 4);
    plain.set(voice, 4 + head.length);
    const iv = window.crypto.getRandomValues(new Uint8Array(12)), ct = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain);
    if (!speechTakes.list.includes(take)) return;
    await takesStore('readwrite', s => s.put({ id: take.id, iv, ct }));
    take.kept = true;
    showTakes(take.key);
  } catch (e) {}
}

/** what an earlier visit left waiting. Another tab may be at it already, and what another passphrase sealed stays as it is */
async function resumeTakes() {
  const key = syncSession.encKey, gen = syncSession.genId;
  if (!key || !window.indexedDB) return;
  let rows = [];
  try { rows = (await takesStore('readonly', s => s.getAll())) || []; } catch (e) { return; }
  for (const row of rows) {
    if (speechTakes.list.some(t => t.id === row.id)) continue;
    try {
      const plain = new Uint8Array(await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: row.iv }, key, row.ct)), n = new DataView(plain.buffer).getUint32(0);
      const told = JSON.parse(new TextDecoder().decode(plain.subarray(4, 4 + n))), blob = new Blob([plain.subarray(4 + n)], { type: told.mimeType });
      if (gen !== syncSession.genId || appIsLocked()) return;
      speechTakes.list.push({ ...told, blob, audioUrl: URL.createObjectURL(blob), kept: true, dueAt: Date.now() + 2000 });
    } catch (e) {}
  }
  speechTakes.list.sort((a, b) => a.ts - b.ts);
  runTakes();
}

/** the AI is busy: the take joins the line, and the page goes on */
function lineUpTake(take, message) {
  take.tries = Math.max(take.tries || 0, 2);
  take.dueAt = Date.now() + 1000 * aiWaitSeconds(take.tries + 1, message);
  speechTakes.list.push(take);
  while (speechTakes.list.length > speechTakes.most) dropTake(speechTakes.list[0].id);
  keepTake(take);
  runTakes();
}

/** out of the line, and off this device. Its sound stays in memory only when a result still plays it */
function dropTake(id, { playing = false } = {}) {
  const i = speechTakes.list.findIndex(t => t.id === id);
  if (i < 0) return;
  const [take] = speechTakes.list.splice(i, 1);
  if (!playing && take.audioUrl) { try { URL.revokeObjectURL(take.audioUrl); } catch (e) {} }
  if (window.indexedDB) takesStore('readwrite', s => s.delete(id)).catch(() => {});
  runTakes();
}

/** one answer at a time, whichever is due first */
function runTakes() {
  clearTimeout(speechTakes.timer);
  if (!speechTakes.list.length || speechTakes.list.some(t => t.scoring)) return;
  const next = speechTakes.list.reduce((a, b) => b.dueAt < a.dueAt ? b : a);
  speechTakes.timer = setTimeout(() => scoreWaitingTake(next), Math.max(0, next.dueAt - Date.now()));
  if (!speechTakes.clock) speechTakes.clock = setInterval(tellTakes, 1000);
}

async function scoreWaitingTake(take) {
  if (take.scoring || !speechTakes.list.includes(take) || appIsLocked()) return;
  if (navigator.onLine === false) { take.dueAt = Date.now() + 20000; runTakes(); return; }
  take.scoring = true;
  showTakes(take.key);
  const work = async lock => {
    if (lock === null) { take.dueAt = Date.now() + 30000; return; }   // another tab has this one in hand
    if (take.kept) {
      const still = await takesStore('readonly', s => s.count(take.id)).catch(() => 1);
      if (!still) { dropTake(take.id); return; }                      // ... or has finished it
    }
    try {
      const parsed = await askForScore(take, { tries: 1 });
      if (!speechTakes.list.includes(take)) return;
      dropTake(take.id, { playing: true });
      if (parsed) keepScore(take, parsed);
      for (const t of speechTakes.list) t.dueAt = Math.min(t.dueAt, Date.now() + 1500);   // it is awake: the others go at once
    } catch (err) {
      if (!speechTakes.list.includes(take)) return;
      if (!err.busy) { dropTake(take.id, { playing: true }); refuseTake(take, err); return; }
      take.tries++;
      take.dueAt = Date.now() + 1000 * aiWaitSeconds(take.tries + 1, err.message);
      speechTakes.list.forEach((t, i) => { t.dueAt = Math.max(t.dueAt, take.dueAt + i * 1500); });
      keepTake(take);
    }
  };
  try {
    if (navigator.locks) await navigator.locks.request('story-bank-take-' + take.id, { ifAvailable: true }, work);
    else await work();
  } finally {
    take.scoring = false;
    runTakes();
    showTakes(take.key);
  }
}

// ---- What the page says about them ----
function takeStatus(take) {
  if (take.scoring) return aiSays('Scoring now…', '採点中…');
  if (navigator.onLine === false) return aiSays('Waiting for the internet', 'インターネットの接続待ち');
  const left = Math.max(0, Math.ceil((take.dueAt - Date.now()) / 1000));
  return aiSays(`Next try in ${formatClock(left)}`, `次の採点まで ${formatClock(left)}`);
}

function waitingTakesHtml(key) {
  const list = takesFor(key);
  if (!list.length) return '';
  const kept = list.every(t => t.kept);
  return `
    <div class="surface space-y-2.5 rounded-xl border px-3.5 py-3 text-xs">
      <div class="font-medium ink-primary">${aiSays('The scoring AI is busy, so your answer waits its turn.', '採点のAIが混雑中。この録音は順番待ち。')}</div>
      <p class="ink-secondary">${aiSays('It will be scored without another tap. The gold for speaking is already yours, and you can go on to the next story.', '空きしだい自動で採点。話したぶんの金はもう入っているので、次の話へ進んで大丈夫。')} ${kept ? aiSays('The recording is kept on this device, encrypted, even if you close this page.', '録音は暗号化してこの端末に保存済み。ページを閉じても消えない。') : aiSays('Keep this page open until it is scored.', '採点が済むまで、このページは開いたままに。')}</p>
      ${list.map(t => `
        <div class="flex flex-wrap items-center gap-2 pt-1">
          <audio controls src="${t.audioUrl}" class="w-full sm:w-56"></audio>
          <span class="tabular ink-secondary" data-take-status="${escapeHtml(t.id)}">${takeStatus(t)}</span>
          <button type="button" data-take-now="${escapeHtml(t.id)}" class="btn-primary h-9 rounded-lg px-3.5 text-xs font-semibold" ${t.scoring ? 'disabled' : ''}>${aiSays('Try now', 'いま採点')}</button>
          <button type="button" data-take-drop="${escapeHtml(t.id)}" class="btn-ghost h-9 rounded-lg px-3 text-xs font-semibold">${aiSays('Delete', '消す')}</button>
        </div>`).join('')}
    </div>`;
}

/** draw the panel again only when it is the one on the screen, and never under a finger on the player */
function showTakes(key) {
  if (!appIsLocked() && !speechCoach.recording && ![...document.querySelectorAll('audio')].some(a => !a.paused)) syncRecordingBarsAndPanels();
}

function tellTakes() {
  if (!speechTakes.list.length) { clearInterval(speechTakes.clock); speechTakes.clock = 0; return; }
  for (const el of document.querySelectorAll('[data-take-status]')) { const t = speechTakes.list.find(q => q.id === el.dataset.takeStatus); if (t) el.textContent = takeStatus(t); }
}

document.addEventListener('click', e => {
  const now = e.target.closest('[data-take-now]'), drop = e.target.closest('[data-take-drop]');
  if (now) { const t = speechTakes.list.find(q => q.id === now.dataset.takeNow); if (t) { t.dueAt = 0; runTakes(); } }
  if (drop && window.confirm(aiSays('Delete this recording without a score?', 'この録音を、採点しないまま消しますか？'))) { dropTake(drop.dataset.takeDrop); syncRecordingBarsAndPanels(); }
});
window.addEventListener('online', () => { for (const t of speechTakes.list) t.dueAt = Date.now() + 1000; runTakes(); });

SB.registerFeature({
  onUnlock: resumeTakes,
  onLockPre() {
    clearTimeout(speechTakes.timer);
    clearInterval(speechTakes.clock);
    speechTakes.clock = 0;
    for (const t of speechTakes.list.splice(0)) { try { URL.revokeObjectURL(t.audioUrl); } catch (e) {} }
  }
});
