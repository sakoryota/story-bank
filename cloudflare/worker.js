const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_TTS_MODELS = [
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-flash-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts'
];
const ALLOWED_TTS_VOICES = new Set([
  'Charon',
  'Orus',
  'Puck',
  'Fenrir',
  'Kore',
  'Aoede',
  'Zephyr',
  'Umbriel'
]);
const MAX_TTS_TEXT_CHARS = 4000;
const MAX_BODY_BYTES = 300000;
const MAX_AUDIO_BODY_BYTES = 5000000;
const MAX_AUDIO_BASE64_CHARS = 4500000;
const MIN_AUDIO_BASE64_CHARS = 100;
const MAX_TEXT_CHARS = 100000;
const MAX_MESSAGES = 40;
const UPSTREAM_TIMEOUT_MS = 35000;
const TTS_TIMEOUT_MS = 55000;

const MIME_NORMALIZE_MAP = {
  'audio/webm': 'audio/webm',
  'video/webm': 'audio/webm',
  'audio/mp4': 'audio/mp4',
  'video/mp4': 'audio/mp4',
  'audio/x-m4a': 'audio/mp4',
  'audio/m4a': 'audio/mp4',
  'audio/mpeg': 'audio/mpeg',
  'audio/mp3': 'audio/mpeg',
  'audio/wav': 'audio/wav',
  'audio/x-wav': 'audio/wav',
  'audio/ogg': 'audio/ogg',
  'audio/aac': 'audio/aac'
};

const SPEECH_EVAL_SCHEMA = {
  type: 'OBJECT',
  required: [
    'totalScore',
    'verdict',
    'scores',
    'summaryJa',
    'transcript',
    'goodPoints',
    'pronunciationFixes',
    'contentGaps',
    'iOwnershipNote',
    'nextAction'
  ],
  properties: {
    totalScore: { type: 'INTEGER' },
    verdict: { type: 'STRING' },
    scores: {
      type: 'OBJECT',
      required: [
        'lpAlignment',
        'starStructure',
        'pronunciationFluency',
        'pacingTiming',
        'impactSpecificity'
      ],
      properties: {
        lpAlignment: { type: 'INTEGER' },
        starStructure: { type: 'INTEGER' },
        pronunciationFluency: { type: 'INTEGER' },
        pacingTiming: { type: 'INTEGER' },
        impactSpecificity: { type: 'INTEGER' }
      }
    },
    summaryJa: { type: 'STRING' },
    transcript: { type: 'STRING' },
    goodPoints: { type: 'ARRAY', items: { type: 'STRING' } },
    pronunciationFixes: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['phrase', 'issue', 'tip'],
        properties: {
          phrase: { type: 'STRING' },
          issue: { type: 'STRING' },
          tip: { type: 'STRING' }
        }
      }
    },
    contentGaps: { type: 'ARRAY', items: { type: 'STRING' } },
    iOwnershipNote: { type: 'STRING' },
    nextAction: { type: 'STRING' }
  }
};

const MOCK_TURN_SCHEMA = {
  type: 'OBJECT',
  required: ['candidateTranscript', 'interviewerReply', 'probeFocus', 'deliveryNoteInternal', 'isInterviewComplete'],
  properties: {
    candidateTranscript: { type: 'STRING' },
    interviewerReply: { type: 'STRING' },
    probeFocus: { type: 'STRING' },
    deliveryNoteInternal: { type: 'STRING' },
    isInterviewComplete: { type: 'BOOLEAN' }
  }
};

const MOCK_DEBRIEF_SCHEMA = {
  type: 'OBJECT',
  required: [
    'totalScore',
    'verdict',
    'scores',
    'summary',
    'probeHandlingNote',
    'strengths',
    'deliveryAndPronunciation',
    'improvements',
    'nextAction'
  ],
  properties: {
    totalScore: { type: 'INTEGER' },
    verdict: { type: 'STRING' },
    scores: {
      type: 'OBJECT',
      required: ['lpAlignment', 'starStructure', 'probeDepth', 'pronunciationFluency', 'impactSpecificity'],
      properties: {
        lpAlignment: { type: 'INTEGER' },
        starStructure: { type: 'INTEGER' },
        probeDepth: { type: 'INTEGER' },
        pronunciationFluency: { type: 'INTEGER' },
        impactSpecificity: { type: 'INTEGER' }
      }
    },
    summary: { type: 'STRING' },
    probeHandlingNote: { type: 'STRING' },
    strengths: { type: 'ARRAY', items: { type: 'STRING' } },
    deliveryAndPronunciation: { type: 'ARRAY', items: { type: 'STRING' } },
    improvements: { type: 'ARRAY', items: { type: 'STRING' } },
    nextAction: { type: 'STRING' }
  }
};

function normalizeMockDebrief(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw.scores && typeof raw.scores === 'object' ? raw.scores : {};
  const scores = {
    lpAlignment: clampInt(s.lpAlignment, 0, 20),
    starStructure: clampInt(s.starStructure, 0, 20),
    probeDepth: clampInt(s.probeDepth, 0, 20),
    pronunciationFluency: clampInt(s.pronunciationFluency, 0, 20),
    impactSpecificity: clampInt(s.impactSpecificity, 0, 20)
  };
  const totalScore = scores.lpAlignment + scores.starStructure + scores.probeDepth + scores.pronunciationFluency + scores.impactSpecificity;
  const verdict = totalScore >= 88
    ? 'Bar Raiser Ready'
    : totalScore >= 76
      ? 'Strong Hire'
      : totalScore >= 64
        ? 'Inclined'
        : 'Needs Drill';
  const cleanList = (arr) => Array.isArray(arr)
    ? arr.map(v => String(v || '').trim()).filter(Boolean).slice(0, 5)
    : [];
  return {
    totalScore,
    verdict,
    scores,
    summary: String(raw.summary || '').trim(),
    probeHandlingNote: String(raw.probeHandlingNote || '').trim(),
    strengths: cleanList(raw.strengths),
    deliveryAndPronunciation: cleanList(raw.deliveryAndPronunciation),
    improvements: cleanList(raw.improvements),
    nextAction: String(raw.nextAction || '').trim()
  };
}

function jsonResponse(body, status, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
  });
}

function messageResponse(message, status, corsHeaders) {
  return jsonResponse({ error: { message } }, status, corsHeaders);
}

function hasTextParts(value) {
  return value && Array.isArray(value.parts) && value.parts.length > 0 &&
    value.parts.every(part => part && typeof part.text === 'string');
}

function stripJsonFences(text) {
  const trimmed = String(text || '').trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

function clampInt(val, min, max) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function base64ToUint8Array(base64) {
  const cleaned = String(base64 || '').replace(/\s+/g, '');
  const binary = atob(cleaned);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function readBoundedRequestText(request, maxBytes) {
  if (!request.body || typeof request.body.getReader !== 'function') {
    const text = await request.text();
    const byteLen = new TextEncoder().encode(text).byteLength;
    if (byteLen > maxBytes) return { tooLarge: true, text: '' };
    return { tooLarge: false, text };
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let totalBytes = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        try { await reader.cancel(); } catch (e) {}
        return { tooLarge: true, text: '' };
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return { tooLarge: false, text };
  } finally {
    try { reader.releaseLock(); } catch (e) {}
  }
}

function makeAbortSignalWithTimeout(controller, timeoutMs) {
  const ms = Math.max(1000, Math.round(timeoutMs));
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' && typeof AbortSignal.any === 'function') {
    return AbortSignal.any([controller.signal, AbortSignal.timeout(ms)]);
  }
  return controller.signal;
}

function extractPcmFromPart(part) {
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
  // If upstream ever sends a RIFF/WAVE container in streaming mode, strip its 44-byte header safely
  if (rawMime.startsWith('audio/wav') && bytes.byteLength > 44 && bytes[0] === 0x52 && bytes[1] === 0x49) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset, 44);
    sampleRate = dv.getUint32(24, true) || sampleRate;
    bytes = bytes.subarray(44);
  }
  return { bytes, sampleRate };
}

function wrapPcmAsWav(pcmBytes, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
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

function normalizeEvaluation(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const srcScores = raw.scores && typeof raw.scores === 'object' ? raw.scores : {};
  const scores = {
    lpAlignment: clampInt(srcScores.lpAlignment, 0, 20),
    starStructure: clampInt(srcScores.starStructure, 0, 20),
    pronunciationFluency: clampInt(srcScores.pronunciationFluency, 0, 20),
    pacingTiming: clampInt(srcScores.pacingTiming, 0, 20),
    impactSpecificity: clampInt(srcScores.impactSpecificity, 0, 20)
  };
  const totalScore =
    scores.lpAlignment +
    scores.starStructure +
    scores.pronunciationFluency +
    scores.pacingTiming +
    scores.impactSpecificity;
  const verdict = totalScore >= 88
    ? 'Bar Raiser Ready'
    : totalScore >= 75
      ? 'Strong Hire'
      : totalScore >= 60
        ? 'Almost There'
        : 'Needs Drill';
  const cleanStrList = (arr) => Array.isArray(arr)
    ? arr.map(v => String(v || '').trim()).filter(Boolean).slice(0, 5)
    : [];
  const pronunciationFixes = Array.isArray(raw.pronunciationFixes)
    ? raw.pronunciationFixes
      .filter(item => item && typeof item === 'object')
      .map(item => ({
        phrase: String(item.phrase || '').trim(),
        issue: String(item.issue || '').trim(),
        tip: String(item.tip || '').trim()
      }))
      .filter(item => item.phrase && item.phrase.toUpperCase() !== 'N/A')
      .slice(0, 6)
    : [];
  return {
    totalScore,
    verdict,
    scores,
    summaryJa: String(raw.summaryJa || '').trim(),
    transcript: String(raw.transcript || '').trim(),
    goodPoints: cleanStrList(raw.goodPoints),
    pronunciationFixes,
    contentGaps: cleanStrList(raw.contentGaps),
    iOwnershipNote: String(raw.iOwnershipNote || '').trim(),
    nextAction: String(raw.nextAction || '').trim()
  };
}

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin');
    if (!env.ALLOWED_ORIGIN) {
      return messageResponse('Worker ALLOWED_ORIGIN is not configured.', 500);
    }
    if (origin !== env.ALLOWED_ORIGIN) {
      return messageResponse('Origin is not allowed.', 403);
    }

    const corsHeaders = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }
    if (request.method !== 'POST') {
      return messageResponse('Method not allowed.', 405, corsHeaders);
    }

    const pathname = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
    const isSpeechEval = pathname === '/evaluate-speech';
    const isMockInterview = pathname === '/mock-interview';
    const isTranscribe = pathname === '/transcribe';
    const isTts = pathname === '/tts';
    const isTtsStream = pathname === '/tts-stream';
    const isChat = pathname === '/' || pathname === '/chat';
    if (!isSpeechEval && !isMockInterview && !isTranscribe && !isTts && !isTtsStream && !isChat) {
      return messageResponse('Endpoint not found.', 404, corsHeaders);
    }

    if (!request.headers.get('Content-Type')?.toLowerCase().includes('application/json')) {
      return messageResponse('Content-Type must be application/json.', 415, corsHeaders);
    }
    if (!env.GEMINI_API_KEY) {
      return messageResponse('GEMINI_API_KEY is not configured as a Worker Secret.', 503, corsHeaders);
    }
    if (!env.AI_LIMITER) {
      return messageResponse('AI rate limit binding is not configured.', 503, corsHeaders);
    }

    const maxBytes = (isSpeechEval || isMockInterview || isTranscribe) ? MAX_AUDIO_BODY_BYTES : MAX_BODY_BYTES;
    const contentLengthHeader = request.headers.get('Content-Length');
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (Number.isFinite(contentLength) && contentLength > maxBytes) {
        return messageResponse('Request is too large.', 413, corsHeaders);
      }
    }

    const clientIp = request.headers.get('CF-Connecting-IP');
    if (!clientIp) {
      return messageResponse('Client IP is unavailable for rate limiting.', 400, corsHeaders);
    }
    let rateLimit;
    try {
      const limiter = (isTts || isTtsStream) && env.TTS_LIMITER ? env.TTS_LIMITER : env.AI_LIMITER;
      rateLimit = await limiter.limit({ key: clientIp });
    } catch (error) {
      return messageResponse('Rate limiter is unavailable.', 503, corsHeaders);
    }
    if (!rateLimit.success) {
      return messageResponse('Rate limit reached. Try again in a minute.', 429, corsHeaders);
    }

    const bodyRead = await readBoundedRequestText(request, maxBytes);
    if (bodyRead.tooLarge) {
      return messageResponse('Request is too large.', 413, corsHeaders);
    }
    const rawBody = bodyRead.text;

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch (error) {
      return messageResponse('Request body must be valid JSON.', 400, corsHeaders);
    }

    if (isTtsStream) {
      const text = typeof payload?.text === 'string' ? payload.text.trim() : '';
      if (!text || text.length > MAX_TTS_TEXT_CHARS) {
        return messageResponse(`Text must be between 1 and ${MAX_TTS_TEXT_CHARS} characters.`, 400, corsHeaders);
      }
      const requestedVoice = typeof payload?.voice === 'string' ? payload.voice.trim() : '';
      const voiceName = ALLOWED_TTS_VOICES.has(requestedVoice) ? requestedVoice : 'Charon';

      const ttsBody = {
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

      let lastErrMsg = 'Gemini TTS stream failed.';
      let lastErrStatus = 502;
      const overallDeadline = Date.now() + TTS_TIMEOUT_MS;

      for (const modelName of GEMINI_TTS_MODELS) {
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

        // Wait for the FIRST valid audio chunk BEFORE committing HTTP 200 so 0-byte/blocked responses fall back cleanly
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

    if (isTts) {
      const text = typeof payload?.text === 'string' ? payload.text.trim() : '';
      if (!text || text.length > MAX_TTS_TEXT_CHARS) {
        return messageResponse(`Text must be between 1 and ${MAX_TTS_TEXT_CHARS} characters.`, 400, corsHeaders);
      }
      const requestedVoice = typeof payload?.voice === 'string' ? payload.voice.trim() : '';
      const voiceName = ALLOWED_TTS_VOICES.has(requestedVoice) ? requestedVoice : 'Charon';

      const ttsBody = {
        contents: [{ role: 'user', parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName
              }
            }
          }
        }
      };

      let lastErrMsg = 'Gemini TTS failed.';
      let lastErrStatus = 502;
      const overallDeadline = Date.now() + TTS_TIMEOUT_MS;

      for (const modelName of GEMINI_TTS_MODELS) {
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

    let geminiRequestBody;
    let mockAction = null;
    if (isTranscribe) {
      const audioBase64 = typeof payload?.audioBase64 === 'string'
        ? payload.audioBase64.replace(/\s+/g, '')
        : '';
      const rawMime = typeof payload?.mimeType === 'string'
        ? payload.mimeType.split(';')[0].trim().toLowerCase()
        : '';
      const langHint = typeof payload?.langHint === 'string' ? payload.langHint.slice(0, 24) : 'auto';
      if (audioBase64.length < MIN_AUDIO_BASE64_CHARS || audioBase64.length > MAX_AUDIO_BASE64_CHARS) {
        return messageResponse('Audio data is missing, too short, or too large.', 400, corsHeaders);
      }
      if (!/^[A-Za-z0-9+/]+={0,2}$/.test(audioBase64)) {
        return messageResponse('Audio data must be valid base64.', 400, corsHeaders);
      }
      const normalizedMime = MIME_NORMALIZE_MAP[rawMime];
      if (!normalizedMime) {
        return messageResponse(`Unsupported audio format: ${rawMime || 'unknown'}.`, 415, corsHeaders);
      }
      geminiRequestBody = {
        systemInstruction: {
          parts: [{
            text: `Transcribe the spoken audio accurately and verbatim in whatever language is spoken (Japanese, English, or mixed Japanese/English; hint: ${langHint}). Preserve English terms like Frugality, Bar Raiser, Ownership, STAR, AWS, AppSync naturally. Output ONLY the clean transcript text with no extra commentary or quotation marks.`
          }]
        },
        contents: [{
          role: 'user',
          parts: [
            { inlineData: { mimeType: normalizedMime, data: audioBase64 } },
            { text: 'Transcribe this recording.' }
          ]
        }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'text/plain',
          maxOutputTokens: 2048
        }
      };
    } else if (isMockInterview) {
      mockAction = payload?.action === 'debrief' ? 'debrief' : 'turn';
      const targetLp = typeof payload?.targetLp === 'string' ? payload.targetLp.slice(0, 120) : 'General Amazon Behavioral';
      const langMode = payload?.langMode === 'en' ? 'en' : 'bilingual';
      const history = Array.isArray(payload?.history)
        ? payload.history.slice(-16).map(h => ({
          role: h?.role === 'interviewer' ? 'interviewer' : 'candidate',
          text: String(h?.text || '').slice(0, 2500),
          durationSec: typeof h?.durationSec === 'number' ? Math.round(h.durationSec) : undefined
        })).filter(h => h.text)
        : [];

      if (mockAction === 'debrief') {
        const deliveryNotes = Array.isArray(payload?.deliveryNotes)
          ? payload.deliveryNotes.slice(-12).map(n => String(n || '').slice(0, 400)).filter(Boolean)
          : [];
        const debriefPrompt = [
          'You are a seasoned Amazon Bar Raiser delivering a candid, constructive post-interview debrief after a multi-turn behavioral mock interview.',
          'Score strictly on a 100-point rubric (5 axes, 0-20 each): lpAlignment, starStructure, probeDepth (how well they handled follow-up questions with specifics & "I" ownership), pronunciationFluency (using the per-turn audio delivery notes), impactSpecificity.',
          langMode === 'en'
            ? 'Write summary, probeHandlingNote, strengths, deliveryAndPronunciation, improvements, and nextAction in crisp, direct English.'
            : 'Write summary, probeHandlingNote, strengths, deliveryAndPronunciation, improvements, and nextAction in natural, direct Japanese (keeping English interview terms where helpful).',
          'Be specific to the exact Q&A turns and audio observations provided.'
        ].join(' ');
        geminiRequestBody = {
          systemInstruction: { parts: [{ text: debriefPrompt }] },
          contents: [{
            role: 'user',
            parts: [{
              text: JSON.stringify({
                targetLp,
                transcriptTurns: history,
                perTurnAudioDeliveryNotes: deliveryNotes
              })
            }]
          }],
          generationConfig: {
            temperature: 0.25,
            responseMimeType: 'application/json',
            responseSchema: MOCK_DEBRIEF_SCHEMA,
            maxOutputTokens: 4096
          }
        };
      } else {
        const turnNumber = clampInt(payload?.turnNumber ?? 1, 1, 10);
        const maxTurns = clampInt(payload?.maxTurns ?? 4, 2, 8);
        const durationSec = typeof payload?.durationSec === 'number' && Number.isFinite(payload.durationSec)
          ? Math.max(0, Math.min(600, Math.round(payload.durationSec)))
          : 0;
        const audioBase64 = typeof payload?.audioBase64 === 'string'
          ? payload.audioBase64.replace(/\s+/g, '')
          : '';
        const rawMime = typeof payload?.mimeType === 'string'
          ? payload.mimeType.split(';')[0].trim().toLowerCase()
          : '';
        const candidateText = typeof payload?.candidateText === 'string' ? payload.candidateText.trim().slice(0, 3500) : '';

        const userParts = [];
        if (audioBase64) {
          if (audioBase64.length < MIN_AUDIO_BASE64_CHARS || audioBase64.length > MAX_AUDIO_BASE64_CHARS) {
            return messageResponse('Audio data is missing, too short, or too large.', 400, corsHeaders);
          }
          if (!/^[A-Za-z0-9+/]+={0,2}$/.test(audioBase64)) {
            return messageResponse('Audio data must be valid base64.', 400, corsHeaders);
          }
          const normalizedMime = MIME_NORMALIZE_MAP[rawMime];
          if (!normalizedMime) {
            return messageResponse(`Unsupported audio format: ${rawMime || 'unknown'}.`, 415, corsHeaders);
          }
          userParts.push({ inlineData: { mimeType: normalizedMime, data: audioBase64 } });
        } else if (!candidateText) {
          return messageResponse('Provide either audio or text for the candidate turn.', 400, corsHeaders);
        }

        const isFinalTurn = turnNumber >= maxTurns;
        const turnPrompt = [
          'You are a realistic, calm, attentive Amazon Bar Raiser conducting a live English behavioral interview.',
          'CRITICAL RULES FOR INTERVIEWER REALISM:',
          '1. Stay 100% in character as the interviewer. NEVER give coaching, praise like "Great STAR structure!", scores, or pronunciation feedback during the interview.',
          '2. Do NOT cut the candidate down or lecture them. Respond naturally in 1-2 spoken English sentences (under ~35 words total) so it sounds crisp when spoken aloud.',
          isFinalTurn
            ? '3. This is the final turn of this behavioral deep-dive. Briefly thank the candidate naturally in 1-2 sentences and wrap up this story cleanly. Set isInterviewComplete to true.'
            : '3. Briefly acknowledge what they actually said (half a sentence, e.g. "Got it, thanks for walking through that.") and ask ONE sharp, realistic Amazon Bar Raiser follow-up probe digging deeper into a specific gap, tradeoff, pushback, data/metric, "I vs We" personal role, or lesson from THEIR ACTUAL ANSWER. Set isInterviewComplete to false.',
          '4. In candidateTranscript, transcribe accurately what the candidate said in English.',
          '5. In deliveryNoteInternal (hidden from the candidate until the post-interview debrief), note 1 concise factual observation about their spoken pronunciation, clarity, pauses/hesitations, pacing, and "I vs We" ownership on this turn.'
        ].join(' ');

        userParts.push({
          text: JSON.stringify({
            targetLp,
            turnNumber,
            maxTurns,
            recordedDurationSec: durationSec,
            priorConversation: history,
            candidateTextFallback: candidateText || undefined
          })
        });

        geminiRequestBody = {
          systemInstruction: { parts: [{ text: turnPrompt }] },
          contents: [{ role: 'user', parts: userParts }],
          generationConfig: {
            temperature: 0.35,
            responseMimeType: 'application/json',
            responseSchema: MOCK_TURN_SCHEMA,
            maxOutputTokens: 2048
          }
        };
      }
    } else if (isSpeechEval) {
      const audioBase64 = typeof payload?.audioBase64 === 'string'
        ? payload.audioBase64.replace(/\s+/g, '')
        : '';
      const rawMime = typeof payload?.mimeType === 'string'
        ? payload.mimeType.split(';')[0].trim().toLowerCase()
        : '';
      const durationSec = typeof payload?.durationSec === 'number' && Number.isFinite(payload.durationSec)
        ? Math.max(0, Math.min(600, Math.round(payload.durationSec)))
        : 0;
      const targetLp = typeof payload?.targetLp === 'string' ? payload.targetLp.slice(0, 120) : '';
      const question = typeof payload?.question === 'string' ? payload.question.slice(0, 500) : '';
      const langMode = payload?.langMode === 'en' ? 'en' : 'bilingual';
      const story = payload?.story && typeof payload.story === 'object' ? payload.story : null;

      if (audioBase64.length < MIN_AUDIO_BASE64_CHARS || audioBase64.length > MAX_AUDIO_BASE64_CHARS) {
        return messageResponse('Audio data is missing, too short, or too large (keep under ~3 minutes).', 400, corsHeaders);
      }
      if (!/^[A-Za-z0-9+/]+={0,2}$/.test(audioBase64)) {
        return messageResponse('Audio data must be valid base64.', 400, corsHeaders);
      }
      const normalizedMime = MIME_NORMALIZE_MAP[rawMime];
      if (!normalizedMime) {
        return messageResponse(`Unsupported audio format: ${rawMime || 'unknown'}.`, 415, corsHeaders);
      }

      const safeStory = story ? {
        title: String(story.title || '').slice(0, 200),
        metric: String(story.metric || '').slice(0, 200),
        beats: Array.isArray(story.beats) ? story.beats.slice(0, 5).map(b => String(b || '').slice(0, 240)) : [],
        angle: story.angle && typeof story.angle === 'object' ? {
          lp: String(story.angle.lp || '').slice(0, 120),
          jp: String(story.angle.jp || '').slice(0, 240),
          leadEn: String(story.angle.leadEn || '').slice(0, 400),
          closeEn: String(story.angle.closeEn || '').slice(0, 400)
        } : null,
        script: story.script && typeof story.script === 'object' ? {
          open: String(story.script.open || '').slice(0, 1000),
          st: String(story.script.st || '').slice(0, 1500),
          action: String(story.script.action || '').slice(0, 3500),
          result: String(story.script.result || '').slice(0, 1500)
        } : null
      } : null;

      const evalSystemPrompt = [
        'You are an Amazon Bar Raiser interview evaluator and English pronunciation & delivery coach evaluating a candidate speaking an English behavioral interview answer.',
        'Listen carefully to the actual audio recording (pronunciation, clarity, word stress, pausing, filler words, hesitation, confidence, pacing, and spoken content).',
        'Score strictly and consistently on a 100-point rubric made of 5 axes (each integer 0..20, totalScore = exact sum):',
        '1. lpAlignment (0-20): Clear proof of the target Amazon Leadership Principle, strong "I" ownership (not vague "we"), decision logic.',
        '2. starStructure (0-20): Clear opening hook, brief Situation/Task, structured concrete Actions, crisp Result & closing lesson.',
        '3. pronunciationFluency (0-20): English pronunciation clarity, intelligibility of key terms/numbers, natural rhythm, low hesitation/fillers.',
        '4. pacingTiming (0-20): Target 90-130 seconds total; well-balanced S/T vs Action vs Result; calm speaking speed with purposeful pauses.',
        '5. impactSpecificity (0-20): Concrete metrics, tradeoffs, scale, and Bar Raiser depth.',
        'If the audio is silent, unintelligible, or under 3 seconds of speech, set totalScore <= 15 and explain clearly in summaryJa.',
        'For verdict, use one of: "Bar Raiser Ready" (>=88), "Strong Hire" (75-87), "Almost There" (60-74), or "Needs Drill" (<60).',
        langMode === 'en'
          ? 'Write summaryJa, goodPoints, pronunciationFixes (issue & tip), contentGaps, iOwnershipNote (1 concise sentence auditing "I" vs vague "We" ownership in the audio, quoting any vague "we" phrase if present), and nextAction in crisp, natural English. Write transcript as an accurate verbatim English transcript.'
          : 'Write summaryJa, goodPoints, pronunciationFixes (issue & tip), contentGaps, iOwnershipNote (1 concise sentence auditing "I" vs vague "We" ownership in the audio, quoting any vague "we" phrase if present), and nextAction in natural, concise Japanese. Write transcript as an accurate verbatim English transcript.',
        'Keep every string concise, specific to this exact recording, and constructive.'
      ].join(' ');

      const evalContext = [
        `Target Leadership Principle: ${targetLp || 'General Amazon Behavioral'}`,
        question ? `Interview Question: ${question}` : '',
        `Recorded Duration: ${durationSec} seconds`,
        safeStory ? `Reference Story & Script (compare spoken delivery against this, do not penalize natural paraphrasing if facts/metrics stay strong): ${JSON.stringify(safeStory)}` : ''
      ].filter(Boolean).join('\n');

      geminiRequestBody = {
        systemInstruction: { parts: [{ text: evalSystemPrompt }] },
        contents: [{
          role: 'user',
          parts: [
            { inlineData: { mimeType: normalizedMime, data: audioBase64 } },
            { text: evalContext }
          ]
        }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: SPEECH_EVAL_SCHEMA,
          maxOutputTokens: 4096
        }
      };
    } else {
      if (!payload || !hasTextParts(payload.systemInstruction) ||
          !Array.isArray(payload.contents) || payload.contents.length === 0 ||
          payload.contents.length > MAX_MESSAGES) {
        return messageResponse('Request has an invalid chat format.', 400, corsHeaders);
      }

      let textChars = payload.systemInstruction.parts.reduce((sum, part) => sum + part.text.length, 0);
      for (const message of payload.contents) {
        if (!['user', 'model'].includes(message?.role) || !hasTextParts(message)) {
          return messageResponse('Request has an invalid chat message.', 400, corsHeaders);
        }
        textChars += message.parts.reduce((sum, part) => sum + part.text.length, 0);
      }
      if (textChars > MAX_TEXT_CHARS) {
        return messageResponse('Chat content is too large.', 413, corsHeaders);
      }

      const sanitizedSystem = {
        parts: payload.systemInstruction.parts.map(p => ({ text: p.text }))
      };
      const sanitizedContents = payload.contents.map(m => ({
        role: m.role,
        parts: m.parts.map(p => ({ text: p.text }))
      }));

      const usePlainText = payload.plainText === true;
      geminiRequestBody = {
        systemInstruction: sanitizedSystem,
        contents: sanitizedContents,
        generationConfig: usePlainText
          ? { responseMimeType: 'text/plain', maxOutputTokens: 8192 }
          : { responseMimeType: 'application/json', maxOutputTokens: 8192 }
      };

      if (payload.stream === true) {
        const upstreamAbort = new AbortController();
        let streamUpstream;
        try {
          streamUpstream = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': env.GEMINI_API_KEY
              },
              body: JSON.stringify(geminiRequestBody),
              signal: makeAbortSignalWithTimeout(upstreamAbort, 55000)
            }
          );
        } catch (error) {
          if (error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
            return messageResponse('Gemini API timed out. Please retry.', 504, corsHeaders);
          }
          return messageResponse('Could not connect to Gemini API.', 502, corsHeaders);
        }

        if (!streamUpstream.ok || !streamUpstream.body) {
          let errMsg = `Gemini API returned HTTP ${streamUpstream.status}.`;
          try {
            const errJson = await streamUpstream.json();
            if (errJson?.error?.message) errMsg = errJson.error.message;
          } catch (e) {}
          return messageResponse(errMsg, streamUpstream.status === 429 ? 429 : 502, corsHeaders);
        }

        const encoder = new TextEncoder();
        const decoder = new TextDecoder();
        const reader = streamUpstream.body.getReader();
        let lineBuf = '';
        let cancelled = false;
        let lastFinishReason = '';
        let blockReason = '';

        const parseLineToEvents = (rawLine, outEvents) => {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) return;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr || jsonStr === '[DONE]') return;
          try {
            const chunk = JSON.parse(jsonStr);
            if (chunk?.promptFeedback?.blockReason) {
              blockReason = String(chunk.promptFeedback.blockReason);
            }
            const cand = chunk?.candidates?.[0];
            if (cand?.finishReason) lastFinishReason = String(cand.finishReason);
            const parts = cand?.content?.parts;
            if (Array.isArray(parts)) {
              const delta = parts
                .filter(p => p && !p.thought && typeof p.text === 'string')
                .map(p => p.text)
                .join('');
              if (delta) outEvents.push({ delta });
            }
          } catch (e) {}
        };

        const readable = new ReadableStream({
          async pull(controller) {
            if (cancelled) return;
            try {
              while (true) {
                const { value, done } = await reader.read();
                if (cancelled) return;
                if (done) {
                  lineBuf += decoder.decode();
                  const tailEvents = [];
                  if (lineBuf.trim()) parseLineToEvents(lineBuf, tailEvents);
                  for (const ev of tailEvents) {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify(ev)}\n\n`));
                  }
                  if (blockReason) {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: `Gemini blocked the prompt (${blockReason}).` })}\n\n`));
                  } else if (lastFinishReason === 'MAX_TOKENS' || lastFinishReason === 'SAFETY' || lastFinishReason === 'RECITATION') {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ finishReason: lastFinishReason })}\n\n`));
                  }
                  controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                  controller.close();
                  return;
                }
                lineBuf += decoder.decode(value, { stream: true });
                const lines = lineBuf.split(/\r?\n/);
                lineBuf = lines.pop() || '';
                const batch = [];
                for (const l of lines) parseLineToEvents(l, batch);
                if (batch.length) {
                  for (const ev of batch) {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify(ev)}\n\n`));
                  }
                  return;
                }
              }
            } catch (err) {
              try { await reader.cancel(); } catch (e) {}
              upstreamAbort.abort();
              if (!cancelled) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Stream interrupted. Please retry.' })}\n\n`));
                controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                controller.close();
              }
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
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform'
          }
        });
      }
    }

    let upstream;
    try {
      const fetchOpts = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY
        },
        body: JSON.stringify(geminiRequestBody)
      };
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        fetchOpts.signal = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
      }
      upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
        fetchOpts
      );
    } catch (error) {
      if (error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
        return messageResponse('Gemini API timed out. Try a shorter recording or retry.', 504, corsHeaders);
      }
      return messageResponse('Could not connect to Gemini API.', 502, corsHeaders);
    }

    let result;
    try {
      result = await upstream.json();
    } catch (error) {
      return messageResponse('Gemini API returned an invalid response.', 502, corsHeaders);
    }
    if (!result || typeof result !== 'object') {
      return messageResponse('Gemini API returned an invalid response.', 502, corsHeaders);
    }
    if (!upstream.ok) {
      const message = result.error && result.error.message
        ? result.error.message
        : `Gemini API returned HTTP ${upstream.status}.`;
      return messageResponse(message, upstream.status === 429 ? 429 : 502, corsHeaders);
    }

    const candidate = result.candidates?.[0];
    const finishReason = candidate?.finishReason;
    if (finishReason === 'MAX_TOKENS') {
      return messageResponse('Gemini output was truncated (MAX_TOKENS). Please try again with a slightly shorter input.', 502, corsHeaders);
    }
    if (finishReason === 'SAFETY' || finishReason === 'RECITATION') {
      return messageResponse(`Gemini blocked the response (${finishReason}).`, 502, corsHeaders);
    }

    const parts = candidate?.content?.parts;
    const rawText = Array.isArray(parts)
      ? parts
        .filter(part => part && !part.thought && typeof part.text === 'string')
        .map(part => part.text)
        .join('')
      : '';
    const cleanedText = (isSpeechEval || isMockInterview || (!isTranscribe && payload?.plainText !== true))
      ? stripJsonFences(rawText)
      : rawText.trim();
    if (!cleanedText) {
      return messageResponse('Gemini returned no text. Check the prompt and safety settings.', 502, corsHeaders);
    }

    if (isSpeechEval) {
      let parsedEval;
      try {
        parsedEval = JSON.parse(cleanedText);
      } catch (error) {
        return messageResponse('Gemini returned malformed evaluation JSON. Please retry.', 502, corsHeaders);
      }
      const normalized = normalizeEvaluation(parsedEval);
      if (!normalized) {
        return messageResponse('Gemini evaluation payload was incomplete. Please retry.', 502, corsHeaders);
      }
      return jsonResponse({ text: JSON.stringify(normalized) }, 200, corsHeaders);
    }

    if (isMockInterview) {
      let parsedMock;
      try {
        parsedMock = JSON.parse(cleanedText);
      } catch (error) {
        return messageResponse('Gemini returned malformed mock interview JSON. Please retry.', 502, corsHeaders);
      }
      if (!parsedMock || typeof parsedMock !== 'object') {
        return messageResponse('Mock interview payload was incomplete. Please retry.', 502, corsHeaders);
      }
      if (mockAction === 'debrief') {
        const normalizedDebrief = normalizeMockDebrief(parsedMock);
        if (!normalizedDebrief) {
          return messageResponse('Mock interview debrief was incomplete. Please retry.', 502, corsHeaders);
        }
        return jsonResponse({ text: JSON.stringify(normalizedDebrief) }, 200, corsHeaders);
      }
      return jsonResponse({
        text: JSON.stringify({
          candidateTranscript: String(parsedMock.candidateTranscript || '').trim(),
          interviewerReply: String(parsedMock.interviewerReply || '').trim(),
          probeFocus: String(parsedMock.probeFocus || '').trim(),
          deliveryNoteInternal: String(parsedMock.deliveryNoteInternal || '').trim(),
          isInterviewComplete: Boolean(parsedMock.isInterviewComplete)
        })
      }, 200, corsHeaders);
    }

    return jsonResponse({ text: cleanedText }, 200, corsHeaders);
  }
};
