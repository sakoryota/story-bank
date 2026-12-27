// Module 14: Studio-Quality Local Microphone DSP & RNNoise C/WASM AudioWorklet Noise Suppression.
// Uses @sapphi-red/web-noise-suppressor@0.3.1 (compiled xiph/rnnoise C -> 109KB WASM SIMD) on an AudioWorklet thread.
// Zero network I/O during capture, $0 cost, automatic graceful fallback to native WebRTC noiseSuppression.

const RNNOISE_CDN_BASE = 'https://cdn.jsdelivr.net/npm/@sapphi-red/web-noise-suppressor@0.3.1';

const wasmMicDsp = {
  assetsPromise: null,
  assets: null, // { RnnoiseWorkletNode, wasmBinary, workletCode }
  activeHandles: new Set(),
  lastMode: 'idle' // 'rnnoise-wasm' | 'studio-dsp' | 'native'
};

async function loadRnnoiseAssetsOnce() {
  if (wasmMicDsp.assets) return wasmMicDsp.assets;
  if (wasmMicDsp.assetsPromise) return wasmMicDsp.assetsPromise;

  wasmMicDsp.assetsPromise = (async () => {
    const [mod, workletRes] = await Promise.all([
      import(RNNOISE_CDN_BASE + '/dist/index.js'),
      fetch(RNNOISE_CDN_BASE + '/dist/rnnoise/workletProcessor.js')
    ]);
    if (!workletRes.ok) throw new Error('RNNoise worklet fetch HTTP ' + workletRes.status);
    const workletCode = await workletRes.text();
    const wasmBinary = await mod.loadRnnoise({
      url: RNNOISE_CDN_BASE + '/dist/rnnoise.wasm',
      simdUrl: RNNOISE_CDN_BASE + '/dist/rnnoise_simd.wasm'
    });
    const bundle = {
      RnnoiseWorkletNode: mod.RnnoiseWorkletNode,
      wasmBinary,
      workletCode
    };
    wasmMicDsp.assets = bundle;
    return bundle;
  })();

  try {
    return await wasmMicDsp.assetsPromise;
  } catch (err) {
    wasmMicDsp.assetsPromise = null;
    throw err;
  }
}

// Pre-warm lightweight 109KB RNNoise WASM silently in background so mic start stays instant (<15ms)
function warmRnnoiseWasm() {
  if (typeof window === 'undefined' || !window.AudioWorkletNode) return;
  loadRnnoiseAssetsOnce().catch(() => {});
}

async function acquireStudioMicStream({ enableRnnoise = true } = {}) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Microphone capture unavailable');
  }

  const wantsWasm = Boolean(enableRnnoise && state.rnnoiseOn !== false && typeof AudioWorkletNode !== 'undefined');
  let rnnoiseAssets = null;
  if (wantsWasm) {
    try {
      // Bound wait to 2.2s on very first uncached load so recording never feels sluggish
      rnnoiseAssets = await Promise.race([
        loadRnnoiseAssetsOnce(),
        new Promise((_, rej) => setTimeout(() => rej(new Error('RNNoise load timeout')), 2200))
      ]);
    } catch (e) {
      rnnoiseAssets = null;
    }
  }

  // Strictly audio-only hardware capture
  let rawStream;
  try {
    rawStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: { ideal: 48000 },
        echoCancellation: true,
        autoGainControl: true,
        // Disable browser's muddy built-in NS when RNNoise C/WASM is active; keep it on as fallback
        noiseSuppression: !rnnoiseAssets
      },
      video: false
    });
  } catch (e) {
    rawStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  }

  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) {
    const handle = {
      stream: rawStream,
      rawStream,
      analyser: null,
      audioCtx: null,
      dspMode: 'native',
      cleanup() {
        wasmMicDsp.activeHandles.delete(handle);
        rawStream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      }
    };
    wasmMicDsp.activeHandles.add(handle);
    wasmMicDsp.lastMode = 'native';
    return handle;
  }

  let audioCtx = null;
  let rnnoiseNode = null;
  let dspMode = 'studio-dsp';

  try {
    try {
      audioCtx = new Ctx({ sampleRate: 48000 });
    } catch (srErr) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume().catch(() => {});
    }
    const source = audioCtx.createMediaStreamSource(rawStream);

    // 85Hz high-pass filter removes HVAC hum, desk bumps, and low rumble cleanly
    const highpass = audioCtx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 85;
    highpass.Q.value = 0.7;

    // Gentle studio compressor stabilizes speech volume for clear AI scoring
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -24;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.16;

    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.72;

    const dest = audioCtx.createMediaStreamDestination();

    let lastNode = source;
    lastNode.connect(highpass);
    lastNode = highpass;

    // Attach real RNNoise C/WASM AudioWorklet ONLY at native 48kHz (prevents pitch distortion on 44.1kHz/16kHz headsets!)
    if (rnnoiseAssets && audioCtx.sampleRate === 48000 && audioCtx.audioWorklet && typeof audioCtx.audioWorklet.addModule === 'function') {
      let blobUrl = null;
      try {
        blobUrl = URL.createObjectURL(new Blob([rnnoiseAssets.workletCode], { type: 'application/javascript' }));
        await audioCtx.audioWorklet.addModule(blobUrl);
        rnnoiseNode = new rnnoiseAssets.RnnoiseWorkletNode(audioCtx, {
          maxChannels: 1,
          wasmBinary: rnnoiseAssets.wasmBinary.slice(0)
        });
        lastNode.connect(rnnoiseNode);
        lastNode = rnnoiseNode;
        dspMode = 'rnnoise-wasm';
      } catch (workletErr) {
        rnnoiseNode = null;
        dspMode = 'studio-dsp';
      } finally {
        if (blobUrl) { try { URL.revokeObjectURL(blobUrl); } catch (e) {} }
      }
    }

    lastNode.connect(compressor);
    compressor.connect(analyser);
    compressor.connect(dest);

    const handle = {
      stream: dest.stream,
      rawStream,
      analyser,
      audioCtx,
      dspMode,
      cleanup() {
        wasmMicDsp.activeHandles.delete(handle);
        if (rnnoiseNode) {
          try { if (typeof rnnoiseNode.destroy === 'function') rnnoiseNode.destroy(); } catch (e) {}
          try { rnnoiseNode.disconnect(); } catch (e) {}
          rnnoiseNode = null;
        }
        try { source.disconnect(); } catch (e) {}
        try { highpass.disconnect(); } catch (e) {}
        try { compressor.disconnect(); } catch (e) {}
        try { analyser.disconnect(); } catch (e) {}
        rawStream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
        dest.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
        if (audioCtx && audioCtx.state !== 'closed') {
          try { audioCtx.close().catch(() => {}); } catch (e) {}
        }
      }
    };
    wasmMicDsp.activeHandles.add(handle);
    wasmMicDsp.lastMode = dspMode;
    return handle;
  } catch (err) {
    if (audioCtx && audioCtx.state !== 'closed') {
      try { audioCtx.close().catch(() => {}); } catch (e) {}
    }
    const handle = {
      stream: rawStream,
      rawStream,
      analyser: null,
      audioCtx: null,
      dspMode: 'native',
      cleanup() {
        wasmMicDsp.activeHandles.delete(handle);
        rawStream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      }
    };
    wasmMicDsp.activeHandles.add(handle);
    wasmMicDsp.lastMode = 'native';
    return handle;
  }
}

function cleanupAllStudioMics() {
  for (const handle of Array.from(wasmMicDsp.activeHandles)) {
    try { handle.cleanup(); } catch (e) {}
  }
  wasmMicDsp.activeHandles.clear();
}

if (typeof SB !== 'undefined' && typeof SB.registerFeature === 'function') {
  SB.registerFeature({
    onLockPre: () => cleanupAllStudioMics()
  });
}
