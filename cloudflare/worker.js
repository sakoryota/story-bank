const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const MAX_BODY_CHARS = 32000;
const MAX_AUDIO_BODY_CHARS = 5000000;
const MAX_AUDIO_BASE64_CHARS = 4500000;
const MAX_TEXT_CHARS = 28000;
const MAX_MESSAGES = 24;
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/aac',
  'audio/x-m4a'
]);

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

export default {
  async fetch(request, env) {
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
      'Vary': 'Origin'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }
    if (request.method !== 'POST') {
      return messageResponse('Method not allowed.', 405, corsHeaders);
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

    const pathname = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
    const isSpeechEval = pathname === '/evaluate-speech';

    const rawBody = await request.text();
    const maxLen = isSpeechEval ? MAX_AUDIO_BODY_CHARS : MAX_BODY_CHARS;
    if (rawBody.length > maxLen) {
      return messageResponse('Request is too large.', 413, corsHeaders);
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch (error) {
      return messageResponse('Request body must be valid JSON.', 400, corsHeaders);
    }

    const clientIp = request.headers.get('CF-Connecting-IP');
    if (!clientIp) {
      return messageResponse('Client IP is unavailable for rate limiting.', 400, corsHeaders);
    }
    let rateLimit;
    try {
      rateLimit = await env.AI_LIMITER.limit({ key: clientIp });
    } catch (error) {
      return messageResponse('Rate limiter is unavailable.', 503, corsHeaders);
    }
    if (!rateLimit.success) {
      return messageResponse('Rate limit reached. Try again in a minute.', 429, corsHeaders);
    }

    let geminiRequestBody;
    if (isSpeechEval) {
      const audioBase64 = typeof payload?.audioBase64 === 'string' ? payload.audioBase64.trim() : '';
      const rawMime = typeof payload?.mimeType === 'string' ? payload.mimeType.split(';')[0].trim().toLowerCase() : '';
      const durationSec = typeof payload?.durationSec === 'number' && Number.isFinite(payload.durationSec)
        ? Math.max(0, Math.min(600, Math.round(payload.durationSec)))
        : 0;
      const targetLp = typeof payload?.targetLp === 'string' ? payload.targetLp.slice(0, 120) : '';
      const question = typeof payload?.question === 'string' ? payload.question.slice(0, 500) : '';
      const story = payload?.story && typeof payload.story === 'object' ? payload.story : null;

      if (!audioBase64 || audioBase64.length > MAX_AUDIO_BASE64_CHARS) {
        return messageResponse('Audio data is missing or too large (keep under ~3 minutes).', 400, corsHeaders);
      }
      if (!ALLOWED_AUDIO_MIMES.has(rawMime)) {
        return messageResponse(`Unsupported audio format: ${rawMime || 'unknown'}.`, 415, corsHeaders);
      }
      const normalizedMime = rawMime === 'audio/x-m4a' ? 'audio/mp4' : (rawMime === 'audio/mp3' ? 'audio/mpeg' : rawMime);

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
        'Respond ONLY as one JSON object with these exact keys:',
        '{',
        '  "totalScore": integer 0-100,',
        '  "verdict": "Bar Raiser Ready" | "Strong Hire" | "Almost There" | "Needs Drill",',
        '  "scores": { "lpAlignment": 0-20, "starStructure": 0-20, "pronunciationFluency": 0-20, "pacingTiming": 0-20, "impactSpecificity": 0-20 },',
        '  "summaryJa": "2 sentences in Japanese summarizing overall performance honestly",',
        '  "transcript": "Accurate verbatim English transcript of what the candidate actually spoke (including noticeable fillers/restarts if relevant)",',
        '  "goodPoints": ["2-3 specific strengths in Japanese"],',
        '  "pronunciationFixes": [{ "phrase": "English word or short phrase from the audio", "issue": "What sounded unclear or unnatural in Japanese", "tip": "Concrete pronunciation/stress/phrasing tip in Japanese + easy phonetic cue" }],',
        '  "contentGaps": ["1-3 concrete missing facts, LP signals, or script gaps vs reference in Japanese"],',
        '  "nextAction": "Single highest-leverage focus for the very next attempt in Japanese"',
        '}',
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
          maxOutputTokens: 2500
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

      geminiRequestBody = {
        systemInstruction: payload.systemInstruction,
        contents: payload.contents,
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 2048
        }
      };
    }

    let upstream;
    try {
      upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY
        },
        body: JSON.stringify(geminiRequestBody)
      });
    } catch (error) {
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

    const parts = result.candidates?.[0]?.content?.parts;
    const text = Array.isArray(parts)
      ? parts.map(part => typeof part.text === 'string' ? part.text : '').join('')
      : '';
    if (!text) {
      return messageResponse('Gemini returned no text. Check the prompt and safety settings.', 502, corsHeaders);
    }

    return jsonResponse({ text }, 200, corsHeaders);
  }
};
