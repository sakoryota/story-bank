// Gemini Neural TTS routes (/tts-stream raw PCM streaming & /tts WAV fallback).

import {
  GEMINI_TTS_MODELS,
  ALLOWED_TTS_VOICES,
  MAX_TTS_TEXT_CHARS,
  TTS_TIMEOUT_MS
} from '../config.js';
import {
  messageResponse,
  base64ToUint8Array,
  makeAbortSignalWithTimeout
} from '../http.js';

export function extractPcmFromPart(part) {
  const b64 = part?.inlineData?.data;
  if (typeof b64 !== 'string' || !b64.length) return null;
  let bytes;
  try {
    bytes = base64ToUint8Array(b64);
  } catch (e) {
    return null;
  }
  if (!bytes.byteLength) return null;
  const rawMime = String(part.inlineData.mimeType || 'audio/L16;codec=pcm;rate=24000').toLowerCase();
  const rateMatch = rawMime.match(/rate=(\d+)/);
  let sampleRate = rateMatch ? (Number(rateMatch[1]) || 24000) : 24000;
  if (rawMime.startsWith('audio/wav') && bytes.byteLength > 44 && bytes[0] === 0x52 && bytes[1] === 0x49) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset, 44);
    sampleRate = dv.getUint32(24, true) || sampleRate;
    bytes = bytes.subarray(44);
  }
  return { bytes, sampleRate };
}

export function wrapPcmAsWav(pcmBytes, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const wav = new Uint8Array(44 + pcmBytes.length);
  const view = new DataView(wav.buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) wav[offset + i] = str.charCodeAt(i);
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcmBytes.length, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, pcmBytes.length, true);
  wav.set(pcmBytes, 44);
  return wav;
}

/** the models to ask, the one the page would like first. A page may only name one of ours */
export function ttsModelsFor(wanted) {
  return GEMINI_TTS_MODELS.includes(wanted) ? [wanted, ...GEMINI_TTS_MODELS.filter(m => m !== wanted)] : GEMINI_TTS_MODELS;
}

function buildTtsRequestBody(text, voiceName) {
  return {
    contents: [{ role: 'user', parts: [{ text }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName }
        }
      }
    }
  };
}

export async function handleTtsStream(payload, env, corsHeaders) {
  const text = typeof payload?.text === 'string' ? payload.text.trim() : '';
  if (!text || text.length > MAX_TTS_TEXT_CHARS) {
    return messageResponse(`Text must be between 1 and ${MAX_TTS_TEXT_CHARS} characters.`, 400, corsHeaders);
  }
  const requestedVoice = typeof payload?.voice === 'string' ? payload.voice.trim() : '';
  const voiceName = ALLOWED_TTS_VOICES.has(requestedVoice) ? requestedVoice : 'Charon';
  const ttsBody = buildTtsRequestBody(text, voiceName);

  let lastErrMsg = 'Gemini TTS stream failed.';
  let lastErrStatus = 502;
  const overallDeadline = Date.now() + TTS_TIMEOUT_MS;

  for (const modelName of ttsModelsFor(payload?.model)) {
    const remainingMs = overallDeadline - Date.now();
    if (remainingMs < 2000) {
      lastErrMsg = 'Gemini TTS stream timed out.';
      lastErrStatus = 504;
      break;
    }
    const upstreamAbort = new AbortController();
    let ttsUpstream;
    try {
      ttsUpstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:streamGenerateContent?alt=sse`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': env.GEMINI_API_KEY
          },
          body: JSON.stringify(ttsBody),
          signal: makeAbortSignalWithTimeout(upstreamAbort, remainingMs)
        }
      );
    } catch (error) {
      if (error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
        lastErrMsg = 'Gemini TTS stream timed out.';
        lastErrStatus = 504;
        continue;
      }
      return messageResponse('Could not connect to Gemini TTS.', 502, corsHeaders);
    }

    if (!ttsUpstream.ok || !ttsUpstream.body) {
      let msg = `Gemini TTS returned HTTP ${ttsUpstream.status}.`;
      try {
        const errJson = await ttsUpstream.json();
        if (errJson?.error?.message) msg = errJson.error.message;
      } catch (e) {}
      lastErrMsg = msg;
      lastErrStatus = ttsUpstream.status === 429 ? 429 : 502;
      if (
        ttsUpstream.status === 429 ||
        ttsUpstream.status === 404 ||
        ttsUpstream.status === 503 ||
        (ttsUpstream.status === 400 && /not found|not supported|deprecated|no longer available/i.test(msg))
      ) {
        continue;
      }
      return messageResponse(msg, lastErrStatus, corsHeaders);
    }

    // Wait for first valid audio chunk BEFORE committing HTTP 200 so fallback works cleanly
    const reader = ttsUpstream.body.getReader();
    const decoder = new TextDecoder();
    let lineBuf = '';
    let detectedSampleRate = 24000;
    const initialChunks = [];
    let upstreamEof = false;

    const parseSseLineToChunks = (rawLine, targetArr) => {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) return;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') return;
      try {
        const chunk = JSON.parse(jsonStr);
        const parts = chunk?.candidates?.[0]?.content?.parts;
        if (!Array.isArray(parts)) return;
        for (const part of parts) {
          const extracted = extractPcmFromPart(part);
          if (extracted && extracted.bytes.byteLength > 0) {
            detectedSampleRate = extracted.sampleRate;
            targetArr.push(extracted.bytes);
          }
        }
      } catch (e) {}
    };

    try {
      while (initialChunks.length === 0) {
        const { value, done } = await reader.read();
        if (done) {
          upstreamEof = true;
          lineBuf += decoder.decode();
          if (lineBuf.trim()) parseSseLineToChunks(lineBuf, initialChunks);
          lineBuf = '';
          break;
        }
        lineBuf += decoder.decode(value, { stream: true });
        const lines = lineBuf.split(/\r?\n/);
        lineBuf = lines.pop() || '';
        for (const l of lines) parseSseLineToChunks(l, initialChunks);
      }
    } catch (err) {
      try { await reader.cancel(); } catch (e) {}
      upstreamAbort.abort();
      lastErrMsg = 'Gemini TTS stream interrupted before first audio chunk.';
      lastErrStatus = 502;
      continue;
    }

    if (initialChunks.length === 0) {
      try { await reader.cancel(); } catch (e) {}
      upstreamAbort.abort();
      lastErrMsg = 'Gemini TTS returned no audio data.';
      lastErrStatus = 502;
      continue;
    }

    let cancelled = false;
    const readable = new ReadableStream({
      start(controller) {
        for (const c of initialChunks) controller.enqueue(c);
        if (upstreamEof) controller.close();
      },
      async pull(controller) {
        if (cancelled || upstreamEof) return;
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (cancelled) return;
            if (done) {
              upstreamEof = true;
              lineBuf += decoder.decode();
              const tail = [];
              if (lineBuf.trim()) parseSseLineToChunks(lineBuf, tail);
              for (const c of tail) controller.enqueue(c);
              controller.close();
              return;
            }
            lineBuf += decoder.decode(value, { stream: true });
            const lines = lineBuf.split(/\r?\n/);
            lineBuf = lines.pop() || '';
            const batch = [];
            for (const l of lines) parseSseLineToChunks(l, batch);
            if (batch.length) {
              for (const c of batch) controller.enqueue(c);
              return;
            }
          }
        } catch (err) {
          try { await reader.cancel(); } catch (e) {}
          upstreamAbort.abort();
          if (!cancelled) controller.error(err);
        }
      },
      async cancel() {
        cancelled = true;
        try { await reader.cancel(); } catch (e) {}
        upstreamAbort.abort();
      }
    });

    return new Response(readable, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Access-Control-Expose-Headers': 'X-TTS-Model, X-TTS-Voice, X-TTS-Sample-Rate',
        'Content-Type': 'application/octet-stream',
        'Cache-Control': 'no-store',
        'X-TTS-Model': modelName,
        'X-TTS-Voice': voiceName,
        'X-TTS-Sample-Rate': String(detectedSampleRate)
      }
    });
  }

  return messageResponse(lastErrMsg, lastErrStatus, corsHeaders);
}

export async function handleTts(payload, env, corsHeaders) {
  const text = typeof payload?.text === 'string' ? payload.text.trim() : '';
  if (!text || text.length > MAX_TTS_TEXT_CHARS) {
    return messageResponse(`Text must be between 1 and ${MAX_TTS_TEXT_CHARS} characters.`, 400, corsHeaders);
  }
  const requestedVoice = typeof payload?.voice === 'string' ? payload.voice.trim() : '';
  const voiceName = ALLOWED_TTS_VOICES.has(requestedVoice) ? requestedVoice : 'Charon';
  const ttsBody = buildTtsRequestBody(text, voiceName);

  let lastErrMsg = 'Gemini TTS failed.';
  let lastErrStatus = 502;
  const overallDeadline = Date.now() + TTS_TIMEOUT_MS;

  for (const modelName of ttsModelsFor(payload?.model)) {
    const remainingMs = overallDeadline - Date.now();
    if (remainingMs < 2000) {
      lastErrMsg = 'Gemini TTS timed out. Please retry.';
      lastErrStatus = 504;
      break;
    }
    let ttsUpstream;
    try {
      const fetchOpts = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY
        },
        body: JSON.stringify(ttsBody)
      };
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        fetchOpts.signal = AbortSignal.timeout(remainingMs);
      }
      ttsUpstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
        fetchOpts
      );
    } catch (error) {
      if (error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
        lastErrMsg = 'Gemini TTS timed out. Please retry.';
        lastErrStatus = 504;
        continue;
      }
      return messageResponse('Could not connect to Gemini TTS.', 502, corsHeaders);
    }

    let ttsResult;
    try {
      ttsResult = await ttsUpstream.json();
    } catch (error) {
      lastErrMsg = 'Gemini TTS returned an invalid response.';
      lastErrStatus = 502;
      continue;
    }

    if (!ttsUpstream.ok) {
      const msg = ttsResult?.error?.message || `Gemini TTS returned HTTP ${ttsUpstream.status}.`;
      lastErrMsg = msg;
      lastErrStatus = ttsUpstream.status === 429 ? 429 : 502;
      if (
        ttsUpstream.status === 429 ||
        ttsUpstream.status === 404 ||
        ttsUpstream.status === 503 ||
        (ttsUpstream.status === 400 && /not found|not supported|deprecated|no longer available/i.test(msg))
      ) {
        continue;
      }
      return messageResponse(msg, lastErrStatus, corsHeaders);
    }

    const parts = ttsResult?.candidates?.[0]?.content?.parts;
    const audioPart = Array.isArray(parts)
      ? parts.find(p => p && p.inlineData && typeof p.inlineData.data === 'string' && p.inlineData.data.length > 0)
      : null;
    if (!audioPart) {
      lastErrMsg = 'Gemini TTS returned no audio data.';
      lastErrStatus = 502;
      continue;
    }

    const rawMime = String(audioPart.inlineData.mimeType || 'audio/L16;codec=pcm;rate=24000').toLowerCase();
    let rawBytes;
    try {
      rawBytes = base64ToUint8Array(audioPart.inlineData.data);
    } catch (e) {
      lastErrMsg = 'Gemini TTS returned malformed audio data.';
      lastErrStatus = 502;
      continue;
    }
    let outBytes = rawBytes;
    let outMime = 'audio/wav';
    if (rawMime.startsWith('audio/wav') || rawMime.startsWith('audio/mpeg') || rawMime.startsWith('audio/mp3') || rawMime.startsWith('audio/ogg') || rawMime.startsWith('audio/mp4')) {
      outMime = rawMime.split(';')[0].trim();
    } else {
      const rateMatch = rawMime.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
      outBytes = wrapPcmAsWav(rawBytes, sampleRate, 1, 16);
      outMime = 'audio/wav';
    }

    return new Response(outBytes, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Access-Control-Expose-Headers': 'X-TTS-Model, X-TTS-Voice',
        'Content-Type': outMime,
        'Cache-Control': 'private, max-age=86400',
        'X-TTS-Model': modelName,
        'X-TTS-Voice': voiceName
      }
    });
  }

  return messageResponse(lastErrMsg, lastErrStatus, corsHeaders);
}
