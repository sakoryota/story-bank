#!/usr/bin/env node
// Story Bank Automated Regression, Security, Crypto, Sync, Health & Worker QA Suite.
// Run via: npm test  (or: node tests/verify.mjs)

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '..');

const html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const cssSrc = fs.readFileSync(path.join(REPO, 'styles/app.css'), 'utf8');
const swSrc = fs.readFileSync(path.join(REPO, 'sw.js'), 'utf8');
const wranglerSrc = fs.readFileSync(path.join(REPO, 'cloudflare/wrangler.toml'), 'utf8');
const workerEntrySrc = fs.readFileSync(path.join(REPO, 'cloudflare/worker.js'), 'utf8');
const workerSyncSrc = fs.readFileSync(path.join(REPO, 'cloudflare/src/routes/sync.js'), 'utf8');

const jsDir = path.join(REPO, 'js');
// Parse EXACT <script defer src="./js/..."> load order from index.html so VM boot matches real browser execution 1:1!
const orderedJsFromHtml = [...html.matchAll(/<script\b[^>]*\bsrc=["']\.\/js\/([^"'?]+\.js)[^"']*["']/gi)].map(m => m[1]);
const diskJsFiles = fs.readdirSync(jsDir).filter(f => f.endsWith('.js')).sort();
assert.deepEqual([...orderedJsFromHtml].sort(), diskJsFiles, 'Every js/*.js file on disk must be loaded by index.html');
const jsFiles = orderedJsFromHtml;
assert(jsFiles.length >= 16, `Expected 16+ modular js/*.js files, found ${jsFiles.length}`);
const jsByFile = Object.fromEntries(jsFiles.map(f => [f, fs.readFileSync(path.join(jsDir, f), 'utf8')]));
const allJsCode = jsFiles.map(f => jsByFile[f]).join('\n');
const kokoroWorkerSrc = fs.readFileSync(path.join(REPO, 'js/workers/kokoro-tts.worker.js'), 'utf8');

console.log('=== 1. Syntax & Modular Integrity Checks ===');
// Inline scripts in index.html
const scriptMatches = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
let inlineScripts = 0;
let vaultInlineScript = '';
for (const m of scriptMatches) {
  const attrs = m[1] || '';
  const code = m[2] || '';
  if (/\bsrc\s*=/.test(attrs)) continue;
  if (/type="importmap"/.test(attrs)) { JSON.parse(code); continue; }
  inlineScripts++;
  new vm.Script(code, { filename: `index.html#inline-${inlineScripts}` });
  if (code.includes('ENCRYPTED_PAYLOAD')) vaultInlineScript = code;
}
assert(vaultInlineScript.includes('/*VAULT_START*/') && vaultInlineScript.includes('/*VAULT_END*/'), 'index.html must preserve /*VAULT_START*/ .. /*VAULT_END*/');
assert(/(\/\*VAULT_START\*\/[\s\S]*?const ENCRYPTED_PAYLOAD = )[\s\S]*?(;\s*\/\/ \/\*VAULT_END\*\/)/.test(html), 'reencrypt-export-btn regex must match index.html');

// Each client JS module individually + combined in load order + module worker syntax
for (const f of jsFiles) {
  new vm.Script(jsByFile[f], { filename: `js/${f}` });
}
new vm.Script(kokoroWorkerSrc.replace(/\bawait\s+import\(/g, 'await Promise.resolve('), { filename: 'js/workers/kokoro-tts.worker.js' });
new vm.Script(vaultInlineScript + '\n' + allJsCode, { filename: 'combined-client.js' });

// REAL SEQUENTIAL <script defer> LOAD-ORDER EXECUTION TEST (catches cross-file forward references & TDZ crashes!)
{
  const makeStubEl = () => ({
    classList: { add() {}, remove() {}, toggle() {}, contains: () => true },
    style: {},
    dataset: {},
    value: '',
    textContent: '',
    innerHTML: '',
    checked: false,
    disabled: false,
    addEventListener() {},
    removeEventListener() {},
    setAttribute() {},
    removeAttribute() {},
    getAttribute: () => null,
    focus() {},
    select() {},
    closest: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    replaceChildren() {},
    appendChild() {},
    removeChild() {}
  });
  const docListeners = [];
  const stubDocument = {
    documentElement: makeStubEl(),
    body: makeStubEl(),
    activeElement: null,
    hidden: false,
    getElementById: () => makeStubEl(),
    querySelector: () => makeStubEl(),
    querySelectorAll: () => [],
    createElement: () => makeStubEl(),
    addEventListener(ev, fn) { docListeners.push(ev); },
    removeEventListener() {}
  };
  const stubStorage = new Map();
  const stubWindow = {
    crypto: globalThis.crypto,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {},
    removeEventListener() {},
    speechSynthesis: { getVoices: () => [], cancel() {}, addEventListener() {} },
    location: { protocol: 'https:', hostname: 'sakoryota.github.io', origin: 'https://sakoryota.github.io' },
    localStorage: {
      getItem: (k) => (stubStorage.has(k) ? stubStorage.get(k) : null),
      setItem: (k, v) => stubStorage.set(k, String(v)),
      removeItem: (k) => stubStorage.delete(k)
    }
  };
  const bootCtx = vm.createContext({
    window: stubWindow,
    self: stubWindow,
    document: stubDocument,
    localStorage: stubWindow.localStorage,
    location: stubWindow.location,
    navigator: { userAgent: 'Mozilla/5.0 (Macintosh)', onLine: true, clipboard: { writeText: async () => {} } },
    crypto: globalThis.crypto,
    speechSynthesis: stubWindow.speechSynthesis,
    console,
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    URL,
    TextEncoder, TextDecoder, btoa, atob, Blob: globalThis.Blob,
    AbortController, AbortSignal,
    Event: globalThis.Event,
    CustomEvent: globalThis.CustomEvent,
    Map, Set, WeakMap, WeakSet, Promise, Date, Math, JSON, RegExp, Error,
    Array, Object, String, Number, Boolean, Uint8Array, Int16Array, Float32Array, DataView, ArrayBuffer,
    fetch: async () => ({ ok: false, status: 503, json: async () => ({}), text: async () => '' })
  });
  vm.runInContext(vaultInlineScript, bootCtx, { filename: 'index.html#vault-inline' });
  for (const f of jsFiles) {
    vm.runInContext(jsByFile[f], bootCtx, { filename: `js/${f}` });
  }
  assert(typeof bootCtx.bootAppWithPayload === 'function', 'Sequential boot defined bootAppWithPayload');
  assert(typeof bootCtx.pullAndSyncCloud === 'function', 'Sequential boot defined pullAndSyncCloud');
  assert(typeof bootCtx.renderHealthView === 'function', 'Sequential boot defined renderHealthView');
  assert(typeof bootCtx.openAiChatForHealthUpgrade === 'function', 'Sequential boot defined openAiChatForHealthUpgrade');
  assert(typeof bootCtx.streamLocalNeuralTts === 'function', 'Sequential boot defined streamLocalNeuralTts');
  assert(typeof bootCtx.acquireStudioMicStream === 'function', 'Sequential boot defined acquireStudioMicStream');
  assert(typeof bootCtx.renderArticulatedAvatarSvg === 'function', 'Sequential boot defined renderArticulatedAvatarSvg');
  assert(typeof bootCtx.estimateFundamentalPitchHz === 'function', 'Sequential boot defined estimateFundamentalPitchHz');
}
console.log(`PASS: ${inlineScripts} inline scripts + ${jsFiles.length} modular js/*.js files parsed & sequentially executed cleanly (zero forward-reference / TDZ errors).`);

// Service Worker syntax + asset completeness check
new vm.Script(swSrc, { filename: 'sw.js' });
const localHrefAssets = [...html.matchAll(/<link\b[^>]*\bhref=["'](\.\/[^"'?]+)[^"']*["']/gi)].map(m => m[1]);
const localScriptAssets = [...html.matchAll(/<script\b[^>]*\bsrc=["'](\.\/[^"'?]+)[^"']*["']/gi)].map(m => m[1]);
for (const asset of [...new Set([...localHrefAssets, ...localScriptAssets])]) {
  assert(swSrc.includes(`'${asset}'`) || swSrc.includes(`"${asset}"`), `sw.js ASSETS missing ${asset} (would break offline PWA!)`);
  const diskPath = path.join(REPO, asset.replace(/^\.\//, ''));
  assert(fs.existsSync(diskPath), `Referenced asset does not exist on disk: ${asset}`);
}
console.log(`PASS: sw.js parses cleanly and caches all ${localHrefAssets.length + localScriptAssets.length} local assets.`);

// Modular Worker native ES module imports
const workerDefault = (await import(path.join(REPO, 'cloudflare/worker.js'))).default;
const workerConfig = await import(path.join(REPO, 'cloudflare/src/config.js'));
const workerSchemas = await import(path.join(REPO, 'cloudflare/src/schemas.js'));
const workerSync = await import(path.join(REPO, 'cloudflare/src/routes/sync.js'));
assert.equal(typeof workerDefault.fetch, 'function', 'Worker entrypoint exports default.fetch');
console.log('PASS: Modular Cloudflare Worker (worker.js + src/*) imported cleanly.');

console.log('\n=== 2. Security, Privacy, CSS & DOM ID Guardrails ===');
const allRepoText = [
  html, cssSrc, swSrc, wranglerSrc, workerEntrySrc, workerSyncSrc,
  ...Object.values(jsByFile),
  fs.readFileSync(path.join(REPO, 'cloudflare/src/routes/ai.js'), 'utf8'),
  fs.readFileSync(path.join(REPO, 'cloudflare/src/routes/tts.js'), 'utf8')
].join('\n');

assert(!/crossorigin\s*=\s*["']anonymous["'][^>]*tailwindcss|tailwindcss[^>]*crossorigin\s*=\s*["']anonymous["']/i.test(html), 'Tailwind must NOT have crossorigin=anonymous');
assert(!/\bshadow-xs\b/.test(html + allJsCode), 'Invalid Tailwind 3.4 class shadow-xs found');
assert(!/--bg-canvas\b/.test(html + cssSrc + allJsCode), 'Undefined CSS variable --bg-canvas found');
assert(!/AQ\.Ab8RN6/.test(allRepoText), 'API key leakage detected');
assert(!/\bBOLDLY\b/.test(allRepoText), 'Plaintext personal story leakage detected');
assert(!/iZFQfpnpi9o61Ykp/.test(allRepoText), 'Passphrase leakage detected');
assert(!/\.hidden\s*\{\s*display:\s*none\s*!important/i.test(cssSrc + html), 'NEVER put !important on .hidden');
assert(jsByFile['13-local-neural-tts.js'].includes('worker.terminate()') && jsByFile['13-local-neural-tts.js'].includes('localNeuralTts.worker = null'), 'Local TTS worker.onerror MUST terminate & reset dead worker handle for clean retries');
assert(swSrc.includes('./js/workers/kokoro-tts.worker.js'), 'sw.js ASSETS must cache kokoro-tts.worker.js');
assert(swSrc.includes('transformers-cache') && swSrc.includes('kokoro-voices'), 'sw.js activate MUST preserve transformers-cache & kokoro-voices across app updates');
assert(kokoroWorkerSrc.includes('splitter.close()'), 'kokoro-tts.worker.js MUST explicitly close TextSplitterStream so kokoro-js@1.2.1 generator terminates');
assert(jsByFile['14-wasm-mic-dsp.js'].includes('audioCtx.sampleRate === 48000'), 'RNNoise AudioWorklet must guard 48kHz native sampleRate');
assert(jsByFile['03-audio-tts.js'].includes('getEffectiveTtsCacheVoice(voiceId) + \'::\' + hashTtsKey(plan.fullText)'), 'playFullStoryNeural must use getEffectiveTtsCacheVoice for 0ms local replay cache hits');
assert(/binding\s*=\s*"SYNC_KV"/.test(wranglerSrc) && /5171038a87da4820b72dc4f0cd1e848e/.test(wranglerSrc), 'wrangler.toml must bind SYNC_KV');
assert(/Local Camera Only · Never Uploaded/.test(html), 'Local-only camera privacy badge missing');
assert(/audio:\s*false/.test(allJsCode), 'Video getUserMedia must explicitly pass audio: false');
assert(/handsFreeOn:\s*false/.test(allJsCode), 'Hands-free auto-finish must default OFF');
assert(/vrHistory\.slice\(0,\s*15\)/.test(allJsCode), 'VR history must cap at 15 entries');
assert(/event\.request\.cache\s*===\s*['"]no-store['"]/.test(swSrc), 'sw.js should bypass no-store requests');
assert(/id="mobile-bottom-nav"[\s\S]{0,400}grid-cols-5/.test(html), 'Mobile bottom nav must use grid-cols-5 for 5 tabs');
assert(/data-view="health"/.test(html) && /id="view-health"/.test(html), '4th Health view & nav tab missing');

// P0 Lock Vault & Sync Invariants
const bootCode = jsByFile['12-boot.js'];
const lockIdx = bootCode.indexOf("document.getElementById('lock-now-btn').addEventListener");
const lockSlice = bootCode.slice(lockIdx, lockIdx + 2400);
assert(lockSlice.indexOf('clearTimeout(memoSaveTimer)') > 0, 'P0-4: Lock Vault must clear memoSaveTimer');
assert(lockSlice.indexOf('wipeSyncSessionOnLock()') > 0 && lockSlice.indexOf('wipeSyncSessionOnLock()') < lockSlice.indexOf('state.stories = []'), 'P0: wipeSyncSessionOnLock() MUST run before state.stories = []');
assert(lockSlice.includes('abortHealthAudit()') && lockSlice.includes('state.healthAudit = null'), 'Lock Vault must abort and clear health audit');
assert(lockSlice.includes("SB.runHooks('onLockPre')") && lockSlice.includes("SB.runHooks('onLockDomClear')"), 'Lock Vault must fire SB lifecycle hooks');

const syncCode = jsByFile['10-cloud-sync.js'];
const saveSyncMetaSlice = syncCode.slice(syncCode.indexOf('function saveSyncMeta()'), syncCode.indexOf('function saveSyncMeta()') + 450);
assert(!/encKey|authToken|vaultId|passphrase/i.test(saveSyncMetaSlice), 'P0: saveSyncMeta must never persist secrets');

const pullStart = syncCode.indexOf('async function pullAndSyncCloud');
const pullBody = syncCode.slice(pullStart, syncCode.indexOf('async function deleteCloudSyncCopy'));
const lockBody = pullBody.slice(pullBody.indexOf('runCloudSyncSerialized(async () => {'), pullBody.indexOf('if (needsFollowUpPush'));
assert(!/pullAndSyncCloud\s*\(/.test(lockBody), 'P0-1: pullAndSyncCloud MUST NOT recurse inside runCloudSyncSerialized');
assert(/for\s*\(\s*let attempt\s*=\s*0;\s*attempt\s*<=\s*3;\s*attempt\+\+\s*\)/.test(lockBody), 'P0-1: Iterative CAS retry loop required');
assert(/applySyncBundleToLocal\(merged,\s*remote\.rev,\s*\{\s*broadcast:\s*false,\s*keepDirty:\s*true\s*\}\)/.test(lockBody), 'P1-6: Pre-PUT merge MUST pass keepDirty: true');
assert(/cache:\s*['"]no-store['"]/.test(syncCode), 'P1-1: Client /sync fetch must pass cache: no-store');
assert(/'Cache-Control':\s*'no-store'/.test(workerSyncSrc), 'P1-1: Worker /sync must set Cache-Control: no-store');

const vaultStateCode = jsByFile['02-vault-state.js'];
const savePersistedSlice = vaultStateCode.slice(vaultStateCode.indexOf('function savePersisted'), vaultStateCode.indexOf('function savePersisted') + 650);
assert(/state\.stories\.length === 0/.test(savePersistedSlice), 'P0-4: savePersisted must refuse empty state.stories');
assert(!/localUpdatedAt:\s*Date\.now\(\)/.test(syncCode.slice(syncCode.indexOf('function buildLocalSyncBundle'), syncCode.indexOf('function buildLocalSyncBundle') + 400)), 'P0-2: buildLocalSyncBundle must use state.localUpdatedAt');

// DOM ID Integrity across index.html + all JS templates
const allDeclaredIds = new Set([...(html + '\n' + allJsCode).matchAll(/\bid\s*=\s*["']([a-zA-Z0-9_-]+)["']/g)].map(m => m[1]));
const referencedIds = [...allJsCode.matchAll(/document\.getElementById\(\s*['"]([a-zA-Z0-9_-]+)['"]\s*\)/g)].map(m => m[1]);
const missingIds = [...new Set(referencedIds.filter(id => !allDeclaredIds.has(id)))];
assert.deepEqual(missingIds, [], `Missing DOM IDs referenced by getElementById: ${missingIds.join(', ')}`);

const htmlNoScripts = html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
const staticIdCounts = new Map();
for (const m of htmlNoScripts.matchAll(/\bid\s*=\s*["']([a-zA-Z0-9_-]+)["']/g)) {
  staticIdCounts.set(m[1], (staticIdCounts.get(m[1]) || 0) + 1);
}
const dupIds = [...staticIdCounts.entries()].filter(([, c]) => c > 1);
assert.deepEqual(dupIds, [], `Duplicate static HTML IDs found: ${JSON.stringify(dupIds)}`);
console.log(`PASS: Zero guardrail/security violations; all ${new Set(referencedIds).size} DOM IDs valid with zero duplicates.`);

console.log('\n=== 3. Client Unit, Crypto, Smart Merge & Health Checkup Torture Tests ===');
function extractFn(src, name) {
  const re = new RegExp(`^(?:async )?function ${name}\\s*\\([\\s\\S]*?^\\}`, 'm');
  const m = re.exec(src);
  if (!m) throw new Error(`Function ${name} not found`);
  return m[0];
}

const fnsToExtract = [
  'escapeHtml',
  'formatInlineMdSafe',
  'formatAiMarkdownSafe',
  'tryParseDraftJson',
  'extractStoryDraftBlock',
  'buildFullBankContextForChat',
  'chosenStoryNote',
  'validateWorkerOrigin',
  'stripProtoKeys',
  'sanitizeImportedStory',
  'sanitizeImportedBackup',
  'sanitizeHealthAuditData',
  'mergeStoriesWithDefaults',
  'parseWavInfo',
  'sliceWavBuffer',
  'computeSnappedSentenceTimings',
  'renderWordClickableText',
  'deepClone',
  'b64ToBytes',
  'bytesToB64',
  'bytesToHex',
  'deriveSyncCredentials',
  'encryptSyncBundle',
  'decryptSyncEnvelope',
  'storyContentFingerprint',
  'storyRichnessScore',
  'mergePracticeHistoryLists',
  'mergeSyncBundles',
  'scoreToHealthGrade',
  'extractOpeningTrigrams',
  'computeLocalPortfolioHealth',
  'mapVoiceIdToKokoro',
  'float32ToInt16Bytes',
  'renderArticulatedAvatarSvg',
  'computeVisemeFromSpectrum',
  'estimateFundamentalPitchHz',
  'computePitchVarietyMetrics',
  'scoreEyeContactFromBlendshapes'
];

const lpOrderMatch = jsByFile['01-constants.js'].match(/const LP_ORDER = (\[[\s\S]*?\]);/);
const healthAcronymsMatch = jsByFile['11-health-checkup.js'].match(/const HEALTH_COMMON_ACRONYMS = new Set\(\[[\s\S]*?\]\);/);
const kokoroMapMatch = jsByFile['13-local-neural-tts.js'].match(/const KOKORO_VOICE_MAP = (\{[\s\S]*?\});/);
const rigStylesMatch = jsByFile['15-vr-avatar-engine.js'].match(/const VR_RIG_STYLES = (\{[\s\S]*?\n\});/);
assert(lpOrderMatch && healthAcronymsMatch && kokoroMapMatch && rigStylesMatch, 'Missing extracted constants');

const harnessCode = `
const CLUSTERS = [
  { key: 'Scale & Architecture', label: 'Scale', color: 'indigo' },
  { key: 'Execution & Ownership', label: 'Exec', color: 'teal' }
];
const TTS_RATES = [0.75, 0.85, 0.95, 1.0, 1.1];
const TTS_VOICES = [{ id: 'Charon' }, { id: 'Kore' }];
const DEFAULT_TMAY = { general: [], mobility: [] };
const SYNC_SALT_STR = 'story-bank-zk-sync-salt-v1';
const REFRESHED_IPT_IDS = new Set(['S4', 'S5', 'S6']);
const LP_ORDER = ${lpOrderMatch[1]};
${healthAcronymsMatch[0]}
const KOKORO_VOICE_MAP = ${kokoroMapMatch[1]};
const VR_RIG_STYLES = ${rigStylesMatch[1]};
const ttsTimingCache = new Map();
${fnsToExtract.map(name => extractFn(allJsCode, name)).join('\n\n')}
module.exports = { ${fnsToExtract.join(', ')} };
`;

const ctx = {
  module: { exports: {} },
  window: { crypto: globalThis.crypto },
  crypto: globalThis.crypto,
  TextEncoder, TextDecoder, btoa, atob, Set, Map, URL,
  ArrayBuffer, DataView, Uint8Array, Int16Array, Float32Array,
  Number, Math, Date, JSON, Object, Array, RegExp, String, Boolean, Error
};
vm.runInNewContext(harnessCode, ctx);
const fns = ctx.module.exports;

// Markdown, XSS, Draft extraction, Word-level TTS offset, Sanitization
assert.equal(fns.escapeHtml(`<img src=x onerror="alert('1')">`), '&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt;');
const mdOut = fns.formatAiMarkdownSafe(`### Revised\n\n\`\`\`english\nI **shipped** <script>alert(1)</script>.\n\`\`\``);
assert(mdOut.includes('<h3>Revised</h3>') && mdOut.includes('&lt;script&gt;alert(1)&lt;/script&gt;') && !mdOut.includes('<strong>shipped</strong>'));

const r1 = fns.extractStoryDraftBlock('English:\n```story-draft\n{"storyId":"S1","hook":"Strong",}\n```', true);
assert.equal(r1.draft.hook, 'Strong');
const r2 = fns.extractStoryDraftBlock('Intro\n```story-draft\n{"hook":"Broken\n```', true);
assert.equal(r2.draft, null);
assert(r2.displayText.includes('Broken'));

// The coach once asked "which story?" with one chosen above the chat. That one is named beside the question, and is whole however large the bank is
ctx.state = { tmay: {}, stories: Array.from({ length: 14 }, (_, i) => ({ id: 'S' + (i + 1), num: String(i + 1).padStart(2, '0'), title: 'Story ' + (i + 1), beats: ['x'.repeat(6000)], script: { open: 'Told ' + (i + 1) } })) };
ctx.getStoryById = id => ctx.state.stories.find(s => s.id === id) || null;
assert(/story 08 "Story 8" \(id S8\)[^\n]*これ/.test(fns.chosenStoryNote('S8')) && fns.chosenStoryNote('') === '' && fns.chosenStoryNote('gone') === '');
const bankOf8 = JSON.parse(fns.buildFullBankContextForChat('S8', ''));
assert(bankOf8.chosenStory.id === 'S8' && bankOf8.chosenStory.script.open === 'Told 8' && bankOf8.otherStories.length === 13 && !bankOf8.otherStories.some(s => s.id === 'S8' || s.script));
assert.equal(JSON.parse(fns.buildFullBankContextForChat('', '')).stories.length, 14);
assert(/text: chosenStoryNote\(targetId\) \+ userMessage/.test(jsByFile['07-ai-coach.js']), 'The question has to go out with the name of the chosen story');

assert.equal(fns.validateWorkerOrigin('https://story-bank-ai.ryotasako.workers.dev/'), 'https://story-bank-ai.ryotasako.workers.dev');
assert.equal(fns.validateWorkerOrigin('http://evil.com'), null);

const dirtyBackup = JSON.parse('{"__proto__":{"polluted":true},"stories":[{"id":"S1","title":"Test","updatedAt":12345,"lps":[{"lp":"Ownership","role":"EvilRole"}],"practiceHistory":[{"totalScore":999}]}],"mastery":{"S1":99,"S2":2},"srs":{"S1":{"dueAt":900,"intervalDays":3,"reps":2,"ease":2.55,"lastReviewedAt":800},"S2":{"ease":99}}}');
const cleanBackup = fns.sanitizeImportedBackup(dirtyBackup);
assert.equal(({}).polluted, undefined);
assert.equal(cleanBackup.stories[0].updatedAt, 12345);
assert.equal(cleanBackup.srs.S1.ease, 2.55);
assert.equal(cleanBackup.srs.S1.lastReviewedAt, 800);
assert.equal(cleanBackup.srs.S2.ease, 3.0);

const mergedDef = fns.mergeStoriesWithDefaults([{ id: 'S1', title: 'Edited S1', updatedAt: 77777 }], [{ id: 'S1', title: 'Default S1', vaultRev: 0 }], false);
assert.equal(mergedDef[0].updatedAt, 77777);

const userSent = 'Every request had to pull data from multiple database tables, and I modeled what that would cost us at ten thousand vehicles.';
assert(fns.renderWordClickableText(userSent).includes(`data-word-off="${userSent.indexOf('would')}">would</span>`));

// WebCrypto Zero-Knowledge E2E Sync Torture Tests
const credsA1 = await fns.deriveSyncCredentials('CorrectHorseBatteryStaple-2026!');
const credsA2 = await fns.deriveSyncCredentials('CorrectHorseBatteryStaple-2026!');
const credsB = await fns.deriveSyncCredentials('WrongPassphrase-999!');
assert.match(credsA1.vaultId, /^[0-9a-f]{64}$/);
assert.match(credsA1.authToken, /^[0-9a-f]{64}$/);
assert.notEqual(credsA1.vaultId, credsA1.authToken);
assert.equal(credsA1.vaultId, credsA2.vaultId);
assert.equal(credsA1.encKey.extractable, false);

const sampleBundle = { v: 1, localUpdatedAt: 1700000000000, stories: [{ id: 'S1', title: 'Secret', script: { open: 'Confidential' } }], mastery: { S1: 2 } };
const env1 = await fns.encryptSyncBundle(sampleBundle, 1, credsA1);
const env2 = await fns.encryptSyncBundle(sampleBundle, 1, credsA1);
assert.notEqual(env1.iv, env2.iv);
assert(!env1.ct.includes('Confidential'));
assert.deepEqual(await fns.decryptSyncEnvelope(env1, 1, credsA2), sampleBundle);
await assert.rejects(() => fns.decryptSyncEnvelope(env1, 1, credsB));
await assert.rejects(() => fns.decryptSyncEnvelope(env1, 2, credsA1));
const ctBytes = fns.b64ToBytes(env1.ct);
ctBytes[0] ^= 0xff;
await assert.rejects(() => fns.decryptSyncEnvelope({ ...env1, ct: fns.bytesToB64(ctBytes) }, 1, credsA1));

// Smart Merge, Conflict Detection & Tombstones
const baseTime = 10000;
const localDiv = {
  localUpdatedAt: 20000,
  stories: [
    { id: 'S1', title: 'S1 PC', updatedAt: 15000, script: { open: 'PC' }, practiceHistory: [{ ts: 100, totalScore: 80 }] },
    { id: 'S2', title: 'S2 Orig', updatedAt: 5000, script: { open: 'Orig' }, practiceHistory: [] },
    { id: 'S_PC', title: 'PC Custom', updatedAt: 16000, script: { open: 'PC' }, practiceHistory: [] }
  ],
  mastery: { S1: 2, S2: 1 },
  aiChatSessions: [{ id: 'c1', updatedAt: 15000, messages: [{ role: 'user', content: 'hi' }] }],
  vrHistory: [{ ts: 1000, totalScore: 82 }],
  healthAudit: { overallScore: 80, auditedAt: 12000 }
};
const remoteDiv = {
  localUpdatedAt: 21000,
  stories: [
    { id: 'S1', title: 'S1 Orig', updatedAt: 5000, script: { open: 'Orig' }, practiceHistory: [{ ts: 200, totalScore: 88 }] },
    { id: 'S2', title: 'S2 iOS', updatedAt: 18000, script: { open: 'iOS' }, practiceHistory: [] },
    { id: 'S_IOS', title: 'iOS Custom', updatedAt: 19000, script: { open: 'iOS' }, practiceHistory: [] }
  ],
  mastery: { S1: 1, S2: 2 },
  aiChatSessions: [{ id: 'c2', updatedAt: 19000, messages: [{ role: 'user', content: 'ios' }] }],
  vrHistory: [{ ts: 2000, totalScore: 91 }],
  healthAudit: { overallScore: 88, auditedAt: 19500 }
};
const disjointRes = fns.mergeSyncBundles(localDiv, remoteDiv, baseTime);
assert.deepEqual([...disjointRes.conflictingStoryIds], []);
assert.equal(disjointRes.merged.stories.find(s => s.id === 'S1').title, 'S1 PC');
assert.equal(disjointRes.merged.stories.find(s => s.id === 'S2').title, 'S2 iOS');
assert.equal(disjointRes.merged.stories.find(s => s.id === 'S1').practiceHistory.length, 2);

const remoteColl = fns.deepClone(remoteDiv);
remoteColl.stories[0].title = 'S1 iOS';
remoteColl.stories[0].updatedAt = 19500;
assert.deepEqual([...fns.mergeSyncBundles(localDiv, remoteColl, baseTime).conflictingStoryIds], ['S1']);

const localDel = fns.deepClone(localDiv);
localDel.deletedStoryIds = { S_IOS: 25000 };
assert(!fns.mergeSyncBundles(localDel, remoteDiv, baseTime).merged.stories.some(s => s.id === 'S_IOS'));

// Health Checkup Local Diagnostics
const localHealth = fns.computeLocalPortfolioHealth([
  {
    id: 'S1', num: '01', title: 'Story One', lps: [{ lp: 'Ownership', role: 'Primary' }],
    script: { open: 'At our autonomous driving startup under SoftBank, latency spiked.', st: 'We built platform version two.', action: 'We analyzed logs and we rebuilt pipeline and we shipped. I helped.', result: 'Improved reliability by 40%.' }
  },
  {
    id: 'S2', num: '02', title: 'Story Two', lps: [{ lp: 'Bias for Action', role: 'Primary' }],
    script: { open: 'At our autonomous driving startup under SoftBank, regulations changed.', st: 'We built platform version two.', action: 'I redesigned QZXT schema, I ran tests, and I aligned leads.', result: 'I cut latency by 40% from 800ms to 480ms.' }
  }
]);
assert(localHealth.redundantPairs.length >= 1);
assert(localHealth.perStory.S1.iPct < 60 && localHealth.perStory.S2.iPct >= 80);
assert(localHealth.perStory.S1.barePercents.includes('40%') && localHealth.perStory.S2.barePercents.length === 0);
assert(localHealth.perStory.S2.unexplainedJargon.includes('QZXT'));

// VR FSM check
const fsmMatch = jsByFile['08-vr-studio.js'].match(/const VR_TRANSITIONS = (\{[\s\S]*?\});/);
const VR_TRANSITIONS = vm.runInNewContext('(' + fsmMatch[1] + ')');
assert.equal(Object.keys(VR_TRANSITIONS).length, 8);
for (const st of Object.keys(VR_TRANSITIONS)) assert(VR_TRANSITIONS[st].includes('lobby'));

// --- 4 C++/WASM ACCELERATION ENGINE UNIT & DSP TORTURE TESTS ---
// 1. Local Neural TTS (Kokoro voice mapping & Float32->Int16 PCM conversion)
for (const v of ['Charon', 'Puck', 'Orus', 'Fenrir', 'Kore', 'Aoede']) {
  assert.match(fns.mapVoiceIdToKokoro(v), /^[ab][mf]_[a-z]+$/, `Valid Kokoro voice mapping for ${v}`);
}
const pcmOut = fns.float32ToInt16Bytes(new Float32Array([-1.5, -1.0, 0, 1.0, 1.8]));
const pcmDv = new DataView(pcmOut.buffer);
assert.equal(pcmDv.getInt16(0, true), -32768, 'Clamps -1.5 to -32768');
assert.equal(pcmDv.getInt16(4, true), 0, 'Maps 0 to 0');
assert.equal(pcmDv.getInt16(8, true), 32767, 'Clamps +1.8 to +32767');

// 2. 60fps Articulated Avatar Rig & Multi-Band Spectral Viseme Solver
for (const pid of ['bar_raiser', 'hiring_manager', 'tech_peer', 'exec_vp']) {
  const svg = fns.renderArticulatedAvatarSvg(pid);
  for (const part of ['head', 'brow-l', 'brow-r', 'lid-l', 'lid-r', 'pupil-l', 'pupil-r', 'mouth-cavity', 'mouth-teeth', 'mouth-upper', 'mouth-lower', 'note-cue']) {
    assert(svg.includes(`data-rig="${part}"`), `Avatar ${pid} missing articulated rig part ${part}`);
  }
}
const silentSpec = new Uint8Array(256);
assert.equal(fns.computeVisemeFromSpectrum(silentSpec, 48000, 512).open, 0, 'Silence closes mouth');
const vowelSpec = new Uint8Array(256);
for (let i = 2; i <= 5; i++) vowelSpec[i] = 220; // ~187-468Hz vowel band
const vowelVis = fns.computeVisemeFromSpectrum(vowelSpec, 48000, 512);
assert(vowelVis.open > 0.65, 'Low vowel band opens mouth strongly');
const sibSpec = new Uint8Array(256);
for (let i = 30; i <= 60; i++) sibSpec[i] = 210; // ~2.8-5.6kHz sibilant band
const sibVis = fns.computeVisemeFromSpectrum(sibSpec, 48000, 512);
assert(sibVis.sibilant > 0.5, 'High sibilant band activates teeth/fricative viseme');

// 3. On-Device First-Peak Autocorrelation F0 Pitch Estimator & Variety Classifier
const makeSine = (hz, sr = 48000, len = 2048, dc = 0) => {
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i++) buf[i] = dc + 0.4 * Math.sin(2 * Math.PI * hz * i / sr);
  return buf;
};
assert.equal(fns.estimateFundamentalPitchHz(new Float32Array(2048), 48000), 0, 'Silence returns 0 Hz');
// Full 14-frequency vocal range sweep (85Hz to 340Hz) + DC offset + noise guard (<2% max error, zero subharmonic halving!)
for (const hz of [85, 100, 115, 130, 145, 160, 180, 200, 220, 240, 260, 285, 310, 340]) {
  const est = fns.estimateFundamentalPitchHz(makeSine(hz, 48000, 2048, 0.25), 48000);
  const errPct = Math.abs(est - hz) / hz * 100;
  assert(errPct < 2.0, `F0 sweep ${hz}Hz (with DC offset) exceeded 2% error: got ${est}Hz (${errPct.toFixed(2)}%)`);
}
const whiteNoise = new Float32Array(2048);
let seed = 0x12345678;
for (let i = 0; i < whiteNoise.length; i++) {
  seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
  whiteNoise[i] = 0.08 * ((seed >>> 0) / 0x80000000 - 1);
}
assert.equal(fns.estimateFundamentalPitchHz(whiteNoise, 48000), 0, 'White noise rejected as 0 Hz');
assert.equal(fns.computePitchVarietyMetrics([150, 151, 149, 150, 152, 148, 150, 151]).label, 'Monotone');
assert.equal(fns.computePitchVarietyMetrics([115, 145, 190, 130, 210, 125, 175, 200]).label, 'Expressive');

// 4. MediaPipe Blendshape Eye-Contact & Warmth Scorer
const directEye = fns.scoreEyeContactFromBlendshapes([
  { categoryName: 'eyeLookDownLeft', score: 0.05 },
  { categoryName: 'eyeLookUpLeft', score: 0.04 },
  { categoryName: 'mouthSmileLeft', score: 0.45 },
  { categoryName: 'mouthSmileRight', score: 0.45 }
]);
assert(directEye.eyeContactPct >= 90 && directEye.warmthPct >= 70, 'Direct lens gaze & smile score high');
const lookingAway = fns.scoreEyeContactFromBlendshapes([
  { categoryName: 'eyeLookDownLeft', score: 0.85 },
  { categoryName: 'eyeLookOutLeft', score: 0.60 }
]);
assert(lookingAway.eyeContactPct < 40, 'Looking down/away drops eye contact score');

console.log('PASS: All client crypto, smart-merge, health, markdown, TTS, VR FSM & 4 C++/WASM engine DSP tests passed!');

console.log('\n=== 4. Direct Worker ES Module Unit Tests ===');
assert.equal(Object.keys(workerConfig.VR_PERSONAS).length, 4);
assert.equal(workerSync.validateSyncEnvelope(env1), true);
assert.equal(workerSync.validateSyncEnvelope({ v: 1, alg: 'A256GCM', iv: btoa('short'), ct: env1.ct }), false);
const h1 = await workerSync.sha256Hex(credsA1.authToken);
const h2 = await workerSync.sha256Hex(credsA2.authToken);
const hBad = await workerSync.sha256Hex(credsB.authToken);
assert.equal(workerSync.timingSafeHexEqual(h1, h2), true);
assert.equal(workerSync.timingSafeHexEqual(h1, hBad), false);

const normTurn = workerSchemas.normalizeMockTurn({
  candidateTranscript: 'I owned the architecture migration and cut latency by forty percent across ten thousand vehicles.',
  interviewerReply: 'What option did you reject?',
  interviewerMood: 'skeptical',
  turnScoreInternal: 17,
  isInterviewComplete: false
}, 10, '');
assert.equal(normTurn.interviewerMood, 'skeptical');
assert(normTurn.wpmEstimate >= 60);

const normHealth = workerSchemas.normalizeHealthAudit({
  overallGrade: 'BAD',
  overallScore: 84,
  executiveSummary: 'Trim repeat intros.',
  loopFlowIssues: [{ title: 'Repeat intro', affectedStoryIds: ['S1'], severity: 'high', diagnosis: 'Repeats', fixStrategy: 'Bridge' }],
  storyCards: [{ storyId: 'S1', grade: 'B', score: 78, topIssue: 'Intro', imageryScore: 150, iOwnershipScore: -5, situationRedundancyFlag: true, prescriptions: [{ category: 'redundancy', severity: 'high', diagnosis: 'Dup', clarifyingQuestions: ['Q1?'], targetOutcome: 'Bridge' }] }],
  lpGapRecommendations: [{ lp: 'Frugality', risk: 'missing', suggestion: 'Add lean story' }]
});
assert.equal(normHealth.overallGrade, 'A-');
assert.equal(normHealth.storyCards[0].imageryScore, 100);
assert.equal(normHealth.storyCards[0].iOwnershipScore, 0);
console.log('PASS: All modular Worker unit tests passed!');

console.log('\n=== 4b. The Offline Worker, From One Release To The Next ===');
{
  const { default: offline } = await import('./offline.mjs');
  assert.deepEqual(await offline(), [], 'Files of two releases side by side');
}

console.log('\n=== 4c. Two Devices, Two Tabs, One Cloud ===');
{
  const { default: sync } = await import('./sync.mjs');
  assert.deepEqual(await sync(), [], 'Something is lost, or counted twice, between two devices');
}

console.log('\n=== 5. A Busy AI ===');
{
  const { default: busy } = await import('./busy.mjs');
  assert.deepEqual(await busy(), [], 'Answers spoken while the AI is busy');
}

console.log('\n=== 5b. What Is Spoken And What Is Heard ===');
{
  const { default: practice } = await import('./practice.mjs'), { speechTests } = await import('./speech.mjs'), { default: katari } = await import('./katari.mjs'), { default: yokai } = await import('./yokai.mjs'), { default: soudan } = await import('./soudan.mjs');
  assert.deepEqual([...await practice(), ...(await speechTests()).bad, ...await katari(), ...await yokai(), ...await soudan()], [], 'Speech paid for by the second, the voice that reads aloud, the seven yokai, and the writing desk');
}

console.log('\n=== 6. Castle Town ===');
{
  // Its rules, words, music and files, a visit on foot and a journey. With --long every way, the whole map and every metre of the roads are walked as well
  const { default: castle } = await import('./castle.mjs'), bad = await castle(), play = (file, ...part) => new Promise(done => spawn(process.execPath, [path.join(REPO, 'tests', file), ...part], { stdio: 'inherit' }).on('close', code => done(code && bad.push([file, ...part].join(' ')))));
  await Promise.all([play('castle-play.mjs', 'quick'), play('castle-play.mjs', 'guests'), play('castle-play.mjs', 'feel'), play('tabi.mjs'), play('waza.mjs'), ...(process.argv.includes('--long') ? [...['paths', 'seek14', 'seek30', 'seek60', 'seek160', 'map1', 'map2', 'map3'].map(part => play('castle-play.mjs', part)), play('tabi.mjs', 'feet')] : [])]); assert.deepEqual(bad, [], 'The castle town failed');
}

console.log('\nALL STORY BANK REGRESSION & SECURITY TESTS PASSED 100%!');
process.exit(0); // rooms of the tests above may still be asking
