// Module 29: How long somebody really spoke. A recording is worth what was said in it: silence, the hum of a room and a knock on the desk count for nothing.

// ==================== HEARING A VOICE ====================
const VOICE = {
  rate: 8000, // samples a second, enough to tell a voice by
  look: 512, // samples in one look
  quiet: 0.005, // nothing softer than this is taken for a voice
  above: 2, // and it stands this many times above the noise of the room
  breath: 0.45, // seconds without a voice that still belong to what is being said
  word: 0.16, // a shorter sound is no word
  counts: 3 // an answer counts from this many seconds of voice on
};

/** Is there a voice in this handful of samples? room is how loud the place is while nobody speaks */
function isVoice(samples, rate, level, room) {
  if (!(level > Math.max(VOICE.quiet, room * VOICE.above))) return false;
  const gain = 0.014 / VOICE.quiet; // the pitch finder has a gate of its own, made for louder voices
  return estimateFundamentalPitchHz(Float32Array.from(samples, v => v * gain), rate) > 0;
}

function loudness(samples) {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / Math.max(1, samples.length));
}

/** Seconds of voice in a stretch of samples, and seconds of any sound that stands out: a whisper has no pitch, but it is not silence either */
function measureVoice(samples, rate = VOICE.rate) {
  const step = VOICE.look / 2, looks = Math.max(0, Math.floor((samples.length - VOICE.look) / step) + 1);
  const at = k => samples.subarray(k * step, k * step + VOICE.look), level = Float32Array.from({ length: looks }, (_, k) => loudness(at(k)));
  const room = Float32Array.from(level).sort()[Math.floor(looks * 0.1)] || 0, one = step / rate;
  const spans = heard => {
    let sum = 0, from = -1, last = -1;
    const close = () => { const s = (last - from + 1) * one; if (from >= 0 && s >= VOICE.word) sum += s; };
    for (let k = 0; k < looks; k++) {
      if (!heard(k)) continue;
      if (from < 0 || (k - last) * one > VOICE.breath) { close(); from = k; }
      last = k;
    }
    close();
    return sum;
  };
  return { voice: spans(k => isVoice(at(k), rate, level[k], room)), sound: spans(k => level[k] > Math.max(VOICE.quiet, room * VOICE.above)) };
}

/** what is to be heard in a finished recording, or null when this browser cannot open it again */
async function hearRecording(blob) {
  try {
    const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const audio = await new Ctx(1, 1, VOICE.rate).decodeAudioData(await blob.arrayBuffer());
    return measureVoice(audio.getChannelData(0), audio.sampleRate);
  } catch (e) {
    return null;
  }
}
