const CACHE_NAME = 'story-bank-pwa-v37';
// The castle town's models, textures and sound are large and change rarely: fetched when that view opens, then served from here.
// Each is asked for by an address that says what it holds (js/36-castle-files.js), so this cache outlives a release and still never mixes two of them.
const CASTLE_CACHE = 'story-bank-castle-3';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './styles/app.css',
  './styles/castle.css',
  './styles/soudan.css',
  './js/01-constants.js',
  './js/02-vault-state.js',
  './js/03-audio-tts.js',
  './js/04-speech-coach.js',
  './js/05-views-memorize-drill.js',
  './js/06-ui-events.js',
  './js/07-ai-coach.js',
  './js/08-vr-studio.js',
  './js/09-backup-shortcuts.js',
  './js/10-cloud-sync.js',
  './js/11-health-checkup.js',
  './js/12-boot.js',
  './js/13-local-neural-tts.js',
  './js/14-wasm-mic-dsp.js',
  './js/15-vr-avatar-engine.js',
  './js/16-wasm-delivery-coach.js',
  './js/17-castle-town.js',
  './js/18-castle-chart.js',
  './js/19-castle-talk.js',
  './js/20-castle-ui.js',
  './js/21-castle-sound.js',
  './js/22-castle-english.js',
  './js/23-castle-folk.js',
  './js/24-castle-ground.js',
  './js/25-castle-play.js',
  './js/26-castle-map.js',
  './js/27-castle-feel.js',
  './js/28-ai-patience.js',
  './js/29-voice.js',
  './js/30-voice-player.js',
  './js/31-castle-powers.js',
  './js/32-prompter.js',
  './js/33-text-work.js',
  './js/34-castle-dogu.js',
  './js/35-demo.js',
  './js/36-castle-files.js',
  './js/37-castle-mondo.js',
  './js/38-ai-models.js',
  './js/39-castle-katari.js',
  './js/40-castle-yokai.js',
  './js/41-soudan.js',
  './js/42-castle-dochu.js',
  './js/43-castle-michi.js',
  './js/44-castle-koto.js',
  './js/45-castle-kaiken.js',
  './js/workers/kokoro-tts.worker.js'
];
const ALLOWED_EXTERNAL_HOSTS = new Set([
  'cdn.tailwindcss.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        ASSETS.map((url) => cache.add(new Request(url, { cache: 'reload' })))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== CASTLE_CACHE && !k.startsWith('story-bank-tts-') && k !== 'transformers-cache' && k !== 'kokoro-voices')
          .map((k) => caches.delete(k))
      )
    ).then(dropUnstamped).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.cache === 'no-store') return;
  let reqUrl;
  try {
    reqUrl = new URL(event.request.url);
  } catch (e) {
    return;
  }
  if (reqUrl.protocol !== 'https:' && reqUrl.protocol !== 'http:') return;

  const isSameOrigin = reqUrl.origin === self.location.origin;
  const isAllowedExternal = ALLOWED_EXTERNAL_HOSTS.has(reqUrl.hostname);
  if (!isSameOrigin && !isAllowedExternal) return;

  if (isSameOrigin && reqUrl.pathname.includes('/assets/castle/')) {
    event.respondWith(castleAsset(event.request));
    return;
  }

  // The page and its scripts are asked for anew each time (a 304 when nothing changed), so that right after a release old and new files never run side by side.
  // Scripts carry the number of the release in their address (tools/castle/stamp.mjs), and are kept here by their bare name.
  const isScript = isSameOrigin && /\.(?:js|css)$/.test(reqUrl.pathname);
  const networkReq = (isScript || (isSameOrigin && event.request.mode === 'navigate'))
    ? new Request(event.request, { cache: 'no-cache' })
    : event.request;
  const keptAs = isScript ? reqUrl.origin + reqUrl.pathname : event.request;

  event.respondWith(
    fetch(networkReq)
      .then((res) => {
        if (res && (res.status === 200 || (isAllowedExternal && res.type === 'opaque'))) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(keptAs, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(keptAs);
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          return cache.match('./index.html');
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      })
  );
});

async function castleAsset(request) {
  const cache = await caches.open(CASTLE_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res && res.status === 200) {
    const copy = res.clone();
    // the file of an earlier release has another address, and nobody asks for that one again
    if (new URL(request.url).search) cache.delete(request, { ignoreSearch: true }).then(() => cache.put(request, copy)).catch(() => {});
  }
  return res;
}

/** up to v30 the town's files were kept by name alone, those of two releases side by side; and seven pieces of music left the town with v37 */
const CASTLE_LEFT = /\/kyoku\/(hiru|tsuchi|kawakaze|tabiji|yomichi|chaya|shiro)\.m4a$/;
async function dropUnstamped() {
  const cache = await caches.open(CASTLE_CACHE);
  const kept = await cache.keys();
  await Promise.all(kept.filter((r) => !new URL(r.url).search || CASTLE_LEFT.test(new URL(r.url).pathname)).map((r) => cache.delete(r)));
}
