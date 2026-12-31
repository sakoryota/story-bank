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
| `js/03-audio-tts.js` | Model English Audio Engine (Gemini PCM streaming `/tts-stream`, WAV slicer, word-level click offset `resolveClickedWordOffset`, timing snapper, device TTS fallback, script renderer). |
| `js/04-speech-coach.js` | Resilient AI Speaking Coach (`MediaRecorder`, `/evaluate-speech`, retry & persisted score history). |
| `js/05-views-memorize-drill.js` | View renderers for Memorize (Prep/Loop), 16 LP Map, Blind Drill & Pacer, TMAY, Story Drawer, Cmd+K Palette, and `switchView()`. |
| `js/06-ui-events.js` | Core DOM event wiring for overflow menu, filters, drill controls, story drawer editor, and backup/settings modal. |
| `js/07-ai-coach.js` | Gemini-style AI Coach modal (left multi-thread history sidebar, safe markdown, inline draft preview card, Health Upgrade zero-hallucination banner/handoff, SSE streaming, real-time streaming Voice Input). |
| `js/08-vr-studio.js` | v20 Immersive VR Interview Studio (8-state FSM, Chime cinema theater, 4 personas, local-only decoupled camera, room ambience, Hiring Committee Debrief + radar + sparkline + PB/streak/rematch). |
| `js/09-backup-shortcuts.js` | JSON Export/Import, prototype-safe backup sanitization (`stripProtoKeys`, `sanitizeImportedBackup`), local reset, and global keyboard shortcuts. |
| `js/10-cloud-sync.js` | Zero-Knowledge E2E Cloud Sync (`PBKDF2(210k) -> HKDF-SHA256 -> AES-256-GCM + rev-bound AAD`, iterative CAS `409` loop inside Web Lock, deterministic Smart Merge + tombstones, Conflict Modal, BroadcastChannel, `wipeSyncSessionOnLock`). |
| `js/11-health-checkup.js` | Story Bank Health Checkup (`#view-health`: 0ms local analyzer for Situation intro overlap / `"I"` ownership / bare `%` / ALLCAPS jargon / 16-LP heatmap, `/health-audit`, and 1-click Voice Upgrade handoff). |
| `js/13-local-neural-tts.js` | Zero-Cost On-Device Neural TTS controller (`Kokoro-82M` Q8 C++/ONNX/WASM via `js/workers/kokoro-tts.worker.js`, default `$0` voice engine with 0ms Cache API replay). |
| `js/14-wasm-mic-dsp.js` | Studio-quality microphone pipeline using `RNNoise` (109KB compiled C/WASM SIMD in `AudioWorklet` via same-origin Blob URL) + HighPass 85Hz + DynamicsCompressor + graceful native fallback. |
| `js/15-vr-avatar-engine.js` | 60fps Audio-Driven Interviewer Lip-Sync & Micro-Expression Rig (multi-band FFT viseme solver, natural blinking, saccades, mood postures, live candidate-turn reactions). |
| `js/16-wasm-delivery-coach.js` | 100% On-Device Non-Verbal & Vocal Coach (`MediaPipe FaceLandmarker` C++/WASM Eye-Contact % & facial warmth + Web Audio autocorrelation F0 pitch variety / monotone detector). |
| `js/17-castle-town.js` | Castle Town (`#view-castle`) **rules and state**, no DOM and no 3D: buildings, plots, great works, ships, ports, clans, visitors, pay for practice (`awardCastlePractice`), save checks (`sanitizeCastleTownState`) and two-device merge (`mergeCastleTownStates`). Gold comes from practice only; nothing moves while the user is away. Two buildings side by side can make a famous place (`CASTLE_MEISHO`, neighbours in `CASTLE_BESIDE`); a guest asks for the story the interview needs most (`castleWeakSpots`); `castlePull` is the one line shown on the study and practice screens. |
| `js/18-…` to `js/27-…`, `js/castle/`, `styles/castle.css` | The rest of Castle Town: screens, sound, English, the people and what they say, walking about, the map, and the 3D town itself (ES modules over `vendor/three.module.min.js`, fetched only when that tab opens). **Read `CASTLE.md` first**: it says which file holds what and which rules are easy to break. |
| `assets/castle/`, `tools/castle/` | Generated town data and the programs that make it. Cached on first visit under `CASTLE_CACHE` in `sw.js`; **raise that number when a published file here changes**. |
| `js/12-boot.js` | `bootAppWithPayload`, vault sync banner, hard `Lock Vault` wipe, `visibilitychange`/`pagehide`, `reencrypt-export-btn`, `unlock-form`, `initVault`. |

### Cloudflare Worker (`cloudflare/`)
| File | Responsibility |
| --- | --- |
| `cloudflare/wrangler.toml` | Worker bindings (`SYNC_KV`, `AI_LIMITER`, `TTS_LIMITER`, `SYNC_LIMITER`, `ALLOWED_ORIGIN`). |
| `cloudflare/worker.js` | Thin entrypoint: CORS check, route dispatch, payload size & rate-limit enforcement. |
| `cloudflare/src/config.js` | Models, size/timeout limits, allowed TTS voices, audio MIME map, `VR_PERSONAS`, enums. |
| `cloudflare/src/http.js` | `jsonResponse`, `messageResponse`, bounded request reader, timeout signal helper, base64/audio validators. |
| `cloudflare/src/schemas.js` | Gemini JSON response schemas + defensive normalizers (`normalizeEvaluation`, `normalizeMockTurn`, `normalizeMockDebrief`, `normalizeHealthAudit`). |
| `cloudflare/src/routes/sync.js` | Zero-Knowledge E2E Sync (`GET`/`PUT`/`DELETE /sync`, CAS `409`, constant-time `SHA-256(X-Sync-Auth)`, `Cache-Control: no-store`). |
| `cloudflare/src/routes/tts.js` | Neural TTS (`/tts-stream` raw PCM SSE pipe & `/tts` WAV fallback). |
| `cloudflare/src/routes/ai.js` | AI endpoints (`/chat` incl. SSE, `/transcribe`, `/evaluate-speech`, `/mock-interview`, `/health-audit`). |

---

## 3. Adding a New Feature Cleanly (Avoid Tight Coupling)
1. Create a new numbered module (e.g. `js/13-my-feature.js`), add `<script defer src="./js/13-my-feature.js"></script>` to `index.html`, and add `'./js/13-my-feature.js'` to `ASSETS` in `sw.js` (and bump `CACHE_NAME`).
2. Register lifecycle hooks via `SB.registerFeature({ onLockPre, onLockDomClear, onLangChange, onDataSynced, modalId })` in `js/02-vault-state.js` instead of editing `12-boot.js`, `06-ui-events.js`, or `10-cloud-sync.js`.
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
   - Worker `/sync` MUST set `Cache-Control: no-store` on every response and never store or log plaintext/passphrases.

---

## 5. Verification & Deployment
```sh
# 1. Run full automated regression, crypto, smart-merge, health, DOM & Worker test suite
npm test

# 2. Deploy Cloudflare Worker FIRST when backend routes change
npx wrangler deploy --config cloudflare/wrangler.toml

# 3. Push to GitHub Pages (auto-deploys from main root)
git push origin main
```
