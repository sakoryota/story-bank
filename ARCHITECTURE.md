# Story Bank Architecture Guide (AI-First Reference)

> **Purpose:** Read this file first before modifying Story Bank. It maps every client and Cloudflare Worker module so you only need to open the 1–2 files relevant to your task, and lists all non-negotiable guardrails enforced by `npm test`.

## 1. Deployment Model (Zero Build Step)
- **Frontend:** Static PWA served directly from GitHub Pages (`main` root → `https://sakoryota.github.io/story-bank/`). Zero bundler/transpiler required.
- **Backend:** Cloudflare Worker (`story-bank-ai`, config `cloudflare/wrangler.toml`) using native ES modules, rate limiters (`AI_LIMITER`, `TTS_LIMITER`, `SYNC_LIMITER`), Worker Secret (`GEMINI_API_KEY`), and KV (`SYNC_KV`).

---

## 2. File Map (Open Only What You Need)

### Client (`index.html`, `styles/`, `js/`, `sw.js`)
| File | Responsibility |
| --- | --- |
| `index.html` | Pure semantic HTML shells/modals/views + `<link href="./styles/app.css">` + inline `/*VAULT_START*/ ENCRYPTED_PAYLOAD /*VAULT_END*/` + ordered `<script defer src="./js/...">` tags. |
| `styles/app.css` | Apple HIG light/dark CSS tokens, vibrancy chrome, recall mask, markdown styles, script underlines, VR cinema theater styles. |
| `sw.js` | Offline PWA service worker (`CACHE_NAME`). **Every local CSS/JS asset in `index.html` MUST be in `ASSETS`** (enforced by `npm test`). |
| `js/01-constants.js` | `STORAGE_KEY`, 16 `LP_ORDER` / `LP_GUIDE`, `CLUSTERS`, `splitScriptSentences`, `computeStoryScriptLpTags`, `parseStarScriptBlob`. |
| `js/02-vault-state.js` | AES-256-GCM vault decrypt/encrypt, `SB` lifecycle hook registry, global `state`, `loadPersisted`/`savePersisted`, SM-2 SRS, `mergeStoriesWithDefaults`, `syncBodyScrollLock`, `applyTheme`. |
| `js/03-audio-tts.js` | Model English: a story read aloud as one text, from any word (`resolveClickedWordOffset`), with the sentence being read marked, and the script renderer. The voice is Gemini's (`/tts-stream`). A text is made once and then kept in Cache Storage, so hearing it again costs nothing and works offline. The computer's own voice (`speakWithDeviceFallback`) is only for an interviewer's question that would otherwise be silence. |
| `js/04-speech-coach.js` | Resilient AI Speaking Coach (`MediaRecorder`, `/evaluate-speech`, persisted score history). A recording is a *take*: paid for in the castle town when it ends (`payForTake`), then scored (`scoreTake`, `keepScore`). `holdAnswer` and `releaseAnswer` let an answer wait: the recorder pauses, no clock runs, and `speechSecs()` leaves the waiting out. Ask `speechSecs()`, never the clock. |
| `js/05-views-memorize-drill.js` | View renderers for Memorize (Prep/Loop), 16 LP Map, Blind Drill & Pacer, TMAY, Story Drawer, Cmd+K Palette, and `switchView()`. |
| `js/06-ui-events.js` | Core DOM event wiring for overflow menu, filters, drill controls, story drawer editor, and backup/settings modal. |
| `js/07-ai-coach.js` | Gemini-style AI Coach modal (left multi-thread history sidebar, safe markdown, inline draft preview card, Health Upgrade zero-hallucination banner/handoff, SSE streaming, real-time streaming Voice Input). |
| `js/08-vr-studio.js` | v20 Immersive VR Interview Studio (8-state FSM, Chime cinema theater, 4 personas, local-only decoupled camera, room ambience, Hiring Committee Debrief + radar + sparkline + PB/streak/rematch). |
| `js/09-backup-shortcuts.js` | JSON Export/Import, prototype-safe backup sanitization (`stripProtoKeys`, `sanitizeImportedBackup`), local reset, and global keyboard shortcuts. |
| `js/10-cloud-sync.js` | Zero-Knowledge E2E Cloud Sync (`PBKDF2(210k) -> HKDF-SHA256 -> AES-256-GCM + rev-bound AAD`, iterative CAS `409` loop inside Web Lock, deterministic Smart Merge + tombstones, Conflict Modal, BroadcastChannel, `wipeSyncSessionOnLock`). |
| `js/11-health-checkup.js` | Story Bank Health Checkup (`#view-health`: 0ms local analyzer for Situation intro overlap / `"I"` ownership / bare `%` / ALLCAPS jargon / 16-LP heatmap, `/health-audit`, and 1-click Voice Upgrade handoff). |
| `js/13-local-neural-tts.js` | The offline voice (`Kokoro-82M`, 86 MB, in `js/workers/kokoro-tts.worker.js`). It speaks only for somebody who chose it (`state.ttsEngine === 'offline'`). Older versions stored `'local'` for everybody without asking; `ttsEngineOf()` reads that as the natural voice. |
| `js/14-wasm-mic-dsp.js` | Studio-quality microphone pipeline using `RNNoise` (109KB compiled C/WASM SIMD in `AudioWorklet` via same-origin Blob URL) + HighPass 85Hz + DynamicsCompressor + graceful native fallback. |
| `js/15-vr-avatar-engine.js` | 60fps Audio-Driven Interviewer Lip-Sync & Micro-Expression Rig (multi-band FFT viseme solver, natural blinking, saccades, mood postures, live candidate-turn reactions). |
| `js/16-wasm-delivery-coach.js` | 100% On-Device Non-Verbal & Vocal Coach (`MediaPipe FaceLandmarker` C++/WASM Eye-Contact % & facial warmth + Web Audio autocorrelation F0 pitch variety / monotone detector). |
| `js/17-castle-town.js` | Castle Town (`#view-castle`) **rules and state**, no DOM and no 3D: buildings, plots, great works, ships, ports, clans, visitors, pay for practice (`awardCastlePractice`), save checks (`sanitizeCastleTownState`) and two-device merge (`mergeCastleTownStates`, with a ledger page for each device). Gold comes from practice only; nothing moves while the user is away. Six powers (`CASTLE_POWERS`) grow with the town, each changes one stream of gold, and they open the great works and the far ports. Two buildings side by side can make a famous place (`CASTLE_MEISHO`, neighbours in `CASTLE_BESIDE`); a guest asks for the story the interview needs most (`castleWeakSpots`); `castlePull` is the one line shown on the study and practice screens. |
| `js/18-…` to `js/27-…`, `js/31-…`, `js/34-…`, `js/castle/`, `styles/castle.css` | The rest of Castle Town: screens, sound, English, the people and what they say, walking about, the map, and the 3D town itself (ES modules over `vendor/three.module.min.js`, fetched only when that tab opens). **Read `CASTLE.md` first**: it says which file holds what and which rules are easy to break. |
| `assets/castle/`, `tools/castle/` | Generated town data and the programs that make it. Cached on first visit under `CASTLE_CACHE` in `sw.js`, by an address that says what each file holds; **run `node tools/castle/stamp.mjs` when a file here changes**. |
| `js/28-ai-patience.js` | What to do while the AI is busy. `askAi(path, body, …)` waits and asks again; use it for every Worker route that answers with text. `speechTakes` holds the takes that still wait for a score, sealed in IndexedDB with `syncSession.encKey`. |
| `js/29-voice.js` | How much of a recording is speech (`hearRecording`, `measureVoice`): seconds in which something louder than the room has the pitch of a voice. Silence, fans and knocks are no speech, are not paid for and are not sent to be scored. |
| `js/30-voice-player.js` | Playing a voice well: `sayable()` turns written English into what one says, `speechStretcher()` changes the speed and leaves the pitch, `voicePlayer()` plays while the rest is still arriving, `fetchVoice()` asks the Worker. The site and the castle town both use it. |
| `js/32-prompter.js` | Help in the middle of a blind drill. It counts the seconds of voice, so it knows which line of the script comes next, and shows that line after four seconds of silence, on `H`, or all the time as beats or full script (`state.drillAid`). While somebody answers, `#view-practice.is-answering` hides everything the answer does not need. The live mock interview's `Peek` uses the same lines. Every line knows where it stands in the story (`path`, `at`), so that `prompterMend` can go on from it after it was changed. |
| `js/33-text-work.js` | Gold for work on a text: how many words an edit changed, how far the check-up rose, and the line in the editor that says what the changes will bring. The sums are in `js/17` (`castleTextGold`). Every save of a story's text goes through `commitDrawerEditForm()`. |
| `js/35-demo.js` | The app without a passphrase (`?demo=1`), for somebody who only wants to look: made-up stories, a store in memory, no AI and no sync. `window.SB_DEMO` is set by the first script of `index.html`. |
| `js/36-castle-files.js` | What every file of the town holds, in eight letters (written by `tools/castle/stamp.mjs`). `castleFile(name)` gives its address. |
| `js/37-castle-mondo.js` | The townspeople ask what is in the stories (see `CASTLE.md`, "What the townspeople ask"). No AI. |
| `js/38-ai-models.js` | Which Gemini answers in the AI Coach: the list in the composer (`AI_MODELS`, `state.aiModel`, `state.aiDeep`, kept per device; until somebody chooses it is `AI_DEFAULT`, the strongest that a key without billing may use), reading the answer while it is written (`askCoach`, `readCoach`), the line that counts the seconds while it thinks, and the line below every answer that says who gave it and why it was not the one that was chosen. |
| `js/39-castle-katari.js` | The blind drill, told in the castle town to whoever asked for the story, instead of on the practice screen (see `CASTLE.md`, "Telling a story in the town"). It draws and it listens. The question, recording, prompter, score and pay stay in `js/04`, `05`, `06`, `32` and `17`, and ask `drillOnStage()` whether the drill is in front of one. |
| `js/40-castle-yokai.js` | The quest of the castle town: seven habits that stop one from speaking, as seven yokai, and every story told before one of them is a stroke (see `CASTLE.md`, "The seven yokai"). `castleYoTold` counts it from `awardCastlePractice`, wherever the story was told. |
| `js/41-soudan.js` | The writing desk: one's own story on the left, sentence by sentence, and on the right the one sentence in hand, which an AI editor gives back three ways. It opens from the header, a story's page, the introduction, a finished drill and the town (`[data-soudan]`, `soudanOpen`), and in the middle of an answer (`soudanPause`). `soudanCraft` is what the editor is told; nothing may be invented, and `tests/soudan.mjs` checks that it sees the whole story. `soudanRead` reads the answer while it is written. Nothing changes until a line is taken (`soudanSave`, paid like every other work on a text), and it can be put back. Its styles are in `styles/soudan.css`. |
| `js/42-castle-dochu.js`, `js/43-castle-michi.js`, `js/44-castle-koto.js` | The seven roads of the castle town: everything that is said on them, what happens at every stop, and what happens on one road only (see `CASTLE.md`, "The seven roads"). Questions come from `js/37`, the telling at the end from `js/39` and `js/40`. |
| `js/45-castle-kaiken.js` | A whole interview in the castle town: an introduction, three stories in a row and the last question, heard by one envoy who writes it all down, and the day of the real one (`ct.honban`, whose rules are in `js/17`). See `CASTLE.md`, "The meeting". |
| `castle/index.html` | The page to send to somebody who has never seen the town (`/castle/`): a film, five towns on one dial, what was decided and how it was made, and the way into `?demo=1`. One file with its pictures beside it, in English and Japanese. |
| `js/12-boot.js` | `bootAppWithPayload`, vault sync banner, hard `Lock Vault` wipe, `visibilitychange`/`pagehide`, `reencrypt-export-btn`, `unlock-form`, `initVault`. |

### Cloudflare Worker (`cloudflare/`)
| File | Responsibility |
| --- | --- |
| `cloudflare/wrangler.toml` | Worker bindings (`SYNC_KV`, `AI_LIMITER`, `TTS_LIMITER`, `SYNC_LIMITER`, `ALLOWED_ORIGIN`). |
| `cloudflare/worker.js` | Thin entrypoint: CORS check, route dispatch, payload size & rate-limit enforcement. |
| `cloudflare/src/config.js` | Models in the order they are asked (`GEMINI_MODELS`: when one is overloaded the next one answers; `CHAT_MODELS`: the coach's, from the strongest down, with how deeply each thinks. Those that cost no more than the chosen one stand in for it (`chatLine`), but never one marked `light`, which answers only whoever picked it. The ids are the page's `AI_MODELS`), size/timeout limits, allowed TTS voices, audio MIME map, `VR_PERSONAS`, enums. |
| `cloudflare/src/http.js` | `jsonResponse`, `messageResponse`, bounded request reader, timeout signal helper, base64/audio validators. |
| `cloudflare/src/schemas.js` | Gemini JSON response schemas + defensive normalizers (`normalizeEvaluation`, `normalizeMockTurn`, `normalizeMockDebrief`, `normalizeHealthAudit`). |
| `cloudflare/src/routes/sync.js` | Zero-Knowledge E2E Sync (`GET`/`PUT`/`DELETE /sync`, CAS `409`, constant-time `SHA-256(X-Sync-Auth)`, `Cache-Control: no-store`). |
| `cloudflare/src/routes/tts.js` | Neural TTS (`/tts-stream` raw PCM SSE pipe & `/tts` WAV fallback). |
| `cloudflare/src/routes/ai.js` | AI endpoints (`/chat` incl. SSE: `{model, by, why}`, then `{thought}` and `{delta}`, then `{tokens}`; a failure comes as `{error, retryable}` inside the stream; `/transcribe`, `/evaluate-speech`, `/mock-interview`, `/health-audit`). An error carries `retryable`: whether the page may ask again by itself. `/chat` takes `quick` (somebody waits at the story desk), nothing (the coach) or `deep`: how hard the model thinks, and when the next model is asked too. Nobody is hung up on for being slow: while no word has come one more joins every `CHAT_JOIN_MS`, and whoever says the first word answers (thoughts are not words). `tried` in the last event says who said nothing, why, and for how long. Every first word on the free tier is a lottery, from 5 s to over 60 s without any thinking on 2027-01-01, so nobody is ever waited for without an end. |

---

## 3. Adding a New Feature Cleanly (Avoid Tight Coupling)
1. Create a new numbered module (e.g. `js/13-my-feature.js`), add `<script defer src="./js/13-my-feature.js"></script>` to `index.html`, and add `'./js/13-my-feature.js'` to `ASSETS` in `sw.js` (and bump `CACHE_NAME`).
2. Register lifecycle hooks via `SB.registerFeature({ onUnlock, onLockPre, onLockDomClear, onLangChange, onDataSynced, modalId })` in `js/02-vault-state.js` instead of editing `12-boot.js`, `06-ui-events.js`, or `10-cloud-sync.js`.
3. For a new backend route, add a handler under `cloudflare/src/routes/` and wire 1 line in `cloudflare/worker.js`.

---

## 4. Non-Negotiable Guardrails (Enforced by `npm test`)
1. **NEVER put `!important` on `.hidden`** in `styles/app.css` (breaks Tailwind `hidden md:flex` / `hidden md:block` / `hidden sm:inline`).
2. **NEVER add `crossorigin="anonymous"`** to `<script src="https://cdn.tailwindcss.com/3.4.17">`.
3. **NEVER commit plaintext personal stories, API keys, or passphrases** anywhere in the public repo.
4. **Preserve `/*VAULT_START*/ ... const ENCRYPTED_PAYLOAD = ...; // /*VAULT_END*/` in `index.html`** so `reencrypt-export-btn` continues to work.
5. **P0 Sync & Lock Invariants:**
   - `Lock Vault` (`js/12-boot.js`) MUST clear `memoSaveTimer` and call `wipeSyncSessionOnLock()` BEFORE setting `state.stories = []`.
   - `savePersisted()` (`js/02-vault-state.js`) MUST refuse writes when `#app-shell` is hidden or `state.stories.length === 0`.
   - `pullAndSyncCloud()` (`js/10-cloud-sync.js`) MUST retry CAS `409` iteratively inside a single `navigator.locks` acquisition (never recursive), pass `cache: 'no-store'`, and pass `keepDirty: true` on pre-PUT merges.
   - The castle town is never replaced by a copy that has not heard of the last practices here: every way in (`applySyncBundleToLocal`, `followOtherTab`, `signTown`, boot) goes through `castleReceive()`.
   - Worker `/sync` MUST set `Cache-Control: no-store` on every response and never store or log plaintext/passphrases.
6. **A recording never touches the disk in the clear.** `keepTake()` (`js/28-ai-patience.js`) writes nothing without the passphrase's key, and locking the vault drops every take from memory.

---

## 5. Verification & Deployment
```sh
# 1. Run full automated regression, crypto, smart-merge, health, DOM & Worker test suite
npm test

# 2. Deploy Cloudflare Worker FIRST when backend routes change
npx wrangler deploy --config cloudflare/wrangler.toml

# 3. Raise APP_RELEASE in js/01-constants.js, then write that number into sw.js and index.html.
#    Scripts are asked for by it, so that nobody runs old scripts beside new ones right after a release
node tools/castle/stamp.mjs

# 4. Push to GitHub Pages (auto-deploys from main root)
git push origin main
```
